/*
 * TIMER MAYA DI JALUR SHIM (PERAMBAN) — CACAT 3 DARI _temuan-m6.md.
 *
 * Shim tidak pernah menyediakan `setTimeout`, sehingga setiap kalimat pembuka
 * materi "pekerjaan yang butuh waktu" melempar "setTimeout is not defined" di
 * PERAMBAN, sementara di Node (jsdom) fungsi itu ADA dan tesnya hijau. Itu
 * kelas cacat "lulus di tes, gagal di peramban".
 *
 * Yang diukur di sini, di jalur SHIM (yang dipakai pemain):
 *   1. setTimeout tersedia dan tidak melempar
 *   2. tugas hanya berjalan setelah waktu dimajukan (tidak berjalan sendiri)
 *   3. urutannya FIFO menurut waktu lalu urutan pendaftaran
 *   4. tugas bersarang bekerja
 *   5. clearTimeout membatalkan
 *   6. batas putaran mencegah timer yang menjadwalkan dirinya tanpa henti
 *
 * PAKAI: npx tsx scripts/_uji-timer-maya.ts
 */
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'

let gagal = 0
function cek(ok: boolean, nama: string, catatan = '') {
  if (!ok) gagal += 1
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  ${nama}${catatan ? ' — ' + catatan : ''}`)
}

/** Menjalankan kode pemain di dalam shim, lalu memajukan waktu maya. */
async function jalankan(
  kode: string,
  maju?: number,
): Promise<{ html: string; galat: string | null; log: string[] }> {
  const fn = new Function(
    `${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`,
  )
  const buat = fn() as (html: string) => Record<string, unknown>
  const dokumen = buat(`<p id="pesan">kosong</p><p id="jejak"></p>`)

  const log: string[] = []
  const consolePalsu = { log: (...a: unknown[]) => log.push(a.map(String).join(' ')) }
  let galat: string | null = null
  try {
    const jalankanKode = new Function(
      'document',
      'console',
      'setTimeout',
      'clearTimeout',
      `return (async () => {\n${kode}\n})()`,
    )
    // setTimeout milik GLOBAL worker, bukan milik dokumen.
    const g = globalThis as unknown as {
      setTimeout?: (f: () => void, ms?: number) => unknown
      clearTimeout?: (t: unknown) => void
    }
    await jalankanKode(dokumen, consolePalsu, g.setTimeout, g.clearTimeout)
    if (typeof maju === 'number') {
      ;(dokumen.__majuWaktu as (n: number) => void)(maju)
    }
  } catch (e) {
    galat = e instanceof Error ? e.message : String(e)
  }
  return { html: (dokumen.__htmlHasil as () => string)(), galat, log }
}

async function main() {
  console.log('== timer maya di jalur shim ==')

  const t1 = await jalankan(
    `setTimeout(function () { document.querySelector("#pesan").textContent = "sudah" }, 100)`,
    100,
  )
  cek(t1.galat === null, 'setTimeout tersedia', t1.galat ?? '')
  cek(t1.html.includes('sudah'), 'tugas berjalan setelah waktu dimajukan')

  const t2 = await jalankan(
    `setTimeout(function () { document.querySelector("#pesan").textContent = "sudah" }, 100)`,
  )
  cek(t2.html.includes('kosong'), 'TIDAK berjalan sendiri tanpa pemajuan waktu')

  const t3 = await jalankan(
    `setTimeout(function () { console.log("C") }, 30)
setTimeout(function () { console.log("A") }, 10)
setTimeout(function () { console.log("B") }, 20)`,
    100,
  )
  cek(t3.log.join('') === 'ABC', 'urutan menurut waktu', t3.log.join(''))

  const t4 = await jalankan(
    `setTimeout(function () { console.log("A") }, 10)
setTimeout(function () { console.log("B") }, 10)`,
    100,
  )
  cek(t4.log.join('') === 'AB', 'waktu sama -> urutan pendaftaran', t4.log.join(''))

  const t5 = await jalankan(
    `setTimeout(function () {
  console.log("luar")
  setTimeout(function () { console.log("dalam") }, 5)
}, 10)`,
    100,
  )
  cek(t5.log.join('') === 'luardalam', 'timer bersarang', t5.log.join(''))

  const t6 = await jalankan(
    `let t = setTimeout(function () { console.log("BATAL") }, 10)
clearTimeout(t)`,
    100,
  )
  cek(t6.log.length === 0, 'clearTimeout membatalkan', t6.log.join(''))

  const t7 = await jalankan(
    `let n = 0
function ulang() { n += 1; console.log("k" + n); setTimeout(ulang, 0) }
setTimeout(ulang, 0)`,
    100,
  )
  cek(t7.log.length > 0 && t7.log.length <= 1000, 'timer berulang tidak menggantung', `${t7.log.length} putaran`)

  console.log('')
  console.log(gagal === 0 ? 'SEMUA_TIMER_SESUAI' : `TOTAL_GAGAL ${gagal}`)
}

main()

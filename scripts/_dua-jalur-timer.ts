/*
 * TIMER MAYA: APAKAH JALUR NODE DAN JALUR SHIM SEPAKAT?
 *
 * Timer maya sengaja dibuat di DUA tempat (`shim-dom.ts` untuk peramban,
 * `panggung-node.ts` untuk tes). Dua implementasi yang berbeda pendapat
 * adalah cacat yang paling sulit dilihat: pemain lulus di layar, gagal di
 * rapor — atau sebaliknya.
 *
 * Skrip ini menjalankan KODE YANG SAMA di kedua jalur dan membandingkan
 * hasilnya. Kalau ada satu perbedaan, keduanya harus diseragamkan.
 *
 * PAKAI: npx tsx scripts/_dua-jalur-timer.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'

const HTML = `<p id="pesan">kosong</p>`

const KASUS: { nama: string; kode: string; maju: number }[] = [
  {
    nama: 'satu timer',
    kode: `setTimeout(function () { document.querySelector("#pesan").textContent = "sudah" }, 100)`,
    maju: 100,
  },
  {
    nama: 'tiga timer, urutan menurut waktu',
    kode: `setTimeout(function () { document.querySelector("#pesan").textContent += "C" }, 30)
setTimeout(function () { document.querySelector("#pesan").textContent = document.querySelector("#pesan").textContent.replace("kosong","") + "A" }, 10)
setTimeout(function () { document.querySelector("#pesan").textContent += "B" }, 20)`,
    maju: 100,
  },
  {
    nama: 'timer bersarang',
    kode: `setTimeout(function () {
  document.querySelector("#pesan").textContent = "luar"
  setTimeout(function () { document.querySelector("#pesan").textContent += "+dalam" }, 5)
}, 10)`,
    maju: 100,
  },
  {
    nama: 'clearTimeout',
    kode: `let t = setTimeout(function () { document.querySelector("#pesan").textContent = "batal" }, 10)
clearTimeout(t)`,
    maju: 100,
  },
  {
    nama: 'setelah await lalu setTimeout',
    kode: `async function jalan() {
  await Promise.resolve()
  setTimeout(function () { document.querySelector("#pesan").textContent = "sesudah await" }, 20)
}
await jalan()`,
    maju: 100,
  },
]

async function diShim(kode: string, maju: number): Promise<string> {
  const fn = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)
  const buat = fn() as (html: string) => Record<string, unknown>
  const dokumen = buat(HTML)
  const g = globalThis as unknown as {
    setTimeout?: (f: () => void, ms?: number) => unknown
    clearTimeout?: (t: unknown) => void
  }
  const jalankanKode = new Function(
    'document',
    'setTimeout',
    'clearTimeout',
    `return (async () => {\n${kode}\n})()`,
  )
  await jalankanKode(dokumen, g.setTimeout, g.clearTimeout)
  ;(dokumen.__majuWaktu as (n: number) => void)(maju)
  return (dokumen.__htmlHasil as () => string)()
}

async function main() {
  let beda = 0
  for (const k of KASUS) {
    const shim = await diShim(k.kode, k.maju)
    const node = await jalankanDomDiNode(k.kode, HTML, [], k.maju)
    // Normalisasi spasi antar-tag: dua DOM menuliskannya berbeda.
    const rapikan = (s: string) => s.replace(/>\s+</g, '><').trim()
    const sama = rapikan(shim) === rapikan(node.html)
    if (!sama) {
      beda += 1
      console.log(`  BEDA   ${k.nama}`)
      console.log(`         shim: ${shim}`)
      console.log(`         node: ${node.html}`)
    } else {
      console.log(`  SEPAKAT ${k.nama} — ${shim}`)
    }
  }
  console.log('')
  console.log(beda === 0 ? 'DUA_JALUR_TIMER_SEPAKAT' : `BEDA ${beda}`)
}

main()

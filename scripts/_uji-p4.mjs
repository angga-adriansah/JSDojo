/*
 * BUKTI: P4 (PERULANGAN) BENAR-BENAR BERMAIN DI PERAMBAN.
 *
 * KENAPA SKRIP INI ADA, PADAHAL TES SUDAH 377 LULUS:
 *   Tes render (JSDOM) TIDAK menjalankan sandbox dan TIDAK mengukur tata letak.
 *   Setiap cacat nyata di P2 dan P3 muncul HANYA saat level dimainkan — termasuk
 *   yang paling parah (`dengan` hilang di perbatasan iframe→worker) yang membuat
 *   jawaban BENAR ditolak.
 *
 * YANG DIPERIKSA DI SINI:
 *   1. Sandbox benar-benar MENERIMA variabel suntikan soal (`jumlah`, `batas`),
 *      jadi jawaban benar tidak ditolak dengan "variabel belum dibuat".
 *   2. Batas perulangan benar-benar diuji: kode dengan batas mati (`i <= 5`)
 *      DITOLAK walau hasilnya benar untuk nilai pertama.
 *   3. Adegan bergerak: jumlah makhluk mengikuti variabel hasil perulangan.
 *   4. Balon maskot yang melaporkan hasil (tidak ada kotak hasil terpisah).
 *   5. Tidak ada gulir mendatar di 1440 px MAUPUN 390 px.
 *   6. Panel penjelasan tetap terbaca di mode malam.
 *
 * CARA PAKAI: dev server harus hidup di :3000. `node scripts/_uji-p4.mjs`
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const browser = await chromium.launch()

/*
  PROGRES AWAL.

  Aplikasi melarang lompat level (`src/lib/akses.ts`), jadi tanpa progres semua
  level selain P4-1 tampil TERKUNCI dan editornya tidak ada. Bentuknya HARUS
  sama dengan yang ditulis aplikasi — bentuk yang salah mengunci SEMUA level.
*/
const SKRIP_PROGRES = `
  const level = {};
  for (let n = 1; n <= 24; n++) {
    level['P4-' + n] = {
      materi: 'P4',
      nomor: n,
      skor: 12,
      xp: 12,
      pada: '2026-01-01T00:00:00.000Z',
    };
  }
  localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }));
`

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
}

/*
  PENILAIAN BALON — JANGAN PAKAI /tepat/ SAJA.

  Kesalahan penguji yang nyata di sesi ini: balon penolakan yang benar berbunyi
  "Belum tepat. Dengan jumlah = 3 — ...". Regex /tepat/ COCOK dengan kata
  "tepat" di dalamnya, sehingga enam penolakan yang BENAR dilaporkan sebagai
  "jawaban keliru diterima". Aplikasinya sudah benar; penilainya yang salah.

  Karena itu yang dibaca adalah AWALAN pesan: balon penerimaan selalu dimulai
  "Tepat sekali!" / "Hebat" / "Mantap", balon penolakan selalu dimulai
  "Belum".
*/
function diterima(pesan) {
  return /^(tepat sekali|hebat|mantap|lulus|benar sekali)/i.test(pesan.trim())
}
function ditolak(pesan) {
  return /^belum/i.test(pesan.trim())
}

/** Mengosongkan editor lalu mengetik kode baru. CodeMirror menutup kutip sendiri. */
async function tulisKode(page, kode) {
  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(kode)
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
  await page.waitForTimeout(2400)
}

/*
  Pesan balon dibaca dari `<span data-asisten>` — elemen `sr-only` yang isinya
  SAMA dengan balon yang terlihat. Kotak maskot diukur dari `<aside>`-nya.
*/
async function balon(page) {
  const el = page.locator('span[data-asisten]').first()
  if ((await el.count()) === 0) return ''
  return (await el.evaluate((n) => n.textContent ?? '')).trim()
}

async function kotakMaskot(page) {
  const el = page.locator('aside[data-keadaan]').first()
  if ((await el.count()) === 0) return null
  return el.boundingBox()
}

/** Banyak makhluk yang BENAR-BENAR digambar di adegan. */
async function hitungMakhluk(page) {
  return page.evaluate(
    () => document.querySelectorAll('svg g[data-makhluk]').length,
  )
}

for (const lebar of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: lebar, height: 1000 } })
  // Indikator dev Next menutupi sudut kiri bawah dan menelan klik.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })

  // Progres ditanam SEBELUM level dibuka (localStorage per origin).
  await page.goto(`${DASAR}/`, { waitUntil: 'load' })
  await page.evaluate(SKRIP_PROGRES)

  // ------------------------------------------------------------------ L1
  await page.goto(`${DASAR}/level/P4-1`, { waitUntil: 'load' })
  await page.waitForTimeout(2600)
  await page.evaluate(() => window.scrollTo(0, 0))

  // Jawaban SALAH: batas mati di dalam kode. Benar untuk jumlah=5, salah untuk
  // 3 dan 1 — jadi HARUS ditolak, dan inilah inti materi P4.
  await tulisKode(page, 'for (let i = 1; i <= 5; i++) {\n  console.log(i)\n}')
  const balonBatasMati = await balon(page)
  cek(
    `[${lebar}] batas mati (i <= 5) DITOLAK`,
    ditolak(balonBatasMati),
    balonBatasMati,
  )

  // Jawaban BENAR: memakai variabel suntikan `jumlah`.
  await tulisKode(page, 'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}')
  const balonBenar = await balon(page)
  cek(
    `[${lebar}] jawaban benar DITERIMA (variabel suntikan sampai ke sandbox)`,
    diterima(balonBenar),
    balonBenar,
  )
  cek(
    `[${lebar}] bukan pesan "variabel belum dibuat"`,
    !/belum dibuat|tidak dikenal|undefined/i.test(balonBenar),
    balonBenar,
  )

  // Adegan L1 menggambar kupu-kupu sebanyak `jumlah` (5 saat kode benar).
  const makhlukBenar = await hitungMakhluk(page)
  cek(
    `[${lebar}] adegan bergerak mengikuti hasil perulangan`,
    makhlukBenar >= 5,
    `makhluk=${makhlukBenar}`,
  )

  // Tidak ada gulir mendatar.
  const gulir = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    kode: (() => {
      const k = document.querySelector('[data-kolom-kode]')
      return k ? k.scrollWidth - k.clientWidth : 0
    })(),
  }))
  cek(`[${lebar}] tanpa gulir mendatar di halaman`, gulir.doc <= 0, `selisih=${gulir.doc}px`)
  cek(`[${lebar}] tanpa gulir mendatar di kolom kode`, gulir.kode <= 0, `selisih=${gulir.kode}px`)

  // Balon maskot ada di dalam layar.
  const kotakBalon = await kotakMaskot(page)
  cek(
    `[${lebar}] maskot di dalam layar`,
    kotakBalon !== null && kotakBalon.x >= 0 && kotakBalon.x + kotakBalon.width <= lebar + 1,
    kotakBalon ? `x=${Math.round(kotakBalon.x)} lebar=${Math.round(kotakBalon.width)}` : 'tidak ada',
  )

  // ------------------------------------------------------- L9 (akumulasi)
  await page.goto(`${DASAR}/level/P4-9`, { waitUntil: 'load' })
  await page.waitForTimeout(2400)
  await page.evaluate(() => window.scrollTo(0, 0))

  // Salah: mencetak di dalam perulangan (banyak baris, bukan satu).
  await tulisKode(
    page,
    'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n  console.log(total)\n}',
  )
  const balonAkumSalah = await balon(page)
  cek(
    `[${lebar}] L9: mencetak di dalam perulangan DITOLAK`,
    ditolak(balonAkumSalah),
    balonAkumSalah,
  )

  // Benar: akumulasi lalu cetak sekali.
  await tulisKode(
    page,
    'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n}\nconsole.log(total)',
  )
  const balonAkum = await balon(page)
  cek(
    `[${lebar}] L9: akumulasi benar DITERIMA`,
    diterima(balonAkum),
    balonAkum,
  )

  // Papan angka besar menampilkan hasil akumulasi apa adanya.
  const papan = await page.evaluate(() => {
    const el = document.querySelector('[data-angka-besar]')
    return el ? (el.textContent ?? '').trim() : null
  })
  cek(
    `[${lebar}] L9: papan angka besar terisi hasil akumulasi`,
    papan !== null && papan.length > 0,
    `isi="${papan}"`,
  )

  // --------------------------------------------------- L19 (continue), malam
  await page.goto(`${DASAR}/level/P4-19`, { waitUntil: 'load' })
  await page.waitForTimeout(2400)
  await page.getByRole('button', { name: /malam|tema/i }).first().click()
  await page.waitForTimeout(900)
  await page.evaluate(() => window.scrollTo(0, 0))

  const malam = await page.evaluate(() => ({
    tema: document.documentElement.dataset.tema ?? '',
    lapisan: document.querySelectorAll('.lapisan-malam').length,
    penjelasan: (() => {
      const p = document.querySelector('[data-penjelasan]')
      if (!p) return null
      const warna = getComputedStyle(p).color
      return { warna, isi: (p.textContent ?? '').trim().length }
    })(),
  }))
  cek(`[${lebar}] mode malam aktif`, malam.tema === 'malam', `data-tema="${malam.tema}"`)
  cek(`[${lebar}] lapisan malam terpasang`, malam.lapisan > 0, `jumlah=${malam.lapisan}`)
  cek(
    `[${lebar}] panel penjelasan terisi di mode malam`,
    malam.penjelasan !== null && malam.penjelasan.isi > 100,
    malam.penjelasan ? `panjang=${malam.penjelasan.isi}` : 'panel tidak ada',
  )

  // `continue` diuji lewat hasil: angka 3 harus tidak tercetak.
  await tulisKode(
    page,
    'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i === 3) {\n    continue\n  }\n  console.log(i)\n  muncul += 1\n}',
  )
  const balonContinue = await balon(page)
  cek(
    `[${lebar}] L19: continue benar DITERIMA di mode malam`,
    diterima(balonContinue),
    balonContinue,
  )

  // `break` sebagai ganti `continue` HARUS ditolak — perulangan berhenti total.
  await tulisKode(
    page,
    'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i === 3) {\n    break\n  }\n  console.log(i)\n  muncul += 1\n}',
  )
  const balonBreak = await balon(page)
  cek(
    `[${lebar}] L19: break menggantikan continue DITOLAK`,
    ditolak(balonBreak),
    balonBreak,
  )

  await page.close()
}

await browser.close()

console.log('\n=== HASIL UJI P4 DI PERAMBAN ===')
for (const l of lulus) console.log(`  LULUS  ${l}`)
for (const g of gagal) console.log(`  GAGAL  ${g}`)
console.log(`\nLULUS ${lulus.length}, GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

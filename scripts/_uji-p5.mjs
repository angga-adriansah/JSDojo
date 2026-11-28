/*
 * BUKTI: P5 (FUNGSI DASAR) BENAR-BENAR BERMAIN DI PERAMBAN.
 *
 * KENAPA SKRIP INI ADA, PADAHAL TES SUDAH 408 LULUS:
 *   Tes render (JSDOM) TIDAK menjalankan sandbox dan TIDAK mengukur tata letak.
 *   Setiap cacat nyata di P2, P3, dan P4 muncul HANYA saat level dimainkan —
 *   termasuk yang paling parah (`dengan` hilang di perbatasan iframe→worker)
 *   yang membuat jawaban BENAR ditolak.
 *
 *   P5 punya risiko yang SAMA SEKALI BARU: nama fungsinya harus sampai ke
 *   worker lewat DUA perbatasan postMessage, dan fungsi pemain harus dipanggil
 *   DI DALAM lingkup tempat ia dideklarasikan. Kalau salah satu putus, kode
 *   yang benar mencetak kosong dan tampak seperti kode kosong — tanpa galat.
 *   Tidak ada tes Node yang bisa membuktikan rantai itu utuh.
 *
 * YANG DIPERIKSA DI SINI:
 *   1. Jawaban BENAR diterima — artinya nama fungsi sampai ke worker dan
 *      fungsinya benar-benar dipanggil.
 *   2. Jawaban yang MENGABAIKAN PARAMETER ditolak. Ini inti materi P5: satu
 *      kasus saja bisa diloloskan dengan `return 12` mati.
 *   3. Balon maskot yang melaporkan hasil (tidak ada kotak hasil terpisah).
 *   4. Adegan bergerak: papan angka besar terisi hasil fungsi.
 *   5. Tidak ada gulir mendatar di 1440 px MAUPUN 390 px.
 *   6. Maskot tetap di dalam layar.
 *
 * CARA PAKAI: dev server harus hidup di :3000. `node scripts/_uji-p5.mjs`
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const browser = await chromium.launch()

/*
  PROGRES AWAL — wajib, karena aplikasi melarang lompat level
  (`src/lib/akses.ts`). Bentuknya HARUS sama dengan yang ditulis aplikasi;
  bentuk yang salah mengunci SEMUA level.
*/
const SKRIP_PROGRES = `
  const level = {};
  for (let n = 1; n <= 24; n++) {
    level['P5-' + n] = {
      materi: 'P5',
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

  Kesalahan penguji yang nyata: balon penolakan berbunyi "Belum tepat. ...".
  Regex /tepat/ COCOK dengan kata "tepat" di dalamnya, sehingga penolakan yang
  BENAR dilaporkan sebagai "jawaban keliru diterima". Aplikasinya benar;
  penilainya yang salah. Karena itu yang dibaca adalah AWALAN pesan.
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

/** Teks di papan angka besar (hasil fungsi). */
async function angkaBesar(page) {
  const el = page.locator('[data-angka-besar]').first()
  if ((await el.count()) === 0) return ''
  return (await el.evaluate((n) => n.textContent ?? '')).trim()
}

for (const lebar of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: lebar, height: 1000 } })
  // Indikator dev Next menutupi sudut kiri bawah dan menelan klik.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })

  await page.goto(`${DASAR}/`, { waitUntil: 'load' })
  await page.evaluate(SKRIP_PROGRES)

  // ---------------------------------------------------------------- L15 (arrow)
  // Dipilih karena `const kaliTiga = (angka) => angka * 3` adalah bentuk yang
  // paling sering ditulis pemula di materi ini.
  await page.goto(`${DASAR}/level/P5-15`, { waitUntil: 'load' })
  await page.waitForTimeout(2600)
  await page.evaluate(() => window.scrollTo(0, 0))

  // Jawaban BENAR — membuktikan nama fungsi sampai ke worker DAN dipanggil.
  await tulisKode(page, 'const kaliTiga = (angka) => angka * 3\nlet hasilKali = kaliTiga(4)')
  const balonBenar = await balon(page)
  cek(
    `[${lebar}] L15 jawaban benar DITERIMA (fungsi sampai ke worker & dipanggil)`,
    diterima(balonBenar),
    balonBenar,
  )
  cek(
    `[${lebar}] bukan pesan "variabel belum dibuat" / fungsi tidak ada`,
    !/belum dibuat|tidak dikenal|belum ada di kodemu/i.test(balonBenar),
    balonBenar,
  )

  // Adegan: papan angka besar berisi hasil fungsi (12).
  const angka = await angkaBesar(page)
  cek(`[${lebar}] adegan menampilkan hasil fungsi`, angka === '12', `angka=${angka}`)

  // Jawaban yang MENGABAIKAN parameter — harus ditolak. Inilah inti materi P5:
  // `=> 12` benar untuk bahan 4, tetapi salah untuk 0 dan -2.
  await tulisKode(page, 'const kaliTiga = (angka) => 12\nlet hasilKali = kaliTiga(4)')
  const balonMati = await balon(page)
  cek(
    `[${lebar}] L15 nilai mati (=> 12) DITOLAK`,
    ditolak(balonMati),
    balonMati,
  )

  // ------------------------------------------------- L1 (fungsi pertama, teks)
  await page.goto(`${DASAR}/level/P5-1`, { waitUntil: 'load' })
  await page.waitForTimeout(2400)
  await page.evaluate(() => window.scrollTo(0, 0))

  await tulisKode(
    page,
    'function sapa() {\n  return "Halo, petualang!"\n}\n\nlet sapaan = sapa()',
  )
  const balonL1 = await balon(page)
  cek(`[${lebar}] L1 jawaban benar DITERIMA`, diterima(balonL1), balonL1)

  // Jawaban yang lupa `()` — menyimpan FUNGSINYA, bukan hasilnya.
  await tulisKode(
    page,
    'function sapa() {\n  return "Halo, petualang!"\n}\n\nlet sapaan = sapa',
  )
  const balonL1Salah = await balon(page)
  cek(`[${lebar}] L1 lupa () DITOLAK`, ditolak(balonL1Salah), balonL1Salah)

  // ------------------------------------------------------- L23 (array & return)
  await page.goto(`${DASAR}/level/P5-23`, { waitUntil: 'load' })
  await page.waitForTimeout(2400)
  await page.evaluate(() => window.scrollTo(0, 0))

  const kodeL23 = [
    'function cariPertama(daftar) {',
    '  for (const angka of daftar) {',
    '    if (angka > 10) {',
    '      return angka',
    '    }',
    '  }',
    '  return 0',
    '}',
    '',
    'let temu = cariPertama([5, 12, 20])',
  ].join('\n')
  await tulisKode(page, kodeL23)
  const balonL23 = await balon(page)
  cek(
    `[${lebar}] L23 jawaban benar DITERIMA (bahan berupa ARRAY sampai ke fungsi)`,
    diterima(balonL23),
    balonL23,
  )

  // Jawaban yang mengembalikan yang TERAKHIR, bukan yang pertama — hanya
  // terlihat kalau fungsinya dipanggil dengan urutan array yang berbeda.
  const kodeL23Salah = kodeL23
    .replace('      return angka', '      temu = angka')
    .replace('  return 0', '  return temu')
    .replace('let temu = cariPertama', 'let temu = 0\nlet abaikan = cariPertama')
  await tulisKode(page, kodeL23Salah)
  const balonL23Salah = await balon(page)
  cek(
    `[${lebar}] L23 "temuan terakhir" DITOLAK`,
    ditolak(balonL23Salah),
    balonL23Salah,
  )

  // Tata letak.
  const gulir = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    kode: (() => {
      const k = document.querySelector('[data-kolom-kode]')
      return k ? k.scrollWidth - k.clientWidth : 0
    })(),
  }))
  cek(`[${lebar}] tanpa gulir mendatar di halaman`, gulir.doc <= 0, `selisih=${gulir.doc}px`)
  cek(`[${lebar}] tanpa gulir mendatar di kolom kode`, gulir.kode <= 0, `selisih=${gulir.kode}px`)

  const kotakBalon = await kotakMaskot(page)
  cek(
    `[${lebar}] maskot di dalam layar`,
    kotakBalon !== null && kotakBalon.x >= 0 && kotakBalon.x + kotakBalon.width <= lebar + 1,
    kotakBalon ? `x=${Math.round(kotakBalon.x)} lebar=${Math.round(kotakBalon.width)}` : 'tidak ada',
  )

  await page.close()
}

await browser.close()

for (const x of lulus) console.log(`  LULUS  ${x}`)
for (const x of gagal) console.log(`  GAGAL  ${x}`)
console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

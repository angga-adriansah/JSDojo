/*
 * BUKTI VISUAL: MODE SIANG vs MODE MALAM.
 *
 * Pelajaran yang sudah dibayar mahal di proyek ini: pemeriksaan angka bisa
 * LULUS sementara gambarnya salah. Untuk pekerjaan visual, screenshot adalah
 * satu-satunya bukti yang bisa dipercaya.
 *
 * Yang diambil:
 *   1. Halaman pembuka — SIANG
 *   2. Halaman pembuka — MALAM
 *   3. Halaman level — MALAM (pastikan panel kode & penjelasan ikut gelap)
 *
 * CATATAN OPERASIONAL: skrip ini sempat gagal dengan "Execution context was
 * destroyed" karena dev server sedang Fast Refresh setelah berkas baru ditulis.
 * Itu bukan bug aplikasi. Karena itu di sini setiap navigasi menunggu `load`
 * DAN memberi jeda, serta `waitForTimeout` dipakai alih-alih `networkidle`
 * (yang tidak pernah selesai di Next.js dev).
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

/** Membaca warna yang BENAR-BENAR dihitung peramban. */
const warna = (sel, prop) =>
  page.evaluate(
    ([s, p]) => {
      const el = document.querySelector(s)
      return el ? getComputedStyle(el).getPropertyValue(p).trim() : '(tidak ada)'
    },
    [sel, prop],
  )

const lapor = async (judul) => {
  const tema = await page.evaluate(() => document.documentElement.dataset.tema)
  const bg = await warna('body', 'background-color')
  const teks = await warna('body', 'color')
  console.log(`${judul}: tema=${tema} bg=${bg} teks=${teks}`)
}

await page.goto(`${DASAR}/`, { waitUntil: 'load' })
await page.waitForTimeout(2500)
await lapor('SIANG ')
await page.screenshot({ path: 'scripts/bukti-siang.png' })

const tombol = page.locator('[data-tombol-tema]')
console.log('tombol tema di DOM :', await tombol.count())
console.log('label tombol       :', await tombol.getAttribute('aria-label'))

await tombol.click()
await page.waitForTimeout(900)
await lapor('MALAM ')
await page.screenshot({ path: 'scripts/bukti-malam.png' })

// Bukti lapisan malam benar-benar TAMPIL, bukan hanya tidak error.
const siangLapisan = await page.evaluate(() =>
  Array.from(document.querySelectorAll('.lapisan-malam')).map(
    (el) => getComputedStyle(el).display,
  ),
)
console.log('display lapisan malam:', JSON.stringify(siangLapisan))

/*
  Balik ke siang lalu periksa lapisan disembunyikan lagi. Tanpa langkah ini,
  "lapisan malam tampil" bisa saja berarti display-nya tidak pernah diatur.
*/
await tombol.click()
await page.waitForTimeout(500)
const balik = await page.evaluate(() =>
  Array.from(document.querySelectorAll('.lapisan-malam')).map(
    (el) => getComputedStyle(el).display,
  ),
)
console.log('display saat siang  :', JSON.stringify(balik))

// Malam lagi, lalu pindah halaman untuk memastikan tema bertahan.
await tombol.click()
await page.waitForTimeout(500)
await page.goto(`${DASAR}/level/P1-2`, { waitUntil: 'load' })
await page.waitForTimeout(2500)
console.log(
  'tema bertahan setelah pindah halaman:',
  await page.evaluate(() => document.documentElement.dataset.tema),
)
await lapor('LEVEL ')
await page.screenshot({ path: 'scripts/bukti-level-malam.png' })

await browser.close()

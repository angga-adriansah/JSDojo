/*
 * APAKAH TOMBOL TEMA ADA DI SEMUA HALAMAN — DAN HANYA SATU PER LAYAR?
 *
 * Dua hal yang diuji, keduanya bisa gagal tanpa terlihat dari kode:
 *   1. Jumlahnya HARUS tepat 1 di setiap rute. Sebelum perbaikan: 1 di `/` dan
 *      0 di empat rute lain. Kalau Navbar dan layout sama-sama memasangnya,
 *      jumlahnya jadi 2 — itu juga salah, dan lebih membingungkan pemain.
 *   2. Tombolnya HARUS benar-benar bisa diklik dan mengubah tema. Tombol yang
 *      ada di DOM tetapi tertutup lapisan lain terhitung "ada" oleh tes DOM
 *      biasa, jadi di sini benar-benar ditekan.
 */
import { chromium } from 'playwright'

const RUTE = ['/', '/tingkat', '/tingkat/1', '/materi/P1', '/level/P1-2', '/halaman-tidak-ada']

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

let gagal = 0
const cek = (nama, ok, ket) => {
  if (!ok) gagal += 1
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama}${ket ? ' — ' + ket : ''}`)
}

for (const rute of RUTE) {
  await page.goto(`http://localhost:3000${rute}`, { waitUntil: 'load', timeout: 30000 })
  await page.waitForTimeout(1600)

  const jumlah = await page.locator('[data-tombol-tema]').count()
  cek(`tepat satu tombol tema di ${rute}`, jumlah === 1, `jumlah=${jumlah}`)

  if (jumlah !== 1) continue

  // Benar-benar ditekan — bukan sekadar diperiksa keberadaannya.
  const sebelum = await page.evaluate(() => document.documentElement.dataset.tema)
  const terkunci = await page
    .locator('[data-tombol-tema]')
    .click({ timeout: 4000 })
    .then(() => false)
    .catch((e) => String(e.message).includes('intercept'))
  await page.waitForTimeout(400)
  const sesudah = await page.evaluate(() => document.documentElement.dataset.tema)
  cek(
    `tombol tema bisa ditekan di ${rute}`,
    sebelum !== sesudah,
    terkunci ? 'tertutup elemen lain' : `${sebelum} → ${sesudah}`,
  )
}

// Kembalikan tema ke siang supaya tangkapan layar berikutnya bersih.
await page.evaluate(() => {
  localStorage.setItem('jsdojo:tema', 'siang')
})
await browser.close()

console.log(`\nGAGAL: ${gagal}`)
process.exit(gagal > 0 ? 1 : 0)

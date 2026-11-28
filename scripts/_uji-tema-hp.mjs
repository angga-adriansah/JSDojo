/*
 * TOMBOL TEMA DI LAYAR SEMPIT (HP DAN TABLET).
 *
 * Posisi `fixed` yang benar di desktop bisa bertabrakan di layar 390px:
 * navbar, tombol Masuk, dan tombol tema berebut ruang yang sama. Di sini
 * tombolnya BENAR-BENAR ditekan, karena tombol yang ada tetapi tertutup
 * lapisan lain tetap terhitung "ada" oleh pemeriksaan DOM biasa.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()
let gagal = 0
const cek = (n, ok, k) => {
  if (!ok) gagal += 1
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${n}${k ? ' — ' + k : ''}`)
}

for (const vp of [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
]) {
  const page = await browser.newPage({ viewport: vp })
  for (const rute of ['/', '/tingkat', '/level/P1-2']) {
    await page.goto(`http://localhost:3000${rute}`, { waitUntil: 'load', timeout: 30000 })
    await page.waitForTimeout(1500)

    const n = await page.locator('[data-tombol-tema]').count()
    let bisa = false
    if (n === 1) {
      const sebelum = await page.evaluate(() => document.documentElement.dataset.tema)
      await page
        .locator('[data-tombol-tema]')
        .click({ timeout: 4000 })
        .catch(() => {})
      await page.waitForTimeout(350)
      const sesudah = await page.evaluate(() => document.documentElement.dataset.tema)
      bisa = sebelum !== sesudah
    }
    cek(`${vp.width}px  ${rute}`, n === 1 && bisa, `tombol=${n} bisaDitekan=${bisa}`)
  }
  await page.close()
}

await browser.close()
console.log(`\nGAGAL: ${gagal}`)
process.exit(gagal > 0 ? 1 : 0)

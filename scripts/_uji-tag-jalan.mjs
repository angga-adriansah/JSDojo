/*
 * BUKTI: TAG NAMA MENGIKUTI ISI VARIABEL.
 *
 * Inti pelajaran level 2 adalah SATU wadah, ISINYA yang berubah. Bukti yang
 * benar bukan "tag muncul", tetapi: ganti nilainya → tag berganti, manusianya
 * tetap satu. Skrip ini menguji dua nilai berbeda dan membandingkan hasilnya.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

const jalankan = async (no, kode) => {
  await page.goto(`http://localhost:3000/level/P1-${no}`, { waitUntil: 'load' })
  await page.waitForTimeout(1800)
  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(kode)
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
  await page.waitForTimeout(2200)

  const tag = await page.locator('[data-tag-nama] text').first().evaluate((n) => n.textContent)
  const manusia = await page.locator('svg g[data-makhluk]').count()
  return { tag, manusia }
}

const a = await jalankan(2, 'let nama = "Budi"')
console.log(`nama = "Budi" → tag "${a.tag}" | grup makhluk=${a.manusia}`)
await page.locator('svg').first().screenshot({ path: 'scripts/bukti-L2-budi.png' })

const b = await jalankan(2, 'let nama = "Siti"')
console.log(`nama = "Siti" → tag "${b.tag}" | grup makhluk=${b.manusia}`)
await page.locator('svg').first().screenshot({ path: 'scripts/bukti-L2-siti.png' })

console.log(
  a.tag === 'BUDI' && b.tag === 'SITI' && a.manusia === b.manusia
    ? 'LULUS: tag mengikuti isi variabel, jumlah makhluk tetap'
    : 'GAGAL: tag tidak mengikuti variabel atau jumlah makhluk berubah',
)

await browser.close()

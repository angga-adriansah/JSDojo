/*
 * MEMOTONG AREA ADEGAN dan memperbesarnya, supaya cacat kecil terlihat.
 *
 * Kenapa perlu: screenshot halaman penuh memperkecil kanvas adegan sampai
 * makhluk 20 px. Cacat seperti "pohon menyatu dengan tanah" dan "rumput
 * tertutup" tidak kelihatan di ukuran itu, padahal itu justru yang membuat
 * aplikasi terasa rusak bagi pemain.
 */
import { chromium } from 'playwright'

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1000 } })

for (const nomor of [1, 5, 6, 10, 12, 17, 23, 25]) {
  await halaman.goto(`http://localhost:3000/level/P1-${nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(700)
  const svg = halaman.locator('svg[role="img"]').first()
  await svg.screenshot({ path: `scripts/_shot/adegan-zoom-${nomor}.png` })
  console.log(`adegan-zoom-${nomor}.png`)
}

await peramban.close()

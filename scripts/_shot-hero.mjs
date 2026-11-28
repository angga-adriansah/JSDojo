// Tangkapan layar hero lengkap di beberapa viewport, untuk diperiksa dengan mata.
//
// Yang dijepret: bagian atas halaman (hero + pemandangan) sampai zona pink,
// supaya hewan di bawah pohon dan di tepi danau terlihat.
import { chromium } from 'playwright'

const peramban = await chromium.launch()

for (const [nama, w, h] of [
  ['desktop', 1280, 860],
  ['tablet', 768, 900],
  ['hp', 390, 844],
]) {
  const halaman = await peramban.newPage({ viewport: { width: w, height: h } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(1500)
  await halaman.screenshot({ path: `scripts/tangkapan/hero-${nama}.png` })
  await halaman.close()
  console.log('tangkapan:', nama)
}

await peramban.close()

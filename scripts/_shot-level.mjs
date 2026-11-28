// Tangkapan layar halaman level — untuk DILIHAT, bukan diukur.
//
// KENAPA: setiap cacat visual di proyek ini ditemukan dari melihat gambar,
// bukan dari tes. Tes menjaga perilaku; mata menjaga rupa.
import { chromium } from 'playwright'

const peramban = await chromium.launch()
const ukuran = [
  ['hp', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1280, 1000],
]

for (const [nama, lebar, tinggi] of ukuran) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000/level/P1-3', { waitUntil: 'load', timeout: 60000 })
  await halaman.locator('textarea#kode-pemain, .cm-content').first().waitFor({ state: 'visible' })
  await halaman.waitForTimeout(700)
  await halaman.screenshot({ path: `shot-level-${nama}.png`, fullPage: true })
  await halaman.goto('http://localhost:3000/materi/P1', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(700)
  await halaman.screenshot({ path: `shot-peta-${nama}.png`, fullPage: true })
  await halaman.goto('http://localhost:3000/tingkat', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(700)
  await halaman.screenshot({ path: `shot-tingkat-${nama}.png`, fullPage: true })
  await halaman.close()
  console.log('selesai', nama)
}

await peramban.close()

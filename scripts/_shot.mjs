// Mengambil tangkapan layar halaman pembuka untuk memeriksa hasil visual.
// Pakai: node scripts/_shot.mjs  (server harus sudah jalan di :3000)
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const URL = process.env.URL ?? 'http://localhost:3000'
const KELUAR = 'scripts/tangkapan'
mkdirSync(KELUAR, { recursive: true })

const peramban = await chromium.launch()

// Desktop
const desktop = await peramban.newPage({ viewport: { width: 1280, height: 900 } })
await desktop.goto(URL, { waitUntil: 'load', timeout: 60000 })
await desktop.waitForTimeout(400)
await desktop.screenshot({ path: `${KELUAR}/pembuka-desktop.png` })

// Parallax: gerakkan kursor ke kanan atas lalu ke kiri bawah
const kotak = await desktop.locator('[data-parallax]').boundingBox()
if (kotak) {
  await desktop.mouse.move(kotak.x + kotak.width * 0.9, kotak.y + kotak.height * 0.2)
  await desktop.waitForTimeout(250)
  await desktop.screenshot({ path: `${KELUAR}/pembuka-parallax-kanan.png` })

  await desktop.mouse.move(kotak.x + kotak.width * 0.1, kotak.y + kotak.height * 0.95)
  await desktop.waitForTimeout(250)
  await desktop.screenshot({ path: `${KELUAR}/pembuka-parallax-kiri.png` })

  // Baca transform tiap lapisan untuk membuktikan parallax bekerja
  const lapisan = await desktop.evaluate(() =>
    Array.from(document.querySelectorAll('[data-parallax-depth]')).map((el) => ({
      depth: el.getAttribute('data-parallax-depth'),
      transform: el.style.transform,
    })),
  )
  console.log('Lapisan setelah kursor di kiri bawah:')
  for (const l of lapisan) console.log(`  depth ${l.depth}: ${l.transform}`)
}

// Mobile
const mobile = await peramban.newPage({ viewport: { width: 390, height: 844 } })
await mobile.goto(URL, { waitUntil: 'load', timeout: 60000 })
await mobile.waitForTimeout(400)
await mobile.screenshot({ path: `${KELUAR}/pembuka-mobile.png`, fullPage: true })

// Cek tidak ada gulir horizontal di mobile (Â§checklist)
const gulirHorizontal = await mobile.evaluate(
  () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
)
console.log(`Gulir horizontal di mobile: ${gulirHorizontal ? 'ADA (MASALAH)' : 'tidak ada'}`)

await peramban.close()
console.log(`Tangkapan layar disimpan di ${KELUAR}/`)


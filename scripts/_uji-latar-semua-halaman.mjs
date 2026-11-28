/*
 * APAKAH LATAR MENGHALANGI KLIK DI HALAMAN LAIN?
 *
 * Pembungkus latar memakai `fixed inset-0`, jadi ia menutupi SELURUH layar.
 * Kalau ia menangkap klik, tidak ada satu pun tombol yang bisa ditekan di
 * halaman mana pun — kerusakan total yang tidak terlihat dari kode.
 *
 * Skrip ini membuktikannya dengan CARA YANG PALING KUAT: benar-benar MENGKLIK
 * tombol lalu memeriksa apakah keadaannya berubah. Bukan sekadar memeriksa
 * z-index, karena z-index bisa benar sementara ada elemen lain menutupi.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })

const lapor = (nama, ok, ket) => console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama}${ket ? ' — ' + ket : ''}`)
let gagal = 0
const cek = (nama, ok, ket) => {
  if (!ok) gagal += 1
  lapor(nama, ok, ket)
}

// ---- 1. Tombol tema di beranda bisa diklik ----
await page.goto('http://localhost:3000/', { waitUntil: 'load' })
await page.waitForTimeout(2200)
const sebelum = await page.evaluate(() => document.documentElement.dataset.tema)
await page.locator('[data-tombol-tema]').click({ timeout: 5000 })
await page.waitForTimeout(500)
const sesudah = await page.evaluate(() => document.documentElement.dataset.tema)
cek('tombol tema bisa diklik di beranda', sebelum !== sesudah, `${sebelum} → ${sesudah}`)

// ---- 2. Tautan di /tingkat bisa diklik (navigasi benar-benar terjadi) ----
await page.goto('http://localhost:3000/tingkat', { waitUntil: 'load' })
await page.waitForTimeout(1500)
await page.locator('a[href="/tingkat/1"]').first().click({ timeout: 5000 }).catch(() => {})
await page.waitForTimeout(1500)
cek('tautan tingkatan bisa diklik', page.url().includes('/tingkat/1'), page.url())

// ---- 3. Pemandangan ADA dan TERLIHAT di halaman non-pembuka ----
for (const rute of ['/tingkat', '/tingkat/1', '/level/P1-2']) {
  await page.goto(`http://localhost:3000${rute}`, { waitUntil: 'load' })
  await page.waitForTimeout(1800)
  const info = await page.evaluate(() => {
    const svg = Array.from(document.querySelectorAll('svg')).find((s) =>
      s.querySelector('[data-parallax-depth]'),
    )
    if (!svg) return { ada: false }
    const r = svg.getBoundingClientRect()
    const cs = getComputedStyle(svg)
    // Hitung berapa lapisan yang punya kedalaman parallax (bukti pemandangan utuh).
    const lapisan = svg.querySelectorAll('[data-parallax-depth]').length
    return {
      ada: true,
      lebar: Math.round(r.width),
      tinggi: Math.round(r.height),
      display: cs.display,
      lapisan,
      // Apakah elemen di titik tengah layar adalah pemandangan (artinya tertutup)
      // atau konten?
      titikTengah: document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.tagName,
    }
  })
  cek(
    `pemandangan tampil di ${rute}`,
    info.ada && info.lebar > 0 && info.tinggi > 0 && info.display !== 'none',
    info.ada ? `${info.lebar}×${info.tinggi}px, ${info.lapisan} lapisan` : 'tidak ada',
  )
}

await page.screenshot({ path: 'scripts/bukti-latar-tingkat.png' })
await page.goto('http://localhost:3000/level/P1-2', { waitUntil: 'load' })
await page.waitForTimeout(1800)
await page.screenshot({ path: 'scripts/bukti-latar-level.png' })

console.log(`\nGAGAL: ${gagal}`)
await browser.close()
process.exit(gagal > 0 ? 1 : 0)

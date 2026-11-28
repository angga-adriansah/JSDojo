/*
 * MEMOTRET PANEL PENJELASAN YANG MEMBENTANG PENUH.
 *
 * Permintaan pemilik: "penjelasan itu ada di bawanya full lebar dari kiri ke
 * kanan, jadi 2 kolom 1 baris jika di grid".
 *
 * Skrip ini menggulir ke panel penjelasan lalu memotretnya, supaya bukti
 * visualnya benar-benar memperlihatkan panel itu — bukan bagian atas halaman.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'

const peramban = await chromium.launch()
const konteks = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const halaman = await konteks.newPage()

await halaman.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1200)

// Gulir sampai panel penjelasan terlihat.
await halaman.evaluate(() => {
  const p = document.querySelector('[data-penjelasan]')
  if (p) p.scrollIntoView({ block: 'center' })
})
await halaman.waitForTimeout(600)
await halaman.screenshot({ path: 'scripts/_shot/penjelasan-penuh-laptop.png' })

// Ukur lebar panel vs lebar layar, sebagai bukti angka.
const ukuran = await halaman.evaluate(() => {
  const p = document.querySelector('[data-penjelasan]')
  const r = p?.getBoundingClientRect()
  return { lebar: r ? Math.round(r.width) : 0, layar: window.innerWidth }
})
console.log(`lebar panel penjelasan: ${ukuran.lebar}px dari layar ${ukuran.layar}px`)

// HP juga: penjelasan harus selebar layar tanpa gulir samping.
await halaman.setViewportSize({ width: 390, height: 844 })
await halaman.waitForTimeout(600)
await halaman.evaluate(() => {
  const p = document.querySelector('[data-penjelasan]')
  if (p) p.scrollIntoView({ block: 'start' })
})
await halaman.waitForTimeout(400)
await halaman.screenshot({ path: 'scripts/_shot/penjelasan-penuh-hp.png' })

await konteks.close()
await peramban.close()

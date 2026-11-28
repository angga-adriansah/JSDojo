/*
 * TANGKAPAN LAYAR LATAR — SATU PER RUTE.
 *
 * Kesalahan skrip sebelumnya: `/tingkat` dan `/level/P1-2` menghasilkan gambar
 * yang SAMA karena keduanya menulis ke path yang sama. Untuk pekerjaan visual,
 * screenshot yang salah label lebih buruk daripada tidak ada screenshot — ia
 * membuat orang mengira sudah memeriksa sesuatu yang belum.
 */
import { chromium } from 'playwright'

const RUTE = [
  ['/', 'beranda'],
  ['/tingkat', 'tingkat'],
  ['/tingkat/1', 'tingkat-1'],
  ['/materi/p1', 'materi-p1'],
  ['/level/P1-2', 'level'],
  ['/masuk', 'masuk'],
]

const browser = await chromium.launch()

for (const tema of ['siang', 'malam']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('jsdojo:tema', t)
    } catch {
      /* abaikan */
    }
  }, tema)

  for (const [rute, nama] of RUTE) {
    await page.goto(`http://localhost:3000${rute}`, { waitUntil: 'load', timeout: 30000 })
    await page.waitForTimeout(1800)
    const jalur = `scripts/bukti-${tema}-${nama}.png`
    await page.screenshot({ path: jalur })
    console.log(`${tema.padEnd(6)} ${rute.padEnd(14)} -> ${jalur}`)
  }
  await page.close()
}

await browser.close()

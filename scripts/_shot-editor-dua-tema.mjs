/*
 * BUKTI AKHIR: EDITOR TERBACA DI KEDUA TEMA.
 *
 * Mengetik SATU baris berisi semua kategori sintaks, lalu mengambil tangkapan
 * layar pada mode malam DAN mode siang. Keduanya harus terbaca.
 *
 * Kenapa perlu diuji juga di siang: perbaikan sintaks memakai `!important`
 * yang bisa saja menimpa warna siang yang sudah benar. Tanpa pemeriksaan ini,
 * memperbaiki malam bisa merusak siang tanpa ketahuan.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()

for (const tema of ['malam', 'siang']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('jsdojo:tema', t)
    } catch {
      /* abaikan */
    }
  }, tema)

  await page.goto('http://localhost:3000/level/P1-2', { waitUntil: 'load' })
  await page.waitForTimeout(2200)

  await page.locator('.cm-content').click()
  await page.keyboard.insertText('// komentar\nlet angka = 45000\nconsole.log("halo", angka)')
  await page.waitForTimeout(700)

  const warna = await page.evaluate(() => {
    const ambil = (kelas) => {
      const el = document.querySelector(`.cm-line .${CSS.escape(kelas)}`)
      return el ? getComputedStyle(el).color : '(tidak ada)'
    }
    return {
      tema: document.documentElement.dataset.tema,
      kunci: ambil('ͼb'),
      nilai: ambil('ͼd'),
      komentar: ambil('ͼm'),
    }
  })
  console.log(`${tema.padEnd(6)} tema=${warna.tema} kunci=${warna.kunci} nilai=${warna.nilai} komentar=${warna.komentar}`)

  await page.screenshot({ path: `scripts/bukti-editor-${tema}.png` })
  await page.close()
}

await browser.close()

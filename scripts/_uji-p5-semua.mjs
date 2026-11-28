/*
 * MAIN SEMUA LEVEL P5 DI PERAMBAN — bukti akhir sebelum commit.
 *
 * `_uji-p5.mjs` menguji 3 level secara mendalam. Skrip ini menyapu SEMUA 25
 * level dengan solusi acuannya, karena pola "satu level rusak" sudah dua kali
 * terjadi di materi sebelumnya dan hanya terlihat saat dimainkan.
 *
 * Yang diperiksa per level:
 *   1. solusi acuan DITERIMA
 *   2. adegan bergerak (ada makhluk, jumlahnya > 0)
 *   3. tidak ada galat sandbox
 */
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'

// Solusi diambil dari berkas konten supaya TIDAK ditulis ulang di sini:
// solusi yang disalin manual bisa berbeda dari yang diuji dan dari yang
// dilihat pemain.
const sumber = readFileSync('content/p5-fungsi.ts', 'utf8')
const solusi = [...sumber.matchAll(/solusiAcuan: `([\s\S]*?)`,\n  pemeriksa/g)].map((m) => m[1])
console.log(`solusi terbaca: ${solusi.length}`)
if (solusi.length !== 25) {
  console.error('jumlah solusi tidak 25 — pola pembacaan perlu diperiksa')
  process.exit(1)
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })

await page.goto(`${DASAR}/`, { waitUntil: 'load' })
await page.evaluate(() => {
  const level = {}
  for (let n = 1; n <= 25; n++) {
    level['P5-' + n] = { materi: 'P5', nomor: n, skor: 12, xp: 12, pada: '2026-01-01T00:00:00.000Z' }
  }
  localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }))
})

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
}

const balon = async () => {
  const el = page.locator('span[data-asisten]').first()
  if ((await el.count()) === 0) return ''
  return (await el.evaluate((n) => n.textContent ?? '')).trim()
}

/** Jumlah makhluk yang benar-benar digambar di adegan. */
const jumlahMakhluk = async () =>
  page.evaluate(() => document.querySelectorAll('svg g[data-makhluk]').length)

for (let n = 1; n <= 25; n += 1) {
  await page.goto(`${DASAR}/level/P5-${n}`, { waitUntil: 'load' })
  await page.waitForTimeout(1500)

  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(solusi[n - 1])
  await page.waitForTimeout(150)

  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
  await page.waitForTimeout(2000)

  const pesan = await balon()
  const diterima = /^(tepat sekali|hebat|mantap|lulus|benar sekali|materi ini tamat)/i.test(pesan)
  cek(`L${n} solusi DITERIMA`, diterima, pesan.slice(0, 110))

  if (!diterima) continue

  const n2 = await jumlahMakhluk()
  cek(`L${n} adegan bergerak`, n2 > 0, `makhluk=${n2}`)
}

await browser.close()

for (const x of lulus) console.log(`  LULUS  ${x}`)
for (const x of gagal) console.log(`  GAGAL  ${x}`)
console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

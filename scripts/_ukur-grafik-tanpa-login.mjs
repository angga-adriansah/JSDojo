/*
 * UKUR TINGGI BATANG GRAFIK, tanpa perlu login.
 *
 * KENAPA: tangkapan layar /profil menunjukkan angka ("5/25", "3/25") dan label
 * ("P1", "P2") ada, tetapi BATANGNYA tidak terlihat. Yang menentukan bukan
 * keberadaan elemen, melainkan tinggi pikselnya.
 *
 * Halaman diukur apa adanya; kalau perlu login, skrip melaporkan bahwa grafik
 * tidak ada dan berhenti dengan jelas.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.goto('http://localhost:3000/profil', { waitUntil: 'domcontentloaded', timeout: 90_000 })

const ada = await page.locator('[data-grafik-progres]').count()
console.log('grafik ada:', ada)

if (ada === 0) {
  const teks = await page.evaluate(() => document.body.innerText.slice(0, 300))
  console.log('halaman menampilkan:', teks.replace(/\s+/g, ' '))
  await browser.close()
  process.exit(2)
}

const ukur = await page.evaluate(() => {
  const g = document.querySelector('[data-grafik-progres]')
  const baris = g.firstElementChild?.nextElementSibling // div wadah batang
  const kolom = baris ? Array.from(baris.children).slice(0, 3) : []

  const rinci = kolom.map((k) => {
    const anak = Array.from(k.children)
    const rel = anak.find((a) => a.className.includes('relative'))
    const isi = rel ? Array.from(rel.children) : []
    return {
      tinggiKolom: Math.round(k.getBoundingClientRect().height),
      anak: anak.map((a) => ({
        tinggi: Math.round(a.getBoundingClientRect().height),
        peran: a.tagName.toLowerCase(),
        tinggiGaya: a.style?.height || '-',
      })),
      tinggiRel: rel ? Math.round(rel.getBoundingClientRect().height) : null,
      isi: isi.map((i) => ({
        tinggi: Math.round(i.getBoundingClientRect().height),
        tinggiGaya: i.style?.height || '-',
        kelas: String(i.className).slice(0, 50),
      })),
    }
  })

  return {
    tinggiWadah: baris ? Math.round(baris.getBoundingClientRect().height) : null,
    tinggiGrafik: Math.round(g.getBoundingClientRect().height),
    contoh: rinci,
  }
})

console.log(JSON.stringify(ukur, null, 2))
await page.screenshot({ path: 'scripts/_bukti-grafik.png', clip: { x: 480, y: 140, width: 950, height: 300 } })
await browser.close()

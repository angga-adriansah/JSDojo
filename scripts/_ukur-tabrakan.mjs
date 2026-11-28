// Mengukur TABRAKAN antara SEMUA elemen latar dan SEMUA teks/kontrol halaman.
//
// Pelajaran dari kegagalan sebelumnya: mengukur matahari terhadap judul saja
// tidak cukup. Matahari ternyata menabrak MENU NAVBAR, dan kupu-kupu menabrak
// SUBJUDUL. Jadi sekarang diperiksa terhadap seluruh elemen teks yang terlihat:
// header (navbar), h1, semua <p>, semua <a>, semua <button>.
//
// Satu pengecualian yang disengaja: teks DIDALAM zona pink (di bawah hero)
// tidak pernah bertabrakan dengan latar karena latar hanya setinggi hero.
import { chromium } from 'playwright'

const peramban = await chromium.launch()
let semuaAman = true

const LAPISAN = {
  matahari: '[data-parallax-depth="0.2"]',
  awanDanHewanUdara: '[data-parallax-depth="0.25"]',
  gunung: '[data-parallax-depth="0.8"]',
  danau: '[data-parallax-depth="1.3"]',
  pohonDanHewanDarat: '[data-parallax-depth="2.0"]',
}

for (const [nama, lebar, tinggi] of [
  ['HP kecil', 360, 640],
  ['HP umum', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1280, 900],
  ['desktop besar', 1920, 1080],
]) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(500)

  const hasil = await halaman.evaluate((lapisan) => {
    const hero = document.querySelector('section')
    const svg = document.querySelector('[data-parallax] svg')

    // Kumpulkan elemen teks/kontrol DI DALAM hero saja.
    const teks = Array.from(hero.querySelectorAll('header, h1, p, a, button'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.width === 0 || r.height === 0) return false
        // Hanya elemen yang benar-benar berteks
        return el.textContent.trim().length > 0
      })
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        isi: (el.textContent || '').trim().slice(0, 28).replace(/\s+/g, ' '),
        r: el.getBoundingClientRect(),
      }))

    const keluhan = []

    for (const [namaLapis, sel] of Object.entries(lapisan)) {
      const g = svg.querySelector(sel)
      if (!g) continue
      const rL = g.getBoundingClientRect()
      for (const t of teks) {
        const kiri = Math.max(rL.left, t.r.left)
        const kanan = Math.min(rL.right, t.r.right)
        const atas = Math.max(rL.top, t.r.top)
        const bawah = Math.min(rL.bottom, t.r.bottom)
        const luas = Math.max(0, kanan - kiri) * Math.max(0, bawah - atas)
        if (luas > 40) {
          keluhan.push({
            lapisan: namaLapis,
            teks: `${t.tag} "${t.isi}"`,
            luas: Math.round(luas),
          })
        }
      }
    }

    return keluhan
  }, LAPISAN)

  if (hasil.length === 0) {
    console.log(`${nama.padEnd(15)} AMAN`)
  } else {
    semuaAman = false
    console.log(`${nama.padEnd(15)} ${hasil.length} TABRAKAN`)
    for (const k of hasil) {
      console.log(`   ${k.lapisan.padEnd(18)} x ${k.teks.padEnd(34)} ${k.luas}px²`)
    }
  }

  await halaman.close()
}

await peramban.close()
console.log(`\n=> ${semuaAman ? 'TIDAK ADA TABRAKAN' : 'MASIH ADA TABRAKAN'}`)

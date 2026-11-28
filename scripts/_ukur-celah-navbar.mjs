// Mengukur celah antara LOGO dan MENU navbar, lalu menerjemahkannya ke
// koordinat kanvas SVG (240 x 320).
//
// Permintaan pemilik: "matahari bikin posisinya di antara logo dan navbar"
// -> matahari duduk di celah kosong antara logo JSDojo (kiri) dan menu
//    Materi/Cara Kerja/Tentang (tengah), jadi tidak menabrak keduanya.
//
// Cara kerja: ambil kotak logo + kotak menu dalam piksel layar, lalu ubah ke
// koordinat kanvas memakai getScreenCTM() terbalik dari SVG latar.
import { chromium } from 'playwright'

const peramban = await chromium.launch()

for (const [nama, lebar, tinggi] of [
  ['HP kecil', 360, 640],
  ['HP umum', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1280, 900],
  ['desktop besar', 1920, 1080],
]) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(400)

  const m = await halaman.evaluate(() => {
    const svg = document.querySelector('[data-parallax] svg')
    const header = document.querySelector('header')

    // Logo = <a> pertama di header; menu = <nav> di dalam header.
    const logo = header.querySelector('a')
    const menu = header.querySelector('nav')

    // Ubah kotak layar -> koordinat kanvas SVG.
    const ctm = svg.getScreenCTM()
    const inv = ctm.inverse()
    const keKanvas = (r) => {
      const kiriAtas = new DOMPoint(r.left, r.top).matrixTransform(inv)
      const kananBawah = new DOMPoint(r.right, r.bottom).matrixTransform(inv)
      return {
        x1: Math.round(kiriAtas.x),
        x2: Math.round(kananBawah.x),
        y1: Math.round(kiriAtas.y),
        y2: Math.round(kananBawah.y),
      }
    }

    return {
      logo: logo ? keKanvas(logo.getBoundingClientRect()) : null,
      menu: menu ? keKanvas(menu.getBoundingClientRect()) : null,
      header: header ? keKanvas(header.getBoundingClientRect()) : null,
    }
  })

  const celahKiri = m.logo.x2
  const celahKanan = m.menu ? m.menu.x1 : 240
  const tengah = Math.round((celahKiri + celahKanan) / 2)

  console.log(`${nama.padEnd(15)} logo x ${m.logo.x1}..${m.logo.x2}  menu x ${m.menu.x1}..${m.menu.x2}`)
  console.log(`   header y ${m.header.y1}..${m.header.y2}  |  celah x ${celahKiri}..${celahKanan} (tengah ${tengah}, lebar ${celahKanan - celahKiri})`)

  await halaman.close()
}

await peramban.close()

// Mengukur tabrakan antara MATAHARI dan JUDUL.
//
// Pemilik melihat matahari menimpa tulisan "Kode kecil." di desktop dan mobile.
// Matahari ada di dalam SVG latar (kanvas 240x320 yang diregangkan ke seluruh
// hero), jadi tabrakan harus dihitung dari posisi NYATA di layar, bukan dari
// koordinat kanvas.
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
    const judul = document.querySelector('h1')
    const latar = document.querySelector('[data-parallax]')
    const svg = latar.querySelector('svg')

    // Matahari = grup dengan data-parallax-depth="0.2"
    const matahari = svg.querySelector('[data-parallax-depth="0.2"]')

    const rJ = judul.getBoundingClientRect()
    const rM = matahari.getBoundingClientRect()

    // Irisan persegi
    const kiri = Math.max(rJ.left, rM.left)
    const kanan = Math.min(rJ.right, rM.right)
    const atas = Math.max(rJ.top, rM.top)
    const bawah = Math.min(rJ.bottom, rM.bottom)
    const luasIris = Math.max(0, kanan - kiri) * Math.max(0, bawah - atas)

    return {
      judul: `${Math.round(rJ.left)}..${Math.round(rJ.right)} x ${Math.round(rJ.top)}..${Math.round(rJ.bottom)}`,
      matahari: `${Math.round(rM.left)}..${Math.round(rM.right)} x ${Math.round(rM.top)}..${Math.round(rM.bottom)}`,
      luasIris: Math.round(luasIris),
    }
  })

  console.log(`${nama.padEnd(15)} iris=${String(m.luasIris).padStart(6)}px²  ${m.luasIris === 0 ? 'AMAN' : 'TABRAKAN'}`)
  console.log(`   judul    ${m.judul}`)
  console.log(`   matahari ${m.matahari}`)

  await halaman.close()
}

await peramban.close()

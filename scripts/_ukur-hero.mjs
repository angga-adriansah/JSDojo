// MENGUKUR CACAT HERO secara geometris, memakai transformasi SVG yang sebenarnya.
//
// Dua syarat pemilik:
//   1. Pemandangan PENUH selebar layar (tidak ada celah kanvas di kiri/kanan).
//   2. Tidak ada bagian gambar yang TERTUTUP kartu CTA.
//
// Cara mengukur yang benar: pakai `getScreenCTM()` milik SVG, lalu petakan
// kotak gambar (viewBox 240x112) ke koordinat layar. Hasilnya dibandingkan
// dengan kotak kartu CTA — bukan menebak dari tangkapan layar.
import { chromium } from 'playwright'

const peramban = await chromium.launch()
let lulusSemua = true

const daftar = [
  ['HP kecil', 360, 640],
  ['HP umum', 390, 844],
  ['HP besar', 430, 932],
  ['tablet', 768, 1024],
  ['desktop', 1280, 900],
  ['desktop lebar', 1920, 1080],
]

for (const [nama, lebar, tinggi] of daftar) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(600)

  const m = await halaman.evaluate(() => {
    const wadah = document.querySelector('[data-parallax]')
    if (!wadah) return { galat: 'wadah parallax tidak ditemukan' }

    const svg = wadah.querySelector('svg')
    const tautan = wadah.parentElement.querySelector('a[href="/tingkat"]')
    const kartu = tautan?.parentElement
    const maskot = wadah.parentElement.querySelector('svg[role="img"], svg[aria-label]')

    // Kotak wadah (area yang seharusnya tertutup gambar) dan kotak SVG.
    const rWadah = wadah.getBoundingClientRect()
    const rSvg = svg.getBoundingClientRect()

    // Kotak gambar di koordinat layar, menurut CTM SVG yang sebenarnya.
    const ctm = svg.getScreenCTM()
    const titik = (x, y) => ({
      x: ctm.a * x + ctm.c * y + ctm.e,
      y: ctm.b * x + ctm.d * y + ctm.f,
    })
    const kiriAtas = titik(0, 0)
    const kananBawah = titik(240, 112)

    const gambar = {
      kiri: kiriAtas.x,
      atas: kiriAtas.y,
      kanan: kananBawah.x,
      bawah: kananBawah.y,
    }

    // 1) CELAH: bagian wadah yang TIDAK tertutup gambar (kiri/kanan).
    const celahKiri = Math.max(0, gambar.kiri - rWadah.left)
    const celahKanan = Math.max(0, rWadah.right - gambar.kanan)

    // 2) TERTUTUP: bagian gambar yang tertimpa kartu CTA / maskot.
    const rKartu = kartu ? kartu.getBoundingClientRect() : null
    const rMaskot = maskot ? maskot.getBoundingClientRect() : null

    // Area gambar yang benar-benar terlihat (irisan gambar dengan wadah)
    const lihatAtas = Math.max(gambar.atas, rWadah.top)
    const lihatBawah = Math.min(gambar.bawah, rWadah.bottom)
    const tinggiTerlihat = Math.max(0, lihatBawah - lihatAtas)

    // Bagian yang tertutup oleh kartu (di dalam area yang terlihat)
    let tumpangKartu = 0
    if (rKartu) {
      const atas = Math.max(rKartu.top, lihatAtas)
      const bawah = Math.min(rKartu.bottom, lihatBawah)
      // Hanya dihitung kalau kartu memang beririsan vertikal dengan gambar
      if (bawah > atas) tumpangKartu = bawah - atas
    }

    const persenTertutup =
      tinggiTerlihat > 0 ? Math.round((tumpangKartu / tinggiTerlihat) * 100) : 0

    return {
      wadahLebar: Math.round(rWadah.width),
      svgLebar: Math.round(rSvg.width),
      gambarKiri: Math.round(gambar.kiri),
      gambarKanan: Math.round(gambar.kanan),
      celahKiri: Math.round(celahKiri),
      celahKanan: Math.round(celahKanan),
      gambarTinggi: Math.round(gambar.bawah - gambar.atas),
      tinggiTerlihat: Math.round(tinggiTerlihat),
      kartuAtas: rKartu ? Math.round(rKartu.top) : null,
      kartuBawah: rKartu ? Math.round(rKartu.bottom) : null,
      tumpangKartu: Math.round(tumpangKartu),
      persenTertutup,
      maskotAda: rMaskot !== null,
    }
  })

  if (m.galat) {
    console.log(`\n${nama} (${lebar}x${tinggi}) GAGAL: ${m.galat}`)
    lulusSemua = false
    continue
  }

  // Syarat 1: tidak ada celah horizontal (toleransi 2px untuk pembulatan)
  const penuh = m.celahKiri <= 2 && m.celahKanan <= 2
  // Syarat 2: tidak ada bagian gambar tertutup kartu
  const tidakTertutup = m.tumpangKartu === 0
  const lulus = penuh && tidakTertutup
  if (!lulus) lulusSemua = false

  console.log(`\n${nama} (${lebar}x${tinggi}) ${lulus ? 'LULUS' : 'GAGAL'}`)
  console.log(
    `  1) PENUH  : wadah ${m.wadahLebar}px | gambar ${m.gambarKiri}..${m.gambarKanan}px ` +
      `| celah kiri ${m.celahKiri}px kanan ${m.celahKanan}px ${penuh ? 'OK' : '<== GAGAL'}`,
  )
  console.log(
    `  2) TUTUP  : gambar terlihat ${m.tinggiTerlihat}px | kartu y ${m.kartuAtas}..${m.kartuBawah} ` +
      `| tertutup ${m.tumpangKartu}px (${m.persenTertutup}%) ${tidakTertutup ? 'OK' : '<== GAGAL'}`,
  )

  await halaman.close()
}

await peramban.close()
console.log(`\n=> ${lulusSemua ? 'SEMUA LULUS' : 'MASIH ADA YANG GAGAL'}`)

// Memeriksa apakah latar pemandangan benar-benar mengisi SELURUH hero.
//
// Syarat pemilik:
//   - atas latar menempel paling atas batas web/body (y = 0 hero)
//   - bawah latar tepat di batas section kedua (bawah hero)
//   - tidak ada celah kiri/kanan
import { chromium } from 'playwright'

const peramban = await chromium.launch()
let lulusSemua = true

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

  const m = await halaman.evaluate(() => {
    const hero = document.querySelector('section')
    const latar = document.querySelector('[data-parallax]')
    const section2 = document.querySelectorAll('section')[1]

    const rHero = hero.getBoundingClientRect()
    const rLatar = latar.getBoundingClientRect()
    const rS2 = section2 ? section2.getBoundingClientRect() : null

    return {
      heroAtas: Math.round(rHero.top),
      heroBawah: Math.round(rHero.bottom),
      heroTinggi: Math.round(rHero.height),
      latarAtas: Math.round(rLatar.top),
      latarBawah: Math.round(rLatar.bottom),
      latarKiri: Math.round(rLatar.left),
      latarKanan: Math.round(rLatar.right),
      latarTinggi: Math.round(rLatar.height),
      s2Atas: rS2 ? Math.round(rS2.top) : null,
      celahAtas: Math.round(rLatar.top - rHero.top),
      celahBawah: Math.round(rHero.bottom - rLatar.bottom),
      celahKiri: Math.round(rLatar.left - rHero.left),
      celahKanan: Math.round(rHero.right - rLatar.right),
    }
  })

  const penuh =
    m.celahAtas <= 1 && m.celahBawah <= 1 && m.celahKiri <= 1 && m.celahKanan <= 1
  const mentokSection2 = m.s2Atas !== null && Math.abs(m.s2Atas - m.heroBawah) <= 1
  const lulus = penuh && mentokSection2
  if (!lulus) lulusSemua = false

  console.log(`\n${nama} (${lebar}x${tinggi}) ${lulus ? 'LULUS' : 'GAGAL'}`)
  console.log(`  hero   y ${m.heroAtas}..${m.heroBawah} (${m.heroTinggi}px)`)
  console.log(`  latar  y ${m.latarAtas}..${m.latarBawah} (${m.latarTinggi}px)`)
  console.log(`  section2 mulai y ${m.s2Atas}`)
  console.log(
    `  celah: atas ${m.celahAtas} | bawah ${m.celahBawah} | kiri ${m.celahKiri} | kanan ${m.celahKanan}`,
  )
  console.log(`  latar mentok batas section 2: ${mentokSection2 ? 'ya' : 'TIDAK'}`)

  await halaman.close()
}

await peramban.close()
console.log(`\n=> ${lulusSemua ? 'SEMUA LULUS' : 'MASIH ADA YANG GAGAL'}`)

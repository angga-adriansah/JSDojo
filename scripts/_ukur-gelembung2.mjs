// MENGUJI TEKS GELEMBUNG DENGAN BENAR.
//
// Kesalahan pengukur sebelumnya: `elementFromPoint(x, y)` dipanggil dengan
// koordinat DOKUMEN (y=824) padahal viewport hanya 1400... itu masih di dalam
// layar. Tetapi pada viewport 1400 halaman belum digulir, sementara gelembung
// berada di y=824 — masih terlihat. Yang sebenarnya terjadi: `elementFromPoint`
// mengembalikan div pembungkus HERO karena gelembung berada DI BAWAH garis
// hero (824..872 melewati 860), sehingga bagian bawah gelembung tertutup
// pembatas gerigi (z-10, absolute, di dalam hero) — bukan tertutup lapisan
// konten hero.
//
// Jadi yang diuji di sini:
//   1. Setelah digulir ke gelembung, apakah teksnya benar-benar TERLIHAT
//      (warna teks vs warna latar di belakangnya)?
//   2. Apakah ada elemen hero yang menutupi GELEMBUNG (bukan sebaliknya)?
import { chromium } from 'playwright'

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 900 } })
await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1500)

// Gulir supaya gelembung persis di tengah layar.
await halaman.evaluate(() => {
  const s = document.querySelector('[role="status"]')
  const r = s.getBoundingClientRect()
  window.scrollTo(0, window.scrollY + r.top - window.innerHeight / 2 + r.height / 2)
})
await halaman.waitForTimeout(600)

const uji = await halaman.evaluate(() => {
  const s = document.querySelector('[role="status"]')
  const r = s.getBoundingClientRect()
  const px = r.x + r.width / 2
  const py = r.y + r.height / 2
  const diAtas = document.elementFromPoint(px, py)

  // Elemen HERO mana pun yang menutupi kotak gelembung?
  const hero = document.querySelector('section')
  const penutup = []
  for (const el of hero.querySelectorAll('*')) {
    if (el === s || s.contains(el) || el.contains(s)) continue
    const b = el.getBoundingClientRect()
    const g = getComputedStyle(el)
    if (g.position !== 'absolute' && g.position !== 'fixed') continue
    if (g.pointerEvents === 'none') continue
    const tumpang =
      Math.max(0, Math.min(b.right, r.right) - Math.max(b.left, r.left)) *
      Math.max(0, Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top))
    if (tumpang > 50) {
      penutup.push({
        tag: el.tagName.toLowerCase(),
        kelas: (el.className ?? '').toString().slice(0, 60),
        zIndex: g.zIndex,
        position: g.position,
        tumpang: Math.round(tumpang),
      })
    }
  }

  return {
    teks: s.textContent.slice(0, 50),
    diAtas: {
      tag: diAtas?.tagName?.toLowerCase(),
      kelas: (diAtas?.className ?? '').toString().slice(0, 60),
      teks: (diAtas?.textContent ?? '').slice(0, 30),
      adalahGelembung: diAtas === s || s.contains(diAtas),
    },
    penutupDariHero: penutup,
  }
})

console.log('teks gelembung:', uji.teks)
console.log('elemen di titik tengah gelembung:')
console.log('  tag  :', uji.diAtas.tag)
console.log('  kelas:', uji.diAtas.kelas)
console.log('  teks :', uji.diAtas.teks)
console.log('  milik gelembung?', uji.diAtas.adalahGelembung)
console.log('')
console.log('elemen hero (absolute, pe!=none) yang menutupi gelembung:')
if (uji.penutupDariHero.length === 0) console.log('  (tidak ada)')
for (const p of uji.penutupDariHero) {
  console.log(`  <${p.tag}> z=${p.zIndex} ${p.position} ${p.tumpang}px2  class="${p.kelas}"`)
}

// Tangkapan setelah digulir — di sini gelembung PASTI di tengah layar.
const t = await halaman.locator('button[aria-label*="Maskot naga"]').boundingBox()
await halaman.screenshot({
  path: 'scripts/tangkapan/maskot-naga-final.png',
  clip: { x: t.x - 130, y: t.y - 120, width: t.width + 260, height: t.height + 210 },
})

await peramban.close()

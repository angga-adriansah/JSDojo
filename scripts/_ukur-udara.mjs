// MENGUKUR TABRAKAN HEWAN UDARA (burung & kupu-kupu) DENGAN TEKS.
//
// KENAPA PENGUKUR LAMA MELEWATKANNYA:
//   scripts/_ukur-tabrakan2.mjs hanya memeriksa lapisan 0.2 (matahari), 0.8
//   (gunung), 1.3 (danau), 2.0 (pohon/hewan darat), 2.6 (rawa). Lapisan 0.25
//   DILEWATI karena dianggap "latar murni".
//
//   Padahal burung dan kupu-kupu ADA DI LAPISAN 0.25. Pada tangkapan hero-hp.png
//   terlihat burung menimpa kata "Otak besar." — cacat nyata yang tidak terukur
//   oleh pengukur mana pun sebelumnya.
//
// ATURAN BARU: di lapisan 0.25, hanya bentuk KECIL (lebar <= 20 unit kanvas =
// burung/kupu-kupu) yang diperiksa. Pita langit dan awan besar dikecualikan
// karena memang latar.
import { chromium } from 'playwright'

const SKALA_HITUNG = 240 // lebar viewBox kanvas

const peramban = await chromium.launch()
const hasilSemua = []

for (const [nama, lebar, tinggi] of [
  ['HP kecil', 360, 640],
  ['HP umum', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1280, 900],
  ['desktop besar', 1920, 1080],
]) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(600)

  const keluhan = await halaman.evaluate((lebarKanvas) => {
    const hero = document.querySelector('section')
    const svg = document.querySelector('[data-parallax] svg')
    const grup = svg.querySelector('[data-parallax-depth="0.25"]')
    if (!grup) return { galat: 'lapisan 0.25 tidak ditemukan', tabrakan: [] }

    // Teks yang terlihat di dalam hero
    const teks = Array.from(hero.querySelectorAll('h1, p, a, button, nav span, nav a'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && el.textContent.trim().length > 0
      })
      .map((el) => ({
        label: `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 24).replace(/\s+/g, ' ')}"`,
        r: el.getBoundingClientRect(),
      }))

    // Bentuk KECIL saja = hewan udara. Bentuk lebar = langit/awan (latar).
    const bentuk = []
    for (const r of grup.querySelectorAll('rect')) {
      const wKanvas = Number(r.getAttribute('width'))
      const hKanvas = Number(r.getAttribute('height'))
      if (wKanvas > 20 && hKanvas > 20) continue // pita langit / awan besar
      if (wKanvas >= lebarKanvas * 0.3) continue // pita selebar kanvas
      const k = r.getBoundingClientRect()
      if (k.width === 0 || k.height === 0) continue
      bentuk.push({
        k,
        wKanvas,
        hKanvas,
        fill: (r.getAttribute('fill') || '').toUpperCase(),
      })
    }

    const tabrakan = []
    for (const b of bentuk) {
      for (const t of teks) {
        const kiri = Math.max(b.k.left, t.r.left)
        const kanan = Math.min(b.k.right, t.r.right)
        const atas = Math.max(b.k.top, t.r.top)
        const bawah = Math.min(b.k.bottom, t.r.bottom)
        const luas = Math.max(0, kanan - kiri) * Math.max(0, bawah - atas)
        if (luas > 40) {
          tabrakan.push({
            teks: t.label,
            bentuk: `${b.wKanvas}x${b.hKanvas} ${b.fill}`,
            luas: Math.round(luas),
          })
        }
      }
    }
    return { galat: null, tabrakan, jumlahBentuk: bentuk.length }
  }, SKALA_HITUNG)

  hasilSemua.push({ nama, ...keluhan })
  await halaman.close()
}

await peramban.close()

for (const h of hasilSemua) {
  if (h.galat) {
    console.log(`${h.nama.padEnd(15)} GALAT: ${h.galat}`)
    continue
  }
  if (h.tabrakan.length === 0) {
    console.log(`${h.nama.padEnd(15)} AMAN (${h.jumlahBentuk} hewan udara diperiksa)`)
    continue
  }
  console.log(`${h.nama.padEnd(15)} ${h.tabrakan.length} tabrakan`)
  for (const t of h.tabrakan) {
    console.log(`   ${t.bentuk.padEnd(18)} x ${t.teks.padEnd(34)} ${t.luas}px²`)
  }
}

const total = hasilSemua.reduce((n, h) => n + (h.tabrakan?.length ?? 0), 0)
console.log(`\n=> ${total === 0 ? 'TIDAK ADA TABRAKAN' : `MASIH ${total} TABRAKAN`}`)

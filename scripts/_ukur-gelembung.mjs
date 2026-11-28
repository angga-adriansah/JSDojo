// Dua cacat yang terlihat pada scripts/tangkapan/maskot-naga.png:
//   1. Gelembung ucapan tampak TERPOTONG (teksnya tidak terbaca).
//   2. Label di bawah naga hanya "Geser untuk memutar ·" tanpa arah hadap.
//
// Diukur, bukan ditebak: tinggi/lebar sebenarnya tiap elemen, dan apakah ada
// teks yang meluap (scrollHeight > clientHeight).
import { chromium } from 'playwright'

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1400 } })
await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1800)

const kotak = await halaman.evaluate(() => {
  const status = document.querySelector('[role="status"]')
  const p = status?.querySelector('p')
  const label = document.querySelector('button[aria-label*="Maskot naga"]')?.parentElement?.querySelector('p')
  const ambil = (el) => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return {
      teks: (el.textContent ?? '').slice(0, 60),
      w: Math.round(r.width),
      h: Math.round(r.height),
      scrollH: el.scrollHeight,
      clientH: el.clientHeight,
      meluap: el.scrollHeight > el.clientHeight + 1,
      overflow: getComputedStyle(el).overflow,
    }
  }
  return { status: ambil(status), pDalamStatus: ambil(p), labelBawah: ambil(label) }
})

console.log('=== GELEMBUNG UCAPAN (role=status) ===')
console.log(JSON.stringify(kotak.status, null, 1))
console.log('=== <p> DI DALAMNYA ===')
console.log(JSON.stringify(kotak.pDalamStatus, null, 1))
console.log('=== LABEL BAWAH ===')
console.log(JSON.stringify(kotak.labelBawah, null, 1))

// Ambil tangkapan LEBIH BESAR supaya seluruh maskot + gelembung terlihat.
const t = await halaman.locator('button[aria-label*="Maskot naga"]').boundingBox()
await halaman.screenshot({
  path: 'scripts/tangkapan/maskot-naga-besar.png',
  clip: { x: t.x - 120, y: t.y - 120, width: t.width + 240, height: t.height + 220 },
})

await peramban.close()

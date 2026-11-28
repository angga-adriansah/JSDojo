import { chromium } from 'playwright'

const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })

await p.goto('http://localhost:3000/', { waitUntil: 'load' })
await p.waitForTimeout(1200)
await p.evaluate(() => window.localStorage.setItem('jsdojo:tema', 'siang'))

await p.goto('http://localhost:3000/level/P1-5', { waitUntil: 'load' })
await p.waitForTimeout(9000)
await p.evaluate(() => window.scrollTo(0, 0))
await p.waitForTimeout(400)

// ---- 1. Baris panjang: apakah turun ke bawah, bukan gulir samping ----
const barisPanjang = await p.evaluate(() => {
  const sc = document.querySelector('.cm-scroller')
  const cm = document.querySelector('.cm-editor')
  return {
    scrollerGulirSamping: sc ? sc.scrollWidth - sc.clientWidth : null,
    editorGulirSamping: cm ? cm.scrollWidth - cm.clientWidth : null,
    adaKelasWrap: Boolean(document.querySelector('.cm-lineWrapping')),
    overflowX: sc ? getComputedStyle(sc).overflowX : null,
  }
})
console.log('BARIS PANJANG:', JSON.stringify(barisPanjang))

// ---- 2. Kolom sejajar adegan ----
const kolom = await p.evaluate(() => {
  const kanan = document.querySelector('[data-kolom-kode]')
  const kiri = document.querySelector('main svg')?.closest('.min-w-0')
  const r = (el) => Math.round(el.getBoundingClientRect().bottom)
  return { bawahKiri: kiri ? r(kiri) : null, bawahKanan: kanan ? r(kanan) : null }
})
console.log('KOLOM:', JSON.stringify(kolom), 'selisih =', Math.abs(kolom.bawahKiri - kolom.bawahKanan))

// ---- 3. Posisi maskot ----
const maskot = await p.evaluate(() => {
  const el = document.querySelector('[aria-label="Asisten Naga Kecil"]')
  if (!el) return null
  const b = el.getBoundingClientRect()
  const gaya = getComputedStyle(el)
  return {
    kiri: Math.round(b.left),
    kanan: Math.round(b.right),
    bawah: Math.round(b.bottom),
    lebarLayar: window.innerWidth,
    tinggiLayar: window.innerHeight,
    jarakBawah: Math.round(window.innerHeight - b.bottom),
    position: gaya.position,
    diLayar: b.left >= 0 && b.right <= window.innerWidth,
  }
})
console.log('MASKOT:', JSON.stringify(maskot))

// ---- 4. Ketik baris sangat panjang, pastikan tidak ada gulir samping ----
await p.click('.cm-content')
await p.keyboard.press('Control+End')
await p.keyboard.insertText('const kalimat = "ini adalah baris yang sangat panjang sekali supaya melewati batas kolom kode dan harus turun ke bawah"')
await p.waitForTimeout(800)

const setelahKetik = await p.evaluate(() => {
  const sc = document.querySelector('.cm-scroller')
  const cm = document.querySelector('.cm-editor')
  return {
    gulirSampingScroller: sc ? sc.scrollWidth - sc.clientWidth : null,
    gulirSampingEditor: cm ? cm.scrollWidth - cm.clientWidth : null,
    tinggiEditor: cm ? Math.round(cm.getBoundingClientRect().height) : null,
    jumlahBarisVisual: document.querySelectorAll('.cm-line').length,
  }
})
console.log('SETELAH BARIS PANJANG:', JSON.stringify(setelahKetik))

await p.screenshot({ path: 'scripts/bukti-kolom-final-pc.png' })

// ---- 5. Malam ----
await p.evaluate(() => window.localStorage.setItem('jsdojo:tema', 'malam'))
await p.goto('http://localhost:3000/level/P1-5', { waitUntil: 'load' })
await p.waitForTimeout(8000)
await p.evaluate(() => window.scrollTo(0, 0))
await p.waitForTimeout(400)
await p.screenshot({ path: 'scripts/bukti-kolom-final-malam.png' })

// ---- 6. HP: maskot tidak boleh menutupi tombol JALANKAN ----
const p2 = await b.newPage({ viewport: { width: 390, height: 844 } })
await p2.goto('http://localhost:3000/level/P1-5', { waitUntil: 'load' })
await p2.waitForTimeout(8000)
const hp = await p2.evaluate(() => {
  const el = document.querySelector('[aria-label="Asisten Naga Kecil"]')
  const b = el.getBoundingClientRect()
  return { kiri: Math.round(b.left), kanan: Math.round(b.right), jarakBawah: Math.round(window.innerHeight - b.bottom), diLayar: b.left >= 0 && b.right <= window.innerWidth }
})
console.log('MASKOT HP:', JSON.stringify(hp))
await p2.screenshot({ path: 'scripts/bukti-kolom-final-hp.png' })

await b.close()

/*
 * UJI ADEGAN MAKHLUK HIDUP + ASISTEN NAGA.
 *
 * Kenapa skrip ini ada: permintaan pemilik adalah "apk web lebih interaktif
 * dengan USER" dan "setiap materi ada objectnya". Kedua hal itu TIDAK bisa
 * dibuktikan oleh tes unit â€” harus dilihat di peramban sungguhan:
 *   1. Panel adegan muncul di setiap level.
 *   2. Adegan BERUBAH setelah kode dijalankan (ini inti permainannya).
 *   3. Asisten berpesan dan pesannya berubah mengikuti keadaan.
 *   4. Screenshot diambil supaya cacat visual ketahuan â€” pelajaran mahal:
 *      progress bar 0% dan kotak ujian yang salah kolom lolos semua tes dan
 *      hanya terlihat di gambar.
 *
 * ATURAN YANG DIPAKAI:
 *   - `waitUntil: 'load'`, BUKAN `networkidle` (animasi CSS tak pernah berhenti).
 *   - Teks diambil dengan `allInnerTexts()`, karena ada dua panel aria-live.
 */
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const DASAR = 'http://localhost:3000'
const KELUAR = 'scripts/_shot'
mkdirSync(KELUAR, { recursive: true })

let lulus = 0
let gagal = 0
const catat = []

function cek(nama, syarat, detail = '') {
  if (syarat) {
    lulus += 1
    catat.push(`  LULUS  ${nama}${detail ? ` â€” ${detail}` : ''}`)
  } else {
    gagal += 1
    catat.push(`  GAGAL  ${nama}${detail ? ` â€” ${detail}` : ''}`)
  }
}

const peramban = await chromium.launch()

// =====================================================================
// 1. Adegan muncul di beberapa level yang berbeda
// =====================================================================
const konteks = await peramban.newContext({ viewport: { width: 1280, height: 1000 } })
const halaman = await konteks.newPage()

for (const nomor of [1, 3, 5, 25]) {
  await halaman.goto(`${DASAR}/level/P1-${nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(600)

  const panelAdegan = halaman.locator('section:has-text("Adegan")').first()
  const adaAdegan = await panelAdegan.count()
  cek(`P1-${nomor}: panel adegan ada`, adaAdegan > 0)

  const svgAdegan = halaman.locator('svg[role="img"]').first()
  const jumlahRect = await svgAdegan.locator('rect').count().catch(() => 0)
  cek(`P1-${nomor}: adegan berisi bentuk`, jumlahRect > 10, `${jumlahRect} rect`)

  // Cacat yang lolos 27 pemeriksaan dan hanya terlihat di screenshot: pohon
  // pertama terpotong tepi kiri kanvas. Makhluk terpotong terbaca sebagai
  // gambar rusak. Jadi periksa bentuk MAKHLUK saja ada di dalam viewBox.
  //
  // Yang diperiksa hanya grup makhluk (`g[data-makhluk]`). Tanah dan langit
  // sengaja melewati tepi supaya tidak ada celah di pinggir kanvas â€” itu bukan
  // cacat, jadi memeriksa semua `<rect>` akan memberi alarm palsu.
  const diLuarKanvas = await svgAdegan.evaluate((svg) => {
    const vb = svg.getAttribute('viewBox')?.split(/\s+/).map(Number) ?? [0, 0, 240, 160]
    const [vx, vy, vw, vh] = vb
    let luar = 0
    for (const g of Array.from(svg.querySelectorAll('g[data-makhluk]'))) {
      for (const r of Array.from(g.querySelectorAll('rect'))) {
        const x = Number(r.getAttribute('x') ?? 0)
        const y = Number(r.getAttribute('y') ?? 0)
        const w = Number(r.getAttribute('width') ?? 0)
        const h = Number(r.getAttribute('height') ?? 0)
        if (x + w > vx + vw + 1 || x < vx - 1 || y + h > vy + vh + 1 || y < vy - 1) luar += 1
      }
    }
    return luar
  })
  cek(`P1-${nomor}: tidak ada makhluk terpotong tepi`, diLuarKanvas === 0, `${diLuarKanvas} bentuk di luar kanvas`)

  // Asisten harus selalu bicara. Maskot yang diam terlihat seperti gambar rusak.
  const asisten = halaman.locator('aside[aria-label="Asisten Naga Kecil"]')
  const pesanAsisten = (await asisten.locator('[data-asisten]').innerText().catch(() => '')).trim()
  cek(`P1-${nomor}: asisten bicara`, pesanAsisten.length > 10, `"${pesanAsisten.slice(0, 50)}â€¦"`)

  // Bug yang pernah terjadi: gelembung ucapan maskot ikut dirender kosong,
  // menghasilkan DUA aria-live untuk satu tokoh dan kotak putih tanpa teks.
  const jumlahAriaLive = await asisten.locator('[role="status"]').count()
  cek(`P1-${nomor}: satu gelembung asisten saja`, jumlahAriaLive === 1, `${jumlahAriaLive} aria-live`)

  const adaGelembungKosong = await asisten.evaluate((el) =>
    Array.from(el.querySelectorAll('[role="status"]')).some((n) => (n.textContent ?? '').trim().length === 0),
  )
  cek(`P1-${nomor}: tidak ada gelembung kosong`, !adaGelembungKosong)

  await halaman.screenshot({ path: `${KELUAR}/adegan-p1-${nomor}.png`, fullPage: false })
}

// =====================================================================
// 2. ADEGAN BERUBAH setelah kode benar dijalankan (inti permainan)
// =====================================================================
await halaman.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(600)

const hitungRectAwal = await halaman.locator('svg[role="img"]').first().locator('rect').count()

// Ketik jawaban benar ke editor CodeMirror.
const editor = halaman.locator('.cm-content').first()
await editor.click()
await halaman.keyboard.press('Control+A')
await halaman.keyboard.press('Delete')
await halaman.keyboard.type('let umur = 17')

await halaman.waitForTimeout(200)
const tombolJalan = halaman.locator('button:has-text("JALANKAN")').first()
await tombolJalan.click()
await halaman.waitForTimeout(1800)

const teksHasil = (await halaman.locator('[role="status"]').allInnerTexts()).join(' | ')
const hitungRectAkhir = await halaman.locator('svg[role="img"]').first().locator('rect').count()

cek('jawaban benar diterima', /benar/i.test(teksHasil), teksHasil.slice(0, 90))
cek(
  'adegan berubah setelah kode benar',
  hitungRectAkhir !== hitungRectAwal,
  `${hitungRectAwal} -> ${hitungRectAkhir} rect`,
)

const nilaiUtama = await halaman
  .locator('section:has-text("Adegan")')
  .first()
  .innerText()
  .catch(() => '')
cek('adegan menampilkan nilai variabel', /umur\s*=\s*17/.test(nilaiUtama), nilaiUtama.replace(/\s+/g, ' ').slice(0, 80))

// Penghitung harus menyebut angka yang DIMAKSUD pemain, bukan total termasuk
// pohon & bunga. Bug ini pernah lolos: panel berkata "22 makhluk" untuk
// `umur = 17`.
const penghitung = (await halaman.locator('[data-penghitung]').innerText().catch(() => '')).trim()
cek('penghitung memakai angka variabel', /^17 apel$/.test(penghitung), `"${penghitung}"`)

await halaman.screenshot({ path: `${KELUAR}/adegan-p1-3-benar.png`, fullPage: true })

// =====================================================================
// 3. ASISTEN bereaksi pada jawaban SALAH
// =====================================================================
await halaman.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(600)
await halaman.locator('.cm-content').first().click()
await halaman.keyboard.type('let umur = "17"')
await halaman.locator('button:has-text("JALANKAN")').first().click()
await halaman.waitForTimeout(1500)

const pesanSalah = (
  await halaman.locator('aside[aria-label="Asisten Naga Kecil"] [data-asisten]').first().innerText()
).trim()
cek('asisten memberi tahu jawaban salah', !/tepat sekali|materi ini tamat/i.test(pesanSalah), `"${pesanSalah.slice(0, 70)}â€¦"`)

// =====================================================================
// 4. Tampilan HP â€” adegan tidak boleh mendorong editor keluar layar
// =====================================================================
const konteksHp = await peramban.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const halamanHp = await konteksHp.newPage()
await halamanHp.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halamanHp.waitForTimeout(800)

const adaScrollSamping = await halamanHp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
cek('HP: tidak ada scroll samping', !adaScrollSamping)

const kotakAdegan = await halamanHp.locator('svg[role="img"]').first().boundingBox()
cek('HP: adegan punya tinggi wajar', !!kotakAdegan && kotakAdegan.height > 60, kotakAdegan ? `${Math.round(kotakAdegan.width)}x${Math.round(kotakAdegan.height)}` : 'tidak ada')

await halamanHp.screenshot({ path: `${KELUAR}/adegan-hp.png`, fullPage: true })

await peramban.close()

console.log('\n=== HASIL UJI ADEGAN ===')
for (const baris of catat) console.log(baris)
console.log(`\nLULUS ${lulus} pemeriksaan, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)


/*
 * MEMOTRET SUSUNAN DASHBOARD BARU.
 *
 * Permintaan pemilik: "yang penulisan kode pake 1/3 biar adegan lebih besar
 * dan kamu bisa berkreasi sesuai materinya."
 *
 * Yang dibuktikan, diukur dari POSISI ELEMEN (bukan dari kelas Tailwind):
 *   1. Adegan ada di KIRI, kolom kode di KANAN.
 *   2. Lebar adegan ≈ 2× lebar kolom kode (adegan ±2/3, kode ±1/3).
 *   3. Adegan lebih besar dari sebelumnya (lebar > 600 px di layar 1440).
 *   4. Panel penjelasan ada dan terbuka.
 *   5. Di HP tetap satu kolom, tanpa gulir samping.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
let lulus = 0
let gagal = 0

function cek(nama, syarat, detail = '') {
  console.log(`  ${syarat ? 'LULUS' : 'GAGAL'}  ${nama}${detail ? ` — ${detail}` : ''}`)
  if (syarat) lulus += 1
  else gagal += 1
}

const peramban = await chromium.launch()

async function ukurSusunan(halaman) {
  return halaman.evaluate(() => {
    const adegan = document.querySelector('svg[role="img"]')
    const penjelasan = document.querySelector('[data-penjelasan]')
    const a = adegan?.getBoundingClientRect()

    /*
      MENCARI KOLOM KODE DENGAN BENAR.

      Versi pertama skrip ini naik dari `.cm-editor` lewat
      `closest('section').parentElement.parentElement` — dan itu mendarat di
      `<main>`, bukan di kolom kanan. Akibatnya lebar "kode" terbaca 1408px
      (seluruh layar) dan uji rasio 2:1 selalu gagal padahal susunannya benar.

      Cara yang benar: kolom kode adalah ANAK LANGSUNG dari grid dua kolom.
      Jadi cari induk grid (elemen yang `display: grid` dengan dua kolom), lalu
      ambil anak keduanya.
    */
    let grid = adegan?.closest('.grid')
    // `closest('.grid')` bergantung pada kelas Tailwind; kalau tidak ketemu,
    // cari mundur elemen pertama yang benar-benar ber-grid dua kolom.
    if (!grid) {
      let n = adegan?.parentElement ?? null
      while (n && n !== document.body) {
        const g = getComputedStyle(n).gridTemplateColumns
        if (g && g.split(' ').length === 2) {
          grid = n
          break
        }
        n = n.parentElement
      }
    }
    const anak = grid ? Array.from(grid.children) : []
    const k = anak[1]?.getBoundingClientRect()
    const p = penjelasan?.getBoundingClientRect()
    const g = grid?.getBoundingClientRect()

    return {
      adegan: a ? { x: Math.round(a.x), lebar: Math.round(a.width), tinggi: Math.round(a.height) } : null,
      kode: k ? { x: Math.round(k.x), lebar: Math.round(k.width) } : null,
      jumlahKolom: anak.length,
      adaPenjelasan: !!penjelasan,
      penjelasanTerbuka: penjelasan ? penjelasan.textContent.length > 150 : false,
      /*
        PENJELASAN HARUS MEMBENTANG PENUH DI BARIS KEDUA.

        Permintaan pemilik: "penjelasan itu ada di bawanya full lebar dari
        kiri ke kanan, jadi 2 kolom 1 baris jika di grid".

        Yang diukur: lebar panel penjelasan dibandingkan dengan lebar grid dan
        dengan lebar kolom kode. Panel dianggap benar bila:
          - lebarnya mendekati lebar grid (bukan 1/3 dari grid), DAN
          - posisi atasnya DI BAWAH kedua kolom di atasnya (bukan di dalam
            kolom kanan).
      */
      penjelasan: p ? { x: Math.round(p.x), lebar: Math.round(p.width), atas: Math.round(p.top) } : null,
      grid: g ? { x: Math.round(g.x), lebar: Math.round(g.width), atas: Math.round(g.top) } : null,
      adeganBawah: a ? Math.round(a.bottom) : null,
      kodeBawah: k ? Math.round(k.bottom) : null,
      gulirSamping: document.documentElement.scrollWidth > window.innerWidth + 1,
      tinggiLayar: window.innerHeight,
    }
  })
}

// ================= LAPTOP 1440 =================
console.log('\nLaptop 1440px — level 3')
const k1 = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const h1 = await k1.newPage()
await h1.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await h1.waitForTimeout(1200)
const s = await ukurSusunan(h1)

console.log(`    adegan: x=${s.adegan?.x} lebar=${s.adegan?.lebar} tinggi=${s.adegan?.tinggi}`)
console.log(`    kode  : x=${s.kode?.x} lebar=${s.kode?.lebar}`)

cek('adegan ada', !!s.adegan)
cek('adegan di kiri, kode di kanan', !!s.adegan && !!s.kode && s.kode.x > s.adegan.x + s.adegan.lebar - 20)
cek(
  'adegan ±2× lebih lebar dari kolom kode',
  !!s.adegan && !!s.kode && s.adegan.lebar / s.kode.lebar > 1.6,
  s.adegan && s.kode ? `rasio ${(s.adegan.lebar / s.kode.lebar).toFixed(2)}` : '',
)
cek('adegan BESAR (>600px)', !!s.adegan && s.adegan.lebar > 600, s.adegan ? `${s.adegan.lebar}px` : '')
cek('adegan tidak gepeng (tinggi >= 0.7 × lebar)', !!s.adegan && s.adegan.tinggi >= s.adegan.lebar * 0.7, s.adegan ? `${s.adegan.lebar}x${s.adegan.tinggi}` : '')
cek('panel penjelasan ada', s.adaPenjelasan)
cek('penjelasan terbuka & berisi', s.penjelasanTerbuka)
cek('tidak ada gulir samping', !s.gulirSamping)
cek(
  'adegan TIDAK terpotong (bawah adegan <= tinggi layar)',
  s.adeganBawah !== null && s.adeganBawah <= s.tinggiLayar,
  `bawah adegan ${s.adeganBawah}px, tinggi layar ${s.tinggiLayar}px`,
)
cek(
  'penjelasan MEMBENTANG PENUH (lebar ≈ lebar grid)',
  !!s.penjelasan && !!s.grid && s.penjelasan.lebar >= s.grid.lebar * 0.9,
  s.penjelasan && s.grid ? `penjelasan ${s.penjelasan.lebar}px vs grid ${s.grid.lebar}px` : '',
)
cek(
  'penjelasan di BARIS KEDUA (di bawah adegan & kode)',
  !!s.penjelasan && s.adeganBawah !== null && s.kodeBawah !== null
    ? s.penjelasan.atas >= Math.min(s.adeganBawah, s.kodeBawah) - 4
    : false,
  s.penjelasan ? `atas penjelasan ${s.penjelasan.atas}px` : '',
)

await h1.screenshot({ path: 'scripts/_shot/dash-baru-laptop.png' })

// ================= LAPTOP 1280 =================
console.log('\nLaptop 1280px')
await h1.setViewportSize({ width: 1280, height: 900 })
await h1.waitForTimeout(500)
const s2 = await ukurSusunan(h1)
cek('1280: masih dua kolom', !!s2.adegan && !!s2.kode && s2.kode.x > s2.adegan.x, s2.adegan && s2.kode ? `adegan lebar ${s2.adegan.lebar}, kode lebar ${s2.kode.lebar}` : '')
cek('1280: tidak ada gulir samping', !s2.gulirSamping)
await h1.screenshot({ path: 'scripts/_shot/dash-baru-1280.png' })
await k1.close()

// ================= HP 390 =================
console.log('\nHP 390px')
const k2 = await peramban.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const h2 = await k2.newPage()
await h2.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await h2.waitForTimeout(1200)
const s3 = await ukurSusunan(h2)
cek('HP: satu kolom (tidak ada gulir samping)', !s3.gulirSamping)
cek('HP: adegan selebar layar', !!s3.adegan && s3.adegan.lebar > 320, s3.adegan ? `${s3.adegan.lebar}px` : '')
cek('HP: penjelasan tetap ada', s3.adaPenjelasan)
await h2.screenshot({ path: 'scripts/_shot/dash-baru-hp.png' })
await k2.close()

await peramban.close()
console.log(`\nLULUS ${lulus}, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

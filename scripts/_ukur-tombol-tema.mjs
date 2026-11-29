/*
 * APAKAH TOMBOL TEMA TERPOTONG ATAU HANYA "MENGGANTUNG"?
 *
 * Dari tangkapan layar pemilik, tombol tema di pojok kanan atas /profil
 * tampak separuh keluar dari kartu. Dua kemungkinan yang sangat berbeda:
 *
 *   A. Tombolnya TERPOTONG (tertutup tepi layar / overflow) -> pemain tidak
 *      bisa menekannya. Ini cacat sungguhan.
 *   B. Tombolnya utuh, hanya duduk di LUAR kartu sehingga terlihat
 *      menggantung. Ini pilihan letak, bukan cacat.
 *
 * Yang membedakan keduanya hanya pengukuran: kotak tombol harus berada
 * SELURUHNYA di dalam layar, dan `elementFromPoint` di titik tengahnya harus
 * mengembalikan tombol itu sendiri — bukan elemen lain yang menutupinya.
 *
 * Diukur di beberapa lebar layar, termasuk 1920 (lebar tangkapan pemilik).
 *
 * PAKAI: node scripts/_ukur-tombol-tema.mjs
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const HALAMAN = ['/', '/profil', '/tingkat']

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(`${nama}${rincian ? ' — ' + rincian : ''}`)
  console.log(`${benar ? 'LULUS ' : 'TEMUAN'}  ${nama}${rincian ? ' — ' + rincian : ''}`)
}

const browser = await chromium.launch()
const lebar = [1280, 1440, 1920]

for (const w of lebar) {
  console.log(`\n## Lebar ${w}px`)
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 } })
  const page = await ctx.newPage()

  for (const jalur of HALAMAN) {
    await page.goto(`${DASAR}${jalur}`, { waitUntil: 'domcontentloaded', timeout: 30_000 })

    /*
      nextjs-portal menangkap klik di sebagian halaman pada mode dev. Di sini
      server produksi, tetapi tetap disembunyikan supaya pengukuran bersih.
    */
    await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
    await page.waitForTimeout(300)

    const ukuran = await page.evaluate(() => {
      const b = document.querySelector('[data-tombol-tema]')
      if (!b) return null
      const r = b.getBoundingClientRect()
      const diTengah = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return {
        kiri: Math.round(r.left),
        atas: Math.round(r.top),
        lebar: Math.round(r.width),
        tinggi: Math.round(r.height),
        kanan: Math.round(r.right),
        lebarLayar: window.innerWidth,
        tengahAdalahTombol: diTengah === b || (diTengah && diTengah.closest?.('[data-tombol-tema]') === b),
        penutup: diTengah ? (diTengah.tagName + '.' + String(diTengah.className).slice(0, 30)) : 'null',
      }
    })

    if (!ukuran) {
      cek(`${jalur} — tombol tema ada di DOM`, false, 'tidak ditemukan')
      continue
    }

    // Seluruh kotak harus di dalam layar.
    const utuh = ukuran.kiri >= 0 && ukuran.kanan <= ukuran.lebarLayar
    cek(
      `${jalur} — kotak tombol utuh di dalam layar`,
      utuh,
      `kiri=${ukuran.kiri} kanan=${ukuran.kanan} layar=${ukuran.lebarLayar}`,
    )

    cek(
      `${jalur} — titik tengah tombol benar milik tombol`,
      ukuran.tengahAdalahTombol,
      ukuran.tengahAdalahTombol ? '' : `tertutup oleh ${ukuran.penutup}`,
    )

    // Bisa diklik sungguhan? Ini yang membuktikan, bukan pemeriksaan DOM.
    try {
      await page.click('[data-tombol-tema]', { timeout: 3000 })
      const temaSesudah = await page.evaluate(
        () => document.documentElement.dataset.tema ?? '',
      )
      cek(`${jalur} — tombol tema BISA diklik`, temaSesudah !== '', `tema jadi "${temaSesudah}"`)
      // kembalikan supaya halaman berikut tidak mewarisi tema malam
      await page.click('[data-tombol-tema]', { timeout: 3000 }).catch(() => {})
    } catch (e) {
      cek(`${jalur} — tombol tema BISA diklik`, false, String(e.message).split('\n')[0].slice(0, 70))
    }
  }

  await ctx.close()
}

await browser.close()

console.log('')
console.log('='.repeat(60))
console.log(`LULUS ${lulus.length}  TEMUAN ${gagal.length}`)
if (gagal.length) {
  console.log('')
  for (const g of gagal) console.log('  - ' + g)
}

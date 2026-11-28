/*
 * KONTRAS PANEL PENJELASAN DI MODE MALAM — DIUKUR, BUKAN DIRASAKAN.
 *
 * CACAT ASLINYA: pemilik melihat panel penjelasan berlatar krem terang dengan
 * tulisan nyaris putih, sehingga tidak terbaca. Penyebabnya `bg-[#FFFBEB]` —
 * hex mentah di dalam kelas Tailwind, di luar sistem token, jadi tidak ikut
 * berubah di mode malam sementara teksnya berubah menjadi terang.
 *
 * Skrip ini membaca WARNA YANG BENAR-BENAR DICAT peramban (getComputedStyle),
 * menghitung rasio kontras WCAG, dan menuntut:
 *   1. panel penjelasan TIDAK terang di mode malam,
 *   2. kontras teks terhadap latarnya minimal 4.5:1 (AA untuk teks normal).
 *
 * Kenapa harus diukur: kelas yang "terlihat benar" di kode bisa tetap salah
 * karena token lain, opacity, atau lapisan di atasnya. Hanya warna terhitung
 * yang membuktikan panelnya terbaca.
 */
import { chromium } from 'playwright'

const RUTE = ['/level/P1-5']

/** Menghitung rasio kontras WCAG dari dua warna `rgb(...)`. */
function kontras(a, b) {
  const ke = (s) => {
    const m = s.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
    if (!m) return null
    return [Number(m[1]), Number(m[2]), Number(m[3])]
  }
  const lin = (c) => {
    const v = c / 255
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
  }
  const L = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2])
  const ca = ke(a)
  const cb = ke(b)
  if (!ca || !cb) return null
  const l1 = L(ca)
  const l2 = L(cb)
  const terang = Math.max(l1, l2)
  const gelap = Math.min(l1, l2)
  return (terang + 0.05) / (gelap + 0.05)
}

/** Mengurai `rgb(a, b, c)` menjadi kecerahan 0..255 sederhana. */
const kecerahan = (s) => {
  const m = s.match(/(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
  return m ? (Number(m[1]) + Number(m[2]) + Number(m[3])) / 3 : null
}

const browser = await chromium.launch()
let gagal = 0
const cek = (nama, ok, ket) => {
  if (!ok) gagal += 1
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama}${ket ? ' — ' + ket : ''}`)
}

for (const tema of ['siang', 'malam']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  await page.addInitScript((t) => {
    try {
      localStorage.setItem('jsdojo:tema', t)
    } catch {
      /* abaikan */
    }
  }, tema)

  await page.goto(`http://localhost:3000${RUTE[0]}`, { waitUntil: 'load', timeout: 30000 })
  await page.waitForTimeout(2200)

  const hasil = await page.evaluate(() => {
    const panel = document.querySelector('[data-penjelasan]')
    if (!panel) return { ada: false }

    const latarPanel = getComputedStyle(panel).backgroundColor
    const paragraf = panel.querySelector('p')
    const gayaP = paragraf ? getComputedStyle(paragraf) : null

    // Panel yang terlipat tidak punya paragraf; buka dulu bila perlu.
    return {
      ada: true,
      latarPanel,
      teksParagraf: gayaP ? gayaP.color : null,
      warnaTeks: gayaP ? gayaP.backgroundColor : null,
      jumlahParagraf: panel.querySelectorAll('p').length,
    }
  })

  cek(`${tema}: panel penjelasan ada`, hasil.ada)
  if (!hasil.ada) {
    await page.close()
    continue
  }

  const kb = kecerahan(hasil.latarPanel)
  if (tema === 'malam') {
    cek(
      'malam: latar panel penjelasan GELAP (bukan krem terang)',
      kb !== null && kb < 90,
      `latar=${hasil.latarPanel} kecerahan=${kb?.toFixed(0)}`,
    )
  } else {
    cek(
      'siang: latar panel penjelasan terang',
      kb !== null && kb > 200,
      `latar=${hasil.latarPanel} kecerahan=${kb?.toFixed(0)}`,
    )
  }

  if (hasil.teksParagraf) {
    const r = kontras(hasil.teksParagraf, hasil.latarPanel)
    cek(
      `${tema}: kontras teks panel ≥ 4.5:1 (WCAG AA)`,
      r !== null && r >= 4.5,
      r ? `${r.toFixed(2)}:1  teks=${hasil.teksParagraf} latar=${hasil.latarPanel}` : 'tidak terukur',
    )
  }

  await page.screenshot({ path: `scripts/bukti-kontras-${tema}.png` })
  await page.close()
}

await browser.close()
console.log(`\nGAGAL: ${gagal}`)
process.exit(gagal > 0 ? 1 : 0)

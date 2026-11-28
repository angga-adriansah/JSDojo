/*
 * MEMBUKTIKAN MASKOT TIDAK MENUTUPI ISI PANEL PENJELASAN.
 *
 * MASALAH YANG DICARI:
 *   Maskot asisten bersifat `fixed` di sudut kanan bawah, jadi ia menimpa apa
 *   pun yang berada di bawahnya. Di screenshot HP, tiga baris terakhir "Sering
 *   keliru" tertutup badan dan balon naga — terbaca oleh tes mana pun sebagai
 *   "ada teksnya", padahal manusia tidak bisa melihatnya.
 *
 * CARA MENGUKUR (bukan menebak):
 *   Untuk SETIAP baris teks di dalam panel, hitung persegi panjangnya. Lalu
 *   periksa apakah persegi itu beririsan dengan persegi maskot. Yang dilaporkan
 *   hanya baris yang BENAR-BENAR tertutup.
 *
 *   Pengukuran dilakukan pada dua keadaan gulir:
 *     1. gulir paling bawah (pemain sudah membaca sampai akhir)
 *     2. gulir sampai panel penjelasan di tengah layar
 *   Karena maskot `fixed`, baris yang tertutup pada salah satu keadaan berarti
 *   ada bagian isi yang tidak pernah bisa dibaca.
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

/**
 * Mengukur baris teks panel yang tertutup maskot pada keadaan gulir sekarang.
 *
 * Mengembalikan daftar teks baris yang tertutup, beserta luas irisan dalam
 * piksel persegi. Ambang `> 200` dipakai supaya irisan setipis 1–2 piksel
 * (yang tidak menghalangi bacaan) tidak dihitung sebagai tertutup.
 */
async function barisTertutup(halaman) {
  return halaman.evaluate(() => {
    const panel = document.querySelector('[data-penjelasan]')
    const maskot = document.querySelector('aside[data-keadaan]')
    if (!panel || !maskot) return { adaPanel: !!panel, adaMaskot: !!maskot, tertutup: [] }

    const m = maskot.getBoundingClientRect()
    const tertutup = []

    // Semua elemen teks di dalam panel (paragraf, judul kecil, item daftar,
    // baris kode, keterangan hasil).
    const kandidat = panel.querySelectorAll('p, li, code, h2, h3, pre')
    for (const el of kandidat) {
      const t = (el.textContent ?? '').trim()
      if (t.length === 0) continue

      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue

      // Irisan persegi teks dengan persegi maskot.
      const kiri = Math.max(r.left, m.left)
      const kanan = Math.min(r.right, m.right)
      const atas = Math.max(r.top, m.top)
      const bawah = Math.min(r.bottom, m.bottom)
      if (kanan <= kiri || bawah <= atas) continue

      const luas = (kanan - kiri) * (bawah - atas)
      // Hanya irisan yang benar-benar menghalangi bacaan.
      if (luas > 200) {
        tertutup.push(`${t.slice(0, 42)} … (tertutup ${Math.round(luas)}px²)`)
      }
    }

    return { adaPanel: true, adaMaskot: true, tertutup }
  })
}

const peramban = await chromium.launch()

// ============ HP 390 — kasus yang paling parah ============
console.log('\nHP 390px — level 3')
const kHp = await peramban.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const hHp = await kHp.newPage()
await hHp.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await hHp.waitForTimeout(1500)

// 1) Gulir paling bawah.
await hHp.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
await hHp.waitForTimeout(500)
const bawah = await barisTertutup(hHp)
cek('panel penjelasan ditemukan', bawah.adaPanel)
cek('maskot ditemukan', bawah.adaMaskot)
cek(
  'gulir paling bawah: tidak ada baris penjelasan tertutup maskot',
  bawah.tertutup.length === 0,
  bawah.tertutup.length ? bawah.tertutup.join(' | ') : '',
)
await hHp.screenshot({ path: 'scripts/_shot/penjelasan-bawah-hp.png' })

// 2) Panel di tengah layar.
await hHp.evaluate(() => {
  const p = document.querySelector('[data-penjelasan]')
  if (p) p.scrollIntoView({ block: 'center' })
})
await hHp.waitForTimeout(500)
const tengah = await barisTertutup(hHp)
cek(
  'panel di tengah: tidak ada baris penjelasan tertutup maskot',
  tengah.tertutup.length === 0,
  tengah.tertutup.length ? tengah.tertutup.join(' | ') : '',
)
await kHp.close()

// ============ LAPTOP 1440 ============
console.log('\nLaptop 1440px — level 3')
const kL = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const hL = await kL.newPage()
await hL.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await hL.waitForTimeout(1500)

await hL.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
await hL.waitForTimeout(500)
const bawahL = await barisTertutup(hL)
cek(
  'laptop gulir bawah: tidak ada baris penjelasan tertutup maskot',
  bawahL.tertutup.length === 0,
  bawahL.tertutup.length ? bawahL.tertutup.join(' | ') : '',
)
await hL.screenshot({ path: 'scripts/_shot/penjelasan-bawah-laptop.png' })
await kL.close()

await peramban.close()
console.log(`\nLULUS ${lulus}, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

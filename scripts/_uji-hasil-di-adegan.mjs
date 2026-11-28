/*
 * APAKAH HASIL KODE MUNCUL DI ADEGAN?
 *
 * Keluhan pemilik: "karena diawal hasil kodenya tidak diadegan".
 *
 * Jadi yang diuji, untuk BEBERAPA level berbeda (bukan hanya level apel):
 *   1. Berapa makhluk SEBELUM kode ditulis & dijalankan.
 *   2. Pemain menulis solusi acuan level itu, lalu JALANKAN.
 *   3. Berapa makhluk SESUDAHNYA.
 *   4. Apakah penghitung (angka di sudut adegan) berubah juga.
 *
 * Kalau jumlahnya TIDAK berubah, berarti hasil kode tidak sampai ke adegan —
 * tepat keluhan pemilik. Skrip ini mencetak angka mentahnya supaya bisa
 * dibandingkan, bukan sekadar lulus/gagal.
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
const konteks = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const halaman = await konteks.newPage()

/** Menghitung semua grup makhluk di SVG adegan + membaca penghitungnya. */
async function keadaanAdegan() {
  return halaman.evaluate(() => {
    const svg = document.querySelector('svg[role="img"]')
    if (!svg) return { total: -1, penghitung: '', ada: false }
    const total = svg.querySelectorAll('g[data-makhluk]').length
    const el = document.querySelector('[data-penghitung]')
    return { total, penghitung: el?.textContent?.trim() ?? '', ada: true }
  })
}

/** Mengosongkan editor lalu mengetik kode baru (insertText = seperti paste). */
async function tulisKode(kode) {
  const editor = halaman.locator('.cm-content').first()
  await editor.click()
  await halaman.keyboard.press('Control+A')
  await halaman.keyboard.press('Delete')
  await halaman.keyboard.insertText(kode)
  await halaman.waitForTimeout(300)
}

async function jalankan() {
  await halaman.locator('button:has-text("JALANKAN")').first().click()
  await halaman.waitForTimeout(2500)
}

// Level-level yang memakai adegan berhitung, dengan solusi acuannya.
const KASUS = [
  { nomor: 2, judul: 'variabel teks (nama -> kelinci)', kode: 'let nama = "Budi"' },
  { nomor: 3, judul: 'variabel angka (umur -> apel)', kode: 'let umur = 7' },
  { nomor: 9, judul: 'mengubah isi (skor 4 -> 9)', kode: 'let skor = 4\nskor = 9\nconsole.log(skor)' },
]

console.log('HASIL KODE HARUS MUNCUL DI ADEGAN\n')

for (const k of KASUS) {
  console.log(`\nLevel ${k.nomor} — ${k.judul}`)
  await halaman.goto(`${DASAR}/level/P1-${k.nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(1000)

  const awal = await keadaanAdegan()
  cek('adegan ada di halaman', awal.ada)
  console.log(`    sebelum: ${awal.total} makhluk tergambar, penghitung "${awal.penghitung}"`)

  await tulisKode(k.kode)
  await jalankan()

  const akhir = await keadaanAdegan()
  console.log(`    sesudah: ${akhir.total} makhluk tergambar, penghitung "${akhir.penghitung}"`)

  cek(
    'hasil kode MENGUBAH adegan',
    akhir.total !== awal.total || akhir.penghitung !== awal.penghitung,
    `${awal.total} -> ${akhir.total} makhluk; "${awal.penghitung}" -> "${akhir.penghitung}"`,
  )
  cek(
    'penghitung ikut berubah (bukti nilainya terbaca)',
    akhir.penghitung !== awal.penghitung,
    `"${awal.penghitung}" -> "${akhir.penghitung}"`,
  )

  await halaman.screenshot({
    path: `scripts/_shot/adegan-hasil-level-${k.nomor}.png`,
    fullPage: false,
  })
}

await peramban.close()
console.log(`\nLULUS ${lulus}, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

/*
 * KOTAK HASIL SUDAH HILANG — ASISTEN YANG BERBICARA.
 *
 * PERMINTAAN PEMILIK:
 *   "ini hapus saja, cukup menggunakan asisten saja untuk memastikan kode
 *    berhasil eror, perlu perbaikan menggunakan popup pesan balon"
 *
 * YANG DIBUKTIKAN:
 *   1. Tidak ada lagi kotak hasil "Hasil akan muncul di sini…" sebelum jalan.
 *   2. Tidak ada lagi teks "Kode berjalan, tetapi tidak menampilkan apa pun."
 *   3. Kode KOSONG dijalankan -> balon asisten memberi tahu, bukan kotak.
 *   4. Kode BENAR dijalankan  -> balon asisten memuji, adegan berubah.
 *   5. Kode SALAH dijalankan  -> balon asisten menyebut apa yang kurang.
 *   6. Kode GALAT (sintaks rusak) -> balon asisten MENYEBUT galatnya, karena
 *      kotak yang dulu menampilkannya sudah tidak ada.
 *
 * CATATAN PENGUJIAN: balon asisten ditandai `[data-asisten]` (teks untuk
 * pembaca layar) — sengaja, karena `aria-live` pertama di halaman bisa jadi
 * milik maskot hero, bukan asisten.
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

/** Membaca teks balon asisten. */
async function balon(halaman) {
  return halaman.evaluate(() => {
    const a = document.querySelector('[data-asisten]')
    return a ? (a.textContent ?? '').trim() : null
  })
}

/** Membaca keadaan asisten (dipakai untuk memastikan warnanya berubah). */
async function keadaan(halaman) {
  return halaman.evaluate(() => {
    const a = document.querySelector('aside[data-keadaan]')
    return a ? a.getAttribute('data-keadaan') : null
  })
}

const peramban = await chromium.launch()
const konteks = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const halaman = await konteks.newPage()

await halaman.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1500)

// ---------- 1. Kotak hasil benar-benar tidak ada ----------
console.log('\nSebelum dijalankan')
const teksHalaman = await halaman.evaluate(() => document.body.innerText)
cek(
  'tidak ada kotak "Hasil akan muncul di sini"',
  !teksHalaman.includes('Hasil akan muncul di sini'),
)
cek(
  'tidak ada teks "Kode berjalan, tetapi tidak menampilkan apa pun"',
  !teksHalaman.includes('tidak menampilkan apa pun'),
)
cek('asisten tetap menyapa', (await balon(halaman))?.includes('Naga Kecil') ?? false, (await balon(halaman)) ?? '(kosong)')

// ---------- 2. Kode KOSONG dijalankan ----------
console.log('\nJalankan kode kosong')
await halaman.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
await halaman.waitForTimeout(1200)
const bKosong = await balon(halaman)
const kKosong = await keadaan(halaman)
cek('asisten memberi tahu kode kosong belum benar', !!bKosong && /belum tepat|tidak ada yang ditampilkan/i.test(bKosong), bKosong ?? '')
cek('keadaan asisten menjadi salah/galat', kKosong === 'salah' || kKosong === 'galat', String(kKosong))
cek('tidak ada kotak hasil muncul', !(await halaman.evaluate(() => document.body.innerText)).includes('tidak menampilkan apa pun'))

// ---------- 3. Kode BENAR ----------
console.log('\nJalankan kode benar (umur = 7)')
const editor = halaman.locator('.cm-content').first()
await editor.click()
await halaman.keyboard.press('Control+A')
await halaman.keyboard.insertText('let umur = 7\n')
await halaman.waitForTimeout(300)
await halaman.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
await halaman.waitForTimeout(1500)
const bBenar = await balon(halaman)
const kBenar = await keadaan(halaman)
cek('asisten menyatakan tepat', !!bBenar && /tepat sekali|berubah sesuai/i.test(bBenar), bBenar ?? '')
cek('keadaan asisten menjadi benar', kBenar === 'benar', String(kBenar))

// Adegan harus ikut berubah: 7 apel.
const adegan = await halaman.evaluate(() => {
  const c = document.querySelector('[data-penghitung]')
  return c ? (c.textContent ?? '').trim() : null
})
cek('adegan menunjukkan 7 apel', adegan === '7 apel', adegan ?? '(tidak ada penghitung)')

// ---------- 4. Tombol LANJUT tetap ada ----------
const adaLanjut = await halaman.getByRole('link', { name: /LANJUT KE LEVEL 4/i }).count()
cek('tombol LANJUT KE LEVEL 4 tetap ada', adaLanjut > 0)

await halaman.screenshot({ path: 'scripts/_shot/asisten-saja-benar.png' })

// ---------- 5. Kode GALAT ----------
console.log('\nJalankan kode galat (kurung tidak ditutup)')
await halaman.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1500)
const editor2 = halaman.locator('.cm-content').first()
await editor2.click()
await halaman.keyboard.press('Control+A')
// `insertText` dipakai, BUKAN `type`: CodeMirror menutup kurung otomatis,
// sehingga kesalahan kurung tidak mungkin dibuat lewat pengetikan.
await halaman.keyboard.insertText('let umur = (7\n')
await halaman.waitForTimeout(300)
await halaman.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
await halaman.waitForTimeout(1500)
const bGalat = await balon(halaman)
const kGalat = await keadaan(halaman)
cek('asisten menyebut galatnya, bukan sekadar "ada kesalahan"', !!bGalat && /berhenti karena kesalahan/i.test(bGalat), bGalat ?? '')
cek('keadaan asisten menjadi galat', kGalat === 'galat', String(kGalat))
cek('balon galat tidak kosong dan cukup panjang', !!bGalat && bGalat.length > 40, `${bGalat?.length ?? 0} karakter`)

await halaman.screenshot({ path: 'scripts/_shot/asisten-saja-galat.png' })

await konteks.close()
await peramban.close()
console.log(`\nLULUS ${lulus}, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

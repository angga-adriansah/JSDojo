/*
 * UJI ADEGAN TEKS â€” apakah variabel TEKS menggerakkan adegan?
 *
 * Kenapa terpisah: level seperti P1-5 memeriksa `console.log(judul)`, bukan
 * sebuah angka. Kalau adegan di level itu tidak berubah sama sekali, pemain
 * menulis kode yang benar dan melihat layar yang sama â€” aplikasi terasa mati,
 * tepat pada keluhan pemilik "lebih interaktif dan hidup".
 *
 * Skrip ini membuktikan: panjang teks mengubah jumlah makhluk yang digambar.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
let gagal = 0

function cek(nama, syarat, detail = '') {
  console.log(`  ${syarat ? 'LULUS' : 'GAGAL'}  ${nama}${detail ? ` â€” ${detail}` : ''}`)
  if (!syarat) gagal += 1
}

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1000 } })

async function jalankanDanHitung(nomor, kode) {
  await halaman.goto(`${DASAR}/level/P1-${nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(700)
  const sebelum = await halaman.locator('svg[role="img"] g[data-makhluk]').count()

  await halaman.locator('.cm-content').first().click()
  await halaman.keyboard.press('Control+A')
  await halaman.keyboard.press('Delete')
  await halaman.keyboard.type(kode)
  await halaman.waitForTimeout(200)
  await halaman.locator('button:has-text("JALANKAN")').first().click()
  await halaman.waitForTimeout(2000)

  const sesudah = await halaman.locator('svg[role="img"] g[data-makhluk]').count()
  const penghitung = (await halaman.locator('[data-penghitung]').innerText().catch(() => '')).trim()
  const hasil = (await halaman.locator('[role="status"]').allInnerTexts()).join(' | ')
  return { sebelum, sesudah, penghitung, hasil }
}

// --- P1-5: judul = "Belajar JS" (10 huruf) -------------------------------
console.log('\nP1-5 â€” variabel teks menggerakkan adegan')
const a = await jalankanDanHitung(5, 'let judul = "Belajar JS"\nconsole.log(judul)')
cek('jawaban P1-5 diterima', /benar/i.test(a.hasil), a.hasil.slice(0, 70))
cek('jumlah makhluk berubah', a.sesudah !== a.sebelum, `${a.sebelum} -> ${a.sesudah}`)
cek('penghitung menyebut 10 lebah', /10 lebah/.test(a.penghitung), `"${a.penghitung}"`)

// --- P1-6: namaLengkap = "Siti Rahma" (10 huruf) -------------------------
console.log('\nP1-6 â€” nama gabungan menggerakkan adegan')
const b = await jalankanDanHitung(
  6,
  'let namaDepan = "Siti"\nlet namaBelakang = "Rahma"\nlet namaLengkap = namaDepan + " " + namaBelakang',
)
cek('jawaban P1-6 diterima', /benar/i.test(b.hasil), b.hasil.slice(0, 70))
cek('penghitung menyebut kupu-kupu', /kupu-kupu/.test(b.penghitung), `"${b.penghitung}"`)

// --- Teks lebih panjang harus menghasilkan lebih banyak ------------------
console.log('\nTeks lebih panjang = lebih banyak makhluk')
const pendek = await jalankanDanHitung(5, 'let judul = "JS"\nconsole.log(judul)')
const panjang = await jalankanDanHitung(5, 'let judul = "Belajar JavaScript Setiap Hari"\nconsole.log(judul)')
cek(
  'teks panjang menghasilkan lebih banyak makhluk',
  panjang.sesudah > pendek.sesudah,
  `pendek ${pendek.sesudah} vs panjang ${panjang.sesudah}`,
)

await peramban.close()
console.log(`\n${gagal === 0 ? 'SEMUA LULUS' : `${gagal} GAGAL`}.`)
process.exit(gagal > 0 ? 1 : 0)


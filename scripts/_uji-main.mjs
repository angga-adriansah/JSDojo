// UJI MAIN SUNGGUHAN: buka level P1 di peramban, ketik jawabannya, tekan
// tombol, dan periksa apakah aplikasi menyatakannya benar.
//
// KENAPA HARUS DI PERAMBAN:
//   Seluruh rangkaian — editor, sandbox iframe, worker, penyusunan program,
//   pemeriksa, penyimpanan progres — hanya hidup di peramban. Tes Vitest
//   memeriksa potongan-potongannya satu per satu; skrip ini memeriksa bahwa
//   potongan itu TERSAMBUNG.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'

const BASE = 'http://localhost:3000'

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1000 } })

const galatKonsol = []
halaman.on('console', (m) => {
  if (m.type() === 'error') galatKonsol.push(m.text())
})
halaman.on('pageerror', (e) => galatKonsol.push('pageerror: ' + e.message))

const lulus = []
const gagal = []
const catat = (nama, ok, ket) => {
  if (ok) lulus.push(nama)
  else gagal.push(`${nama}${ket ? ` -> ${ket}` : ''}`)
}

/** Mengisi editor dengan kode tertentu — textarea atau CodeMirror. */
async function tulisKode(kode) {
  // Tunggu SALAH SATU editor muncul. Tanpa ini, `count()` bisa mengembalikan 0
  // sebelum halaman terhidrasi, lalu `fill()` menunggu elemen yang tidak akan
  // pernah ada.
  await halaman
    .locator('textarea#kode-pemain, .cm-content')
    .first()
    .waitFor({ state: 'visible', timeout: 20000 })
  await halaman.waitForTimeout(300)

  const area = halaman.locator('textarea#kode-pemain')
  if ((await area.count()) > 0) {
    await area.fill(kode)
    return
  }
  // CodeMirror sudah terpasang (menggantikan textarea). Menulis lewat keyboard
  // adalah cara yang sama dengan yang dipakai pemain sungguhan, jadi uji ini
  // ikut membuktikan editor benar-benar bisa diketik.
  const isi = halaman.locator('.cm-content').first()
  await isi.click()
  await halaman.keyboard.press('Control+A')
  await halaman.keyboard.insertText(kode)
}

/** Menekan tombol lalu menunggu hasil muncul di panel status. */
async function jalankanDanTunggu(waktu = 8000) {
  await halaman.getByRole('button', { name: /JALANKAN/i }).click()
  // Tunggu sampai TIDAK ADA lagi status yang mengatakan "Menjalankan…".
  //
  // KENAPA MEMBACA SEMUA status: halaman punya DUA wilayah aria-live — panel
  // keluaran dan panel penilaian. Versi pertama uji ini hanya membaca yang
  // pertama, sehingga selalu melihat log dan menyimpulkan "penilaian tidak
  // pernah berjalan", padahal penilaiannya benar. Kesalahan pengukuran, bukan
  // kesalahan aplikasi.
  const mulai = Date.now()
  while (Date.now() - mulai < waktu) {
    const semua = await halaman.locator('[role="status"]').allInnerTexts()
    const gabung = semua.join('\n')
    const sedangJalan = semua.some((t) => /Menjalankan/i.test(t))
    const adaPenilaian = /Benar!|Belum tepat|seharusnya|tidak ditemukan|Ada yang salah|Waktu habis/i.test(gabung)
    if (!sedangJalan && adaPenilaian) return gabung
    await halaman.waitForTimeout(120)
  }
  return 'TIMEOUT'
}

// ---------------------------------------------------------------------------
// 1. Halaman utama & peta materi terbuka
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/`, { waitUntil: 'load', timeout: 60000 })
catat('beranda terbuka', (await halaman.title()).length > 0)

await halaman.goto(`${BASE}/tingkat`, { waitUntil: 'load', timeout: 60000 })
catat('halaman /tingkat terbuka', await halaman.getByText('PEMULA').first().isVisible())

await halaman.goto(`${BASE}/tingkat/1`, { waitUntil: 'load', timeout: 60000 })
catat('halaman /tingkat/1 terbuka', await halaman.getByText('Variabel & tipe data').first().isVisible())

await halaman.goto(`${BASE}/materi/P1`, { waitUntil: 'load', timeout: 60000 })
catat('halaman /materi/P1 terbuka', await halaman.getByText('MULAI DARI LEVEL 1').isVisible())

// ---------------------------------------------------------------------------
// 2. Level 1 — soal console.log. Jawaban salah dulu, lalu benar.
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-1`, { waitUntil: 'load', timeout: 60000 })
catat('level P1-1 terbuka', await halaman.getByText('Menyapa dunia').isVisible())

await tulisKode('console.log("halo, dunia!")')
let hasil = await jalankanDanTunggu()
catat('jawaban SALAH ditolak', /Belum tepat|seharusnya/i.test(hasil), hasil.slice(0, 120))

await tulisKode('console.log("Halo, Dunia!")')
hasil = await jalankanDanTunggu()
catat('jawaban BENAR diterima', /Benar!/i.test(hasil), hasil.slice(0, 120))

// ---------------------------------------------------------------------------
// 3. Level 2 — pemeriksa `nilai` (variabel), bukan console
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-2`, { waitUntil: 'load', timeout: 60000 })
await tulisKode('let nama = "Budi"')
hasil = await jalankanDanTunggu()
catat('level 2 (variabel) benar diterima', /Benar!/i.test(hasil), hasil.slice(0, 120))

// ---------------------------------------------------------------------------
// 4. Level 3 — tipe data: teks "17" harus DITOLAK
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await tulisKode('let umur = "17"')
hasil = await jalankanDanTunggu()
catat('tipe salah (teks "17") ditolak', /Belum tepat|tipe/i.test(hasil), hasil.slice(0, 140))

await tulisKode('let umur = 17')
hasil = await jalankanDanTunggu()
catat('tipe benar (angka 17) diterima', /Benar!/i.test(hasil), hasil.slice(0, 120))

// ---------------------------------------------------------------------------
// 5. Kode yang tidak berhenti harus dihentikan, bukan membekukan halaman
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-1`, { waitUntil: 'load', timeout: 60000 })
const sebelum = Date.now()
await tulisKode('while(true){}')
hasil = await jalankanDanTunggu(12000)
const lama = Date.now() - sebelum
catat('while(true) dihentikan', /Waktu habis/i.test(hasil), hasil.slice(0, 140))
catat('halaman tetap responsif setelah while(true)', lama < 12000, `${lama} ms`)

// ---------------------------------------------------------------------------
// 6. Progres tersimpan di localStorage
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-1`, { waitUntil: 'load', timeout: 60000 })
await tulisKode('console.log("Halo, Dunia!")')
await jalankanDanTunggu()
const progres = await halaman.evaluate(() => window.localStorage.getItem('jsdojo:progres:v1'))
catat('progres tersimpan di localStorage', Boolean(progres && progres.includes('P1-1')), String(progres).slice(0, 120))

await halaman.goto(`${BASE}/materi/P1`, { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(500)
const peta = await halaman.locator('[role="progressbar"]').first().getAttribute('aria-valuenow')
catat('peta materi menghitung progres', peta !== null && Number(peta) > 0, `aria-valuenow=${peta}`)

// ---------------------------------------------------------------------------
// 7. Level ujian tidak menampilkan petunjuk
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-25`, { waitUntil: 'load', timeout: 60000 })
const adaPetunjuk = await halaman.getByText('Buka petunjuk').count()
catat('ujian tanpa petunjuk', adaPetunjuk === 0, `${adaPetunjuk} tombol petunjuk`)

await peramban.close()

console.log('')
console.log('=== UJI MAIN DI PERAMBAN ===')
for (const l of lulus) console.log('  OK   ' + l)
for (const g of gagal) console.log('  GAGAL ' + g)
if (galatKonsol.length) {
  console.log('')
  console.log('galat konsol:', galatKonsol.slice(0, 6).join(' | '))
}
console.log('')
console.log(
  gagal.length === 0
    ? `=> LULUS: ${lulus.length} pemeriksaan`
    : `=> GAGAL: ${gagal.length} dari ${lulus.length + gagal.length}`,
)
process.exit(gagal.length === 0 ? 0 : 1)

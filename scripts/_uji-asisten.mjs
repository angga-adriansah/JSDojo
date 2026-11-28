/*
 * UJI ASISTEN REALTIME + FIXED.
 *
 * Permintaan pemilik:
 *   "tambahkan tugasnya untuk memeriksa kode realtime yang ditulis oleh user
 *    dan memberikan pesan sesuai kondisi. posisinya juga harus fixed agar
 *    keliatan walaupun di scroll ke bawah."
 *
 * Yang dibuktikan di peramban sungguhan:
 *   1. Posisi `fixed` — asisten tetap di tempat yang sama setelah scroll.
 *   2. Realtime — mengetik kode salah membuat asisten berbicara TANPA menekan
 *      JALANKAN.
 *   3. Tidak mengganggu — kode benar membuat asisten diam (tidak menegur).
 *   4. Hasil pemeriksaan didahulukan — setelah JALANKAN, pesan hasil menang.
 *
 * ATURAN: `waitUntil: 'load'`, bukan `networkidle` (animasi CSS tak berhenti).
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
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 800 } })

const asisten = halaman.locator('aside[aria-label="Asisten Naga Kecil"]')
const gelembung = halaman.locator('[data-asisten]')

async function buka(nomor = 3) {
  await halaman.goto(`${DASAR}/level/P1-${nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(800)
  // Pastikan asisten terbuka (keadaan bisa tersimpan dari sesi sebelumnya).
  const ciut = halaman.locator('button[aria-label="Buka asisten Naga Kecil"]')
  if (await ciut.count()) await ciut.click()
  await halaman.waitForTimeout(300)
}

async function tulis(kode) {
  await halaman.locator('.cm-content').first().click()
  await halaman.keyboard.press('Control+A')
  await halaman.keyboard.press('Delete')
  await halaman.keyboard.type(kode, { delay: 12 })
}

/**
 * Menulis TANPA melewati auto-close editor.
 *
 * KENAPA PERLU: CodeMirror menambahkan kutip dan kurung penutup sendiri. Sudah
 * dibuktikan (`scripts/_cek-autoclose.mjs`): mengetik `let nama = "Budi`
 * menghasilkan `let nama = "Budi"` — kode yang SAH. Jadi menguji "kutip belum
 * ditutup" lewat ketikan biasa mustahil; asisten benar diam.
 * Untuk keadaan setengah jadi, teks ditempel sekaligus (paste), yang tidak
 * memicu pasangan otomatis.
 */
async function tempel(kode) {
  await halaman.locator('.cm-content').first().click()
  await halaman.keyboard.press('Control+A')
  await halaman.keyboard.press('Delete')
  await halaman.waitForTimeout(120)
  // `insertText` meniru tempel: tidak ada auto-close.
  await halaman.keyboard.insertText(kode)
}

async function pesanSekarang() {
  return (await gelembung.innerText().catch(() => '')).trim()
}

// =====================================================================
// 1. FIXED — tetap terlihat setelah scroll
// =====================================================================
console.log('\n1. Asisten fixed saat scroll')
await buka(3)
const kotakAwal = await asisten.boundingBox()
cek('asisten tampil', !!kotakAwal, kotakAwal ? `${Math.round(kotakAwal.y)}px` : 'tidak ada')

const posisi = await asisten.evaluate((el) => getComputedStyle(el).position)
cek('position: fixed', posisi === 'fixed', posisi)

await halaman.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await halaman.waitForTimeout(500)
const kotakSetelah = await asisten.boundingBox()
cek(
  'tetap di tempat setelah scroll ke bawah',
  !!kotakSetelah && Math.abs(kotakSetelah.y - kotakAwal.y) < 2,
  kotakAwal && kotakSetelah ? `${Math.round(kotakAwal.y)} -> ${Math.round(kotakSetelah.y)}` : '',
)

const masihTerlihat = await gelembung.isVisible()
cek('gelembung tetap terbaca setelah scroll', masihTerlihat)

await halaman.evaluate(() => window.scrollTo(0, 0))
await halaman.waitForTimeout(300)

// =====================================================================
// 2. REALTIME — berbicara tanpa menekan JALANKAN
// =====================================================================
console.log('\n2. Memeriksa kode realtime')
await buka(3)

const sebelumKetik = await pesanSekarang()
// Paste, bukan ketik: auto-close editor akan menutup kutip dan kurung sendiri,
// sehingga keadaan "belum ditutup" tidak pernah terjadi lewat ketikan biasa.
await tempel('let nama = "Budi')
// Tunggu lebih lama dari `tunda` temuan kutip (1400 ms).
await halaman.waitForTimeout(2600)
const setelahKutip = await pesanSekarang()
cek(
  'menegur kutip belum ditutup TANPA menekan JALANKAN',
  /kutip/i.test(setelahKutip),
  `"${setelahKutip.slice(0, 70)}…"`,
)
cek('pesannya berubah dari sapaan', setelahKutip !== sebelumKetik)

// Salah ketik nama fungsi
await tulis('cosole.log("halo")')
await halaman.waitForTimeout(2400)
const setelahSalahKetik = await pesanSekarang()
cek('menegur salah ketik console', /console\.log/i.test(setelahSalahKetik), `"${setelahSalahKetik.slice(0, 70)}…"`)

// Kurung belum ditutup
await tempel('console.log("halo"')
await halaman.waitForTimeout(2400)
const setelahKurung = await pesanSekarang()
cek('menegur kurung belum ditutup', /kurung/i.test(setelahKurung), `"${setelahKurung.slice(0, 70)}…"`)

// Variabel belum dibuat
await tulis('console.log(umur)')
await halaman.waitForTimeout(2600)
const setelahAsing = await pesanSekarang()
cek('menegur variabel belum dibuat', /umur/i.test(setelahAsing), `"${setelahAsing.slice(0, 70)}…"`)

// =====================================================================
// 3. TIDAK MENGGANGGU saat kode benar
// =====================================================================
console.log('\n3. Diam saat kode benar')
await tulis('let umur = 17')
await halaman.waitForTimeout(2600)
const setelahBenar = await pesanSekarang()
cek(
  'tidak menegur kode yang benar',
  !/kutip|kurung|belum pernah|sudah kamu buat|bukan perintah/i.test(setelahBenar),
  `"${setelahBenar.slice(0, 70)}…"`,
)

// =====================================================================
// 4. HASIL PEMERIKSAAN DIDAHULUKAN
// =====================================================================
console.log('\n4. Hasil JALANKAN didahulukan atas temuan realtime')
await tulis('let umur = "17"')
await halaman.waitForTimeout(2200)
await halaman.locator('button:has-text("JALANKAN")').first().click()
await halaman.waitForTimeout(2000)
const setelahJalankan = await pesanSekarang()
cek(
  'pesan hasil pemeriksaan menang',
  /belum tepat|tipe|number/i.test(setelahJalankan),
  `"${setelahJalankan.slice(0, 80)}…"`,
)

// =====================================================================
// 5. BISA DICIUTKAN dan tetap fixed
// =====================================================================
console.log('\n5. Bisa diciutkan')
await halaman.locator('button[aria-label="Ciutkan asisten"]').click()
await halaman.waitForTimeout(400)
const ciut = halaman.locator('button[aria-label^="Buka asisten"]')
cek('tombol buka kembali muncul', (await ciut.count()) > 0)

await halaman.evaluate(() => window.scrollTo(0, 1200))
await halaman.waitForTimeout(400)
const ciutKotak = await ciut.boundingBox()
cek('tombol ciut tetap di sudut setelah scroll', !!ciutKotak)

await halaman.screenshot({ path: 'scripts/_shot/asisten-fixed.png' })
await ciut.click()
await halaman.waitForTimeout(400)
await halaman.screenshot({ path: 'scripts/_shot/asisten-terbuka.png' })

// =====================================================================
// 6. TAMPILAN HP — asisten tidak boleh menutupi seluruh layar
// =====================================================================
console.log('\n6. Tampilan HP')
const konteksHp = await peramban.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const hp = await konteksHp.newPage()
await hp.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await hp.waitForTimeout(900)
const asistenHp = hp.locator('aside[aria-label="Asisten Naga Kecil"]')
const adaHp = await asistenHp.count()
if (adaHp) {
  const kotakHp = await asistenHp.boundingBox()
  const lebarLayar = 390
  cek('HP: asisten tidak melebar keluar layar', !!kotakHp && kotakHp.width <= lebarLayar - 16, kotakHp ? `${Math.round(kotakHp.width)}px` : '')
  cek('HP: asisten tidak menutupi sebagian besar tinggi layar', !!kotakHp && kotakHp.height < 260, kotakHp ? `${Math.round(kotakHp.height)}px` : '')
} else {
  cek('HP: asisten diciutkan otomatis', (await hp.locator('button[aria-label^="Buka asisten"]').count()) > 0)
}
await hp.screenshot({ path: 'scripts/_shot/asisten-hp.png' })

await peramban.close()
console.log(`\nLULUS ${lulus} pemeriksaan, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

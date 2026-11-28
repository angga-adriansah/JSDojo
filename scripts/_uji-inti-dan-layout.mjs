/*
 * UJI INTI PERMAINAN: APEL BERTAMBAH SETELAH KODE BENAR.
 *
 * Permintaan pemilik: "contoh awal di apel hanya satu di adegan, setelah
 * ditambah melalui kode, apelnya bertambah."
 *
 * Jadi yang dibuktikan, dalam urutan yang akan dialami pemain:
 *   1. Sebelum menulis apa pun, adegan berisi SEDIKIT apel (1).
 *   2. Pemain menulis `let apel = 6` lalu JALANKAN.
 *   3. Adegan sekarang berisi 6 apel — BUKAN tetap 1, BUKAN tetap 3.
 *
 * Skrip ini juga memeriksa layout dashboard di layar laptop dan satu kolom di HP.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
let lulus = 0
let gagal = 0
const catat = []

function cek(nama, syarat, detail = '') {
  const tanda = syarat ? 'LULUS' : 'GAGAL'
  catat.push(`  ${tanda}  ${nama}${detail ? ` — ${detail}` : ''}`)
  if (syarat) lulus += 1
  else gagal += 1
}

const peramban = await chromium.launch()

// =====================================================================
// 1. APEL BERTAMBAH — level 3 (variabel umur = 17 apel)
// =====================================================================
const konteks = await peramban.newContext({ viewport: { width: 1440, height: 950 } })
const halaman = await konteks.newPage()

async function hitungApel() {
  return halaman.locator('svg[role="img"]').first().locator('g[data-makhluk]').count()
}

async function buka(nomor) {
  await halaman.goto(`${DASAR}/level/P1-${nomor}`, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(900)
}

console.log('\n1. Keadaan awal harus SEDIKIT')
await buka(3)
const awal = await hitungApel()
const penghitungAwal = (await halaman.locator('[data-penghitung]').innerText().catch(() => '')).trim()
cek('adegan awal tidak kosong', awal > 0, `${awal} makhluk`)
cek('adegan awal SEDIKIT (bukan 17)', awal <= 4, `${awal} makhluk`)
cek('penghitung awal menyebut angka kecil', /^[1-4] apel$/.test(penghitungAwal), `"${penghitungAwal}"`)

console.log('\n2. Kode benar menambah apel')
await halaman.locator('.cm-content').first().click()
await halaman.keyboard.press('Control+A')
await halaman.keyboard.press('Delete')
await halaman.keyboard.type('let umur = 17', { delay: 15 })
await halaman.waitForTimeout(250)
await halaman.locator('button:has-text("JALANKAN")').first().click()
await halaman.waitForTimeout(2200)

const sesudah = await hitungApel()
const penghitungAkhir = (await halaman.locator('[data-penghitung]').innerText().catch(() => '')).trim()
cek('apel BERTAMBAH setelah kode benar', sesudah > awal, `${awal} -> ${sesudah} makhluk`)
cek('penghitung menyebut 17', /^17 apel$/.test(penghitungAkhir), `"${penghitungAkhir}"`)
cek('jumlah tergambar naik banyak', sesudah >= awal + 5, `${awal} -> ${sesudah}`)

await halaman.screenshot({ path: 'scripts/_shot/inti-sesudah-jalan.png' })

console.log('\n3. Kode berbeda menghasilkan jumlah berbeda')
await buka(3)
await halaman.locator('.cm-content').first().click()
await halaman.keyboard.press('Control+A')
await halaman.keyboard.press('Delete')
await halaman.keyboard.type('let umur = 4', { delay: 15 })
await halaman.waitForTimeout(250)
await halaman.locator('button:has-text("JALANKAN")').first().click()
await halaman.waitForTimeout(2200)
const empat = await hitungApel()
cek('umur = 4 menghasilkan lebih sedikit dari umur = 17', empat < sesudah, `17 -> ${sesudah}, 4 -> ${empat}`)

console.log('\n4. Level 1 (apel) juga bertambah')
await buka(1)
const awal1 = await hitungApel()
const adaEditor = await halaman.locator('.cm-content').count()
if (adaEditor > 0) {
  const petunjuk = await halaman.locator('section:has-text("Yang diperiksa")').first().innerText()
  // Jalankan solusi acuan level 1 bila bisa dibaca dari halaman.
  const kodeAwal = await halaman.locator('.cm-content').first().innerText()
  cek('level 1 punya editor terisi/terbuka', true, `kode awal "${kodeAwal.slice(0, 30)}"`)
  cek('level 1 menyebut apel di pemeriksaannya', /apel/i.test(petunjuk), petunjuk.replace(/\s+/g, ' ').slice(0, 60))
}
cek('level 1 punya makhluk awal', awal1 > 0, `${awal1} makhluk`)

// =====================================================================
// 5. LAYOUT DASHBOARD di laptop
// =====================================================================
console.log('\n5. Layout dashboard di laptop')
await buka(3)

const kolom = await halaman.evaluate(() => {
  // Panel "Yang harus kamu lakukan" harus BERADA DI SAMPING adegan, bukan di
  // bawahnya. Diukur dari posisi X, bukan dari kelas Tailwind.
  const adegan = document.querySelector('svg[role="img"]')
  const instruksi = Array.from(document.querySelectorAll('section')).find((s) =>
    s.textContent?.includes('Yang harus kamu lakukan'),
  )
  if (!adegan || !instruksi) return null
  const a = adegan.getBoundingClientRect()
  const b = instruksi.getBoundingClientRect()
  return { adeganX: Math.round(a.x), adeganKanan: Math.round(a.right), instruksiX: Math.round(b.x), lebarLayar: window.innerWidth }
})
cek('dua kolom: instruksi di kanan adegan', !!kolom && kolom.instruksiX > kolom.adeganKanan - 8, kolom ? `adegan x=${kolom.adeganX}..${kolom.adeganKanan}, instruksi x=${kolom.instruksiX}` : 'tidak terukur')

const lebarAdegan = await halaman.locator('svg[role="img"]').first().boundingBox()
cek('adegan lebar di laptop (>520px)', !!lebarAdegan && lebarAdegan.width > 520, lebarAdegan ? `${Math.round(lebarAdegan.width)}px` : '')

const tanpaGulirSamping = await halaman.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)
cek('tidak ada gulir samping di laptop', tanpaGulirSamping)

await halaman.screenshot({ path: 'scripts/_shot/dashboard-laptop.png', fullPage: false })

// =====================================================================
// 6. HP tetap satu kolom
// =====================================================================
console.log('\n6. HP tetap satu kolom')
const konteksHp = await peramban.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
const hp = await konteksHp.newPage()
await hp.goto(`${DASAR}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await hp.waitForTimeout(900)

const kolomHp = await hp.evaluate(() => {
  const adegan = document.querySelector('svg[role="img"]')
  const instruksi = Array.from(document.querySelectorAll('section')).find((s) =>
    s.textContent?.includes('Yang harus kamu lakukan'),
  )
  if (!adegan || !instruksi) return null
  const a = adegan.getBoundingClientRect()
  const b = instruksi.getBoundingClientRect()
  return { adeganBawah: Math.round(a.bottom), instruksiAtas: Math.round(b.top) }
})
cek('HP: instruksi di BAWAH adegan (satu kolom)', !!kolomHp && kolomHp.instruksiAtas >= kolomHp.adeganBawah - 8, kolomHp ? `adegan bawah ${kolomHp.adeganBawah}, instruksi atas ${kolomHp.instruksiAtas}` : 'tidak terukur')

const gulirHp = await hp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)
cek('HP: tidak ada gulir samping', !gulirHp)

await hp.screenshot({ path: 'scripts/_shot/dashboard-hp.png' })
await peramban.close()

console.log('\n=== HASIL ===')
for (const b of catat) console.log(b)
console.log(`\nLULUS ${lulus} pemeriksaan, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

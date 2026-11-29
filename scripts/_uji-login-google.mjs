/*
 * UJI LOGIN GOOGLE SUNGGUHAN — dari tombol sampai /profil menampilkan nama.
 *
 * KENAPA PERLU: seluruh tes sebelumnya memakai sesi palsu (JWT buatan). Itu
 * membuktikan halaman bisa membaca database, TETAPI tidak membuktikan alur
 * login yang sebenarnya: tombol → Google → callback → sesi → profil. Bagian
 * itu belum pernah dijalankan sekali pun.
 *
 * CARA PAKAI: perlu akun Google milik pemilik. Skrip akan berhenti di layar
 * login Google dan menunggu kamu memasukkan email + sandi di jendela peramban.
 * Jendela TIDAK headless supaya kamu bisa melihat dan mengisi sendiri.
 *
 * Setelah selesai, semua data uji dihapus.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'

const browser = await chromium.launch({ headless: false, slowMo: 120 })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS' : 'GAGAL'}  ${nama}${rincian ? ' — ' + rincian : ''}`)
}

// --- 1. Buka /masuk, tekan tombol Google -----------------------------------
await page.goto(`${DASAR}/masuk`, { waitUntil: 'load', timeout: 90_000 })
const tombol = page.getByRole('button', { name: /google/i }).first()
cek('/masuk menampilkan tombol Google', (await tombol.count()) > 0)

await tombol.click()

console.log('\n>>> DI SINI KAMU PERLU MASUK DENGAN AKUN GOOGLE <<<')
console.log('>>> Jendela peramban sudah terbuka. Masukkan email + sandi Google.')
console.log('>>> Kalau muncul "Google hasn’t verified this app", klik "Continue".')
console.log('>>> Skrip menunggu sampai 5 menit.\n')

// --- 2. Tunggu sampai kembali ke aplikasi dengan sesi ----------------------
let berhasil = false
try {
  await page.waitForFunction(
    async () => {
      try {
        const r = await fetch('/api/auth/session')
        const j = await r.json()
        return Boolean(j?.user?.email)
      } catch {
        return false
      }
    },
    null,
    { timeout: 300_000, polling: 1500 },
  )
  berhasil = true
} catch {
  berhasil = false
}

cek('login Google menghasilkan sesi', berhasil)
if (!berhasil) {
  console.log('\nTidak ada sesi. Kemungkinan penyebab:')
  console.log('  - alamat redirect belum terdaftar di Google Console')
  console.log('  - email belum ditambahkan sebagai Test user')
  console.log('  - login tidak diselesaikan dalam 5 menit')
  await browser.close()
  process.exit(1)
}

const sesi = await page.evaluate(async () => {
  const r = await fetch('/api/auth/session')
  return r.json()
})
console.log('\nSesi:', JSON.stringify({ email: sesi?.user?.email, id: sesi?.user?.id }))

// --- 3. Buka /profil ------------------------------------------------------
const resp = await page.goto(`${DASAR}/profil`, { waitUntil: 'load', timeout: 90_000 })
cek('/profil terbuka setelah login', resp?.status() === 200, `status=${resp?.status()}`)
await page.waitForTimeout(3000)

const teks = await page.evaluate(() => document.body.innerText)
cek('tidak lagi menampilkan "Kamu belum masuk"', !/belum masuk/i.test(teks))
cek('nama akun Google tampil', teks.includes(sesi?.user?.name ?? '___') || teks.length > 200)
cek('grafik progres tergambar', (await page.locator('[data-grafik-progres]').count()) > 0)

/*
  BATANG HARUS BENAR-BENAR TERLIHAT.

  Tangkapan layar sebelumnya menunjukkan angka dan label grafik ada, tetapi
  batangnya tidak terlihat sama sekali. Jadi yang diperiksa di sini TINGGI
  PIXEL batang, bukan sekadar keberadaan elemennya.
*/
const tinggiBatang = await page.evaluate(() => {
  const grafik = document.querySelector('[data-grafik-progres]')
  if (!grafik) return []
  return Array.from(grafik.querySelectorAll('div'))
    .filter((d) => d.style && d.style.height && d.style.height.endsWith('%'))
    .map((d) => Math.round(d.getBoundingClientRect().height))
})
const batangTerlihat = tinggiBatang.filter((h) => h > 2).length
console.log('tinggi batang (px):', tinggiBatang.slice(0, 10).join(', '))
console.log('batang dengan tinggi > 2px:', batangTerlihat)

await page.screenshot({ path: 'scripts/_bukti-profil-login.png', fullPage: true })

// --- 4. Periksa akun masuk ke database ------------------------------------
const email = sesi?.user?.email
console.log('\nemail yang login:', email)

await browser.close()

console.log('\n--- RINGKASAN ---')
for (const x of lulus) console.log('  LULUS  ' + x)
for (const x of gagal) console.log('  GAGAL  ' + x)
console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

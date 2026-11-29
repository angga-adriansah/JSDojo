/*
 * MENANYAKAN LANGSUNG KE GOOGLE: alamat redirect mana yang ditolak, dan mana
 * yang diterima?
 *
 * KENAPA: pesan `redirect_uri_mismatch` dari Google TIDAK menyebut alamat mana
 * yang tidak cocok. Pemilik sudah menyatakan `http://localhost:3000/api/auth/callback/google`
 * terdaftar sejak awal, jadi menebak lagi hanya mengulang kesalahan yang sama.
 *
 * CARANYA: minta URL otorisasi ke Auth.js (persis seperti yang dikirim
 * aplikasi), lalu kirim ke Google. Halaman galat Google MEMUAT daftar alamat
 * yang terdaftar pada client tersebut. Daftar itu dicetak apa adanya.
 *
 * Tidak ada kredensial yang dicetak: hanya alamat redirect dan nama client.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'

// --- 1. Minta URL otorisasi ke aplikasi sendiri ----------------------------
const csrfRes = await fetch(`${DASAR}/api/auth/csrf`)
const { csrfToken } = await csrfRes.json()

/*
  Auth.js memakai POST ke signinUrl. Dengan `redirect: 'manual'` kita membaca
  header Location — itulah URL yang benar-benar dikirim ke Google.
*/
const body = new URLSearchParams({
  csrfToken,
  callbackUrl: `${DASAR}/profil`,
})
const masukRes = await fetch(`${DASAR}/api/auth/signin/google`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    // Cookie CSRF harus ikut, kalau tidak Auth.js menolak permintaan.
    cookie: csrfRes.headers.get('set-cookie') ?? '',
  },
  body,
  redirect: 'manual',
})

const lokasi = masukRes.headers.get('location') ?? ''
if (!lokasi) {
  console.error('tidak mendapat URL otorisasi. status =', masukRes.status)
  console.error((await masukRes.text()).slice(0, 500))
  process.exit(1)
}

const urlGoogle = new URL(lokasi)
const redirectUri = urlGoogle.searchParams.get('redirect_uri')
const clientId = urlGoogle.searchParams.get('client_id') ?? ''

console.log('=== YANG DIKIRIM APLIKASI KE GOOGLE ===')
console.log('redirect_uri :', redirectUri)
console.log('client_id    :', clientId.slice(0, 24) + '...')
console.log('')

// --- 2. Buka halaman Google itu dan baca daftar alamat terdaftar ------------
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto(lokasi, { waitUntil: 'load', timeout: 90_000 })
await page.waitForTimeout(2500)

const isi = await page.evaluate(() => document.body.innerText)
const judul = await page.title()

console.log('=== JAWABAN GOOGLE ===')
console.log('judul halaman:', judul)
console.log('')

/*
  Halaman `redirect_uri_mismatch` menampilkan blok:
    "Jika Anda adalah developer aplikasi ini, lihat detail error."
  dan detailnya memuat baris seperti:
    redirect_uri: http://localhost:3000/api/auth/callback/google
    ...
    Daftar alamat yang diizinkan untuk client OAuth ini: ...
*/
if (/redirect_uri_mismatch|invalid_request|Permintaan aplikasi ini tidak valid/i.test(isi)) {
  console.log('STATUS: DITOLAK — alamat tidak cocok')
  console.log('')
  console.log('--- isi halaman (dipotong) ---')
  console.log(isi.replace(/\n{3,}/g, '\n\n').slice(0, 2500))
  console.log('')

  // Cari semua alamat http/https di halaman: di situlah daftar terdaftar.
  const alamat = [...isi.matchAll(/https?:\/\/[^\s"')<>,]+/g)].map((m) => m[0])
  const unik = [...new Set(alamat)]
  console.log('--- semua alamat yang disebut Google di halaman ini ---')
  for (const a of unik) console.log('  ' + a)
  console.log('')

  const adaCallback = unik.some((a) => a.includes('/api/auth/callback/google'))
  console.log(
    'Apakah daftar Google memuat /api/auth/callback/google?',
    adaCallback ? 'YA' : 'TIDAK',
  )
} else {
  console.log('STATUS: halaman BUKAN galat redirect_uri_mismatch.')
  console.log('isi (dipotong):', isi.replace(/\s+/g, ' ').slice(0, 400))
}

await page.screenshot({ path: 'scripts/_bukti-google-error.png', fullPage: true })
console.log('\nTangkapan layar: scripts/_bukti-google-error.png')

await browser.close()

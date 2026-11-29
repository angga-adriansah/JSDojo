/*
 * UJI LANGSUNG KE GOOGLE, LEWATI NEXT.JS SAMA SEKALI.
 *
 * KENAPA: pemilik sudah mendaftarkan
 *   http://localhost:3000/api/auth/callback/google
 * di client jsdojo-516115, dan berkas JSON-nya membuktikannya. Tetapi percobaan
 * login masih berakhir `redirect_uri_mismatch`.
 *
 * Jadi pertanyaannya bukan lagi "alamatnya terdaftar atau tidak", melainkan
 * "apakah Google SEKARANG menerima alamat itu untuk client ini". Berkas JSON
 * hanya menunjukkan keadaan saat DIUNDUH (28 Nov), bukan keadaan sekarang.
 *
 * CARANYA: susun sendiri URL otorisasi Google — tanpa Auth.js, tanpa Next.js —
 * memakai AUTH_GOOGLE_ID dari `.env.local` dan redirect_uri yang persis sama.
 * Kalau Google menampilkan halaman login, alamatnya DITERIMA. Kalau menampilkan
 * "Akses diblokir: Permintaan aplikasi ini tidak valid", alamatnya DITOLAK.
 *
 * TIDAK ADA SECRET YANG DICETAK. Client secret tidak dipakai pada langkah ini.
 */
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const clientId = process.env.AUTH_GOOGLE_ID ?? ''
const redirectUri = 'http://localhost:3000/api/auth/callback/google'

if (!clientId) {
  console.error('AUTH_GOOGLE_ID kosong di .env.local')
  process.exit(1)
}

console.log('client_id    :', clientId.slice(0, 24) + '...')
console.log('redirect_uri :', redirectUri)
console.log('')

const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
url.searchParams.set('client_id', clientId)
url.searchParams.set('redirect_uri', redirectUri)
url.searchParams.set('response_type', 'code')
url.searchParams.set('scope', 'openid email profile')
url.searchParams.set('prompt', 'consent')
url.searchParams.set('access_type', 'offline')

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
await page.goto(url.toString(), { waitUntil: 'load', timeout: 90_000 })
await page.waitForTimeout(3000)

const isi = await page.evaluate(() => document.body.innerText)
const judul = await page.title()

const ditolak = /Akses diblokir|Access blocked|tidak valid|invalid|mismatch/i.test(isi)
const halamanLogin = /Sign in|Masuk|Email or phone|Email atau nomor telepon/i.test(isi)

console.log('judul halaman :', judul)
console.log('')

if (halamanLogin && !/redirect_uri_mismatch/i.test(isi)) {
  console.log('>>> HASIL: GOOGLE MENERIMA ALAMAT INI <<<')
  console.log('Google langsung menampilkan halaman login ("Sign in to continue to ..."),')
  console.log('bukan halaman galat. Artinya pasangan client_id + redirect_uri SAH.')
  console.log('')
  console.log('Kesimpulan: masalahnya BUKAN di Google Console. Yang menolak adalah')
  console.log('server yang sedang berjalan (build lama / kredensial lama).')
} else if (/redirect_uri_mismatch/i.test(isi)) {
  console.log('>>> HASIL: GOOGLE MENOLAK — redirect_uri_mismatch <<<')
  console.log('Alamat ini TIDAK dianggap terdaftar untuk client tersebut SEKARANG.')
  console.log('')
  console.log('isi halaman:')
  console.log(isi.replace(/\n{3,}/g, '\n\n').slice(0, 1500))
} else {
  console.log('>>> HASIL: tidak jelas — halaman lain <<<')
  console.log(isi.replace(/\s+/g, ' ').slice(0, 600))
}

await page.screenshot({ path: 'scripts/_bukti-google-langsung.png', fullPage: true })
await browser.close()

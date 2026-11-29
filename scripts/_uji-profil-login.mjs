/*
 * UJI LOGIN GOOGLE SUNGGUHAN — dari tombol sampai /profil menampilkan nama.
 *
 * KENAPA PERLU: seluruh tes sebelumnya memakai sesi palsu (JWT buatan). Itu
 * membuktikan halaman bisa membaca database, TETAPI tidak membuktikan alur
 * login yang sebenarnya: tombol → Google → callback → sesi → profil.
 *
 * CACAT YANG DICARI: percobaan pertama berakhir di layar
 *
 *     Server error — There is a problem with the server configuration.
 *
 * dengan log server `UntrustedHost: Host must be trusted`. Itu hanya muncul di
 * mode PRODUKSI, jadi seluruh pengembangan tidak pernah melihatnya. Perbaikan
 * `trustHost: true` di `src/lib/auth.ts` baru bisa dinyatakan bekerja setelah
 * login SUNGGUHAN melewati callback dan mendarat di /profil.
 *
 * CARA PAKAI: jendela peramban DIBUKA (tidak headless) dan menunggu sampai
 * 5 menit. Masukkan email + sandi Google di jendela itu.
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

// Kumpulkan galat halaman; layar "Server error" TIDAK memunculkan pageerror,
// jadi teksnya juga diperiksa.
const galatHalaman = []
page.on('pageerror', (e) => galatHalaman.push(String(e).slice(0, 200)))

// --- 1. Buka /masuk, tekan tombol Google -----------------------------------
await page.goto(`${DASAR}/masuk`, { waitUntil: 'load', timeout: 90_000 })
const tombol = page.getByRole('button', { name: /google/i }).first()
cek('/masuk menampilkan tombol Google', (await tombol.count()) > 0)

await tombol.click()

console.log('\n>>> DI SINI KAMU PERLU MASUK DENGAN AKUN GOOGLE <<<')
console.log('>>> Jendela peramban sudah terbuka. Masukkan email + sandi Google.')
console.log('>>> Kalau muncul "Google hasn’t verified this app", klik "Continue".')
console.log('>>> Skrip menunggu sampai 5 menit.\n')

/*
  MEMBACA SESI LEWAT HTTP, BUKAN `page.evaluate`.

  Setelah login, aplikasi berpindah halaman. `page.evaluate` yang berjalan pada
  saat itu gagal dengan "Execution context was destroyed" — itulah yang
  menghentikan dua percobaan sebelumnya, padahal login-nya sendiri BERHASIL.
  `page.request` memakai cookie peramban tanpa menjalankan JavaScript di
  halaman, jadi aman terhadap navigasi.
*/
async function bacaSesi(batasMs) {
  const mulai = Date.now()
  while (Date.now() - mulai < batasMs) {
    try {
      const r = await page.request.get(`${DASAR}/api/auth/session`)
      const j = await r.json()
      if (j?.user?.email) return j
    } catch {
      // Belum siap; coba lagi.
    }
    await new Promise((r) => setTimeout(r, 1200))
  }
  return null
}

const sesi = await bacaSesi(300_000)
cek('login Google menghasilkan sesi', Boolean(sesi), sesi?.user?.email)

if (!sesi) {
  /*
    Periksa apakah penyebabnya layar "Server error" milik Auth.js — kalau ya,
    pesan aslinya ada di log server dan harus disebutkan, bukan ditebak.
  */
  let teks = ''
  try {
    teks = await page.evaluate(() => document.body.innerText.slice(0, 400))
  } catch {
    // halaman sedang berpindah
  }
  const layarGalat = /server error|server configuration/i.test(teks)
  console.log('\nHalaman terakhir berisi:', teks.replace(/\s+/g, ' ').slice(0, 300))
  console.log('Layar "Server error" Auth.js?', layarGalat ? 'YA' : 'tidak')
  if (layarGalat) {
    console.log('Artinya: masih ada masalah konfigurasi auth di sisi server.')
    console.log('Log server (prod2.err.log) memuat sebab persisnya.')
  }
  if (galatHalaman.length) console.log('galat halaman:', galatHalaman.join(' | '))
  await browser.close()
  process.exit(1)
}

console.log('sesi:', JSON.stringify({ email: sesi.user.email, name: sesi.user.name }))

// --- 2. Buka /profil ------------------------------------------------------
const resp = await page.goto(`${DASAR}/profil`, { waitUntil: 'domcontentloaded', timeout: 90_000 })
cek('/profil terbuka setelah login', resp?.status() === 200, `status=${resp?.status()}`)

let grafikAda = false
try {
  await page.waitForSelector('[data-grafik-progres]', { timeout: 30_000 })
  grafikAda = true
} catch {
  grafikAda = false
}
cek('grafik progres muncul di /profil', grafikAda)

await page.waitForTimeout(2500)

const teks = await page.evaluate(() => document.body.innerText).catch(() => '')
cek('tidak lagi menampilkan "Kamu belum masuk"', !/belum masuk/i.test(teks))
cek(
  'nama akun Google tampil',
  Boolean(sesi.user.name) && teks.includes(sesi.user.name),
  sesi.user.name,
)

/*
  BATANG HARUS BENAR-BENAR TERLIHAT.

  Tangkapan layar sebelumnya menunjukkan angka ("5/25") dan label ("P1") ada,
  tetapi batangnya kosong — rel `flex-1` di dalam kolom flex mendapat tinggi
  nol. Jadi yang diperiksa adalah TINGGI PIXEL batang, bukan keberadaan elemen.
*/
const tinggiBatang = await page.evaluate(() => {
  const g = document.querySelector('[data-grafik-progres]')
  if (!g) return []
  return Array.from(g.querySelectorAll('div'))
    .filter((d) => d.style?.height?.endsWith('%'))
    .map((d) => Math.round(d.getBoundingClientRect().height))
})
const batangTerlihat = tinggiBatang.filter((h) => h > 2).length
console.log('tinggi batang (px):', tinggiBatang.slice(0, 12).join(', '))
cek(
  'batang grafik punya tinggi nyata (>2px)',
  batangTerlihat > 0,
  `terlihat=${batangTerlihat}/${tinggiBatang.length}`,
)

await page.screenshot({ path: 'scripts/_bukti-profil-login.png', fullPage: true })
console.log('\nTangkapan layar: scripts/_bukti-profil-login.png')

await browser.close()

console.log('\n--- RINGKASAN ---')
for (const x of lulus) console.log('  LULUS  ' + x)
for (const x of gagal) console.log('  GAGAL  ' + x)
console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

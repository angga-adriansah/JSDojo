/*
 * UJI JALUR TULIS PROGRES — apakah level yang dimainkan benar-benar tersimpan?
 *
 * KENAPA INI PENTING DAN BELUM PERNAH DIUJI:
 * Login sudah terbukti bekerja (akun pemilik nyata ada di Neon dengan 6 level,
 * XP 70). Tetapi "login berhasil" dan "progres tersimpan" adalah dua hal
 * berbeda. Yang belum pernah dibuktikan: pemain menekan JALANKAN & PERIKSA,
 * level dinyatakan LULUS, lalu BARIS BARU muncul di tabel `progres` dan
 * BERTAHAN setelah halaman dimuat ulang.
 *
 * Ini jalur yang paling mudah rusak tanpa terlihat: kalau server action gagal
 * menyimpan, pemain tetap melihat "LULUS" dan tetap mendapat XP di layar —
 * lalu kehilangannya saat refresh. Tes render (JSDOM) tidak akan pernah
 * menangkapnya karena tidak menjalankan server action sama sekali.
 *
 * CARA KERJA:
 *   1. Sesi dibuat untuk user UJI (bukan akun pemilik — jangan disentuh).
 *   2. Buka level P1-1 dengan sesi itu.
 *   3. Isi kode yang benar, tekan JALANKAN & PERIKSA.
 *   4. Tunggu balon maskot menyatakan lulus.
 *   5. Periksa DATABASE: baris P1-1 harus ada.
 *   6. Muat ulang halaman, periksa progres masih tampil.
 *   7. Hapus user uji.
 *
 * PAKAI: node scripts/_uji-tulis-progres.mjs
 * Butuh server berjalan di localhost:3000.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const EMAIL = 'uji-tulis@jsdojo.local'

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS ' : 'GAGAL '}${nama}${rincian ? ' — ' + rincian : ''}`)
}

function tsx(kode, nama = 'tulis') {
  const berkas = `scripts/_sementara-${nama}-${Date.now()}.ts`
  writeFileSync(berkas, kode, 'utf8')
  try {
    return execFileSync('npx', ['tsx', berkas], {
      encoding: 'utf8',
      shell: true,
      timeout: 180_000,
      stdio: 'pipe',
    })
  } catch (e) {
    throw new Error(String(e.stdout ?? '') + String(e.stderr ?? ''))
  } finally {
    if (existsSync(berkas)) rmSync(berkas)
  }
}

const hasilDari = (keluaran, awalan) => {
  const b = keluaran.split('\n').find((x) => x.startsWith(awalan))
  return b ? b.slice(awalan.length) : null
}

// --- 1. User uji bersih (0 progres) ----------------------------------------
const buat = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const u = await prisma.user.create({
    data: { email: '${EMAIL}', name: 'Uji Tulis', emailVerified: null },
  })
  const n = await prisma.progres.count({ where: { userId: u.id } })
  console.log('HASIL ' + JSON.stringify({ id: u.id, progres: n }))
  await prisma.$disconnect()
}
main()
`)

const barisBuat = hasilDari(buat, 'HASIL ')
if (!barisBuat) {
  console.error('gagal membuat user uji:\n' + buat.slice(0, 1200))
  process.exit(1)
}
const { id } = JSON.parse(barisBuat)
cek('prasyarat: user uji punya 0 progres', JSON.parse(barisBuat).progres === 0)

// --- 2. Sesi untuk user uji ------------------------------------------------
const token = await encode({
  token: { uid: id, sub: id, name: 'Uji Tulis', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

// --- 3. Mainkan satu level di peramban -------------------------------------
const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addCookies([
  {
    name: 'authjs.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
  },
])
const page = await ctx.newPage()

const galatHalaman = []
page.on('pageerror', (e) => galatHalaman.push(String(e).slice(0, 200)))

await page.goto(`${DASAR}/level/P1-1`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
await page.waitForTimeout(600)

const editorAda = (await page.locator('[data-editor-kode]').count()) > 0
cek('prasyarat: editor level P1-1 terbuka', editorAda)

/*
  KETIK JAWABAN YANG BENAR.

  Percobaan pertama skrip ini membaca isi editor lewat `.cm-content` dan
  menganggapnya sebagai jawaban. Hasilnya `""` — karena `kodeAwal` level ini
  memang `console.log()` (kurung kosong, pemain yang mengisi). Tesnya lalu
  mengirim program KOSONG ke pemeriksa, mendapat "Belum tepat", dan melaporkan
  progres tidak tersimpan. Yang gagal saat itu adalah TESNYA, bukan aplikasinya:
  progres memang tidak boleh tersimpan untuk jawaban salah.

  Jawaban diambil dari `solusiAcuan` level, bukan dikarang di sini — supaya
  uji ini tidak diam-diam menguji soal yang berbeda dari yang dilihat pemain.
*/
const jawaban = (() => {
  /*
    Jawaban diambil dari `solusiAcuan` level lewat `tsx`, BUKAN `import`
    langsung dari skrip `.mjs` ini: Node tidak bisa memuat modul `.ts` yang
    mengimpor tanpa ekstensi (`./p1-adegan`), dan `content/p1-variabel.ts`
    memang begitu bentuknya. `tsx` yang menyelesaikannya — sama seperti seluruh
    skrip lain di proyek ini.
  */
  try {
    const keluaran = tsx(`
import { P1 } from '../content/p1-variabel'
async function main() {
  const lvl = P1.level[0]
  console.log('HASIL ' + JSON.stringify({ kode: lvl.solusiAcuan ?? null }))
}
main()
`, 'jawaban')
    const b = hasilDari(keluaran, 'HASIL ')
    return b ? JSON.parse(b).kode : null
  } catch (e) {
    console.log('   (gagal membaca solusiAcuan: ' + String(e.message).slice(0, 100) + ')')
    return null
  }
})()
cek('prasyarat: solusi acuan P1-1 terbaca dari konten', Boolean(jawaban), jawaban ? jawaban.trim() : 'kosong')

if (jawaban) {
  /*
    CodeMirror 6 tidak menyimpan isi di DOM sebagai `textContent` yang bisa
    disunting langsung. Cara yang benar: fokuskan, pilih semua, lalu
    `insertText` — yang juga aman terhadap auto-close tanda kutip.
  */
  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(jawaban)
  await page.waitForTimeout(200)
}

// Tekan JALANKAN & PERIKSA.
const tombol = page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true })
cek('tombol JALANKAN & PERIKSA ada', (await tombol.count()) > 0)
if ((await tombol.count()) > 0) {
  await tombol.click()
  // Tunggu balon maskot memberi kabar (bukan menebak waktu tetap).
  await page
    .waitForFunction(
      () => {
        const a = document.querySelector('span[data-asisten]')
        if (!a) return false
        const t = (a.textContent ?? '').toLowerCase()
        return t.includes('lulus') || t.includes('benar') || t.includes('salah') || t.includes('coba')
      },
      { timeout: 15_000 },
    )
    .catch(() => {})

  const balon = await page.evaluate(() => {
    const a = document.querySelector('span[data-asisten]')
    return a ? (a.textContent ?? '').trim().slice(0, 120) : ''
  })
  console.log(`   balon maskot: "${balon}"`)
  /*
    Kata yang dicari HARUS mencakup kalimat yang benar-benar dipakai maskot.
    Versi pertama hanya mencari "lulus|benar" dan gagal pada balasan sah
    "Tepat sekali! Adegannya berubah sesuai kodemu." — padahal progresnya
    SUDAH tersimpan (terbukti di database). Tes yang lebih ketat daripada
    kenyataan akan terus merah untuk aplikasi yang benar.
  */
  cek('level menyatakan lulus', /tepat|benar|lulus/i.test(balon), balon.slice(0, 60))
}

// --- 4. Periksa DATABASE: baris progres muncul? ----------------------------
/*
  Ini inti ujinya. Layar bisa berbohong (menampilkan LULUS tanpa menyimpan);
  database tidak.
*/
await page.waitForTimeout(1500)
const periksa = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const p = await prisma.progres.findMany({ where: { userId: '${id}' } })
  const u = await prisma.user.findUnique({ where: { id: '${id}' }, select: { xp: true } })
  console.log('HASIL ' + JSON.stringify({ levelIds: p.map((x) => x.levelId), xp: u?.xp ?? 0 }))
  await prisma.$disconnect()
}
main()
`, 'periksa')

const isiDb = JSON.parse(hasilDari(periksa, 'HASIL ') ?? '{"levelIds":[],"xp":0}')
cek(
  'BARIS PROGRES TERSIMPAN di database',
  isiDb.levelIds.includes('P1-1'),
  `levelIds=[${isiDb.levelIds.join(',')}] xp=${isiDb.xp}`,
)
cek('XP ikut bertambah di database', isiDb.xp > 0, `xp=${isiDb.xp}`)

// --- 5. Bertahan setelah muat ulang? --------------------------------------
await page.reload({ waitUntil: 'domcontentloaded', timeout: 60_000 })
await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
await page.waitForTimeout(800)

const periksa2 = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const p = await prisma.progres.count({ where: { userId: '${id}', levelId: 'P1-1' } })
  console.log('HASIL ' + p)
  await prisma.$disconnect()
}
main()
`, 'tahan')
cek('progres BERTAHAN setelah halaman dimuat ulang', periksa2.includes('HASIL 1'))

cek('tidak ada galat JS di halaman', galatHalaman.length === 0, galatHalaman.slice(0, 2).join(' | '))

// --- 6. Bersihkan ---------------------------------------------------------
await browser.close()
tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const r = await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  console.log('HASIL ' + r.count)
  await prisma.$disconnect()
}
main()
`, 'bersih')
cek('user uji dihapus', true)

console.log('')
console.log('='.repeat(60))
console.log(`LULUS ${lulus.length}  GAGAL ${gagal.length}`)
if (gagal.length) {
  console.log('')
  for (const g of gagal) console.log('  - ' + g)
}
process.exit(gagal.length === 0 ? 0 : 1)

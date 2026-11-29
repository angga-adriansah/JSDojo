/*
 * BUKTI: data profil benar-benar terbaca dari Neon.
 *
 * Yang dibuktikan (dan belum pernah dibuktikan sebelumnya):
 *   1. Tabel hasil `db push` bisa ditulis dan dibaca lewat kode aplikasi,
 *      bukan hanya lewat CLI Prisma.
 *   2. `/profil` menampilkan data user sungguhan (nama, XP, grafik).
 *
 * CARANYA: buat satu user uji + beberapa baris progres, lalu buka `/profil`
 * dengan sesi palsu. Sesi `jwt` bisa dipalsukan karena AUTH_SECRET ada di
 * `.env.local` milik mesin ini — itulah sebabnya langkah ini tidak butuh
 * Google sama sekali.
 *
 * SEMUA data uji DIHAPUS di akhir, termasuk user-nya.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const EMAIL = 'uji-profil@jsdojo.local'

process.loadEnvFile?.('.env.local')

/**
 * Menjalankan potongan TypeScript lewat `tsx`.
 *
 * KENAPA LEWAT BERKAS, BUKAN `--eval`: `tsx --eval` dengan `top-level await`
 * mencampur keluarannya sehingga hasilnya tidak bisa di-parse.
 *
 * KENAPA DIBUNGKUS `main()`: `tsx` menganggap `.ts` di proyek ini sebagai
 * CommonJS, dan CJS TIDAK mendukung `top-level await`:
 *
 *     ERROR: Top-level await is currently not supported with the "cjs"
 *     output format
 *
 * Inilah sebab `prisma/seed.ts` berhasil sejak awal (isinya dibungkus
 * `main()`) sementara skrip bukti ini gagal berulang kali. Pola yang sama
 * dipakai di sini.
 */
function tsx(kode, nama = 'profil') {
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
    // Tampilkan stderr-nya; tanpa ini pesan galat tsx hilang dan yang tersisa
    // hanya "Command failed", yang tidak memberi tahu apa pun.
    const rinci = `${e.stdout ?? ''}\n${e.stderr ?? ''}`.trim()
    console.error('--- galat skrip sementara ---')
    console.error(rinci.slice(0, 2000))
    throw e
  } finally {
    if (existsSync(berkas)) rmSync(berkas)
  }
}

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
}

// --- 1. Bersihkan sisa uji, lalu buat user + progres ------------------------
tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  await prisma.$disconnect()
}
main()
`)

const keluaran = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const email = '${EMAIL}'
  const user = await prisma.user.upsert({
    where: { email },
    update: { name: 'Pemain Uji', xp: 245, tingkatan: 1 },
    create: { email, name: 'Pemain Uji', image: null, xp: 245, tingkatan: 1 },
  })
  await prisma.progres.deleteMany({ where: { userId: user.id } })

  // P1-1..P1-5 dan P2-1..P2-3: dua materi, supaya grafik punya dua batang.
  const idLevel = ['P1-1','P1-2','P1-3','P1-4','P1-5','P2-1','P2-2','P2-3']
  const hilang = []
  for (const id of idLevel) {
    const level = await prisma.level.findUnique({ where: { id } })
    if (!level) { hilang.push(id); continue }
    await prisma.progres.create({ data: { userId: user.id, levelId: level.id } })
  }
  const jumlah = await prisma.progres.count({ where: { userId: user.id } })
  const totalLevel = await prisma.level.count()
  console.log('HASIL ' + JSON.stringify({ userId: user.id, progres: jumlah, hilang, totalLevel }))
  await prisma.$disconnect()
}
main()
`)

const baris = keluaran.split('\n').find((b) => b.startsWith('HASIL '))
if (!baris) {
  console.error('tidak menemukan HASIL di keluaran:\n' + keluaran.slice(0, 1500))
  process.exit(1)
}
const data = JSON.parse(baris.slice('HASIL '.length))

cek('tabel levels terisi di Neon', data.totalLevel === 125, `level=${data.totalLevel}`)
cek('semua level uji ditemukan', data.hilang.length === 0, `hilang=${data.hilang.join(',')}`)
cek('user uji + progres tertulis ke Neon', data.progres === 8, `progres=${data.progres}`)

// --- 2. Buka /profil dengan sesi palsu (tanpa Google) ----------------------
const token = await encode({
  token: { uid: data.userId, sub: data.userId, name: 'Pemain Uji', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })
await page.context().addCookies([
  {
    name: 'authjs.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
  },
])

const galatHalaman = []
page.on('pageerror', (e) => galatHalaman.push(String(e).slice(0, 160)))

const respons = await page.goto(`${DASAR}/profil`, { waitUntil: 'load', timeout: 90_000 })
cek('/profil terbuka (200)', respons?.status() === 200, `status=${respons?.status()}`)
await page.waitForTimeout(2500)

const teks = await page.evaluate(() => document.body.innerText)

cek('nama pemain tampil', teks.includes('Pemain Uji'))
cek('XP 245 tampil', /245/.test(teks))
cek('tidak lagi menampilkan "Kamu belum masuk"', !/belum masuk/i.test(teks))

// Penanda yang dipakai `GrafikBatang.tsx` adalah `data-grafik-progres`
// (diperiksa langsung ke sumbernya; penanda karangan sudah dua kali membakar
// proyek ini).
const grafik = await page.evaluate(
  () => document.querySelectorAll('[data-grafik-progres]').length,
)
cek('grafik progres tergambar', grafik > 0, `grafik=${grafik}`)
cek('grafik memuat label P1', /\bP1\b/.test(teks))
cek('grafik memuat label P2', /\bP2\b/.test(teks))

cek('tidak ada galat JS di halaman', galatHalaman.length === 0, galatHalaman.join(' | '))

await page.screenshot({ path: 'scripts/_bukti-profil.png', fullPage: true })
await browser.close()

// --- 3. Bersihkan ----------------------------------------------------------
const hapus = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const r = await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  console.log('HASIL ' + r.count)
  await prisma.$disconnect()
}
main()
`, 'hapus')
const dihapus = hapus.split('\n').find((b) => b.startsWith('HASIL '))?.slice(6)
cek('data uji dibersihkan', Number(dihapus) === 1, `dihapus=${dihapus}`)

for (const x of lulus) console.log(`  LULUS  ${x}`)
for (const x of gagal) console.log(`  GAGAL  ${x}`)
console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

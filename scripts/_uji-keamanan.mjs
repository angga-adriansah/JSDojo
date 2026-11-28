/*
 * TES KEAMANAN — dijalankan ulang kapan saja, dan HARUS bisa gagal.
 *
 * Ini bukan skrip audit sekali pakai. Tujuannya menjadi penjaga: kalau suatu
 * saat seseorang menghapus header keamanan atau membocorkan data antar-user,
 * tes ini gagal sebelum itu sampai ke produksi.
 *
 * Setiap tes punya PRASYARAT yang diperiksa lebih dulu. Tes yang tidak bisa
 * membedakan "aman" dari "fiturnya tidak jalan" akan lulus secara hampa —
 * cacat itu sudah pernah terjadi pada audit ini sendiri.
 *
 * PAKAI: node scripts/_uji-keamanan.mjs
 * Butuh server berjalan di localhost:3000.
 */

process.loadEnvFile?.('.env.local')

const DASAR = process.env.DASAR_UJI ?? 'http://localhost:3000'

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS  ' : 'GAGAL  '}${nama}${rincian ? ' — ' + rincian : ''}`)
}

// --- Header keamanan -------------------------------------------------------
console.log('\n## Header keamanan')

const beranda = await fetch(`${DASAR}/`)
const h = beranda.headers

cek('beranda merespons 200', beranda.status === 200, `status=${beranda.status}`)

const wajib = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy': null,
  'content-security-policy': null,
  'strict-transport-security': null,
}

for (const [nama, nilaiHarap] of Object.entries(wajib)) {
  const nilai = h.get(nama)
  const benar = nilaiHarap ? nilai?.includes(nilaiHarap) : Boolean(nilai)
  cek(`header ${nama}`, Boolean(benar), nilai ? nilai.slice(0, 55) : 'TIDAK ADA')
}

// CSP harus memuat pagar penting, bukan sekadar ada.
const csp = h.get('content-security-policy') ?? ''
for (const pagar of ["frame-ancestors 'none'", "object-src 'none'", "default-src 'self'"]) {
  cek(`CSP memuat ${pagar}`, csp.includes(pagar))
}

// `unsafe-eval` di produksi melemahkan CSP secara berarti.
cek("CSP TIDAK memakai 'unsafe-eval'", !csp.includes("'unsafe-eval'"))

// --- Kebocoran informasi ---------------------------------------------------
console.log('\n## Kebocoran informasi')

cek('X-Powered-By dihapus', !h.get('x-powered-by'), h.get('x-powered-by') ?? 'tidak ada')

const sesi = await fetch(`${DASAR}/api/auth/session`)
const teksSesi = (await sesi.text()).toLowerCase()
cek('sesi tidak membocorkan detail internal', !/prisma|postgresql:\/\/|node_modules/.test(teksSesi))

// --- Halaman tamu ----------------------------------------------------------
console.log('\n## Halaman tamu')

const profil = await fetch(`${DASAR}/profil`)
const teksProfil = await profil.text()
cek('/profil tanpa login 200', profil.status === 200, `status=${profil.status}`)
cek(
  '/profil tamu TIDAK menampilkan email siapa pun',
  !/[\w.+-]+@(gmail|googlemail|yahoo|outlook|jsdojo)\./i.test(teksProfil),
)

// --- Isolasi data ----------------------------------------------------------
console.log('\n## Isolasi data (IDOR)')

const { execFileSync } = await import('node:child_process')
const { existsSync, rmSync, writeFileSync } = await import('node:fs')
const { encode } = await import('next-auth/jwt')

function tsx(kode) {
  const berkas = `scripts/_sementara-sec-${Date.now()}.ts`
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

const keluar = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: { endsWith: '@uji-keamanan.local' } } })
  const a = await prisma.user.create({
    data: { email: 'a@uji-keamanan.local', name: 'Uji A', emailVerified: null },
  })
  const b = await prisma.user.create({
    data: { email: 'b@uji-keamanan.local', name: 'Uji B', emailVerified: null },
  })
  await prisma.progres.createMany({
    data: ['P1-1', 'P1-2', 'P1-3', 'P1-4'].map((levelId) => ({ userId: a.id, levelId })),
    skipDuplicates: true,
  })
  console.log('HASIL ' + JSON.stringify({ a: a.id, b: b.id }))
  await prisma.$disconnect()
}
main()
`)

const barisKeluar = keluar.split('\n').find((x) => x.startsWith('HASIL '))
if (!barisKeluar) {
  cek('prasyarat: user uji terbentuk', false, 'createUser gagal — jalankan skema dulu')
} else {
  const { a, b } = JSON.parse(barisKeluar.slice('HASIL '.length))

  const token = (user) =>
    encode({
      token: { uid: user.id, sub: user.id, name: user.nama, email: user.email },
      secret: process.env.AUTH_SECRET,
      salt: 'authjs.session-token',
    })

  const buka = async (user) => {
    const t = await token(user)
    const r = await fetch(`${DASAR}/profil`, {
      headers: { cookie: `authjs.session-token=${t}` },
    })
    const html = await r.text()
    return html
      .replace(/<script[\s\S]*?<\/script>/g, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  }

  const teksA = await buka({ id: a, nama: 'Uji A', email: 'a@uji-keamanan.local' })
  const teksB = await buka({ id: b, nama: 'Uji B', email: 'b@uji-keamanan.local' })

  /*
    PRASYARAT: tanpa ini, tes kebocoran di bawah lulus secara hampa.

    Catatan: argumen ketiga adalah rincian yang dicetak SAAT LULUS MAUPUN
    GAGAL. Versi pertama menulis "A tidak menampilkan 4 level" di sana,
    sehingga saat tes LULUS keluarannya justru berbunyi seperti kegagalan.
    Pesan yang menyesatkan membuat orang mengabaikan tes yang sebenarnya baik.
  */
  const progresATampil = /Level selesai\s*4\s*\/\s*425/i.test(teksA)
  cek(
    'prasyarat: progres A tampil (4 level)',
    progresATampil,
    progresATampil ? '4/425 terbaca' : 'TIDAK terbaca — tes di bawah tidak sahih',
  )
  cek('A tidak melihat data B', !teksA.includes('b@uji-keamanan.local'))
  cek('B tidak melihat data A', !teksB.includes('a@uji-keamanan.local'))
  cek(
    'B tidak mewarisi progres A (0 level)',
    /Level selesai\s*0\s*\/\s*425/i.test(teksB),
  )

  tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: { endsWith: '@uji-keamanan.local' } } })
  await prisma.$disconnect()
}
main()
`)
}

// --- Ringkasan -------------------------------------------------------------
console.log('')
console.log('='.repeat(60))
console.log(`LULUS ${lulus.length}  GAGAL ${gagal.length}`)
if (gagal.length) {
  console.log('\nGAGAL:')
  for (const g of gagal) console.log('  - ' + g)
}
process.exit(gagal.length === 0 ? 0 : 1)

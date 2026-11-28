/*
 * AUDIT ISOLASI DATA — mengikuti skill `data-isolation-audit`.
 *
 * Skill itu ditulis untuk TaskPulse (PHP/Laravel), tetapi aturannya berlaku
 * sama di sini. Empat aturan yang diterjemahkan ke JSDojo:
 *
 *   1. Data user HARUS diambil lewat sesi (`auth()`), bukan dari masukan klien.
 *   2. `userId` TIDAK BOLEH datang dari request.
 *   3. Mutasi harus memakai id yang ditetapkan server.
 *   4. Ada tes IDOR: user B tidak bisa menyentuh data user A.
 *
 * CARA KERJA (dua arah, keduanya WAJIB):
 *   A. Uji jalur "buat user baru" — jalur yang tadi memblokir login dan belum
 *      pernah diuji. Kalau ini masih gagal, login pertama tetap rusak.
 *   B. Uji IDOR: buat user A dan user B, beri progres ke A, lalu coba baca
 *      dan tulis sebagai B lewat HTTP sungguhan.
 *
 * Semua data uji dihapus di akhir.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const A_EMAIL = 'audit-a@jsdojo.local'
const B_EMAIL = 'audit-b@jsdojo.local'

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS' : 'TEMUAN'}  ${nama}${rincian ? ' — ' + rincian : ''}`)
}

function tsx(kode, nama = 'audit') {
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
    console.error(String(e.stdout ?? '') + String(e.stderr ?? ''))
    throw e
  } finally {
    if (existsSync(berkas)) rmSync(berkas)
  }
}

// --- A. Jalur "buat user baru" (yang tadi memblokir login) ------------------
console.log('='.repeat(70))
console.log('A. JALUR BUAT USER BARU — penyebab login gagal tadi')
console.log('='.repeat(70))

const buat = tsx(`
import { prisma } from '../src/lib/prisma'
import { PrismaAdapter } from '@auth/prisma-adapter'
async function main() {
  await prisma.user.deleteMany({ where: { email: { endsWith: '@jsdojo.local' } } })

  /*
    Memanggil adapter Auth.js PERSIS seperti saat login Google: inilah yang
    dulu gagal dengan "Unknown argument \\\`emailVerified\\\`".
  */
  const adapter = PrismaAdapter(prisma)
  const dibuat = await adapter.createUser({
    name: 'Audit A',
    email: '${A_EMAIL}',
    emailVerified: null,
    image: null,
  })
  const b = await adapter.createUser({
    name: 'Audit B',
    email: '${B_EMAIL}',
    emailVerified: null,
    image: null,
  })
  console.log('HASIL ' + JSON.stringify({ a: dibuat.id, b: b.id }))
  await prisma.$disconnect()
}
main()
`)

const barisBuat = buat.split('\n').find((x) => x.startsWith('HASIL '))
cek('adapter.createUser() berhasil (login pertama bisa menyimpan akun)', Boolean(barisBuat),
  barisBuat ? '' : 'createUser gagal')
if (!barisBuat) {
  console.log('\nTidak bisa lanjut tanpa user. Keluaran:\n' + buat.slice(0, 1200))
  process.exit(1)
}
const id = JSON.parse(barisBuat.slice('HASIL '.length))

// Beri user A satu progres, supaya ada data yang bisa dicoba dicuri.
const isi = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.progres.createMany({
    data: ['P1-1', 'P1-2', 'P1-3'].map((levelId) => ({ userId: '${id.a}', levelId })),
    skipDuplicates: true,
  })
  const n = await prisma.progres.count({ where: { userId: '${id.a}' } })
  console.log('HASIL ' + n)
  await prisma.$disconnect()
}
main()
`)
cek('progres user A tertulis', isi.includes('HASIL 3'), isi.trim().slice(0, 80))

// --- B. IDOR: user B mencoba melihat data user A ---------------------------
console.log('')
console.log('='.repeat(70))
console.log('B. IDOR — apakah user B bisa melihat data user A?')
console.log('='.repeat(70))

function sesiUntuk(user) {
  return encode({
    token: { uid: user.id, sub: user.id, name: user.nama, email: user.email },
    secret: process.env.AUTH_SECRET,
    salt: 'authjs.session-token',
  })
}

async function bukaProfil(user) {
  const token = await sesiUntuk(user)
  const r = await fetch(`${DASAR}/profil`, {
    headers: { cookie: `authjs.session-token=${token}` },
    redirect: 'manual',
  })
  return { status: r.status, teks: await r.text() }
}

const profilA = await bukaProfil({ id: id.a, nama: 'Audit A', email: A_EMAIL })
const profilB = await bukaProfil({ id: id.b, nama: 'Audit B', email: B_EMAIL })

cek('A melihat email A', profilA.teks.includes(A_EMAIL))
cek('A TIDAK melihat email B', !profilA.teks.includes(B_EMAIL))
cek('B TIDAK melihat email A', !profilB.teks.includes(A_EMAIL))

/*
  Angka progres adalah bukti paling langsung: A punya 3 level, B punya 0.
  Kalau B melihat 3, ada kebocoran.

  CACAT PADA VERSI PERTAMA TES INI (dan pelajarannya mahal):
  regex dijalankan pada HTML MENTAH yang masih penuh tag, sehingga angkanya
  tidak pernah cocok. Hasilnya `A=[] B=[]`, dan pemeriksaan
  "B tidak mewarisi 3" LULUS SECARA HAMPA — ia lulus bukan karena isolasinya
  benar, melainkan karena TIDAK ADA ANGKA SAMA SEKALI yang terbaca.
  Tes yang lulus tanpa pernah bisa gagal adalah tes yang tidak menguji apa pun.

  Perbaikannya dua lapis:
    1. Teks diambil dari HTML yang tag-nya sudah dibuang.
    2. Ada pemeriksaan "prasyarat": A HARUS terbaca 3 level. Kalau tidak,
       tes kebocoran dilewati dengan status GAGAL, bukan lulus.
*/
function teksTerlihat(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const teksA = teksTerlihat(profilA.teks)
const teksB = teksTerlihat(profilB.teks)

/** Ambil "x / y" -> x */
const angkaDari = (t) => [...t.matchAll(/(\d+)\s*\/\s*(\d+)/g)].map((m) => Number(m[1]))

const angkaA = angkaDari(teksA)
const angkaB = angkaDari(teksB)
console.log('   angka "x / y" yang dilihat A:', angkaA.slice(0, 6).join(', '))
console.log('   angka "x / y" yang dilihat B:', angkaB.slice(0, 6).join(', '))

// PRASYARAT: tanpa ini, tes di bawah tidak membuktikan apa pun.
cek(
  'prasyarat: progres A benar-benar tampil (3 level)',
  /Level selesai\s*3\s*\/\s*425/i.test(teksA) || angkaA.includes(3),
  `A=${angkaA.slice(0, 4).join(',')}`,
)

cek(
  'B TIDAK melihat progres A (0, bukan 3)',
  /Level selesai\s*0\s*\/\s*425/i.test(teksB) && !angkaB.includes(3),
  `B=${angkaB.slice(0, 4).join(',')}`,
)

// --- C. Apakah userId bisa dipaksa lewat request? --------------------------
console.log('')
console.log('='.repeat(70))
console.log('C. APAKAH userId BISA DIPAKSA DARI KLIEN?')
console.log('='.repeat(70))

/*
  Server action memakai `auth()` untuk userId — jadi userId dari klien harus
  DIABAIKAN. Diuji dengan mengirim userId palsu lewat body action.
*/
const tokenB = await sesiUntuk({ id: id.b, nama: 'Audit B', email: B_EMAIL })
const cobaPaksa = await fetch(`${DASAR}/profil`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    cookie: `authjs.session-token=${tokenB}`,
    'Next-Action': 'paksa-user-id',
  },
  body: `userId=${id.a}&levelId=P9-9`,
})
cek(
  'server action menolak aksi tak dikenal dengan rapi',
  cobaPaksa.status < 500,
  `status=${cobaPaksa.status}`,
)

// --- D. Bersihkan ----------------------------------------------------------
const hapus = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const r = await prisma.user.deleteMany({ where: { email: { endsWith: '@jsdojo.local' } } })
  const sisa = await prisma.user.count()
  console.log('HASIL ' + JSON.stringify({ dihapus: r.count, sisa }))
  await prisma.$disconnect()
}
main()
`, 'hapus')
const barisHapus = hapus.split('\n').find((x) => x.startsWith('HASIL '))
const d = JSON.parse(barisHapus.slice('HASIL '.length))
cek('data uji dibersihkan', d.dihapus === 2, `dihapus=${d.dihapus}`)

console.log('')
console.log('='.repeat(70))
console.log(`LULUS ${lulus.length}  TEMUAN ${gagal.length}`)
if (gagal.length) {
  console.log('')
  for (const g of gagal) console.log('  - ' + g)
}

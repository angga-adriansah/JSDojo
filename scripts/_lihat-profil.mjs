/*
 * MENGAPA /profil TIDAK MENAMPILKAN ANGKA PROGRES?
 *
 * Audit isolasi data melaporkan 8 LULUS, tetapi salah satunya LULUS SECARA
 * HAMPA: "B tidak mewarisi jumlah level A" lulus karena BAIK A MAUPUN B tidak
 * menampilkan angka apa pun. Tes seperti itu menyembunyikan bug, bukan
 * menemukannya.
 *
 * Skrip ini mencari tahu APA yang sebenarnya dirender /profil untuk user yang
 * punya progres. Yang dicetak: status HTTP, judul yang tampak, dan potongan
 * teks — cukup untuk membedakan:
 *   - "Progres belum bisa dimuat"  -> query database gagal
 *   - "Profil belum bisa dimuat"   -> DATABASE_URL tidak terbaca
 *   - profil normal                -> angka progres muncul
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const EMAIL = 'lihat-profil@jsdojo.local'

function tsx(kode, nama = 'lihat') {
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

const buat = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const u = await prisma.user.create({
    data: {
      email: '${EMAIL}',
      name: 'Lihat Profil',
      emailVerified: null,
      xp: 30,
    },
  })
  await prisma.progres.createMany({
    data: ['P1-1', 'P1-2', 'P1-3'].map((levelId) => ({ userId: u.id, levelId })),
    skipDuplicates: true,
  })
  const n = await prisma.progres.count({ where: { userId: u.id } })
  console.log('HASIL ' + JSON.stringify({ id: u.id, progres: n }))
  await prisma.$disconnect()
}
main()
`)

const baris = buat.split('\n').find((x) => x.startsWith('HASIL '))
if (!baris) {
  console.error('gagal membuat user:\n' + buat.slice(0, 1200))
  process.exit(1)
}
const { id, progres } = JSON.parse(baris.slice('HASIL '.length))
console.log(`user uji dibuat: progres=${progres} (harus 3)\n`)

const token = await encode({
  token: { uid: id, sub: id, name: 'Lihat Profil', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const r = await fetch(`${DASAR}/profil`, {
  headers: { cookie: `authjs.session-token=${token}` },
  redirect: 'manual',
})
const html = await r.text()

console.log('status:', r.status)

// Teks yang terlihat (buang tag).
const teks = html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/\s+/g, ' ')
  .trim()

console.log('\n--- teks yang terlihat (potongan) ---')
console.log(teks.slice(0, 700))

console.log('\n--- diagnosis ---')
if (/Progres belum bisa dimuat/i.test(teks)) {
  console.log('>>> Query database GAGAL. Build lama memakai client Prisma tanpa')
  console.log('    kolom emailVerified. Perlu rebuild + restart server.')
} else if (/Profil belum bisa dimuat/i.test(teks)) {
  console.log('>>> DATABASE_URL tidak terbaca oleh server.')
} else if (/Kamu belum masuk/i.test(teks)) {
  console.log('>>> Sesi tidak diterima; halaman menampilkan profil tamu.')
} else {
  console.log('>>> Profil normal. Angka progres:')
  const angka = [...teks.matchAll(/(\d+)\s*\/\s*(\d+)/g)].map((m) => m[0])
  console.log('    ' + (angka.length ? angka.join(', ') : '(tidak ada angka x/y)'))
}

tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  await prisma.$disconnect()
}
main()
`, 'hapus')

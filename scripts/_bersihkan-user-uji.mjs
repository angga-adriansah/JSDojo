/*
 * Membersihkan SEMUA sisa data uji di database.
 *
 * KENAPA: selama pengujian, beberapa user palsu dibuat (uji-profil@,
 * ukur-profil@, loop-profil@, isolasi-loop@). Sebagian dihapus oleh skripnya
 * masing-masing, tetapi skrip yang GAGAL di tengah jalan berhenti sebelum
 * sempat membersihkan. Kalau dibiarkan, database produksi akan berisi akun
 * palsu — dan itu terlihat sebagai "ada user lain" di dasbor Neon.
 *
 * Hanya menyentuh email berakhiran `@jsdojo.local`, yang tidak mungkin dimiliki
 * pemain sungguhan (domain itu tidak menerima email).
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'

/*
  MEMUAT `.env.local` UNTUK PROSES ANAK.

  CACAT YANG PERNAH TERJADI: skrip `.mjs` ini tidak memanggil
  `process.loadEnvFile`, jadi `tsx` yang dijalankannya mewarisi lingkungan tanpa
  `DATABASE_URL`. `src/lib/prisma.ts` lalu memakai alamat placeholder, dan
  galatnya menyesatkan:

      Authentication failed against the database server, the provided database
      credentials for `placeholder` are not valid

  Itu terbaca seperti "database mati" padahal yang salah adalah skripnya.
  `process.env` yang sudah dimuat di sini otomatis diwariskan ke proses anak.
*/
process.loadEnvFile?.('.env.local')

function tsx(kode, nama = 'bersih') {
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

const keluaran = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const sebelum = await prisma.user.findMany({
    where: { email: { endsWith: '@jsdojo.local' } },
    select: { email: true },
  })
  const r = await prisma.user.deleteMany({
    where: { email: { endsWith: '@jsdojo.local' } },
  })
  const tersisa = await prisma.user.count()
  const nama = await prisma.user.findMany({ select: { email: true, name: true } })
  console.log('HASIL ' + JSON.stringify({
    dihapus: r.count,
    sebelumnya: sebelum.map((u) => u.email),
    jumlahUserTersisa: tersisa,
    akunSungguhan: nama.map((u) => u.email),
  }))
  await prisma.$disconnect()
}
main()
`)

const baris = keluaran.split('\n').find((b) => b.startsWith('HASIL '))
if (!baris) {
  console.error('tidak menemukan HASIL:\n' + keluaran.slice(0, 1200))
  process.exit(1)
}
const d = JSON.parse(baris.slice('HASIL '.length))

console.log('user uji dihapus   :', d.dihapus)
if (d.sebelumnya.length) console.log('yang dihapus       :', d.sebelumnya.join(', '))
console.log('total user sekarang:', d.jumlahUserTersisa)
if (d.akunSungguhan.length) {
  console.log('akun tersisa       :', d.akunSungguhan.join(', '))
} else {
  console.log('akun tersisa       : (belum ada — database masih bersih dari akun asli)')
}

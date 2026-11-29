/*
 * UKUR: apakah batang grafik benar-benar tergambar, dan berapa tingginya?
 *
 * KENAPA: tangkapan layar /profil menunjukkan ANGKA dan LABEL grafik ada,
 * tetapi BATANGNYA tidak terlihat — ruang setinggi 132 px tampak kosong.
 * Angka saja tidak membuktikan batang tergambar; yang menentukan adalah
 * tinggi piksel kotak batang di dalam rel.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const EMAIL = 'ukur-profil@jsdojo.local'

function tsx(kode, nama = 'ukur') {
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
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const user = await prisma.user.create({
    data: { email: '${EMAIL}', name: 'Ukur Batang', xp: 245, tingkatan: 1 },
  })
  for (const id of ['P1-1','P1-2','P1-3','P1-4','P1-5','P2-1','P2-2','P2-3']) {
    const level = await prisma.level.findUnique({ where: { id } })
    if (level) await prisma.progres.create({ data: { userId: user.id, levelId: level.id } })
  }
  console.log('HASIL ' + user.id)
  await prisma.$disconnect()
}
main()
`)

const userId = keluaran.split('\n').find((b) => b.startsWith('HASIL '))?.slice(6).trim()

const token = await encode({
  token: { uid: userId, sub: userId, name: 'Ukur Batang', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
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

await page.goto('http://localhost:3000/profil', { waitUntil: 'load', timeout: 90_000 })
await page.waitForTimeout(4000)

/*
  UKUR DI DALAM `waitForFunction`, BUKAN `evaluate` LANGSUNG.

  Halaman /profil memuat ulang dirinya sekali setelah sesi terbaca (server
  action penggabungan progres memicu revalidate). `evaluate` yang berjalan saat
  navigasi itu terjadi gagal dengan "Execution context was destroyed".
  `waitForFunction` mengulang sendiri sampai berhasil, jadi aman terhadap
  navigasi yang tidak bisa diprediksi kapan tepatnya terjadi.
*/
const ukur = await page.waitForFunction(
  () => {
    const grafik = document.querySelector('[data-grafik-progres]')
    if (!grafik) return false

    const rel = Array.from(grafik.querySelectorAll('div')).filter(
      (d) => d.className.includes('relative') && d.className.includes('items-end'),
    )
    if (rel.length === 0) return false

    const contoh = rel.slice(0, 3).map((r) => {
      const anak = Array.from(r.children)
      return {
        tinggiRel: Math.round(r.getBoundingClientRect().height),
        lebarRel: Math.round(r.getBoundingClientRect().width),
        jumlahAnak: anak.length,
        anak: anak.map((a) => ({
          tinggi: Math.round(a.getBoundingClientRect().height),
          lebar: Math.round(a.getBoundingClientRect().width),
          tinggiGaya: a.style.height || '(tidak ada)',
          cls: String(a.className).slice(0, 60),
        })),
      }
    })

    return {
      ada: true,
      tinggiGrafik: Math.round(grafik.getBoundingClientRect().height),
      jumlahRel: rel.length,
      contoh,
    }
  },
  null,
  { timeout: 45_000, polling: 500 },
)

console.log(JSON.stringify(await ukur.jsonValue(), null, 2))

// Bersihkan.
tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  await prisma.$disconnect()
}
main()
`, 'hapus')

await browser.close()

/*
 * BUKTI LOOP: berapa kali /profil memuat ulang dirinya sendiri?
 *
 * KENAPA DIPERIKSA: pengukuran grafik gagal berulang kali dengan
 * "Execution context was destroyed, most likely because of a navigation",
 * bahkan setelah menunggu 4 detik. Itu ciri halaman yang memuat ulang terus.
 *
 * Kalau hitungannya banyak, ini CACAT NYATA: pemain akan melihat halaman
 * berkedip, dan penggabungan progres bisa berjalan berulang.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')
const EMAIL = 'loop-profil@jsdojo.local'

function tsx(kode) {
  const berkas = `scripts/_sementara-loop-${Date.now()}.ts`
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
  const u = await prisma.user.create({
    data: { email: '${EMAIL}', name: 'Loop', xp: 10, tingkatan: 1 },
  })
  const lv = await prisma.level.findUnique({ where: { id: 'P1-1' } })
  if (lv) await prisma.progres.create({ data: { userId: u.id, levelId: lv.id } })
  console.log('HASIL ' + u.id)
  await prisma.$disconnect()
}
main()
`)
const userId = keluaran.split('\n').find((b) => b.startsWith('HASIL '))?.slice(6).trim()

const token = await encode({
  token: { uid: userId, sub: userId, name: 'Loop', email: EMAIL },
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

let muat = 0
let docMuat = 0
const urls = []
page.on('framenavigated', (f) => {
  if (f === page.mainFrame()) {
    muat += 1
    urls.push(f.url().replace('http://localhost:3000', ''))
  }
})
page.on('request', (r) => {
  if (r.resourceType() === 'document') docMuat += 1
})

await page.goto('http://localhost:3000/profil', { waitUntil: 'load', timeout: 90_000 })

// Amati 10 detik: kalau halaman diam, muat tetap 1.
await new Promise((r) => setTimeout(r, 10_000))

console.log('navigasi main frame dalam 10 detik:', muat)
console.log('permintaan dokumen   dalam 10 detik:', docMuat)
console.log('urutan URL:', urls.slice(0, 10).join(' -> '))

// Berapa kali server action penggabungan dipanggil?
const jumlahAction = await page.evaluate(() => {
  const n = window.localStorage.getItem('jsdojo:uji-hitung-action')
  return n ?? '(tidak diinstrumentasi)'
})
console.log('localStorage penanda:', jumlahAction)

tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  await prisma.$disconnect()
}
main()
`)

await browser.close()
console.log(muat <= 2 ? 'KESIMPULAN: halaman diam (normal)' : 'KESIMPULAN: HALAMAN MEMUAT ULANG TERUS')

/*
 * ISOLASI PENYEBAB LOOP /profil.
 *
 * Dua pengukuran terpisah:
 *   A. TANPA login  → apakah halaman diam?
 *   B. DENGAN login → apakah halaman memuat ulang terus?
 *
 * Kalau hanya B yang berkedip, penyebabnya ada di jalur sesi (server action /
 * revalidate / router.refresh), bukan di halaman itu sendiri.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
process.loadEnvFile?.('.env.local')
const { encode } = await import('next-auth/jwt')
const { execFileSync } = (await import('node:child_process'))
const { existsSync, rmSync, writeFileSync } = await import('node:fs')

const EMAIL = 'isolasi-loop@jsdojo.local'

function tsx(kode) {
  const berkas = `scripts/_sementara-iso-${Date.now()}.ts`
  writeFileSync(berkas, kode, 'utf8')
  try {
    return execFileSync('npx', ['tsx', berkas], {
      encoding: 'utf8',
      shell: true,
      timeout: 180_000,
      stdio: 'pipe',
    })
  } finally {
    if (existsSync(berkas)) rmSync(berkas)
  }
}

async function hitungMuat(page, url, detik = 8) {
  let doc = 0
  const catat = () => {
    doc += 1
  }
  page.on('request', (r) => {
    if (r.resourceType() === 'document') catat()
  })
  await page.goto(url, { waitUntil: 'load', timeout: 90_000 })
  await new Promise((r) => setTimeout(r, detik * 1000))
  page.removeAllListeners('request')
  return doc
}

const browser = await chromium.launch()

// --- A. Tanpa login --------------------------------------------------------
const ctxA = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const pageA = await ctxA.newPage()
const docA = await hitungMuat(pageA, `${DASAR}/profil`)
console.log(`A. TANPA login : ${docA} permintaan dokumen dalam 8 detik`)
await ctxA.close()

// --- B. Dengan login (user tanpa progres di localStorage) ------------------
const keluaran = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const u = await prisma.user.create({
    data: { email: '${EMAIL}', name: 'Isolasi', xp: 0, tingkatan: 1 },
  })
  console.log('HASIL ' + u.id)
  await prisma.$disconnect()
}
main()
`)
const userId = keluaran.split('\n').find((b) => b.startsWith('HASIL '))?.slice(6).trim()

const token = await encode({
  token: { uid: userId, sub: userId, name: 'Isolasi', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const ctxB = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
await ctxB.addCookies([
  {
    name: 'authjs.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
  },
])
const pageB = await ctxB.newPage()
const docB = await hitungMuat(pageB, `${DASAR}/profil`)
console.log(`B. DENGAN login: ${docB} permintaan dokumen dalam 8 detik`)

// Halaman lain sebagai pembanding: apakah SEMUA halaman berkedip?
const pageC = await ctxB.newPage()
const docC = await hitungMuat(pageC, `${DASAR}/`, 5)
console.log(`C. beranda (login): ${docC} permintaan dokumen dalam 5 detik`)

await ctxB.close()
await browser.close()

tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  await prisma.$disconnect()
}
main()
`)

console.log('---')
console.log('A normal?', docA <= 2)
console.log('B normal?', docB <= 2)
console.log('C normal?', docC <= 2)

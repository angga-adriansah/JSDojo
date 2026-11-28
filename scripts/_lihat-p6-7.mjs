/*
 * MELIHAT ADEGAN P6-7 DENGAN MATA — apakah ulat benar-benar berubah jadi kupu-kupu?
 *
 * KENAPA PERLU SKRIP TERPISAH:
 * Uji browser P6 melaporkan "ADEGAN BERUBAH GAGAL" untuk level 7, padahal maskot
 * menyatakan lulus. Pemeriksaan itu membandingkan `data-makhluk` (atribut
 * `jenis`), dan `jenis` level ini SELALU 'ulat' — yang berubah hanya RUPA-nya
 * lewat `wujud` → 'kupuKupu' (lihat `gambarMakhluk` di src/lib/makhluk.ts).
 *
 * Artinya kegagalan itu bisa jadi cacat TES (tidak bisa melihat piksel), bukan
 * cacat aplikasi. Satu-satunya cara memastikan: lihat gambarnya, dan hitung
 * piksel yang berubah.
 *
 * PAKAI: node scripts/_lihat-p6-7.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const EMAIL = 'uji-p6-7@jsdojo.local'

function tsx(kode, nama = 'p67') {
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

const buat = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const u = await prisma.user.create({ data: { email: '${EMAIL}', name: 'Lihat P6-7', emailVerified: null } })
  console.log('HASIL ' + JSON.stringify({ id: u.id }))
  await prisma.$disconnect()
}
main()
`)
const { id } = JSON.parse(hasilDari(buat, 'HASIL '))

const info = tsx(`
import { P6 } from '../content/p6-array'
async function main() {
  const l = P6.level.find((x) => x.nomor === 7)
  console.log('HASIL ' + JSON.stringify({ kode: l?.solusiAcuan ?? '', instruksi: l?.instruksi ?? '' }))
}
main()
`)
const { kode, instruksi } = JSON.parse(hasilDari(info, 'HASIL '))
console.log('SOAL: ' + instruksi)
console.log('JAWABAN:\n' + kode)

const token = await encode({
  token: { uid: id, sub: id, name: 'Lihat P6-7', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addCookies([
  { name: 'authjs.session-token', value: token, domain: 'localhost', path: '/', httpOnly: true, sameSite: 'Lax' },
])
const page = await ctx.newPage()

await page.addInitScript(() => {
  // Semai 6 level sebelumnya supaya P6-7 terbuka (aturan: tidak boleh lompat).
  const level = {}
  for (let n = 1; n <= 6; n += 1) {
    level[`P6-${n}`] = { materi: 'P6', nomor: n, skor: 12, xp: 10, pada: new Date().toISOString() }
  }
  window.localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }))
})

await page.goto(`${DASAR}/level/P6-7`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
await page.waitForTimeout(900)

const potong = 'figure, [data-adegan], svg'
const adeganKiri = await page.locator(potong).first().boundingBox().catch(() => null)
console.log('kotak adegan: ' + JSON.stringify(adeganKiri))

await page.screenshot({ path: 'scripts/p6-7-sebelum.png', fullPage: false })

// Ketik jawaban benar lalu jalankan.
await page.click('[data-editor-kode] .cm-content')
await page.keyboard.press('Control+A')
await page.keyboard.insertText(kode)
await page.waitForTimeout(200)
await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
await page.waitForTimeout(2500)

await page.screenshot({ path: 'scripts/p6-7-sesudah.png', fullPage: false })

const balon = await page.evaluate(() => {
  const a = document.querySelector('span[data-asisten]')
  return a ? (a.textContent ?? '').trim().slice(0, 140) : ''
})
console.log('BALON: ' + balon)

// Berapa banyak piksel yang berubah di area kanvas adegan?
const beda = await page.evaluate(() => {
  const svg = document.querySelector('svg')
  return svg ? svg.outerHTML.length : 0
})
console.log('panjang outerHTML svg sesudah: ' + beda)

await browser.close()
tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  console.log('HASIL ok')
  await prisma.$disconnect()
}
main()
`)
console.log('SELESAI — lihat scripts/p6-7-sebelum.png dan scripts/p6-7-sesudah.png')

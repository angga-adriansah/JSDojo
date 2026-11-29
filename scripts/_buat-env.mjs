/*
 * Membuat .env.local dengan AUTH_SECRET yang dibangkitkan sendiri.
 *
 * KENAPA: Auth.js v5 melempar galat saat inisialisasi bila AUTH_SECRET kosong,
 * sehingga /api/auth/session membalas HTTP 500 dan login TIDAK PERNAH bisa
 * jalan. Nilai ini tidak perlu dari pemilik — cukup acak 32 byte.
 *
 * Berkas ini TIDAK mencetak rahasianya, hanya menulisnya ke .env.local.
 */
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const BERKAS = '.env.local'

if (existsSync(BERKAS)) {
  const lama = readFileSync(BERKAS, 'utf8')
  if (/^AUTH_SECRET=.+/m.test(lama)) {
    console.log('AUTH_SECRET sudah ada — tidak ditimpa')
    process.exit(0)
  }
}

const secret = randomBytes(32).toString('base64')

const isi = [
  '# Rahasia lokal JSDojo — JANGAN di-commit (sudah ada di .gitignore).',
  `# Dibangkitkan ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
  '',
  '# Wajib untuk Auth.js v5. Tanpa ini /api/auth/session membalas HTTP 500',
  '# dan login Google tidak akan pernah berhasil.',
  `AUTH_SECRET="${secret}"`,
  '',
  '# --- DIISI PEMILIK (belum ada) -----------------------------------------',
  '# DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require"',
  '# AUTH_GOOGLE_ID=""',
  '# AUTH_GOOGLE_SECRET=""',
  '',
].join('\r\n')

writeFileSync(BERKAS, isi, 'utf8')
console.log(`.env.local dibuat; AUTH_SECRET = ${secret.length} karakter (tidak dicetak)`)

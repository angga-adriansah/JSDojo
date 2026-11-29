/*
 * Menulis DATABASE_URL ke .env.local TANPA mencetaknya ke terminal.
 *
 * KENAPA: connection string sudah melewati chat, jadi jangan sampai ia juga
 * tertinggal di berkas log, riwayat shell, atau keluaran perintah. Skrip ini
 * hanya melaporkan BENTUKNYA (host, database, panjang sandi), bukan nilainya.
 *
 * Isinya diambil dari argumen pertama, bukan ditanam di berkas ini, supaya
 * rahasianya tidak ikut tersimpan di repo.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const url = process.argv[2]
if (!url) {
  console.error('pakai: node scripts/_tulis-db.mjs "<connection string>"')
  process.exit(1)
}

let u
try {
  u = new URL(url)
} catch {
  console.error('bukan URL yang sah')
  process.exit(1)
}

if (!/^postgres(ql)?:$/.test(u.protocol)) {
  console.error('protokol harus postgresql://')
  process.exit(1)
}
if (!u.hostname.includes('-pooler')) {
  console.warn('PERINGATAN: hostname tidak memuat "-pooler".')
  console.warn('Untuk serverless (Vercel) sebaiknya pakai endpoint pooling.')
}

const BERKAS = '.env.local'
const lama = existsSync(BERKAS) ? readFileSync(BERKAS, 'utf8') : ''

// Buang DATABASE_URL lama (aktif maupun yang dikomentari), lalu tambahkan baru.
const tanpaDb = lama.replace(/^#?\s*DATABASE_URL=.*$/gm, '').trimEnd()

const isi = `${tanpaDb}

# Database Neon. Endpoint -pooler untuk serverless.
DATABASE_URL="${url}"
`

writeFileSync(BERKAS, isi, 'utf8')

console.log('DATABASE_URL ditulis ke .env.local (tidak dicetak).')
console.log('  host      :', u.hostname)
console.log('  database  :', u.pathname.replace('/', ''))
console.log('  pooler    :', u.hostname.includes('-pooler') ? 'ya' : 'TIDAK')
console.log('  panjang sandi:', (u.password ?? '').length, 'karakter')

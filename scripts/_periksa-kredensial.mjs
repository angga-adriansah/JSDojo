/*
 * Memeriksa apakah kredensial Google sudah TERISI dan TERBACA, tanpa
 * mencetak nilainya.
 *
 * Yang dilaporkan hanya: ada/tidak, panjangnya, dan bentuk kasarnya (prefix).
 * Itu cukup untuk menangkap kesalahan paling umum: nilai yang masih contoh,
 * atau tertukar antara ID dan Secret.
 */
import { readFileSync } from 'node:fs'

process.loadEnvFile?.('.env.local')

const id = process.env.AUTH_GOOGLE_ID ?? ''
const secret = process.env.AUTH_GOOGLE_SECRET ?? ''
const authSecret = process.env.AUTH_SECRET ?? ''
const db = process.env.DATABASE_URL ?? ''

function bentuk(nilai) {
  if (!nilai) return 'KOSONG'
  return `${nilai.length} karakter`
}

console.log('AUTH_GOOGLE_ID     :', bentuk(id))
console.log('AUTH_GOOGLE_SECRET :', bentuk(secret))
console.log('AUTH_SECRET        :', bentuk(authSecret))
console.log('DATABASE_URL       :', bentuk(db))
console.log('')

// Kesalahan umum yang bisa dideteksi tanpa membocorkan nilai.
const masalah = []
if (!id) masalah.push('AUTH_GOOGLE_ID kosong')
if (!secret) masalah.push('AUTH_GOOGLE_SECRET kosong')

if (id && !id.endsWith('.apps.googleusercontent.com')) {
  masalah.push('AUTH_GOOGLE_ID tidak berakhiran .apps.googleusercontent.com — mungkin tertukar')
}
if (id && id.includes('GOCSPX')) {
  masalah.push('AUTH_GOOGLE_ID berisi GOCSPX — itu SECRET yang tertukar ke ID')
}
if (secret && secret.endsWith('.apps.googleusercontent.com')) {
  masalah.push('AUTH_GOOGLE_SECRET berakhiran .googleusercontent.com — itu ID yang tertukar ke SECRET')
}
if (secret && !secret.startsWith('GOCSPX-') && secret.length < 20) {
  masalah.push('AUTH_GOOGLE_SECRET pendek dan bukan berawalan GOCSPX- — periksa lagi')
}
if (secret && secret.startsWith('GOCSPX-') && secret.length < 30) {
  masalah.push('AUTH_GOOGLE_SECRET berawalan GOCSPX- tetapi terlalu pendek — mungkin terpotong')
}

if (masalah.length === 0) {
  console.log('BENTUK: wajar — ID dan Secret terisi dengan bentuk yang benar.')
} else {
  console.log('MASALAH:')
  for (const m of masalah) console.log('  - ' + m)
}

// Berkas mentah: apakah nilainya masih contoh?
const mentah = readFileSync('.env.local', 'utf8')
for (const pola of ['xxx', 'GANTI', 'your-', 'contoh', 'ABcd']) {
  if (new RegExp(pola, 'i').test(mentah)) {
    console.log(`PERINGATAN: .env.local masih memuat teks contoh ("${pola}")`)
  }
}

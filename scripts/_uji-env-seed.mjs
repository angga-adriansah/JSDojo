/*
 * BUKTI: seed.ts membaca DATABASE_URL dari .env.local.
 *
 * KENAPA PERLU DIBUKTIKAN: skrip `npx tsx prisma/seed.ts` TIDAK memuat
 * `.env.local` otomatis (hanya Next.js yang begitu). Sebelum diperbaiki, seed
 * selalu berhenti dengan "DATABASE_URL belum diisi" walau berkasnya benar.
 *
 * Cara kerja: sementara tulis DATABASE_URL palsu ke .env.local, jalankan seed,
 * lalu pastikan galatnya BUKAN "belum diisi" melainkan galat KONEKSI. Galat
 * koneksi berarti env-nya terbaca; itu yang ingin dibuktikan.
 *
 * .env.local asli dikembalikan apa adanya di akhir, apa pun yang terjadi.
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = '.env.local'
const asli = readFileSync(BERKAS, 'utf8')

// Pertahankan AUTH_SECRET, ganti/tambah DATABASE_URL palsu.
const tanpaDb = asli.replace(/^DATABASE_URL=.*$/gm, '')
const uji =
  tanpaDb.trimEnd() +
  '\nDATABASE_URL="postgresql://uji:uji@127.0.0.1:59999/uji?connect_timeout=2"\n'

writeFileSync(BERKAS, uji, 'utf8')

let keluaran = ''
let kode = 0
try {
  keluaran = execFileSync('npx', ['tsx', 'prisma/seed.ts'], {
    encoding: 'utf8',
    stdio: 'pipe',
    shell: true,
    timeout: 120_000,
  })
} catch (e) {
  kode = e.status ?? 1
  keluaran = `${e.stdout ?? ''}${e.stderr ?? ''}`
} finally {
  writeFileSync(BERKAS, asli, 'utf8')
}

console.log('kode keluar:', kode)

const terbaca = !keluaran.includes('DATABASE_URL belum diisi')
const galatKoneksi = /ECONNREFUSED|connect|koneksi|P1001|can't reach|refused/i.test(keluaran)

console.log('env terbaca (bukan "belum diisi"):', terbaca ? 'YA' : 'TIDAK')
console.log('berhenti di koneksi (bukan di env):', galatKoneksi ? 'YA' : 'TIDAK')

// Baris pertama keluaran yang menyebut galat, untuk dilihat manusia.
const baris = keluaran
  .split('\n')
  .map((b) => b.trim())
  .filter((b) => b && /error|galat|gagal|ECONNREFUSED|P1001/i.test(b))
  .slice(0, 4)
console.log('--- cuplikan galat ---')
for (const b of baris) console.log('  ' + b.slice(0, 160))

process.exitCode = terbaca && galatKoneksi ? 0 : 1

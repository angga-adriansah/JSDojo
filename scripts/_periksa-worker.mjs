/*
 * PERIKSA: apakah SKRIP_WORKER utuh dan bisa dievaluasi sebagai JavaScript?
 *
 * KENAPA PERLU: `tsc` TIDAK BISA menangkap cacat di berkas ini, karena isinya
 * template literal yang dikirim sebagai TEKS. Satu baris baru nyasar di dalam
 * tanda kutip = galat sintaks yang lolos semua pemeriksaan tipe.
 *
 * Skrip ini mengevaluasi isi SKRIP_WORKER dengan `self` palsu. Kalau ada cacat
 * sintaks, gagalnya di SINI — bukan saat level dimainkan.
 */
import { readFileSync } from 'node:fs'

const BERKAS = 'src/lib/sandbox/skrip-worker.ts'
const asli = readFileSync(BERKAS, 'utf8')

// Ambil isi di antara backtick pembuka dan penutup TERAKHIR.
const t0 = asli.indexOf('export const SKRIP_WORKER: string = `')
if (t0 < 0) {
  console.error('deklarasi SKRIP_WORKER tidak ketemu')
  process.exit(1)
}
const b1 = asli.indexOf('`', t0)
const b2 = asli.lastIndexOf('`')
const isi = asli.slice(b1 + 1, b2)

console.log('panjang isi =', isi.length)

let gagal = 0

// 1. Tidak boleh ada baris dengan jumlah kutip tunggal GANJIL.
//    Kutip ganjil berarti string belum ditutup di baris itu — tanda pasti ada
//    baris baru nyasar di dalam string.
const baris = isi.split('\n')
baris.forEach((b, idx) => {
  // Abaikan baris komentar.
  const tanpaKomentar = b.replace(/\/\/.*$/, '')
  const kutip = (tanpaKomentar.match(/'/g) || []).length
  if (kutip % 2 === 1) {
    gagal += 1
    console.log(`  GANJIL baris ${idx + 1}: ${JSON.stringify(b)}`)
  }
})

// 2. Isi harus BISA dievaluasi sebagai JavaScript.
const hasil = []
const selfPalsu = {
  postMessage(pesan) {
    hasil.push(pesan)
  },
}
try {
  const fn = new Function('self', isi)
  fn(selfPalsu)
  console.log('evaluasi: LULUS')
} catch (e) {
  gagal += 1
  console.log('evaluasi: GAGAL —', e.message)
  process.exit(1)
}

// 3. Jalankan satu kasus panggil sungguhan.
selfPalsu.onmessage({
  data: {
    kode: 'const kaliTiga = (angka) => angka * 3\nlet hasilKali = kaliTiga(4)',
    namaAmbil: [],
    dengan: {},
    panggil: { fungsi: 'kaliTiga', argumen: [4] },
  },
})

setTimeout(() => {
  const keluaran = hasil[0] || {}
  console.log('keluaran =', JSON.stringify(keluaran))
  if (keluaran.galat) {
    gagal += 1
    console.log('  GAGAL: ada galat jalan —', keluaran.galat)
  }
  if (!keluaran.nilai || keluaran.nilai.__hasil !== 12) {
    gagal += 1
    console.log('  GAGAL: __hasil seharusnya 12, dapat', JSON.stringify(keluaran.nilai))
  }
  console.log(gagal === 0 ? '\nSEMUA LULUS' : `\nGAGAL ${gagal}`)
  process.exit(gagal === 0 ? 0 : 1)
}, 300)

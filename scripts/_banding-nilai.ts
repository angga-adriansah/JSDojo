/*
 * MENGAPA DUA TES `nilai` RUSAK — DIBONGKAR LAPIS PER LAPIS.
 *
 * ==================================================================
 * FAKTA YANG SUDAH TERUKUR
 * ==================================================================
 *
 * TANPA perubahan saya (git stash src/lib/jalankan-uji.ts):
 *
 *     nilai/nama tanpa let   → lulus=false  "Variabel nama tidak ditemukan."   BENAR
 *     nilai/alamat           → lulus=false  "...seharusnya string, tetapi undefined."  BENAR
 *
 * DENGAN perubahan saya:
 *
 *     nilai/nama tanpa let   → lulus=TRUE   (seharusnya DITOLAK)
 *     nilai/alamat           → lulus=false  "tidak ditemukan" (seharusnya soal tipe)
 *
 * Jadi perubahan saya mengubah PERILAKU `jalankan()` — padahal saya hanya
 * menyentuh `periksaLangsung` dan cabang `banyak`/`dom`. Dua kemungkinan:
 *
 *   P1. `periksaLangsung` DIPANGGIL sebelum pengambilan nilai selesai, dan
 *       sesuatu di sana membuat `__kumpul` kosong.
 *   P2. Ada efek samping urutan: `periksaLangsung` untuk `dom` (atau cabang
 *       `banyak`) dipanggil pada jalur `nilai` dan mengubah `hasil`.
 *
 * Skrip ini mencetak `hasil.nilai` APA ADANYA untuk kasus yang sama, supaya
 * bedanya terlihat sebagai DATA, bukan sebagai kesimpulan.
 *
 * PAKAI: npx tsx scripts/_banding-nilai.ts
 */
import { jalankanKodeUntukUji } from '../src/lib/jalankan-uji'

async function main() {
  const pemeriksa = { tipe: 'nilai', nama: 'nama', harapan: 'Budi' } as never

  console.log('--- kode: nama = "Budi" (tanpa let) ---')
  const a = await jalankanKodeUntukUji(pemeriksa, 'nama = "Budi"\n')
  console.log('   lulus =', a.lulus, ' pesan =', JSON.stringify(a.pesan ?? ''))

  console.log('\n--- kode: let alamat (tanpa nilai) ---')
  const b = await jalankanKodeUntukUji({ tipe: 'nilai', nama: 'alamat', harapan: 'x' } as never, 'let alamat\n')
  console.log('   lulus =', b.lulus, ' pesan =', JSON.stringify(b.pesan ?? ''))

  /*
    MEMBACA `__kumpul` LANGSUNG, memakai `jalankan` yang sama.

    Kalau `__kumpul` berisi "nama" padahal pemain menulis tanpa `let`, berarti
    `pengambil` MENEMUKANNYA — artinya penetapan tanpa deklarasi masih menjadi
    global di dalam konteks `vm`, dan aturan "let membedakan" sedang bocor.
  */
  const vm = await import('node:vm')
  const kotak: Record<string, unknown> = {}
  const konteks = vm.createContext(kotak)
  vm.runInContext('nama = "Budi"', konteks)
  const terlihat = vm.runInContext('typeof nama', konteks)
  console.log('\n--- perilaku dasar vm ---')
  console.log('   typeof nama setelah `nama = "Budi"` :', terlihat)
}

main()

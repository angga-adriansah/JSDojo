/*
 * SELIDIK M8 — MENGAPA `nilai` DI DALAM `banyak` CAMPURAN TIDAK TERBACA.
 *
 * Gejala terukur: M8-13 ("total = 41500 DAN tulis ke #total") melaporkan
 *
 *     Variabel "total" tidak ditemukan.
 *
 * padahal solusi acuannya menulis `let total = ...` dan `#total` sudah benar.
 * Ini berarti salah satu dari dua hal:
 *   (a) sandbox tidak pernah MENGAMBIL `total`, atau
 *   (b) nilainya diambil tetapi pemeriksa tidak menerimanya.
 *
 * Skrip ini memisahkan keduanya dengan mengukur:
 *   1. `namaVariabelDiperiksa` untuk pemeriksaan campuran — apakah "total" ada?
 *   2. jalankan murni `nilai` saja       → apakah lulus?
 *   3. jalankan murni `dom` saja         → apakah lulus?
 *   4. jalankan `banyak [nilai, dom]`    → inilah yang gagal
 *
 * PAKAI: npx tsx scripts/_selidik-m8-banyak.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { jalankanPemeriksa, namaVariabelDiperiksa, type Pemeriksa } from '../src/lib/periksa'

const level = M8.level.find((l) => l.nomor === 13)!

async function cek(nama: string, p: Pemeriksa) {
  const h = await jalankanPemeriksa(p, level.solusiAcuan, undefined, (level.panggung ?? null) as never)
  console.log(`  ${h.lulus ? 'LULUS' : 'GAGAL'}  ${nama}${h.lulus ? '' : ' — ' + h.pesan}`)
}

async function main() {
  const campuran = level.pemeriksa as Pemeriksa
  console.log('namaVariabelDiperiksa(campuran):', JSON.stringify(namaVariabelDiperiksa(campuran)))
  console.log('')

  await cek('hanya nilai total = 41500', { tipe: 'nilai', nama: 'total', harapan: 41500 })
  await cek('hanya dom #total teks 41500', { tipe: 'dom', selektor: '#total', harapan: { teks: '41500' } })
  await cek('campuran (inilah soalnya)', campuran)
  await cek('campuran dibalik [dom, nilai]', {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#total', harapan: { teks: '41500' } },
      { tipe: 'nilai', nama: 'total', harapan: 41500 },
    ],
  } as Pemeriksa)

  console.log('')
  console.log('== apakah variabel lain terbaca pada pemeriksa CAMPURAN? ==')
  await cek('campuran: nilai harga (array asli)', {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'harga', harapan: [8000, 12500, 6000, 15000] },
      { tipe: 'dom', selektor: '#total', harapan: { teks: '41500' } },
    ],
  } as Pemeriksa)
}

main()

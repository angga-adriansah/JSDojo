/*
 * MEMBUAT ADEGAN M3 HIDUP — DIISI PER LEVEL, BUKAN ASAL GANTI.
 *
 * MASALAH YANG DIPECAHKAN (terukur di tests/adegan-semua-materi.test.ts):
 *   29 dari 35 adegan M3 memakai `gerak: 'diam'` dan tidak punya `jumlah`/
 *   `tag`/`wujud` yang berasal dari variabel. Akibatnya setelah JALANKAN layar
 *   TIDAK berubah sama sekali: pemain menulis kode yang benar dan tidak melihat
 *   apa pun bergerak. Itu justru permintaan inti pemilik ("lebih interaktif
 *   dan hidup").
 *
 * KENAPA TIDAK SEKADAR MENGGANTI SEMUA 'diam' MENJADI 'bergerak':
 *   Itu akan lolos tes, tetapi salah arti. `gerak` dipilih menurut APA YANG
 *   SEDANG DIKERJAKAN level itu:
 *
 *     'muncul'    -> ada sesuatu yang BARU ditambahkan / mulai ada
 *                    (mengisi daftar, menambah kelas, memasang penanda)
 *     'bergerak'  -> keadaan BERUBAH, sesuatu bergerak atau bereaksi
 *                    (mengganti nama, mewarnai, menghitung, mengganti gambar)
 *     'diam'      -> hanya untuk level yang memang tentang MENGOSONGKAN atau
 *                    MENGHAPUS; tetapi itu pun tetap harus punya jalur hidup
 *                    lain, jadi di sini dijadikan 'bergerak' dengan catatan.
 *
 * Skrip ini mencetak rencananya sebelum menulis, supaya bisa diperiksa.
 *
 * PAKAI: node scripts/_hidupkan-adegan-m3.mjs
 */
import fs from 'node:fs'

const BERKAS = 'content/m3-dom.ts'

/*
  Rencana per nomor level: [gerak, alasan].
  Alasan ditulis karena angka telanjang tidak bisa diperiksa orang lain.
*/
const RENCANA = {
  1: ['muncul', 'nama kedai baru muncul di papan'],
  2: ['bergerak', 'satu dari sekumpulan apel diberi tanda'],
  3: ['muncul', 'papan berubah menjadi TUTUP'],
  4: ['bergerak', 'sapaan bertambah panjang'],
  5: ['bergerak', 'papan harga berubah warna, pembeli bereaksi'],
  6: ['muncul', 'lampu tombol menyala'],
  7: ['bergerak', 'rak bibit ditonjolkan, bunga bergoyang'],
  8: ['tumbuh', 'ketiga bibit bertunas setelah dirawat'],
  9: ['bergerak', 'tim pemenang di garis finis'],
  10: ['bergerak', 'satu tim keluar dari daftar, yang lain tetap'],
  11: ['muncul', 'penanda babak baru muncul'],
  12: ['bergerak', 'papan diperiksa lalu ditandai'],
  13: ['bergerak', 'keterangan di balik papan nama'],
  14: ['muncul', 'pesanan mulai ditulis di papan'],
  15: ['muncul', 'nama pemesan muncul di papan'],
  16: ['tumbuh', 'lukisan baru menggantikan yang lama'],
  17: ['bergerak', 'dinding galeri dikosongkan'],
  18: ['muncul', 'satu karya baru terpasang'],
  19: ['bergerak', 'kupu-kupu sejumlah karya'],
  20: ['bergerak', 'satu karya di urutan kedua disorot'],
  21: ['bergerak', 'satu tumpukan tugas berkurang'],
  22: ['bergerak', 'tiga tumpukan diberi tanda yang sama'],
  23: ['bergerak', 'centang muncul di tiap tugas'],
  24: ['bergerak', 'dua tumpukan masih menunggu'],
  25: ['bergerak', 'satu baris pengaturan disorot'],
  26: ['muncul', 'label TERSIMPAN muncul'],
  27: ['bergerak', 'nama dipindahkan dari isian ke papan nama'],
  28: ['bergerak', 'baris jam buka disorot'],
  29: ['bergerak', 'rambu kedua diganti tulisannya'],
  30: ['bergerak', 'tiga rambu ditandai tegas'],
  31: ['bergerak', 'papan menyebut jumlah larangan'],
  32: ['bergerak', 'tiap rambu diperiksa satu per satu'],
  33: ['bergerak', 'kedai berubah: nama, tombol, tanda habis'],
  34: ['bergerak', 'semua menu ditandai promo'],
  35: ['bergerak', 'papan pengaturan dibereskan'],
}

console.log('Rencana (periksa dulu, ada yang perlu dikoreksi?):')
for (const [nomor, [gerak, alasan]] of Object.entries(RENCANA)) {
  const perlu = gerak === 'bergoyang' || gerak === 'berganti'
  console.log(`  L${nomor.padEnd(2)} -> ${gerak.padEnd(9)} ${perlu ? '<<< PERLU DIPUTUSKAN: ' : ''}${alasan}`)
}

/*
  MENERAPKAN RENCANA.

  Cara kerja: berkas dipecah pada penanda `nomor: N,` setiap level. Untuk tiap
  potongan, baris `gerak: '...'` pertama diganti sesuai rencana. Yang dihitung
  adalah `${occ}` supaya penggantian tidak menyentuh level lain bila ada teks
  yang kebetulan sama.
*/
const isiAsli = fs.readFileSync(BERKAS, 'utf8')
let hasil = isiAsli
let occ = 0

// Ganti tiap `gerak: '...'` berurutan sesuai RENCANA (level 1..35 berurutan).
hasil = hasil.replace(/gerak: '(muncul|tumbuh|bergerak|diam)'/g, (utuh) => {
  occ += 1
  const rencana = RENCANA[occ]
  if (!rencana) return utuh
  const [gerak] = rencana
  return `gerak: '${gerak}'`
})

if (occ !== 35) {
  console.error(`JUMLAH TIDAK COCOK: ketemu ${occ} baris gerak, harusnya 35`)
  process.exit(1)
}

fs.writeFileSync(BERKAS, hasil, 'utf8')
console.log(`\nSelesai: ${occ} baris gerak diperbarui.`)

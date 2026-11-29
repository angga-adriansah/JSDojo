/*
 * MENATA TANGGA SKOR M8.
 *
 * ==================================================================
 * KENAPA TANGGA, BUKAN ANGKA YANG DIKARANG PER LEVEL
 * ==================================================================
 *
 * `tests/konten.test.ts` §8-3 menuntut skor NAIK MONOTON dalam satu materi,
 * dan §8-3b menuntut skor akhir lebih tinggi dari awal. Menulis angka
 * per level dengan tangan menghasilkan penurunan tanpa sengaja — sudah
 * terukur: L5 (11) lebih rendah dari L4 (13), dan L7 (10) lebih rendah dari
 * L6 (13).
 *
 * Tangga di bawah menaikkan tiap level sesuai BEBANNYA, bukan rata:
 *   - langkah  : berapa hal yang harus dikerjakan
 *   - bantuan  : berapa petunjuk/penjelasan yang dibutuhkan
 *   - konsep   : berapa materi berbeda yang disambung
 *   - kebebasan: berapa cara penulisan yang diterima
 *
 * Ujian akhir (L25) sengaja tertinggi di seluruh MID: ia menggabung DOM,
 * event, array, object, dan fungsi sekaligus tanpa petunjuk sama sekali.
 *
 * PAKAI: node scripts/_tangga-skor-m8.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'

/** [langkah, bantuan, konsep, kebebasan] untuk level 1..25. */
const TANGGA = [
  [3, 2, 2, 1], // 1  struk belanja tiga barang            =  8
  [3, 2, 3, 1], // 2  kelulusan dari rata-rata             =  9
  [3, 2, 3, 2], // 3  status stok gudang                   = 10
  [4, 2, 3, 2], // 4  ongkos kirim bertingkat              = 11
  [4, 2, 3, 3], // 5  mencetak rincian belanja             = 12
  [4, 3, 4, 2], // 6  predikat dari tiga syarat            = 13
  [4, 3, 4, 3], // 7  harga setelah pajak                  = 14
  [4, 3, 4, 4], // 8  menyaring lalu menaikkan harga       = 15
  [5, 3, 4, 4], // 9  total belanja dengan reduce          = 16
  [5, 3, 5, 4], // 10 mengurutkan peringkat                = 17
  [5, 3, 5, 5], // 11 fungsi rata-rata daftar              = 18
  [5, 4, 5, 5], // 12 menyusun nama lengkap dari object    = 19
  [5, 4, 6, 5], // 13 (tahap 3)                            = 20
  [5, 4, 6, 6], // 14                                      = 21
  [6, 4, 6, 6], // 15                                      = 22
  [6, 4, 7, 6], // 16                                      = 23
  [6, 4, 7, 7], // 17                                      = 24
  [6, 5, 7, 7], // 18                                      = 25
  [6, 5, 8, 7], // 19                                      = 26
  [7, 5, 8, 7], // 20                                      = 27
  [7, 5, 8, 8], // 21                                      = 28
  [7, 5, 9, 8], // 22                                      = 29
  [7, 5, 9, 9], // 23                                      = 30
  [8, 6, 9, 9], // 24                                      = 32
  [9, 6, 10, 10], // 25 UJIAN AKHIR                         = 35
]

const berkas = process.argv[2] ?? 'content/m8-ujian-mid.ts'
let isi = readFileSync(berkas, 'utf8')

let penghitung = 0
isi = isi.replace(/  skor: skor\([^)]*\),/g, (cocok) => {
  const t = TANGGA[penghitung]
  if (!t) throw new Error(`tangkah skor kehabisan di level ${penghitung + 1}`)
  penghitung += 1
  return `  skor: skor(${t.join(', ')}),`
})

if (penghitung !== TANGGA.length) {
  /*
    BOLEH KURANG SAAT MATERI BELUM SELESAI.

    Skrip ini dipakai juga sebagai PAGAR di tengah penulisan: setelah 12 level
    ditulis, ia harus menerima 12 dan tetap memeriksa monotonnya. Yang TIDAK
    boleh adalah lebih banyak skor daripada tangga (berarti ada level yang
    lupa dimasukkan ke tangga).
  */
  if (penghitung > TANGGA.length) {
    throw new Error(`jumlah skor yang diganti ${penghitung} MELEBIHI tangga ${TANGGA.length}`)
  }
  console.log(`catatan: baru ${penghitung} dari ${TANGGA.length} level punya skor`)
}

writeFileSync(berkas, isi, 'utf8')

let total = 0
for (let i = 0; i < TANGGA.length; i += 1) {
  const jumlah = TANGGA[i].reduce((a, b) => a + b, 0)
  const naik = i === 0 ? '' : jumlah >= total ? '  naik' : '  TURUN!'
  console.log(`L${String(i + 1).padStart(2)} skor ${String(jumlah).padStart(2)}${naik}`)
  if (i > 0 && jumlah < total) throw new Error(`tangkah tidak monoton di level ${i + 1}`)
  total = jumlah
}
console.log('TANGGA_OK')

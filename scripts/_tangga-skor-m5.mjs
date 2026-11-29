/*
 * Menyetel ulang `skor` level M5 yang SUDAH ADA supaya naik monoton.
 *
 * Dipakai bertahap selama materi ditulis: setiap kali satu blok level
 * ditambahkan, skrip ini dijalankan lagi. Tangga diambil dari
 * `_tangga-skor-m5.mjs` supaya tidak ada dua sumber kebenaran.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const jalur = 'content/m5-event.ts'
let isi = readFileSync(jalur, 'utf8')

/*
 * Tangga: total naik 3, 5, 6, 7, 8, 9, 10, ... Tidak ada yang turun.
 * Bentuk tiap entri: [langkah, bantuan, konsep, kebebasan]
 */
const TANGGA = [
  [1, 1, 1, 0], // 3
  [1, 1, 2, 1], // 5
  [2, 1, 2, 1], // 6
  [2, 2, 2, 1], // 7
  [2, 2, 2, 2], // 8
  [2, 2, 3, 2], // 9
  [3, 2, 3, 2], // 10
  [3, 2, 3, 3], // 11
  [3, 3, 3, 3], // 12
  [3, 3, 4, 3], // 13
  [3, 3, 4, 4], // 14
  [4, 3, 4, 4], // 15
  [4, 4, 4, 4], // 16
  [4, 4, 5, 4], // 17
  [4, 4, 5, 5], // 18
  [4, 5, 5, 5], // 19
  [5, 5, 5, 5], // 20
  [5, 5, 6, 5], // 21
  [5, 5, 6, 6], // 22
  [5, 6, 6, 6], // 23
  [6, 6, 6, 6], // 24
  [6, 6, 7, 6], // 25
  [6, 7, 7, 6], // 26
  [7, 7, 7, 6], // 27
  [7, 7, 8, 7], // 29
  [7, 8, 8, 7], // 30
  [8, 8, 8, 7], // 31
  [8, 8, 9, 8], // 33
  [8, 9, 9, 8], // 34
  [9, 9, 9, 8], // 35
  [9, 9, 10, 9], // 37
  [10, 10, 10, 9], // 39
  [10, 10, 11, 10], // 41
  [11, 11, 11, 10], // 43
  [12, 12, 12, 12], // 48 (ujian)
]

let nomor = 0
isi = isi.replace(/  skor: skor\(\d+, \d+, \d+, \d+\),/g, (cocok) => {
  const t = TANGGA[nomor]
  nomor += 1
  if (!t) return cocok
  return `  skor: skor(${t[0]}, ${t[1]}, ${t[2]}, ${t[3]}),`
})

writeFileSync(jalur, isi, 'utf8')
console.log(`skor disetel ulang: ${nomor} level`)

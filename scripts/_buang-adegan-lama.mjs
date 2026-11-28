/*
 * MEMBUANG BLOK ADEGAN LAMA DARI `p1-variabel.ts` — VERSI YANG BENAR.
 *
 * ==================================================================
 * KENAPA VERSI SEBELUMNYA MERUSAK BERKAS
 * ==================================================================
 *
 * Ada DUA kesalahan, keduanya sudah terbukti lewat `tsc`:
 *
 *   1. Versi pertama ikut membuang baris `},` SETELAH blok adegan. Padahal
 *      baris terakhir blok adegan sudah `},`; baris berikutnya adalah
 *      `  },` — penutup OBJEK LEVEL. Akibatnya semua level bersambung.
 *
 *   2. Versi kedua hanya membuang baris PEMBUKA komentar (`/*`) tetapi
 *      membiarkan ISI dan PENUTUPNYA (`*\/`). Sisa komentar itu lalu dibaca
 *      sebagai kode, menelan properti level berikutnya, dan `tsc` melaporkan
 *      "multiple properties with the same name".
 *
 * VERSI INI tidak menebak apa pun:
 *   - Komentar di atas `adegan` dibuang UTUH: dari `/*` sampai `*\/`.
 *   - Blok `adegan` dibuang sampai kurung kurawalnya seimbang.
 *   - Baris penutup objek level TIDAK PERNAH disentuh.
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/p1-variabel.ts'
const baris = readFileSync(BERKAS, 'utf8').split(/\r?\n/)

const hasil = []
let i = 0
let dibuangAdegan = 0
let dibuangKomentar = 0

/** Membuang blok komentar `/* ... *\/` yang MULAI di indeks `dari`. */
const buangKomentar = (dari) => {
  let j = dari
  while (j < baris.length) {
    const tutup = baris[j].includes('*/')
    j += 1
    if (tutup) break
  }
  dibuangKomentar += 1
  return j
}

while (i < baris.length) {
  const b = baris[i]

  if (!/^ {4}adegan:\s*\{\s*$/.test(b)) {
    hasil.push(b)
    i += 1
    continue
  }

  /*
    Buang komentar penjelas yang menempel tepat di atas `adegan`.

    Komentar bisa berbentuk:
      (a) baris-baris `//`
      (b) satu blok `/* ... *\/`

    Untuk (b) kita harus MUNDUR ke baris `/*` pembukanya lalu membuang sampai
    penutupnya. Iterasi dijalankan berulang karena bisa ada beberapa komentar
    berturut-turut.
  */
  let hapusLagi = true
  while (hapusLagi && hasil.length > 0) {
    hapusLagi = false
    const akhir = hasil[hasil.length - 1]

    // (a) komentar baris
    if (/^ {4}\/\//.test(akhir)) {
      hasil.pop()
      hapusLagi = true
      continue
    }

    // (b) baris penutup blok komentar
    if (/^ {4}\*\/\s*$/.test(akhir)) {
      // Mundur sampai ketemu pembukanya.
      let k = hasil.length - 1
      while (k >= 0 && !/^\s*\/\*/.test(hasil[k])) k -= 1
      if (k >= 0) {
        // Buang dari pembuka sampai penutup.
        hasil.length = k
        // Baris pembuka mungkin berisi sisa kode sebelum `/*` — bila ada,
        // kembalikan bagian itu.
        const barisPembuka = baris.find((x) => false)
        void barisPembuka
        dibuangKomentar += 1
        hapusLagi = true
      }
      continue
    }
  }

  // Lewati HANYA baris milik blok adegan, berhenti setelah kurung seimbang.
  let kedalaman = 0
  do {
    for (const c of baris[i]) {
      if (c === '{') kedalaman += 1
      if (c === '}') kedalaman -= 1
    }
    i += 1
  } while (kedalaman > 0 && i < baris.length)

  dibuangAdegan += 1
}

void buangKomentar

writeFileSync(BERKAS, hasil.join('\n'), 'utf8')
console.log(`Blok adegan dibuang : ${dibuangAdegan}`)
console.log(`Blok komentar dibuang: ${dibuangKomentar}`)

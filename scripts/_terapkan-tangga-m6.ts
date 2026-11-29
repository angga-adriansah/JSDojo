/*
 * MENERAPKAN TANGGA SKOR DARI `scripts/_tangga-skor-m6.ts` KE content/m6-async.ts.
 *
 * Mengganti `skor: skor(a, b, c, d),` ke-N (urut kemunculan) dengan baris
 * tangga ke-N. Komentar lama sesudahnya dibuang supaya tidak tersisa dua
 * keterangan yang berbeda.
 *
 * PAKAI: npx tsx scripts/_terapkan-tangga-m6.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m6-async.ts'

/** Tangga yang sudah diperiksa monoton. Sumbernya `_tangga-skor-m6.ts`. */
const TANGGA: [number, number, number, number][] = [
  [5, 7, 7, 4],
  [5, 7, 7, 4],
  [5, 7, 7, 4],
  [6, 6, 7, 4],
  [6, 6, 7, 4],
  [6, 6, 8, 4],
  [6, 6, 8, 4],
  [6, 6, 8, 4],
  [6, 5, 8, 5],
  [7, 5, 8, 5],
  [7, 5, 8, 5],
  [7, 5, 8, 5],
  [7, 5, 8, 5],
  [9, 4, 8, 5],
  [9, 4, 8, 5],
  [8, 4, 9, 5],
  [8, 4, 9, 5],
  [10, 3, 9, 5],
  [10, 3, 9, 5],
  [10, 3, 9, 5],
  [10, 3, 9, 5],
  [11, 3, 9, 5],
  [11, 2, 9, 6],
  [11, 2, 9, 6],
  [11, 2, 9, 6],
  [11, 2, 10, 6],
  [11, 2, 10, 6],
  [12, 1, 10, 6],
  [12, 1, 10, 6],
  [13, 1, 10, 6],
]

function main() {
  const isi = readFileSync(BERKAS, 'utf8')
  let n = 0
  const hasil = isi.replace(
    /skor: skor\(\d+, \d+, \d+, \d+\),.*$/gm,
    () => {
      const t = TANGGA[n]
      if (!t) throw new Error(`tangga kurang: level ke-${n + 1}`)
      n += 1
      return `skor: skor(${t[0]}, ${t[1]}, ${t[2]}, ${t[3]}), // L${n} = ${
        t[0] + t[1] + t[2] + t[3]
      }`
    },
  )

  if (n !== TANGGA.length) {
    throw new Error(`jumlah skor ${n} != ${TANGGA.length}`)
  }
  writeFileSync(BERKAS, hasil, 'utf8')
  console.log(`DITERAPKAN ${n} baris skor`)
}

main()

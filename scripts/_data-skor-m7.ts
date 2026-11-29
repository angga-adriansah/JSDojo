/*
 * MEMERIKSA SKOR M7 NAIK MONOTON DAN LEVEL UJIAN TERTINGGI.
 *
 * Gate `tests/konten.test.ts` §8-3 memeriksa aturan ini untuk SEMUA materi,
 * jadi bila ia hijau, ini hanya penguat: skrip ini mencetak angkanya supaya
 * bisa dibaca manusia, bukan hanya lulus/gagal.
 *
 * PAKAI: npx tsx scripts/_data-skor-m7.ts
 */
import { M7 } from '../content/m7-fetch'

function main() {
  console.log('nomor  langkah bantuan konsep kebebasan  total')
  let sebelumnya = 0
  let turun: number[] = []
  for (const l of M7.level) {
    const s = l.skor
    const total = s.langkah + s.bantuan + s.konsep + s.kebebasan
    const tanda = total < sebelumnya ? ' TURUN' : ''
    if (total < sebelumnya) turun.push(l.nomor)
    sebelumnya = total
    console.log(
      `${String(l.nomor).padStart(5)}  ${String(s.langkah).padStart(7)} ${String(s.bantuan).padStart(7)} ${String(s.konsep).padStart(6)} ${String(s.kebebasan).padStart(9)}  ${String(total).padStart(5)}${tanda}`,
    )
  }
  console.log('')
  console.log(`turun di level : ${turun.length === 0 ? '(tidak ada)' : turun.join(', ')}`)
  console.log(`level terakhir : ${sebelumnya}`)
  console.log(`petunjuk L25   : ${M7.level[24].petunjuk.length}`)
  console.log('SELESAI_DATA_SKOR')
}

main()

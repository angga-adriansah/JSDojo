/*
 * MENGHITUNG SKOR M3 YANG NAIK MONOTON.
 *
 * Aturan §8-3: total skor (langkah+bantuan+konsep+kebebasan) tidak boleh TURUN
 * dari level ke level. Versi pertama m3-dom.ts melanggar di 10 tempat, dan
 * pelanggarannya tidak kelihatan saat menulis karena yang terlihat hanya
 * empat angka, bukan jumlahnya.
 *
 * Skrip ini mencetak tabel: level, empat angka, total, dan status.
 *
 * PAKAI: npx tsx scripts/_hitung-skor-m3.ts
 */
import { M3 } from '../content/m3-dom'
import { totalSkor } from '../src/lib/tipe'

let sebelumnya = -1
const turun: string[] = []

console.log('level | langkah bantuan konsep kebebasan | total | status')
console.log('------+-----------------------------------+-------+--------')
for (const l of M3.level) {
  const t = totalSkor(l.skor)
  const status = t < sebelumnya ? `TURUN dari ${sebelumnya}` : 'naik'
  if (t < sebelumnya) turun.push(`L${l.nomor}: ${sebelumnya} -> ${t}`)
  console.log(
    `${String(l.nomor).padStart(5)} | ${String(l.skor.langkah).padStart(7)} ${String(l.skor.bantuan).padStart(7)} ` +
      `${String(l.skor.konsep).padStart(6)} ${String(l.skor.kebebasan).padStart(10)} | ${String(t).padStart(5)} | ${status}`,
  )
  sebelumnya = t
}

console.log(`\nTOTAL_TURUN ${turun.length}`)
for (const t of turun) console.log('  - ' + t)

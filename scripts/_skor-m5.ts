/*
 * Menampilkan tangga skor seluruh level M5, supaya bisa disusun NAIK MONOTON
 * (§8-3) tanpa menebak. Skor total = langkah + bantuan + konsep + kebebasan.
 */
import { M5 } from '../content/m5-event'

let sebelumnya = -1
for (const l of M5.level) {
  const s = l.skor
  const total = s.langkah + s.bantuan + s.konsep + s.kebebasan
  const tanda = total < sebelumnya ? '  <-- TURUN' : ''
  console.log(
    `L${String(l.nomor).padStart(2)} [${s.langkah},${s.bantuan},${s.konsep},${s.kebebasan}] = ${String(total).padStart(2)}${tanda}  ${l.judul}`,
  )
  sebelumnya = Math.max(sebelumnya, total)
}

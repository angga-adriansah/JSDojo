import { M4 } from '../content/m4-dom-buat-hapus'

let sebelum = -1
for (const l of M4.level) {
  const s = l.skor
  const t = s.langkah + s.bantuan + s.konsep + s.kebebasan
  const tanda = t < sebelum ? '  <<< TURUN' : ''
  console.log(`L${String(l.nomor).padStart(2)}  ${t}${tanda}   (${s.langkah},${s.bantuan},${s.konsep},${s.kebebasan})`)
  sebelum = t
}

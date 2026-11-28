/*
 * MENGUKUR BARIS TERAKHIR (kaki) NAGA di dalam kanvas 80×80.
 *
 * Kenapa harus diukur: pemilik meminta "kaki maskot harus menginjak tanahnya".
 * Menebak angka kaki akan membuat naga mengapung atau tenggelam beberapa
 * piksel, dan itu terlihat jelas di layar.
 *
 * Yang dicetak: baris Y paling bawah yang berisi sel naga (selain alas), untuk
 * beberapa sudut. Kalau angkanya sama di semua sudut, pijakan bisa ditempel
 * dengan satu angka.
 */
import { renderNaga, UKURAN_NAGA } from '../src/lib/naga-pixel.ts'

for (const sudut of [0, 45, 90, 135, 180, 225, 270, 315]) {
  const grid = renderNaga(sudut, 0, 0)
  let bawah = -1
  let kiri = UKURAN_NAGA
  let kanan = -1
  for (let y = 0; y < UKURAN_NAGA; y += 1) {
    for (let x = 0; x < UKURAN_NAGA; x += 1) {
      const sel = grid[y][x]
      // Hanya badannya; 'rim' putih juga bagian naga.
      if (sel) {
        if (y > bawah) bawah = y
        if (x < kiri) kiri = x
        if (x > kanan) kanan = x
      }
    }
  }
  console.log(`sudut ${String(sudut).padStart(3)}  kaki y=${bawah}  x=${kiri}..${kanan}`)
}

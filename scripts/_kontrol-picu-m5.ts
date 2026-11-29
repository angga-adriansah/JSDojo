/*
 * KONTROL NEGATIF GERBANG picu — membuktikan gerbangnya BEKERJA pada data M5
 * yang sebenarnya, bukan hanya pada fixture kecil.
 *
 * Kalau gerbang ini hanya lolos-lolos saja (vakum), 35 level M5 bisa ditulis
 * dengan selektor picu yang salah dan tetap "hijau" di semua tes — lalu pemain
 * menulis jawaban BENAR dan tidak ada yang terjadi.
 *
 * Tiga cacat disuntikkan ke SALINAN level, lalu gerbang harus menolaknya:
 *   1. selektor picu salah ketik
 *   2. jenis kejadian tidak dikenal
 *   3. selektor picu kosong
 */
import { M5 } from '../content/m5-event'
import { periksaPicuPanggung } from '../src/lib/panggung-dom'

const contoh = M5.level[0]
const html = contoh.panggung!.html

const kasus: { nama: string; picu: { selektor: string; jenis: string }[] }[] = [
  { nama: 'selektor salah ketik', picu: [{ selektor: '#tombol-salah', jenis: 'click' }] },
  { nama: 'jenis tidak dikenal', picu: [{ selektor: '#tombol', jenis: 'hoverrr' }] },
  { nama: 'selektor kosong', picu: [{ selektor: '   ', jenis: 'click' }] },
]

let tertangkap = 0
for (const k of kasus) {
  const masalah = periksaPicuPanggung(html, k.picu)
  if (masalah.length > 0) {
    tertangkap += 1
    console.log(`TERTANGKAP  ${k.nama}: ${masalah[0]}`)
  } else {
    console.log(`LOLOS       ${k.nama} — GERBANG TIDAK BEKERJA`)
  }
}

// Dan satu kontrol positif: picu yang benar harus BERSIH.
const benar = periksaPicuPanggung(html, contoh.panggung!.picu ?? [])
console.log(`kontrol positif (picu asli): ${benar.length === 0 ? 'BERSIH' : JSON.stringify(benar)}`)

console.log('')
console.log(tertangkap === kasus.length ? `${tertangkap}/${kasus.length} cacat tertangkap` : `${tertangkap}/${kasus.length} — ADA YANG LOLOS`)

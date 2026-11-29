/*
 * MEMBUKTIKAN PERBAIKAN `gaya` DI DUA ARAH.
 *
 * Perbaikan yang hanya membuat kasus gagal menjadi lulus belum tentu benar:
 * bisa jadi ia sekarang MELULUSKAN apa pun. Karena itu skrip ini menguji
 * keduanya — yang harus LULUS dan yang harus GAGAL — untuk dua bentuk harapan
 * (`color` saja, dan `color: merah`).
 *
 * PAKAI: npx tsx scripts/_uji-gaya.ts
 */
import { periksaDom } from '../src/lib/periksa-dom'

const HTML = (gaya: string) =>
  `<section id="isi"><p id="petunjuk" style="${gaya}">isi</p></section>`

type Kasus = { nama: string; gaya: string; harapan: Record<string, string>; lulus: boolean }

const KASUS: Kasus[] = [
  // bentuk "nilai disebutkan"
  { nama: 'warna benar, harapan bernilai', gaya: 'color: merah', harapan: { gaya: 'color: merah' }, lulus: true },
  { nama: 'warna sama tanpa spasi', gaya: 'color:merah', harapan: { gaya: 'color: merah' }, lulus: true },
  { nama: 'warna dinormalkan peramban', gaya: 'color: rgb(255, 0, 0)', harapan: { gaya: 'color: red' }, lulus: true },
  { nama: 'warna indonesia vs CSS', gaya: 'color: red', harapan: { gaya: 'color: merah' }, lulus: true },
  { nama: 'huruf besar', gaya: 'COLOR: MERAH', harapan: { gaya: 'color: merah' }, lulus: true },
  { nama: 'properti lain di depan', gaya: 'font-size: 12px; color: merah', harapan: { gaya: 'color: merah' }, lulus: true },
  // WAJIB GAGAL
  { nama: 'warna SALAH tidak boleh lolos', gaya: 'color: biru', harapan: { gaya: 'color: merah' }, lulus: false },
  { nama: 'properti tidak ada', gaya: 'font-size: 12px', harapan: { gaya: 'color: merah' }, lulus: false },
  { nama: 'gaya kosong', gaya: '', harapan: { gaya: 'color: merah' }, lulus: false },
  { nama: 'properti terisi kosong', gaya: 'color:', harapan: { gaya: 'color: merah' }, lulus: false },
  // bentuk "properti saja"
  { nama: 'properti saja, terisi apa pun', gaya: 'color: biru', harapan: { gaya: 'color' }, lulus: true },
  { nama: 'properti saja, tidak ada', gaya: 'font-size: 12px', harapan: { gaya: 'color' }, lulus: false },
]

async function main() {
  let salah = 0
  for (const k of KASUS) {
    const h = await periksaDom('#petunjuk', k.harapan, HTML(k.gaya))
    const benar = h.lulus === k.lulus
    if (!benar) salah += 1
    console.log(`  ${benar ? 'OK   ' : 'BENAR? '} ${k.lulus ? 'LULUS' : 'GAGAL'}=${h.lulus}  ${k.nama}`)
    if (!h.lulus && h.pesan) console.log(`           ${h.pesan}`)
  }
  console.log('')
  console.log(salah === 0 ? 'SEMUA_SESUAI' : `ADA_${salah}_SALAH`)
}

main()

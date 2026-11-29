/*
 * MENGAPA `gaya` MENOLAK, PADAHAL GAYANYA SUDAH TERPASANG.
 *
 * Pesan mesin:
 *
 *     Elemen "#petunjuk" belum diberi gaya "color: merah".
 *     Gaya yang terpasang: "color: merah".
 *
 * Pola di periksa-dom.ts sudah terbukti COCOK untuk sembilan bentuk atribut
 * (scripts/_selidik-gaya.mjs). Jadi yang tersisa tiga kemungkinan:
 *
 *   (a) `periksaDom` dipanggil dengan html yang BUKAN hasil kode pemain,
 *   (b) `harapan.gaya` TIDAK diurai sebagai kunci `gaya` (mis. dianggap nama
 *       atribut biasa), sehingga pesannya datang dari cabang lain, atau
 *   (c) elemen yang diperiksa bukan elemen yang dilihat pesan.
 *
 * Skrip ini memanggil `periksaDom` LANGSUNG — tanpa mesin level, tanpa jsdom
 * pemain — sehingga sebabnya terlihat tanpa lapisan lain.
 *
 * PAKAI: npx tsx scripts/_selidik-gaya2.ts
 */
import { periksaDom } from '../src/lib/periksa-dom'

const HTML = '<header id="kepala"><h1 id="judul">Taman Baca</h1></header><section id="isi"><p id="petunjuk" style="color: merah">Buku yang dipinjam harus dikembalikan.</p></section>'

async function main() {
  console.log('== html yang diuji ==')
  console.log(' ', HTML)
  console.log('')

  console.log('== periksaDom("#petunjuk", { gaya: "color: merah" }) ==')
  const h1 = await periksaDom('#petunjuk', { gaya: 'color: merah' }, HTML)
  console.log(`  ${h1.lulus ? 'LULUS' : 'GAGAL'}  ${h1.pesan ?? ''}`)

  console.log('')
  console.log('== pembanding: harapan tanpa spasi ==')
  const h2 = await periksaDom('#petunjuk', { gaya: 'color:merah' }, HTML)
  console.log(`  ${h2.lulus ? 'LULUS' : 'GAGAL'}  ${h2.pesan ?? ''}`)

  console.log('')
  console.log('== pembanding: harapan hanya nama properti ==')
  const h3 = await periksaDom('#petunjuk', { gaya: 'color' }, HTML)
  console.log(`  ${h3.lulus ? 'LULUS' : 'GAGAL'}  ${h3.pesan ?? ''}`)

  console.log('')
  console.log('== apakah atribut `style` terbaca dari hasil urai? ==')
  const h4 = await periksaDom('#petunjuk', { style: 'color: merah' }, HTML)
  console.log(`  kunci "style" (atribut biasa): ${h4.lulus ? 'LULUS' : 'GAGAL'}  ${h4.pesan ?? ''}`)
}

main()

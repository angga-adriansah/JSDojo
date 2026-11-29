/*
 * MENGAPA `gaya` MENOLAK GAYA YANG SUDAH TERPASANG.
 *
 * Pesannya bertentangan dengan dirinya sendiri:
 *
 *     Elemen "#petunjuk" belum diberi gaya "color: merah".
 *     Gaya yang terpasang: "color: merah".
 *
 * Pesan itu membocorkan bahwa `atributGaya` SUDAH berisi nilai benar, tetapi
 * polanya tidak cocok. Skrip ini memeriksa pola yang dipakai `periksa-dom.ts`
 * terhadap beberapa bentuk atribut `style` yang mungkin dihasilkan:
 *
 *   - jalur peramban / shim  (spasi setelah titik dua, persis yang diminta)
 *   - jalur Node / jsdom     (bisa dinormalkan, mis. `color:merah` atau `red`)
 *
 * Hanya bagian polanya yang diuji — bukan mesin penuhnya — supaya sebabnya
 * terlihat jelas.
 *
 * PAKAI: node scripts/_selidik-gaya.mjs
 */

/** Salinan PERSIS pola di periksa-dom.ts:212. */
function polaGaya(properti) {
  return new RegExp(`(^|;)\\s*${properti.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*[^;]+`, 'i')
}

const KASUS = [
  ['color: merah', 'bentuk yang diminta soal'],
  ['color:merah', 'tanpa spasi setelah titik dua'],
  ['color: merah;', 'dengan titik koma di akhir'],
  [' color: merah', 'spasi di awal'],
  ['COLOR: merah', 'huruf besar'],
  ['color: red', 'dinormalkan menjadi red'],
  ['color: rgb(255, 0, 0)', 'dinormalkan menjadi rgb()'],
  ['font-size: 12px;color: merah', 'properti lain di depan'],
  ['color : merah', 'spasi SEBELUM titik dua'],
]

function main() {
  console.log('== pola periksa-dom.ts terhadap bentuk atribut style ==')
  for (const [atribut, catatan] of KASUS) {
    const cocok = polaGaya('color').test(atribut)
    console.log(`  ${cocok ? 'COCOK' : 'TOLAK'}  "${atribut}"   (${catatan})`)
  }

  console.log('')
  console.log('catatan: kalau bentuk yang DIHASILKAN jalur Node TOLAK, maka level')
  console.log('gaya akan selalu gagal di tes walau kodenya benar.')
}

main()

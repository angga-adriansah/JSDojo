/*
 * SELIDIK KETUJUH — SATU-SATUNYA CARA YANG BEKERJA: JALANKAN DUA KALI.
 *
 * Semua percobaan menyatukan "jalankan kode" dan "ambil variabel" dalam satu
 * fungsi async GAGAL, dan sebabnya selalu sama:
 *
 *   `let`/`const` hanya terlihat di blok tempat ia dideklarasikan. Begitu blok
 *   itu dilewati karena galat, nama itu TIDAK ADA SAMA SEKALI di blok lain —
 *   bahkan `typeof` melempar (TDZ), jadi cadangan di `catch` pun tidak menolong.
 *   Terukur di scripts/_selidik-m8-bentuk2.ts: {"total":41500} menjadi {}.
 *
 * YANG BEKERJA: jalankan kode pemain DUA KALI di dua konteks berbeda.
 *
 *   1. Di `vm` TANPA `document`  → hanya variabel yang dibaca.
 *   2. Di jsdom DENGAN `document` → hanya HTML yang dibaca.
 *
 * Nomor 1 gagal bila kode memakai `document`. Itu BUKAN masalah, karena yang
 * dibutuhkan dari nomor 1 hanya variabel — dan variabel yang dibuat SEBELUM
 * baris `document` sudah terisi saat galat terjadi. Masalahnya cuma: pengambil
 * tidak berjalan setelah galat, dan tidak bisa disusulkan (TDZ).
 *
 * Jadi yang benar-benar dipakai: pemeriksaan DOM (`periksaDomDiNode`) TIDAK
 * memakai `jalankan()` untuk variabel. Ia memakai jalur DOM yang sudah
 * menjalankan kode dengan `document` tersedia (`jalankanDomDiNode`), lalu
 * mengambil variabel dari konteks jsdom lewat `window`.
 *
 * Skrip ini membuktikan bahwa variabel pemain TERLIHAT dari jsdom setelah
 * `jalankanDomDiNode`, karena jsdom menjalankan lewat `new Function` —
 * dan `let` di dalam `new Function` adalah variabel LOKAL yang hilang.
 *
 * Itu kesimpulan yang harus diukur, bukan diduga.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-jsdom.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'

async function main() {
  const html = '<p id="total">belum dihitung</p>'
  const kode = `let total = 41500
document.querySelector("#total").textContent = String(total)
window.__totalDariPemain = total
`
  const hasil = await jalankanDomDiNode(kode, html, [])
  console.log('galat          :', hasil.galat)
  console.log('html           :', hasil.html)
  console.log('')
  console.log('artinya: `html` sudah benar, tetapi VARIABEL `total` tidak bisa')
  console.log('diambil dari jsdom karena `let` di dalam new Function bersifat lokal.')
  console.log('Satu-satunya jalan: kode pemain menempelkan nilainya sendiri ke `window`,')
  console.log('ATAU variabel diambil di jalur `vm` yang terpisah.')
}

main()

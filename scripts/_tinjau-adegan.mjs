/*
 * MENCETAK SELURUH SOAL P1 BESERTA ADEGANNYA — untuk MENILAI ULANG.
 *
 * Pemilik menegur dengan keras, dan tegurannya benar:
 *   "harus sesuai materi adegannya ... itu soalnya tujuannya untuk menampilkan
 *    apa, baru kemudian tentukan dan buat, jangan gunakan apa yang saya bilang,
 *    bilang apel, apel semua kamu buat"
 *
 * Jadi skrip ini TIDAK mengubah apa pun. Ia hanya mencetak, untuk setiap level:
 *   - apa TUJUAN soalnya (instruksi + apa yang diperiksa)
 *   - apa yang HARUS TERLIHAT kalau tujuan itu tercapai
 *   - apa adegannya SEKARANG
 *
 * Dengan begitu keputusan "objek apa" diambil dari isi soal, bukan dari contoh
 * yang pernah disebut pemilik.
 */
import { semuaModul } from '../content/index.ts'

for (const modul of semuaModul) {
  console.log(`\n================ ${modul.kode} ${modul.nama} ================`)
  for (const level of modul.level) {
    console.log(`\n--- L${level.nomor}  ${level.judul}`)
    console.log(`  SOAL    : ${level.instruksi.replace(/\s+/g, ' ').trim()}`)
    const p = level.pemeriksa
    const periksa =
      p.tipe === 'console'
        ? `console → ${p.urutan.map((u) => JSON.stringify(u)).join(', ')}`
        : p.tipe === 'nilai'
          ? `${p.nama} = ${JSON.stringify(p.harapan)}`
          : p.tipe === 'banyak'
            ? p.semua.map((s) => `${s.nama} = ${JSON.stringify(s.harapan)}`).join(', ')
            : 'dom'
    console.log(`  DIPERIKSA: ${periksa}`)
    const a = level.adegan
    if (!a) {
      console.log('  ADEGAN  : (TIDAK ADA)')
      continue
    }
    const isi = level.adegan?.makhluk
      .map((m) => `${m.jenis}×${m.jumlah}${m.tag ? ` [tag=${m.tag}]` : ''}`)
      .join(', ')
    console.log(`  ADEGAN  : ${isi}`)
    console.log(`  PESAN   : ${a.pesan}`)
  }
}

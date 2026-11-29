/*
 * SELIDIK KEDUA — APAKAH VARIABELNYA DIAMBIL SAMA SEKALI?
 *
 * Skrip pertama menunjukkan `nilai` murni pun gagal pada level M8-13:
 *
 *     Variabel "total" tidak ditemukan.
 *
 * Padahal `namaVariabelDiperiksa` mengembalikan ["total"]. Jadi ada dua
 * kemungkinan: (a) `jalankan` tidak memasukkannya ke `__kumpul`, atau (b) ia
 * masuk tetapi pemeriksa tidak membacanya.
 *
 * Skrip ini memakai jalur yang SAMA dengan M8-13 tetapi dengan kode yang
 * dipotong bertahap, untuk menemukan baris mana yang membuat variabelnya
 * hilang. Gejala "ada di satu level, hilang di level lain" hampir selalu
 * berarti ada sesuatu di KODE PEMAIN yang membuat pengambilannya gagal.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-kumpul.ts
 */
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const PANGGUNG = {
  html: '<header id="kepala"><h1 id="judul">Kasir Warung</h1><p id="petunjuk">Tekan tombol.</p></header><section id="isi"><p id="daftarHarga">2000, 3500, 1500</p><p id="total">belum dihitung</p><button id="tombolHitung">Hitung</button></section>',
}

const NILAI: Pemeriksa = { tipe: 'nilai', nama: 'total', harapan: 41500 } as Pemeriksa

async function cek(label: string, kode: string, pakaiPanggung: boolean) {
  const h = await jalankanPemeriksa(
    NILAI,
    kode,
    undefined,
    pakaiPanggung ? (PANGGUNG as never) : null,
  )
  console.log(`  ${h.lulus ? 'LULUS' : 'GAGAL'}  ${label}${h.lulus ? '' : ' — ' + h.pesan}`)
}

async function main() {
  console.log('== tanpa panggung (jalur nilai biasa) ==')
  await cek(
    'let total = 41500 saja',
    'let total = 41500\n',
    false,
  )
  await cek(
    'dengan reduce',
    'let harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\n',
    false,
  )
  await cek(
    'lengkap dengan document.querySelector',
    'let harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\ndocument.querySelector("#total").textContent = String(total)\n',
    false,
  )

  console.log('')
  console.log('== DENGAN panggung (seperti level M8-13) ==')
  await cek('let total = 41500 saja', 'let total = 41500\n', true)
  await cek(
    'dengan reduce',
    'let harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\n',
    true,
  )
  await cek(
    'lengkap dengan document.querySelector',
    'let harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\ndocument.querySelector("#total").textContent = String(total)\n',
    true,
  )
}

main()

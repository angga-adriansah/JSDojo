/*
 * MENAMBAHKAN ALAMAT `/api/hilang` (404) KE SEMUA SERVER TAHAP 1-2.
 *
 * Kenapa: level 6 memakai dua kondisi `jalan`, yaitu `/api/rusak` (500) dan
 * `/api/hilang` (404). Tanpa `/api/hilang` di daftar, kondisi kedua MENOLAK
 * sebagai kegagalan jaringan, sehingga solusi acuan yang benar pun gagal
 * dengan "jaringan gagal" — pesan yang menyesatkan.
 *
 * Ditambahkan ke SEMUA server tahap 1-2, bukan hanya level 6, supaya pemain
 * yang mencoba alamat lain saat mengira-ngira tidak mendapat kegagalan
 * jaringan yang membingungkan. Daftar alamatnya tetap kecil dan terbatas,
 * jadi tidak ada yang bisa dipindai.
 *
 * PAKAI: npx tsx scripts/_tambah-hilang-m7.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

const DARI = `      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },`
const KE = `      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },`

function main() {
  const asli = readFileSync(BERKAS, 'utf8')
  const jumlah = asli.split(DARI).length - 1
  if (jumlah === 0) {
    console.log('TIDAK_ADA_YANG_DIUBAH — pola tidak ditemukan')
    return
  }
  writeFileSync(BERKAS, asli.split(DARI).join(KE), 'utf8')
  console.log(`DITAMBAHKAN /api/hilang di ${jumlah} server`)
}

main()

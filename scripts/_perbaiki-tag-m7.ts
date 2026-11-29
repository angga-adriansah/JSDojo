/*
 * MEMPERBAIKI `tag` ADEGAN M7 YANG BUKAN NAMA VARIABEL.
 *
 * Terukur (scripts/_data-adegan-m7.ts): 18 level memakai `tag` berisi id elemen
 * (`"pesan"`, `"kota"`, `"harga"`), padahal `tag` dibaca sebagai NAMA VARIABEL
 * oleh gate `tests/adegan-semua-materi.test.ts`. Gate itu benar: `tag` dipakai
 * mesin untuk mengambil nilai variabel pemain, dan id elemen tidak pernah ada
 * sebagai variabel — adegan akan membawa `undefined` tanpa satu pun galat.
 *
 * PERBAIKAN: `tag` diganti dengan variabel NYATA dari `solusiAcuan` level itu.
 * Bila level tidak punya variabel yang cocok, `tag` DIHAPUS — lebih baik adegan
 * tidak membawa tag daripada membawa nama yang tidak ada.
 *
 * PAKAI: npx tsx scripts/_perbaiki-tag-m7.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

/**
 * Level -> tag pengganti.
 *
 * `null` berarti tag dihapus. Dipilih dengan membaca `solusiAcuan` tiap level:
 * hanya nama yang benar-benar dibuat di sana yang boleh dipakai.
 */
const PENGGANTI: Record<number, string | null> = {
  // L1  solusi: respons, data         -> respons adalah inti levelnya
  1: 'respons',
  // L2  solusi: respons, data         -> data adalah hasil uraian
  2: 'data',
  // L4  solusi: respons, data         -> data memuat jumlah
  4: 'data',
  // L8  solusi: teks, buku            -> buku adalah hasil JSON.parse
  8: 'buku',
  // L9  solusi: buku                  -> buku disusun jadi teks
  9: 'buku',
  // L10 solusi: respons, data         -> data memuat penulis bersarang
  10: 'data',
  // L11 solusi: respons, data         -> data.buku.length
  11: 'data',
  // L12 solusi: respons, data         -> data.buku[0].judul
  12: 'data',
  // L14 tidak ada variabel di luar try -> tag dihapus
  14: null,
  // L15, L16, L17: variabel hanya di dalam try
  15: null,
  16: null,
  17: null,
  // L19 solusi: respons, data, murah  -> murah adalah hasil saringan
  19: 'murah',
  // L20..L25: variabel hanya di dalam pendengar -> tag dihapus
  20: null,
  22: null,
  23: null,
  24: null,
  25: null,
}

function main() {
  let isi = readFileSync(BERKAS, 'utf8')
  let diubah = 0

  for (const [nomorTeks, ganti] of Object.entries(PENGGANTI)) {
    const nomor = Number(nomorTeks)

    const awal = isi.indexOf(`  nomor: ${nomor},`)
    if (awal < 0) {
      console.log(`  L${nomor}: TIDAK_DITEMUKAN`)
      continue
    }
    const akhirPush = isi.indexOf('level.push({', awal)
    const akhirMateri = isi.indexOf('export const M7: ', awal)
    const kandidat = [akhirPush, akhirMateri].filter((x) => x > 0)
    const akhir = kandidat.length > 0 ? Math.min(...kandidat) : isi.length
    let potongan = isi.slice(awal, akhir)

    /*
      Tag yang dipakai level ini dicari dari `adegan.makhluk` saja — `gerak` dan
      `pesan` tidak memuat `tag`. `tag: 'xxx'` di dalam potongan itu satu-satunya
      bentuk yang ada, jadi penggantiannya aman.
    */
    const sebelum = potongan
    if (ganti === null) {
      potongan = potongan.replace(/, tag: '[^']*'/g, '').replace(/, tag: "[^"]*"/g, '')
    } else {
      potongan = potongan.replace(/(, tag: ')[^']*(')/g, `$1${ganti}$2`)
      potongan = potongan.replace(/(, tag: ")[^"]*(")/g, `$1${ganti}$2`)
    }

    if (potongan !== sebelum) {
      isi = isi.slice(0, awal) + potongan + isi.slice(akhir)
      diubah++
      console.log(`  L${nomor}: tag -> ${ganti === null ? '(dihapus)' : ganti}`)
    } else {
      console.log(`  L${nomor}: tidak ada tag, dilewati`)
    }
  }

  writeFileSync(BERKAS, isi, 'utf8')
  console.log(`SELESAI: ${diubah} level diperbaiki`)
}

main()

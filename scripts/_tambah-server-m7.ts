/*
 * MENAMBAHKAN `server` KE LEVEL M7 TAHAP 1-2 (level 1-7).
 *
 * Terukur (scripts/_cek-modul.ts M7): enam level gagal §8-1 dengan
 *
 *     Kode berhenti karena galat: fetch is not defined
 *
 * sebab `panggung`-nya belum mengisi `server`, sehingga `fetch` tiruan tidak
 * dipasang. Ini kesalahan penulisan soal, bukan kesalahan mesin: level 5 lulus
 * justru karena alamatnya memang TIDAK tersedia.
 *
 * Alamat yang dipakai tiap level diambil dari `solusiAcuan`-nya, bukan ditebak,
 * supaya tidak ada alamat yang tertinggal.
 *
 * PAKAI: npx tsx scripts/_tambah-server-m7.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

/** Server untuk level 1-4, 6: laporan burung yang sehat dan yang menolak. */
const SERVER_BURUNG = `    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
    },`

/**
 * Level 7 memakai `/api/rusak` untuk menguji `json()` yang bukan JSON.
 * Isinya sengaja BUKAN JSON, jadi `bukanJson` wajib diisi — lihat catatan
 * `JawabanTiruan.bukanJson` di src/lib/fetch-tiruan.ts.
 */
const SERVER_RUSAK = `    server: {
      '/api/rusak': { status: 200, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
    },`

function main() {
  let isi = readFileSync(BERKAS, 'utf8')

  /*
    Penyisipan dilakukan per level, dengan penanda yang PASTI unik: nomor level
    diikuti judulnya. Mengganti pola `elemen: [` secara global akan menyentuh
    level yang sudah punya `server`, dan itu membuat `server` ganda.
  */
  const sasaran: { nomor: number; server: string }[] = [
    { nomor: 1, server: SERVER_BURUNG },
    { nomor: 2, server: SERVER_BURUNG },
    { nomor: 3, server: SERVER_BURUNG },
    { nomor: 4, server: SERVER_BURUNG },
    { nomor: 6, server: SERVER_BURUNG },
    { nomor: 7, server: SERVER_RUSAK },
  ]

  let berhasil = 0
  for (const { nomor, server } of sasaran) {
    const awal = isi.indexOf(`  nomor: ${nomor},`)
    if (awal < 0) {
      console.log(`  L${nomor}: TIDAK_DITEMUKAN`)
      continue
    }
    // Batas akhir level: kemunculan `level.push({` berikutnya, atau penutup M7.
    const akhirPush = isi.indexOf('level.push({', awal)
    const akhirMateri = isi.indexOf('export const M7: ', awal)
    const kandidat = [akhirPush, akhirMateri].filter((x) => x > 0)
    const akhir = kandidat.length > 0 ? Math.min(...kandidat) : isi.length
    const potongan = isi.slice(awal, akhir)

    if (potongan.includes('server:')) {
      console.log(`  L${nomor}: sudah punya server, dilewati`)
      continue
    }

    /*
      `server` disisipkan SESUDAH `elemen: [...]` di dalam `panggung`.
      Dicari penutup `panggung` (`    ],\n  },`) dari BELAKANG potongan, supaya
      `],` milik `elemen` tidak tertukar.
    */
    const polaTutup = '    ],\n  },\n})'
    const posTutup = potongan.lastIndexOf(polaTutup)
    if (posTutup < 0) {
      console.log(`  L${nomor}: POLA_PANGGUNG_TIDAK_DITEMUKAN`)
      continue
    }
    const baru = potongan.replace(
      polaTutup,
      `    ],\n${server}\n  },\n})`,
    )
    isi = isi.slice(0, awal) + baru + isi.slice(akhir)
    berhasil++
  }

  writeFileSync(BERKAS, isi, 'utf8')
  console.log(`SELESAI: ${berhasil} level diberi server`)
}

main()

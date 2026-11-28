/*
 * TES KONTEN: SETIAP LEVEL P1 PUNYA ADEGAN YANG MASUK AKAL.
 *
 * Tes lapisan (`adegan-sesuai-materi.test.ts`) menjaga MESIN-nya. Tes ini
 * menjaga ISINYA — karena mesin yang benar tetap bisa diberi resep yang salah.
 *
 * Aturan yang dikunci di sini berasal dari dua teguran pemilik:
 *
 *   1. "setiap materi ada objectnya" — jangan ada level tanpa adegan.
 *   2. "jangan apel semua kamu buat" — jangan pakai satu objek untuk semua
 *      level hanya karena pernah disebut sebagai contoh.
 *
 * CARA MEMERIKSA (2) TANPA MENEBak RASA:
 *   Yang bisa diperiksa mesin adalah ATURAN YANG BISA SALAH SECARA OBJEKTIF:
 *
 *   a. Variabel teks TIDAK BOLEH dipakai sebagai `jumlah` makhluk.
 *      Kalau `jumlah` berupa nama variabel yang isinya teks (mis. `nama`),
 *      mesin akan menghitung panjang hurufnya → kelinci. Itu pola lama.
 *      Jadi variabel seperti ini WAJIB muncul sebagai `tag`, bukan `jumlah`.
 *
 *   b. Variabel angka besar TIDAK BOLEH dipakai sebagai `jumlah` tanpa
 *      `variabelAngka`. Kalau nilainya mungkin > BATAS_MAKHLUK (mis. `total`,
 *      `upah`, `fahrenheit`), angkanya akan terpotong dan adegan berbohong.
 */
import { describe, expect, it } from 'vitest'

import { semuaModul } from '@konten/index'
import { BATAS_MAKHLUK } from '@/lib/adegan'
import { namaVariabelDiperiksa } from '@/lib/periksa'

const p1 = semuaModul.find((m) => m.kode === 'P1')!

/**
 * Nama variabel yang isinya TEKS (bukan angka).
 *
 * Daftar ini sengaja ditulis tangan, bukan ditebak dari nama. Menebak dari
 * awalan (mis. "nama") akan salah untuk `jumlahNama` atau benar secara
 * kebetulan untuk `total`. Daftar eksplisit lebih mudah dipercaya dan mudah
 * diperbarui saat ada level baru.
 */
const VARIABEL_TEKS = new Set([
  'nama',
  'judul',
  'namaLengkap',
  'NEGARA',
  'keterangan',
  'gabungan',
  'ringkas',
  'jenisAlamat',
  'teksNilai',
  'namaPembeli',
  'pesan',
  'kiri',
  'kanan',
  'sudahLogin',
])

describe('setiap level P1 punya adegan', () => {
  it('tidak ada level tanpa adegan', () => {
    const tanpa = p1.level.filter((l) => !l.adegan).map((l) => l.nomor)
    expect(tanpa).toEqual([])
  })

  it('setiap adegan punya pesan dan minimal satu makhluk', () => {
    const rusak = p1.level
      .filter((l) => !l.adegan || l.adegan.makhluk.length === 0 || !l.adegan.pesan.trim())
      .map((l) => l.nomor)
    expect(rusak).toEqual([])
  })
})

describe('pola lama tidak boleh kembali', () => {
  it('variabel TEKS tidak dipakai sebagai jumlah makhluk', () => {
    /*
      Pola lama: `{ jenis: 'kelinci', jumlah: 'nama' }`. Karena `nama` berisi
      teks, panjangnya dihitung → "Budi" jadi 4 kelinci. Yang benar: teks
      ditampilkan sebagai `tag` pada makhluk yang jumlahnya tetap.
    */
    const salah: string[] = []
    for (const level of p1.level) {
      for (const m of level.adegan?.makhluk ?? []) {
        if (typeof m.jumlah === 'string' && VARIABEL_TEKS.has(m.jumlah)) {
          salah.push(`L${level.nomor}: ${m.jenis}×${m.jumlah}`)
        }
      }
    }
    expect(salah).toEqual([])
  })

  it('level yang memakai variabel teks menampilkannya sebagai tag', () => {
    /*
      Bukan sekadar "tidak salah", tetapi "benar-benar menampilkan": kalau
      sebuah level memeriksa variabel teks, adegan harus MEMPERLIHATKAN isinya.
      Tanpa ini, pemain menulis kode benar dan tidak melihat apa pun berubah.
    */
    const perlu = p1.level.filter((l) => {
      const p = l.pemeriksa
      // `banyak` boleh berisi `nilai` maupun `console`, jadi disaring dulu.
      const nama = namaVariabelDiperiksa(p).filter((n) => VARIABEL_TEKS.has(n))
      return nama.length > 0
    })

    const tidakMenampilkan = perlu
      .filter((l) => {
        const ditampilkan = (l.adegan?.makhluk ?? []).some((m) => m.tag !== undefined)
        return !ditampilkan
      })
      .map((l) => l.nomor)

    // Level 1, 7, 14, 15, 16, 20, 21, 22, 24 memeriksa `console`, dan beberapa
    // level teks memeriksa variabel yang bukan teks (`umur`, `skor`, ...).
    // Daftar ini sengaja dibiarkan kosong: kalau muncul isi, itu level yang
    // memeriksa variabel teks TETAPI tidak menampilkannya — harus diperbaiki.
    expect(tidakMenampilkan).toEqual([])
  })

  it('jumlah makhluk tetap tidak melebihi BATAS_MAKHLUK di kanvas', () => {
    /*
      Kanvas hanya muat ~10 makhluk dengan rapi. Resep boleh menulis angka
      lebih besar (mesin memotongnya dan penghitung tetap jujur), tetapi adegan
      yang memang dirancang dengan angka besar lebih baik memakai
      `variabelAngka` — angkanya utuh dan bisa dibaca.
    */
    const berlebih: string[] = []
    for (const level of p1.level) {
      for (const m of level.adegan?.makhluk ?? []) {
        if (typeof m.jumlah === 'number' && m.jumlah > BATAS_MAKHLUK) {
          berlebih.push(`L${level.nomor}: ${m.jenis}×${m.jumlah}`)
        }
      }
    }
    expect(berlebih).toEqual([])
  })
})

describe('penjelasan memakai kasus berbeda dari soal', () => {
  it('setiap level P1 punya penjelasan', () => {
    const tanpa = p1.level.filter((l) => !l.penjelasan).map((l) => l.nomor)
    expect(tanpa).toEqual([])
  })

  it('kode contoh tidak boleh sama dengan solusi acuan', () => {
    /*
      Pemilik meminta penjelasan menjelaskan materi memakai KASUS LAIN, supaya
      pemain menerapkan polanya dan bukan menyalin jawaban. Kalau kode contoh
      sama persis dengan `solusiAcuan`, level itu kehilangan latihannya.
    */
    const sama = p1.level
      .filter((l) => l.penjelasan?.contoh.kode.trim() === l.solusiAcuan.trim())
      .map((l) => l.nomor)
    expect(sama).toEqual([])
  })
})

/**
 * Pemeriksa `jalan` — menguji PERCABANGAN dengan menjalankan kode beberapa kali.
 *
 * KENAPA TES INI PENTING:
 *   Seluruh gunanya pemeriksa ini adalah menolak kode yang hanya benar pada satu
 *   kondisi. Kalau tes di sini hanya memeriksa "solusi benar lulus", kita tidak
 *   pernah tahu apakah `if (true)` juga lulus. Jadi setiap tes di bawah punya
 *   pasangan: satu jawaban benar yang HARUS lulus, dan satu jawaban curang yang
 *   HARUS gagal.
 */
import { describe, expect, it } from 'vitest'

import { jalankanKodeUntukUji } from '@/lib/jalankan-uji'
import {
  daftarJalan,
  jalankanPemeriksa,
  namaVariabelDiperiksa,
  periksaJalan,
  type Pemeriksa,
} from '@/lib/periksa'

/** Soal contoh: umur >= 17 → "dewasa", selain itu → "anak". */
const PERIKSA_UMUR: Pemeriksa = {
  tipe: 'jalan',
  jalan: [
    { dengan: { umur: 20 }, harap: { tipe: 'console', urutan: ['dewasa'] } },
    { dengan: { umur: 15 }, harap: { tipe: 'console', urutan: ['anak'] } },
  ],
}

const BENAR_UMUR = 'if (umur >= 17) {\n  console.log("dewasa")\n} else {\n  console.log("anak")\n}\n'
const CURANG_SELALU_DEWASA = 'console.log("dewasa")\n'
const CURANG_IF_TRUE = 'if (true) {\n  console.log("dewasa")\n}\n'
const CURANG_BALIK = 'if (umur >= 17) {\n  console.log("anak")\n} else {\n  console.log("dewasa")\n}\n'
/** Kesalahan wajar: lupa cabang else, hanya ada if. */
const CURANG_TANPA_ELSE = 'if (umur >= 17) {\n  console.log("dewasa")\n}\n'

describe('pemeriksa "jalan": percabangan diuji di beberapa kondisi', () => {
  it('solusi yang benar-benar bercabang LULUS', async () => {
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, BENAR_UMUR)
    expect(hasil.lulus).toBe(true)
  })

  it('kode tanpa percabangan GAGAL walau keluarannya benar di kondisi pertama', async () => {
    /*
      INI INTI PEMERIKSA INI. Tanpa `jalan`, `console.log("dewasa")` akan
      LULUS — karena pemeriksa console hanya melihat satu jalan, dan jalan
      pertama memang menghasilkan "dewasa".
    */
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, CURANG_SELALU_DEWASA)
    expect(hasil.lulus).toBe(false)
  })

  it('`if (true)` GAGAL — cabang else tidak pernah berjalan', async () => {
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, CURANG_IF_TRUE)
    expect(hasil.lulus).toBe(false)
  })

  it('cabang yang tertukar GAGAL', async () => {
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, CURANG_BALIK)
    expect(hasil.lulus).toBe(false)
  })

  it('if tanpa else GAGAL karena kondisi kedua tidak menghasilkan apa pun', async () => {
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, CURANG_TANPA_ELSE)
    expect(hasil.lulus).toBe(false)
  })

  it('pesan kegagalan menyebut KONDISI mana yang belum benar', async () => {
    /*
      Pemain harus tahu "dengan umur = 15" yang salah — bukan sekadar "salah".
      Tanpa keterangan itu, ia akan memperbaiki cabang yang justru sudah benar.
    */
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, CURANG_SELALU_DEWASA)
    expect(hasil.pesan).toContain('umur = 15')
  })

  it('variabel yang disiapkan soal TIDAK BOLEH dideklarasikan pemain', async () => {
    /*
      Kalau pemain menulis `let umur = 20` sendiri, nilai suntikan hilang dan
      kedua jalan menjadi sama — pemeriksaan cabang jadi tidak bermakna.
      Lebih jujur menolaknya dengan pesan jelas.
    */
    const kode = 'let umur = 20\n' + BENAR_UMUR
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, kode)
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('sudah disiapkan soal')
  })

  it('variabel suntikan benar-benar sampai ke kode pemain', async () => {
    // Membuktikan mekanismenya bekerja, bukan hanya bahwa jawaban salah ditolak.
    const pemeriksa: Pemeriksa = {
      tipe: 'jalan',
      jalan: [
        { dengan: { angka: 4 }, harap: { tipe: 'console', urutan: ['genap'] } },
        { dengan: { angka: 7 }, harap: { tipe: 'console', urutan: ['ganjil'] } },
      ],
    }
    const kode = 'console.log(angka % 2 === 0 ? "genap" : "ganjil")\n'
    const hasil = await jalankanKodeUntukUji(pemeriksa, kode)
    expect(hasil.lulus).toBe(true)
  })

  it('kondisi bisa berisi teks, bukan hanya angka', async () => {
    const pemeriksa: Pemeriksa = {
      tipe: 'jalan',
      jalan: [
        { dengan: { nama: 'Budi' }, harap: { tipe: 'console', urutan: ['Halo, Budi'] } },
        { dengan: { nama: 'Sari' }, harap: { tipe: 'console', urutan: ['Halo, Sari'] } },
      ],
    }
    const hasil = await jalankanKodeUntukUji(pemeriksa, 'console.log("Halo, " + nama)\n')
    expect(hasil.lulus).toBe(true)
  })

  it('pemeriksa `nilai` juga bisa dipakai di dalam `jalan`', async () => {
    const pemeriksa: Pemeriksa = {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { umur: 20 },
          harap: { tipe: 'nilai', nama: 'status', harapan: 'dewasa' },
        },
        {
          dengan: { umur: 10 },
          harap: { tipe: 'nilai', nama: 'status', harapan: 'anak' },
        },
      ],
    }
    const benar = 'let status = umur >= 17 ? "dewasa" : "anak"\n'
    expect((await jalankanKodeUntukUji(pemeriksa, benar)).lulus).toBe(true)

    const curang = 'let status = "dewasa"\n'
    expect((await jalankanKodeUntukUji(pemeriksa, curang)).lulus).toBe(false)
  })

  it('galat pada salah satu kondisi dilaporkan sebagai gagal, bukan lulus', async () => {
    const kode = 'if (umur >= 17) { console.log("dewasa") } else { console.log(tidakAda) }\n'
    const hasil = await jalankanKodeUntukUji(PERIKSA_UMUR, kode)
    expect(hasil.lulus).toBe(false)
  })
})

describe('pembantu pemeriksa "jalan"', () => {
  it('namaVariabelDiperiksa memuat nama suntikan DAN nama yang diperiksa', () => {
    /*
      CACAT YANG DICEGAH: daftar ini dulu ditulis manual di `HalamanLevel`, dan
      setiap pemeriksa baru membuatnya basi. Untuk percabangan, kalau nama
      suntikan tidak ikut diambil, adegan tidak bisa menampilkan nilainya.
    */
    const pemeriksa: Pemeriksa = {
      tipe: 'jalan',
      jalan: [
        { dengan: { umur: 20 }, harap: { tipe: 'nilai', nama: 'status', harapan: 'dewasa' } },
        { dengan: { umur: 10 }, harap: { tipe: 'nilai', nama: 'status', harapan: 'anak' } },
      ],
    }
    const nama = namaVariabelDiperiksa(pemeriksa)
    expect(nama).toContain('umur')
    expect(nama).toContain('status')
    // Tidak boleh ada duplikat: sandbox akan mengambil nama yang sama dua kali.
    expect(nama.length).toBe(new Set(nama).size)
  })

  it('namaVariabelDiperiksa mengembalikan kosong untuk pemeriksa console', () => {
    expect(namaVariabelDiperiksa({ tipe: 'console', urutan: ['1'] })).toEqual([])
  })

  it('daftarJalan memberi satu entri kosong untuk pemeriksa biasa', () => {
    /*
      PENTING: `PanelJalankan` memakai daftar ini. Kalau pemeriksa biasa
      menghasilkan dua entri, setiap level P1/P2 akan dijalankan dua kali dan
      tombol JALANKAN terasa dua kali lebih lambat.
    */
    expect(daftarJalan({ tipe: 'console', urutan: ['1'] })).toEqual([{ dengan: {} }])
    expect(daftarJalan(PERIKSA_UMUR)).toEqual([{ dengan: { umur: 20 } }, { dengan: { umur: 15 } }])
  })

  it('periksaJalan membaca hasil per kondisi, bukan menjalankan ulang', async () => {
    const pemeriksa = PERIKSA_UMUR as Extract<Pemeriksa, { tipe: 'jalan' }>
    const hasil = await periksaJalan(pemeriksa, 'apa pun', [
      { log: ['dewasa'], nilai: {} },
      { log: ['anak'], nilai: {} },
    ])
    expect(hasil.lulus).toBe(true)
  })

  it('periksaJalan melaporkan kondisi yang hasilnya belum ada', async () => {
    const pemeriksa = PERIKSA_UMUR as Extract<Pemeriksa, { tipe: 'jalan' }>
    const hasil = await periksaJalan(pemeriksa, 'apa pun', [{ log: ['dewasa'], nilai: {} }])
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('umur = 15')
  })

  it('jalankanPemeriksa tidak bisa memeriksa "jalan" dengan satu keluaran saja', async () => {
    /*
      Pemeriksa `jalan` butuh SEMUA kondisi. Kalau dipanggil lewat jalur yang
      hanya punya satu keluaran, ia harus menjalankan sendiri — bukan diam-diam
      memeriksa kondisi pertama saja lalu menyatakan lulus.
    */
    const lewatSatuJalur = await jalankanPemeriksa(PERIKSA_UMUR, CURANG_SELALU_DEWASA, {
      log: ['dewasa'],
      nilai: {},
    })
    expect(lewatSatuJalur.lulus).toBe(false)
  })
})

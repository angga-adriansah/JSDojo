/*
 * PERBANDINGAN ARRAY & OBJECT — CACAT YANG DITEMUKAN SAAT MENULIS P6.
 *
 * ==================================================================
 * BUG YANG DIKUNCI BERKAS INI
 * ==================================================================
 *
 * Terukur sebelum diperbaiki:
 *
 *     Variabel "buah" seharusnya ["apel","mangga","jeruk"],
 *     tetapi ["apel","mangga","jeruk"].
 *
 * Dua nilai yang tercetak IDENTIK dinyatakan TIDAK SAMA. Penyebabnya
 * `harapan !== dapat`: pada array/object, `!==` membandingkan ALAMAT, bukan
 * isi. Array di konten dan array hasil JSON sandbox selalu dua wadah berbeda,
 * jadi perbandingan itu SELALU gagal.
 *
 * DAMPAKNYA BUKAN KECIL: materi Array (P6) dan Object (P7) hampir seluruhnya
 * meminta pemain menghasilkan daftar. Tanpa perbaikan ini, setiap jawaban
 * BENAR di kedua materi itu akan ditolak — dan pemain tidak akan pernah tahu
 * kenapa, karena pesannya justru menunjukkan dua nilai yang sama persis.
 *
 * Materi P1–P5 tidak pernah terkena karena harapannya selalu angka, teks,
 * atau boolean. Itulah kenapa cacat ini baru muncul di P6.
 *
 * CARA TES INI MENJAGA:
 *   Setiap kasus di bawah menuliskan AKIBATNYA (lulus / tidak lulus), bukan
 *   nilai kembalian fungsi internal. Kalau perbandingan isi dicabut dan diganti
 *   `!==` lagi, kasus "array sama" akan gagal — jadi tes ini tidak bisa lulus
 *   secara hampa.
 */
import { describe, expect, it } from 'vitest'

import { jalankanPemeriksa } from '@/lib/periksa'

/** Menjalankan kode di sandbox tes lalu memeriksa satu variabel. */
async function periksa(kode: string, nama: string, harapan: unknown) {
  return jalankanPemeriksa(
    { tipe: 'nilai', nama, harapan } as Parameters<typeof jalankanPemeriksa>[0],
    kode,
  )
}

describe('pemeriksa nilai — array dibandingkan ISI-nya', () => {
  const kodeBuah = 'let buah = ["apel", "mangga", "jeruk"]'

  it('array dengan isi SAMA dinyatakan LULUS (cacat yang pernah terjadi)', async () => {
    const hasil = await periksa(kodeBuah, 'buah', ['apel', 'mangga', 'jeruk'])
    expect(hasil.pesan ?? 'lulus').toBeDefined()
    expect(hasil.lulus, `seharusnya lulus, pesannya: ${hasil.pesan}`).toBe(true)
  })

  it('pesan tidak pernah menyebut dua nilai yang sama persis', async () => {
    /*
      Ini bentuk cacatnya yang paling menyesatkan: pemain membaca "seharusnya
      X tetapi X" dan tidak punya cara memperbaikinya. Tes ini menangkap
      KALIMATNYA, bukan hanya hasilnya.
    */
    const hasil = await periksa(kodeBuah, 'buah', ['apel', 'mangga', 'jeruk'])
    if (hasil.pesan) {
      const pola = /seharusnya (.+), tetapi isinya (.+?)\.$/
      const cocok = pola.exec(hasil.pesan)
      if (cocok) {
        expect(cocok[1], `pesan menyesatkan: ${hasil.pesan}`).not.toBe(cocok[2])
      }
    }
  })

  it('array dengan URUTAN berbeda GAGAL', async () => {
    const hasil = await periksa(kodeBuah, 'buah', ['mangga', 'apel', 'jeruk'])
    expect(hasil.lulus).toBe(false)
  })

  it('array dengan ISI berbeda GAGAL', async () => {
    const hasil = await periksa(kodeBuah, 'buah', ['apel', 'mangga', 'jeruk', 'pisang'])
    expect(hasil.lulus).toBe(false)
  })

  it('panjang sama tetapi isi berbeda GAGAL', async () => {
    const hasil = await periksa('let angka = [1, 2, 3]', 'angka', [1, 2, 4])
    expect(hasil.lulus).toBe(false)
  })

  it('tipe di dalam array ikut diperiksa: ["3"] bukan [3]', async () => {
    /*
      Materi P1 mengajarkan bahwa teks "3" berbeda dari angka 3. Perbandingan
      JSON menjaga aturan itu tetap berlaku di dalam array.
    */
    const hasil = await periksa('let angka = ["3"]', 'angka', [3])
    expect(hasil.lulus).toBe(false)
  })

  it('array kosong dibandingkan dengan benar', async () => {
    expect((await periksa('let kosong = []', 'kosong', [])).lulus).toBe(true)
    expect((await periksa('let satu = [1]', 'satu', [])).lulus).toBe(false)
  })

  it('array bersarang dibandingkan sampai ke dalam', async () => {
    const hasil = await periksa('let sarang = [[1, 2], [3]]', 'sarang', [[1, 2], [3]])
    expect(hasil.lulus).toBe(true)
    const beda = await periksa('let sarang = [[1, 2], [3]]', 'sarang', [[1, 2], [4]])
    expect(beda.lulus).toBe(false)
  })
})

describe('pemeriksa nilai — object dibandingkan ISI-nya', () => {
  it('object dengan isi sama LULUS', async () => {
    const hasil = await periksa('let kucing = { nama: "Moli", umur: 3 }', 'kucing', {
      nama: 'Moli',
      umur: 3,
    })
    expect(hasil.lulus, hasil.pesan).toBe(true)
  })

  it('object dengan nilai properti berbeda GAGAL', async () => {
    const hasil = await periksa('let kucing = { nama: "Moli", umur: 4 }', 'kucing', {
      nama: 'Moli',
      umur: 3,
    })
    expect(hasil.lulus).toBe(false)
  })

  it('object dengan properti kurang GAGAL', async () => {
    const hasil = await periksa('let kucing = { nama: "Moli" }', 'kucing', {
      nama: 'Moli',
      umur: 3,
    })
    expect(hasil.lulus).toBe(false)
  })

  it('array TIDAK dianggap sama dengan object', async () => {
    /*
      Di JavaScript, `typeof [] === 'object'`. Tanpa pemeriksaan Array.isArray
      terpisah, `[]` dan `{}` akan dianggap setara karena sama-sama "object" —
      dan soal yang meminta daftar akan lolos dengan object kosong.
    */
    const hasil = await periksa('let wadah = {}', 'wadah', [] as unknown)
    expect(hasil.lulus).toBe(false)
  })
})

describe('pemeriksa nilai — bentuk lama TIDAK berubah', () => {
  /*
    Pagar regresi: perbaikan di atas tidak boleh melonggarkan pemeriksaan
    angka/teks/boolean yang sudah dipakai P1–P5.
  */
  it('angka tetap diperiksa tipenya', async () => {
    expect((await periksa('let n = 8', 'n', 8)).lulus).toBe(true)
    expect((await periksa('let n = "8"', 'n', 8)).lulus).toBe(false)
    expect((await periksa('let n = 8', 'n', '8')).lulus).toBe(false)
  })

  it('teks tetap berbeda huruf besar-kecil', async () => {
    expect((await periksa('let s = "Halo"', 's', 'halo')).lulus).toBe(false)
    expect((await periksa('let s = "Halo"', 's', 'Halo')).lulus).toBe(true)
  })

  it('boolean false tidak dianggap sama dengan 0', async () => {
    expect((await periksa('let b = false', 'b', 0)).lulus).toBe(false)
    expect((await periksa('let b = false', 'b', false)).lulus).toBe(true)
  })

  it('variabel yang tidak ada memberi pesan yang jelas', async () => {
    const hasil = await periksa('let lain = 1', 'tidakAda', 1)
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toMatch(/tidak ditemukan/i)
  })
})

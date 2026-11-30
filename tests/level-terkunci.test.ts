/**
 * PAGAR: level TERKUNCI tidak boleh mengirim isinya di HTML.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (terukur di produksi)
 * ==========================================================================
 *
 * `/level/M3-15` — level ke-15, butuh 14 level sebelumnya — menjawab
 * HTTP 200 dengan 225 KB HTML yang memuat:
 *
 *   - instruksi soal ("Yang harus kamu lakukan")
 *   - editor kode
 *   - `solusiAcuan`: JAWABAN ACUAN
 *   - `<meta name="robots" content="index, follow">`
 *
 * Pesan "Level ini masih terkunci" hanya muncul SETELAH JavaScript berjalan.
 * Artinya siapa pun bisa membuka "View Source" — atau `curl` — dan membaca
 * jawaban tanpa menyelesaikan satu level pun, dan mesin pencari mengindeksnya.
 *
 * ==========================================================================
 * PENYEBAB
 * ==========================================================================
 *
 * `terkunci` bertipe `boolean | null`. Nilai `null` berarti "belum diperiksa",
 * dan pemeriksaannya berjalan di peramban (`localStorage`) — jadi pada HTML
 * server nilainya SELALU `null`. Cabang yang dipakai adalah:
 *
 *     if (terkunci) → false      // null dianggap "tidak terkunci"
 *     return <halaman level/>    // seluruh isi ikut terkirim
 *
 * Satu baris `if` yang membaca `null` sebagai "boleh" cukup untuk membocorkan
 * 425 level sekaligus.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkas = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')

describe('level terkunci tidak membocorkan isinya', () => {
  it('cabang terkunci memeriksa `=== true`, bukan sekadar truthy', () => {
    /*
      Dicari `if (terkunci…)`. Bentuk yang DILARANG: `if (terkunci)` — karena
      `null` masuk ke cabang `else` dan halaman level penuh ikut terkirim.
    */
    /*
      Dicari `if (terkunci…)` pada KODE, bukan pada komentar.

      Versi pertama tes ini ikut menghitung dua baris komentar penjelas di
      berkas itu ("…DAN BUKAN CUKUP `if (terkunci)`") sehingga melaporkan
      gagal untuk kode yang sudah benar. Komentar dibuang lebih dulu.
    */
    const tanpaKomentar = berkas
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((b) => b.replace(/\/\/.*$/, ''))
      .join('\n')

    const barisIf = tanpaKomentar.split('\n').filter((b) => /if\s*\(\s*terkunci\s*\)/.test(b))

    expect(
      barisIf,
      'Ditemukan `if (terkunci)` tanpa pembanding. `terkunci` bernilai `null` di ' +
        'HTML server (pemeriksaannya di peramban), dan `null` dibaca sebagai ' +
        '"tidak terkunci" — seluruh isi level, termasuk solusiAcuan, ikut terkirim ' +
        'ke siapa pun yang meminta halaman ini.',
    ).toEqual([])

    expect(berkas, 'cabang `terkunci === true` tidak ditemukan').toMatch(/terkunci\s*===\s*true/)
  })

  it('halaman level hanya dirender untuk pemain yang kuncinya PASTI terbuka', () => {
    /*
      Harus ada pernyataan eksplisit bahwa `terkunci === null` pun dijaga.
      Tanpa itu, "belum diperiksa" kembali berarti "boleh dibuka".
    */
    expect(
      berkas,
      'Tidak ada penjagaan untuk `terkunci === null`. Nilai itu berarti ' +
        '"belum diperiksa" dan tidak boleh diperlakukan sebagai "terbuka".',
    ).toMatch(/terkunci\s*===\s*(null|true)|terkunci\s*!==\s*false/)
  })

  it('layar "belum diperiksa" TIDAK memuat instruksi level', () => {
    /*
      Potongan cabang terkunci/terkunci-null diambil dari `if (` sampai
      `return (` berikutnya, lalu dipastikan tidak memanggil PanelJalankan
      atau Editor — dua komponen yang membawa isi soal.
    */
    const mulai = berkas.search(/if\s*\(\s*terkunci/)
    expect(mulai, 'cabang terkunci tidak ditemukan').toBeGreaterThan(-1)
    const potongan = berkas.slice(mulai, mulai + 2500)

    expect(potongan, 'layar terkunci memuat Editor — isi soal ikut terkirim').not.toMatch(/<Editor\b/)
    expect(potongan, 'layar terkunci memuat PanelJalankan').not.toMatch(/<PanelJalankan\b/)
    expect(potongan, 'layar terkunci memuat panel penjelasan').not.toMatch(/<PanelPenjelasan\b/)
  })
})

describe('metadata level', () => {
  const halamanLevel = readFileSync(join(akar, 'src/app/level/[id]/page.tsx'), 'utf8')

  it('level di luar 5 pertama ditandai noindex', () => {
    /*
      Kunci hanya bisa diperiksa di peramban, sehingga HTML server level ke-6
      dan seterusnya selalu berisi soal + jawaban acuan. Yang bisa dicegah:
      mesin pencari JANGAN mengindeksnya.
    */
    expect(halamanLevel, 'metadata level harus menyetel robots').toMatch(/robots\s*:/)
    expect(halamanLevel, 'harus ada kondisi batas 5 level pertama').toMatch(/nomor\s*<=\s*5|nomor\s*>\s*5/)
  })

  it('5 level pertama tetap boleh diindeks', () => {
    /*
      Halaman level tetap perlu ditemukan pencari — di situlah manfaat SEO-nya.
      Membuat SEMUA level noindex akan membuang itu tanpa alasan: lima level
      pertama memang tidak dilindungi apa pun.
    */
    expect(halamanLevel).toMatch(/index:\s*false|robots:\s*undefined/)
  })
})

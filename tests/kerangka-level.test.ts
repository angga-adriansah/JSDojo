/**
 * PAGAR: kerangka halaman level harus SEUKURAN isi aslinya, dan tidak boleh
 * membawa isi level sedikit pun.
 *
 * ==========================================================================
 * DUA HAL YANG DILINDUNGI SEKALIGUS
 * ==========================================================================
 *
 * 1. TATA LETAK. Memeriksa kunci level hanya bisa di peramban, jadi HTML
 *    server tidak boleh berisi isi level. Tanpa kerangka, layar sementara itu
 *    pendek dan halaman "meletus" setelah hidrasi:
 *
 *        t=  150 ms  main  630 px  "Memeriksa level…"
 *        t= 1772 ms  main 1700 px  "Menyapa dunia"
 *
 *    CLS 0,2667. `min-h-[70vh]` saja TIDAK cukup — angkanya tetap 0,2667.
 *    Dengan kerangka: lonjakan turun ke 23% dan CLS ke 0,0247.
 *
 * 2. KEAMANAN. Kerangka TIDAK BOLEH menjadi celah baru: ia dirender server,
 *    jadi kalau ia memuat soal, editor, atau `solusiAcuan`, seluruh perbaikan
 *    keamanan sebelumnya batal. Inilah yang paling mudah terjadi saat
 *    "memperbaiki tata letak" dengan menyalin markup halaman level.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const halamanLevel = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')
const kerangka = readFileSync(join(akar, 'src/components/KerangkaLevel.tsx'), 'utf8')

describe('kerangka level: seukuran isi aslinya', () => {
  it('layar sementara memakai KerangkaLevel, bukan blok pendek', () => {
    expect(
      halamanLevel,
      'Layar "memeriksa/terkunci" harus memakai `KerangkaLevel`. Blok pendek ' +
        'membuat halaman melompat dari 630 px ke 1700 px setelah hidrasi ' +
        '(CLS 0,2667, di atas ambang Google 0,1).',
    ).toMatch(/<KerangkaLevel\b/)

    expect(
      halamanLevel,
      'Kerangka harus diletakkan di dalam `main` yang sama dengan halaman ' +
        'level, supaya lebar dan paddingnya identik — kalau tidak, isinya tetap ' +
        'bergeser horizontal.',
    ).toMatch(/max-w-3xl px-4 pb-40 pt-8/)
  })

  it('ketiga bagian utama punya tinggi minimum, bukan hanya satu', () => {
    /*
      Kepala + grid + panel penjelasan. Kalau salah satu tidak punya tinggi
      minimum, bagian di bawahnya tetap melompat.
    */
    expect(kerangka, 'kepala kerangka tanpa tinggi minimum').toMatch(/data-kerangka="kepala"[\s\S]{0,200}min-h-\[/)
    expect(kerangka, 'grid kerangka tanpa tinggi minimum').toMatch(/data-kerangka="adegan"[\s\S]{0,200}min-h-\[/)
    expect(kerangka, 'grid kerangka tanpa tinggi minimum').toMatch(/data-kerangka="kode"[\s\S]{0,200}min-h-\[/)
  })

  it('memakai bentuk grid yang SAMA dengan halaman level', () => {
    /*
      Kalau kolomnya berbeda (mis. kerangka satu kolom, isi asli dua kolom),
      peralihannya tetap mengubah susunan dan terasa sebagai lompatan.
    */
    expect(kerangka).toMatch(/lg:grid-cols-\[minmax\(0,2fr\)_minmax\(0,1fr\)\]/)
  })
})

describe('kerangka level: tidak menjadi celah keamanan baru', () => {
  it('tidak merender editor, panel penjelasan, atau jalankan', () => {
    expect(kerangka, 'kerangka memuat Editor — selain membocorkan, itu mustahil di server').not.toMatch(
      /from '@\/components\/Editor'/,
    )
    expect(kerangka, 'kerangka memuat PanelJalankan').not.toMatch(/PanelJalankan/)
    expect(kerangka, 'kerangka memuat PanelPenjelasan').not.toMatch(/PanelPenjelasan/)
  })

  it('tidak menyentuh isi level sama sekali', () => {
    /*
      Yang boleh dibaca kerangka hanya `materi.kode`, `materi.nama`, dan
      `materi.level.length` — tiga hal yang memang tampil di kepala halaman.
      `level.instruksi`, `pemeriksa`, dan `solusiAcuan` DILARANG.

      KOMENTAR DIBUANG DULU. Berkas ini menjelaskan panjang lebar KENAPA
      `solusiAcuan` tidak boleh ada, dan versi pertama tes ini ikut menghitung
      kata itu di komentar — lalu melaporkan gagal untuk kode yang benar.
    */
    const kode = kerangka
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((b) => b.replace(/\/\/.*$/, ''))
      .join('\n')

    expect(kode, 'kerangka membaca isi soal').not.toMatch(/\.instruksi\b/)
    expect(kode, 'kerangka membaca pemeriksa').not.toMatch(/\.pemeriksa\b/)
    expect(kode, 'kerangka membaca solusiAcuan').not.toMatch(/solusiAcuan/)
    expect(kode, 'kerangka membaca kodeAwal').not.toMatch(/\.kodeAwal\b/)
  })

  it('bagian kosong ditandai aria-hidden (tidak diumumkan pembaca layar)', () => {
    /*
      Kotak kosong yang diumumkan sebagai konten akan membingungkan pembaca
      layar: "gambar", "panel", tanpa isi. `aria-hidden` menyembunyikannya.
    */
    const jumlah = (kerangka.match(/aria-hidden="true"/g) ?? []).length
    expect(jumlah, 'kotak kosong kerangka harus aria-hidden').toBeGreaterThanOrEqual(3)
  })
})

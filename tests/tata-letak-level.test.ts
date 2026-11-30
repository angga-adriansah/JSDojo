/**
 * PAGAR: kolom kode tidak boleh MENGEMPIS setelah hidrasi di halaman level.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (diukur di produksi, bukan ditebak)
 * ==========================================================================
 *
 * Di `/level/M6-1` layar 1440×900, `PerformanceObserver` merekam SATU
 * pergeseran sebesar 0,1192 — di atas ambang "baik" Google (0,1). Yang
 * bergeser adalah panel penjelasan, `top 0 → 650`.
 *
 * Penyebabnya bukan grid (jumlah kolomnya memang sudah dinyatakan di
 * kontainer). Yang terjadi:
 *
 *   TANPA JavaScript (HTML server) : kolom kode 1084 px, panel di top 1282
 *   SETELAH hidrasi               : kolom kode  452 px, panel di top  650
 *
 * Kolom kode dirender SELEBAR ISI (1084 px karena kode M6-1 panjang), lalu
 * tinggi itu DIPAKSA menjadi 452 px lewat `style={{height: tinggiKolom}}`
 * agar sejajar dengan adegan. Panel penjelasan di baris kedua grid ikut
 * terangkat 632 px. Pemain melihat halaman "melompat" ke atas.
 *
 * ==========================================================================
 * MENGAPA DUA PAGAR, DAN MENGAPA YANG KEDUA YANG MENENTUKAN
 * ==========================================================================
 *
 * Pagar pertama (kelas kontainer) menjaga bentuk tata letak yang disengaja:
 * grid dua kolom yang dinyatakan sendiri, dan ruang untuk maskot.
 *
 * Pagar kedua menangkap inti masalahnya: tinggi kolom HARUS sudah dibatasi
 * sejak render pertama, bukan baru setelah diukur di peramban. Selama
 * pembatasnya hanya gaya inline hasil pengukuran, HTML server akan selalu
 * lebih tinggi daripada hasil akhir — dan lompatan itu tidak bisa dihindari
 * apa pun yang terjadi setelahnya.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkas = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')

/** Semua baris kelas pada elemen yang memuat `lg:col-span-2`. */
function kontainerPanelPenjelasan(): string {
  const baris = berkas
    .split('\n')
    .filter((b) => b.includes('lg:col-span-2') && b.includes('className'))
  expect(baris.length, 'elemen dengan lg:col-span-2 tidak ditemukan').toBeGreaterThan(0)
  return baris.join('\n')
}

describe('tata letak halaman level', () => {
  it('panel penjelasan memakai lg:col-span-2', () => {
    expect(kontainerPanelPenjelasan()).toMatch(/lg:col-span-2/)
  })

  it('kontainer grid menyatakan jumlah kolomnya sendiri', () => {
    /*
      `lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]` adalah bentuk nilai
      sembarang Tailwind. Versi pertama tes ini hanya mengenal
      `lg:grid-cols-<angka>` dan salah menuduh kode yang sudah benar.
    */
    const kontainer = berkas
      .split('\n')
      .filter((b) => /className="[^"]*\bgrid\b/.test(b))
      .join('\n')

    expect(kontainer, 'kontainer grid tidak ditemukan di HalamanLevel.tsx').not.toBe('')
    expect(kontainer, 'kontainer grid harus menyatakan jumlah kolomnya').toMatch(
      /lg:grid-cols-(\d+|\[)/,
    )
  })

  it('panel penjelasan tetap menyisakan ruang untuk maskot', () => {
    /*
      `pb-52`/`pb-60` bukan hiasan: maskot bersifat `fixed` dan menutupi isi
      di dasar panel. Menghapusnya membuat tiga baris terakhir panel tidak
      terbaca — sudah pernah terjadi dan diperbaiki.
    */
    expect(kontainerPanelPenjelasan(), 'ruang bawah untuk maskot hilang').toMatch(
      /pb-(52|60|\[)/,
    )
  })

  it('tinggi kolom kode dibatasi SEJAK RENDER PERTAMA, bukan setelah diukur', () => {
    /*
      Dicari elemen `[data-kolom-kode]`.

      CARA MEMOTONGNYA: dari `data-kolom-kode`, maju sampai `className="` yang
      PERTAMA. Versi sebelumnya mengambil 600 karakter sesudah penanda dan
      melaporkan gagal, padahal kelasnya sudah ada — karena yang tertangkap
      justru komentar panjang di antaranya. Yang menentukan adalah kelas pada
      elemen itu, bukan teks di sekitarnya.
    */
    const i = berkas.indexOf('data-kolom-kode')
    expect(i, 'penanda data-kolom-kode tidak ditemukan').toBeGreaterThan(-1)

    const sisa = berkas.slice(i)
    const awalKelas = sisa.indexOf('className="')
    expect(awalKelas, 'elemen berdata-kolom-kode tidak punya className').toBeGreaterThan(-1)
    const akhirKelas = sisa.indexOf('"', awalKelas + 'className="'.length)
    const kelas = sisa.slice(awalKelas, akhirKelas)

    /* Tinggi hasil pengukuran tetap boleh dipakai (agar sejajar adegan). */
    const blokElemen = sisa.slice(0, sisa.indexOf('>', awalKelas + kelas.length) + 1)
    expect(blokElemen, 'gaya inline tinggiKolom hilang — kolom tidak lagi sejajar adegan').toContain(
      'tinggiKolom',
    )

    /*
      TETAPI harus ada batas dari KELAS juga, yang berlaku tanpa JavaScript.
      Tanpa ini, HTML server merender kolom setinggi isinya (terukur 1084 px
      untuk M6-1) lalu mengempis ke 452 px — panel di bawahnya melompat
      632 px ke atas.
    */
    expect(
      kelas,
      'kolom kode tidak punya batas tinggi dari kelas. Tanpa `max-h-*` atau ' +
        '`h-*`, HTML server merender kolom setinggi isinya lalu mengempis setelah ' +
        'diukur; panel penjelasan di bawahnya melompat 632 px ke atas dan CLS ' +
        'mencapai 0,1192 (terukur di /level/M6-1) — di atas ambang Google 0,1.\n\n' +
        'Kelas yang ditemukan: ' +
        kelas,
    ).toMatch(/\b(max-h-|h-\[|h-\d|lg:h-|lg:max-h-)/)
  })
})


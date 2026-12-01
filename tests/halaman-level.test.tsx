import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import type { MateriTampil } from '@/components/HalamanLevel'
import { KerangkaLevel } from '@/components/KerangkaLevel'
import { PanelPenjelasan } from '@/components/PanelPenjelasan'
import { Tombol } from '@/components/Tombol'

/**
 * HALAMAN KEEMPAT DARI PENGGILIRAN UI — dan yang paling besar.
 *
 * Dua cacat yang dikunci di sini BUKAN soal selera:
 *
 *   1. KELAS `tinta` TIDAK PUNYA TOKEN. Halaman level memakainya 17 kali.
 *      Akibatnya tidak ada satu pun yang berlaku: teks mewarisi warna induk,
 *      border memakai `currentColor`, dan `divide-tinta` menggambar garis
 *      bawaan. Halaman tetap "terlihat bekerja", jadi cacatnya tak terlihat
 *      sampai diperiksa kelas demi kelas.
 *
 *   2. KELAS `kertas` JUGA TIDAK PUNYA TOKEN. Ini lebih buruk daripada warna
 *      salah: `bg-kertas` tidak menghasilkan apa pun, jadi panel INSTRUKSI dan
 *      panel PETUNJUK benar-benar transparan — latar pemandangan (bintang,
 *      bulan, gunung) menembus ke tengah teks yang harus dibaca sebelum
 *      menulis kode.
 */

const akar = join(__dirname, '..')
const baca = (relatif: string) => readFileSync(join(akar, relatif), 'utf8')

/** Buang komentar supaya dokumentasi lama tidak dituduh sebagai kode. */
function kodeSaja(isi: string): string {
  return isi
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((baris) => {
      const t = baris.trim()
      return !t.startsWith('*') && !t.startsWith('//')
    })
    .join('\n')
}

const BERKAS_LEVEL = [
  'src/components/HalamanLevel.tsx',
  'src/components/KerangkaLevel.tsx',
  'src/components/PanelPenjelasan.tsx',
  'src/components/PanelJalankan.tsx',
  'src/components/AjakanMasuk.tsx',
  'src/components/AsistenNaga.tsx',
  'src/components/Maskot.tsx',
  'src/components/Editor.tsx',
  'src/components/PanggungDom.tsx',
]

describe('Halaman level — token hantu dibersihkan', () => {
  it.each(BERKAS_LEVEL)('%s tidak memakai kelas `tinta`/`kertas`', (relatif) => {
    const kode = kodeSaja(baca(relatif))
    expect(kode).not.toMatch(/\b(?:text|border|bg|divide|from|to)-tinta\b/)
    expect(kode).not.toContain('bg-kertas')
  })

  it('HalamanLevel memakai bentuk pixel (px-frame + fisika pada tautan)', () => {
    const kode = baca('src/components/HalamanLevel.tsx')
    expect(kode).toContain('px-frame')
    expect(kode).toContain('fisika')
  })
})

const materiUji = {
  kode: 'P1',
  tingkatan: 1,
  urutan: 1,
  nama: 'Variabel & tipe data',
  tujuan: 'Menyimpan nilai dalam variabel.',
  tahap: ['Mengenal console'],
  level: [
    { nomor: 1, judul: 'Menyapa dunia' },
    { nomor: 2, judul: 'Menyimpan angka' },
  ],
} as unknown as MateriTampil

describe('KerangkaLevel', () => {
  it('panel kepala memakai px-frame dan tautan punya fisika', () => {
    const { container } = render(
      <KerangkaLevel pesan="Level ini masih terkunci." materi={materiUji} />,
    )

    expect(container.querySelectorAll('.px-frame').length).toBeGreaterThanOrEqual(1)
    const tautan = [...container.querySelectorAll('a')]
    expect(tautan.length).toBeGreaterThanOrEqual(1)
    for (const a of tautan) expect(a.className).toContain('px-btn-physics')

    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta|kertas/),
    )
    expect(sisa).toHaveLength(0)
  })
})

/*
  HalamanLevel sendiri TIDAK dirender di sini: satu impornya (`AjakanMasuk`)
  menarik `next-auth/react`, yang menarik `next/server` dan gagal di jsdom.
  Yang mengunci keadaan terkunci cukup `KerangkaLevel` — komponen yang memang
  dirender di sana — ditambah pemindaian sumber di atas, yang mencakup SEMUA
  cabang HalamanLevel (termasuk cabang terbuka yang tidak bisa dirender di sini).
*/

const penjelasanUji = {
  konsep: 'Variabel menyimpan nilai.',
  fungsi: 'Supaya nilai bisa dipakai lagi.',
  caraPakai: 'Tulis let nama = nilai.',
  contoh: { keterangan: 'Menyimpan umur.', kode: 'let umur = 20', hasil: '20' },
  jebakan: ['Lupa tanda sama dengan.'],
} as unknown as Parameters<typeof PanelPenjelasan>[0]['penjelasan']

describe('PanelPenjelasan', () => {
  it('memakai px-frame dan blok kode px-well, tanpa kelas hantu', () => {
    const { container } = render(
      <PanelPenjelasan penjelasan={penjelasanUji} judul="Menyapa dunia" />,
    )

    expect(container.querySelector('.px-frame')).toBeTruthy()
    expect(container.querySelector('.px-well')).toBeTruthy()
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta|kertas/),
    )
    expect(sisa).toHaveLength(0)
  })
})

describe('Tombol varian sukses', () => {
  it('memakai tinta gelap di atas hijau, bukan putih yang gagal 3,15:1', () => {
    const { getByText } = render(<Tombol jenis="sukses">LANJUT</Tombol>)
    const kelas = getByText('LANJUT').className
    expect(kelas).toContain('text-di-atas-brand')
    expect(kelas).not.toContain('text-white')
  })
})
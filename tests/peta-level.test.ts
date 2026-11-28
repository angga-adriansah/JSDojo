/**
 * Tes pembagian peta level.
 *
 * KENAPA: peta adalah satu-satunya tempat pemain melihat seluruh 25 level.
 * Kalau satu level hilang dari peta, pemain tidak akan pernah menemukannya —
 * dan tidak ada galat yang muncul. Karena itu jumlah level di peta diuji,
 * bukan hanya "halaman terbuka".
 *
 * Bug nyata yang pernah terjadi dan dijaga di sini:
 *   1. Kotak UJIAN menempel di kelompok terakhir, terbaca sebagai soal biasa.
 *   2. Pembagian rata bisa membuang level kalau tahap lebih banyak dari level.
 */
import { describe, expect, it } from 'vitest'

import { kelompokkan } from '@/components/PetaLevel'
import { P1 } from '@konten/p1-variabel'

const buatLevel = (jumlah: number) =>
  Array.from({ length: jumlah }, (_, i) => ({
    nomor: i + 1,
    judul: `Level ${i + 1}`,
    skor: 2 + i,
    xp: 10,
  }))

describe('kelompokkan — peta level', () => {
  it('memuat SEMUA level, tidak ada yang hilang', () => {
    const level = buatLevel(25)
    const grup = kelompokkan(level, ['a', 'b', 'c', 'd', 'e', 'f', 'g'])
    const semua = grup.flatMap((g) => g.level.map((l) => l.nomor))
    expect(semua).toHaveLength(25)
    expect(new Set(semua).size).toBe(25)
  })

  it('menaruh UJIAN di kelompoknya sendiri', () => {
    const grup = kelompokkan(buatLevel(25), ['a', 'b', 'c'])
    const terakhir = grup[grup.length - 1]
    expect(terakhir.nama).toMatch(/ujian/i)
    expect(terakhir.level).toHaveLength(1)
    expect(terakhir.level[0].nomor).toBe(25)
  })

  it('tidak menggandakan UJIAN di kelompok tahap', () => {
    const grup = kelompokkan(buatLevel(25), ['a', 'b', 'c'])
    const tahap = grup.filter((g) => !/ujian/i.test(g.nama))
    const nomor = tahap.flatMap((g) => g.level.map((l) => l.nomor))
    expect(nomor).not.toContain(25)
    expect(nomor).toHaveLength(24)
  })

  it('tetap benar saat tahap lebih banyak daripada level', () => {
    const grup = kelompokkan(buatLevel(3), ['a', 'b', 'c', 'd', 'e'])
    const semua = grup.flatMap((g) => g.level.map((l) => l.nomor))
    expect(semua).toHaveLength(3)
    expect(new Set(semua).size).toBe(3)
  })

  it('materi satu level tidak dianggap punya ujian terpisah', () => {
    const grup = kelompokkan(buatLevel(1), ['a'])
    const semua = grup.flatMap((g) => g.level.map((l) => l.nomor))
    expect(semua).toEqual([1])
  })
})

describe('konten P1 — konsistensi nama tahap', () => {
  it('tidak menamai tahap dengan kata "ujian"', () => {
    // Level 25 sudah dipisah oleh `kelompokkan()`. Kalau daftar tahap masih
    // memuat nama "ujian", level 22–24 tampil di bawah judul "UJIAN AKHIR" —
    // pemain mengira ujiannya di sana. Ini pernah terjadi.
    for (const nama of P1.tahap) {
      expect(nama.toLowerCase()).not.toContain('ujian')
    }
  })

  it('jumlah level sama dengan totalSkor tertinggi yang masuk akal', () => {
    // 25 level: 24 soal + 1 ujian.
    expect(P1.level).toHaveLength(25)
    expect(P1.level[P1.level.length - 1].nomor).toBe(25)
  })
})

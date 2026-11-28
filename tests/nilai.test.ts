import { describe, it, expect } from 'vitest'

import { XP_DEFAULT, SKOR_MAKS, xpSah, xpLevel, jumlahXp, skorSah, levelSelesai } from '@/lib/nilai'

/**
 * MENGUNCI PERHITUNGAN NILAI & XP.
 *
 * Yang dijaga di sini bukan sekadar "rumusnya benar", melainkan bahwa SERVER dan
 * PERAMBAN memakai rumus yang sama. Sebelum `src/lib/nilai.ts` ada, rumus XP
 * ditulis tiga kali dengan nilai bawaan yang BERBEDA:
 *
 *   - `progres-browser.ts`  → `c.xp ?? 0`
 *   - `HalamanLevel.tsx`    → `level.xp ?? 0`
 *   - `schema.prisma`       → `@default(10)`
 *
 * Akibatnya nyata: pemain yang menyelesaikan level tanpa akun melihat XP lebih
 * kecil daripada setelah ia login. Tes di bawah menutup celah itu.
 */

describe('xpSah — membersihkan nilai XP dari data yang tidak bisa dipercaya', () => {
  it('mengembalikan 0 untuk nilai yang bukan angka atau negatif', () => {
    /*
      XP datang dari database DAN dari `localStorage`. Keduanya bisa berisi
      sampah: data versi lama, suntingan manual, `NaN`. Satu `NaN` yang lolos
      merambat ke lebar bar level dan membuatnya menghilang tanpa pesan galat.
    */
    expect(xpSah(undefined)).toBe(0)
    expect(xpSah(null)).toBe(0)
    expect(xpSah(NaN)).toBe(0)
    expect(xpSah(Infinity)).toBe(0)
    expect(xpSah(-50)).toBe(0)
    expect(xpSah('bukan angka')).toBe(0)
  })

  it('membulatkan ke bawah dan menerima angka berbentuk teks', () => {
    expect(xpSah(12.9)).toBe(12)
    expect(xpSah('15')).toBe(15)
  })
})

describe('xpLevel — XP bawaan HARUS 10, sama dengan database', () => {
  it('level tanpa xp bernilai 10, bukan 0', () => {
    /*
      INI TES PALING PENTING DI BERKAS INI.

      `schema.prisma` menulis `xp Int @default(10)`. Kalau peramban memakai 0
      untuk level yang sama, pemain melihat dua total XP berbeda untuk
      pekerjaan yang sama.
    */
    expect(XP_DEFAULT).toBe(10)
    expect(xpLevel({})).toBe(10)
    expect(xpLevel({ xp: undefined })).toBe(10)
    expect(xpLevel({ xp: null })).toBe(10)
  })

  it('level yang menyebut xp memakai angkanya sendiri', () => {
    expect(xpLevel({ xp: 12 })).toBe(12)
    expect(xpLevel({ xp: 25 })).toBe(25)
  })

  it('xp 0 yang ditulis sengaja TIDAK diganti menjadi 10', () => {
    /*
      Perbedaan halus yang penting: `xp: 0` adalah pernyataan sengaja ("level ini
      tidak memberi XP"), sedangkan `xp` yang tidak ada adalah ketiadaan.
      Menganggap keduanya sama berarti level tanpa XP tidak bisa ditulis.
    */
    expect(xpLevel({ xp: 0 })).toBe(0)
  })
})

describe('jumlahXp — menjumlahkan seluruh level', () => {
  it('menjumlahkan dengan nilai bawaan yang konsisten', () => {
    expect(jumlahXp([])).toBe(0)
    expect(jumlahXp([{ xp: 10 }, { xp: 12 }])).toBe(22)
    // Dua level tanpa xp = 2 × 10, bukan 0.
    expect(jumlahXp([{}, {}])).toBe(20)
  })
})

describe('skorSah — skor level selalu 0..12', () => {
  it('menjumlahkan empat sumbu', () => {
    expect(skorSah({ langkah: 3, bantuan: 3, konsep: 3, kebebasan: 3 })).toBe(12)
    expect(skorSah({ langkah: 1, bantuan: 1, konsep: 1, kebebasan: 1 })).toBe(4)
  })

  it('tidak pernah melewati batas 12 walaupun datanya rusak', () => {
    expect(SKOR_MAKS).toBe(12)
    expect(skorSah({ langkah: 9, bantuan: 9, konsep: 9, kebebasan: 9 })).toBe(12)
  })

  it('mengembalikan 0 untuk skor yang tidak ada', () => {
    expect(skorSah(null)).toBe(0)
    expect(skorSah(undefined)).toBe(0)
    expect(skorSah({})).toBe(0)
  })
})

describe('levelSelesai — satu tempat untuk pertanyaan "sudah selesai?"', () => {
  it('selesai bila ada catatan dengan nomor yang sah', () => {
    expect(levelSelesai({ nomor: 1 })).toBe(true)
    expect(levelSelesai({ nomor: 25 })).toBe(true)
  })

  it('belum selesai bila catatannya tidak ada atau rusak', () => {
    expect(levelSelesai(null)).toBe(false)
    expect(levelSelesai(undefined)).toBe(false)
    expect(levelSelesai({})).toBe(false)
    expect(levelSelesai({ nomor: 0 })).toBe(false)
  })
})

/**
 * Tipe data konten dan penilaian JSDojo.
 *
 * KENAPA TES INI DITULIS SEBELUM IMPLEMENTASI:
 *   `totalSkor` dipakai sebagai pagar kualitas (§8 desain: skor harus naik
 *   monoton). Kalau penjumlahannya salah, seluruh urutan kesulitan jadi bohong
 *   tanpa ada yang menyadarinya. Jadi rumusnya dikunci tes.
 *
 * KENAPA `Pemeriksa` BERBENTUK DATA, BUKAN KODE:
 *   Nilainya disimpan sebagai Json di database dan dikirim ke browser. Kalau ia
 *   berupa kode, server harus mengeksekusi atau mengirim fungsi — keduanya
 *   membuka celah yang tidak perlu. Sebagai data ia bisa ditinjau mata dan
 *   diuji tanpa menjalankan apa pun (desain v4 §7.3).
 */
import { describe, expect, it } from 'vitest'
import { totalSkor, tipeTingkatan, TINGKATAN } from '@/lib/tipe'

describe('totalSkor', () => {
  it('menjumlah keempat sumbu', () => {
    expect(totalSkor({ langkah: 3, bantuan: 2, konsep: 1, kebebasan: 0 })).toBe(6)
  })

  it('skor minimum 0 dan maksimum 12 (4 sumbu x nilai 0..3)', () => {
    expect(totalSkor({ langkah: 0, bantuan: 0, konsep: 0, kebebasan: 0 })).toBe(0)
    expect(totalSkor({ langkah: 3, bantuan: 3, konsep: 3, kebebasan: 3 })).toBe(12)
  })

  it('hanya menjumlah — tidak mengalikan atau mengabaikan sumbu', () => {
    // Kalau implementasi keliru memakai perkalian, hasilnya 0.
    expect(totalSkor({ langkah: 1, bantuan: 1, konsep: 1, kebebasan: 1 })).toBe(4)
    // Kalau satu sumbu terlewat, hasilnya bukan 9.
    expect(totalSkor({ langkah: 3, bantuan: 3, konsep: 3, kebebasan: 0 })).toBe(9)
  })

  it('urutan sumbu tidak memengaruhi hasil (komutatif)', () => {
    const a = totalSkor({ langkah: 2, bantuan: 1, konsep: 3, kebebasan: 0 })
    const b = totalSkor({ langkah: 0, bantuan: 3, konsep: 1, kebebasan: 2 })
    expect(a).toBe(b)
  })
})

describe('tingkatan', () => {
  it('hanya ada DUA tingkatan: PEMULA=1 dan MID=2', () => {
    expect(TINGKATAN).toHaveLength(2)
    expect(TINGKATAN[0].nomor).toBe(1)
    expect(TINGKATAN[0].nama).toBe('PEMULA')
    expect(TINGKATAN[1].nomor).toBe(2)
    expect(TINGKATAN[1].nama).toBe('MID')
  })

  it('tingkatan adalah KESULITAN, bukan topik — tiap tingkatan punya 8 materi', () => {
    for (const t of TINGKATAN) expect(t.jumlahMateri).toBe(8)
  })

  it('tipeTingkatan memetakan 1 -> pemula dan 2 -> mid', () => {
    expect(tipeTingkatan(1)).toBe('pemula')
    expect(tipeTingkatan(2)).toBe('mid')
  })

  it('menolak nomor tingkatan di luar 1..2, tidak diam-diam menganggapnya PEMULA', () => {
    expect(() => tipeTingkatan(0)).toThrow()
    expect(() => tipeTingkatan(3)).toThrow()
  })
})

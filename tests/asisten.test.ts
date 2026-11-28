/*
 * TES ASISTEN NAGA.
 *
 * Permintaan pemilik: "apk web lebih interaktif dengan USER, buat maskot menjadi
 * asisten APK web nya". Sebuah maskot hanya menjadi ASISTEN kalau pesannya
 * bergantung pada keadaan pemain yang sebenarnya. Tes ini mengunci itu.
 *
 * Bug yang pernah terjadi dan dikunci di sini: gelembung asisten dibaca sebagai
 * string kosong karena ada dua `role="status"` dalam satu kartu. Asisten yang
 * bisu terlihat persis seperti asisten yang tidak ada.
 */
import { describe, expect, it } from 'vitest'

import { keadaanDariHasil, pesanAsisten, type KeadaanAsisten } from '@/lib/asisten'

describe('pesanAsisten', () => {
  const semuaKeadaan: KeadaanAsisten[] = [
    'menyapa',
    'belumDijalankan',
    'sedangJalan',
    'benar',
    'salah',
    'galat',
    'waktuHabis',
    'ujian',
    'petunjukDibuka',
  ]

  it.each(semuaKeadaan)('keadaan %s tidak pernah diam', (keadaan) => {
    const teks = pesanAsisten({ keadaan })
    expect(teks.trim().length).toBeGreaterThan(10)
  })

  it('menyebut pesan gagal dari pemeriksa saat jawaban salah', () => {
    const teks = pesanAsisten({
      keadaan: 'salah',
      pesanGagal: 'Variabel "umur" seharusnya bertipe number.',
    })
    expect(teks).toContain('Variabel "umur" seharusnya bertipe number.')
  })

  it('tetap bicara saat jawaban salah tanpa keterangan', () => {
    const teks = pesanAsisten({ keadaan: 'salah' })
    expect(teks.trim().length).toBeGreaterThan(10)
    expect(teks).not.toContain('undefined')
  })

  it('memberi tahu waktu habis dengan menyebut perulangan', () => {
    // Pesan ini harus MENJELASKAN sebabnya, bukan sekadar "error".
    expect(pesanAsisten({ keadaan: 'waktuHabis' })).toMatch(/perulangan|berhenti/i)
  })

  it('menyebut bahwa ujian tidak punya petunjuk', () => {
    expect(pesanAsisten({ keadaan: 'ujian' })).toMatch(/petunjuk/i)
  })

  it('memberi ucapan berbeda di level terakhir', () => {
    const akhir = pesanAsisten({ keadaan: 'benar', nomorLevel: 25, jumlahLevel: 25 })
    const tengah = pesanAsisten({ keadaan: 'benar', nomorLevel: 12, jumlahLevel: 25 })
    expect(akhir).not.toBe(tengah)
    expect(akhir).toMatch(/tamat|selesai|semua/i)
  })

  it('tidak pernah memakai kata ganti "Bapak" atau "Ibu"', () => {
    // Aturan bahasa pemilik: sapa pemain dengan "kamu".
    for (const keadaan of semuaKeadaan) {
      expect(pesanAsisten({ keadaan })).not.toMatch(/\b(Bapak|Ibu|Anda)\b/i)
    }
  })
})

describe('keadaanDariHasil', () => {
  it('waktu habis didahulukan atas galat biasa', () => {
    // Keduanya bisa terjadi bersamaan; "waktu habis" lebih menjelaskan sebabnya.
    expect(keadaanDariHasil({ galat: 'Waktu habis: kode dihentikan.' })).toBe('waktuHabis')
  })

  it('galat lain dianggap galat', () => {
    expect(keadaanDariHasil({ galat: 'ReferenceError: apel is not defined' })).toBe('galat')
  })

  it('lulus menghasilkan keadaan benar', () => {
    expect(keadaanDariHasil({ lulus: true })).toBe('benar')
  })

  it('tidak lulus menghasilkan keadaan salah', () => {
    expect(keadaanDariHasil({ lulus: false })).toBe('salah')
  })

  it('menyapa sebelum apa pun terjadi', () => {
    expect(keadaanDariHasil({})).toBe('menyapa')
  })

  it('level ujian dikenali saat belum dijalankan', () => {
    expect(keadaanDariHasil({ adalahUjian: true })).toBe('ujian')
  })

  it('galat menang atas status lulus', () => {
    expect(keadaanDariHasil({ galat: 'SyntaxError', lulus: true })).toBe('galat')
  })
})

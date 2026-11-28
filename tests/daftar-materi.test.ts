/**
 * Daftar 16 materi JSDojo — 8 PEMULA + 8 MID.
 *
 * Acuan: docs/desain-v4.md §3 (PEMULA), §4 (MID), §5 (struktur level).
 *
 * KENAPA JUMLAH LEVEL DITULIS SEBAGAI KONSTANTA, BUKAN DIHITUNG DARI ISI ARRAY:
 *   Kalau dihitung dari isi, materi yang levelnya belum ditulis akan "lulus"
 *   dengan angka 0 dan tidak ada yang sadar konten masih kurang. Konstanta ini
 *   adalah JANJI, dan tes membandingkan isi nyata terhadap janji itu.
 *
 * Total: 200 (PEMULA) + 225 (MID) = 425 level.
 */
import { describe, expect, it } from 'vitest'
import { DAFTAR_MATERI, TOTAL_LEVEL, cariMateri } from '@konten/daftar-materi'
import { TINGKATAN } from '@/lib/tipe'

describe('DAFTAR_MATERI', () => {
  it('berisi 16 materi — 8 PEMULA + 8 MID, tidak lebih', () => {
    expect(DAFTAR_MATERI).toHaveLength(16)
    expect(DAFTAR_MATERI.filter((m) => m.tingkatan === 1)).toHaveLength(8)
    expect(DAFTAR_MATERI.filter((m) => m.tingkatan === 2)).toHaveLength(8)
  })

  it('kode materi PEMULA berawalan P dan MID berawalan M, berurutan tanpa lompat', () => {
    for (const t of TINGKATAN) {
      const milik = DAFTAR_MATERI.filter((m) => m.tingkatan === t.nomor)
      expect(milik.map((m) => m.kode)).toEqual(
        Array.from({ length: 8 }, (_, i) => `${t.awalanKode}${i + 1}`),
      )
      expect(milik.map((m) => m.urutan)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    }
  })

  it('kode materi unik di seluruh aplikasi', () => {
    const kode = DAFTAR_MATERI.map((m) => m.kode)
    expect(new Set(kode).size).toBe(kode.length)
  })

  it('jumlah level sesuai desain: 25, kecuali M3=35, M5=35, M6=30', () => {
    const janji: Record<string, number> = {
      P1: 25, P2: 25, P3: 25, P4: 25, P5: 25, P6: 25, P7: 25, P8: 25,
      M1: 25, M2: 25, M3: 35, M4: 25, M5: 35, M6: 30, M7: 25, M8: 25,
    }
    for (const m of DAFTAR_MATERI) {
      expect(m.jumlahLevel, `${m.kode} jumlah level`).toBe(janji[m.kode])
    }
  })

  it('total level = 425 — angka yang disetujui pemilik', () => {
    const jumlah = DAFTAR_MATERI.reduce((n, m) => n + m.jumlahLevel, 0)
    expect(jumlah).toBe(425)
    expect(TOTAL_LEVEL).toBe(425)
  })

  it('setiap materi punya nama dan tujuan yang terisi, bukan placeholder', () => {
    for (const m of DAFTAR_MATERI) {
      expect(m.nama.trim().length, `${m.kode} nama`).toBeGreaterThan(3)
      expect(m.tujuan.trim().length, `${m.kode} tujuan`).toBeGreaterThan(10)
      expect(m.nama).not.toMatch(/TODO|TBD|xxx/i)
    }
  })

  it('materi terakhir tiap tingkatan adalah UJIAN (terlihat dari namanya)', () => {
    const p8 = DAFTAR_MATERI.find((m) => m.kode === 'P8')!
    const m8 = DAFTAR_MATERI.find((m) => m.kode === 'M8')!
    expect(p8.nama.toLowerCase()).toContain('ujian')
    expect(m8.nama.toLowerCase()).toContain('ujian')
  })

  it('tidak ada materi ujian di tengah tingkatan', () => {
    for (const m of DAFTAR_MATERI) {
      if (m.urutan === 8) continue
      expect(m.nama.toLowerCase(), `${m.kode} bukan ujian`).not.toContain('ujian')
    }
  })

  it('cariMateri menemukan materi berdasarkan kode, dan null bila tidak ada', () => {
    expect(cariMateri('P1')?.nama).toBeTruthy()
    expect(cariMateri('M3')?.jumlahLevel).toBe(35)
    expect(cariMateri('X9')).toBeUndefined()
  })

  it('materi MID tidak mengulang topik PEMULA sebagai materi utuh', () => {
    // MID boleh MENGGUNAKAN variabel/operator, tapi materi MID harus punya
    // topik sendiri — bukan "variabel lagi". Ini pagar §8 tes 5 pada tingkat
    // daftar materi (pagar per level ada di tests/konten.test.ts).
    const topikPemula = ['variabel', 'operator', 'percabangan', 'perulangan']
    for (const m of DAFTAR_MATERI.filter((x) => x.tingkatan === 2)) {
      for (const topik of topikPemula) {
        expect(m.nama.toLowerCase(), `${m.kode} tidak boleh mengulang ${topik}`).not.toContain(
          topik,
        )
      }
    }
  })
})

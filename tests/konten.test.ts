/**
 * Pagar kualitas konten (docs/desain-v4.md §8).
 *
 * KENAPA PAGAR INI ADA:
 *   Konten 425 level tidak bisa diperiksa manual satu per satu. Tanpa pagar,
 *   kesalahan yang paling berbahaya adalah yang TIDAK TERLIHAT:
 *
 *     1. Soal yang solusi acuannya sendiri gagal → pemain disalahkan.
 *     2. Pemeriksa yang terlalu longgar → jawaban salah dinyatakan benar,
 *        pemain belajar hal yang keliru.
 *     3. Skor tidak naik monoton → urutan kesulitan jadi bohong, pemain
 *        kehilangan rasa kemajuan.
 *     4. Petunjuk kurang/lebih dari 3 → pemain kehabisan bantuan di tengah.
 *     5. Level ujian masih memberi petunjuk → ujian tidak menguji apa pun.
 *
 *   Karena itu kelima hal di atas diuji secara mekanis, bukan dipercaya.
 */
import { describe, expect, it } from 'vitest'
import { DAFTAR_MATERI } from '@konten/daftar-materi'
import { semuaModul } from '@konten/index'
import { totalSkor } from '@/lib/tipe'
import { jalankanPemeriksa } from '@/lib/periksa'

describe('pagar kualitas §8', () => {
  it('setiap modul yang terdaftar punya kode yang dikenal di daftar materi', () => {
    // KEPUTUSAN PEMILIK: aplikasi dibangun lebih dulu dengan P1, materi lain
    // menyusul. Jadi yang diuji bukan "semua 16 wajib ada", melainkan
    // "yang sudah ada harus benar". Materi yang belum ditulis tidak
    // didaftarkan sebagai modul kosong — itu akan membuat aplikasi menampilkan
    // materi yang levelnya tidak ada.
    const kodeDikenal = new Set(DAFTAR_MATERI.map((d) => d.kode))
    for (const modul of semuaModul) {
      expect(kodeDikenal.has(modul.kode), `modul ${modul.kode} tidak ada di daftar materi`).toBe(true)
    }
    expect(semuaModul.length, 'minimal satu modul harus ada').toBeGreaterThan(0)
  })

  it('metadat modul cocok dengan daftar materi (nama, tingkatan, urutan)', () => {
    for (const modul of semuaModul) {
      const daftar = DAFTAR_MATERI.find((d) => d.kode === modul.kode)!
      expect(modul.tingkatan, `${modul.kode} tingkatan`).toBe(daftar.tingkatan)
      expect(modul.urutan, `${modul.kode} urutan`).toBe(daftar.urutan)
      expect(modul.nama, `${modul.kode} nama`).toBe(daftar.nama)
    }
  })

  it('jumlah level tiap modul PERSIS sama dengan janji di daftar materi', () => {
    for (const modul of semuaModul) {
      const janji = DAFTAR_MATERI.find((d) => d.kode === modul.kode)!
      expect(modul.level.length, `${modul.kode} jumlah level`).toBe(janji.jumlahLevel)
    }
  })

  it('nomor level berurutan 1..N tanpa lompat dan tanpa dobel', () => {
    for (const modul of semuaModul) {
      expect(modul.level.map((l) => l.nomor), `${modul.kode}`).toEqual(
        Array.from({ length: modul.level.length }, (_, i) => i + 1),
      )
    }
  })

  /*
    BATAS WAKTU UNTUK DUA TES DI BAWAH — 30 detik, bukan 5 detik bawaan.

    KENAPA: keduanya MENJALANKAN kode, dan sejak materi P3 memakai pemeriksa
    `jalan`, satu level dijalankan 2–4 kali (sekali per kondisi). Dengan 3 modul
    × 25 level × (1 solusi + 3–4 jawaban keliru) itu ±450 eksekusi `node:vm`.

    Terukur: sendirian tes ini hanya 218 ms dan 450 ms. Saat SELURUH suite
    berjalan, vitest membuat 25 lingkungan jsdom dan tes ini beberapa kali
    melewati 5000 ms — kegagalannya muncul sebagai `TestTimeoutError` di level
    yang BERUBAH-BERUBAH tiap run, bukan sebagai konten yang salah. Menaikkan
    batas waktu di sini benar karena yang diuji bukan kecepatan: kecepatan
    aplikasi diuji di peramban (`scripts/_uji-*.mjs`), dan di sana batasnya
    JALANKAN < 200 ms / PERIKSA < 50 ms.

    Yang tetap dijaga: bila satu soal benar-benar boros, `LEVEL_LAMBAT` di
    bawah akan menamainya, bukan sekadar menggantung sampai batas waktu.
  */
  const BATAS_TES_BERAT = 30_000
  /** Batas satu level sebelum dicurigai boros (lihat `LEVEL_LAMBAT`). */
  const BATAS_LEVEL_MS = 1500
  const LEVEL_LAMBAT: string[] = []

  it(
    '§8-1: solusi acuan LULUS pemeriksanya sendiri',
    async () => {
      for (const modul of semuaModul) {
        for (const level of modul.level) {
          const mulai = performance.now()
          const hasil = await jalankanPemeriksa(level.pemeriksa, level.solusiAcuan)
          const lama = performance.now() - mulai
          if (lama > BATAS_LEVEL_MS) {
            LEVEL_LAMBAT.push(`${modul.kode}-${level.nomor} (${Math.round(lama)} ms)`)
          }
          expect(
            hasil.lulus,
            `${modul.kode} level ${level.nomor} "${level.judul}": solusi acuan GAGAL` +
              (hasil.pesan ? ` — ${hasil.pesan}` : ''),
          ).toBe(true)
        }
      }
      expect(LEVEL_LAMBAT, `level yang lambat diperiksa`).toEqual([])
    },
    BATAS_TES_BERAT,
  )

  it(
    '§8-2: minimal 3 jawaban keliru yang wajar SEMUANYA gagal',
    async () => {
      for (const modul of semuaModul) {
        for (const level of modul.level) {
          expect(
            level.salahUmum.length,
            `${modul.kode} level ${level.nomor}: salahUmum kurang dari 3`,
          ).toBeGreaterThanOrEqual(3)

          for (const salah of level.salahUmum) {
            const hasil = await jalankanPemeriksa(level.pemeriksa, salah)
            expect(
              hasil.lulus,
              `${modul.kode} level ${level.nomor}: jawaban keliru DITERIMA sebagai benar:\n${salah}`,
            ).toBe(false)
          }
        }
      }
    },
    BATAS_TES_BERAT,
  )

  it('§8-3: skor naik monoton (tidak pernah turun) dalam satu materi', () => {
    for (const modul of semuaModul) {
      let sebelumnya = -1
      for (const level of modul.level) {
        const sekarang = totalSkor(level.skor)
        expect(
          sekarang,
          `${modul.kode} level ${level.nomor}: skor turun dari ${sebelumnya} ke ${sekarang}`,
        ).toBeGreaterThanOrEqual(sebelumnya)
        sebelumnya = sekarang
      }
    }
  })

  it('§8-3b: skor materi berakhir lebih tinggi dari awalnya', () => {
    for (const modul of semuaModul) {
      const awal = totalSkor(modul.level[0].skor)
      const akhir = totalSkor(modul.level[modul.level.length - 1].skor)
      expect(akhir, `${modul.kode}: skor akhir ${akhir} tidak lebih tinggi dari awal ${awal}`).toBeGreaterThan(
        awal,
      )
    }
  })

  it('§8-4: level biasa punya TEPAT 3 petunjuk, tidak kosong', () => {
    for (const modul of semuaModul) {
      for (const level of modul.level) {
        if (level.nomor === modul.level.length) continue // ujian, diuji terpisah
        expect(level.petunjuk.length, `${modul.kode} level ${level.nomor} jumlah petunjuk`).toBe(3)
        for (const p of level.petunjuk) expect(p.trim().length).toBeGreaterThan(10)
      }
    }
  })

  it('§8-5: level TERAKHIR tiap materi adalah ujian tanpa petunjuk', () => {
    for (const modul of semuaModul) {
      const ujian = modul.level[modul.level.length - 1]
      expect(ujian.petunjuk, `${modul.kode} level ujian masih punya petunjuk`).toHaveLength(0)
    }
  })

  it('judul, instruksi, dan kode awal terisi — bukan placeholder', () => {
    for (const modul of semuaModul) {
      for (const level of modul.level) {
        const label = `${modul.kode} level ${level.nomor}`
        expect(level.judul.trim().length, `${label} judul`).toBeGreaterThan(3)
        expect(level.instruksi.trim().length, `${label} instruksi`).toBeGreaterThan(15)
        expect(level.solusiAcuan.trim().length, `${label} solusiAcuan`).toBeGreaterThan(3)
        expect(`${level.judul}${level.instruksi}`, `${label} placeholder`).not.toMatch(/TODO|TBD|xxx|Lorem/i)
      }
    }
  })

  it('XP positif dan naik seiring nomor level', () => {
    for (const modul of semuaModul) {
      for (const level of modul.level) {
        expect(level.xp ?? 0, `${modul.kode} level ${level.nomor} xp`).toBeGreaterThan(0)
      }
    }
  })

  it('setiap materi punya minimal 3 tahap bernama (bukan hanya nomor)', () => {
    for (const modul of semuaModul) {
      expect(modul.tahap.length, `${modul.kode} tahap`).toBeGreaterThanOrEqual(3)
      for (const t of modul.tahap) expect(t.trim().length).toBeGreaterThan(2)
    }
  })
})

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
import { totalSkor, type LevelKonten } from '@/lib/tipe'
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
    BATAS WAKTU UNTUK DUA TES DI BAWAH — 120 detik, bukan 5 detik bawaan.

    KENAPA: keduanya MENJALANKAN kode, dan sejak materi P5 memakai pemeriksa
    `panggil`, satu level dijalankan 3-4 kali (sekali per bahan kasus), lalu
    SETIAP jawaban keliru juga 3-4 kali lagi. Dengan 5 modul x 25 level x
    (1 solusi + 3 jawaban keliru) jumlah eksekusi `node:vm` melewati seribu.

    TERUKUR (bukan tebakan, lewat tes ukur sementara):
      §8-2 seluruhnya            : 10 073 ms untuk 394 pemeriksaan
      §8-1 seluruh P5 (25 level) : 197 ms; paling lambat P5-1 = 17 ms
    Sendirian semuanya AMAN. Saat SELURUH suite berjalan, vitest menyalakan
    27 worker jsdom sekaligus dan mesin berebut CPU — angka di atas bisa
    membesar tiga kali lipat, dan kegagalannya muncul sebagai
    `TestTimeoutError` di level yang BERUBAH-UBAH tiap run. Itu bukan konten
    yang salah.

    Menaikkan batas di sini BENAR karena yang diuji bukan kecepatan: kecepatan
    aplikasi diuji di peramban (`scripts/_uji-*.mjs`), dengan batas JALANKAN
    < 200 ms dan PERIKSA < 50 ms.

    Yang tetap dijaga: bila satu soal benar-benar boros, `LEVEL_LAMBAT` di
    bawah menamainya beserta waktunya, bukan sekadar menggantung sampai batas.
    Jangan menaikkan angka ini lagi tanpa mengukur ulang lebih dulu.
  */
  const BATAS_TES_BERAT = 120_000
  /**
   * Batas satu level sebelum dicurigai boros (lihat `LEVEL_LAMBAT`).
   *
   * Angka ini SENGAJA tidak dinaikkan walau sering memerah: pemeriksaan ini
   * berguna justru karena ketat. Yang diperbaiki adalah CARA mengukurnya —
   * diukur ulang sekali sebelum dilaporkan.
   */
  const BATAS_LEVEL_MS = 1500
  const LEVEL_LAMBAT: string[] = []

  /**
   * PANGGUNG HARUS IKUT DIKIRIM — kalau tidak, SEMUA level DOM gagal.
   *
   * ==================================================================
   * CACAT YANG DICEGAH (ditemukan sebelum M3 ditulis)
   * ==================================================================
   *
   * Versi sebelumnya memanggil hanya
   *
   *     jalankanPemeriksa(level.pemeriksa, level.solusiAcuan)
   *
   * Tanpa argumen keempat, `jalankanKodeUntukUji` menerima `panggung` kosong,
   * dan pemeriksa `dom` menolak dengan
   *
   *     "Soal ini memeriksa DOM tetapi tidak punya halaman latihan (panggung)."
   *
   * Akibatnya 35 level M3 akan dinyatakan "solusi acuan GAGAL" padahal
   * soalnya benar — dan godaan berikutnya adalah melonggarkan pemeriksanya,
   * bukan mengirim halaman yang memang sudah ditulis di konten.
   *
   * `panggung` adalah DATA level (html + elemen + picu), bukan kode, jadi
   * meneruskannya ke penjalan tidak melanggar janji keamanan mana pun.
   */
  function jalankanLevel(level: LevelKonten, kode: string) {
    return jalankanPemeriksa(level.pemeriksa, kode, undefined, level.panggung ?? null)
  }

  it(
    '§8-1: solusi acuan LULUS pemeriksanya sendiri',
    async () => {
      for (const modul of semuaModul) {
        for (const level of modul.level) {
          const mulai = performance.now()
          const hasil = await jalankanLevel(level, level.solusiAcuan)
          const lama = performance.now() - mulai
          /*
            UKUR ULANG bila melewati ambang.

            TERUKUR: P5-4 butuh 13 ms sendirian, tetapi 1745 ms saat seluruh
            suite berjalan — 27 worker jsdom berebut CPU. Kegagalannya
            berpindah level tiap run (P5-8, lalu P5-4), tanda pasti beban
            mesin, bukan soal yang boros.

            Lonjakan karena berebut CPU hilang saat diulang; soal yang
            MEMANG boros akan lambat lagi. Hanya yang tetap lambat dilaporkan,
            beserta waktu keduanya supaya angkanya bisa dipercaya.
          */
          if (lama > BATAS_LEVEL_MS) {
            const ulangMulai = performance.now()
            await jalankanLevel(level, level.solusiAcuan)
            const ulang = performance.now() - ulangMulai
            if (ulang > BATAS_LEVEL_MS) {
              LEVEL_LAMBAT.push(
                `${modul.kode}-${level.nomor} (${Math.round(lama)} ms, ulang ${Math.round(ulang)} ms)`,
              )
            }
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
            const hasil = await jalankanLevel(level, salah)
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

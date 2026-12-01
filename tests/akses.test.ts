import { describe, it, expect } from 'vitest'

import { levelTerbuka, levelTerbukaMaksimal, pesanTerkunci } from '@/lib/akses'

/**
 * MENGUNCI ATURAN "TIDAK ADA LOMPAT LEVEL".
 *
 * Sebelum berkas ini ada, aturan tersebut hanya berupa KOMENTAR di
 * `PetaLevel.tsx`. Komentar tidak bisa ditegakkan: siapa pun yang menulis ulang
 * peta level akan menebak sendiri apakah Level 17 boleh dibuka langsung.
 *
 * Kalau lompat level diizinkan, kerusakannya bukan tampilan: XP di `/profil`
 * dan grafik progres per materi menjadi tidak berarti, karena pemain bisa
 * menyelesaikan ujian materi tanpa pernah membuka satu level pun sebelumnya.
 */

const belumAda = { selesai: [] as number[] }

describe('levelTerbuka — pintu masuk selalu ada', () => {
  it('Level 1 selalu terbuka, bahkan tanpa progres sama sekali', () => {
    /*
      Pemain baru tidak punya progres apa pun. Kalau Level 1 pun terkunci,
      tidak ada satu pun level yang bisa dimainkan — aplikasi mati total.
    */
    expect(levelTerbuka(1, belumAda)).toBe(true)
  })

  it('level 2 terkunci sebelum level 1 selesai', () => {
    expect(levelTerbuka(2, belumAda)).toBe(false)
  })

  it('level terbuka HANYA bila level tepat sebelumya selesai', () => {
    const progres = { selesai: [1, 2, 3] }
    expect(levelTerbuka(2, progres)).toBe(true)
    expect(levelTerbuka(3, progres)).toBe(true)
    expect(levelTerbuka(4, progres)).toBe(true)
    // Level 5 belum, karena level 4 belum selesai.
    expect(levelTerbuka(5, progres)).toBe(false)
    // Melompat jauh tetap tertutup.
    expect(levelTerbuka(17, progres)).toBe(false)
  })

  it('menyelesaikan level 1 membuka level 2, bukan level 3', () => {
    const progres = { selesai: [1] }
    expect(levelTerbuka(2, progres)).toBe(true)
    expect(levelTerbuka(3, progres)).toBe(false)
  })

  it('nomor yang tidak masuk akal selalu tertutup', () => {
    expect(levelTerbuka(0, belumAda)).toBe(false)
    expect(levelTerbuka(-3, belumAda)).toBe(false)
    expect(levelTerbuka(NaN, belumAda)).toBe(false)
  })

  it('urutan penyelesaian tidak penting', () => {
    /*
      Progres dari penyimpanan bisa tidak berurutan (pemain mengulang level
      lama). Yang menentukan hanya "nomor sebelumnya ada atau tidak".
    */
    expect(levelTerbuka(3, { selesai: [3, 1, 2] })).toBe(true)
  })

  it('mengulang level lama TIDAK mencabut akses level sesudahnya', () => {
    /*
      KENAPA INI DIUJI: cara yang salah adalah membandingkan WAKTU
      penyelesaian. Pemain yang mengulang Level 1 sesudah Level 4 akan terlihat
      "menyelesaikan level 2 lebih dulu", dan aksesnya dicabut. Itu akan
      dilaporkan sebagai bug yang membingungkan.
    */
    const progres = { selesai: [1, 2, 3, 4] }
    expect(levelTerbuka(5, progres)).toBe(true)
    // Mengulang level 1 tidak mengubah apa pun.
    expect(levelTerbuka(5, { selesai: [1, 2, 3, 4, 1] })).toBe(true)
  })
})

/**
 * ==========================================================================
 * LEVEL YANG SUDAH DISELESAIKAN TIDAK BOLEH TERKUNCI
 * ==========================================================================
 *
 * BUG YANG DICEGAH (dilaporkan pemilik, bukan ditemukan di tes):
 *
 *   "bug level terkunci padahal sudah diselesaikan"
 *
 * Versi lama `levelTerbuka` hanya bertanya "apakah level SEBELUMNYA selesai".
 * Akibatnya, level yang SUDAH selesai pun bisa terkunci bila ada celah di
 * data — dan celah itu bukan kemungkinan teoretis:
 *
 *   - progres yang dimuat dari akun bisa tidak lengkap,
 *   - data lama dari versi aplikasi sebelumnya,
 *   - atau pemain menyelesaikan level lewat jalur yang tidak berurutan.
 *
 * Yang paling menyesakkan: pemain TIDAK BISA MENGULANG level yang sudah ia
 * lulus. Dia harus menyelesaikan level yang lebih rendah dulu — padahal itu
 * bukan aturan aplikasi ini, dan tidak pernah dijanjikan.
 *
 * Aturan "tidak ada lompat level" (D1) berarti: level BARU hanya terbuka
 * setelah level sebelumnya selesai. Ia TIDAK berarti level yang sudah lulus
 * boleh dicabut kembali.
 */
describe('levelTerbuka — level yang sudah selesai selalu bisa dibuka', () => {
  it('level yang tercatat selesai tetap terbuka meski ada celah di bawahnya', () => {
    /*
      Data dengan celah: level 3 tercatat selesai, tetapi level 2 tidak.
      Membuka level 3 untuk MENGULANG harus tetap mungkin — pemain berhak
      mengulang yang sudah ia lulus.
    */
    expect(levelTerbuka(3, { selesai: [3] })).toBe(true)
    expect(levelTerbuka(7, { selesai: [7] })).toBe(true)
  })

  it('level terakhir materi tetap terbuka untuk diulang', () => {
    expect(levelTerbuka(25, { selesai: [25] })).toBe(true)
  })

  it('aturan tidak ada lompat level TETAP berlaku untuk level baru', () => {
    /*
      Pagar yang sama, dari sisi yang berlawanan: memperbaiki bug di atas
      TIDAK BOLEH membuka semua level. Level 4 belum selesai dan level 3 juga
      belum selesai → tetap terkunci.
    */
    expect(levelTerbuka(4, { selesai: [1, 2] })).toBe(false)
    expect(levelTerbuka(17, { selesai: [1, 2, 3] })).toBe(false)
  })
})

describe('levelTerbukaMaksimal — sampai level berapa pemain boleh', () => {
  it('tanpa progres sama sekali, hanya Level 1', () => {
    expect(levelTerbukaMaksimal(belumAda, 25)).toBe(1)
  })

  it('naik satu langkah setiap level selesai berurutan', () => {
    expect(levelTerbukaMaksimal({ selesai: [1] }, 25)).toBe(2)
    expect(levelTerbukaMaksimal({ selesai: [1, 2, 3] }, 25)).toBe(4)
    expect(levelTerbukaMaksimal({ selesai: [1, 2, 3, 4] }, 25)).toBe(5)
  })

  it('berhenti di celah pertama', () => {
    /*
      Pemain dengan level 1, 2, dan 5 selesai (data lama) tetap hanya boleh
      sampai level 3: level 3 belum selesai, jadi level 4 terkunci.
    */
    expect(levelTerbukaMaksimal({ selesai: [1, 2, 5] }, 25)).toBe(3)
  })

  it('tidak pernah melewati jumlah level materi', () => {
    const semua = { selesai: Array.from({ length: 30 }, (_, i) => i + 1) }
    expect(levelTerbukaMaksimal(semua, 25)).toBe(25)
  })

  it('materi yang sudah tamat tetap menunjuk level terakhir', () => {
    const tamat = { selesai: Array.from({ length: 25 }, (_, i) => i + 1) }
    expect(levelTerbukaMaksimal(tamat, 25)).toBe(25)
  })
})

describe('pesanTerkunci — memberi langkah berikutnya, bukan hanya penolakan', () => {
  it('menyebut level yang harus diselesaikan lebih dulu', () => {
    /*
      "Level ini terkunci" saja membuat pemain menebak apakah aplikasinya
      rusak. Menyebut nomornya memberi satu langkah yang jelas.
    */
    const pesan = pesanTerkunci(5)
    expect(pesan).toContain('Level 4')
    expect(pesan).toContain('Level 5')
    // Bahasa Indonesia, memanggil pemain "kamu".
    expect(pesan).toMatch(/kamu|ya/i)
  })
})

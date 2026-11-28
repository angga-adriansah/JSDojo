/*
 * PEMERIKSA `panggil` — mesin materi Fungsi (P5).
 *
 * ==================================================================
 * KENAPA PEMERIKSA BARU INI HARUS ADA
 * ==================================================================
 *
 * P5 adalah materi PERTAMA yang kodenya tidak melakukan apa pun saat dijalankan.
 * Yang diminta pemain hanya ini:
 *
 *     function luasPersegi(sisi) {
 *       return sisi * sisi
 *     }
 *
 * Dijalankan apa adanya, kode itu mencetak KOSONG dan tidak membuat variabel.
 * Pemeriksa lama gagal untuk soal seperti ini:
 *
 *   - `console` → pemain tidak diminta mencetak; solusi benar terlihat kosong
 *   - `nilai`   → `JSON.stringify(function(){})` menghasilkan `undefined`,
 *                 jadi sandbox selalu melapor "variabel tidak ditemukan"
 *   - `jalan`   → menjalankan kode, tetapi tidak pernah MEMANGGIL fungsinya
 *
 * Tanpa pemeriksa ini, pemain yang menulis fungsi BENAR ditolak, dan yang
 * menulis `console.log(25)` justru lulus — kebalikan dari yang diajarkan.
 *
 * ==================================================================
 * DUA HAL YANG WAJIB DIBUKTIKAN BERKAS INI
 * ==================================================================
 *
 * 1. FUNGSI YANG BENAR DITERIMA. Kalau tidak, seluruh materi P5 tidak bisa
 *    dimainkan.
 * 2. FUNGSI YANG MENGABAIKAN PARAMETER DITOLAK. Ini inti materi: `return 5 * 5`
 *    harus gagal, dan satu-satunya cara membongkarnya adalah memanggil fungsi
 *    itu dengan bahan LAIN. Tes di bawah memakai tiga kasus, sama seperti yang
 *    diwajibkan rancangan.
 */
import { describe, expect, it } from 'vitest'

import { jalankanKodeUntukUji } from '@/lib/jalankan-uji'
import { fungsiDipanggil, namaVariabelDiperiksa, type Pemeriksa } from '@/lib/periksa'

/** Soal khas P5: satu parameter, hasilnya angka. */
const luasPersegi: Pemeriksa = {
  tipe: 'panggil',
  fungsi: 'luasPersegi',
  kasus: [
    { argumen: [5], harap: { tipe: 'nilai', nama: '__hasil', harapan: 25 } },
    { argumen: [3], harap: { tipe: 'nilai', nama: '__hasil', harapan: 9 } },
    { argumen: [1], harap: { tipe: 'nilai', nama: '__hasil', harapan: 1 } },
  ],
}

describe('panggil — fungsi yang benar diterima', () => {
  it('menerima deklarasi function biasa', async () => {
    const hasil = await jalankanKodeUntukUji(
      luasPersegi,
      'function luasPersegi(sisi) {\n  return sisi * sisi\n}\n',
    )
    expect(hasil.lulus).toBe(true)
  })

  it('menerima arrow function', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'const luasPersegi = (sisi) => sisi * sisi\n')
    expect(hasil.lulus).toBe(true)
  })

  it('menerima arrow function satu parameter tanpa kurung', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'const luasPersegi = sisi => sisi * sisi\n')
    expect(hasil.lulus).toBe(true)
  })
})

describe('panggil — fungsi yang mengabaikan parameter DITOLAK', () => {
  /*
    INI TES INTI MATERI P5.

    Ketiga jawaban di bawah terlihat benar kalau fungsinya hanya diuji dengan
    satu bahan. Karena itu `kasus` wajib lebih dari satu, dan tes ini ada untuk
    membuktikan bahwa permintaan itu benar-benar ditegakkan mesinnya.
  */
  it('menolak parameter yang tidak dipakai sama sekali', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'function luasPersegi(sisi) {\n  return 25\n}\n')
    expect(hasil.lulus).toBe(false)
  })

  it('menolak nilai yang ditulis mati dari bahan pertama', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'function luasPersegi(sisi) {\n  return 5 * 5\n}\n')
    expect(hasil.lulus).toBe(false)
  })

  it('menolak fungsi yang lupa mengembalikan nilai', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'function luasPersegi(sisi) {\n  sisi * sisi\n}\n')
    expect(hasil.lulus).toBe(false)
  })

  it('menolak kode yang hanya mencetak hasilnya', async () => {
    // `console.log(25)` adalah jawaban yang dulu LOLOS kalau pemeriksanya
    // `console`. Dengan `panggil`, tidak ada fungsi yang bisa dipanggil.
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'console.log(25)\n')
    expect(hasil.lulus).toBe(false)
  })
})

describe('panggil — pesan kegagalan bisa ditindaklanjuti pemain', () => {
  it('menyebut bahan kasus mana yang belum benar', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'function luasPersegi(sisi) {\n  return 25\n}\n')
    expect(hasil.pesan).toMatch(/bahannya/)
  })

  it('menyebut nama fungsinya bila fungsinya tidak ada', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'let x = 5\n')
    expect(hasil.pesan).toContain('luasPersegi')
  })

  /*
    NAMA VARIABEL INTERNAL SANDBOX TIDAK BOLEH BOCOR KE PEMAIN.

    Sandbox menyimpan nilai kembalian fungsi ke `__hasil` supaya pemeriksa
    `nilai` bisa membacanya. Pemain tidak pernah menulis nama itu, dan ia tidak
    muncul di soal mana pun.

    CACAT YANG PERNAH TERJADI (terlihat saat memainkan level di peramban):
      "Kalau bahannya 0 — Variabel __hasil seharusnya 0, tetapi isinya 12."
    Pemain disuruh memeriksa variabel yang tidak pernah ia buat. Tes Node tidak
    menangkapnya karena yang diperiksa hanya `lulus`, bukan kalimatnya.
  */
  it('TIDAK menyebut __hasil di pesan kegagalan', async () => {
    const hasil = await jalankanKodeUntukUji(luasPersegi, 'function luasPersegi(sisi) {\n  return 25\n}\n')
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).not.toContain('__hasil')
    // Kalimatnya harus terbaca wajar, bukan nama variabel yang ditukar frasa.
    expect(hasil.pesan).toContain('Nilai kembalian fungsinya')
    expect(hasil.pesan).not.toContain('Variabel "Nilai')
  })

  /*
    FUNGSI TANPA PARAMETER TIDAK PUNYA "BAHAN".

    Dulu kalimatnya berbunyi "Kalau bahannya  — ..." dengan celah kosong di
    tengah, karena `argumen` kosong digabung menjadi teks kosong.
  */
  it('tidak menyisakan celah "bahannya" untuk fungsi tanpa parameter', async () => {
    const tanpaParam: Pemeriksa = {
      tipe: 'panggil',
      fungsi: 'sapa',
      kasus: [
        {
          argumen: [],
          harap: { tipe: 'banyak', semua: [{ tipe: 'nilai', nama: '__hasil', harapan: 'halo' }] },
        },
      ],
    }
    const hasil = await jalankanKodeUntukUji(tanpaParam, 'function sapa() {\n  return "hai"\n}\n')
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).not.toMatch(/bahannya\s+—/)
  })
})

describe('panggil — dua parameter', () => {
  const tambah: Pemeriksa = {
    tipe: 'panggil',
    fungsi: 'tambah',
    kasus: [
      { argumen: [2, 3], harap: { tipe: 'nilai', nama: '__hasil', harapan: 5 } },
      { argumen: [10, 1], harap: { tipe: 'nilai', nama: '__hasil', harapan: 11 } },
      { argumen: [-4, 4], harap: { tipe: 'nilai', nama: '__hasil', harapan: 0 } },
    ],
  }

  it('menerima fungsi dua parameter yang benar', async () => {
    const hasil = await jalankanKodeUntukUji(tambah, 'function tambah(a, b) {\n  return a + b\n}\n')
    expect(hasil.lulus).toBe(true)
  })

  it('menolak fungsi yang menukar urutan parameter', async () => {
    // `a - b` menghasilkan angka yang berbeda untuk setiap kasus, jadi ia gagal
    // bukan karena "kebetulan sama", melainkan karena memang salah.
    const hasil = await jalankanKodeUntukUji(tambah, 'function tambah(a, b) {\n  return a - b\n}\n')
    expect(hasil.lulus).toBe(false)
  })
})

describe('panggil — hasil berupa teks', () => {
  const sapa: Pemeriksa = {
    tipe: 'panggil',
    fungsi: 'sapa',
    kasus: [
      { argumen: ['Budi'], harap: { tipe: 'nilai', nama: '__hasil', harapan: 'Halo Budi' } },
      { argumen: ['Sari'], harap: { tipe: 'nilai', nama: '__hasil', harapan: 'Halo Sari' } },
      { argumen: [''], harap: { tipe: 'nilai', nama: '__hasil', harapan: 'Halo ' } },
    ],
  }

  it('menerima fungsi yang mengembalikan teks', async () => {
    const hasil = await jalankanKodeUntukUji(
      sapa,
      'function sapa(nama) {\n  return "Halo " + nama\n}\n',
    )
    expect(hasil.lulus).toBe(true)
  })

  it('menolak teks yang ditulis mati', async () => {
    const hasil = await jalankanKodeUntukUji(sapa, 'function sapa(nama) {\n  return "Halo Budi"\n}\n')
    expect(hasil.lulus).toBe(false)
  })
})

describe('panggil — fungsi yang memakai fungsi lain', () => {
  const keliling: Pemeriksa = {
    tipe: 'panggil',
    fungsi: 'kelilingPersegi',
    kasus: [
      { argumen: [2], harap: { tipe: 'nilai', nama: '__hasil', harapan: 8 } },
      { argumen: [5], harap: { tipe: 'nilai', nama: '__hasil', harapan: 20 } },
      { argumen: [1], harap: { tipe: 'nilai', nama: '__hasil', harapan: 4 } },
    ],
  }

  it('menerima rantai dua fungsi', async () => {
    const kode = [
      'function luasPersegi(sisi) {',
      '  return sisi * sisi',
      '}',
      'function kelilingPersegi(sisi) {',
      '  return 4 * sisi',
      '}',
    ].join('\n')
    const hasil = await jalankanKodeUntukUji(keliling, kode)
    expect(hasil.lulus).toBe(true)
  })
})

describe('panggil — daftar variabel yang diambil sandbox', () => {
  it('TIDAK memasukkan nama fungsinya sendiri', () => {
    /*
      Yang diambil sandbox adalah NAMA FUNGSI, ditangani jalur `panggil` sendiri.
      Kalau nama fungsi dimasukkan ke daftar variabel, sandbox akan mencoba
      JSON.stringify(fungsi) yang hasilnya undefined, lalu melaporkan
      "variabel tidak ditemukan" padahal fungsinya ada.
    */
    expect(namaVariabelDiperiksa(luasPersegi)).toEqual([])
  })

  /*
    CACAT YANG PERNAH TERJADI — dan tes ini adalah penjaganya.

    Dulu fungsi ini mengembalikan `[]` untuk SEMUA `panggil`, dan tes lama justru
    MENGUNCI perilaku itu (`toEqual([])`) sehingga cacatnya lolos.

    Akibatnya di peramban: level yang meminta pemain MENYIMPAN hasil fungsi ke
    variabel selalu gagal. P5-13 meminta

        let menit = konversiMenit(3)
        let sisaMenit = menit - 45

    dengan pemeriksa yang memeriksa `menit` dan `sisaMenit`. Kodenya benar dan
    variabelnya ADA, tetapi sandbox tidak pernah mengambilnya, sehingga balon
    berkata "Variabel menit tidak ditemukan". 418 tes Node lulus semua karena
    tidak ada satu pun yang memeriksa daftar ini untuk variabel pemain.
  */
  it('mengambil variabel pemain yang diperiksa di dalam kasus', () => {
    const simpanHasil: Pemeriksa = {
      tipe: 'panggil',
      fungsi: 'konversiMenit',
      kasus: [
        {
          argumen: [3],
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'nilai', nama: '__hasil', harapan: 180 },
              { tipe: 'nilai', nama: 'menit', harapan: 180 },
              { tipe: 'nilai', nama: 'sisaMenit', harapan: 135 },
            ],
          },
        },
      ],
    }

    const diambil = namaVariabelDiperiksa(simpanHasil)
    expect(diambil).toContain('menit')
    expect(diambil).toContain('sisaMenit')
    // Nama fungsi dan artefak sandbox tidak boleh ikut.
    expect(diambil).not.toContain('konversiMenit')
    expect(diambil).not.toContain('__hasil')
  })

  it('tidak menggandakan nama yang muncul di beberapa kasus', () => {
    const dua: Pemeriksa = {
      tipe: 'panggil',
      fungsi: 'kali',
      kasus: [
        { argumen: [2], harap: { tipe: 'nilai', nama: 'hasil', harapan: 4 } },
        { argumen: [3], harap: { tipe: 'nilai', nama: 'hasil', harapan: 6 } },
      ],
    }
    expect(namaVariabelDiperiksa(dua)).toEqual(['hasil'])
  })

  /*
    UJUNG KE UJUNG: kode yang menyimpan hasil fungsi ke variabel harus LULUS.
    Ini meniru P5-13 persis, karena tes daftar saja tidak membuktikan nilainya
    benar-benar sampai ke pemeriksa.
  */
  it('menerima kode yang menyimpan hasil fungsi ke variabel pemain', async () => {
    const pemeriksa: Pemeriksa = {
      tipe: 'panggil',
      fungsi: 'konversiMenit',
      kasus: [
        {
          argumen: [3],
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'nilai', nama: '__hasil', harapan: 180 },
              { tipe: 'nilai', nama: 'menit', harapan: 180 },
              { tipe: 'nilai', nama: 'sisaMenit', harapan: 135 },
            ],
          },
        },
      ],
    }

    const kode =
      'function konversiMenit(jam) {\n  return jam * 60\n}\n\nlet menit = konversiMenit(3)\nlet sisaMenit = menit - 45\n'
    const hasil = await jalankanKodeUntukUji(pemeriksa, kode)
    expect(hasil.pesan).toBeUndefined()
    expect(hasil.lulus).toBe(true)
  })

  it('fungsiDipanggil mengembalikan nama dan kasusnya', () => {
    expect(fungsiDipanggil(luasPersegi)).toEqual({
      fungsi: 'luasPersegi',
      kasus: luasPersegi.tipe === 'panggil' ? luasPersegi.kasus : [],
    })
  })

  it('fungsiDipanggil mengembalikan null untuk pemeriksa lain', () => {
    expect(fungsiDipanggil({ tipe: 'nilai', nama: 'x', harapan: 1 })).toBeNull()
  })
})

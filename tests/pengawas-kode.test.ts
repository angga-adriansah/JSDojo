/*
 * TES PENGAWAS KODE REALTIME.
 *
 * Permintaan pemilik: asisten "memeriksa kode realtime yang ditulis oleh user
 * dan memberikan pesan sesuai kondisi".
 *
 * Dua jenis kesalahan yang harus dicegah, keduanya merusak pengalaman belajar:
 *
 *   A. TIDAK MENDETEKSI — pemain menulis kode yang pasti gagal, asisten diam.
 *      Pemain lalu menekan JALANKAN, mendapat galat, dan tidak tahu kenapa.
 *
 *   B. MENDETEKSI HAL YANG BENAR — ini lebih buruk. Asisten menegur kode yang
 *      sah membuat pemain membetulkan sesuatu yang sudah betul. Contoh nyata
 *      yang dikunci di sini: `console.log("(halo")` — kurung di dalam teks
 *      BUKAN kurung yang belum ditutup.
 */
import { describe, expect, it } from 'vitest'

import { periksaKodeRealtime } from '@/lib/pengawas-kode'
import type { LevelKonten } from '@/lib/tipe'

const level = (lebih: Partial<LevelKonten> = {}): LevelKonten => ({
  nomor: 3,
  judul: 'Angka tanpa tanda kutip',
  instruksi: 'Buat variabel bernama umur yang berisi ANGKA 17.',
  kodeAwal: '\n',
  solusiAcuan: 'let umur = 17\n',
  pemeriksa: { tipe: 'nilai', nama: 'umur', harapan: 17 },
  skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 0 },
  petunjuk: [],
  salahUmum: [],
  ...lebih,
})

describe('periksaKodeRealtime — mendeteksi kesalahan nyata', () => {
  it('menegur kurung yang belum ditutup', () => {
    const t = periksaKodeRealtime('console.log("halo"', level())
    expect(t?.tingkat).toBe('galat')
    expect(t?.pesan).toContain('Kurung')
  })

  it('menegur tanda kutip yang belum ditutup', () => {
    const t = periksaKodeRealtime('let nama = "Budi', level())
    expect(t?.tingkat).toBe('galat')
    expect(t?.pesan).toContain('kutip')
  })

  it('menegur salah ketik console', () => {
    const t = periksaKodeRealtime('cosole.log("halo")', level())
    expect(t?.tingkat).toBe('galat')
    expect(t?.pesan).toContain('console.log')
  })

  it('menegur variabel yang belum dibuat', () => {
    const t = periksaKodeRealtime('console.log(umur)', level())
    expect(t?.tingkat).toBe('galat')
    expect(t?.pesan).toContain('umur')
    expect(t?.pesan).toContain('belum pernah kamu buat')
  })

  it('menegur let yang ditulis dua kali', () => {
    const t = periksaKodeRealtime('let skor = 10\nlet skor = 25', level())
    expect(t?.tingkat).toBe('galat')
    expect(t?.pesan).toContain('skor')
    expect(t?.pesan).toContain('sudah kamu buat')
  })

  it('menegur kotak kode kosong', () => {
    const t = periksaKodeRealtime('   \n  ', level())
    expect(t?.pesan).toContain('kosong')
  })

  it('menyebut nomor baris tempat kesalahannya', () => {
    const t = periksaKodeRealtime('let a = 1\nlet b = 2\nconsole.log(a', level())
    expect(t?.baris).toBe(3)
  })
})

describe('periksaKodeRealtime — TIDAK menegur kode yang benar', () => {
  it('diam untuk jawaban acuan yang benar', () => {
    expect(periksaKodeRealtime('let umur = 17', level())).toBeNull()
  })

  it('diam untuk kurung DI DALAM teks', () => {
    // Ini kode yang sah. Menegurnya membuat pemain "membetulkan" hal yang benar.
    expect(periksaKodeRealtime('console.log("(halo")', level())).toBeNull()
  })

  it('diam untuk kurung tutup di dalam teks', () => {
    expect(periksaKodeRealtime('console.log("a) b")', level())).toBeNull()
  })

  it('diam untuk kutip di dalam teks yang di-escape', () => {
    expect(periksaKodeRealtime('console.log("dia bilang \\"hai\\"")', level())).toBeNull()
  })

  it('diam untuk variabel yang diberikan level di kode awal', () => {
    // Level 5 memberi `let judul = "Belajar JS"`. Memakai `judul` tanpa
    // menulis let-nya adalah hal BENAR — asisten tidak boleh menegur.
    const lv = level({ kodeAwal: 'let judul = "Belajar JS"\n' })
    expect(periksaKodeRealtime('console.log(judul)', lv)).toBeNull()
  })

  /*
    REGRESI — CACAT YANG HANYA MUNCUL DI P3.

    Materi percabangan menyiapkan variabelnya lewat `pemeriksa.jalan[].dengan`,
    dan `kodeAwal`-nya sengaja kosong (hanya komentar pengingat). Sebelum
    diperbaiki, asisten menegur:

      "Variabel 'umur' belum pernah kamu buat."

    tepat pada jawaban yang BENAR, dan galat itu muncul SEBELUM sandbox
    dijalankan sehingga pemain tidak bisa melewatinya. Semua 357 tes lulus saat
    itu; yang menemukannya adalah memainkan level di peramban.
  */
  it('diam untuk variabel yang disuntikkan soal lewat pemeriksa jalan', () => {
    const lv = level({
      kodeAwal: '// Variabel soal sudah disiapkan.\n',
      pemeriksa: {
        tipe: 'jalan',
        jalan: [
          { dengan: { umur: 20 }, harap: { tipe: 'console', urutan: ['boleh masuk'] } },
          { dengan: { umur: 15 }, harap: { tipe: 'console', urutan: [] } },
        ],
      },
    })
    const temuan = periksaKodeRealtime('if (umur >= 17) {\n  console.log("boleh masuk")\n}', lv)
    expect(temuan).toBeNull()
  })

  it('tetap menegur variabel yang MEMANG tidak disiapkan soal jalan', () => {
    // Pagar sisi lain: perbaikan di atas tidak boleh mematikan pemeriksaan.
    const lv = level({
      pemeriksa: {
        tipe: 'jalan',
        jalan: [{ dengan: { umur: 20 }, harap: { tipe: 'console', urutan: [] } }],
      },
    })
    const temuan = periksaKodeRealtime('console.log(nilaiUjian)', lv)
    expect(temuan?.pesan).toContain('nilaiUjian')
  })

  it('variabel yang diminta pemeriksa `nilai` TETAP harus dibuat pemain', () => {
    // `nilai` adalah variabel HASIL yang diperiksa, bukan yang disiapkan soal.
    // Kalau ikut dianggap tersedia, asisten berhenti menegur kesalahan nyata.
    const lv = level({
      pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 10 },
    })
    const temuan = periksaKodeRealtime('console.log(hasil)', lv)
    expect(temuan?.pesan).toContain('hasil')
  })

  it('diam untuk properti object seperti siswa.nama', () => {
    expect(periksaKodeRealtime('let siswa = { nama: "Rina" }\nconsole.log(siswa.nama)', level())).toBeNull()
  })

  it('diam untuk kode yang memakai kurung seimbang berlapis', () => {
    expect(periksaKodeRealtime('let r = (80 + 90 + 70) / 3\nconsole.log(r)', level())).toBeNull()
  })

  it('diam untuk komentar', () => {
    // Teks di dalam komentar bukan kode, jadi kurung & kutip di sana tidak
    // boleh memicu peringatan.
    expect(periksaKodeRealtime('// jangan lupa ( dan " ini\nlet umur = 17', level())).toBeNull()
  })

  /*
    REGRESI — CACAT YANG HANYA MUNCUL DI P5 (materi Fungsi).

    P5 mengajarkan MEMBUAT fungsi. Asisten menyebut setiap nama yang bukan kata
    kunci sebagai "variabel yang belum dibuat", sehingga jawaban yang BENAR
    ditegur dua kali sekaligus: nama fungsinya dan nama parameternya.

    Teguran itu keluar SEBELUM sandbox berjalan, jadi pemain tidak punya cara
    melewatinya — bentuk cacat yang sama dengan P3. Tes ini ada supaya
    perbaikannya tidak bisa dihapus tanpa ada yang gagal.
  */
  it('diam untuk fungsi yang dibuat pemain beserta parameternya', () => {
    const lv = level({
      instruksi: 'Buat fungsi luasPersegi dengan satu parameter sisi, kembalikan sisi * sisi.',
      pemeriksa: {
        tipe: 'panggil',
        fungsi: 'luasPersegi',
        kasus: [{ argumen: [5], harap: { tipe: 'nilai', nama: '__hasil', harapan: 25 } }],
      },
    })
    expect(periksaKodeRealtime('function luasPersegi(sisi) {\n  return sisi * sisi\n}', lv)).toBeNull()
  })

  it('diam untuk arrow function beserta parameternya', () => {
    const lv = level({ instruksi: 'Buat fungsi kaliDua dengan satu parameter angka.' })
    expect(periksaKodeRealtime('const kaliDua = (angka) => angka * 2', lv)).toBeNull()
  })

  it('diam untuk arrow function satu parameter tanpa kurung', () => {
    const lv = level({ instruksi: 'Buat fungsi kaliDua dengan satu parameter angka.' })
    expect(periksaKodeRealtime('const kaliDua = angka => angka * 2', lv)).toBeNull()
  })

  it('diam untuk function expression dengan dua parameter', () => {
    const lv = level({ instruksi: 'Buat fungsi tambah dengan dua parameter.' })
    expect(
      periksaKodeRealtime('const tambah = function (a, b) {\n  return a + b\n}', lv),
    ).toBeNull()
  })

  it('tetap menegur variabel asing di dalam fungsi', () => {
    // Pagar sisi lain: perbaikan di atas tidak boleh mematikan pemeriksaan.
    // `pajak` tidak dibuat di mana pun, jadi asisten HARUS menegurnya.
    const lv = level({ instruksi: 'Buat fungsi bayar dengan satu parameter harga.' })
    const temuan = periksaKodeRealtime(
      'function bayar(harga) {\n  return harga + pajak\n}',
      lv,
    )
    expect(temuan?.pesan).toContain('pajak')
  })
})

describe('periksaKodeRealtime — bentuk hasil', () => {
  it('selalu memberi tunda, supaya asisten tidak berbunyi saat mengetik', () => {
    // Asisten yang berbunyi di tengah kata akan dimatikan pemain.
    const t = periksaKodeRealtime('console.log(', level())
    expect(t?.tunda).toBeGreaterThan(500)
  })

  it('selalu memberi kunci stabil, supaya temuan tidak diulang', () => {
    const a = periksaKodeRealtime('cosole.log("x")', level())
    const b = periksaKodeRealtime('cosole.log("y")', level())
    expect(a?.kunci).toBe(b?.kunci)
  })

  it('mengembalikan paling banyak SATU temuan', () => {
    // Kode dengan banyak kesalahan tetap hanya menyebut satu hal — pemain yang
    // menerima lima peringatan sekaligus berhenti membaca.
    const t = periksaKodeRealtime('cosole.log("x\nlet a = (1\nconsole.log(namax)', level())
    expect(t).not.toBeNull()
    expect(typeof t?.pesan).toBe('string')
  })

  it('mengutamakan galat di atas saran', () => {
    const lv = level({ instruksi: 'Bandingkan dengan === ya.' })
    // `==` hanya saran; kutip belum ditutup adalah galat yang lebih mendesak.
    const t = periksaKodeRealtime('let a = 1 == 1\nlet b = "x', lv)
    expect(t?.tingkat).toBe('galat')
  })
})

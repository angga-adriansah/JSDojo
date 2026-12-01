/**
 * PAGAR: PROGRES AKUN HARUS SAMPAI KE PERAMBAN
 * ==========================================================================
 *
 * BUG YANG DICEGAH (laporan pemilik):
 *
 *   "main dan menyelesaikan level pakai akun Google, lalu keluar dan masuk
 *    lagi, progres tidak tersimpan dan harus mengulang dari awal."
 *
 * Yang terjadi sebenarnya: progresnya TERSIMPAN DI DATABASE. `/profil`
 * menampilkannya dengan benar. Yang hilang adalah JALUR membawanya kembali ke
 * `localStorage`, tempat `PetaLevel` dan `HalamanLevel` menentukan level mana
 * yang terbuka.
 *
 * Sebelum perbaikan, hanya ada satu arah — peramban → akun — dan setelah
 * unggah berhasil `localStorage` DIHAPUS. Jadi tepat setelah login:
 *
 *     database    : 8 level selesai
 *     localStorage: kosong
 *     peta        : "0 dari 25 level selesai"
 *     level 2     : "Selesaikan Level 1 dulu"
 *
 * Tes ini mengunci tiga hal sekaligus:
 *   1. `gabungKePeramban` benar-benar mengisi peramban dari data akun,
 *   2. penggabungan bersifat UNION — tidak pernah menghapus data lokal,
 *   3. halaman yang sedang terbuka MENDENGAR perubahan, jadi pemain tidak
 *      perlu memuat ulang manual untuk melihat levelnya terbuka.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { beforeEach, describe, expect, it } from 'vitest'

import {
  EVENT_PROGRES_BERUBAH,
  bacaProgres,
  gabungKePeramban,
  tandaiPemilik,
  type CatatanLevel,
} from '@/lib/progres-browser'

const AKAR = join(__dirname, '..')
const bacaBerkas = (relatif: string) => readFileSync(join(AKAR, relatif), 'utf8')

function catatan(materi: string, nomor: number, tambahan: Partial<CatatanLevel> = {}): CatatanLevel {
  return { materi, nomor, skor: 0, xp: 10, pada: 1_700_000_000_000, ...tambahan }
}

describe('gabungKePeramban — progres akun masuk ke peramban', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('mengisi peramban yang KOSONG dengan 8 level dari akun', () => {
    /*
      Inilah skenario perangkat baru: pemain login, peramban kosong, akun
      berisi 8 level. Sebelum perbaikan, hasilnya 0 — dan pemain mulai dari
      level 1.
    */
    const dariAkun = Array.from({ length: 8 }, (_, i) => catatan('P1', i + 1))

    const baru = gabungKePeramban(dariAkun)

    expect(baru).toBe(8)
    expect(Object.keys(bacaProgres().level)).toHaveLength(8)
  })

  it('TIDAK menghapus progres lokal yang belum ada di akun', () => {
    /*
      UNION, bukan timpa: kalau unggahan sebelumnya gagal separuh jalan,
      server hanya tahu sebagian. Data lokal yang lebih lengkap harus selamat.
    */
    gabungKePeramban([catatan('P1', 1)])
    gabungKePeramban([catatan('P1', 1), catatan('P1', 2)])

    expect(Object.keys(bacaProgres().level).sort()).toEqual(['P1-1', 'P1-2'])
  })

  it('skor TERTINGGI yang menang saat level sama muncul di dua sumber', () => {
    gabungKePeramban([catatan('P1', 1, { skor: 9 })])
    gabungKePeramban([catatan('P1', 1, { skor: 3 })])

    expect(bacaProgres().level['P1-1'].skor).toBe(9)
  })

  it('waktu selesai TERAWAL yang menang — kapan pemain benar-benar lulus', () => {
    gabungKePeramban([catatan('P1', 1, { pada: 5000 })])
    gabungKePeramban([catatan('P1', 1, { pada: 1000 })])

    expect(bacaProgres().level['P1-1'].pada).toBe(1000)
  })

  it('mengumumkan perubahan — peta tidak boleh menunggu muat ulang manual', () => {
    let dipanggil = 0
    const dengar = () => {
      dipanggil += 1
    }
    window.addEventListener(EVENT_PROGRES_BERUBAH, dengar)

    gabungKePeramban([catatan('P1', 1)])

    window.removeEventListener(EVENT_PROGRES_BERUBAH, dengar)
    expect(dipanggil).toBe(1)
  })

  it('mengabaikan data rusak tanpa melempar dan tanpa menulis sampah', () => {
    expect(() => gabungKePeramban([{ materi: 'X', nomor: 0 } as never])).not.toThrow()
    expect(Object.keys(bacaProgres().level)).toHaveLength(0)
  })

  it('daftar kosong tidak mengubah apa pun', () => {
    gabungKePeramban([catatan('P1', 1)])
    expect(gabungKePeramban([])).toBe(0)
    expect(Object.keys(bacaProgres().level)).toHaveLength(1)
  })
})

describe('kepemilikan progres — akun tidak boleh mewarisi progres akun lain', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('catatan yang dimuat dari akun ditandai pemiliknya', () => {
    gabungKePeramban([catatan('P1', 1)], 'user-A')

    expect(bacaProgres().level['P1-1'].akun).toBe('user-A')
  })

  it('tandaiPemilik mengubah progres tamu menjadi milik akun yang login', () => {
    /*
      Progres tamu (tanpa `akun`) dibuat sebelum login. Setelah sinkron,
      pemain yang login-lah pemiliknya.
    */
    gabungKePeramban([catatan('P1', 1)])
    expect(bacaProgres().level['P1-1'].akun).toBeUndefined()

    tandaiPemilik('user-A')

    expect(bacaProgres().level['P1-1'].akun).toBe('user-A')
  })

  it('tandaiPemilik TIDAK menimpa catatan milik akun lain', () => {
    gabungKePeramban([catatan('P1', 1)], 'user-A')
    tandaiPemilik('user-B')

    expect(bacaProgres().level['P1-1'].akun).toBe('user-A')
  })

  it('PenggabungProgres hanya mengunggah catatan milik pengguna ini', () => {
    const berkas = bacaBerkas('src/components/PenggabungProgres.tsx')
    expect(
      berkas,
      'Tanpa filter ini, akun kedua di perangkat yang sama akan mengklaim ' +
        'progres akun pertama sebagai miliknya.',
    ).toMatch(/c\.akun\s*===\s*userId/)
  })
})

describe('PenggabungProgres — sekarang bekerja DUA arah', () => {
  const berkas = bacaBerkas('src/components/PenggabungProgres.tsx')

  it('memuat progres dari akun', () => {
    expect(
      berkas,
      'PenggabungProgres harus memanggil `ambilProgresAkun` — tanpa ini, ' +
        'progres yang sudah tersimpan di database tidak pernah sampai ke ' +
        'peramban, dan semua level tampil terkunci.',
    ).toMatch(/ambilProgresAkun\(/)
  })

  it('menuliskan hasilnya ke peramban', () => {
    expect(berkas, 'hasil dari akun harus digabungkan ke localStorage').toMatch(
      /gabungKePeramban\(/,
    )
  })

  it('TIDAK menghapus localStorage tanpa mengisi balik', () => {
    /*
      Ini akar bug-nya: versi lama memanggil `hapusProgresBrowser()` sesudah
      unggah. Kalau kelak ada yang mengembalikannya tanpa memuat ulang dari
      akun, bug yang sama lahir kembali.
    */
    expect(
      berkas,
      '`hapusProgresBrowser` tidak boleh dipakai di sini. Menghapus progres ' +
        'lokal setelah unggah membuat peta dan halaman level kehilangan satu-' +
        'satunya sumber yang mereka baca.',
    ).not.toMatch(/hapusProgresBrowser/)
  })

  it('tidak berhenti saat peramban kosong — justru itu yang perlu dipulihkan', () => {
    expect(berkas).not.toMatch(/daftar\.length\s*===\s*0\)\s*return/)
  })
})

describe('halaman mendengar perubahan progres', () => {
  it('PetaLevel berlangganan EVENT_PROGRES_BERUBAH', () => {
    const berkas = bacaBerkas('src/components/PetaLevel.tsx')
    expect(berkas).toMatch(/addEventListener\(EVENT_PROGRES_BERUBAH/)
    expect(berkas).toMatch(/removeEventListener\(EVENT_PROGRES_BERUBAH/)
  })

  it('HalamanLevel berlangganan EVENT_PROGRES_BERUBAH', () => {
    const berkas = bacaBerkas('src/components/HalamanLevel.tsx')
    expect(berkas).toMatch(/addEventListener\(EVENT_PROGRES_BERUBAH/)
    expect(berkas).toMatch(/removeEventListener\(EVENT_PROGRES_BERUBAH/)
  })
})
/**
 * PAGAR: setiap Server Action yang bisa memicu biaya database atau API AI
 * HARUS memakai pembatas laju.
 *
 * =====================================================================
 * KENAPA TES INI ADA
 * =====================================================================
 *
 * Pola yang sama dengan bug `"use server"` di proyek sebelah: satu pagar yang
 * tidak terlihat, tidak punya gejala, dan baru ketahuan saat kuota habis.
 *
 * Neon gratis MENJEDA database saat kuotanya habis. Kalau itu terjadi, semua
 * pemain kehilangan progres sampai bulan berikutnya — bukan satu halaman
 * rusak, tetapi seluruh aplikasi berhenti.
 *
 * Tes ini menjaga agar aksi baru tidak diam-diam ditambahkan tanpa pembatas.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const AKAR = path.resolve(import.meta.dirname, '..')
const DIR_AKSI = path.join(AKAR, 'src', 'actions')

/** Berkas aksi yang wajib memakai pembatas, beserta alasannya. */
const WAJIB_DIBATASI: Record<string, string> = {
  'progres.ts': 'menulis ke tabel progres dan menghitung ulang XP seluruh riwayat',
}

const tanpaKomentar = (isi: string) =>
  isi.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

describe('pembatas laju pada Server Action', () => {
  it('setiap aksi yang menulis ke database memakai pembatas', () => {
    const pelanggaran: string[] = []

    for (const nama of readdirSync(DIR_AKSI).filter((f) => f.endsWith('.ts'))) {
      const isi = readFileSync(path.join(DIR_AKSI, nama), 'utf8')
      if (!/^\s*['"]use server['"]/.test(isi)) continue

      const kode = tanpaKomentar(isi)

      /* Apakah berkas ini MENULIS ke database (bukan hanya membaca)? */
      const menulis = /prisma\.\w+\.(upsert|create|createMany|update|updateMany|delete|deleteMany)\s*\(/.test(
        kode,
      )
      if (!menulis) continue

      const dibatasi = /pembatasLaju\.periksa\s*\(/.test(kode)
      if (!dibatasi) pelanggaran.push(nama)
    }

    expect(
      pelanggaran,
      'Berkas aksi ini menulis ke database tanpa pembatas laju. Satu skrip ' +
        'bisa memanggilnya ratusan kali per menit dan menghabiskan kuota ' +
        'Neon — dan Neon MENJEDA database saat kuotanya habis, sehingga ' +
        'SEMUA pemain kehilangan progres:\n  ' +
        pelanggaran.join('\n  '),
    ).toEqual([])
  })

  it('berkas yang memang wajib dibatasi benar-benar dibatasi', () => {
    /*
     * Pemeriksaan kedua yang lebih sempit. Yang pertama menyaring berdasarkan
     * "menulis ke database"; ini memastikan berkas yang SUDAH diketahui mahal
     * tidak lolos hanya karena bentuk penulisannya berubah.
     */
    const pelanggaran = Object.keys(WAJIB_DIBATASI).filter((nama) => {
      const jalur = path.join(DIR_AKSI, nama)
      try {
        const kode = tanpaKomentar(readFileSync(jalur, 'utf8'))
        return !/pembatasLaju\.periksa\s*\(/.test(kode)
      } catch {
        /* Berkasnya tidak ada lagi — bukan pelanggaran. */
        return false
      }
    })

    expect(
      pelanggaran,
      `aksi ini wajib dibatasi laju tetapi tidak: ${pelanggaran.join(', ')}`,
    ).toEqual([])
  })

  it('pembatas dipanggil SESUDAH userId diketahui, bukan sebelum', () => {
    /*
     * Kunci pembatas adalah `userId`. Kalau `periksa` dipanggil sebelum
     * `auth()`, kuncinya tidak ada dan semua pemain akan berbagi satu jatah.
     * Itu lebih buruk daripada tidak punya pembatas: satu penyalahguna
     * memblokir seluruh dunia.
     */
    const kode = tanpaKomentar(readFileSync(path.join(DIR_AKSI, 'progres.ts'), 'utf8'))

    for (const blok of kode.split(/export async function/).slice(1)) {
      const namaFungsi = blok.slice(0, blok.indexOf('(')).trim()
      if (!blok.includes('pembatasLaju.periksa')) continue

      const posisiAuth = blok.indexOf('await auth()')
      const posisiPeriksa = blok.indexOf('pembatasLaju.periksa')

      expect(
        posisiAuth !== -1 && posisiAuth < posisiPeriksa,
        `${namaFungsi}: pembatas dipanggil sebelum auth(), sehingga kuncinya ` +
          'tidak berisi userId dan seluruh pemain berbagi satu jatah',
      ).toBe(true)
    }
  })
})

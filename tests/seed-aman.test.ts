/**
 * PAGAR: `prisma/seed.ts` TIDAK BOLEH menyentuh data pemain.
 *
 * =====================================================================
 * RISIKO YANG DITUTUP
 * =====================================================================
 *
 * `seed.ts` mengisi `users`? Hari ini TIDAK — ia hanya mengisi `materi` dan
 * `level`. Tetapi tidak ada satu pun hal yang mencegahnya:
 *
 *   - tidak ada pemeriksaan `NODE_ENV`,
 *   - tidak ada tanda "hanya data demo",
 *   - tidak ada tes.
 *
 * Artinya seseorang (termasuk saya, di sesi berikutnya) bisa menambahkan satu
 * `prisma.user.upsert()` berisi `update: { xp: 0 }` ke seed — dan setiap kali
 * `npm run seed` dijalankan di produksi, SELURUH progres semua pemain kembali
 * ke nol, tanpa satu pun pesan galat. Tidak ada cara memulihkannya: progres
 * pemain tidak punya cadangan.
 *
 * Gagal tanpa suara + tidak bisa dipulihkan = kelas bug paling berbahaya.
 *
 * =====================================================================
 * YANG DIJAGA TES INI
 * =====================================================================
 *
 *   1. seed hanya menyentuh tabel konten (`materi`, `level`),
 *   2. seed MENOLAK berjalan di produksi kecuali diminta eksplisit,
 *   3. `package.json` tidak memanggil seed dari `build` maupun `postinstall`.
 *
 * Poin ketiga penting: Vercel menjalankan `build` dan `postinstall` otomatis.
 * Kalau seed ditempel di salah satunya, seed berjalan pada SETIAP deploy.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const AKAR = path.resolve(import.meta.dirname, '..')
const baca = (relatif: string) => readFileSync(path.join(AKAR, relatif), 'utf8')

/** Buang komentar supaya dokumentasi tidak dianggap kode. */
const tanpaKomentar = (isi: string) =>
  isi.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

describe('seed tidak boleh menghapus progres pemain', () => {
  const kodeSeed = tanpaKomentar(baca('prisma/seed.ts'))

  it('seed tidak menulis ke tabel users', () => {
    /*
     * Dicari SEMUA bentuk penulisan ke `user`, bukan hanya `upsert`. Tanpa
     * ini, `prisma.user.update({ data: { xp: 0 } })` lolos dari pagar.
     */
    const penulisan = [...kodeSeed.matchAll(/prisma\.user\.(upsert|update|updateMany|create|createMany|delete|deleteMany)\s*\(/g)].map(
      (m) => m[1],
    )

    expect(
      penulisan,
      `prisma/seed.ts menulis ke tabel users (${penulisan.join(', ')}). Seed ` +
        `boleh mengisi KONTEN saja. Satu kali dijalankan di produksi, XP dan ` +
        `tingkatan seluruh pemain tertimpa dan tidak bisa dipulihkan.`,
    ).toEqual([])
  })

  it('seed tidak menghapus progres', () => {
    const penulisan = [
      ...kodeSeed.matchAll(/prisma\.progres\.(delete|deleteMany|update|updateMany|create|createMany)\s*\(/g),
    ].map((m) => m[1])

    expect(penulisan, `prisma/seed.ts menyentuh tabel progres: ${penulisan.join(', ')}`).toEqual([])
  })

  it('seed menolak berjalan di produksi tanpa izin eksplisit', () => {
    /*
     * Vercel menyetel `NODE_ENV=production` saat build. Tanpa pagar ini,
     * memanggil seed dari mana pun di pipeline akan mengisi database
     * produksi — dan kalau kelak seed menyentuh `users`, kerusakannya
     * permanen.
     *
     * Bentuk yang diterima: pemeriksaan yang menyebut `NODE_ENV` DAN
     * `production` di berkas seed. Nama variabel izinnya bebas.
     */
    const memeriksaNodeEnv = /NODE_ENV/.test(kodeSeed)
    const menyebutProduksi = /production/.test(kodeSeed)

    expect(
      memeriksaNodeEnv && menyebutProduksi,
      'prisma/seed.ts tidak memeriksa NODE_ENV. Seed harus MENOLAK berjalan di ' +
        'produksi kecuali diminta eksplisit (mis. IZINKAN_SEED_PRODUKSI=1), ' +
        'supaya tidak ada deploy yang diam-diam mengisi database sungguhan.',
    ).toBe(true)
  })

  it('seed hanya menulis ke tabel konten (materi & level)', () => {
    /*
     * Daftar putih, bukan daftar hitam. Kalau kelak ada tabel baru (mis.
     * `Pencapaian` yang dimiliki pemain), tes ini memaksa penulisnya berpikir
     * dua kali sebelum menambahkannya ke seed.
     */
    const semua = [...kodeSeed.matchAll(/prisma\.(\w+)\.(upsert|update|updateMany|create|createMany|delete|deleteMany)\s*\(/g)].map(
      (m) => m[1],
    )
    const unik = [...new Set(semua)].sort()

    expect(
      unik,
      `prisma/seed.ts menulis ke tabel di luar daftar putih: ${unik.join(', ')}. ` +
        'Seed hanya boleh menyentuh data konten (materi, level).',
    ).toEqual(['level', 'materi'])
  })
})

describe('seed tidak dipanggil otomatis oleh platform', () => {
  const paket = JSON.parse(baca('package.json'))

  it('"build" tidak memanggil seed', () => {
    /*
     * INI PAGAR YANG PALING PENTING. Vercel menjalankan `build` pada SETIAP
     * deploy. Kalau seed ditempel di sini, database produksi diisi ulang
     * puluhan kali sehari — dan itu tidak pernah terlihat sebagai galat.
     */
    const build = String(paket.scripts?.build ?? '')
    expect(build, `"build" memanggil seed: ${build}`).not.toMatch(/seed/i)
  })

  it('"postinstall" tidak memanggil seed', () => {
    const pasca = String(paket.scripts?.postinstall ?? '')
    expect(pasca, `"postinstall" memanggil seed: ${pasca}`).not.toMatch(/seed/i)
  })

  it('"start" tidak memanggil seed', () => {
    const mulai = String(paket.scripts?.start ?? '')
    expect(mulai, `"start" memanggil seed: ${mulai}`).not.toMatch(/seed/i)
  })
})

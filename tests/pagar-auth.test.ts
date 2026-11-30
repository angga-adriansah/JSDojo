/**
 * PAGAR: konfigurasi Auth.js tidak boleh dilonggarkan tanpa sadar, dan berkas
 * contoh environment harus lengkap.
 *
 * =====================================================================
 * KENAPA TES INI ADA
 * =====================================================================
 *
 * `src/lib/auth.ts` memegang tiga keputusan keamanan yang masing-masing
 * MURAH DILONGGARKAN dan MAHAL akibatnya. Ketiganya tidak punya gejala:
 * aplikasi tetap berjalan normal setelah pagarnya dibuka.
 *
 *   1. `signIn` callback menolak email yang tidak terverifikasi.
 *      Kalau dihapus, siapa pun bisa membuat akun Google dengan email palsu —
 *      lalu `allowDangerousEmailAccountLinking` menautkannya ke akun pemain
 *      lain. Itu pengambilalihan akun tanpa satu pun galat.
 *
 *   2. `allowDangerousEmailAccountLinking: true` aman HANYA selama Google
 *      satu-satunya provider. Menambah provider kedua (GitHub, Discord) yang
 *      tidak memverifikasi email akan mengubah opsi ini menjadi celah.
 *
 *   3. `session.strategy: 'jwt'`. Kalau diubah menjadi `'database'` tanpa
 *      mengubah apa pun, Auth.js diam-diam memakai tabel `sessions` yang
 *      komentarnya di schema.prisma menyebut "tidak dipakai".
 *
 * Tes ini membaca SUMBER, bukan menjalankan Auth.js — cukup untuk menjaga
 * bentuk konfigurasinya.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const AKAR = path.resolve(import.meta.dirname, '..')
const baca = (relatif: string) => readFileSync(path.join(AKAR, relatif), 'utf8')

/** Buang komentar supaya dokumentasi tidak dianggap kode. */
const kode = (isi: string) => isi.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

describe('konfigurasi Auth.js', () => {
  const auth = kode(baca('src/lib/auth.ts'))

  it('callback signIn menolak email yang tidak terverifikasi', () => {
    /*
     * `profile?.email_verified === true` — PERBANDINGAN KETAT. Bentuk longgar
     * (`if (profile.email_verified)`) juga menolak false/null, tetapi
     * `email_verified: "true"` (string dari provider yang tidak rapi) akan
     * lolos. Yang diuji di sini adalah bentuk ketatnya.
     */
    expect(auth, 'callback signIn tidak memeriksa email_verified').toMatch(/email_verified/)
    expect(
      auth,
      'pemeriksaan email_verified harus memakai `=== true`, bukan sekadar truthy',
    ).toMatch(/email_verified\s*===\s*true/)
  })

  it('hanya ada SATU provider', () => {
    /*
     * `allowDangerousEmailAccountLinking` aman karena Google selalu
     * memverifikasi email. Aturan itu runtuh begitu ada provider kedua yang
     * tidak memverifikasi.
     *
     * Bila kelak provider kedua ditambahkan, tes ini akan merah — dan itu
     * memang tujuannya: penulisnya wajib memutuskan ulang soal
     * `allowDangerousEmailAccountLinking`.
     */
    const jumlahProvider = [...auth.matchAll(/^\s{4}(Google|GitHub|Discord|Facebook|Apple|Twitter|Credentials)\(/gm)]
      .length
    expect(
      jumlahProvider,
      'jumlah provider berubah. `allowDangerousEmailAccountLinking` hanya aman ' +
        'selama SEMUA provider memverifikasi email. Periksa ulang ' +
        'src/lib/auth.ts sebelum menambah provider.',
    ).toBe(1)
  })

  it('strategi sesi tetap jwt', () => {
    expect(auth).toMatch(/strategy:\s*'jwt'/)
    expect(auth, 'strategi sesi berubah menjadi database').not.toMatch(/strategy:\s*'database'/)
  })

  it('trustHost tetap menyala (diperlukan untuk Vercel)', () => {
    expect(auth).toMatch(/trustHost:\s*true/)
  })

  it('halaman masuk memakai rute sendiri, bukan halaman bawaan Auth.js', () => {
    /*
     * Halaman bawaan Auth.js berbahasa Inggris dan tidak memakai sistem
     * desain Neo-Pixel. Lebih penting: halaman sendiri bisa memberi tahu
     * pemain APA yang gagal, bukan "Server error".
     */
    expect(auth).toMatch(/pages:\s*\{\s*signIn:\s*'\/masuk'/)
  })
})

describe('.env.example lengkap', () => {
  const contoh = baca('.env.example')

  it('memuat setiap variabel yang dibaca kode', () => {
    /*
     * Variabel yang dibaca `src/` tetapi tidak ada di `.env.example` adalah
     * variabel yang akan terlupa saat deploy. Yang paling mahal:
     * NEXT_PUBLIC_SITE_URL — bila kosong, canonical menunjuk localhost dan
     * menurut komentar di lib/situs.ts itu LEBIH BERBAHAYA daripada tidak
     * punya canonical sama sekali.
     */
    const wajib = [
      'DATABASE_URL',
      'AUTH_GOOGLE_ID',
      'AUTH_GOOGLE_SECRET',
      'AUTH_SECRET',
      'NEXT_PUBLIC_SITE_URL',
    ]
    const hilang = wajib.filter((n) => !new RegExp(`^${n}=`, 'm').test(contoh))

    expect(hilang, `variabel hilang dari .env.example: ${hilang.join(', ')}`).toEqual([])
  })

  it('tidak memuat nilai rahasia sungguhan', () => {
    /*
     * Berkas ini AMAN masuk repo karena hanya berisi nama variabel. Satu
     * kecerobohan menempel nilai sungguhan ke sini = kredensial di riwayat
     * git selamanya.
     *
     * YANG DIPERIKSA: baris yang BENAR-BENAR DIBACA sebagai variabel (bukan
     * baris komentar). Versi pertama tes ini memeriksa seluruh isi berkas dan
     * menjadi merah karena CONTOH di dalam komentar —
     * `# DATABASE_URL="postgresql://user:password@…"` — padahal contoh itu
     * justru berguna. Komentar dibuang lebih dulu.
     */
    const aktif = contoh
      .split(/\r?\n/)
      .filter((b) => !/^\s*#/.test(b))
      .join('\n')

    expect(aktif, '.env.example memuat koneksi database sungguhan').not.toMatch(
      /postgres(ql)?:\/\/[^\s"]+:[^\s"]+@/,
    )
    /* AUTH_SECRET yang mungkin (base64 32 byte) minimal 40 karakter. */
    const secret = aktif.match(/^AUTH_SECRET="(.*)"$/m)?.[1] ?? ''
    expect(secret.length, 'AUTH_SECRET di .env.example berisi nilai, bukan kosong').toBe(0)
  })

  it('menjelaskan pola callback Google untuk produksi', () => {
    /*
     * `redirect_uri_mismatch` adalah kesalahan setup yang paling sering
     * terjadi saat deploy pertama, dan pesan Google tidak menyebut bagian
     * mana yang salah. Berkas contoh ini menyebut bentuk yang benar.
     */
    expect(contoh).toMatch(/\/api\/auth\/callback\/google/)
  })
})

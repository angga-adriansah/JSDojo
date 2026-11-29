import type { NextConfig } from 'next'

/*
 * HEADER KEAMANAN.
 *
 * AUDIT menemukan SEMUA header ini tidak ada di server produksi. Tanpa
 * header, browser membuka celah yang bisa dipakai penyerang:
 *
 *   X-Frame-Options       — halaman JSDojo bisa ditanam di iframe situs lain,
 *                           lalu klik pemain dibajak (clickjacking). Termasuk
 *                           tombol "MASUK DENGAN GOOGLE" dan "KELUAR".
 *
 *   X-Content-Type-Options — browser boleh "menebak" tipe berkas. Berkas yang
 *                           diunggah/di-host bisa dieksekusi sebagai skrip.
 *
 *   Referrer-Policy       — alamat lengkap halaman dikirim ke situs luar saat
 *                           pemain mengeklik tautan. Bisa membocorkan alamat
 *                           yang memuat id level atau parameter.
 *
 *   Permissions-Policy    — kamera, mikrofon, lokasi dimatikan. Aplikasi ini
 *                           tidak memakainya, jadi tidak ada alasan membiarkan
 *                           aktif.
 *
 *   Content-Security-Policy — pagar terakhir: membatasi dari mana skrip boleh
 *                           dimuat, sehingga skrip sisipan tidak berjalan.
 *
 *   HSTS                  — HANYA di produksi. Di lokal memakai http, dan HSTS
 *                           akan memaksa https sehingga localhost tidak bisa
 *                           dibuka lagi (browser mengingatnya sampai berbulan-
 *                           bulan). Ini bukan kehati-hatian berlebihan: salah
 *                           pasang di sini membuat pengembangan terhenti.
 */

const adalahProduksi = process.env.NODE_ENV === 'production'

/*
  `unsafe-inline` pada style diperlukan Next.js: ia menulis style kritis
  langsung di HTML. `unsafe-eval` TIDAK dipakai di produksi — dengan itu,
  `eval()` dari kode sisipan tidak bisa berjalan.
*/
const cspProduksi = [
  "default-src 'self'",
  // Skrip Next.js memakai inline bootstrap; tanpa 'unsafe-inline' halaman putih.
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  // Avatar Google berasal dari lh3.googleusercontent.com.
  "img-src 'self' data: blob: https://lh3.googleusercontent.com https://*.googleusercontent.com",
  "font-src 'self' data:",
  // Server action dan auth berjalan di origin yang sama.
  "connect-src 'self'",
  /*
    IFRAME SANDBOX DIMUAT DARI RUTE /sandbox DI ORIGIN YANG SAMA.

    `'self'` sudah cukup — dokumen sandbox bukan blob lagi, melainkan respons
    HTTP biasa dari `/sandbox` (lihat src/app/sandbox/route.ts).

    Ini juga menutup satu jalan yang tidak perlu: `blob:` di sini dulu dipakai
    untuk memuat dokumen sandbox, dan sudah terbukti TIDAK menyelesaikan
    masalah CSP. Membiarkannya hanya menambah permukaan izin tanpa manfaat.
  */
  "frame-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "object-src 'none'",
].join('; ')

/*
  ============================================================================
  CSP KHUSUS UNTUK RUTE /sandbox — SATU-SATUNYA TEMPAT `'unsafe-eval'` BOLEH
  ============================================================================

  Kode pemain dikompilasi dengan `new Function`, yang oleh CSP digolongkan
  sebagai `eval`. Sandbox tidak bisa bekerja tanpanya. Tetapi `'unsafe-eval'`
  di halaman SITUS akan melemahkan pagar XSS di seluruh aplikasi.

  Karena itu dokumen sandbox disajikan sebagai respons HTTP sendiri
  (`/sandbox`), sehingga ia punya policy container sendiri dan bisa memakai
  `'unsafe-eval'` TANPA memberikannya kepada halaman lain.

  BATASNYA KETAT, lebih ketat daripada CSP situs:
    - default-src 'none'     : tidak ada yang dimuat dari luar sama sekali
    - script-src             : hanya skrip inline-nya sendiri + worker blob
    - worker-src blob:       : worker tempat kode pemain berjalan
    - connect-src 'none'     : kode pemain TIDAK BISA mengirim data ke mana pun
    - img-src/style-src none : tidak ada gambar atau gaya dari luar
    - form-action 'none'     : tidak bisa mengirim form
    - frame-ancestors 'none' : tidak bisa ditanam situs lain

  `X-Frame-Options: DENY` di daftar header umum TIDAK dipakai di rute ini —
  ia akan memblokir iframe sandbox itu sendiri. Penggantinya
  `frame-ancestors 'self'`, yang mengizinkan halaman kita menanamnya sementara
  situs lain tetap tidak bisa.
*/
const cspSandbox = [
  "default-src 'none'",
  "script-src 'unsafe-inline' 'unsafe-eval' blob:",
  "worker-src blob:",
  "connect-src 'none'",
  "img-src 'none'",
  "style-src 'unsafe-inline'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join('; ')

const headerKeamanan = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  ...(adalahProduksi
    ? [
        { key: 'Content-Security-Policy', value: cspProduksi },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains',
        },
      ]
    : []),
]

/** Header untuk rute /sandbox: sama, tetapi CSP-nya sendiri dan tanpa XFO DENY. */
const headerSandbox = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  ...(adalahProduksi
    ? [
        { key: 'Content-Security-Policy', value: cspSandbox },
        {
          key: 'Strict-Transport-Security',
          value: 'max-age=31536000; includeSubDomains',
        },
      ]
    : []),
]

const nextConfig: NextConfig = {
  reactStrictMode: true,

  /*
    `X-Powered-By: Next.js` dihapus: memberi tahu penyerang kerangka kerja dan
    versinya tanpa manfaat apa pun bagi pemain.
  */
  poweredByHeader: false,

  /*
    ==================================================================
    PAGAR TERUKUR: `jsdom` TIDAK BOLEH MASUK BUNDEL PERAMBAN
    ==================================================================

    `jsdom` adalah paket Node. Ia menarik `fs`, `net`, `tls`, dan
    `child_process`, dan ketiganya tidak ada di peramban. Kalau jejaknya sampai
    ke sana, `npm run build` GAGAL TOTAL — bukan satu halaman rusak, tetapi
    SELURUH aplikasi tidak bisa di-deploy. Terukur:

        Error: Turbopack build failed with 9 errors:
        Module not found: Can't resolve 'child_process' / 'fs' / 'net' / 'tls'
        Import traces:
          #2 [Client Component Browser]:
            ./node_modules/jsdom/lib/api.js
            -> ./src/lib/panggung-node.ts
            -> ./src/lib/jalankan-uji.ts -> ./src/lib/periksa.ts
            -> ./src/components/HalamanLevel.tsx

    `tsc` dan `vitest` TIDAK menangkapnya: keduanya berjalan di Node, tempat
    `fs`/`net`/`tls` memang ada. Karena itu `npm run build` WAJIB jadi bagian
    dari gerbang sebelum deploy, bukan hanya tes.

    KENAPA DI-*ALIAS* PADA NAMA PAKET, BUKAN PADA BERKAS KITA: impor dinamis
    (`await import('./jalankan-uji')`) tetap ditelusuri Turbopack. Sudah
    dicoba men-*alias* berkas kita sendiri ('./periksa-server'), dan build
    TETAP gagal karena bentuk specifier lain tidak kena. Men-*alias* `jsdom`
    menangkap sumber masalahnya dari jalur mana pun ia ditarik.

    Kondisi `browser` mengikuti dokumentasi Next.js 16: paket diganti modul
    kosong HANYA untuk bundel peramban, sehingga jalur server tetap memakai
    jsdom sungguhan. `serverExternalPackages` di bawah melengkapinya di sisi
    server (jsdom tidak di-bundle, tetap di-`require` saat berjalan).
  */
  turbopack: {
    resolveAlias: {
      jsdom: { browser: './src/lib/modul-kosong.ts' },
    },
  },

  serverExternalPackages: ['jsdom'],

  async headers() {
    return [
      {
        /*
          RUTE /sandbox PUNYA HEADER SENDIRI.

          CATATAN PENTING — INI PERNAH SALAH:
          Versi pertama menaruh aturan `/sandbox` di atas aturan umum dengan
          anggapan Next.js memakai aturan PERTAMA yang cocok. Itu keliru.
          Next.js MENGGABUNGKAN header dari SEMUA aturan yang cocok, jadi
          /sandbox tetap menerima `X-Frame-Options: DENY` dan CSP situs — dan
          itu memblokir iframe sandbox.

          Karena itu aturan umum di bawah sekarang MENGEcualikan /sandbox
          lewat pola regex, bukan mengandalkan urutan.
        */
        source: '/sandbox',
        headers: headerSandbox,
      },
      {
        /*
          Semua jalur LAIN, termasuk berkas statis.
          `(?!sandbox)` membuat /sandbox tidak ikut aturan ini.
        */
        source: '/((?!sandbox).*)',
        headers: headerKeamanan,
      },
    ]
  },
}

export default nextConfig

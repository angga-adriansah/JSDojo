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
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://accounts.google.com",
  "object-src 'none'",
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

const nextConfig: NextConfig = {
  reactStrictMode: true,

  /*
    `X-Powered-By: Next.js` dihapus: memberi tahu penyerang kerangka kerja dan
    versinya tanpa manfaat apa pun bagi pemain.
  */
  poweredByHeader: false,

  async headers() {
    return [
      {
        // Semua jalur, termasuk berkas statis.
        source: '/:path*',
        headers: headerKeamanan,
      },
    ]
  },
}

export default nextConfig

import type { PrismaConfig } from 'prisma'

/*
  Konfigurasi Prisma 7.

  `datasource.url` WAJIB ADA DI SINI, bukan hanya di `prisma/schema.prisma`.

  CACAT YANG PERNAH TERJADI: berkas ini dulu hanya memuat `schema`, karena
  aplikasi membaca DATABASE_URL lewat driver adapter di `src/lib/prisma.ts`.
  Itu benar untuk APLIKASI, tetapi `npx prisma db push` dan `prisma migrate`
  adalah perintah CLI yang tidak memakai adapter — ia butuh URL dari config.
  Tanpa baris di bawah, perintah paling dasar untuk menyiapkan database gagal:

      Error: The datasource.url property is required in your Prisma config
      file when using prisma db push.

  Tidak ketahuan lebih awal karena `db push` belum pernah dijalankan sama
  sekali; seluruh pengembangan sebelumnya memakai `content/` di memori.

  `.env.local` dimuat sendiri karena CLI Prisma tidak membacanya otomatis
  (hanya Next.js yang begitu).
*/
try {
  process.loadEnvFile?.('.env.local')
} catch {
  // Tidak ada berkasnya (mis. CI/Vercel) — env datang dari lingkungan.
}

const konfigurasi: PrismaConfig = {
  schema: 'prisma/schema.prisma',
  datasource: {
    // Placeholder hanya agar tipe sah; perintah sungguhan butuh nilai asli.
    url: process.env.DATABASE_URL ?? '',
  },
}

export default konfigurasi

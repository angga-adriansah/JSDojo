/*
 * KUNCI BUNDEL — JANGAN DIHAPUS.
 *
 * Berkas ini memegang `DATABASE_URL`, artinya kata sandi database. Tanpa
 * `server-only`, satu impor dari komponen klien ("use client") membuat Next
 * memasukkan SELURUH modul ini ke bundel peramban — dan kata sandi database
 * terbaca siapa pun lewat DevTools.
 *
 * Bedanya dengan bug biasa: setelah ter-deploy, nilainya SUDAH terkirim ke
 * peramban dan tidak bisa ditarik kembali meski kodenya diperbaiki detik
 * berikutnya. Yang bisa dilakukan hanya mengganti kata sandi database.
 *
 * Dengan baris ini, kesalahan tersebut menjadi BUILD MERAH — bukan kebocoran
 * diam-diam. Dijaga `tests/server-only.test.ts`.
 */
import 'server-only'

import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

/**
 * Prisma 7 memakai driver adapter (bukan `url` di schema.prisma).
 * Untuk Neon, DATABASE_URL sebaiknya memakai endpoint -pooler.
 *
 * Modul ini TIDAK boleh crash saat build: `next build` meng-import modul
 * untuk mengumpulkan data halaman, dan bila DATABASE_URL belum diisi
 * (mesin baru / CI), build harus tetap berhasil. Galat baru muncul saat
 * query benar-benar dijalankan.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function buatKlien(): PrismaClient {
  const connectionString =
    process.env.DATABASE_URL ??
    // Placeholder khusus build; tidak pernah dipakai untuk koneksi nyata.
    'postgresql://placeholder:placeholder@localhost:5432/placeholder?sslmode=disable'

  const adapter = new PrismaPg({ connectionString })
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? buatKlien()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

/** Dipakai untuk menampilkan pesan ramah saat konfigurasi belum lengkap. */
export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL)
}

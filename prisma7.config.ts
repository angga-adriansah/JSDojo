import type { PrismaConfig } from 'prisma'

/**
 * Konfigurasi Prisma 7.
 * Prisma 7 TIDAK bisa membuat PrismaClient tanpa driver adapter, jadi
 * DATABASE_URL dibaca di src/lib/prisma.ts lewat @prisma/adapter-pg.
 */
const konfigurasi: PrismaConfig = {
  schema: 'prisma/schema.prisma',
}

export default konfigurasi

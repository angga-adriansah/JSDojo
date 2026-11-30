/**
 * SEED DATABASE dari konten materi.
 *
 * KENAPA SEED, PADAHAL LEVEL SUDAH ADA DI `content/`:
 *   Halaman level membangun dirinya dari `content/` (tidak butuh database, dan
 *   itu disengaja — level bisa dibuka tanpa jaringan). Tetapi PROGRES butuh
 *   `Level.id` sebagai kunci asing di tabel `progres`. Jadi `levels` harus ada
 *   di database sebagai baris nyata, dan baris itu harus dibangkitkan dari
 *   konten yang sama — bukan ditulis ulang dengan tangan, karena dua salinan
 *   pasti menyimpang diam-diam.
 *
 * ID DIBENTUK DARI KODE + NOMOR ("P1-7"), BUKAN `cuid()`:
 *   Akibatnya seed bisa dijalankan BERULANG tanpa menggandakan data, dan
 *   progres yang sudah ada tetap menunjuk ke level yang sama. Dengan `cuid()`,
 *   seed kedua akan membuat baris level baru, dan progres lama menunjuk ke
 *   level yatim — pemain kehilangan semua kemajuannya tanpa satu pun pesan galat.
 *
 * CARA MENJALANKAN:
 *   npx prisma db push          (membuat tabel dari schema.prisma)
 *   npx tsx prisma/seed.ts      (mengisi materi + level)
 *
 * Butuh `DATABASE_URL` di `.env.local`.
 */
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../src/generated/prisma/client'
import { semuaModul } from '../content/index'

/*
  `.env.local` HARUS DIMUAT SENDIRI DI SINI.

  Next.js memuatnya otomatis untuk aplikasi, tetapi skrip mandiri yang
  dijalankan `npx tsx prisma/seed.ts` TIDAK. Tanpa baris di bawah, seed selalu
  berhenti dengan "DATABASE_URL belum diisi" walau berkasnya sudah benar dan
  database-nya siap — dan pesan itu menyesatkan, karena yang salah bukan
  konfigurasinya melainkan cara skrip ini membacanya.

  Urutannya penting: `.env.local` dulu (khusus mesin ini, menimpa yang lain),
  baru `.env`. `override: false` membuat nilai yang SUDAH ada di lingkungan
  tidak tertimpa — penting di Vercel, yang menyuntikkan env dari dasbor.
*/
try {
  process.loadEnvFile?.('.env.local')
} catch {
  // Berkasnya tidak ada — bukan galat; mode produksi memakai env sungguhan.
}
try {
  process.loadEnvFile?.('.env')
} catch {
  // idem
}

const koneksi = process.env.DATABASE_URL
if (!koneksi) {
  console.error(
    '\nDATABASE_URL belum diisi.\n' +
      'Buat berkas .env.local di akar proyek yang berisi:\n\n' +
      '  DATABASE_URL="postgresql://..."\n\n' +
      'Ambil nilainya dari dasbor Neon (Connection string).\n',
  )
  process.exit(1)
}

/*
 * =====================================================================
 * PAGAR PRODUKSI — SEED MENOLAK BERJALAN DI DATABASE SUNGGUHAN
 * =====================================================================
 *
 * Vercel menyetel `NODE_ENV=production` saat build, dan database produksi
 * memakai `DATABASE_URL` yang sama dengan yang ada di sini.
 *
 * Saat ini seed hanya mengisi `materi` dan `level` — keduanya data konten yang
 * memang boleh ditulis ulang. Tetapi seed juga menjalankan `upsert` dengan
 * blok `update`, dan tidak ada satu pun yang mencegah seseorang menambahkan
 * `prisma.user.upsert({ update: { xp: 0 } })` di kemudian hari.
 *
 * Kalau itu terjadi dan seed ikut pipeline deploy, SELURUH progres semua
 * pemain kembali ke nol pada setiap deploy — tanpa pesan galat, dan tanpa
 * cara memulihkannya, karena progres pemain tidak punya cadangan.
 *
 * Karena itu: di produksi, seed HARUS diminta secara eksplisit. Satu variabel
 * yang harus diketik dengan sadar lebih murah daripada satu database pemain
 * yang hilang.
 *
 *   IZINKAN_SEED_PRODUKSI=1 npm run seed
 *
 * Dijaga `tests/seed-aman.test.ts`.
 */
if (process.env.NODE_ENV === 'production' && process.env.IZINKAN_SEED_PRODUKSI !== '1') {
  console.error(
    '\nSeed MENOLAK berjalan di produksi.\n\n' +
      'Database ini adalah database produksi, dan seed menulis ulang data konten.\n' +
      'Kalau kamu yakin, jalankan ulang dengan izin eksplisit:\n\n' +
      '  IZINKAN_SEED_PRODUKSI=1 npm run seed\n\n' +
      'Di Windows (PowerShell):\n\n' +
      '  $env:IZINKAN_SEED_PRODUKSI=1; npm run seed\n',
  )
  process.exit(1)
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: koneksi }) })

/** ID level yang stabil: "P1-7". Sama dengan bentuk yang dipakai rute /level/[id]. */
function idLevel(kodeMateri: string, nomor: number): string {
  return `${kodeMateri}-${nomor}`
}

async function main() {
  console.log(`Mengisi ${semuaModul.length} materi…`)

  for (const modul of semuaModul) {
    /*
      `upsert` materi memakai `kode` sebagai kunci — bukan `id`. Kalau memakai
      `id`, menjalankan seed dua kali akan membuat materi kedua dengan kode
      yang sama, dan `@@unique([kode])` akan menolaknya dengan galat yang
      membingungkan.
    */
    const materi = await prisma.materi.upsert({
      where: { kode: modul.kode },
      update: {
        tingkatan: modul.tingkatan,
        urutan: modul.urutan,
        nama: modul.nama,
        tujuan: modul.tujuan,
      },
      create: {
        kode: modul.kode,
        tingkatan: modul.tingkatan,
        urutan: modul.urutan,
        nama: modul.nama,
        tujuan: modul.tujuan,
      },
    })

    for (const level of modul.level) {
      await prisma.level.upsert({
        where: { id: idLevel(modul.kode, level.nomor) },
        update: {
          judul: level.judul,
          instruksi: level.instruksi,
          kodeAwal: level.kodeAwal,
          solusiAcuan: level.solusiAcuan,
          pemeriksa: level.pemeriksa as never,
          // `skor` disimpan sebagai TOTAL (0..12) karena itu yang ditampilkan
          // dan dibandingkan. Rincian 4 sumbu tetap ada di `content/`.
          skor: {
            langkah: level.skor.langkah,
            bantuan: level.skor.bantuan,
            konsep: level.skor.konsep,
            kebebasan: level.skor.kebebasan,
          } as never,
          petunjuk: level.petunjuk,
          xp: level.xp ?? 10,
          materiId: materi.id,
        },
        create: {
          id: idLevel(modul.kode, level.nomor),
          nomor: level.nomor,
          judul: level.judul,
          instruksi: level.instruksi,
          kodeAwal: level.kodeAwal,
          solusiAcuan: level.solusiAcuan,
          pemeriksa: level.pemeriksa as never,
          skor: {
            langkah: level.skor.langkah,
            bantuan: level.skor.bantuan,
            konsep: level.skor.konsep,
            kebebasan: level.skor.kebebasan,
          } as never,
          petunjuk: level.petunjuk,
          xp: level.xp ?? 10,
          materiId: materi.id,
        },
      })
    }

    console.log(`  ${modul.kode} ${modul.nama}: ${modul.level.length} level`)
  }

  const jumlahMateri = await prisma.materi.count()
  const jumlahLevel = await prisma.level.count()
  console.log(`\nSelesai. Database sekarang berisi ${jumlahMateri} materi dan ${jumlahLevel} level.`)
}

main()
  .catch((e) => {
    console.error('Seed gagal:', e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())

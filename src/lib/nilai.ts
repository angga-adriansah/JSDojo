/**
 * PERHITUNGAN NILAI & XP — SATU SUMBER UNTUK SERVER DAN PERAMBAN.
 *
 * =====================================================================
 * KENAPA BERKAS INI ADA
 * =====================================================================
 *
 * Rumus XP tadinya ditulis TIGA kali di tempat berbeda:
 *
 *   1. `src/actions/progres.ts` — dua kali, keduanya
 *      `semua.reduce((n, p) => n + (p.level?.xp ?? 0), 0)`
 *   2. `src/lib/progres-browser.ts` — `Object.values(...).reduce(...)`
 *   3. `src/components/HalamanLevel.tsx` — `level.xp ?? 0` per level
 *
 * Tiga salinan rumus yang sama adalah tiga kesempatan untuk menyimpang. Yang
 * paling berbahaya bukan salah hitung, melainkan SALAH SATU tempat lupa
 * diperbarui saat aturan XP berubah — hasilnya pemain melihat "total 240 XP" di
 * perangkatnya dan "total 228 XP" di halaman profil, pada detik yang sama.
 * Setelah itu ia berhenti percaya pada semua angka di aplikasi ini.
 *
 * =====================================================================
 * ATURAN YANG DIKUNCI DI SINI
 * =====================================================================
 *
 * 1. **XP DEFAULT = 10.** Level yang tidak menyebut `xp` dianggap bernilai 10,
 *    BUKAN 0. Alasannya ada di `schema.prisma`: kolom `Level.xp` punya
 *    `@default(10)`. Kalau peramban memakai 0 sementara database memakai 10,
 *    pemain yang bermain tanpa akun akan melihat XP-nya lebih kecil daripada
 *    setelah ia login — seolah login menambah XP secara ajaib.
 *
 * 2. **XP TIDAK PERNAH NEGATIF, DAN SELALU BILANGAN BULAT.** Nilai XP datang
 *    dari database dan dari `localStorage`; keduanya bisa berisi sampah (data
 *    versi lama, suntingan manual, `NaN`). Satu `NaN` yang lolos akan merambat
 *    ke lebar bar level dan membuatnya menghilang tanpa pesan galat.
 *
 * 3. **SKOR TOTAL = 4 SUMBU × 0..3 = 0..12.** Dipakai untuk menampilkan skor
 *    level. Skor BUKAN dasar XP: ia penanda kualitas (seberapa mandiri pemain
 *    menyelesaikan level), sedangkan XP diberikan karena levelnya selesai.
 */

import type { Skor } from '@/lib/tipe'
import { totalSkor } from '@/lib/tipe'

/** XP bawaan sebuah level bila kontennya tidak menyebutkannya. Lihat aturan 1. */
export const XP_DEFAULT = 10

/** Skor maksimum satu level (4 sumbu × 3). */
export const SKOR_MAKS = 12

/**
 * Menormalkan satu nilai XP menjadi bilangan bulat ≥ 0.
 *
 * Dibuat sebagai fungsi terpisah karena dipakai di dua tempat dengan bentuk
 * masukan berbeda: `number | undefined` dari konten, dan `unknown` dari data
 * yang dibaca kembali dari penyimpanan.
 */
export function xpSah(nilai: unknown): number {
  const n = typeof nilai === 'number' ? nilai : Number(nilai)
  if (!Number.isFinite(n) || n <= 0) return 0
  return Math.floor(n)
}

/** XP satu level: `level.xp` bila ada, selain itu `XP_DEFAULT`. */
export function xpLevel(level: { xp?: number | null }): number {
  if (level.xp === undefined || level.xp === null) return XP_DEFAULT
  return xpSah(level.xp)
}

/** Menjumlahkan XP dari sekumpulan level. */
export function jumlahXp(daftarLevel: Array<{ xp?: number | null }>): number {
  return daftarLevel.reduce((n, l) => n + xpLevel(l), 0)
}

/** Skor satu level, dijamin berada di 0..12 walaupun datanya rusak. */
export function skorSah(skor: Partial<Skor> | null | undefined): number {
  if (!skor) return 0
  const penuh: Skor = {
    langkah: xpSah(skor.langkah),
    bantuan: xpSah(skor.bantuan),
    konsep: xpSah(skor.konsep),
    kebebasan: xpSah(skor.kebebasan),
  }
  return Math.min(SKOR_MAKS, totalSkor(penuh))
}

/**
 * Apakah sebuah level dianggap SELESAI dari sudut pandang progres.
 *
 * KENAPA ADA FUNGSI SEKECIL INI: syaratnya terlihat jelas ("ada catatannya"),
 * tetapi kelak akan ada aturan tambahan (mis. skor minimum untuk lanjut ke
 * ujian). Menuliskannya di sini sejak awal berarti aturan itu nanti diubah di
 * SATU tempat, bukan di setiap tempat yang menanyakan "sudah selesai atau
 * belum".
 */
export function levelSelesai(catatan: { nomor?: number } | null | undefined): boolean {
  return Boolean(catatan && typeof catatan.nomor === 'number' && catatan.nomor >= 1)
}

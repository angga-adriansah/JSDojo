/*
 * AUDIT `salahUmum` M2 — jawaban keliru yang masih DITERIMA sebagai benar.
 *
 * KENAPA ADA: `tests/konten.test.ts` §8-2 berhenti pada kegagalan PERTAMA, dan
 * satu kali jalan butuh 14–17 detik. Di P6, delapan distraktor ternyata lolos
 * dan harus diperbaiki satu per satu. Skrip ini memeriksa SELURUH 25 level
 * sekaligus, jadi semuanya terlihat dalam satu jalan.
 *
 * Aturan yang diaudit (pelajaran P6):
 *   Distraktor harus meninggalkan keadaan yang BISA DIAMATI BERBEDA dari
 *   jawaban benar. Nilai yang di-hard-code tidak bisa dibedakan pemeriksa
 *   `nilai`, jadi ia BUKAN distraktor.
 *
 * PAKAI: npx tsx scripts/_audit-salah-M2.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { M2 } from '../content/m2-array-lanjutan'

async function main() {
  const diterima: string[] = []
  const galat: string[] = []

  for (const level of M2.level) {
    // Solusi acuan harus lulus lebih dulu — kalau tidak, audit ini tidak berarti.
    const solusi = await jalankanPemeriksa(level.pemeriksa, level.solusiAcuan)
    if (!solusi.lulus) {
      galat.push(`L${level.nomor} SOLUSI GAGAL :: ${solusi.pesan ?? ''}`)
    }

    for (let i = 0; i < level.salahUmum.length; i += 1) {
      const hasil = await jalankanPemeriksa(level.pemeriksa, level.salahUmum[i])
      if (hasil.lulus) {
        diterima.push(`L${level.nomor} #${i + 1} :: ${level.salahUmum[i].replace(/\n/g, ' | ')}`)
      }
    }
  }

  console.log(`TOTAL_SOLUSI_GAGAL ${galat.length}`)
  for (const g of galat) console.log(`SOLUSIGAGAL ${g}`)
  console.log(`TOTAL_DITERIMA ${diterima.length}`)
  for (const d of diterima) console.log(`DITERIMA ${d}`)
}

main()

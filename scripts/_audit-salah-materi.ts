/*
 * AUDIT `salahUmum` UNTUK SATU MATERI (atau semua), dipilih lewat argumen.
 *
 * KENAPA ADA: `tests/konten.test.ts` §8-2 berhenti pada kegagalan PERTAMA.
 * P1 belum punya skrip audit, padahal tiga levelnya baru diubah (7, 8, 20)
 * supaya adegannya hidup — dan perubahan itu menyentuh `pemeriksa` dan
 * `salahUmum`. Tanpa audit, distraktor yang lolos bisa tersembunyi.
 *
 * PAKAI:
 *   npx tsx scripts/_audit-salah-materi.ts P1
 *   npx tsx scripts/_audit-salah-materi.ts semua
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { semuaModul } from '../content/index'

async function main() {
  const minta = (process.argv[2] ?? 'semua').toUpperCase()
  const daftar = minta === 'SEMUA' ? semuaModul : semuaModul.filter((m) => m.kode === minta)

  if (daftar.length === 0) {
    console.error(`Materi "${minta}" tidak ada. Pilihan: ${semuaModul.map((m) => m.kode).join(', ')}`)
    process.exit(1)
  }

  let totalSolusiGagal = 0
  let totalDiterima = 0

  for (const modul of daftar) {
    const diterima: string[] = []
    const galat: string[] = []

    for (const level of modul.level) {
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

    console.log(`\n### ${modul.kode} — solusi gagal ${galat.length}, distraktor diterima ${diterima.length}`)
    for (const g of galat) console.log(`SOLUSIGAGAL ${g}`)
    for (const d of diterima) console.log(`DITERIMA ${d}`)

    totalSolusiGagal += galat.length
    totalDiterima += diterima.length
  }

  console.log(`\nTOTAL_SOLUSI_GAGAL ${totalSolusiGagal}`)
  console.log(`TOTAL_DITERIMA ${totalDiterima}`)
}

main()

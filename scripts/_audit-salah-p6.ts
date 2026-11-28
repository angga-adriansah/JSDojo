/*
 * MENEMUKAN SEMUA `salahUmum` P6 YANG MASIH DITERIMA SEBAGAI BENAR.
 *
 * `tests/konten.test.ts` §8-2 berhenti pada kegagalan PERTAMA, sehingga
 * memperbaikinya satu per satu butuh puluhan menjalankan tes berat. Skrip ini
 * memeriksa SELURUH 25 level sekaligus dan mencetak semuanya.
 *
 * KENAPA HARUS DIPERIKSA: `salahUmum` adalah janji bahwa jawaban keliru yang
 * wajar benar-benar DITOLAK. Kalau satu lolos, pemain yang salah akan melihat
 * "Tepat sekali!" — kebohongan yang paling merusak di aplikasi belajar.
 *
 * Berkas ini DIBUANG setelah selesai dipakai; ia hanya alat audit sementara.
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { P6 } from '../content/p6-array'

async function main() {
  const diterima: string[] = []
  for (const level of P6.level) {
    for (let i = 0; i < level.salahUmum.length; i += 1) {
      const kode = level.salahUmum[i]
      const hasil = await jalankanPemeriksa(level.pemeriksa, kode)
      if (hasil.lulus) {
        diterima.push(`L${level.nomor} #${i + 1} :: ${kode.replace(/\n/g, ' | ')}`)
      }
    }
  }
  console.log(`TOTAL_DITERIMA ${diterima.length}`)
  for (const d of diterima) console.log(`DITERIMA ${d}`)
}

main()

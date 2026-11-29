/*
 * MEMERIKSA SATU MODUL SAJA, TANPA MENUNGGU SELURUH SUITE.
 *
 * `tests/konten.test.ts` menjalankan §8-1/§8-2 untuk SEMUA modul sekaligus, dan
 * satu modul baru dengan 30 level membuat umpan baliknya lambat. Skrip ini
 * memeriksa modul yang disebut di baris perintah dengan pagar YANG SAMA:
 *
 *   §8-1  solusi acuan LULUS pemeriksanya sendiri
 *   §8-2  setiap salahUmum GAGAL
 *   §8-4  level biasa punya tepat 3 petunjuk
 *   §8-5  level terakhir tanpa petunjuk
 *
 * KENAPA HARUS SAMA PERSIS: pagar yang lebih longgar di skrip cepat akan
 * meluluskan level yang GAGAL di suite sebenarnya. Jadi pemeriksanya adalah
 * fungsi yang sama (`jalankanPemeriksa`), dengan `panggung` diteruskan —
 * persis seperti `tests/konten.test.ts`.
 *
 * PAKAI: npx tsx scripts/_cek-modul.ts M6
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { cariModul } from '../content/index'

async function main() {
  const kode = process.argv[2] ?? 'M6'
  const modul = cariModul(kode)
  if (!modul) {
    console.log(`Modul ${kode} tidak ditemukan.`)
    return
  }

  console.log(`== ${modul.kode}: ${modul.nama} — ${modul.level.length} level ==`)
  let gagal = 0

  for (const level of modul.level) {
    const masalah: string[] = []

    // §8-1 — solusi acuan harus lulus.
    const lulus = await jalankanPemeriksa(
      level.pemeriksa,
      level.solusiAcuan,
      undefined,
      level.panggung ?? null,
    )
    if (!lulus.lulus) {
      masalah.push(`§8-1 solusi acuan GAGAL — ${lulus.pesan ?? '(tanpa pesan)'}`)
    }

    // §8-2 — setiap salahUmum harus gagal.
    for (let i = 0; i < level.salahUmum.length; i += 1) {
      const h = await jalankanPemeriksa(
        level.pemeriksa,
        level.salahUmum[i],
        undefined,
        level.panggung ?? null,
      )
      if (h.lulus) {
        masalah.push(`§8-2 salahUmum[${i}] DITERIMA sebagai benar`)
      }
    }
    if (level.salahUmum.length < 3) {
      masalah.push(`§8-2 salahUmum hanya ${level.salahUmum.length}, harus >= 3`)
    }

    // §8-4 / §8-5 — jumlah petunjuk.
    const terakhir = level.nomor === modul.level.length
    if (terakhir && level.petunjuk.length !== 0) {
      masalah.push(`§8-5 level terakhir punya ${level.petunjuk.length} petunjuk, harus 0`)
    }
    if (!terakhir && level.petunjuk.length !== 3) {
      masalah.push(`§8-4 punya ${level.petunjuk.length} petunjuk, harus tepat 3`)
    }

    if (masalah.length === 0) {
      console.log(`  OK     L${level.nomor} ${level.judul}`)
    } else {
      gagal += 1
      console.log(`  GAGAL  L${level.nomor} ${level.judul}`)
      for (const m of masalah) console.log(`           ${m}`)
    }
  }

  // Skor harus naik monoton (§8-3).
  const nilai = (l: (typeof modul.level)[number]) =>
    l.skor.langkah + l.skor.bantuan + l.skor.konsep + l.skor.kebebasan
  for (let i = 1; i < modul.level.length; i += 1) {
    const sebelum = nilai(modul.level[i - 1])
    const kini = nilai(modul.level[i])
    if (kini < sebelum) {
      gagal += 1
      console.log(`  GAGAL  §8-3 skor TURUN di L${modul.level[i].nomor}: ${sebelum} -> ${kini}`)
    }
  }

  console.log('')
  console.log(gagal === 0 ? 'MODUL_LULUS' : `TOTAL_GAGAL ${gagal}`)
}

main()

/*
 * MELIHAT APA YANG DITERIMA MESIN UNTUK TIGA LEVEL YANG MASIH GAGAL.
 *
 * Rapor M8 menyisakan lima masalah di tiga level. Sebelum mengubah soalnya, saya
 * perlu tahu KEADAAN AKHIR yang dihasilkan tiap `salahUmum` yang lolos — bukan
 * menebak dari kodenya. Alasannya: pesan rapor hanya berkata "DITERIMA", tanpa
 * menyebut bagian mana yang cocok.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-sisa.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

async function cek(nomor: number, label: string, kode: string) {
  const level = M8.level.find((l) => l.nomor === nomor)!
  const h = await jalankanPemeriksa(
    level.pemeriksa as Pemeriksa,
    kode,
    undefined,
    (level.panggung ?? null) as never,
  )
  console.log(`  M8-${nomor} ${h.lulus ? 'LULUS' : 'GAGAL'}  ${label}`)
  if (!h.lulus) console.log(`          ${h.pesan ?? ''}`)
  return h.lulus
}

async function main() {
  console.log('== M8-14: apakah kedua cabang memberi kelas yang sama benar-benar lolos? ==')
  const l14 = M8.level.find((l) => l.nomor === 14)!
  for (let i = 0; i < l14.salahUmum.length; i += 1) {
    await cek(14, `salahUmum #${i + 1}`, l14.salahUmum[i])
  }

  console.log('')
  console.log('== M8-19: periksa gaya yang terpasang sesungguhnya ==')
  const l19 = M8.level.find((l) => l.nomor === 19)!
  await cek(19, 'solusi acuan', l19.solusiAcuan)

  console.log('')
  console.log('== M8-20: salahUmum #1 (baris di luar fungsi) ==')
  const l20 = M8.level.find((l) => l.nomor === 20)!
  for (let i = 0; i < l20.salahUmum.length; i += 1) {
    await cek(20, `salahUmum #${i + 1}`, l20.salahUmum[i])
  }

  console.log('')
  console.log('== M8-21: variabel di dalam pendengar ==')
  const l21 = M8.level.find((l) => l.nomor === 21)!
  await cek(21, 'solusi acuan', l21.solusiAcuan)
  for (let i = 0; i < l21.salahUmum.length; i += 1) {
    await cek(21, `salahUmum #${i + 1}`, l21.salahUmum[i])
  }
}

main()

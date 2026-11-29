/*
 * MEMBUKTIKAN `__tunggu` TIDAK PERNAH DITUNGGU — AKAR CACAT 1.
 *
 * `jalankan-uji.ts` menyimpan `kumpulSelesai` ke `kotak.__tunggu`, tetapi grep
 * hanya menemukan dua penulis dan NOL pembaca. Jadi janji pemain ditunggu oleh
 * `setImmediate` yang jumlahnya tidak menentu — kadang lolos, kadang tidak.
 *
 * Skrip ini mengukur akibatnya secara langsung pada tingkat yang PALING KECIL:
 * apakah variabel yang diisi SESUDAH `await` terbaca oleh pemeriksa?
 *
 * Kalau tidak terbaca, seluruh materi M6 yang memakai `await` lalu menyimpan
 * hasilnya akan menyalahkan jawaban BENAR — dan gejalanya menyesatkan
 * ("Variabel tidak ditemukan"), bukan "kodenya belum selesai".
 *
 * PAKAI: npx tsx scripts/_selidik-tunggu.ts
 */
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

/** Membuat level tiruan minimal: hanya pemeriksa `nilai`, tanpa panggung. */
async function cek(label: string, kode: string, nama: string, harapan: unknown) {
  const p: Pemeriksa = { tipe: 'nilai', nama, harapan } as Pemeriksa
  const h = await jalankanPemeriksa(p, kode, undefined, null)
  console.log(`  ${h.lulus ? 'LULUS' : 'GAGAL'}  ${label}${h.lulus ? '' : ' — ' + (h.pesan ?? '')}`)
  return h.lulus
}

/** Tidur nyata sebentar, supaya microtask yang tertunda sempat jalan. */
const jeda = () => new Promise((r) => setTimeout(r, 15))

async function main() {
  console.log('== variabel SESUDAH await ==')

  await cek(
    'tanpa await (pembanding)',
    'let hasil = 7\n',
    'hasil',
    7,
  )

  await cek(
    'sesudah await Promise.resolve()',
    'let hasil = 0\nawait Promise.resolve()\nhasil = 7\n',
    'hasil',
    7,
  )

  await cek(
    'sesudah await new Promise(selesai => selesai())',
    'let hasil = 0\nawait new Promise((selesai) => selesai())\nhasil = 7\n',
    'hasil',
    7,
  )

  console.log('')
  console.log('== .then TUNGGAL vs BERANTAI ==')

  await cek(
    '.then tunggal',
    'let hasil = 0\nPromise.resolve().then(() => { hasil = 7 })\nawait Promise.resolve()\n',
    'hasil',
    7,
  )

  await cek(
    '.then berantai dua lapis',
    'let hasil = 0\nPromise.resolve().then(() => {}).then(() => { hasil = 7 })\nawait Promise.resolve()\n',
    'hasil',
    7,
  )

  await cek(
    '.then berantai TIGA lapis',
    'let hasil = 0\nPromise.resolve().then(() => {}).then(() => {}).then(() => { hasil = 7 })\nawait Promise.resolve()\n',
    'hasil',
    7,
  )

  console.log('')
  console.log('== apakah hasilnya BERUBAH bila diberi waktu nyata? ==')
  console.log('   (kalau berubah, berarti "kadang lolos" — bukan salah pemain)')
  const p: Pemeriksa = { tipe: 'nilai', nama: 'hasil', harapan: 7 } as Pemeriksa
  const kodeBerantai =
    'let hasil = 0\nPromise.resolve().then(() => {}).then(() => {}).then(() => { hasil = 7 })\nawait Promise.resolve()\n'
  const sebelum = await jalankanPemeriksa(p, kodeBerantai, undefined, null)
  await jeda()
  const sesudah = await jalankanPemeriksa(p, kodeBerantai, undefined, null)
  console.log(`   pemeriksaan pertama: ${sebelum.lulus ? 'LULUS' : 'GAGAL'}`)
  console.log(`   pemeriksaan kedua  : ${sesudah.lulus ? 'LULUS' : 'GAGAL'}`)
}

main()

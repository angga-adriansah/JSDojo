/*
 * M8-20: MENGAPA `salahUmum` #1 LOLOS.
 *
 * Kodenya memasang pendengar yang benar untuk `#status`, lalu menulis
 * `#judul` DI LUAR pendengar. Hasil akhir setelah soal menekan `#saklar`
 * menjadi:
 *
 *     #status = "Lampu menyala"   (dari pendengar)
 *     #judul  = "Ruang Terang"    (ditulis sebelum klik, tidak berubah lagi)
 *
 * ...yang SAMA PERSIS dengan jawaban benar. Mesin tidak bisa membedakannya
 * karena memang tidak ada yang berbeda di halaman hasil. Jadi yang lemah adalah
 * soalnya: kesalahan "menulis di luar pendengar" hanya bisa dibuktikan bila
 * tulisan itu juga menimpa hasil yang benar, atau bila pemeriksaannya memeriksa
 * keadaan SEBELUM klik.
 *
 * Skrip ini mencari kalimat `salahUmum` yang gagal karena alasan yang benar.
 *
 * PAKAI: npx tsx scripts/_uji-l20.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const level = M8.level.find((l) => l.nomor === 20)!

const CALON: { nama: string; kode: string }[] = [
  {
    nama: 'judul ditulis di luar pendengar DENGAN teks lain, lalu pendengar tidak mengubahnya',
    kode: `document.querySelector("#saklar").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
})
document.querySelector("#judul").textContent = "Ruang Gelap"
`,
  },
  {
    nama: 'pendengar hanya mengubah #judul, #status tidak pernah',
    kode: `document.querySelector("#saklar").addEventListener("click", function () {
  document.querySelector("#judul").textContent = "Ruang Terang"
})
`,
  },
  {
    nama: 'status ditulis di luar, judul di dalam',
    kode: `document.querySelector("#saklar").addEventListener("click", function () {
  document.querySelector("#judul").textContent = "Ruang Terang"
})
document.querySelector("#status").textContent = "Lampu menyala"
`,
  },
  {
    nama: 'lama: judul di luar pendengar dengan teks BENAR',
    kode: `document.querySelector("#saklar").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
})
document.querySelector("#judul").textContent = "Ruang Terang"
`,
  },
]

async function main() {
  const acuan = await jalankanPemeriksa(
    level.pemeriksa as Pemeriksa,
    level.solusiAcuan,
    undefined,
    (level.panggung ?? null) as never,
  )
  console.log(`solusi acuan: ${acuan.lulus ? 'LULUS' : 'GAGAL — ' + (acuan.pesan ?? '')}`)
  console.log('')

  for (const c of CALON) {
    const h = await jalankanPemeriksa(
      level.pemeriksa as Pemeriksa,
      c.kode,
      undefined,
      (level.panggung ?? null) as never,
    )
    console.log(`  ${h.lulus ? 'LULUS  (tidak layak)' : 'GAGAL  ' + (h.pesan ?? '')}`)
    console.log(`         ${c.nama}`)
  }
}

main()

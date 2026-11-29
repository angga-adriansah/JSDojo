/*
 * MENCARI `salahUmum` M8-14 YANG BENAR-BENAR GAGAL KARENA ALASAN YANG BENAR.
 *
 * `salahUmum` #1 yang lama memberi kelas "lulus" di KEDUA cabang. Hasil
 * akhirnya sama persis dengan jawaban benar, jadi mesin memang tidak bisa
 * membedakannya — bukan cacat mesin, melainkan soal yang lemah.
 *
 * Menggantinya tidak boleh asal: kalau `salahUmum` mengubah NILAI masukan juga,
 * ia gagal karena alasan lain, dan tidak lagi membuktikan hal yang dimaksud.
 * Karena itu setiap calon diuji di sini, dan yang dipakai hanya yang gagal
 * DENGAN masukan yang sama.
 *
 * PAKAI: npx tsx scripts/_uji-l14.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const level = M8.level.find((l) => l.nomor === 14)!

const CALON: { nama: string; kode: string }[] = [
  {
    nama: 'syarat > 75 (rata-rata tepat 75 jadi remedial?)',
    kode: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
let rataRata = (nilai1 + nilai2 + nilai3) / 3
document.querySelector("#nilai").textContent = String(rataRata)
if (rataRata > 80) {
  document.querySelector("#status").classList.add("lulus")
} else {
  document.querySelector("#status").classList.add("remedial")
}
`,
  },
  {
    nama: 'rata-rata dibagi 3 salah (bagi 2)',
    kode: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
let rataRata = (nilai1 + nilai2 + nilai3) / 2
document.querySelector("#nilai").textContent = String(rataRata)
if (rataRata >= 75) {
  document.querySelector("#status").classList.add("lulus")
} else {
  document.querySelector("#status").classList.add("remedial")
}
`,
  },
  {
    nama: 'kelas "remedial" diberi walau lulus',
    kode: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
let rataRata = (nilai1 + nilai2 + nilai3) / 3
document.querySelector("#nilai").textContent = String(rataRata)
if (rataRata >= 75) {
  document.querySelector("#status").classList.add("remedial")
} else {
  document.querySelector("#status").classList.add("lulus")
}
`,
  },
  {
    nama: 'salahUmum lama (kedua cabang sama)',
    kode: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
let rataRata = (nilai1 + nilai2 + nilai3) / 3
document.querySelector("#nilai").textContent = String(rataRata)
if (rataRata >= 75) {
  document.querySelector("#status").classList.add("lulus")
} else {
  document.querySelector("#status").classList.add("lulus")
}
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
    console.log(`  ${h.lulus ? 'LULUS  (tidak layak jadi salahUmum)' : 'GAGAL  ' + (h.pesan ?? '')}`)
    console.log(`         ${c.nama}`)
  }
}

main()

/*
 * MEMBUKTIKAN RAPOR M8 MASIH MENANGKAP CACAT SETELAH DIPERBAIKI.
 *
 * Perbaikan pada `_rapor-m8.ts` (mengurai id dari bagian pertama selektor)
 * membuat satu masalah hilang. Perbaikan seperti itu berbahaya bila hasilnya
 * "meloloskan semuanya": rapor yang selalu BERSIH tidak membuktikan apa pun.
 *
 * Skrip ini menyuntikkan cacat dengan sengaja, satu per satu, lalu memastikan
 * rapor MENANGKAPNYA, dan mengembalikan berkas seperti semula di akhir.
 *
 * PAKAI: node scripts/_uji-rapor-m8.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const BERKAS = 'content/m8-ujian-mid.ts'
const asli = readFileSync(BERKAS, 'utf8')

const CACAT = [
  {
    nama: 'pemeriksa menunjuk id yang tidak ada di HTML awal',
    cari: "selektor: '#total', harapan: { teks: '41500' }",
    ganti: "selektor: '#tidakAdaSamaSekali', harapan: { teks: '41500' }",
    harus: 'TIDAK ADA di HTML awal',
  },
  {
    nama: 'picu menunjuk tombol yang tidak ada',
    cari: "picu: [{ selektor: '#saklar', jenis: 'click' }]",
    ganti: "picu: [{ selektor: '#tombolHantu', jenis: 'click' }]",
    harus: 'picu menunjuk',
  },
  {
    nama: 'solusi acuan yang tidak mengubah apa pun',
    cari: 'document.querySelector("#total").textContent = String(total)',
    ganti: '// sengaja tidak mengubah apa pun',
    harus: 'solusi acuan GAGAL',
  },
]

function jalankanRapor() {
  try {
    return execFileSync('npx', ['tsx', 'scripts/_rapor-m8.ts'], {
      encoding: 'utf8',
      shell: true,
      windowsHide: true,
    })
  } catch (e) {
    return String(e.stdout ?? '') + String(e.stderr ?? '')
  }
}

let gagal = 0
try {
  const bersih = jalankanRapor()
  const bersihOk = bersih.includes('BERSIH')
  console.log(`  ${bersihOk ? 'OK   ' : 'SALAH'}  keadaan awal BERSIH`)
  if (!bersihOk) gagal += 1

  for (const c of CACAT) {
    if (!asli.includes(c.cari)) {
      console.log(`  LEWAT  pola untuk "${c.nama}" tidak ditemukan di berkas`)
      gagal += 1
      continue
    }
    writeFileSync(BERKAS, asli.split(c.cari).join(c.ganti), 'utf8')
    const hasil = jalankanRapor()
    const tertangkap = hasil.includes(c.harus)
    console.log(`  ${tertangkap ? 'OK   ' : 'SALAH'}  ${c.nama}`)
    if (!tertangkap) gagal += 1
  }
} finally {
  writeFileSync(BERKAS, asli, 'utf8')
  console.log('')
  console.log('berkas dipulihkan')
}

console.log(gagal === 0 ? 'RAPOR_MASIH_BERGIGI' : `ADA_${gagal}_MASALAH`)
process.exit(gagal === 0 ? 0 : 1)

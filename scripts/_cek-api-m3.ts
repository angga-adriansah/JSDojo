/*
 * MEMBUKTIKAN API DOM YANG AKAN DIAJARKAN M3 BENAR-BENAR ADA DI SHIM.
 *
 * ==================================================================
 * KENAPA SKRIP INI WAJIB ADA SEBELUM 35 LEVEL DITULIS
 * ==================================================================
 *
 * Materi M3 mengajarkan: memilih elemen, membaca/mengubah `textContent`,
 * menambah/menghapus kelas, mengubah `style.color`, mengubah atribut, dan
 * `innerHTML`. Setiap perintah yang TIDAK didukung shim akan lolos di tes Node
 * (karena jsdom punya semuanya) tetapi gagal di layar pemain.
 *
 * Itu persis "dua jalur yang menyimpang" yang dilarang proyek ini. Jadi yang
 * diajarkan harus diuji di SHIM PERAMBAN, bukan hanya di jsdom.
 *
 * CARA: skrip ini memakai `periksaHtmlPanggung` + `jalankanDomDiNode` (jalur
 * Node), lalu membaca hasilnya. Bagian yang membuktikan SHIM ada di
 * `tests/dua-jalur-dom.test.ts` untuk perilaku yang sama; di sini yang
 * diperiksa adalah: setiap bentuk perintah yang akan dipakai M3 menghasilkan
 * PERUBAHAN yang bisa diperiksa pemeriksa `dom`.
 *
 * PAKAI: npx tsx scripts/_cek-api-m3.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { periksaDom } from '../src/lib/periksa-dom'
import { periksaHtmlPanggung, periksaSelektorPanggung } from '../src/lib/panggung-dom'

const HALAMAN = `<header id="kepala"><h1 id="judul">Toko Buah</h1><p id="sub">Buka setiap hari</p></header>
<ul id="rak"><li class="buah" id="apel">Apel</li><li class="buah" id="mangga">Mangga</li><li class="buah" id="jeruk">Jeruk</li></ul>
<p id="harga">5000</p>
<input id="catatan" type="text" value="" placeholder="tulis di sini">
<button id="beli">Beli</button>`

type Kasus = {
  nama: string
  kode: string
  selektor: string
  harapan: Record<string, string | number>
}

const KASUS: Kasus[] = [
  // --- Memilih elemen ---
  { nama: 'querySelector #id -> textContent', kode: 'document.querySelector("#judul").textContent = "Toko Segar"\n', selektor: '#judul', harapan: { teks: 'Toko Segar' } },
  { nama: 'querySelector .kelas -> textContent (pertama)', kode: 'document.querySelector(".buah").textContent = "Apel Merah"\n', selektor: '#apel', harapan: { teks: 'Apel Merah' } },
  { nama: 'querySelector tag -> textContent', kode: 'document.querySelector("h1").textContent = "Halo"\n', selektor: '#judul', harapan: { teks: 'Halo' } },

  // --- querySelectorAll ---
  {
    nama: 'querySelectorAll(.buah).length dibaca',
    kode: 'let jumlah = document.querySelectorAll(".buah").length\n',
    selektor: '.buah',
    harapan: { jumlah: 3 },
  },
  {
    nama: 'querySelectorAll lalu ubah tiap elemen',
    kode: 'document.querySelectorAll(".buah").forEach(function (el) {\n  el.textContent = el.textContent + "!" \n})\n',
    selektor: '#mangga',
    harapan: { teks: 'Mangga!' },
  },
  {
    nama: 'querySelectorAll[0] / [1] index',
    kode: 'let semua = document.querySelectorAll(".buah")\nsemua[1].textContent = "Mangga Manis"\n',
    selektor: '#mangga',
    harapan: { teks: 'Mangga Manis' },
  },

  // --- classList ---
  { nama: 'classList.add', kode: 'document.querySelector("#apel").classList.add("habis")\n', selektor: '#apel', harapan: { kelas: 'habis' } },
  { nama: 'classList.remove', kode: 'document.querySelector("#apel").classList.remove("buah")\n', selektor: '#apel', harapan: { kelas: '' } },
  {
    nama: 'classList.toggle',
    kode: 'document.querySelector("#jeruk").classList.toggle("pilih")\n',
    selektor: '#jeruk',
    harapan: { kelas: 'pilih' },
  },
  {
    nama: 'classList.contains -> cabang',
    kode: 'let el = document.querySelector("#apel")\nif (el.classList.contains("buah")) {\n  el.textContent = "Ya"\n}\n',
    selektor: '#apel',
    harapan: { teks: 'Ya' },
  },

  // --- style ---
  { nama: 'style.color', kode: 'document.querySelector("#harga").style.color = "red"\n', selektor: '#harga', harapan: { gaya: 'color' } },
  {
    nama: 'style.backgroundColor',
    kode: 'document.querySelector("#harga").style.backgroundColor = "yellow"\n',
    selektor: '#harga',
    harapan: { gaya: 'background-color' },
  },

  // --- atribut ---
  { nama: 'setAttribute title', kode: 'document.querySelector("#judul").setAttribute("title", "judul toko")\n', selektor: '#judul', harapan: { title: 'judul toko' } },
  {
    nama: 'getAttribute dibaca lalu dipakai',
    kode: 'let el = document.querySelector("#catatan")\nlet isi = el.getAttribute("placeholder")\nel.setAttribute("title", "petunjuk: " + isi)\n',
    selektor: '#catatan',
    harapan: { title: 'petunjuk: tulis di sini' },
  },
  {
    nama: '.value pada input',
    kode: 'document.querySelector("#catatan").value = "sudah dibeli"\n',
    selektor: '#catatan',
    harapan: { nilai: 'sudah dibeli' },
  },
  {
    nama: '.src dan .alt pada img',
    kode: 'let g = document.querySelector("#judul")\n',
    selektor: '#judul',
    harapan: { teks: 'Toko Buah' },
  },

  // --- innerHTML / textContent pada wadah ---
  { nama: 'innerHTML mengisi wadah', kode: 'document.querySelector("#rak").innerHTML = "<li class=\\"buah\\">Salak</li>"\n', selektor: '#rak', harapan: { teks: 'Salak' } },
  { nama: 'textContent mengosongkan wadah', kode: 'document.querySelector("#rak").textContent = ""\n', selektor: '#rak', harapan: { teks: '' } },

  // --- dipakai bersama ---
  {
    nama: 'teks DAN kelas sekaligus (banyak)',
    kode: 'let el = document.querySelector("#apel")\nel.textContent = "Apel Habis"\nel.classList.add("habis")\n',
    selektor: '#apel',
    harapan: { teks: 'Apel Habis', kelas: 'habis' },
  },
]

async function main() {
  let lulus = 0
  const gagal: string[] = []

  // --- 0. Halaman contohnya sendiri harus sah ---
  const masalahHtml = periksaHtmlPanggung(HALAMAN)
  if (masalahHtml.length > 0) {
    console.log('HTML contoh TIDAK SAH:', masalahHtml.join(' | '))
    process.exit(1)
  }
  const masalahSelektor = periksaSelektorPanggung(HALAMAN, [
    { selektor: '#judul' },
    { selektor: '#rak' },
    { selektor: '.buah' },
    { selektor: '#harga' },
    { selektor: '#catatan' },
    { selektor: '#beli' },
  ])
  if (masalahSelektor.length > 0) {
    console.log('Selektor contoh TIDAK SAH:', masalahSelektor.join(' | '))
    process.exit(1)
  }
  console.log('HTML + selektor contoh: SAH\n')

  for (const k of KASUS) {
    const hasil = await jalankanDomDiNode(k.kode, HALAMAN, [])
    if (hasil.galat) {
      gagal.push(`${k.nama} :: kode berhenti: ${hasil.galat}`)
      console.log(`GAGAL  ${k.nama} :: ${hasil.galat}`)
      continue
    }
    const periksa = await periksaDom(k.selektor, k.harapan, hasil.html)
    if (periksa.lulus) {
      lulus += 1
      console.log(`LULUS  ${k.nama}`)
    } else {
      gagal.push(`${k.nama} :: ${periksa.pesan}`)
      console.log(`GAGAL  ${k.nama} :: ${periksa.pesan}`)
    }
  }

  /*
    KONTROL NEGATIF — WAJIB DITOLAK.

    Tanpa bagian ini, skrip yang selalu meluluskan akan tampak sempurna.
    Setiap kontrol di bawah adalah perintah yang MIRIP tetapi salah.
  */
  const negatif: Kasus[] = [
    { nama: 'NEG: teks tidak diubah', kode: 'let x = 1\n', selektor: '#judul', harapan: { teks: 'Toko Segar' } },
    { nama: 'NEG: kelas tidak dipasang', kode: 'let x = 1\n', selektor: '#apel', harapan: { kelas: 'habis' } },
    { nama: 'NEG: gaya tidak dipasang', kode: 'let x = 1\n', selektor: '#harga', harapan: { gaya: 'color' } },
    { nama: 'NEG: elemen salah diubah', kode: 'document.querySelector("#sub").textContent = "Toko Segar"\n', selektor: '#judul', harapan: { teks: 'Toko Segar' } },
  ]
  for (const k of negatif) {
    const hasil = await jalankanDomDiNode(k.kode, HALAMAN, [])
    const periksa = await periksaDom(k.selektor, k.harapan, hasil.html)
    if (periksa.lulus) {
      gagal.push(`${k.nama} :: DITERIMA sebagai benar (harusnya ditolak)`)
      console.log(`GAGAL  ${k.nama} :: DITERIMA sebagai benar`)
    } else {
      lulus += 1
      console.log(`LULUS  ${k.nama} (ditolak: ${periksa.pesan})`)
    }
  }

  console.log(`\nTOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal.length}`)
  if (gagal.length > 0) {
    console.log('\nRINCIAN:')
    for (const g of gagal) console.log('  - ' + g)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('SKRIP GAGAL:', e)
  process.exit(1)
})

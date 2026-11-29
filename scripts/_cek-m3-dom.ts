/*
 * UJI MESIN DOM (M3–M5) — DAN KONTROL NEGATIF YANG WAJIB GAGAL.
 *
 * ==================================================================
 * KENAPA SKRIP INI WAJIB ADA, DAN KENAPA ISINYA SETENGAH "HARUS GAGAL"
 * ==================================================================
 *
 * Percobaan pertama menguji DOM memakai `jalankanPemeriksa` di lingkungan
 * Vitest (jsdom). SEMUA 9 kasus LULUS — padahal saat itu belum ada shim, belum
 * ada panggung, dan `jalankan-uji.ts` berakhir dengan `return { lulus: true }`
 * untuk setiap pemeriksa DOM. Itu uji yang hijau secara HAMPA: ia membuktikan
 * tidak ada apa-apa.
 *
 * Karena itu skrip ini punya DUA bagian:
 *
 *   A. KASUS BENAR — harus LULUS. Membuktikan mesin bisa menyatakan "benar".
 *   B. KONTROL NEGATIF — WAJIB GAGAL. Membuktikan mesin bukan pelulus semua.
 *
 * Tanpa bagian B, mesin yang selalu meluluskan akan tampak sempurna.
 *
 * PAKAI: npx tsx scripts/_cek-m3-dom.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import {
  periksaHtmlPanggung,
  periksaSelektorPanggung,
  hitungCocokSederhana,
} from '../src/lib/panggung-dom'

/** Halaman contoh — BUKAN halaman level mana pun, hanya untuk menguji mesin. */
const HALAMAN = `
  <h1 id="judul">Judul Awal</h1>
  <p id="pesan">belum ada</p>
  <div id="kotak" class="kotak">kotak</div>
  <ul id="daftar">
    <li class="item">Apel</li>
    <li class="item">Mangga</li>
    <li class="item">Jeruk</li>
  </ul>
  <img id="foto" src="awal.png" alt="foto">
  <button id="tombol">Klik</button>
  <input id="nama" value="">
`

type Kasus = {
  nama: string
  kode: string
  harapan: 'LULUS' | 'GAGAL'
  selektor: string
  cek: Record<string, string | number>
  picu?: { selektor: string; jenis: string }[]
}

const KASUS: Kasus[] = [
  // ------------------------------------------------------------------ A. BENAR
  {
    nama: 'querySelector + textContent',
    kode: 'document.querySelector("#judul").textContent = "Halo"',
    harapan: 'LULUS',
    selektor: '#judul',
    cek: { teks: 'Halo' },
  },
  {
    nama: 'querySelectorAll + forEach mengubah semua item',
    kode: 'document.querySelectorAll(".item").forEach((el) => { el.textContent = "x" })',
    harapan: 'LULUS',
    selektor: '.item',
    cek: { teks: 'x' },
  },
  {
    nama: 'setAttribute mengubah src',
    kode: 'document.querySelector("#foto").setAttribute("src", "kucing.png")',
    harapan: 'LULUS',
    selektor: '#foto',
    cek: { src: 'kucing.png' },
  },
  {
    nama: 'classList.add menambah kelas',
    kode: 'document.querySelector("#kotak").classList.add("aktif")',
    harapan: 'LULUS',
    selektor: '#kotak',
    cek: { kelas: 'aktif' },
  },
  {
    nama: 'style.color diterapkan',
    kode: 'document.querySelector("#judul").style.color = "merah"',
    harapan: 'LULUS',
    selektor: '#judul',
    cek: { gaya: 'color' },
  },
  {
    nama: 'createElement + appendChild menambah <li>',
    kode:
      'let daftar = document.querySelector("#daftar")\n' +
      'let baru = document.createElement("li")\n' +
      'baru.textContent = "Pisang"\n' +
      'daftar.appendChild(baru)',
    harapan: 'LULUS',
    selektor: '#daftar li',
    cek: { jumlah: 4 },
  },
  {
    nama: 'removeChild menghapus satu item',
    kode:
      'let daftar = document.querySelector("#daftar")\n' +
      'let pertama = document.querySelector("#daftar li")\n' +
      'daftar.removeChild(pertama)',
    harapan: 'LULUS',
    selektor: '#daftar li',
    cek: { jumlah: 2 },
  },
  {
    nama: 'innerHTML menyisipkan <b>',
    kode: 'document.querySelector("#kotak").innerHTML = "<b>Tebal</b>"',
    harapan: 'LULUS',
    selektor: '#kotak b',
    cek: { teks: 'Tebal' },
  },
  {
    nama: 'value input diubah',
    kode: 'document.querySelector("#nama").value = "Budi"',
    harapan: 'LULUS',
    selektor: '#nama',
    cek: { nilai: 'Budi' },
  },
  {
    nama: 'addEventListener + picu klik mengubah pesan',
    kode:
      'let tombol = document.querySelector("#tombol")\n' +
      'tombol.addEventListener("click", () => {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    harapan: 'LULUS',
    selektor: '#pesan',
    cek: { teks: 'diklik' },
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
  {
    nama: 'for-loop appendChild (M4 gabungan)',
    kode:
      'let daftar = document.querySelector("#daftar")\n' +
      'for (let i = 1; i <= 2; i += 1) {\n' +
      '  let li = document.createElement("li")\n' +
      '  li.textContent = "baru " + i\n' +
      '  daftar.appendChild(li)\n' +
      '}',
    harapan: 'LULUS',
    selektor: '#daftar li',
    cek: { jumlah: 5 },
  },
  {
    nama: 'querySelector turunan (anak di dalam induk)',
    kode:
      'let daftar = document.querySelector("#daftar")\n' +
      'let pertama = daftar.querySelector("li")\n' +
      'pertama.textContent = "PERTAMA"',
    harapan: 'LULUS',
    selektor: '#daftar li',
    cek: { teks: 'PERTAMA' },
  },

  // -------------------------------------------------------- B. KONTROL NEGATIF
  {
    nama: 'NEGATIF kode kosong tidak boleh lulus',
    kode: '',
    harapan: 'GAGAL',
    selektor: '#judul',
    cek: { teks: 'Halo' },
  },
  {
    nama: 'NEGATIF mengubah elemen yang salah',
    kode: 'document.querySelector("#pesan").textContent = "Halo"',
    harapan: 'GAGAL',
    selektor: '#judul',
    cek: { teks: 'Halo' },
  },
  {
    nama: 'NEGATIF menulis teks yang salah',
    kode: 'document.querySelector("#judul").textContent = "Bukan ini"',
    harapan: 'GAGAL',
    selektor: '#judul',
    cek: { teks: 'Halo' },
  },
  {
    nama: 'NEGATIF appendChild tanpa createElement',
    kode: 'document.querySelector("#daftar").textContent = "Pisang"',
    harapan: 'GAGAL',
    selektor: '#daftar li',
    cek: { jumlah: 4 },
  },
  {
    nama: 'NEGATIF addEventListener tanpa picu tidak mengubah apa pun',
    kode:
      'let tombol = document.querySelector("#tombol")\n' +
      'tombol.addEventListener("click", () => {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    harapan: 'GAGAL',
    selektor: '#pesan',
    cek: { teks: 'diklik' },
    // TANPA `picu`: pendengarnya terdaftar tetapi tidak pernah dipanggil.
  },
  {
    nama: 'NEGATIF memasang pendengar pada elemen yang salah',
    kode:
      'document.querySelector("#pesan").addEventListener("click", () => {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    harapan: 'GAGAL',
    selektor: '#pesan',
    cek: { teks: 'diklik' },
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
  {
    nama: 'NEGATIF gaya di properti yang tidak berpengaruh',
    kode: 'document.querySelector("#judul").style.fontSize = "40px"',
    harapan: 'GAGAL',
    selektor: '#judul',
    cek: { gaya: 'color' },
  },
  {
    nama: 'NEGATIF memakai nilai awal yang kebetulan cocok',
    kode: 'document.querySelector("#judul").textContent = "Judul Awal"',
    harapan: 'GAGAL',
    selektor: '#judul',
    cek: { teks: 'Halo' },
  },
]

async function main() {
  let lulus = 0
  const gagal: string[] = []

  for (const k of KASUS) {
    const pemeriksa = {
      tipe: 'dom' as const,
      selektor: k.selektor,
      harapan: k.cek,
    }
    let hasil: { lulus: boolean; pesan?: string }
    try {
      hasil = await jalankanPemeriksa(pemeriksa as never, k.kode, undefined, {
        html: HALAMAN,
        picu: k.picu ?? [],
      })
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e)
      gagal.push(`${k.nama} :: MELEMPAR: ${m}`)
      console.log(`LEMPAR ${k.nama} :: ${m}`)
      continue
    }

    const sesuai = k.harapan === 'LULUS' ? hasil.lulus === true : hasil.lulus === false
    if (sesuai) {
      lulus += 1
      console.log(`LULUS  ${k.nama}`)
    } else {
      const ket = `${k.nama} :: mesin bilang ${hasil.lulus ? 'LULUS' : 'GAGAL'}, seharusnya ${k.harapan}` +
        (hasil.pesan ? ` (${hasil.pesan})` : '')
      gagal.push(ket)
      console.log(`GAGAL  ${ket}`)
    }
  }

  // ---------------------------------------------------------- C. VALIDASI PANGGUNG
  const validasi: { nama: string; jalankan: () => string[] }[] = [
    {
      nama: 'HTML sah diterima',
      jalankan: () => periksaHtmlPanggung(HALAMAN),
    },
    {
      nama: 'HTML dengan <script> ditolak',
      jalankan: () => periksaHtmlPanggung(HALAMAN + '<script>alert(1)</script>'),
    },
    {
      nama: 'HTML dengan onclick ditolak',
      jalankan: () => periksaHtmlPanggung('<button id="t" onclick="x()">x</button>'),
    },
    {
      nama: 'HTML dengan <style> ditolak',
      jalankan: () => periksaHtmlPanggung('<style>p{color:red}</style><p id="a">a</p>'),
    },
    {
      nama: 'tag penutup tidak cocok ditolak',
      jalankan: () => periksaHtmlPanggung('<div id="a"><span>x</div>'),
    },
    {
      nama: 'id ganda ditolak',
      jalankan: () => periksaHtmlPanggung('<p id="a">1</p><p id="a">2</p>'),
    },
    {
      nama: 'selektor hantu di daftar elemen ditolak',
      jalankan: () =>
        periksaSelektorPanggung(HALAMAN, [{ selektor: '#tidak-ada' }, { selektor: '#judul' }]),
    },
    {
      nama: 'selektor semua ada diterima',
      jalankan: () =>
        periksaSelektorPanggung(HALAMAN, [{ selektor: '#judul' }, { selektor: '.item' }]),
    },
  ]

  console.log('\n--- Validasi panggung ---')
  for (const v of validasi) {
    const masalah = v.jalankan()
    const harusDitolak = v.nama.includes('ditolak')
    const sesuai = harusDitolak ? masalah.length > 0 : masalah.length === 0
    if (sesuai) {
      lulus += 1
      console.log(`LULUS  ${v.nama}${masalah.length > 0 ? ` :: ${masalah[0]}` : ''}`)
    } else {
      gagal.push(`${v.nama} :: ${masalah.length > 0 ? masalah.join(' | ') : '(tidak ada masalah terdeteksi)'}`)
      console.log(`GAGAL  ${v.nama}`)
    }
  }

  // Penghitung selektor sederhana harus setuju dengan HTML
  const jumlahItem = hitungCocokSederhana(HALAMAN, '.item')
  if (jumlahItem === 3) {
    lulus += 1
    console.log('LULUS  hitungCocokSederhana(".item") = 3')
  } else {
    gagal.push(`hitungCocokSederhana(".item") = ${jumlahItem}, seharusnya 3`)
    console.log(`GAGAL  hitungCocokSederhana(".item") = ${jumlahItem}, seharusnya 3`)
  }

  console.log(`\nTOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal.length}`)
  if (gagal.length > 0) {
    console.log('\nRINCIAN GAGAL:')
    for (const g of gagal) console.log('  - ' + g)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('SKRIP GAGAL:', e)
  process.exit(1)
})

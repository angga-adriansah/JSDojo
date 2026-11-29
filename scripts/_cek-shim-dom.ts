/*
 * MEMBUKTIKAN SHIM DOM BERJALAN — TANPA `document` DI LINGKUP GLOBAL.
 *
 * ==================================================================
 * KENAPA SKRIP INI HARUS ADA
 * ==================================================================
 *
 * Percobaan pertama menguji mesin DOM lewat Vitest dalam lingkungan jsdom.
 * Di sana `document` SUDAH ADA secara global, jadi kode pemain berjalan di atas
 * jsdom — bukan di atas shim — dan semua uji lulus tanpa satu pun baris shim
 * dijalankan. Uji yang hijau secara hampa.
 *
 * Skrip ini menghapus `document`/`window` global sebelum menjalankan apa pun,
 * lalu memakai `SKRIP_SHIM_DOM` seperti `skrip-worker.ts` memakainya:
 *
 *     new Function(SKRIP_SHIM_DOM + ';return shimBuatDokumen;')()
 *
 * Jadi kalau shim rusak, skrip ini GAGAL — tidak bisa tertutup jsdom.
 *
 * PAKAI: npx tsx scripts/_cek-shim-dom.ts
 */
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'

type Dokumen = {
  querySelector: (s: string) => unknown
  querySelectorAll: (s: string) => unknown[]
  getElementById: (s: string) => unknown
  createElement: (t: string) => unknown
}

/** Halaman contoh, sengaja bervariasi agar selektornya benar-benar diuji. */
const HALAMAN = `<h1 id="judul">Judul Awal</h1>
<p id="pesan">belum ada</p>
<div id="kotak" class="kotak">kotak</div>
<ul id="daftar"><li class="item">Apel</li><li class="item">Mangga</li><li class="item">Jeruk</li></ul>
<img id="foto" src="awal.png" alt="foto">
<button id="tombol">Klik</button>
<input id="nama" value="">`

type Kasus = { nama: string; kode: string; periksa: (d: Dokumen, html: string, tampilan: string) => string | null }

const KASUS: Kasus[] = [
  {
    nama: 'textContent menulis isi',
    kode: 'document.querySelector("#judul").textContent = "Halo"',
    periksa: (_d, html) => (html.includes('Halo') && !html.includes('Judul Awal') ? null : `html: ${html}`),
  },
  {
    nama: 'querySelectorAll mengubah semua .item',
    kode: 'document.querySelectorAll(".item").forEach(function (e) { e.textContent = "x" })',
    periksa: (_d, html) => (/x<\/li>\s*<li[^>]*>x<\/li>/.test(html) ? null : `html: ${html}`),
  },
  {
    nama: 'setAttribute mengubah src',
    kode: 'document.querySelector("#foto").setAttribute("src", "kucing.png")',
    periksa: (_d, html) => (html.includes('src="kucing.png"') ? null : `html: ${html}`),
  },
  {
    nama: 'classList.add menambah kelas',
    kode: 'document.querySelector("#kotak").classList.add("aktif")',
    periksa: (_d, html) => (html.includes('class="kotak aktif"') ? null : `html: ${html}`),
  },
  {
    nama: 'style.color MENULIS ATRIBUT style (bukan hanya objek)',
    kode: 'document.querySelector("#judul").style.color = "merah"',
    periksa: (_d, html, tampilan) => {
      if (!/style="[^"]*color:\s*merah/.test(html)) return `html tidak memuat atribut style: ${html}`
      if (!/color:\s*merah/.test(tampilan)) return `tampilan tidak memuat color: ${tampilan}`
      return null
    },
  },
  {
    nama: 'createElement + appendChild menambah <li>',
    kode:
      'var d = document.querySelector("#daftar")\n' +
      'var baru = document.createElement("li")\n' +
      'baru.textContent = "Pisang"\n' +
      'd.appendChild(baru)',
    periksa: (d, html) => {
      const li = d.querySelectorAll('#daftar li')
      if (li.length !== 4) return `jumlah li = ${li.length}, seharusnya 4 (${html})`
      return html.includes('Pisang') ? null : `html: ${html}`
    },
  },
  {
    nama: 'removeChild menghapus satu item',
    kode:
      'var d = document.querySelector("#daftar")\n' +
      'var pertama = document.querySelector("#daftar li")\n' +
      'd.removeChild(pertama)',
    periksa: (d, html) => {
      const li = d.querySelectorAll('#daftar li')
      if (li.length !== 2) return `jumlah li = ${li.length}, seharusnya 2 (${html})`
      return html.includes('Apel') ? 'Apel masih ada' : null
    },
  },
  {
    nama: 'innerHTML menyisipkan <b>',
    kode: 'document.querySelector("#kotak").innerHTML = "<b>Tebal</b>"',
    periksa: (d, html) => (d.querySelector('#kotak b') ? null : `html: ${html}`),
  },
  {
    nama: 'value input menulis atribut value',
    kode: 'document.querySelector("#nama").value = "Budi"',
    periksa: (_d, html) => (html.includes('value="Budi"') ? null : `html: ${html}`),
  },
  {
    nama: 'addEventListener + picu klik mengubah pesan',
    kode:
      'var t = document.querySelector("#tombol")\n' +
      't.addEventListener("click", function () {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    periksa: (_d, html) => (html.includes('diklik') ? null : `html: ${html}`),
  },
  {
    nama: 'querySelector turunan (di dalam induk)',
    kode:
      'var d = document.querySelector("#daftar")\n' +
      'd.querySelector("li").textContent = "PERTAMA"',
    periksa: (_d, html) => (html.includes('PERTAMA') ? null : `html: ${html}`),
  },
  {
    nama: 'getElementById + getAttribute',
    kode:
      'var el = document.getElementById("foto")\n' +
      'el.setAttribute("alt", "foto " + el.getAttribute("src"))',
    periksa: (_d, html) => (html.includes('alt="foto awal.png"') ? null : `html: ${html}`),
  },
  {
    nama: 'for-loop appendChild',
    kode:
      'var d = document.querySelector("#daftar")\n' +
      'for (var i = 1; i <= 2; i += 1) {\n' +
      '  var li = document.createElement("li")\n' +
      '  li.textContent = "baru " + i\n' +
      '  d.appendChild(li)\n' +
      '}',
    periksa: (d, html) => {
      const li = d.querySelectorAll('#daftar li')
      return li.length === 5 ? null : `jumlah li = ${li.length}, seharusnya 5 (${html})`
    },
  },
  // ------------------------------------------------------- KONTROL NEGATIF SHIM
  {
    nama: 'NEGATIF selektor salah -> null, bukan elemen acak',
    kode: 'var x = document.querySelector("#tidak-ada")',
    periksa: (d) => (d.querySelector('#tidak-ada') === null ? null : 'harusnya null'),
  },
  {
    nama: 'NEGATIF pendengar pada elemen salah tidak terpanggil',
    kode:
      'document.querySelector("#pesan").addEventListener("click", function () {\n' +
      '  document.querySelector("#pesan").textContent = "diklik"\n' +
      '})',
    periksa: (_d, html) => (html.includes('diklik') ? 'TERPANGGIL, seharusnya tidak' : null),
  },
  {
    nama: 'NEGATIF properti warna tak didukung TIDAK menulis atribut',
    kode: 'document.querySelector("#judul").style.fontSize = "40px"',
    periksa: (_d, html) => (/style="/.test(html) ? 'atribut style ditulis, seharusnya tidak' : null),
  },
]

/*
  SHIM DIMUAT SEKALI di sini, dengan cara yang SAMA dengan skrip-worker:
  `new Function` yang mengembalikan `shimBuatDokumen`. Kalau SKRIP_SHIM_DOM
  punya galat sintaks, baris ini yang meledak lebih dulu.
*/
// eslint-disable-next-line @typescript-eslint/no-implied-eval
const buatDokumen = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)() as (
  html: string,
) => Dokumen & { __htmlHasil: () => string; __htmlTampilan: () => string; __picu: (p: unknown[]) => void }

async function main() {
  /*
    BUKTI BAHWA SHIM YANG DIPAKAI, BUKAN jsdom:

    lingkungan tes proyek ini ber-`jsdom`, jadi `document` ada secara global.
    Kalau ia tidak dihapus, kode pemain bisa saja memakai jsdom dan skrip ini
    lulus tanpa menyentuh shim — persis kegagalan percobaan pertama.
  */
  const adaDomGlobal = typeof (globalThis as { document?: unknown }).document !== 'undefined'
  console.log(`document global sebelum dihapus: ${adaDomGlobal ? 'ADA (jsdom)' : 'tidak ada'}`)
  delete (globalThis as { document?: unknown }).document
  delete (globalThis as { window?: unknown }).window
  if (typeof (globalThis as { document?: unknown }).document !== 'undefined') {
    console.error('GAGAL menghapus document global — uji ini tidak sah.')
    process.exit(1)
  }

  let lulus = 0
  const gagal: string[] = []

  for (const k of KASUS) {
    const dokumen = buatDokumen(HALAMAN)
    let galat: string | null = null
    try {
      // Cara kerja skrip-worker: kode pemain dibungkus fungsi async.
      // `document` diberikan sebagai PARAMETER, tidak lewat global.
      const fn = new Function(
        'console',
        'document',
        `return (async function () {\n${k.kode}\n})()`,
      )
      await fn(
        { log: () => {}, error: () => {}, warn: () => {}, info: () => {} },
        dokumen,
      )
    } catch (e) {
      galat = e instanceof Error ? e.message : String(e)
    }

    if (galat) {
      gagal.push(`${k.nama} :: MELEMPAR: ${galat}`)
      console.log(`GAGAL  ${k.nama} :: melempar: ${galat}`)
      continue
    }

    // PICU kejadian setelah kode selesai — sama seperti `ambilHtml()`.
    if (k.nama.includes('addEventListener')) {
      dokumen.__picu([{ selektor: '#tombol', jenis: 'click' }])
    }

    const html = dokumen.__htmlHasil()
    const tampilan = dokumen.__htmlTampilan()
    const masalah = k.periksa(dokumen, html, tampilan)
    if (masalah) {
      gagal.push(`${k.nama} :: ${masalah}`)
      console.log(`GAGAL  ${k.nama} :: ${masalah}`)
    } else {
      lulus += 1
      console.log(`LULUS  ${k.nama}`)
    }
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

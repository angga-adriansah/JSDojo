/*
 * BUKTI API M4 — MEMBUAT & MENGHAPUS ELEMEN.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA SEBELUM 25 LEVEL M4 DITULIS
 * ==================================================================
 *
 * Di M3 cara ini terbukti menyelamatkan: level yang mengajarkan
 * `classList.toggle` bisa lolos di tes Node (jsdom punya semuanya) lalu
 * GAGAL di layar pemain, karena shim DOM kita bukan peramban. Menulis 25 level
 * di atas API yang belum diuji berarti mempertaruhkan 25 level sekaligus.
 *
 * Karena itu setiap bentuk perintah di bawah dijalankan lewat JALUR YANG SAMA
 * dengan yang dipakai `tests/konten.test.ts`: kode pemain dijalankan
 * `jalankanKodeUntukUji` (jsdom / shim), HTML hasilnya diperiksa `periksaDom`.
 * Bukan tiruan, bukan mock.
 *
 * SELAIN YANG HARUS LULUS, ada KONTROL NEGATIF: kode yang MEMANG salah harus
 * DITOLAK. Tanpa kontrol negatif, skrip ini hanya membuktikan "tidak ada galat",
 * bukan "pemeriksanya benar-benar memeriksa".
 *
 * PAKAI: npx tsx scripts/_cek-api-m4.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import type { LevelKonten } from '../src/lib/tipe'

let lulus = 0
let gagal = 0

type Bentuk = {
  nama: string
  html: string
  kode: string
  harapan: Record<string, string | number>
  selektor: string
  /** Untuk kontrol negatif: hasilnya HARUS ditolak. */
  harusDitolak?: boolean
}

const BENTUK: Bentuk[] = [
  // ---------------------------------------------------------------- createElement + appendChild
  {
    nama: 'createElement + appendChild + textContent',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: '#daftar',
    harapan: { teks: 'SatuDua' },
  },
  {
    nama: 'elemen baru menambah jumlah anak',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: 'li',
    harapan: { jumlah: 2 },
  },
  {
    nama: 'createElement dengan textContent langsung (tanpa appendChild) TIDAK masuk halaman',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
`,
    selektor: 'li',
    harapan: { jumlah: 1 },
  },
  {
    nama: 'elemen baru bisa diberi kelas lewat classList.add',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.classList.add("baru")
baru.textContent = "Dua"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: '.baru',
    harapan: { jumlah: 1 },
  },
  {
    nama: 'elemen baru bisa diberi id lewat setAttribute',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.setAttribute("id", "b")
baru.textContent = "Dua"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: '#b',
    harapan: { teks: 'Dua' },
  },
  {
    nama: 'elemen baru bisa diberi gaya lewat style',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
baru.style.color = "green"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: 'li',
    harapan: { jumlah: 2 },
  },
  // ---------------------------------------------------------------- insertBefore
  {
    /*
      BUKTI TAMBAHAN: gaya pada elemen BARU benar-benar terbaca pemeriksa.

      Bentuk di atas hanya membuktikan `li` bertambah. Bentuk ini membuktikan
      `baru.style.color` tersimpan di elemen yang SAMA yang disisipkan ke
      halaman — kalau shim membuat objek berbeda saat appendChild, warnanya
      akan hilang dan level M4 "hias baris baru" tidak akan pernah lulus.
    */
    nama: 'elemen baru: gaya bisa diperiksa lewat selektor uniknya',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.setAttribute("id", "b")
baru.textContent = "Dua"
baru.style.color = "green"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: '#b',
    harapan: { gaya: 'color' },
  },
  {
    nama: 'insertBefore menyisipkan di DEPAN',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Tiga</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
let daftar = document.querySelector("#daftar")
daftar.insertBefore(baru, document.querySelector("#b"))
`,
    selektor: '#daftar',
    harapan: { teks: 'SatuDuaTiga' },
  },
  {
    nama: 'insertBefore dengan acuan null = append (di belakang)',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
document.querySelector("#daftar").insertBefore(baru, null)
`,
    selektor: '#daftar',
    harapan: { teks: 'SatuDua' },
  },
  // ---------------------------------------------------------------- removeChild / remove
  {
    nama: 'removeChild menghapus anak',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul>',
    kode: `let daftar = document.querySelector("#daftar")
daftar.removeChild(document.querySelector("#a"))
`,
    selektor: 'li',
    harapan: { jumlah: 1 },
  },
  {
    nama: 'el.remove() menghapus elemen itu sendiri',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul>',
    kode: `document.querySelector("#a").remove()
`,
    selektor: 'li',
    harapan: { jumlah: 1 },
  },
  {
    nama: 'setelah remove, selektor tidak lagi menemukan',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul>',
    kode: `document.querySelector("#a").remove()
`,
    selektor: '#a',
    harapan: { ada: 0 },
  },
  // ---------------------------------------------------------------- innerHTML kosong
  {
    nama: 'innerHTML = "" mengosongkan anak (jumlah li lewat wadah)',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul>',
    kode: `document.querySelector("#daftar").innerHTML = ""
`,
    selektor: 'li',
    harapan: { ada: 0 },
  },
  {
    nama: 'innerHTML kosong: wadahnya masih ada',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `document.querySelector("#daftar").innerHTML = ""
`,
    selektor: '#daftar',
    harapan: { ada: 1 },
  },
  {
    nama: 'innerHTML kosong: anak-anaknya hilang',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li></ul>',
    kode: `document.querySelector("#daftar").innerHTML = ""
`,
    selektor: '#a',
    harapan: { ada: 0 },
  },
  // ---------------------------------------------------------------- pola penghitung
  {
    nama: 'membuat banyak elemen dengan forEach',
    html: '<ul id="daftar"><li class="item">Satu</li></ul>',
    kode: `let daftar = document.querySelector("#daftar")
;["Dua", "Tiga"].forEach(function (teks) {
  let baru = document.createElement("li")
  baru.textContent = teks
  daftar.appendChild(baru)
})
`,
    selektor: 'li',
    harapan: { jumlah: 3 },
  },
  {
    nama: 'urutan hasil forEach benar',
    html: '<ul id="daftar"></ul>',
    kode: `let daftar = document.querySelector("#daftar")
;["A", "B", "C"].forEach(function (t) {
  let el = document.createElement("li")
  el.textContent = t
  daftar.appendChild(el)
})
`,
    selektor: '#daftar',
    harapan: { teks: 'ABC' },
  },
  {
    nama: 'membuat elemen lalu mengisinya dengan innerHTML',
    html: '<div id="kotak"></div>',
    kode: `let kotak = document.querySelector("#kotak")
kotak.innerHTML = "<p>Halo</p>"
`,
    selektor: '#kotak',
    harapan: { teks: 'Halo' },
  },
  {
    nama: 'innerHTML kosong menghilangkan semua li',
    html: '<ul id="daftar"><li>Satu</li><li>Dua</li></ul>',
    kode: `document.querySelector("#daftar").innerHTML = ""
`,
    selektor: 'li',
    harapan: { ada: 0 },
  },
  {
    nama: 'appendChild memindahkan elemen yang sudah ada (bukan menggandakan)',
    html: '<div id="a"><p class="p" id="p1">Satu</p></div><div id="b"></div>',
    kode: `document.querySelector("#b").appendChild(document.querySelector("#p1"))
`,
    selektor: '.p',
    harapan: { jumlah: 1 },
  },
]

// ---------------------------------------------------------------- KONTROL NEGATIF
const NEGATIF: Bentuk[] = [
  {
    nama: 'NEG: createElement tanpa appendChild tidak menambah apa pun',
    html: '<ul id="daftar"><li class="item">Satu</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
`,
    selektor: 'li',
    harapan: { jumlah: 2 },
    harusDitolak: true,
  },
  {
    nama: 'NEG: removeChild tidak menghapus elemen lain',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul>',
    kode: `document.querySelector("#daftar").removeChild(document.querySelector("#a"))
`,
    selektor: '#a',
    harapan: { teks: 'Satu' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: innerHTML kosong tetap dikira berisi',
    html: '<ul id="daftar"><li>Satu</li></ul>',
    kode: `document.querySelector("#daftar").innerHTML = ""
`,
    selektor: '#daftar',
    harapan: { teks: 'Satu' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: insertBefore di belakang, bukan di depan',
    html: '<ul id="daftar"><li id="a">Satu</li><li id="b">Tiga</li></ul>',
    kode: `let baru = document.createElement("li")
baru.textContent = "Dua"
document.querySelector("#daftar").appendChild(baru)
`,
    selektor: '#daftar',
    harapan: { teks: 'SatuDuaTiga' },
    harusDitolak: true,
  },
]

function levelUji(b: Bentuk): LevelKonten {
  return {
    nomor: 1,
    judul: b.nama,
    instruksi: '-',
    penjelasan: { konsep: '-', fungsi: '-', caraPakai: '-', contoh: { keterangan: '-', kode: '-', hasil: '-' }, jebakan: [] },
    kodeAwal: '',
    solusiAcuan: b.kode,
    pemeriksa: { tipe: 'dom', selektor: b.selektor, harapan: b.harapan } as never,
    skor: { langkah: 0, bantuan: 0, konsep: 0, kebebasan: 0 },
    xp: 1,
    petunjuk: [],
    salahUmum: [],
    panggung: {
      html: b.html,
      elemen: [{ selektor: b.selektor, keterangan: '-' }],
    },
  }
}

/*
  DIBUNGKUS FUNGSI ASYNC, bukan top-level await: berkas ini dijalankan tsx
  dengan keluaran CJS, dan esbuild menolak `await` di tingkat teratas
  ("Top-level await is currently not supported with the cjs output format").
*/
async function main() {
  for (const b of [...BENTUK, ...NEGATIF]) {
    const level = levelUji(b)
    let hasil: { lulus: boolean; pesan?: string }
    try {
      /*
        JALUR YANG SAMA DENGAN TES, bukan tiruan.

        `tests/konten.test.ts` memanggil
        `jalankanPemeriksa(level.pemeriksa, kode, undefined, level.panggung)`.
        Kalau skrip ini memanggil fungsi lain, ia bisa membuktikan hal yang
        berbeda dari yang diukur tes — dan pembuktian itu tidak berarti apa-apa.
      */
      hasil = await jalankanPemeriksa(level.pemeriksa, b.kode, undefined, level.panggung ?? null)
    } catch (e) {
      hasil = { lulus: false, pesan: `GALAT: ${String(e)}` }
    }

    /*
      ==================================================================
      KONTROL NEGATIF HARUS DITOLAK KARENA ALASAN YANG BENAR
      ==================================================================

      TERUKUR saat skrip ini pertama ditulis: kesembilan belas bentuk positif
      GAGAL semua dengan "Cannot read properties of undefined (reading
      'flatMap')" — dan keempat kontrol negatif "LULUS". Kesimpulan yang salah
      kalau dibaca sekilas: "gerbangnya bekerja".

      Padahal kontrol negatif lulus karena kodenya GALAT, bukan karena
      pemeriksanya menolak. Setiap jawaban salah otomatis "ditolak" bila
      penjalannya rusak. Itu kontrol negatif PALSU.

      Karena itu kontrol negatif hanya dihitung benar bila hasilnya:
        (a) DITOLAK, dan
        (b) pesannya BUKAN galat penjalanan (tidak diawali "GALAT:"),
      sehingga yang menolak memang pemeriksa DOM.
    */
    const diharapkanLulus = !b.harusDitolak
    const galatPenjalan = (hasil.pesan ?? '').startsWith('GALAT:')
    const sesuai = hasil.lulus === diharapkanLulus && !galatPenjalan

    if (sesuai) {
      lulus += 1
      console.log(`LULUS  ${b.nama}`)
    } else {
      gagal += 1
      const arah = galatPenjalan
        ? 'penjalanan RUSAK (bukan penolakan yang sah)'
        : b.harusDitolak
          ? 'seharusnya DITOLAK tetapi LULUS'
          : 'seharusnya LULUS tetapi DITOLAK'
      console.log(`GAGAL  ${b.nama} — ${arah}`)
      if (hasil.pesan) console.log(`       pesan: ${hasil.pesan}`)
    }
  }

  console.log(`\nTOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal}`)
  if (gagal > 0) process.exit(1)
}

main()

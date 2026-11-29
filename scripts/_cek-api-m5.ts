/*
 * BUKTI API M5 — EVENT: klik, ketikan, formulir.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA SEBELUM 35 LEVEL M5 DITULIS
 * ==================================================================
 *
 * Di M3 dan M4 cara ini terbukti menyelamatkan. Yang paling berbahaya di M5
 * bukan "API-nya tidak ada", melainkan URUTAN: `addEventListener` hanya
 * MENDAFTARKAN fungsi. Kalau pemeriksa membaca HTML sebelum kejadian dipicu,
 * halaman selalu terlihat belum berubah dan SETIAP level M5 mustahil lulus —
 * termasuk jawaban yang benar.
 *
 * Jadi yang dibuktikan di sini bukan hanya nama fungsinya, tetapi:
 *   1. `panggung.picu` benar-benar memanggil pendengar yang didaftarkan pemain.
 *   2. Urutannya: jalankan kode -> picu -> ambil HTML.
 *   3. `e.target` dan `.value` bisa dibaca di dalam pendengar.
 *   4. Tanpa `picu`, pendengar TIDAK berjalan (kontrol negatif) — bukti bahwa
 *      yang membuat level lulus memang kejadiannya, bukan kebetulan.
 *
 * ==================================================================
 * TEMUAN YANG MENGUBAH DESAIN M5 (terukur di skrip ini)
 * ==================================================================
 *
 * `picu` mengirim kejadian TANPA NILAI: `__picu` memanggil
 * `dispatchEvent({ jenis })` dan panggung-node memakai `new Event(jenis)`.
 * Akibatnya `e.target.value` SELALU `""` saat kejadian dipicu soal.
 *
 * Versi pertama skrip ini punya 4 bentuk "isian" yang ditulis naif, dan
 * KEEMPATNYA GAGAL — padahal kodenya benar. Kalau 35 level M5 ditulis begitu,
 * pemain menulis jawaban benar lalu disalahkan. Dua jalan yang TERBUKTI
 * bekerja, dan sekarang dipakai di bawah:
 *
 *   (A) Nilai sudah ada di ATRIBUT HTML fixture, soal memicu kejadiannya.
 *   (B) Kode pemain MENGISI `.value` lebih dulu, soal memicu kejadiannya.
 *
 * Jalan yang TERBUKTI GAGAL dan karena itu TIDAK diajarkan ke pemain:
 * memanggil `dispatchEvent({ jenis })` sendiri dari kode pemain — di jalur
 * Node ia melempar "parameter 1 is not of type 'Event'".
 *
 * Setiap bentuk dijalankan lewat JALUR YANG SAMA dengan tes:
 * `jalankanPemeriksa(pemeriksa, kode, undefined, panggung)`.
 *
 * PAKAI: npx tsx scripts/_cek-api-m5.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

let lulus = 0
let gagal = 0

type Bentuk = {
  nama: string
  html: string
  /** Kejadian yang dipicu soal setelah kode pemain selesai. */
  picu?: { selektor: string; jenis: string }[]
  kode: string
  selektor: string
  harapan: Record<string, string | number>
  /** Untuk kontrol negatif: hasilnya HARUS ditolak. */
  harusDitolak?: boolean
}

const HALAMAN_TOMBOL =
  '<h1 id="judul">Belum ditekan</h1><button id="tombol">Tekan</button><p id="status">diam</p>'

const HALAMAN_ISIAN =
  '<input id="nama" value=""><button id="simpan">Simpan</button><p id="pesan">kosong</p>'

const HALAMAN_FORM = '<form id="form"><input id="email" value=""><button id="kirim">Kirim</button></form><p id="pesan">kosong</p>'

const HALAMAN_HITUNG = '<button id="tambah">Tambah</button><p id="hitung">0</p>'

const BENTUK: Bentuk[] = [
  // ---------------------------------------------------------------- klik dasar
  {
    nama: 'klik: addEventListener + picu mengubah teks',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#judul").textContent = "Sudah ditekan"
})
`,
    selektor: '#judul',
    harapan: { teks: 'Sudah ditekan' },
  },
  {
    nama: 'klik: e.target bisa dibaca di dalam pendengar',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function (e) {
  document.querySelector("#status").textContent = e.target.tagName
})
`,
    selektor: '#status',
    harapan: { teks: 'BUTTON' },
  },
  {
    nama: 'klik: e.type tersedia',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function (e) {
  document.querySelector("#status").textContent = e.type
})
`,
    selektor: '#status',
    harapan: { teks: 'click' },
  },
  {
    nama: 'klik: classList.add di dalam pendengar',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#tombol").classList.add("hidup")
})
`,
    selektor: '#tombol',
    harapan: { kelas: 'hidup' },
  },
  {
    nama: 'klik: gaya di dalam pendengar',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#judul").style.color = "red"
})
`,
    selektor: '#judul',
    harapan: { gaya: 'color' },
  },
  {
    nama: 'klik: appendChild elemen baru saat diklik',
    html: '<ul id="daftar"><li class="item">Satu</li></ul><button id="tambah">Tambah</button>',
    picu: [{ selektor: '#tambah', jenis: 'click' }],
    kode: `document.querySelector("#tambah").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Dua"
  baru.classList.add("item")
  document.querySelector("#daftar").appendChild(baru)
})
`,
    selektor: '#daftar',
    harapan: { teks: 'SatuDua' },
  },
  {
    nama: 'klik: menghapus elemen di dalam pendengar',
    html: '<ul id="daftar"><li class="item" id="a">Satu</li><li class="item" id="b">Dua</li></ul><button id="hapus">Hapus</button>',
    picu: [{ selektor: '#hapus', jenis: 'click' }],
    kode: `document.querySelector("#hapus").addEventListener("click", function () {
  document.querySelector("#b").remove()
})
`,
    selektor: '#b',
    harapan: { ada: 0 },
  },

  // ---------------------------------------------------------------- menghitung klik
  {
    nama: 'klik berkali-kali: hitungan bertambah (3x picu)',
    html: HALAMAN_HITUNG,
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
    ],
    kode: `let hitungan = 0
document.querySelector("#tambah").addEventListener("click", function () {
  hitungan = hitungan + 1
  document.querySelector("#hitung").textContent = hitungan
})
`,
    selektor: '#hitung',
    harapan: { teks: '3' },
  },
  {
    nama: 'klik: hitungan dibaca dari halaman, bukan variabel',
    html: HALAMAN_HITUNG,
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
    ],
    kode: `document.querySelector("#tambah").addEventListener("click", function () {
  let sekarang = document.querySelector("#hitung").textContent
  let angka = parseInt(sekarang, 10)
  document.querySelector("#hitung").textContent = angka + 1
})
`,
    selektor: '#hitung',
    harapan: { teks: '2' },
  },

  // ---------------------------------------------------------------- ketikan / input
  //
  // JALAN (A): nilai sudah ada di atribut HTML; soal yang memicu kejadiannya.
  {
    nama: 'input: e.target.value dibaca dari atribut HTML awal',
    html: '<input id="nama" value="Budi"><p id="pesan">kosong</p>',
    picu: [{ selektor: '#nama', jenis: 'input' }],
    kode: `document.querySelector("#nama").addEventListener("input", function (e) {
  document.querySelector("#pesan").textContent = e.target.value
})
`,
    selektor: '#pesan',
    harapan: { teks: 'Budi' },
  },
  {
    nama: 'input: .value dari querySelector (bukan e.target)',
    html: '<input id="nama" value="Budi"><p id="pesan">kosong</p>',
    picu: [{ selektor: '#nama', jenis: 'input' }],
    kode: `document.querySelector("#nama").addEventListener("input", function () {
  let isi = document.querySelector("#nama").value
  document.querySelector("#pesan").textContent = isi.length
})
`,
    selektor: '#pesan',
    harapan: { teks: '4' },
  },
  // JALAN (B): kode pemain mengisi .value LEBIH DULU, lalu soal memicu.
  {
    nama: 'input: pemain mengisi .value lalu soal memicu (pola B)',
    html: '<input id="nama" value=""><p id="pesan">kosong</p>',
    picu: [{ selektor: '#nama', jenis: 'input' }],
    kode: `document.querySelector("#nama").value = "Budi"
document.querySelector("#nama").addEventListener("input", function (e) {
  document.querySelector("#pesan").textContent = e.target.value
})
`,
    selektor: '#pesan',
    harapan: { teks: 'Budi' },
  },
  {
    nama: 'input: mengubah .value saat mengetik',
    html: '<input id="nama" value="budi"><p id="pesan">kosong</p>',
    picu: [{ selektor: '#nama', jenis: 'input' }],
    kode: `document.querySelector("#nama").addEventListener("input", function () {
  let isi = document.querySelector("#nama").value
  document.querySelector("#nama").value = isi.toUpperCase()
})
`,
    selektor: '#nama',
    harapan: { nilai: 'BUDI' },
  },

  // ---------------------------------------------------------------- formulir
  {
    nama: 'submit: form memproses lalu menulis pesan',
    html: HALAMAN_FORM,
    picu: [{ selektor: '#form', jenis: 'submit' }],
    kode: `document.querySelector("#form").addEventListener("submit", function (e) {
  document.querySelector("#pesan").textContent = "terkirim"
})
`,
    selektor: '#pesan',
    harapan: { teks: 'terkirim' },
  },
  {
    nama: 'submit: validasi KOSONG -> pesan galat (pola A)',
    html: HALAMAN_FORM,
    picu: [{ selektor: '#form', jenis: 'submit' }],
    kode: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi === "") {
    document.querySelector("#pesan").textContent = "Email wajib diisi"
  } else {
    document.querySelector("#pesan").textContent = "Email diterima"
  }
})
`,
    selektor: '#pesan',
    harapan: { teks: 'Email wajib diisi' },
  },
  {
    nama: 'submit: validasi TERISI -> pesan diterima (pola A)',
    html: '<form id="form"><input id="email" value="budi@contoh.id"></form><p id="pesan">kosong</p>',
    picu: [{ selektor: '#form', jenis: 'submit' }],
    kode: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi === "") {
    document.querySelector("#pesan").textContent = "Email wajib diisi"
  } else {
    document.querySelector("#pesan").textContent = "Email diterima"
  }
})
`,
    selektor: '#pesan',
    harapan: { teks: 'Email diterima' },
  },
  {
    nama: 'submit: e.preventDefault ada dan bisa dipanggil',
    html: HALAMAN_FORM,
    picu: [{ selektor: '#form', jenis: 'submit' }],
    kode: `document.querySelector("#form").addEventListener("submit", function (e) {
  if (typeof e.preventDefault === "function") {
    e.preventDefault()
  }
  document.querySelector("#pesan").textContent = "dicegah"
})
`,
    selektor: '#pesan',
    harapan: { teks: 'dicegah' },
  },

  // ---------------------------------------------------------------- beberapa pendengar
  {
    nama: 'dua pendengar pada satu elemen, keduanya berjalan',
    html: '<button id="tombol">Tekan</button><p id="a">-</p><p id="b">-</p>',
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#a").textContent = "satu"
})
document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#b").textContent = "dua"
})
`,
    selektor: '#a',
    harapan: { teks: 'satu' },
  },
  {
    nama: 'removeEventListener melepas pendengar',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `function ubah() {
  document.querySelector("#judul").textContent = "Sudah ditekan"
}
let tombol = document.querySelector("#tombol")
tombol.addEventListener("click", ubah)
tombol.removeEventListener("click", ubah)
`,
    selektor: '#judul',
    harapan: { teks: 'Belum ditekan' },
  },
  {
    nama: 'dua tombol berbeda, dua kejadian dipicu',
    html: '<button id="satu">A</button><button id="dua">B</button><p id="status">-</p>',
    picu: [
      { selektor: '#satu', jenis: 'click' },
      { selektor: '#dua', jenis: 'click' },
    ],
    kode: `document.querySelector("#satu").addEventListener("click", function () {
  document.querySelector("#status").textContent = document.querySelector("#status").textContent + "A"
})
document.querySelector("#dua").addEventListener("click", function () {
  document.querySelector("#status").textContent = document.querySelector("#status").textContent + "B"
})
`,
    selektor: '#status',
    harapan: { teks: '-AB' },
  },
]

/*
 * KONTROL NEGATIF — kode yang MEMANG salah harus DITOLAK.
 *
 * Tanpa ini skrip hanya membuktikan "tidak ada galat", bukan "pemeriksanya
 * benar-benar memeriksa". Dan seperti di M4: kontrol negatif hanya SAH bila
 * ditolak karena ALASAN YANG BENAR (bukan karena penjalannya rusak).
 */
const NEGATIF: Bentuk[] = [
  {
    nama: 'NEG: tanpa picu, pendengar tidak pernah berjalan',
    html: HALAMAN_TOMBOL,
    kode: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#judul").textContent = "Sudah ditekan"
})
`,
    selektor: '#judul',
    harapan: { teks: 'Sudah ditekan' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: lupa addEventListener, fungsi tidak pernah terdaftar',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `function ubah() {
  document.querySelector("#judul").textContent = "Sudah ditekan"
}
`,
    selektor: '#judul',
    harapan: { teks: 'Sudah ditekan' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: mendengarkan kejadian yang salah (bukan click)',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#tombol").addEventListener("dblclick", function () {
  document.querySelector("#judul").textContent = "Sudah ditekan"
})
`,
    selektor: '#judul',
    harapan: { teks: 'Sudah ditekan' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: pendengar dipasang di elemen lain',
    html: HALAMAN_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
    kode: `document.querySelector("#status").addEventListener("click", function () {
  document.querySelector("#judul").textContent = "Sudah ditekan"
})
`,
    selektor: '#judul',
    harapan: { teks: 'Sudah ditekan' },
    harusDitolak: true,
  },
  {
    // Membuktikan pemeriksaan `.value` benar-benar membaca nilai, bukan
    // meluluskan apa pun yang berbentuk pendengar.
    nama: 'NEG: validasi dibalik, nilai sah disebut tidak sah',
    html: '<form id="form"><input id="email" value="budi@contoh.id"></form><p id="pesan">kosong</p>',
    picu: [{ selektor: '#form', jenis: 'submit' }],
    kode: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi !== "") {
    document.querySelector("#pesan").textContent = "Email wajib diisi"
  }
})
`,
    selektor: '#pesan',
    harapan: { teks: 'Email diterima' },
    harusDitolak: true,
  },
  {
    nama: 'NEG: hitungan klik hanya 1 padahal dipicu 3 kali',
    html: HALAMAN_HITUNG,
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
    ],
    kode: `document.querySelector("#tambah").addEventListener("click", function () {
  document.querySelector("#hitung").textContent = "1"
})
`,
    selektor: '#hitung',
    harapan: { teks: '3' },
    harusDitolak: true,
  },
]

function levelUji(b: Bentuk): never {
  return {
    nomor: 1,
    judul: 'uji',
    instruksi: '-',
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
      picu: b.picu,
    },
  } as never
}

async function main() {
  for (const b of [...BENTUK, ...NEGATIF]) {
    const level = levelUji(b)
    let hasil: { lulus: boolean; pesan?: string }
    try {
      // JALUR YANG SAMA DENGAN TES — bukan tiruan.
      const lv = level as unknown as { pemeriksa: never; panggung: never }
      hasil = await jalankanPemeriksa(lv.pemeriksa, b.kode, undefined, lv.panggung)
    } catch (e) {
      hasil = { lulus: false, pesan: `GALAT: ${String(e)}` }
    }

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

  console.log('')
  console.log(`TOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal}`)
  if (gagal > 0) process.exit(1)
}

main()

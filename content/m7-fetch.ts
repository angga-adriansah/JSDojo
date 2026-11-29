/**
 * M7 — ASYNC-2: FETCH, JSON, ERROR. 25 level, 8 tahap.
 * Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Mengambil data dari internet, mengubahnya dengan JSON, dan menangani
 *    kegagalannya."
 *
 * ==================================================================
 * KENAPA `fetch` DI SINI TIRUAN, DAN KENAPA ITU TETAP JUJUR
 * ==================================================================
 *
 * Keputusan lengkap: `docs/_keputusan-m7-fetch.md`.
 *
 * Sandbox ini TIDAK memberi akses jaringan, dan itu memang harus dipertahankan:
 * PERIKSA wajib di bawah 50 ms dengan hasil yang sama setiap kali, dan kode
 * pemain datang dari kolom editor — membiarkannya menghubungi alamat sembarang
 * adalah risiko keamanan (terukur: `docs/_temuan-sandbox-global.md`).
 *
 * Tetapi seluruh isi materi ini TIDAK butuh internet:
 *
 *   `respons.ok` · `respons.status` · `await respons.json()` · `JSON.parse`
 *   · objek bersarang · `try/catch` · menampilkan hasil ke DOM
 *
 * Yang butuh internet hanyalah PENGIRIMAN paketnya, dan itu bukan yang diuji
 * soal mana pun. Jadi `fetch` di sini tiruan (`src/lib/fetch-tiruan.ts`) yang
 * bentuknya SAMA dengan aslinya — termasuk dua perilaku yang paling sering
 * disalahpahami:
 *
 *   1. `fetch` HANYA menolak bila gagal MENGHUBUNGI. Jawaban 404/500 tetap
 *      berupa respons dengan `ok === false`, bukan penolakan.
 *   2. `response.json()` MELEMPAR bila isinya bukan JSON sah.
 *
 * Keduanya diuji di `tests/fetch-tiruan.test.ts`, karena kalau tiruannya salah
 * di titik itu, pemain belajar perilaku yang tidak ada di peramban.
 *
 * ==================================================================
 * ADEGAN: DATA YANG DATANG DARI TEMPAT LAIN
 * ==================================================================
 *
 * Tema M7 diambil dari MATERINYA, bukan dari kebiasaan. M6 tentang MENUNGGU
 * (sesuatu yang belum ada lalu ada). M7 tentang DATA YANG DIAMBIL DARI LUAR —
 * jadi adegannya adalah petugas yang mencatat apa yang dilaporkan tempat lain:
 *
 *   tahap 1–2  POS BURUNG      — laporan dari penjuru hutan, satu per satu
 *   tahap 3–4  PERPUSTAKAAN    — daftar buku dari katalog pusat
 *   tahap 5–6  PASAR IKAN      — harga dari pedagang, dan gagal menghubungi
 *   tahap 7–8  STASIUN CUACA   — laporan cuaca berkala dan ujian
 *
 * Setiap adegan punya makhluk yang BERUBAH karena kodenya benar, bukan
 * hiasan: burung baru hinggap saat laporannya terbaca, rak terisi saat
 * katalognya diurai, ikan muncul saat harganya datang.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/**
 * Skor tiap langkah: `[langkah, bantuan, konsep, kebebasan]`.
 *
 * Artinya sama dengan M1–M6 supaya satu di seluruh aplikasi. Nilainya NAIK
 * MONOTON sepanjang materi (§8-3) dan level ujian selalu tertinggi.
 */
function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

/* ===========================================================================
   HALAMAN (PANGGUNG) — satu per tahap.
   =========================================================================== */

/**
 * TAHAP 1–2 (level 1–7) — POS BURUNG.
 *
 * Yang diajarkan: memanggil `fetch`, memeriksa `ok`, mengurai dengan `json()`,
 * lalu membaca satu nilai dari hasilnya. Halaman ini papan laporan: satu baris
 * kosong yang diisi saat laporannya terbaca.
 */
const POS_BURUNG = `<header id="kepala">
  <h1 id="judul">Pos Burung</h1>
  <p id="status">menunggu laporan</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Laporan dari hutan</h2>
  <p id="pesan">belum ada laporan</p>
  <p id="nama">-</p>
  <p id="jumlah">0</p>
  <p id="kode">-</p>
</section>`

/**
 * TAHAP 3–4 (level 8–13) — PERPUSTAKAAN.
 *
 * Yang diajarkan: `JSON.parse`/`stringify`, objek bersarang, dan array hasil
 * urai. Halaman ini rak buku: pemain melihat raknya terisi satu per satu.
 */
const PERPUSTAKAAN = `<header id="kepala">
  <h1 id="judul">Perpustakaan</h1>
  <p id="status">rak kosong</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Katalog pusat</h2>
  <ul id="daftar"></ul>
  <p id="pesan">belum ada katalog</p>
  <p id="jumlah">0</p>
  <p id="penulis">-</p>
</section>`

/**
 * TAHAP 5–6 (level 14–19) — PASAR IKAN.
 *
 * Yang diajarkan: kegagalan jaringan, status >= 400, `try/catch`, dan
 * `json()` yang melempar. Halaman ini pasar: harga muncul kalau pedagangnya
 * terjangkau, pesan gagal kalau tidak.
 */
const PASAR_IKAN = `<header id="kepala">
  <h1 id="judul">Pasar Ikan</h1>
  <p id="status">pasar sepi</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Harga pedagang</h2>
  <p id="pesan">belum memeriksa</p>
  <p id="harga">-</p>
  <p id="ikan">0</p>
  <p id="kode">-</p>
</section>`

/**
 * TAHAP 7–8 (level 20–25) — STASIUN CUACA.
 *
 * Yang diajarkan: menggabungkan semuanya — ambil, urai, tampilkan, tangani
 * gagal — lalu ujian. Halaman ini sengaja baru supaya pemain membaca panel
 * "Elemen di halaman", bukan menghafal nama dari tahap sebelumnya.
 */
const STASIUN = `<header id="kepala">
  <h1 id="judul">Stasiun Cuaca</h1>
  <p id="status">belum ada data</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Laporan cuaca</h2>
  <ul id="daftar"></ul>
  <p id="pesan">belum diambil</p>
  <p id="suhu">-</p>
  <p id="kota">-</p>
  <button id="ambil">Ambil laporan</button>
</section>`

const level: LevelKonten[] = []

level.push({
  nomor: 1,
  judul: 'Mengambil laporan pertama',
  instruksi:
    'Ambil `/api/burung` dengan `await fetch(...)`. Lalu tulis `respons.status` ke `#kode`. Soal menyediakan alamat itu; alamat lain tidak bisa dihubungi.',
  penjelasan: {
    konsep:
      '`fetch` meminta sesuatu ke alamat lain dan mengembalikan JANJI berisi respons. Karena itu ia di-`await`, persis seperti janji lain di materi sebelumnya. Respons itu bukan datanya — ia amplopnya: berisi status dan badan yang belum diurai.',
    fungsi:
      'Hampir semua aplikasi menampilkan data yang tidak ikut terkirim bersama halaman. Data itu diambil susulan dari server. `fetch` adalah cara peramban mengambilnya tanpa memuat ulang halaman.',
    caraPakai:
      'Tulis `let respons = await fetch("/api/burung")`, lalu `respons.status` berisi angka seperti `200`.',
    contoh: {
      keterangan: 'Mengambil dan membaca statusnya:',
      kode: 'let r = await fetch("/api/katalog")\ndocument.querySelector("#status").textContent = String(r.status)',
      hasil: '#status berisi "200"',
    },
    jebakan: [
      'Lupa `await`, sehingga yang tertulis `[object Promise]`.',
      'Mengira `respons` langsung berisi datanya; datanya ada di badan, perlu `.json()`.',
      'Menulis `fetch("/api/burung")` tanpa alamat lengkap di peramban sungguhan — di sini alamatnya memang relatif, sama seperti di aplikasi.',
    ],
  },
  kodeAwal: `// fetch("/api/burung") meminta laporan ke alamat itu.
// Ia mengembalikan JANJI, jadi perlu await.

let respons = // ambil laporan di sini
document.querySelector("#kode").textContent = String(respons.status)
`,
  solusiAcuan: `let respons = await fetch("/api/burung")
document.querySelector("#kode").textContent = String(respons.status)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#kode',
    harapan: { teks: '200' },
  } as never,
  skor: skor(5, 7, 7, 4), // L1 = 23
  xp: 20,
  petunjuk: [
    'Kata kuncinya `await fetch(...)` — tanpa `await` yang kamu pegang janjinya, bukan responsnya.',
    'Tulis `let respons = await fetch("/api/burung")`.',
    '`respons.status` adalah angka, jadi ubah dengan `String(...)` sebelum ditulis.',
  ],
  salahUmum: [
    '// Salah: tanpa await, `respons` berisi janji dan `.status` undefined.\nlet respons = fetch("/api/burung")\ndocument.querySelector("#kode").textContent = String(respons.status)\n',
    '// Salah: alamatnya salah, jadi tidak bisa dihubungi.\nlet respons = await fetch("/api/kolam")\ndocument.querySelector("#kode").textContent = String(respons.status)\n',
    '// Salah: membaca isi badan, bukan statusnya.\nlet respons = await fetch("/api/burung")\nlet data = await respons.json()\ndocument.querySelector("#kode").textContent = data.nama\n',
  ],
  adegan: {
    pesan: 'Burung pos datang membawa amplop laporan — baru bisa dibuka setelah ditunggu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 0, tag: 'respons' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#kode', keterangan: 'harus berisi "200"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },
    },
  },
})

level.push({
  nomor: 2,
  judul: 'Membuka amplopnya dengan json',
  instruksi:
    'Ambil `/api/burung`, lalu urai badannya dengan `await respons.json()`. Tulis `data.nama` ke `#nama`. Soal menyediakan `data` berisi `nama` dan `jumlah`.',
  penjelasan: {
    konsep:
      'Badan respons datang sebagai TEKS, bukan objek. `respons.json()` mengubah teks itu menjadi objek JavaScript. Ia sendiri mengembalikan janji, jadi perlu `await` kedua — respons dan badannya ditunggu terpisah.',
    fungsi:
      'Ini bentuk yang dipakai di hampir semua pengambilan data: satu `await` untuk respons, satu lagi untuk badannya. Melewatkan yang kedua membuat kamu memegang janji, bukan objek.',
    caraPakai:
      'Tulis `let data = await respons.json()`, lalu `data.nama` bisa dibaca seperti properti biasa.',
    contoh: {
      keterangan: 'Mengurai lalu membaca satu properti:',
      kode: 'let r = await fetch("/api/katalog")\nlet katalog = await r.json()\ndocument.querySelector("#judul").textContent = katalog.judul',
      hasil: '#judul berisi judul katalog',
    },
    jebakan: [
      'Menulis `respons.json()` tanpa `await`, sehingga `data` berisi janji.',
      'Menulis `JSON.parse(respons)` — `respons` bukan teks, badannya yang teks.',
      'Mengira `json` itu properti; ia metode, harus dipanggil `()`.',
    ],
  },
  kodeAwal: `// Badan respons masih berupa TEKS. .json() mengubahnya jadi objek.
// .json() juga mengembalikan janji, jadi perlu await kedua.

let respons = await fetch("/api/burung")
let data = // urai badannya di sini
document.querySelector("#nama").textContent = data.nama
`,
  solusiAcuan: `let respons = await fetch("/api/burung")
let data = await respons.json()
document.querySelector("#nama").textContent = data.nama
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#nama',
    harapan: { teks: 'Kenari' },
  } as never,
  skor: skor(5, 7, 7, 4), // L2 = 23
  xp: 20,
  petunjuk: [
    '`respons.json()` mengubah teks badan menjadi objek.',
    'Ia mengembalikan janji, jadi tulis `let data = await respons.json()`.',
    'Sesudah itu `data.nama` bisa dibaca seperti biasa.',
  ],
  salahUmum: [
    '// Salah: tanpa await, `data` berisi janji dan `.nama` undefined.\nlet respons = await fetch("/api/burung")\nlet data = respons.json()\ndocument.querySelector("#nama").textContent = data.nama\n',
    '// Salah: `respons` bukan teks, jadi JSON.parse gagal.\nlet respons = await fetch("/api/burung")\nlet data = JSON.parse(respons)\ndocument.querySelector("#nama").textContent = data.nama\n',
    '// Salah: `json` dipakai sebagai properti, bukan dipanggil.\nlet respons = await fetch("/api/burung")\nlet data = await respons.json\ndocument.querySelector("#nama").textContent = data.nama\n',
  ],
  adegan: {
    pesan: 'Amplopnya dibuka, dan nama burung yang melapor terbaca di papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 1 },
      { jenis: 'burung', jumlah: 2, baris: 0, tag: 'data' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#nama', keterangan: 'harus berisi "Kenari"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },
    },
  },
})

level.push({
  nomor: 3,
  judul: 'Memeriksa ok sebelum memakai',
  instruksi:
    'Soal menyiapkan variabel `alamat` — bisa berisi alamat yang sehat, bisa berisi alamat yang menjawab 500. Ambil `alamat` itu dengan `fetch`, lalu tulis `"berhasil"` ke `#pesan` bila `respons.ok` benar, dan `"gagal"` bila tidak.',
  penjelasan: {
    konsep:
      '`fetch` TIDAK menolak ketika server menjawab 404 atau 500. Ia menolak hanya bila gagal MENGHUBUNGI. Jadi jawaban "server error" tetap datang sebagai respons biasa, dengan `respons.ok` bernilai `false`.',
    fungsi:
      'Ini kesalahpahaman paling umum tentang `fetch`: orang mengira `try/catch` sudah cukup untuk menangani server error. Tidak — server yang menjawab 500 tidak melempar apa pun, dan kode yang tidak memeriksa `ok` akan mencoba mengurai halaman galat sebagai data.',
    caraPakai:
      'Tulis `if (respons.ok) { ... } else { ... }` sesudah `await fetch(alamat)`.',
    contoh: {
      keterangan: 'Memeriksa ok sebelum mengurai:',
      kode: 'let r = await fetch("/api/harga")\nif (r.ok) {\n  document.querySelector("#pesan").textContent = "ada data"\n} else {\n  document.querySelector("#pesan").textContent = "server menolak"\n}',
      hasil: '#pesan berisi salah satu, menurut statusnya',
    },
    jebakan: [
      'Mengira `fetch` melempar pada 500, lalu hanya mengandalkan `catch`.',
      'Memeriksa `respons.status === 200` saja; `ok` lebih aman karena mencakup 201 dan 204.',
      'Membalik percabangan sehingga "gagal" tertulis ketika servernya sehat.',
      'Menulis alamatnya langsung, padahal soal memberinya lewat variabel `alamat` — itu yang membuat jawabanmu berlaku untuk alamat mana pun.',
    ],
  },
  kodeAwal: `// \`alamat\` sudah disiapkan soal. Bisa alamat sehat, bisa alamat yang menolak.
// Periksa respons.ok, jangan menebak dari alamatnya.

let respons = await fetch(alamat)
if (respons.ok) {
  document.querySelector("#pesan").textContent = "berhasil"
} else {
  document.querySelector("#pesan").textContent = // isi di sini
}
`,
  solusiAcuan: `let respons = await fetch(alamat)
if (respons.ok) {
  document.querySelector("#pesan").textContent = "berhasil"
} else {
  document.querySelector("#pesan").textContent = "gagal"
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/burung" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "berhasil" } } },
      { dengan: { alamat: "/api/rusak" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "gagal" } } },
    ],
  } as never,

  skor: skor(5, 7, 7, 4), // L3 = 23
  xp: 22,
  petunjuk: [
    'Soal memberi `alamat`; jawabanmu harus memakainya, bukan menulis alamat sendiri.',
    'Bila servernya sehat `respons.ok` bernilai `true`; bila menolak bernilai `false`.',
    'Tulis `document.querySelector("#pesan").textContent = "gagal"` di dalam `else`.',
  ],
  salahUmum: [
    '// Salah: membalik percabangan, jadi tertulis "berhasil" padahal servernya menolak.\nlet respons = await fetch(alamat)\nif (!respons.ok) {\n  document.querySelector("#pesan").textContent = "berhasil"\n} else {\n  document.querySelector("#pesan").textContent = "gagal"\n}\n',
    '// Salah: mengira 500 melempar, padahal tidak — jadi catch tidak pernah jalan.\nlet respons = await fetch(alamat)\ntry {\n  document.querySelector("#pesan").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal"\n}\n',
    '// Salah: mengabaikan `alamat` dan menulis alamat sendiri, jadi hasilnya sama untuk semua kondisi.\nlet respons = await fetch("/api/rusak")\nif (respons.ok) {\n  document.querySelector("#pesan").textContent = "berhasil"\n} else {\n  document.querySelector("#pesan").textContent = "gagal"\n}\n',
  ],
  adegan: {
    pesan: 'Burung pos kembali dengan wajah cemas — servernya menjawab 500, bukan laporan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "gagal"' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },
    },
  },
})

level.push({
  nomor: 4,
  judul: 'Membaca angka dari laporan',
  instruksi:
    'Ambil `/api/burung`, urai badannya, lalu tulis `data.jumlah` ke `#jumlah`. Angkanya harus diubah dengan `String(...)` karena `textContent` hanya menerima teks.',
  penjelasan: {
    konsep:
      'JSON mengenal angka, teks, benar/salah, daftar, dan objek. Angka dari JSON tetap angka di JavaScript, sehingga `data.jumlah` bisa dihitung. Tetapi `textContent` mengubah apa pun menjadi teks, jadi menulis angka langsung juga bekerja.',
    fungsi:
      'Data dari server hampir selalu campuran: angka untuk dihitung, teks untuk ditampilkan. Mengetahui mana angka dan mana teks menentukan apakah kamu perlu `String(...)`, `Number(...)`, atau tidak sama sekali.',
    caraPakai:
      'Tulis `document.querySelector("#jumlah").textContent = String(data.jumlah)`.',
    contoh: {
      keterangan: 'Angka dari JSON, lalu dijumlahkan:',
      kode: 'let r = await fetch("/api/panen")\nlet d = await r.json()\ndocument.querySelector("#total").textContent = String(d.kg * 2)',
      hasil: '#total berisi dua kali angka dari server',
    },
    jebakan: [
      'Lupa `await` pada `json()`, sehingga `data` berisi janji.',
      'Menulis `data.jumlah` padahal namanya berbeda — baca panel elemen dan keterangan soal.',
      'Mengira angkanya sudah teks, lalu menambahkan `"" +` dengan cara yang membingungkan.',
    ],
  },
  kodeAwal: `// JSON menyimpan angka sebagai angka. #jumlah menampilkan teks,
// jadi ubah dengan String(...).

let respons = await fetch("/api/burung")
let data = await respons.json()
document.querySelector("#jumlah").textContent = // tulis data.jumlah di sini
`,
  solusiAcuan: `let respons = await fetch("/api/burung")
let data = await respons.json()
document.querySelector("#jumlah").textContent = String(data.jumlah)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#jumlah',
    harapan: { teks: '3' },
  } as never,
  skor: skor(5, 7, 7, 4), // L4 = 23
  xp: 22,
  petunjuk: [
    '`data.jumlah` sudah berisi angka 3.',
    '`textContent` hanya menerima teks, jadi bungkus dengan `String(...)`.',
    'Tulis `String(data.jumlah)`.',
  ],
  salahUmum: [
    '// Salah: lupa await pada json(), jadi data berisi janji.\nlet respons = await fetch("/api/burung")\nlet data = respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.jumlah)\n',
    '// Salah: mengambil properti yang tidak ada.\nlet respons = await fetch("/api/burung")\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.total)\n',
    '// Salah: membaca nama, bukan jumlah.\nlet respons = await fetch("/api/burung")\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.nama)\n',
  ],
  adegan: {
    pesan: 'Tiga burung melapor sekaligus — angkanya datang dari laporan, bukan dari papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 3, baris: 0 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#jumlah', keterangan: 'harus berisi "3"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },
    },
  },
})

level.push({
  nomor: 5,
  judul: 'try/catch mengelilingi fetch',
  instruksi:
    'Alamat `/api/hutan` TIDAK tersedia — jaringan gagal. Bungkus `await fetch(...)` dengan `try/catch`, lalu tulis `"jaringan gagal"` ke `#pesan` di dalam `catch`.',
  penjelasan: {
    konsep:
      'Berbeda dari status 500, alamat yang tidak bisa dihubungi MEMBUAT `await fetch(...)` MELEMPAR. Itulah satu-satunya kegagalan yang ditangkap `fetch` sendiri. Karena `await` melempar di dalam kode async, `try/catch` biasa bekerja.',
    fungsi:
      'Jaringan putus, alamat salah, server mati — semua ini melempar. Tanpa `try/catch`, satu kegagalan jaringan menghentikan seluruh kodemu, dan pemain melihat halaman yang tidak berubah tanpa penjelasan.',
    caraPakai:
      'Tulis `try { let r = await fetch(url) } catch (e) { ... }`.',
    contoh: {
      keterangan: 'Menangkap kegagalan jaringan:',
      kode: 'try {\n  let r = await fetch("/api/katalog")\n  document.querySelector("#status").textContent = "tersambung"\n} catch (e) {\n  document.querySelector("#status").textContent = "tidak tersambung"\n}',
      hasil: 'salah satu, menurut berhasil tidaknya jaringan',
    },
    jebakan: [
      'Menaruh `fetch` di luar `try`, sehingga penolakannya tidak tertangkap.',
      'Memakai `try/catch` untuk menangani 500 — itu tidak melempar, jadi `catch` tidak jalan.',
      'Menulis `catch (e)` tanpa isi, sehingga pemain tidak tahu ada yang gagal.',
    ],
  },
  kodeAwal: `// Alamat ini tidak ada, jadi fetch MELEMPAR.
// Tangkap dengan try/catch.

try {
  let respons = await fetch("/api/hutan")
  document.querySelector("#pesan").textContent = "tersambung"
} catch (e) {
  document.querySelector("#pesan").textContent = // isi di sini
}
`,
  solusiAcuan: `try {
  let respons = await fetch("/api/hutan")
  document.querySelector("#pesan").textContent = "tersambung"
} catch (e) {
  document.querySelector("#pesan").textContent = "jaringan gagal"
}
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'jaringan gagal' },
  } as never,
  skor: skor(6, 7, 7, 4), // L5 = 24
  xp: 24,
  petunjuk: [
    'Alamat `/api/hutan` tidak disediakan soal, jadi `fetch` melempar.',
    'Yang dijalankan adalah blok `catch`.',
    'Tulis `document.querySelector("#pesan").textContent = "jaringan gagal"` di dalam `catch`.',
  ],
  salahUmum: [
    '// Salah: fetch di LUAR try, jadi penolakannya tidak tertangkap dan kode berhenti.\nlet respons = await fetch("/api/hutan")\ntry {\n  document.querySelector("#pesan").textContent = "jaringan gagal"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "lain"\n}\n',
    '// Salah: mengira alamat yang tidak ada mengembalikan respons, jadi tidak ditangkap.\nlet respons = await fetch("/api/hutan")\nif (!respons.ok) {\n  document.querySelector("#pesan").textContent = "jaringan gagal"\n} else {\n  document.querySelector("#pesan").textContent = "tersambung"\n}\n',
    '// Salah: catch ada, tetapi isinya menulis pesan yang salah.\ntry {\n  let respons = await fetch("/api/hutan")\n  document.querySelector("#pesan").textContent = "tersambung"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "tersambung juga"\n}\n',
  ],
  adegan: {
    pesan: 'Burung pos tidak kembali — jalan ke hutan putus, dan papan mencatatnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "jaringan gagal"' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 6,
  judul: 'Membedakan tiga kegagalan',
  instruksi:
    'Soal menyiapkan `alamat` — bisa alamat yang menjawab 500, bisa yang menjawab 404. Ambil `alamat` itu, lalu tulis `"server menolak " + respons.status` ke `#pesan` bila `respons.ok` salah. Perhatikan: ini BUKAN kegagalan jaringan, jadi tidak masuk `catch`.',
  penjelasan: {
    konsep:
      'Ada tiga hal berbeda yang sering disebut "gagal": jaringan tidak tersambung (melempar), server menjawab dengan status galat (tidak melempar, `ok` false), dan badannya bukan JSON (melempar saat `json()`). Hanya yang pertama dan ketiga tertangkap `catch`.',
    fungsi:
      'Membedakannya menentukan pesan yang benar kepada pemain. "Tidak ada koneksi" dan "server sedang bermasalah" adalah dua masalah berbeda, dan pengguna berhak tahu yang mana. Menyebut statusnya membuat pesanmu berguna untuk semua kode galat, bukan hanya satu.',
    caraPakai:
      'Tulis `if (!respons.ok) { ... respons.status ... }` — bukan `try/catch`.',
    contoh: {
      keterangan: 'Pesan yang menyebut statusnya:',
      kode: 'let r = await fetch("/api/harga")\nif (!r.ok) {\n  document.querySelector("#pesan").textContent = "server menolak " + r.status\n}',
      hasil: '#pesan berisi "server menolak 500"',
    },
    jebakan: [
      'Menangkap 500 dengan `catch`; tidak akan pernah jalan.',
      'Lupa spasi sehingga tertulis `"server menolak500"`.',
      'Menulis `respons.status()` — `status` itu properti, bukan metode.',
      'Menulis statusnya mati (`"server menolak 500"`) padahal soal bisa memberi alamat 404.',
    ],
  },
  kodeAwal: `// \`alamat\` bisa menjawab 500 atau 404. Jangan tulis angkanya mati —
// bacalah dari respons.status.

let respons = await fetch(alamat)
if (!respons.ok) {
  document.querySelector("#pesan").textContent = // tulis "server menolak " + status
}
`,
  solusiAcuan: `let respons = await fetch(alamat)
if (!respons.ok) {
  document.querySelector("#pesan").textContent = "server menolak " + respons.status
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/rusak" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "server menolak 500" } } },
      { dengan: { alamat: "/api/hilang" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "server menolak 404" } } },
    ],
  } as never,

  skor: skor(6, 7, 7, 4), // L6 = 24
  xp: 24,
  petunjuk: [
    'Soal memberi `alamat`; jawabanmu harus memakainya.',
    'Gabungkan teks dan statusnya: `"server menolak " + respons.status`.',
    'Jangan lupa spasinya sebelum angka.',
  ],
  salahUmum: [
    '// Salah: lupa spasi, jadi tertulis "server menolak500".\nlet respons = await fetch(alamat)\nif (!respons.ok) {\n  document.querySelector("#pesan").textContent = "server menolak" + respons.status\n}\n',
    '// Salah: status dipanggil seperti fungsi.\nlet respons = await fetch(alamat)\nif (!respons.ok) {\n  document.querySelector("#pesan").textContent = "server menolak " + respons.status()\n}\n',
    '// Salah: menulis statusnya mati, jadi salah untuk alamat yang menjawab 404.\nlet respons = await fetch(alamat)\nif (!respons.ok) {\n  document.querySelector("#pesan").textContent = "server menolak 500"\n}\n',
  ],
  adegan: {
    pesan: 'Papan pos mencatat kode 500 — bukan jalan putus, tetapi servernya menolak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "server menolak 500"' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      '/api/hilang': { status: 404, isi: { pesan: 'tidak ditemukan' } },
    },
  },
})

level.push({
  nomor: 7,
  judul: 'Menangani json yang bukan JSON',
  instruksi:
    'Soal menyiapkan `alamat`. Salah satu alamat badannya BUKAN JSON, satu lagi JSON biasa. Bungkus `await respons.json()` dengan `try/catch`: tulis `"terbaca"` bila badannya bisa diurai, `"badan rusak"` bila tidak.',
  penjelasan: {
    konsep:
      '`respons.json()` melempar bila badannya tidak bisa diurai sebagai JSON. Ini kegagalan KETIGA yang berbeda: statusnya bisa 200 (server mengira semuanya baik), tetapi isinya halaman galat berformat HTML, bukan data.',
    fungsi:
      'Ini yang terjadi di dunia nyata ketika server salah konfigurasi atau ada halaman galat dari proxy. Tanpa `try/catch` di sekitar `json()`, seluruh kodemu berhenti dengan pesan `SyntaxError` yang membingungkan pemain. Karena itu penanganannya harus berlaku untuk alamat apa pun, bukan hanya yang kamu kenal.',
    caraPakai:
      'Tulis `try { let data = await respons.json() } catch (e) { ... }`.',
    contoh: {
      keterangan: 'Menangkap badan yang tidak bisa diurai:',
      kode: 'let r = await fetch("/api/harga")\ntry {\n  let d = await r.json()\n  document.querySelector("#pesan").textContent = "terbaca"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "badan rusak"\n}',
      hasil: '#pesan berisi "badan rusak" bila badannya bukan JSON',
    },
    jebakan: [
      'Menaruh `await respons.json()` di luar `try`, sehingga galatnya lolos.',
      'Mengira 200 berarti badannya pasti JSON.',
      'Memakai `catch` kosong, sehingga pemain tidak tahu datanya gagal diurai.',
      'Menulis salah satu hasilnya mati tanpa benar-benar mencoba mengurainya.',
    ],
  },
  kodeAwal: `// \`alamat\` bisa menunjuk badan yang sah, bisa juga bukan JSON.
// Coba urai di dalam try, tangani kegagalannya di catch.

let respons = await fetch(alamat)
try {
  let data = await respons.json()
  document.querySelector("#pesan").textContent = // isi bila berhasil
} catch (e) {
  document.querySelector("#pesan").textContent = // isi bila gagal diurai
}
`,
  solusiAcuan: `let respons = await fetch(alamat)
try {
  let data = await respons.json()
  document.querySelector("#pesan").textContent = "terbaca"
} catch (e) {
  document.querySelector("#pesan").textContent = "badan rusak"
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/rusak" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "badan rusak" } } },
      { dengan: { alamat: "/api/burung" }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: "terbaca" } } },
    ],
  } as never,

  skor: skor(6, 7, 8, 4), // L7 = 25
  xp: 26,
  petunjuk: [
    'Soal memberi `alamat`; jawabanmu harus memakainya untuk kedua kemungkinan.',
    'Bila `json()` berhasil, tulis `"terbaca"`; bila melempar, `catch` menulis `"badan rusak"`.',
    'Keduanya harus diisi — hanya menulis satu berarti alamat yang lain gagal.',
  ],
  salahUmum: [
    '// Salah: json() di luar try, jadi galatnya lolos dan kode berhenti.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ntry {\n  document.querySelector("#pesan").textContent = "badan rusak"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "lain"\n}\n',
    '// Salah: memakai JSON.parse pada respons, bukan pada badan yang sudah diurai.\nlet respons = await fetch(alamat)\ntry {\n  let data = JSON.parse(respons)\n} catch (e) {\n  document.querySelector("#pesan").textContent = "badan rusak"\n}\n',
    '// Salah: menulis hasilnya mati tanpa mencoba mengurai, jadi salah untuk alamat yang badannya sah.\nlet respons = await fetch(alamat)\ndocument.querySelector("#pesan").textContent = "badan rusak"\n',
  ],
  adegan: {
    pesan: 'Amplopnya berisi halaman galat, bukan data — papan mencatat badan yang rusak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 1 },
      { jenis: 'burung', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: POS_BURUNG,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "badan rusak"' },
      { selektor: '#nama', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/rusak': { status: 200, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
      /* Kondisi kedua `jalan` memakai alamat ini, yang badannya JSON SAH —
         sehingga kode yang benar menulis "terbaca", bukan "badan rusak". */
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
    },
  },
})



/* ===========================================================================
   TAHAP 3 (level 8-9) - JSON DIURAI DAN DISUSUN
   =========================================================================== */

level.push({
  nomor: 8,
  judul: 'JSON.parse mengubah teks jadi objek',
  instruksi:
    'Kamu sudah menerima TEKS dari server, bukan objek: `let teks = \'{"judul":"Hujan","tahun":1998}\'`. Ubah dengan `JSON.parse`, lalu tulis judulnya ke `#pesan`.',
  penjelasan: {
    konsep:
      'JSON hanyalah TEKS dengan aturan penulisan tertentu. `JSON.parse` membaca teks itu dan membuat objek sungguhan yang propertinya bisa diakses. Tanpa diurai, teks `{"judul":"Hujan"}` hanya untaian huruf \u2014 bukan objek.',
    fungsi:
      'Server dan penyimpanan selalu mengirim teks, karena teks bisa dikirim lewat jaringan dan ditulis ke berkas. Mengurai adalah langkah yang mengubah teks itu kembali menjadi struktur yang bisa dipakai.',
    caraPakai:
      'Tulis `let buku = JSON.parse(teks)`, lalu `buku.judul` bisa dibaca.',
    contoh: {
      keterangan: 'Mengurai teks JSON lalu membaca dua properti:',
      kode: 'let teks = \'{"kota":"Bandung","suhu":22}\'\nlet data = JSON.parse(teks)\ndocument.querySelector("#pesan").textContent = data.kota\n',
      hasil: '#pesan berisi "Bandung"',
    },
    jebakan: [
      'Lupa `JSON.parse`, sehingga yang tertulis `[object Object]` atau teks mentahnya.',
      'Menulis `JSON.parse` pada objek yang sudah jadi \u2014 akan melempar galat.',
      'Memakai tanda kutip tunggal di dalam JSON; JSON hanya menerima kutip ganda.',
    ],
  },
  kodeAwal: `// Isi variabel teks adalah TEKS, bukan objek. Urai dulu dengan JSON.parse.\n\nlet teks = '{"judul":"Hujan","tahun":1998}'\nlet buku = // urai di sini\ndocument.querySelector("#pesan").textContent = buku.judul\n`,
  solusiAcuan: `let teks = '{"judul":"Hujan","tahun":1998}'
let buku = JSON.parse(teks)
document.querySelector("#pesan").textContent = buku.judul
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'Hujan' },
  } as never,
  skor: skor(6, 7, 8, 4),
  xp: 26,
  petunjuk: [
    '`JSON.parse` menerima TEKS dan mengembalikan objek.',
    'Tulis `let buku = JSON.parse(teks)`.',
    'Sesudah itu `buku.judul` berisi "Hujan".',
  ],
  salahUmum: [
    '// Salah: tanpa JSON.parse, buku masih teks sehingga .judul undefined.\nlet teks = \'{"judul":"Hujan","tahun":1998}\'\nlet buku = teks\ndocument.querySelector("#pesan").textContent = buku.judul\n',
    '// Salah: mengurai objek yang sudah objek, bukan teksnya.\nlet teks = \'{"judul":"Hujan","tahun":1998}\'\nlet buku = JSON.parse(JSON.parse(teks))\ndocument.querySelector("#pesan").textContent = buku.judul\n',
    '// Salah: membaca properti yang tidak ada.\nlet teks = \'{"judul":"Hujan","tahun":1998}\'\nlet buku = JSON.parse(teks)\ndocument.querySelector("#pesan").textContent = buku.nama\n',
  ],
  adegan: {
    pesan: 'Satu rak terisi begitu teks katalognya berhasil diurai jadi buku.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1 },
      { jenis: 'papan', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 0, tag: 'buku' },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "Hujan"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#penulis', keterangan: 'tidak perlu diubah' },
    ],
  },
})

level.push({
  nomor: 9,
  judul: 'Menyusun kembali dengan JSON.stringify',
  instruksi:
    'Balik arahnya: kamu punya objek `buku = { judul: "Hujan", tahun: 1998 }`. Ubah menjadi teks JSON dengan `JSON.stringify`, lalu tulis hasilnya ke `#pesan`.',
  penjelasan: {
    konsep:
      '`JSON.stringify` adalah kebalikan `JSON.parse`: ia mengubah objek menjadi teks JSON. Hasilnya selalu `{"judul":"Hujan","tahun":1998}` \u2014 dengan kutip ganda dan tanpa spasi berlebih.',
    fungsi:
      'Untuk mengirim data ke server, menyimpannya, atau menyalinnya ke tempat lain, objek harus diubah jadi teks lebih dulu. Inilah langkah yang dipakai setiap kali aplikasi menyimpan sesuatu.',
    caraPakai:
      'Tulis `document.querySelector("#pesan").textContent = JSON.stringify(buku)`.',
    contoh: {
      keterangan: 'Menyusun objek menjadi teks:',
      kode: 'let data = { kota: "Bandung", suhu: 22 }\ndocument.querySelector("#pesan").textContent = JSON.stringify(data)\n',
      hasil: '#pesan berisi {"kota":"Bandung","suhu":22}',
    },
    jebakan: [
      'Menuliskan objek langsung ke `textContent` \u2014 hasilnya `[object Object]`.',
      'Mengira `stringify` menambahkan spasi agar mudah dibaca; tidak, kecuali diminta.',
      'Membalik keduanya: `JSON.stringify` pada teks dan `JSON.parse` pada objek.',
    ],
  },
  kodeAwal: `// JSON.stringify mengubah OBJEK menjadi TEKS JSON.\n\nlet buku = { judul: "Hujan", tahun: 1998 }\ndocument.querySelector("#pesan").textContent = // susun di sini\n`,
  solusiAcuan: `let buku = { judul: "Hujan", tahun: 1998 }
document.querySelector("#pesan").textContent = JSON.stringify(buku)
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: '{"judul":"Hujan","tahun":1998}' },
  } as never,
  skor: skor(6, 7, 8, 4),
  xp: 26,
  petunjuk: [
    '`JSON.stringify` menerima objek dan mengembalikan teks.',
    'Tulis `JSON.stringify(buku)`.',
    'Jangan menambahkan spasi \u2014 hasilnya harus tepat seperti teks JSON.',
  ],
  salahUmum: [
    '// Salah: menulis objeknya langsung, jadi tertulis [object Object].\nlet buku = { judul: "Hujan", tahun: 1998 }\ndocument.querySelector("#pesan").textContent = buku\n',
    '// Salah: memakai parse, bukan stringify \u2014 parse menerima teks, bukan objek.\nlet buku = { judul: "Hujan", tahun: 1998 }\ndocument.querySelector("#pesan").textContent = JSON.parse(buku)\n',
    '// Salah: menyusun teks dengan tangan, jadi urutan dan spasinya meleset.\nlet buku = { judul: "Hujan", tahun: 1998 }\ndocument.querySelector("#pesan").textContent = "{ judul: Hujan, tahun: 1998 }"\n',
  ],
  adegan: {
    pesan: 'Katalog disusun ulang jadi satu baris teks rapi \u2014 rak kembali tertata.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 0, tag: 'buku' },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi teks JSON persis' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#penulis', keterangan: 'tidak perlu diubah' },
    ],
  },
})

/* ===========================================================================
   TAHAP 4 (level 10-13) - OBJEK BERSARANG DAN DAFTAR
   =========================================================================== */

level.push({
  nomor: 10,
  judul: 'Membaca properti bersarang',
  instruksi:
    'Data dari server sering bersarang. Ambil `/api/buku`, lalu tulis `data.penulis.nama` ke `#penulis`. Perhatikan dua titik: penulis adalah objek, dan namanya ada di dalamnya.',
  penjelasan: {
    konsep:
      'Nilai sebuah properti bisa berupa objek lain. Untuk mencapainya, rantai namanya: `data.penulis.nama`. Setiap titik berarti "masuk satu tingkat lebih dalam".',
    fungsi:
      'Hampir semua data nyata bersarang \u2014 profil punya alamat, pesanan punya daftar barang, artikel punya penulis. Membaca satu tingkat saja tidak cukup.',
    caraPakai:
      'Tulis `document.querySelector("#penulis").textContent = data.penulis.nama`.',
    contoh: {
      keterangan: 'Dua tingkat, lalu satu lagi:',
      kode: 'let r = await fetch("/api/cuaca")\nlet d = await r.json()\ndocument.querySelector("#kota").textContent = d.lokasi.kota\n',
      hasil: '#kota berisi nama kota dari dalam objek lokasi',
    },
    jebakan: [
      'Menulis `data.nama` padahal namanya di dalam `data.penulis`.',
      'Menulis `data.penulis` saja, sehingga yang tertulis `[object Object]`.',
      'Lupa `await` pada `json()`, lalu propertinya undefined.',
    ],
  },
  kodeAwal: `// penulis adalah OBJEK di dalam data. Masuk satu tingkat lagi.\n\nlet respons = await fetch("/api/buku")\nlet data = await respons.json()\ndocument.querySelector("#penulis").textContent = // tulis nama penulis\n`,
  solusiAcuan: `let respons = await fetch("/api/buku")
let data = await respons.json()
document.querySelector("#penulis").textContent = data.penulis.nama
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#penulis',
    harapan: { teks: 'Pramoedya' },
  } as never,
  skor: skor(6, 7, 8, 4),
  xp: 28,
  petunjuk: [
    '`data.penulis` masih berupa objek, bukan teks.',
    'Nama penulis ada di `data.penulis.nama`.',
    'Tulis `data.penulis.nama` di kanan tanda sama dengan.',
  ],
  salahUmum: [
    '// Salah: satu tingkat kurang, jadi yang tertulis [object Object].\nlet respons = await fetch("/api/buku")\nlet data = await respons.json()\ndocument.querySelector("#penulis").textContent = data.penulis\n',
    '// Salah: nama tidak ada di tingkat atas data.\nlet respons = await fetch("/api/buku")\nlet data = await respons.json()\ndocument.querySelector("#penulis").textContent = data.nama\n',
    '// Salah: lupa await pada json(), jadi data berisi janji.\nlet respons = await fetch("/api/buku")\nlet data = respons.json()\ndocument.querySelector("#penulis").textContent = data.penulis.nama\n',
  ],
  adegan: {
    pesan: 'Nama penulis terbaca dari dalam katalog \u2014 satu rak lagi terisi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 0, tag: 'data' },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#penulis', keterangan: 'harus berisi "Pramoedya"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/buku': {
        status: 200,
        isi: { judul: 'Bumi Manusia', penulis: { nama: 'Pramoedya', negara: 'Indonesia' } },
      },
    },
  },
})

level.push({
  nomor: 11,
  judul: 'Menghitung panjang daftar',
  instruksi:
    'Soal menyiapkan `alamat` yang menunjuk katalog berbeda-beda. Ambil `alamat` itu, urai badannya, lalu tulis JUMLAH bukunya ke `#jumlah` \u2014 pakai `.length`, bukan menghitung sendiri.',
  penjelasan: {
    konsep:
      'JSON bisa berisi DAFTAR (array), ditulis dengan `[` dan `]`. Panjangnya dibaca dengan `.length`, yang selalu menghitung ulang sesuai isinya.',
    fungsi:
      'Daftar adalah bentuk paling umum data dari server: daftar buku, daftar pesanan, daftar pesan. Mengetahui panjangnya adalah langkah pertama sebelum menampilkan atau mengulanginya.',
    caraPakai:
      'Tulis `document.querySelector("#jumlah").textContent = String(data.buku.length)`.',
    contoh: {
      keterangan: 'Menghitung isi daftar:',
      kode: 'let r = await fetch("/api/pesan")\nlet d = await r.json()\ndocument.querySelector("#jumlah").textContent = String(d.pesan.length)\n',
      hasil: '#jumlah berisi panjang daftar pesan',
    },
    jebakan: [
      'Menulis `.length()` \u2014 `length` itu properti, bukan metode.',
      'Menghitung `data.length` padahal daftarnya di dalam `data.buku`.',
      'Menulis angka langsung; soal ini menguji apakah kamu benar-benar membacanya.',
    ],
  },
  kodeAwal: `// Daftarnya ada di data.buku. Panjangnya dibaca dengan .length.\n// \`alamat\` disiapkan soal dan bisa menunjuk katalog yang berbeda-beda.\n\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = // tulis panjangnya\n`,
  solusiAcuan: `let respons = await fetch(alamat)
let data = await respons.json()
document.querySelector("#jumlah").textContent = String(data.buku.length)
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/dua-buku" }, harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: "2" } } },
      { dengan: { alamat: "/api/daftar-buku" }, harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: "3" } } },
    ],
  } as never,
  skor: skor(6, 8, 8, 4),
  xp: 28,
  petunjuk: [
    'Soal memberi `alamat`; jawabanmu harus memakainya.',
    'Panjangnya dibaca dengan `data.buku.length`, tanpa tanda kurung.',
    'Bungkus dengan `String(...)` sebelum ditulis ke `textContent`.',
  ],
  salahUmum: [
    '// Salah: length itu properti, bukan fungsi.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.buku.length())\n',
    '// Salah: mengambil panjang objek terluar, bukan daftarnya.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.length)\n',
    '// Salah: mengabaikan alamat dari soal, jadi salah untuk katalog yang isinya berbeda.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#jumlah").textContent = String(data.buku.length)\n',
  ],
  adegan: {
    pesan: 'Tiga buku terdaftar \u2014 raknya terisi sebanyak isi katalognya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 3, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#jumlah', keterangan: 'harus berisi "3"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#penulis', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/daftar-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Laskar Pelangi', tahun: 2005 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
      '/api/dua-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
    },
  },
})

level.push({
  nomor: 12,
  judul: 'Mengambil satu anggota daftar',
  instruksi:
    'Ambil `/api/daftar-buku` lagi, lalu tulis judul buku PERTAMA ke `#pesan`. Ingat: urutan daftar mulai dari 0, bukan 1.',
  penjelasan: {
    konsep:
      'Anggota daftar diambil dengan tanda kurung siku berisi nomor urutnya: `data.buku[0]` adalah yang pertama. Penomoran mulai dari NOL, jadi anggota kedua bernomor 1.',
    fungsi:
      'Ini sumber kesalahan yang sangat sering: mengambil `[1]` untuk "yang pertama" dan mendapat yang kedua. Mengetahui bahwa hitungannya mulai dari nol mencegah bug yang sulit dilihat.',
    caraPakai:
      'Tulis `document.querySelector("#pesan").textContent = data.buku[0].judul`.',
    contoh: {
      keterangan: 'Anggota kedua memakai nomor 1:',
      kode: 'let r = await fetch("/api/pesan")\nlet d = await r.json()\ndocument.querySelector("#pesan").textContent = d.pesan[1].isi\n',
      hasil: '#pesan berisi isi pesan KEDUA',
    },
    jebakan: [
      'Menulis `[1]` untuk mengambil yang pertama, lalu mendapat yang kedua.',
      'Lupa `.judul`, sehingga yang tertulis `[object Object]`.',
      'Menulis `data[0]`, padahal daftarnya di dalam `data.buku`.',
    ],
  },
  kodeAwal: `// Anggota pertama bernomor 0, bukan 1.\n\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = // tulis judul buku pertama\n`,
  solusiAcuan: `let respons = await fetch("/api/daftar-buku")
let data = await respons.json()
document.querySelector("#pesan").textContent = data.buku[0].judul
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'Bumi Manusia' },
  } as never,
  skor: skor(6, 8, 8, 4),
  xp: 30,
  petunjuk: [
    'Anggota pertama ada di indeks `0`.',
    '`data.buku[0]` masih objek, jadi ambil `.judul`.',
    'Tulis `data.buku[0].judul`.',
  ],
  salahUmum: [
    '// Salah: indeks 1 adalah anggota KEDUA.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = data.buku[1].judul\n',
    '// Salah: lupa .judul, jadi yang tertulis [object Object].\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = data.buku[0]\n',
    '// Salah: daftarnya ada di dalam data.buku, bukan di data.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = data[0].judul\n',
  ],
  adegan: {
    pesan: 'Buku pertama di katalog terbit di rak paling depan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1 },
      { jenis: 'papan', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 0, tag: 'data' },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "Bumi Manusia"' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#penulis', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/daftar-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Laskar Pelangi', tahun: 2005 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
      '/api/dua-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
    },
  },
})

level.push({
  nomor: 13,
  judul: 'Mengisi rak satu per satu',
  instruksi:
    'Kali ini tampilkan SELURUH katalog: ambil `alamat` yang disiapkan soal, lalu untuk setiap buku buat satu `<li>` berisi judulnya dan tambahkan ke `#daftar`. Katalognya bisa berisi dua atau tiga buku.',
  penjelasan: {
    konsep:
      'Untuk menampilkan daftar, kamu mengulang isinya dan membuat satu elemen per anggota. `forEach` menjalankan fungsinya sekali untuk setiap anggota, dan `appendChild` menambahkannya ke halaman.',
    fungsi:
      'Inilah cara aplikasi menampilkan daftar apa pun \u2014 daftar pesan, daftar produk, hasil pencarian. Satu pola untuk semuanya.',
    caraPakai:
      'Tulis `data.buku.forEach(function (buku) { let li = document.createElement("li"); li.textContent = buku.judul; document.querySelector("#daftar").appendChild(li) })`.',
    contoh: {
      keterangan: 'Mengulang daftar dan membuat elemen:',
      kode: 'let r = await fetch("/api/pesan")\nlet d = await r.json()\nlet daftar = document.querySelector("#daftar")\nd.pesan.forEach(function (p) {\n  let li = document.createElement("li")\n  li.textContent = p.isi\n  daftar.appendChild(li)\n})\n',
      hasil: '#daftar berisi satu <li> per pesan',
    },
    jebakan: [
      'Memakai `for (let i = 0; i <= data.buku.length; i++)` \u2014 tanda `<=` membuat satu putaran lebih dan galat.',
      'Membuat `<li>` tetapi lupa `appendChild`, jadi tidak ada yang tampil.',
      'Memanggil `document.querySelector("#daftar")` di dalam putaran padahal bisa diambil sekali.',
    ],
  },
  kodeAwal: `// Ulangi data.buku, buat satu <li> per buku, tambahkan ke #daftar.\n// \`alamat\` disiapkan soal dan bisa menunjuk katalog yang berbeda-beda.\n\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet daftar = document.querySelector("#daftar")\ndata.buku.forEach(function (buku) {\n  // buat <li>, isi judulnya, tambahkan ke daftar\n})\n`,
  solusiAcuan: `let respons = await fetch(alamat)
let data = await respons.json()
let daftar = document.querySelector("#daftar")
data.buku.forEach(function (buku) {
  let li = document.createElement("li")
  li.textContent = buku.judul
  daftar.appendChild(li)
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/dua-buku" }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 2 } } },
      { dengan: { alamat: "/api/daftar-buku" }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 3 } } },
    ],
  } as never,
  skor: skor(6, 8, 9, 4),
  xp: 30,
  petunjuk: [
    'Soal memberi `alamat`; jawabanmu harus memakainya, karena jumlah bukunya berubah-ubah.',
    'Di dalam `forEach`, setiap `buku` adalah satu objek dari daftar.',
    'Ketiganya harus ada: buat `<li>`, isi `.textContent`, lalu `daftar.appendChild(li)`.',
  ],
  salahUmum: [
    '// Salah: <li> dibuat tetapi tidak pernah ditambahkan ke halaman.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\nlet daftar = document.querySelector("#daftar")\ndata.buku.forEach(function (buku) {\n  let li = document.createElement("li")\n  li.textContent = buku.judul\n})\n',
    '// Salah: menambahkan daftarnya, bukan elemen <li> yang baru dibuat.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\nlet daftar = document.querySelector("#daftar")\ndata.buku.forEach(function (buku) {\n  let li = document.createElement("li")\n  li.textContent = buku.judul\n  daftar.appendChild(data.buku)\n})\n',
    '// Salah: mengabaikan alamat dari soal, jadi jumlah barisnya salah untuk katalog lain.\nlet respons = await fetch("/api/daftar-buku")\nlet data = await respons.json()\nlet daftar = document.querySelector("#daftar")\ndata.buku.forEach(function (buku) {\n  let li = document.createElement("li")\n  li.textContent = buku.judul\n  daftar.appendChild(li)\n})\n',
  ],
  adegan: {
    pesan: 'Ketiga rak terisi berurutan \u2014 katalognya kini terpampang utuh.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 3, baris: 1 },
      { jenis: 'papan', jumlah: 2, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#daftar', keterangan: 'harus berisi tepat 3 <li>' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#jumlah', keterangan: 'tidak perlu diubah' },
      { selektor: '#penulis', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/daftar-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Laskar Pelangi', tahun: 2005 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
      '/api/dua-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
    },
  },
})


/* ===========================================================================
   TAHAP 5 (level 14-16) - JARINGAN GAGAL
   =========================================================================== */

level.push({
  nomor: 14,
  judul: 'Pedagang yang tidak bisa dihubungi',
  instruksi:
    'Di pasar ini sebagian pedagang tidak bisa dihubungi, dan `fetch` untuk mereka MELEMPAR. Ambil `alamat` yang disiapkan soal, bungkus dengan `try/catch`, lalu tulis `"pasar tutup"` ke `#pesan` bila gagal dan `"pasar buka"` bila berhasil.',
  penjelasan: {
    konsep:
      'Kegagalan jaringan berbeda dari status galat. Bila alamatnya tidak bisa dihubungi sama sekali, `await fetch(...)` MELEMPAR, dan `try/catch` biasa menangkapnya karena kode ini berjalan di dalam fungsi async.',
    fungsi:
      'Jaringan putus, alamat salah, server mati \u2014 semuanya melempar. Tanpa `try/catch`, satu kegagalan menghentikan seluruh kodemu dan pemain melihat halaman yang tidak berubah tanpa penjelasan.',
    caraPakai:
      'Tulis `try { let r = await fetch(alamat); ... } catch (e) { ... }`.',
    contoh: {
      keterangan: 'Menangkap kegagalan jaringan:',
      kode: 'try {\n  let r = await fetch("/api/harga")\n  document.querySelector("#status").textContent = "tersambung"\n} catch (e) {\n  document.querySelector("#status").textContent = "tidak tersambung"\n}',
      hasil: 'salah satu, menurut berhasil tidaknya jaringan',
    },
    jebakan: [
      'Menaruh `fetch` di luar `try`, sehingga penolakannya tidak tertangkap.',
      'Mengira alamat yang tidak ada mengembalikan `ok: false`; ia MELEMPAR.',
      'Memakai `catch` kosong, sehingga pemain tidak tahu ada yang gagal.',
    ],
  },
  kodeAwal: `// Sebagian pedagang di pasar ini tidak bisa dihubungi.
// fetch untuk mereka MELEMPAR, jadi butuh try/catch.

try {
  let respons = await fetch(alamat)
  document.querySelector("#pesan").textContent = // isi bila tersambung
} catch (e) {
  document.querySelector("#pesan").textContent = // isi bila gagal
}
`,
  solusiAcuan: `try {
  let respons = await fetch(alamat)
  document.querySelector("#pesan").textContent = "pasar buka"
} catch (e) {
  document.querySelector("#pesan").textContent = "pasar tutup"
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/harga' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'pasar buka' } } },
      { dengan: { alamat: '/api/pedagang-lain' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'pasar tutup' } } },
    ],
  } as never,
  skor: skor(7, 8, 8, 4),
  xp: 32,
  petunjuk: [
    '`alamat` bisa menunjuk pedagang yang ada, bisa juga yang tidak ada.',
    'Yang tidak ada membuat `fetch` MELEMPAR \u2014 ditangkap blok `catch`.',
    'Tulis `"pasar tutup"` di dalam `catch`, dan `"pasar buka"` setelah berhasil mengambilnya.',
  ],
  salahUmum: [
    '// Salah: fetch di luar try, jadi penolakannya tidak tertangkap dan kode berhenti.\nlet respons = await fetch(alamat)\ntry {\n  document.querySelector("#pesan").textContent = "pasar buka"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "pasar tutup"\n}\n',
    '// Salah: mengira kegagalan jaringan mengembalikan respons, jadi memeriksa ok.\nlet respons = await fetch(alamat)\nif (respons.ok) {\n  document.querySelector("#pesan").textContent = "pasar buka"\n} else {\n  document.querySelector("#pesan").textContent = "pasar tutup"\n}\n',
    '// Salah: menulis satu hasil saja, jadi salah untuk alamat yang lain.\ntry {\n  let respons = await fetch(alamat)\n  document.querySelector("#pesan").textContent = "pasar buka"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "pasar buka"\n}\n',
  ],
  adegan: {
    pesan: 'Pasar ikan ramai saat pedagangnya terjangkau, dan sunyi saat tidak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "pasar buka" atau "pasar tutup"' },
      { selektor: '#harga', keterangan: 'tidak perlu diubah' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': { status: 200, isi: { ikan: 'bandeng', harga: 25000 } },
    },
  },
})

level.push({
  nomor: 15,
  judul: 'Membedakan gagal jaringan dan gagal server',
  instruksi:
    '`alamat` bisa menunjuk pedagang yang menjawab 500, atau pedagang yang tidak ada sama sekali. Tulis `"server bermasalah"` bila `respons.ok` salah, `"tidak terhubung"` bila `fetch` melempar, dan `"harga terbaca"` bila berhasil.',
  penjelasan: {
    konsep:
      'Dua kegagalan ini butuh penanganan BERBEDA dan harus ditulis terpisah: periksa `ok` di dalam `try`, dan tangkap kegagalan jaringan di `catch`. Satu `try` bisa menampung keduanya karena keduanya terlihat berbeda bagi kodemu.',
    fungsi:
      'Pesan yang benar menentukan tindakan pengguna. "Coba lagi nanti" untuk server yang sibuk; "periksa koneksimu" untuk jaringan putus. Menyamakan keduanya membuat aplikasi terasa membingungkan.',
    caraPakai:
      'Tulis `try { let r = await fetch(alamat); if (!r.ok) { ... } else { ... } } catch (e) { ... }`.',
    contoh: {
      keterangan: 'Tiga kemungkinan, tiga pesan:',
      kode: 'try {\n  let r = await fetch("/api/harga")\n  if (!r.ok) {\n    document.querySelector("#status").textContent = "server bermasalah"\n  } else {\n    document.querySelector("#status").textContent = "harga terbaca"\n  }\n} catch (e) {\n  document.querySelector("#status").textContent = "tidak terhubung"\n}',
      hasil: '#status berisi salah satu dari tiga pesan',
    },
    jebakan: [
      'Menaruh pemeriksaan `ok` di luar `try`, sehingga kegagalan jaringan melewatinya.',
      'Menganggap 500 masuk `catch`; tidak \u2014 ia hanya membuat `ok` menjadi false.',
      'Menulis pesan yang sama untuk kedua kegagalan.',
    ],
  },
  kodeAwal: `// Tiga kemungkinan: berhasil, server menolak, atau tidak terhubung.
// Ketiganya harus mendapat pesan sendiri.

try {
  let respons = await fetch(alamat)
  if (!respons.ok) {
    document.querySelector("#pesan").textContent = // server menolak
  } else {
    document.querySelector("#pesan").textContent = // berhasil
  }
} catch (e) {
  document.querySelector("#pesan").textContent = // tidak terhubung
}
`,
  solusiAcuan: `try {
  let respons = await fetch(alamat)
  if (!respons.ok) {
    document.querySelector("#pesan").textContent = "server bermasalah"
  } else {
    document.querySelector("#pesan").textContent = "harga terbaca"
  }
} catch (e) {
  document.querySelector("#pesan").textContent = "tidak terhubung"
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/harga' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'harga terbaca' } } },
      { dengan: { alamat: '/api/rusak' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'server bermasalah' } } },
      { dengan: { alamat: '/api/pedagang-lain' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'tidak terhubung' } } },
    ],
  } as never,
  skor: skor(7, 8, 9, 4),
  xp: 34,
  petunjuk: [
    'Pemeriksaan `ok` menangani server yang menolak; `catch` menangani yang tidak terhubung.',
    'Pemeriksaan `ok` harus DI DALAM `try`.',
    'Isi ketiga cabang dengan pesan yang berbeda-beda.',
  ],
  salahUmum: [
    '// Salah: 500 dianggap kegagalan jaringan, jadi pesannya tertukar.\ntry {\n  let respons = await fetch(alamat)\n  if (!respons.ok) {\n    throw new Error("gagal")\n  }\n  document.querySelector("#pesan").textContent = "harga terbaca"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "tidak terhubung"\n}\n',
    '// Salah: pemeriksaan ok di luar try, sehingga kegagalan jaringan tidak tertangani.\nlet respons = await fetch(alamat)\ntry {\n  if (!respons.ok) {\n    document.querySelector("#pesan").textContent = "server bermasalah"\n  } else {\n    document.querySelector("#pesan").textContent = "harga terbaca"\n  }\n} catch (e) {\n  document.querySelector("#pesan").textContent = "tidak terhubung"\n}\n',
    '// Salah: semua kegagalan diberi pesan yang sama, jadi tidak bisa dibedakan.\ntry {\n  let respons = await fetch(alamat)\n  if (!respons.ok) {\n    document.querySelector("#pesan").textContent = "tidak terhubung"\n  } else {\n    document.querySelector("#pesan").textContent = "harga terbaca"\n  }\n} catch (e) {\n  document.querySelector("#pesan").textContent = "tidak terhubung"\n}\n',
  ],
  adegan: {
    pesan: 'Papan pasar mencatat tiga keadaan: laku, pedagang menolak, dan jalan putus.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'ikan', jumlah: 3, baris: 1 },
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#pesan', keterangan: 'salah satu dari tiga pesan' },
      { selektor: '#harga', keterangan: 'tidak perlu diubah' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': { status: 200, isi: { ikan: 'bandeng', harga: 25000 } },
      '/api/rusak': { status: 500, isi: { pesan: 'gudang penuh' } },
    },
  },
})

level.push({
  nomor: 16,
  judul: 'Memakai pesan galatnya sendiri',
  instruksi:
    'Saat jaringan gagal, objek galatnya menyimpan sebabnya. Ambil `alamat` di dalam `try/catch`, lalu tulis `"gagal: " + e.message` ke `#pesan` di dalam `catch`.',
  penjelasan: {
    konsep:
      'Nilai yang ditangkap `catch` adalah objek galat, dan `.message` berisi keterangannya. Untuk kegagalan jaringan, isinya menyebut alamat yang gagal dihubungi \u2014 informasi yang berguna untuk mencari masalah.',
    fungsi:
      'Menampilkan pesan galat aslinya memudahkan siapa pun \u2014 termasuk kamu sendiri \u2014 memahami apa yang salah, tanpa harus menebak dari pesan umum seperti "terjadi kesalahan".',
    caraPakai:
      'Tulis `catch (e) { document.querySelector("#pesan").textContent = "gagal: " + e.message }`.',
    contoh: {
      keterangan: 'Menyertakan sebab kegagalannya:',
      kode: 'try {\n  let r = await fetch("/api/harga")\n} catch (e) {\n  document.querySelector("#status").textContent = "gagal: " + e.message\n}',
      hasil: '#status berisi "gagal: ..." dengan sebabnya',
    },
    jebakan: [
      'Menulis `e.pesan` \u2014 nama propertinya `message`, dalam bahasa Inggris.',
      'Menulis `e` saja, sehingga yang tampil `[object Error]`.',
      'Memakai `catch` tanpa parameter, lalu mencoba membaca `e` di dalamnya.',
    ],
  },
  kodeAwal: `// Objek galat punya .message yang menjelaskan sebabnya.

try {
  let respons = await fetch(alamat)
  document.querySelector("#pesan").textContent = "berhasil"
} catch (e) {
  document.querySelector("#pesan").textContent = // tulis "gagal: " + sebabnya
}
`,
  solusiAcuan: `try {
  let respons = await fetch(alamat)
  document.querySelector("#pesan").textContent = "berhasil"
} catch (e) {
  document.querySelector("#pesan").textContent = "gagal: " + e.message
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      {
        dengan: { alamat: '/api/pedagang-lain' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'gagal: jaringan gagal: tidak bisa menghubungi /api/pedagang-lain' } },
      },
      {
        dengan: { alamat: '/api/tidak-ada' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'gagal: jaringan gagal: tidak bisa menghubungi /api/tidak-ada' } },
      },
    ],
  } as never,
  skor: skor(7, 8, 9, 4),
  xp: 34,
  petunjuk: [
    'Objek galat ditangkap sebagai `e` di dalam `catch`.',
    'Sebabnya ada di `e.message`.',
    'Gabungkan: `"gagal: " + e.message`.',
  ],
  salahUmum: [
    '// Salah: properti yang benar adalah .message, bukan .pesan.\ntry {\n  let respons = await fetch(alamat)\n  document.querySelector("#pesan").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e.pesan\n}\n',
    '// Salah: menulis objek galatnya, jadi yang tampil [object Error].\ntry {\n  let respons = await fetch(alamat)\n  document.querySelector("#pesan").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e\n}\n',
    '// Salah: menulis pesan umum, bukan sebab dari galatnya.\ntry {\n  let respons = await fetch(alamat)\n  document.querySelector("#pesan").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: terjadi kesalahan"\n}\n',
  ],
  adegan: {
    pesan: 'Papan mencatat sebab kekosongan pasar, bukan hanya bahwa pasar kosong.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'ikan', jumlah: 1, baris: 1 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#pesan', keterangan: 'harus berisi "gagal: ..." dengan sebabnya' },
      { selektor: '#harga', keterangan: 'tidak perlu diubah' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': { status: 200, isi: { ikan: 'bandeng', harga: 25000 } },
    },
  },
})

/* ===========================================================================
   TAHAP 6 (level 17-19) - BADAN YANG RUSAK DAN HARGA
   =========================================================================== */

level.push({
  nomor: 17,
  judul: 'Hanya mengurai bila ok',
  instruksi:
    '`alamat` bisa menunjuk pedagang yang badannya JSON, bisa juga yang badannya halaman galat. Ambil `alamat`, periksa `respons.ok`, dan HANYA urai di dalam cabang yang berhasil. Tulis `"harga " + data.harga` ke `#harga` bila berhasil, `"badan tidak bisa diurai"` bila `json()` melempar, dan `"pedagang menolak"` bila `ok` salah.',
  penjelasan: {
    konsep:
      'Server yang menjawab 500 sering mengirim halaman galat berformat HTML. Bila kamu memanggil `json()` pada badan itu, ia MELEMPAR \u2014 bukan karena jaringannya gagal, tetapi karena isinya bukan JSON. Karena itu penguraian harus dilakukan hanya setelah `ok` diperiksa.',
    fungsi:
      'Urutan yang benar \u2014 periksa `ok` dulu, baru urai \u2014 mencegah dua masalah sekaligus: kamu tidak mencoba mengurai halaman galat, dan pesan yang kamu berikan menyebut sebab yang tepat.',
    caraPakai:
      'Tulis `if (!respons.ok) { ... } else { let data = await respons.json() ... }` di dalam `try`.',
    contoh: {
      keterangan: 'Memeriksa ok sebelum mengurai:',
      kode: 'let r = await fetch("/api/harga")\nif (!r.ok) {\n  document.querySelector("#status").textContent = "menolak"\n} else {\n  let d = await r.json()\n  document.querySelector("#status").textContent = "harga " + d.harga\n}',
      hasil: '#status berisi pesan yang sesuai',
    },
    jebakan: [
      'Mengurai badannya lebih dulu, lalu memeriksa `ok` \u2014 pada 500 itu sudah melempar.',
      'Menaruh `await respons.json()` di luar `try`, sehingga galatnya lolos.',
      'Mengira `ok` salah berarti `json()` pasti berhasil.',
    ],
  },
  kodeAwal: `// Periksa ok DULU, baru urai. Badan 500 biasanya bukan JSON.

try {
  let respons = await fetch(alamat)
  if (!respons.ok) {
    document.querySelector("#harga").textContent = "pedagang menolak"
  } else {
    let data = await respons.json()
    document.querySelector("#harga").textContent = // tulis "harga " + data.harga
  }
} catch (e) {
  document.querySelector("#harga").textContent = "badan tidak bisa diurai"
}
`,
  solusiAcuan: `try {
  let respons = await fetch(alamat)
  if (!respons.ok) {
    document.querySelector("#harga").textContent = "pedagang menolak"
  } else {
    let data = await respons.json()
    document.querySelector("#harga").textContent = "harga " + data.harga
  }
} catch (e) {
  document.querySelector("#harga").textContent = "badan tidak bisa diurai"
}
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/harga' }, harap: { tipe: 'dom', selektor: '#harga', harapan: { teks: 'harga 25000' } } },
      { dengan: { alamat: '/api/rusak' }, harap: { tipe: 'dom', selektor: '#harga', harapan: { teks: 'pedagang menolak' } } },
      { dengan: { alamat: '/api/rusak-json' }, harap: { tipe: 'dom', selektor: '#harga', harapan: { teks: 'badan tidak bisa diurai' } } },
    ],
  } as never,
  skor: skor(8, 8, 9, 4),
  xp: 36,
  petunjuk: [
    'Urutannya penting: periksa `ok` dulu, urai kemudian.',
    '`/api/rusak` menjawab 500 dengan badan bukan JSON; `/api/rusak-json` menjawab 200 dengan badan bukan JSON.',
    'Yang terakhir itu membuat `json()` melempar, dan itu ditangkap `catch`.',
  ],
  salahUmum: [
    '// Salah: mengurai dulu, jadi pada 500 json() melempar sebelum ok diperiksa.\ntry {\n  let respons = await fetch(alamat)\n  let data = await respons.json()\n  if (!respons.ok) {\n    document.querySelector("#harga").textContent = "pedagang menolak"\n  } else {\n    document.querySelector("#harga").textContent = "harga " + data.harga\n  }\n} catch (e) {\n  document.querySelector("#harga").textContent = "badan tidak bisa diurai"\n}\n',
    '// Salah: json() di luar try, jadi galatnya tidak tertangkap.\ntry {\n  let respons = await fetch(alamat)\n} catch (e) {\n  document.querySelector("#harga").textContent = "tidak terhubung"\n}\nlet data = await respons.json()\ndocument.querySelector("#harga").textContent = "harga " + data.harga\n',
    '// Salah: menganggap badan yang bukan JSON pasti ok-nya salah.\ntry {\n  let respons = await fetch(alamat)\n  if (!respons.ok) {\n    document.querySelector("#harga").textContent = "badan tidak bisa diurai"\n  } else {\n    let data = await respons.json()\n    document.querySelector("#harga").textContent = "harga " + data.harga\n  }\n} catch (e) {\n  document.querySelector("#harga").textContent = "badan tidak bisa diurai"\n}\n',
  ],
  adegan: {
    pesan: 'Harga bandeng terpampang saat pedagangnya menjawab dengan benar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 3, baris: 1 },
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#harga', keterangan: 'salah satu dari tiga pesan' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#ikan', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': { status: 200, isi: { ikan: 'bandeng', harga: 25000 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Gudang penuh</h1>' },
      '/api/rusak-json': { status: 200, isi: null, bukanJson: '<h1>Bukan JSON</h1>' },
    },
  },
})

level.push({
  nomor: 18,
  judul: 'Menjumlah isi daftar harga',
  instruksi:
    'Ambil `alamat`, urai badannya, lalu jumlahkan semua `harga` di dalam `data.ikan` dan tulis totalnya ke `#ikan`. Pakai `forEach` dan tambahkan ke variabel penampung.',
  penjelasan: {
    konsep:
      'Menjumlah daftar angka membutuhkan variabel penampung yang dimulai dari 0, lalu diisi berulang. `forEach` mengunjungi setiap anggota, dan `total = total + ...` menumpuknya.',
    fungsi:
      'Ini pola yang dipakai untuk total belanja, jumlah pesanan, rata-rata nilai \u2014 apa pun yang butuh angka gabungan dari data yang datang dari server.',
    caraPakai:
      'Tulis `let total = 0; data.ikan.forEach(function (baris) { total = total + baris.harga })`.',
    contoh: {
      keterangan: 'Menjumlah satu properti dari daftar:',
      kode: 'let total = 0\nd.ikan.forEach(function (baris) {\n  total = total + baris.harga\n})\ndocument.querySelector("#ikan").textContent = String(total)',
      hasil: '#ikan berisi jumlah seluruh harganya',
    },
    jebakan: [
      'Lupa memulai `total` dari 0, sehingga nilainya `undefined` di putaran pertama.',
      'Menjumlah `baris` (objeknya), bukan `baris.harga`.',
      'Membuat `total` di dalam `forEach`, sehingga selalu kembali 0.',
    ],
  },
  kodeAwal: `// Jumlahkan semua harga di data.ikan.

let respons = await fetch(alamat)
let data = await respons.json()
let total = 0
data.ikan.forEach(function (baris) {
  // tambahkan harga baris ini ke total
})
document.querySelector("#ikan").textContent = String(total)
`,
  solusiAcuan: `let respons = await fetch(alamat)
let data = await respons.json()
let total = 0
data.ikan.forEach(function (baris) {
  total = total + baris.harga
})
document.querySelector("#ikan").textContent = String(total)
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/harga' }, harap: { tipe: 'dom', selektor: '#ikan', harapan: { teks: '60000' } } },
      { dengan: { alamat: '/api/harga-murah' }, harap: { tipe: 'dom', selektor: '#ikan', harapan: { teks: '15000' } } },
    ],
  } as never,
  skor: skor(8, 9, 9, 4),
  xp: 38,
  petunjuk: [
    '`total` sudah dimulai dari 0 di luar putaran.',
    'Di dalam `forEach`, tambahkan `baris.harga` ke `total`.',
    'Tulis `total = total + baris.harga` di dalam fungsinya.',
  ],
  salahUmum: [
    '// Salah: menjumlah objeknya, bukan harganya, jadi hasilnya bukan angka.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet total = 0\ndata.ikan.forEach(function (baris) {\n  total = total + baris\n})\ndocument.querySelector("#ikan").textContent = String(total)\n',
    '// Salah: total dibuat ulang di dalam putaran, jadi selalu kembali 0.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndata.ikan.forEach(function (baris) {\n  let total = 0\n  total = total + baris.harga\n})\ndocument.querySelector("#ikan").textContent = String(total)\n',
    '// Salah: hanya mengambil harga pertama, bukan menjumlah semuanya.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet total = data.ikan[0].harga\ndocument.querySelector("#ikan").textContent = String(total)\n',
  ],
  adegan: {
    pesan: 'Keranjang terisi sebanyak total harga yang berhasil dijumlahkan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 3, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#ikan', keterangan: 'harus berisi total harganya' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#harga', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': {
        status: 200,
        isi: { ikan: [{ nama: 'bandeng', harga: 25000 }, { nama: 'kakap', harga: 35000 }] },
      },
      '/api/harga-murah': {
        status: 200,
        isi: { ikan: [{ nama: 'teri', harga: 5000 }, { nama: 'kembung', harga: 10000 }] },
      },
    },
  },
})

level.push({
  nomor: 19,
  judul: 'Menyaring dengan filter',
  instruksi:
    'Ambil `alamat`. Datanya berisi daftar ikan; saring hanya yang harganya di bawah 30000 dengan `filter`, lalu tulis JUMLAH ikan yang lolos ke `#ikan`.',
  penjelasan: {
    konsep:
      '`filter` membuat daftar BARU berisi anggota yang lolos syarat. Ia tidak mengubah daftar aslinya, dan hasilnya punya `.length` yang bisa dibaca.',
    fungsi:
      'Menyaring adalah cara paling umum memilih data dari server: hanya yang tersedia, hanya yang murah, hanya milik pengguna ini. `filter` jauh lebih jelas daripada putaran dengan `if` di dalamnya.',
    caraPakai:
      'Tulis `let murah = data.ikan.filter(function (baris) { return baris.harga < 30000 })`.',
    contoh: {
      keterangan: 'Menyaring lalu menghitung hasilnya:',
      kode: 'let murah = d.ikan.filter(function (baris) {\n  return baris.harga < 30000\n})\ndocument.querySelector("#ikan").textContent = String(murah.length)',
      hasil: '#ikan berisi jumlah ikan yang lolos saringan',
    },
    jebakan: [
      'Lupa `return` di dalam fungsi `filter`, sehingga semuanya tersaring keluar.',
      'Memakai `forEach` lalu mengira hasilnya daftar baru \u2014 `forEach` selalu `undefined`.',
      'Menulis `baris.harga > 30000` padahal soalnya meminta yang di bawah.',
    ],
  },
  kodeAwal: `// Saring hanya ikan yang harganya di bawah 30000.

let respons = await fetch(alamat)
let data = await respons.json()
let murah = data.ikan.filter(function (baris) {
  // kembalikan true bila harga baris ini di bawah 30000
})
document.querySelector("#ikan").textContent = String(murah.length)
`,
  solusiAcuan: `let respons = await fetch(alamat)
let data = await respons.json()
let murah = data.ikan.filter(function (baris) {
  return baris.harga < 30000
})
document.querySelector("#ikan").textContent = String(murah.length)
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/harga' }, harap: { tipe: 'dom', selektor: '#ikan', harapan: { teks: '1' } } },
      { dengan: { alamat: '/api/harga-murah' }, harap: { tipe: 'dom', selektor: '#ikan', harapan: { teks: '2' } } },
    ],
  } as never,
  skor: skor(8, 9, 10, 4),
  xp: 40,
  petunjuk: [
    '`filter` butuh fungsi yang MENGEMBALIKAN `true` atau `false`.',
    'Tulis `return baris.harga < 30000` di dalamnya.',
    'Hasilnya daftar baru; panjangnya dibaca dengan `.length`.',
  ],
  salahUmum: [
    '// Salah: lupa return, jadi fungsi mengembalikan undefined dan semua tersaring keluar.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet murah = data.ikan.filter(function (baris) {\n  baris.harga < 30000\n})\ndocument.querySelector("#ikan").textContent = String(murah.length)\n',
    '// Salah: memakai forEach, yang selalu mengembalikan undefined.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet murah = data.ikan.forEach(function (baris) {\n  return baris.harga < 30000\n})\ndocument.querySelector("#ikan").textContent = String(murah.length)\n',
    '// Salah: tandanya dibalik, jadi yang terpilih justru yang mahal.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\nlet murah = data.ikan.filter(function (baris) {\n  return baris.harga > 30000\n})\ndocument.querySelector("#ikan").textContent = String(murah.length)\n',
  ],
  adegan: {
    pesan: 'Hanya ikan yang terjangkau yang tersisa di keranjang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Pasar Ikan</h1>\n  <p id="status">pasar sepi</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Harga pedagang</h2>\n  <p id="pesan">belum memeriksa</p>\n  <p id="harga">-</p>\n  <p id="ikan">0</p>\n  <p id="kode">-</p>\n</section>',
    elemen: [
      { selektor: '#ikan', keterangan: 'harus berisi jumlah ikan yang lolos saringan' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#harga', keterangan: 'tidak perlu diubah' },
      { selektor: '#kode', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/harga': {
        status: 200,
        isi: { ikan: [{ nama: 'bandeng', harga: 25000 }, { nama: 'kakap', harga: 35000 }] },
      },
      '/api/harga-murah': {
        status: 200,
        isi: {
          ikan: [
            { nama: 'teri', harga: 5000 },
            { nama: 'kembung', harga: 10000 },
            { nama: 'tenggiri', harga: 45000 },
          ],
        },
      },
    },
  },
})


/* ===========================================================================
   TAHAP 7 (level 20-22) - FETCH BERTEMU DOM DAN EVENT
   =========================================================================== */

level.push({
  nomor: 20,
  judul: 'Mengambil saat tombol ditekan',
  instruksi:
    'Laporan cuaca hanya diminta saat tombol `#ambil` ditekan. Pasang pendengar `click` pada `#ambil`, dan DI DALAM pendengarnya ambil `alamat` lalu tulis `data.kota` ke `#kota`. Soal akan menekan tombolnya untukmu.',
  penjelasan: {
    konsep:
      'Pendengar kejadian boleh berisi `async` dan memakai `await`. Yang perlu diingat: pekerjaannya berjalan NANTI, saat tombolnya ditekan \u2014 bukan saat pendengarnya dipasang.',
    fungsi:
      'Inilah bentuk yang dipakai di hampir setiap tombol "muat data" di aplikasi nyata: pengguna menekan, data diambil, tampilan diperbarui. Menggabungkan event dan fetch adalah keterampilan yang langsung terpakai.',
    caraPakai:
      'Tulis `document.querySelector("#ambil").addEventListener("click", async function () { let r = await fetch(alamat); ... })`.',
    contoh: {
      keterangan: 'Mengambil data saat tombol ditekan:',
      kode: 'document.querySelector("#ambil").addEventListener("click", async function () {\n  let r = await fetch("/api/cuaca")\n  let d = await r.json()\n  document.querySelector("#status").textContent = d.kota\n})',
      hasil: '#status terisi setelah tombolnya ditekan',
    },
    jebakan: [
      'Lupa `async` pada fungsi pendengarnya, sehingga `await` di dalamnya galat.',
      'Mengambil data di luar pendengar, sehingga berjalan sebelum tombolnya ditekan.',
      'Menulis `addEventListener("klik", ...)` \u2014 nama kejadiannya `click`.',
    ],
  },
  kodeAwal: `// Laporan hanya diminta saat tombolnya ditekan.

document.querySelector("#ambil").addEventListener("click", async function () {
  // ambil alamat, urai badannya, tulis kotanya ke #kota
})
`,
  solusiAcuan: `document.querySelector("#ambil").addEventListener("click", async function () {
  let respons = await fetch(alamat)
  let data = await respons.json()
  document.querySelector("#kota").textContent = data.kota
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/cuaca-bandung' }, harap: { tipe: 'dom', selektor: '#kota', harapan: { teks: 'Bandung' } } },
      { dengan: { alamat: '/api/cuaca-surabaya' }, harap: { tipe: 'dom', selektor: '#kota', harapan: { teks: 'Surabaya' } } },
    ],
  } as never,
  skor: skor(9, 9, 10, 5),
  xp: 42,
  petunjuk: [
    'Fungsi pendengarnya harus `async` supaya boleh memakai `await`.',
    'Pekerjaannya ditulis DI DALAM fungsi itu, bukan di luarnya.',
    'Setelah `await respons.json()`, tulis `data.kota` ke `#kota`.',
  ],
  salahUmum: [
    '// Salah: pendengarnya bukan async, jadi await di dalamnya galat.\ndocument.querySelector("#ambil").addEventListener("click", function () {\n  let respons = await fetch(alamat)\n  let data = await respons.json()\n  document.querySelector("#kota").textContent = data.kota\n})\n',
    '// Salah: mengambil di luar pendengar, jadi berjalan sebelum tombolnya ditekan.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  document.querySelector("#kota").textContent = data.kota\n})\n',
    '// Salah: nama kejadiannya "klik", bukan "click", jadi pendengarnya tidak pernah jalan.\ndocument.querySelector("#ambil").addEventListener("klik", async function () {\n  let respons = await fetch(alamat)\n  let data = await respons.json()\n  document.querySelector("#kota").textContent = data.kota\n})\n',
  ],
  adegan: {
    pesan: 'Stasiun cuaca mengirim laporannya begitu tombolnya ditekan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#ambil', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#kota', keterangan: 'harus berisi nama kota dari laporan' },
      { selektor: '#suhu', keterangan: 'tidak perlu diubah' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#ambil', jenis: 'click' }],
    server: {
      '/api/cuaca-bandung': { status: 200, isi: { kota: 'Bandung', suhu: 22 } },
      '/api/cuaca-surabaya': { status: 200, isi: { kota: 'Surabaya', suhu: 31 } },
    },
  },
})

level.push({
  nomor: 21,
  judul: 'Mengisi daftar laporan dari server',
  instruksi:
    'Saat `#ambil` ditekan, ambil `alamat` dan tampilkan SELURUH laporan: satu `<li>` berisi `suhu` untuk setiap anggota `data.laporan`, ditambahkan ke `#daftar`.',
  penjelasan: {
    konsep:
      'Menggabungkan tiga hal yang sudah dipelajari: pendengar kejadian, `fetch` dengan `await`, dan putaran untuk mengisi halaman. Urutannya penting \u2014 data harus selesai diambil dulu sebelum bisa diulang.',
    fungsi:
      'Ini bentuk paling umum dari sebuah panel data: tombol memicu pengambilan, lalu daftar terisi. Semua aplikasi cuaca, berita, dan pesanan bekerja seperti ini.',
    caraPakai:
      'Di dalam pendengar: `let d = await respons.json()`, lalu `d.laporan.forEach(...)` yang membuat `<li>` dan menambahkannya ke `#daftar`.',
    contoh: {
      keterangan: 'Mengisi daftar dari hasil fetch:',
      kode: 'document.querySelector("#ambil").addEventListener("click", async function () {\n  let r = await fetch("/api/kabar")\n  let d = await r.json()\n  let daftar = document.querySelector("#daftar")\n  d.kabar.forEach(function (k) {\n    let li = document.createElement("li")\n    li.textContent = k.isi\n    daftar.appendChild(li)\n  })\n})',
      hasil: '#daftar terisi satu <li> per kabar',
    },
    jebakan: [
      'Mengurai badannya di luar pendengar, sehingga belum ada saat pendengarnya dipasang.',
      'Lupa `appendChild`, sehingga `<li>`-nya dibuat tetapi tidak pernah muncul.',
      'Mengulang `data` padahal daftarnya di dalam `data.laporan`.',
    ],
  },
  kodeAwal: `// Saat #ambil ditekan: ambil, urai, lalu isi #daftar satu <li> per laporan.

document.querySelector("#ambil").addEventListener("click", async function () {
  let respons = await fetch(alamat)
  let data = await respons.json()
  let daftar = document.querySelector("#daftar")
  data.laporan.forEach(function (laporan) {
    // buat <li>, isi suhunya, tambahkan ke daftar
  })
})
`,
  solusiAcuan: `document.querySelector("#ambil").addEventListener("click", async function () {
  let respons = await fetch(alamat)
  let data = await respons.json()
  let daftar = document.querySelector("#daftar")
  data.laporan.forEach(function (laporan) {
    let li = document.createElement("li")
    li.textContent = String(laporan.suhu)
    daftar.appendChild(li)
  })
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/cuaca-bandung' }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 3 } } },
      { dengan: { alamat: '/api/cuaca-surabaya' }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 2 } } },
    ],
  } as never,
  skor: skor(9, 9, 10, 5),
  xp: 44,
  petunjuk: [
    'Semuanya ditulis di dalam fungsi pendengar yang `async`.',
    '`data.laporan` adalah daftarnya; ulangi dengan `forEach`.',
    'Isi tiap `<li>` dengan `String(laporan.suhu)`, lalu `daftar.appendChild(li)`.',
  ],
  salahUmum: [
    '// Salah: <li> dibuat tapi tidak pernah ditambahkan ke halaman.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  let respons = await fetch(alamat)\n  let data = await respons.json()\n  let daftar = document.querySelector("#daftar")\n  data.laporan.forEach(function (laporan) {\n    let li = document.createElement("li")\n    li.textContent = String(laporan.suhu)\n  })\n})\n',
    '// Salah: mengulang objek luarnya, bukan daftar laporannya.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  let respons = await fetch(alamat)\n  let data = await respons.json()\n  let daftar = document.querySelector("#daftar")\n  data.forEach(function (laporan) {\n    let li = document.createElement("li")\n    li.textContent = String(laporan.suhu)\n    daftar.appendChild(li)\n  })\n})\n',
    '// Salah: tanpa await pada json(), jadi data masih janji dan tidak bisa diulang.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  let respons = await fetch(alamat)\n  let data = respons.json()\n  let daftar = document.querySelector("#daftar")\n  data.laporan.forEach(function (laporan) {\n    let li = document.createElement("li")\n    li.textContent = String(laporan.suhu)\n    daftar.appendChild(li)\n  })\n})\n',
  ],
  adegan: {
    pesan: 'Stasiun mencatat setiap laporan yang datang sebagai satu baris.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 3, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#ambil', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#daftar', keterangan: 'harus berisi satu <li> per laporan' },
      { selektor: '#kota', keterangan: 'tidak perlu diubah' },
      { selektor: '#suhu', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#ambil', jenis: 'click' }],
    server: {
      '/api/cuaca-bandung': {
        status: 200,
        isi: { kota: 'Bandung', laporan: [{ suhu: 22 }, { suhu: 24 }, { suhu: 21 }] },
      },
      '/api/cuaca-surabaya': {
        status: 200,
        isi: { kota: 'Surabaya', laporan: [{ suhu: 31 }, { suhu: 33 }] },
      },
    },
  },
})

level.push({
  nomor: 22,
  judul: 'Menangani gagal di dalam pendengar',
  instruksi:
    '`alamat` bisa menunjuk stasiun yang hidup, bisa juga yang tidak ada. Di dalam pendengar `#ambil`, ambil `alamat` dengan `try/catch`: tulis `"laporan masuk"` bila berhasil, `"stasiun mati"` bila jaringan gagal.',
  penjelasan: {
    konsep:
      'Mengambil data di dalam pendengar bisa gagal, dan kegagalan itu harus ditangani DI DALAM pendengar. Bila tidak, galatnya tidak tertangkap siapa pun dan tampilan tidak berubah tanpa penjelasan.',
    fungsi:
      'Setiap tombol yang memuat data dari luar bisa gagal. Menangani kegagalannya adalah pembeda antara aplikasi yang bisa dipakai dan yang membuat pengguna menebak.',
    caraPakai:
      'Tulis `addEventListener("click", async function () { try { ... } catch (e) { ... } })`.',
    contoh: {
      keterangan: 'try/catch di dalam pendengar:',
      kode: 'document.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let r = await fetch("/api/kabar")\n    document.querySelector("#status").textContent = "masuk"\n  } catch (e) {\n    document.querySelector("#status").textContent = "gagal"\n  }\n})',
      hasil: '#status berisi salah satu, menurut jaringannya',
    },
    jebakan: [
      'Menaruh `try/catch` di LUAR pendengar, sehingga tidak menangkap galat saat tombol ditekan.',
      'Lupa `async`, sehingga `await` di dalam `try` galat.',
      'Memakai `catch` kosong, sehingga pengguna tidak tahu ada yang gagal.',
    ],
  },
  kodeAwal: `// Kegagalan jaringan terjadi SAAT TOMBOL DITEKAN, jadi try/catch
// harus berada di dalam pendengarnya.

document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    document.querySelector("#pesan").textContent = // berhasil
  } catch (e) {
    document.querySelector("#pesan").textContent = // gagal
  }
})
`,
  solusiAcuan: `document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    document.querySelector("#pesan").textContent = "laporan masuk"
  } catch (e) {
    document.querySelector("#pesan").textContent = "stasiun mati"
  }
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/cuaca-bandung' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'laporan masuk' } } },
      { dengan: { alamat: '/api/stasiun-lain' }, harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'stasiun mati' } } },
    ],
  } as never,
  skor: skor(9, 10, 10, 5),
  xp: 46,
  petunjuk: [
    '`try/catch` harus berada DI DALAM fungsi pendengar, bukan di luarnya.',
    'Fungsi pendengarnya tetap harus `async` supaya boleh `await`.',
    'Isi `catch` dengan `"stasiun mati"`, dan cabang berhasil dengan `"laporan masuk"`.',
  ],
  salahUmum: [
    '// Salah: try/catch di luar pendengar, jadi tidak menangkap galat saat tombol ditekan.\ntry {\n  document.querySelector("#ambil").addEventListener("click", async function () {\n    let respons = await fetch(alamat)\n    document.querySelector("#pesan").textContent = "laporan masuk"\n  })\n} catch (e) {\n  document.querySelector("#pesan").textContent = "stasiun mati"\n}\n',
    '// Salah: pendengar tanpa try/catch, jadi kegagalan jaringan tidak ditangani.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  let respons = await fetch(alamat)\n  document.querySelector("#pesan").textContent = "laporan masuk"\n})\n',
    '// Salah: pendengarnya bukan async, jadi await di dalamnya galat.\ndocument.querySelector("#ambil").addEventListener("click", function () {\n  try {\n    let respons = await fetch(alamat)\n    document.querySelector("#pesan").textContent = "laporan masuk"\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "stasiun mati"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Stasiun hidup mencatat laporan; bila mati, papan menyebutnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#ambil', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#pesan', keterangan: 'harus berisi "laporan masuk" atau "stasiun mati"' },
      { selektor: '#kota', keterangan: 'tidak perlu diubah' },
      { selektor: '#suhu', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#ambil', jenis: 'click' }],
    server: {
      '/api/cuaca-bandung': { status: 200, isi: { kota: 'Bandung', laporan: [{ suhu: 22 }] } },
    },
  },
})

/* ===========================================================================
   TAHAP 8 (level 23-25) - UJIAN
   =========================================================================== */

level.push({
  nomor: 23,
  judul: 'Ujian: satu laporan lengkap',
  instruksi:
    'Ambil `alamat`, urai badannya, lalu tulis ke `#suhu` isi `data.laporan[0].suhu` dan ke `#kota` isi `data.kota`. Keduanya dari satu pengambilan yang sama.',
  penjelasan: {
    konsep:
      'Satu pengambilan memberi satu objek yang memuat banyak hal. Kamu tidak perlu memanggil `fetch` dua kali untuk dua nilai \u2014 ambil sekali, urai sekali, lalu baca semua yang dibutuhkan.',
    fungsi:
      'Memanggil `fetch` berulang untuk data yang sama memperlambat aplikasi dan membebani server. Mengambil sekali dan memakai hasilnya berkali-kali adalah kebiasaan yang benar.',
    caraPakai:
      'Tulis `let d = await respons.json()`, lalu `#suhu` diisi `String(d.laporan[0].suhu)` dan `#kota` diisi `d.kota`.',
    contoh: {
      keterangan: 'Satu pengambilan, dua nilai:',
      kode: 'let r = await fetch("/api/kabar")\nlet d = await r.json()\ndocument.querySelector("#a").textContent = d.judul\ndocument.querySelector("#b").textContent = String(d.jumlah)',
      hasil: 'dua elemen terisi dari satu pengambilan',
    },
    jebakan: [
      'Memanggil `fetch` dua kali padahal datanya sama.',
      'Lupa `.laporan[0]` sebelum `.suhu`.',
      'Menulis angkanya tanpa `String(...)`.',
    ],
  },
  kodeAwal: `// Sekali ambil, pakai untuk dua elemen.

let respons = await fetch(alamat)
let data = await respons.json()
document.querySelector("#suhu").textContent = // suhu pertama
document.querySelector("#kota").textContent = // nama kota
`,
  solusiAcuan: `let respons = await fetch(alamat)
let data = await respons.json()
document.querySelector("#suhu").textContent = String(data.laporan[0].suhu)
document.querySelector("#kota").textContent = data.kota
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      {
        dengan: { alamat: '/api/cuaca-bandung' },
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'dom', selektor: '#suhu', harapan: { teks: '22' } },
            { tipe: 'dom', selektor: '#kota', harapan: { teks: 'Bandung' } },
          ],
        },
      },
      {
        dengan: { alamat: '/api/cuaca-surabaya' },
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'dom', selektor: '#suhu', harapan: { teks: '31' } },
            { tipe: 'dom', selektor: '#kota', harapan: { teks: 'Surabaya' } },
          ],
        },
      },
    ],
  } as never,
  skor: skor(10, 10, 11, 5),
  xp: 48,
  petunjuk: [
    'Cukup satu `await fetch(alamat)` dan satu `await respons.json()`.',
    'Suhu pertama ada di `data.laporan[0].suhu`.',
    'Kota ada di `data.kota`. Isi keduanya dari `data` yang sama.',
  ],
  salahUmum: [
    '// Salah: hanya mengisi suhu, kota dibiarkan kosong.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndocument.querySelector("#suhu").textContent = String(data.laporan[0].suhu)\n',
    '// Salah: membaca suhu dari tingkat atas, padahal ia di dalam daftar laporan.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndocument.querySelector("#suhu").textContent = String(data.suhu)\ndocument.querySelector("#kota").textContent = data.kota\n',
    '// Salah: mengambil dua kali padahal datanya sama, dan yang kedua tidak diambil sama sekali.\nlet respons = await fetch(alamat)\nlet data = await respons.json()\ndocument.querySelector("#suhu").textContent = String(data.laporan[0].suhu)\ndocument.querySelector("#kota").textContent = await fetch(alamat)\n',
  ],
  adegan: {
    pesan: 'Satu laporan mengisi dua papan sekaligus \u2014 suhu dan kotanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'termometer', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#suhu', keterangan: 'harus berisi "22"' },
      { selektor: '#kota', keterangan: 'harus berisi "Bandung"' },
      { selektor: '#pesan', keterangan: 'tidak perlu diubah' },
      { selektor: '#daftar', keterangan: 'tidak perlu diubah' },
    ],
    server: {
      '/api/cuaca-bandung': {
        status: 200,
        isi: { kota: 'Bandung', laporan: [{ suhu: 22 }, { suhu: 24 }] },
      },
      '/api/cuaca-surabaya': {
        status: 200,
        isi: { kota: 'Surabaya', laporan: [{ suhu: 31 }, { suhu: 33 }] },
      },
    },
  },
})

level.push({
  nomor: 24,
  judul: 'Ujian: ambil, urai, jumlahkan, tampilkan',
  instruksi:
    'Saat `#ambil` ditekan, ambil `alamat`, lalu jumlahkan seluruh `suhu` di `data.laporan` dan tulis totalnya ke `#suhu`. Bila jaringan gagal, tulis `"gagal"` ke `#pesan`.',
  penjelasan: {
    konsep:
      'Ini gabungan seluruh materi M7: pendengar kejadian, `fetch` dengan `await`, penguraian JSON, putaran untuk menjumlah, penulisan ke DOM, dan penanganan kegagalan jaringan.',
    fungsi:
      'Bentuk inilah yang akan kamu tulis paling sering: sebuah tombol, satu permintaan, sedikit perhitungan, lalu hasilnya tampil \u2014 dengan penanganan bila jaringannya gagal.',
    caraPakai:
      'Di dalam pendengar: `try { let d = await (await fetch(alamat)).json(); ...jumlahkan... } catch (e) { ... }`.',
    contoh: {
      keterangan: 'Lengkap, dari tombol sampai tampilan:',
      kode: 'document.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let d = await (await fetch("/api/kabar")).json()\n    let total = 0\n    d.kabar.forEach(function (k) { total = total + k.jumlah })\n    document.querySelector("#total").textContent = String(total)\n  } catch (e) {\n    document.querySelector("#total").textContent = "gagal"\n  }\n})',
      hasil: '#total berisi jumlahnya, atau "gagal"',
    },
    jebakan: [
      'Menjumlahkan objeknya, bukan properti `suhu`-nya.',
      'Meletakkan penjumlahan di luar `try`, sehingga galat jaringan tidak tertangkap.',
      'Lupa `String(...)` saat menulis angka ke `textContent`.',
    ],
  },
  kodeAwal: `// Tombol -> ambil -> urai -> jumlahkan -> tampilkan, dengan penanganan gagal.

document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    let data = await respons.json()
    let total = 0
    data.laporan.forEach(function (laporan) {
      // tambahkan suhunya ke total
    })
    document.querySelector("#suhu").textContent = // tulis totalnya
  } catch (e) {
    document.querySelector("#pesan").textContent = "gagal"
  }
})
`,
  solusiAcuan: `document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    let data = await respons.json()
    let total = 0
    data.laporan.forEach(function (laporan) {
      total = total + laporan.suhu
    })
    document.querySelector("#suhu").textContent = String(total)
  } catch (e) {
    document.querySelector("#pesan").textContent = "gagal"
  }
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: '/api/cuaca-bandung' }, harap: { tipe: 'dom', selektor: '#suhu', harapan: { teks: '67' } } },
      { dengan: { alamat: '/api/cuaca-surabaya' }, harap: { tipe: 'dom', selektor: '#suhu', harapan: { teks: '64' } } },
    ],
  } as never,
  skor: skor(10, 11, 11, 5),
  xp: 50,
  petunjuk: [
    'Semua pekerjaan berada di dalam pendengar yang `async` dan di dalam `try`.',
    'Di dalam `forEach`, tambahkan `laporan.suhu` ke `total`.',
    'Tulis `String(total)` ke `#suhu`.',
  ],
  salahUmum: [
    '// Salah: menjumlah objeknya, bukan suhunya.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let respons = await fetch(alamat)\n    let data = await respons.json()\n    let total = 0\n    data.laporan.forEach(function (laporan) {\n      total = total + laporan\n    })\n    document.querySelector("#suhu").textContent = String(total)\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "gagal"\n  }\n})\n',
    '// Salah: hanya mengambil suhu pertama, bukan menjumlah semuanya.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let respons = await fetch(alamat)\n    let data = await respons.json()\n    document.querySelector("#suhu").textContent = String(data.laporan[0].suhu)\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "gagal"\n  }\n})\n',
    '// Salah: total dibuat ulang tiap putaran, jadi hasilnya hanya suhu terakhir.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let respons = await fetch(alamat)\n    let data = await respons.json()\n    let total = 0\n    data.laporan.forEach(function (laporan) {\n      total = laporan.suhu\n    })\n    document.querySelector("#suhu").textContent = String(total)\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "gagal"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Stasiun menjumlah semua laporan yang masuk, lalu memajangnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'termometer', jumlah: 1, baris: 1 },
      { jenis: 'papan', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#ambil', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#suhu', keterangan: 'harus berisi total suhunya' },
      { selektor: '#pesan', keterangan: 'diisi "gagal" bila jaringan gagal' },
      { selektor: '#kota', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#ambil', jenis: 'click' }],
    server: {
      '/api/cuaca-bandung': {
        status: 200,
        isi: { kota: 'Bandung', laporan: [{ suhu: 22 }, { suhu: 24 }, { suhu: 21 }] },
      },
      '/api/cuaca-surabaya': {
        status: 200,
        isi: { kota: 'Surabaya', laporan: [{ suhu: 31 }, { suhu: 33 }] },
      },
    },
  },
})

level.push({
  nomor: 25,
  judul: 'Ujian akhir: laporan lengkap dari awal sampai akhir',
  instruksi:
    'Ini ujian terakhir M7. Saat `#ambil` ditekan: ambil `alamat`. Bila `respons.ok` salah, tulis `"stasiun menolak"` ke `#pesan`. Bila badannya tidak bisa diurai, tulis `"badan rusak"` ke `#pesan`. Bila berhasil, tulis `data.kota` ke `#kota`, total `suhu` dari `data.laporan` ke `#suhu`, dan `"laporan lengkap"` ke `#pesan`. Bila jaringan gagal, tulis `"tidak terhubung"` ke `#pesan`.',
  penjelasan: {
    konsep:
      'Empat keadaan harus dibedakan, dan masing-masing menuntut penanganan di tempat yang berbeda: jaringan gagal di `catch` dalam pendengar, status galat lewat `respons.ok`, badan rusak di `catch` sekitar `json()`, dan keadaan berhasil setelah semua pemeriksaan lolos.',
    fungsi:
      'Ini bukan latihan teoretis: setiap aplikasi yang mengambil data dari luar menghadapi keempat keadaan ini. Yang membedakan aplikasi yang bisa diandalkan adalah semua keadaan itu punya jawaban, bukan hanya yang berhasil.',
    caraPakai:
      'Tulis satu `try` yang memuat semuanya, dengan `if (!respons.ok)` untuk status dan `try` dalam untuk `json()`, lalu `catch` di luar untuk jaringan.',
    contoh: {
      keterangan: 'Empat keadaan, empat pesan:',
      kode: 'document.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let r = await fetch("/api/kabar")\n    if (!r.ok) {\n      document.querySelector("#status").textContent = "menolak"\n      return\n    }\n    let d = await r.json()\n    document.querySelector("#status").textContent = "lengkap"\n  } catch (e) {\n    document.querySelector("#status").textContent = "gagal"\n  }\n})',
      hasil: '#status berisi pesan yang sesuai keadaannya',
    },
    jebakan: [
      'Lupa `return` setelah menangani `ok` salah, sehingga kode tetap mencoba mengurai.',
      'Menaruh penguraian `json()` di luar `try`, sehingga badan rusak tidak tertangkap.',
      'Membedakan jaringan gagal dari status galat dengan cara yang tertukar.',
      'Menjumlah seluruh `laporan` padahal yang diminta hanya totalnya \u2014 pastikan menambahkan `suhu`, bukan objeknya.',
    ],
  },
  kodeAwal: `// Empat keadaan yang harus dibedakan: jaringan gagal, status galat,
// badan rusak, dan berhasil. Tangani satu per satu.

document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    if (!respons.ok) {
      document.querySelector("#pesan").textContent = "stasiun menolak"
      return
    }
    // urai badannya; bila gagal diurai, tulis "badan rusak"
    let data = await respons.json()
    // isi #kota dan total suhu ke #suhu
    document.querySelector("#pesan").textContent = "laporan lengkap"
  } catch (e) {
    document.querySelector("#pesan").textContent = // jaringan gagal
  }
})
`,
  solusiAcuan: `document.querySelector("#ambil").addEventListener("click", async function () {
  try {
    let respons = await fetch(alamat)
    if (!respons.ok) {
      document.querySelector("#pesan").textContent = "stasiun menolak"
      return
    }
    let data
    try {
      data = await respons.json()
    } catch (e) {
      document.querySelector("#pesan").textContent = "badan rusak"
      return
    }
    document.querySelector("#kota").textContent = data.kota
    let total = 0
    data.laporan.forEach(function (laporan) {
      total = total + laporan.suhu
    })
    document.querySelector("#suhu").textContent = String(total)
    document.querySelector("#pesan").textContent = "laporan lengkap"
  } catch (e) {
    document.querySelector("#pesan").textContent = "tidak terhubung"
  }
})
`,
  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      {
        dengan: { alamat: '/api/cuaca-bandung' },
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'dom', selektor: '#kota', harapan: { teks: 'Bandung' } },
            { tipe: 'dom', selektor: '#suhu', harapan: { teks: '67' } },
            { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'laporan lengkap' } },
          ],
        },
      },
      {
        dengan: { alamat: '/api/rusak' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'stasiun menolak' } },
      },
      {
        dengan: { alamat: '/api/rusak-json' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'badan rusak' } },
      },
      {
        dengan: { alamat: '/api/stasiun-lain' },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'tidak terhubung' } },
      },
    ],
  } as never,
  skor: skor(12, 12, 12, 6),
  xp: 60,
  petunjuk: [],
  salahUmum: [
    '// Salah: lupa return setelah menangani status galat, sehingga kode tetap mencoba mengurai badannya.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let respons = await fetch(alamat)\n    if (!respons.ok) {\n      document.querySelector("#pesan").textContent = "stasiun menolak"\n    }\n    let data = await respons.json()\n    document.querySelector("#kota").textContent = data.kota\n    document.querySelector("#pesan").textContent = "laporan lengkap"\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "tidak terhubung"\n  }\n})\n',
    '// Salah: tidak membedakan badan rusak dari jaringan gagal.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  try {\n    let respons = await fetch(alamat)\n    if (!respons.ok) {\n      document.querySelector("#pesan").textContent = "stasiun menolak"\n      return\n    }\n    let data = await respons.json()\n    document.querySelector("#kota").textContent = data.kota\n    document.querySelector("#pesan").textContent = "laporan lengkap"\n  } catch (e) {\n    document.querySelector("#pesan").textContent = "tidak terhubung"\n  }\n})\n',
    '// Salah: kode yang sama sekali tidak mengambil data dari server.\ndocument.querySelector("#ambil").addEventListener("click", async function () {\n  document.querySelector("#kota").textContent = "Bandung"\n  document.querySelector("#suhu").textContent = "67"\n  document.querySelector("#pesan").textContent = "laporan lengkap"\n})\n',
  ],
  adegan: {
    pesan: 'Stasiun lengkap: kota, suhu, dan papan yang menyebut keadaannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'termometer', jumlah: 1, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 2, baris: 2 },
      { jenis: 'bunga', jumlah: 4, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: '<header id="kepala">\n  <h1 id="judul">Stasiun Cuaca</h1>\n  <p id="status">belum ada data</p>\n</header>\n<section id="isi">\n  <h2 id="judul-isi">Laporan cuaca</h2>\n  <ul id="daftar"></ul>\n  <p id="pesan">belum diambil</p>\n  <p id="suhu">-</p>\n  <p id="kota">-</p>\n  <button id="ambil">Ambil laporan</button>\n</section>',
    elemen: [
      { selektor: '#ambil', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#kota', keterangan: 'harus berisi "Bandung" bila berhasil' },
      { selektor: '#suhu', keterangan: 'harus berisi "67" bila berhasil' },
      { selektor: '#pesan', keterangan: 'salah satu dari empat pesan keadaan' },
    ],
    picu: [{ selektor: '#ambil', jenis: 'click' }],
    server: {
      '/api/cuaca-bandung': {
        status: 200,
        isi: { kota: 'Bandung', laporan: [{ suhu: 22 }, { suhu: 24 }, { suhu: 21 }] },
      },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>Stasiun penuh</h1>' },
      '/api/rusak-json': { status: 200, isi: null, bukanJson: '<h1>Bukan JSON</h1>' },
    },
  },
})

export const M7: MateriKonten = {
  kode: 'M7',
  tingkatan: 2,
  urutan: 7,
  nama: 'Async-2: fetch, JSON, error',
  tujuan: 'Mengambil data dari internet, mengubahnya dengan JSON, dan menangani kegagalannya.',
  tahap: [
    'Mengambil dan mengurai',
    'Status dan kegagalan',
    'JSON dan objek bersarang',
    'Daftar dari server',
    'Jaringan gagal',
    'Badan yang rusak',
    'Fetch bertemu DOM dan event',
    'Ujian: laporan lengkap',
  ],
  level,
}

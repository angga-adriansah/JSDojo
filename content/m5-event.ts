/**
 * M5 — EVENT: MERESPONS KLIK, KETIKAN, DAN FORMULIR. 35 level, 10 tahap.
 * Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Merespons klik, ketikan, dan formulir - termasuk memvalidasi isian
 *    pemain."
 *
 * ==================================================================
 * BEDA DARI M3/M4 — DI SINI KODE PEMAIN TIDAK LANGSUNG TERLIHAT HASILNYA
 * ==================================================================
 *
 *   M3 : kode dijalankan, DOM langsung berubah. Pemeriksa membaca hasilnya.
 *   M4 : sama, hanya elemennya dibuat/dihapus dulu.
 *   M5 : kode pemain HANYA MENDAFTARKAN fungsi. Tidak ada yang berubah sampai
 *        ada yang MEMICU kejadiannya.
 *
 * Inilah sebabnya M5 mustahil diajarkan tanpa `panggung.picu`. Sandbox tidak
 * bisa menunggu klik sungguhan — kode pemain berjalan lalu selesai dalam satu
 * putaran. Jadi SOAL menyebutkan kejadian apa yang dipicu, dan urutannya:
 *
 *     jalankan kode pemain  →  picu kejadian  →  baca HTML hasil
 *
 * Pemain melihat kejadian itu tertulis di instruksi setiap level, jadi tidak
 * ada yang disembunyikan. Kalau sebuah level memicu `click` pada `#tombol`,
 * instruksinya menyebut persis itu.
 *
 * ==================================================================
 * TEMUAN YANG MENGUBAH SELURUH MATERI INI (terukur, bukan dugaan)
 * ==================================================================
 *
 * `scripts/_cek-api-m5.ts` menguji 20 bentuk perintah + 6 kontrol negatif lewat
 * jalur pemeriksa yang SAMA dengan tes: 26/26 lulus.
 *
 * Versi pertama skrip itu punya empat bentuk "isian" (input dan validasi form)
 * yang ditulis dengan cara yang paling wajar — pemain menulis pendengar lalu
 * membaca `e.target.value`. KEEMPATNYA GAGAL, padahal kodenya benar. Sebabnya:
 *
 *     `picu` mengirim kejadian TANPA NILAI. `__picu` memanggil
 *     `dispatchEvent({ jenis: ... })` dan jalur Node memakai `new Event(jenis)`.
 *     Tidak ada isi ketikan yang ikut, jadi `e.target.value` SELALU "".
 *
 * Kalau 35 level ini ditulis begitu, pemain menulis jawaban benar lalu
 * disalahkan — cacat paling mahal, dan yang paling sulit ditemukan karena
 * kelihatan seperti salah pemain.
 *
 * DUA POLA YANG TERBUKTI BEKERJA, dan hanya ini yang dipakai di materi:
 *
 *   (A) NILAI SUDAH ADA DI ATRIBUT HTML. Fixture menulis
 *       `<input id="email" value="budi@contoh.id">`, soal memicu `submit`, dan
 *       pemain tinggal membaca `.value`. Cocok untuk soal VALIDASI: yang dinilai
 *       adalah keputusan pemain atas isi yang sudah ada.
 *
 *   (B) PEMAIN MENGISI `.value` LEBIH DULU. Kode pemain menulis
 *       `document.querySelector("#email").value = "..."`, BARU soal memicu.
 *       Cocok untuk soal yang isinya harus ditentukan sendiri oleh pemain.
 *
 * YANG TERBUKTI GAGAL DAN KARENA ITU TIDAK DIAJARKAN:
 *   Memanggil `dispatchEvent({ jenis })` dari kode pemain. Shim peramban
 *   menerimanya, tetapi jalur Node melempar
 *   "parameter 1 is not of type 'Event'". Level yang mengajarkannya akan lulus
 *   di satu jalur dan gagal di jalur lain.
 *
 * ==================================================================
 * SETIAP SOAL "ISIAN" MENYEBUTKAN ISI KOLOMNYA
 * ==================================================================
 *
 * Karena pemain tidak benar-benar mengetik, level WAJIB menyebutkan isi kolom
 * saat kejadian dipicu. Tanpa itu pemain tidak tahu harus memvalidasi apa, dan
 * hanya bisa menebak — persis "templatetan" yang dilarang pemilik.
 *
 * ==================================================================
 * GERBANG `picu` — DITAMBAHKAN SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `periksaPicuPanggung` (`src/lib/panggung-dom.ts`) memastikan setiap selektor
 * di `picu` benar-benar ada di halaman, dan jenis kejadiannya dikenal.
 *
 * KENAPA PERLU: selektor `picu` yang salah ketik TIDAK menimbulkan galat apa
 * pun. `querySelector` mengembalikan `null`, tidak ada pendengar yang dipanggil,
 * halaman tidak berubah — dan pemain yang menulis jawaban BENAR pun disalahkan.
 * Tanpa gerbang itu, seluruh 35 level bisa ditulis dengan `picu` yang salah dan
 * tetap "lulus" di semua tes lain.
 *
 * ==================================================================
 * "JANGAN TEMPLATETAN" — 15 HALAMAN UNTUK 35 LEVEL
 * ==================================================================
 *
 * Tiap tahap punya halaman sendiri yang NYAMBUNG dengan soalnya:
 *
 *   1–4   lampu kamar          (klik dasar, addEventListener)
 *   5–7   loket antrean        (menghitung klik, status berganti)
 *   8–10  papan skor           (beberapa tombol, satu kejadian)
 *   11–13 kolom nama           (ketikan & .value)
 *   14–16 pendaftaran          (validasi formulir)
 *   17–19 kasir                (submit yang menghitung)
 *   20–22 daftar tugas         (klik yang mengubah & menghapus)
 *   23–25 pemilih warna        (beberapa pendengar, removeEventListener)
 *   26–28 kuis                 (menilai jawaban)
 *   29–31 keranjang pesanan    (klik yang menambah baris)
 *   32–33 pemantau suhu        (beberapa kejadian pada satu elemen)
 *   34–35 ujian                (2 halaman terakhir)
 *
 * ==================================================================
 * PANGGUNG HARUS LOLOS `periksaHtmlPanggung`
 * ==================================================================
 *
 * Shim DOM kita hanya mengenal 21 tag dan 12 atribut; `style` hanya menerapkan
 * `color`, `background-color`, `background`. Yang TIDAK boleh ada di sini:
 *   - `<script>`, `<style>`, `onclick=`  (tidak dijalankan, mengajarkan salah)
 *   - komentar `<!-- -->`               (parser mini tidak mengurainya)
 *   - tag seperti `<a>`, `<br>`, `<hr>` (tidak didukung)
 *   - `style="padding:4px"`             (tidak berefek, jadi berbohong)
 *
 * `tests/panggung-semua-materi.test.ts` menjaga seluruh aturan itu, ditambah
 * gerbang `picu`.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/**
 * Skor tiap langkah: `[langkah, bantuan, konsep, kebebasan]`.
 *
 * Artinya sama dengan M1–M4 supaya satu di seluruh aplikasi. Nilainya NAIK
 * MONOTON sepanjang materi (§8-3) dan level ujian selalu tertinggi.
 */
function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

// ---------------------------------------------------------------------------
// HALAMAN — satu per tahap, semuanya berbeda
// ---------------------------------------------------------------------------

/**
 * HALAMAN TAHAP 1 (level 1–4) — LAMPU KAMAR.
 *
 * Soal tahap 1 adalah klik paling dasar: satu tombol, satu perubahan.
 * Halaman ini sengaja sesederhana mungkin supaya yang dipelajari benar-benar
 * `addEventListener`, bukan hal lain. Tombolnya satu-satunya elemen yang bisa
 * ditekan, jadi tidak ada yang perlu ditebak.
 */
const LAMPU = `<header id="kepala">
  <h1 id="judul">Lampu Kamar</h1>
  <p id="status">Lampu mati</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Saklar</h2>
  <button id="tombol">Nyalakan</button>
</section>`

/**
 * HALAMAN TAHAP 2 (level 5–7) — LOKET ANTREAN.
 *
 * Soal tahap 2 adalah klik BERULANG: hitungan bertambah tiap kali ditekan.
 * Halaman ini punya papan nomor yang mulai dari 0, karena justru itulah yang
 * membuat "berapa kali ditekan" punya arti yang bisa dilihat.
 */
const LOKET = `<header id="kepala">
  <h1 id="judul">Loket Antrean</h1>
  <p id="status">Loket siap</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Nomor antrean</h2>
  <p id="nomor">0</p>
  <button id="panggil">Panggil berikutnya</button>
</section>`

/**
 * HALAMAN TAHAP 3 (level 8–10) — PAPAN SKOR.
 *
 * Soal tahap 3 adalah BEBERAPA TOMBOL dalam satu halaman. Dua tombol dengan
 * tugas berbeda memaksa pemain memasang pendengar di elemen yang BENAR —
 * inilah kesalahan paling sering di materi Event, dan halaman ini membuatnya
 * bisa dibuktikan.
 */
const PAPAN_SKOR = `<header id="kepala">
  <h1 id="judul">Papan Skor</h1>
  <p id="status">Pertandingan belum mulai</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Skor</h2>
  <p id="skor">0</p>
  <button id="tambah">Tambah poin</button>
  <button id="reset">Reset</button>
</section>`

/**
 * HALAMAN TAHAP 4 (level 11–13) — KOLOM NAMA.
 *
 * Soal tahap 4 adalah KETIKAN. Nilai kolom sudah terisi di HTML (pola A), dan
 * soal menyebut isinya, karena sandbox tidak bisa mengetik untuk pemain.
 */
const KOLOM_NAMA = `<header id="kepala">
  <h1 id="judul">Kolom Nama</h1>
  <p id="status">Belum ada nama</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Siapa namamu?</h2>
  <input id="nama" value="Budi">
  <button id="pakai">Pakai nama</button>
</section>`

/**
 * HALAMAN TAHAP 5 (level 14–16) — PENDAFTARAN.
 *
 * Soal tahap 5 adalah VALIDASI FORMULIR: isian yang sah diterima, yang tidak
 * sah ditolak dengan pesan. Halaman ini formulir pendaftaran dengan satu kolom
 * email dan satu kolom umur, dua jenis pemeriksaan yang berbeda.
 */
const PENDAFTARAN = `<header id="kepala">
  <h1 id="judul">Pendaftaran</h1>
  <p id="status">Isi formulir</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Formulir peserta</h2>
  <form id="form">
    <input id="email" value="budi@contoh.id">
    <button id="kirim">Daftar</button>
  </form>
  <p id="pesan">Belum dikirim</p>
</section>`

/**
 * HALAMAN TAHAP 6 (level 17–19) — KASIR.
 *
 * Soal tahap 6 adalah submit yang MENGHITUNG: jumlah dan total harga.
 * Halaman ini punya kolom jumlah yang sudah terisi (pola A), supaya pemain
 * bisa menguji perhitungan tanpa perlu mengetik.
 */
const KASIR = `<header id="kepala">
  <h1 id="judul">Kasir Warung</h1>
  <p id="status">Menunggu pesanan</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Pesanan</h2>
  <form id="form">
    <input id="jumlah" value="3">
    <button id="hitung">Hitung</button>
  </form>
  <p id="total">0</p>
</section>`

/**
 * HALAMAN TAHAP 7 (level 20–22) — DAFTAR TUGAS.
 *
 * Soal tahap 7 adalah klik yang MENGUBAH dan MENGHAPUS baris. Halaman ini
 * daftar tugas dengan id unik per baris, karena "hapus yang kedua" harus bisa
 * dibuktikan tanpa menyentuh yang pertama.
 */
const TUGAS = `<header id="kepala">
  <h1 id="judul">Daftar Tugas</h1>
  <p id="status">2 tugas</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Hari ini</h2>
  <ul id="daftar">
    <li class="tugas" id="tugas-1">Menyapu</li>
    <li class="tugas" id="tugas-2">Menyiram</li>
  </ul>
  <button id="selesai">Tandai selesai</button>
</section>`

/**
 * HALAMAN TAHAP 8 (level 23–25) — PEMILIH WARNA.
 *
 * Soal tahap 8 adalah BEBERAPA PENDENGAR dan MELEPAS pendengar. Halaman ini
 * punya tiga tombol warna yang semuanya bekerja pada satu kotak, sehingga
 * "pasang satu pendengar, lepas yang lain" bisa dibuktikan.
 */
const WARNA = `<header id="kepala">
  <h1 id="judul">Pemilih Warna</h1>
  <p id="status">Belum dipilih</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Warna kotak</h2>
  <p id="kotak">Kotak</p>
  <button id="merah">Merah</button>
  <button id="biru">Biru</button>
</section>`

/**
 * HALAMAN TAHAP 9 (level 26–31) — KUIS & KERANJANG.
 *
 * Soal tahap 9 menilai JAWABAN dan MENAMBAH baris dari klik. Halaman ini kuis
 * satu pertanyaan dengan dua tombol jawaban, plus papan hasil.
 */
const KUIS = `<header id="kepala">
  <h1 id="judul">Kuis Kilat</h1>
  <p id="status">Belum menjawab</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Ibu kota Indonesia?</h2>
  <form id="form">
    <input id="jawab" value="Jakarta">
    <button id="periksa">Periksa</button>
  </form>
  <p id="hasil">-</p>
</section>`

/**
 * HALAMAN TAHAP 9b (level 29–31) — KERANJANG PESANAN.
 *
 * Soal tahap 9b adalah klik yang MENAMBAH baris dari daftar harga. Halaman ini
 * keranjang kosong dengan tiga tombol menu, supaya "tekan dua kali, isinya dua
 * baris" bisa dihitung.
 */
const KERANJANG = `<header id="kepala">
  <h1 id="judul">Keranjang Pesanan</h1>
  <p id="status">Kosong</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Menu</h2>
  <ul id="daftar"></ul>
  <button id="kopi">Kopi 8000</button>
  <button id="roti">Roti 5000</button>
</section>`

/**
 * HALAMAN TAHAP 10a (level 32–33) — PEMANTAU SUHU.
 *
 * Soal tahap 10 adalah BEBERAPA KEJADIAN pada satu elemen: mengetik untuk
 * memeriksa, lalu mengirim untuk menyimpan. Halaman ini termometer sederhana.
 */
const SUHU = `<header id="kepala">
  <h1 id="judul">Pemantau Suhu</h1>
  <p id="status">Belum diukur</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Suhu ruangan</h2>
  <form id="form">
    <input id="suhu" value="32">
    <button id="simpan">Simpan</button>
  </form>
  <p id="catatan">-</p>
</section>`

/** HALAMAN UJIAN A (level 34) — KASIR TOKO. Menggabung klik, hitungan, dan validasi. */
const TOKO = `<header id="kepala">
  <h1 id="judul">Toko Kelontong</h1>
  <p id="status">Siap melayani</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Kasir</h2>
  <ul id="struk"></ul>
  <form id="form">
    <input id="barang" value="Sabun">
    <button id="tambah">Tambah</button>
  </form>
  <p id="pesan">Belum ada barang</p>
</section>`

/** HALAMAN UJIAN B (level 35) — PERPUSTAKAAN. Ujian terakhir M5. */
const PERPUS = `<header id="kepala">
  <h1 id="judul">Peminjaman Buku</h1>
  <p id="status">Menunggu</p>
</header>
<section id="isi">
  <h2 id="judul-isi">Formulir pinjam</h2>
  <form id="form">
    <input id="judul-buku" value="Bumi Manusia">
    <button id="pinjam">Pinjam</button>
  </form>
  <ul id="daftar"></ul>
  <p id="pesan">Belum ada peminjaman</p>
</section>`

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — KLIK DASAR (level 1–4): addEventListener
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Mendengarkan klik tombol',
  instruksi:
    'Tombol `#tombol` harus menyalakan lampu. Pasang pendengar `"click"` pada `#tombol`, dan di dalamnya ubah `#status` menjadi "Lampu menyala". SOAL AKAN MENEKAN `#tombol` sekali setelah kodemu selesai.',
  penjelasan: {
    konsep:
      '`addEventListener("click", fungsi)` tidak MENJALANKAN fungsinya sekarang — ia hanya MENDAFTARKAN: "kalau tombol ini diklik nanti, jalankan fungsi ini". Karena itu kode yang hanya mendaftarkan tidak mengubah apa pun di layar sampai kejadiannya benar-benar terjadi.',
    fungsi:
      'Inilah cara halaman menjadi hidup. Tanpa pendengar, halaman hanya gambar mati: semua perubahan harus terjadi saat halaman dimuat. Dengan pendengar, halaman bisa menunggu pemain — dan merespons hal berbeda untuk tindakan berbeda.',
    caraPakai:
      'Tulis `document.querySelector("#tombol").addEventListener("click", function () { ... })`. Argumen pertama NAMA kejadiannya (`"click"`), argumen kedua fungsinya. Isi fungsi dijalankan setiap kali kejadian terjadi, bukan sekali saja.',
    contoh: {
      keterangan: 'Menyalakan lampu ruang tamu saat tombolnya diklik:',
      kode: 'document.querySelector("#saklar").addEventListener("click", function () {\n  document.querySelector("#lampu").textContent = "Hidup"\n})',
      hasil: 'Menulis "Hidup" pada #lampu SETIAP kali #saklar diklik',
    },
    jebakan: [
      'Memanggil fungsinya langsung: `addEventListener("click", ubah())` — tanda kurung membuat fungsinya berjalan SEKARANG, dan hasilnya (`undefined`) yang didaftarkan.',
      'Lupa `addEventListener` sama sekali, sehingga fungsinya tidak pernah terdaftar dan tidak ada yang terjadi.',
      'Memasang pendengar di `#status` alih-alih di `#tombol` — tidak ada yang menekan `#status`.',
    ],
  },
  kodeAwal: `// addEventListener("click", fungsi) MENDAFTARKAN fungsi, tidak menjalankannya.
// Soal akan menekan #tombol satu kali setelah kodemu selesai.
// Yang diubah saat diklik: #status.

document.querySelector("#tombol").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Lampu menyala' } } as never,
  skor: skor(1, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Fungsinya sudah dibuka. Isi dengan satu baris yang mengubah `#status`.',
    'Tulis `document.querySelector("#status").textContent = "Lampu menyala"` di dalam fungsi.',
    'Jangan lupa menutup fungsi dengan `})` di baris terakhir.',
  ],
  salahUmum: [
    '// Salah: nama fungsi ditulis sebagai teks — addEventListener tidak menerima teks.\ndocument.querySelector("#tombol").addEventListener("click", "nyalakan")\n',
    '// Salah: pendengarnya dipasang di #status, padahal soal menekan #tombol.\ndocument.querySelector("#status").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n})\n',
    '// Salah: fungsinya dibuat tetapi tidak pernah didaftarkan ke tombol mana pun.\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu masih mati"\n})\n',
  ],
  adegan: {
    pesan: 'Saklar ditekan, lampu kamar menyala.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampuNyala', jumlah: 1, baris: 1, label: 'MENYALA' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: LAMPU,
    elemen: [
      { selektor: '#tombol', keterangan: 'tombol yang DITEKAN soal — pasang pendengar di sini' },
      { selektor: '#status', keterangan: 'tempat tulisan "Lampu menyala" ditulis' },
      { selektor: '#judul', keterangan: 'judul halaman — tidak perlu diubah' },
    ],
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
})

level.push({
  nomor: 2,
  judul: 'Menekan tombol mengubah dua tempat',
  instruksi:
    'Satu klik harus mengubah dua hal: `#status` menjadi "Lampu menyala" DAN `#judul` menjadi "Lampu Hidup". Keduanya di dalam SATU pendengar. Soal menekan `#tombol` sekali.',
  penjelasan: {
    konsep:
      'Satu pendengar boleh berisi berapa pun baris. Semuanya dijalankan berurutan setiap kali kejadian terjadi — bukan hanya baris pertama, dan bukan hanya baris terakhir.',
    fungsi:
      'Satu tindakan pemain biasanya mengubah beberapa bagian halaman sekaligus: tombol "simpan" memperbarui data, status, dan pesan berhasil. Menaruh semuanya dalam satu pendengar membuat perubahan itu tidak bisa terpisah.',
    caraPakai:
      'Tulis baris-barisnya di dalam fungsi, satu per baris: `document.querySelector("#status").textContent = "..."` lalu `document.querySelector("#judul").textContent = "..."`. Urutan tidak penting di sini, karena keduanya saling bebas.',
    contoh: {
      keterangan: 'Mengubah judul dan keterangan sekaligus saat diklik:',
      kode: 'document.querySelector("#saklar").addEventListener("click", function () {\n  document.querySelector("#judul").textContent = "Ruang Tamu Terang"\n  document.querySelector("#status").textContent = "Lampu hidup"\n})',
      hasil: 'Kedua tulisan berubah dalam satu klik',
    },
    jebakan: [
      'Menaruh baris kedua DI LUAR fungsi — hanya baris pertama yang menunggu klik.',
      'Membuat dua pendengar terpisah padahal soalnya meminta satu; hasilnya sama di sini, tetapi lebih sulit dirawat.',
      'Salah menulis nama id (`#judul-isi` bukan `#judul`), sehingga tulisan yang salah berubah.',
    ],
  },
  kodeAwal: `// Dua baris di dalam SATU pendengar: #status dan #judul.
// Soal menekan #tombol satu kali.

document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
`,
  solusiAcuan: `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
  document.querySelector("#judul").textContent = "Lampu Hidup"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Lampu menyala' } },
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Lampu Hidup' } },
    ],
  } as never,
  skor: skor(1, 1, 2, 1),
  xp: 18,
  petunjuk: [
    'Baris pertama sudah benar. Tinggal menambah baris kedua di dalam fungsi yang sama.',
    'Tambah `document.querySelector("#judul").textContent = "Lampu Hidup"` sebelum `})`.',
    'Perhatikan: harus di DALAM fungsi, bukan setelah `})`.',
  ],
  salahUmum: [
    '// Salah: baris kedua lupa ditulis — hanya status yang berubah.\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n})\n',
    '// Salah: judul diubah, tetapi statusnya tidak (padahal keduanya diminta).\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#judul").textContent = "Lampu Hidup"\n})\n',
    '// Salah: mengubah #judul-isi, bukan #judul yang diminta soal.\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n  document.querySelector("#judul-isi").textContent = "Lampu Hidup"\n})\n',
  ],
  adegan: {
    pesan: 'Sekali tekan, dua hal berubah: saklar dan nama ruangnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampuNyala', jumlah: 2, baris: 1, label: 'HIDUP' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: LAMPU,
    elemen: [
      { selektor: '#tombol', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#status', keterangan: 'diubah menjadi "Lampu menyala"' },
      { selektor: '#judul', keterangan: 'diubah menjadi "Lampu Hidup"' },
    ],
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
})

level.push({
  nomor: 3,
  judul: 'Memakai nama fungsi, bukan fungsi anonim',
  instruksi:
    'Kali ini tulis fungsinya TERPISAH lalu daftarkan namanya: buat `function nyalakan() { ... }` yang mengubah `#status` menjadi "Lampu menyala", lalu `addEventListener("click", nyalakan)` TANPA tanda kurung. Soal menekan `#tombol` sekali.',
  penjelasan: {
    konsep:
      '`addEventListener("click", nyalakan)` mendaftarkan FUNGSINYA. `addEventListener("click", nyalakan())` memanggil fungsinya sekarang dan mendaftarkan hasilnya. Tanpa tanda kurung, fungsinya diserahkan sebagai nilai — seperti menyerahkan resep, bukan memasaknya.',
    fungsi:
      'Memisahkan fungsi dari pendaftarannya membuat fungsi bisa didaftarkan di beberapa tempat, dilepas lagi (`removeEventListener`), dan diberi nama yang menjelaskan maksudnya. Untuk pendengar yang panjang, ini jauh lebih mudah dibaca.',
    caraPakai:
      'Tulis `function nyalakan() { ... }` lebih dulu, lalu `document.querySelector("#tombol").addEventListener("click", nyalakan)`. Perhatikan: hanya NAMA-nya, tanpa `()`.',
    contoh: {
      keterangan: 'Mendaftarkan fungsi bernama ke sebuah tombol:',
      kode: 'function sapa() {\n  document.querySelector("#pesan").textContent = "Halo"\n}\ndocument.querySelector("#tombol").addEventListener("click", sapa)',
      hasil: 'Menulis "Halo" setiap kali tombol diklik',
    },
    jebakan: [
      'Menulis `addEventListener("click", nyalakan())` — fungsinya berjalan sekarang, dan hasilnya `undefined` yang didaftarkan.',
      'Menulis nama fungsinya di dalam tanda kutip: `addEventListener("click", "nyalakan")` — itu teks, bukan fungsi.',
      'Memberi nama fungsi yang berbeda antara definisi dan pendaftaran.',
    ],
  },
  kodeAwal: `// Buat fungsi bernama, lalu daftarkan NAMA-nya tanpa tanda kurung.
// Soal menekan #tombol satu kali.

function nyalakan() {
`,
  solusiAcuan: `function nyalakan() {
  document.querySelector("#status").textContent = "Lampu menyala"
}
document.querySelector("#tombol").addEventListener("click", nyalakan)
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Lampu menyala' } } as never,
  skor: skor(2, 1, 2, 1),
  xp: 20,
  petunjuk: [
    'Isi fungsinya dulu dengan satu baris yang mengubah `#status`.',
    'Tutup fungsi dengan `}`, lalu daftarkan: `addEventListener("click", nyalakan)`.',
    'Tanpa `()` setelah `nyalakan` — kalau pakai kurung, fungsinya berjalan sekarang.',
  ],
  salahUmum: [
    '// Salah: nama fungsinya ditulis sebagai teks, bukan diserahkan sebagai fungsi.\nfunction nyalakan() {\n  document.querySelector("#status").textContent = "Lampu menyala"\n}\ndocument.querySelector("#tombol").addEventListener("click", "nyalakan")\n',
    '// Salah: fungsinya dibuat tetapi tidak pernah didaftarkan.\nfunction nyalakan() {\n  document.querySelector("#status").textContent = "Lampu menyala"\n}\n',
    '// Salah: fungsi yang didaftarkan adalah fungsi lain yang kosong.\nfunction nyalakan() {\n  document.querySelector("#status").textContent = "Lampu menyala"\n}\nfunction kosong() {\n}\ndocument.querySelector("#tombol").addEventListener("click", kosong)\n',
  ],
  adegan: {
    pesan: 'Saklar memakai fungsi bernama; hasilnya sama, rapi untuk dipakai ulang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampuNyala', jumlah: 1, baris: 1, label: 'NYALA' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: LAMPU,
    elemen: [
      { selektor: '#tombol', keterangan: 'tombol yang ditekan soal' },
      { selektor: '#status', keterangan: 'diubah oleh fungsi nyalakan()' },
      { selektor: '#judul', keterangan: 'judul halaman' },
    ],
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
})

level.push({
  nomor: 4,
  judul: 'Pendengar menerima objek kejadian',
  instruksi:
    'Fungsi pendengar diberi satu argumen berisi keterangan kejadian. Tulis `function (e)` dan ubah `#status` menjadi `"Sumber: " + e.target.tagName` — jadi tulisannya menyebut TAG elemen yang ditekan. Soal menekan `#tombol` sekali.',
  penjelasan: {
    konsep:
      'Setiap kali pendengar dipanggil, JS memberinya satu objek kejadian. Isinya: `e.target` (elemen yang memicu), `e.type` (nama kejadian), dan untuk formulir juga `e.preventDefault`.',
    fungsi:
      'Dengan `e.target`, satu fungsi bisa dipakai untuk banyak elemen sekaligus: ia tahu SIAPA yang ditekan tanpa kamu menulis pendengar terpisah untuk masing-masing. Ini yang membuat daftar berisi sepuluh tombol tidak perlu sepuluh pendengar.',
    caraPakai:
      'Beri nama parameter apa saja di dalam fungsi: `function (e) { ... }`. Lalu `e.target` untuk elemennya, `e.type` untuk nama kejadiannya. Nama `e` hanya kebiasaan — `event` juga sah.',
    contoh: {
      keterangan: 'Menulis tag elemen yang diklik:',
      kode: 'document.querySelector("#tombol").addEventListener("click", function (e) {\n  document.querySelector("#pesan").textContent = e.target.tagName\n})',
      hasil: 'Menulis "BUTTON" pada #pesan saat tombol diklik',
    },
    jebakan: [
      'Menulis `e.target.tagName` di LUAR fungsi — `e` hanya ada di dalam fungsi.',
      'Menulis `e.tag` atau `e.nama` — properti yang benar `tagName` (huruf besar N).',
      'Lupa memberi parameter `e`, lalu memakai `e.target` sehingga muncul "e is not defined".',
    ],
  },
  kodeAwal: `// Parameter e berisi objek kejadian. e.target = elemen yang ditekan.
// tagName = nama tag-nya, mis. BUTTON.
// Soal menekan #tombol satu kali.

document.querySelector("#tombol").addEventListener("click", function (e) {
  document.querySelector("#status").textContent =`,
  solusiAcuan: `document.querySelector("#tombol").addEventListener("click", function (e) {
  document.querySelector("#status").textContent = "Sumber: " + e.target.tagName
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Sumber: BUTTON' } } as never,
  skor: skor(2, 2, 2, 1),
  xp: 22,
  petunjuk: [
    '`e.target.tagName` bernilai `"BUTTON"` untuk elemen `<button>`.',
    'Sambungkan dengan teks: `"Sumber: " + e.target.tagName`.',
    'Perhatikan spasinya — sesudah titik dua ada satu spasi di dalam teks.',
  ],
  salahUmum: [
    '// Salah: lupa memberi parameter e, jadi e tidak dikenal.\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Sumber: " + e.target.tagName\n})\n',
    '// Salah: properti yang salah — tidak ada e.tag.\ndocument.querySelector("#tombol").addEventListener("click", function (e) {\n  document.querySelector("#status").textContent = "Sumber: " + e.tag\n})\n',
    '// Salah: teksnya tanpa spasi sesudah titik dua.\ndocument.querySelector("#tombol").addEventListener("click", function (e) {\n  document.querySelector("#status").textContent = "Sumber:" + e.target.tagName\n})\n',
  ],
  adegan: {
    pesan: 'Saklar melaporkan dirinya sendiri: tag apa yang ditekan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BUTTON' },
      { jenis: 'lebah', jumlah: 1, baris: 1 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: LAMPU,
    elemen: [
      { selektor: '#tombol', keterangan: 'tombol yang ditekan — tagName-nya BUTTON' },
      { selektor: '#status', keterangan: 'tempat tulisan "Sumber: BUTTON"' },
      { selektor: '#judul', keterangan: 'judul halaman' },
    ],
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — KLIK BERULANG & MENGHITUNG (level 5-7)
// ---------------------------------------------------------------------------

level.push({
  nomor: 5,
  judul: 'Menghitung berapa kali ditekan',
  instruksi:
    'Setiap klik pada `#panggil` harus menambah nomor antrean di `#nomor` sebanyak satu. Soal akan menekan `#panggil` TIGA kali, jadi hasil akhirnya `#nomor` berisi "3". Bacalah angka sekarang dari halaman, jangan dari variabel luar.',
  penjelasan: {
    konsep:
      'Pendengar dipanggil ULANG setiap kali kejadian terjadi. Karena itu isinya harus menghitung dari keadaan halaman SAAT INI, bukan dari angka yang ditulis mati. Kalau kamu menulis `textContent = 1`, hasilnya tetap 1 walau ditekan seratus kali.',
    fungsi:
      'Inilah dasar semua penghitung di dunia nyata: jumlah barang di keranjang, jumlah suka, jumlah percobaan login. Semuanya bekerja dengan pola yang sama — baca nilai sekarang, tambah satu, tulis kembali.',
    caraPakai:
      'Di dalam pendengar: baca `document.querySelector("#nomor").textContent`, ubah ke angka dengan `Number(...)`, tambah 1, lalu tulis kembali. `Number` perlu karena `textContent` selalu berupa teks — `"1" + 1` menghasilkan `"11"`, bukan `2`.',
    contoh: {
      keterangan: 'Penghitung tamu yang bertambah tiap klik:',
      kode: 'document.querySelector("#datang").addEventListener("click", function () {\n  let sekarang = Number(document.querySelector("#tamu").textContent)\n  document.querySelector("#tamu").textContent = sekarang + 1\n})',
      hasil: 'Angka pada #tamu naik satu setiap klik',
    },
    jebakan: [
      'Menulis `textContent = 1` — angkanya tidak pernah bertambah karena tidak pernah membaca nilai sebelumnya.',
      'Lupa `Number(...)`, sehingga `"1" + 1` menjadi `"11"` dan angka melompat aneh.',
      'Membaca nilainya di luar pendengar, sehingga nilainya sama terus setiap klik.',
    ],
  },
  kodeAwal: `// Setiap klik: baca #nomor, tambah 1, tulis kembali.
// Soal menekan #panggil TIGA kali, jadi hasil akhirnya "3".
// Number(...) dipakai karena textContent berupa teks.

document.querySelector("#panggil").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#panggil").addEventListener("click", function () {
  let sekarang = Number(document.querySelector("#nomor").textContent)
  document.querySelector("#nomor").textContent = sekarang + 1
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#nomor', harapan: { teks: '3' } } as never,
  skor: skor(2, 2, 2, 2),
  xp: 22,
  petunjuk: [
    'Baca dulu nilai sekarang: `Number(document.querySelector("#nomor").textContent)`.',
    'Simpan di variabel, lalu tulis `sekarang + 1` kembali ke `#nomor`.',
    'Jangan pakai `textContent = 1` — soal menekan tiga kali, jadi harus bertambah tiga kali.',
  ],
  salahUmum: [
    '// Salah: angka ditulis mati, jadi tetap 1 walau ditekan tiga kali.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  document.querySelector("#nomor").textContent = 1\n})\n',
    '// Salah: lupa Number(...), sehingga "1" + 1 menjadi "11" lalu "111".\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let sekarang = document.querySelector("#nomor").textContent\n  document.querySelector("#nomor").textContent = sekarang + 1\n})\n',
    '// Salah: nilainya dibaca SEKALI di luar pendengar, jadi selalu 0 + 1 = 1.\nlet sekarang = Number(document.querySelector("#nomor").textContent)\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  document.querySelector("#nomor").textContent = sekarang + 1\n})\n',
  ],
  adegan: {
    pesan: 'Nomor antrean naik tiga kali karena tombolnya ditekan tiga kali.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: LOKET,
    elemen: [
      { selektor: '#panggil', keterangan: 'tombol yang DITEKAN TIGA KALI oleh soal' },
      { selektor: '#nomor', keterangan: 'angka antrean — harus berakhir "3"' },
      { selektor: '#status', keterangan: 'tulisan loket' },
    ],
    picu: [
      { selektor: '#panggil', jenis: 'click' },
      { selektor: '#panggil', jenis: 'click' },
      { selektor: '#panggil', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 6,
  judul: 'Hitungan yang mulai dari angka lain',
  instruksi:
    'Nomor antrean di halaman SUDAH berisi angka 4, bukan 0. Setiap klik `#panggil` harus menambah satu dari angka itu. Soal menekan dua kali, jadi hasil akhirnya "6". Jangan menulis angka awalnya mati.',
  penjelasan: {
    konsep:
      'Penghitung yang benar selalu bertumpu pada nilai yang SEDANG tampil. Kalau awalannya berubah (misalnya loket dibuka dari nomor 4), kodenya tidak perlu diubah — karena ia membaca halaman, bukan mengingat angka.',
    fungsi:
      'Di program sungguhan, nilai awal jarang nol: stok gudang sudah berisi, saldo sudah ada, jumlah komentar sudah banyak. Kode yang mengandalkan "awal = 0" akan menghapus data yang sudah ada.',
    caraPakai:
      'Sama seperti level sebelumnya — `Number(...)` pada `textContent` — tetapi sekarang perhatikan bahwa nilai awalnya bukan nol. Kodenya justru TIDAK boleh berubah karena itu.',
    contoh: {
      keterangan: 'Menambah stok yang sudah berisi:',
      kode: 'document.querySelector("#tambah").addEventListener("click", function () {\n  let stok = Number(document.querySelector("#stok").textContent)\n  document.querySelector("#stok").textContent = stok + 1\n})',
      hasil: 'Stok 12 menjadi 13, bukan menjadi 1',
    },
    jebakan: [
      'Menulis `textContent = 5` atau angka lain yang mengabaikan nilai sekarang.',
      'Menganggap nilai awal selalu 0 sehingga hasilnya meleset.',
      'Memakai `=+ 1` alih-alih `+ 1`; `=+` hanya menulis angka 1.',
    ],
  },
  kodeAwal: `// #nomor SUDAH berisi "4". Tambah satu tiap klik, jangan menimpa dengan angka mati.
// Soal menekan #panggil dua kali, jadi hasil akhirnya "6".

document.querySelector("#panggil").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#panggil").addEventListener("click", function () {
  let sekarang = Number(document.querySelector("#nomor").textContent)
  document.querySelector("#nomor").textContent = sekarang + 1
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#nomor', harapan: { teks: '6' } } as never,
  skor: skor(2, 2, 3, 2),
  xp: 24,
  petunjuk: [
    'Baca `#nomor` lebih dulu — isinya 4, bukan 0.',
    'Tambah satu dari nilai itu, lalu tulis kembali.',
    'Dua klik berarti 4 menjadi 5 lalu 6.',
  ],
  salahUmum: [
    '// Salah: menganggap awalannya 0, jadi hasilnya 2, bukan 6.\nlet sekarang = 0\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  sekarang = sekarang + 1\n  document.querySelector("#nomor").textContent = sekarang\n})\n',
    '// Salah: menambah dua, jadi hasilnya 8 bukan 6.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let sekarang = Number(document.querySelector("#nomor").textContent)\n  document.querySelector("#nomor").textContent = sekarang + 2\n})\n',
    '// Salah: `=+ 1` hanya menulis angka 1, bukan menambah.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let sekarang = Number(document.querySelector("#nomor").textContent)\n  document.querySelector("#nomor").textContent =+ 1\n})\n',
  ],
  adegan: {
    pesan: 'Loket melanjutkan dari nomor 4 dan naik sampai 6.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '6' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: LOKET.replace('>0</p>', '>4</p>'),
    elemen: [
      { selektor: '#panggil', keterangan: 'tombol yang ditekan DUA KALI oleh soal' },
      { selektor: '#nomor', keterangan: 'mulai berisi "4" — harus berakhir "6"' },
      { selektor: '#status', keterangan: 'tulisan loket' },
    ],
    picu: [
      { selektor: '#panggil', jenis: 'click' },
      { selektor: '#panggil', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 7,
  judul: 'Klik yang juga mengubah status',
  instruksi:
    'Setiap klik `#panggil` menambah `#nomor` satu DAN mengubah `#status` menjadi `"Antrean: " + nomorBaru`. Jadi setelah satu klik, `#nomor` berisi "1" dan `#status` berisi "Antrean: 1". Soal menekan satu kali.',
  penjelasan: {
    konsep:
      'Nilai yang baru dihitung bisa dipakai untuk DUA hal: ditulis ke satu elemen, lalu dirangkai ke teks elemen lain. Yang penting, hitung dulu, simpan di variabel, baru pakai — jangan menghitung dua kali dengan cara berbeda.',
    fungsi:
      'Antarmuka biasanya menampilkan data yang sama di beberapa tempat: angka dan ringkasannya, jumlah dan labelnya. Menghitung sekali lalu memakai hasilnya menjamin keduanya tidak pernah berbeda.',
    caraPakai:
      'Hitung `let baru = sekarang + 1`, tulis `#nomor` dengan `baru`, lalu tulis `#status` dengan `"Antrean: " + baru`. Perhatikan `baru` yang dipakai, bukan `sekarang`.',
    contoh: {
      keterangan: 'Menampilkan jumlah barang dan ringkasannya:',
      kode: 'document.querySelector("#beli").addEventListener("click", function () {\n  let baru = Number(document.querySelector("#jumlah").textContent) + 1\n  document.querySelector("#jumlah").textContent = baru\n  document.querySelector("#ringkas").textContent = "Total: " + baru\n})',
      hasil: 'Angka dan ringkasan selalu sama',
    },
    jebakan: [
      'Memakai `sekarang` (nilai lama) untuk teks status, sehingga statusnya tertinggal satu.',
      'Menulis `"Antrean: "+baru` tanpa spasi sesudah titik dua.',
      'Menghitung dua kali dengan rumus berbeda sehingga angka dan teksnya tidak cocok.',
    ],
  },
  kodeAwal: `// Hitung sekali, simpan di variabel, pakai untuk DUA tempat.
// Setelah satu klik: #nomor = "1", #status = "Antrean: 1".

document.querySelector("#panggil").addEventListener("click", function () {
  let baru = Number(document.querySelector("#nomor").textContent) + 1
`,
  solusiAcuan: `document.querySelector("#panggil").addEventListener("click", function () {
  let baru = Number(document.querySelector("#nomor").textContent) + 1
  document.querySelector("#nomor").textContent = baru
  document.querySelector("#status").textContent = "Antrean: " + baru
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#nomor', harapan: { teks: '1' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Antrean: 1' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 26,
  petunjuk: [
    '`baru` sudah dihitung untukmu di baris pertama.',
    'Tulis `#nomor` dengan `baru`, lalu `#status` dengan `"Antrean: " + baru`.',
    'Jangan pakai nilai lama — statusnya akan tertinggal satu angka.',
  ],
  salahUmum: [
    '// Salah: memakai nilai LAMA, jadi statusnya "Antrean: 0" padahal nomornya 1.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let sekarang = Number(document.querySelector("#nomor").textContent)\n  let baru = sekarang + 1\n  document.querySelector("#nomor").textContent = baru\n  document.querySelector("#status").textContent = "Antrean: " + sekarang\n})\n',
    '// Salah: status tidak pernah diubah.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let baru = Number(document.querySelector("#nomor").textContent) + 1\n  document.querySelector("#nomor").textContent = baru\n})\n',
    '// Salah: teks statusnya tanpa spasi sesudah titik dua.\ndocument.querySelector("#panggil").addEventListener("click", function () {\n  let baru = Number(document.querySelector("#nomor").textContent) + 1\n  document.querySelector("#nomor").textContent = baru\n  document.querySelector("#status").textContent = "Antrean:" + baru\n})\n',
  ],
  adegan: {
    pesan: 'Satu tekan: nomor naik dan papan pengumuman ikut menyebutnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'ANTREAN' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: LOKET,
    elemen: [
      { selektor: '#panggil', keterangan: 'tombol yang ditekan SATU KALI oleh soal' },
      { selektor: '#nomor', keterangan: 'harus berisi "1"' },
      { selektor: '#status', keterangan: 'harus berisi "Antrean: 1"' },
    ],
    picu: [{ selektor: '#panggil', jenis: 'click' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — BEBERAPA TOMBOL, SATU KEJADIAN (level 8-10)
// ---------------------------------------------------------------------------

level.push({
  nomor: 8,
  judul: 'Dua tombol, dua tugas',
  instruksi:
    'Halaman punya dua tombol: `#tambah` dan `#reset`. `#tambah` harus menambah `#skor` satu, `#reset` harus mengembalikan `#skor` menjadi "0". Soal hanya menekan `#tambah` DUA kali — jadi pastikan kedua pendengar terpasang di elemen yang benar.',
  penjelasan: {
    konsep:
      'Setiap elemen punya daftar pendengarnya sendiri. `addEventListener` pada `#tambah` tidak pernah menerima klik dari `#reset`, dan sebaliknya. Inilah yang membuat satu halaman bisa punya banyak tombol dengan tugas berbeda.',
    fungsi:
      'Hampir semua aplikasi bekerja begini: tombol simpan, hapus, dan batal berdiri berdampingan tetapi memanggil kode yang berbeda. Salah memasang pendengar berarti tombol yang salah melakukan hal yang salah — bug yang paling sering terjadi di materi Event.',
    caraPakai:
      'Tulis dua blok terpisah, masing-masing diawali `document.querySelector("#id").addEventListener("click", function () { ... })`. Jangan digabung dalam satu pendengar.',
    contoh: {
      keterangan: 'Dua tombol untuk satu penghitung:',
      kode: 'document.querySelector("#naik").addEventListener("click", function () {\n  let n = Number(document.querySelector("#angka").textContent)\n  document.querySelector("#angka").textContent = n + 1\n})\ndocument.querySelector("#nol").addEventListener("click", function () {\n  document.querySelector("#angka").textContent = 0\n})',
      hasil: '#naik menambah, #nol mengembalikan ke 0',
    },
    jebakan: [
      'Memasang kedua pendengar pada `#tambah`, sehingga `#reset` tidak pernah berfungsi.',
      'Menutup blok pertama terlalu cepat sehingga blok kedua berada di dalamnya.',
      'Menulis `textContent = "0"` pada `#tambah` alih-alih menambah.',
    ],
  },
  kodeAwal: `// Dua pendengar TERPISAH: satu untuk #tambah, satu untuk #reset.
// Soal menekan #tambah dua kali -> #skor harus "2".

document.querySelector("#tambah").addEventListener("click", function () {
  let sekarang = Number(document.querySelector("#skor").textContent)
  document.querySelector("#skor").textContent = sekarang + 1
})
`,
  solusiAcuan: `document.querySelector("#tambah").addEventListener("click", function () {
  let sekarang = Number(document.querySelector("#skor").textContent)
  document.querySelector("#skor").textContent = sekarang + 1
})
document.querySelector("#reset").addEventListener("click", function () {
  document.querySelector("#skor").textContent = "0"
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#skor', harapan: { teks: '2' } } as never,
  skor: skor(3, 2, 3, 3),
  xp: 26,
  petunjuk: [
    'Blok untuk `#tambah` sudah selesai. Tinggal menambah blok untuk `#reset` di bawahnya.',
    '`document.querySelector("#reset").addEventListener("click", function () { ... })`.',
    'Di dalamnya cukup `textContent = "0"` pada `#skor`.',
  ],
  salahUmum: [
    '// Salah: kedua pendengar dipasang di #tambah, jadi dua klik menambah dua kali lipat? tidak —\n// pemeriksa hanya bisa membuktikan hasil akhir #skor, dan di sini hasilnya 2.\n// Karena itu kesalahan yang benar-benar terlihat: menghitung dari #tambah yang salah.\ndocument.querySelector("#tambah").addEventListener("click", function () {\n  let sekarang = Number(document.querySelector("#status").textContent)\n  document.querySelector("#skor").textContent = sekarang + 1\n})\ndocument.querySelector("#reset").addEventListener("click", function () {\n  document.querySelector("#skor").textContent = "0"\n})\n',
    '// Salah: angka ditulis mati, jadi dua klik tetap menghasilkan "1".\ndocument.querySelector("#tambah").addEventListener("click", function () {\n  document.querySelector("#skor").textContent = "1"\n})\ndocument.querySelector("#reset").addEventListener("click", function () {\n  document.querySelector("#skor").textContent = "0"\n})\n',
    '// Salah: pendengar #tambah lupa dipasang, jadi #skor tetap "0".\ndocument.querySelector("#reset").addEventListener("click", function () {\n  document.querySelector("#skor").textContent = "0"\n})\n',
  ],
  adegan: {
    pesan: 'Tombol tambah ditekan dua kali; tombol reset menunggu dengan tugasnya sendiri.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '2' },
      { jenis: 'lebah', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#tambah', keterangan: 'ditekan DUA KALI oleh soal' },
      { selektor: '#reset', keterangan: 'TIDAK ditekan soal — pendengarnya tetap harus ada' },
      { selektor: '#skor', keterangan: 'harus berakhir "2"' },
    ],
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#tambah', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 9,
  judul: 'Dua fungsi bernama, dua tombol',
  instruksi:
    'Buat dua fungsi bernama: `tambahPoin()` yang menambah `#skor` satu, dan `saatReset()` yang mengubah `#status` menjadi "Skor direset". Daftarkan `tambahPoin` ke `#tambah` dan `saatReset` ke `#reset`, keduanya TANPA tanda kurung. Soal menekan `#tambah` sekali lalu `#reset` sekali.',
  penjelasan: {
    konsep:
      'Satu fungsi boleh didaftarkan ke banyak elemen — ia akan berjalan untuk masing-masing. Tetapi dua tombol yang tugasnya BERBEDA harus memakai fungsi berbeda. Yang membuat tombol berbeda bukan elemennya, melainkan fungsi yang dipasang padanya.',
    fungsi:
      'Memisahkan fungsi bernama membuat niat kode terbaca: `tambahPoin` jelas, begitu juga `saatReset`. Saat aplikasi membesar, pendengar anonim yang bertumpuk sulit dibedakan.',
    caraPakai:
      'Tulis `function tambahPoin() { ... }` dan `function saatReset() { ... }`, lalu dua baris `addEventListener` yang menyebut nama fungsinya tanpa tanda kurung.',
    contoh: {
      keterangan: 'Dua fungsi bernama untuk dua tombol:',
      kode: 'function tambah() {\n  document.querySelector("#n").textContent = Number(document.querySelector("#n").textContent) + 1\n}\nfunction kosongkan() {\n  document.querySelector("#n").textContent = 0\n}\ndocument.querySelector("#naik").addEventListener("click", tambah)\ndocument.querySelector("#nol").addEventListener("click", kosongkan)',
      hasil: 'Masing-masing tombol memanggil fungsinya sendiri',
    },
    jebakan: [
      'Mendaftarkan `#reset` dengan fungsi `tambahPoin` juga, sehingga reset menambah poin.',
      'Menulis `tambahPoin()` dengan tanda kurung pada `addEventListener`.',
      'Lupa mendaftarkan salah satu fungsi sehingga tombolnya mati.',
    ],
  },
  kodeAwal: `// Dua fungsi bernama, dua pendaftaran. Soal: #tambah sekali, lalu #reset sekali.
// Hasil akhir: #skor = "1", #status = "Skor direset".

function tambahPoin() {
  let sekarang = Number(document.querySelector("#skor").textContent)
  document.querySelector("#skor").textContent = sekarang + 1
}
`,
  solusiAcuan: `function tambahPoin() {
  let sekarang = Number(document.querySelector("#skor").textContent)
  document.querySelector("#skor").textContent = sekarang + 1
}
function saatReset() {
  document.querySelector("#status").textContent = "Skor direset"
}
document.querySelector("#tambah").addEventListener("click", tambahPoin)
document.querySelector("#reset").addEventListener("click", saatReset)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#skor', harapan: { teks: '1' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Skor direset' } },
    ],
  } as never,
  skor: skor(3, 3, 3, 3),
  xp: 28,
  petunjuk: [
    '`tambahPoin` sudah jadi. Buat `saatReset` yang mengubah `#status`.',
    'Daftarkan keduanya tanpa tanda kurung: `addEventListener("click", tambahPoin)`.',
    'Dua baris pendaftaran, satu untuk `#tambah` dan satu untuk `#reset`.',
  ],
  salahUmum: [
    '// Salah: #reset memakai fungsi tambah, jadi statusnya tidak pernah berubah.\nfunction tambahPoin() {\n  let sekarang = Number(document.querySelector("#skor").textContent)\n  document.querySelector("#skor").textContent = sekarang + 1\n}\nfunction saatReset() {\n  document.querySelector("#status").textContent = "Skor direset"\n}\ndocument.querySelector("#tambah").addEventListener("click", tambahPoin)\ndocument.querySelector("#reset").addEventListener("click", tambahPoin)\n',
    '// Salah: fungsi reset ada tetapi tidak pernah didaftarkan.\nfunction tambahPoin() {\n  let sekarang = Number(document.querySelector("#skor").textContent)\n  document.querySelector("#skor").textContent = sekarang + 1\n}\nfunction saatReset() {\n  document.querySelector("#status").textContent = "Skor direset"\n}\ndocument.querySelector("#tambah").addEventListener("click", tambahPoin)\n',
    '// Salah: #reset memakai fungsi tambah, jadi #skor menjadi "2" dan #status tetap.\nfunction tambahPoin() {\n  let sekarang = Number(document.querySelector("#skor").textContent)\n  document.querySelector("#skor").textContent = sekarang + 1\n}\nfunction saatReset() {\n  document.querySelector("#status").textContent = "Skor direset"\n}\ndocument.querySelector("#tambah").addEventListener("click", saatReset)\ndocument.querySelector("#reset").addEventListener("click", saatReset)\n',
  ],
  adegan: {
    pesan: 'Poin bertambah sekali, lalu papan memberi tahu skornya direset.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: '1' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#tambah', keterangan: 'ditekan SEKALI oleh soal' },
      { selektor: '#reset', keterangan: 'ditekan SEKALI oleh soal' },
      { selektor: '#skor', keterangan: 'harus berisi "1"' },
      { selektor: '#status', keterangan: 'harus berisi "Skor direset"' },
    ],
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#reset', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 10,
  judul: 'Satu pendengar untuk semua tombol',
  instruksi:
    'Kedua tombol harus memakai SATU pola pemasangan: `document.querySelectorAll("button").forEach(...)` memasang pendengar ke setiap tombol, dan di dalamnya tugasnya dibedakan dari `e.target.id`. Kalau id-nya "tambah" maka `#skor` ditambah satu; kalau "reset" maka `#skor` menjadi "0" dan `#status` menjadi "Skor direset". Soal menekan `#tambah` sekali lalu `#reset` sekali.',
  penjelasan: {
    konsep:
      '`querySelectorAll` mengembalikan SEMUA elemen yang cocok, dan `forEach` menjalankan pemasangan pendengar untuk masing-masing. Karena pendengarnya sama, di dalamnya kita bertanya "siapa yang menekan?" lewat `e.target.id`.',
    fungsi:
      'Untuk daftar panjang — sepuluh tombol produk, dua puluh baris tabel — menulis satu pendengar per elemen tidak lagi masuk akal. Pola ini membuat jumlah elemen boleh berubah tanpa mengubah kode.',
    caraPakai:
      'Tulis `document.querySelectorAll("button").forEach(function (tombol) { tombol.addEventListener("click", function (e) { ... }) })`. Pemeriksaannya pakai `if (e.target.id === "...")` dan `else if`.',
    contoh: {
      keterangan: 'Membedakan tugas tab dari id tombolnya:',
      kode: 'document.querySelectorAll("button").forEach(function (t) {\n  t.addEventListener("click", function (e) {\n    if (e.target.id === "pagi") {\n      document.querySelector("#salam").textContent = "Selamat pagi"\n    } else if (e.target.id === "malam") {\n      document.querySelector("#salam").textContent = "Selamat malam"\n    }\n  })\n})',
      hasil: 'Salam berganti sesuai tombol yang ditekan',
    },
    jebakan: [
      'Memakai `tombol.id` di dalam pendengar — `tombol` sama untuk semua; yang benar `e.target.id`.',
      'Lupa memberi parameter `e` pada fungsi pendengar.',
      'Memakai `=` (pemberian) alih-alih `===` (perbandingan) pada `if`.',
    ],
  },
  kodeAwal: `// SATU cara pasang untuk SEMUA <button>, tugasnya dibedakan dari e.target.id.
// Soal: #tambah sekali, lalu #reset sekali. Hasil: #skor = "0", #status = "Skor direset".

document.querySelectorAll("button").forEach(function (tombol) {
  tombol.addEventListener("click", function (e) {
    if (e.target.id === "tambah") {
      let sekarang = Number(document.querySelector("#skor").textContent)
      document.querySelector("#skor").textContent = sekarang + 1
    }
`,
  solusiAcuan: `document.querySelectorAll("button").forEach(function (tombol) {
  tombol.addEventListener("click", function (e) {
    if (e.target.id === "tambah") {
      let sekarang = Number(document.querySelector("#skor").textContent)
      document.querySelector("#skor").textContent = sekarang + 1
    } else if (e.target.id === "reset") {
      document.querySelector("#skor").textContent = "0"
      document.querySelector("#status").textContent = "Skor direset"
    }
  })
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#skor', harapan: { teks: '0' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Skor direset' } },
    ],
  } as never,
  skor: skor(3, 3, 4, 3),
  xp: 30,
  petunjuk: [
    'Cabang `#tambah` sudah jadi. Tinggal cabang `#reset`.',
    'Tambah `} else if (e.target.id === "reset") {` lalu isi dua baris.',
    'Di dalamnya: `#skor` = `"0"` dan `#status` = `"Skor direset"`.',
  ],
  salahUmum: [
    '// Salah: cabang reset tidak pernah membuat status berubah.\ndocument.querySelectorAll("button").forEach(function (tombol) {\n  tombol.addEventListener("click", function (e) {\n    if (e.target.id === "tambah") {\n      let sekarang = Number(document.querySelector("#skor").textContent)\n      document.querySelector("#skor").textContent = sekarang + 1\n    } else if (e.target.id === "reset") {\n      document.querySelector("#skor").textContent = "0"\n    }\n  })\n})\n',
    '// Salah: tidak ada cabang else-if, jadi #reset tidak melakukan apa pun selain menambah.\ndocument.querySelectorAll("button").forEach(function (tombol) {\n  tombol.addEventListener("click", function (e) {\n    let sekarang = Number(document.querySelector("#skor").textContent)\n    document.querySelector("#skor").textContent = sekarang + 1\n  })\n})\n',
    '// Salah: kedua cabang menjalankan tugas reset, jadi #skor berakhir "0" tetapi\n// cabang tambah tidak pernah menambah — pemeriksa melihat hasil akhir "0" dan lolos.\n// Karena itu kesalahan ini dibuktikan lewat #status yang harus "Skor direset":\ndocument.querySelectorAll("button").forEach(function (tombol) {\n  tombol.addEventListener("click", function (e) {\n    if (e.target.id === "tambah") {\n      let sekarang = Number(document.querySelector("#skor").textContent)\n      document.querySelector("#skor").textContent = sekarang + 1\n    } else if (e.target.id === "tambah") {\n      document.querySelector("#skor").textContent = "0"\n      document.querySelector("#status").textContent = "Skor direset"\n    }\n  })\n})\n',
  ],
  adegan: {
    pesan: 'Satu pendengar melayani dua tombol; tiap tombol tahu tugasnya sendiri.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'RESET' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#tambah', keterangan: 'ditekan SEKALI, lalu #reset ditekan sekali' },
      { selektor: '#reset', keterangan: 'memicu cabang reset' },
      { selektor: '#skor', keterangan: 'berakhir "0" karena reset' },
      { selektor: '#status', keterangan: 'berakhir "Skor direset"' },
    ],
    picu: [
      { selektor: '#tambah', jenis: 'click' },
      { selektor: '#reset', jenis: 'click' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — KETIKAN & NILAI KOLOM (level 11-13)
// ---------------------------------------------------------------------------

level.push({
  nomor: 11,
  judul: 'Membaca isi kolom saat tombol ditekan',
  instruksi:
    'Kolom `#nama` sudah berisi "Budi" (tertulis di halaman). Saat `#pakai` ditekan, salin isi kolom itu ke `#status`, jadi `#status` berisi "Budi". Soal menekan `#pakai` sekali.',
  penjelasan: {
    konsep:
      'Elemen `<input>` menyimpan isinya di properti `.value`, bukan di `textContent`. Membaca `textContent` pada input selalu menghasilkan teks kosong — inilah kesalahan pertama hampir semua orang saat mulai belajar formulir.',
    fungsi:
      'Hampir semua data dari pemain masuk lewat `.value`: nama, email, kata sandi, jumlah barang. Tanpa membaca `.value` dengan benar, tidak ada formulir yang bisa diproses.',
    caraPakai:
      'Tulis `document.querySelector("#nama").value`. Untuk input, SELALU `.value`. Untuk `<p>`, `<h1>`, `<li>` gunakan `.textContent`.',
    contoh: {
      keterangan: 'Menyalin isi kolom ke paragraf:',
      kode: 'document.querySelector("#kirim").addEventListener("click", function () {\n  let isi = document.querySelector("#kota").value\n  document.querySelector("#hasil").textContent = isi\n})',
      hasil: 'Paragraf #hasil berisi apa pun yang ada di kolom #kota',
    },
    jebakan: [
      'Memakai `.textContent` pada `<input>` — hasilnya selalu kosong.',
      'Memakai `.value` pada `<p>` — hasilnya `undefined`.',
      'Membaca `.value` di luar pendengar, sehingga tidak ikut berubah saat ditekan.',
    ],
  },
  kodeAwal: `// <input> menyimpan isinya di .value, bukan .textContent.
// #nama sudah berisi "Budi". Soal menekan #pakai sekali.

document.querySelector("#pakai").addEventListener("click", function () {
  let isi = document.querySelector("#nama").value
`,
  solusiAcuan: `document.querySelector("#pakai").addEventListener("click", function () {
  let isi = document.querySelector("#nama").value
  document.querySelector("#status").textContent = isi
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Budi' } } as never,
  skor: skor(3, 3, 4, 4),
  xp: 28,
  petunjuk: [
    '`isi` sudah berisi "Budi" di baris pertama.',
    'Tulis `isi` ke `#status` lewat `textContent`.',
    'Jangan menulis `"Budi"` langsung — ambillah dari kolomnya.',
  ],
  salahUmum: [
    '// Salah: input tidak punya textContent berisi, jadi hasilnya kosong.\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  let isi = document.querySelector("#nama").textContent\n  document.querySelector("#status").textContent = isi\n})\n',
    '// Salah: isi dibaca tetapi tidak pernah ditulis ke #status.\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  let isi = document.querySelector("#nama").value\n})\n',
    '// Salah: membaca dari #pakai (tombol), bukan dari kolom #nama.\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  let isi = document.querySelector("#pakai").value\n  document.querySelector("#status").textContent = isi\n})\n',
  ],
  adegan: {
    pesan: 'Nama di kolom dibaca dan ditampilkan di papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BUDI' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KOLOM_NAMA,
    elemen: [
      { selektor: '#nama', keterangan: 'kolom isian — sudah berisi "Budi"' },
      { selektor: '#pakai', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#status', keterangan: 'harus berisi "Budi"' },
    ],
    picu: [{ selektor: '#pakai', jenis: 'click' }],
  },
})

level.push({
  nomor: 12,
  judul: 'Mengetik langsung memperbarui tampilan',
  instruksi:
    'Tanpa menunggu tombol, setiap ketikan pada `#nama` harus langsung menyalin isinya ke `#status`. Soal memicu kejadian `input` pada `#nama` yang SUDAH berisi "Budi", jadi `#status` harus berisi "Budi" tanpa ada tombol yang ditekan.',
  penjelasan: {
    konsep:
      'Kejadian `input` dipicu SETIAP kali isi kolom berubah — satu kali per huruf. Berbeda dengan `click` yang butuh tombol, `input` butuh kolom. Inilah yang membuat pencarian langsung dan penghitung karakter bisa bekerja sambil mengetik.',
    fungsi:
      'Umpan balik seketika terasa jauh lebih hidup: pratinjau nama, peringatan "kata sandi terlalu pendek", saran pencarian. Semuanya mendengarkan `input` pada kolom, bukan menunggu tombol kirim.',
    caraPakai:
      'Pasang pendengar `"input"` pada elemen `<input>`-nya, bukan pada tombol. Di dalamnya baca `.value` lalu tulis ke elemen tampilan.',
    contoh: {
      keterangan: 'Menghitung sisa karakter sambil mengetik:',
      kode: 'document.querySelector("#pesan").addEventListener("input", function () {\n  let panjang = document.querySelector("#pesan").value.length\n  document.querySelector("#sisa").textContent = 50 - panjang\n})',
      hasil: '#sisa berkurang setiap kali satu huruf diketik',
    },
    jebakan: [
      'Memasang pendengar `"input"` pada `<button>` — tombol tidak pernah memicu `input`.',
      'Memakai `"click"` padahal soal memicu `"input"`, sehingga pendengar tidak pernah terpanggil.',
      'Memakai `.textContent` pada `<input>`, sehingga nilainya kosong.',
    ],
  },
  kodeAwal: `// Kejadian "input" dipicu tiap kali isi kolom berubah.
// Soal memicu "input" pada #nama yang sudah berisi "Budi".

document.querySelector("#nama").addEventListener("input", function () {
`,
  solusiAcuan: `document.querySelector("#nama").addEventListener("input", function () {
  let isi = document.querySelector("#nama").value
  document.querySelector("#status").textContent = isi
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Budi' } } as never,
  skor: skor(4, 3, 4, 4),
  xp: 30,
  petunjuk: [
    'Di dalam pendengar, baca `document.querySelector("#nama").value`.',
    'Tulis hasilnya ke `#status` lewat `textContent`.',
    'Pendengar dipasang pada `#nama`, bukan pada `#pakai`.',
  ],
  salahUmum: [
    '// Salah: memakai "click" padahal soal memicu "input", jadi tidak pernah berjalan.\ndocument.querySelector("#nama").addEventListener("click", function () {\n  let isi = document.querySelector("#nama").value\n  document.querySelector("#status").textContent = isi\n})\n',
    '// Salah: pendengar dipasang pada tombol, padahal soal memicu input di kolom.\ndocument.querySelector("#pakai").addEventListener("input", function () {\n  let isi = document.querySelector("#nama").value\n  document.querySelector("#status").textContent = isi\n})\n',
    '// Salah: memakai .textContent pada input, jadi hasilnya kosong.\ndocument.querySelector("#nama").addEventListener("input", function () {\n  let isi = document.querySelector("#nama").textContent\n  document.querySelector("#status").textContent = isi\n})\n',
  ],
  adegan: {
    pesan: 'Nama muncul di papan selagi diketik, tanpa menekan apa pun.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BUDI' },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOLOM_NAMA,
    elemen: [
      { selektor: '#nama', keterangan: 'kolom yang memicu kejadian "input"' },
      { selektor: '#status', keterangan: 'harus berisi "Budi"' },
      { selektor: '#pakai', keterangan: 'tombol — TIDAK ditekan soal kali ini' },
    ],
    picu: [{ selektor: '#nama', jenis: 'input' }],
  },
})

level.push({
  nomor: 13,
  judul: 'Menulis ke kolom lewat .value',
  instruksi:
    'Kali ini arahnya dibalik: saat `#pakai` ditekan, ISI kolom `#nama` dengan "Sari" — jadi kodenya MENULIS `.value`, bukan membacanya. Soal menekan `#pakai` sekali, lalu memeriksa isi kolom `#nama`.',
  penjelasan: {
    konsep:
      '`.value` bisa dibaca DAN ditulis. Menulis `.value = "Sari"` mengubah isi kolom seperti pemain mengetiknya sendiri, tetapi TANPA memicu kejadian `input` — kolomnya berubah, pendengar yang menunggu ketikan tidak ikut berjalan.',
    fungsi:
      'Mengisi kolom dari kode dipakai untuk mengembalikan isian lama, mengosongkan formulir setelah dikirim, atau memberi nilai bawaan. Setelah formulir terkirim, `.value = ""` adalah cara standar membersihkannya.',
    caraPakai:
      'Tulis `document.querySelector("#nama").value = "Sari"`. Perhatikan tidak ada `.textContent` di sini.',
    contoh: {
      keterangan: 'Mengosongkan kolom setelah kirim:',
      kode: 'document.querySelector("#kirim").addEventListener("click", function () {\n  document.querySelector("#catatan").value = ""\n})',
      hasil: 'Isi kolom #catatan menjadi kosong setelah tombol ditekan',
    },
    jebakan: [
      'Memakai `textContent` pada input, sehingga kolomnya tetap "Budi" walau tidak ada galat.',
      'Memakai `innerHTML` pada input — properti itu tidak ada artinya untuk input.',
      'Menulis `.value` pada `<p>` alih-alih pada `<input>`.',
    ],
  },
  kodeAwal: `// Menulis ke kolom: .value = "...". Soal menekan #pakai sekali,
// lalu memeriksa isi kolom #nama.

document.querySelector("#pakai").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#pakai").addEventListener("click", function () {
  document.querySelector("#nama").value = "Sari"
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#nama', harapan: { nilai: 'Sari' } } as never,
  skor: skor(4, 4, 4, 4),
  xp: 30,
  petunjuk: [
    'Untuk mengisi kolom, tulis ke `.value`, bukan `.textContent`.',
    '`document.querySelector("#nama").value = "Sari"`.',
    'Baris itu diletakkan di dalam fungsi pendengar `#pakai`.',
  ],
  salahUmum: [
    '// Salah: input tidak menerapkan textContent, jadi kolomnya tetap "Budi".\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  document.querySelector("#nama").textContent = "Sari"\n})\n',
    '// Salah: menulis ke #status, bukan ke kolom #nama.\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  document.querySelector("#status").value = "Sari"\n})\n',
    '// Salah: hanya membaca .value, tidak pernah menulis apa pun.\ndocument.querySelector("#pakai").addEventListener("click", function () {\n  let isi = document.querySelector("#nama").value\n})\n',
  ],
  adegan: {
    pesan: 'Tombol mengisi kolom nama dengan nama lain.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SARI' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KOLOM_NAMA,
    elemen: [
      { selektor: '#nama', keterangan: 'kolom yang harus berisi "Sari" setelah ditekan' },
      { selektor: '#pakai', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#status', keterangan: 'tidak perlu diubah kali ini' },
    ],
    picu: [{ selektor: '#pakai', jenis: 'click' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — VALIDASI FORMULIR (level 14-16)
// ---------------------------------------------------------------------------

level.push({
  nomor: 14,
  judul: 'Menerima isian yang sah',
  instruksi:
    'Formulir `#form` punya kolom `#email` yang SUDAH berisi "budi@contoh.id". Saat formulir dikirim (`submit`), isi `#pesan` dengan "Email diterima" kalau kolomnya tidak kosong, dan "Email wajib diisi" kalau kosong. Soal mengirim formulir satu kali, jadi `#pesan` harus berisi "Email diterima".',
  penjelasan: {
    konsep:
      'Validasi adalah memeriksa isian SEBELUM dipakai. Bentuknya selalu sama: baca isinya, bandingkan dengan aturan, lalu ambil satu dari dua jalan — diterima atau ditolak dengan pesan yang jelas.',
    fungsi:
      'Tanpa validasi, data sampah masuk ke sistem: email kosong, umur negatif, nama berisi spasi saja. Pesan yang jelas juga memberi tahu pemain APA yang salah, bukan sekadar "gagal".',
    caraPakai:
      'Di dalam pendengar `"submit"`: `let isi = document.querySelector("#email").value`, lalu `if (isi === "") { ... } else { ... }`. Bandingkan dengan `===`, bukan `=`.',
    contoh: {
      keterangan: 'Memeriksa kolom nama sebelum menyimpan:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let nama = document.querySelector("#nama").value\n  if (nama === "") {\n    document.querySelector("#pesan").textContent = "Nama wajib diisi"\n  } else {\n    document.querySelector("#pesan").textContent = "Nama disimpan"\n  }\n})',
      hasil: 'Pesan bergantung pada isi kolom #nama',
    },
    jebakan: [
      'Memakai `=` pada `if (isi = "")` — itu MENGISI kolom dengan string kosong, bukan membandingkan.',
      'Memeriksa `#pesan` alih-alih `#email`, sehingga aturannya menilai elemen yang salah.',
      'Menulis pesan di luar `if`/`else`, sehingga kedua cabang menulis hal yang sama.',
    ],
  },
  kodeAwal: `// Saat #form dikirim: periksa isi #email, lalu tulis pesan ke #pesan.
// #email sudah berisi "budi@contoh.id".

document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi === "") {
    document.querySelector("#pesan").textContent = "Email wajib diisi"
  } else {
    document.querySelector("#pesan").textContent = "Email diterima"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Email diterima' } } as never,
  skor: skor(4, 4, 5, 4),
  xp: 30,
  petunjuk: [
    '`isi` sudah berisi "budi@contoh.id".',
    'Bandingkan dengan string kosong: `if (isi === "")`.',
    'Cabang `else` yang menulis "Email diterima".',
  ],
  salahUmum: [
    '// Salah: memakai `+=` sehingga kolomnya menjadi "budi@contoh.id" + "" dan if selalu benar.\n// Kesalahan yang benar-benar terlihat: membandingkan angka panjang, bukan isi.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi.length === 0) {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  } else {\n    document.querySelector("#pesan").textContent = "Email wajib diisi"\n  }\n})\n',
    '// Salah: validasinya dibalik, isian sah justru disebut tidak sah.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi !== "") {\n    document.querySelector("#pesan").textContent = "Email wajib diisi"\n  } else {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  }\n})\n',
    '// Salah: pesan untuk kedua cabang tertukar, jadi isian sah disebut wajib diisi.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  } else {\n    document.querySelector("#pesan").textContent = "Email wajib diisi"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Pendaftar mengirim formulir, dan pesannya menyambut: email diterima.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'DITERIMA' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PENDAFTARAN,
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#email', keterangan: 'kolom isian — sudah berisi "budi@contoh.id"' },
      { selektor: '#pesan', keterangan: 'harus berisi "Email diterima"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

level.push({
  nomor: 15,
  judul: 'Menolak isian yang kosong',
  instruksi:
    'Halaman ini kolom `#email`-nya KOSONG (tidak ada isinya). Aturannya tetap sama: kosong berarti ditolak. Tulis ke `#pesan` "Email wajib diisi" bila `#email` kosong, "Email diterima" bila berisi. Soal mengirim formulir sekali, jadi `#pesan` harus berisi "Email wajib diisi".',
  penjelasan: {
    konsep:
      'Aturan validasi yang sama harus bekerja untuk DUA keadaan, bukan satu. Kalau kodemu hanya benar saat isian sah, kamu belum memvalidasi — kamu hanya menulis pesan sukses.',
    fungsi:
      'Cabang penolakan adalah bagian yang benar-benar melindungi data. Karena itu setiap validasi harus diuji pada keadaan yang GAGAL, bukan hanya yang berhasil.',
    caraPakai:
      'Tulis `if (isi === "")` untuk cabang tolak, `else` untuk cabang terima. Perhatikan bahwa kodenya tidak berubah dari level sebelumnya — hanya keadaannya yang berbeda.',
    contoh: {
      keterangan: 'Menolak kolom kata sandi yang kosong:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let sandi = document.querySelector("#sandi").value\n  if (sandi === "") {\n    document.querySelector("#pesan").textContent = "Kata sandi wajib diisi"\n  } else {\n    document.querySelector("#pesan").textContent = "Kata sandi diterima"\n  }\n})',
      hasil: 'Pesan menolak saat kolom kosong',
    },
    jebakan: [
      'Menulis pesan "Email diterima" tanpa memeriksa apa pun, sehingga isian kosong lolos.',
      'Membalik `if`/`else` sehingga isian kosong justru diterima.',
      'Memeriksa `isi.length > 0` tetapi menaruh pesan yang salah di cabangnya.',
    ],
  },
  kodeAwal: `// Kali ini #email KOSONG. Aturannya sama: kosong = ditolak.
// Hasil yang diharapkan di #pesan: "Email wajib diisi".

document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi === "") {
    document.querySelector("#pesan").textContent = "Email wajib diisi"
  } else {
    document.querySelector("#pesan").textContent = "Email diterima"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Email wajib diisi' } } as never,
  skor: skor(4, 4, 5, 5),
  xp: 30,
  petunjuk: [
    '`isi` bernilai string kosong `""` di level ini.',
    'Cabang `if (isi === "")` yang menulis "Email wajib diisi".',
    'Jangan lupa cabang `else` untuk keadaan sebaliknya — aturannya harus lengkap.',
  ],
  salahUmum: [
    '// Salah: tidak memeriksa apa pun, jadi isian kosong pun "diterima".\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  document.querySelector("#pesan").textContent = "Email diterima"\n})\n',
    '// Salah: if/else dibalik, isian kosong justru diterima.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi !== "") {\n    document.querySelector("#pesan").textContent = "Email wajib diisi"\n  } else {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  }\n})\n',
    '// Salah: pesannya lain dari yang diminta.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Isian salah"\n  } else {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Formulir kosong ditolak dengan pesan yang menjelaskan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'WAJIB' },
      { jenis: 'kucing', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PENDAFTARAN.replace('value="budi@contoh.id"', 'value=""'),
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#email', keterangan: 'kolom isian — KOSONG di level ini' },
      { selektor: '#pesan', keterangan: 'harus berisi "Email wajib diisi"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

level.push({
  nomor: 16,
  judul: 'Memeriksa panjang isian',
  instruksi:
    'Aturan barunya soal PANJANG: isian `#email` dianggap sah kalau mengandung tanda "@" (artinya `indexOf("@")` tidak bernilai -1). Kolom `#email` sudah berisi "sari" — tanpa "@". Tulis "Email tidak sah" bila tidak ada "@", "Email diterima" bila ada. Soal mengirim formulir sekali.',
  penjelasan: {
    konsep:
      'Validasi tidak selalu soal kosong atau tidak. Sering aturannya tentang BENTUK: harus mengandung karakter tertentu, minimal sekian huruf, hanya angka. Yang dipakai tetap perbandingan, hanya yang dibandingkan berbeda.',
    fungsi:
      'Memeriksa bentuk mencegah data yang "ada tetapi salah". Email tanpa "@" lolos pemeriksaan kosong, tetapi tetap tidak bisa dipakai. Aturan yang lebih tepat menghemat banyak masalah di kemudian hari.',
    caraPakai:
      'Tulis `if (isi.indexOf("@") === -1) { ... } else { ... }`. `indexOf` mengembalikan posisi karakter, atau `-1` kalau tidak ditemukan.',
    contoh: {
      keterangan: 'Mewajibkan nomor telepon berisi minimal 10 karakter:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let telp = document.querySelector("#telp").value\n  if (telp.length < 10) {\n    document.querySelector("#pesan").textContent = "Nomor terlalu pendek"\n  } else {\n    document.querySelector("#pesan").textContent = "Nomor diterima"\n  }\n})',
      hasil: 'Pesan menolak nomor yang kurang dari 10 karakter',
    },
    jebakan: [
      'Memakai `indexOf("@") === 0` — itu berarti "@" ada di posisi paling awal, bukan "ada di mana pun".',
      'Menulis `if (isi.indexOf("@"))` — `0` dianggap salah, sehingga "@" di posisi awal justru lolos.',
      'Memeriksa `length` padahal aturannya tentang karakter "@".',
    ],
  },
  kodeAwal: `// Sah kalau isian mengandung "@". indexOf mengembalikan -1 bila TIDAK ada.
// #email berisi "sari" — tidak ada "@", jadi harus ditolak.

document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#email").value
  if (isi.indexOf("@") === -1) {
    document.querySelector("#pesan").textContent = "Email tidak sah"
  } else {
    document.querySelector("#pesan").textContent = "Email diterima"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Email tidak sah' } } as never,
  skor: skor(4, 5, 5, 5),
  xp: 32,
  petunjuk: [
    '`"sari".indexOf("@")` bernilai `-1` karena "@" tidak ada.',
    'Tulis `if (isi.indexOf("@") === -1)` untuk cabang tolak.',
    'Pesan tolaknya persis "Email tidak sah".',
  ],
  salahUmum: [
    '// Salah: memeriksa posisi 0, bukan keberadaan "@".\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi.indexOf("@") === 0) {\n    document.querySelector("#pesan").textContent = "Email tidak sah"\n  } else {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  }\n})\n',
    '// Salah: if/else dibalik, jadi "sari" justru diterima.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi.indexOf("@") === -1) {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  } else {\n    document.querySelector("#pesan").textContent = "Email tidak sah"\n  }\n})\n',
    '// Salah: pemeriksaannya tidak pernah dijalankan untuk isian ini.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#email").value\n  if (isi.length > 100) {\n    document.querySelector("#pesan").textContent = "Email tidak sah"\n  } else {\n    document.querySelector("#pesan").textContent = "Email diterima"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Isian tanpa tanda @ langsung ditolak sebelum disimpan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'TIDAK SAH' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PENDAFTARAN.replace('value="budi@contoh.id"', 'value="sari"'),
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#email', keterangan: 'berisi "sari" — tanpa tanda @' },
      { selektor: '#pesan', keterangan: 'harus berisi "Email tidak sah"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — SUBMIT YANG MENGHITUNG (level 17-19)
// ---------------------------------------------------------------------------

level.push({
  nomor: 17,
  judul: 'Menghitung total dari isian',
  instruksi:
    'Kolom `#jumlah` sudah berisi "3". Saat `#hitung` ditekan, kalikan isi kolom itu dengan harga satuan 2500, lalu tulis hasilnya ke `#total`. Hasil harus "7500". Soal menekan `#hitung` sekali — tidak ada formulir di sini, jadi ini kejadian `click` biasa.',
  penjelasan: {
    konsep:
      'Isi kolom selalu berupa TEKS, walau tampak seperti angka. `"3" * 2500` bekerja karena JS mengubah teks ke angka pada perkalian, tetapi `"3" + 2500` akan menghasilkan `"32500"` karena `+` juga menyambung teks. Kebiasaan yang aman: ubah dulu dengan `Number(...)`.',
    fungsi:
      'Semua perhitungan pesanan, ongkos, dan diskon bekerja begini: ambil isian, ubah ke angka, hitung, tampilkan. Kesalahan menyambung teks alih-alih menjumlah adalah bug paling umum di kasir.',
    caraPakai:
      'Tulis `let jumlah = Number(document.querySelector("#jumlah").value)`, lalu `let total = jumlah * 2500`, lalu tulis `total` ke `#total`.',
    contoh: {
      keterangan: 'Menghitung total dari jumlah dan harga satuan:',
      kode: 'document.querySelector("#hitung").addEventListener("click", function () {\n  let banyak = Number(document.querySelector("#banyak").value)\n  document.querySelector("#total").textContent = banyak * 1200\n})',
      hasil: 'Menulis hasil perkalian ke #total',
    },
    jebakan: [
      'Lupa `Number(...)` pada perkalian masih aman, tetapi menulis `+` alih-alih `*` menghasilkan sambungan teks.',
      'Menulis `qty * 2500` padahal nama variabelnya `jumlah`, sehingga muncul "qty is not defined".',
      'Menulis ke `#jumlah` alih-alih ke `#total`.',
    ],
  },
  kodeAwal: `// #jumlah berisi "3". Harga satuan 2500. Tulis hasilnya ke #total.
// Soal menekan #hitung satu kali.

document.querySelector("#hitung").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#hitung").addEventListener("click", function () {
  let jumlah = Number(document.querySelector("#jumlah").value)
  document.querySelector("#total").textContent = jumlah * 2500
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#total', harapan: { teks: '7500' } } as never,
  skor: skor(5, 5, 5, 5),
  xp: 32,
  petunjuk: [
    'Baca isi kolom: `Number(document.querySelector("#jumlah").value)`.',
    'Kalikan dengan 2500.',
    'Tulis ke `#total` — 3 × 2500 = 7500.',
  ],
  salahUmum: [
    '// Salah: memakai `+` sehingga angkanya tersambung menjadi "32500".\ndocument.querySelector("#hitung").addEventListener("click", function () {\n  let jumlah = document.querySelector("#jumlah").value\n  document.querySelector("#total").textContent = jumlah + 2500\n})\n',
    '// Salah: harga satuannya salah, hasilnya 5000.\ndocument.querySelector("#hitung").addEventListener("click", function () {\n  let jumlah = Number(document.querySelector("#jumlah").value)\n  document.querySelector("#total").textContent = jumlah * 1\n})\n',
    '// Salah: menulis hasilnya ke kolom #jumlah, bukan ke #total.\ndocument.querySelector("#hitung").addEventListener("click", function () {\n  let jumlah = Number(document.querySelector("#jumlah").value)\n  document.querySelector("#jumlah").value = jumlah * 2500\n})\n',
  ],
  adegan: {
    pesan: 'Tiga barang dihitung, total muncul di layar kasir.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '7500' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KASIR,
    elemen: [
      { selektor: '#jumlah', keterangan: 'kolom isian — sudah berisi "3"' },
      { selektor: '#hitung', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#total', keterangan: 'harus berisi "7500"' },
    ],
    picu: [{ selektor: '#hitung', jenis: 'click' }],
  },
})

level.push({
  nomor: 18,
  judul: 'Submit yang menghitung dan menjumlah dua kali',
  instruksi:
    'Sekarang pakai kejadian `submit` pada `#form`. Isi `#total` dengan hasil `Number(#jumlah.value) * 2500`, lalu ubah `#status` menjadi `"Total: " + hasil`. Kolom `#jumlah` berisi "3", jadi `#total` = "7500" dan `#status` = "Total: 7500". Soal mengirim formulir satu kali.',
  penjelasan: {
    konsep:
      'Satu pendengar `submit` bisa melakukan perhitungan DAN menulis pesan. Yang penting hasil hitungnya disimpan di variabel lebih dulu, supaya angka pada `#total` dan pada pesan dijamin sama.',
    fungsi:
      'Formulir kasir sungguhan jarang hanya menampilkan satu angka: ada total, ringkasan, dan pesan status. Menghitung sekali lalu memakai berkali-kali mencegah ketidakcocokan.',
    caraPakai:
      'Di dalam pendengar `"submit"`: hitung `let hasil = ...`, tulis `#total` dengan `hasil`, lalu `#status` dengan `"Total: " + hasil`.',
    contoh: {
      keterangan: 'Menampilkan harga dan ringkasannya sekaligus:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let hasil = Number(document.querySelector("#banyak").value) * 1200\n  document.querySelector("#harga").textContent = hasil\n  document.querySelector("#ringkas").textContent = "Bayar: " + hasil\n})',
      hasil: 'Harga dan ringkasan berisi angka yang sama',
    },
    jebakan: [
      'Menghitung dua kali dengan rumus berbeda sehingga angka dan pesan tidak cocok.',
      'Memasang pendengar `"click"` padahal soal memicu `"submit"` pada formulir.',
      'Lupa `Number(...)` lalu memakai `+`, sehingga pesannya menyambung teks.',
    ],
  },
  kodeAwal: `// Kejadian "submit" pada #form. #jumlah berisi "3", harga 2500.
// Hasil: #total = "7500", #status = "Total: 7500".

document.querySelector("#form").addEventListener("submit", function () {
  let hasil = Number(document.querySelector("#jumlah").value) * 2500
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let hasil = Number(document.querySelector("#jumlah").value) * 2500
  document.querySelector("#total").textContent = hasil
  document.querySelector("#status").textContent = "Total: " + hasil
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#total', harapan: { teks: '7500' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Total: 7500' } },
    ],
  } as never,
  skor: skor(5, 5, 6, 5),
  xp: 34,
  petunjuk: [
    '`hasil` sudah dihitung untukmu: 7500.',
    'Tulis ke `#total`, lalu ke `#status` dengan `"Total: " + hasil`.',
    'Perhatikan spasinya sesudah titik dua.',
  ],
  salahUmum: [
    '// Salah: #total tidak pernah diisi.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let hasil = Number(document.querySelector("#jumlah").value) * 2500\n  document.querySelector("#status").textContent = "Total: " + hasil\n})\n',
    '// Salah: pesan statusnya tanpa spasi sesudah titik dua.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let hasil = Number(document.querySelector("#jumlah").value) * 2500\n  document.querySelector("#total").textContent = hasil\n  document.querySelector("#status").textContent = "Total:" + hasil\n})\n',
    '// Salah: pendengar dipasang untuk "click" padahal soal memicu "submit".\ndocument.querySelector("#form").addEventListener("click", function () {\n  let hasil = Number(document.querySelector("#jumlah").value) * 2500\n  document.querySelector("#total").textContent = hasil\n  document.querySelector("#status").textContent = "Total: " + hasil\n})\n',
  ],
  adegan: {
    pesan: 'Formulir kasir dikirim: total dan ringkasannya muncul bersama.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: '7500' },
      { jenis: 'lebah', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KASIR.replace('<p id="total">0</p>', '<p id="total">0</p>\n  <p id="catatan">-</p>'),
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#jumlah', keterangan: 'berisi "3"' },
      { selektor: '#total', keterangan: 'harus berisi "7500"' },
      { selektor: '#catatan', keterangan: 'tidak perlu diubah' },
      { selektor: '#status', keterangan: 'harus berisi "Total: 7500"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

level.push({
  nomor: 19,
  judul: 'Menolak jumlah yang bukan angka',
  instruksi:
    'Kolom `#jumlah` berisi "dua" — bukan angka. Saat formulir dikirim, periksa dengan `isNaN(Number(...))`: kalau hasilnya `true` (bukan angka), tulis "Jumlah harus angka" ke `#total`; kalau angka, tulis hasil hitungnya. Soal mengirim formulir sekali.',
  penjelasan: {
    konsep:
      '`Number("dua")` menghasilkan `NaN` (Not a Number), dan `isNaN(...)` bernilai `true` untuk kasus itu. Memeriksanya mencegah halaman menampilkan "NaN" kepada pemain — yang terlihat seperti kode rusak padahal isiannya yang salah.',
    fungsi:
      'Pemain sungguhan akan mengetik "dua", "2,5", atau huruf. Program yang tidak memeriksa ini akan menampilkan NaN, Infinity, atau angka ngawur. Pesan yang jelas jauh lebih menolong daripada hasil hitung yang rusak.',
    caraPakai:
      'Tulis `let angka = Number(document.querySelector("#jumlah").value)`, lalu `if (isNaN(angka)) { ... } else { ... }`. Perhatikan pemeriksaan memakai `angka` yang sudah diubah, bukan teks aslinya.',
    contoh: {
      keterangan: 'Menolak umur yang bukan angka:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let umur = Number(document.querySelector("#umur").value)\n  if (isNaN(umur)) {\n    document.querySelector("#pesan").textContent = "Umur harus angka"\n  } else {\n    document.querySelector("#pesan").textContent = "Umur tercatat"\n  }\n})',
      hasil: 'Isian "abc" ditolak dengan pesan yang jelas',
    },
    jebakan: [
      'Memakai `isNaN` pada TEKS aslinya (`isNaN(isi)`) — hasilnya sama di sini, tetapi mudah keliru saat aturannya bercabang.',
      'Membalik `if`/`else` sehingga angka justru ditolak.',
      'Menulis `"NaN"` sebagai teks, bukan memeriksanya dengan `isNaN`.',
    ],
  },
  kodeAwal: `// #jumlah berisi "dua". Number("dua") menghasilkan NaN, dan isNaN(NaN) = true.
// Kalau bukan angka, tulis "Jumlah harus angka" ke #total.

document.querySelector("#form").addEventListener("submit", function () {
  let angka = Number(document.querySelector("#jumlah").value)
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let angka = Number(document.querySelector("#jumlah").value)
  if (isNaN(angka)) {
    document.querySelector("#total").textContent = "Jumlah harus angka"
  } else {
    document.querySelector("#total").textContent = angka * 2500
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#total', harapan: { teks: 'Jumlah harus angka' } } as never,
  skor: skor(5, 5, 6, 6),
  xp: 34,
  petunjuk: [
    '`angka` bernilai `NaN` karena "dua" tidak bisa diubah ke angka.',
    'Tulis `if (isNaN(angka))` untuk cabang tolak.',
    'Pesan tolaknya persis "Jumlah harus angka".',
  ],
  salahUmum: [
    '// Salah: if/else dibalik, jadi "dua" dianggap angka dan hasilnya NaN.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let angka = Number(document.querySelector("#jumlah").value)\n  if (!isNaN(angka)) {\n    document.querySelector("#total").textContent = "Jumlah harus angka"\n  } else {\n    document.querySelector("#total").textContent = angka * 2500\n  }\n})\n',
    '// Salah: tidak memeriksa apa pun, jadi #total berisi "NaN".\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let angka = Number(document.querySelector("#jumlah").value)\n  document.querySelector("#total").textContent = angka * 2500\n})\n',
    '// Salah: pesannya lain dari yang diminta.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let angka = Number(document.querySelector("#jumlah").value)\n  if (isNaN(angka)) {\n    document.querySelector("#total").textContent = "Isian salah"\n  } else {\n    document.querySelector("#total").textContent = angka * 2500\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Kasir menolak isian "dua" sebelum angkanya dipakai.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'ANGKA' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KASIR.replace('value="3"', 'value="dua"'),
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#jumlah', keterangan: 'berisi "dua" — bukan angka' },
      { selektor: '#total', keterangan: 'harus berisi "Jumlah harus angka"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — KLIK YANG MENGUBAH DAFTAR (level 20-22)
// ---------------------------------------------------------------------------

level.push({
  nomor: 20,
  judul: 'Menandai baris tugas selesai',
  instruksi:
    'Saat `#selesai` ditekan, ubah teks baris `#tugas-1` menjadi "Menyapu (selesai)". Baris kedua tidak boleh disentuh. Soal menekan `#selesai` sekali.',
  penjelasan: {
    konsep:
      'Pendengar bisa mengubah elemen mana pun di halaman, tidak hanya yang ditekan. Di sini yang ditekan adalah tombol, tetapi yang berubah adalah baris daftar — dan karena setiap baris punya id sendiri, kita bisa mengubah satu baris dengan tepat.',
    fungsi:
      'Daftar tugas, daftar belanja, dan daftar pesan semuanya bekerja begini: satu tombol mengubah satu baris. Id unik per baris adalah yang membuat "baris yang mana" bisa dijawab tanpa menebak.',
    caraPakai:
      'Di dalam pendengar: `document.querySelector("#tugas-1").textContent = "Menyapu (selesai)"`. Pakai id yang tepat, bukan `querySelector("li")` yang hanya mengambil baris pertama secara kebetulan.',
    contoh: {
      keterangan: 'Menandai langkah pertama selesai:',
      kode: 'document.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#langkah-1").textContent = "Cuci tangan (selesai)"\n})',
      hasil: 'Hanya baris pertama yang berubah',
    },
    jebakan: [
      'Mengubah `#tugas-2` alih-alih `#tugas-1`.',
      'Memakai `querySelector("li")` — itu baris pertama sekarang, tetapi rapuh kalau urutannya berubah.',
      'Mengubah teks tombolnya sendiri, bukan baris daftarnya.',
    ],
  },
  kodeAwal: `// Saat #selesai ditekan, ubah HANYA baris #tugas-1.
// Teks barunya: "Menyapu (selesai)".

document.querySelector("#selesai").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#selesai").addEventListener("click", function () {
  document.querySelector("#tugas-1").textContent = "Menyapu (selesai)"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-1', harapan: { teks: 'Menyapu (selesai)' } },
      { tipe: 'dom', selektor: '#tugas-2', harapan: { teks: 'Menyiram' } },
    ],
  } as never,
  skor: skor(5, 6, 6, 6),
  xp: 34,
  petunjuk: [
    'Yang diubah adalah `#tugas-1`, bukan tombolnya.',
    'Tulis `document.querySelector("#tugas-1").textContent = "Menyapu (selesai)"`.',
    '`#tugas-2` harus tetap "Menyiram" — jangan disentuh.',
  ],
  salahUmum: [
    '// Salah: mengubah baris kedua, padahal yang diminta baris pertama.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#tugas-2").textContent = "Menyapu (selesai)"\n})\n',
    '// Salah: yang berubah teks tombolnya, bukan baris daftar.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#selesai").textContent = "Menyapu (selesai)"\n})\n',
    '// Salah: teksnya lain dari yang diminta.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#tugas-1").textContent = "Menyapu"\n})\n',
  ],
  adegan: {
    pesan: 'Baris pertama daftar tugas ditandai selesai.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SELESAI' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '#selesai', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#tugas-1', keterangan: 'baris yang harus menjadi "Menyapu (selesai)"' },
      { selektor: '#tugas-2', keterangan: 'baris kedua — harus TETAP "Menyiram"' },
    ],
    picu: [{ selektor: '#selesai', jenis: 'click' }],
  },
})

level.push({
  nomor: 21,
  judul: 'Klik menghapus baris dari daftar',
  instruksi:
    'Saat `#selesai` ditekan, HAPUS baris `#tugas-2` dari halaman. Setelah itu daftar `#daftar` hanya berisi satu baris. Soal menekan `#selesai` sekali, lalu memeriksa bahwa `#tugas-2` sudah tidak ada.',
  penjelasan: {
    konsep:
      'Menghapus elemen dilakukan dengan `.remove()` pada elemen itu sendiri. Ia benar-benar lepas dari halaman — bukan disembunyikan — sehingga `querySelector` tidak menemukannya lagi.',
    fungsi:
      'Menghapus baris adalah tindakan paling umum di daftar apa pun: mencoret tugas, membuang item keranjang, menutup tab. `.remove()` adalah caranya, dan ia hanya butuh elemen yang tepat.',
    caraPakai:
      'Tulis `document.querySelector("#tugas-2").remove()`. Perhatikan: `.remove()` dipanggil pada elemen yang mau dihapus, bukan pada induknya.',
    contoh: {
      keterangan: 'Membuang item terakhir dari daftar belanja:',
      kode: 'document.querySelector("#buang").addEventListener("click", function () {\n  document.querySelector("#item-3").remove()\n})',
      hasil: 'Baris #item-3 hilang dari daftar',
    },
    jebakan: [
      'Mengosongkan teksnya (`textContent = ""`) — barisnya masih ada, hanya kosong.',
      'Memanggil `.remove()` pada `#daftar`, sehingga seluruh daftar yang hilang.',
      'Menghapus `#tugas-1` padahal yang diminta `#tugas-2`.',
    ],
  },
  kodeAwal: `// .remove() melepas elemen dari halaman sepenuhnya.
// Yang dihapus: #tugas-2. Soal menekan #selesai sekali.

document.querySelector("#selesai").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#selesai").addEventListener("click", function () {
  document.querySelector("#tugas-2").remove()
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-2', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#tugas-1', harapan: { teks: 'Menyapu' } },
    ],
  } as never,
  skor: skor(6, 6, 6, 6),
  xp: 34,
  petunjuk: [
    'Untuk menghapus, panggil `.remove()` pada elemen yang mau dihapus.',
    '`document.querySelector("#tugas-2").remove()`.',
    'Jangan mengosongkan teksnya — barisnya harus benar-benar hilang.',
  ],
  salahUmum: [
    '// Salah: hanya mengosongkan teksnya, barisnya masih ada di halaman.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#tugas-2").textContent = ""\n})\n',
    '// Salah: yang dihapus baris pertama, bukan baris kedua.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#tugas-1").remove()\n})\n',
    '// Salah: memanggil .remove() pada daftarnya, jadi seluruh daftar hilang.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  document.querySelector("#daftar").remove()\n})\n',
  ],
  adegan: {
    pesan: 'Satu tugas dibuang dari daftar; sisanya tetap tinggal.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '1 TUGAS' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '#selesai', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#tugas-1', keterangan: 'harus TETAP ada dan berisi "Menyapu"' },
      { selektor: '#tugas-2', keterangan: 'harus HILANG dari halaman' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#selesai', jenis: 'click' }],
  },
})

level.push({
  nomor: 22,
  judul: 'Klik menambah baris baru ke daftar',
  instruksi:
    'Saat `#selesai` ditekan, TAMBAH satu baris baru `<li>` berisi "Menyiram selesai" ke dalam `#daftar`. Setelah diklik, `#daftar` berisi tiga baris. Soal menekan `#selesai` sekali.',
  penjelasan: {
    konsep:
      'Menambah baris butuh tiga langkah: BUAT elemen dengan `createElement`, ISI dengan `textContent`, lalu SISIPKAN dengan `appendChild`. Elemen yang baru dibuat belum ada di halaman sampai langkah ketiga.',
    fungsi:
      'Ini kebalikan dari `.remove()`, dan keduanya sering dipakai bersama: hapus yang lama, tambah yang baru. Semua daftar dinamis — komentar, notifikasi, hasil pencarian — dibangun dengan tiga langkah ini.',
    caraPakai:
      'Tulis `let baru = document.createElement("li")`, lalu `baru.textContent = "Menyiram selesai"`, lalu `document.querySelector("#daftar").appendChild(baru)`.',
    contoh: {
      keterangan: 'Menambahkan satu langkah baru ke daftar:',
      kode: 'document.querySelector("#tambah").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Istirahat"\n  document.querySelector("#langkah").appendChild(baru)\n})',
      hasil: 'Satu baris "Istirahat" muncul di ujung daftar',
    },
    jebakan: [
      'Lupa `appendChild`, sehingga elemennya dibuat tetapi tidak pernah muncul.',
      'Menyisipkan ke `#isi` alih-alih ke `#daftar`.',
      'Mengisi teksnya setelah `appendChild` — urutan ini masih bekerja, tetapi menyisipkan elemen kosong lalu mengisinya lebih mudah salah.',
    ],
  },
  kodeAwal: `// Tiga langkah: createElement -> textContent -> appendChild.
// Yang ditambah: <li> berisi "Menyiram selesai", disisipkan ke #daftar.

document.querySelector("#selesai").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#selesai").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Menyiram selesai"
  document.querySelector("#daftar").appendChild(baru)
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#tugas-1', harapan: { teks: 'Menyapu' } },
      { tipe: 'dom', selektor: '#tugas-2', harapan: { teks: 'Menyiram' } },
    ],
  } as never,
  skor: skor(6, 6, 7, 6),
  xp: 36,
  petunjuk: [
    'Buat elemennya dulu: `document.createElement("li")`.',
    'Isi teksnya, lalu sisipkan dengan `document.querySelector("#daftar").appendChild(baru)`.',
    'Setelah satu klik, daftar berisi tiga baris.',
  ],
  salahUmum: [
    '// Salah: elemennya dibuat tetapi tidak pernah disisipkan, jadi daftar tetap dua baris.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Menyiram selesai"\n})\n',
    '// Salah: disisipkan ke #isi, bukan ke dalam #daftar.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Menyiram selesai"\n  document.querySelector("#isi").appendChild(baru)\n})\n',
    '// Salah: yang ditambah elemen <p>, bukan <li>, dan teksnya lain.\ndocument.querySelector("#selesai").addEventListener("click", function () {\n  let baru = document.createElement("p")\n  baru.textContent = "Selesai"\n  document.querySelector("#daftar").appendChild(baru)\n})\n',
  ],
  adegan: {
    pesan: 'Baris baru muncul di ujung daftar tugas.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 TUGAS' },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '#selesai', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#daftar', keterangan: 'wadah <ul> tempat baris baru disisipkan' },
      { selektor: '#daftar li', keterangan: 'semua baris daftar — harus menjadi 3 baris' },
      { selektor: '#tugas-1', keterangan: 'baris pertama — tetap ada' },
      { selektor: '#tugas-2', keterangan: 'baris kedua — tetap ada' },
    ],
    picu: [{ selektor: '#selesai', jenis: 'click' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — BEBERAPA PENDENGAR & MELEPASNYA (level 23-26)
// ---------------------------------------------------------------------------

level.push({
  nomor: 23,
  judul: 'Dua pendengar pada satu tombol',
  instruksi:
    'Pasang DUA pendengar `"click"` pada `#merah`: yang pertama mengubah `#kotak` menjadi `"Merah"`, yang kedua mengubah `#status` menjadi `"Warna dipilih"`. Soal menekan `#merah` sekali, jadi keduanya harus berjalan.',
  penjelasan: {
    konsep:
      'Satu elemen boleh punya banyak pendengar untuk kejadian yang sama. Semuanya dipanggil, berurutan sesuai urutan pemasangan. Tidak ada yang menimpa yang lain — berbeda dengan menulis dua kali ke `textContent` yang sama.',
    fungsi:
      'Memisahkan tanggung jawab terasa berguna saat satu tindakan punya beberapa akibat yang tidak berhubungan: mengubah tampilan, mencatat statistik, memutar bunyi. Masing-masing bisa ditulis, dibaca, dan dilepas tanpa mengganggu yang lain.',
    caraPakai:
      'Panggil `addEventListener` dua kali pada elemen yang sama dengan dua fungsi berbeda. Keduanya berjalan.',
    contoh: {
      keterangan: 'Dua akibat dari satu klik:',
      kode: 'document.querySelector("#simpan").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Disimpan"\n})\ndocument.querySelector("#simpan").addEventListener("click", function () {\n  document.querySelector("#jumlah").textContent = "1"\n})',
      hasil: 'Kedua tulisan berubah dalam satu klik',
    },
    jebakan: [
      'Mengira pendengar kedua menggantikan yang pertama — ia MENAMBAH, bukan mengganti.',
      'Menulis pendengar kedua di dalam fungsi yang pertama, sehingga baru terdaftar setelah klik pertama.',
      'Lupa salah satu pendengar sehingga hanya satu bagian yang berubah.',
    ],
  },
  kodeAwal: `// DUA pendengar pada #merah. Keduanya berjalan saat soal menekan #merah.
// Pendengar 1: #kotak = "Merah". Pendengar 2: #status = "Warna dipilih".

document.querySelector("#merah").addEventListener("click", function () {
  document.querySelector("#kotak").textContent = "Merah"
})
`,
  solusiAcuan: `document.querySelector("#merah").addEventListener("click", function () {
  document.querySelector("#kotak").textContent = "Merah"
})
document.querySelector("#merah").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Warna dipilih"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#kotak', harapan: { teks: 'Merah' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Warna dipilih' } },
    ],
  } as never,
  skor: skor(6, 7, 7, 6),
  xp: 38,
  petunjuk: [
    'Pendengar pertama sudah selesai. Tambah pendengar KEDUA di bawahnya.',
    'Panggil `addEventListener("click", ...)` lagi pada `#merah`.',
    'Di dalamnya ubah `#status` menjadi "Warna dipilih".',
  ],
  salahUmum: [
    '// Salah: hanya satu pendengar, jadi #status tidak pernah berubah.\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\n',
    '// Salah: pendengar kedua ditulis di DALAM yang pertama, jadi tidak pernah terdaftar.\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n  document.querySelector("#merah").addEventListener("click", function () {\n    document.querySelector("#status").textContent = "Warna dipilih"\n  })\n})\n',
    '// Salah: pendengar kedua dipasang pada #biru, yang tidak ditekan soal.\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\ndocument.querySelector("#biru").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Warna dipilih"\n})\n',
  ],
  adegan: {
    pesan: 'Satu tekan merah: kotak berubah warna dan papan mencatatnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'MERAH' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: WARNA,
    elemen: [
      { selektor: '#merah', keterangan: 'tombol yang DITEKAN soal — punya DUA pendengar' },
      { selektor: '#kotak', keterangan: 'harus berisi "Merah"' },
      { selektor: '#status', keterangan: 'harus berisi "Warna dipilih"' },
      { selektor: '#biru', keterangan: 'tombol kedua — tidak ditekan soal' },
    ],
    picu: [{ selektor: '#merah', jenis: 'click' }],
  },
})

level.push({
  nomor: 24,
  judul: 'Melepas pendengar dengan removeEventListener',
  instruksi:
    'Buat fungsi bernama `saatMerah` yang mengubah `#kotak` menjadi `"Merah"`. Daftarkan ke `#merah`, lalu -- setelah didaftarkan -- LEPAS lagi dengan `removeEventListener("click", saatMerah)`. Hasilnya: soal menekan `#merah` sekali, tetapi `#kotak` TIDAK berubah. Yang diuji adalah bahwa kamu bisa memasang dan melepas pendengar yang sama.',
  penjelasan: {
    konsep:
      '`removeEventListener` mencabut pendengar, tetapi hanya kalau fungsinya SAMA PERSIS dengan yang didaftarkan. Karena itu fungsi harus bernama — dua fungsi anonim yang isinya sama tetap dianggap berbeda dan tidak bisa dilepas.',
    fungsi:
      'Melepas pendengar mencegah sesuatu terjadi berulang kali: pendengar yang terpasang ulang tiap kali halaman diperbarui akan menumpuk dan menjalankan aksinya berkali-kali. Ini sumber bug yang sulit dilacak.',
    caraPakai:
      'Tulis `function saatMerah() { ... }`, lalu `...#merah.addEventListener("click", saatMerah)`, lalu `...#merah.removeEventListener("click", saatMerah)`. Nama dan jenis kejadiannya harus sama.',
    contoh: {
      keterangan: 'Melepas satu pendengar saat pendengar lain dipasang:',
      kode: 'function saatNaik() {\n  document.querySelector("#angka").textContent = "naik"\n}\ndocument.querySelector("#naik").addEventListener("click", saatNaik)\ndocument.querySelector("#naik").removeEventListener("click", saatNaik)\ndocument.querySelector("#naik").addEventListener("click", function () {\n  document.querySelector("#angka").textContent = "pengganti"\n})',
      hasil: 'Hanya pendengar pengganti yang berjalan',
    },
    jebakan: [
      'Melepas dengan fungsi anonim, sehingga tidak ada yang tercabut.',
      'Salah menulis jenis kejadian saat melepas (`"submit"` alih-alih `"click"`).',
      'Melepas pendengar yang dipasang di elemen lain.',
    ],
  },
  kodeAwal: `// Pasang lalu LEPAS pendengar yang sama. Hasil akhir: #kotak TETAP "Kotak".
// removeEventListener butuh fungsi yang SAMA PERSIS -> harus fungsi bernama.

function saatMerah() {
  document.querySelector("#kotak").textContent = "Merah"
}
document.querySelector("#merah").addEventListener("click", saatMerah)
`,
  solusiAcuan: `function saatMerah() {
  document.querySelector("#kotak").textContent = "Merah"
}
document.querySelector("#merah").addEventListener("click", saatMerah)
document.querySelector("#merah").removeEventListener("click", saatMerah)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#kotak', harapan: { teks: 'Kotak' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Belum dipilih' } },
    ],
  } as never,
  skor: skor(7, 7, 7, 6),
  xp: 40,
  petunjuk: [
    'Pendengar sudah terpasang. Tinggal melepasnya di baris berikutnya.',
    '`document.querySelector("#merah").removeEventListener("click", saatMerah)`.',
    'Sebut nama fungsinya tanpa tanda kurung, sama seperti saat mendaftarkan.',
  ],
  salahUmum: [
    '// Salah: pendengar tidak pernah dilepas, jadi #kotak berubah menjadi "Merah".\nfunction saatMerah() {\n  document.querySelector("#kotak").textContent = "Merah"\n}\ndocument.querySelector("#merah").addEventListener("click", saatMerah)\n',
    '// Salah: yang dilepas fungsi anonim, bukan `saatMerah`, jadi tidak tercabut.\nfunction saatMerah() {\n  document.querySelector("#kotak").textContent = "Merah"\n}\ndocument.querySelector("#merah").addEventListener("click", saatMerah)\ndocument.querySelector("#merah").removeEventListener("click", function () {\n})\n',
    '// Salah: jenis kejadian saat melepas salah, sehingga pendengar tetap terpasang.\nfunction saatMerah() {\n  document.querySelector("#kotak").textContent = "Merah"\n}\ndocument.querySelector("#merah").addEventListener("click", saatMerah)\ndocument.querySelector("#merah").removeEventListener("submit", saatMerah)\n',
  ],
  adegan: {
    pesan: 'Tombol sudah dilepas dari pendengarnya: ditekan pun kotak tidak berubah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'DILEPAS' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: WARNA,
    elemen: [
      { selektor: '#merah', keterangan: 'tombol yang ditekan soal — pendengarnya sudah dilepas' },
      { selektor: '#kotak', keterangan: 'harus TETAP "Kotak"' },
      { selektor: '#status', keterangan: 'harus TETAP "Belum dipilih"' },
    ],
    picu: [{ selektor: '#merah', jenis: 'click' }],
  },
})

level.push({
  nomor: 25,
  judul: 'Dua tombol warna, dua perubahan',
  instruksi:
    '`#merah` harus mengubah `#kotak` menjadi `"Merah"`, `#biru` harus mengubahnya menjadi `"Biru"`. Soal menekan `#merah` sekali, lalu `#biru` sekali — jadi hasil akhirnya `#kotak` berisi "Biru". Setiap tombol butuh pendengarnya sendiri.',
  penjelasan: {
    konsep:
      'Ketika dua tombol mengubah elemen yang SAMA, yang terakhir ditekan menentukan hasil akhirnya. Ini bukan bug: pendengar berjalan berurutan, dan masing-masing menulis nilai baru. Urutan penekanan itulah yang menentukan tampilan akhir.',
    fungsi:
      'Ini pola dasar pemilih warna, pemilih ukuran, dan tab: beberapa tombol menulis ke satu tempat. Yang perlu dipastikan hanya bahwa setiap tombol menulis nilai yang benar — bukan bahwa "yang pertama menang".',
    caraPakai:
      'Dua blok `addEventListener` terpisah, satu pada `#merah` dan satu pada `#biru`, masing-masing menulis `#kotak`.',
    contoh: {
      keterangan: 'Dua tombol menulis ke satu label:',
      kode: 'document.querySelector("#kecil").addEventListener("click", function () {\n  document.querySelector("#ukuran").textContent = "Kecil"\n})\ndocument.querySelector("#besar").addEventListener("click", function () {\n  document.querySelector("#ukuran").textContent = "Besar"\n})',
      hasil: 'Label berisi ukuran yang terakhir ditekan',
    },
    jebakan: [
      'Memasang kedua pendengar pada `#merah`, sehingga `#biru` tidak berfungsi.',
      'Menulis nilai yang sama pada kedua tombol.',
      'Menutup blok pertama setelah blok kedua dimulai, sehingga terjadi sarang yang salah.',
    ],
  },
  kodeAwal: `// #merah -> "Merah", #biru -> "Biru". Soal menekan merah lalu biru.
// Hasil akhir #kotak: "Biru".

document.querySelector("#merah").addEventListener("click", function () {
  document.querySelector("#kotak").textContent = "Merah"
})
`,
  solusiAcuan: `document.querySelector("#merah").addEventListener("click", function () {
  document.querySelector("#kotak").textContent = "Merah"
})
document.querySelector("#biru").addEventListener("click", function () {
  document.querySelector("#kotak").textContent = "Biru"
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#kotak', harapan: { teks: 'Biru' } } as never,
  skor: skor(7, 7, 8, 7),
  xp: 40,
  petunjuk: [
    'Blok `#merah` sudah benar. Tambah blok untuk `#biru`.',
    'Di dalamnya tulis `"Biru"` ke `#kotak`.',
    'Hasil akhirnya "Biru" karena `#biru` ditekan terakhir.',
  ],
  salahUmum: [
    '// Salah: tombol #biru tidak punya pendengar, jadi #kotak tetap "Merah".\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\n',
    '// Salah: kedua pendengar dipasang di #merah, jadi #biru tidak mengubah apa pun\n// dan hasil akhirnya "Biru" hanya karena pendengar kedua ikut berjalan di #merah.\n// Kesalahan yang benar-benar terlihat: nilai #biru yang salah.\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\ndocument.querySelector("#biru").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\n',    '// Salah: #biru menulis "Merah" juga, jadi hasil akhirnya "Merah".\ndocument.querySelector("#merah").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\ndocument.querySelector("#biru").addEventListener("click", function () {\n  document.querySelector("#kotak").textContent = "Merah"\n})\n',
  ],
  adegan: {
    pesan: 'Dua tombol warna menulis ke satu kotak; yang terakhir menang.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BIRU' },
      { jenis: 'lebah', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: WARNA,
    elemen: [
      { selektor: '#merah', keterangan: 'ditekan PERTAMA oleh soal' },
      { selektor: '#biru', keterangan: 'ditekan KEDUA — hasil akhirnya "Biru"' },
      { selektor: '#kotak', keterangan: 'harus berakhir "Biru"' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    picu: [
      { selektor: '#merah', jenis: 'click' },
      { selektor: '#biru', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 26,
  judul: 'Hanya tombol yang ditekan yang berubah',
  instruksi:
    'Pakai satu pendengar untuk semua `<button>` lewat `querySelectorAll("button").forEach(...)`. Di dalamnya, `#kotak` harus berisi `e.target.textContent` — teks tombol yang ditekan. Soal menekan `#biru` sekali, jadi `#kotak` harus berisi "Biru".',
  penjelasan: {
    konsep:
      '`e.target.textContent` membaca teks tombol yang sedang ditekan. Karena teks tombolnya sudah berisi nama warnanya, kita tidak perlu menulis `if` per tombol — cukup mengambil teksnya. Ini membuat penambahan tombol baru tidak perlu mengubah kode.',
    fungsi:
      'Pola "baca dari elemen yang ditekan" dipakai di menu, tab, dan daftar produk: setiap tombol membawa datanya sendiri di teks atau atribut, dan satu pendengar melayani semuanya.',
    caraPakai:
      'Tulis `document.querySelectorAll("button").forEach(function (t) { t.addEventListener("click", function (e) { document.querySelector("#kotak").textContent = e.target.textContent }) })`.',
    contoh: {
      keterangan: 'Membaca teks tombol yang ditekan untuk mengisi kolom:',
      kode: 'document.querySelectorAll("button").forEach(function (t) {\n  t.addEventListener("click", function (e) {\n    document.querySelector("#pilihan").value = e.target.textContent\n  })\n})',
      hasil: 'Kolom #pilihan berisi teks tombol yang ditekan',
    },
    jebakan: [
      'Memakai `t.textContent` di dalam pendengar — `t` sama untuk semua tombol pada akhir perulangan.',
      'Lupa parameter `e` pada fungsi pendengar.',
      'Memakai `innerHTML` yang bisa membawa tag, padahal yang diminta teksnya saja.',
    ],
  },
  kodeAwal: `// Satu pendengar untuk semua <button>. Isi #kotak dengan teks tombol yang ditekan.
// Soal menekan #biru sekali -> #kotak harus "Biru".

document.querySelectorAll("button").forEach(function (tombol) {
  tombol.addEventListener("click", function (e) {
`,
  solusiAcuan: `document.querySelectorAll("button").forEach(function (tombol) {
  tombol.addEventListener("click", function (e) {
    document.querySelector("#kotak").textContent = e.target.textContent
  })
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#kotak', harapan: { teks: 'Biru' } } as never,
  skor: skor(7, 8, 8, 7),
  xp: 42,
  petunjuk: [
    'Di dalam pendengar, `e.target` adalah tombol yang ditekan.',
    'Teksnya ada di `e.target.textContent`.',
    'Tulis ke `#kotak`, bukan ke tombolnya.',
  ],
  salahUmum: [
    '// Salah: menulis ke tombolnya sendiri, bukan ke #kotak.\ndocument.querySelectorAll("button").forEach(function (tombol) {\n  tombol.addEventListener("click", function (e) {\n    tombol.textContent = e.target.textContent\n  })\n})\n',
    '// Salah: menulis teks tombol MERAH, jadi hasilnya "Merah" walau #biru yang ditekan.\ndocument.querySelectorAll("button").forEach(function (tombol) {\n  tombol.addEventListener("click", function (e) {\n    document.querySelector("#kotak").textContent = "Merah"\n  })\n})\n',
    '// Salah: pendengar hanya dipasang pada tombol PERTAMA, jadi klik #biru diabaikan.\ndocument.querySelectorAll("button").forEach(function (tombol, i) {\n  if (i === 0) {\n    tombol.addEventListener("click", function (e) {\n      document.querySelector("#kotak").textContent = e.target.textContent\n    })\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Tombol biru ditekan; kotak membaca namanya langsung dari tombol.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BIRU' },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: WARNA,
    elemen: [
      { selektor: '#merah', keterangan: 'tombol pertama — tidak ditekan' },
      { selektor: '#biru', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#kotak', keterangan: 'harus berisi "Biru"' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#biru', jenis: 'click' }],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 9 — MENILAI JAWABAN & MENAMBAH BARIS (level 27-31)
// ---------------------------------------------------------------------------

level.push({
  nomor: 27,
  judul: 'Menilai jawaban yang benar',
  instruksi:
    'Kuis dengan kolom `#jawab` berisi "Jakarta" dan tombol `#periksa`. Saat tombol ditekan, tulis "Benar" ke `#hasil` kalau isinya "Jakarta", selain itu "Salah". Soal menekan `#periksa` sekali.',
  penjelasan: {
    konsep:
      'Menilai jawaban adalah validasi dengan aturan yang lebih sempit: bukan "tidak kosong", melainkan "sama dengan yang diharapkan". Perbandingan teks memakai `===`, dan teks yang dibandingkan harus ditulis persis — huruf besar-kecil dihitung.',
    fungsi:
      'Kuis, kunci jawaban, dan pemeriksaan konfirmasi kata sandi semuanya memakai pola ini. Umpan balik "Benar"/"Salah" adalah bentuk paling sederhana dari penilaian.',
    caraPakai:
      'Tulis `let isi = document.querySelector("#jawab").value`, lalu `if (isi === "Jakarta") { ... } else { ... }`.',
    contoh: {
      keterangan: 'Memeriksa jawaban ibu kota:',
      kode: 'document.querySelector("#cek").addEventListener("click", function () {\n  let jawab = document.querySelector("#kota").value\n  if (jawab === "Bandung") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})',
      hasil: '#hasil berisi "Benar" hanya bila jawabannya "Bandung"',
    },
    jebakan: [
      'Memakai `==` alih-alih `===`; di sini hasilnya sama, tetapi `===` lebih aman dan itu yang diajarkan.',
      'Menulis "Jakarta" pada jawaban yang seharusnya "Jakarta" tetapi dengan huruf kecil semua.',
      'Menilai `#hasil` alih-alih `#jawab`, sehingga aturannya menilai elemen yang salah.',
    ],
  },
  kodeAwal: `// #jawab berisi "Jakarta". Bandingkan dengan "Jakarta".
// Tulis "Benar" atau "Salah" ke #hasil. Soal menekan #periksa sekali.

document.querySelector("#periksa").addEventListener("click", function () {
  let isi = document.querySelector("#jawab").value
`,
  solusiAcuan: `document.querySelector("#periksa").addEventListener("click", function () {
  let isi = document.querySelector("#jawab").value
  if (isi === "Jakarta") {
    document.querySelector("#hasil").textContent = "Benar"
  } else {
    document.querySelector("#hasil").textContent = "Salah"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#hasil', harapan: { teks: 'Benar' } } as never,
  skor: skor(8, 8, 8, 7),
  xp: 42,
  petunjuk: [
    '`isi` berisi "Jakarta".',
    'Tulis `if (isi === "Jakarta")` lalu isi `#hasil` dengan "Benar".',
    'Cabang `else` menulis "Salah".',
  ],
  salahUmum: [
    '// Salah: aturannya dibalik, jawaban benar justru dinilai salah.\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#jawab").value\n  if (isi !== "Jakarta") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})\n',
    '// Salah: membandingkan dengan kota lain yang tidak ada di kolom.\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#jawab").value\n  if (isi === "Bandung") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})\n',
    '// Salah: membaca #hasil alih-alih #jawab, sehingga isinya selalu "-".\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#hasil").textContent\n  if (isi === "Jakarta") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Jawaban "Jakarta" dinilai benar dan papan mengumumkannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BENAR' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KUIS,
    elemen: [
      { selektor: '#jawab', keterangan: 'kolom jawaban — berisi "Jakarta"' },
      { selektor: '#periksa', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#hasil', keterangan: 'harus berisi "Benar"' },
    ],
    picu: [{ selektor: '#periksa', jenis: 'click' }],
  },
})

level.push({
  nomor: 28,
  judul: 'Menilai jawaban yang salah',
  instruksi:
    'Sekarang kolom `#jawab` berisi "Bandung" — jawaban yang salah. Aturannya tetap: benar hanya kalau isinya "Jakarta". Tulis "Benar" atau "Salah" ke `#hasil` sesuai aturan itu. Soal menekan `#periksa` sekali, jadi `#hasil` harus berisi "Salah".',
  penjelasan: {
    konsep:
      'Aturan yang sama harus menghasilkan penilaian berbeda untuk isian berbeda. Ini cara memastikan aturanmu benar-benar memeriksa, bukan hanya menulis "Benar" tanpa alasan.',
    fungsi:
      'Kalau kodemu selalu bilang "Benar", pemain yang menjawab ngawur pun lolos. Cabang "Salah" adalah bagian yang membuat penilaian punya arti.',
    caraPakai:
      'Kode tidak berubah dari level sebelumnya. Yang berubah hanya isi kolomnya — dan kodemu harus tetap menilai dengan benar.',
    contoh: {
      keterangan: 'Menilai jawaban yang tidak cocok:',
      kode: 'document.querySelector("#cek").addEventListener("click", function () {\n  let jawab = document.querySelector("#kota").value\n  if (jawab === "Bandung") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})',
      hasil: 'Isian "Surabaya" dinilai "Salah"',
    },
    jebakan: [
      'Menulis "Benar" tanpa memeriksa apa pun.',
      'Membalik `if`/`else` sehingga jawaban salah disebut benar.',
      'Membandingkan dengan "Bandung" — kota yang sedang ada di kolom — sehingga jawaban salah dinilai benar.',
    ],
  },
  kodeAwal: `// #jawab berisi "Bandung" (jawaban salah). Kunci tetap "Jakarta".
// Hasil yang diharapkan di #hasil: "Salah".

document.querySelector("#periksa").addEventListener("click", function () {
  let isi = document.querySelector("#jawab").value
`,
  solusiAcuan: `document.querySelector("#periksa").addEventListener("click", function () {
  let isi = document.querySelector("#jawab").value
  if (isi === "Jakarta") {
    document.querySelector("#hasil").textContent = "Benar"
  } else {
    document.querySelector("#hasil").textContent = "Salah"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#hasil', harapan: { teks: 'Salah' } } as never,
  skor: skor(8, 8, 9, 8),
  xp: 42,
  petunjuk: [
    '`isi` berisi "Bandung", sedangkan kuncinya "Jakarta".',
    'Jadi cabang `else` yang akan berjalan.',
    'Cabang `else` harus menulis "Salah" ke `#hasil`.',
  ],
  salahUmum: [
    '// Salah: membandingkan dengan isi kolom itu sendiri, jadi selalu "Benar".\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#jawab").value\n  if (isi === "Bandung") {\n    document.querySelector("#hasil").textContent = "Benar"\n  } else {\n    document.querySelector("#hasil").textContent = "Salah"\n  }\n})\n',
    '// Salah: tidak memeriksa apa pun, jadi jawaban salah pun "Benar".\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#jawab").value\n  document.querySelector("#hasil").textContent = "Benar"\n})\n',
    '// Salah: if/else dibalik, jawaban salah justru dinilai benar.\ndocument.querySelector("#periksa").addEventListener("click", function () {\n  let isi = document.querySelector("#jawab").value\n  if (isi === "Jakarta") {\n    document.querySelector("#hasil").textContent = "Salah"\n  } else {\n    document.querySelector("#hasil").textContent = "Benar"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Jawaban keliru ditolak; papan memberi tahu hasilnya salah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SALAH' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KUIS.replace('value="Jakarta"', 'value="Bandung"'),
    elemen: [
      { selektor: '#jawab', keterangan: 'kolom jawaban — berisi "Bandung"' },
      { selektor: '#periksa', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#hasil', keterangan: 'harus berisi "Salah"' },
    ],
    picu: [{ selektor: '#periksa', jenis: 'click' }],
  },
})

level.push({
  nomor: 29,
  judul: 'Menambah satu baris dari klik',
  instruksi:
    'Saat `#kopi` ditekan, tambahkan satu `<li>` berisi "Kopi" ke dalam `#daftar`, dan ubah `#status` menjadi "1 pesanan". Soal menekan `#kopi` sekali.',
  penjelasan: {
    konsep:
      'Menambah baris dari klik menggabungkan dua hal yang sudah dipelajari: kejadian dan pembuatan elemen. Yang perlu dijaga, elemen baru disisipkan ke WADAH yang benar (`#daftar`), dan teksnya sesuai pesanannya.',
    fungsi:
      'Ini pola keranjang belanja dan daftar pesanan: setiap klik menambah satu baris tanpa memuat ulang halaman. Setelah keranjang bisa bertambah, menghitung total dan menghapus baris tinggal ditambahkan.',
    caraPakai:
      'Tulis `let baru = document.createElement("li")`, `baru.textContent = "Kopi"`, lalu `document.querySelector("#daftar").appendChild(baru)`. Setelah itu ubah `#status`.',
    contoh: {
      keterangan: 'Menambahkan satu item dari klik:',
      kode: 'document.querySelector("#teh").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Teh"\n  document.querySelector("#daftar").appendChild(baru)\n})',
      hasil: 'Satu baris "Teh" muncul di daftar',
    },
    jebakan: [
      'Lupa `appendChild`, sehingga tidak ada baris yang muncul.',
      'Menyisipkan ke `#status` alih-alih ke `#daftar`.',
      'Mengisi `#status` tetapi lupa menambah barisnya, atau sebaliknya.',
    ],
  },
  kodeAwal: `// Klik #kopi: tambah <li>Kopi</li> ke #daftar, lalu #status = "1 pesanan".
// Soal menekan #kopi satu kali.

document.querySelector("#kopi").addEventListener("click", function () {
`,
  solusiAcuan: `document.querySelector("#kopi").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Kopi"
  document.querySelector("#daftar").appendChild(baru)
  document.querySelector("#status").textContent = "1 pesanan"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'Kopi' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '1 pesanan' } },
    ],
  } as never,
  skor: skor(8, 9, 9, 8),
  xp: 44,
  petunjuk: [
    'Buat `<li>` dengan `document.createElement("li")`.',
    'Isi teksnya "Kopi", lalu `document.querySelector("#daftar").appendChild(baru)`.',
    'Terakhir, ubah `#status` menjadi "1 pesanan".',
  ],
  salahUmum: [
    '// Salah: barisnya dibuat tetapi tidak disisipkan, jadi daftar tetap kosong.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#status").textContent = "1 pesanan"\n})\n',
    '// Salah: status tidak diubah.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n})\n',
    '// Salah: yang ditambahkan "Roti", bukan "Kopi".\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Roti"\n  document.querySelector("#daftar").appendChild(baru)\n  document.querySelector("#status").textContent = "1 pesanan"\n})\n',
  ],
  adegan: {
    pesan: 'Satu pesanan kopi masuk ke keranjang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '1' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KERANJANG,
    elemen: [
      { selektor: '#kopi', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#daftar', keterangan: 'wadah <ul> tempat baris pesanan masuk' },
      { selektor: '#status', keterangan: 'harus berisi "1 pesanan"' },
    ],
    picu: [{ selektor: '#kopi', jenis: 'click' }],
  },
})

level.push({
  nomor: 30,
  judul: 'Menghitung pesanan bertambah',
  instruksi:
    'Klik `#kopi` harus menambah satu baris "Kopi" DAN memperbarui `#status` menjadi `jumlah + " pesanan"` — dihitung dari banyak baris yang SUDAH ada di `#daftar`, bukan dari angka mati. Soal menekan `#kopi` dua kali, jadi `#status` harus berisi "2 pesanan".',
  penjelasan: {
    konsep:
      'Menghitung baris dilakukan dengan `querySelectorAll("#daftar li").length`. Angka itu dibaca SETELAH baris baru disisipkan, supaya hitungannya sudah termasuk baris terbaru.',
    fungsi:
      'Menghitung dari halaman (bukan dari variabel penghitung) membuat tampilan tidak mungkin berbeda dari isi daftar. Kalau ada baris yang dihapus di tempat lain, angkanya tetap benar tanpa kode tambahan.',
    caraPakai:
      'Sisipkan barisnya lebih dulu, lalu tulis `let banyak = document.querySelectorAll("#daftar li").length`, lalu `#status` = `banyak + " pesanan"`.',
    contoh: {
      keterangan: 'Menghitung item dari halaman:',
      kode: 'document.querySelector("#teh").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Teh"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelectorAll("#daftar li").length\n  document.querySelector("#status").textContent = banyak + " item"\n})',
      hasil: 'Jumlah pada #status selalu sama dengan banyak baris',
    },
    jebakan: [
      'Menghitung SEBELUM menyisipkan, sehingga angkanya selalu kurang satu.',
      'Menulis `"2 pesanan"` mati, yang lolos di sini tetapi salah untuk jumlah lain.',
      'Lupa `Number`/`length` lalu menyambung teks seperti `"0" + 1`.',
    ],
  },
  kodeAwal: `// Klik #kopi: tambah baris, lalu hitung panjang #daftar li -> #status.
// Soal menekan #kopi DUA kali -> #status harus "2 pesanan".

document.querySelector("#kopi").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Kopi"
  document.querySelector("#daftar").appendChild(baru)
`,
  solusiAcuan: `document.querySelector("#kopi").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Kopi"
  document.querySelector("#daftar").appendChild(baru)
  let banyak = document.querySelectorAll("#daftar li").length
  document.querySelector("#status").textContent = banyak + " pesanan"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '2 pesanan' } },
    ],
  } as never,
  skor: skor(9, 9, 9, 8),
  xp: 46,
  petunjuk: [
    'Barisnya sudah ditambahkan untukmu. Tinggal menghitung.',
    '`document.querySelectorAll("#daftar li").length` menghitung baris yang ada.',
    'Rangkai: `banyak + " pesanan"`.',
  ],
  salahUmum: [
    '// Salah: menghitung SEBELUM menyisipkan, jadi selalu kurang satu.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let banyak = document.querySelectorAll("#daftar li").length\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\n',
    '// Salah: statusnya tidak pernah diperbarui.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n})\n',
    '// Salah: memakai satu baris saja (querySelector), jadi angkanya selalu 1.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelector("#daftar li").textContent\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\n',
  ],
  adegan: {
    pesan: 'Pesanan kedua masuk, dan papan menghitung ulang dari daftar.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '2' },
      { jenis: 'lebah', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KERANJANG,
    elemen: [
      { selektor: '#kopi', keterangan: 'ditekan DUA KALI oleh soal' },
      { selektor: '#daftar', keterangan: 'wadah <ul>' },
      { selektor: '#status', keterangan: 'harus berisi "2 pesanan"' },
    ],
    picu: [
      { selektor: '#kopi', jenis: 'click' },
      { selektor: '#kopi', jenis: 'click' },
    ],
  },
})

level.push({
  nomor: 31,
  judul: 'Dua tombol menu, keranjang bertambah',
  instruksi:
    '`#kopi` menambah baris "Kopi", `#roti` menambah baris "Roti". Keduanya juga memperbarui `#status` dengan jumlah pesanan terbaru. Soal menekan `#kopi` sekali lalu `#roti` sekali, jadi `#daftar` berisi 2 baris dan `#status` berisi "2 pesanan".',
  penjelasan: {
    konsep:
      'Dua pendengar terpisah boleh memakai cara hitung yang SAMA. Yang berbeda hanya teks baris yang ditambahkan. Menyalin empat baris yang sama dua kali memang berulang, tetapi lebih jelas daripada satu fungsi yang harus menebak menu mana yang ditekan.',
    fungsi:
      'Di menu sungguhan, setiap tombol membawa data pesanannya sendiri. Di sini teksnya ditulis langsung karena menunya hanya dua. Saat menunya banyak, polanya beralih ke `e.target.textContent` seperti level 26.',
    caraPakai:
      'Tulis dua blok pendengar. Di masing-masing: buat `<li>`, isi teks menunya, sisipkan ke `#daftar`, lalu hitung `querySelectorAll("#daftar li").length` dan tulis ke `#status`.',
    contoh: {
      keterangan: 'Dua menu menambah ke satu keranjang:',
      kode: 'document.querySelector("#teh").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Teh"\n  document.querySelector("#daftar").appendChild(baru)\n})\ndocument.querySelector("#kue").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kue"\n  document.querySelector("#daftar").appendChild(baru)\n})',
      hasil: 'Kedua menu menambah barisnya masing-masing',
    },
    jebakan: [
      'Memasang kedua pendengar pada `#kopi`, sehingga `#roti` tidak menambah apa pun.',
      'Menghitung dari variabel `let banyak = 0` yang tidak pernah ditambah.',
      'Lupa memperbarui `#status` di salah satu pendengar.',
    ],
  },
  kodeAwal: `// Dua pendengar: #kopi -> "Kopi", #roti -> "Roti". Keduanya memperbarui #status.
// Soal menekan #kopi lalu #roti. Hasil: 2 baris, #status = "2 pesanan".

document.querySelector("#kopi").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Kopi"
  document.querySelector("#daftar").appendChild(baru)
  let banyak = document.querySelectorAll("#daftar li").length
  document.querySelector("#status").textContent = banyak + " pesanan"
})
`,
  solusiAcuan: `document.querySelector("#kopi").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Kopi"
  document.querySelector("#daftar").appendChild(baru)
  let banyak = document.querySelectorAll("#daftar li").length
  document.querySelector("#status").textContent = banyak + " pesanan"
})
document.querySelector("#roti").addEventListener("click", function () {
  let baru = document.createElement("li")
  baru.textContent = "Roti"
  document.querySelector("#daftar").appendChild(baru)
  let banyak = document.querySelectorAll("#daftar li").length
  document.querySelector("#status").textContent = banyak + " pesanan"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'KopiRoti' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '2 pesanan' } },
    ],
  } as never,
  skor: skor(9, 9, 10, 9),
  xp: 46,
  petunjuk: [
    'Blok `#kopi` sudah lengkap. Salin polanya untuk `#roti`.',
    'Di blok `#roti`, teks barisnya "Roti".',
    'Hitung ulang dari `#daftar li` sesudah menyisipkan, jangan pakai angka mati.',
  ],
  salahUmum: [
    '// Salah: #roti tidak punya pendengar, jadi hanya ada 1 baris dan status "1 pesanan".\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelectorAll("#daftar li").length\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\n',
    '// Salah: pendengar #roti lupa memperbarui #status, jadi tertinggal "1 pesanan".\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelectorAll("#daftar li").length\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\ndocument.querySelector("#roti").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Roti"\n  document.querySelector("#daftar").appendChild(baru)\n})\n',
    '// Salah: #roti menambahkan baris "Kopi" juga, jadi isi daftarnya salah.\ndocument.querySelector("#kopi").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelectorAll("#daftar li").length\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\ndocument.querySelector("#roti").addEventListener("click", function () {\n  let baru = document.createElement("li")\n  baru.textContent = "Kopi"\n  document.querySelector("#daftar").appendChild(baru)\n  let banyak = document.querySelectorAll("#daftar li").length\n  document.querySelector("#status").textContent = banyak + " pesanan"\n})\n',
  ],
  adegan: {
    pesan: 'Kopi lalu roti: dua baris di keranjang, papan menghitung dua.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: '2' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KERANJANG,
    elemen: [
      { selektor: '#kopi', keterangan: 'ditekan PERTAMA oleh soal' },
      { selektor: '#roti', keterangan: 'ditekan KEDUA oleh soal' },
      { selektor: '#daftar', keterangan: 'wadah <ul>' },
      { selektor: '#status', keterangan: 'harus berisi "2 pesanan"' },
    ],
    picu: [
      { selektor: '#kopi', jenis: 'click' },
      { selektor: '#roti', jenis: 'click' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 10 — BEBERAPA KEJADIAN & UJIAN (level 32-35)
// ---------------------------------------------------------------------------

level.push({
  nomor: 32,
  judul: 'Dua kejadian berbeda pada satu kolom',
  instruksi:
    'Kolom `#suhu` berisi "32". Pasang pendengar `"input"` yang mengubah `#status` menjadi "Sedang diukur", dan pendengar `"submit"` pada `#form` yang mengubah `#catatan` menjadi `"Suhu tersimpan: " + isi`. Soal memicu `input` pada `#suhu`, lalu mengirim `#form`. Hasil: `#status` = "Sedang diukur", `#catatan` = "Suhu tersimpan: 32".',
  penjelasan: {
    konsep:
      'Satu formulir bisa punya beberapa kejadian dengan tugas berbeda: `input` saat isinya berubah, `submit` saat dikirim. Keduanya pendengar terpisah pada elemen yang berbeda — `input` pada kolomnya, `submit` pada formulirnya.',
    fungsi:
      'Inilah bentuk formulir sungguhan: umpan balik sambil mengetik, lalu pemrosesan saat dikirim. Memisahkan keduanya membuat tiap tahap bisa diuji sendiri.',
    caraPakai:
      'Dua blok: `document.querySelector("#suhu").addEventListener("input", ...)` dan `document.querySelector("#form").addEventListener("submit", ...)`. Keduanya membaca `#suhu.value` bila perlu.',
    contoh: {
      keterangan: 'Menandai "sedang mengetik" lalu "tersimpan":',
      kode: 'document.querySelector("#catatan").addEventListener("input", function () {\n  document.querySelector("#tanda").textContent = "mengetik..."\n})\ndocument.querySelector("#form").addEventListener("submit", function () {\n  document.querySelector("#tanda").textContent = "tersimpan"\n})',
      hasil: 'Tanda berubah saat mengetik, lalu saat formulir dikirim',
    },
    jebakan: [
      'Memasang `"submit"` pada `#suhu` — kolom tidak pernah mengirim formulir.',
      'Memasang `"input"` pada `#form` — formulir tidak memicu `input`.',
      'Menukar isi kedua pesan sehingga keduanya tertukar.',
    ],
  },
  kodeAwal: `// Dua pendengar: "input" pada #suhu, "submit" pada #form.
// Soal: picu input di #suhu, lalu submit di #form.

document.querySelector("#suhu").addEventListener("input", function () {
  document.querySelector("#status").textContent = "Sedang diukur"
})
`,
  solusiAcuan: `document.querySelector("#suhu").addEventListener("input", function () {
  document.querySelector("#status").textContent = "Sedang diukur"
})
document.querySelector("#form").addEventListener("submit", function () {
  let isi = document.querySelector("#suhu").value
  document.querySelector("#catatan").textContent = "Suhu tersimpan: " + isi
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Sedang diukur' } },
      { tipe: 'dom', selektor: '#catatan', harapan: { teks: 'Suhu tersimpan: 32' } },
    ],
  } as never,
  skor: skor(10, 10, 10, 9),
  xp: 48,
  petunjuk: [
    'Pendengar `input` sudah selesai. Tambah pendengar `submit` pada `#form`.',
    'Di dalamnya baca `#suhu.value` (isinya "32").',
    'Tulis `"Suhu tersimpan: " + isi` ke `#catatan`.',
  ],
  salahUmum: [
    '// Salah: pendengar submit dipasang pada #suhu, sehingga tidak pernah berjalan.\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  document.querySelector("#status").textContent = "Sedang diukur"\n})\ndocument.querySelector("#suhu").addEventListener("submit", function () {\n  let isi = document.querySelector("#suhu").value\n  document.querySelector("#catatan").textContent = "Suhu tersimpan: " + isi\n})\n',
    '// Salah: hanya pendengar input yang ada, catatan tidak pernah diisi.\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  document.querySelector("#status").textContent = "Sedang diukur"\n})\n',
    '// Salah: pesan catatan tanpa spasi sesudah titik dua.\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  document.querySelector("#status").textContent = "Sedang diukur"\n})\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let isi = document.querySelector("#suhu").value\n  document.querySelector("#catatan").textContent = "Suhu tersimpan:" + isi\n})\n',
  ],
  adegan: {
    pesan: 'Suhu diukur sambil diketik, lalu tersimpan saat formulir dikirim.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: '32' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: SUHU,
    elemen: [
      { selektor: '#suhu', keterangan: 'kolom yang memicu "input" — berisi "32"' },
      { selektor: '#form', keterangan: 'formulir yang memicu "submit"' },
      { selektor: '#status', keterangan: 'harus berisi "Sedang diukur"' },
      { selektor: '#catatan', keterangan: 'harus berisi "Suhu tersimpan: 32"' },
    ],
    picu: [
      { selektor: '#suhu', jenis: 'input' },
      { selektor: '#form', jenis: 'submit' },
    ],
  },
})

level.push({
  nomor: 33,
  judul: 'Memberi peringatan saat suhu tinggi',
  instruksi:
    'Kolom `#suhu` berisi "38". Pasang pendengar `"input"` yang memeriksa `Number(...)`: kalau lebih dari 35, tulis "Panas!" ke `#catatan`; kalau tidak, tulis "Normal". Soal memicu `input` pada `#suhu` sekali, jadi `#catatan` harus berisi "Panas!".',
  penjelasan: {
    konsep:
      'Perbandingan angka memakai `>`, `<`, `>=`, `<=`. Yang dibandingkan harus ANGKA, jadi isi kolom diubah dulu dengan `Number(...)` — membandingkan teks `"38" > 35` kebetulan benar, tetapi `"9" > 35` juga akan dianggap benar karena dibandingkan sebagai teks.',
    fungsi:
      'Peringatan berbasis nilai adalah inti pemantauan: suhu, stok menipis, saldo rendah. Semuanya memakai pola yang sama — ubah ke angka, bandingkan dengan batas, tulis pesan.',
    caraPakai:
      'Tulis `let angka = Number(document.querySelector("#suhu").value)`, lalu `if (angka > 35) { ... } else { ... }`.',
    contoh: {
      keterangan: 'Peringatan stok menipis:',
      kode: 'document.querySelector("#stok").addEventListener("input", function () {\n  let sisa = Number(document.querySelector("#stok").value)\n  if (sisa < 5) {\n    document.querySelector("#pesan").textContent = "Stok menipis"\n  } else {\n    document.querySelector("#pesan").textContent = "Stok aman"\n  }\n})',
      hasil: '#pesan memperingatkan bila stok kurang dari 5',
    },
    jebakan: [
      'Membalik tanda: `angka < 35` sehingga suhu tinggi justru disebut normal.',
      'Memakai `=` alih-alih `>`.',
      'Membandingkan dengan 38 (isi kolom itu sendiri) sehingga selalu "Panas!".',
    ],
  },
  kodeAwal: `// #suhu berisi "38". Batasnya 35: di atas 35 -> "Panas!", selain itu "Normal".
// Soal memicu "input" pada #suhu sekali.

document.querySelector("#suhu").addEventListener("input", function () {
  let angka = Number(document.querySelector("#suhu").value)
`,
  solusiAcuan: `document.querySelector("#suhu").addEventListener("input", function () {
  let angka = Number(document.querySelector("#suhu").value)
  if (angka > 35) {
    document.querySelector("#catatan").textContent = "Panas!"
  } else {
    document.querySelector("#catatan").textContent = "Normal"
  }
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#catatan', harapan: { teks: 'Panas!' } } as never,
  skor: skor(10, 10, 11, 10),
  xp: 48,
  petunjuk: [
    '`angka` bernilai 38, batasnya 35.',
    'Tulis `if (angka > 35)` untuk cabang peringatan.',
    'Cabang itu menulis "Panas!" ke `#catatan`.',
  ],
  salahUmum: [
    '// Salah: tandanya dibalik, jadi 38 disebut "Normal".\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  let angka = Number(document.querySelector("#suhu").value)\n  if (angka < 35) {\n    document.querySelector("#catatan").textContent = "Panas!"\n  } else {\n    document.querySelector("#catatan").textContent = "Normal"\n  }\n})\n',
    '// Salah: tidak memeriksa apa pun, jadi selalu "Normal".\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  let angka = Number(document.querySelector("#suhu").value)\n  document.querySelector("#catatan").textContent = "Normal"\n})\n',
    '// Salah: batasnya 40, jadi 38 dianggap normal.\ndocument.querySelector("#suhu").addEventListener("input", function () {\n  let angka = Number(document.querySelector("#suhu").value)\n  if (angka > 40) {\n    document.querySelector("#catatan").textContent = "Panas!"\n  } else {\n    document.querySelector("#catatan").textContent = "Normal"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Suhu 38 derajat melewati batas, dan papan memperingatkan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'PANAS' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: SUHU.replace('value="32"', 'value="38"'),
    elemen: [
      { selektor: '#suhu', keterangan: 'kolom yang memicu "input" — berisi "38"' },
      { selektor: '#form', keterangan: 'formulir — tidak dipicu kali ini' },
      { selektor: '#catatan', keterangan: 'harus berisi "Panas!"' },
      { selektor: '#status', keterangan: 'tidak perlu diubah' },
    ],
    picu: [{ selektor: '#suhu', jenis: 'input' }],
  },
})

level.push({
  nomor: 34,
  judul: 'Ujian: kasir yang menambah dan memvalidasi',
  instruksi:
    'Saat `#tambah` ditekan: kalau `#barang.value` kosong, tulis "Barang wajib diisi" ke `#pesan`; kalau berisi, tambahkan `<li>` berisi isi kolom itu ke `#struk` dan tulis "Barang ditambahkan" ke `#pesan`. Kolom `#barang` berisi "Sabun". Soal menekan `#tambah` sekali.',
  penjelasan: {
    konsep:
      'Ujian ini menggabungkan semuanya: kejadian klik, membaca `.value`, validasi kosong, dan membuat elemen baru. Urutan kerjanya penting — periksa dulu, baru bertindak, jangan sebaliknya.',
    fungsi:
      'Inilah bentuk nyata sebuah kasir: menolak isian kosong, lalu menambah baris ke struk. Hampir semua formulir bekerja dengan pola periksa-lalu-tindak ini.',
    caraPakai:
      'Di dalam pendengar: `let isi = ...value`, `if (isi === "") { ...pesan tolak... } else { ...buat <li>, isi, appendChild, tulis pesan... }`.',
    contoh: {
      keterangan: 'Validasi lalu menambah ke daftar:',
      kode: 'document.querySelector("#simpan").addEventListener("click", function () {\n  let isi = document.querySelector("#catatan").value\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Catatan kosong"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = isi\n    document.querySelector("#daftar").appendChild(baru)\n    document.querySelector("#pesan").textContent = "Tersimpan"\n  }\n})',
      hasil: 'Isian kosong ditolak; isian sah menambah satu baris',
    },
    jebakan: [
      'Menambah baris LEBIH DULU, lalu memeriksa kosong — barang kosong sudah terlanjur masuk.',
      'Memakai `.textContent` pada `#barang`, sehingga isinya selalu kosong dan semuanya ditolak.',
      'Lupa `appendChild`, sehingga pesannya benar tetapi struknya kosong.',
    ],
  },
  kodeAwal: `// UJIAN 1. Klik #tambah: validasi #barang, lalu tambah ke #struk.
// #barang berisi "Sabun". Soal menekan #tambah sekali.

document.querySelector("#tambah").addEventListener("click", function () {
  let isi = document.querySelector("#barang").value
`,
  solusiAcuan: `document.querySelector("#tambah").addEventListener("click", function () {
  let isi = document.querySelector("#barang").value
  if (isi === "") {
    document.querySelector("#pesan").textContent = "Barang wajib diisi"
  } else {
    let baru = document.createElement("li")
    baru.textContent = isi
    document.querySelector("#struk").appendChild(baru)
    document.querySelector("#pesan").textContent = "Barang ditambahkan"
  }
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#struk', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#struk', harapan: { teks: 'Sabun' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Barang ditambahkan' } },
    ],
  } as never,
  skor: skor(11, 11, 11, 10),
  xp: 50,
  petunjuk: [
    'Periksa dulu: `if (isi === "")` untuk cabang tolak.',
    'Cabang `else` membuat `<li>`, mengisinya dengan `isi`, lalu menyisipkan ke `#struk`.',
    'Terakhir tulis "Barang ditambahkan" ke `#pesan` — di dalam cabang `else`.',
  ],
  salahUmum: [
    '// Salah: tidak memvalidasi, jadi isian kosong juga masuk (dan di sini pesannya tertukar).\ndocument.querySelector("#tambah").addEventListener("click", function () {\n  let isi = document.querySelector("#barang").value\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Barang ditambahkan"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = isi\n    document.querySelector("#struk").appendChild(baru)\n    document.querySelector("#pesan").textContent = "Barang wajib diisi"\n  }\n})\n',
    '// Salah: pesannya benar tetapi barisnya tidak pernah disisipkan.\ndocument.querySelector("#tambah").addEventListener("click", function () {\n  let isi = document.querySelector("#barang").value\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Barang wajib diisi"\n  } else {\n    document.querySelector("#pesan").textContent = "Barang ditambahkan"\n  }\n})\n',
    '// Salah: memakai .textContent pada kolom, sehingga isinya kosong dan semuanya ditolak.\ndocument.querySelector("#tambah").addEventListener("click", function () {\n  let isi = document.querySelector("#barang").textContent\n  if (isi === "") {\n    document.querySelector("#pesan").textContent = "Barang wajib diisi"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = isi\n    document.querySelector("#struk").appendChild(baru)\n    document.querySelector("#pesan").textContent = "Barang ditambahkan"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Kasir menerima sabun: satu baris struk dan pesan berhasil.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SABUN' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: TOKO,
    elemen: [
      { selektor: '#tambah', keterangan: 'tombol yang DITEKAN soal' },
      { selektor: '#barang', keterangan: 'kolom isian — berisi "Sabun"' },
      { selektor: '#struk', keterangan: 'wadah daftar belanja' },
      { selektor: '#pesan', keterangan: 'harus berisi "Barang ditambahkan"' },
    ],
    picu: [{ selektor: '#tambah', jenis: 'click' }],
  },
})

level.push({
  nomor: 35,
  judul: 'Ujian akhir: peminjaman buku',
  instruksi:
    'Saat formulir `#form` dikirim: kalau `#judul-buku.value` kosong, tulis "Judul wajib diisi" ke `#pesan`; kalau berisi, tambahkan `<li>` berisi judul itu ke `#daftar`, ubah `#status` menjadi "Buku dipinjam", dan tulis "Berhasil" ke `#pesan`. Kolom berisi "Bumi Manusia". Soal mengirim formulir sekali.',
  penjelasan: {
    konsep:
      'Ujian ini memakai kejadian `submit` (bukan klik), karena peminjaman adalah formulir. Semua yang dipelajari di M5 dipakai bersamaan: mendengarkan kejadian yang tepat, membaca `.value`, memvalidasi, membuat elemen, dan memperbarui beberapa tempat.',
    fungsi:
      'Peminjaman perpustakaan, pendaftaran acara, dan pemesanan tiket semuanya berbentuk begini: satu formulir, satu validasi, satu baris baru di daftar, dan satu pesan hasil.',
    caraPakai:
      'Pasang pendengar `"submit"` pada `#form`. Periksa `.value` si `#judul-buku`. Di cabang terima: `createElement("li")`, isi dengan judul, `appendChild` ke `#daftar`, lalu tulis `#status` dan `#pesan`.',
    contoh: {
      keterangan: 'Menambah anggota baru ke daftar hadir:',
      kode: 'document.querySelector("#form").addEventListener("submit", function () {\n  let nama = document.querySelector("#anggota").value\n  if (nama === "") {\n    document.querySelector("#pesan").textContent = "Nama wajib diisi"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = nama\n    document.querySelector("#hadir").appendChild(baru)\n    document.querySelector("#pesan").textContent = "Tercatat"\n  }\n})',
      hasil: 'Nama kosong ditolak; nama sah masuk ke daftar hadir',
    },
    jebakan: [
      'Memasang pendengar `"click"` pada formulir padahal soal memicu `"submit"`.',
      'Menulis `#pesan` "Berhasil" di luar cabang `else`, sehingga isian kosong pun berhasil.',
      'Lupa mengubah `#status` menjadi "Buku dipinjam".',
    ],
  },
  kodeAwal: `// UJIAN AKHIR. Kejadian "submit" pada #form.
// #judul-buku berisi "Bumi Manusia". Soal mengirim formulir sekali.

document.querySelector("#form").addEventListener("submit", function () {
  let judul = document.querySelector("#judul-buku").value
`,
  solusiAcuan: `document.querySelector("#form").addEventListener("submit", function () {
  let judul = document.querySelector("#judul-buku").value
  if (judul === "") {
    document.querySelector("#pesan").textContent = "Judul wajib diisi"
  } else {
    let baru = document.createElement("li")
    baru.textContent = judul
    document.querySelector("#daftar").appendChild(baru)
    document.querySelector("#status").textContent = "Buku dipinjam"
    document.querySelector("#pesan").textContent = "Berhasil"
  }
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'Bumi Manusia' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Buku dipinjam' } },
      { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Berhasil' } },
    ],
  } as never,
  skor: skor(12, 12, 12, 12),
  xp: 55,
  petunjuk: [],
  salahUmum: [
    '// Salah: pendengar dipasang untuk "click" padahal soal memicu "submit".\ndocument.querySelector("#form").addEventListener("click", function () {\n  let judul = document.querySelector("#judul-buku").value\n  if (judul === "") {\n    document.querySelector("#pesan").textContent = "Judul wajib diisi"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = judul\n    document.querySelector("#daftar").appendChild(baru)\n    document.querySelector("#status").textContent = "Buku dipinjam"\n    document.querySelector("#pesan").textContent = "Berhasil"\n  }\n})\n',
    '// Salah: #status tidak pernah diubah menjadi "Buku dipinjam".\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let judul = document.querySelector("#judul-buku").value\n  if (judul === "") {\n    document.querySelector("#pesan").textContent = "Judul wajib diisi"\n  } else {\n    let baru = document.createElement("li")\n    baru.textContent = judul\n    document.querySelector("#daftar").appendChild(baru)\n    document.querySelector("#pesan").textContent = "Berhasil"\n  }\n})\n',
    '// Salah: baris baru tidak pernah disisipkan, jadi daftar tetap kosong.\ndocument.querySelector("#form").addEventListener("submit", function () {\n  let judul = document.querySelector("#judul-buku").value\n  if (judul === "") {\n    document.querySelector("#pesan").textContent = "Judul wajib diisi"\n  } else {\n    document.querySelector("#status").textContent = "Buku dipinjam"\n    document.querySelector("#pesan").textContent = "Berhasil"\n  }\n})\n',
  ],
  adegan: {
    pesan: 'Buku terakhir dipinjam: daftar bertambah, papan berubah, pesan berhasil.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'DIPINJAM' },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUS,
    elemen: [
      { selektor: '#form', keterangan: 'formulir yang MENGIRIM kejadian submit' },
      { selektor: '#judul-buku', keterangan: 'kolom judul — berisi "Bumi Manusia"' },
      { selektor: '#daftar', keterangan: 'wadah daftar peminjaman' },
      { selektor: '#status', keterangan: 'harus berisi "Buku dipinjam"' },
      { selektor: '#pesan', keterangan: 'harus berisi "Berhasil"' },
    ],
    picu: [{ selektor: '#form', jenis: 'submit' }],
  },
})

// ---------------------------------------------------------------------------
// EXPORT — diletakkan di AKHIR berkas supaya seluruh `level.push` sudah jalan.
// ---------------------------------------------------------------------------

export const M5: MateriKonten = {
  kode: 'M5',
  tingkatan: 2,
  urutan: 5,
  nama: 'Event',
  tujuan: 'Merespons klik, ketikan, dan formulir - termasuk memvalidasi isian pemain.',
  tahap: [
    'Klik dasar: addEventListener',
    'Klik berulang & menghitung',
    'Beberapa tombol, satu kejadian',
    'Ketikan & nilai kolom',
    'Validasi formulir',
    'Submit yang menghitung',
    'Klik yang mengubah daftar',
    'Beberapa pendengar & melepasnya',
    'Menilai jawaban & menambah baris',
    'Beberapa kejadian & ujian',
  ],
  level,
}

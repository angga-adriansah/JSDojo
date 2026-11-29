/**
 * M4 — DOM: MEMBUAT & MENGHAPUS. 25 level, 8 tahap. Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Membuat elemen baru, menyisipkannya ke halaman, dan menghapus yang tidak
 *    perlu."
 *
 * ==================================================================
 * BEDA DARI M3 — DI SINI HALAMANNYA BERUBAH JUMLAH ISINYA
 * ==================================================================
 *
 *   M3 : elemennya SUDAH ADA. Pemain memilihnya lalu mengubah teks/gaya/kelas.
 *   M4 : elemennya BELUM ADA. Pemain MEMBUATNYA, MENYISIPKANNYA, dan
 *        MENGHAPUSNYA. Jumlah isi halaman berubah.
 *
 * Perbedaan itu penting untuk cara memeriksa. Di M3 hampir semua soal bisa
 * diperiksa dengan "teks elemen X sekarang begini". Di M4 banyak soal harus
 * diperiksa dengan "berapa banyak elemen yang cocok", dan untuk soal MENGHAPUS
 * dengan "elemen ini sudah tidak ada lagi".
 *
 * ==================================================================
 * KUNCI `ada` — TANPA INI SETENGAH MATERI INI MUSTAHIL DISELESAIKAN
 * ==================================================================
 *
 * TERUKUR di `scripts/_cek-api-m4.ts`: mengharapkan `jumlah: 0` SELALU gagal.
 * `periksaDom` menolak lebih dulu dengan "Elemen … tidak ada di halaman hasil"
 * karena nol cocok berarti tidak ada elemen pertama untuk dibaca `jumlah`-nya.
 *
 * Akibatnya, level "hapus ketiga baris" akan menolak jawaban yang BENAR. Itu
 * jenis cacat paling mahal: pemain menulis kode yang benar dan disalahkan.
 *
 * Obatnya kunci `ada`:
 *   `ada: 0`  → selektor TIDAK BOLEH cocok dengan apa pun
 *   `ada: 1`  → selektor HARUS cocok dengan sesuatu
 *
 * Karena itu setiap level yang memerintahkan MENGHAPUS memakai `ada: 0`, dan
 * setiap level yang memerintahkan MEMBUAT sesuatu yang belum ada memakai
 * `ada: 1` atau `jumlah`.
 *
 * ==================================================================
 * PERMINTAAN PEMILIK YANG MENGATUR SELURUH BERKAS INI
 * ==================================================================
 *
 *   "jika dom USER pasti butuh html dan element yang mau di manipulasi kan,
 *    khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa yang
 *    harus dimanipulasinya."
 *
 * Setiap level punya `panggung`:
 *   - `html`   — halaman yang dilihat dan diubah pemain
 *   - `elemen` — daftar elemen penting beserta selektornya, ditampilkan sebagai
 *                panel "Elemen di halaman"
 *
 * Di M4 panel itu juga menyebut WADAH-nya (`#daftar-belanja`, `#keranjang`),
 * karena pemain perlu tahu ke mana elemen barunya disisipkan — itu justru inti
 * materinya.
 *
 * ==================================================================
 * "JANGAN TEMPLATETAN" — 16 HALAMAN UNTUK 25 LEVEL
 * ==================================================================
 *
 * Tiap tahap punya halaman sendiri yang NYAMBUNG dengan soalnya, bukan satu
 * halaman dipakai ulang:
 *
 *   1–3   daftar belanja     (membuat & menyisipkan)
 *   4–6   papan pengumuman   (membuat elemen berkelas & bergaya)
 *   7–9   menu warung        (insertBefore: menyisipkan di posisi)
 *   10–12 kotak komentar     (menghapus satu per satu)
 *   13–15 rak gudang         (menghapus banyak / mengosongkan)
 *   16–18 jadwal piket       (membuat + menghapus dalam satu soal)
 *   19–21 keranjang buah     (membuat dari data: bentuk forEach)
 *   22–23 buku tamu          (menyusun beberapa baris sekaligus)
 *   24–25 ujian              (2 halaman terakhir)
 *
 * ==================================================================
 * SETIAP API DIBUKTIKAN SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `scripts/_cek-api-m4.ts` menjalankan 20 bentuk perintah + 4 kontrol negatif
 * lewat jalur pemeriksa yang SAMA dengan tes (`jalankanPemeriksa`): 24/24 lulus.
 * Yang dibuktikan: `createElement` + `appendChild` + `textContent`,
 * `classList.add` dan `setAttribute` pada elemen baru, `style` pada elemen baru,
 * `insertBefore` (termasuk acuan `null`), `removeChild`, `el.remove()`,
 * `innerHTML = ""`, membuat banyak elemen dengan `forEach` beserta urutannya,
 * dan `appendChild` yang MEMINDAHKAN elemen lama alih-alih menggandakannya.
 *
 * Pelajaran dari M3: level yang mengajarkan API yang belum diuji bisa lolos di
 * tes Node lalu GAGAL di layar pemain. Karena itu skrip ini ada lebih dulu.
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
 * `tests/panggung-semua-materi.test.ts` menjaga seluruh aturan itu.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/**
 * Skor tiap langkah: `[langkah, bantuan, konsep, kebebasan]`.
 *
 * Artinya sama dengan M1–M3 supaya satu di seluruh aplikasi. Nilainya NAIK
 * MONOTON sepanjang materi (§8-3) dan level ujian selalu tertinggi.
 */
function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

// ---------------------------------------------------------------------------
// HALAMAN — satu per tahap, semuanya berbeda
// ---------------------------------------------------------------------------

/**
 * HALAMAN TAHAP 1 (level 1–3) — DAFTAR BELANJA.
 *
 * Wadah kosong dengan satu baris contoh. Soal tahap 1 adalah "buat elemen lalu
 * sisipkan", dan halaman ini memberi wadah yang jelas (`#daftar-belanja`) plus
 * satu baris yang tidak boleh disentuh — supaya `appendChild` (menambah di
 * belakang) bisa dibedakan dari `insertBefore` (menyisipkan di depan) di tahap
 * berikutnya.
 */
const BELANJA = `<header id="kepala">
  <h1 id="judul">Daftar Belanja</h1>
  <p id="catatan">Sabtu pagi</p>
</header>
<section id="isi">
  <h2 id="judul-daftar">Yang perlu dibeli</h2>
  <ul id="daftar-belanja">
    <li class="belanja" id="baris-1">Beras</li>
    <li class="belanja" id="baris-2">Gula</li>
  </ul>
</section>
<p id="status">2 barang</p>
<button id="tambah">Tambah barang</button>`

/**
 * HALAMAN TAHAP 2 (level 4–6) — PAPAN PENGUMUMAN.
 *
 * Soal tahap 2 menuntut elemen baru diberi KELAS dan GAYA, bukan hanya teks.
 * Halamannya berupa papan dengan beberapa kartu pengumuman supaya "hias kartu
 * baru" punya rujukan visual: kartu lama sudah berkelas `kartu`, kartu baru
 * harus menyusul.
 */
const PENGUMUMAN = `<header id="kepala">
  <h1 id="judul">Papan Pengumuman</h1>
  <p id="catatan">RT 04 / RW 02</p>
</header>
<section id="papan">
  <h2 id="judul-papan">Pengumuman terbaru</h2>
  <div id="daftar-kartu">
    <div class="kartu" id="kartu-1">Kerja bakti Minggu pagi</div>
    <div class="kartu" id="kartu-2">Iuran bulan ini sudah dibuka</div>
  </div>
</section>
<p id="status">2 pengumuman</p>
<button id="tempel">Tempel pengumuman</button>`

/**
 * HALAMAN TAHAP 3 (level 7–9) — MENU WARUNG.
 *
 * Soal tahap 3 adalah `insertBefore`: menyisipkan DI POSISI tertentu. Halaman
 * ini sengaja berupa menu berurutan dengan harga menaik, karena urutan itulah
 * yang membuat "sisipkan sebelum baris ke-2" punya arti yang bisa dilihat.
 */
const MENU = `<header id="kepala">
  <h1 id="judul">Menu Warung Sore</h1>
  <p id="catatan">Semua harga sudah termasuk pajak</p>
</header>
<section id="bagian-menu">
  <h2 id="judul-menu">Minuman</h2>
  <ul id="daftar-menu"><li class="menu" id="menu-1">Teh manis - 4000</li><li class="menu" id="menu-2">Es jeruk - 6000</li><li class="menu" id="menu-3">Kopi susu - 8000</li></ul>
</section>
<p id="status">3 menu</p>
<button id="pesan">Pesan</button>`

/**
 * HALAMAN TAHAP 4 (level 10–12) — KOTAK KOMENTAR.
 *
 * Soal tahap 4 adalah MENGHAPUS satu per satu. Halaman ini punya komentar
 * dengan id unik per baris, karena menghapus "yang kedua" harus bisa
 * dibuktikan tanpa menyentuh "yang pertama".
 */
const KOMENTAR = `<header id="kepala">
  <h1 id="judul">Kotak Komentar</h1>
  <p id="catatan">4 komentar masuk</p>
</header>
<section id="isi">
  <h2 id="judul-komentar">Diskusi</h2>
  <ul id="daftar-komentar">
    <li class="komentar" id="komentar-1">Bagus sekali</li>
    <li class="komentar" id="komentar-2">Belum saya coba</li>
    <li class="komentar" id="komentar-3">Ada yang bermasalah</li>
  </ul>
</section>
<p id="status">Menunggu moderator</p>
<button id="hapus">Hapus</button>`

/**
 * HALAMAN TAHAP 5 (level 13–15) — RAK GUDANG.
 *
 * Soal tahap 5 adalah menghapus BANYAK baris sekaligus, atau mengosongkan
 * wadah. Halaman ini punya papan stok yang kosong dan rak berisi, sehingga
 * "rak jadi kosong, papannya tetap" punya wujud yang jelas.
 */
const GUDANG = `<header id="kepala">
  <h1 id="judul">Rak Gudang</h1>
  <p id="catatan">Stok opname malam ini</p>
</header>
<section id="rak">
  <h2 id="judul-rak">Barang di rak</h2>
  <ul id="daftar-barang">
    <li class="barang" id="barang-1">Kardus</li>
    <li class="barang" id="barang-2">Botol</li>
    <li class="barang" id="barang-3">Kaleng</li>
    <li class="barang" id="barang-4">Karung</li>
  </ul>
</section>
<p id="status">4 barang tersimpan</p>
<button id="bersihkan">Bersihkan rak</button>`

/**
 * HALAMAN TAHAP 6 (level 16–18) — JADWAL PIKET.
 *
 * Soal tahap 6 menggabung MEMBUAT dan MENGHAPUS dalam satu tugas. Halaman ini
 * punya baris "sudah lewat" yang berkelas khusus, karena mengganti jadwal
 * berarti: hapus yang lama, tambah yang baru — dan pemeriksanya harus bisa
 * membedakan keduanya.
 */
const PIKET = `<header id="kepala">
  <h1 id="judul">Jadwal Piket Kelas</h1>
  <p id="catatan">Minggu kedua</p>
</header>
<section id="jadwal">
  <h2 id="judul-jadwal">Yang bertugas</h2>
  <ul id="daftar-piket"><li class="piket" id="piket-1">Senin - Budi</li><li class="piket" id="piket-2">Selasa - Sri</li><li class="piket" id="piket-3">Rabu - Toni</li></ul>
</section>
<p id="status">3 hari terisi</p>
<button id="ganti">Ganti jadwal</button>`

/**
 * HALAMAN TAHAP 7 (level 19–21) — KERANJANG BUAH.
 *
 * Soal tahap 7 adalah MEMBUAT BANYAK elemen dari data (pola `forEach`).
 * Halaman ini punya keranjang kosong, karena justru itulah soalnya: mengisi
 * keranjang dari nol dengan satu perulangan.
 */
const KERANJANG_BUAH = `<header id="kepala">
  <h1 id="judul">Keranjang Buah</h1>
  <p id="catatan">Pesanan nomor 12</p>
</header>
<section id="pesanan">
  <h2 id="judul-pesanan">Isi pesanan</h2>
  <ul id="keranjang"></ul>
</section>
<p id="status">Keranjang masih kosong</p>
<button id="kirim">Kirim pesanan</button>`

/**
 * HALAMAN TAHAP 8a (level 22–23) — BUKU TAMU.
 *
 * Soal tahap 8 menyusun BEBERAPA baris sekaligus dengan perulangan, lalu
 * menghapus yang tidak perlu. Halaman ini buku tamu yang masih menyimpan
 * catatan lama, sehingga "kosongkan dulu, isi ulang" punya makna.
 */
const BUKU_TAMU = `<header id="kepala">
  <h1 id="judul">Buku Tamu</h1>
  <p id="catatan">Acara sabtu lalu</p>
</header>
<section id="isi">
  <h2 id="judul-tamu">Yang hadir</h2>
  <ul id="daftar-tamu">
    <li class="tamu" id="tamu-1">Rina</li>
    <li class="tamu" id="tamu-2">Joko</li>
  </ul>
</section>
<p id="status">2 hadir</p>
<button id="tutup">Tutup buku</button>`

/** HALAMAN UJIAN A (level 24) — PENJUALAN. Menggabung membuat, menyisipkan, menghapus. */
const PENJUALAN = `<header id="kepala">
  <h1 id="judul">Rekap Penjualan</h1>
  <p id="catatan">Cabang pagi</p>
</header>
<section id="isi">
  <h2 id="judul-rekap">Barang terjual</h2>
  <ul id="daftar-jual">
    <li class="jual" id="jual-1">Kopi - 2</li>
    <li class="jual" id="jual-2">Roti - 5</li>
    <li class="jual" id="jual-3">Batal - 0</li>
  </ul>
</section>
<p id="status">3 catatan</p>
<button id="tutup-kasir">Tutup kasir</button>`

/** HALAMAN UJIAN B (level 25) — PERPUSTAKAAN. Ujian terakhir. */
const PERPUSTAKAAN = `<header id="kepala">
  <h1 id="judul">Perpustakaan Kecil</h1>
  <p id="catatan">Koleksi rak A</p>
</header>
<section id="rak">
  <h2 id="judul-rak">Buku tersedia</h2>
  <ul id="daftar-buku">
    <li class="buku" id="buku-1">Laskar Pelangi</li>
    <li class="buku" id="buku-2">Bumi Manusia</li>
  </ul>
</section>
<p id="status">2 buku</p>
<button id="pinjam">Pinjam</button>`

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — MEMBUAT & MENYISIPKAN (level 1–3): createElement, appendChild
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Membuat elemen baru',
  instruksi:
    'Daftar belanja perlu baris ketiga. Buat elemen `<li>` dengan `document.createElement("li")`, isi teksnya dengan "Telur", beri kelas `"belanja"` dengan `classList.add`, lalu sisipkan ke `#daftar-belanja` memakai `.appendChild(...)`.',
  penjelasan: {
    konsep:
      'Sampai sekarang elemen di halaman sudah ada sejak awal — kamu hanya memilih dan mengubahnya. `document.createElement("li")` membuat elemen baru yang BELUM tampil di mana pun; ia hanya hidup di dalam variabel.',
    fungsi:
      'Daftar belanja, komentar, dan keranjang belanja tumbuh terus. Menulis barisnya satu per satu di HTML berarti setiap tambahan harus mengubah berkas HTML. Dengan `createElement`, baris baru dibuat oleh kode — sesuai jumlah data yang dimiliki program.',
    caraPakai:
      'Tiga langkah, selalu berurutan: (1) buat wadahnya `let baru = document.createElement("li")`, (2) isi sesuatu `baru.textContent = "Telur"`, (3) sisipkan ke halaman `daftar.appendChild(baru)`. Tanpa langkah 3, elemennya tidak pernah muncul.',
    contoh: {
      keterangan: 'Menambahkan satu nama ke daftar hadir:',
      kode: 'let baris = document.createElement("li")\nbaris.textContent = "Sari"\ndocument.querySelector("#hadir").appendChild(baris)',
      hasil: 'Satu baris baru bertuliskan "Sari" muncul di akhir daftar hadir',
    },
    jebakan: [
      'Lupa `appendChild` — elemennya dibuat tetapi tidak pernah masuk halaman, jadi layar tidak berubah.',
      'Menulis `document.createElement = "li"` — itu mengganti fungsi, bukan memanggilnya.',
      'Memakai kurung sudut: `createElement("<li>")` membuat tag bernama `<li>`, bukan `li`.',
    ],
  },
  kodeAwal: `// createElement membuat elemen BARU, tetapi belum tampil.
// appendChild memasukkan elemen itu ke dalam #daftar-belanja.
// Wadahnya: #daftar-belanja. Sudah ada dua baris di sana: Beras, Gula.

let baru = document.createElement("li")
baru.textContent = "Telur"
baru.classList.add("belanja")
document.querySelector("#daftar-belanja").`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Telur"
baru.classList.add("belanja")
document.querySelector("#daftar-belanja").appendChild(baru)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar-belanja', harapan: { teks: 'Beras Gula Telur' } },
      { tipe: 'dom', selektor: 'li', harapan: { jumlah: 3 } },
    ],
  } as never,
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Elemen baru sudah dibuat, teksnya diisi, dan kelasnya diberikan. Yang kurang hanya menyisipkannya.',
    'Tambahkan `.appendChild(baru)` setelah `document.querySelector("#daftar-belanja")`.',
    'Hasil akhirnya: `document.querySelector("#daftar-belanja").appendChild(baru)`.',
  ],
  salahUmum: [
    '// Salah: elemennya dibuat, tetapi tidak pernah dimasukkan ke halaman.\nlet baru = document.createElement("li")\nbaru.textContent = "Telur"\nbaru.classList.add("belanja")\n',
    '// Salah: mengisi teks wadah, bukan menyisipkan elemen — dua baris lama hilang.\nlet baru = document.createElement("li")\nbaru.textContent = "Telur"\ndocument.querySelector("#daftar-belanja").textContent = "Telur"\n',
    '// Salah: menambah ke #status, bukan ke daftar belanja.\nlet baru = document.createElement("li")\nbaru.textContent = "Telur"\nbaru.classList.add("belanja")\ndocument.querySelector("#status").appendChild(baru)\n',
  ],
  adegan: {
    pesan: 'Satu keranjang belanja. Baris telur ditambahkan ke dalamnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'TELUR' },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: BELANJA,
    elemen: [
      { selektor: '#daftar-belanja', keterangan: 'wadah daftar belanja — tempat baris baru disisipkan' },
      { selektor: '#baris-1', keterangan: 'baris pertama — Beras' },
      { selektor: '#baris-2', keterangan: 'baris kedua — Gula' },
      { selektor: '.belanja', keterangan: 'semua baris belanja (awalnya 2, harus jadi 3)' },
    ],
  },
})

level.push({
  nomor: 2,
  judul: 'Mengubah isi elemen baru sebelum disisipkan',
  instruksi:
    'Baris baru perlu diberi kelas dan teks sekaligus. Buat `<li>`, isi teksnya "Telur", beri kelas `"belanja"` dengan `classList.add`, lalu sisipkan ke `#daftar-belanja`.',
  penjelasan: {
    konsep:
      'Elemen baru adalah objek biasa. Sebelum disisipkan, kamu bebas mengubah apa pun padanya: `textContent`, `classList`, `style`, bahkan `setAttribute`. Semua perubahan itu terbawa saat elemennya masuk halaman.',
    fungsi:
      'Baris yang dibuat kode harus terlihat SAMA dengan baris yang ditulis di HTML — kalau tidak, halaman akan punya dua jenis baris yang berbeda rupa. Karena itu baris baru wajib diberi kelas yang sama dengan baris lama.',
    caraPakai:
      'Beri kelas sebelum atau sesudah disisipkan, keduanya sah: `baru.classList.add("belanja")` lalu `daftar.appendChild(baru)`. Kelasnya menempel pada elemennya, bukan pada halaman, jadi urutannya tidak mengubah hasil.',
    contoh: {
      keterangan: 'Menambah baris hadir dengan kelas yang sama seperti baris lain:',
      kode: 'let baris = document.createElement("li")\nbaris.textContent = "Sari"\nbaris.classList.add("hadir")\ndocument.querySelector("#hadir").appendChild(baris)',
      hasil: 'Baris baru tampil dengan rupa yang sama seperti baris hadir lainnya',
    },
    jebakan: [
      'Memberi kelas ke wadahnya (`#daftar-belanja`) alih-alih ke elemen baru.',
      'Memakai `.class = "belanja"` — properti yang benar adalah `classList.add(...)`.',
      'Memberi kelas setelah elemen hilang, yaitu setelah `remove()` — tidak ada gunanya.',
    ],
  },
  kodeAwal: `// Baris baru harus berkelas "belanja" supaya rupanya sama dengan baris lain.
// Wadahnya: #daftar-belanja. Sudah ada dua baris berkelas "belanja".

let baru = document.createElement("li")
baru.textContent = "Kopi"
baru.classList.add("belanja")
document.querySelector("#daftar-belanja").`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Kopi"
baru.classList.add("belanja")
document.querySelector("#daftar-belanja").appendChild(baru)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar-belanja', harapan: { teks: 'Beras Gula Kopi' } },
      { tipe: 'dom', selektor: '.belanja', harapan: { jumlah: 3 } },
    ],
  } as never,
  skor: skor(2, 2, 2, 0),
  xp: 18,
  petunjuk: [
    'Elemen, teks, dan kelasnya sudah siap. Yang kurang hanya menyisipkannya.',
    'Pakai `.appendChild(baru)` pada `#daftar-belanja`.',
    'Setelah benar, `.belanja` berjumlah 3: Beras, Gula, dan Kopi.',
  ],
  salahUmum: [
    '// Salah: kelasnya diberikan, tetapi elemennya tidak pernah disisipkan.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\nbaru.classList.add("belanja")\n',
    '// Salah: elemennya tersisip, tetapi kelasnya tidak pernah diberikan.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\ndocument.querySelector("#daftar-belanja").appendChild(baru)\n',
    '// Salah: menyisipkan sebelum baris pertama, bukan sesudahnya.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\nbaru.classList.add("belanja")\nlet daftar = document.querySelector("#daftar-belanja")\ndaftar.insertBefore(baru, document.querySelector("#baris-1"))\n',
  ],
  adegan: {
    pesan: 'Baris kopi masuk ke keranjang yang sama seperti baris lain.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'KOPI' },
      { jenis: 'kodok', jumlah: 0, baris: 1 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: BELANJA,
    elemen: [
      { selektor: '#daftar-belanja', keterangan: 'wadah daftar belanja' },
      { selektor: '.belanja', keterangan: 'semua baris belanja (awalnya 2, harus jadi 3)' },
      { selektor: '#status', keterangan: 'catatan jumlah barang' },
    ],
  },
})

level.push({
  nomor: 3,
  judul: 'Membuat lalu membaca teks hasilnya',
  instruksi:
    'Buat baris ketiga bertuliskan "Kopi" di `#daftar-belanja`, lalu tulis jumlah baris ke `#status` dengan bentuk "3 barang". Ambil jumlahnya dari `document.querySelectorAll(".belanja").length`.',
  penjelasan: {
    konsep:
      'Setelah elemen baru disisipkan, ia langsung ikut terhitung oleh `querySelectorAll`. Artinya kode bisa MEMBUAT sesuatu lalu LANGSUNG MELAPORKAN hasilnya — dua arah dalam satu program.',
    fungsi:
      'Inilah yang membuat halaman bisa menjawab "berapa barang sekarang?" tanpa ada yang menghitung manual. Angka di layar selalu cocok dengan isi daftar, karena keduanya dibaca dari DOM yang sama.',
    caraPakai:
      'Buat dan sisipkan barisnya dulu, BARU hitung: `daftar.appendChild(baru)` lalu `let jumlah = document.querySelectorAll(".belanja").length`. Kalau menghitung lebih dulu, hasilnya kurang satu.',
    contoh: {
      keterangan: 'Menambah satu tamu lalu memperbarui tulisannya:',
      kode: 'let baris = document.createElement("li")\nbaris.textContent = "Sari"\nbaris.classList.add("hadir")\ndocument.querySelector("#hadir").appendChild(baris)\nlet jumlah = document.querySelectorAll(".hadir").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"',
      hasil: 'Daftar bertambah satu baris, status menulis "3 hadir" mengikuti isi daftar',
    },
    jebakan: [
      'Menghitung `length` SEBELUM `appendChild` — jumlahnya ketinggalan satu.',
      'Memakai `.length` pada `querySelector` (satu elemen) — nilainya `undefined`.',
      'Menulis angkanya langsung ("3 barang") tanpa menghitung — berubah begitu daftarnya berubah.',
    ],
  },
  kodeAwal: `// Wadahnya: #daftar-belanja. Hitung lewat .belanja.
// #status harus berisi jumlah barang yang SEBENARNYA, bukan angka tetap.

let baru = document.createElement("li")
baru.textContent = "Kopi"
baru.classList.add("belanja")
let daftar = document.querySelector("#daftar-belanja")
daftar.appendChild(baru)
let jumlah = document.querySelectorAll(".belanja").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Kopi"
baru.classList.add("belanja")
let daftar = document.querySelector("#daftar-belanja")
daftar.appendChild(baru)
let jumlah = document.querySelectorAll(".belanja").length
document.querySelector("#status").textContent = jumlah + " barang"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: 'li', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '3 barang' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 1),
  xp: 20,
  petunjuk: [
    'Barisnya sudah disisipkan. `jumlah` sudah berisi 2 kalau dihitung sebelum baris baru masuk.',
    'Setelah `appendChild`, `jumlah` bernilai 3.',
    'Tulis `jumlah + " barang"` — perhatikan spasi sebelum kata "barang".',
  ],
  salahUmum: [
    '// Salah: angka ditulis langsung, bukan dihitung dari daftar.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\nbaru.classList.add("belanja")\ndocument.querySelector("#daftar-belanja").appendChild(baru)\ndocument.querySelector("#status").textContent = "2 barang"\n',
    '// Salah: lupa memberi kelas, jadi baris baru tidak ikut dihitung.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\ndocument.querySelector("#daftar-belanja").appendChild(baru)\nlet jumlah = document.querySelectorAll(".belanja").length\ndocument.querySelector("#status").textContent = jumlah + " barang"\n',
    '// Salah: barisnya tidak pernah disisipkan, jadi jumlah tetap 1.\nlet baru = document.createElement("li")\nbaru.textContent = "Kopi"\nbaru.classList.add("belanja")\nlet jumlah = document.querySelectorAll(".belanja").length\ndocument.querySelector("#status").textContent = jumlah + " barang"\n',
  ],
  adegan: {
    pesan: 'Tiga barang di daftar, dan papan status menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: '3 BARANG' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BELANJA,
    elemen: [
      { selektor: '#daftar-belanja', keterangan: 'wadah daftar belanja — tempat baris ketiga disisipkan' },
      { selektor: '.belanja', keterangan: 'semua baris belanja (awalnya 1, harus jadi 3)' },
      { selektor: '#status', keterangan: 'tempat jumlah barang ditulis' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — MEMBERI KELAS & GAYA PADA ELEMEN BARU (level 4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'Membuat kartu pengumuman',
  instruksi:
    'Tempel satu pengumuman baru di papan. Buat `<div>` berisi teks "Rapat warga hari Minggu", beri kelas `"kartu"`, lalu sisipkan ke `#daftar-kartu`.',
  penjelasan: {
    konsep:
      '`createElement` menerima NAMA TAG apa pun: `li`, `div`, `p`, `strong`. Tag yang kamu pilih menentukan bentuk dasarnya. Untuk kartu pengumuman, tag yang wajar adalah `div`.',
    fungsi:
      'Memilih tag yang tepat sejak awal lebih mudah daripada mengubahnya kemudian. Daftar memakai `li`, kartu memakai `div`, teks tebal memakai `strong` — tag memberitahu arti isinya, bukan hanya rupanya.',
    caraPakai:
      'Buat dengan tag yang sesuai: `let kartu = document.createElement("div")`. Isi teksnya, beri kelas, sisipkan ke wadah `#daftar-kartu` dengan `appendChild`.',
    contoh: {
      keterangan: 'Membuat satu kartu agenda baru:',
      kode: 'let agenda = document.createElement("div")\nagenda.textContent = "Senam pagi hari Jumat"\nagenda.classList.add("agenda")\ndocument.querySelector("#daftar-agenda").appendChild(agenda)',
      hasil: 'Satu kartu agenda baru muncul di akhir daftar agenda',
    },
    jebakan: [
      'Memakai tag `li` di dalam `div` — bukan galat, tetapi strukturnya jadi tidak sesuai.',
      'Membuat kartunya tetapi tidak menyisipkannya, jadi papan tetap berisi dua kartu.',
      'Memberi kelas ke `#daftar-kartu` sehingga semua kartu lama ikut berubah rupa.',
    ],
  },
  kodeAwal: `// Kartu baru harus berkelas "kartu" seperti dua kartu yang sudah ada.
// Wadahnya: #daftar-kartu.

let kartu = document.createElement("div")
kartu.textContent = "Rapat warga hari Minggu"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").`,
  solusiAcuan: `let kartu = document.createElement("div")
kartu.textContent = "Rapat warga hari Minggu"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").appendChild(kartu)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.kartu', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#daftar-kartu', harapan: { teks: 'Kerja bakti Minggu pagi Iuran bulan ini sudah dibuka Rapat warga hari Minggu' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 1),
  xp: 22,
  petunjuk: [
    'Elemen, teks, dan kelasnya sudah siap di kode awal.',
    'Kurang satu langkah: `.appendChild(kartu)` pada `#daftar-kartu`.',
    'Setelah benar, `.kartu` berjumlah 3 dan kartu baru berada di urutan terakhir.',
  ],
  salahUmum: [
    '// Salah: kartunya dibuat, tetapi tidak pernah ditempel ke papan.\nlet kartu = document.createElement("div")\nkartu.textContent = "Rapat warga hari Minggu"\nkartu.classList.add("kartu")\n',
    '// Salah: kartu baru tidak berkelas, jadi tidak ikut terhitung sebagai .kartu.\nlet kartu = document.createElement("div")\nkartu.textContent = "Rapat warga hari Minggu"\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\n',
    '// Salah: teks kartu lupa diisi, jadi kartunya kosong.\nlet kartu = document.createElement("div")\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\n',
  ],
  adegan: {
    pesan: 'Papan pengumuman. Satu kartu baru ditempel di baris paling bawah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'RAPAT' },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PENGUMUMAN,
    elemen: [
      { selektor: '#daftar-kartu', keterangan: 'wadah kartu pengumuman — tempat kartu baru ditempel' },
      { selektor: '.kartu', keterangan: 'semua kartu pengumuman (awalnya 2, harus jadi 3)' },
      { selektor: '#kartu-2', keterangan: 'kartu terakhir sebelum soal — iuran bulan ini' },
    ],
  },
})

level.push({
  nomor: 5,
  judul: 'Memberi gaya pada elemen baru',
  instruksi:
    'Pengumuman penting harus berwarna. Buat `<div>` berisi "Kerja bakti Minggu pagi", beri kelas `"kartu"`, lalu sisipkan ke `#daftar-kartu`. Sesudah itu warnai keterangan `#status` dengan `.style.color = "red"`.',
  penjelasan: {
    konsep:
      'Elemen baru dan elemen lama diperlakukan sama: keduanya bisa diberi `style`. Yang membedakan hanya cara kamu mendapatkannya — elemen baru dari `createElement`, elemen lama dari `querySelector`.',
    fungsi:
      'Warna memberi tanda tanpa satu kata tambahan: merah untuk yang mendesak, abu-abu untuk yang sudah lewat. Halaman yang dibuat kode pun perlu bisa menandai keadaannya sendiri.',
    caraPakai:
      'Untuk elemen baru: `kartu.style.color = "red"` sebelum `appendChild`. Untuk elemen lama: `document.querySelector("#status").style.color = "red"`. Nama propertinya memakai huruf besar di tengah (`backgroundColor`, bukan `background-color`).',
    contoh: {
      keterangan: 'Menandai baris baru dan keterangannya sekaligus:',
      kode: 'let baris = document.createElement("li")\nbaris.textContent = "Bayar listrik hari ini"\nbaris.classList.add("tugas")\nbaris.style.color = "red"\ndocument.querySelector("#daftar-tugas").appendChild(baris)\ndocument.querySelector("#status").style.color = "red"',
      hasil: 'Baris baru berwarna merah dan keterangan status juga merah',
    },
    jebakan: [
      'Memakai `background-color` sebagai nama properti — yang benar `backgroundColor`.',
      'Mewarnai `#daftar-kartu` sehingga SEMUA kartu ikut merah, bukan hanya statusnya.',
      'Menulis `red` tanpa tanda kutip — nilainya tidak terbaca.',
    ],
  },
  kodeAwal: `// Dua pekerjaan:
//  1. buat kartu baru berkelas "kartu" lalu sisipkan ke #daftar-kartu
//  2. warnai #status dengan style.color = "red"

let kartu = document.createElement("div")
kartu.textContent = "Kerja bakti Minggu pagi"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").appendChild(kartu)
document.querySelector("#status").`,
  solusiAcuan: `let kartu = document.createElement("div")
kartu.textContent = "Kerja bakti Minggu pagi"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").appendChild(kartu)
document.querySelector("#status").style.color = "red"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.kartu', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#status', harapan: { gaya: 'color' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 1),
  xp: 24,
  petunjuk: [
    'Kartunya sudah ditempel. Tinggal mewarnai keterangannya.',
    'Tambahkan `.style.color = "red"` setelah `document.querySelector("#status")`.',
    'Perhatikan: `color` bukan `background-color`, dan nilainya harus bertanda kutip.',
  ],
  salahUmum: [
    '// Salah: kartu ditempel, tetapi keterangannya tidak diwarnai.\nlet kartu = document.createElement("div")\nkartu.textContent = "Kerja bakti Minggu pagi"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\n',
    '// Salah: mewarnai wadah kartu, bukan keterangan statusnya.\nlet kartu = document.createElement("div")\nkartu.textContent = "Kerja bakti Minggu pagi"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\ndocument.querySelector("#daftar-kartu").style.color = "red"\n',
    '// Salah: memakai huruf kecil semua, jadi gaya tidak terpasang di properti yang benar.\nlet kartu = document.createElement("div")\nkartu.textContent = "Kerja bakti Minggu pagi"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\ndocument.querySelector("#status").style.backgroundcolor = "red"\n',
  ],
  adegan: {
    pesan: 'Satu kartu baru ditempel, dan keterangan papan diberi warna menonjol.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'PENTING' },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PENGUMUMAN,
    elemen: [
      { selektor: '#daftar-kartu', keterangan: 'wadah kartu — tempat kartu baru ditempel' },
      { selektor: '.kartu', keterangan: 'semua kartu (awalnya 2, harus jadi 3)' },
      { selektor: '#status', keterangan: 'keterangan jumlah pengumuman — diwarnai merah' },
    ],
  },
})

level.push({
  nomor: 6,
  judul: 'Memberi atribut pada elemen baru',
  instruksi:
    'Kartu baru perlu keterangan tambahan. Buat `<div>` berisi "Lomba 17 Agustus", beri kelas `"kartu"`, lalu sisipkan ke `#daftar-kartu`. Sesudah itu beri `#status` atribut `title` bernilai `"3 pengumuman"` dengan `setAttribute`.',
  penjelasan: {
    konsep:
      '`setAttribute` memberi atribut apa pun pada elemen: `id`, `title`, `src`, `value`. Ia bekerja sama untuk elemen baru (sebelum disisipkan) maupun elemen lama (lewat `querySelector`).',
    fungsi:
      'Atribut membawa keterangan yang tidak muat jadi teks di layar: judul lengkap saat kursor berhenti (`title`), alamat gambar (`src`), isi awal kolom (`value`). Kode yang mengubah halaman juga harus bisa melengkapinya.',
    caraPakai:
      'Dua argumen, keduanya teks: `document.querySelector("#status").setAttribute("title", "3 pengumuman")`. Atribut pertama namanya, kedua isinya.',
    contoh: {
      keterangan: 'Memberi keterangan pada baris tugas yang sudah ada:',
      kode: 'document.querySelector("#tugas-1").setAttribute("title", "tenggat Jumat")',
      hasil: 'Baris tugas pertama punya atribut title "tenggat Jumat"',
    },
    jebakan: [
      'Menukar argumen: `setAttribute("3 pengumuman", "title")` — nama atribut jadi teks isinya.',
      'Memberi atribut ke `#daftar-kartu` alih-alih ke `#status` yang diminta soal.',
      'Lupa `setAttribute` sama sekali, sehingga atributnya tidak pernah terpasang.',
    ],
  },
  kodeAwal: `// Dua pekerjaan:
//  1. buat kartu baru berkelas "kartu" lalu sisipkan ke #daftar-kartu
//  2. beri #status atribut title "3 pengumuman"

let kartu = document.createElement("div")
kartu.textContent = "Lomba 17 Agustus"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").appendChild(kartu)
document.querySelector("#status").`,
  solusiAcuan: `let kartu = document.createElement("div")
kartu.textContent = "Lomba 17 Agustus"
kartu.classList.add("kartu")
document.querySelector("#daftar-kartu").appendChild(kartu)
document.querySelector("#status").setAttribute("title", "3 pengumuman")
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.kartu', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#status', harapan: { title: '3 pengumuman' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 1),
  xp: 26,
  petunjuk: [
    'Kartunya sudah ditempel. Yang kurang: atribut pada `#status`.',
    'Tambahkan `.setAttribute("title", "3 pengumuman")` setelah `document.querySelector("#status")`.',
    'Argumen pertama nama atributnya (`"title"`), argumen kedua isinya (`"3 pengumuman"`).',
  ],
  salahUmum: [
    '// Salah: kartunya ditempel, tetapi #status tidak pernah diberi atribut.\nlet kartu = document.createElement("div")\nkartu.textContent = "Lomba 17 Agustus"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\n',
    '// Salah: atributnya diberikan ke wadah kartu, bukan ke #status yang diminta soal.\nlet kartu = document.createElement("div")\nkartu.textContent = "Lomba 17 Agustus"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\ndocument.querySelector("#daftar-kartu").setAttribute("title", "3 pengumuman")\n',
    '// Salah: argumen setAttribute ditukar, jadi atributnya bernama "3 pengumuman".\nlet kartu = document.createElement("div")\nkartu.textContent = "Lomba 17 Agustus"\nkartu.classList.add("kartu")\ndocument.querySelector("#daftar-kartu").appendChild(kartu)\ndocument.querySelector("#status").setAttribute("3 pengumuman", "title")\n',
  ],
  adegan: {
    pesan: 'Kartu baru ditempel, dan keterangan papan diberi atribut tambahan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'LOMBA' },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PENGUMUMAN,
    elemen: [
      { selektor: '#daftar-kartu', keterangan: 'wadah kartu pengumuman' },
      { selektor: '.kartu', keterangan: 'semua kartu (awalnya 2, harus jadi 3)' },
      { selektor: '#status', keterangan: 'keterangan jumlah pengumuman — diberi atribut title' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — MENYISIPKAN DI POSISI (level 7–9): insertBefore
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Menyisipkan di depan dengan insertBefore',
  instruksi:
    'Menu baru harus muncul di URUTAN PALING ATAS, bukan di bawah. Buat `<li>` berisi "Air mineral - 3000", beri kelas `"menu"`, lalu sisipkan SEBELUM `#menu-1` memakai `insertBefore(elemen, #menu-1)`.',
  penjelasan: {
    konsep:
      '`appendChild` selalu menaruh elemen di PALING BELAKANG. Untuk menaruhnya di tengah atau di depan, pakai `insertBefore(elemenBaru, elemenAcuan)` — ia menyisipkan tepat SEBELUM elemen acuan.',
    fungsi:
      'Banyak urutan yang bermakna: menu termurah di atas, komentar terbaru di atas, langkah pertama di awal. Memakai `appendChild` untuk semua akan merusak urutan itu, dan urutan yang salah sering lebih buruk daripada tidak ada datanya.',
    caraPakai:
      'Ambil wadah dan acuannya: `let menu = document.querySelector("#daftar-menu")` lalu `menu.insertBefore(baru, document.querySelector("#menu-1"))`. Hasilnya: baris baru di posisi pertama, `#menu-1` bergeser ke bawah.',
    contoh: {
      keterangan: 'Menaruh langkah baru di awal daftar langkah:',
      kode: 'let langkah = document.createElement("li")\nlangkah.textContent = "Cuci tangan"\nlet daftar = document.querySelector("#langkah")\ndaftar.insertBefore(langkah, document.querySelector("#langkah-1"))',
      hasil: '"Cuci tangan" jadi langkah pertama; langkah lama bergeser satu ke bawah',
    },
    jebakan: [
      'Menukar urutan argumen — acuannya harus argumen KEDUA, bukan pertama.',
      'Mengira `insertBefore` menaruh elemen di belakang acuan; ia menaruhnya SEBELUM.',
      'Memakai `appendChild` — menunya muncul di bawah, bukan di atas.',
    ],
  },
  kodeAwal: `// Menu baru harus jadi menu PERTAMA, sebelum #menu-1.
// insertBefore(elemenBaru, acuan) menyisipkan TEPAT SEBELUM acuan.

let baru = document.createElement("li")
baru.textContent = "Air mineral - 3000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Air mineral - 3000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.insertBefore(baru, document.querySelector("#menu-1"))
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.menu', harapan: { jumlah: 4 } },
      { tipe: 'dom', selektor: '#daftar-menu', harapan: { teks: 'Air mineral - 3000Teh manis - 4000Es jeruk - 6000Kopi susu - 8000' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 1),
  xp: 28,
  petunjuk: [
    'Pakai `insertBefore`, bukan `appendChild` — urutannya yang diuji di sini.',
    'Acuannya `document.querySelector("#menu-1")`, ditaruh sebagai argumen KEDUA.',
    'Tulis `menu.insertBefore(baru, document.querySelector("#menu-1"))`.',
  ],
  salahUmum: [
    '// Salah: memakai appendChild, jadi menunya muncul paling BAWAH.\nlet baru = document.createElement("li")\nbaru.textContent = "Air mineral - 3000"\nbaru.classList.add("menu")\ndocument.querySelector("#daftar-menu").appendChild(baru)\n',
    '// Salah: acuannya ditaruh sebagai argumen pertama, urutannya terbalik.\nlet baru = document.createElement("li")\nbaru.textContent = "Air mineral - 3000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(document.querySelector("#menu-1"), baru)\n',
    '// Salah: disisipkan sebelum menu kedua, bukan menu pertama.\nlet baru = document.createElement("li")\nbaru.textContent = "Air mineral - 3000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(baru, document.querySelector("#menu-2"))\n',
  ],
  adegan: {
    pesan: 'Menu minuman. Satu baris baru masuk di urutan paling atas.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'MENU' },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: MENU,
    elemen: [
      { selektor: '#daftar-menu', keterangan: 'wadah menu — tempat menyisipkan' },
      { selektor: '#menu-1', keterangan: 'menu pertama sekarang — acuan insertBefore' },
      { selektor: '.menu', keterangan: 'semua menu (awalnya 3, harus jadi 4)' },
    ],
  },
})

level.push({
  nomor: 8,
  judul: 'Menyisipkan di tengah',
  instruksi:
    'Minuman baru harus muncul tepat SEBELUM "Kopi susu" (`#menu-3`). Buat `<li>` berisi "Jus mangga - 7000", beri kelas `"menu"`, lalu sisipkan sebelum `#menu-3`.',
  penjelasan: {
    konsep:
      '`insertBefore` bisa menyisipkan di posisi mana pun, tidak hanya di depan. Yang menentukan posisinya adalah elemen ACUAN yang kamu berikan — elemen baru masuk tepat sebelum acuan itu.',
    fungsi:
      'Ini yang membuat urutan bisa dijaga: menu tetap urut harga, jadwal tetap urut hari, langkah tetap urut nomor. Kodenya menambah di posisi yang benar, bukan menumpuk di ujung lalu dirapikan manual.',
    caraPakai:
      'Pilih acuan yang tepat: `menu.insertBefore(baru, document.querySelector("#menu-3"))`. Hasilnya "Jus mangga" berada di posisi ke-3, dan "Kopi susu" bergeser ke posisi ke-4.',
    contoh: {
      keterangan: 'Menyisipkan langkah di antara dua langkah:',
      kode: 'let langkah = document.createElement("li")\nlangkah.textContent = "Keringkan tangan"\nlet daftar = document.querySelector("#langkah")\ndaftar.insertBefore(langkah, document.querySelector("#langkah-3"))',
      hasil: '"Keringkan tangan" jadi langkah ke-3, langkah ke-3 lama bergeser ke-4',
    },
    jebakan: [
      'Memakai acuan `#menu-1` — jusnya masuk paling atas, bukan sebelum kopi susu.',
      'Mengira elemen baru ditaruh SESUDAH acuan; ia ditaruh SEBELUM.',
      'Memakai `appendChild` — jusnya masuk paling bawah (sesudah kopi susu).',
    ],
  },
  kodeAwal: `// Jus mangga harus berada TEPAT SEBELUM "Kopi susu" (#menu-3).
// Urutan akhir: Teh manis, Es jeruk, Jus mangga, Kopi susu.

let baru = document.createElement("li")
baru.textContent = "Jus mangga - 7000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Jus mangga - 7000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.insertBefore(baru, document.querySelector("#menu-3"))
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.menu', harapan: { jumlah: 4 } },
      { tipe: 'dom', selektor: '#daftar-menu', harapan: { teks: 'Teh manis - 4000Es jeruk - 6000Jus mangga - 7000Kopi susu - 8000' } },
    ],
  } as never,
  skor: skor(2, 2, 2, 2),
  xp: 30,
  petunjuk: [
    'Acuannya `#menu-3` — kopi susu.',
    'Tulis `menu.insertBefore(baru, document.querySelector("#menu-3"))`.',
    'Periksa urutan akhirnya: teh manis, es jeruk, jus mangga, kopi susu.',
  ],
  salahUmum: [
    '// Salah: acuannya menu pertama, jadi jusnya masuk paling atas.\nlet baru = document.createElement("li")\nbaru.textContent = "Jus mangga - 7000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(baru, document.querySelector("#menu-1"))\n',
    '// Salah: appendChild menaruh jusnya di BAWAH kopi susu.\nlet baru = document.createElement("li")\nbaru.textContent = "Jus mangga - 7000"\nbaru.classList.add("menu")\ndocument.querySelector("#daftar-menu").appendChild(baru)\n',
    '// Salah: acuannya menu kedua, jadi jusnya masuk sebelum es jeruk.\nlet baru = document.createElement("li")\nbaru.textContent = "Jus mangga - 7000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(baru, document.querySelector("#menu-2"))\n',
  ],
  adegan: {
    pesan: 'Menu minuman tetap urut harga; satu gelas jus diselipkan di tengah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'JUS' },
      { jenis: 'lebah', jumlah: 1, baris: 1 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: MENU,
    elemen: [
      { selektor: '#daftar-menu', keterangan: 'wadah menu' },
      { selektor: '#menu-3', keterangan: 'Kopi susu — acuan: jus harus masuk SEBELUM baris ini' },
      { selektor: '.menu', keterangan: 'semua menu (awalnya 3, harus jadi 4)' },
    ],
  },
})

level.push({
  nomor: 9,
  judul: 'Menyisipkan di akhir dengan acuan null',
  instruksi:
    'Tambahkan "Es teh - 5000" di PALING BELAKANG memakai `insertBefore` dengan acuan `null`. Kalau acuannya `null`, elemen ditaruh di ujung — sama seperti `appendChild`.',
  penjelasan: {
    konsep:
      '`insertBefore(elemen, null)` sama artinya dengan "sisipkan di akhir". Ini bukan keanehan: `insertBefore` mencari elemen acuan, dan `null` berarti "tidak ada acuan", sehingga elemen baru ditaruh sesudah semua anak yang ada.',
    fungsi:
      'Berguna saat kode memakai satu pola untuk semua penyisipan: acuannya bisa berisi elemen tertentu ATAU `null`, dan hasilnya tetap masuk akal. Kamu tidak perlu bercabang antara `insertBefore` dan `appendChild`.',
    caraPakai:
      'Tulis `menu.insertBefore(baru, null)`. Perhatikan kata `null` ditulis tanpa tanda kutip — `"null"` adalah teks, bukan nilai kosong.',
    contoh: {
      keterangan: 'Menaruh langkah terakhir dengan acuan null:',
      kode: 'let langkah = document.createElement("li")\nlangkah.textContent = "Simpan alat"\nlet daftar = document.querySelector("#langkah")\ndaftar.insertBefore(langkah, null)',
      hasil: '"Simpan alat" jadi langkah paling akhir',
    },
    jebakan: [
      'Menulis `"null"` dengan tanda kutip — itu teks, dan acuannya tidak ditemukan.',
      'Menulis `undefined` — di shim kita hasilnya tidak dijamin sama dengan `null`.',
      'Memakai `#menu-3` sebagai acuan, sehingga barunya masuk sebelum kopi susu.',
    ],
  },
  kodeAwal: `// Acuan null berarti "taruh di paling akhir".
// Perhatikan: null tanpa tanda kutip.

let baru = document.createElement("li")
baru.textContent = "Es teh - 5000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.`,
  solusiAcuan: `let baru = document.createElement("li")
baru.textContent = "Es teh - 5000"
baru.classList.add("menu")
let menu = document.querySelector("#daftar-menu")
menu.insertBefore(baru, null)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar-menu', harapan: { teks: 'Teh manis - 4000Es jeruk - 6000Kopi susu - 8000Es teh - 5000' } },
      { tipe: 'dom', selektor: '.menu', harapan: { jumlah: 4 } },
    ],
  } as never,
  skor: skor(2, 2, 3, 2),
  xp: 32,
  petunjuk: [
    'Bentuknya `menu.insertBefore(baru, null)`.',
    '`null` ditulis tanpa tanda kutip. Dengan kutip, itu jadi teks biasa.',
    'Urutan akhir: teh manis, es jeruk, kopi susu, es teh.',
  ],
  salahUmum: [
    '// Salah: acuannya menu terakhir, jadi es teh masuk SEBELUM kopi susu.\nlet baru = document.createElement("li")\nbaru.textContent = "Es teh - 5000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(baru, document.querySelector("#menu-3"))\n',
    '// Salah: acuannya teks "null", bukan nilai null — acuan tidak ditemukan.\nlet baru = document.createElement("li")\nbaru.textContent = "Es teh - 5000"\nbaru.classList.add("menu")\nlet menu = document.querySelector("#daftar-menu")\nmenu.insertBefore(baru, "null")\n',
    '// Salah: elemennya dibuat tetapi tidak pernah disisipkan.\nlet baru = document.createElement("li")\nbaru.textContent = "Es teh - 5000"\nbaru.classList.add("menu")\n',
  ],
  adegan: {
    pesan: 'Es teh masuk ke urutan paling akhir menu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: MENU,
    elemen: [
      { selektor: '#daftar-menu', keterangan: 'wadah menu — tempat menyisipkan' },
      { selektor: '#menu-3', keterangan: 'Kopi susu — menu terakhir sebelum es teh ditambahkan' },
      { selektor: '.menu', keterangan: 'semua menu (awalnya 3, harus jadi 4)' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — MENGHAPUS SATU ELEMEN (level 10–12): removeChild, remove
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'Menghapus satu elemen dengan remove',
  instruksi:
    'Komentar yang bermasalah (`#komentar-3`) harus dibuang. Hapus elemennya memakai `document.querySelector("#komentar-3").remove()`.',
  penjelasan: {
    konsep:
      'Cara terpendek menghapus elemen adalah memanggil `.remove()` pada elemen itu sendiri. Ia langsung melepas elemen dari halaman — tidak perlu menyebut wadahnya.',
    fungsi:
      'Moderasi komentar, membatalkan pesanan, menutup pengumuman: semuanya berarti "buang satu baris". `.remove()` membuat itu satu baris kode, tanpa menghitung indeks atau mencari induknya.',
    caraPakai:
      'Pilih elemennya, lalu panggil `.remove()`: `document.querySelector("#komentar-3").remove()`. Tidak ada argumen, dan tidak mengembalikan apa pun.',
    contoh: {
      keterangan: 'Menghapus satu tugas yang dibatalkan:',
      kode: 'document.querySelector("#tugas-2").remove()',
      hasil: 'Baris "tugas-2" hilang dari daftar; dua baris lain tetap',
    },
    jebakan: [
      'Memanggil `.remove()` pada wadahnya — seluruh komentar ikut hilang.',
      'Menulis `.remove(#komentar-3)` — `.remove()` tidak menerima selektor.',
      'Menghapus `#komentar-1` — yang bermasalah `#komentar-3`.',
    ],
  },
  kodeAwal: `// Yang dibuang hanya komentar ke-3.
// remove() dipanggil pada ELEMENNYA, bukan pada wadahnya.

document.querySelector("#komentar-3").`,
  solusiAcuan: `document.querySelector("#komentar-3").remove()
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#komentar-3', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '.komentar', harapan: { jumlah: 2 } },
    ],
  } as never,
  skor: skor(2, 3, 3, 1),
  xp: 26,
  petunjuk: [
    'Setelah `querySelector("#komentar-3")`, tambahkan panggilan `.remove()`.',
    'Tanpa argumen: `.remove()` saja.',
    'Setelah benar, `.komentar` tinggal 2 — komentar pertama dan kedua tetap ada.',
  ],
  salahUmum: [
    '// Salah: belum memanggil remove sama sekali, jadi tidak ada yang hilang.\ndocument.querySelector("#komentar-3")\n',
    '// Salah: menghapus wadahnya, jadi SEMUA komentar ikut hilang.\ndocument.querySelector("#daftar-komentar").remove()\n',
    '// Salah: yang dihapus komentar pertama, bukan yang bermasalah.\ndocument.querySelector("#komentar-1").remove()\n',
  ],
  adegan: {
    pesan: 'Satu komentar dicabut dari papan diskusi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'MODERASI' },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KOMENTAR,
    elemen: [
      { selektor: '#komentar-3', keterangan: 'komentar bermasalah — harus dihapus' },
      { selektor: '.komentar', keterangan: 'semua komentar (awalnya 3, harus jadi 2)' },
      { selektor: '#daftar-komentar', keterangan: 'wadah komentar — jangan dihapus' },
    ],
  },
})

level.push({
  nomor: 11,
  judul: 'Menghapus lewat wadahnya dengan removeChild',
  instruksi:
    'Kali ini hapus lewat wadahnya. Hapus `#komentar-1` memakai `removeChild`: ambil `#daftar-komentar`, lalu panggil `.removeChild(...)` dengan `#komentar-1` sebagai argumen.',
  penjelasan: {
    konsep:
      '`removeChild(anak)` adalah cara lama menghapus: dipanggil pada INDUK, dengan anak yang mau dibuang sebagai argumen. Hasilnya sama dengan `.remove()`, tetapi jalurnya lewat wadah.',
    fungsi:
      'Kamu akan sering menemui `removeChild` di kode orang lain, dan kadang kamu sudah memegang wadahnya tetapi tidak memegang anaknya. Ia juga cara yang dipakai saat kamu ingin menghapus berdasarkan nomor urut: `wadah.removeChild(wadah.children[0])`.',
    caraPakai:
      'Tulis `document.querySelector("#daftar-komentar").removeChild(document.querySelector("#komentar-1"))`. Anaknya harus benar-benar anak dari wadah itu; kalau bukan, hasilnya galat.',
    contoh: {
      keterangan: 'Menghapus tugas pertama lewat daftarnya:',
      kode: 'let daftar = document.querySelector("#daftar-tugas")\ndaftar.removeChild(document.querySelector("#tugas-1"))',
      hasil: 'Baris tugas-1 hilang; sisa baris bergeser naik',
    },
    jebakan: [
      'Menukar peran: `.removeChild` dipanggil pada ANAK, bukan pada induk.',
      'Melewatkan argumen: `removeChild()` tanpa anak yang mau dibuang.',
      'Menghapus anak dari wadah yang salah — anaknya harus benar-benar anak wadah itu.',
    ],
  },
  kodeAwal: `// Hapus #komentar-1 LEWAT wadahnya (#daftar-komentar).
// removeChild dipanggil pada wadah; anaknya jadi argumen.

let wadah = document.querySelector("#daftar-komentar")
wadah.`,
  solusiAcuan: `let wadah = document.querySelector("#daftar-komentar")
wadah.removeChild(document.querySelector("#komentar-1"))
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#komentar-1', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '.komentar', harapan: { jumlah: 2 } },
    ],
  } as never,
  skor: skor(2, 3, 3, 2),
  xp: 28,
  petunjuk: [
    'Bentuknya `wadah.removeChild(document.querySelector("#komentar-1"))`.',
    'Argumennya elemen yang mau dibuang, bukan selektornya sebagai teks.',
    'Setelah benar, `#komentar-1` sudah tidak ada; `.komentar` tinggal 2.',
  ],
  salahUmum: [
    '// Salah: memanggil removeChild pada ANAK, bukan pada wadahnya.\ndocument.querySelector("#komentar-1").removeChild(document.querySelector("#daftar-komentar"))\n',
    '// Salah: removeChild tanpa argumen, jadi tidak ada yang dihapus.\nlet wadah = document.querySelector("#daftar-komentar")\nwadah.removeChild()\n',
    '// Salah: selektornya dikirim sebagai teks, bukan sebagai elemen.\nlet wadah = document.querySelector("#daftar-komentar")\nwadah.removeChild("#komentar-1")\n',
  ],
  adegan: {
    pesan: 'Komentar pertama dicabut lewat wadahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KOMENTAR,
    elemen: [
      { selektor: '#daftar-komentar', keterangan: 'wadah komentar — panggil removeChild pada elemen ini' },
      { selektor: '#komentar-1', keterangan: 'komentar yang harus dihapus' },
      { selektor: '.komentar', keterangan: 'semua komentar (awalnya 3, harus jadi 2)' },
    ],
  },
})

level.push({
  nomor: 12,
  judul: 'Menghapus baris yang cocok dengan kelasnya',
  instruksi:
    'Semua komentar lama tidak perlu lagi. Hapus `#komentar-2`, lalu tulis sisa jumlah komentar ke `#status` dalam bentuk "2 komentar". Ambil dari `document.querySelectorAll(".komentar").length`.',
  penjelasan: {
    konsep:
      'Menghapus mengubah jumlah, dan jumlah itu bisa langsung dilaporkan. Kombinasi "hapus lalu hitung" adalah pola yang sangat sering dipakai: buang yang tidak perlu, lalu perbarui tulisannya.',
    fungsi:
      'Tanpa memperbarui tulisan, halaman berbohong: daftarnya tinggal dua, tetapi statusnya masih menulis tiga. Pemain yang membaca status akan mengira ada yang gagal.',
    caraPakai:
      'Hapus dulu, baru hitung: `document.querySelector("#komentar-2").remove()` lalu `let sisa = document.querySelectorAll(".komentar").length`, dan tulis `sisa + " komentar"` ke `#status`.',
    contoh: {
      keterangan: 'Menghapus satu tugas lalu memperbarui sisa:',
      kode: 'document.querySelector("#tugas-1").remove()\nlet sisa = document.querySelectorAll(".tugas").length\ndocument.querySelector("#status").textContent = sisa + " tugas tersisa"',
      hasil: 'Satu baris hilang dan status menulis sisa yang benar',
    },
    jebakan: [
      'Menghitung lebih dulu, baru menghapus — angkanya ketinggalan satu.',
      'Menghapus wadahnya sehingga `.komentar` jadi 0, bukan 2.',
      'Menulis ke `#catatan` alih-alih `#status`.',
    ],
  },
  kodeAwal: `// Hapus HANYA #komentar-2, lalu perbarui #status.
// Hitung SESUDAH menghapus.

document.querySelector("#komentar-2").remove()
let sisa = document.querySelectorAll(".komentar").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `document.querySelector("#komentar-2").remove()
let sisa = document.querySelectorAll(".komentar").length
document.querySelector("#status").textContent = sisa + " komentar"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#komentar-2', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '2 komentar' } },
    ],
  } as never,
  skor: skor(2, 3, 3, 2),
  xp: 30,
  petunjuk: [
    'Penghapusannya sudah benar. Yang kurang hanya isi `#status`.',
    '`sisa` sudah bernilai 2 setelah komentar kedua dibuang.',
    'Tulis `sisa + " komentar"` — perhatikan spasinya.',
  ],
  salahUmum: [
    '// Salah: angka ditulis langsung, bukan dihitung dari sisa.\ndocument.querySelector("#komentar-2").remove()\ndocument.querySelector("#status").textContent = "3 komentar"\n',
    '// Salah: menghapus wadahnya, jadi semua komentar hilang (sisa 0).\ndocument.querySelector("#daftar-komentar").remove()\nlet sisa = document.querySelectorAll(".komentar").length\ndocument.querySelector("#status").textContent = sisa + " komentar"\n',
    '// Salah: tidak ada yang dihapus, jadi sisa tetap 3.\nlet sisa = document.querySelectorAll(".komentar").length\ndocument.querySelector("#status").textContent = sisa + " komentar"\n',
  ],
  adegan: {
    pesan: 'Dua komentar masih di papan, dan papan status menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '2 KOMENTAR' },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KOMENTAR,
    elemen: [
      { selektor: '#komentar-2', keterangan: 'komentar yang harus dihapus' },
      { selektor: '.komentar', keterangan: 'semua komentar (awalnya 3, harus jadi 2)' },
      { selektor: '#status', keterangan: 'tempat jumlah komentar ditulis' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — MENGHAPUS BANYAK / MENGOSONGKAN (level 13–15)
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'Mengosongkan wadah dengan innerHTML',
  instruksi:
    'Rak harus bersih sampai kosong. Kosongkan `#daftar-barang` dengan `.innerHTML = ""`. Wadahnya harus TETAP ADA — hanya isinya yang hilang.',
  penjelasan: {
    konsep:
      '`innerHTML = ""` menghapus SEMUA anak sebuah elemen sekaligus. Elemen wadahnya sendiri tidak ikut hilang; ia hanya jadi kosong. Bandingkan dengan `.remove()`, yang membuang wadahnya juga.',
    fungsi:
      'Inilah cara mengosongkan tabel, daftar, dan keranjang sebelum diisi ulang dari data baru. Kalau isinya tidak dikosongkan dulu, data lama dan data baru menumpuk, dan pemain melihat baris ganda.',
    caraPakai:
      'Tulis `document.querySelector("#daftar-barang").innerHTML = ""`. Tanda kutip dua tanpa isi berarti teks kosong.',
    contoh: {
      keterangan: 'Mengosongkan keranjang sebelum mengisi pesanan baru:',
      kode: 'document.querySelector("#keranjang").innerHTML = ""',
      hasil: 'Keranjang jadi kosong; elemen keranjangnya masih ada di halaman',
    },
    jebakan: [
      'Memakai `.remove()` — wadahnya ikut hilang, sehingga tidak bisa diisi lagi.',
      'Mengosongkan `#judul-rak` alih-alih daftar barangnya.',
      'Membuang satu barang saja padahal soalnya meminta rak kosong seluruhnya.',
    ],
  },
  kodeAwal: `// Kosongkan ISI rak, bukan raknya.
// Wadahnya harus tetap ada sesudah kode berjalan.

document.querySelector("#daftar-barang").`,
  solusiAcuan: `document.querySelector("#daftar-barang").innerHTML = ""
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.barang', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#daftar-barang', harapan: { ada: 1 } },
    ],
  } as never,
  skor: skor(2, 3, 3, 2),
  xp: 30,
  petunjuk: [
    'Tambahkan `.innerHTML = ""` setelah `document.querySelector("#daftar-barang")`.',
    'Kedua tanda kutipnya harus menempel: `""`.',
    'Setelah benar, keempat `.barang` hilang tetapi `#daftar-barang` masih ada.',
  ],
  salahUmum: [
    '// Salah: wadahnya ikut terhapus, jadi tidak bisa diisi lagi.\ndocument.querySelector("#daftar-barang").remove()\n',
    '// Salah: yang dikosongkan judul raknya, bukan daftar barangnya.\ndocument.querySelector("#judul-rak").innerHTML = ""\n',
    '// Salah: hanya satu barang yang dibuang, tiga masih di rak.\ndocument.querySelector("#barang-1").remove()\n',
  ],
  adegan: {
    pesan: 'Rak gudang dikosongkan. Raknya tetap berdiri.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'KOSONG' },
      { jenis: 'pot', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: GUDANG,
    elemen: [
      { selektor: '#daftar-barang', keterangan: 'wadah rak — dikosongkan isinya, bukan dihapus' },
      { selektor: '.barang', keterangan: 'semua barang di rak (awalnya 4, harus jadi 0)' },
      { selektor: '#status', keterangan: 'catatan jumlah barang' },
    ],
  },
})

level.push({
  nomor: 14,
  judul: 'Menghapus dua baris tertentu',
  instruksi:
    'Hanya dua barang yang kedaluwarsa: `#barang-2` dan `#barang-4`. Hapus KEDUANYA satu per satu dengan `.remove()`. `#barang-1` dan `#barang-3` harus tetap ada.',
  penjelasan: {
    konsep:
      '`querySelector` hanya mengambil SATU elemen, jadi menghapus dua baris tertentu berarti dua panggilan. Ini berbeda dari mengosongkan wadah: yang dihapus hanya yang kamu sebut, sisanya utuh.',
    fungsi:
      'Di dunia nyata jarang sekali "hapus semua". Yang lebih sering: hapus yang kedaluwarsa, hapus yang dibatalkan, hapus yang kosong. Itu berarti memilih, bukan mengosongkan.',
    caraPakai:
      'Panggil `.remove()` dua kali, masing-masing pada elemen yang berbeda: `document.querySelector("#barang-2").remove()` lalu baris yang sama untuk `#barang-4`.',
    contoh: {
      keterangan: 'Menghapus dua tugas yang dibatalkan:',
      kode: 'document.querySelector("#tugas-2").remove()\ndocument.querySelector("#tugas-4").remove()',
      hasil: 'Hanya baris 2 dan 4 hilang; baris 1 dan 3 tetap',
    },
    jebakan: [
      'Mengosongkan wadahnya — keempat barang hilang, termasuk yang masih bagus.',
      'Menghapus `#barang-1` dan `#barang-3` — justru yang harus disimpan.',
      'Hanya menghapus satu dari dua barang kedaluwarsa.',
    ],
  },
  kodeAwal: `// Hapus #barang-2 dan #barang-4 saja.
// Dua barang lain harus tetap di rak.

document.querySelector("#barang-2").remove()
`,
  solusiAcuan: `document.querySelector("#barang-2").remove()
document.querySelector("#barang-4").remove()
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.barang', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#barang-4', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#barang-1', harapan: { teks: 'Kardus' } },
    ],
  } as never,
  skor: skor(2, 3, 3, 2),
  xp: 32,
  petunjuk: [
    'Satu barang sudah dihapus di kode awal. Tinggal satu lagi.',
    'Tambahkan baris `document.querySelector("#barang-4").remove()`.',
    'Setelah benar, `.barang` tinggal 2: Kardus dan Kaleng.',
  ],
  salahUmum: [
    '// Salah: hanya satu barang kedaluwarsa yang dibuang.\ndocument.querySelector("#barang-2").remove()\n',
    '// Salah: mengosongkan rak, jadi barang yang masih bagus ikut hilang.\ndocument.querySelector("#daftar-barang").innerHTML = ""\n',
    '// Salah: yang dihapus barang 1 dan 3, padahal keduanya harus disimpan.\ndocument.querySelector("#barang-1").remove()\ndocument.querySelector("#barang-3").remove()\n',
  ],
  adegan: {
    pesan: 'Dua barang kedaluwarsa dibuang; dua yang masih bagus tetap di rak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2, label: '2 BARANG' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: GUDANG,
    elemen: [
      { selektor: '#barang-2', keterangan: 'botol — kedaluwarsa, harus dihapus' },
      { selektor: '#barang-4', keterangan: 'karung — kedaluwarsa, harus dihapus' },
      { selektor: '#barang-1', keterangan: 'kardus — masih bagus, harus TETAP ada' },
      { selektor: '.barang', keterangan: 'semua barang (awalnya 4, harus jadi 2)' },
    ],
  },
})

level.push({
  nomor: 15,
  judul: 'Mengosongkan lalu menandai statusnya',
  instruksi:
    'Bersihkan rak, lalu tulis "0 barang tersimpan" ke `#status`. Isinya harus DIHITUNG dari `document.querySelectorAll(".barang").length`, bukan ditulis sebagai angka tetap.',
  penjelasan: {
    konsep:
      'Setelah wadah dikosongkan, `querySelectorAll` tidak menemukan apa pun, dan `.length` bernilai 0. Nol itu angka yang sah — bukan "kosong" atau "belum diisi".',
    fungsi:
      'Menulis angka hasil hitungan lebih tahan lama daripada menulis angka tetap. Kalau nanti ada yang menambah satu barang lagi, statusnya ikut berubah tanpa kodenya disentuh.',
    caraPakai:
      'Urutannya penting: kosongkan dulu, lalu hitung, lalu tulis. `daftar.innerHTML = ""` → `let jumlah = document.querySelectorAll(".barang").length` → `status.textContent = jumlah + " barang tersimpan"`.',
    contoh: {
      keterangan: 'Mengosongkan keranjang lalu melaporkan jumlahnya:',
      kode: 'document.querySelector("#keranjang").innerHTML = ""\nlet jumlah = document.querySelectorAll(".item").length\ndocument.querySelector("#status").textContent = jumlah + " item"',
      hasil: 'Keranjang kosong dan status menulis "0 item"',
    },
    jebakan: [
      'Menghitung SEBELUM mengosongkan — hasilnya angka lama, bukan 0.',
      'Menulis `"0 barang tersimpan"` langsung, bukan dari `length`.',
      'Memakai `.remove()` pada wadah, sehingga `#daftar-barang` hilang.',
    ],
  },
  kodeAwal: `// Kosongkan dulu, BARU hitung.
// Angka di #status harus berasal dari length, bukan diketik.

let daftar = document.querySelector("#daftar-barang")
daftar.innerHTML = ""
let jumlah = document.querySelectorAll(".barang").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `let daftar = document.querySelector("#daftar-barang")
daftar.innerHTML = ""
let jumlah = document.querySelectorAll(".barang").length
document.querySelector("#status").textContent = jumlah + " barang tersimpan"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.barang', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '0 barang tersimpan' } },
    ],
  } as never,
  skor: skor(2, 3, 3, 2),
  xp: 34,
  petunjuk: [
    'Rak sudah dikosongkan dan `jumlah` sudah bernilai 0.',
    'Tulis `jumlah + " barang tersimpan"` — sambungkan angkanya, jangan diketik langsung.',
    'Hasil akhirnya: status berisi "0 barang tersimpan".',
  ],
  salahUmum: [
    '// Salah: mengosongkan setelah menghitung, jadi jumlah masih 4.\nlet daftar = document.querySelector("#daftar-barang")\nlet jumlah = document.querySelectorAll(".barang").length\ndaftar.innerHTML = ""\ndocument.querySelector("#status").textContent = jumlah + " barang tersimpan"\n',
    '// Salah: angka diketik langsung, bukan dihitung dari daftar.\ndocument.querySelector("#daftar-barang").innerHTML = ""\ndocument.querySelector("#status").textContent = "4 barang tersimpan"\n',
    '// Salah: daftarnya tidak dikosongkan, jadi jumlahnya masih 4.\nlet jumlah = document.querySelectorAll(".barang").length\ndocument.querySelector("#status").textContent = jumlah + " barang tersimpan"\n',
  ],
  adegan: {
    pesan: 'Rak kosong, dan papan stok menyebut nol barang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '0 BARANG' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: GUDANG,
    elemen: [
      { selektor: '#daftar-barang', keterangan: 'wadah rak — dikosongkan' },
      { selektor: '.barang', keterangan: 'semua barang (awalnya 4, harus jadi 0)' },
      { selektor: '#status', keterangan: 'tempat jumlah barang ditulis' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — MEMBUAT + MENGHAPUS DALAM SATU SOAL (level 16–18)
// ---------------------------------------------------------------------------

level.push({
  nomor: 16,
  judul: 'Menghapus yang lama, menambah yang baru',
  instruksi:
    'Jadwal berganti. Hapus `#piket-2`, lalu buat baris baru berisi "Selasa - Wati" berkelas `"piket"` dan sisipkan SEBELUM `#piket-3` supaya urutannya kembali benar.',
  penjelasan: {
    konsep:
      'Mengganti satu baris berarti DUA pekerjaan: membuang yang lama dan menaruh yang baru — di POSISI yang sama, bukan di ujung daftar. Urutannya tetap harus masuk akal sesudah penggantian.',
    fungsi:
      'Ini pola "perbarui data": hasil edit selalu berarti yang lama pergi dan yang baru masuk. Kalau barunya hanya ditambahkan di belakang, daftar akan tampak berantakan walaupun isinya benar.',
    caraPakai:
      'Hapus dulu: `document.querySelector("#piket-2").remove()`. Lalu buat dan sisipkan di posisi yang tepat: `daftar.insertBefore(baru, document.querySelector("#piket-3"))`.',
    contoh: {
      keterangan: 'Mengganti satu baris tugas tanpa mengubah urutannya:',
      kode: 'document.querySelector("#tugas-2").remove()\nlet baru = document.createElement("li")\nbaru.textContent = "Menyiram tanaman"\nbaru.classList.add("tugas")\nlet daftar = document.querySelector("#daftar-tugas")\ndaftar.insertBefore(baru, document.querySelector("#tugas-3"))',
      hasil: 'Baris ke-2 berganti isi, urutan daftarnya tetap',
    },
    jebakan: [
      'Hanya menambah tanpa menghapus — jadwalnya jadi empat hari.',
      'Menambah dengan `appendChild` — Wati muncul setelah Rabu, urutannya salah.',
      'Lupa memberi kelas `"piket"`, sehingga baris baru tidak ikut terhitung.',
    ],
  },
  kodeAwal: `// Buang #piket-2, lalu sisipkan penggantinya SEBELUM #piket-3.
// Baris pengganti berkelas "piket".

document.querySelector("#piket-2").remove()
let baru = document.createElement("li")
baru.textContent = "Selasa - Wati"
baru.classList.add("piket")
let daftar = document.querySelector("#daftar-piket")
daftar.`,
  solusiAcuan: `document.querySelector("#piket-2").remove()
let baru = document.createElement("li")
baru.textContent = "Selasa - Wati"
baru.classList.add("piket")
let daftar = document.querySelector("#daftar-piket")
daftar.insertBefore(baru, document.querySelector("#piket-3"))
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.piket', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#daftar-piket', harapan: { teks: 'Senin - BudiSelasa - WatiRabu - Toni' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 36,
  petunjuk: [
    'Baris pengganti sudah dibuat dan diberi kelas. Yang kurang: menyisipkannya di POSISI yang benar.',
    'Acuannya `#piket-3` (Rabu - Toni), ditaruh sebagai argumen kedua `insertBefore`.',
    'Tulis `daftar.insertBefore(baru, document.querySelector("#piket-3"))`.',
  ],
  salahUmum: [
    '// Salah: memakai appendChild, jadi Wati muncul SETELAH Rabu.\ndocument.querySelector("#piket-2").remove()\nlet baru = document.createElement("li")\nbaru.textContent = "Selasa - Wati"\nbaru.classList.add("piket")\ndocument.querySelector("#daftar-piket").appendChild(baru)\n',
    '// Salah: baris lama tidak dihapus, jadi jadwalnya jadi empat hari.\nlet baru = document.createElement("li")\nbaru.textContent = "Selasa - Wati"\nbaru.classList.add("piket")\nlet daftar = document.querySelector("#daftar-piket")\ndaftar.insertBefore(baru, document.querySelector("#piket-3"))\n',
    '// Salah: penggantinya dibuat tetapi tidak pernah disisipkan, jadi jadwal tinggal dua hari.\ndocument.querySelector("#piket-2").remove()\nlet baru = document.createElement("li")\nbaru.textContent = "Selasa - Wati"\nbaru.classList.add("piket")\n',
  ],
  adegan: {
    pesan: 'Satu nama pada jadwal piket diganti, urutan harinya tetap.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'PIKET' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PIKET,
    elemen: [
      { selektor: '#piket-2', keterangan: 'SELASA - SRI — baris lama yang harus dihapus' },
      { selektor: '#piket-3', keterangan: 'RABU - TONI — acuan: pengganti masuk sebelum baris ini' },
      { selektor: '.piket', keterangan: 'semua baris piket (awalnya 3, harus tetap 3)' },
      { selektor: '#daftar-piket', keterangan: 'wadah daftar piket' },
    ],
  },
})

level.push({
  nomor: 17,
  judul: 'Membuat beberapa lalu menghapus satu',
  instruksi:
    'Tambahkan dua hari lagi di belakang: "Kamis - Dina" lalu "Jumat - Eko" (keduanya berkelas `"piket"`). Sesudah itu hapus `#piket-1` karena Budi pindah kelas. Hasil akhirnya empat baris.',
  penjelasan: {
    konsep:
      'Satu program boleh berisi banyak perubahan DOM: menambah, menambah lagi, lalu menghapus. Yang penting adalah urutannya dijalankan dari atas ke bawah, dan hasil akhirnya yang dinilai.',
    fungsi:
      'Beginilah aplikasi sungguhan bekerja: satu tombol "simpan" bisa menambah data baru dan membuang yang sudah dihapus pengguna, dalam satu kali jalan.',
    caraPakai:
      'Buat dan sisipkan dua baris (bisa dengan dua `createElement`, atau satu perulangan), lalu panggil `.remove()` pada baris yang harus pergi. Tidak perlu menyimpan elemen baru di variabel kalau tidak akan dipakai lagi.',
    contoh: {
      keterangan: 'Menambah dua tugas lalu menghapus satu:',
      kode: 'let daftar = document.querySelector("#daftar-tugas")\nlet satu = document.createElement("li")\nsatu.textContent = "Menyapu"\nsatu.classList.add("tugas")\ndaftar.appendChild(satu)\nlet dua = document.createElement("li")\ndua.textContent = "Mengepel"\ndua.classList.add("tugas")\ndaftar.appendChild(dua)\ndocument.querySelector("#tugas-1").remove()',
      hasil: 'Dua baris baru di belakang, satu baris lama hilang',
    },
    jebakan: [
      'Lupa menghapus `#piket-1`, sehingga hasilnya lima baris.',
      'Lupa memberi kelas `"piket"` pada baris baru, sehingga tidak ikut terhitung.',
      'Memakai `innerHTML = ""` untuk "menghapus satu" — semua baris ikut hilang.',
    ],
  },
  kodeAwal: `// Tambah dua baris di belakang, lalu buang #piket-1.
// Hasil akhir: 4 baris berkelas "piket".

let daftar = document.querySelector("#daftar-piket")
`,
  solusiAcuan: `let daftar = document.querySelector("#daftar-piket")
let kamis = document.createElement("li")
kamis.textContent = "Kamis - Dina"
kamis.classList.add("piket")
daftar.appendChild(kamis)
let jumat = document.createElement("li")
jumat.textContent = "Jumat - Eko"
jumat.classList.add("piket")
daftar.appendChild(jumat)
document.querySelector("#piket-1").remove()
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.piket', harapan: { jumlah: 4 } },
      { tipe: 'dom', selektor: '#piket-1', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#daftar-piket', harapan: { teks: 'Selasa - SriRabu - ToniKamis - DinaJumat - Eko' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 38,
  petunjuk: [
    'Buat dua elemen `<li>` baru, masing-masing diberi teks dan kelas `"piket"`.',
    'Sisipkan keduanya dengan `daftar.appendChild(...)` — di belakang, sesuai urutan hari.',
    'Terakhir hapus baris lama: `document.querySelector("#piket-1").remove()`.',
  ],
  salahUmum: [
    '// Salah: dua baris ditambahkan, tetapi #piket-1 lupa dihapus — jadi 5 baris.\nlet daftar = document.querySelector("#daftar-piket")\nlet kamis = document.createElement("li")\nkamis.textContent = "Kamis - Dina"\nkamis.classList.add("piket")\ndaftar.appendChild(kamis)\nlet jumat = document.createElement("li")\njumat.textContent = "Jumat - Eko"\njumat.classList.add("piket")\ndaftar.appendChild(jumat)\n',
    '// Salah: mengosongkan wadah, jadi semua baris lama ikut hilang.\nlet daftar = document.querySelector("#daftar-piket")\nlet kamis = document.createElement("li")\nkamis.textContent = "Kamis - Dina"\nkamis.classList.add("piket")\nlet jumat = document.createElement("li")\njumat.textContent = "Jumat - Eko"\njumat.classList.add("piket")\ndaftar.innerHTML = ""\n',
    '// Salah: kedua nama baru dijadikan SATU baris, jadi tambahannya hanya satu.\nlet daftar = document.querySelector("#daftar-piket")\nlet baru = document.createElement("li")\nbaru.textContent = "Kamis - Dina"\nbaru.classList.add("piket")\ndaftar.appendChild(baru)\ndocument.querySelector("#piket-1").remove()\n',
  ],
  adegan: {
    pesan: 'Dua hari baru bertambah di jadwal, satu nama lama pindah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '4 HARI' },
      { jenis: 'bunga', jumlah: 4, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PIKET,
    elemen: [
      { selektor: '#daftar-piket', keterangan: 'wadah daftar piket — tempat dua baris baru disisipkan' },
      { selektor: '#piket-1', keterangan: 'Senin - Budi — baris yang harus dihapus' },
      { selektor: '#piket-3', keterangan: 'Rabu - Toni — baris terakhir sebelum penambahan' },
      { selektor: '.piket', keterangan: 'semua baris piket (awalnya 3, harus jadi 4)' },
    ],
  },
})

level.push({
  nomor: 18,
  judul: 'Mengganti seluruh jadwal dari awal',
  instruksi:
    'Jadwal lama batal semua. Kosongkan `#daftar-piket` dengan `innerHTML = ""`, lalu buat tiga baris baru dari daftar `["Senin - Ani", "Selasa - Bayu"]` memakai `forEach`: buat `<li>` berkelas `"piket"` untuk setiap nama, dan sisipkan.',
  penjelasan: {
    konsep:
      'Pola "kosongkan lalu isi dari data" adalah cara aman memperbarui daftar. Kamu tidak perlu tahu isi lama — apa pun yang ada dibuang, lalu digambar ulang dari data yang benar.',
    fungsi:
      'Ini menyelesaikan masalah daftar ganda: kalau kamu hanya menambahkan data baru tanpa mengosongkan, tiap kali tombol ditekan daftarnya bertambah panjang. Mengosongkan lebih dulu membuat hasilnya selalu sama.',
    caraPakai:
      'Kosongkan wadah, lalu ulangi datanya: `daftar.innerHTML = ""` kemudian `nama.forEach(function (teks) { ... })` yang membuat satu `<li>` berkelas `"piket"` per nama dan menyisipkannya.',
    contoh: {
      keterangan: 'Menggambar ulang daftar hadir dari data:',
      kode: 'let daftar = document.querySelector("#hadir")\ndaftar.innerHTML = ""\n;["Sari", "Budi"].forEach(function (nama) {\n  let baris = document.createElement("li")\n  baris.textContent = nama\n  baris.classList.add("hadir")\n  daftar.appendChild(baris)\n})',
      hasil: 'Daftar hadir dibangun ulang berisi tepat dua nama',
    },
    jebakan: [
      'Lupa mengosongkan lebih dulu — baris lama dan baru menumpuk jadi lima.',
      'Memakai `querySelector` di dalam perulangan — hanya satu baris yang dibuat.',
      'Lupa `classList.add("piket")` — barisnya tidak ikut terhitung.',
    ],
  },
  kodeAwal: `// Kosongkan dulu, lalu isi ulang dari data. Hasil akhir: 2 baris.
// Wadahnya: #daftar-piket

let daftar = document.querySelector("#daftar-piket")
daftar.innerHTML = ""
;["Senin - Ani", "Selasa - Bayu"].forEach(function (teks) {
  let baru = document.createElement("li")
  baru.textContent = teks
  baru.classList.add("piket")
  daftar.`,
  solusiAcuan: `let daftar = document.querySelector("#daftar-piket")
daftar.innerHTML = ""
;["Senin - Ani", "Selasa - Bayu"].forEach(function (teks) {
  let baru = document.createElement("li")
  baru.textContent = teks
  baru.classList.add("piket")
  daftar.appendChild(baru)
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.piket', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#daftar-piket', harapan: { teks: 'Senin - AniSelasa - Bayu' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 40,
  petunjuk: [
    'Di dalam `forEach`, tiap baris dibuat lalu diberi teks dan kelas. Yang kurang hanya menyisipkannya.',
    'Tambahkan `daftar.appendChild(baru)` di dalam fungsi perulangan.',
    'Jangan dipindah ke luar perulangan — kalau di luar, hanya baris terakhir yang masuk.',
  ],
  salahUmum: [
    '// Salah: tidak dikosongkan dulu, jadi baris lama dan baru menumpuk jadi 5.\nlet daftar = document.querySelector("#daftar-piket")\n;["Senin - Ani", "Selasa - Bayu"].forEach(function (teks) {\n  let baru = document.createElement("li")\n  baru.textContent = teks\n  baru.classList.add("piket")\n  daftar.appendChild(baru)\n})\n',
    '// Salah: menyisipkan di luar perulangan, jadi hanya satu baris yang masuk.\nlet daftar = document.querySelector("#daftar-piket")\ndaftar.innerHTML = ""\nlet baru = document.createElement("li")\n;["Senin - Ani", "Selasa - Bayu"].forEach(function (teks) {\n  baru.textContent = teks\n  baru.classList.add("piket")\n})\ndaftar.appendChild(baru)\n',
    '// Salah: kelasnya tidak pernah diberikan, jadi `.piket` tinggal 0.\nlet daftar = document.querySelector("#daftar-piket")\ndaftar.innerHTML = ""\n;["Senin - Ani", "Selasa - Bayu"].forEach(function (teks) {\n  let baru = document.createElement("li")\n  baru.textContent = teks\n  daftar.appendChild(baru)\n})\n',
  ],
  adegan: {
    pesan: 'Jadwal piket digambar ulang dari awal: dua hari, dua nama.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'JADWAL BARU' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PIKET,
    elemen: [
      { selektor: '#daftar-piket', keterangan: 'wadah jadwal — dikosongkan lalu diisi ulang' },
      { selektor: '.piket', keterangan: 'semua baris piket (awalnya 3, harus jadi 2)' },
      { selektor: '#status', keterangan: 'catatan jumlah hari terisi' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — MEMBUAT BANYAK DARI DATA (level 19–21)
// ---------------------------------------------------------------------------

level.push({
  nomor: 19,
  judul: 'Mengisi keranjang dari data',
  instruksi:
    'Keranjang masih kosong. Isi dari data `["Mangga", "Jeruk"]` dengan `forEach`: untuk tiap nama buat `<li>` berkelas `"buah"`, isi teksnya, lalu sisipkan ke `#keranjang`.',
  penjelasan: {
    konsep:
      '`forEach` mengunjungi setiap isi array satu per satu. Di dalamnya kamu membuat elemen BARU setiap kali — jadi jumlah elemen di halaman mengikuti panjang data, tanpa kamu tulis satu per satu.',
    fungsi:
      'Inilah yang membuat halaman bisa menampilkan data apa pun: sepuluh pesanan atau seribu, kodenya sama. Menulis `<li>` manual di HTML tidak bisa melakukan itu.',
    caraPakai:
      'Tulis `data.forEach(function (nama) { ... })`. Di dalamnya: `createElement`, isi `textContent`, `classList.add`, lalu `appendChild`. Ketiga langkah itu harus berada DI DALAM fungsi.',
    contoh: {
      keterangan: 'Menampilkan daftar hadir dari array nama:',
      kode: 'let daftar = document.querySelector("#hadir")\n;["Sari", "Budi", "Tari"].forEach(function (nama) {\n  let baris = document.createElement("li")\n  baris.textContent = nama\n  baris.classList.add("hadir")\n  daftar.appendChild(baris)\n})',
      hasil: 'Tiga baris hadir muncul, satu untuk tiap nama di array',
    },
    jebakan: [
      'Meletakkan `createElement` di luar `forEach` — semua nama menimpa satu elemen.',
      'Memakai `querySelector` alih-alih `createElement` — tidak ada elemen baru yang dibuat.',
      'Lupa `appendChild` sehingga tidak satu pun baris masuk keranjang.',
    ],
  },
  kodeAwal: `// Keranjang kosong. Isi dari data, satu <li> per nama.
// Wadahnya: #keranjang

let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("buah")
  daftar.`,
  solusiAcuan: `let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("buah")
  daftar.appendChild(baru)
})
`,
  pemeriksa: { tipe: 'dom', selektor: '#keranjang', harapan: { teks: 'ManggaJeruk' } } as never,
  skor: skor(2, 3, 3, 2),
  xp: 40,
  petunjuk: [
    'Kedua elemen sudah dibuat di dalam perulangan. Yang kurang: memasukkannya.',
    'Tambahkan `daftar.appendChild(baru)` di dalam `forEach`.',
    'Kalau ditaruh di luar perulangan, yang masuk hanya baris terakhir.',
  ],
  salahUmum: [
    '// Salah: menyisipkan di luar perulangan, jadi hanya satu baris yang masuk.\nlet daftar = document.querySelector("#keranjang")\nlet baru = document.createElement("li")\n;["Mangga", "Jeruk"].forEach(function (nama) {\n  baru.textContent = nama\n  baru.classList.add("buah")\n})\ndaftar.appendChild(baru)\n',
    '// Salah: elemennya dibuat di luar perulangan, jadi keduanya menimpa satu elemen.\nlet daftar = document.querySelector("#keranjang")\nlet baru = document.createElement("li")\n;["Mangga", "Jeruk"].forEach(function (nama) {\n  baru.textContent = nama\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\n',
    '// Salah: tidak ada yang disisipkan, jadi keranjang tetap kosong.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("buah")\n})\n',
  ],
  adegan: {
    pesan: 'Keranjang buah diisi dari data: mangga dan jeruk.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'BUAH' },
      { jenis: 'apel', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KERANJANG_BUAH,
    elemen: [
      { selektor: '#keranjang', keterangan: 'wadah keranjang — masih kosong, diisi oleh perulangan' },
      { selektor: '#status', keterangan: 'catatan isi keranjang' },
      { selektor: '#judul-pesanan', keterangan: 'judul bagian pesanan' },
    ],
  },
})

level.push({
  nomor: 20,
  judul: 'Mengisi keranjang lalu menghitung isinya',
  instruksi:
    'Isi `#keranjang` dari data `["Mangga", "Jeruk", "Apel"]` (kelas `"buah"`), lalu tulis jumlahnya ke `#status` dalam bentuk "3 buah". Hitung dari `document.querySelectorAll(".buah").length`.',
  penjelasan: {
    konsep:
      'Setelah perulangan selesai, hasilnya adalah DOM yang benar-benar berisi. Angka yang kamu baca dari `querySelectorAll` sesudahnya adalah jumlah NYATA, bukan panjang data yang kamu kira-kira.',
    fungsi:
      'Membaca angka dari DOM lebih jujur daripada menghitung panjang array: kalau ada baris yang gagal dibuat, angkanya ikut jujur. Ini juga melatih kebiasaan memeriksa hasil kerja sendiri.',
    caraPakai:
      'Jalankan perulangan lebih dulu, BARU hitung: `data.forEach(...)` lalu `let jumlah = document.querySelectorAll(".buah").length`, lalu tulis `jumlah + " buah"`.',
    contoh: {
      keterangan: 'Menampilkan hadir lalu melaporkan jumlahnya:',
      kode: 'let daftar = document.querySelector("#hadir")\n;["Sari", "Budi"].forEach(function (nama) {\n  let baris = document.createElement("li")\n  baris.textContent = nama\n  baris.classList.add("hadir")\n  daftar.appendChild(baris)\n})\nlet jumlah = document.querySelectorAll(".hadir").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"',
      hasil: 'Dua baris hadir dan status menulis "2 hadir"',
    },
    jebakan: [
      'Menghitung sebelum perulangan — jumlahnya 0.',
      'Menulis `"3 buah"` langsung, bukan dari `length`.',
      'Lupa `classList.add("buah")`, sehingga tidak ada yang terhitung.',
    ],
  },
  kodeAwal: `// Isi keranjang dari data, lalu hitung isinya.
// #status harus berisi hasil hitungan, bukan angka yang diketik.

let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk", "Apel"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("buah")
  daftar.appendChild(baru)
})
let jumlah = document.querySelectorAll(".buah").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk", "Apel"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("buah")
  daftar.appendChild(baru)
})
let jumlah = document.querySelectorAll(".buah").length
document.querySelector("#status").textContent = jumlah + " buah"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#keranjang', harapan: { teks: 'ManggaJerukApel' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '3 buah' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 42,
  petunjuk: [
    'Perulangannya sudah benar; `jumlah` sudah bernilai 3.',
    'Tulis `jumlah + " buah"`.',
    'Jangan diketik "3 buah" — harus dari variabel `jumlah`.',
  ],
  salahUmum: [
    '// Salah: angka ditulis langsung, bukan dihitung dari isi keranjang.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk", "Apel"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\ndocument.querySelector("#status").textContent = "2 buah"\n',
    '// Salah: menghitung sebelum mengisi, jadi jumlahnya 0.\nlet jumlah = document.querySelectorAll(".buah").length\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk", "Apel"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\ndocument.querySelector("#status").textContent = jumlah + " buah"\n',
    '// Salah: kelasnya tidak diberikan, jadi jumlah tetap 0.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk", "Apel"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  daftar.appendChild(baru)\n})\nlet jumlah = document.querySelectorAll(".buah").length\ndocument.querySelector("#status").textContent = jumlah + " buah"\n',
  ],
  adegan: {
    pesan: 'Tiga buah di keranjang, dan papan pesanan menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: '3 BUAH' },
      { jenis: 'apel', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KERANJANG_BUAH,
    elemen: [
      { selektor: '#keranjang', keterangan: 'wadah keranjang — diisi oleh perulangan' },
      { selektor: '#judul-pesanan', keterangan: 'judul bagian pesanan' },
      { selektor: '#status', keterangan: 'tempat jumlah buah ditulis' },
    ],
  },
})

level.push({
  nomor: 21,
  judul: 'Membuat baris bernomor dari data',
  instruksi:
    'Keranjang perlu nomor urut. Isi `#keranjang` dari `["Mangga", "Jeruk"]`, dan tiap baris berbunyi `nomor + ". " + nama` — jadi "1. Mangga" dan "2. Jeruk". Pakai `forEach` dua argumen: `(nama, indeks)`.',
  penjelasan: {
    konsep:
      '`forEach` memberi argumen KEDUA berupa indeks (posisi) — dimulai dari 0. Indeks itu bisa kamu olah, misalnya ditambah 1 supaya penomoran mulai dari 1 seperti yang diharapkan pembaca.',
    fungsi:
      'Nomor membuat daftar bisa dirujuk: "lihat nomor 2". Ia juga keharusan di banyak tampilan: peringkat, langkah tutorial, urutan pemenang.',
    caraPakai:
      'Tulis `data.forEach(function (nama, indeks) { ... })`. Nomornya `indeks + 1`. Teksnya `(indeks + 1) + ". " + nama`. Ingat tanda kurung supaya penjumlahannya didahulukan sebelum disambung.',
    contoh: {
      keterangan: 'Menampilkan hadir dengan nomor urut:',
      kode: 'let daftar = document.querySelector("#hadir")\n;["Sari", "Budi"].forEach(function (nama, indeks) {\n  let baris = document.createElement("li")\n  baris.textContent = (indeks + 1) + ". " + nama\n  baris.classList.add("hadir")\n  daftar.appendChild(baris)\n})',
      hasil: 'Baris pertama "1. Sari", baris kedua "2. Budi"',
    },
    jebakan: [
      'Memakai `indeks` tanpa `+ 1`, sehingga penomoran mulai dari 0.',
      'Menukar urutan argumen — nama dulu, baru indeks.',
      'Menaruh nomor di belakang: `nama + ". " + indeks` menghasilkan "Mangga. 0".',
    ],
  },
  kodeAwal: `// Tiap baris: nomor urut + ". " + nama.
// Indeks mulai dari 0, jadi nomornya indeks + 1.

let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk"].forEach(function (nama, indeks) {
  let baru = document.createElement("li")
  baru.textContent = indeks + 1 + ". " + nama
  baru.classList.add("buah")
  daftar.appendChild(baru)
})
`,
  solusiAcuan: `let daftar = document.querySelector("#keranjang")
;["Mangga", "Jeruk"].forEach(function (nama, indeks) {
  let baru = document.createElement("li")
  baru.textContent = (indeks + 1) + ". " + nama
  baru.classList.add("buah")
  daftar.appendChild(baru)
})
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#keranjang',
    harapan: { teks: '1. Mangga2. Jeruk' },
  } as never,
  skor: skor(2, 2, 3, 3),
  xp: 44,
  petunjuk: [
    '`indeks` mulai dari 0, sedangkan penomoran yang diminta mulai dari 1.',
    'Nomornya `indeks + 1`, lalu disambung dengan `". "` dan nama.',
    'Bentuk lengkapnya: `(indeks + 1) + ". " + nama`.',
  ],
  salahUmum: [
    '// Salah: memakai indeks apa adanya, jadi penomoran mulai dari 0.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk"].forEach(function (nama, indeks) {\n  let baru = document.createElement("li")\n  baru.textContent = (indeks) + ". " + nama\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\n',
    '// Salah: nomor ditambah 2, jadi penomorannya mulai dari 2 — tidak sesuai soal.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk"].forEach(function (nama, indeks) {\n  let baru = document.createElement("li")\n  baru.textContent = (indeks + 2) + ". " + nama\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\n',
    '// Salah: nomornya ditulis di akhir, bukan di depan nama.\nlet daftar = document.querySelector("#keranjang")\n;["Mangga", "Jeruk"].forEach(function (nama, indeks) {\n  let baru = document.createElement("li")\n  baru.textContent = nama + ". " + (indeks + 1)\n  baru.classList.add("buah")\n  daftar.appendChild(baru)\n})\n',
  ],
  adegan: {
    pesan: 'Keranjang diisi dengan nomor urut di depan setiap nama.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: 'URUT' },
      { jenis: 'apel', jumlah: 2, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KERANJANG_BUAH,
    elemen: [
      { selektor: '#keranjang', keterangan: 'wadah keranjang — diisi oleh perulangan' },
      { selektor: '#status', keterangan: 'catatan isi keranjang' },
      { selektor: '#judul-pesanan', keterangan: 'judul bagian pesanan' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — MENYUSUN BEBERAPA BARIS SEKALIGUS (level 22–23)
// ---------------------------------------------------------------------------

level.push({
  nomor: 22,
  judul: 'Mengganti isi buku tamu',
  instruksi:
    'Buku tamu acara baru harus mulai dari nol. Kosongkan `#daftar-tamu`, lalu isi dari `["Rina", "Joko", "Maya"]` dengan kelas `"tamu"`, dan perbarui `#status` menjadi "3 hadir".',
  penjelasan: {
    konsep:
      'Tiga pekerjaan digabung dalam satu soal: mengosongkan, mengisi dari data, lalu melaporkan jumlahnya. Ini pola lengkap "gambar ulang dari data" yang dipakai hampir di semua tampilan daftar.',
    fungsi:
      'Tanpa mengosongkan, data lama bercampur dengan yang baru. Tanpa memperbarui status, angkanya berbohong. Ketiganya harus bersama-sama, karena satu yang terlewat membuat halaman terlihat rusak.',
    caraPakai:
      'Urutannya: `daftar.innerHTML = ""` → `forEach` yang membuat dan menyisipkan tiap baris → baru `let jumlah = document.querySelectorAll(".tamu").length` → tulis ke `#status`.',
    contoh: {
      keterangan: 'Menggambar ulang daftar hadir dari data baru:',
      kode: 'let daftar = document.querySelector("#hadir")\ndaftar.innerHTML = ""\n;["Sari", "Budi"].forEach(function (nama) {\n  let baris = document.createElement("li")\n  baris.textContent = nama\n  baris.classList.add("hadir")\n  daftar.appendChild(baris)\n})\nlet jumlah = document.querySelectorAll(".hadir").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"',
      hasil: 'Daftar hadir berisi tepat dua nama, status menulis "2 hadir"',
    },
    jebakan: [
      'Lupa mengosongkan — tamu lama bercampur, jumlahnya jadi lima.',
      'Menghitung sebelum perulangan — jumlahnya 0, bukan 3.',
      'Lupa memperbarui `#status`, sehingga tulisannya masih "2 hadir".',
    ],
  },
  kodeAwal: `// Tiga langkah, berurutan: kosongkan, isi, laporkan.
// Wadahnya: #daftar-tamu

let daftar = document.querySelector("#daftar-tamu")
daftar.innerHTML = ""
;["Rina", "Joko", "Maya"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("tamu")
  daftar.appendChild(baru)
})
let jumlah = document.querySelectorAll(".tamu").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `let daftar = document.querySelector("#daftar-tamu")
daftar.innerHTML = ""
;["Rina", "Joko", "Maya"].forEach(function (nama) {
  let baru = document.createElement("li")
  baru.textContent = nama
  baru.classList.add("tamu")
  daftar.appendChild(baru)
})
let jumlah = document.querySelectorAll(".tamu").length
document.querySelector("#status").textContent = jumlah + " hadir"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.tamu', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#daftar-tamu', harapan: { teks: 'RinaJokoMaya' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '3 hadir' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 3),
  xp: 46,
  petunjuk: [
    'Bagian mengosongkan dan mengisi sudah benar. `jumlah` sudah bernilai 3.',
    'Tulis `jumlah + " hadir"` ke `#status`.',
    'Perhatikan teks lama "2 hadir" harus berganti menjadi "3 hadir".',
  ],
  salahUmum: [
    '// Salah: tidak dikosongkan dulu, jadi tamu lama bercampur — jumlahnya 5.\nlet daftar = document.querySelector("#daftar-tamu")\n;["Rina", "Joko", "Maya"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("tamu")\n  daftar.appendChild(baru)\n})\nlet jumlah = document.querySelectorAll(".tamu").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"\n',
    '// Salah: status ditulis angka lama, bukan hasil hitungan.\nlet daftar = document.querySelector("#daftar-tamu")\ndaftar.innerHTML = ""\n;["Rina", "Joko", "Maya"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("tamu")\n  daftar.appendChild(baru)\n})\ndocument.querySelector("#status").textContent = "2 hadir"\n',
    '// Salah: menghitung sebelum perulangan berjalan, jadi tertulis "0 hadir".\nlet daftar = document.querySelector("#daftar-tamu")\ndaftar.innerHTML = ""\nlet jumlah = document.querySelectorAll(".tamu").length\n;["Rina", "Joko", "Maya"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("tamu")\n  daftar.appendChild(baru)\n})\ndocument.querySelector("#status").textContent = jumlah + " hadir"\n',
  ],
  adegan: {
    pesan: 'Buku tamu dibuka ulang: tiga nama, dan papan menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 HADIR' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: BUKU_TAMU,
    elemen: [
      { selektor: '#daftar-tamu', keterangan: 'wadah buku tamu — dikosongkan lalu diisi ulang' },
      { selektor: '.tamu', keterangan: 'semua tamu (awalnya 2, harus jadi 3)' },
      { selektor: '#status', keterangan: 'tempat jumlah hadir ditulis' },
    ],
  },
})

level.push({
  nomor: 23,
  judul: 'Menyaring data saat membuat baris',
  instruksi:
    'Hanya tamu yang namanya lebih dari 3 huruf yang dicatat. Dari `["Rina", "Joko", "Al"]` buat baris berkelas `"tamu"` HANYA untuk nama yang `length`-nya lebih dari 3, lalu isi `#status` dengan "2 hadir" hasil hitungan.',
  penjelasan: {
    konsep:
      'Di dalam perulangan kamu boleh memakai `if`. Kalau syaratnya tidak terpenuhi, elemennya tidak dibuat sama sekali — jadi jumlah baris di halaman mengikuti penyaringan, bukan panjang data aslinya.',
    fungsi:
      'Data mentah jarang siap tampil. Menyaring saat menggambar lebih sederhana daripada membersihkan datanya lebih dulu, dan hasilnya sama: yang tidak lolos tidak pernah muncul di layar.',
    caraPakai:
      'Di dalam `forEach`, bungkus pembuatan elemen dengan `if`: `if (nama.length > 3) { ...buat, isi, sisipkan... }`. Lalu hitung jumlah nyata dari `querySelectorAll(".tamu").length`.',
    contoh: {
      keterangan: 'Hanya menampilkan nama yang lebih dari 4 huruf:',
      kode: 'let daftar = document.querySelector("#hadir")\n;["Sari", "Budi", "Al"].forEach(function (nama) {\n  if (nama.length > 4) {\n    let baris = document.createElement("li")\n    baris.textContent = nama\n    baris.classList.add("hadir")\n    daftar.appendChild(baris)\n  }\n})',
      hasil: 'Hanya "Sari" yang muncul; "Al" tidak dibuatkan baris',
    },
    jebakan: [
      'Memakai `>=` alih-alih `>` — "Al" panjangnya 2, jadi tetap tidak lolos, tetapi syaratnya keliru.',
      'Menyaring nama tetapi tetap membuat elemennya (hanya teksnya dikosongkan) — baris kosong tetap muncul.',
      'Menulis "3 hadir" karena menghitung panjang data, bukan isi halaman.',
    ],
  },
  kodeAwal: `// Hanya nama dengan length LEBIH DARI 3 yang dicatat.
// "Al" panjangnya 2, jadi tidak dicatat.
// Wadahnya: #daftar-tamu

let daftar = document.querySelector("#daftar-tamu")
daftar.innerHTML = ""
;["Rina", "Joko", "Al"].forEach(function (nama) {
  if (nama.length > 3) {
    let baru = document.createElement("li")
    baru.textContent = nama
    baru.classList.add("tamu")
    daftar.appendChild(baru)
  }
})
let jumlah = document.querySelectorAll(".tamu").length
document.querySelector("#status").textContent =`,
  solusiAcuan: `let daftar = document.querySelector("#daftar-tamu")
daftar.innerHTML = ""
;["Rina", "Joko", "Al"].forEach(function (nama) {
  if (nama.length > 3) {
    let baru = document.createElement("li")
    baru.textContent = nama
    baru.classList.add("tamu")
    daftar.appendChild(baru)
  }
})
let jumlah = document.querySelectorAll(".tamu").length
document.querySelector("#status").textContent = jumlah + " hadir"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.tamu', harapan: { jumlah: 2 } },
      { tipe: 'dom', selektor: '#daftar-tamu', harapan: { teks: 'RinaJoko' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '2 hadir' } },
    ],
  } as never,
  skor: skor(3, 2, 3, 3),
  xp: 48,
  petunjuk: [
    '`jumlah` dihitung dari halaman, dan hasilnya 2 karena "Al" tersaring.',
    'Tulis `jumlah + " hadir"`.',
    'Kalau tertulis "3 hadir", berarti penyaringannya tidak bekerja.',
  ],
  salahUmum: [
    '// Salah: penyaringannya dibalik, jadi "Al" yang justru dicatat.\nlet daftar = document.querySelector("#daftar-tamu")\ndaftar.innerHTML = ""\n;["Rina", "Joko", "Al"].forEach(function (nama) {\n  if (nama.length <= 3) {\n    let baru = document.createElement("li")\n    baru.textContent = nama\n    baru.classList.add("tamu")\n    daftar.appendChild(baru)\n  }\n})\nlet jumlah = document.querySelectorAll(".tamu").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"\n',
    '// Salah: tidak menyaring sama sekali, jadi ketiganya dicatat.\nlet daftar = document.querySelector("#daftar-tamu")\ndaftar.innerHTML = ""\n;["Rina", "Joko", "Al"].forEach(function (nama) {\n  let baru = document.createElement("li")\n  baru.textContent = nama\n  baru.classList.add("tamu")\n  daftar.appendChild(baru)\n})\nlet jumlah = document.querySelectorAll(".tamu").length\ndocument.querySelector("#status").textContent = jumlah + " hadir"\n',
    '// Salah: status diisi panjang data, bukan hasil hitungan halaman.\nlet daftar = document.querySelector("#daftar-tamu")\ndaftar.innerHTML = ""\n;["Rina", "Joko", "Al"].forEach(function (nama) {\n  if (nama.length > 3) {\n    let baru = document.createElement("li")\n    baru.textContent = nama\n    baru.classList.add("tamu")\n    daftar.appendChild(baru)\n  }\n})\ndocument.querySelector("#status").textContent = "3 hadir"\n',
  ],
  adegan: {
    pesan: 'Hanya dua tamu yang tercatat; nama yang terlalu pendek tidak dibuatkan baris.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '2 HADIR' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: BUKU_TAMU,
    elemen: [
      { selektor: '#daftar-tamu', keterangan: 'wadah buku tamu' },
      { selektor: '.tamu', keterangan: 'semua tamu tercatat (awalnya 2, harus jadi 2 — "Al" tersaring)' },
      { selektor: '#status', keterangan: 'tempat jumlah hadir ditulis' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP UJIAN (level 24–25) — tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 24,
  judul: 'Ujian: rekap penjualan yang bersih',
  instruksi:
    'Rekap kasir harus bersih. Hapus baris batal `#jual-3`, lalu tambahkan "Teh - 4" berkelas `"jual"` di PALING BELAKANG. Terakhir tulis jumlah baris yang tersisa ke `#status` dalam bentuk "3 catatan".',
  penjelasan: {
    konsep:
      'Ujian tahap ini menggabungkan semuanya: menghapus satu baris tertentu, membuat elemen baru, menyisipkannya di posisi yang benar, lalu melaporkan jumlah akhirnya dari halaman.',
    fungsi:
      'Inilah bentuk pekerjaan DOM yang sebenarnya: satu tugas berisi beberapa perubahan yang saling bergantung, dan hasil akhirnya harus konsisten — isi daftar dan angka di layar tidak boleh berbeda.',
    caraPakai:
      'Kerjakan berurutan: (1) hapus `#jual-3`, (2) buat `<li>` berisi "Teh - 4" dengan kelas `"jual"`, (3) `appendChild` ke `#daftar-jual`, (4) hitung `.jual` lalu tulis ke `#status`.',
    contoh: {
      keterangan: 'Membuang catatan batal lalu melaporkan sisa:',
      kode: 'document.querySelector("#catatan-batal").remove()\nlet jumlah = document.querySelectorAll(".catatan").length\ndocument.querySelector("#status").textContent = jumlah + " catatan"',
      hasil: 'Catatan batal hilang dan status menulis jumlah yang benar',
    },
    jebakan: [
      'Menghapus dengan `innerHTML = ""` — semua catatan ikut hilang.',
      'Menghitung sebelum menambah baris baru, sehingga angkanya kurang satu.',
      'Lupa memberi kelas `"jual"` pada baris baru, sehingga tidak ikut terhitung.',
    ],
  },
  kodeAwal: `// (1) hapus #jual-3   (2) tambahkan "Teh - 4" berkelas "jual" di belakang
// (3) #status = jumlah .jual + " catatan"

`,
  solusiAcuan: `document.querySelector("#jual-3").remove()
let baru = document.createElement("li")
baru.textContent = "Teh - 4"
baru.classList.add("jual")
document.querySelector("#daftar-jual").appendChild(baru)
let jumlah = document.querySelectorAll(".jual").length
document.querySelector("#status").textContent = jumlah + " catatan"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#jual-3', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '.jual', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '3 catatan' } },
    ],
  } as never,
  skor: skor(3, 3, 3, 3),
  xp: 50,
  petunjuk: [
    'Hapus baris batal dulu: `document.querySelector("#jual-3").remove()`.',
    'Buat `<li>` berisi "Teh - 4", beri kelas `"jual"`, lalu `appendChild` ke `#daftar-jual`.',
    'Hitung SETELAH baris baru masuk: `document.querySelectorAll(".jual").length` lalu tulis `jumlah + " catatan"`.',
  ],
  salahUmum: [
    '// Salah: menghapus yang batal tetapi lupa menambahkan baris baru, jadi 2 catatan.\ndocument.querySelector("#jual-3").remove()\nlet jumlah = document.querySelectorAll(".jual").length\ndocument.querySelector("#status").textContent = jumlah + " catatan"\n',
    '// Salah: mengosongkan rekap, jadi semua catatan hilang.\ndocument.querySelector("#daftar-jual").innerHTML = ""\nlet baru = document.createElement("li")\nbaru.textContent = "Teh - 4"\nbaru.classList.add("jual")\ndocument.querySelector("#daftar-jual").appendChild(baru)\nlet jumlah = document.querySelectorAll(".jual").length\ndocument.querySelector("#status").textContent = jumlah + " catatan"\n',
    '// Salah: menghitung sebelum baris baru disisipkan, jadi tertulis 2 catatan.\ndocument.querySelector("#jual-3").remove()\nlet jumlah = document.querySelectorAll(".jual").length\nlet baru = document.createElement("li")\nbaru.textContent = "Teh - 4"\nbaru.classList.add("jual")\ndocument.querySelector("#daftar-jual").appendChild(baru)\ndocument.querySelector("#status").textContent = jumlah + " catatan"\n',
  ],
  adegan: {
    pesan: 'Rekap kasir dibersihkan, satu catatan baru masuk, papan menulis jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 CATATAN' },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: PENJUALAN,
    elemen: [
      { selektor: '#jual-3', keterangan: 'catatan batal — harus dihapus' },
      { selektor: '#daftar-jual', keterangan: 'wadah rekap — tempat baris baru disisipkan' },
      { selektor: '.jual', keterangan: 'semua catatan (awalnya 3, harus tetap 3)' },
      { selektor: '#status', keterangan: 'tempat jumlah catatan ditulis' },
    ],
  },
})

level.push({
  nomor: 25,
  judul: 'Ujian akhir: perpustakaan diperbarui',
  instruksi:
    'Rak perpustakaan perlu diperbarui. Hapus `#buku-2`, lalu isi ulang `#daftar-buku` dari data `["Laskar Pelangi", "Negeri 5 Menara", "Ayat-Ayat Api"]` — kosongkan dulu, lalu buat baris berkelas `"buku"` untuk setiap judul. Terakhir tulis "3 buku" ke `#status`.',
  penjelasan: {
    konsep:
      'Ini pola terpenting di seluruh materi ini: BUANG SEMUA, GAMBAR ULANG dari data. Satu alur yang selalu benar, baik data lama tinggal dua maupun dua ratus.',
    fungsi:
      'Hampir semua tampilan daftar di aplikasi nyata bekerja begini. Kalau kamu menguasainya, kamu tidak perlu lagi menghitung mana yang harus ditambah dan mana yang harus dibuang — cukup gambar ulang dari sumber kebenarannya.',
    caraPakai:
      'Urutannya ketat: (1) `daftar.innerHTML = ""`, (2) `forEach` atas data — buat `<li>`, isi `textContent`, `classList.add("buku")`, `appendChild`, (3) hitung `.buku` dan tulis ke `#status`.',
    contoh: {
      keterangan: 'Menggambar ulang koleksi dari data terbaru:',
      kode: 'let daftar = document.querySelector("#koleksi")\ndaftar.innerHTML = ""\n;["Fisika Dasar", "Kimia Organik"].forEach(function (judul) {\n  let baris = document.createElement("li")\n  baris.textContent = judul\n  baris.classList.add("buku")\n  daftar.appendChild(baris)\n})\nlet jumlah = document.querySelectorAll(".buku").length\ndocument.querySelector("#status").textContent = jumlah + " buku"',
      hasil: 'Koleksi berisi tepat dua judul dan status menulis "2 buku"',
    },
    jebakan: [
      'Lupa mengosongkan, sehingga buku lama bercampur dan jumlahnya jadi lebih dari 3.',
      'Membuat elemen di luar perulangan — hanya satu buku yang masuk.',
      'Menghitung sebelum perulangan selesai, sehingga status menulis angka yang salah.',
    ],
  },
  kodeAwal: `// Hapus #buku-2, kosongkan #daftar-buku, isi ulang dari data.
// Baris baru berkelas "buku". #status = jumlah .buku + " buku"

`,
  solusiAcuan: `document.querySelector("#buku-2").remove()
let daftar = document.querySelector("#daftar-buku")
daftar.innerHTML = ""
;["Laskar Pelangi", "Negeri 5 Menara", "Ayat-Ayat Api"].forEach(function (judul) {
  let baru = document.createElement("li")
  baru.textContent = judul
  baru.classList.add("buku")
  daftar.appendChild(baru)
})
let jumlah = document.querySelectorAll(".buku").length
document.querySelector("#status").textContent = jumlah + " buku"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '.buku', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#daftar-buku', harapan: { teks: 'Laskar PelangiNegeri 5 MenaraAyat-Ayat Api' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: '3 buku' } },
    ],
  } as never,
  skor: skor(3, 3, 3, 3),
  xp: 55,
  petunjuk: [],
  salahUmum: [
    '// Salah: tidak dikosongkan dulu, jadi buku lama bercampur — jumlahnya 4.\nlet daftar = document.querySelector("#daftar-buku")\n;["Laskar Pelangi", "Negeri 5 Menara", "Ayat-Ayat Api"].forEach(function (judul) {\n  let baru = document.createElement("li")\n  baru.textContent = judul\n  baru.classList.add("buku")\n  daftar.appendChild(baru)\n})\nlet jumlah = document.querySelectorAll(".buku").length\ndocument.querySelector("#status").textContent = jumlah + " buku"\n',
    '// Salah: elemennya dibuat di luar perulangan, jadi hanya satu buku yang masuk.\nlet daftar = document.querySelector("#daftar-buku")\ndaftar.innerHTML = ""\nlet baru = document.createElement("li")\n;["Laskar Pelangi", "Negeri 5 Menara", "Ayat-Ayat Api"].forEach(function (judul) {\n  baru.textContent = judul\n  baru.classList.add("buku")\n})\ndaftar.appendChild(baru)\nlet jumlah = document.querySelectorAll(".buku").length\ndocument.querySelector("#status").textContent = jumlah + " buku"\n',
    '// Salah: status ditulis angka tetap, bukan hasil hitungan halaman.\nlet daftar = document.querySelector("#daftar-buku")\ndaftar.innerHTML = ""\n;["Laskar Pelangi", "Negeri 5 Menara", "Ayat-Ayat Api"].forEach(function (judul) {\n  let baru = document.createElement("li")\n  baru.textContent = judul\n  baru.classList.add("buku")\n  daftar.appendChild(baru)\n})\ndocument.querySelector("#status").textContent = "2 buku"\n',
  ],
  adegan: {
    pesan: 'Rak perpustakaan digambar ulang: tiga buku baru, satu lama diganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 BUKU' },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUSTAKAAN,
    elemen: [
      { selektor: '#buku-2', keterangan: '"Bumi Manusia" — buku yang harus dihapus' },
      { selektor: '#daftar-buku', keterangan: 'wadah rak buku — dikosongkan lalu diisi ulang' },
      { selektor: '.buku', keterangan: 'semua buku (awalnya 2, harus jadi 3)' },
      { selektor: '#status', keterangan: 'tempat jumlah buku ditulis' },
    ],
  },
})

export const M4: MateriKonten = {
  kode: 'M4',
  tingkatan: 2,
  urutan: 4,
  nama: 'DOM — membuat & menghapus',
  tujuan: 'Membuat elemen baru, menyisipkannya ke halaman, dan menghapus yang tidak perlu.',
  tahap: [
    'Membuat & menyisipkan: createElement',
    'Kelas & gaya pada elemen baru',
    'Menyisipkan di posisi: insertBefore',
    'Menghapus satu elemen',
    'Menghapus banyak & mengosongkan',
    'Membuat sekaligus menghapus',
    'Membuat banyak dari data',
    'Ujian',
  ],
  level,
}

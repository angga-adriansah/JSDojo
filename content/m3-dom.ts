/**
 * M3 — DOM: MEMILIH & MENGUBAH. 35 level, 10 tahap. Tingkatan MID.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Memilih elemen halaman dan mengubah teks, gaya, serta kelasnya dengan
 *    JavaScript."
 *
 * ==================================================================
 * BEDA DARI P1–P8 DAN M1–M2 — INI MATERI PERTAMA YANG MENYENTUH LAYAR
 * ==================================================================
 *
 *   P1–P8 : nilainya disimpan di VARIABEL, hasilnya dibaca `console.log`
 *   M1–M2 : nilainya diolah, hasilnya tetap di dalam program
 *   M3    : hasilnya BERUBAH DI HALAMAN — teks, warna, kelas
 *
 * Sampai M2, pemain menulis kode dan melihat angka di panel. Di M3 ia menulis
 * `document.querySelector("#judul").textContent = "Toko Segar"` dan JUDUL DI
 * HALAMAN BERUBAH. Itu lompatan yang besar, dan itulah sebabnya materi ini
 * butuh 35 level.
 *
 * ==================================================================
 * PERMINTAAN PEMILIK YANG MENGATUR SELURUH BERKAS INI
 * ==================================================================
 *
 *   "jika dom USER pasti butuh html dan element yang mau di manipulasi kan,
 *    khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa yang
 *    harus dimanipulasinya."
 *
 * Karena itu SETIAP level di sini punya `panggung`:
 *   - `html`   — halaman yang dilihat dan diubah pemain
 *   - `elemen` — daftar elemen penting beserta `id`/`class`-nya, ditampilkan
 *                sebagai panel "Elemen di halaman"
 *   - `picu`   — hanya di M5, tidak dipakai di sini
 *
 * ==================================================================
 * KENAPA SETIAP LEVEL PUNYA HALAMAN BERBEDA
 * ==================================================================
 *
 * Kalau 35 level memakai satu halaman contoh yang sama, materi ini terasa
 * templat — keluhan yang sudah pernah disampaikan pemilik. Jadi tiap level
 * punya halaman sendiri yang NYAMBUNG dengan soalnya:
 *
 *   1–4   kedai buah        5–8   kebun bibit       9–12  papan skor lomba
 *   13–16 warung kopi       17–20 galeri lukisan    21–24 daftar tugas
 *   25–28 pengaturan toko   29–32 rambu taman       33–35 ujian (3 halaman)
 *
 * ==================================================================
 * SETIAP API SUDAH DIBUKTIKAN SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `scripts/_cek-api-m3.ts` menjalankan 19 bentuk perintah + 4 kontrol negatif
 * lewat jalur pemeriksa yang SAMA dengan yang dipakai tes (jsdom → periksaDom):
 * 23/23 lulus. Yang dibuktikan: `querySelector` per id/kelas/tag,
 * `querySelectorAll` + `.length` + indeks + `forEach`, `classList.add/remove/
 * toggle/contains`, `style.color` dan `style.backgroundColor`, `setAttribute`,
 * `getAttribute`, `.value`, `innerHTML`, dan `textContent` untuk mengosongkan.
 *
 * Tanpa pembuktian itu, level yang mengajarkan `classList.toggle` bisa lolos
 * di tes Node (jsdom punya semuanya) lalu gagal di layar pemain.
 *
 * ==================================================================
 * PANGGUNG HARUS LOLOS `periksaHtmlPanggung`
 * ==================================================================
 *
 * Shim DOM kita bukan peramban: ia hanya mengenal 21 tag dan 12 atribut, dan
 * `style` hanya menerapkan `color`, `background-color`, `background`. Yang
 * TIDAK boleh ada di sini:
 *   - `<script>`, `<style>`, `onclick=`  (tidak dijalankan, dan mengajarkan
 *     cara yang salah)
 *   - komentar `<!-- -->`               (parser mini tidak mengurainya)
 *   - tag seperti `<a>`, `<br>`, `<hr>` (tidak didukung)
 *   - `style="padding:4px"`             (tidak berefek, jadi berbohong)
 *
 * `tests/panggung-semua-materi.test.ts` menjaga seluruh aturan itu untuk M3–M5.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/**
 * Skor tiap langkah: `[langkah, bantuan, konsep, kebebasan]`.
 *
 * Sama dengan M1/M2 supaya artinya satu di seluruh aplikasi. Nilainya NAIK
 * sepanjang materi (§8-3) dan level ujian selalu tertinggi.
 */
function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

/**
 * Halaman yang dipakai berulang di beberapa level dalam satu tahap.
 *
 * DIBAGI PER TAHAP, BUKAN SATU UNTUK SEMUA: level 1–4 memang satu kedai buah,
 * karena tahap itu mengajarkan "memilih" pada satu halaman yang sama — pemain
 * perlu mengenali halaman itu dulu. Begitu masuk tahap berikutnya, halamannya
 * berganti.
 */
/**
 * HALAMAN KEDAI — dipakai level 1, 2, 4, dan 33 (level ulangan).
 *
 * ==================================================================
 * KENAPA HALAMAN INI DIPAKAI BEBERAPA LEVEL, DAN KENAPA TIDAK SEMUA
 * ==================================================================
 *
 * Tahap 1 mengajarkan "MEMILIH elemen" (id, kelas, tag, membaca teks). Empat
 * level pertama sengaja memakai satu halaman yang SAMA supaya pemain sempat
 * mengenali isinya: setelah level 2 ia sudah hafal ada `#judul`, `.buah`, dan
 * `#sapaan`. Kalau setiap level berganti halaman, yang diuji jadi "membaca
 * halaman baru", bukan "memilih elemen".
 *
 * Level 33 sengaja kembali ke halaman ini karena ia level ULANGAN: tiga
 * perubahan pada satu halaman yang sudah dikenal, untuk melihat apakah polanya
 * sudah terbawa.
 *
 * Yang TIDAK boleh: satu halaman dipakai untuk level yang soalnya berbeda
 * jenis (gaya, atribut, kelas). Itu yang membuat materi terasa templat. Karena
 * itu level 3, 5, dan 6 masing-masing punya halamannya sendiri di bawah —
 * tokonya beda, soalnya beda.
 */
const KEDAI = `<header id="kepala">
  <h1 id="judul">Kedai Buah Pak Tani</h1>
  <p id="sapaan">Selamat datang</p>
</header>
<section id="rak">
  <h2 id="judul-rak">Buah hari ini</h2>
  <ul id="daftar-buah">
    <li class="buah" id="apel">Apel</li>
    <li class="buah" id="mangga">Mangga</li>
    <li class="buah" id="jeruk">Jeruk</li>
  </ul>
</section>
<p id="harga">Harga per kilo: 15000</p>
<button id="beli">Beli sekarang</button>`

/** Halaman level 3 — soal memilih lewat NAMA TAG, jadi halamannya sederhana: satu h1 saja. */
const TOKO_ROTI = `<header id="kepala">
  <h1 id="judul">Toko Roti Pagi</h1>
  <p id="jam">Buka pukul 06.00</p>
</header>
<section id="etalase">
  <h2 id="judul-etalase">Roti hangat</h2>
  <ul id="daftar-roti">
    <li class="roti" id="tawar">Roti tawar</li>
    <li class="roti" id="manis">Roti manis</li>
    <li class="roti" id="gandum">Roti gandum</li>
  </ul>
</section>
<p id="harga">Harga mulai 12000</p>
<button id="beli">Beli</button>`

/** Halaman level 5 — soal MEWARNAI TULISAN, jadi ada satu baris harga yang menonjol. */
const TOKO_SAYUR = `<header id="kepala">
  <h1 id="judul">Toko Sayur Bu Rini</h1>
  <p id="catatan">Panen pagi ini</p>
</header>
<section id="rak-sayur">
  <h2 id="judul-rak">Sayur segar</h2>
  <ul id="daftar-sayur">
    <li class="sayur" id="bayam">Bayam</li>
    <li class="sayur" id="kangkung">Kangkung</li>
    <li class="sayur" id="wortel">Wortel</li>
  </ul>
</section>
<p id="harga">Harga per ikat: 3000</p>
<button id="pesan">Pesan</button>`

/** Halaman level 6 — soal MEMBERI LATAR TOMBOL, jadi tombolnya yang jadi pusat perhatian. */
const APOTEK = `<header id="kepala">
  <h1 id="judul">Apotek Sehat</h1>
  <p id="status">Buka 24 jam</p>
</header>
<section id="rak-obat">
  <h2 id="judul-rak">Obat tersedia</h2>
  <ul id="daftar-obat">
    <li class="obat" id="parasetamol">Parasetamol</li>
    <li class="obat" id="vitamin">Vitamin C</li>
    <li class="obat" id="perban">Perban</li>
  </ul>
</section>
<p id="harga">Harga mulai 5000</p>
<button id="beli">Beli obat</button>`

const KEBUN = `<header id="kepala">
  <h1 id="judul">Kebun Bibit</h1>
  <p id="catatan">Stok bibit bulan ini</p>
</header>
<section id="rak-bibit">
  <h2 id="judul-rak">Bibit siap tanam</h2>
  <ul id="daftar-bibit">
    <li class="bibit" id="mangga">Mangga</li>
    <li class="bibit" id="rambutan">Rambutan</li>
    <li class="bibit" id="durian">Durian</li>
  </ul>
</section>
<p id="harga">Harga bibit: 25000</p>
<button id="pesan">Pesan bibit</button>`

/**
 * PAPAN SKOR — dipakai level 9–12.
 *
 * ==================================================================
 * KENAPA TIAP BARIS PUNYA KELAS TAMBAHAN (`lagu-*`)
 * ==================================================================
 *
 * Level 10 mengajarkan MENGHAPUS kelas. Pemeriksa `dom` tidak punya kunci
 * "tidak punya kelas", jadi kelas yang hilang harus dibuktikan lewat CARA
 * LAIN — dan cara yang wajar adalah menghitung elemen yang masih punya kelas
 * itu: `document.querySelectorAll(".tim").length`.
 *
 * Masalahnya: kalau semua baris hanya berkelas `tim`, menghapus kelas dari
 * baris MANA PUN menghasilkan jumlah 2. Terukur: jawaban keliru "hapus dari
 * Tim Merah" DITERIMA sebagai benar oleh §8-2.
 *
 * Karena itu tiap baris membawa kelas uniknya sendiri (`lagu-merah`, dst.).
 * Dengan begitu pemeriksaan bisa memastikan kelas `tim` hilang DARI BARIS YANG
 * DIMINTA: `.lagu-biru.tim` tinggal 0, sedangkan `.lagu-merah.tim` tetap 1.
 */
const PAPAN_SKOR = `<header id="kepala">
  <h1 id="judul">Papan Skor Lomba</h1>
  <p id="babak">Babak penyisihan</p>
</header>
<section id="papan">
  <h2 id="judul-papan">Peringkat sementara</h2>
  <ul id="daftar-skor">
    <li class="tim lagu-merah" id="tim-merah">Tim Merah</li>
    <li class="tim lagu-biru" id="tim-biru">Tim Biru</li>
    <li class="tim lagu-hijau" id="tim-hijau">Tim Hijau</li>
  </ul>
</section>
<p id="juara">Belum ditentukan</p>
<button id="mulai">Mulai babak</button>`

const WARUNG = `<header id="kepala">
  <h1 id="judul">Warung Kopi Senja</h1>
  <p id="status">Buka</p>
</header>
<section id="menu">
  <h2 id="judul-menu">Menu hari ini</h2>
  <ul id="daftar-menu">
    <li class="minuman" id="kopi">Kopi hitam</li>
    <li class="minuman" id="teh">Teh manis</li>
    <li class="minuman" id="jeruk">Es jeruk</li>
  </ul>
</section>
<p id="harga">Mulai dari 8000</p>
<input id="nama-pemesan" type="text" value="" placeholder="Nama pemesan">
<button id="pesan">Pesan</button>`

/**
 * HALAMAN GALERI — dipakai level 16, 18, dan 20.
 *
 * Level 17 dan 19 sengaja TIDAK memakai halaman ini meskipun soalnya juga
 * tentang daftar karya: level 17 mengosongkan wadah dan level 19 menghitung
 * isi, jadi keduanya diberi halaman sendiri (GUDANG_KARYA dan PAMERAN) supaya
 * lima level berurutan tidak terasa mengerjakan satu halaman yang sama.
 */
const GALERI = `<header id="kepala">
  <h1 id="judul">Galeri Lukisan</h1>
  <p id="keterangan">Koleksi tetap</p>
</header>
<section id="ruang">
  <h2 id="judul-ruang">Karya yang dipamerkan</h2>
  <img id="lukisan" src="senja-lama.png" alt="Lukisan lama">
  <ul id="daftar-karya">
    <li class="karya" id="senja">Senja di Pantai</li>
    <li class="karya" id="gunung">Gunung Berkabut</li>
    <li class="karya" id="sawah">Sawah Terasering</li>
  </ul>
</section>
<p id="harga">Harga tiket: 10000</p>
<button id="kunjung">Kunjungi</button>`

/** Halaman level 17 — soal MENGOSONGKAN wadah, jadi ada baki yang masih penuh. */
const GUDANG_KARYA = `<header id="kepala">
  <h1 id="judul">Gudang Karya</h1>
  <p id="catatan">Karya yang menunggu dipajang</p>
</header>
<section id="baki">
  <h2 id="judul-baki">Masih di baki</h2>
  <ul id="daftar-karya">
    <li class="karya" id="karya-a">Pasar Pagi</li>
    <li class="karya" id="karya-b">Sawah Hijau</li>
    <li class="karya" id="karya-c">Nelayan</li>
  </ul>
</section>
<p id="harga">Belum ada yang dipajang</p>
<button id="kosongkan">Kosongkan baki</button>`

/** Halaman level 19 — soal MENGHITUNG isi lalu menuliskannya. */
const PAMERAN = `<header id="kepala">
  <h1 id="judul">Ruang Pameran</h1>
  <p id="keterangan">Ringkasan belum diisi</p>
</header>
<section id="dinding">
  <h2 id="judul-dinding">Karya terpasang</h2>
  <ul id="daftar-karya">
    <li class="karya" id="karya-a">Perahu Kertas</li>
    <li class="karya" id="karya-b">Bukit Hijau</li>
    <li class="karya" id="karya-c">Kota Malam</li>
  </ul>
</section>
<p id="harga">Tiket masuk 8000</p>
<button id="hitung">Hitung karya</button>`

const TUGAS = `<header id="kepala">
  <h1 id="judul">Daftar Tugas Hari Ini</h1>
  <p id="sisa">3 tugas belum selesai</p>
</header>
<section id="daftar">
  <h2 id="judul-daftar">Yang harus dikerjakan</h2>
  <ul id="daftar-tugas">
    <li class="tugas" id="tugas-1">Menyapu halaman</li>
    <li class="tugas" id="tugas-2">Menyiram bunga</li>
    <li class="tugas" id="tugas-3">Memberi makan ikan</li>
  </ul>
</section>
<p id="pesan">Centang satu per satu</p>
<button id="selesai">Tandai selesai</button>`

const PENGATURAN = `<header id="kepala">
  <h1 id="judul">Pengaturan Toko</h1>
  <p id="status" class="lama">Belum disimpan</p>
</header>
<section id="form">
  <h2 id="judul-form">Data toko</h2>
  <ul id="daftar-opsi">
    <li class="opsi" id="nama-toko">Nama toko: Warung Sinar</li>
    <li class="opsi" id="jam-buka">Jam buka: 08.00</li>
    <li class="opsi" id="pajak">Pajak: 10 persen</li>
  </ul>
</section>
<p id="petunjuk">Ubah lalu simpan</p>
<input id="nama-baru" type="text" value="" placeholder="Nama toko baru">
<button id="simpan">Simpan</button>`

const TAMAN = `<header id="kepala">
  <h1 id="judul">Rambu Taman Kota</h1>
  <p id="aturan">Aturan pengunjung</p>
</header>
<section id="daftar-rambu">
  <h2 id="judul-rambu">Yang dilarang</h2>
  <ul id="daftar-larangan">
    <li class="larangan" id="sampah">Membuang sampah</li>
    <li class="larangan" id="petik">Memetik bunga</li>
    <li class="larangan" id="injak">Menginjak rumput</li>
  </ul>
</section>
<p id="denda">Denda: 50000</p>
<button id="setuju">Saya mengerti</button>`

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — MEMILIH ELEMEN (1–4): querySelector dengan id, kelas, tag
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Memilih elemen dengan id',
  instruksi:
    'Di halaman ini ada judul kedai dengan `id="judul"`. Pilih elemen itu dengan `document.querySelector("#judul")`, lalu ganti teksnya menjadi "Kedai Buah Segar".',
  penjelasan: {
    konsep:
      'Halaman web tersusun dari elemen-elemen: judul, paragraf, daftar, tombol. Supaya JavaScript bisa mengubah SATU elemen tertentu, ia harus bisa MENUNJUK elemen itu dulu. Cara menunjuknya adalah `document.querySelector` dengan selektor yang sama seperti di CSS.',
    fungsi:
      'Tanpa cara memilih, JavaScript hanya bisa mengubah semua sekaligus atau tidak sama sekali. Id membuat satu elemen punya nama unik, sehingga kamu bisa mengatakan "yang ini" dengan tepat.',
    caraPakai:
      'Tulis `document.querySelector("#judul")` untuk menunjuk elemen ber-`id="judul"`. Tanda `#` berarti id — sama seperti di CSS. Hasilnya adalah objek elemen, dan objek itu punya properti `textContent` yang berisi teksnya.',
    contoh: {
      keterangan: 'Mengganti nama warung lewat id:',
      kode: 'document.querySelector("#nama-warung").textContent = "Warung Malam"',
      hasil: 'Tulisan di halaman berubah menjadi "Warung Malam"',
    },
    jebakan: [
      'Menulis `querySelector("judul")` tanpa `#` — itu mencari tag `<judul>`, bukan id.',
      'Menulis `querySelector("#Judul")` dengan huruf besar; id membedakan huruf besar-kecil.',
      'Lupa `.textContent` di belakangnya, sehingga memilih elemen tetapi tidak mengubah apa pun.',
    ],
  },
  kodeAwal: `// Panel "Elemen di halaman" menyebutkan id setiap elemen.
// Tanda # berarti id. Contoh: #judul menunjuk <h1 id="judul">.
// Ganti teksnya dengan properti .textContent.

document.querySelector("#judul")`,
  solusiAcuan: `document.querySelector("#judul").textContent = "Kedai Buah Segar"
`,
  pemeriksa: { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Kedai Buah Segar' } } as never,
  skor: skor(0, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Tulis `document.querySelector("#judul")` untuk menunjuk judulnya.',
    'Tambahkan `.textContent = "Kedai Buah Segar"` di belakangnya.',
    'Tanda kutipnya wajib ada, karena teks harus ditulis sebagai teks.',
  ],
  salahUmum: [
    '// Salah: tanpa #, jadi mencari tag <judul> yang tidak ada.\ndocument.querySelector("judul").textContent = "Kedai Buah Segar"\n',
    '// Salah: elemennya dipilih, tetapi teksnya tidak diubah.\ndocument.querySelector("#judul")\n',
    '// Salah: mengubah sapaan, bukan judulnya.\ndocument.querySelector("#sapaan").textContent = "Kedai Buah Segar"\n',
  ],
  /*
    ADEGAN — kenapa manusia + papan.

    Soalnya "mengganti nama kedai". Yang pantas berubah di layar adalah PAPAN
    NAMA KEDAI, dan yang berdiri di dekatnya adalah pemilik kedai. Tidak ada
    apel, tidak ada kelinci: tidak ada di soal.
  */
  adegan: {
    pesan: 'Pak Tani berdiri di depan kedainya. Namanya tertulis di papan atas.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'NAMA KEDAI' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KEDAI,
    elemen: [
      { selektor: '#judul', keterangan: 'judul kedai (h1) — nama yang mau diganti' },
      { selektor: '#sapaan', keterangan: 'kalimat sapaan di bawah judul' },
      { selektor: '#harga', keterangan: 'keterangan harga per kilo' },
      { selektor: '#beli', keterangan: 'tombol beli' },
    ],
  },
})

level.push({
  nomor: 2,
  judul: 'Memilih dengan kelas',
  instruksi:
    'Ketiga buah punya kelas `buah`. Pilih buah yang PERTAMA muncul (Apel) dengan `document.querySelector(".buah")`, lalu ganti teksnya menjadi "Apel Merah Segar".',
  penjelasan: {
    konsep:
      'Selain id, elemen bisa punya KELAS. Banyak elemen boleh memakai kelas yang sama — di halaman ini ketiga buah berkelas `buah`. `querySelector` dengan kelas mengembalikan elemen PERTAMA yang cocok, bukan semuanya.',
    fungsi:
      'Kelas berguna ketika kamu ingin memperlakukan beberapa elemen dengan aturan yang sama, tetapi juga ingin memilih satu di antaranya. Id hanya boleh dipakai sekali, kelas boleh berulang.',
    caraPakai:
      'Tulis `document.querySelector(".buah")` — titik berarti kelas. Hasilnya elemen pertama di halaman yang punya kelas itu. Urutannya mengikuti urutan di HTML, dari atas ke bawah.',
    contoh: {
      keterangan: 'Mengganti nama produk pertama berkelas "produk":',
      kode: 'document.querySelector(".produk").textContent = "Produk Unggulan"',
      hasil: 'Hanya produk PERTAMA yang berubah; dua lainnya tetap',
    },
    jebakan: [
      'Memakai `#` untuk kelas, atau `.` untuk id — keduanya menghasilkan `null`.',
      'Mengira `.buah` mengubah ketiga buah; ia hanya mengambil yang pertama.',
      'Menulis `.buah[0]` — indeks hanya berlaku pada hasil `querySelectorAll`.',
    ],
  },
  kodeAwal: `// Titik (.) berarti KELAS, pagar (#) berarti ID.
// Ketiga buah berkelas "buah". querySelector mengambil yang PERTAMA.
// Yang pertama di halaman ini adalah Apel.

document.querySelector(".buah").textContent = `,
  solusiAcuan: `document.querySelector(".buah").textContent = "Apel Merah Segar"
`,
  pemeriksa: { tipe: 'dom', selektor: '#apel', harapan: { teks: 'Apel Merah Segar' } } as never,
  skor: skor(0, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Tulis `document.querySelector(".buah")` — pakai titik, bukan pagar.',
    '`.buah` mengambil Apel, karena Apel yang pertama di daftar.',
    'Lengkapi dengan `.textContent = "Apel Merah Segar"`.',
  ],
  salahUmum: [
    '// Salah: memakai # untuk kelas, jadi tidak ada yang cocok.\ndocument.querySelector("#buah").textContent = "Apel Merah Segar"\n',
    '// Salah: mengubah Mangga (id mangga), bukan yang pertama.\ndocument.querySelector("#mangga").textContent = "Apel Merah Segar"\n',
    '// Salah: memilih dengan tag li pertama, yaitu item yang sama — tetapi teksnya salah.\ndocument.querySelector("li").textContent = "Apel Segar"\n',
  ],
  adegan: {
    pesan: 'Keranjang apel di meja. Satu apel dipilih dari sekumpulan yang sama.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1, label: 'BUAH' },
      { jenis: 'apel', jumlah: 3, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEDAI,
    elemen: [
      { selektor: '.buah', keterangan: 'ketiga buah sekaligus (kelas yang sama)', jumlah: 3 },
      { selektor: '#apel', keterangan: 'buah pertama — Apel' },
      { selektor: '#mangga', keterangan: 'buah kedua — Mangga' },
      { selektor: '#jeruk', keterangan: 'buah ketiga — Jeruk' },
    ],
  },
})

level.push({
  nomor: 3,
  judul: 'Memilih dengan nama tag',
  instruksi:
    'Kamu juga bisa memilih berdasarkan JENIS elemennya. Halaman toko roti ini punya satu `<h1>`. Pilih dengan `document.querySelector("h1")`, lalu ganti teksnya menjadi "Toko Roti Tutup".',
  penjelasan: {
    konsep:
      'Tanpa `#` dan tanpa `.`, `querySelector` mencari berdasarkan NAMA TAG: `h1`, `p`, `li`, `button`. Kalau ada beberapa tag yang sama, yang dikembalikan tetap yang pertama.',
    fungsi:
      'Memilih lewat tag berguna ketika kamu tidak tahu id-nya, atau ketika elemennya memang cuma satu di halaman. Ini juga cara paling cepat memeriksa "apakah halaman ini punya h1".',
    caraPakai:
      'Tulis nama tag apa adanya di dalam tanda kutip: `document.querySelector("h1")`. Tidak perlu kurung sudut — `"<h1>"` justru tidak akan cocok.',
    contoh: {
      keterangan: 'Mengganti kalimat pembuka pertama di halaman:',
      kode: 'document.querySelector("p").textContent = "Silakan masuk"',
      hasil: 'Paragraf PERTAMA di halaman berubah; paragraf lain tetap',
    },
    jebakan: [
      'Menulis `querySelector("<h1>")` dengan kurung sudut — itu bukan selektor.',
      'Menulis nama tag dengan huruf besar seperti `"H1"`; selektor tag tidak membedakan besar-kecil, tetapi salah tulis tetap gagal.',
      'Mengira `"h1"` memilih semua judul; ia hanya yang pertama.',
    ],
  },
  kodeAwal: `// Nama tag ditulis apa adanya, tanpa # dan tanpa < >.
// Contoh: "h1" menunjuk elemen <h1> pertama di halaman.

document.querySelector("h1").textContent = `,
  solusiAcuan: `document.querySelector("h1").textContent = "Toko Roti Tutup"
`,
  pemeriksa: { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Toko Roti Tutup' } } as never,
  skor: skor(0, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Tulis `document.querySelector("h1")`.',
    'Jangan pakai `#` atau `.` — ini nama tag.',
    'Lengkapi dengan `.textContent = "Toko Roti Tutup"`.',
  ],
  salahUmum: [
    '// Salah: kurung sudut bukan bagian dari selektor.\ndocument.querySelector("<h1>").textContent = "Toko Roti Tutup"\n',
    '// Salah: memakai id yang tidak ada di halaman ini.\ndocument.querySelector("#h1").textContent = "Toko Roti Tutup"\n',
    '// Salah: mengubah subjudul h2, bukan h1.\ndocument.querySelector("h2").textContent = "Toko Roti Tutup"\n',
  ],
  adegan: {
    pesan: 'Papan toko roti berganti tulisan. Satu papan, satu tulisan baru.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'TUTUP' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: TOKO_ROTI,
    elemen: [
      { selektor: 'h1', keterangan: 'satu-satunya h1 di halaman — judul toko roti' },
      { selektor: '#judul', keterangan: 'judul yang sama, dilihat lewat id-nya' },
      { selektor: 'h2', keterangan: 'h2 — subjudul etalase, bukan sasaran soal' },
    ],
  },
})

level.push({
  nomor: 4,
  judul: 'Membaca teks sebelum mengubahnya',
  instruksi:
    'Sapaan di halaman berisi "Selamat datang". Baca dulu teksnya dengan `.textContent`, lalu ubah menjadi teks lama + " di Kedai Buah" sehingga hasilnya "Selamat datang di Kedai Buah".',
  penjelasan: {
    konsep:
      '`textContent` bukan hanya untuk menulis — ia juga bisa DIBACA. `document.querySelector("#sapaan").textContent` menghasilkan teks yang sedang terpampang. Jadi kamu bisa memakai teks lama sebagai bahan teks baru.',
    fungsi:
      'Ini dasar dari semua yang hidup: menambahkan jumlah ("3 barang" menjadi "4 barang"), menambahkan nama pemesan, atau mengecek apakah teksnya sudah benar. Kalau kamu hanya bisa menimpa, teks lama selalu hilang.',
    caraPakai:
      'Simpan dulu ke variabel: `let lama = document.querySelector("#sapaan").textContent`. Lalu tulis ulang dengan gabungan: `.textContent = lama + " di Kedai Buah"`. Tanda `+` menyambung teks.',
    contoh: {
      keterangan: 'Menambahkan nama kota ke kalimat yang sudah ada:',
      kode: 'let el = document.querySelector("#kota")\nlet lama = el.textContent\nel.textContent = lama + " - Jawa Barat"',
      hasil: 'Kalimat lama tetap ada, dengan tambahan di belakangnya',
    },
    jebakan: [
      'Menulis `.textContent = "Selamat datang di Kedai Buah"` langsung — hasilnya benar, tetapi kamu tidak belajar membaca. Soal ini menerima keduanya; petunjuknya tetap menyarankan membaca.',
      'Lupa memberi spasi pada sambungannya, sehingga menjadi "Selamat datangdi Kedai Buah".',
      'Membaca setelah menimpa, sehingga teks lamanya sudah hilang.',
    ],
  },
  kodeAwal: `// .textContent bisa DIBACA dan DITULIS.
// Baca dulu teks lamanya, simpan ke variabel, lalu tulis gabungannya.
// Jangan lupa spasi sebelum kata sambung.

let lama = 
let el = document.querySelector("#sapaan")
el.textContent = lama + `,
  solusiAcuan: `let el = document.querySelector("#sapaan")
let lama = el.textContent
el.textContent = lama + " di Kedai Buah"
`,
  pemeriksa: { tipe: 'dom', selektor: '#sapaan', harapan: { teks: 'Selamat datang di Kedai Buah' } } as never,
  skor: skor(1, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Baca dulu: `let lama = document.querySelector("#sapaan").textContent`.',
    'Lalu tulis ulang: `.textContent = lama + " di Kedai Buah"`.',
    'Awal kata sambungnya harus ada spasi: `" di Kedai Buah"`.',
  ],
  salahUmum: [
    '// Salah: tanpa spasi, jadi kata menempel.\ndocument.querySelector("#sapaan").textContent = "Selamat datangdi Kedai Buah"\n',
    '// Salah: teks lama hilang karena ditimpa.\ndocument.querySelector("#sapaan").textContent = "di Kedai Buah"\n',
    '// Salah: menyambung ke elemen, bukan ke teksnya.\ndocument.querySelector("#sapaan").textContent + " di Kedai Buah"\n',
  ],
  adegan: {
    pesan: 'Papan sapaan di depan kedai. Tulisannya bertambah, bukan diganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SELAMAT DATANG' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEDAI,
    elemen: [
      { selektor: '#sapaan', keterangan: 'sapaan yang mau ditambah keterangan kedai' },
      { selektor: '#judul', keterangan: 'judul kedai — jangan diubah di soal ini' },
      { selektor: '#harga', keterangan: 'keterangan harga' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — MENGUBAH GAYA (5–8): .style.color, .style.backgroundColor
// ---------------------------------------------------------------------------

level.push({
  nomor: 5,
  judul: 'Mengubah warna tulisan',
  instruksi:
    'Harga sayur di halaman ini perlu dibuat menonjol. Pilih `#harga`, lalu ubah warnanya dengan `.style.color = "red"`.',
  penjelasan: {
    konsep:
      'Setiap elemen punya properti `style`. Mengisi properti di dalamnya sama dengan menulis CSS langsung pada elemen itu — tetapi dari JavaScript, setelah halaman tampil.',
    fungsi:
      'Warna bisa memberi tahu keadaan tanpa satu kata pun: harga diskon berwarna merah, stok habis berwarna abu-abu, jawaban benar berwarna hijau. Ini cara termurah membuat halaman terasa menanggapi kode.',
    caraPakai:
      'Tulis `el.style.color = "red"`. Nama properti CSS yang memakai tanda hubung ditulis tanpa hubung dan huruf besar di kata kedua: `background-color` menjadi `backgroundColor`. Warna bisa ditulis sebagai nama (`"red"`, `"gold"`) atau kode (`"#c00"`).',
    contoh: {
      keterangan: 'Menandai tulisan peringatan berwarna merah:',
      kode: 'let peringatan = document.querySelector("#peringatan")\nperingatan.style.color = "red"',
      hasil: 'Tulisan peringatan berubah merah di halaman',
    },
    jebakan: [
      'Menulis `.style.color = red` tanpa tanda kutip — `red` dianggap nama variabel.',
      'Menulis `.style.color: "red"` dengan titik dua; itu sintaks CSS, bukan JavaScript.',
      'Menulis `.style.font-color` — nama propertinya `color`, bukan `font-color`.',
    ],
  },
  kodeAwal: `// Warna diatur lewat .style.color, bukan .color.
// Nilainya harus teks, jadi pakai tanda kutip: "red".

document.querySelector("#harga").style.color = `,
  solusiAcuan: `document.querySelector("#harga").style.color = "red"
`,
  pemeriksa: { tipe: 'dom', selektor: '#harga', harapan: { gaya: 'color' } } as never,
  skor: skor(1, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Pilih elemennya dulu: `document.querySelector("#harga")`.',
    'Tambahkan `.style.color`.',
    'Isi dengan teks berwarna: `= "red"`.',
  ],
  salahUmum: [
    '// Salah: tanpa tanda kutip, red dianggap variabel yang tidak ada.\ndocument.querySelector("#harga").style.color = red\n',
    '// Salah: memakai titik dua ala CSS.\ndocument.querySelector("#harga").style.color: "red"\n',
    '// Salah: mewarnai judul, bukan harga.\ndocument.querySelector("#judul").style.color = "red"\n',
  ],
  adegan: {
    pesan: 'Papan harga di toko sayur. Warnanya berubah supaya pembeli langsung melihat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'HARGA' },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TOKO_SAYUR,
    elemen: [
      { selektor: '#harga', keterangan: 'harga sayur yang mau diwarnai' },
      { selektor: '#judul', keterangan: 'judul toko sayur' },
      { selektor: '#pesan', keterangan: 'tombol pesan' },
    ],
  },
})

level.push({
  nomor: 6,
  judul: 'Mengubah warna latar',
  instruksi:
    'Supaya tombol beli obat terlihat paling penting, beri latar kuning: pilih `#beli` lalu ubah `.style.backgroundColor = "gold"`.',
  penjelasan: {
    konsep:
      'Selain `color` (warna tulisan), ada `backgroundColor` (warna latar). Keduanya berbeda: `color` mewarnai hurufnya, `backgroundColor` mewarnai kotak di belakangnya.',
    fungsi:
      'Tombol utama di sebuah halaman biasanya diberi latar mencolok, sedangkan tombol kedua dibuat biasa. Itu bukan hiasan — ia memberi tahu mata mana yang harus ditekan lebih dulu.',
    caraPakai:
      'Tulis `el.style.backgroundColor = "gold"`. Nama CSS-nya `background-color`; tanda hubungnya hilang dan `c` pada `color` menjadi besar. Nama `backgroundColor` TIDAK boleh ditulis `background-color` dalam JavaScript.',
    contoh: {
      keterangan: 'Menandai baris terpilih dengan latar terang:',
      kode: 'let baris = document.querySelector("#baris-terpilih")\nbaris.style.backgroundColor = "lightyellow"',
      hasil: 'Baris itu punya kotak latar kuning muda',
    },
    jebakan: [
      'Memakai `.style.background-color` — tanda hubung bukan bagian dari nama properti JavaScript.',
      'Memakai `.style.color` padahal yang diminta latarnya.',
      'Menulis nilai tanpa tanda kutip.',
    ],
  },
  kodeAwal: `// background-color di CSS ditulis backgroundColor di JavaScript.
// color       -> mewarnai HURUF
// backgroundColor -> mewarnai KOTAK di belakangnya

document.querySelector("#beli").style.backgroundColor = `,
  solusiAcuan: `document.querySelector("#beli").style.backgroundColor = "gold"
`,
  pemeriksa: { tipe: 'dom', selektor: '#beli', harapan: { gaya: 'background-color' } } as never,
  skor: skor(1, 1, 1, 0),
  xp: 15,
  petunjuk: [
    'Pilih tombolnya: `document.querySelector("#beli")`.',
    'Pakai `.style.backgroundColor` — perhatikan huruf C besar di tengah.',
    'Isi dengan `"gold"`.',
  ],
  salahUmum: [
    '// Salah: tanda hubung tidak sah di nama properti JavaScript.\ndocument.querySelector("#beli").style.background-color = "gold"\n',
    '// Salah: hanya mewarnai hurufnya, latarnya tidak berubah.\ndocument.querySelector("#beli").style.color = "gold"\n',
    '// Salah: nilai tanpa tanda kutip.\ndocument.querySelector("#beli").style.backgroundColor = gold\n',
  ],
  adegan: {
    pesan: 'Tombol di apotek diberi warna supaya terlihat paling penting.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'BELI' },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: APOTEK,
    elemen: [
      { selektor: '#beli', keterangan: 'tombol beli obat yang mau diberi latar' },
      { selektor: '#harga', keterangan: 'keterangan harga' },
      { selektor: '#judul', keterangan: 'judul apotek' },
    ],
  },
})

level.push({
  nomor: 7,
  judul: 'Mengubah dua gaya sekaligus',
  instruksi:
    'Judul rak buah perlu ditonjolkan: buat hurufnya `"green"` DAN latarnya `"lightyellow"`. Keduanya lewat `.style` pada `#judul-rak`.',
  penjelasan: {
    konsep:
      'Properti `style` boleh diisi berkali-kali. Setiap baris mengisi satu properti, dan semuanya dipakai bersama. Tidak ada yang saling menimpa kecuali nama propertinya sama.',
    fungsi:
      'Keadaan yang rumit hampir selalu perlu lebih dari satu perubahan: warna huruf, warna latar, ukuran. Menulisnya sebagai beberapa baris membuat kodenya mudah dibaca dan mudah diubah kemudian.',
    caraPakai:
      'Tulis objeknya ke variabel dulu supaya tidak mengulang `querySelector`: `let el = document.querySelector("#judul-rak")`. Lalu `el.style.color = "green"` dan `el.style.backgroundColor = "lightyellow"`.',
    contoh: {
      keterangan: 'Dua gaya pada satu elemen yang sama:',
      kode: 'let kotak = document.querySelector("#kotak")\nkotak.style.color = "white"\nkotak.style.backgroundColor = "navy"',
      hasil: 'Tulisan putih di atas kotak biru tua',
    },
    jebakan: [
      'Memilih ulang elemennya di setiap baris — boleh, tetapi mudah salah ketik.',
      'Hanya mengisi salah satu dari dua gaya yang diminta.',
      'Mengira gaya kedua menghapus yang pertama; yang diisi adalah properti berbeda.',
    ],
  },
  kodeAwal: `// Satu elemen, dua properti gaya. Keduanya dipakai bersama.
// Simpan elemennya di variabel supaya tidak menulis querySelector dua kali.

let judulRak = document.querySelector("#judul-rak")
judulRak.style.color = 
judulRak.style.backgroundColor = `,
  solusiAcuan: `let judulRak = document.querySelector("#judul-rak")
judulRak.style.color = "green"
judulRak.style.backgroundColor = "lightyellow"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#judul-rak', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#judul-rak', harapan: { gaya: 'background-color' } },
    ],
  } as never,
  skor: skor(1, 1, 1, 1),
  xp: 20,
  petunjuk: [
    'Baris pertama: `judulRak.style.color = "green"`.',
    'Baris kedua: `judulRak.style.backgroundColor = "lightyellow"`.',
    'Dua-duanya harus terisi — soal ini memeriksa keduanya.',
  ],
  salahUmum: [
    '// Salah: hanya warna latar, hurufnya tidak diubah.\nlet judulRak = document.querySelector("#judul-rak")\njudulRak.style.backgroundColor = "lightyellow"\n',
    '// Salah: yang diubah judul kedai, bukan judul rak.\ndocument.querySelector("#judul").style.color = "green"\ndocument.querySelector("#judul").style.backgroundColor = "lightyellow"\n',
    '// Salah: warna latar ditulis dengan tanda hubung.\nlet judulRak = document.querySelector("#judul-rak")\njudulRak.style.color = "green"\njudulRak.style.background-color = "lightyellow"\n',
  ],
  adegan: {
    pesan: 'Papan rak di kebun bibit diberi dua warna sekaligus.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'RAK BIBIT' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '#judul-rak', keterangan: 'judul rak bibit — diberi dua gaya' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
      { selektor: '.bibit', keterangan: 'ketiga bibit', jumlah: 3 },
    ],
  },
})

level.push({
  nomor: 8,
  judul: 'Mewarnai semua isi daftar',
  instruksi:
    'Ketiga bibit perlu diwarnai hijau semuanya. Pakai `document.querySelectorAll(".bibit")`, lalu `.forEach` untuk mengisi `.style.color = "green"` pada tiap elemen.',
  penjelasan: {
    konsep:
      '`querySelectorAll` mengembalikan SEMUA elemen yang cocok, bukan satu. Hasilnya bisa diulang dengan `.forEach`. Inilah cara mengubah banyak elemen sekaligus dengan aturan yang sama.',
    fungsi:
      'Daftar berisi puluhan baris tidak mungkin diwarnai satu per satu. Dengan `querySelectorAll` + `forEach`, satu aturan berlaku untuk semuanya — dan kalau nanti ada baris baru, aturannya tetap sama.',
    caraPakai:
      'Tulis `document.querySelectorAll(".bibit").forEach(function (el) { el.style.color = "green" })`. Parameter `el` berganti untuk setiap elemen: pertama Mangga, lalu Rambutan, lalu Durian.',
    contoh: {
      keterangan: 'Memberi latar yang sama ke semua baris tabel:',
      kode: 'document.querySelectorAll(".baris").forEach(function (b) {\n  b.style.backgroundColor = "lightgray"\n})',
      hasil: 'Semua baris berkelas "baris" berlatar abu-abu muda',
    },
    jebakan: [
      'Memakai `querySelector(".bibit")` — itu hanya satu elemen, sisanya tidak berubah.',
      'Lupa parameter `el` di dalam `forEach`, lalu memanggil `querySelector` di dalamnya.',
      'Menulis `.style.color` pada hasil `querySelectorAll` — hasilnya kumpulan, bukan satu elemen.',
    ],
  },
  kodeAwal: `// querySelectorAll -> SEMUA yang cocok.
// forEach -> kerjakan sesuatu untuk tiap elemen, satu per satu.

document.querySelectorAll(".bibit").forEach(function (el) {
  el.style.color = 
})`,
  solusiAcuan: `document.querySelectorAll(".bibit").forEach(function (el) {
  el.style.color = "green"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#mangga', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#rambutan', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#durian', harapan: { gaya: 'color' } },
    ],
  } as never,
  skor: skor(1, 1, 1, 1),
  xp: 20,
  petunjuk: [
    'Mulai dengan `document.querySelectorAll(".bibit")`.',
    'Sambung dengan `.forEach(function (el) { … })`.',
    'Di dalamnya: `el.style.color = "green"`.',
  ],
  salahUmum: [
    '// Salah: querySelector hanya mengambil satu, jadi hanya Mangga yang hijau.\ndocument.querySelector(".bibit").style.color = "green"\n',
    '// Salah: memberi gaya pada kumpulan, bukan pada tiap elemen.\ndocument.querySelectorAll(".bibit").style.color = "green"\n',
    '// Salah: mewarnai judul rak, bukan isi daftar.\ndocument.querySelector("#judul-rak").style.color = "green"\n',
  ],
  adegan: {
    pesan: 'Tiga bibit di baris tanam, semuanya diberi tanda hijau.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: KEBUN,
    elemen: [
      { selektor: '.bibit', keterangan: 'ketiga bibit — semuanya diwarnai', jumlah: 3 },
      { selektor: '#mangga', keterangan: 'bibit Mangga' },
      { selektor: '#rambutan', keterangan: 'bibit Rambutan' },
      { selektor: '#durian', keterangan: 'bibit Durian' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — KELAS: classList.add / remove / toggle / contains (9–12)
// ---------------------------------------------------------------------------

level.push({
  nomor: 9,
  judul: 'Menambah kelas',
  instruksi:
    'Tim Merah baru saja menang, jadi barisnya perlu ditandai. Tambahkan kelas `"menang"` pada `#tim-merah` dengan `.classList.add("menang")`.',
  penjelasan: {
    konsep:
      'Kelas adalah label yang bisa dipasang dan dilepas pada elemen. `classList.add` memasang satu label tanpa menghapus label lain. Di CSS, label itu dipakai untuk menentukan rupa — jadi memasang kelas sama dengan mengubah penampilan, tanpa menulis warna satu per satu.',
    fungsi:
      'Ini cara yang rapi menandai KEADAAN: menang, terpilih, habis, selesai. Kodenya cukup menambah satu kelas, dan seluruh gaya untuk keadaan itu sudah disiapkan di CSS.',
    caraPakai:
      'Tulis `el.classList.add("menang")`. Nama kelasnya teks, jadi pakai tanda kutip. Kamu bisa menambah beberapa sekaligus: `classList.add("menang", "sorot")`.',
    contoh: {
      keterangan: 'Menandai satu produk sebagai habis:',
      kode: 'document.querySelector("#produk-a").classList.add("habis")',
      hasil: 'Elemen itu kini punya kelas tambahan "habis", kelas lamanya tetap',
    },
    jebakan: [
      'Menulis `el.class = "menang"` — itu MENGGANTI semua kelas, bukan menambah.',
      'Menulis `el.classList.add(menang)` tanpa tanda kutip.',
      'Memakai `classList.push` — nama metode yang benar `add`.',
    ],
  },
  kodeAwal: `// classList.add menambah label TANPA menghapus label lain.
// Nama kelas adalah teks, jadi pakai tanda kutip.

document.querySelector("#tim-merah").classList.add(`,
  solusiAcuan: `document.querySelector("#tim-merah").classList.add("menang")
`,
  pemeriksa: { tipe: 'dom', selektor: '#tim-merah', harapan: { kelas: 'menang' } } as never,
  skor: skor(1, 2, 1, 1),
  xp: 20,
  petunjuk: [
    'Pilih baris timnya: `document.querySelector("#tim-merah")`.',
    'Sambung dengan `.classList.add(`.',
    'Isi dengan `"menang")` — tanda kutip dan kurung tutupnya jangan lupa.',
  ],
  salahUmum: [
    '// Salah: menimpa seluruh kelas, sehingga kelas "tim" hilang.\ndocument.querySelector("#tim-merah").class = "menang"\n',
    '// Salah: tanpa tanda kutip, menang dianggap variabel.\ndocument.querySelector("#tim-merah").classList.add(menang)\n',
    '// Salah: menandai tim biru, bukan tim merah.\ndocument.querySelector("#tim-biru").classList.add("menang")\n',
  ],
  adegan: {
    pesan: 'Satu tim di garis finis diberi tanda kemenangan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'JUARA' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#tim-merah', keterangan: 'baris Tim Merah — diberi kelas menang' },
      { selektor: '#tim-biru', keterangan: 'baris Tim Biru' },
      { selektor: '.tim', keterangan: 'ketiga baris tim', jumlah: 3 },
    ],
  },
})

level.push({
  nomor: 10,
  judul: 'Menghapus kelas',
  instruksi:
    'Baris Tim Biru sudah tidak berstatus pilihan. Hapus kelas `"tim"` dari `#tim-biru` dengan `.classList.remove("tim")`.',
  penjelasan: {
    konsep:
      'Kalau `add` memasang label, `remove` melepasnya. Elemen dan isinya tetap ada — yang hilang hanya labelnya. Ini penting: menghapus kelas BUKAN menghapus elemen.',
    fungsi:
      'Keadaan sering berbalik: barang yang tadi habis sekarang tersedia, tugas yang tadi selesai dibuka lagi. Untuk semua itu kamu melepas label, bukan menghapus datanya.',
    caraPakai:
      'Tulis `el.classList.remove("tim")`. Kalau kelasnya memang tidak ada, tidak terjadi apa-apa dan tidak ada galat — jadi aman dipanggil berulang.',
    contoh: {
      keterangan: 'Membuka kembali produk yang tadinya habis:',
      kode: 'document.querySelector("#produk-b").classList.remove("habis")',
      hasil: 'Kelas "habis" hilang; elemen dan teksnya tetap ada',
    },
    jebakan: [
      'Memakai `delete` atau `.remove()` — itu menghapus ELEMEN dari halaman.',
      'Memakai `.classList.add("tim")` padahal kelasnya mau dilepas.',
      'Menghapus kelas pada baris tim yang salah.',
    ],
  },
  kodeAwal: `// remove MELEPAS label, bukan menghapus elemennya.
// Bandingkan: el.remove() menghapus elemen dari halaman.

document.querySelector("#tim-biru").classList.`,
  solusiAcuan: `document.querySelector("#tim-biru").classList.remove("tim")
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      /*
        YANG DIPERIKSA: kelas "tim" HILANG dari baris yang benar, dan HANYA
        dari baris itu.

        ==================================================================
        CACAT YANG DICEGAH (terukur di §8-2, dua kali)
        ==================================================================

        Percobaan 1: hanya `jumlah: 2` pada `.tim`. Jawaban keliru
        `document.querySelector("#tim-biru").remove()` — yang MENGHAPUS
        elemennya — juga menghasilkan 2, jadi DITERIMA.

        Percobaan 2: ditambah `#tim-biru` bertes "Tim Biru". Jawaban keliru
        `document.querySelector("#tim-merah").classList.remove("tim")` —
        melepas kelas dari baris yang SALAH — menghasilkan `.tim` = 2 juga,
        dan elemen #tim-biru masih utuh, jadi DITERIMA lagi.

        Percobaan 3: hitungan selektor bertumpuk — `.lagu-biru.tim` harus 0
        sedangkan `.lagu-merah.tim` tetap 1. Ini MEMBUKTIKAN kelasnya lepas
        dari baris yang benar. Tetapi `jumlah: 0` MUSTAHIL LULUS: `periksaDom`
        lebih dulu menolak dengan "Elemen tidak ada di halaman hasil" sebelum
        `jumlah` sempat dibaca. Jadi §8-1 (solusi acuan lulus) malah gagal.

        Percobaan 4 (ini): `periksaDom` diberi kunci `ada`, yang memang dibuat
        untuk keperluan ini — `ada: 0` berarti "selektor ini TIDAK BOLEH cocok
        dengan apa pun". Karena `ada` tidak mencari `jumlah` dulu, ia bisa
        membuktikan KETIADAAN tanpa tertahan pemeriksaan "elemen tidak ada".
      */
      { tipe: 'dom', selektor: '.lagu-biru.tim', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '.lagu-merah.tim', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '.lagu-hijau.tim', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#tim-biru', harapan: { teks: 'Tim Biru' } },
    ],
  } as never,
  skor: skor(1, 2, 1, 1),
  xp: 20,
  petunjuk: [
    'Pilih barisnya: `document.querySelector("#tim-biru")`.',
    'Sambung dengan `.classList.remove(`.',
    'Isi dengan `"tim")`, lalu periksa: baris tim yang berkelas tinggal dua.',
  ],
  salahUmum: [
    '// Salah: classList.add justru menambah, kelasnya sudah ada jadi tidak berubah.\ndocument.querySelector("#tim-biru").classList.add("tim")\n',
    '// Salah: remove() tanpa classList menghapus ELEMEN dari halaman.\ndocument.querySelector("#tim-biru").remove()\n',
    '// Salah: melepas kelas dari tim merah, bukan tim biru.\ndocument.querySelector("#tim-merah").classList.remove("tim")\n',
  ],
  adegan: {
    pesan: 'Satu tim kehilangan tanda keanggotaan. Tiga manusia tetap berdiri.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SISA TIM' },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '.tim', keterangan: 'baris yang berkelas tim — setelah dihapus tinggal 2' },
      { selektor: '#tim-biru', keterangan: 'baris Tim Biru — kelasnya mau dilepas' },
      { selektor: '#tim-merah', keterangan: 'baris Tim Merah' },
    ],
  },
})

level.push({
  nomor: 11,
  judul: 'Membalik kelas (toggle)',
  instruksi:
    'Babak baru dimulai, jadi penanda `"babak-baru"` perlu dipasang pada papan skor `#papan`. Pakai `document.querySelector("#papan").classList.toggle("babak-baru")`.',
  penjelasan: {
    konsep:
      '`classList.toggle` memasang kelas bila BELUM ada, dan melepasnya bila SUDAH ada. Satu perintah untuk dua keadaan — inilah yang dipakai tombol "pilih / batal pilih".',
    fungsi:
      'Untuk tombol yang ditekan berulang — mode gelap, menu buka-tutup, suara nyala-mati — `toggle` menghilangkan kebutuhan menulis `if` panjang. Kamu tidak perlu tahu keadaan sebelumnya.',
    caraPakai:
      'Tulis `el.classList.toggle("pilihan")`. Kalau kelasnya belum ada, ia dipasang; kalau sudah ada, ia dilepas. Hasilnya bisa dibaca: `true` bila sekarang terpasang.',
    contoh: {
      keterangan: 'Tombol mode gelap yang bisa dinyalakan dan dimatikan:',
      kode: 'document.querySelector("#halaman").classList.toggle("gelap")',
      hasil: 'Pertama dipanggil: kelas "gelap" terpasang. Dipanggil lagi: terlepas',
    },
    jebakan: [
      'Menulis `toggle` dengan tanda kutip yang tidak sepasang.',
      'Mengira `toggle` selalu memasang; ia membalik keadaan.',
      'Memakai `add` berulang — kelasnya tetap ada, tidak pernah terlepas.',
    ],
  },
  kodeAwal: `// toggle = balik keadaan.
// Belum ada -> dipasang.  Sudah ada -> dilepas.

document.querySelector("#papan").classList.toggle(`,
  solusiAcuan: `document.querySelector("#papan").classList.toggle("babak-baru")
`,
  pemeriksa: { tipe: 'dom', selektor: '#papan', harapan: { kelas: 'babak-baru' } } as never,
  skor: skor(1, 2, 1, 1),
  xp: 20,
  petunjuk: [
    'Pilih papannya: `document.querySelector("#papan")`.',
    'Sambung dengan `.classList.toggle(`.',
    'Isi dengan `"babak-baru")`.',
  ],
  salahUmum: [
    '// Salah: nama kelasnya salah ketik, jadi kelas yang diminta tidak terpasang.\ndocument.querySelector("#papan").classList.toggle("babakbaru")\n',
    '// Salah: membalik kelas pada daftar skor, bukan pada papan.\ndocument.querySelector("#daftar-skor").classList.toggle("babak-baru")\n',
    '// Salah: menimpa seluruh kelas papan, bukan membalik satu kelas.\ndocument.querySelector("#papan").class = "babak-baru"\n',
  ],
  /*
    Catatan penyusunan — mengapa `pemeriksa` hanya `kelas: 'babak-baru'`.

    `toggle` pada kelas yang BELUM ada menghasilkan keadaan yang sama persis
    dengan `add`. Artinya untuk soal "pasang penanda babak baru" tidak ada cara
    membedakan keduanya setelah kode dijalankan sekali: keduanya benar-benar
    menghasilkan halaman yang sama. Yang membedakan hanya pemakaian BERULANG.

    Versi pertama daftar ini memuat `classList.add(...)` sebagai jawaban keliru
    — dan §8-2 menolaknya dengan benar, karena jawaban itu memang LOLOS. Jadi
    jawaban itu diganti dengan yang benar-benar menghasilkan halaman berbeda.
    Pelajaran `toggle` tetap disampaikan lewat penjelasan + jebakan ("add
    berulang tidak pernah melepas"), bukan lewat pemeriksa yang berpura-pura
    bisa membedakannya.
  */
  adegan: {
    pesan: 'Papan skor memasuki babak baru. Satu papan, satu penanda berubah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BABAK BARU' },
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#papan', keterangan: 'kotak papan skor — diberi penanda babak baru' },
      { selektor: '#daftar-skor', keterangan: 'daftar tim di dalam papan' },
      { selektor: '#babak', keterangan: 'keterangan babak' },
    ],
  },
})

level.push({
  nomor: 12,
  judul: 'Memeriksa kelas dengan contains',
  instruksi:
    'Periksa dulu apakah `#daftar-skor` punya kelas `"tim"`. Kalau TIDAK punya, tambahkan kelas `"kosong"`. Tulis dengan `if` dan `classList.contains("tim")`.',
  penjelasan: {
    konsep:
      '`classList.contains` menjawab dengan `true` atau `false`: apakah elemen ini punya kelas tersebut. Jawaban itu bisa langsung dipakai sebagai syarat `if`.',
    fungsi:
      'Sebelum mengubah sesuatu, sering kali kamu harus tahu keadaannya dulu: sudah ditandai atau belum, sudah selesai atau belum. `contains` adalah cara membacanya. Tanpa itu, kamu akan memasang kelas yang sama berulang kali atau melepas yang seharusnya dipertahankan.',
    caraPakai:
      'Tulis `if (el.classList.contains("tim")) { … } else { … }`. Kamu juga bisa membalik dengan `!`: `if (!el.classList.contains("tim"))`.',
    contoh: {
      keterangan: 'Menandai baris yang belum punya kelas "diperiksa":',
      kode: 'let baris = document.querySelector("#baris-3")\nif (!baris.classList.contains("diperiksa")) {\n  baris.classList.add("diperiksa")\n}',
      hasil: 'Kelas "diperiksa" hanya ditambahkan bila belum ada',
    },
    jebakan: [
      'Menulis `classList.contains = "tim"` — itu menimpa metode, bukan memeriksa.',
      'Lupa tanda `!` padahal maksudnya "kalau belum punya".',
      'Menaruh `contains` di luar `if`, sehingga jawabannya tidak dipakai.',
    ],
  },
  kodeAwal: `// contains menjawab true / false.
// #daftar-skor TIDAK punya kelas "tim", jadi cabang if-nya yang jalan.

let kotakSkor = document.querySelector("#daftar-skor")
if (!kotakSkor.classList.contains("tim")) {
  kotakSkor.classList.add(`,
  solusiAcuan: `let kotakSkor = document.querySelector("#daftar-skor")
if (!kotakSkor.classList.contains("tim")) {
  kotakSkor.classList.add("kosong")
}
`,
  pemeriksa: { tipe: 'dom', selektor: '#daftar-skor', harapan: { kelas: 'kosong' } } as never,
  skor: skor(2, 2, 1, 1),
  xp: 25,
  petunjuk: [
    '`document.querySelector("#daftar-skor")` disimpan ke `kotakSkor`.',
    'Syaratnya: `!kotakSkor.classList.contains("tim")`.',
    'Isi cabangnya: `kotakSkor.classList.add("kosong")`.',
  ],
  salahUmum: [
    '// Salah: syarat tanpa ! tidak pernah terpenuhi, jadi kelas tidak dipasang.\nlet kotakSkor = document.querySelector("#daftar-skor")\nif (kotakSkor.classList.contains("tim")) {\n  kotakSkor.classList.add("kosong")\n}\n',
    '// Salah: menimpa metode contains, bukan memeriksanya.\nlet kotakSkor = document.querySelector("#daftar-skor")\nif (!kotakSkor.classList.contains = "tim") {\n  kotakSkor.classList.add("kosong")\n}\n',
    '// Salah: yang diberi kelas "kosong" adalah daftar tim, bukan kotak papan.\nlet kotakSkor = document.querySelector("#daftar-skor")\nif (!kotakSkor.classList.contains("tim")) {\n  document.querySelector("#daftar-skor").classList.add("penuh")\n}\n',
  ],
  adegan: {
    pesan: 'Papan skor dicek dulu keadaannya, baru diberi tanda.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'KOSONG?' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAPAN_SKOR,
    elemen: [
      { selektor: '#daftar-skor', keterangan: 'daftar tim — dicek lalu diberi kelas kosong' },
      { selektor: '.tim', keterangan: 'baris yang PUNYA kelas tim', jumlah: 3 },
      { selektor: '#papan', keterangan: 'kotak papan skor' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — ATRIBUT: setAttribute, getAttribute, .value (13–16)
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'Mengubah atribut dengan setAttribute',
  instruksi:
    'Judul warung perlu keterangan tambahan saat kursor diarahkan ke sana. Pakai `setAttribute("title", "Warung Kopi Senja — buka 24 jam")` pada `#judul`.',
  penjelasan: {
    konsep:
      'Selain teks dan gaya, elemen punya ATRIBUT: `id`, `class`, `src`, `title`, `value`. `setAttribute(nama, nilai)` menulis atribut apa pun. `title` adalah teks yang muncul sebagai keterangan saat kursor berhenti di atas elemen.',
    fungsi:
      'Sebagian informasi tidak muat di teks yang terlihat — keterangan tambahan, alamat gambar, tujuan tautan. Atribut menyimpan itu. Mengubah atribut sama dengan mengubah DATA elemen, bukan hanya rupanya.',
    caraPakai:
      'Tulis `el.setAttribute("title", "keterangan")`. Kedua argumennya teks. Untuk membaca, pakai `el.getAttribute("title")` — hasilnya teks atau `null` bila belum ada.',
    contoh: {
      keterangan: 'Memberi keterangan pada gambar galeri:',
      kode: 'document.querySelector("#foto-utama").setAttribute("alt", "Pemandangan pantai saat senja")',
      hasil: 'Gambar itu punya atribut alt berisi keterangan tadi',
    },
    jebakan: [
      'Menulis `el.setAttribute("title = keterangan")` — nama dan nilainya dua argumen terpisah.',
      'Menulis `el.title = keterangan` tanpa tanda kutip pada nilainya.',
      'Memakai `.textContent` padahal yang diminta atribut, bukan teks yang terlihat.',
    ],
  },
  kodeAwal: `// setAttribute menerima DUA argumen: nama atribut dan nilainya.
// Keduanya teks, jadi pakai tanda kutip.

document.querySelector("#judul").setAttribute(`,
  solusiAcuan: `document.querySelector("#judul").setAttribute("title", "Warung Kopi Senja — buka 24 jam")
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#judul',
    harapan: { title: 'Warung Kopi Senja — buka 24 jam' },
  } as never,
  skor: skor(2, 2, 1, 1),
  xp: 25,
  petunjuk: [
    'Pilih judulnya: `document.querySelector("#judul")`.',
    'Panggil `.setAttribute(` dengan dua argumen.',
    'Isinya: `"title", "Warung Kopi Senja — buka 24 jam")`.',
  ],
  salahUmum: [
    '// Salah: hanya satu argumen, jadi tidak ada nama atributnya.\ndocument.querySelector("#judul").setAttribute("Warung Kopi Senja — buka 24 jam")\n',
    '// Salah: mengubah teks yang terlihat, bukan atributnya.\ndocument.querySelector("#judul").textContent = "Warung Kopi Senja — buka 24 jam"\n',
    '// Salah: atributnya dipasang pada paragraf status, bukan judul.\ndocument.querySelector("#status").setAttribute("title", "Warung Kopi Senja — buka 24 jam")\n',
  ],
  adegan: {
    pesan: 'Papan nama warung diberi keterangan tambahan di baliknya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'KOPI SENJA' },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: WARUNG,
    elemen: [
      { selektor: '#judul', keterangan: 'judul warung — diberi atribut title' },
      { selektor: '#status', keterangan: 'status buka / tutup' },
      { selektor: '#nama-pemesan', keterangan: 'kolom nama pemesan' },
    ],
  },
})

level.push({
  nomor: 14,
  judul: 'Membaca atribut dengan getAttribute',
  instruksi:
    'Kolom pemesan punya `placeholder` berisi "Nama pemesan". Baca isi placeholder itu dengan `getAttribute("placeholder")`, lalu tulis ke `#status` dengan awalan "Menunggu: ".',
  penjelasan: {
    konsep:
      '`getAttribute("nama")` membaca atribut dan mengembalikan teksnya. Ini kebalikan dari `setAttribute`. Hasilnya bisa disimpan ke variabel dan dipakai di mana saja, termasuk digabung dengan teks lain.',
    fungsi:
      'Kadang nilai yang kamu butuhkan sudah tertulis di halaman tetapi tidak terlihat — misalnya `data-nama` pada kartu produk, atau `alt` pada gambar. Membacanya lebih baik daripada menuliskannya ulang, karena tidak bisa berbeda.',
    caraPakai:
      'Tulis `let isi = el.getAttribute("placeholder")`. Bila atributnya tidak ada, hasilnya `null` — perhatikan itu saat menggabungkan teks, karena `null` ikut menjadi teks "null".',
    contoh: {
      keterangan: 'Membaca nama produk dari atribut data:',
      kode: 'let kartu = document.querySelector("#kartu-1")\nlet nama = kartu.getAttribute("data-nama")\ndocument.querySelector("#judul").textContent = "Produk: " + nama',
      hasil: 'Judul berubah memakai nama yang dibaca dari atribut',
    },
    jebakan: [
      'Menulis `getAttribute("placeholder = Nama pemesan")` — hanya nama atributnya yang masuk.',
      'Memakai `el.placeholder()` seolah metode, padahal tanpa tanda kurung.',
      'Menulis atribut yang tidak ada, lalu mendapat `null` dan hasilnya "Menunggu: null".',
    ],
  },
  kodeAwal: `// getAttribute MEMBACA, setAttribute MENULIS.
// Hasil getAttribute berupa teks, jadi bisa disambung dengan +.

let kolom = document.querySelector("#nama-pemesan")
let petunjuk = kolom.getAttribute(`,
  solusiAcuan: `let kolom = document.querySelector("#nama-pemesan")
let petunjuk = kolom.getAttribute("placeholder")
document.querySelector("#status").textContent = "Menunggu: " + petunjuk
`,
  pemeriksa: { tipe: 'dom', selektor: '#status', harapan: { teks: 'Menunggu: Nama pemesan' } } as never,
  skor: skor(2, 2, 1, 1),
  xp: 25,
  petunjuk: [
    'Baca dulu: `kolom.getAttribute("placeholder")`, simpan ke `petunjuk`.',
    'Lalu tulis ke status: `.textContent = "Menunggu: " + petunjuk`.',
    'Jangan lupa spasinya setelah titik dua.',
  ],
  salahUmum: [
    '// Salah: nama atribut dan nilainya digabung dalam satu argumen.\nlet kolom = document.querySelector("#nama-pemesan")\nlet petunjuk = kolom.getAttribute("placeholder = Nama pemesan")\ndocument.querySelector("#status").textContent = "Menunggu: " + petunjuk\n',
    '// Salah: membaca atribut yang tidak ada, hasilnya null.\nlet kolom = document.querySelector("#nama-pemesan")\nlet petunjuk = kolom.getAttribute("nama")\ndocument.querySelector("#status").textContent = "Menunggu: " + petunjuk\n',
    '// Salah: teks aslinya ditimpa, bukan disambung.\ndocument.querySelector("#status").textContent = "Menunggu"\n',
  ],
  adegan: {
    pesan: 'Pelayan membaca papan pesanan yang sudah tersedia.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'PESANAN' },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: WARUNG,
    elemen: [
      { selektor: '#nama-pemesan', keterangan: 'kolom isian dengan placeholder' },
      { selektor: '#status', keterangan: 'status warung — tempat hasil ditulis' },
      { selektor: '#judul', keterangan: 'judul warung' },
    ],
  },
})

level.push({
  nomor: 15,
  judul: 'Mengisi isi kolom dengan .value',
  instruksi:
    'Kolom nama pemesan perlu terisi otomatis dengan "Siti". Isi dengan `document.querySelector("#nama-pemesan").value = "Siti"`.',
  penjelasan: {
    konsep:
      'Untuk elemen isian seperti `<input>`, yang dibaca dan ditulis bukan `textContent`, melainkan `.value` — isi kolomnya. `textContent` pada input tidak mengubah apa yang tampak di kolom.',
    fungsi:
      'Mengisi kolom otomatis dipakai di mana-mana: mengingat nama pengguna, mengisi tanggal hari ini, mengosongkan formulir setelah dikirim. Tanpa `.value`, formulir harus diisi ulang setiap kali.',
    caraPakai:
      'Tulis `el.value = "Siti"`. Untuk membaca isinya: `let isi = el.value`. Nilainya selalu teks, walaupun kolomnya berisi angka.',
    contoh: {
      keterangan: 'Mengosongkan kolom setelah dikirim:',
      kode: 'document.querySelector("#catatan").value = ""',
      hasil: 'Kolom catatan menjadi kosong lagi',
    },
    jebakan: [
      'Memakai `.textContent` pada input — tidak ada yang berubah di kolom.',
      'Menulis `.value = Siti` tanpa tanda kutip.',
      'Memakai `setAttribute("value", …)` pada level ini; itu mengubah atribut awalnya, bukan isi kolom. Soal memeriksa isi kolom.',
    ],
  },
  kodeAwal: `// Untuk <input>, isinya adalah .value — bukan .textContent.

document.querySelector("#nama-pemesan").value = `,
  solusiAcuan: `document.querySelector("#nama-pemesan").value = "Siti"
`,
  pemeriksa: { tipe: 'dom', selektor: '#nama-pemesan', harapan: { nilai: 'Siti' } } as never,
  skor: skor(2, 2, 1, 2),
  xp: 25,
  petunjuk: [
    'Pilih kolomnya: `document.querySelector("#nama-pemesan")`.',
    'Pakai `.value`, bukan `.textContent`.',
    'Isi dengan `= "Siti"`.',
  ],
  salahUmum: [
    '// Salah: textContent tidak mengisi kolom isian.\ndocument.querySelector("#nama-pemesan").textContent = "Siti"\n',
    '// Salah: nilai tanpa tanda kutip.\ndocument.querySelector("#nama-pemesan").value = Siti\n',
    '// Salah: mengisi status, bukan kolom pemesan.\ndocument.querySelector("#status").textContent = "Siti"\n',
  ],
  adegan: {
    pesan: 'Papan pesanan sudah terisi nama sebelum pelanggan datang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SITI' },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: WARUNG,
    elemen: [
      { selektor: '#nama-pemesan', keterangan: 'kolom isian — diisi lewat .value' },
      { selektor: '#status', keterangan: 'status warung' },
      { selektor: '#pesan', keterangan: 'tombol pesan' },
    ],
  },
})

level.push({
  nomor: 16,
  judul: 'Mengganti gambar dan keterangannya',
  instruksi:
    'Galeri perlu gambar baru. Pada elemen `#lukisan`, ubah `src` menjadi `"senja-baru.png"` dan `alt` menjadi `"Senja di pantai"` — pakai `setAttribute` untuk keduanya.',
  penjelasan: {
    konsep:
      'Gambar (`<img>`) menyimpan dua informasi penting di atribut: `src` (alamat gambarnya) dan `alt` (keterangan bila gambar gagal tampil). Keduanya diubah dengan `setAttribute`.',
    fungsi:
      '`alt` bukan hiasan: ia yang dibaca pembaca layar untuk pengguna tunanetra, dan yang muncul saat gambar lambat dimuat. Mengubah gambar tanpa mengubah `alt` membuat keterangannya berbohong.',
    caraPakai:
      'Tulis dua baris: `el.setAttribute("src", "senja-baru.png")` lalu `el.setAttribute("alt", "Senja di pantai")`. Menulis `el.src = "…"` juga sah, tetapi soal meminta bentuk `setAttribute` supaya polanya jelas.',
    contoh: {
      keterangan: 'Mengganti foto profil beserta keterangannya:',
      kode: 'let foto = document.querySelector("#foto-profil")\nfoto.setAttribute("src", "budi-baru.png")\nfoto.setAttribute("alt", "Foto Budi")',
      hasil: 'Gambar berganti dan keterangannya ikut benar',
    },
    jebakan: [
      'Hanya mengubah `src` sehingga keterangannya masih menyebut gambar lama.',
      'Menulis kedua atribut dalam satu `setAttribute` — hanya pasangan pertama yang dipakai.',
      'Mengubah `title` padahal yang diminta `alt`.',
    ],
  },
  kodeAwal: `// Gambar punya dua atribut penting:
//   src -> alamat gambar
//   alt -> keterangan bila gambar gagal tampil

let lukisan = document.querySelector("#lukisan")
lukisan.setAttribute("src", `,
  solusiAcuan: `let lukisan = document.querySelector("#lukisan")
lukisan.setAttribute("src", "senja-baru.png")
lukisan.setAttribute("alt", "Senja di pantai")
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#lukisan', harapan: { src: 'senja-baru.png' } },
      { tipe: 'dom', selektor: '#lukisan', harapan: { alt: 'Senja di pantai' } },
    ],
  } as never,
  skor: skor(2, 2, 1, 2),
  xp: 25,
  petunjuk: [
    'Baris pertama: `lukisan.setAttribute("src", "senja-baru.png")`.',
    'Baris kedua: `lukisan.setAttribute("alt", "Senja di pantai")`.',
    'Dua-duanya diperiksa, jadi jangan hanya satu.',
  ],
  salahUmum: [
    '// Salah: hanya src yang diubah, alt masih keterangan gambar lama.\nlet lukisan = document.querySelector("#lukisan")\nlukisan.setAttribute("src", "senja-baru.png")\n',
    '// Salah: dua atribut dijejalkan dalam satu panggilan.\nlet lukisan = document.querySelector("#lukisan")\nlukisan.setAttribute("src", "senja-baru.png", "alt", "Senja di pantai")\n',
    '// Salah: mengubah title, bukan alt.\nlet lukisan = document.querySelector("#lukisan")\nlukisan.setAttribute("src", "senja-baru.png")\nlukisan.setAttribute("title", "Senja di pantai")\n',
  ],
  adegan: {
    pesan: 'Satu lukisan diganti di dinding galeri. Keterangannya ikut diganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'LUKISAN' },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    gerak: 'tumbuh',
  },
  panggung: {
    html: GALERI,
    elemen: [
      { selektor: '#lukisan', keterangan: 'elemen gambar — ubah src dan alt' },
      { selektor: '#keterangan', keterangan: 'keterangan koleksi' },
      { selektor: '#judul', keterangan: 'judul galeri' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — MENGISI WADAH: innerHTML dan textContent (17–20)
// ---------------------------------------------------------------------------

level.push({
  nomor: 17,
  judul: 'Mengosongkan wadah dengan textContent',
  instruksi:
    'Baki karya di gudang perlu dikosongkan dulu sebelum diisi ulang. Kosongkan `#daftar-karya` dengan `.textContent = ""`.',
  penjelasan: {
    konsep:
      'Mengisi `textContent` dengan teks kosong (`""`) MENGHAPUS semua isi di dalam elemen — termasuk elemen-elemen anaknya. Elemennya sendiri tetap ada; hanya isinya yang hilang.',
    fungsi:
      'Sebelum memperbarui daftar dari data baru, kamu harus mengosongkan yang lama. Kalau tidak, isinya menumpuk: daftar lama ditambah daftar baru, dan pemain melihat karya ganda.',
    caraPakai:
      'Tulis `el.textContent = ""`. Tanda kutip dua tanpa isi di antaranya berarti "teks kosong". Ini juga cara tercepat mengosongkan wadah sebelum diisi dengan perulangan.',
    contoh: {
      keterangan: 'Mengosongkan keranjang belanja sebelum mengisi ulang:',
      kode: 'document.querySelector("#keranjang").textContent = ""',
      hasil: 'Keranjang menjadi kosong; elemen keranjangnya tetap ada',
    },
    jebakan: [
      'Memakai `" "` berisi spasi — masih ada isinya, walau tidak terlihat. Pemeriksa merapikan spasi, jadi kesalahan ini tidak tertangkap di sini; tetapi di layar isinya memang belum kosong.',
      'Memakai `el.remove()` — itu menghapus WADAHNYA, sehingga tidak bisa diisi lagi.',
      'Mengisi dengan nama variabel yang tidak ada, sehingga isinya menjadi "undefined".',
    ],
  },
  kodeAwal: `// Teks kosong ditulis "" -- dua tanda kutip tanpa isi.
// Ini mengosongkan ISI elemen, bukan menghapus elemennya.

document.querySelector("#daftar-karya").textContent = `,
  solusiAcuan: `document.querySelector("#daftar-karya").textContent = ""
`,
  pemeriksa: { tipe: 'dom', selektor: '#daftar-karya', harapan: { teks: '' } } as never,
  skor: skor(2, 2, 2, 2),
  xp: 25,
  petunjuk: [
    'Pilih daftarnya: `document.querySelector("#daftar-karya")`.',
    'Pakai `.textContent = ` di belakangnya.',
    'Isi dengan `""` — dua tanda kutip tanpa spasi di antaranya.',
  ],
  salahUmum: [
    '// Salah: mengosongkan judul baki, bukan daftar karyanya.\ndocument.querySelector("#judul-baki").textContent = ""\n',
    '// Salah: menghapus wadahnya, bukan mengosongkan isinya.\ndocument.querySelector("#daftar-karya").remove()\n',
    '// Salah: mengosongkan satu karya saja, daftarnya masih berisi dua.\ndocument.querySelector(".karya").textContent = ""\n',
  ],
  adegan: {
    pesan: 'Baki di gudang dikosongkan sebelum karya baru dipasang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'KOSONG' },
      { jenis: 'bunga', jumlah: 0, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: GUDANG_KARYA,
    elemen: [
      { selektor: '#daftar-karya', keterangan: 'daftar karya di baki — dikosongkan' },
      { selektor: '.karya', keterangan: 'ketiga karya yang akan hilang', jumlah: 3 },
      { selektor: '#judul-baki', keterangan: 'judul baki' },
    ],
  },
})

level.push({
  nomor: 18,
  judul: 'Mengisi wadah dengan innerHTML',
  instruksi:
    'Isi `#daftar-karya` dengan satu karya baru: `<li class="karya">Danau Pagi</li>`. Gunakan `innerHTML`.',
  penjelasan: {
    konsep:
      '`innerHTML` mengisi wadah dengan HTML, bukan dengan teks biasa. Bedanya besar: teks `<li>Danau Pagi</li>` akan benar-benar menjadi elemen daftar, bukan tulisan yang menampakkan tanda kurungnya.',
    fungsi:
      'Dengan `innerHTML` kamu bisa membuat beberapa elemen sekaligus dari satu potong teks. Ini yang dipakai saat menampilkan daftar hasil pencarian, komentar, atau baris tabel.',
    caraPakai:
      'Tulis `el.innerHTML = "<li class=\\"karya\\">Danau Pagi</li>"`. Perhatikan: karena teks HTML-nya berisi tanda kutip, tanda kutip di dalamnya harus diberi garis miring (`\\"`).',
    contoh: {
      keterangan: 'Mengisi kotak pesan dengan dua paragraf:',
      kode: 'document.querySelector("#kotak").innerHTML = "<p>Satu</p><p>Dua</p>"',
      hasil: 'Kotak berisi DUA paragraf, bukan tulisan tanda kurung',
    },
    jebakan: [
      'Lupa meng-escape tanda kutip di dalamnya, sehingga teksnya terpotong di tengah.',
      'Memakai `textContent` — hasilnya tanda-tag tampil sebagai tulisan biasa.',
      'Menulis `<li class="karya">Danau Pagi</li>` tanpa penutup `</li>`.',
    ],
  },
  kodeAwal: `// innerHTML mengisi wadah dengan HTML sungguhan.
// Tanda kutip di DALAM teks HTML harus diberi garis miring: \\"

document.querySelector("#daftar-karya").innerHTML = `,
  solusiAcuan: `document.querySelector("#daftar-karya").innerHTML = "<li class=\\"karya\\">Danau Pagi</li>"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar-karya', harapan: { teks: 'Danau Pagi' } },
      { tipe: 'dom', selektor: '.karya', harapan: { jumlah: 1 } },
    ],
  } as never,
  skor: skor(2, 2, 2, 2),
  xp: 25,
  petunjuk: [
    'Isi dengan teks HTML: `<li class="karya">Danau Pagi</li>`.',
    'Tanda kutip pada `class` harus di-escape: `class=\\"karya\\"`.',
    'Seluruh teks HTML dibungkus tanda kutip luar.',
  ],
  salahUmum: [
    '// Salah: memakai textContent, tanda tag tampil sebagai tulisan biasa.\ndocument.querySelector("#daftar-karya").textContent = "<li class=\\"karya\\">Danau Pagi</li>"\n',
    '// Salah: tanpa escape, tanda kutip memotong teksnya di tengah.\ndocument.querySelector("#daftar-karya").innerHTML = "<li class="karya">Danau Pagi</li>"\n',
    '// Salah: mengisi daftar tugas, bukan daftar karya galeri.\ndocument.querySelector("#daftar-tugas").innerHTML = "<li class=\\"karya\\">Danau Pagi</li>"\n',
  ],
  adegan: {
    pesan: 'Satu karya baru dipasang di dinding galeri.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'DANAU PAGI' },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: GALERI,
    elemen: [
      { selektor: '#daftar-karya', keterangan: 'daftar karya — diisi lewat innerHTML' },
      { selektor: '.karya', keterangan: 'karya di daftar — setelah diisi tinggal 1', jumlah: 3 },
      { selektor: '#keterangan', keterangan: 'keterangan koleksi' },
    ],
  },
})

level.push({
  nomor: 19,
  judul: 'Menggabung teks ke dalam wadah',
  instruksi:
    'Tulis ringkasan ke `#keterangan` di ruang pameran: gabungkan jumlah karya dengan teks. Isi `#keterangan` dengan `"Karya dipasang: " + jumlah`, di mana `jumlah` adalah `document.querySelectorAll(".karya").length`.',
  penjelasan: {
    konsep:
      'Nilai dari DOM bisa dipakai kembali sebagai bahan DOM. Panjang daftar dibaca dengan `querySelectorAll(...).length`, lalu hasilnya disambung dengan teks memakai `+` dan ditulis ke elemen lain.',
    fungsi:
      'Ini yang membuat halaman bisa MELAPORKAN keadaannya sendiri: "ada 3 karya", "ada 7 item belum selesai". Tanpa kemampuan ini, angka di halaman harus ditulis tangan dan cepat atau lambat tidak cocok lagi dengan kenyataan.',
    caraPakai:
      'Tulis `let jumlah = document.querySelectorAll(".karya").length`. Lalu `document.querySelector("#keterangan").textContent = "Karya dipamerkan: " + jumlah`.',
    contoh: {
      keterangan: 'Menghitung baris tabel lalu menuliskannya:',
      kode: 'let jumlah = document.querySelectorAll(".baris").length\ndocument.querySelector("#ringkasan").textContent = "Jumlah baris: " + jumlah',
      hasil: 'Ringkasan menyebut angka yang benar sesuai isi tabel',
    },
    jebakan: [
      'Memakai `querySelector` — hasilnya satu elemen, dan `.length`-nya bukan jumlah baris.',
      'Lupa `.length` sehingga yang tersambung adalah objek elemen.',
      'Menulis angkanya langsung (`"Karya dipamerkan: 3"`) — benar untuk saat ini, tetapi bukan yang diminta soal.',
    ],
  },
  kodeAwal: `// .length pada hasil querySelectorAll = JUMLAH elemen yang cocok.
// Nilai itu disambung ke teks dengan +.

let jumlah = document.querySelectorAll(".karya").length
document.querySelector("#keterangan").textContent = `,
  solusiAcuan: `let jumlah = document.querySelectorAll(".karya").length
document.querySelector("#keterangan").textContent = "Karya dipasang: " + jumlah
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#keterangan',
    harapan: { teks: 'Karya dipasang: 3' },
  } as never,
  skor: skor(2, 2, 2, 2),
  xp: 30,
  petunjuk: [
    '`jumlah` sudah berisi panjang daftar, yaitu 3.',
    'Tulis `"Karya dipasang: " + jumlah` — perhatikan spasi setelah titik dua.',
    'Tanda `+` menyambung teks dengan angka.',
  ],
  salahUmum: [
    '// Salah: querySelector mengambil satu elemen, length-nya bukan jumlah karya.\nlet jumlah = document.querySelector(".karya").length\ndocument.querySelector("#keterangan").textContent = "Karya dipasang: " + jumlah\n',
    '// Salah: lupa .length, jadi yang tersambung objek elemen.\nlet jumlah = document.querySelectorAll(".karya")\ndocument.querySelector("#keterangan").textContent = "Karya dipasang: " + jumlah\n',
    '// Salah: ditulis ke judul dinding, bukan keterangan.\nlet jumlah = document.querySelectorAll(".karya").length\ndocument.querySelector("#judul-dinding").textContent = "Karya dipasang: " + jumlah\n',
  ],
  adegan: {
    pesan: 'Papan keterangan ruang pameran menyebut berapa karya yang terpasang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 KARYA' },
      { jenis: 'kupuKupu', jumlah: 3, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PAMERAN,
    elemen: [
      { selektor: '.karya', keterangan: 'ketiga karya di dinding — dihitung panjangnya', jumlah: 3 },
      { selektor: '#keterangan', keterangan: 'keterangan — tempat ringkasan ditulis' },
      { selektor: '#daftar-karya', keterangan: 'daftar karyanya sendiri' },
    ],
  },
})

level.push({
  nomor: 20,
  judul: 'Memilih satu dari kumpulan',
  instruksi:
    'Ambil karya KEDUA dari daftar. Simpan hasil `document.querySelectorAll(".karya")` ke `semuaKarya`, lalu ubah `semuaKarya[1]` menjadi "Gunung Berkabut Tebal".',
  penjelasan: {
    konsep:
      'Hasil `querySelectorAll` bisa diambil satu per satu memakai indeks dalam kurung siku. Indeks dimulai dari NOL: `[0]` adalah yang pertama, `[1]` yang kedua.',
    fungsi:
      'Sering kali kamu perlu mengubah satu baris tertentu tanpa menyentuh yang lain — menggarisbawahi baris ke-2, mewarnai pemenang pertama. Indeks memberi kamu pegangan pada posisi, tanpa bergantung pada id.',
    caraPakai:
      'Tulis `let semua = document.querySelectorAll(".karya")`. Lalu `semua[1].textContent = "…"`. Ingat: `[1]` adalah yang KEDUA, bukan yang pertama.',
    contoh: {
      keterangan: 'Memberi tanda pada hasil pencarian ketiga:',
      kode: 'let hasil = document.querySelectorAll(".hasil")\nhasil[2].style.color = "green"',
      hasil: 'Hasil pencarian nomor tiga berwarna hijau, dua lainnya tetap',
    },
    jebakan: [
      'Memakai `[1]` untuk yang pertama — yang pertama adalah `[0]`.',
      'Memakai kurung biasa: `semua(1)` — itu memanggil fungsi, bukan mengambil isi.',
      'Memakai `querySelectorAll(".karya")[1]` dua kali; boleh, tetapi menyimpannya di variabel lebih jelas.',
    ],
  },
  kodeAwal: `// Indeks dimulai dari 0.
// [0] pertama, [1] KEDUA, [2] ketiga.

let semuaKarya = document.querySelectorAll(".karya")
semuaKarya[1].textContent = `,
  solusiAcuan: `let semuaKarya = document.querySelectorAll(".karya")
semuaKarya[1].textContent = "Gunung Berkabut Tebal"
`,
  pemeriksa: { tipe: 'dom', selektor: '#gunung', harapan: { teks: 'Gunung Berkabut Tebal' } } as never,
  skor: skor(2, 3, 2, 2),
  xp: 30,
  petunjuk: [
    'Elemen kedua di daftar adalah Gunung Berkabut.',
    'Tulis `semuaKarya[1]`, bukan `semuaKarya[2]`.',
    'Lengkapi: `.textContent = "Gunung Berkabut Tebal"`.',
  ],
  salahUmum: [
    '// Salah: [0] adalah karya pertama (Senja), bukan yang kedua.\nlet semuaKarya = document.querySelectorAll(".karya")\nsemuaKarya[0].textContent = "Gunung Berkabut Tebal"\n',
    '// Salah: kurung biasa memanggil fungsi, bukan mengambil isi.\nlet semuaKarya = document.querySelectorAll(".karya")\nsemuaKarya(1).textContent = "Gunung Berkabut Tebal"\n',
    '// Salah: yang diubah karya ketiga (Sawah).\nlet semuaKarya = document.querySelectorAll(".karya")\nsemuaKarya[2].textContent = "Gunung Berkabut Tebal"\n',
  ],
  adegan: {
    pesan: 'Satu karya di urutan kedua diganti judulnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'KARYA 2' },
      { jenis: 'burung', jumlah: 1, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: GALERI,
    elemen: [
      { selektor: '.karya', keterangan: 'ketiga karya — ambil yang kedua', jumlah: 3 },
      { selektor: '#senja', keterangan: 'karya pertama (indeks 0)' },
      { selektor: '#gunung', keterangan: 'karya kedua (indeks 1)' },
      { selektor: '#sawah', keterangan: 'karya ketiga (indeks 2)' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — BEKERJA DENGAN DAFTAR TUGAS (21–24): gabungan semua yang dipelajari
// ---------------------------------------------------------------------------

level.push({
  nomor: 21,
  judul: 'Menandai satu tugas selesai',
  instruksi:
    'Tugas pertama (`#tugas-1`) sudah dikerjakan. Tambahkan kelas `"selesai"` pada elemen itu, lalu ubah teks `#sisa` menjadi "2 tugas belum selesai".',
  penjelasan: {
    konsep:
      'Satu keadaan di halaman sering perlu dua perubahan sekaligus: label pada barisnya, dan ringkasan di atasnya. Keduanya ditulis sebagai dua baris kode, dan keduanya harus benar.',
    fungsi:
      'Inilah bentuk pekerjaan sehari-hari di halaman web: mengubah data, lalu memperbarui SEMUA tempat yang menampilkan data itu. Kalau hanya satu yang diperbarui, halaman jadi tidak konsisten dan pemain bingung.',
    caraPakai:
      'Baris pertama memasang kelas: `el.classList.add("selesai")`. Baris kedua menulis ringkasan: `document.querySelector("#sisa").textContent = "2 tugas belum selesai"`.',
    contoh: {
      keterangan: 'Menandai satu barang terkirim beserta ringkasannya:',
      kode: 'document.querySelector("#barang-1").classList.add("terkirim")\ndocument.querySelector("#ringkasan").textContent = "1 barang terkirim"',
      hasil: 'Baris pertama bertanda, dan ringkasan di atas ikut berubah',
    },
    jebakan: [
      'Hanya memasang kelas tanpa memperbarui ringkasan.',
      'Menulis `classList.add("selesai")` pada `#sisa`, bukan pada tugasnya.',
      'Memakai `class = "selesai"` yang menimpa kelas `tugas`.',
    ],
  },
  kodeAwal: `// Satu keadaan, dua tempat:
//   1. baris tugasnya diberi kelas "selesai"
//   2. ringkasan di atas ikut diperbarui

document.querySelector("#tugas-1").classList.add(`,
  solusiAcuan: `document.querySelector("#tugas-1").classList.add("selesai")
document.querySelector("#sisa").textContent = "2 tugas belum selesai"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-1', harapan: { kelas: 'selesai' } },
      { tipe: 'dom', selektor: '#sisa', harapan: { teks: '2 tugas belum selesai' } },
    ],
  } as never,
  skor: skor(2, 3, 2, 2),
  xp: 30,
  petunjuk: [
    'Baris pertama: `document.querySelector("#tugas-1").classList.add("selesai")`.',
    'Baris kedua memperbarui ringkasan ke `#sisa`.',
    'Teksnya: `"2 tugas belum selesai"`, karena satu sudah selesai dari tiga.',
  ],
  salahUmum: [
    '// Salah: kelas terpasang, tetapi ringkasannya tidak diperbarui.\ndocument.querySelector("#tugas-1").classList.add("selesai")\n',
    '// Salah: kelas dipasang di ringkasan, bukan di baris tugas.\ndocument.querySelector("#sisa").classList.add("selesai")\ndocument.querySelector("#sisa").textContent = "2 tugas belum selesai"\n',
    '// Salah: ringkasan ditulis ulang tanpa memperbarui kelasnya.\ndocument.querySelector("#sisa").textContent = "2 tugas belum selesai"\n',
  ],
  adegan: {
    pesan: 'Satu tugas dicentang. Tumpukan tugas di meja berkurang satu.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '#tugas-1', keterangan: 'tugas pertama — diberi kelas selesai' },
      { selektor: '#sisa', keterangan: 'ringkasan jumlah tugas — diperbarui' },
      { selektor: '.tugas', keterangan: 'ketiga baris tugas', jumlah: 3 },
    ],
  },
})

level.push({
  nomor: 22,
  judul: 'Mewarnai tugas yang belum selesai',
  instruksi:
    'Semua tugas perlu diwarnai `"orange"` supaya terlihat belum selesai. Pakai `querySelectorAll(".tugas")` + `forEach`.',
  penjelasan: {
    konsep:
      'Pekerjaan yang sama untuk banyak elemen ditulis SEKALI di dalam `forEach`. Ini pola yang akan kamu pakai terus: pilih semua, lalu terapkan aturan.',
    fungsi:
      'Tanpa pola ini, daftar berisi dua puluh baris berarti dua puluh baris kode — dan satu baris baru nanti tidak akan ikut terwarnai. Dengan pola ini, semuanya mengikuti satu aturan.',
    caraPakai:
      'Tulis `document.querySelectorAll(".tugas").forEach(function (el) { el.style.color = "orange" })`. Kamu juga bisa memakai panah: `.forEach((el) => …)`.',
    contoh: {
      keterangan: 'Memberi huruf miring ke semua judul kecil:',
      kode: 'document.querySelectorAll(".catatan").forEach(function (el) {\n  el.style.color = "gray"\n})',
      hasil: 'Semua elemen berkelas "catatan" berwarna abu-abu',
    },
    jebakan: [
      'Memakai `querySelector` — hanya tugas pertama yang berubah.',
      'Lupa `.style` lalu menulis `.color` langsung pada elemen.',
      'Menaruh `el.style.color` di LUAR `forEach`, sehingga `el` tidak dikenal.',
    ],
  },
  kodeAwal: `// Pilih SEMUA tugas, lalu warnai satu per satu.

document.querySelectorAll(".tugas").forEach(function (el) {
  el.style.color = 
})`,
  solusiAcuan: `document.querySelectorAll(".tugas").forEach(function (el) {
  el.style.color = "orange"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-1', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#tugas-2', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#tugas-3', harapan: { gaya: 'color' } },
    ],
  } as never,
  skor: skor(2, 3, 2, 3),
  xp: 30,
  petunjuk: [
    'Di dalam `forEach`, `el` adalah satu tugas.',
    'Isi dengan `el.style.color = "orange"`.',
    'Warna harus teks, jadi pakai tanda kutip.',
  ],
  salahUmum: [
    '// Salah: hanya tugas pertama yang diwarnai.\ndocument.querySelector(".tugas").style.color = "orange"\n',
    '// Salah: memberi gaya pada kumpulan, bukan pada tiap elemen.\ndocument.querySelectorAll(".tugas").style.color = "orange"\n',
    '// Salah: lupa .style, jadi warna tidak terpasang sebagai CSS.\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  el.color = "orange"\n})\n',
  ],
  adegan: {
    pesan: 'Tiga tumpukan tugas di meja diberi tanda yang sama.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 3, baris: 2 },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '.tugas', keterangan: 'ketiga tugas — semuanya diwarnai', jumlah: 3 },
      { selektor: '#tugas-1', keterangan: 'tugas pertama' },
      { selektor: '#tugas-2', keterangan: 'tugas kedua' },
      { selektor: '#tugas-3', keterangan: 'tugas ketiga' },
    ],
  },
})

level.push({
  nomor: 23,
  judul: 'Mengubah teks tiap elemen memakai teks lamanya',
  instruksi:
    'Setiap tugas perlu diberi tanda centang di depan teksnya. Untuk tiap `.tugas`, ubah teksnya menjadi `"✓ " + teks lama`.',
  penjelasan: {
    konsep:
      'Di dalam `forEach`, kamu bisa MEMBACA teks elemen yang sedang diproses, lalu menulis kembali hasilnya. Setiap elemen memakai teksnya sendiri — bukan teks yang sama untuk semua.',
    fungsi:
      'Ini yang membuat penomoran, penambahan satuan, atau pemberian tanda bisa dilakukan massal tanpa menghapus isi aslinya. `"✓ " + el.textContent` bekerja untuk tugas apa pun.',
    caraPakai:
      'Tulis `el.textContent = "✓ " + el.textContent`. Bagian kanan dibaca DULU, baru ditulis ke kiri — jadi teks lamanya masih utuh saat dibaca.',
    contoh: {
      keterangan: 'Memberi awalan nomor pada tiap baris daftar:',
      kode: 'let n = 1\ndocument.querySelectorAll(".langkah").forEach(function (el) {\n  el.textContent = n + ". " + el.textContent\n  n = n + 1\n})',
      hasil: 'Tiap baris mendapat nomornya sendiri, teks aslinya tetap',
    },
    jebakan: [
      'Menulis `el.textContent = "✓ "` — teks aslinya hilang.',
      'Membaca `document.querySelector(".tugas").textContent` di dalam `forEach`, sehingga semua elemen mendapat teks elemen pertama.',
      'Lupa spasi setelah tanda centang.',
    ],
  },
  kodeAwal: `// Baca teks elemen itu sendiri, lalu tulis ulang dengan tambahan.
// Bagian kanan tanda = dihitung LEBIH DULU daripada bagian kiri.

document.querySelectorAll(".tugas").forEach(function (el) {
  el.textContent = `,
  solusiAcuan: `document.querySelectorAll(".tugas").forEach(function (el) {
  el.textContent = "✓ " + el.textContent
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-1', harapan: { teks: '✓ Menyapu halaman' } },
      { tipe: 'dom', selektor: '#tugas-2', harapan: { teks: '✓ Menyiram bunga' } },
    ],
  } as never,
  skor: skor(2, 3, 2, 3),
  xp: 30,
  petunjuk: [
    'Di dalam `forEach`, tulis `el.textContent = "✓ " + el.textContent`.',
    'Bagian `el.textContent` di kanan dibaca dulu, baru ditulis.',
    'Ada spasi setelah tanda centang.',
  ],
  salahUmum: [
    '// Salah: teks asli hilang, semua tugas hanya bertanda centang.\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  el.textContent = "✓ "\n})\n',
    '// Salah: semua elemen mendapat teks elemen pertama.\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  el.textContent = "✓ " + document.querySelector(".tugas").textContent\n})\n',
    '// Salah: tanpa spasi, tanda centang menempel ke kata.\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  el.textContent = "✓" + el.textContent\n})\n',
  ],
  adegan: {
    pesan: 'Tiap tugas di papan diberi tanda centang di depannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 3, baris: 2 },
      { jenis: 'burung', jumlah: 2, baris: 0 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '.tugas', keterangan: 'ketiga tugas — teksnya ditambah centang', jumlah: 3 },
      { selektor: '#tugas-1', keterangan: 'tugas pertama: Menyapu halaman' },
      { selektor: '#tugas-2', keterangan: 'tugas kedua: Menyiram bunga' },
      { selektor: '#tugas-3', keterangan: 'tugas ketiga: Memberi makan ikan' },
      { selektor: '#sisa', keterangan: 'ringkasan tugas' },
    ],
  },
})

level.push({
  nomor: 24,
  judul: 'Menghitung yang belum selesai',
  instruksi:
    'Tandai `#tugas-2` dengan kelas `"selesai"`. Lalu isi `#sisa` dengan jumlah tugas yang BELUM selesai: hitung `.tugas` yang tidak punya kelas selesai, memakai `querySelectorAll`, `forEach`, dan `if`.',
  penjelasan: {
    konsep:
      'Menghitung dengan syarat berarti memeriksa satu per satu, lalu menambah penghitung bila syaratnya terpenuhi. Tidak ada perintah "hitung yang seperti ini" — kamu menulisnya sendiri dengan `let hitung = 0` di luar dan `hitung = hitung + 1` di dalam.',
    fungsi:
      'Ringkasan yang benar tidak boleh ditulis tangan: kalau angkanya diketik langsung, ia akan salah begitu ada perubahan. Menghitung dari halaman itu sendiri membuat ringkasan selalu cocok.',
    caraPakai:
      'Siapkan `let belum = 0`. Lalu `forEach` tiap `.tugas`: `if (!el.classList.contains("selesai")) belum = belum + 1`. Terakhir `document.querySelector("#sisa").textContent = belum + " tugas belum selesai"`.',
    contoh: {
      keterangan: 'Menghitung barang yang belum dibayar:',
      kode: 'let belum = 0\ndocument.querySelectorAll(".barang").forEach(function (b) {\n  if (!b.classList.contains("dibayar")) belum = belum + 1\n})\ndocument.querySelector("#ringkasan").textContent = belum + " belum dibayar"',
      hasil: 'Ringkasan menyebut jumlah yang benar sesuai kelas tiap barang',
    },
    jebakan: [
      'Menaruh `let belum = 0` di dalam `forEach` — nilainya kembali nol setiap putaran.',
      'Lupa tanda `!` sehingga yang dihitung justru yang sudah selesai.',
      'Menulis angka langsung ("2 tugas belum selesai") tanpa menghitung.',
    ],
  },
  kodeAwal: `// Pola menghitung dengan syarat:
//   siapkan penghitung = 0 DI LUAR
//   periksa tiap elemen, tambah bila syaratnya terpenuhi

document.querySelector("#tugas-2").classList.add("selesai")

let belum = 0
document.querySelectorAll(".tugas").forEach(function (el) {
  if (!el.classList.contains("selesai")) {
    
  }
})
document.querySelector("#sisa").textContent = belum + `,
  solusiAcuan: `document.querySelector("#tugas-2").classList.add("selesai")

let belum = 0
document.querySelectorAll(".tugas").forEach(function (el) {
  if (!el.classList.contains("selesai")) {
    belum = belum + 1
  }
})
document.querySelector("#sisa").textContent = belum + " tugas belum selesai"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#tugas-2', harapan: { kelas: 'selesai' } },
      { tipe: 'dom', selektor: '#sisa', harapan: { teks: '2 tugas belum selesai' } },
    ],
  } as never,
  skor: skor(2, 3, 2, 3),
  xp: 35,
  petunjuk: [
    'Di dalam `if`, tambah penghitungnya: `belum = belum + 1`.',
    '`let belum = 0` harus tetap DI LUAR `forEach`.',
    'Terakhir: `belum + " tugas belum selesai"` — ada spasi di awal teksnya.',
  ],
  salahUmum: [
    '// Salah: penghitung direset tiap putaran, jadi hasilnya selalu 0 atau 1.\ndocument.querySelector("#tugas-2").classList.add("selesai")\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  let belum = 0\n  if (!el.classList.contains("selesai")) {\n    belum = belum + 1\n  }\n})\ndocument.querySelector("#sisa").textContent = belum + " tugas belum selesai"\n',
    '// Salah: lupa tanda ! sehingga yang dihitung yang SUDAH selesai.\ndocument.querySelector("#tugas-2").classList.add("selesai")\nlet belum = 0\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  if (el.classList.contains("selesai")) {\n    belum = belum + 1\n  }\n})\ndocument.querySelector("#sisa").textContent = belum + " tugas belum selesai"\n',
    '// Salah: kelasnya tidak dipasang, jadi hitungannya 3.\nlet belum = 0\ndocument.querySelectorAll(".tugas").forEach(function (el) {\n  if (!el.classList.contains("selesai")) {\n    belum = belum + 1\n  }\n})\ndocument.querySelector("#sisa").textContent = belum + " tugas belum selesai"\n',
  ],
  adegan: {
    pesan: 'Dua tugas masih menunggu di meja, satu sudah dicentang.',
    bawaan: 2,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TUGAS,
    elemen: [
      { selektor: '.tugas', keterangan: 'ketiga tugas — dihitung satu per satu', jumlah: 3 },
      { selektor: '#tugas-2', keterangan: 'tugas yang ditandai selesai' },
      { selektor: '#sisa', keterangan: 'ringkasan — diisi hasil hitungan' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — KELAS + GAYA BERSAMAAN (25–28)
// ---------------------------------------------------------------------------

level.push({
  nomor: 25,
  judul: 'Menggabung kelas dan gaya',
  instruksi:
    'Baris `#pajak` perlu ditandai sebagai perhatian: tambahkan kelas `"perhatian"` DAN warna latar `"mistyrose"`.',
  penjelasan: {
    konsep:
      'Kelas dan gaya bisa dipakai bersama pada satu elemen. Kelas menyimpan MAKSUD ("ini perhatian"), gaya menyimpan RUPA langsung. Menggabungkan keduanya membuat elemen mudah dicari kembali lewat kelasnya.',
    fungsi:
      'Menandai dengan kelas penting supaya kode lain (atau CSS) bisa menemukan elemen itu lagi. Memberi gaya langsung penting ketika rupanya harus berubah saat itu juga. Banyak tampilan nyata memakai keduanya.',
    caraPakai:
      'Dua baris: `el.classList.add("perhatian")` lalu `el.style.backgroundColor = "mistyrose"`. Pilih elemennya sekali saja, simpan ke variabel.',
    contoh: {
      keterangan: 'Menandai baris penting sekaligus mewarnainya:',
      kode: 'let baris = document.querySelector("#total")\nbaris.classList.add("penting")\nbaris.style.backgroundColor = "lightyellow"',
      hasil: 'Baris total bertanda "penting" dan berlatar kuning muda',
    },
    jebakan: [
      'Hanya mengerjakan salah satu dari dua permintaan.',
      'Memakai `.style.add(...)` — `add` ada di `classList`, bukan di `style`.',
      'Memakai `class = "perhatian"` yang menimpa kelas `opsi`.',
    ],
  },
  kodeAwal: `// Satu elemen, dua jenis perubahan:
//   classList.add -> LABEL (maksud)
//   style         -> RUPA (warna)

let barisPajak = document.querySelector("#pajak")
barisPajak.classList.add(`,
  solusiAcuan: `let barisPajak = document.querySelector("#pajak")
barisPajak.classList.add("perhatian")
barisPajak.style.backgroundColor = "mistyrose"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#pajak', harapan: { kelas: 'perhatian' } },
      { tipe: 'dom', selektor: '#pajak', harapan: { gaya: 'background-color' } },
    ],
  } as never,
  skor: skor(3, 3, 2, 3),
  xp: 35,
  petunjuk: [
    'Baris pertama: `barisPajak.classList.add("perhatian")`.',
    'Baris kedua: `barisPajak.style.backgroundColor = "mistyrose"`.',
    'Nama proyek CSS `background-color` menjadi `backgroundColor`.',
  ],
  salahUmum: [
    '// Salah: hanya kelasnya, latarnya tidak diberi warna.\nlet barisPajak = document.querySelector("#pajak")\nbarisPajak.classList.add("perhatian")\n',
    '// Salah: add tidak ada di .style.\nlet barisPajak = document.querySelector("#pajak")\nbarisPajak.style.add("perhatian")\nbarisPajak.style.backgroundColor = "mistyrose"\n',
    '// Salah: yang ditandai baris jam buka, bukan pajak.\nlet barisPajak = document.querySelector("#jam-buka")\nbarisPajak.classList.add("perhatian")\nbarisPajak.style.backgroundColor = "mistyrose"\n',
  ],
  adegan: {
    pesan: 'Satu baris pengaturan ditandai khusus di papan toko.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'PAJAK' },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PENGATURAN,
    elemen: [
      { selektor: '#pajak', keterangan: 'baris pajak — diberi kelas dan warna latar' },
      { selektor: '#jam-buka', keterangan: 'baris jam buka' },
      { selektor: '.opsi', keterangan: 'ketiga baris pengaturan', jumlah: 3 },
    ],
  },
})

level.push({
  nomor: 26,
  judul: 'Melepas dan memasang dalam satu langkah',
  instruksi:
    'Di halaman ini `#status` sudah berkelas `"lama"`. Status toko berubah menjadi tersimpan: lepas kelas `"lama"` dari `#status` lalu tambahkan kelas `"baru"`.',
  penjelasan: {
    konsep:
      'Keadaan berganti, bukan bertambah. Karena itu satu kelas dilepas dan kelas lain dipasang. Kalau kamu hanya menambah, kedua kelas akan ada bersamaan dan tampilannya bisa bertentangan.',
    fungsi:
      'Ini pola paling umum untuk status: "belum" menjadi "sudah", "menunggu" menjadi "selesai", "aktif" menjadi "nonaktif". Setiap perpindahan butuh melepas label lama.',
    caraPakai:
      'Tulis dua baris: `el.classList.remove("lama")` lalu `el.classList.add("baru")`. Urutannya tidak penting, tetapi menulisnya berurutan membuat maksudnya jelas.',
    contoh: {
      keterangan: 'Mengubah status pesanan:',
      kode: 'let status = document.querySelector("#status-pesanan")\nstatus.classList.remove("menunggu")\nstatus.classList.add("dikirim")',
      hasil: 'Label "menunggu" hilang dan "dikirim" terpasang',
    },
    jebakan: [
      'Hanya menambah tanpa melepas, sehingga kedua label ada.',
      'Menukar keduanya (menambah "lama" lalu melepas "baru").',
      'Memakai `toggle` dua kali — hasilnya kembali ke keadaan awal.',
    ],
  },
  kodeAwal: `// Ganti label: lepas yang lama, pasang yang baru.

let status = document.querySelector("#status")
status.classList.remove(`,
  solusiAcuan: `let status = document.querySelector("#status")
status.classList.remove("lama")
status.classList.add("baru")
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      /*
        YANG DIPERIKSA: kelas `baru` TERPASANG, dan kelas `lama` SUDAH LEPAS.

        ==================================================================
        CACAT YANG DICEGAH (terukur di §8-2)
        ==================================================================

        Versi pertama hanya memeriksa `kelas: 'baru'`. Akibatnya jawaban keliru
        "cukup `classList.add("baru")` tanpa `remove`" — persis kesalahan yang
        ingin diajarkan untuk dihindari — DITERIMA sebagai benar.

        Supaya `remove` bisa dibuktikan, `#status` di halaman ini MEMANG sudah
        berkelas `lama` sejak awal. Dengan begitu `ada: 0` pada `#status.lama`
        hanya lulus bila pemain benar-benar melepasnya.
      */
      { tipe: 'dom', selektor: '#status', harapan: { kelas: 'baru' } },
      { tipe: 'dom', selektor: '#status.lama', harapan: { ada: 0 } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Belum disimpan' } },
    ],
  } as never,
  skor: skor(3, 3, 2, 3),
  xp: 35,
  petunjuk: [
    'Baris pertama melepas: `status.classList.remove("lama")`.',
    'Baris kedua memasang: `status.classList.add("baru")`.',
    'Teksnya tidak perlu diubah — soal hanya memeriksa kelasnya.',
  ],
  salahUmum: [
    '// Salah: hanya menambah, kelas lama tidak pernah dilepas.\nlet status = document.querySelector("#status")\nstatus.classList.add("baru")\n',
    '// Salah: keduanya ditukar, jadi kelas "baru" justru dilepas.\nlet status = document.querySelector("#status")\nstatus.classList.add("lama")\nstatus.classList.remove("baru")\n',
    '// Salah: kelasnya dipasang pada baris lain.\nlet status = document.querySelector("#pajak")\nstatus.classList.remove("lama")\nstatus.classList.add("baru")\n',
  ],
  adegan: {
    pesan: 'Papan status toko: label lama dilepas, label baru dipasang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'TERSIMPAN' },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PENGATURAN,
    elemen: [
      { selektor: '#status', keterangan: 'status simpan — kelasnya diganti' },
      { selektor: '#status.lama', keterangan: 'status yang masih berkelas lama — dilepas' },
      { selektor: '#petunjuk', keterangan: 'petunjuk di bawah form' },
      { selektor: '#simpan', keterangan: 'tombol simpan' },
    ],
  },
})

level.push({
  nomor: 27,
  judul: 'Menyalin nilai kolom ke elemen lain',
  instruksi:
    'Pada percobaan sebelumnya `#nama-baru` sudah terisi "Toko Cahaya". Baca `.value` kolom itu, lalu tulis ke `#nama-toko` dengan awalan `"Nama toko: "`.',
  penjelasan: {
    konsep:
      'Nilai dari satu elemen bisa dipindahkan ke elemen lain. Kolom isian menyimpan nilainya di `.value`, sedangkan baris teks menyimpannya di `.textContent`. Menyalin berarti membaca dari yang pertama, menulis ke yang kedua.',
    fungsi:
      'Ini inti dari formulir: apa yang diketik pengguna harus muncul di tempat lain — ringkasan, pratinjau, atau label. Tanpa menyalin nilai, isian pengguna tidak pernah terpakai.',
    caraPakai:
      'Tulis `let isi = document.querySelector("#nama-baru").value`. Lalu `document.querySelector("#nama-toko").textContent = "Nama toko: " + isi`.',
    contoh: {
      keterangan: 'Menampilkan nama yang diketik ke kalimat sambutan:',
      kode: 'let isi = document.querySelector("#kolom-nama").value\ndocument.querySelector("#sambutan").textContent = "Halo, " + isi',
      hasil: 'Kalimat sambutan memakai nama yang diketik di kolom',
    },
    jebakan: [
      'Membaca `.textContent` pada kolom isian — hasilnya kosong.',
      'Menulis ke `.value` baris teks — tidak terlihat berubah.',
      'Lupa awalan `"Nama toko: "` sehingga hanya nama tokonya yang muncul.',
    ],
  },
  kodeAwal: `// Dari KOLOM (value) ke BARIS TEKS (textContent).

let kolom = document.querySelector("#nama-baru")
let isi = kolom.value
document.querySelector("#nama-toko").textContent = `,
  solusiAcuan: `let kolom = document.querySelector("#nama-baru")
let isi = kolom.value
document.querySelector("#nama-toko").textContent = "Nama toko: " + isi
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#nama-toko',
    harapan: { teks: 'Nama toko: Toko Cahaya' },
  } as never,
  skor: skor(3, 3, 2, 3),
  xp: 35,
  petunjuk: [
    'Baca dari kolom: `let isi = kolom.value`.',
    'Tulis ke baris: `.textContent = "Nama toko: " + isi`.',
    'Perhatikan spasi setelah titik dua.',
  ],
  salahUmum: [
    '// Salah: kolom isian tidak punya textContent yang berisi ketikan.\nlet kolom = document.querySelector("#nama-baru")\nlet isi = kolom.textContent\ndocument.querySelector("#nama-toko").textContent = "Nama toko: " + isi\n',
    '// Salah: menulis ke value baris teks, sehingga tidak terlihat.\nlet kolom = document.querySelector("#nama-baru")\nlet isi = kolom.value\ndocument.querySelector("#nama-toko").value = "Nama toko: " + isi\n',
    '// Salah: ditulis ke baris petunjuk, bukan baris nama toko.\nlet kolom = document.querySelector("#nama-baru")\nlet isi = kolom.value\ndocument.querySelector("#petunjuk").textContent = "Nama toko: " + isi\n',
  ],
  adegan: {
    pesan: 'Nama yang diketik di papan isian dipindahkan ke papan nama toko.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'TOKO' },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: `<header id="kepala">
  <h1 id="judul">Pengaturan Toko</h1>
  <p id="status">Belum disimpan</p>
</header>
<section id="form">
  <h2 id="judul-form">Data toko</h2>
  <ul id="daftar-opsi">
    <li class="opsi" id="nama-toko">Nama toko: Warung Sinar</li>
    <li class="opsi" id="jam-buka">Jam buka: 08.00</li>
    <li class="opsi" id="pajak">Pajak: 10 persen</li>
  </ul>
</section>
<p id="petunjuk">Ubah lalu simpan</p>
<input id="nama-baru" type="text" value="Toko Cahaya" placeholder="Nama toko baru">
<button id="simpan">Simpan</button>`,
    elemen: [
      { selektor: '#nama-baru', keterangan: 'kolom isian — sudah berisi "Toko Cahaya"' },
      { selektor: '#nama-toko', keterangan: 'baris nama toko — tempat hasil ditulis' },
      { selektor: '#status', keterangan: 'status simpan' },
    ],
  },
})

level.push({
  nomor: 28,
  judul: 'Menyorot berdasarkan isi',
  instruksi:
    'Opsi "Jam buka" (`#jam-buka`) perlu disorot karena jadwal berubah. Beri latar `"khaki"` pada baris itu, dan ubah teks `#petunjuk` menjadi `"Jam buka diperbarui"`.',
  penjelasan: {
    konsep:
      'Menyorot satu baris berarti memilihnya dengan tepat lebih dulu — lewat id, bukan lewat kelas. Setelah itu, perubahan gaya dan perubahan teks ditulis sebagai dua baris terpisah pada dua elemen berbeda.',
    fungsi:
      'Halaman pengaturan yang baik memberi tahu APA yang berubah dan DI MANA. Menyorot barisnya menunjukkan letaknya, menulis pesan menunjukkan artinya. Hanya salah satu membuat pengguna ragu.',
    caraPakai:
      'Tulis `document.querySelector("#jam-buka").style.backgroundColor = "khaki"`. Lalu `document.querySelector("#petunjuk").textContent = "Jam buka diperbarui"`.',
    contoh: {
      keterangan: 'Menyorot baris yang baru diubah beserta pesannya:',
      kode: 'document.querySelector("#baris-alamat").style.backgroundColor = "khaki"\ndocument.querySelector("#pesan").textContent = "Alamat diperbarui"',
      hasil: 'Baris alamat berlatar khaki, dan pesan di bawahnya berubah',
    },
    jebakan: [
      'Memakai `querySelector(".opsi")` — itu baris PERTAMA (nama toko), bukan jam buka.',
      'Memakai `.style.color` padahal yang diminta latar.',
      'Meletakkan pesan di elemen yang salah.',
    ],
  },
  kodeAwal: `// Pilih barisnya dengan id yang tepat, lalu sorot latarnya.
// .opsi pertama adalah nama toko, bukan jam buka.

document.querySelector("#jam-buka").style.backgroundColor = `,
  solusiAcuan: `document.querySelector("#jam-buka").style.backgroundColor = "khaki"
document.querySelector("#petunjuk").textContent = "Jam buka diperbarui"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#jam-buka', harapan: { gaya: 'background-color' } },
      { tipe: 'dom', selektor: '#petunjuk', harapan: { teks: 'Jam buka diperbarui' } },
    ],
  } as never,
  skor: skor(3, 3, 3, 3),
  xp: 35,
  petunjuk: [
    'Baris pertama: `document.querySelector("#jam-buka").style.backgroundColor = "khaki"`.',
    'Baris kedua mengubah teks `#petunjuk`.',
    'Teksnya: `"Jam buka diperbarui"`.',
  ],
  salahUmum: [
    '// Salah: .opsi pertama adalah nama toko, bukan jam buka.\ndocument.querySelector(".opsi").style.backgroundColor = "khaki"\ndocument.querySelector("#petunjuk").textContent = "Jam buka diperbarui"\n',
    '// Salah: hanya mewarnai huruf, latarnya tidak disorot.\ndocument.querySelector("#jam-buka").style.color = "khaki"\ndocument.querySelector("#petunjuk").textContent = "Jam buka diperbarui"\n',
    '// Salah: baris disorot, tetapi pesannya tidak diperbarui.\ndocument.querySelector("#jam-buka").style.backgroundColor = "khaki"\n',
  ],
  adegan: {
    pesan: 'Satu baris pengaturan disorot di papan toko.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'JAM BUKA' },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PENGATURAN,
    elemen: [
      { selektor: '#jam-buka', keterangan: 'baris jam buka — disorot' },
      { selektor: '#petunjuk', keterangan: 'pesan di bawah form — diperbarui' },
      { selektor: '.opsi', keterangan: 'ketiga baris — yang pertama nama toko', jumlah: 3 },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — RAMBU TAMAN: memilih dengan tepat (29–32)
// ---------------------------------------------------------------------------

level.push({
  nomor: 29,
  judul: 'Memilih baris kedua dari daftar larangan',
  instruksi:
    'Larangan "Memetik bunga" ada di urutan kedua. Ambil `document.querySelectorAll(".larangan")[1]`, lalu ubah teksnya menjadi "Memetik bunga dilarang keras".',
  penjelasan: {
    konsep:
      'Indeks pada hasil `querySelectorAll` memberi kamu posisi. Ini berguna ketika elemennya tidak punya id yang bisa diandalkan, atau ketika urutannya sendiri yang penting.',
    fungsi:
      'Banyak data di halaman datang berurutan tanpa id: peringkat, hasil pencarian, baris tabel. Mengambil "yang kedua" adalah cara kerja yang wajar untuk data seperti itu.',
    caraPakai:
      'Tulis `document.querySelectorAll(".larangan")[1].textContent = "…"`. Ingat: `[1]` adalah yang KEDUA, karena hitungan mulai dari 0.',
    contoh: {
      keterangan: 'Memberi tanda pada hasil pencarian ketiga:',
      kode: 'document.querySelectorAll(".hasil")[2].style.color = "green"',
      hasil: 'Hasil pencarian nomor tiga berwarna hijau',
    },
    jebakan: [
      'Memakai `[2]` — itu larangan ketiga (Menginjak rumput).',
      'Menulis `querySelectorAll(".larangan[1]")` — itu selektor atribut, bukan indeks.',
      'Memakai kurung biasa `(1)`.',
    ],
  },
  kodeAwal: `// [1] = elemen KEDUA (hitungan mulai dari 0).
// Daftar: [0] sampah, [1] petik, [2] injak

document.querySelectorAll(".larangan")[1].textContent = `,
  solusiAcuan: `document.querySelectorAll(".larangan")[1].textContent = "Memetik bunga dilarang keras"
`,
  pemeriksa: { tipe: 'dom', selektor: '#petik', harapan: { teks: 'Memetik bunga dilarang keras' } } as never,
  skor: skor(3, 3, 3, 3),
  xp: 35,
  petunjuk: [
    'Indeks yang benar adalah `[1]`.',
    'Tulis setelahnya: `.textContent = "Memetik bunga dilarang keras"`.',
    'Jangan menaruh indeks di dalam tanda kutip selektor.',
  ],
  salahUmum: [
    '// Salah: [2] adalah larangan ketiga (Menginjak rumput).\ndocument.querySelectorAll(".larangan")[2].textContent = "Memetik bunga dilarang keras"\n',
    '// Salah: indeks ditulis di dalam selektor, jadi tidak ada yang cocok.\ndocument.querySelectorAll(".larangan[1]").textContent = "Memetik bunga dilarang keras"\n',
    '// Salah: querySelector hanya mengambil yang pertama (Membuang sampah).\ndocument.querySelector(".larangan").textContent = "Memetik bunga dilarang keras"\n',
  ],
  adegan: {
    pesan: 'Rambu kedua di taman diganti tulisannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 2, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'LARANGAN 2' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '.larangan', keterangan: 'ketiga larangan — ambil yang kedua', jumlah: 3 },
      { selektor: '#petik', keterangan: 'larangan kedua: Memetik bunga' },
      { selektor: '#denda', keterangan: 'keterangan denda' },
    ],
  },
})

level.push({
  nomor: 30,
  judul: 'Ikut menghapus kelas dari semua baris',
  instruksi:
    'Semua larangan perlu ditandai `"tegas"`. Pakai `querySelectorAll(".larangan")` + `forEach`: tambahkan kelas `"tegas"` pada tiap baris DAN warnai hurufnya `"darkred"`.',
  penjelasan: {
    konsep:
      'Di dalam satu `forEach` kamu boleh melakukan lebih dari satu perubahan pada elemen yang sedang diproses. Keduanya berlaku untuk elemen itu, lalu `forEach` pindah ke elemen berikutnya.',
    fungsi:
      'Menandai massal dengan label dan warna sekaligus jauh lebih ringkas daripada dua perulangan terpisah, dan menjamin tidak ada baris yang hanya mendapat satu dari dua perlakuan.',
    caraPakai:
      'Tulis `forEach(function (el) { el.classList.add("tegas"); el.style.color = "darkred" })`. Setiap baris boleh dipisah baris baru.',
    contoh: {
      keterangan: 'Menandai semua baris terlambat, dua perubahan sekaligus:',
      kode: 'document.querySelectorAll(".terlambat").forEach(function (el) {\n  el.classList.add("perhatian")\n  el.style.color = "red"\n})',
      hasil: 'Semua baris terlambat bertanda "perhatian" dan berhuruf merah',
    },
    jebakan: [
      'Menaruh `el.style.color` di luar `forEach` sehingga `el` tidak ada.',
      'Hanya menambahkan kelas tanpa mewarnai (atau sebaliknya).',
      'Memakai `class = "tegas"` yang menghapus kelas `larangan`.',
    ],
  },
  kodeAwal: `// Dua perubahan untuk SETIAP baris, di dalam satu forEach.

document.querySelectorAll(".larangan").forEach(function (el) {
  el.classList.add(`,
  solusiAcuan: `document.querySelectorAll(".larangan").forEach(function (el) {
  el.classList.add("tegas")
  el.style.color = "darkred"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      /*
        KETIGA baris diperiksa, bukan hanya yang pertama.

        ==================================================================
        CACAT YANG DICEGAH (terukur di §8-2)
        ==================================================================

        Versi pertama hanya memeriksa `#sampah` untuk gaya `color`. Akibatnya
        jawaban keliru "warnai di luar forEach" — yang hanya mewarnai baris
        PERTAMA (`#sampah`) — DITERIMA sebagai benar, padahal dua baris lain
        tidak berubah warna sama sekali.

        Aturannya: bila soal berbunyi "SEMUA", pemeriksa harus menyebut semua
        anggotanya, bukan satu wakil.
      */
      { tipe: 'dom', selektor: '#sampah', harapan: { kelas: 'tegas' } },
      { tipe: 'dom', selektor: '#sampah', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#petik', harapan: { kelas: 'tegas' } },
      { tipe: 'dom', selektor: '#petik', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#injak', harapan: { kelas: 'tegas' } },
      { tipe: 'dom', selektor: '#injak', harapan: { gaya: 'color' } },
    ],
  } as never,
  skor: skor(4, 3, 3, 3),
  xp: 40,
  petunjuk: [
    'Baris pertama di dalam `forEach`: `el.classList.add("tegas")`.',
    'Baris kedua: `el.style.color = "darkred"`.',
    'Keduanya berlaku untuk tiap elemen karena berada di dalam `forEach`.',
  ],
  salahUmum: [
    '// Salah: hanya kelasnya, warna huruf tidak diubah.\ndocument.querySelectorAll(".larangan").forEach(function (el) {\n  el.classList.add("tegas")\n})\n',
    '// Salah: warna huruf diletakkan di luar forEach, jadi el tidak dikenal.\ndocument.querySelectorAll(".larangan").forEach(function (el) {\n  el.classList.add("tegas")\n})\ndocument.querySelector(".larangan").style.color = "darkred"\n',
    '// Salah: class = menimpa kelas "larangan" sehingga barisnya hilang dari daftar.\ndocument.querySelectorAll(".larangan").forEach(function (el) {\n  el.class = "tegas"\n  el.style.color = "darkred"\n})\n',
  ],
  adegan: {
    pesan: 'Tiga rambu taman ditandai tegas sekaligus.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'DILARANG' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '.larangan', keterangan: 'ketiga larangan — semuanya ditandai', jumlah: 3 },
      { selektor: '#sampah', keterangan: 'larangan pertama: Membuang sampah' },
      { selektor: '#petik', keterangan: 'larangan kedua: Memetik bunga' },
      { selektor: '#injak', keterangan: 'larangan ketiga: Menginjak rumput' },
      { selektor: '#judul-rambu', keterangan: 'judul daftar rambu' },
    ],
  },
})

level.push({
  nomor: 31,
  judul: 'Menghitung lalu menuliskannya',
  instruksi:
    'Hitung jumlah larangan dengan `document.querySelectorAll(".larangan").length`, lalu tulis ke `#aturan` menjadi `"Ada " + jumlah + " larangan"`.',
  penjelasan: {
    konsep:
      'Teks dan angka bisa disambung berantai: `"Ada " + 3 + " larangan"`. JavaScript mengubah angka menjadi teks saat disambung, sehingga hasilnya satu kalimat utuh.',
    fungsi:
      'Kalimat yang menyebut angka adalah cara paling sederhana menampilkan data ke pengguna. Dengan menyambung, angkanya selalu mengikuti isi halaman — bukan diketik tangan.',
    caraPakai:
      'Tulis `let jumlah = document.querySelectorAll(".larangan").length`. Lalu `document.querySelector("#aturan").textContent = "Ada " + jumlah + " larangan"`.',
    contoh: {
      keterangan: 'Menyebut jumlah meja kosong:',
      kode: 'let kosong = document.querySelectorAll(".meja-kosong").length\ndocument.querySelector("#info").textContent = "Ada " + kosong + " meja kosong"',
      hasil: 'Kalimat info menyebut jumlah yang benar',
    },
    jebakan: [
      'Lupa salah satu spasi, sehingga menjadi "Ada 3larangan".',
      'Memakai `querySelector` sehingga `.length` bukan jumlah baris.',
      'Menulis `"Ada " + "jumlah" + " larangan"` dengan tanda kutip pada `jumlah`.',
    ],
  },
  kodeAwal: `// Sambung tiga bagian: teks, angka, teks.
// Spasi di awal/akhir tiap potongan harus ditulis sendiri.

let jumlah = document.querySelectorAll(".larangan").length
document.querySelector("#aturan").textContent = `,
  solusiAcuan: `let jumlah = document.querySelectorAll(".larangan").length
document.querySelector("#aturan").textContent = "Ada " + jumlah + " larangan"
`,
  pemeriksa: { tipe: 'dom', selektor: '#aturan', harapan: { teks: 'Ada 3 larangan' } } as never,
  skor: skor(4, 3, 3, 3),
  xp: 40,
  petunjuk: [
    '`jumlah` sudah berisi 3.',
    'Tulis `"Ada " + jumlah + " larangan"` — perhatikan dua spasinya.',
    'Tanpa spasi, hasilnya menjadi "Ada 3larangan".',
  ],
  salahUmum: [
    '// Salah: spasi setelah angka hilang, jadi "Ada 3larangan".\nlet jumlah = document.querySelectorAll(".larangan").length\ndocument.querySelector("#aturan").textContent = "Ada " + jumlah + "larangan"\n',
    '// Salah: querySelector mengambil satu elemen, jadi panjangnya bukan 3.\nlet jumlah = document.querySelector(".larangan").length\ndocument.querySelector("#aturan").textContent = "Ada " + jumlah + " larangan"\n',
    '// Salah: jumlah diberi tanda kutip, jadi tertulis "Ada jumlah larangan".\nlet jumlah = document.querySelectorAll(".larangan").length\ndocument.querySelector("#aturan").textContent = "Ada " + "jumlah" + " larangan"\n',
  ],
  adegan: {
    pesan: 'Papan taman menyebut berapa banyak larangan yang berlaku.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 1, baris: 1, label: '3 LARANGAN' },
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '.larangan', keterangan: 'ketiga larangan — dihitung', jumlah: 3 },
      { selektor: '#aturan', keterangan: 'baris aturan — tempat kalimat ditulis' },
      { selektor: '#denda', keterangan: 'baris denda' },
    ],
  },
})

level.push({
  nomor: 32,
  judul: 'Memeriksa kelas sebelum mengubah',
  instruksi:
    'Tiap larangan perlu diberi kelas `"cek"` hanya bila BELUM punya kelas `"tegas"`. Pakai `forEach` dengan `if (!el.classList.contains("tegas"))`. Kesudahannya ketiga larangan berkelas `"cek"`.',
  penjelasan: {
    konsep:
      'Syarat di dalam `forEach` bekerja pada ELEMEN YANG SEDANG diproses, bukan pada semua. Jadi `el` di putaran pertama adalah larangan pertama, dan seterusnya.',
    fungsi:
      'Memeriksa sebelum mengubah mencegah pekerjaan sia-sia dan mencegah perubahan yang merusak keadaan yang sudah benar. Ini juga pola "lewati yang sudah selesai".',
    caraPakai:
      'Tulis `forEach(function (el) { if (!el.classList.contains("tegas")) { el.classList.add("cek") } })`. Di halaman ini tidak ada yang berkelas "tegas", jadi ketiganya mendapat "cek".',
    contoh: {
      keterangan: 'Memberi tanda "baru" hanya pada barang yang belum diperiksa:',
      kode: 'document.querySelectorAll(".barang").forEach(function (el) {\n  if (!el.classList.contains("diperiksa")) {\n    el.classList.add("baru")\n  }\n})',
      hasil: 'Hanya barang yang belum diperiksa yang mendapat kelas "baru"',
    },
    jebakan: [
      'Lupa tanda `!` sehingga tidak ada yang mendapat kelas.',
      'Menulis `contains` tanpa `classList`.',
      'Menaruh `if` di luar `forEach` sehingga hanya diperiksa sekali.',
    ],
  },
  kodeAwal: `// Syarat berlaku untuk TIAP elemen yang sedang diproses.

document.querySelectorAll(".larangan").forEach(function (el) {
  if (!el.classList.contains("tegas")) {
    
  }
})`,
  solusiAcuan: `document.querySelectorAll(".larangan").forEach(function (el) {
  if (!el.classList.contains("tegas")) {
    el.classList.add("cek")
  }
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#sampah', harapan: { kelas: 'cek' } },
      { tipe: 'dom', selektor: '#petik', harapan: { kelas: 'cek' } },
      { tipe: 'dom', selektor: '#injak', harapan: { kelas: 'cek' } },
    ],
  } as never,
  skor: skor(4, 3, 3, 3),
  xp: 40,
  petunjuk: [
    'Di dalam `if`, tulis `el.classList.add("cek")`.',
    'Tanda `!` penting: artinya "kalau BELUM punya".',
    'Ketiga larangan tidak punya kelas "tegas", jadi ketiganya mendapat "cek".',
  ],
  salahUmum: [
    '// Salah: tanpa !, syaratnya tidak pernah terpenuhi.\ndocument.querySelectorAll(".larangan").forEach(function (el) {\n  if (el.classList.contains("tegas")) {\n    el.classList.add("cek")\n  }\n})\n',
    '// Salah: yang ditambahkan justru kelas "tegas".\ndocument.querySelectorAll(".larangan").forEach(function (el) {\n  if (!el.classList.contains("tegas")) {\n    el.classList.add("tegas")\n  }\n})\n',
    '// Salah: hanya larangan pertama yang mendapat kelas.\ndocument.querySelector(".larangan").classList.add("cek")\n',
  ],
  adegan: {
    pesan: 'Tiap rambu diperiksa dulu, lalu diberi tanda periksa.',
    bawaan: 1,
    makhluk: [
      { jenis: 'papan', jumlah: 2, baris: 1, label: 'DIPERIKSA' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: TAMAN,
    elemen: [
      { selektor: '.larangan', keterangan: 'ketiga larangan — diperiksa satu per satu', jumlah: 3 },
      { selektor: '#sampah', keterangan: 'larangan pertama' },
      { selektor: '#petik', keterangan: 'larangan kedua' },
      { selektor: '#injak', keterangan: 'larangan ketiga' },
      { selektor: '#setuju', keterangan: 'tombol persetujuan' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 9 — MENGGABUNG SEMUA (33–34)
// ---------------------------------------------------------------------------

level.push({
  nomor: 33,
  judul: 'Tiga perubahan pada satu halaman',
  instruksi:
    'Di halaman kedai: (1) ganti teks `#judul` menjadi "Kedai Buah Segar", (2) beri latar `"gold"` pada `#beli`, (3) tambahkan kelas `"habis"` pada `#jeruk`.',
  penjelasan: {
    konsep:
      'Satu pekerjaan sering menyentuh beberapa elemen. Setiap perubahan tetap ditulis sendiri-sendiri: pilih elemennya, lalu ubah teks, gaya, atau kelasnya. Tidak ada cara "ubah semuanya sekaligus" yang ajaib.',
    fungsi:
      'Inilah bentuk nyata sebuah halaman setelah pengguna menekan tombol: judul berganti, tombol berubah warna, satu baris diberi tanda habis. Kemampuan menggabungkan tiga jenis perubahan adalah inti materi ini.',
    caraPakai:
      'Tulis tiga baris. Untuk teks: `.textContent = "…"`. Untuk gaya: `.style.backgroundColor = "…"`. Untuk kelas: `.classList.add("…")`. Setiap baris memilih elemennya sendiri.',
    contoh: {
      keterangan: 'Tiga perubahan berbeda pada satu klik:',
      kode: 'document.querySelector("#judul").textContent = "Menu Baru"\ndocument.querySelector("#tombol").style.backgroundColor = "gold"\ndocument.querySelector("#item-1").classList.add("habis")',
      hasil: 'Judul berganti, tombol berwarna, satu baris bertanda habis',
    },
    jebakan: [
      'Mengerjakan dua dari tiga permintaan — soal ini memeriksa ketiganya.',
      'Menukar sasaran: kelas dipasang pada judul, atau teks ditulis ke tombol.',
      'Memakai `.style.add` untuk kelas, atau `.classList.color` untuk gaya.',
    ],
  },
  kodeAwal: `// Tiga baris, tiga jenis perubahan:
//   teks   -> .textContent
//   gaya   -> .style.backgroundColor
//   kelas  -> .classList.add

document.querySelector("#judul").textContent = `,
  solusiAcuan: `document.querySelector("#judul").textContent = "Kedai Buah Segar"
document.querySelector("#beli").style.backgroundColor = "gold"
document.querySelector("#jeruk").classList.add("habis")
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Kedai Buah Segar' } },
      { tipe: 'dom', selektor: '#beli', harapan: { gaya: 'background-color' } },
      { tipe: 'dom', selektor: '#jeruk', harapan: { kelas: 'habis' } },
    ],
  } as never,
  skor: skor(4, 3, 3, 4),
  xp: 45,
  petunjuk: [
    'Baris 1: `document.querySelector("#judul").textContent = "Kedai Buah Segar"`.',
    'Baris 2: `document.querySelector("#beli").style.backgroundColor = "gold"`.',
    'Baris 3: `document.querySelector("#jeruk").classList.add("habis")`.',
  ],
  salahUmum: [
    '// Salah: hanya dua dari tiga perubahan.\ndocument.querySelector("#judul").textContent = "Kedai Buah Segar"\ndocument.querySelector("#beli").style.backgroundColor = "gold"\n',
    '// Salah: kelas habis dipasang di judul, bukan di jeruk.\ndocument.querySelector("#judul").textContent = "Kedai Buah Segar"\ndocument.querySelector("#beli").style.backgroundColor = "gold"\ndocument.querySelector("#judul").classList.add("habis")\n',
    '// Salah: gaya dipasang lewat classList, yang tidak punya metode itu.\ndocument.querySelector("#judul").textContent = "Kedai Buah Segar"\ndocument.querySelector("#beli").classList.add("gold")\ndocument.querySelector("#jeruk").classList.add("habis")\n',
  ],
  adegan: {
    pesan: 'Kedai berubah: nama baru, tombol menyala, satu rak bertanda habis.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'SEGAR' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'apel', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: KEDAI,
    elemen: [
      { selektor: '#judul', keterangan: 'judul kedai — teksnya diganti' },
      { selektor: '#beli', keterangan: 'tombol beli — diberi latar' },
      { selektor: '#jeruk', keterangan: 'buah jeruk — diberi kelas habis' },
      { selektor: '.buah', keterangan: 'ketiga buah', jumlah: 3 },
    ],
  },
})

level.push({
  nomor: 34,
  judul: 'Memperbarui seluruh daftar sekaligus',
  instruksi:
    'Semua menu di warung perlu ditandai `"promo"` dan diwarnai `"purple"`. Setelah itu tulis ke `#status` menjadi `"Promo: " + jumlah + " menu"`, dengan `jumlah` = panjang `.minuman`.',
  penjelasan: {
    konsep:
      'Perubahan massal dan ringkasan sering berjalan berpasangan: tandai semua barisnya, lalu laporkan berapa banyak. Keduanya membaca keadaan yang sama, sehingga angkanya pasti cocok.',
    fungsi:
      'Ini pola yang dipakai di halaman admin, kasir, dan dasbor: satu aksi mengubah banyak baris, lalu satu kalimat di atasnya merangkum hasilnya. Tanpa ringkasan, pengguna tidak tahu berapa baris yang terkena.',
    caraPakai:
      'Pertama `forEach` untuk kelas dan warna. Lalu `let jumlah = document.querySelectorAll(".minuman").length`. Terakhir tulis `"Promo: " + jumlah + " menu"` ke `#status`.',
    contoh: {
      keterangan: 'Menandai semua produk promo lalu merangkumnya:',
      kode: 'document.querySelectorAll(".produk").forEach(function (el) {\n  el.classList.add("promo")\n})\nlet n = document.querySelectorAll(".produk").length\ndocument.querySelector("#info").textContent = "Promo: " + n + " produk"',
      hasil: 'Semua produk bertanda promo, dan info menyebut jumlahnya',
    },
    jebakan: [
      'Menghitung sebelum menandai — hasilnya sama saja, tetapi mudah salah menempatkan.',
      'Lupa warna huruf sehingga hanya kelasnya yang terpasang.',
      'Menghitung `.promo` (kelas yang baru dipasang) padahal himpunannya sama — boleh, tetapi rawan bila ada elemen lain berkelas promo.',
    ],
  },
  kodeAwal: `// Dua langkah:
//   1. tandai SEMUA menu (kelas + warna)
//   2. laporkan jumlahnya di #status

document.querySelectorAll(".minuman").forEach(function (el) {
  el.classList.add(`,
  solusiAcuan: `document.querySelectorAll(".minuman").forEach(function (el) {
  el.classList.add("promo")
  el.style.color = "purple"
})
let jumlah = document.querySelectorAll(".minuman").length
document.querySelector("#status").textContent = "Promo: " + jumlah + " menu"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#kopi', harapan: { kelas: 'promo' } },
      { tipe: 'dom', selektor: '#teh', harapan: { kelas: 'promo' } },
      { tipe: 'dom', selektor: '#jeruk', harapan: { gaya: 'color' } },
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Promo: 3 menu' } },
    ],
  } as never,
  skor: skor(4, 3, 3, 4),
  xp: 45,
  petunjuk: [
    'Di dalam `forEach`: `el.classList.add("promo")` lalu `el.style.color = "purple"`.',
    'Setelah itu hitung: `document.querySelectorAll(".minuman").length`.',
    'Tulis status: `"Promo: " + jumlah + " menu"`.',
  ],
  salahUmum: [
    '// Salah: hanya kelasnya, warna huruf tidak diubah dan status tidak diisi.\ndocument.querySelectorAll(".minuman").forEach(function (el) {\n  el.classList.add("promo")\n})\n',
    '// Salah: status diisi, tetapi hanya menu pertama yang ditandai.\ndocument.querySelector(".minuman").classList.add("promo")\ndocument.querySelector(".minuman").style.color = "purple"\nlet jumlah = document.querySelectorAll(".minuman").length\ndocument.querySelector("#status").textContent = "Promo: " + jumlah + " menu"\n',
    '// Salah: statusnya tidak menyebut jumlah, hanya teks tetap.\ndocument.querySelectorAll(".minuman").forEach(function (el) {\n  el.classList.add("promo")\n  el.style.color = "purple"\n})\ndocument.querySelector("#status").textContent = "Promo hari ini"\n',
  ],
  adegan: {
    pesan: 'Semua menu di warung ditandai promo, dan papan menyebut jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'PROMO 3' },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: WARUNG,
    elemen: [
      { selektor: '.minuman', keterangan: 'ketiga menu — semuanya ditandai promo', jumlah: 3 },
      { selektor: '#status', keterangan: 'status warung — diisi rangkuman' },
      { selektor: '#kopi', keterangan: 'menu pertama: Kopi hitam' },
      { selektor: '#teh', keterangan: 'menu kedua: Teh manis' },
      { selektor: '#jeruk', keterangan: 'menu ketiga: Es jeruk' },
    ],
  },
})

// ---------------------------------------------------------------------------
// TAHAP 10 — UJIAN (35): tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 35,
  judul: 'Ujian: membereskan papan pengumuman',
  instruksi:
    'Ini ujian tanpa petunjuk. Di halaman pengaturan toko, kerjakan empat hal: (1) ganti teks `#judul` menjadi "Pengaturan Baru", (2) tambahkan kelas `"sorot"` pada `#pajak`, (3) ubah teks `#jam-buka` menjadi "Jam buka: 09.00", (4) isi `.value` pada `#nama-baru` dengan "Toko Cahaya".',
  penjelasan: {
    konsep:
      'Ujian ini memakai semua yang sudah dipelajari: memilih elemen, mengubah teks, menambah kelas, dan mengisi kolom isian. Tidak ada API baru di sini — hanya empat perubahan yang harus dikerjakan dengan tepat.',
    fungsi:
      'Pekerjaan nyata jarang berisi satu perubahan. Yang menentukan berhasil atau tidak adalah kemampuan memecah pekerjaan menjadi beberapa baris yang masing-masing benar, lalu memeriksa bahwa semuanya sudah dikerjakan.',
    caraPakai:
      'Kerjakan satu per satu, dari yang paling jelas. Setiap baris memilih elemennya sendiri, lalu mengubah satu hal. Setelah semua ditulis, jalankan dan periksa pesan dari asisten.',
    contoh: {
      keterangan: 'Pola empat perubahan pada halaman lain:',
      kode: 'document.querySelector("#judul").textContent = "Halaman Baru"\ndocument.querySelector("#baris-2").classList.add("sorot")\ndocument.querySelector("#catatan").textContent = "Diperbarui"\ndocument.querySelector("#isian").value = "Budi"',
      hasil: 'Keempat perubahan berlaku sekaligus di halaman',
    },
    jebakan: [
      'Mengerjakan tiga dari empat permintaan — ujian ini memeriksa keempatnya.',
      'Menulis teks ke `.value` atau nilai ke `.textContent` pada elemen yang salah jenisnya.',
      'Memakai kelas yang tidak diminta, sehingga pemeriksaan kelas gagal.',
    ],
  },
  kodeAwal: `// Ujian — empat perubahan, tanpa petunjuk.
// Panel "Elemen di halaman" menyebutkan id yang tersedia:
//   #judul, #pajak, #jam-buka, #nama-baru
//
// Jenis perubahan yang diminta:
//   teks   -> .textContent
//   kelas  -> .classList.add
//   kolom  -> .value

`,
  solusiAcuan: `document.querySelector("#judul").textContent = "Pengaturan Baru"
document.querySelector("#pajak").classList.add("sorot")
document.querySelector("#jam-buka").textContent = "Jam buka: 09.00"
document.querySelector("#nama-baru").value = "Toko Cahaya"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Pengaturan Baru' } },
      { tipe: 'dom', selektor: '#pajak', harapan: { kelas: 'sorot' } },
      { tipe: 'dom', selektor: '#jam-buka', harapan: { teks: 'Jam buka: 09.00' } },
      { tipe: 'dom', selektor: '#nama-baru', harapan: { nilai: 'Toko Cahaya' } },
    ],
  } as never,
  skor: skor(5, 0, 6, 4),
  xp: 60,
  petunjuk: [],
  salahUmum: [
    '// Salah: hanya tiga dari empat perubahan (kolom isian tidak diisi).\ndocument.querySelector("#judul").textContent = "Pengaturan Baru"\ndocument.querySelector("#pajak").classList.add("sorot")\ndocument.querySelector("#jam-buka").textContent = "Jam buka: 09.00"\n',
    '// Salah: teks kolom isian ditulis lewat textContent, jadi isinya tetap kosong.\ndocument.querySelector("#judul").textContent = "Pengaturan Baru"\ndocument.querySelector("#pajak").classList.add("sorot")\ndocument.querySelector("#jam-buka").textContent = "Jam buka: 09.00"\ndocument.querySelector("#nama-baru").textContent = "Toko Cahaya"\n',
    '// Salah: kelas sorot dipasang di baris jam buka, bukan pajak.\ndocument.querySelector("#judul").textContent = "Pengaturan Baru"\ndocument.querySelector("#jam-buka").classList.add("sorot")\ndocument.querySelector("#jam-buka").textContent = "Jam buka: 09.00"\ndocument.querySelector("#nama-baru").value = "Toko Cahaya"\n',
  ],
  adegan: {
    pesan: 'Papan pengaturan toko dibereskan: nama baru, satu baris disorot, jam dan isian diperbarui.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'BARU' },
      { jenis: 'lampu', jumlah: 1, baris: 1 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: PENGATURAN,
    elemen: [
      { selektor: '#judul', keterangan: 'judul halaman — teksnya diganti' },
      { selektor: '#pajak', keterangan: 'baris pajak — diberi kelas sorot' },
      { selektor: '#jam-buka', keterangan: 'baris jam buka — teksnya diganti' },
      { selektor: '#nama-baru', keterangan: 'kolom isian — diisi lewat .value' },
    ],
  },
})

export const M3: MateriKonten = {
  kode: 'M3',
  tingkatan: 2,
  urutan: 3,
  nama: 'DOM — memilih & mengubah',
  tujuan: 'Memilih elemen halaman dan mengubah teks, gaya, serta kelasnya dengan JavaScript.',
  tahap: [
    'Memilih elemen: querySelector',
    'Mengubah gaya: style',
    'Mengubah kelas: classList',
    'Membaca & menulis atribut',
    'Mengisi wadah: innerHTML',
    'Bekerja dengan daftar tugas',
    'Kelas dan gaya bersamaan',
    'Memilih dengan tepat',
    'Menggabung semua',
    'Ujian',
  ],
  level,
}

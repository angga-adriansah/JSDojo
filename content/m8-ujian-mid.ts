/**
 * M8 — UJIAN AKHIR MID. 25 level, 4 kelompok tahap.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Membuktikan seluruh materi M1-M7 sudah dikuasai tanpa bantuan petunjuk."
 *
 * ==================================================================
 * KENAPA M8 DIKERJAKAN SEBELUM M6 (M7): KEPUTUSAN PEMILIK
 * ==================================================================
 *
 * Pemilik memerintahkan:
 *
 *   "m8 aja dluan nanti kita bisa uji terus pastinya kan banyakan bakal
 *    nemu bug mesin dsb"
 *
 * Alasannya benar dan sudah terbukti: ujian akhir menyentuh SEMUA mesin
 * sekaligus — pemeriksa `nilai`, `console`, `panggil`, `jalan`, `dom`,
 * `panggung.picu`, adegan, dan skor. Bug mesin yang tidak terlihat saat satu
 * materi ditulis akan muncul di sini karena level memakai jalur pemeriksa yang
 * berbeda dalam satu materi.
 *
 * KONSEKUENSINYA, dan ini yang harus dijaga: M8 TIDAK BOLEH menguji M6/M7
 * (Promise, await, setTimeout, fetch, JSON dari jaringan). Materi itu belum
 * ditulis. Level yang mengujinya tidak bisa dipecahkan siapa pun, dan pagar
 * §8-1 akan menolaknya sebagai "solusi acuan GAGAL" — yang benar.
 *
 * ==================================================================
 * APA YANG DIUJI DI SINI, DAN APA YANG TIDAK
 * ==================================================================
 *
 * Ujian yang hanya mengulang level materi dengan angka berbeda tidak
 * membuktikan apa pun: pemain menjawabnya dengan MENGINGAT. Jadi setiap level
 * di sini meminta SATU hal yang tidak pernah diminta di materi mana pun:
 * MENYAMBUNG dua materi atau lebih dalam satu pekerjaan.
 *
 *   M1 arrow function        + M2 array method    → kembalikan daftar olahan
 *   M3 querySelector/style   + P3 percabangan     → halaman bereaksi nilai
 *   M4 createElement         + P4 perulangan      → daftar dibuat dari data
 *   M5 addEventListener      + M1 fungsi          → tombol memakai hasil fungsi
 *
 * Cakupan: P1-P8 (variabel s.d. ujian pemula) dan M1-M5 (fungsi lanjutan,
 * array lanjutan, DOM memilih/mengubah, DOM membuat/menghapus, event).
 * Setiap tahap menguji SATU kelompok kemampuan supaya kegagalan memberi tahu
 * pemain di mana tepatnya ia kurang.
 *
 * ==================================================================
 * PERSYARATAN YANG DIPATUHI (dari tests/konten.test.ts)
 * ==================================================================
 *
 *   1. Level 1-24 WAJIB punya TEPAT 3 petunjuk. Aturan "ujian tanpa petunjuk"
 *      HANYA berlaku untuk level TERAKHIR (§8-5). Ujian akhir MID memang
 *      puncaknya: level 25 yang benar-benar tanpa bantuan.
 *   2. Materi WAJIB punya minimal 3 tahap bernama. `daftar-materi.ts`
 *      menulis `tahap: 1`; yang benar adalah tuntutan tes, dan empat
 *      kelompok di bawah memang berbeda isinya — bukan angka yang dikarang.
 *   3. `solusiAcuan` lulus pemeriksanya sendiri; KETIGA `salahUmum` gagal.
 *   4. Setiap variabel di `adegan` BENAR-BENAR dibuat solusi, dan adegan
 *      harus berubah karena kode (bukan hiasan).
 *   5. Skor naik monoton, dan skor akhir lebih tinggi dari awal.
 *
 * ==================================================================
 * PELAJARAN M3/M4/M5 YANG DIPAKAI: `salahUmum` TIDAK BOLEH LOLOS
 * ==================================================================
 *
 * Di M3, M4, dan M5 banyak "jawaban salah" DITERIMA sebagai benar, karena
 * pemeriksa level hanya membandingkan KEADAAN AKHIR HTML. Dua penulisan
 * berbeda yang menghasilkan HTML sama tidak bisa dibedakan — dan penulisan
 * yang di-hard-code ke nilai jawaban juga tidak.
 *
 * Karena itu setiap `salahUmum` di bawah dibuat meninggalkan keadaan yang
 * BISA DIAMATI BERBEDA:
 *
 *   ❌ `let total = 265`                 → tidak bisa dibedakan dari jawaban
 *   ✅ operasi kurang satu langkah       → hasil berbeda, tertangkap
 *   ✅ elemen yang salah diubah          → id lain berubah, tertangkap
 *   ✅ pendengar di elemen yang salah    → tidak pernah terpicu, tertangkap
 *
 * Diverifikasi `scripts/_audit-salah-m8.ts` SEBELUM gate berat dijalankan.
 *
 * ==================================================================
 * KONVENSI ADEGAN (sama dengan P8/M1-M5)
 * ==================================================================
 *
 *   - soal menghasilkan angka        → `variabelAngka` di papan
 *   - soal menghasilkan teks         → `tag` di atas kepala makhluk
 *   - soal menghasilkan daftar       → makhluk sebanyak isi daftar itu
 *   - soal memutuskan ya/tidak       → `wujud` (lampu nyala / padam)
 *   - soal mengubah DOM              → adegan hanya panggung + `gerak` aktif
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'
import type { NilaiBahan, Pemeriksa } from '@/lib/periksa'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

/**
 * Satu kasus panggilan yang memeriksa DUA hal: nilai kembalian fungsi DAN
 * variabel adegan.
 *
 * KENAPA PERLU: pemeriksa `panggil` hanya menerima `nilai` di dalam `harap`,
 * dan `banyak` hanya menerima `nilai`/`console`. Tanpa pembungkus ini, level
 * yang menuntut "fungsi benar DAN adegan bergerak" tidak bisa ditulis sama
 * sekali. Sama persis dengan pola di `content/p5-fungsi.ts` dan
 * `content/p8-ujian-pemula.ts`, supaya ketiga materi memeriksa dengan cara
 * yang sama.
 */
function kasus(
  bahan: NilaiBahan[],
  harapan: NilaiBahan,
  adegan?: { nama: string; nilai: NilaiBahan },
): { argumen: NilaiBahan[]; harap: Pemeriksa } {
  if (!adegan) {
    return { argumen: bahan, harap: { tipe: 'nilai', nama: '__hasil', harapan } }
  }
  return {
    argumen: bahan,
    harap: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: '__hasil', harapan },
        { tipe: 'nilai', nama: adegan.nama, harapan: adegan.nilai },
      ],
    },
  }
}

/*
  HALAMAN LATIHAN — SATU PER LEVEL.

  KENAPA TIDAK DIPAKAI BERSAMA: pemilik menegur bahwa materi terasa templat.
  Halaman yang sama di 25 level membuat ujian terasa seperti satu soal yang
  diulang. Setiap halaman di bawah punya barang, nama id, dan tujuan sendiri —
  dan id-nya disebut di `elemen[]` supaya pemain tahu apa yang harus
  disentuh, sesuai permintaan pemilik untuk materi DOM.
*/
const KASIR = `<header id="kepala">
  <h1 id="judul">Kasir Warung</h1>
  <p id="petunjuk">Tekan tombol hitung untuk melihat total.</p>
</header>
<section id="isi">
  <p id="daftarHarga">2000, 3500, 1500</p>
  <p id="total">belum dihitung</p>
  <button id="tombolHitung">Hitung</button>
</section>`

const RAPOR = `<header id="kepala">
  <h1 id="judul">Rapor Kelas</h1>
</header>
<section id="isi">
  <p id="namaSiswa">Ani</p>
  <p id="nilai">75</p>
  <p id="status">belum dinilai</p>
</section>`

const DAFTAR_BELANJA = `<header id="kepala">
  <h1 id="judul">Daftar Belanja</h1>
</header>
<section id="isi">
  <ul id="daftar"></ul>
  <p id="jumlah">0 barang</p>
</section>`

const SAKLAR = `<header id="kepala">
  <h1 id="judul">Saklar Ruang Tamu</h1>
</header>
<section id="isi">
  <p id="status">Lampu padam</p>
  <button id="saklar">Tekan saklar</button>
</section>`

const SUHU = `<header id="kepala">
  <h1 id="judul">Pemantau Suhu</h1>
</header>
<section id="isi">
  <p id="derajat">32</p>
  <p id="keterangan">belum diperiksa</p>
</section>`

const ANTREAN = `<header id="kepala">
  <h1 id="judul">Antrean Layanan</h1>
</header>
<section id="isi">
  <ol id="antrean"></ol>
  <p id="sisa">antrean kosong</p>
</section>`

/*
  PINTU MASUK — halaman untuk level "tombol menambah satu butir antrean".

  KENAPA HALAMAN SENDIRI, BUKAN `ANTREAN`: level itu memakai `#saklar` sebagai
  tombol yang DITEKAN soal. `ANTREAN` tidak punya tombol sama sekali, jadi
  `picu` menunjuk elemen yang tidak ada dan seluruh level menjadi mustahil —
  terukur: "Cannot read properties of null (reading 'addEventListener')".
*/
const PINTU_MASUK = `<header id="kepala">
  <h1 id="judul">Pintu Masuk Layanan</h1>
</header>
<section id="isi">
  <ol id="antrean"></ol>
  <p id="sisa">antrean kosong</p>
  <button id="saklar">Panggil tamu</button>
</section>`

/*
  LAPORAN PENJUALAN — halaman untuk ujian akhir MID (level 25).

  KENAPA HALAMAN SENDIRI, BUKAN `KASIR`: ujian akhir membuat DAFTAR dari data
  penjualan, jadi ia membutuhkan `#daftar` dan `#jumlah`. `KASIR` hanya punya
  `#daftarHarga` dan `#total`. Terukur: pemeriksa mencari `#daftar` yang tidak
  ada, sehingga solusi acuan gagal dengan "Cannot read properties of null
  (reading 'appendChild')".
*/
const LAPORAN = `<header id="kepala">
  <h1 id="judul">Laporan Penjualan Hari Ini</h1>
</header>
<section id="isi">
  <p id="total">belum dihitung</p>
  <ul id="daftar"></ul>
  <p id="jumlah">0 barang</p>
</section>`

const PERPUS = `<header id="kepala">
  <h1 id="judul">Peminjaman Buku</h1>
</header>
<section id="isi">
  <p id="judulBuku">Laskar Pelangi</p>
  <p id="lama">3</p>
  <p id="denda">belum dihitung</p>
</section>`

const NILAI_ULANGAN = `<header id="kepala">
  <h1 id="judul">Nilai Ulangan</h1>
</header>
<section id="isi">
  <ul id="nilaiSiswa"></ul>
  <p id="tertinggi">belum dicari</p>
</section>`

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — DASAR: VARIABEL, OPERATOR, PERCABANGAN (1-6)
//
// Materi yang disambung: P1, P2, P3. Tidak ada yang baru di sini; yang baru
// adalah bahwa ketiganya harus dipakai BERURUTAN dalam satu pekerjaan.
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Ujian: struk belanja tiga barang',
  instruksi:
    'Tiga harga barang tersimpan di `harga1`, `harga2`, dan `harga3`. Hitung jumlah seluruh belanja ke `subtotal`, lalu potong diskon 10 persen (0.1) dari subtotal dan simpan hasil akhirnya ke `total`.',
  penjelasan: {
    konsep:
      'Pekerjaan ini memakai tiga hal sekaligus: variabel untuk menyimpan, operator untuk menghitung, dan urutan langkah yang benar. Diskon dihitung dari subtotal, bukan dari angka lain.',
    fungsi:
      'Setiap mesin kasir melakukan persis ini: jumlahkan barang, hitung diskon dari jumlah itu, lalu tampilkan total. Kalau urutannya tertukar, uang yang ditagih jadi salah.',
    caraPakai:
      'Jumlahkan ketiga harga ke `subtotal`. Lalu kalikan `subtotal` dengan 0.1 untuk mendapat besar diskon, dan kurangkan dari `subtotal` ke `total`.',
    contoh: {
      keterangan: 'Diskon 25 persen dari belanja dua barang:',
      kode: 'let a = 8000\nlet b = 12000\nlet subtotal = a + b\nlet diskon = subtotal * 0.25\nlet total = subtotal - diskon\nconsole.log(total)',
      hasil: '15000',
    },
    jebakan: [
      'Menghitung diskon dari salah satu harga, bukan dari subtotal.',
      'Menambahkan diskon, bukan mengurangkannya.',
      'Menghitung total dari harga1 saja sehingga dua barang lain hilang.',
    ],
  },
  kodeAwal: `let harga1 = 20000
let harga2 = 15000
let harga3 = 5000
// subtotal = jumlah ketiga harga.
// total = subtotal dikurangi diskon 10 persen.
let subtotal = 
let total = 

`,
  solusiAcuan: `let harga1 = 20000
let harga2 = 15000
let harga3 = 5000
let subtotal = harga1 + harga2 + harga3
let diskon = subtotal * 0.1
let total = subtotal - diskon
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'subtotal', harapan: 40000 },
      { tipe: 'nilai', nama: 'total', harapan: 36000 },
    ],
  } as never,
  skor: skor(3, 2, 2, 1),
  xp: 20,
  petunjuk: [
    'Jumlahkan harga1, harga2, dan harga3 lebih dulu menjadi `subtotal`.',
    'Diskonnya 10 persen dari `subtotal`, jadi hitung `subtotal * 0.1`.',
    'Kurangkan besar diskon itu dari `subtotal` untuk mendapat `total` = 36000.',
  ],
  salahUmum: [
    '// Salah: diskon DITAMBAHKAN, bukan dikurangkan → 44000.\nlet harga1 = 20000\nlet harga2 = 15000\nlet harga3 = 5000\nlet subtotal = harga1 + harga2 + harga3\nlet diskon = subtotal * 0.1\nlet total = subtotal + diskon\n',
    '// Salah: diskon dihitung dari harga1 saja, bukan dari subtotal → 38000.\nlet harga1 = 20000\nlet harga2 = 15000\nlet harga3 = 5000\nlet subtotal = harga1 + harga2 + harga3\nlet diskon = harga1 * 0.1\nlet total = subtotal - diskon\n',
    '// Salah: harga3 terlewat saat menjumlah → subtotal 35000, total 31500.\nlet harga1 = 20000\nlet harga2 = 15000\nlet harga3 = 5000\nlet subtotal = harga1 + harga2\nlet diskon = subtotal * 0.1\nlet total = subtotal - diskon\n',
  ],
  adegan: {
    pesan: 'Papan di atas meja kasir menampilkan total yang harus dibayar pembeli.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'Ujian: kelulusan dari rata-rata',
  instruksi:
    'Tiga nilai tersimpan di `nilai1`, `nilai2`, dan `nilai3`. Simpan rata-ratanya ke `rataRata`, lalu simpan teks "LULUS" bila rata-ratanya 75 atau lebih, selain itu "REMEDIAL" ke variabel `keterangan`.',
  penjelasan: {
    konsep:
      'Rata-rata mengubah beberapa angka menjadi satu angka yang mewakili. Percabangan mengubah angka itu menjadi keputusan yang bisa dibaca manusia.',
    fungsi:
      'Ini bentuk paling umum dari laporan apa pun: banyak data diringkas jadi satu angka, lalu angka itu dipakai untuk memutuskan sesuatu.',
    caraPakai:
      'Jumlahkan ketiga nilai, bagi dengan 3, simpan ke `rataRata`. Lalu pakai `if` untuk membandingkan `rataRata` dengan 75 dan mengisi `keterangan`.',
    contoh: {
      keterangan: 'Menentukan status gizi dari rata-rata dua angka:',
      kode: 'let a = 70\nlet b = 84\nlet rata = (a + b) / 2\nlet status = ""\nif (rata >= 80) {\n  status = "BAIK"\n} else {\n  status = "CUKUP"\n}\nconsole.log(rata + " " + status)',
      hasil: '77 CUKUP',
    },
    jebakan: [
      'Memakai > 75 sehingga rata-rata tepat 75 mendapat REMEDIAL.',
      'Membagi dengan 2 padahal ada tiga nilai.',
      'Mengisi keterangan tanpa memeriksa rata-rata sama sekali.',
    ],
  },
  kodeAwal: `let nilai1 = 90
let nilai2 = 60
let nilai3 = 75
// rataRata = jumlah ketiga nilai dibagi 3.
// keterangan = "LULUS" bila rataRata >= 75, selain itu "REMEDIAL".
let rataRata = 
let keterangan = ""

`,
  solusiAcuan: `let nilai1 = 90
let nilai2 = 60
let nilai3 = 75
let rataRata = (nilai1 + nilai2 + nilai3) / 3
let keterangan = ""
if (rataRata >= 75) {
  keterangan = "LULUS"
} else {
  keterangan = "REMEDIAL"
}
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'rataRata', harapan: 75 },
      { tipe: 'nilai', nama: 'keterangan', harapan: 'LULUS' },
    ],
  } as never,
  skor: skor(3, 2, 3, 1),
  xp: 20,
  petunjuk: [
    'Jumlahkan ketiga nilai di dalam tanda kurung, lalu bagi 3.',
    'Pakai `if (rataRata >= 75)` — tanda `>=` penting, bukan `>`.',
    'Isi `keterangan` di dalam `if` dan di dalam `else`.',
  ],
  salahUmum: [
    '// Salah: memakai > 75, sehingga rata-rata tepat 75 jadi REMEDIAL.\nlet nilai1 = 90\nlet nilai2 = 60\nlet nilai3 = 75\nlet rataRata = (nilai1 + nilai2 + nilai3) / 3\nlet keterangan = ""\nif (rataRata > 75) {\n  keterangan = "LULUS"\n} else {\n  keterangan = "REMEDIAL"\n}\n',
    '// Salah: dibagi 2 padahal ada tiga nilai → rata-rata 112.5.\nlet nilai1 = 90\nlet nilai2 = 60\nlet nilai3 = 75\nlet rataRata = (nilai1 + nilai2 + nilai3) / 2\nlet keterangan = ""\nif (rataRata >= 75) {\n  keterangan = "LULUS"\n} else {\n  keterangan = "REMEDIAL"\n}\n',
    '// Salah: keterangan dikarang tanpa memeriksa rata-rata.\nlet nilai1 = 90\nlet nilai2 = 60\nlet nilai3 = 75\nlet rataRata = (nilai1 + nilai2 + nilai3) / 3\nlet keterangan = "REMEDIAL"\n',
  ],
  adegan: {
    pesan: 'Guru mengumumkan hasil ulangan; papan menampilkan rata-ratanya dan tag di atas kepala menunjukkan keputusannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'keterangan' },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'NILAI' },
    ],
    variabelAngka: 'rataRata',
    variabelUtama: 'keterangan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 3,
  judul: 'Ujian: status stok gudang',
  instruksi:
    'Stok barang tersimpan di `stok` dan batas amannya di `batasAman`. Bila stok lebih kecil dari batas aman, simpan angka `batasAman - stok` ke `kekurangan` dan teks "PERLU RESTOCK" ke `status`. Selain itu simpan `0` ke `kekurangan` dan teks "AMAN" ke `status`.',
  penjelasan: {
    konsep:
      'Dua variabel hasil yang harus konsisten satu sama lain: kekurangan hanya berisi angka bila memang kurang. Percabangan menjaga keduanya tetap sejalan.',
    fungsi:
      'Sistem gudang sungguhan melaporkan dua hal sekaligus — berapa yang kurang DAN apa tindakannya. Laporan yang hanya berisi salah satu tidak bisa dipakai.',
    caraPakai:
      'Bandingkan `stok < batasAman`. Di dalam `if`, isi `kekurangan` dengan selisihnya dan `status` dengan "PERLU RESTOCK". Di dalam `else`, isi `kekurangan` dengan 0 dan `status` dengan "AMAN".',
    contoh: {
      keterangan: 'Menghitung sisa kuota dari batas harian:',
      kode: 'let terpakai = 7\nlet batas = 10\nlet sisa = 0\nlet pesan = ""\nif (terpakai < batas) {\n  sisa = batas - terpakai\n  pesan = "MASIH ADA"\n} else {\n  sisa = 0\n  pesan = "HABIS"\n}\nconsole.log(sisa + " " + pesan)',
      hasil: '3 MASIH ADA',
    },
    jebakan: [
      'Membalik pengurangan sehingga kekurangan menjadi negatif.',
      'Mengisi `status` tetapi lupa mengisi `kekurangan`.',
      'Memakai `stok > batasAman` sehingga logikanya terbalik.',
    ],
  },
  kodeAwal: `let stok = 12
let batasAman = 30
let kekurangan = 0
let status = ""
// Bila stok < batasAman: kekurangan = batasAman - stok, status = "PERLU RESTOCK".
// Selain itu: kekurangan = 0, status = "AMAN".

`,
  solusiAcuan: `let stok = 12
let batasAman = 30
let kekurangan = 0
let status = ""
if (stok < batasAman) {
  kekurangan = batasAman - stok
  status = "PERLU RESTOCK"
} else {
  kekurangan = 0
  status = "AMAN"
}
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kekurangan', harapan: 18 },
      { tipe: 'nilai', nama: 'status', harapan: 'PERLU RESTOCK' },
    ],
  } as never,
  skor: skor(3, 2, 3, 2),
  xp: 21,
  petunjuk: [
    'Stok 12 lebih kecil dari batas 30, jadi cabang `if` yang diambil.',
    'Kekurangannya batasAman dikurangi stok, bukan sebaliknya.',
    'Isi KEDUA variabel di dalam satu cabang: `kekurangan` dan `status`.',
  ],
  salahUmum: [
    '// Salah: pengurangannya dibalik → kekurangan -18.\nlet stok = 12\nlet batasAman = 30\nlet kekurangan = 0\nlet status = ""\nif (stok < batasAman) {\n  kekurangan = stok - batasAman\n  status = "PERLU RESTOCK"\n} else {\n  kekurangan = 0\n  status = "AMAN"\n}\n',
    '// Salah: syarat dibalik, jadi cabang else yang diambil → status AMAN.\nlet stok = 12\nlet batasAman = 30\nlet kekurangan = 0\nlet status = ""\nif (stok > batasAman) {\n  kekurangan = batasAman - stok\n  status = "PERLU RESTOCK"\n} else {\n  kekurangan = 0\n  status = "AMAN"\n}\n',
    '// Salah: status diisi, kekurangan tidak pernah dihitung → tetap 0.\nlet stok = 12\nlet batasAman = 30\nlet kekurangan = 0\nlet status = ""\nif (stok < batasAman) {\n  status = "PERLU RESTOCK"\n} else {\n  status = "AMAN"\n}\n',
  ],
  adegan: {
    pesan: 'Petugas gudang berdiri di depan rak; papan menampilkan berapa barang yang kurang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'status' },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'kekurangan',
    variabelUtama: 'status',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 4,
  judul: 'Ujian: ongkos kirim bertingkat',
  instruksi:
    'Total belanja ada di `belanja`. Bila belanja mencapai 100000 atau lebih, ongkos kirimnya `0`. Bila mencapai 50000 atau lebih, `10000`. Selain itu `20000`. Simpan ongkosnya ke `ongkir`, lalu simpan `belanja + ongkir` ke `bayar`.',
  penjelasan: {
    konsep:
      'Rantai `if / else if / else` memilih TEPAT SATU cabang. Urutannya menentukan: syarat yang paling ketat harus diperiksa lebih dulu, kalau tidak cabang lain menelannya.',
    fungsi:
      'Ongkos kirim bertingkat adalah aturan nyata di hampir semua toko daring. Salah urutan syarat berarti pembeli membayar ongkir yang tidak seharusnya.',
    caraPakai:
      'Periksa `belanja >= 100000` lebih dulu, lalu `belanja >= 50000`, lalu `else` untuk sisanya. Setelah `ongkir` terisi, jumlahkan dengan `belanja` ke `bayar`.',
    contoh: {
      keterangan: 'Potongan harga bertingkat untuk dua batas:',
      kode: 'let belanja = 60000\nlet potongan = 0\nif (belanja >= 100000) {\n  potongan = 20000\n} else if (belanja >= 50000) {\n  potongan = 5000\n} else {\n  potongan = 0\n}\nconsole.log(belanja - potongan)',
      hasil: '55000',
    },
    jebakan: [
      'Memeriksa 50000 lebih dulu, sehingga belanja 120000 hanya dapat potongan kecil.',
      'Lupa menjumlahkan ongkir ke `bayar` sehingga `bayar` sama dengan `belanja`.',
      'Memakai > 100000 sehingga belanja tepat 100000 masih dikenakan ongkir.',
    ],
  },
  kodeAwal: `let belanja = 75000
let ongkir = 0
let bayar = 0
// ongkir: 0 bila belanja >= 100000; 10000 bila belanja >= 50000; selain itu 20000.
// bayar = belanja + ongkir.

`,
  solusiAcuan: `let belanja = 75000
let ongkir = 0
let bayar = 0
if (belanja >= 100000) {
  ongkir = 0
} else if (belanja >= 50000) {
  ongkir = 10000
} else {
  ongkir = 20000
}
bayar = belanja + ongkir
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'ongkir', harapan: 10000 },
      { tipe: 'nilai', nama: 'bayar', harapan: 85000 },
    ],
  } as never,
  skor: skor(4, 2, 3, 2),
  xp: 22,
  petunjuk: [
    'Ada tiga kemungkinan ongkir, jadi butuh `if`, `else if`, dan `else`.',
    'Periksa batas TERBESAR lebih dulu: `belanja >= 100000`.',
    'Setelah cabang selesai, jumlahkan `belanja + ongkir` ke `bayar` = 85000.',
  ],
  salahUmum: [
    '// Salah: batas 50000 diperiksa lebih dulu, jadi belanja 75000 dapat 5000 → ongkir 5000.\nlet belanja = 75000\nlet ongkir = 0\nlet bayar = 0\nif (belanja >= 50000) {\n  ongkir = 5000\n} else if (belanja >= 100000) {\n  ongkir = 0\n} else {\n  ongkir = 20000\n}\nbayar = belanja + ongkir\n',
    '// Salah: ongkir tidak dijumlahkan ke bayar → bayar 75000.\nlet belanja = 75000\nlet ongkir = 0\nlet bayar = 0\nif (belanja >= 100000) {\n  ongkir = 0\n} else if (belanja >= 50000) {\n  ongkir = 10000\n} else {\n  ongkir = 20000\n}\nbayar = belanja\n',
    '// Salah: hanya dua cabang, batas 100000 tidak pernah terpakai → ongkir 20000.\nlet belanja = 75000\nlet ongkir = 0\nlet bayar = 0\nif (belanja >= 50000) {\n  ongkir = 20000\n} else {\n  ongkir = 0\n}\nbayar = belanja + ongkir\n',
  ],
  adegan: {
    pesan: 'Kurir menimbang paket; papan menampilkan ongkos kirim yang harus dibayar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'KURIR' },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'ongkir',
    variabelUtama: 'bayar',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'Ujian: mencetak rincian belanja',
  instruksi:
    'Tiga harga ada di `harga1`, `harga2`, `harga3`. Hitung totalnya ke `total`. Lalu cetak dengan `console.log` DUA baris berurutan: baris pertama "Total: " diikuti angkanya, baris kedua "Barang: 3".',
  penjelasan: {
    konsep:
      'Urutan keluaran adalah bagian dari hasil. Dua panggilan `console.log` menghasilkan dua baris yang urutannya tidak bisa ditukar tanpa terlihat berbeda.',
    fungsi:
      'Log aplikasi dibaca berurutan. Kalau ringkasan dicetak sebelum hitungannya, log menjadi menyesatkan saat dipakai menelusuri masalah.',
    caraPakai:
      'Hitung dulu `total`. Baru setelah itu panggil `console.log("Total: " + total)` dan `console.log("Barang: 3")`.',
    contoh: {
      keterangan: 'Mencetak dua baris ringkasan dari satu hitungan:',
      kode: 'let a = 5000\nlet b = 7000\nlet jumlah = a + b\nconsole.log("Jumlah: " + jumlah)\nconsole.log("Baris: 2")',
      hasil: 'Jumlah: 12000\nBaris: 2',
    },
    jebakan: [
      'Mencetak sebelum `total` dihitung sehingga nilainya NaN atau kosong.',
      'Menggabung keduanya menjadi satu baris.',
      'Membalik urutannya: "Barang" dulu, baru "Total".',
    ],
  },
  kodeAwal: `let harga1 = 12000
let harga2 = 8000
let harga3 = 5000
let total = 
// Cetak "Total: <angka>" lalu "Barang: 3".

`,
  solusiAcuan: `let harga1 = 12000
let harga2 = 8000
let harga3 = 5000
let total = harga1 + harga2 + harga3
console.log("Total: " + total)
console.log("Barang: 3")
`,
  pemeriksa: {
    tipe: 'console',
    urutan: ['Total: 25000', 'Barang: 3'],
  } as never,
  skor: skor(4, 2, 3, 3),
  xp: 22,
  petunjuk: [
    'Hitung totalnya lebih dulu, baru cetak. Totalnya 25000.',
    'Gabung teks dan angka dengan tanda `+`: `"Total: " + total`.',
    'Dua baris `console.log`, baris "Total" lebih dulu.',
  ],
  salahUmum: [
    '// Salah: urutan barisnya dibalik.\nlet harga1 = 12000\nlet harga2 = 8000\nlet harga3 = 5000\nlet total = harga1 + harga2 + harga3\nconsole.log("Barang: 3")\nconsole.log("Total: " + total)\n',
    '// Salah: hanya satu baris dicetak, keduanya digabung.\nlet harga1 = 12000\nlet harga2 = 8000\nlet harga3 = 5000\nlet total = harga1 + harga2 + harga3\nconsole.log("Total: " + total + " Barang: 3")\n',
    '// Salah: total dihitung dari dua harga saja → "Total: 20000".\nlet harga1 = 12000\nlet harga2 = 8000\nlet harga3 = 5000\nlet total = harga1 + harga2\nconsole.log("Total: " + total)\nconsole.log("Barang: 3")\n',
  ],
  adegan: {
    pesan: 'Struk belanja tercetak; jumlah barangnya muncul sebagai deretan keranjang di meja.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 6,
  judul: 'Ujian: predikat dari tiga syarat',
  instruksi:
    'Nilai siswa ada di `nilai`, dan kehadirannya dalam persen di `kehadiran`. Simpan "A" bila nilai 90 atau lebih DAN kehadiran 80 atau lebih. Bila tidak, simpan "B" bila nilai 75 atau lebih. Selain itu "C". Simpan hasilnya ke `predikat`.',
  penjelasan: {
    konsep:
      'Operator `&&` menuntut DUA syarat benar sekaligus. Ia berguna untuk aturan yang tidak boleh dilanggar salah satu, seperti nilai bagus tetapi jarang masuk.',
    fungsi:
      'Beasiswa, kelulusan, dan diskon memberlakukan syarat ganda seperti ini. Tanpa `&&`, siswa bernilai tinggi tetapi tidak pernah hadir tetap mendapat predikat tertinggi.',
    caraPakai:
      'Periksa `nilai >= 90 && kehadiran >= 80` lebih dulu untuk "A". Lalu `else if (nilai >= 75)` untuk "B". Sisanya "C".',
    contoh: {
      keterangan: 'Dua syarat sekaligus untuk mendapat label utama:',
      kode: 'let skor = 95\nlet jam = 40\nlet label = ""\nif (skor >= 90 && jam >= 50) {\n  label = "UTAMA"\n} else if (skor >= 90) {\n  label = "CADANGAN"\n} else {\n  label = "BIASA"\n}\nconsole.log(label)',
      hasil: 'CADANGAN',
    },
    jebakan: [
      'Memakai `||` sehingga cukup salah satu syarat terpenuhi.',
      'Melewatkan cabang "B" sehingga nilai 80 langsung menjadi "C".',
      'Mengisi predikat tanpa memeriksa `kehadiran` sama sekali.',
    ],
  },
  kodeAwal: `let nilai = 92
let kehadiran = 70
let predikat = ""
// "A" bila nilai >= 90 DAN kehadiran >= 80.
// "B" bila nilai >= 75. Selain itu "C".

`,
  solusiAcuan: `let nilai = 92
let kehadiran = 70
let predikat = ""
if (nilai >= 90 && kehadiran >= 80) {
  predikat = "A"
} else if (nilai >= 75) {
  predikat = "B"
} else {
  predikat = "C"
}
`,
  pemeriksa: {
    tipe: 'nilai',
    nama: 'predikat',
    harapan: 'B',
  } as never,
  skor: skor(4, 3, 4, 2),
  xp: 23,
  petunjuk: [
    'Nilai 92 bagus, tetapi kehadiran 70 belum mencapai 80, jadi bukan "A".',
    'Pakai `&&` untuk menggabung dua syarat, bukan `||`.',
    'Karena "A" gagal, periksa syarat "B": `nilai >= 75` → terpenuhi.',
  ],
  salahUmum: [
    '// Salah: memakai ||, sehingga nilai 92 saja sudah cukup untuk "A".\nlet nilai = 92\nlet kehadiran = 70\nlet predikat = ""\nif (nilai >= 90 || kehadiran >= 80) {\n  predikat = "A"\n} else if (nilai >= 75) {\n  predikat = "B"\n} else {\n  predikat = "C"\n}\n',
    '// Salah: cabang "B" tidak ada, sehingga nilai 92 langsung jatuh ke "C".\nlet nilai = 92\nlet kehadiran = 70\nlet predikat = ""\nif (nilai >= 90 && kehadiran >= 80) {\n  predikat = "A"\n} else {\n  predikat = "C"\n}\n',
    '// Salah: kehadiran tidak diperiksa sama sekali → "A".\nlet nilai = 92\nlet kehadiran = 70\nlet predikat = ""\nif (nilai >= 90) {\n  predikat = "A"\n} else if (nilai >= 75) {\n  predikat = "B"\n} else {\n  predikat = "C"\n}\n',
  ],
  adegan: {
    pesan: 'Siswa berdiri di depan papan pengumuman; tag di atas kepalanya menunjukkan predikat yang didapat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'predikat' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'predikat',
    gerak: 'muncul',
  },
})


// ---------------------------------------------------------------------------
// TAHAP 2 — WADAH & OLAHAN: FUNGSI LANJUTAN + ARRAY LANJUTAN (7-12)
//
// Materi yang disambung: M1 (arrow, nilai bawaan, rest) dan M2 (map, filter,
// reduce, sort). Yang baru: keduanya harus dipakai BERSAMA, bukan terpisah.
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Ujian: harga setelah pajak',
  instruksi:
    'Buat fungsi `denganPajak` memakai arrow function yang menerima `harga` dan `tarif` (tarif punya nilai bawaan 0.1). Fungsi mengembalikan harga ditambah pajaknya. Lalu simpan hasil `denganPajak(200000)` ke variabel `total`.',
  penjelasan: {
    konsep:
      'Nilai bawaan parameter membuat sebagian besar pemanggilan cukup menulis satu argumen. Itu karena tarif pajak hampir selalu sama, tetapi harus tetap bisa diganti.',
    fungsi:
      'Tanpa nilai bawaan, setiap pemanggilan wajib menyebutkan tarif yang sama berulang kali — dan satu kelalaian mengubah hasil perhitungan uang.',
    caraPakai:
      'Tulis `const denganPajak = (harga, tarif = 0.1) => harga + harga * tarif`. Lalu panggil dengan satu argumen saja; tarifnya otomatis 0.1.',
    contoh: {
      keterangan: 'Diskon dengan tarif bawaan, dipanggil tanpa argumen kedua:',
      kode: 'const potong = (harga, persen = 0.2) => harga - harga * persen\nlet hasil = potong(50000)\nconsole.log(hasil)',
      hasil: '40000',
    },
    jebakan: [
      'Menulis `tarif = 0.1` di dalam badan fungsi, bukan sebagai parameter bawaan.',
      'Lupa mengembalikan nilai sehingga `total` menjadi undefined.',
      'Menghitung pajak dari `tarif` saja tanpa dikalikan harga.',
    ],
  },
  kodeAwal: `// Arrow function dengan parameter kedua bernilai bawaan 0.1.
const denganPajak = 
let total = 

`,
  solusiAcuan: `const denganPajak = (harga, tarif = 0.1) => harga + harga * tarif
let total = denganPajak(200000)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'denganPajak',
    kasus: [
      // Tanpa argumen kedua: tarif bawaan HARUS terpakai.
      kasus([200000], 220000),
      // Tarif bawaan sengaja diuji dengan angka lain supaya 0.1 tidak di-hard-code.
      kasus([50000], 55000),
      // Argumen kedua diberikan: nilai bawaan harus KALAH, bukan menimpa.
      kasus([200000, 0.5], 300000),
    ],
  } as never,
  skor: skor(4, 3, 4, 3),
  xp: 24,
  petunjuk: [
    'Bentuknya: `const denganPajak = (harga, tarif = 0.1) => ...`.',
    'Yang dikembalikan adalah `harga + harga * tarif`.',
    'Panggil `denganPajak(200000)` tanpa argumen kedua, simpan ke `total` = 220000.',
  ],
  salahUmum: [
    '// Salah: pajak tidak dikalikan harga, jadi tarifnya saja → 200000.1.\nconst denganPajak = (harga, tarif = 0.1) => harga + tarif\nlet total = denganPajak(200000)\n',
    '// Salah: fungsi mengubah variabel luar dan tidak mengembalikan apa pun.\nlet total = 0\nconst denganPajak = (harga, tarif = 0.1) => { total = harga + harga * tarif }\n',
    '// Salah: tarif dikali dua kali → 240000.\nconst denganPajak = (harga, tarif = 0.1) => harga + harga * tarif * 2\nlet total = denganPajak(200000)\n',
  ],
  adegan: {
    pesan: 'Kasir menekan tombol pajak; papan menampilkan total setelah pajak dihitung fungsinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 8,
  judul: 'Ujian: menyaring lalu menaikkan harga',
  instruksi:
    'Ada array `harga` berisi harga beberapa barang. Buat array baru `mahal` yang HANYA berisi harga 20000 atau lebih. Lalu buat `naik` yang berisi setiap isi `mahal` dikali 1.1 (dibulatkan ke bawah dengan `Math.floor`).',
  penjelasan: {
    konsep:
      'Penyaringan dan pengolahan adalah dua langkah berbeda. `.filter` memilih sebagian, `.map` mengubah tiap isinya. Keduanya bisa dirangkai karena `.filter` mengembalikan array baru.',
    fungsi:
      'Laporan harga biasanya butuh keduanya: sisihkan barang yang memenuhi syarat, lalu sesuaikan harganya. Mengerjakan dua-duanya sekaligus membuat hasilnya salah.',
    caraPakai:
      'Tulis `harga.filter((h) => h >= 20000)` untuk `mahal`. Lalu `mahal.map((h) => Math.floor(h * 1.1))` untuk `naik`.',
    contoh: {
      keterangan: 'Menyaring nilai kecil, lalu menambah dua:',
      kode: 'let angka = [1, 5, 8, 3]\nlet besar = angka.filter((n) => n >= 4)\nlet lebih = besar.map((n) => n + 2)\nconsole.log(lebih.join(","))',
      hasil: '7,10',
    },
    jebakan: [
      'Memakai `.map` untuk menyaring sehingga jumlah isinya tetap.',
      'Membalik urutannya: mengalikan dulu, baru menyaring — batasnya jadi bergeser.',
      'Lupa `Math.floor` sehingga hasilnya berkoma.',
    ],
  },
  kodeAwal: `let harga = [12000, 25000, 8000, 40000, 19000, 31000]
// mahal = hanya harga >= 20000.
// naik  = setiap isi mahal dikali 1.1 lalu dibulatkan ke bawah.
let mahal = 
let naik = 

`,
  solusiAcuan: `let harga = [12000, 25000, 8000, 40000, 19000, 31000]
let mahal = harga.filter((h) => h >= 20000)
let naik = mahal.map((h) => Math.floor(h * 1.1))
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'mahal', harapan: [25000, 40000, 31000] },
      { tipe: 'nilai', nama: 'naik', harapan: [27500, 44000, 34100] },
    ],
  } as never,
  skor: skor(4, 3, 4, 4),
  xp: 24,
  petunjuk: [
    '`mahal` memakai `.filter` dengan syarat `h >= 20000` — hasilnya tiga angka.',
    '`naik` memakai `.map` pada `mahal`, bukan pada `harga`.',
    'Bungkus perhitungannya dengan `Math.floor(h * 1.1)`.',
  ],
  salahUmum: [
    '// Salah: memakai map, bukan filter, sehingga semua harga ikut.\nlet harga = [12000, 25000, 8000, 40000, 19000, 31000]\nlet mahal = harga.map((h) => h >= 20000)\nlet naik = harga.map((h) => Math.floor(h * 1.1))\n',
    '// Salah: urutan dibalik — naik dulu baru disaring, batasnya bergeser → hanya 2 angka.\nlet harga = [12000, 25000, 8000, 40000, 19000, 31000]\nlet semuaNaik = harga.map((h) => Math.floor(h * 1.1))\nlet mahal = semuaNaik.filter((h) => h >= 20000)\nlet naik = mahal\n',
    '// Salah: lupa Math.floor sehingga hasilnya berkoma.\nlet harga = [12000, 25000, 8000, 40000, 19000, 31000]\nlet mahal = harga.filter((h) => h >= 20000)\nlet naik = mahal.map((h) => h * 1.1)\n',
  ],
  adegan: {
    pesan: 'Petugas menandai barang mahal di rak; jumlah yang ditandai mengikuti isi array hasil saringan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 'mahal', baris: 2 },
    ],
    variabelUtama: 'mahal',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 9,
  judul: 'Ujian: total belanja dengan reduce',
  instruksi:
    'Array `harga` berisi harga barang. Hitung jumlah seluruhnya dengan `.reduce` dan simpan ke `total`. Lalu simpan rata-ratanya ke `rata`.',
  penjelasan: {
    konsep:
      '`.reduce` meringkas seluruh isi array menjadi SATU nilai. Ia menerima dua hal: penampung yang dibawa dari langkah ke langkah, dan isi array yang sedang diproses.',
    fungsi:
      'Menjumlah daftar adalah pekerjaan paling sering di aplikasi keuangan. `.reduce` melakukannya tanpa variabel tambahan di luar, sehingga tidak ada nilai yang tertinggal di tengah.',
    caraPakai:
      'Tulis `harga.reduce((jumlah, h) => jumlah + h, 0)`. Angka `0` di akhir adalah nilai awal penampung — tanpanya, penjumlahan mulai dari isi pertama.',
    contoh: {
      keterangan: 'Menjumlahkan daftar lalu membaginya:',
      kode: 'let poin = [10, 20, 30, 40]\nlet jumlah = poin.reduce((a, b) => a + b, 0)\nlet rata = jumlah / poin.length\nconsole.log(jumlah + " " + rata)',
      hasil: '100 25',
    },
    jebakan: [
      'Lupa nilai awal `0` sehingga penjumlahan mulai dari elemen pertama.',
      'Membagi dengan angka tetap padahal panjang array bisa berubah.',
      'Mengembalikan `h` saja di dalam reduce sehingga hasilnya isi terakhir.',
    ],
  },
  kodeAwal: `let harga = [15000, 22000, 8000, 31000, 9000]
// total = jumlah seluruh isi harga, memakai reduce.
// rata  = total dibagi banyaknya barang.
let total = 
let rata = 

`,
  solusiAcuan: `let harga = [15000, 22000, 8000, 31000, 9000]
let total = harga.reduce((jumlah, h) => jumlah + h, 0)
let rata = total / harga.length
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'total', harapan: 85000 },
      { tipe: 'nilai', nama: 'rata', harapan: 17000 },
    ],
  } as never,
  skor: skor(5, 3, 4, 4),
  xp: 25,
  petunjuk: [
    '`harga.reduce((jumlah, h) => jumlah + h, 0)` menghasilkan 85000.',
    'Nilai awal `0` wajib ada supaya penampungnya berupa angka.',
    'Bagi `total` dengan `harga.length`, bukan dengan 5 secara tetap.',
  ],
  salahUmum: [
    '// Salah: reduce mengembalikan isi terakhir, bukan jumlahnya → total 9000.\nlet harga = [15000, 22000, 8000, 31000, 9000]\nlet total = harga.reduce((jumlah, h) => h, 0)\nlet rata = total / harga.length\n',
    '// Salah: dibagi angka tetap 4 padahal ada 5 barang → rata 21250.\nlet harga = [15000, 22000, 8000, 31000, 9000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\nlet rata = total / 4\n',
    '// Salah: rata dihitung dari isi pertama saja.\nlet harga = [15000, 22000, 8000, 31000, 9000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\nlet rata = harga[0]\n',
  ],
  adegan: {
    pesan: 'Papan kas menampilkan total belanja; keranjang di meja sebanyak barang yang dibeli.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 'harga', baris: 2 },
    ],
    variabelAngka: 'total',
    variabelUtama: 'rata',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 10,
  judul: 'Ujian: mengurutkan peringkat',
  instruksi:
    'Array `poin` berisi perolehan poin beberapa pemain. Buat array baru `peringkat` yang berisi isi `poin` diurutkan dari TERBESAR ke terkecil. Lalu simpan isi peringkat pertama ke `juara`.',
  penjelasan: {
    konsep:
      '`.sort` membandingkan dua isi dan memutuskan urutannya. Untuk angka, pembandingnya harus mengembalikan selisihnya — bukan sekadar `a - b` yang ditulis tanpa arah.',
    fungsi:
      'Peringkat, daftar nilai tertinggi, dan harga termahal semuanya memakai pola ini. Tanpa pembanding angka, pengurutan menganggap isinya teks dan 100 bisa berada sebelum 9.',
    caraPakai:
      'Tulis `[...poin].sort((a, b) => b - a)` untuk urutan menurun. `[...poin]` menyalin dulu supaya array aslinya tidak ikut berubah.',
    contoh: {
      keterangan: 'Mengurutkan suhu dari terendah lalu mengambil yang pertama:',
      kode: 'let suhu = [30, 22, 35, 18]\nlet urut = [...suhu].sort((a, b) => a - b)\nlet terdingin = urut[0]\nconsole.log(terdingin)',
      hasil: '18',
    },
    jebakan: [
      'Memakai `a - b` sehingga urutannya terbalik (terkecil dulu).',
      'Mengambil `peringkat[1]` padahal pemain teratas ada di indeks 0.',
      'Memakai `sort()` tanpa pembanding sehingga angkanya diurutkan seperti teks.',
    ],
  },
  kodeAwal: `let poin = [70, 95, 88, 60, 100, 82]
// peringkat = salinan poin, diurutkan dari terbesar ke terkecil.
// juara     = isi pertama peringkat.
let peringkat = 
let juara = 

`,
  solusiAcuan: `let poin = [70, 95, 88, 60, 100, 82]
let peringkat = [...poin].sort((a, b) => b - a)
let juara = peringkat[0]
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'peringkat', harapan: [100, 95, 88, 82, 70, 60] },
      { tipe: 'nilai', nama: 'juara', harapan: 100 },
    ],
  } as never,
  skor: skor(5, 3, 5, 4),
  xp: 25,
  petunjuk: [
    'Untuk urutan menurun, pembandingnya `(a, b) => b - a`.',
    'Salin dulu dengan `[...poin]` supaya `poin` sendiri tidak berubah urutannya.',
    'Peringkat pertama ada di indeks `0`, dan nilainya 100.',
  ],
  salahUmum: [
    '// Salah: pembandingnya `a - b`, jadi urutannya terbalik (terkecil dulu).\nlet poin = [70, 95, 88, 60, 100, 82]\nlet peringkat = [...poin].sort((a, b) => a - b)\nlet juara = peringkat[0]\n',
    '// Salah: diambil indeks 1, bukan 0 → juara 95.\nlet poin = [70, 95, 88, 60, 100, 82]\nlet peringkat = [...poin].sort((a, b) => b - a)\nlet juara = peringkat[1]\n',
    '// Salah: sort tanpa pembanding, angka diurutkan seperti teks → 100 jadi urutan ketiga.\nlet poin = [70, 95, 88, 60, 100, 82]\nlet peringkat = [...poin].sort()\nlet juara = peringkat[0]\n',
  ],
  adegan: {
    pesan: 'Para pemain berbaris di lapangan; papan menampilkan poin juara tertinggi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'poin', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 1 },
    ],
    variabelAngka: 'juara',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 11,
  judul: 'Ujian: fungsi yang menghitung rata-rata daftar',
  instruksi:
    'Buat fungsi `rataDari` yang menerima satu array angka dan mengembalikan rata-ratanya. Bila arraynya kosong, kembalikan `0`. Lalu simpan hasil `rataDari([80, 90, 100])` ke `rata`.',
  penjelasan: {
    konsep:
      'Fungsi yang baik menjaga keadaan tepi. Array kosong membuat pembagian menjadi NaN, dan itu menyebar ke seluruh tampilan tanpa satu pun pesan galat.',
    fungsi:
      'Data nyata sering kosong: belum ada penilaian, belum ada pembelian. Aplikasi yang tidak menjaga keadaan itu menampilkan "NaN" kepada penggunanya.',
    caraPakai:
      'Periksa `daftar.length === 0` lebih dulu dan kembalikan `0`. Setelah itu baru jumlahkan dengan `.reduce` dan bagi dengan panjangnya.',
    contoh: {
      keterangan: 'Fungsi yang aman terhadap daftar kosong:',
      kode: 'function terbesar(daftar) {\n  if (daftar.length === 0) {\n    return 0\n  }\n  return Math.max(...daftar)\n}\nconsole.log(terbesar([]))\nconsole.log(terbesar([3, 9, 4]))',
      hasil: '0\n9',
    },
    jebakan: [
      'Langsung membagi tanpa memeriksa array kosong sehingga hasilnya NaN.',
      'Memakai parameter yang salah sehingga yang dihitung bukan `daftar`.',
      'Tidak mengembalikan nilai, hanya mencetaknya dengan console.log.',
    ],
  },
  kodeAwal: `// Fungsi menerima satu array angka, mengembalikan rata-ratanya.
// Array kosong menghasilkan 0.
function rataDari(daftar) {
  
}
let rata = 

`,
  solusiAcuan: `function rataDari(daftar) {
  if (daftar.length === 0) {
    return 0
  }
  let jumlah = daftar.reduce((a, b) => a + b, 0)
  return jumlah / daftar.length
}
let rata = rataDari([80, 90, 100])
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'rataDari',
    kasus: [
      kasus([[80, 90, 100]], 90),
      kasus([[60, 70]], 65),
      // Keadaan tepi: array kosong. Tanpa cabang ini hasilnya NaN.
      kasus([[]], 0),
    ],
  } as never,
  skor: skor(5, 3, 5, 5),
  xp: 26,
  petunjuk: [
    'Periksa dulu `daftar.length === 0` dan kembalikan `0` di situ.',
    'Setelah itu jumlahkan isinya, lalu bagi dengan `daftar.length`.',
    'Panggil `rataDari([80, 90, 100])` dan simpan hasilnya ke `rata` = 90.',
  ],
  salahUmum: [
    '// Salah: array kosong tidak dijaga, sehingga hasilnya NaN.\nfunction rataDari(daftar) {\n  let jumlah = daftar.reduce((a, b) => a + b, 0)\n  return jumlah / daftar.length\n}\nlet rata = rataDari([80, 90, 100])\n',
    '// Salah: membagi dengan 3 secara tetap, bukan dengan panjang daftar.\nfunction rataDari(daftar) {\n  if (daftar.length === 0) {\n    return 0\n  }\n  let jumlah = daftar.reduce((a, b) => a + b, 0)\n  return jumlah / 3\n}\nlet rata = rataDari([80, 90, 100])\n',
    '// Salah: hasilnya dicetak, tidak dikembalikan.\nfunction rataDari(daftar) {\n  if (daftar.length === 0) {\n    return 0\n  }\n  let jumlah = daftar.reduce((a, b) => a + b, 0)\n  console.log(jumlah / daftar.length)\n}\nlet rata = rataDari([80, 90, 100])\n',
  ],
  adegan: {
    pesan: 'Guru menulis rata-rata di papan; bunganya sebanyak nilai yang dihitung.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'bunga', jumlah: 'rata', baris: 2 },
    ],
    variabelAngka: 'rata',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 12,
  judul: 'Ujian: menyusun nama lengkap dari object',
  instruksi:
    'Ada array `siswa` berisi object dengan `nama` dan `kelas`. Buat array baru `papan` yang berisi teks gabungan `nama` dan `kelas` dipisah tanda hubung, misalnya "Ani-8A". Lalu simpan jumlah isinya ke `banyak`.',
  penjelasan: {
    konsep:
      'Membaca properti object di dalam `.map` adalah cara paling ringkas mengubah deretan data menjadi deretan teks yang siap ditampilkan.',
    fungsi:
      'Di aplikasi nyata, data datang sebagai object dan tampilan butuh teks. Lapisan pengubah inilah yang membuat datanya bisa dibaca manusia.',
    caraPakai:
      'Tulis `siswa.map((s) => s.nama + "-" + s.kelas)` untuk `papan`. Panjangnya diambil dengan `.length`.',
    contoh: {
      keterangan: 'Menggabung dua properti object menjadi label:',
      kode: 'let barang = [{ nama: "Kopi", ukuran: "L" }, { nama: "Teh", ukuran: "M" }]\nlet label = barang.map((b) => b.nama + "-" + b.ukuran)\nconsole.log(label.join(","))',
      hasil: 'Kopi-L,Teh-M',
    },
    jebakan: [
      'Menggabung properti yang salah sehingga teksnya tidak sesuai.',
      'Memakai `.filter` sehingga `papan` berisi object, bukan teks.',
      'Menghitung `banyak` dari panjang array lain sehingga jumlahnya meleset.',
    ],
  },
  kodeAwal: `let siswa = [
  { nama: "Ani", kelas: "8A" },
  { nama: "Budi", kelas: "8B" },
  { nama: "Citra", kelas: "8A" },
]
// papan  = setiap siswa menjadi "nama-kelas".
// banyak = jumlah isi papan.
let papan = 
let banyak = 

`,
  solusiAcuan: `let siswa = [
  { nama: "Ani", kelas: "8A" },
  { nama: "Budi", kelas: "8B" },
  { nama: "Citra", kelas: "8A" },
]
let papan = siswa.map((s) => s.nama + "-" + s.kelas)
let banyak = papan.length
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'papan', harapan: ['Ani-8A', 'Budi-8B', 'Citra-8A'] },
      { tipe: 'nilai', nama: 'banyak', harapan: 3 },
    ],
  } as never,
  skor: skor(5, 4, 5, 5),
  xp: 26,
  petunjuk: [
    'Di dalam `.map`, tiap `s` adalah satu object siswa.',
    'Gabung dengan `s.nama + "-" + s.kelas` — urutannya nama dulu.',
    '`banyak` diambil dari `papan.length`, hasilnya 3.',
  ],
  salahUmum: [
    '// Salah: propertinya dibalik, jadi "8A-Ani".\nlet siswa = [\n  { nama: "Ani", kelas: "8A" },\n  { nama: "Budi", kelas: "8B" },\n  { nama: "Citra", kelas: "8A" },\n]\nlet papan = siswa.map((s) => s.kelas + "-" + s.nama)\nlet banyak = papan.length\n',
    '// Salah: memakai filter, jadi papan berisi object siswa, bukan teks.\nlet siswa = [\n  { nama: "Ani", kelas: "8A" },\n  { nama: "Budi", kelas: "8B" },\n  { nama: "Citra", kelas: "8A" },\n]\nlet papan = siswa.filter((s) => s.kelas === "8A")\nlet banyak = papan.length\n',
    '// Salah: banyak dihitung dari array lain dengan isi 2.\nlet siswa = [\n  { nama: "Ani", kelas: "8A" },\n  { nama: "Budi", kelas: "8B" },\n  { nama: "Citra", kelas: "8A" },\n]\nlet papan = siswa.map((s) => s.nama + "-" + s.kelas)\nlet banyak = ["8A", "8B"].length\n',
  ],
  adegan: {
    pesan: 'Murid berbaris di depan papan nama kelas; jumlahnya mengikuti isi daftar yang kamu susun.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'banyak', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 1 },
    ],
    variabelUtama: 'banyak',
    gerak: 'muncul',
  },
})


export const M8: MateriKonten = {
  kode: 'M8',
  tingkatan: 2,
  urutan: 8,
  nama: 'Ujian akhir MID',
  tujuan: 'Membuktikan seluruh materi M1-M7 sudah dikuasai tanpa bantuan petunjuk.',
  tahap: [
    'Dasar: variabel, operator, percabangan',
    'Wadah & olahan: fungsi lanjutan, array lanjutan',
    'DOM: memilih, mengubah, membuat, menghapus',
    'Event: merespons klik dan ketikan',
  ],
  level,
}

// ---------------------------------------------------------------------------
// TAHAP 3 — DOM: MEMILIH, MENGUBAH, MEMBUAT, MENGHAPUS (13-19)
//
// Materi yang disambung: M3 (querySelector, style, classList, textContent) dan
// M4 (createElement, appendChild, remove). Yang baru: DOM dipakai untuk
// MENAMPILKAN hasil olahan, bukan mengubah tulisan yang sudah ada.
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'Ujian: menulis total dari array ke halaman',
  instruksi:
    'Halaman punya `#total`. Hitung jumlah array `harga` dengan `.reduce` ke variabel `total`, LALU tulis total itu ke dalam `#total` sebagai teks. Yang diperiksa: isi `#total` dan nilai `total`.',
  penjelasan: {
    konsep:
      'Menghitung dan menampilkan adalah dua langkah. Hasil hitungan hidup di variabel; halaman baru berubah setelah nilainya ditulis ke elemen.',
    fungsi:
      'Ini jembatan antara materi wadah dan materi DOM: data diolah dulu, baru ditampilkan. Aplikasi nyata selalu berurutan seperti ini.',
    caraPakai:
      'Hitung dulu `total`, baru tulis `document.querySelector("#total").textContent = String(total)`. Tanpa `String`, angkanya tetap tersimpan tetapi DOM memerlukan teks.',
    contoh: {
      keterangan: 'Menghitung lalu menuliskan ke elemen lain:',
      kode: 'let barang = [3, 7, 5]\nlet jumlah = barang.reduce((a, b) => a + b, 0)\ndocument.querySelector("#label").textContent = "Jumlah: " + jumlah',
      hasil: 'Elemen #label berbunyi "Jumlah: 15"',
    },
    jebakan: [
      'Menulis angka ke `#total` tanpa mengubahnya menjadi teks sehingga isinya "undefined".',
      'Mengubah elemen yang salah sehingga `#total` tidak bereaksi.',
      'Lupa menjumlahkan sehingga `total` berisi isi terakhir array.',
    ],
  },
  kodeAwal: `let harga = [8000, 12500, 6000, 15000]
// total = jumlah seluruh isi harga.
// Lalu tulis nilainya ke #total.
let total = 

`,
  solusiAcuan: `let harga = [8000, 12500, 6000, 15000]
let total = harga.reduce((jumlah, h) => jumlah + h, 0)
document.querySelector("#total").textContent = String(total)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'total', harapan: 41500 },
      { tipe: 'dom', selektor: '#total', harapan: { teks: '41500' } },
    ],
  } as never,
  skor: skor(5, 4, 6, 5),
  xp: 28,
  petunjuk: [
    'Jumlahkan `harga` dengan `.reduce((jumlah, h) => jumlah + h, 0)` → 41500.',
    'Pilih elemennya: `document.querySelector("#total")`.',
    'Tulis hasilnya dengan `.textContent = String(total)` — DOM butuh teks.',
  ],
  salahUmum: [
    '// Salah: total benar, tetapi halamannya tidak pernah ditulis.\nlet harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\n',
    '// Salah: menulis ke #judul, bukan #total → #total tetap "belum dihitung".\nlet harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => jumlah + h, 0)\ndocument.querySelector("#judul").textContent = String(total)\n',
    '// Salah: reduce mengembalikan isi terakhir → total 15000, halaman 15000.\nlet harga = [8000, 12500, 6000, 15000]\nlet total = harga.reduce((jumlah, h) => h, 0)\ndocument.querySelector("#total").textContent = String(total)\n',
  ],
  adegan: {
    pesan: 'Kasir menekan tombol; papan di depannya menampilkan total yang baru saja dihitung kodenya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 'harga', baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
  panggung: {
    html: KASIR,
    elemen: [
      { selektor: '#total', keterangan: 'tempat menulis total belanja hasil hitunganmu' },
      { selektor: '#daftarHarga', keterangan: 'daftar harga yang harus dijumlahkan — jangan diubah' },
      { selektor: '#tombolHitung', keterangan: 'tombol di halaman — tidak dipakai soal ini' },
    ],
  },
})

level.push({
  nomor: 14,
  judul: 'Ujian: mewarnai status dari percabangan',
  instruksi:
    'Guru menilai lewat rata-rata tiga nilai di `nilai1`, `nilai2`, `nilai3`. Simpan rata-ratanya ke `rataRata`. Lalu tulis rata-rata itu sebagai teks ke `#nilai`, DAN beri kelas `"lulus"` pada `#status` bila rata-rata 75 atau lebih; bila kurang, beri kelas `"remedial"`.',
  penjelasan: {
    konsep:
      'Kelas adalah cara paling tepat memberi tahu tampilan tentang DATA, bukan tentang warna. `"lulus"` dan `"remedial"` adalah nama keadaan, dan CSS yang menerjemahkannya menjadi warna.',
    fungsi:
      'Kalau kode menulis warna langsung, aturan tampilan tersebar di mana-mana. Dengan kelas, satu keputusan di kode menentukan seluruh gaya sekaligus.',
    caraPakai:
      'Hitung `rataRata`, tulis ke `#nilai`, lalu pakai `if` dan `classList.add("lulus")` atau `classList.add("remedial")` pada `#status`.',
    contoh: {
      keterangan: 'Menandai keadaan antrean dengan kelas:',
      kode: 'let sisa = 0\nif (sisa === 0) {\n  document.querySelector("#kotak").classList.add("kosong")\n} else {\n  document.querySelector("#kotak").classList.add("penuh")\n}',
      hasil: 'Elemen #kotak mendapat kelas "kosong"',
    },
    jebakan: [
      'Memakai `classList.add("lulus")` di kedua cabang sehingga keduanya sama.',
      'Menulis rata-rata ke `#status` padahal soalnya meminta ke `#nilai`.',
      'Memakai `> 75` sehingga rata-rata tepat 75 tidak mendapat kelas lulus.',
    ],
  },
  kodeAwal: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
// rataRata = rata-rata ketiga nilai.
// Tulis rataRata ke #nilai.
// Beri kelas "lulus" pada #status bila rataRata >= 75, selain itu "remedial".
let rataRata = 

`,
  solusiAcuan: `let nilai1 = 80
let nilai2 = 70
let nilai3 = 90
let rataRata = (nilai1 + nilai2 + nilai3) / 3
document.querySelector("#nilai").textContent = String(rataRata)
if (rataRata >= 75) {
  document.querySelector("#status").classList.add("lulus")
} else {
  document.querySelector("#status").classList.add("remedial")
}
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'rataRata', harapan: 80 },
      { tipe: 'dom', selektor: '#nilai', harapan: { teks: '80' } },
      { tipe: 'dom', selektor: '#status', harapan: { kelas: 'lulus' } },
    ],
  } as never,
  skor: skor(5, 4, 6, 6),
  xp: 28,
  petunjuk: [
    'Rata-ratanya (80 + 70 + 90) / 3 = 80.',
    'Tulis ke `#nilai`: `document.querySelector("#nilai").textContent = String(rataRata)`.',
    'Karena 80 >= 75, kelasnya `"lulus"` — beri lewat `classList.add` pada `#status`.',
  ],
  salahUmum: [
    '// Salah: syaratnya 85, bukan 75, sehingga rata-rata 80 dianggap remedial.\nlet nilai1 = 80\nlet nilai2 = 70\nlet nilai3 = 90\nlet rataRata = (nilai1 + nilai2 + nilai3) / 3\ndocument.querySelector("#nilai").textContent = String(rataRata)\nif (rataRata >= 85) {\n  document.querySelector("#status").classList.add("lulus")\n} else {\n  document.querySelector("#status").classList.add("remedial")\n}\n',
    '// Salah: rata-rata benar, tetapi #status tidak pernah diberi kelas.\nlet nilai1 = 80\nlet nilai2 = 70\nlet nilai3 = 90\nlet rataRata = (nilai1 + nilai2 + nilai3) / 3\ndocument.querySelector("#nilai").textContent = String(rataRata)\n',
    '// Salah: kelas diberikan, tetapi rata-ratanya tidak pernah ditulis ke #nilai.\nlet nilai1 = 80\nlet nilai2 = 70\nlet nilai3 = 90\nlet rataRata = (nilai1 + nilai2 + nilai3) / 3\nif (rataRata >= 75) {\n  document.querySelector("#status").classList.add("lulus")\n} else {\n  document.querySelector("#status").classList.add("remedial")\n}\n',
  ],
  adegan: {
    pesan: 'Guru menulis nilai di papan; warna tag di atas kepala murid mengikuti keputusan kodenya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'RAPOR' },
    ],
    variabelAngka: 'rataRata',
    gerak: 'muncul',
  },
  panggung: {
    html: RAPOR,
    elemen: [
      { selektor: '#nilai', keterangan: 'tempat menulis rata-rata hasil hitunganmu' },
      { selektor: '#status', keterangan: 'elemen yang harus diberi kelas "lulus" atau "remedial"' },
      { selektor: '#namaSiswa', keterangan: 'nama siswa — jangan diubah' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 15,
  judul: 'Ujian: daftar barang dibuat dari array',
  instruksi:
    'Ada array `belanja` berisi nama barang. Untuk SETIAP barang, buat elemen `<li>` berisi namanya, lalu tambahkan ke dalam `#daftar`. Setelah selesai, tulis jumlah barang ke `#jumlah` dengan bentuk "N barang" (misalnya "3 barang").',
  penjelasan: {
    konsep:
      'Membuat beberapa elemen dari array adalah pola yang menghubungkan perulangan, DOM, dan data. Setiap isi array menjadi satu elemen, bukan satu elemen diubah berulang.',
    fungsi:
      'Semua daftar di aplikasi nyata — pesanan, komentar, notifikasi — dibuat dengan cara ini: dari data, bukan diketik satu per satu di HTML.',
    caraPakai:
      'Ulangi array-nya. Di tiap putaran: `document.createElement("li")`, isi `textContent`-nya, lalu `#daftar.appendChild(...)`. Sesudah perulangan, tulis `belanja.length + " barang"` ke `#jumlah`.',
    contoh: {
      keterangan: 'Membuat daftar dari array warna:',
      kode: 'let warna = ["merah", "biru"]\nfor (let i = 0; i < warna.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = warna[i]\n  document.querySelector("#wadah").appendChild(butir)\n}',
      hasil: '#wadah berisi dua <li>: merah dan biru',
    },
    jebakan: [
      'Membuat elemen tetapi tidak pernah menambahkannya ke `#daftar`.',
      'Mengisi semua `<li>` dengan `belanja` utuh, bukan `belanja[i]`.',
      'Menambah di luar perulangan sehingga hanya satu barang yang muncul.',
    ],
  },
  kodeAwal: `let belanja = ["Beras", "Minyak", "Gula"]
// Untuk setiap barang: buat <li>, isi namanya, tambahkan ke #daftar.
// Setelah itu tulis "3 barang" ke #jumlah.

`,
  solusiAcuan: `let belanja = ["Beras", "Minyak", "Gula"]
for (let i = 0; i < belanja.length; i += 1) {
  let butir = document.createElement("li")
  butir.textContent = belanja[i]
  document.querySelector("#daftar").appendChild(butir)
}
document.querySelector("#jumlah").textContent = belanja.length + " barang"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 3 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'BerasMinyakGula' } },
      { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '3 barang' } },
    ],
  } as never,
  skor: skor(6, 4, 6, 6),
  xp: 29,
  petunjuk: [
    'Ulangi `belanja` dengan `for`, lalu buat `<li>` tiap putaran.',
    'Isi `<li>` dengan `belanja[i]`, bukan `belanja` — kalau bukan, isinya daftar utuh.',
    '`#jumlah` diisi `belanja.length + " barang"` setelah perulangan selesai.',
  ],
  salahUmum: [
    '// Salah: <li> dibuat tetapi tidak pernah ditambahkan ke #daftar → daftar kosong.\nlet belanja = ["Beras", "Minyak", "Gula"]\nfor (let i = 0; i < belanja.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = belanja[i]\n}\ndocument.querySelector("#jumlah").textContent = belanja.length + " barang"\n',
    '// Salah: setiap <li> diisi array UTUH → teksnya "Beras,Minyak,Gula" tiga kali.\nlet belanja = ["Beras", "Minyak", "Gula"]\nfor (let i = 0; i < belanja.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = belanja\n  document.querySelector("#daftar").appendChild(butir)\n}\ndocument.querySelector("#jumlah").textContent = belanja.length + " barang"\n',
    '// Salah: satu <li> saja dibuat, di luar perulangan.\nlet belanja = ["Beras", "Minyak", "Gula"]\nlet butir = document.createElement("li")\nbutir.textContent = belanja[0]\ndocument.querySelector("#daftar").appendChild(butir)\ndocument.querySelector("#jumlah").textContent = belanja.length + " barang"\n',
  ],
  adegan: {
    pesan: 'Ibu membawa keranjang belanja; keranjang di tanah sebanyak barang dalam daftarmu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 'belanja', baris: 2 },
    ],
    variabelUtama: 'belanja',
    gerak: 'muncul',
  },
  panggung: {
    html: DAFTAR_BELANJA,
    elemen: [
      { selektor: '#daftar', keterangan: 'daftar <ul> kosong — tempat menambahkan setiap <li>' },
      { selektor: '#jumlah', keterangan: 'tempat menulis "3 barang"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 16,
  judul: 'Ujian: menyaring lalu membuat antrean',
  instruksi:
    'Ada array `pengunjung` berisi angka usia. Buat array `dewasa` yang hanya berisi usia 18 atau lebih. Lalu untuk setiap isi `dewasa`, buat `<li>` berisi angkanya dan tambahkan ke `#antrean`. Setelah itu tulis `dewasa.length + " orang"` ke `#sisa`.',
  penjelasan: {
    konsep:
      'Tiga langkah berurutan: saring datanya, buat elemennya, laporkan jumlahnya. Setiap langkah memakai hasil langkah sebelumnya.',
    fungsi:
      'Antrean layanan biasanya menyaring dulu — hanya orang yang memenuhi syarat boleh masuk — lalu menampilkan yang lolos beserta jumlahnya.',
    caraPakai:
      'Saring dengan `.filter((u) => u >= 18)`, ulangi hasilnya dengan `for`, buat `<li>` per isi, lalu tulis panjangnya ke `#sisa`.',
    contoh: {
      keterangan: 'Menyaring lalu menampilkan yang lolos:',
      kode: 'let angka = [4, 12, 9, 20]\nlet besar = angka.filter((n) => n >= 10)\nfor (let i = 0; i < besar.length; i += 1) {\n  let kotak = document.createElement("li")\n  kotak.textContent = besar[i]\n  document.querySelector("#hasil").appendChild(kotak)\n}',
      hasil: '#hasil berisi 12 dan 20',
    },
    jebakan: [
      'Memakai `> 18` sehingga usia tepat 18 tidak masuk antrean.',
      'Mengulang `pengunjung`, bukan `dewasa`, sehingga yang muda ikut masuk.',
      'Mengisi `<li>` dengan object, bukan angkanya.',
    ],
  },
  kodeAwal: `let pengunjung = [25, 16, 40, 18, 12, 33]
// dewasa = hanya usia >= 18.
// Buat <li> untuk setiap isi dewasa, tambahkan ke #antrean.
// Tulis dewasa.length + " orang" ke #sisa.

`,
  solusiAcuan: `let pengunjung = [25, 16, 40, 18, 12, 33]
let dewasa = pengunjung.filter((u) => u >= 18)
for (let i = 0; i < dewasa.length; i += 1) {
  let butir = document.createElement("li")
  butir.textContent = String(dewasa[i])
  document.querySelector("#antrean").appendChild(butir)
}
document.querySelector("#sisa").textContent = dewasa.length + " orang"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'dewasa', harapan: [25, 40, 18, 33] },
      { tipe: 'dom', selektor: '#antrean', harapan: { jumlah: 4 } },
      { tipe: 'dom', selektor: '#antrean', harapan: { teks: '25401833' } },      { tipe: 'dom', selektor: '#sisa', harapan: { teks: '4 orang' } },
    ],
  } as never,
  skor: skor(6, 4, 7, 6),
  xp: 29,
  petunjuk: [
    'Saring dulu: `pengunjung.filter((u) => u >= 18)` → 25, 40, 18, 33.',
    'Ulangi `dewasa` (bukan `pengunjung`), buat `<li>` per isi.',
    '`#sisa` diisi `dewasa.length + " orang"` → "4 orang".',
  ],
  salahUmum: [
    '// Salah: memakai > 18, sehingga usia 18 tidak ikut → 3 orang.\nlet pengunjung = [25, 16, 40, 18, 12, 33]\nlet dewasa = pengunjung.filter((u) => u > 18)\nfor (let i = 0; i < dewasa.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = String(dewasa[i])\n  document.querySelector("#antrean").appendChild(butir)\n}\ndocument.querySelector("#sisa").textContent = dewasa.length + " orang"\n',
    '// Salah: mengulang pengunjung, bukan dewasa, jadi semua usia masuk → 6 orang.\nlet pengunjung = [25, 16, 40, 18, 12, 33]\nlet dewasa = pengunjung.filter((u) => u >= 18)\nfor (let i = 0; i < pengunjung.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = String(pengunjung[i])\n  document.querySelector("#antrean").appendChild(butir)\n}\ndocument.querySelector("#sisa").textContent = dewasa.length + " orang"\n',
    '// Salah: penyaringan benar, tetapi antrean tidak pernah dibuat.\nlet pengunjung = [25, 16, 40, 18, 12, 33]\nlet dewasa = pengunjung.filter((u) => u >= 18)\ndocument.querySelector("#sisa").textContent = dewasa.length + " orang"\n',
  ],
  adegan: {
    pesan: 'Pengunjung berbaris di depan loket; jumlah yang berdiri mengikuti isi antrean yang kamu buat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'dewasa', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 1 },
    ],
    variabelUtama: 'dewasa',
    gerak: 'muncul',
  },
  panggung: {
    html: ANTREAN,
    elemen: [
      { selektor: '#antrean', keterangan: 'daftar <ol> kosong — tempat menambahkan setiap <li>' },
      { selektor: '#sisa', keterangan: 'tempat menulis "4 orang"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 17,
  judul: 'Ujian: menghapus butir yang sudah diproses',
  instruksi:
    'Halaman punya `#daftar` berisi empat `<li>`. Hapus `<li>` TERAKHIR dari daftar itu, lalu tulis jumlah `<li>` yang tersisa ke `#jumlah` dengan bentuk "N barang".',
  penjelasan: {
    konsep:
      'Menghapus elemen dilakukan pada elemennya sendiri, bukan pada wadahnya. Setelah dihapus, jumlah anak wadah langsung berkurang.',
    fungsi:
      'Daftar tugas, keranjang belanja, dan antrean semuanya butuh penghapusan. Menghafal jumlahnya saja tanpa benar-benar menghapus elemen membuat tampilan berbohong.',
    caraPakai:
      'Ambil semua `<li>` dengan `document.querySelectorAll("#daftar li")`. Ambil yang terakhir dengan `[panjang - 1]`, lalu panggil `.remove()`. Setelah itu tulis panjang barunya ke `#jumlah`.',
    contoh: {
      keterangan: 'Menghapus butir pertama lalu melaporkan sisanya:',
      kode: 'let butir = document.querySelectorAll("#wadah li")\nbutir[0].remove()\ndocument.querySelector("#hitung").textContent = document.querySelectorAll("#wadah li").length + " sisa"',
      hasil: 'Tinggal butir kedua dan ketiga, #hitung berbunyi "2 sisa"',
    },
    jebakan: [
      'Memakai indeks 0 sehingga yang terhapus butir pertama, bukan terakhir.',
      'Mengisi `#jumlah` dari hitungan lama sehingga angkanya tidak berubah.',
      'Mengosongkan seluruh daftar, bukan menghapus satu butir.',
    ],
  },
  kodeAwal: `// #daftar berisi 4 <li>. Hapus yang TERAKHIR.
// Lalu tulis "<jumlah> barang" ke #jumlah.

`,
  solusiAcuan: `let butir = document.querySelectorAll("#daftar li")
butir[butir.length - 1].remove()
document.querySelector("#jumlah").textContent = document.querySelectorAll("#daftar li").length + " barang"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 3 } },
      /*
        TEKS WADAH TIDAK DIPAKAI DI SINI — DAN INI BUKAN PILIHAN GAYA.

        Terukur di scripts/_dua-jalur-m8.ts: untuk isi yang berisi KATA, shim
        (peramban) memberi "SabunSikatPasta" sedangkan jsdom (Node) memberi
        "Sabun Sikat Pasta". Selisihnya simpul teks antar-`<li>`, dan perapatan
        spasi di pemeriksa tidak bisa menyamakannya karena pada jalur shim
        spasinya memang TIDAK PERNAH ADA. Memakai teks wadah berarti level ini
        lulus di tes Node tetapi mustahil diselesaikan pemain sungguhan —
        persis penyimpangan dua jalur yang dilarang proyek ini.

        Yang dipakai: `#jumlah` sudah berbunyi "3 barang" (menghitung butir
        yang tersisa), dan butir PERTAMA diperiksa terpisah. Bukti bahwa yang
        terhapus adalah butir TERAKHIR: jumlah 3 DAN butir pertama masih
        "Sabun". Kalau yang terhapus "Sabun", butir pertamanya menjadi "Sikat"
        dan pemeriksaan ini gagal — inilah yang membedakan indeks 0 dari indeks
        terakhir, dan sudah dibuktikan lewat salahUmum #1.
      */
      { tipe: 'dom', selektor: '#sabun', harapan: { teks: 'Sabun' } },
      { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '3 barang' } },
    ],
  } as never,
  skor: skor(6, 4, 7, 7),
  xp: 30,
  petunjuk: [
    'Butir terakhir ada di indeks `panjang - 1`, bukan `0`.',
    'Panggil `.remove()` pada butir itu — bukan pada `#daftar`.',
    'Hitung ulang `document.querySelectorAll("#daftar li").length` sesudahnya = 3.',
  ],
  salahUmum: [
    '// Salah: indeks 0 dihapus, jadi yang hilang "Sabun", bukan yang terakhir.\nlet butir = document.querySelectorAll("#daftar li")\nbutir[0].remove()\ndocument.querySelector("#jumlah").textContent = document.querySelectorAll("#daftar li").length + " barang"\n',
    '// Salah: <li> tidak dihapus sama sekali, hanya jumlahnya ditulis → daftar tetap 4.\nlet butir = document.querySelectorAll("#daftar li")\ndocument.querySelector("#jumlah").textContent = 3 + " barang"\n',
    '// Salah: seluruh daftar dikosongkan, bukan satu butir.\ndocument.querySelector("#daftar").innerHTML = ""\ndocument.querySelector("#jumlah").textContent = document.querySelectorAll("#daftar li").length + " barang"\n',
  ],
  adegan: {
    pesan: 'Satu barang diambil dari rak, sehingga tumpukannya berkurang satu.',
    bawaan: 4,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 4, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: `<header id="kepala">
  <h1 id="judul">Gudang Kecil</h1>
</header>
<section id="isi">
  <ul id="daftar">
    <li id="sabun">Sabun</li>
    <li>Sikat</li>
    <li>Pasta</li>
    <li>Sampo</li>
  </ul>
  <p id="jumlah">4 barang</p>
</section>`,
    elemen: [
      { selektor: '#daftar', keterangan: 'daftar <ul> berisi empat <li> — hapus yang TERAKHIR' },
      { selektor: '#daftar li', keterangan: 'setiap butir daftar; yang terakhir harus hilang', jumlah: 4 },
      { selektor: '#sabun', keterangan: 'butir PERTAMA — harus tetap ada, bukti yang terhapus bukan yang pertama' },
      { selektor: '#jumlah', keterangan: 'tempat menulis "3 barang"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 18,
  judul: 'Ujian: keterangan suhu dari teks yang dibaca',
  instruksi:
    'Suhu datang sebagai TEKS di variabel `suhuTeks` berisi "32". Ubah menjadi angka dengan `Number` dan simpan ke `suhu`. Tulis "PANAS" ke `#keterangan` bila suhu 30 atau lebih, selain itu "SEJUK".',
  penjelasan: {
    konsep:
      'Nilai yang datang dari luar program SELALU berupa teks. `Number()` mengubahnya menjadi angka yang bisa dibandingkan — tanpa itu, "32" >= 30 membandingkan teks dengan angka, dan hasilnya tidak seperti yang kamu duga.',
    fungsi:
      'Formulir, kolom isian, dan data dari internet selalu memberi teks. Setiap aplikasi yang mengolah isian pengguna harus mengubahnya dulu.',
    caraPakai:
      'Tulis `let suhu = Number(suhuTeks)`. Lalu pakai `if (suhu >= 30)` untuk menulis `#keterangan`.',
    contoh: {
      keterangan: 'Mengubah teks menjadi angka lalu membandingkannya:',
      kode: 'let beratTeks = "12"\nlet berat = Number(beratTeks)\nlet kelas = berat >= 10 ? "BERAT" : "RINGAN"\nconsole.log(kelas)',
      hasil: 'BERAT',
    },
    jebakan: [
      'Membandingkan `suhuTeks` langsung tanpa `Number` sehingga nilainya tetap teks.',
      'Menulis keterangan ke elemen yang salah sehingga `#keterangan` tidak berubah.',
      'Memakai `> 30` sehingga suhu tepat 30 dianggap SEJUK.',
    ],
  },
  kodeAwal: `let suhuTeks = "32"
// suhu = suhuTeks diubah menjadi angka.
// Tulis "PANAS" ke #keterangan bila suhu >= 30, selain itu "SEJUK".
let suhu = 

`,
  solusiAcuan: `let suhuTeks = "32"
let suhu = Number(suhuTeks)
if (suhu >= 30) {
  document.querySelector("#keterangan").textContent = "PANAS"
} else {
  document.querySelector("#keterangan").textContent = "SEJUK"
}
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'suhu', harapan: 32 },
      { tipe: 'dom', selektor: '#keterangan', harapan: { teks: 'PANAS' } },
    ],
  } as never,
  skor: skor(6, 5, 7, 7),
  xp: 30,
  petunjuk: [
    'Bacanya lewat `.textContent`, bukan `.value` — ini paragraf, bukan kolom isian.',
    'Bungkus dengan `Number(...)` supaya menjadi angka 32, bukan teks "32".',
    'Karena 32 >= 30, tulis "PANAS" ke `#keterangan`.',
  ],
  salahUmum: [
    '// Salah: suhu tidak diubah menjadi angka, jadi nilainya teks "32".\nlet suhu = document.querySelector("#derajat").textContent\nif (suhu >= 30) {\n  document.querySelector("#keterangan").textContent = "PANAS"\n} else {\n  document.querySelector("#keterangan").textContent = "SEJUK"\n}\n',
    '// Salah: memakai > 30, sehingga suhu tepat 30 akan dianggap SEJUK.\nlet suhu = Number(document.querySelector("#derajat").textContent) - 3\nif (suhu > 30) {\n  document.querySelector("#keterangan").textContent = "PANAS"\n} else {\n  document.querySelector("#keterangan").textContent = "SEJUK"\n}\n',
    '// Salah: keterangannya ditulis ke #derajat, bukan #keterangan.\nlet suhu = Number(document.querySelector("#derajat").textContent)\nif (suhu >= 30) {\n  document.querySelector("#derajat").textContent = "PANAS"\n} else {\n  document.querySelector("#derajat").textContent = "SEJUK"\n}\n',
  ],
  adegan: {
    pesan: 'Petugas memeriksa termometer di kandang; suhunya dibaca kodenya dari halaman.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'termometer', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'suhu',
    gerak: 'muncul',
  },
  panggung: {
    html: SUHU,
    elemen: [
      { selektor: '#derajat', keterangan: 'paragraf berisi teks "32" — bacalah dengan .textContent' },
      { selektor: '#keterangan', keterangan: 'tempat menulis "PANAS" atau "SEJUK"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 19,
  judul: 'Ujian: mengubah gaya dari hasil fungsi',
  instruksi:
    'Buat fungsi `warnaUntuk` yang menerima satu angka dan mengembalikan "merah" bila angkanya 50 atau lebih, selain itu "hijau". Lalu ubah `color` pada `#petunjuk` menjadi hasil `warnaUntuk(75)` memakai `.style.color`.',
  penjelasan: {
    konsep:
      'Fungsi yang mengembalikan nilai bisa dipakai langsung sebagai bahan di tempat lain. Di sini hasilnya menjadi warna, tanpa variabel perantara.',
    fungsi:
      'Aturan warna yang tinggal di dalam fungsi bisa diuji dan diubah di satu tempat. Kalau warnanya ditulis langsung di setiap tempat, aturannya cepat menyimpang.',
    caraPakai:
      'Buat fungsinya dengan `if`/`else` yang mengembalikan teks. Lalu tulis `document.querySelector("#petunjuk").style.color = warnaUntuk(75)`.',
    contoh: {
      keterangan: 'Fungsi yang hasilnya langsung menjadi ukuran huruf:',
      kode: 'function ukuranUntuk(n) {\n  if (n >= 100) {\n    return "besar"\n  }\n  return "kecil"\n}\ndocument.querySelector("#label").style.fontSize = ukuranUntuk(120)',
      hasil: 'Elemen #label memakai ukuran huruf "besar"',
    },
    jebakan: [
      'Fungsi mencetak hasilnya, bukan mengembalikannya, sehingga `.style.color` kosong.',
      'Membalik syaratnya sehingga 75 menghasilkan "hijau".',
      'Mengubah gaya elemen yang salah sehingga `#petunjuk` tidak berubah.',
    ],
  },
  kodeAwal: `// Fungsi menerima angka, mengembalikan "merah" bila >= 50, selain itu "hijau".
function warnaUntuk(angka) {
  
}
// Lalu ubah warna #petunjuk memakai hasil warnaUntuk(75).
document.querySelector("#petunjuk").style.color = 

`,
  solusiAcuan: `function warnaUntuk(angka) {
  if (angka >= 50) {
    return "merah"
  }
  return "hijau"
}
document.querySelector("#petunjuk").style.color = warnaUntuk(75)
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#petunjuk', harapan: { gaya: 'color: merah' } },
    ],
  } as never,
  skor: skor(6, 5, 8, 7),
  xp: 31,
  petunjuk: [
    'Di dalam fungsi, pakai `return "merah"` — bukan `console.log`.',
    'Syaratnya `angka >= 50`, jadi 75 menghasilkan "merah".',
    'Isi `.style.color` dengan `warnaUntuk(75)`, bukan teks warna yang dikarang.',
  ],
  salahUmum: [
    '// Salah: fungsi mencetak, tidak mengembalikan, jadi .style.color kosong.\nfunction warnaUntuk(angka) {\n  if (angka >= 50) {\n    console.log("merah")\n  } else {\n    console.log("hijau")\n  }\n}\ndocument.querySelector("#petunjuk").style.color = warnaUntuk(75)\n',
    '// Salah: syarat dibalik, jadi 75 menghasilkan "hijau".\nfunction warnaUntuk(angka) {\n  if (angka < 50) {\n    return "merah"\n  }\n  return "hijau"\n}\ndocument.querySelector("#petunjuk").style.color = warnaUntuk(75)\n',
    '// Salah: warnanya diubah pada #judul, bukan #petunjuk.\nfunction warnaUntuk(angka) {\n  if (angka >= 50) {\n    return "merah"\n  }\n  return "hijau"\n}\ndocument.querySelector("#judul").style.color = warnaUntuk(75)\n',
  ],
  adegan: {
    pesan: 'Penjaga taman mewarnai petunjuk di papan sesuai aturan fungsinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
  panggung: {
    html: `<header id="kepala">
  <h1 id="judul">Taman Baca</h1>
</header>
<section id="isi">
  <p id="petunjuk">Buku yang dipinjam harus dikembalikan.</p>
</section>`,
    elemen: [
      { selektor: '#petunjuk', keterangan: 'paragraf yang warnanya harus diubah menjadi "merah"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})


// ---------------------------------------------------------------------------
// TAHAP 4 — EVENT: MERESPONS KLIK (20-25)
//
// Materi yang disambung: M5 (addEventListener, penanganan klik) dengan M1-M4
// (fungsi, array, DOM). Semua level di tahap ini memakai `panggung.picu`, jadi
// perubahannya baru terjadi SETELAH soal menekan elemennya.
//
// KENAPA DIKELOMPOKKAN DI AKHIR: materi Event adalah pertemuan seluruh materi
// lain — pendengar berisi fungsi, yang memanipulasi DOM, dari data olahan.
// Kalau pemain gagal di sini, penyebabnya bisa di mana saja; karena itu
// tahapnya berdiri sendiri dan bukan diselipkan di tengah.
// ---------------------------------------------------------------------------

level.push({
  nomor: 20,
  judul: 'Ujian: satu klik, dua tempat berubah',
  instruksi:
    'Pasang pendengar klik pada `#saklar`. Sebelum diklik, `#status` masih "Lampu padam" dan `#judul` masih "Saklar Ruang Tamu" — jadi keduanya TIDAK boleh berubah sebelum klik. Saat `#saklar` ditekan soal, ubah `#status` menjadi "Lampu menyala" DAN `#judul` menjadi "Ruang Terang". Keduanya di dalam SATU pendengar.',
  penjelasan: {
    konsep:
      'Pendengar adalah fungsi yang BARU dijalankan saat kejadian terjadi. Semua baris di dalamnya berjalan berurutan setiap kali kejadian itu datang.',
    fungsi:
      'Satu tindakan pengguna biasanya memperbarui beberapa bagian halaman sekaligus. Menaruh semuanya dalam satu pendengar membuat perubahannya tidak bisa terpisah.',
    caraPakai:
      'Tulis `document.querySelector("#saklar").addEventListener("click", function () { ... })`, lalu isi dua baris pengubahan di dalamnya.',
    contoh: {
      keterangan: 'Satu klik memperbarui dua elemen:',
      kode: 'document.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#pesan").textContent = "Diproses"\n  document.querySelector("#label").textContent = "Sudah"\n})',
      hasil: 'Kedua elemen berubah saat #tombol diklik',
    },
    jebakan: [
      'Menaruh baris kedua DI LUAR fungsi sehingga halaman berubah sebelum diklik.',
      'Memasang pendengar pada `#status`, padahal soal menekan `#saklar`.',
      'Mengubah `#judul` menjadi teks lain sehingga pemeriksaannya tidak cocok.',
    ],
  },
  kodeAwal: `// Soal menekan #saklar SEKALI.
// Di dalam satu pendengar: ubah #status dan #judul.
document.querySelector("#saklar").addEventListener("click", function () {
  
})

`,
  solusiAcuan: `document.querySelector("#saklar").addEventListener("click", function () {
  document.querySelector("#status").textContent = "Lampu menyala"
  document.querySelector("#judul").textContent = "Ruang Terang"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#status', harapan: { teks: 'Lampu menyala' } },
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Ruang Terang' } },
    ],
  } as never,
  skor: skor(7, 5, 8, 7),
  xp: 32,
  petunjuk: [
    'Kedua baris harus berada DI DALAM fungsi pendengar.',
    'Baris pertama: `document.querySelector("#status").textContent = "Lampu menyala"`.',
    'Baris kedua mengubah `#judul` menjadi "Ruang Terang" — perhatikan huruf besar R dan T.',
  ],
  salahUmum: [
    '// Salah: #judul diubah di luar pendengar, jadi halaman sudah berubah SEBELUM diklik.\ndocument.querySelector("#saklar").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n})\ndocument.querySelector("#judul").textContent = "Ruang Gelap"\n',
    '// Salah: pendengar dipasang di #status, sedangkan soal menekan #saklar.\ndocument.querySelector("#status").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n  document.querySelector("#judul").textContent = "Ruang Terang"\n})\n',
    '// Salah: hanya #status yang diubah, #judul tidak pernah menyala.\ndocument.querySelector("#saklar").addEventListener("click", function () {\n  document.querySelector("#status").textContent = "Lampu menyala"\n})\n',
  ],
  adegan: {
    pesan: 'Saklar ditekan; lampu ruang tamu menyala dan judul ruangan berganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'lampuNyala', jumlah: 1, baris: 1, label: 'MENYALA' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: SAKLAR,
    elemen: [
      { selektor: '#saklar', keterangan: 'tombol yang DITEKAN soal — pasang pendengar di sini' },
      { selektor: '#status', keterangan: 'diubah menjadi "Lampu menyala"' },
      { selektor: '#judul', keterangan: 'diubah menjadi "Ruang Terang"' },
    ],
    picu: [{ selektor: '#saklar', jenis: 'click' }],
  },
})

level.push({
  nomor: 21,
  judul: 'Ujian: klik memakai fungsi penghitung',
  instruksi:
    'Buat fungsi `hitungTotal` yang menerima array angka dan mengembalikan jumlahnya. Lalu pasang pendengar klik pada `#tombolHitung`: saat ditekan soal, tulis hasil `hitungTotal([2000, 3500, 1500])` ke `#total`.',
  penjelasan: {
    konsep:
      'Pendengar boleh memanggil fungsi lain. Yang penting: fungsi itu dipanggil SAAT DIKLIK, bukan saat pendengar dipasang — pemanggilannya ditulis di dalam badan pendengar.',
    fungsi:
      'Memisahkan perhitungan ke dalam fungsi membuat pendengarnya tetap pendek dan perhitungannya bisa dipakai di tempat lain.',
    caraPakai:
      'Buat `hitungTotal` lebih dulu, lalu di dalam pendengar tulis `document.querySelector("#total").textContent = String(hitungTotal([2000, 3500, 1500]))`.',
    contoh: {
      keterangan: 'Pendengar memanggil fungsi lain saat diklik:',
      kode: 'function jumlahkan(daftar) {\n  return daftar.reduce((a, b) => a + b, 0)\n}\ndocument.querySelector("#tombol").addEventListener("click", function () {\n  document.querySelector("#hasil").textContent = String(jumlahkan([4, 6]))\n})',
      hasil: 'Saat #tombol diklik, #hasil berbunyi "10"',
    },
    jebakan: [
      'Menulis `hitungTotal([...])` tanpa `return` di dalam fungsinya sehingga hasilnya undefined.',
      'Memanggil fungsinya di luar pendengar sehingga `#total` terisi sebelum diklik.',
      'Memasang pendengar di `#total`, padahal soal menekan `#tombolHitung`.',
    ],
  },
  kodeAwal: `// Fungsi menerima array angka, mengembalikan jumlahnya.
function hitungTotal(daftar) {
  
}
// Saat #tombolHitung diklik: tulis hasilnya ke #total.
document.querySelector("#tombolHitung").addEventListener("click", function () {
  
})

`,
  solusiAcuan: `function hitungTotal(daftar) {
  return daftar.reduce((a, b) => a + b, 0)
}
document.querySelector("#tombolHitung").addEventListener("click", function () {
  document.querySelector("#total").textContent = String(hitungTotal([2000, 3500, 1500]))
})
`,
  pemeriksa: {
    tipe: 'dom',
    selektor: '#total',
    harapan: { teks: '7000' },
  } as never,
  skor: skor(7, 5, 8, 8),
  xp: 32,
  petunjuk: [
    'Fungsinya cukup satu baris: `return daftar.reduce((a, b) => a + b, 0)`.',
    'Panggil fungsinya DI DALAM badan pendengar, bukan di luarnya.',
    'Hasilnya 7000; tulis ke `#total` dengan `String(...)` supaya menjadi teks.',
  ],
  salahUmum: [
    '// Salah: fungsi tidak mengembalikan apa pun, jadi #total berisi "undefined".\nfunction hitungTotal(daftar) {\n  daftar.reduce((a, b) => a + b, 0)\n}\ndocument.querySelector("#tombolHitung").addEventListener("click", function () {\n  document.querySelector("#total").textContent = String(hitungTotal([2000, 3500, 1500]))\n})\n',
    '// Salah: hasilnya ditulis SEBELUM diklik DAN pendengar menimpanya dengan nilai lain, jadi #total salah.\nfunction hitungTotal(daftar) {\n  return daftar.reduce((a, b) => a + b, 0)\n}\ndocument.querySelector("#total").textContent = String(hitungTotal([2000, 3500, 1500]))\ndocument.querySelector("#tombolHitung").addEventListener("click", function () {\n  document.querySelector("#total").textContent = "belum dihitung"\n})\n',
    '// Salah: pendengar dipasang di #total, sedangkan soal menekan #tombolHitung.\nfunction hitungTotal(daftar) {\n  return daftar.reduce((a, b) => a + b, 0)\n}\ndocument.querySelector("#total").addEventListener("click", function () {\n  document.querySelector("#total").textContent = String(hitungTotal([2000, 3500, 1500]))\n})\n',
  ],
  adegan: {
    pesan: 'Kasir menekan tombol hitung; papan menampilkan jumlah yang dihitung fungsinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: KASIR,
    elemen: [
      { selektor: '#tombolHitung', keterangan: 'tombol yang DITEKAN soal — pasang pendengar di sini' },
      { selektor: '#total', keterangan: 'diisi hasil hitungan fungsi = "7000"' },
      { selektor: '#daftarHarga', keterangan: 'daftar harga — jangan diubah' },
    ],
    picu: [{ selektor: '#tombolHitung', jenis: 'click' }],
  },
})

level.push({
  nomor: 22,
  judul: 'Ujian: denda perpustakaan bertingkat',
  instruksi:
    'Buku dipinjam selama `lama` hari (di atas 7 hari). Denda hariannya 1000 untuk 3 hari pertama keterlambatan, dan 2000 untuk hari-hari berikutnya. Simpan denda totalnya ke `denda`, tulis ke `#denda`, lalu beri kelas `"berat"` pada `#denda` bila dendanya 5000 atau lebih.',
  penjelasan: {
    konsep:
      'Perhitungan bertingkat yang hasilnya langsung dipakai untuk memutuskan TAMPILAN. Hitungan dan keputusan kelas berasal dari angka yang sama, jadi tidak mungkin bertentangan.',
    fungsi:
      'Aturan denda seperti ini nyata di perpustakaan dan parkir. Satu sumber angka dipakai untuk dua hal sekaligus: jumlah uang dan penandaan tampilan.',
    caraPakai:
      'Hitung keterlambatan `lama - 7`. Kalikan bagian 3 hari pertama dengan 1000, sisanya dengan 2000, jumlahkan ke `denda`. Lalu tulis dan beri kelas sesuai batas 5000.',
    contoh: {
      keterangan: 'Dua tarif bertingkat dalam satu perhitungan:',
      kode: 'let jam = 5\nlet semua = jam * 2000\nlet denda = jam <= 2 ? jam * 2000 : 2 * 2000 + (jam - 2) * 3000\nconsole.log(denda)',
      hasil: '13000',
    },
    jebakan: [
      'Mengalikan SELURUH keterlambatan dengan 2000 sehingga dendanya berlebih.',
      'Menghitung keterlambatan dari `lama` tanpa dikurangi 7 hari masa pinjam.',
      'Memberi kelas `"berat"` tanpa memeriksa besar dendanya.',
    ],
  },
  kodeAwal: `let lama = 12
// Masa pinjam 7 hari. Keterlambatan = lama - 7.
// 3 hari pertama: 1000/hari. Sisanya: 2000/hari.
// Simpan ke denda, tulis ke #denda, beri kelas "berat" bila denda >= 5000.
let denda = 

`,
  solusiAcuan: `let lama = 12
let telat = lama - 7
let denda = 0
if (telat <= 3) {
  denda = telat * 1000
} else {
  denda = 3 * 1000 + (telat - 3) * 2000
}
document.querySelector("#denda").textContent = String(denda)
if (denda >= 5000) {
  document.querySelector("#denda").classList.add("berat")
}
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'denda', harapan: 7000 },
      { tipe: 'dom', selektor: '#denda', harapan: { teks: '7000' } },
      { tipe: 'dom', selektor: '#denda', harapan: { kelas: 'berat' } },
    ],
  } as never,
  skor: skor(7, 5, 9, 8),
  xp: 33,
  petunjuk: [
    'Keterlambatannya 12 - 7 = 5 hari.',
    'Tiga hari pertama: 3 × 1000. Sisanya 2 hari: 2 × 2000. Jumlahnya 7000.',
    'Karena 7000 >= 5000, beri kelas `"berat"` pada `#denda` dengan `classList.add`.',
  ],
  salahUmum: [
    '// Salah: seluruh keterlambatan dikali 2000 → 10000.\nlet lama = 12\nlet telat = lama - 7\nlet denda = telat * 2000\ndocument.querySelector("#denda").textContent = String(denda)\nif (denda >= 5000) {\n  document.querySelector("#denda").classList.add("berat")\n}\n',
    '// Salah: masa pinjam 7 hari tidak dikurangkan → telat 12 hari, denda 21000.\nlet lama = 12\nlet denda = 0\nif (lama <= 3) {\n  denda = lama * 1000\n} else {\n  denda = 3 * 1000 + (lama - 3) * 2000\n}\ndocument.querySelector("#denda").textContent = String(denda)\nif (denda >= 5000) {\n  document.querySelector("#denda").classList.add("berat")\n}\n',
    '// Salah: denda benar, tetapi kelas "berat" tidak pernah diberikan.\nlet lama = 12\nlet telat = lama - 7\nlet denda = 0\nif (telat <= 3) {\n  denda = telat * 1000\n} else {\n  denda = 3 * 1000 + (telat - 3) * 2000\n}\ndocument.querySelector("#denda").textContent = String(denda)\n',
  ],
  adegan: {
    pesan: 'Petugas perpustakaan menghitung denda buku yang terlambat; papan menampilkan jumlahnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'denda',
    gerak: 'muncul',
  },
  panggung: {
    html: PERPUS,
    elemen: [
      { selektor: '#denda', keterangan: 'tempat menulis denda; harus diberi kelas "berat"' },
      { selektor: '#lama', keterangan: 'paragraf berisi teks "3" — jangan diubah' },
      { selektor: '#judulBuku', keterangan: 'judul buku — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 23,
  judul: 'Ujian: mencari nilai tertinggi dari halaman',
  instruksi:
    'Halaman punya `#nilaiSiswa` (daftar)` dan `#tertinggi`. Buat array `nilai` berisi 85, 92, 78, dan 95. Cari nilai tertinggi memakai `Math.max` dengan penyebaran array, simpan ke `tertinggi`, lalu tulis `"Tertinggi: " + tertinggi` ke `#tertinggi`.',
  penjelasan: {
    konsep:
      '`Math.max` bekerja pada argumen terpisah, bukan pada array. Penyebaran `...` membuka isi array menjadi argumen, sehingga array bisa dipakai langsung.',
    fungsi:
      'Mencari nilai tertinggi dari daftar adalah pekerjaan yang muncul di setiap laporan: nilai tertinggi, harga termahal, suhu terpanas.',
    caraPakai:
      'Buat `let nilai = [85, 92, 78, 95]`, lalu `let tertinggi = Math.max(...nilai)`. Tulis ke `#tertinggi` dengan awalan "Tertinggi: ".',
    contoh: {
      keterangan: 'Mencari angka terbesar dari array:',
      kode: 'let berat = [12, 30, 18]\nlet paling = Math.max(...berat)\ndocument.querySelector("#paling").textContent = "Paling: " + paling',
      hasil: 'Elemen #paling berbunyi "Paling: 30"',
    },
    jebakan: [
      'Memanggil `Math.max(nilai)` tanpa `...` sehingga hasilnya NaN.',
      'Lupa menambahkan awalan "Tertinggi: " sehingga teksnya tidak cocok.',
      'Mengambil `nilai[0]` sehingga yang dilaporkan 85, bukan yang tertinggi.',
    ],
  },
  kodeAwal: `// nilai = [85, 92, 78, 95]
// tertinggi = Math.max dari seluruh isi nilai.
// Tulis "Tertinggi: <angka>" ke #tertinggi.
let nilai = 
let tertinggi = 

`,
  solusiAcuan: `let nilai = [85, 92, 78, 95]
let tertinggi = Math.max(...nilai)
document.querySelector("#tertinggi").textContent = "Tertinggi: " + tertinggi
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'nilai', harapan: [85, 92, 78, 95] },
      { tipe: 'dom', selektor: '#tertinggi', harapan: { teks: 'Tertinggi: 95' } },
    ],
  } as never,
  skor: skor(7, 5, 9, 9),
  xp: 33,
  petunjuk: [
    'Buat arraynya dulu: `let nilai = [85, 92, 78, 95]`.',
    '`Math.max(...nilai)` — tanda `...` wajib, kalau tidak hasilnya NaN.',
    'Tulis `"Tertinggi: " + tertinggi` ke `#tertinggi`, awalan ikut diperiksa.',
  ],
  salahUmum: [
    '// Salah: Math.max dipanggil tanpa penyebaran → NaN.\nlet nilai = [85, 92, 78, 95]\nlet tertinggi = Math.max(nilai)\ndocument.querySelector("#tertinggi").textContent = "Tertinggi: " + tertinggi\n',
    '// Salah: yang dilaporkan isi pertama, bukan yang tertinggi.\nlet nilai = [85, 92, 78, 95]\nlet tertinggi = nilai[0]\ndocument.querySelector("#tertinggi").textContent = "Tertinggi: " + tertinggi\n',
    '// Salah: angkanya tertinggi, tetapi awalan "Tertinggi: " tidak ditulis.\nlet nilai = [85, 92, 78, 95]\nlet tertinggi = Math.max(...nilai)\ndocument.querySelector("#tertinggi").textContent = String(tertinggi)\n',
  ],
  adegan: {
    pesan: 'Murid berdiri di depan papan; angka tertinggi dari daftar nilai mereka ditulis di papan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'nilai', baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'NILAI' },
    ],
    variabelAngka: 'tertinggi',
    variabelUtama: 'nilai',
    gerak: 'muncul',
  },
  panggung: {
    html: NILAI_ULANGAN,
    elemen: [
      { selektor: '#tertinggi', keterangan: 'tempat menulis "Tertinggi: 95"' },
      { selektor: '#nilaiSiswa', keterangan: 'daftar <ul> di halaman — tidak dipakai soal ini' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})

level.push({
  nomor: 24,
  judul: 'Ujian: tombol menambah satu butir antrean',
  instruksi:
    'Pasang pendengar klik pada `#saklar`. Soal menekan `#saklar` satu kali. Saat diklik, buat satu `<li>` berisi teks "Tamu" dan tambahkan ke `#antrean`, lalu tulis jumlah `<li>` di `#antrean` ke `#sisa` dengan bentuk "N orang".',
  penjelasan: {
    konsep:
      'Pendengar yang membuat elemen baru mengubah halaman setiap kali kejadian datang. Menghitung ulang jumlahnya SESUDAH penambahan adalah bagian dari pekerjaannya.',
    fungsi:
      'Tombol "tambah" pada daftar belanja, komentar, atau antrean bekerja persis seperti ini: satu klik, satu baris baru, jumlah diperbarui.',
    caraPakai:
      'Di dalam pendengar: `createElement("li")`, isi `textContent = "Tamu"`, `appendChild` ke `#antrean`. Sesudah itu hitung `querySelectorAll("#antrean li").length` dan tulis ke `#sisa`.',
    contoh: {
      keterangan: 'Klik menambah satu baris dan memperbarui hitungan:',
      kode: 'document.querySelector("#tambah").addEventListener("click", function () {\n  let baris = document.createElement("li")\n  baris.textContent = "Catatan"\n  document.querySelector("#catatan").appendChild(baris)\n  document.querySelector("#hitung").textContent = document.querySelectorAll("#catatan li").length + " catatan"\n})',
      hasil: 'Satu klik menambah satu <li> dan #hitung berbunyi "1 catatan"',
    },
    jebakan: [
      'Menghitung `#sisa` SEBELUM menambahkan `<li>` sehingga hasilnya "0 orang".',
      'Memasang pendengar di `#antrean`, padahal soal menekan `#saklar`.',
      'Membuat `<li>` tanpa `appendChild` sehingga antrean tetap kosong.',
    ],
  },
  kodeAwal: `// Soal menekan #saklar SATU kali.
// Saat diklik: buat <li> "Tamu", tambahkan ke #antrean,
// lalu tulis "<jumlah> orang" ke #sisa.
document.querySelector("#saklar").addEventListener("click", function () {
  
})

`,
  solusiAcuan: `document.querySelector("#saklar").addEventListener("click", function () {
  let baris = document.createElement("li")
  baris.textContent = "Tamu"
  document.querySelector("#antrean").appendChild(baris)
  document.querySelector("#sisa").textContent = document.querySelectorAll("#antrean li").length + " orang"
})
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#antrean', harapan: { jumlah: 1 } },
      { tipe: 'dom', selektor: '#antrean', harapan: { teks: 'Tamu' } },
      { tipe: 'dom', selektor: '#sisa', harapan: { teks: '1 orang' } },
    ],
  } as never,
  skor: skor(8, 6, 9, 9),
  xp: 34,
  petunjuk: [
    'Semua barisnya di dalam pendengar — tidak ada yang di luar.',
    'Urutannya penting: tambahkan `<li>` DULU, baru hitung jumlahnya.',
    '`#sisa` diisi `document.querySelectorAll("#antrean li").length + " orang"` → "1 orang".',
  ],
  salahUmum: [
    '// Salah: jumlah dihitung SEBELUM <li> ditambahkan → "0 orang".\ndocument.querySelector("#saklar").addEventListener("click", function () {\n  document.querySelector("#sisa").textContent = document.querySelectorAll("#antrean li").length + " orang"\n  let baris = document.createElement("li")\n  baris.textContent = "Tamu"\n  document.querySelector("#antrean").appendChild(baris)\n})\n',
    '// Salah: <li> dibuat tetapi tidak pernah ditambahkan → antrean tetap kosong.\ndocument.querySelector("#saklar").addEventListener("click", function () {\n  let baris = document.createElement("li")\n  baris.textContent = "Tamu"\n  document.querySelector("#sisa").textContent = document.querySelectorAll("#antrean li").length + " orang"\n})\n',
    '// Salah: pendengar dipasang di #antrean, sedangkan soal menekan #saklar.\ndocument.querySelector("#antrean").addEventListener("click", function () {\n  let baris = document.createElement("li")\n  baris.textContent = "Tamu"\n  document.querySelector("#antrean").appendChild(baris)\n  document.querySelector("#sisa").textContent = document.querySelectorAll("#antrean li").length + " orang"\n})\n',
  ],
  adegan: {
    pesan: 'Satu orang masuk barisan antrean setiap kali saklar panggilan ditekan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },
  panggung: {
    html: PINTU_MASUK,
    elemen: [
      { selektor: '#saklar', keterangan: 'tombol yang DITEKAN soal — pasang pendengar di sini' },
      { selektor: '#antrean', keterangan: 'daftar <ol> kosong — tempat menambahkan <li> "Tamu"' },
      { selektor: '#sisa', keterangan: 'diisi "1 orang"' },
    ],
    picu: [{ selektor: '#saklar', jenis: 'click' }],
  },
})

level.push({
  nomor: 25,
  judul: 'Ujian akhir MID: laporan penjualan satu hari',
  instruksi:
    'Ini ujian akhir, tanpa petunjuk. Ada array `penjualan` berisi object dengan `barang` dan `harga`. Kerjakan SEMUANYA: (1) buat array `label` berisi teks "barang: harga" untuk setiap penjualan; (2) hitung jumlah seluruh harga ke `total` dengan `.reduce`; (3) tulis total ke `#total`; (4) untuk setiap label, buat `<li>` berisi label itu dan tambahkan ke `#daftar`; (5) tulis `label.length + " barang"` ke `#jumlah`.',
  penjelasan: {
    konsep:
      'Ujian akhir menyambung seluruh materi: object dan array, `.map` dan `.reduce`, membuat elemen, dan menulis ke halaman. Setiap langkah memakai hasil langkah sebelumnya, dan satu langkah yang salah terlihat di hasil akhirnya.',
    fungsi:
      'Ini pekerjaan yang sebenarnya dilakukan aplikasi laporan: dari data mentah menjadi daftar yang bisa dibaca dan satu angka ringkasan, keduanya dari sumber yang sama.',
    caraPakai:
      'Kerjakan berurutan: `label` dengan `.map`, `total` dengan `.reduce`, tulis `#total`, ulangi `label` untuk membuat `<li>`, lalu tulis `#jumlah`.',
    contoh: {
      keterangan: 'Dari object menjadi label dan total, lalu ditampilkan:',
      kode: 'let data = [{ nama: "Kopi", nilai: 3 }, { nama: "Teh", nilai: 5 }]\nlet label = data.map((d) => d.nama + "=" + d.nilai)\nlet total = data.reduce((a, d) => a + d.nilai, 0)\nconsole.log(label.join(",") + " total " + total)',
      hasil: 'Kopi=3,Teh=5 total 8',
    },
    jebakan: [
      'Menjumlahkan `barang`, bukan `harga`, sehingga total menjadi teks yang menempel.',
      'Mengulang `penjualan` saat membuat `<li>` sehingga isinya object, bukan label.',
      'Menulis `#jumlah` dari `penjualan.length` tanpa memakai `label.length`.',
    ],
  },
  kodeAwal: `let penjualan = [
  { barang: "Kopi", harga: 15000 },
  { barang: "Roti", harga: 12000 },
  { barang: "Susu", harga: 18000 },
  { barang: "Teh", harga: 8000 },
]
// (1) label = "barang: harga" untuk setiap penjualan.
// (2) total = jumlah seluruh harga.
// (3) tulis total ke #total.
// (4) buat <li> berisi setiap label, tambahkan ke #daftar.
// (5) tulis "<jumlah> barang" ke #jumlah.
let label = 
let total = 

`,
  solusiAcuan: `let penjualan = [
  { barang: "Kopi", harga: 15000 },
  { barang: "Roti", harga: 12000 },
  { barang: "Susu", harga: 18000 },
  { barang: "Teh", harga: 8000 },
]
let label = penjualan.map((p) => p.barang + ": " + p.harga)
let total = penjualan.reduce((jumlah, p) => jumlah + p.harga, 0)
document.querySelector("#total").textContent = String(total)
for (let i = 0; i < label.length; i += 1) {
  let butir = document.createElement("li")
  butir.textContent = label[i]
  document.querySelector("#daftar").appendChild(butir)
}
document.querySelector("#jumlah").textContent = label.length + " barang"
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'total', harapan: 53000 },
      { tipe: 'dom', selektor: '#total', harapan: { teks: '53000' } },
      { tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 4 } },
      { tipe: 'dom', selektor: '#daftar', harapan: { teks: 'Kopi: 15000Roti: 12000Susu: 18000Teh: 8000' } },
      { tipe: 'dom', selektor: '#jumlah', harapan: { teks: '4 barang' } },
    ],
  } as never,
  skor: skor(9, 6, 10, 10),
  xp: 40,
  petunjuk: [],
  salahUmum: [
    '// Salah: harga digabung sebagai teks, jadi total "1500012000180008000".\nlet penjualan = [\n  { barang: "Kopi", harga: 15000 },\n  { barang: "Roti", harga: 12000 },\n  { barang: "Susu", harga: 18000 },\n  { barang: "Teh", harga: 8000 },\n]\nlet label = penjualan.map((p) => p.barang + ": " + p.harga)\nlet total = penjualan.reduce((jumlah, p) => jumlah + p.harga, "")\ndocument.querySelector("#total").textContent = String(total)\nfor (let i = 0; i < label.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = label[i]\n  document.querySelector("#daftar").appendChild(butir)\n}\ndocument.querySelector("#jumlah").textContent = label.length + " barang"\n',
    '// Salah: <li> diisi object penjualan, bukan label → teksnya "[object Object]".\nlet penjualan = [\n  { barang: "Kopi", harga: 15000 },\n  { barang: "Roti", harga: 12000 },\n  { barang: "Susu", harga: 18000 },\n  { barang: "Teh", harga: 8000 },\n]\nlet label = penjualan.map((p) => p.barang + ": " + p.harga)\nlet total = penjualan.reduce((jumlah, p) => jumlah + p.harga, 0)\ndocument.querySelector("#total").textContent = String(total)\nfor (let i = 0; i < penjualan.length; i += 1) {\n  let butir = document.createElement("li")\n  butir.textContent = penjualan[i]\n  document.querySelector("#daftar").appendChild(butir)\n}\ndocument.querySelector("#jumlah").textContent = label.length + " barang"\n',
    '// Salah: totalnya benar, tetapi daftar tidak pernah dibuat.\nlet penjualan = [\n  { barang: "Kopi", harga: 15000 },\n  { barang: "Roti", harga: 12000 },\n  { barang: "Susu", harga: 18000 },\n  { barang: "Teh", harga: 8000 },\n]\nlet label = penjualan.map((p) => p.barang + ": " + p.harga)\nlet total = penjualan.reduce((jumlah, p) => jumlah + p.harga, 0)\ndocument.querySelector("#total").textContent = String(total)\ndocument.querySelector("#jumlah").textContent = label.length + " barang"\n',
  ],
  adegan: {
    pesan: 'Pemilik warung menutup hari; papan menampilkan total penjualan, dan tumpukan barang sebanyak daftar yang kamu buat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 'label', baris: 2 },
    ],
    variabelAngka: 'total',
    variabelUtama: 'label',
    gerak: 'muncul',
  },
  panggung: {
    html: LAPORAN,
    elemen: [
      { selektor: '#total', keterangan: 'tempat menulis total = "53000"' },
      { selektor: '#daftar', keterangan: 'daftar <ul> kosong — tempat menambahkan setiap <li> label' },
      { selektor: '#jumlah', keterangan: 'tempat menulis "4 barang"' },
      { selektor: '#judul', keterangan: 'judul halaman — jangan diubah' },
    ],
  },
})


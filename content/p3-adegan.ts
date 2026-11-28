/*
 * ADEGAN P3 (PERCABANGAN) — DIPILIH DARI TUJUAN SOAL, BUKAN DARI CONTOH.
 *
 * ==================================================================
 * KENAPA ADEGAN P3 BUKAN ADEGAN P1/P2 YANG DIPINDAHKAN
 * ==================================================================
 *
 * Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
 * tentukan dan buat, jangan gunakan apa yang saya bilang, bilang apel, apel
 * semua kamu buat".
 *
 * Materi P1 mengajarkan WADAH (variabel berisi sesuatu), jadi adegannya soal
 * jumlah: `apel = 6` → enam apel. Materi P2 mengajarkan HITUNGAN, jadi
 * adegannya mengutamakan angka besar di papan.
 *
 * Materi P3 mengajarkan KEPUTUSAN. Ciri khasnya sama sekali berbeda: kode
 * memilih SATU jalan dari beberapa kemungkinan. Karena itu adegan P3 dibangun
 * dari tiga pola saja:
 *
 *   1. SATU OBJEK DUA KEADAAN (`wujud`) — lampu mati/menyala, tumbuhan
 *      layu/tegak. Persis isi `if`: satu benda, dua kemungkinan rupa. Ini
 *      pola yang paling jujur untuk percabangan, karena jumlahnya TIDAK
 *      berubah — yang berubah hanya keputusannya.
 *
 *   2. SILIH BERGANTI — dua makhluk yang hanya salah satu muncul, mewakili
 *      cabang `if` dan `else`. Yang terlihat pemain adalah "hanya satu pintu
 *      yang terbuka", yaitu inti percabangan.
 *
 *   3. SEMUA PINTU TERBUKA — khusus soal `switch` tanpa `break`. Adegan
 *      menampilkan SEMUA pilihan menyala sekaligus, karena itulah akibat
 *      `break` yang lupa ditulis. Ini satu-satunya cara memperlihatkan bug
 *      yang paling sering terjadi pada switch.
 *
 * ==================================================================
 * ATURAN YANG WAJIB DIPATUHI (dijaga `tests/adegan-semua-materi.test.ts`)
 * ==================================================================
 *   - Nama variabel di adegan harus TERSEDIA: dibuat `solusiAcuan`, ATAU
 *     disuntikkan soal lewat `jalan` (`dengan`).
 *   - Variabel yang dipakai sebagai JUMLAH harus angka, bukan teks.
 *   - Tidak ada `papan` tanah kosong di samping papan angka besar.
 *
 * ==================================================================
 * TIDAK ADA `variabelAngka` DI SELURUH P3 — DAN ITU DISENGAJA
 * ==================================================================
 * Percabangan tidak menghasilkan angka besar. Memaksakan papan angka di sini
 * akan membuat adegan P3 terlihat seperti adegan P2, padahal yang dipelajari
 * berbeda. Angka yang muncul di P3 hanya `tag` kecil atau jumlah makhluk, dan
 * keduanya memang arti soalnya (mis. "cabang pertama menambah 2 apel").
 */
import type { LevelKonten } from '@/lib/tipe'

export const ADEGAN_P3: Record<number, NonNullable<LevelKonten['adegan']>> = {
  // ------------------------------------------------------------------ L1
  /*
    TUJUAN: `umur >= 17` → tampilkan "boleh masuk".
    HARUS TERLIHAT: satu lampu taman yang MENYALA saat kode benar. Sebelum
      kode dijalankan ia padam — jadi perubahannya terlihat tanpa pembanding.
    OBJEK: `lampu` dengan `wujud` dari variabel `status` yang dibuat pemain
      (`"nyala"` / `"padam"`). Bukan `papan`: soal ini tidak tentang angka.
  */
  1: {
    pesan:
      'Lampu penjaga masih padam. Kalau kodemu memutuskan dengan benar, ia menyala.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { nyala: 'lampuNyala', padam: 'lampuMati' }, wujudDari: 'status' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'status',
    gerak: 'muncul',
    jalanTampil: { label: 'umur = 20', variabel: 'umur' },
  },

  // ------------------------------------------------------------------ L2
  /*
    TUJUAN: if/else — nilai >= 75 lulus, selain itu tidak.
    HARUS TERLIHAT: DUA kemungkinan yang salah satunya muncul. Pemain melihat
      bahwa hanya SATU jalan yang dijalankan.
    OBJEK: bunga yang mekar (lulus) atau kaktus yang tetap kering (tidak
      lulus) — dua makhluk, dua nasib.
  */
  2: {
    pesan:
      'Satu bunga mekar untuk yang lulus, satu kaktus berdiri untuk yang belum. Kodemu menentukan mana yang muncul.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 'mekar', baris: 1 },
      { jenis: 'kaktus', jumlah: 'kering', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'mekar',
    gerak: 'tumbuh',
    jalanTampil: { label: 'nilai = 80', variabel: 'nilai' },
  },

  // ------------------------------------------------------------------ L3
  /*
    TUJUAN: tiga jenjang (>=90 A, >=75 B, selain itu C).
    HARUS TERLIHAT: TIGA pot berjajar, hanya satu yang bertunas — keputusan
      berjenjang, bukan dua.
    OBJEK: pot × 3 (wadah nilai yang mungkin) + satu tunas di antaranya.
  */
  3: {
    pesan:
      'Tiga pot menunggu. Hanya satu yang bertunas, dan itu pot yang dipilih kodemu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'pot', jumlah: 3, baris: 1 },
      { jenis: 'bunga', jumlah: 'tunas', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'tunas',
    gerak: 'tumbuh',
    jalanTampil: { label: 'skor = 95', variabel: 'skor' },
  },

  // ------------------------------------------------------------------ L4
  /*
    TUJUAN: membedakan `>` dan `>=` pada batas 17.
    HARUS TERLIHAT: papan bertulis "MIN 17" (batasnya) dan penjaga yang
      MEMBUKA atau TIDAK. Batas harus tertulis, karena seluruh soal tentang
      batas itu.
    OBJEK: `manusia` penjaga + `papan` berlabel (bukan papan kosong) + lampu
      gerbang yang rupanya ditentukan variabel `petugas`.

    CATATAN: `petugas` dipakai sebagai `wujudDari` — bukan `tag`. Sempat saya
    tulis sebagai `tag` juga, dan itu keliru: `tag` menulis teks di atas kepala,
    sedangkan di sini nilainya `"buka"`/`"tutup"` yang harus mengubah RUPA
    lampu. Satu variabel, satu kegunaan.
  */
  4: {
    pesan:
      'Penjaga berdiri di depan papan "MIN 17". Kodemu menentukan apakah gerbangnya dibuka.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'MIN 17' },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'PENJAGA' },
      { jenis: 'lampu', jumlah: 1, baris: 2, wujud: { buka: 'lampuNyala', tutup: 'lampuMati' }, wujudDari: 'petugas' },
    ],
    variabelUtama: 'petugas',
    gerak: 'bergerak',
    jalanTampil: { label: 'umur = 17', variabel: 'umur' },
  },

  // ------------------------------------------------------------------ L5
  /*
    TUJUAN: `===` membandingkan ISI, dipakai memilih sapaan.
    HARUS TERLIHAT: SATU orang, nama/tag-nya berubah. Ini pelajaran inti
      variabel teks: wadahnya satu, isinya berganti.
    OBJEK: `manusia` ×1 dengan `tag` dari variabel `sapaan`.
  */
  5: {
    pesan:
      'Satu penjual di kiosnya. Tag di atas kepalanya berubah sesuai hasil perbandinganmu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'pot', jumlah: 2, baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'sapaan' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'sapaan',
    gerak: 'bergerak',
    jalanTampil: { label: 'nama = "Budi"', variabel: 'nama' },
  },

  // ------------------------------------------------------------------ L6
  /*
    TUJUAN: `!==` — munculkan sesuatu hanya ketika dua teks BERBEDA.
    HARUS TERLIHAT: kucing hanya datang kalau nama pengunjung berbeda dari
      pemilik. Saat sama, kandang kosong dan itu memang jawabannya.
    OBJEK: `kucing` × variabel `kucing` (0 atau 1) — jumlah di sini memang
      arti soal: ada atau tidak ada.
  */
  6: {
    pesan:
      'Kucing hanya mendekat kalau pengunjungnya bukan pemiliknya. Berapa yang datang, kodemu yang menentukan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 'kucing', baris: 1 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'pengunjung' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'kucing',
    gerak: 'muncul',
    jalanTampil: { label: 'pengunjung = "Sari"', variabel: 'pengunjung' },
  },

  // ------------------------------------------------------------------ L7
  /*
    TUJUAN: if BERSARANG — syarat di dalam syarat (umur && sudahDaftar).
    HARUS TERLIHAT: keranjang hanya terisi bila BOTH syarat benar. Keranjang
      adalah wadah hasil; jumlahnya 0 atau 1, arti soalnya memang "dapat 1".
    OBJEK: `keranjang` × variabel `keranjang` + pohon apel sebagai sumbernya.
  */
  7: {
    pesan:
      'Pohon apel berbuah, tetapi keranjang hanya terisi bila DUA syaratnya benar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'keranjang', jumlah: 'keranjang', baris: 1 },
      { jenis: 'kelinci', jumlah: 1, baris: 2, label: 'PEMETIK' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'keranjang',
    gerak: 'tumbuh',
    jalanTampil: { label: 'umur = 20, sudahDaftar = true', variabel: 'umur' },
  },

  // ------------------------------------------------------------------ L8
  /*
    TUJUAN: `&&` — lampu menyala hanya bila DUA syarat benar.
    HARUS TERLIHAT: lampu punya dua kemungkinan rupa, dan satu di antaranya
      hanya bisa dicapai kalau kedua syarat lolos. Itu persis arti `&&`.
    OBJEK: `lampu` dengan `wujud` dari variabel `nyala`.
  */
  8: {
    pesan:
      'Lampu ruang tunggu menyala hanya kalau dua syaratnya terpenuhi sekaligus.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'nyala' },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'TAMU' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'nyala',
    gerak: 'diam',
    jalanTampil: { label: 'umur = 20, punyaTiket = true', variabel: 'umur' },
  },

  // ------------------------------------------------------------------ L9
  /*
    TUJUAN: `||` — cukup SALAH SATU syarat benar.
    HARUS TERLIHAT: lampu yang sama, tetapi kali ini menyala dari satu syarat
      saja. Perbandingannya dengan L8 adalah pelajarannya.
    OBJEK: `lampu` + `kucing` (salah satu alasannya) + papan bertulis kondisi.
  */
  9: {
    pesan:
      'Lampu halaman menyala kalau salah satu saja alasannya benar. Bukan harus dua-duanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'nyala' },
      { jenis: 'kucing', jumlah: 1, baris: 2, label: 'MALAM' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'nyala',
    gerak: 'diam',
    jalanTampil: { label: 'malam = true, adaOrang = false', variabel: 'malam' },
  },

  // ------------------------------------------------------------------ L10
  /*
    TUJUAN: `!` membalik nilai.
    HARUS TERLIHAT: lampu yang tadinya menyala jadi PADAM, atau sebaliknya.
      Satu objek, rupa yang dibalik — inilah arti `!`.
    OBJEK: `lampu` dengan wujud dari variabel hasil `!`.
  */
  10: {
    pesan:
      'Tanda ! membalik keadaan. Kalau pintunya belum ditutup, lampunya justru menyala.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'nyala' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'nyala',
    gerak: 'diam',
    jalanTampil: { label: 'pintuTertutup = true', variabel: 'pintuTertutup' },
  },

  // ------------------------------------------------------------------ L11
  /*
    TUJUAN: `switch` memilih satu dari beberapa nama bulan.
    HARUS TERLIHAT: BANYAK pot (semua pilihan) tetapi hanya satu yang
      berbunga. Switch = banyak pintu, satu yang dipilih.
    OBJEK: `pot` × 4 + `bunga` × variabel `bunga`.
  */
  11: {
    pesan:
      'Empat pot menunggu musimnya. Hanya pot yang dipilih switch-mu yang berbunga.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'pot', jumlah: 4, baris: 1 },
      { jenis: 'bunga', jumlah: 'bunga', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'bunga',
    gerak: 'tumbuh',
    jalanTampil: { label: 'musim = "hujan"', variabel: 'musim' },
  },

  // ------------------------------------------------------------------ L12
  /*
    TUJUAN: switch angka → nama hari.
    HARUS TERLIHAT: SATU orang dengan tag nama hari. Wadah tetap, isinya
      berganti per angka.
    OBJEK: `manusia` ×1, `tag` dari variabel `hari`.
  */
  12: {
    pesan:
      'Penjaga jadwal menuliskan nama harinya di papan dadanya sesuai angka yang kamu pilih.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1, tag: 'hari' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'hari',
    gerak: 'bergerak',
    jalanTampil: { label: 'kode = 3', variabel: 'kode' },
  },

  // ------------------------------------------------------------------ L13
  /*
    TUJUAN: switch dengan `default` untuk pilihan tak dikenal.
    HARUS TERLIHAT: papan yang menulis "TIDAK DIKENAL" — default adalah pintu
      terakhir yang selalu ada. Papan di sini BERLABEL, jadi bukan papan kosong.
    OBJEK: `papan` bertulis hasil + `manusia` tamu.
  */
  13: {
    pesan:
      'Papan informasi akan menulis nama pilihanmu. Kalau tidak ada yang cocok, ia menulis "TIDAK DIKENAL".',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'INFO' },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'pilihan' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'pilihan',
    gerak: 'bergerak',
    jalanTampil: { label: 'warna = "ungu"', variabel: 'warna' },
  },

  // ------------------------------------------------------------------ L14
  /*
    TUJUAN: ternary — satu baris memilih antara dua nilai.
    HARUS TERLIHAT: burung yang datang atau tidak, dari satu baris yang sama.
    OBJEK: `burung` × variabel `burung` (0 atau 1).
  */
  14: {
    pesan:
      'Burung hinggap kalau cuacanya cerah. Satu baris ternary menentukan ia datang atau tidak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'burung', baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'burung',
    gerak: 'muncul',
    jalanTampil: { label: 'hujan = false', variabel: 'hujan' },
  },

  // ------------------------------------------------------------------ L15
  /*
    TUJUAN: if untuk menebak angka (lebih besar / lebih kecil / tepat).
    HARUS TERLIHAT: kelinci menebak, dan hadiah bunganya hanya keluar kalau
      tebakannya tepat.
    OBJEK: `kelinci` penebak + `bunga` × variabel `hadiah`.
  */
  15: {
    pesan:
      'Kelinci menebak angka rahasia. Bunga hadiah hanya tumbuh kalau tebakannya tepat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kelinci', jumlah: 1, baris: 1, label: 'MENEBAK' },
      { jenis: 'bunga', jumlah: 'hadiah', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'hadiah',
    gerak: 'tumbuh',
    jalanTampil: { label: 'tebakan = 7', variabel: 'tebakan' },
  },

  // ------------------------------------------------------------------ L16
  /*
    TUJUAN: if untuk kelipatan (`angka % 3 === 0`).
    HARUS TERLIHAT: bunga bertambah satu setiap kali angkanya kelipatan 3.
      Jumlah makhluk di sini memang arti soal (0 atau 1 rumpun tambahan).
    OBJEK: `bunga` × variabel `bunga` + `papan` berlabel kelipatan.
  */
  16: {
    pesan:
      'Kebun ini menumbuhkan satu rumpun bunga hanya kalau angkanya kelipatan tiga.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'KELIPATAN 3' },
      { jenis: 'bunga', jumlah: 'bunga', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'bunga',
    gerak: 'tumbuh',
    jalanTampil: { label: 'angka = 9', variabel: 'angka' },
  },

  // ------------------------------------------------------------------ L17
  /*
    TUJUAN: syarat teks kosong (`nama === ""`).
    HARUS TERLIHAT: SATU orang; kalau namanya kosong, tag-nya tidak muncul
      sama sekali. Itu bukti cabangnya jalan.
    OBJEK: `manusia` ×1 dengan `tag` dari variabel `nama`.
  */
  17: {
    pesan:
      'Kalau namanya kosong, penjaga tidak menulis apa pun di dadanya. Kode yang memutuskan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1, tag: 'nama' },
      { jenis: 'pot', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'nama',
    gerak: 'diam',
    jalanTampil: { label: 'nama = ""', variabel: 'nama' },
  },

  // ------------------------------------------------------------------ L18
  /*
    TUJUAN: menyeragamkan huruf (`toLowerCase`) lalu membandingkan.
    HARUS TERLIHAT: tag bertulis HURUF KECIL. Perubahan rupanya adalah bukti
      bahwa kode pemain benar-benar mengolah teksnya.
    OBJEK: `manusia` ×1 dengan tag dari variabel `rapi`.
  */
  18: {
    pesan:
      'Penjaga menuliskan namanya dengan huruf kecil semua. Bandingkan hasilnya dengan milikmu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 1, tag: 'rapi' },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'rapi',
    gerak: 'diam',
    jalanTampil: { label: 'nama = "BUDI"', variabel: 'nama' },
  },

  // ------------------------------------------------------------------ L19
  /*
    TUJUAN: if bersarang + else if untuk pajak berjenjang.
    HARUS TERLIHAT: papan bertulis golongan + manusia pembayar. Golongan
      berjenjang butuh DUA benda: papan (keputusan) dan orang (yang kena).
    OBJEK: `papan` berlabel golongan + `manusia` bertag nominal.
  */
  19: {
    pesan:
      'Papan pajak menulis golonganmu, dan orang di depannya menulis nominal yang harus dibayar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'golongan' },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'pajak' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'pajak',
    gerak: 'bergerak',
    jalanTampil: { label: 'gaji = 8000000', variabel: 'gaji' },
  },

  // ------------------------------------------------------------------ L20
  /*
    TUJUAN: `&&` dengan syarat teks (ikan muncul bila dua syarat benar).
    HARUS TERLIHAT: ikan di kolam — ada atau tidak, menurut dua syarat.
    OBJEK: `ikan` × variabel `ikan`. Ikan adalah makhluk air, dipakai di sini
      karena adegannya kolam, bukan kebun.
  */
  20: {
    pesan:
      'Ikan muncul ke permukaan hanya kalau airnya hangat DAN sudah diberi makan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'ikan', jumlah: 'ikan', baris: 1 },
      { jenis: 'kodok', jumlah: 1, baris: 2, label: 'TEPI KOLAM' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'ikan',
    gerak: 'muncul',
    jalanTampil: { label: 'hangat = true, kenyang = true', variabel: 'hangat' },
  },

  // ------------------------------------------------------------------ L21
  /*
    TUJUAN: switch TANPA `break` — semua cabang sesudah yang cocok ikut jalan.
    HARUS TERLIHAT: SEMUA pot berbunga sekaligus. Inilah satu-satunya cara
      jujur memperlihatkan akibat lupa `break`: bunganya jadi banyak, bukan
      satu. Jumlah makhluk memang arti soal di sini.
    OBJEK: `pot` ×4 + `bunga` × variabel `bunga` (1..4).
  */
  21: {
    pesan:
      'Tanpa break, switch tidak berhenti dan semua pot sesudahnya ikut berbunga. Hitung berapa yang jadi berbunga.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'pot', jumlah: 4, baris: 1 },
      { jenis: 'bunga', jumlah: 'bunga', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'bunga',
    gerak: 'tumbuh',
    jalanTampil: { label: 'pilihan = 2', variabel: 'pilihan' },
  },

  // ------------------------------------------------------------------ L22
  /*
    TUJUAN: if di dalam FUNGSI, memakai nilai baliknya.
    HARUS TERLIHAT: kura-kura muncul atau tidak, menurut hasil fungsi. Fungsi
      adalah kotak yang MENYEMBUNYIKAN keputusan — kura-kura yang menyembunyikan
      diri di tempurungnya terlalu tepat untuk dilewatkan.
    OBJEK: `kuraKura` × variabel `kuraKura`.
  */
  22: {
    pesan:
      'Kura-kura keluar dari tempurungnya hanya kalau fungsimu mengembalikan nilai yang benar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kuraKura', jumlah: 'kuraKura', baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'kuraKura',
    gerak: 'muncul',
    jalanTampil: { label: 'suhu = 28', variabel: 'suhu' },
  },

  // ------------------------------------------------------------------ L23
  /*
    TUJUAN: tiap cabang MENGHITUNG hasil berbeda (apel bertambah 2 atau 1).
    HARUS TERLIHAT: jumlah apel yang berbeda menurut cabang. Kali ini jumlah
      memang hasil hitungan, dan angkanya kecil (1–2), jadi aman digambar.
    OBJEK: `apel` × variabel `apel` di dekat `keranjang`.
  */
  23: {
    pesan:
      'Keranjang petani terisi menurut cabang yang dipilih kodemu. Cabang yang berbeda memberi jumlah yang berbeda.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'apel', jumlah: 'apel', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'apel',
    gerak: 'muncul',
    jalanTampil: { label: 'hariLibur = true', variabel: 'hariLibur' },
  },

  // ------------------------------------------------------------------ L24
  /*
    TUJUAN: soal cerita — harga tiket menurut umur (anak/dewasa/lansia).
    HARUS TERLIHAT: pengunjung dengan tag harga + loket. Harga adalah hasil
      keputusan berjenjang, dan tag adalah tempat yang jujur untuk menulisnya.
    OBJEK: `manusia` bertag harga + `papan` berlabel LOKET.
  */
  24: {
    pesan:
      'Loket tiket menuliskan harga di dada pengunjung, sesuai golongan umurnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: 'LOKET' },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'harga' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'harga',
    gerak: 'bergerak',
    jalanTampil: { label: 'umur = 30', variabel: 'umur' },
  },

  // ------------------------------------------------------------------ L25
  /*
    TUJUAN (UJIAN): menggabung semuanya — if/else if/else + logika, diuji di
      EMPAT kondisi. Adegan harus memperlihatkan KEPUTUSAN, bukan hitungan.
    HARUS TERLIHAT: lampu (keputusan), papan berlabel (golongan), dan manusia
      (yang terkena keputusan) — tiga lapis yang sama seperti soal ceritanya.
    OBJEK: gabungan pola P3, sengaja lebih ramai karena ini ujian.
  */
  25: {
    pesan:
      'Ujian akhir: papan golongan dan lampu gerbang. Keduanya bergantung pada satu keputusan yang kamu tulis.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      /*
        Papan memakai `tag: 'golongan'`: di sinilah hasil keputusan ditulis.
        Lampu memakai `wujudDari` variabel yang berbeda supaya ia bergerak
        hanya ketika tiketnya diterima — dua benda, dua jenis umpan balik dari
        satu keputusan.
      */
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'golongan' },
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'punyaTiket' },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'PENGUNJUNG' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'golongan',
    gerak: 'bergerak',
    jalanTampil: { label: 'umur = 30, punyaTiket = true', variabel: 'umur' },
  },
}

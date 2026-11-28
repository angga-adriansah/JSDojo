/*
 * ADEGAN P4 (PERULANGAN) — DIPILIH DARI TUJUAN SOAL, BUKAN DARI CONTOH.
 *
 * ==================================================================
 * KENAPA ADEGAN P4 BUKAN ADEGAN P1/P2/P3 YANG DIPINDAHKAN
 * ==================================================================
 *
 * Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
 * tentukan dan buat, jangan gunakan apa yang saya bilang, bilang apel, apel
 * semua kamu buat".
 *
 *   P1 mengajarkan WADAH      → adegannya soal JUMLAH (`apel = 6` → enam apel).
 *   P2 mengajarkan HITUNGAN   → adegannya angka besar di papan.
 *   P3 mengajarkan KEPUTUSAN  → adegannya satu objek dua keadaan (`wujud`).
 *
 * P4 mengajarkan PENGULANGAN. Ciri khasnya: SATU pekerjaan dikerjakan
 * BERKALI-KALI, dan hasilnya BERTAMBAH / BERKURANG per putaran. Karena itu
 * adegan P4 dibangun dari empat pola saja:
 *
 *   1. BERKELIPATAN — makhluk muncul sebanyak jumlah putaran. Yang terlihat
 *      pemain adalah "berapa kali kodeku mengulang". Ini pola termudah dan
 *      dipakai di tahap 1–2.
 *
 *   2. WADAH YANG TERISI — saat soal menjumlah (`total += i`), hasilnya satu
 *      angka, jadi adegannya wadah yang penuh + papan angka besar yang menulis
 *      hasil itu APA ADANYA. Jumlah makhluk di sini hanya panggung.
 *
 *   3. BERHENTI LEBIH AWAL — untuk `break`. Adegan menampilkan deretan yang
 *      PANJANG, lalu makhluk yang sama berhenti di tengah. Yang penting
 *      terlihat adalah "berhenti sebelum waktunya".
 *
 *   4. YANG DILEWATI — untuk `continue`. Ada makhluk yang TIDAK muncul di
 *      antara yang muncul. Tanpa pola ini, `continue` tidak bisa dibedakan
 *      dari perulangan yang memang lebih pendek.
 *
 * ==================================================================
 * ATURAN YANG WAJIB DIPATUHI (dijaga `tests/adegan-semua-materi.test.ts`)
 * ==================================================================
 *   - Nama variabel di adegan harus TERSEDIA: dibuat `solusiAcuan`, ATAU
 *     disuntikkan soal lewat `jalan` (`dengan`).
 *   - Variabel yang dipakai sebagai JUMLAH harus angka, bukan teks.
 *   - Jumlah tetap tidak boleh melebihi BATAS_MAKHLUK (10).
 *   - Tidak ada `papan` tanah kosong di samping papan angka besar.
 *
 * ==================================================================
 * `variabelAngka` HANYA DIPAKAI DI LEVEL AKUMULASI
 * ==================================================================
 * P4 memang sering menghasilkan angka (total, faktorial, rata-rata). Tetapi
 * memasang papan angka besar di 25 level akan membuat P4 terlihat persis
 * seperti P2. Jadi papan hanya muncul saat ANGKA ITU MEMANG JAWABAN yang harus
 * dibaca pemain — yaitu di tahap 3 (Menjumlah) dan level yang sejenis.
 *
 * Di level deret (tahap 1–2), yang harus dilihat pemain adalah BANYAKNYA
 * makhluk, karena itulah arti "mengulang 5 kali".
 */
import type { LevelKonten } from '@/lib/tipe'

export const ADEGAN_P4: Record<number, NonNullable<LevelKonten['adegan']>> = {
  // ------------------------------------------------------------------ L1
  /*
    TUJUAN: `for` pertama — tampilkan 1 sampai `jumlah`.
    HARUS TERLIHAT: banyaknya makhluk = banyaknya putaran. Pemain menulis
      `jumlah = 5` (disuntik soal), melihat lima kupu-kupu datang.
    OBJEK: kupu-kupu. Satu kupu-kupu per angka yang dicetak — hubungannya
      langsung dan tidak perlu dijelaskan dua kali.
  */
  1: {
    pesan: 'Satu kupu-kupu datang untuk setiap angka yang kamu cetak. Ulangi dari 1 sampai jumlah.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 'jumlah', baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'jumlah = 5', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L2
  /*
    TUJUAN: deret berjalan dari 0 (`i = 0`), tampilkan 0 sampai n-1.
    HARUS TERLIHAT: jumlah sama, TITIK MULAI berbeda. Pemain melihat bahwa
      mengubah awal putaran mengubah isi deret, bukan panjangnya.
    OBJEK: semut berbaris — barisan yang mulai dari nol, bukan dari satu.
  */
  2: {
    pesan: 'Semut berbaris mulai dari nol. Kalau hitunganmu mulai dari 0, barisannya jadi begini.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'ulat', jumlah: 'jumlah', baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'bergerak',
    jalanTampil: { label: 'jumlah = 4', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L3
  /*
    TUJUAN: menampilkan teks berulang ("halo" 5 kali).
    HARUS TERLIHAT: pengulangan juga berlaku untuk TEKS, bukan hanya angka.
      Adegan lama akan memakai hewan; di sini yang tepat adalah suara/gaung.
    OBJEK: burung yang bersuara — satu burung per "halo".
  */
  3: {
    pesan: 'Setiap "halo" yang tercetak membuat satu burung bersuara. Ulangi sebanyak jumlah.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'jumlah', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'jumlah = 4', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L4
  /*
    TUJUAN: memakai variabel putaran DI DALAM badan (`i * 2`).
    HARUS TERLIHAT: yang dicetak bukan nomor putaran, melainkan hasil olahannya.
      Adegan memakai papan angka besar? Tidak — yang terlihat cukup kelinci yang
      datang sejumlah angka yang dicetak.
    OBJEK: kelinci — satu kelinci per angka hasil `i * 2`.
  */
  4: {
    pesan: 'Satu kelinci melompat keluar untuk setiap angka yang kamu cetak. Angkanya dua kali nomor putaran.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 4, baris: 0 },
      { jenis: 'kelinci', jumlah: 'jumlah', baris: 1 },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'jumlah = 4', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L5
  /*
    TUJUAN: `<=` vs `<` — batas yang tepat. Ini level yang paling mudah
      ditulis salah, jadi jumlahnya diuji di TIGA nilai.
    HARUS TERLIHAT: satu makhluk lebih/kurang saat batasnya keliru.
    OBJEK: ikan di kolam — satu ikan per angka; kelebihan satu ikan terlihat
      sebagai kolam yang lebih ramai dari seharusnya.
  */
  5: {
    pesan: 'Satu ikan muncul untuk setiap angka yang tercetak. Kalau batasnya keliru, kolamnya jadi terlalu ramai atau terlalu sepi.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 2, baris: 0 },
      { jenis: 'ikan', jumlah: 'jumlah', baris: 1 },
      { jenis: 'kodok', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'bergerak',
    jalanTampil: { label: 'jumlah = 5 -> cetak 1..5', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L6
  /*
    TUJUAN: menghitung MUNDUR. Arah putaran adalah pelajarannya.
    HARUS TERLIHAT: deret 5,4,3,2,1 — urutan terbalik. Karena adegan hanya
      menghitung jumlah, arahnya terbaca dari console; jumlah makhluk tetap
      sama seperti level maju. Itu jujur: adegan tidak bisa menunjukkan urutan.
    OBJEK: kura-kura yang berjalan pulang — satu per angka.
  */
  6: {
    pesan: 'Kura-kura berjalan pulang satu per satu. Hitungannya mundur, jadi angkanya mengecil.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'kuraKura', jumlah: 'jumlah', baris: 1 },
      { jenis: 'ikan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'bergerak',
    jalanTampil: { label: 'jumlah = 5 -> cetak 5..1', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L7
  /*
    TUJUAN: langkah 2 (`i += 2`) — melewati angka.
    HARUS TERLIHAT: jumlah makhluk LEBIH SEDIKIT daripada batas, karena
      melompat. Ini yang membedakan `i++` dari `i += 2`.
    OBJEK: lebah yang datang tiap dua angka — tidak semua bunga dikunjungi.
  */
  7: {
    pesan: 'Lebah hanya mendatangi setiap angka kedua. Setengah bunga terlewat, dan itu memang maksudnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'bunga', jumlah: 4, baris: 0 },
      { jenis: 'lebah', jumlah: 'banyakLebah', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'banyakLebah',
    gerak: 'bergerak',
    jalanTampil: { label: 'batas = 10, langkah 2', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L8
  /*
    TUJUAN: mengulang dengan variabel putaran yang namanya berbeda (`n`),
      dan mencetak 1..n dengan n disuntik soal.
    HARUS TERLIHAT: nama variabel putaran bebas — yang penting batasnya.
    OBJEK: kodok yang melompat — satu lompatan per angka.
  */
  8: {
    pesan: 'Satu kodok melompat untuk setiap angka. Nama variabel putaranmu bebas, yang dijaga adalah batasnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'kodok', jumlah: 'jumlah', baris: 1 },
      { jenis: 'ikan', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'jumlah = 6', variabel: 'jumlah' },
  },

  // ------------------------------------------------------------------ L9
  /*
    TUJUAN: AKUMULASI pertama — `total += i`. Hasilnya SATU angka, jadi di
      sini papan angka besar mulai dipakai: angka itulah jawabannya.
    HARUS TERLIHAT: wadah yang terisi + angka total di papan, apa adanya.
    OBJEK: keranjang yang penuh — buah masuk satu per satu, hasilnya dibaca
      dari papan, bukan dari jumlah buah yang digambar.
  */
  9: {
    pesan: 'Buah masuk ke keranjang satu per satu. Angka di papan adalah jumlah seluruh isinya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
    jalanTampil: { label: 'batas = 5', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L10
  /*
    TUJUAN: jumlahkan hanya bilangan GENAP (`i % 2 === 0`).
    HARUS TERLIHAT: hasilnya lebih kecil daripada menjumlah semua — itulah
      bukti penyaringnya bekerja.
    OBJEK: apel yang dipetik hanya yang matang — separuh pohon terlewat.
  */
  10: {
    pesan: 'Hanya apel matang yang masuk keranjang. Angka di papan adalah berat panen, bukan jumlah pohon.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'apel', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
    jalanTampil: { label: 'batas = 6', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L11
  /*
    TUJUAN: menghitung BANYAK data, bukan menjumlah nilainya. Pemain harus
      tahu bedanya `total += 1` dan `total += i`.
    HARUS TERLIHAT: jumlah yang dihitung, bukan nilainya.
    OBJEK: ulat yang dihitung di daun — satu per satu, hasilnya di papan.
  */
  11: {
    pesan: 'Ulat dihitung satu per satu di atas daun. Angka di papan adalah BANYAKNYA, bukan jumlah nilainya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'ulat', jumlah: 4, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'jumlahUlat',
    gerak: 'bergerak',
    jalanTampil: { label: 'batas = 7', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L12
  /*
    TUJUAN: rata-rata = total / banyak. Dua akumulasi sekaligus, lalu dibagi.
      Ini langkah pertama yang menggabungkan perulangan dengan hitungan.
    HARUS TERLIHAT: satu angka rata-rata, bukan deretan.
    OBJEK: sarang lebah — panen madu diukur rata-ratanya, bukan totalnya.
  */
  12: {
    pesan: 'Madu dibagi rata ke setiap lebah. Angka di papan adalah rata-ratanya, bukan seluruh panen.',
    bawaan: 0,
    makhluk: [
      { jenis: 'bunga', jumlah: 3, baris: 0 },
      { jenis: 'lebah', jumlah: 'banyak', baris: 1 },
      { jenis: 'pot', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'rata',
    gerak: 'bergerak',
    jalanTampil: { label: 'banyak = 4', variabel: 'banyak' },
  },

  // ------------------------------------------------------------------ L13
  /*
    TUJUAN: `while` pertama — ulangi SELAMA syarat benar. Bedanya dengan
      `for`: tidak ada penghitung yang jelas di kepala perulangan.
    HARUS TERLIHAT: berapa kali ia berputar ditentukan keadaan, bukan angka
      di soal. Karena itu `jumlah` juga disuntik.
    OBJEK: kelinci yang melompat selama masih ada energi.
  */
  13: {
    pesan: 'Kelinci melompat selama tenaganya masih ada. Setiap lompatan mengurangi tenaga, dan lompatannya berhenti sendiri.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'kelinci', jumlah: 'jumlah', baris: 1 },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'bergerak',
    jalanTampil: { label: 'tenaga = 4', variabel: 'tenaga' },
  },

  // ------------------------------------------------------------------ L14
  /*
    TUJUAN: `do while` — badan dijalankan SEKALI walau syaratnya sudah salah.
      Ini perbedaan yang paling sering ditanyakan.
    HARUS TERLIHAT: tetap ada satu makhluk walau syaratnya palsu sejak awal.
    OBJEK: satu kodok yang tetap melompat sekali sebelum memeriksa kolam.
  */
  14: {
    pesan: 'Kodok melompat SEKALI dulu, baru memeriksa keadaan. Karena itu ia tetap muncul walau syaratnya sudah tidak terpenuhi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 2, baris: 0 },
      { jenis: 'kodok', jumlah: 'jumlah', baris: 1 },
      { jenis: 'ikan', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'tenaga = 4', variabel: 'tenaga' },
  },

  // ------------------------------------------------------------------ L15
  /*
    TUJUAN: `while` yang syarat berhentinya bergantung pada nilai yang
      BERUBAH di dalam badan (`n = Math.floor(n / 2)`).
    HARUS TERLIHAT: jumlah putaran tidak sebanding dengan nilai awal — ia
      membelah dua tiap putaran.
    OBJEK: pohon yang tumbuh setengah tiap kali dipangkas.
  */
  15: {
    pesan: 'Pohon dipangkas setengah tiap putaran. Berapa kali ia dipangkas ditentukan nilainya sendiri, bukan angka di soal.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 'jumlah', baris: 0 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'tumbuh',
    jalanTampil: { label: 'nilai = 8', variabel: 'nilai' },
  },

  // ------------------------------------------------------------------ L16
  /*
    TUJUAN: `while` untuk MENJUMLAH sampai batas (`total += i` sambil
      `i` naik). Menggabungkan tahap 3 dan tahap 4.
    HARUS TERLIHAT: satu angka di papan.
    OBJEK: tumpukan buah yang terus bertambah.
  */
  16: {
    pesan: 'Tumpukan bertambah selama masih di bawah batas. Angka di papan adalah isi tumpukan saat berhenti.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
    jalanTampil: { label: 'batas = 6', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L17
  /*
    TUJUAN: `break` — berhenti lebih awal saat menemukan yang dicari.
    HARUS TERLIHAT: deretan yang PENDEK, berhenti di tengah. Adegan
      menggambarkan jalan yang seharusnya lebih panjang: banyak rumput,
      sedikit yang dilewati.
    OBJEK: kelinci yang berhenti di pohon yang tepat.
  */
  17: {
    pesan: 'Kelinci berhenti di pohon yang dicari, lalu tidak melanjutkan perjalanan. Sisa pohon di belakangnya tidak pernah ia datangi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 4, baris: 0 },
      { jenis: 'kelinci', jumlah: 'dilewati', baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'dilewati',
    gerak: 'bergerak',
    jalanTampil: { label: 'target = 3', variabel: 'target' },
  },

  // ------------------------------------------------------------------ L18
  /*
    TUJUAN: `break` pada perulangan tak berujung yang dikendalikan syarat
      di dalam (`while (true) { if (...) break }`).
    HARUS TERLIHAT: berhenti karena syarat, bukan karena hitungan.
    OBJEK: kupu-kupu yang berhenti di bunga pertama.
  */
  18: {
    pesan: 'Kupu-kupu terbang terus sampai menemukan bunga yang dicari, lalu berhenti. Tanpa break, ia terbang selamanya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 4, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 'berhentiDi', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'berhentiDi',
    gerak: 'bergerak',
    jalanTampil: { label: 'target = 2', variabel: 'target' },
  },

  // ------------------------------------------------------------------ L19
  /*
    TUJUAN: `continue` — melewati satu nilai, bukan berhenti.
    HARUS TERLIHAT: yang dilewati TIDAK muncul, tetapi sisanya tetap muncul.
      Karena adegan hanya bisa menghitung makhluk yang muncul, ia memakai
      variabel yang diisi pemain dan mewakili jumlah yang muncul.
    OBJEK: semut yang tidak menghampiri remah basi.
  */
  19: {
    pesan: 'Semut melewati remah yang basi dan tetap mendatangi sisanya. Yang dilewati tidak muncul, yang lain tetap datang.',
    bawaan: 0,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 0 },
      { jenis: 'ulat', jumlah: 'muncul', baris: 1 },
      { jenis: 'pot', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'muncul',
    gerak: 'bergerak',
    jalanTampil: { label: 'batas = 6, lewati 3', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L20
  /*
    TUJUAN: `continue` di dalam akumulasi — jumlahkan semua kecuali yang
      habis dibagi 3. `continue` di sini MELEWATI penambahan.
    HARUS TERLIHAT: satu angka yang lebih kecil daripada total penuh.
    OBJEK: hasil panen yang membuang buah rusak.
  */
  20: {
    pesan: 'Buah yang rusak dibuang, sisanya ditimbang. Angka di papan adalah berat bersih.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 1 },
      { jenis: 'apel', jumlah: 4, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
    jalanTampil: { label: 'batas = 6', variabel: 'batas' },
  },

  // ------------------------------------------------------------------ L21
  /*
    TUJUAN: perulangan BERSARANG — jumlah putaran dalam = baris × kolom.
      Ini bukan penambahan, ini perkalian, dan pemain baru melihatnya di sini.
    HARUS TERLIHAT: banyaknya makhluk = hasil KALI, bukan hasil tambah.
    OBJEK: sarang yang tersusun rapi — setiap baris berisi beberapa telur.
  */
  21: {
    pesan: 'Sarang disusun dalam baris dan kolom. Setiap baris menambah satu baris makhluk baru — itulah sebabnya hasilnya berkali-kali lipat.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 'jumlah', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
    jalanTampil: { label: 'baris = 3, kolom = 2', variabel: 'baris' },
  },

  // ------------------------------------------------------------------ L22
  /*
    TUJUAN: pola bintang bertingkat (`*`, `**`, `***`) — perulangan
      bersarang dengan ketergantungan pada putaran luar.
    HARUS TERLIHAT: jumlah baris, dan tiap baris makin panjang. Adegan
      memakai pohon yang tumbuh bertingkat.
    OBJEK: pohon bertingkat — satu tingkat per baris pola.
  */
  22: {
    pesan: 'Pohon tumbuh bertingkat: satu tingkat untuk setiap baris pola. Tiap tingkat lebih lebar daripada yang di atasnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 'tinggi', baris: 0 },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'tinggi',
    gerak: 'tumbuh',
    jalanTampil: { label: 'tinggi = 4', variabel: 'tinggi' },
  },

  // ------------------------------------------------------------------ L23
  /*
    TUJUAN: soal cerita berlapis — cari FAKTOR dari sebuah bilangan dengan
      perulangan, hasilnya deret faktor.
    HARUS TERLIHAT: banyaknya faktor, bukan bilangannya.
    OBJEK: pot yang hanya mau ditanami pembagi yang pas.
  */
  23: {
    pesan: 'Hanya pot yang membagi rata yang dipakai. Setiap faktor yang kamu temukan menambah satu pot terisi.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pot', jumlah: 4, baris: 1 },
      { jenis: 'bunga', jumlah: 'jumlah', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 0 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'tumbuh',
    jalanTampil: { label: 'bilangan = 12', variabel: 'bilangan' },
  },

  // ------------------------------------------------------------------ L24
  /*
    TUJUAN: soal cerita berlapis yang menggabungkan perulangan + percabangan
      + akumulasi: hitung harga tiket dengan aturan berbeda per penumpang.
    HARUS TERLIHAT: satu angka total.
    OBJEK: loket dengan papan harga — penumpang berbaris satu per satu.
  */
  24: {
    pesan: 'Penumpang masuk satu per satu, dan setiap penumpang menambah harga sesuai umurnya. Angka di papan adalah total yang harus dibayar.',
    bawaan: 0,
    makhluk: [
      { jenis: 'manusia', jumlah: 'penumpang', baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'LOKET' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'bergerak',
    jalanTampil: { label: 'penumpang = 4', variabel: 'penumpang' },
  },

  // ------------------------------------------------------------------ L25
  /*
    UJIAN — tanpa petunjuk. Menggabungkan seluruh tahap: for, akumulasi,
      break/continue, dan percabangan di dalamnya.
    OBJEK: kebun yang dipanen; hasilnya satu angka, jadi papan angka besar
      dipakai dan itulah jawabannya.
  */
  25: {
    pesan: 'Kebun dipanen dengan aturan sendiri: sebagian dipetik, sebagian dibiarkan. Angka di papan adalah hasil akhirnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 3, baris: 0 },
      { jenis: 'keranjang', jumlah: 'petani', baris: 1 },
      { jenis: 'apel', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'tumbuh',
    jalanTampil: { label: 'kebun = 8', variabel: 'kebun' },
  },
}

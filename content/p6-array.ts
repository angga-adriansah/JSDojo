/**
 * P6 — ARRAY DASAR. 25 level, 8 tahap.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Menyimpan banyak nilai sekaligus dan mengubahnya dengan push, pop, shift,
 *    unshift."
 *
 * TIGA KATA KUNCI: MENYIMPAN BANYAK, MEMBACA, MENGUBAH.
 * Materi sebelumnya mengajarkan SATU nilai per wadah (P1), menghitungnya (P2),
 * memilih (P3), mengulang (P4), dan membungkusnya jadi fungsi (P5). P6
 * memperkenalkan wadah yang menampung BANYAK nilai sekaligus, dan cara
 * menambah/mengambil dari kedua ujungnya.
 *
 * ==================================================================
 * KENAPA P6 MENENTUKAN ADEGAN DARI TUJUAN SOAL
 * ==================================================================
 *
 * Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
 * tentukan dan buat, jangan bilang apel, apel semua kamu buat."
 *
 * Ciri khas P6: hasil kerja pemain adalah DAFTAR, dan daftar punya PANJANG.
 * Panjang itu angka yang bisa dilihat langsung — tiga nama berarti tiga benda,
 * lima angka berarti lima benda. Inilah satu-satunya materi PEMULA di mana
 * "jumlah benda di adegan" benar-benar BERARTI jumlah.
 *
 * Maka pola adegannya:
 *
 *   - Membuat array   → makhluk sebanyak `array.length`
 *   - push / unshift  → makhluk BERTAMBAH  (perubahan terlihat)
 *   - pop / shift     → makhluk BERKURANG
 *   - Membaca array[i]→ satu makhluk dengan TAG berisi nilainya
 *   - `.length`       → `variabelAngka` (papan angka besar)
 *   - indexOf/includes→ papan angka atau wujud menyala/padam
 *   - join            → tag berisi teks gabungan
 *
 * ==================================================================
 * BAHAYA YANG SENGAJA DIHINDARI (pelajaran P1)
 * ==================================================================
 *
 * `nama = "Budi"` pernah digambar sebagai EMPAT KELINCI, karena panjang teks
 * dipakai sebagai jumlah makhluk. Itu mengajar hal yang salah: pemain menulis
 * nama dan melihat hewan sebanyak hurufnya.
 *
 * Di P6, yang menentukan jumlah makhluk SELALU `.length` dari array — angka,
 * bukan teks. `variabelTeks` TIDAK dipakai untuk menentukan jumlah; ia hanya
 * menuliskan teks hasil di atas kepala makhluk yang jumlahnya sudah tetap.
 *
 * ==================================================================
 * PEMERIKSA `nilai` DENGAN HARAPAN ARRAY
 * ==================================================================
 *
 * Sampai sebelum P6, `bandingkanNilai` memakai `!==`, sehingga DUA ARRAY BERISI
 * SAMA selalu dianggap berbeda — jawaban benar ditolak dengan pesan
 * "seharusnya ["apel","mangga","jeruk"], tetapi ["apel","mangga","jeruk"]".
 * Cacat itu ditemukan dan diperbaiki sebelum materi ini ditulis; dijaga
 * `tests/periksa-nilai-array.test.ts`. Tanpa perbaikan itu, seluruh soal
 * "buat array berisi ..." di materi ini mustahil dijawab.
 *
 * ==================================================================
 * ATURAN YANG DIPATUHI SETIAP LEVEL
 * ==================================================================
 * 1. `solusiAcuan` WAJIB lulus pemeriksanya sendiri (§8-1).
 * 2. Tiga `salahUmum`, SEMUANYA gagal (§8-2) — dan harus kesalahan yang WAJAR.
 * 3. Tepat tiga petunjuk; ujian tanpa petunjuk (§8-4, §8-5).
 * 4. `penjelasan.contoh` memakai KASUS LAIN dari soal.
 * 5. Setiap variabel yang dipakai adegan BENAR-BENAR dibuat pemain.
 * 6. Skor naik monoton, berakhir lebih tinggi dari awal (§8-3).
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — MEMBUAT ARRAY & MEMBACA ISINYA (1–3)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Membuat array pertama',
  instruksi:
    'Buat array bernama `buah` berisi tiga nama buah: "apel", "mangga", dan "jeruk". Lalu simpan jumlah isinya di variabel `banyak`.',
  /*
    CONTOH MEMAKAI HEWAN TERNAK, BUKAN BUAH. Pemain harus menulis ketiga nama
    buahnya sendiri; contoh yang memakai buah akan tinggal disalin.
  */
  penjelasan: {
    konsep:
      'Array adalah wadah yang bisa menyimpan BANYAK nilai sekaligus, dalam satu urutan. Kalau variabel biasa seperti satu kotak, array seperti satu rak dengan banyak sekat bernomor. Nomor sekatnya dimulai dari 0, bukan 1.',
    fungsi:
      'Tanpa array, menyimpan sepuluh nama berarti membuat sepuluh variabel berbeda — dan tidak mungkin diulang. Dengan array, sepuluh nama itu satu nama variabel yang isinya bisa ditelusuri satu per satu.',
    caraPakai:
      'Tulis nama variabelnya, lalu tanda sama dengan, lalu isinya di dalam kurung siku. Isi dipisahkan koma. Setiap isi diapit tanda kutip bila berupa teks. Untuk mengetahui jumlahnya, tambahkan .length di belakang nama variabel.',
    contoh: {
      keterangan: 'Membuat daftar hewan ternak dan menghitung isinya:',
      kode: 'let ternak = ["sapi", "kambing", "ayam"]\nlet jumlahTernak = ternak.length\nconsole.log(jumlahTernak)',
      hasil: '3',
    },
    jebakan: [
      'Memakai kurung kurawal {} alih-alih kurung siku [] — itu membuat object, bukan array.',
      'Lupa tanda kutip pada isinya, sehingga nama buah dianggap variabel yang belum ada.',
      'Memakai .length tanpa tanda kurung: ternak.length() adalah kesalahan, karena length itu sifat, bukan fungsi.',
    ],
  },
  kodeAwal: `// Lengkapi baris di bawah ini.
// Variabel buah adalah ARRAY: isinya di dalam kurung siku, dipisah koma.
// Variabel banyak diisi JUMLAH isi array, memakai .length
let buah = []

`,
  solusiAcuan: `let buah = ["apel", "mangga", "jeruk"]
let banyak = buah.length
`,
  /*
    DIPERIKSA DUA HAL: isinya (supaya jawaban kosong tertolak) DAN panjangnya
    (yang menggerakkan adegan). Memeriksa panjang saja bisa lolos dengan
    [1, 2, 3]; memeriksa isi saja bisa lolos tanpa variabel `banyak`.
  */
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'buah', harapan: ['apel', 'mangga', 'jeruk'] },
      { tipe: 'nilai', nama: 'banyak', harapan: 3 },
    ],
  },
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Isi kurung siku dengan tiga teks: "apel", "mangga", "jeruk".',
    'Antara teks dipisahkan koma, bukan titik koma.',
    'Untuk variabel banyak, tulis buah.length — tanpa tanda kurung.',
  ],
  salahUmum: [
    '// Salah: hanya dua buah, jadi panjangnya 2 bukan 3.\nlet buah = ["apel", "mangga"]\nlet banyak = buah.length\n',
    '// Salah: menghitung salah satu isinya, bukan jumlah isi array.\nlet buah = ["apel", "mangga", "jeruk"]\nlet banyak = buah[0]\n',
    '// Salah: length itu sifat, bukan fungsi.\nlet buah = ["apel", "mangga", "jeruk"]\nlet banyak = buah.length()\n',
  ],
  adegan: {
    pesan: 'Tiga pohon buah menunggu. Setiap isi array-mu menjadi satu pohon di kebun ini.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 'banyak', baris: 0 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'banyak',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 2,
  judul: 'Mengambil isi pertama',
  instruksi:
    'Ada array `warna` berisi "merah", "kuning", "hijau". Simpan isi PERTAMA array itu ke variabel `pertama`.',
  kodeAwal: `let warna = ["merah", "kuning", "hijau"]
let pertama = 

`,
  penjelasan: {
    konsep:
      'Setiap isi array punya nomor urut yang disebut indeks. Indeks dimulai dari 0, jadi isi pertama bernomor 0, isi kedua 1, dan seterusnya. Untuk mengambil satu isi, tulis nama array lalu nomornya di dalam kurung siku.',
    fungsi:
      'Mengambil satu isi adalah pekerjaan paling sering dilakukan pada array: mengambil nama pemain pertama, mengambil angka terkecil di urutan awal, mengambil huruf pertama dari daftar.',
    caraPakai:
      'Tulis nama array, lalu buka kurung siku, lalu tulis nomor indeksnya, lalu tutup kurung siku. Indeks 0 untuk isi pertama. Hasilnya bisa langsung disimpan ke variabel lain.',
    contoh: {
      keterangan: 'Mengambil alat tulis pertama dari daftar:',
      kode: 'let alat = ["pensil", "pulpen", "penggaris"]\nlet alatPertama = alat[0]\nconsole.log(alatPertama)',
      hasil: 'pensil',
    },
    jebakan: [
      'Menulis warna[1] untuk isi pertama — indeks 1 adalah isi KEDUA.',
      'Memakai tanda kurung biasa warna(0) alih-alih kurung siku warna[0].',
      'Menulis tanda kutip di dalamnya: warna["0"] bukan cara mengambil indeks.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'pertama', harapan: 'merah' },
  solusiAcuan: `let warna = ["merah", "kuning", "hijau"]
let pertama = warna[0]
`,
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Isi pertama punya indeks 0, bukan 1.',
    'Tulis warna[0] di sebelah kanan tanda sama dengan.',
    'Hasilnya harus berupa teks "merah", tanpa kurung siku.',
  ],
  salahUmum: [
    '// Salah: indeks 1 adalah isi KEDUA, bukan pertama.\nlet warna = ["merah", "kuning", "hijau"]\nlet pertama = warna[1]\n',
    '// Salah: lupa kurung siku, jadi yang disimpan seluruh array.\nlet warna = ["merah", "kuning", "hijau"]\nlet pertama = warna\n',
    '// Salah: kurung biasa, bukan kurung siku.\nlet warna = ["merah", "kuning", "hijau"]\nlet pertama = warna("0")\n',
  ],
  adegan: {
    pesan: 'Satu kupu-kupu membawa nama warna di atas kepalanya. Itulah isi pertama array-mu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1, tag: 'pertama' },
    ],
    variabelUtama: 'pertama',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 3,
  judul: 'Menampilkan semua isi',
  instruksi:
    'Ada array `ikan` berisi "nila", "mas", "lele". Tampilkan isinya satu per satu dengan console.log, urut dari yang pertama.',
  kodeAwal: `let ikan = ["nila", "mas", "lele"]
// Tampilkan ketiga isinya, satu console.log untuk tiap isi.

`,
  penjelasan: {
    konsep:
      'Array bisa dibaca isi per isi dengan console.log, masing-masing memakai indeksnya sendiri. Keluarannya akan berurutan sesuai indeks: 0, lalu 1, lalu 2.',
    fungsi:
      'Menampilkan isi array adalah cara paling dasar memeriksa apakah array yang kamu buat sudah benar. Tanpa menampilkannya, kamu hanya menebak isinya.',
    caraPakai:
      'Tulis tiga baris console.log, masing-masing mengambil satu indeks: ikan[0], ikan[1], ikan[2]. Urutannya penting — pemeriksa membaca urutan keluaran, bukan kumpulannya.',
    contoh: {
      keterangan: 'Menampilkan dua bunga dari daftar:',
      kode: 'let bunga = ["mawar", "melati"]\nconsole.log(bunga[0])\nconsole.log(bunga[1])',
      hasil: 'mawar\nmelati',
    },
    jebakan: [
      'Menulis console.log(ikan) — itu menampilkan seluruh array sekaligus, bukan satu per satu.',
      'Mengulang indeks yang sama, mis. ikan[0] tiga kali.',
      'Mengubah urutannya, mis. ikan[2] lebih dulu.',
    ],
  },
  pemeriksa: { tipe: 'console', urutan: ['nila', 'mas', 'lele'] },
  solusiAcuan: `let ikan = ["nila", "mas", "lele"]
console.log(ikan[0])
console.log(ikan[1])
console.log(ikan[2])
`,
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Butuh tiga baris console.log, bukan satu.',
    'Baris pertama memakai ikan[0], kedua ikan[1], ketiga ikan[2].',
    'Urutan keluarannya harus nila, mas, lele — persis seperti isi array.',
  ],
  salahUmum: [
    'let ikan = ["nila", "mas", "lele"]\nconsole.log(ikan)\n',
    'let ikan = ["nila", "mas", "lele"]\nconsole.log(ikan[0])\nconsole.log(ikan[0])\nconsole.log(ikan[0])\n',
    'let ikan = ["nila", "mas", "lele"]\nconsole.log(ikan[2])\nconsole.log(ikan[1])\nconsole.log(ikan[0])\n',
  ],
  adegan: {
    pesan: 'Tiga burung bernyanyi. Setiap isi yang kamu tampilkan membuat satu burung bersuara.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — LENGTH DAN INDEKS (4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'Menghitung isi array',
  instruksi:
    'Ada array `kelinci` berisi empat nama. Simpan jumlah isinya ke variabel `jumlah`.',
  kodeAwal: `let kelinci = ["Moli", "Ciko", "Putih", "Kelabu"]
let jumlah = 

`,
  penjelasan: {
    konsep:
      '.length adalah sifat yang dimiliki setiap array, isinya jumlah elemen di dalamnya. Nilainya selalu mengikuti isi array — tambah satu isi, panjangnya ikut bertambah satu.',
    fungsi:
      'Hampir semua pengolahan data butuh tahu berapa banyak datanya: berapa siswa di kelas, berapa barang di gudang, berapa kali harus diulang. Menghitung manual satu per satu tidak bisa dipakai untuk data yang berubah.',
    caraPakai:
      'Tulis nama array, lalu titik, lalu length. Tanpa tanda kurung, karena length bukan fungsi. Hasilnya berupa angka.',
    contoh: {
      keterangan: 'Menghitung jumlah kota dalam daftar:',
      kode: 'let kota = ["Bandung", "Surabaya", "Medan"]\nlet jumlahKota = kota.length\nconsole.log(jumlahKota)',
      hasil: '3',
    },
    jebakan: [
      'Menulis kelinci.length() — length itu sifat, bukan fungsi, jadi tanda kurung membuat galat.',
      'Menulis jumlah isinya secara manual (4), sehingga tidak ikut berubah bila array-nya berubah.',
      'Menulis kelinci.size — itu milik bahasa lain, bukan JavaScript.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
  solusiAcuan: `let kelinci = ["Moli", "Ciko", "Putih", "Kelabu"]
let jumlah = kelinci.length
`,
  skor: skor(1, 1, 1, 0),
  xp: 13,
  petunjuk: [
    'Gunakan .length di belakang nama array.',
    'Tulis kelinci.length tanpa tanda kurung.',
    'Hasilnya angka 4, bukan teks "4".',
  ],
  salahUmum: [
    '// Salah: length itu sifat, bukan fungsi.\nlet kelinci = ["Moli", "Ciko", "Putih", "Kelabu"]\nlet jumlah = kelinci.length()\n',
    '// Salah: mengira indeks terakhir sama dengan panjang array.\nlet kelinci = ["Moli", "Ciko", "Putih", "Kelabu"]\nlet jumlah = kelinci.length - 1\n',
    '// Salah: menghitung isi pertama, bukan jumlah isinya.\nlet kelinci = ["Moli", "Ciko", "Putih", "Kelabu"]\nlet jumlah = kelinci[0]\n',
  ],
  adegan: {
    pesan: 'Papan ini menampilkan jumlah kelinci. Sebelum kodemu benar, papannya kosong.',
    bawaan: 0,
    makhluk: [
      { jenis: 'kelinci', jumlah: 4, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'jumlah',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'Mengambil isi terakhir',
  instruksi:
    'Ada array `nama` berisi "Ani", "Budi", "Citra". Simpan isi TERAKHIR ke variabel `terakhir` — tanpa menulis angka 2 secara langsung.',
  kodeAwal: `let nama = ["Ani", "Budi", "Citra"]
let terakhir = 

`,
  penjelasan: {
    konsep:
      'Isi terakhir punya indeks panjang array dikurangi satu. Untuk tiga isi, indeks terakhirnya 2. Pola length - 1 ini penting karena tetap benar berapa pun isi array-nya.',
    fungsi:
      'Banyak data yang paling penting justru yang terbaru — pesan terakhir, nilai ujian terakhir, transaksi terakhir. Menulis indeksnya dengan angka tetap akan salah begitu jumlah datanya berubah.',
    caraPakai:
      'Tulis nama array, lalu kurung siku, lalu nama array lagi diikuti .length dikurangi 1. Bentuknya: nama[nama.length - 1].',
    contoh: {
      keterangan: 'Mengambil hari terakhir dari daftar hari kerja:',
      kode: 'let hari = ["Senin", "Selasa", "Rabu"]\nlet hariTerakhir = hari[hari.length - 1]\nconsole.log(hariTerakhir)',
      hasil: 'Rabu',
    },
    jebakan: [
      'Menulis nama[nama.length] — itu satu melewati batas, hasilnya undefined.',
      'Menulis nama[2] secara langsung; benar untuk sekarang, tetapi salah bila isinya ditambah.',
      'Lupa kurung sikunya: nama.length - 1 hanya menghasilkan angka, bukan isi array.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'terakhir', harapan: 'Citra' },
  solusiAcuan: `let nama = ["Ani", "Budi", "Citra"]
let terakhir = nama[nama.length - 1]
`,
  skor: skor(1, 1, 1, 1),
  xp: 13,
  petunjuk: [
    'Indeks terakhir adalah panjang array dikurangi satu.',
    'Bentuknya: nama[nama.length - 1].',
    'Jangan menulis nama[3] — jumlah isinya hanya tiga, indeksnya 0 sampai 2.',
  ],
  salahUmum: [
    'let nama = ["Ani", "Budi", "Citra"]\nlet terakhir = nama[nama.length]\n',
    'let nama = ["Ani", "Budi", "Citra"]\nlet terakhir = nama.length - 1\n',
    'let nama = ["Ani", "Budi", "Citra"]\nlet terakhir = nama[0]\n',
  ],
  adegan: {
    pesan: 'Kupu-kupu terakhir membawa nama terakhir di kepalanya. Perhatikan: bukan yang pertama.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 3, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1, tag: 'terakhir' },
    ],
    variabelUtama: 'terakhir',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 6,
  judul: 'Mengambil isi di tengah',
  instruksi:
    'Ada array `suara` berisi "meong", "guk", "ihik", "kukuruyuk", "embik". Simpan isi KETIGA (indeks 2) ke variabel `tengah`.',
  kodeAwal: `let suara = ["meong", "guk", "ihik", "kukuruyuk", "embik"]
let tengah = 

`,
  penjelasan: {
    konsep:
      'Indeks bisa berupa angka apa pun dari 0 sampai panjang array dikurangi satu. Isi ketiga selalu berindeks 2, bukan 3 — selisih satu ini sumber kesalahan paling sering.',
    fungsi:
      'Mengambil isi tertentu berdasarkan posisinya dipakai saat urutan memang penting: juara kedua dalam lomba, angka tengah dalam daftar nilai, hewan pada urutan tertentu.',
    caraPakai:
      'Hitung dulu: isi pertama indeks 0, kedua 1, ketiga 2. Lalu tulis nama array diikuti kurung siku berisi angka itu.',
    contoh: {
      keterangan: 'Mengambil buah pada urutan kedua:',
      kode: 'let buah = ["nanas", "semangka", "anggur"]\nlet buahKedua = buah[1]\nconsole.log(buahKedua)',
      hasil: 'semangka',
    },
    jebakan: [
      'Menulis suara[3] untuk isi ketiga — itu isi keempat, "kukuruyuk".',
      'Mengira indeks dimulai dari 1, sehingga semua pengambilan bergeser satu.',
      'Memakai tanda kutip: suara["2"] bukan cara mengambil indeks pada array.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'tengah', harapan: 'ihik' },
  solusiAcuan: `let suara = ["meong", "guk", "ihik", "kukuruyuk", "embik"]
let tengah = suara[2]
`,
  skor: skor(1, 1, 1, 1),
  xp: 13,
  petunjuk: [
    'Indeks dimulai dari 0. Isi ketiga berarti indeks 2.',
    'Tulis suara[2].',
    'Hasilnya teks "ihik", tanpa kurung siku dan tanpa tanda kutip tambahan.',
  ],
  salahUmum: [
    '// Salah: indeks 3 adalah isi KEEMPAT, bukan ketiga.\nlet suara = ["meong", "guk", "ihik", "kukuruyuk", "embik"]\nlet tengah = suara[3]\n',
    '// Salah: indeks 1 adalah isi kedua; indeks dimulai dari 0.\nlet suara = ["meong", "guk", "ihik", "kukuruyuk", "embik"]\nlet tengah = suara[1]\n',
    '// Salah: memakai indeks terakhir, bukan isi ketiga.\nlet suara = ["meong", "guk", "ihik", "kukuruyuk", "embik"]\nlet tengah = suara[suara.length - 1]\n',
  ],
  adegan: {
    pesan: 'Seekor lebah terbang di antara bunga-bunga, membawa suara yang kamu pilih.',
    bawaan: 1,
    makhluk: [
      { jenis: 'bunga', jumlah: 4, baris: 2 },
      { jenis: 'lebah', jumlah: 1, baris: 1, tag: 'tengah' },
    ],
    variabelUtama: 'tengah',
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — MENGUBAH ISI (7–9)
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Mengganti satu isi',
  instruksi:
    'Ada array `warna` berisi "merah", "kuning", "hijau". Ganti isi KEDUA menjadi "biru". Lalu simpan isi kedua yang baru ke variabel `sekarang`.',
  kodeAwal: `let warna = ["merah", "kuning", "hijau"]
// Ganti isi kedua, lalu simpan isinya ke variabel sekarang.

`,
  penjelasan: {
    konsep:
      'Isi array bisa diganti dengan menulis indeksnya di kiri tanda sama dengan, persis seperti mengisi variabel biasa. Yang berubah hanya satu sekat; isi lainnya tetap.',
    fungsi:
      'Data di dunia nyata sering harus dikoreksi: nama yang salah ketik, stok yang dihitung keliru, jadwal yang bergeser. Mengganti satu isi jauh lebih murah daripada membuat ulang seluruh array.',
    caraPakai:
      'Tulis nama array, lalu indeks di dalam kurung siku, lalu tanda sama dengan, lalu nilai baru. Setelah itu variabel isi baru bisa dibaca dengan indeks yang sama.',
    contoh: {
      keterangan: 'Mengganti isi ketiga dari daftar alat:',
      kode: 'let alat = ["pensil", "pulpen", "penggaris"]\nalat[2] = "penghapus"\nlet alatKetiga = alat[2]\nconsole.log(alatKetiga)',
      hasil: 'penghapus',
    },
    jebakan: [
      'Menulis indeks yang salah: warna[1] adalah isi kedua, bukan pertama.',
      'Memakai let lagi di depannya (let warna[1] = ...) — itu galat, karena isinya sudah ada.',
      'Mengganti seluruh array alih-alih satu isi, sehingga isi lainnya hilang.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'warna', harapan: ['merah', 'biru', 'hijau'] },
      { tipe: 'nilai', nama: 'sekarang', harapan: 'biru' },
    ],
  },
  solusiAcuan: `let warna = ["merah", "kuning", "hijau"]
warna[1] = "biru"
let sekarang = warna[1]
`,
  skor: skor(2, 1, 1, 1),
  xp: 14,
  petunjuk: [
    'Isi kedua berindeks 1.',
    'Tulis warna[1] = "biru".',
    'Lalu baca kembali dengan let sekarang = warna[1].',
  ],
  salahUmum: [
    '// Salah: indeks 0 adalah isi PERTAMA, bukan kedua.\nlet warna = ["merah", "kuning", "hijau"]\nwarna[0] = "biru"\nlet sekarang = warna[0]\n',
    '// Salah: nilai baru tidak pernah masuk ke array.\nlet warna = ["merah", "kuning", "hijau"]\nlet sekarang = "biru"\n',
    '// Salah: let di depan elemen array adalah galat sintaks.\nlet warna = ["merah", "kuning", "hijau"]\nlet warna[1] = "biru"\nlet sekarang = warna[1]\n',
  ],
  adegan: {
    pesan:
      'Seekor ulat berubah rupa ketika isi array-mu benar-benar berganti. Perhatikan angka di papannya juga ikut berubah.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      {
        jenis: 'ulat',
        jumlah: 1,
        baris: 1,
        wujud: { merah: 'ulat', kuning: 'ulat', hijau: 'ulat', biru: 'kupuKupu' },
        wujudDari: 'sekarang',
      },
    ],
    variabelUtama: 'sekarang',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 8,
  judul: 'Mengubah isi terakhir',
  instruksi:
    'Ada array `antrean` berisi "Ani", "Budi", "Citra". Ganti isi TERAKHIR menjadi "Dewi". Simpan isi terakhir yang baru ke variabel `akhir`.',
  kodeAwal: `let antrean = ["Ani", "Budi", "Citra"]
// Ganti isi terakhir memakai antrean.length - 1.
let akhir = 

`,
  penjelasan: {
    konsep:
      'Indeks terakhir adalah length - 1. Pola itu bisa langsung dipakai di sebelah kiri tanda sama dengan, sehingga penggantian tetap benar berapa pun jumlah isi array-nya.',
    fungsi:
      'Mengganti isi terakhir sering dibutuhkan pada data yang diurutkan: memperbarui catatan terbaru, mengganti nama peserta yang terakhir mendaftar. Dengan length - 1, kodenya tidak perlu diubah saat jumlahnya bertambah.',
    caraPakai:
      'Tulis nama array, kurung siku, nama array lagi diikuti .length dikurangi 1, tanda sama dengan, lalu nilai baru.',
    contoh: {
      keterangan: 'Mengganti kota terakhir dalam daftar:',
      kode: 'let kota = ["Bandung", "Medan", "Makassar"]\nkota[kota.length - 1] = "Malang"\nconsole.log(kota[2])',
      hasil: 'Malang',
    },
    jebakan: [
      'Menulis antrean[antrean.length] — satu melewati batas, sehingga isi baru ditambahkan di luar indeks yang ada.',
      'Menulis indeks tetap antrean[2]; benar sekarang, tetapi rapuh bila isinya bertambah.',
      'Mengganti isi pertama karena mengira length - 1 berarti 0.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'antrean', harapan: ['Ani', 'Budi', 'Dewi'] },
      { tipe: 'nilai', nama: 'akhir', harapan: 'Dewi' },
    ],
  },
  solusiAcuan: `let antrean = ["Ani", "Budi", "Citra"]
antrean[antrean.length - 1] = "Dewi"
let akhir = antrean[antrean.length - 1]
`,
  skor: skor(2, 1, 1, 1),
  xp: 14,
  petunjuk: [
    'Indeks terakhir adalah antrean.length - 1.',
    'Tulis antrean[antrean.length - 1] = "Dewi".',
    'Lalu simpan isinya: let akhir = antrean[antrean.length - 1].',
  ],
  salahUmum: [
    'let antrean = ["Ani", "Budi", "Citra"]\nantrean[antrean.length] = "Dewi"\nlet akhir = antrean[antrean.length - 1]\n',
    'let antrean = ["Ani", "Budi", "Citra"]\nantrean[0] = "Dewi"\nlet akhir = antrean[0]\n',
    'let antrean = ["Ani", "Budi", "Citra"]\nlet akhir = "Dewi"\n',
  ],
  adegan: {
    pesan: 'Kodok terakhir di kolam membawa nama terakhir. Ganti isinya, dan namanya ikut berganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 2, baris: 2 },
      { jenis: 'kodok', jumlah: 1, baris: 1, tag: 'akhir' },
    ],
    variabelUtama: 'akhir',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 9,
  judul: 'Menghitung setelah diubah',
  instruksi:
    'Ada array `kaktus` berisi lima nama. Ganti isi PERTAMA menjadi "Kaktus Baru", lalu simpan jumlah isinya ke variabel `jumlah`.',
  kodeAwal: `let kaktus = ["A", "B", "C", "D", "E"]
// Ganti isi pertama, lalu simpan jumlah isinya.

`,
  penjelasan: {
    konsep:
      'Mengganti isi TIDAK mengubah panjang array. Jumlahnya tetap sama, hanya salah satu isinya yang berbeda. Ini perbedaan penting antara mengganti dan menambah.',
    fungsi:
      'Memahami bahwa panjang hanya berubah saat isi ditambah atau dihapus mencegah banyak salah paham: orang menduga mengganti nama berarti jumlahnya berkurang, padahal tidak.',
    caraPakai:
      'Ganti isinya dengan menulis indeks di kiri tanda sama dengan. Setelah itu hitung jumlahnya dengan .length.',
    contoh: {
      keterangan: 'Mengganti isi pertama lalu menghitung ulang:',
      kode: 'let hari = ["Senin", "Selasa"]\nhari[0] = "Minggu"\nlet jumlahHari = hari.length\nconsole.log(jumlahHari)',
      hasil: '2',
    },
    jebakan: [
      'Mengira panjangnya bertambah setelah diganti.',
      'Menghitung panjang sebelum mengganti, sehingga tidak menguji apa yang diminta soal.',
      'Memakai push alih-alih mengganti — itu menambah isi baru, bukan mengganti yang lama.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kaktus', harapan: ['Kaktus Baru', 'B', 'C', 'D', 'E'] },
      { tipe: 'nilai', nama: 'jumlah', harapan: 5 },
    ],
  },
  solusiAcuan: `let kaktus = ["A", "B", "C", "D", "E"]
kaktus[0] = "Kaktus Baru"
let jumlah = kaktus.length
`,
  skor: skor(2, 1, 1, 1),
  xp: 14,
  petunjuk: [
    'Isi pertama berindeks 0.',
    'Tulis kaktus[0] = "Kaktus Baru".',
    'Jumlahnya tetap 5 — pakai kaktus.length.',
  ],
  salahUmum: [
    'let kaktus = ["A", "B", "C", "D", "E"]\nkaktus[0] = "Kaktus Baru"\nlet jumlah = 4\n',
    'let kaktus = ["A", "B", "C", "D", "E"]\nkaktus.push("Kaktus Baru")\nlet jumlah = kaktus.length\n',
    'let kaktus = ["A", "B", "C", "D", "E"]\nlet jumlah = kaktus.length\n',
  ],
  adegan: {
    pesan: 'Lima kaktus di padang pasir. Papan menampilkan berapa banyak — dan jumlahnya tidak berubah walau satu isi diganti.',
    bawaan: 5,
    makhluk: [
      { jenis: 'kaktus', jumlah: 3, baris: 2 },
      { jenis: 'kaktus', jumlah: 2, baris: 0 },
    ],
    variabelAngka: 'jumlah',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — PUSH (10–12)
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'Menambah di belakang dengan push',
  instruksi:
    'Ada array `kelinci` berisi "Moli". Tambahkan "Ciko" di belakangnya dengan push. Lalu simpan jumlah isinya ke variabel `jumlah`.',
  kodeAwal: `let kelinci = ["Moli"]
// Tambahkan "Ciko" dengan push, lalu hitung jumlahnya.

`,
  penjelasan: {
    konsep:
      'push menambahkan satu atau beberapa nilai di AKHIR array. Panjang array bertambah sesuai jumlah yang ditambahkan, dan isi lama tidak tersentuh.',
    fungsi:
      'push adalah cara paling aman menambah data: daftar belanja, riwayat pencarian, peserta yang mendaftar. Data baru masuk di belakang, urutan lama tetap.',
    caraPakai:
      'Tulis nama array, lalu titik, lalu push, lalu nilai barunya di dalam kurung. Bisa lebih dari satu nilai, dipisah koma.',
    contoh: {
      keterangan: 'Menambah satu buah ke daftar belanja:',
      kode: 'let belanja = ["beras", "gula"]\nbelanja.push("kopi")\nconsole.log(belanja.length)',
      hasil: '3',
    },
    jebakan: [
      'Menulis kelinci.push tanpa nilai — itu tidak menambah apa pun.',
      'Mengira push menambah di DEPAN; yang menambah di depan adalah unshift.',
      'Menghitung jumlah sebelum push, sehingga hasilnya masih 1.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kelinci', harapan: ['Moli', 'Ciko'] },
      { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
    ],
  },
  solusiAcuan: `let kelinci = ["Moli"]
kelinci.push("Ciko")
let jumlah = kelinci.length
`,
  skor: skor(2, 1, 1, 2),
  xp: 15,
  petunjuk: [
    'Gunakan kelinci.push("Ciko").',
    'Push menambahkan di belakang, jadi "Moli" tetap di depan.',
    'Setelah push, hitung dengan kelinci.length — hasilnya 2.',
  ],
  salahUmum: [
    'let kelinci = ["Moli"]\nkelinci.push("Ciko")\nlet jumlah = 1\n',
    'let kelinci = ["Moli"]\nkelinci.unshift("Ciko")\nlet jumlah = kelinci.length\n',
    'let kelinci = ["Moli"]\nlet jumlah = kelinci.length\n',
  ],
  adegan: {
    pesan: 'Satu kelinci di padang rumput. Push membuat kelinci kedua datang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'kelinci', jumlah: 'jumlah', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 11,
  judul: 'Menambah beberapa sekaligus',
  instruksi:
    'Ada array `rumput` berisi "gajah". Tambahkan "tebu" dan "ilalang" sekaligus dengan satu push. Simpan hasil gabungan isinya ke variabel `gabungan` memakai join dengan pemisah koma.',
  kodeAwal: `let rumput = ["gajah"]
// Tambahkan "tebu" dan "ilalang" sekaligus, lalu gabungkan dengan join.

`,
  penjelasan: {
    konsep:
      'push bisa menerima lebih dari satu nilai dalam satu pemanggilan. Semuanya masuk di belakang, berurutan sesuai urutan penulisan.',
    fungsi:
      'Menambah beberapa data sekaligus lebih ringkas dan lebih sedikit salah daripada memanggil push berkali-kali, terutama saat datanya berasal dari satu kelompok.',
    caraPakai:
      'Tulis nama array, lalu .push, lalu nilai-nilainya di dalam kurung, dipisah koma. Setelah itu join(", ") menggabungkan isinya menjadi satu teks.',
    contoh: {
      keterangan: 'Menambah dua nama sekaligus lalu menggabungkannya:',
      kode: 'let siswa = ["Ani"]\nsiswa.push("Budi", "Citra")\nconsole.log(siswa.join(", "))',
      hasil: 'Ani, Budi, Citra',
    },
    jebakan: [
      'Menulis push(["tebu", "ilalang"]) — itu menambah SATU isi berupa array, bukan dua.',
      'Memanggil push dua kali dengan nilai yang sama.',
      'join tanpa pemisah menghasilkan teks menempel: gajahtebu.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'rumput', harapan: ['gajah', 'tebu', 'ilalang'] },
      { tipe: 'nilai', nama: 'gabungan', harapan: 'gajah, tebu, ilalang' },
    ],
  },
  solusiAcuan: `let rumput = ["gajah"]
rumput.push("tebu", "ilalang")
let gabungan = rumput.join(", ")
`,
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Satu push bisa menerima dua nilai: push("tebu", "ilalang").',
    'Jangan membungkusnya dengan kurung siku di dalam push.',
    'Gabungkan dengan rumput.join(", ") — perhatikan spasi setelah koma.',
  ],
  salahUmum: [
    'let rumput = ["gajah"]\nrumput.push(["tebu", "ilalang"])\nlet gabungan = rumput.join(", ")\n',
    'let rumput = ["gajah"]\nrumput.push("tebu")\nlet gabungan = rumput.join(", ")\n',
    'let rumput = ["gajah"]\nrumput.push("tebu", "ilalang")\nlet gabungan = rumput.join(",")\n',
  ],
  adegan: {
    pesan: 'Rumput di padang bertambah. Setiap isi array-mu menumbuhkan satu rumpun baru.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 'rumput', baris: 2 },
      { jenis: 'bunga', jumlah: 2, baris: 1 },
    ],
    variabelUtama: 'gabungan',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 12,
  judul: 'Push lalu hitung',
  instruksi:
    'Ada array `buku` berisi tiga judul. Tambahkan dua judul baru: "Laskar Pelangi" dan "Bumi Manusia". Simpan jumlah akhirnya ke variabel `total`.',
  kodeAwal: `let buku = ["A", "B", "C"]
// Tambahkan dua judul, lalu simpan jumlah akhirnya.

`,
  penjelasan: {
    konsep:
      'Setelah push, .length langsung mencerminkan jumlah yang baru. Tidak perlu dihitung manual: tiga buku ditambah dua menjadi lima, dan length tahu itu.',
    fungsi:
      'Menghitung lewat .length setelah menambah data adalah kebiasaan yang benar. Angka yang ditulis manual akan salah begitu ada data yang masuk atau keluar.',
    caraPakai:
      'Push dua judul dalam satu panggilan, lalu baca panjangnya dengan .length ke variabel total.',
    contoh: {
      keterangan: 'Menambah dua lagu lalu menghitung totalnya:',
      kode: 'let lagu = ["A", "B"]\nlagu.push("C", "D")\nlet totalLagu = lagu.length\nconsole.log(totalLagu)',
      hasil: '4',
    },
    jebakan: [
      'Menulis total = 5 secara manual.',
      'Hanya menambah satu judul, sehingga totalnya 4.',
      'Menghitung panjang sebelum push.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 5 },
  solusiAcuan: `let buku = ["A", "B", "C"]
buku.push("Laskar Pelangi", "Bumi Manusia")
let total = buku.length
`,
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Gunakan satu push dengan dua nilai.',
    'Judulnya "Laskar Pelangi" dan "Bumi Manusia", urutannya bebas.',
    'Total diambil dari buku.length, bukan angka tetap.',
  ],
  salahUmum: [
    '// Salah: push yang kedua tidak pernah dijalankan.\nlet buku = ["A", "B", "C"]\nbuku.push("Laskar Pelangi")\nlet total = buku.length\n',
    '// Salah: dua judul dibungkus array, jadi hanya satu isi yang masuk.\nlet buku = ["A", "B", "C"]\nbuku.push(["Laskar Pelangi", "Bumi Manusia"])\nlet total = buku.length\n',
    '// Salah: jumlah ditulis manual, jadi tidak mengikuti isi array.\nlet buku = ["A", "B", "C"]\nlet total = 3\n',
  ],
  adegan: {
    pesan:
      'Papan di perpustakaan menampilkan jumlah buku. Angka itu berasal dari panjang array yang kamu susun.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — POP (13–15)
// ---------------------------------------------------------------------------

level.push({
  nomor: 13,
  judul: 'Mengambil dari belakang dengan pop',
  instruksi:
    'Ada array `apel` berisi tiga nama. Ambil satu isi terakhir dengan pop, lalu simpan jumlah sisanya ke variabel `sisa`.',
  kodeAwal: `let apel = ["merah", "hijau", "kuning"]
// Ambil satu isi terakhir dengan pop, lalu simpan jumlah sisanya.

`,
  penjelasan: {
    konsep:
      'pop mengambil dan MENGHAPUS isi terakhir array. Panjangnya berkurang satu, dan isi yang diambil bisa disimpan ke variabel lain.',
    fungsi:
      'pop dipakai saat data diambil dari belakang: membatalkan langkah terakhir, mengambil pesanan terbaru, mengeluarkan barang dari tumpukan. Tumpukan memang selalu diambil dari atas.',
    caraPakai:
      'Tulis nama array, titik, lalu pop(). Tanpa nilai di dalam kurung. Bila hasilnya ingin dipakai, simpan ke variabel.',
    contoh: {
      keterangan: 'Mengambil piring paling atas dari tumpukan:',
      kode: 'let piring = ["bawah", "tengah", "atas"]\nlet terambil = piring.pop()\nconsole.log(terambil)',
      hasil: 'atas',
    },
    jebakan: [
      'Mengira pop mengambil isi PERTAMA; yang mengambil isi pertama adalah shift.',
      'Menulis pop(0) untuk mengatur posisi — pop selalu dari belakang, argumennya diabaikan.',
      'Menghitung sisa sebelum pop, sehingga hasilnya masih 3.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'apel', harapan: ['merah', 'hijau'] },
      { tipe: 'nilai', nama: 'sisa', harapan: 2 },
    ],
  },
  solusiAcuan: `let apel = ["merah", "hijau", "kuning"]
apel.pop()
let sisa = apel.length
`,
  skor: skor(2, 1, 2, 2),
  xp: 16,
  petunjuk: [
    'Gunakan apel.pop().',
    'Setelah pop, isinya tinggal dua.',
    'Sisa diambil dari apel.length setelah pop.',
  ],
  salahUmum: [
    'let apel = ["merah", "hijau", "kuning"]\napel.shift()\nlet sisa = apel.length\n',
    'let apel = ["merah", "hijau", "kuning"]\napel.pop()\nlet sisa = 3\n',
    'let apel = ["merah", "hijau", "kuning"]\nlet sisa = apel.length\n',
  ],
  adegan: {
    pesan: 'Tiga apel di tanah. Pop mengambil yang paling belakang, dan apelnya berkurang.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'apel', jumlah: 'sisa', baris: 2 },
    ],
    variabelUtama: 'sisa',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 14,
  judul: 'Menyimpan isi yang diambil',
  instruksi:
    'Ada array `tugas` berisi "menyapu", "mencuci", "memasak". Ambil tugas TERAKHIR dengan pop, lalu simpan tugas yang terambil itu ke variabel `terambil`.',
  kodeAwal: `let tugas = ["menyapu", "mencuci", "memasak"]
let terambil = 

`,
  penjelasan: {
    konsep:
      'Nilai kembalian pop adalah isi yang baru saja diambil. Bila tidak disimpan, isi itu hilang dan hanya tersisa array yang lebih pendek.',
    fungsi:
      'Menyimpan hasil pop penting saat isi yang diambil masih dibutuhkan: menyimpulkan langkah yang dibatalkan, mencatat transaksi terakhir, memindahkan data ke daftar lain.',
    caraPakai:
      'Tulis let nama-variabel = nama-array.pop(). Variabel itu berisi isi yang diambil, sementara array-nya sudah kehilangan isi tersebut.',
    contoh: {
      keterangan: 'Mengambil nama terakhir dari antrean dan menyimpannya:',
      kode: 'let antre = ["Ani", "Budi", "Citra"]\nlet dilayani = antre.pop()\nconsole.log(dilayani)',
      hasil: 'Citra',
    },
    jebakan: [
      'Menulis pop() tanpa menyimpannya, sehingga nilai yang diambil hilang.',
      'Menyimpan seluruh array ke variabel terambil, bukan isi yang diambil.',
      'Memakai tugas[0] — itu isi pertama, bukan yang diambil pop.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'tugas', harapan: ['menyapu', 'mencuci'] },
      { tipe: 'nilai', nama: 'terambil', harapan: 'memasak' },
    ],
  },
  solusiAcuan: `let tugas = ["menyapu", "mencuci", "memasak"]
let terambil = tugas.pop()
`,
  skor: skor(2, 1, 2, 2),
  xp: 16,
  petunjuk: [
    'pop() mengembalikan isi yang diambil.',
    'Tulis let terambil = tugas.pop().',
    'Hasilnya harus teks "memasak", sedangkan tugas tinggal dua isi.',
  ],
  salahUmum: [
    '// Salah: pop() dipanggil, tetapi hasilnya dibuang — array tetap berubah,\n// nilai terambil tidak pernah tersimpan.\nlet tugas = ["menyapu", "mencuci", "memasak"]\ntugas.pop()\n',
    '// Salah: yang diambil isi PERTAMA, bukan yang terakhir.\nlet tugas = ["menyapu", "mencuci", "memasak"]\nlet terambil = tugas[0]\n',
    '// Salah: menyimpan seluruh array, bukan isi yang terambil.\nlet tugas = ["menyapu", "mencuci", "memasak"]\nlet terambil = tugas\n',
  ],
  adegan: {
    pesan: 'Seorang petani mengambil apel terakhir. Apel itu berpindah ke tangannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'apel', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'terambil' },
    ],
    variabelUtama: 'terambil',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 15,
  judul: 'Mengosongkan array',
  instruksi:
    'Ada array `kotak` berisi "pensil", "buku". Ambil SEMUA isinya dengan pop sampai habis. Simpan jumlah akhirnya ke variabel `kosong`.',
  kodeAwal: `let kotak = ["pensil", "buku"]
// Ambil semua isi dengan pop (dua kali), lalu simpan jumlah akhirnya.

`,
  penjelasan: {
    konsep:
      'pop bisa dipanggil berulang sampai array kosong. Setiap panggilan mengurangi satu isi, dan .length menjadi 0 setelah isi terakhir diambil.',
    fungsi:
      'Mengosongkan array dari belakang dipakai saat menumpuk pekerjaan lalu menyelesaikannya satu per satu: semua tugas diambil sampai habis, keranjang dikosongkan.',
    caraPakai:
      'Panggil pop() sekali untuk setiap isi, atau dalam perulangan bila jumlahnya tidak diketahui. Setelah selesai, baca .length untuk memastikan kosong.',
    contoh: {
      keterangan: 'Mengambil dua isi sampai habis:',
      kode: 'let keranjang = ["apel", "jeruk"]\nkeranjang.pop()\nkeranjang.pop()\nconsole.log(keranjang.length)',
      hasil: '0',
    },
    jebakan: [
      'Memanggil pop sekali saja, sehingga masih tersisa satu isi.',
      'Memakai pop pada array kosong, yang menghasilkan undefined (tidak berbahaya, tetapi tidak perlu).',
      'Menulis kosong = 0 tanpa benar-benar mengosongkan array-nya.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kotak', harapan: [] },
      { tipe: 'nilai', nama: 'kosong', harapan: 0 },
    ],
  },
  solusiAcuan: `let kotak = ["pensil", "buku"]
kotak.pop()
kotak.pop()
let kosong = kotak.length
`,
  skor: skor(2, 1, 2, 2),
  xp: 16,
  petunjuk: [
    'Ada dua isi, jadi pop perlu dipanggil dua kali.',
    'Panggil kotak.pop() dua kali berturut-turut.',
    'Jumlah akhirnya kotak.length, yang bernilai 0.',
  ],
  salahUmum: [
    'let kotak = ["pensil", "buku"]\nkotak.pop()\nlet kosong = kotak.length\n',
    'let kotak = ["pensil", "buku"]\nlet kosong = 0\n',
    'let kotak = ["pensil", "buku"]\nlet kosong = kotak.length\n',
  ],
  adegan: {
    pesan: 'Keranjang di kebun dikosongkan satu per satu. Bila semua isi diambil, padangnya kembali lapang.',
    bawaan: 2,
    makhluk: [
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'apel', jumlah: 'kosong', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'kosong',
    gerak: 'diam',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — UNSHIFT & SHIFT (16–18)
// ---------------------------------------------------------------------------

level.push({
  nomor: 16,
  judul: 'Menambah di depan dengan unshift',
  instruksi:
    'Ada array `pemain` berisi "Budi". Tambahkan "Ani" di DEPAN dengan unshift. Simpan jumlah isinya ke variabel `jumlah`.',
  kodeAwal: `let pemain = ["Budi"]
// "Ani" harus jadi isi PERTAMA.

`,
  penjelasan: {
    konsep:
      'unshift menambahkan nilai di AWAL array. Berbeda dengan push yang menambah di belakang, unshift menggeser semua isi lama satu posisi ke belakang.',
    fungsi:
      'unshift dipakai saat data baru memang harus paling depan: peserta yang diprioritaskan, pesan terbaru di atas, antrean mendesak. Urutan di array sering punya arti.',
    caraPakai:
      'Tulis nama array, titik, unshift, lalu nilainya di dalam kurung. Bisa lebih dari satu nilai, dan semuanya masuk di depan sesuai urutan penulisan.',
    contoh: {
      keterangan: 'Menaruh satu nama di depan daftar:',
      kode: 'let baris = ["Sinta", "Tono"]\nbaris.unshift("Rina")\nconsole.log(baris[0])',
      hasil: 'Rina',
    },
    jebakan: [
      'Memakai push, sehingga "Ani" masuk di belakang, bukan di depan.',
      'Menulis pemain.unshift tanpa nilai.',
      'Mengira unshift menambah di belakang karena namanya mirip shift.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'pemain', harapan: ['Ani', 'Budi'] },
      { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
    ],
  },
  solusiAcuan: `let pemain = ["Budi"]
pemain.unshift("Ani")
let jumlah = pemain.length
`,
  skor: skor(2, 1, 2, 2),
  xp: 17,
  petunjuk: [
    'Gunakan pemain.unshift("Ani").',
    'unshift menaruh isi di depan, jadi "Ani" menjadi indeks 0.',
    'Jumlahnya pemain.length, yaitu 2.',
  ],
  salahUmum: [
    'let pemain = ["Budi"]\npemain.push("Ani")\nlet jumlah = pemain.length\n',
    'let pemain = ["Budi"]\npemain.unshift()\nlet jumlah = pemain.length\n',
    'let pemain = ["Budi"]\nlet jumlah = 2\n',
  ],
  adegan: {
    pesan: 'Satu ikan di kolam. unshift membuat ikan baru muncul di DEPAN barisan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 'jumlah', baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'jumlah',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 17,
  judul: 'Mengambil dari depan dengan shift',
  instruksi:
    'Ada array `loket` berisi "Ani", "Budi", "Citra". Ambil orang PERTAMA dengan shift, lalu simpan namanya ke variabel `dilayani`.',
  kodeAwal: `let loket = ["Ani", "Budi", "Citra"]
let dilayani = 

`,
  penjelasan: {
    konsep:
      'shift mengambil dan menghapus isi PERTAMA array. Isi kedua bergeser menjadi indeks 0, dan panjangnya berkurang satu.',
    fungsi:
      'shift adalah cara alami melayani antrean: yang datang lebih dulu dilayani lebih dulu. Kebalikan dari pop yang mengambil dari belakang.',
    caraPakai:
      'Tulis nama array, titik, lalu shift(). Nilai kembaliannya adalah isi yang baru diambil, sehingga bisa langsung disimpan ke variabel.',
    contoh: {
      keterangan: 'Melayani pembeli paling depan:',
      kode: 'let antre = ["Dewi", "Eko"]\nlet pembeli = antre.shift()\nconsole.log(pembeli)',
      hasil: 'Dewi',
    },
    jebakan: [
      'Memakai pop, sehingga yang terambil justru orang terakhir.',
      'Menulis shift() tanpa menyimpannya, sehingga namanya hilang.',
      'Mengambil loket[0] tanpa shift, sehingga antreannya tidak berkurang.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'loket', harapan: ['Budi', 'Citra'] },
      { tipe: 'nilai', nama: 'dilayani', harapan: 'Ani' },
    ],
  },
  solusiAcuan: `let loket = ["Ani", "Budi", "Citra"]
let dilayani = loket.shift()
`,
  skor: skor(2, 1, 2, 2),
  xp: 17,
  petunjuk: [
    'Gunakan loket.shift().',
    'shift mengambil isi pertama, yaitu "Ani".',
    'Simpan hasilnya: let dilayani = loket.shift().',
  ],
  salahUmum: [
    '// Salah: pop mengambil dari BELAKANG, bukan depan.\nlet loket = ["Ani", "Budi", "Citra"]\nlet dilayani = loket.pop()\n',
    '// Salah: shift() mengubah array, tetapi hasilnya dibuang.\nlet loket = ["Ani", "Budi", "Citra"]\nloket.shift()\n',
    '// Salah: membaca tanpa mengeluarkan, jadi antreannya tidak berkurang.\nlet loket = ["Ani", "Budi", "Citra"]\nlet dilayani = loket[0]\n',
  ],
  adegan: {
    pesan: 'Ikan paling depan berenang pergi meninggalkan kolam. Itulah shift.',
    bawaan: 1,
    makhluk: [
      { jenis: 'ikan', jumlah: 2, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'kodok', jumlah: 1, baris: 2, tag: 'dilayani' },
    ],
    variabelUtama: 'dilayani',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 18,
  judul: 'Shift lalu hitung',
  instruksi:
    'Ada array `baris` berisi empat nama. Ambil dua nama dari DEPAN dengan shift dua kali. Simpan jumlah sisanya ke variabel `sisa`.',
  kodeAwal: `let baris = ["A", "B", "C", "D"]
// Ambil dua dari depan dengan shift, lalu simpan jumlah sisanya.

`,
  penjelasan: {
    konsep:
      'shift bisa dipanggil berulang. Dua panggilan mengambil dua isi terdepan, sehingga empat isi tersisa dua.',
    fungsi:
      'Melayani beberapa antrean sekaligus dalam satu langkah lebih ringkas daripada menulis satu per satu saat jumlahnya tetap. Untuk jumlah yang berubah-ubah, perulangan lebih tepat — itu materi P4.',
    caraPakai:
      'Panggil shift() dua kali, boleh tanpa menyimpan hasilnya bila isinya tidak dibutuhkan. Setelah itu baca .length untuk sisa.',
    contoh: {
      keterangan: 'Mengambil dua angka terdepan:',
      kode: 'let angka = [1, 2, 3]\nangka.shift()\nangka.shift()\nconsole.log(angka.length)',
      hasil: '1',
    },
    jebakan: [
      'Memanggil shift sekali, sehingga sisanya tiga.',
      'Memakai pop dua kali, sehingga yang terambil justru dari belakang.',
      'Menghitung sisa sebelum shift.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'baris', harapan: ['C', 'D'] },
      { tipe: 'nilai', nama: 'sisa', harapan: 2 },
    ],
  },
  solusiAcuan: `let baris = ["A", "B", "C", "D"]
baris.shift()
baris.shift()
let sisa = baris.length
`,
  skor: skor(2, 1, 2, 2),
  xp: 17,
  petunjuk: [
    'Ada empat isi, dan dua harus diambil dari depan.',
    'Panggil baris.shift() dua kali.',
    'Sisa diambil dari baris.length, yang bernilai 2.',
  ],
  salahUmum: [
    'let baris = ["A", "B", "C", "D"]\nbaris.shift()\nlet sisa = baris.length\n',
    'let baris = ["A", "B", "C", "D"]\nbaris.pop()\nbaris.pop()\nlet sisa = baris.length\n',
    'let baris = ["A", "B", "C", "D"]\nlet sisa = baris.length\n',
  ],
  adegan: {
    pesan: 'Dua ikan berenang pergi dari depan barisan. Papan menunjukkan yang tersisa.',
    bawaan: 4,
    makhluk: [
      { jenis: 'ikan', jumlah: 'sisa', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'sisa',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — MENCARI: indexOf & includes (19–21)
// ---------------------------------------------------------------------------

level.push({
  nomor: 19,
  judul: 'Mencari posisi dengan indexOf',
  instruksi:
    'Ada array `bunga` berisi "mawar", "melati", "anggrek", "tulip". Simpan POSISI "anggrek" ke variabel `posisi`.',
  kodeAwal: `let bunga = ["mawar", "melati", "anggrek", "tulip"]
let posisi = 

`,
  penjelasan: {
    konsep:
      'indexOf mencari satu nilai di dalam array dan mengembalikan indeksnya. Kalau tidak ditemukan, hasilnya -1. Indeks dimulai dari 0, jadi isi ketiga menghasilkan 2.',
    fungsi:
      'Mencari posisi berguna saat kamu perlu tahu di mana sesuatu berada: posisi nama dalam daftar absen, nomor urut barang di rak. Tanpa indexOf, kamu harus memeriksa satu per satu.',
    caraPakai:
      'Tulis nama array, titik, indexOf, lalu nilai yang dicari di dalam kurung. Nilai teks diapit tanda kutip.',
    contoh: {
      keterangan: 'Mencari posisi alat tulis:',
      kode: 'let alat = ["pensil", "pulpen", "penggaris"]\nlet posisi = alat.indexOf("pulpen")\nconsole.log(posisi)',
      hasil: '1',
    },
    jebakan: [
      'Mengira posisi pertama adalah 1; indexOf mengembalikan 0 untuk isi pertama.',
      'Lupa tanda kutip: indexOf(anggrek) dianggap variabel yang belum dibuat.',
      'Membalik: menulis bunga.indexOf("bunga").',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'posisi', harapan: 2 },
  solusiAcuan: `let bunga = ["mawar", "melati", "anggrek", "tulip"]
let posisi = bunga.indexOf("anggrek")
`,
  skor: skor(2, 1, 2, 3),
  xp: 18,
  petunjuk: [
    'Gunakan bunga.indexOf("anggrek").',
    'Indeks dimulai dari 0: mawar 0, melati 1, anggrek 2.',
    'Hasilnya angka 2, bukan teks.',
  ],
  salahUmum: [
    'let bunga = ["mawar", "melati", "anggrek", "tulip"]\nlet posisi = bunga.indexOf("melati")\n',
    'let bunga = ["mawar", "melati", "anggrek", "tulip"]\nlet posisi = 3\n',
    'let bunga = ["mawar", "melati", "anggrek", "tulip"]\nlet posisi = "2"\n',
  ],
  adegan: {
    pesan: 'Taman bunga dihitung. Papan menulis posisi bunga yang kamu cari.',
    bawaan: 4,
    makhluk: [
      { jenis: 'bunga', jumlah: 4, baris: 2 },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
    ],
    variabelAngka: 'posisi',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 20,
  judul: 'Memeriksa keberadaan dengan includes',
  instruksi:
    'Ada array `hewan` berisi "kucing", "anjing", "kelinci". Simpan hasil pemeriksaan apakah array itu berisi "kelinci" ke variabel `ada`.',
  kodeAwal: `let hewan = ["kucing", "anjing", "kelinci"]
let ada = 

`,
  penjelasan: {
    konsep:
      'includes mengembalikan boolean: true bila nilainya ada di dalam array, false bila tidak. Berbeda dari indexOf yang memberi posisi, includes hanya menjawab "ada atau tidak".',
    fungsi:
      'Pemeriksaan keberadaan dipakai untuk memutuskan langkah berikutnya: apakah nama ini sudah terdaftar, apakah barang ini ada di gudang, apakah kata ini sudah pernah dipakai.',
    caraPakai:
      'Tulis nama array, titik, includes, lalu nilai yang dicari di dalam kurung. Hasilnya true atau false, tanpa tanda kutip.',
    contoh: {
      keterangan: 'Memeriksa apakah satu nama ada dalam daftar:',
      kode: 'let hadir = ["Ani", "Budi"]\nlet adaBudi = hadir.includes("Budi")\nconsole.log(adaBudi)',
      hasil: 'true',
    },
    jebakan: [
      'Menulis hasilnya sebagai teks "true" alih-alih boolean true.',
      'Memakai indexOf lalu lupa bahwa hasil 0 juga berarti "ada"; includes lebih langsung.',
      'Mencari dengan huruf besar-kecil berbeda — includes membedakannya.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'ada', harapan: true },
  solusiAcuan: `let hewan = ["kucing", "anjing", "kelinci"]
let ada = hewan.includes("kelinci")
`,
  skor: skor(2, 1, 2, 3),
  xp: 18,
  petunjuk: [
    'Gunakan hewan.includes("kelinci").',
    'Hasilnya boolean, bukan teks.',
    'Tulis let ada = hewan.includes("kelinci") tanpa tanda kutip pada hasilnya.',
  ],
  salahUmum: [
    'let hewan = ["kucing", "anjing", "kelinci"]\nlet ada = "true"\n',
    'let hewan = ["kucing", "anjing", "kelinci"]\nlet ada = hewan.includes("kuda")\n',
    'let hewan = ["kucing", "anjing", "kelinci"]\nlet ada = hewan.indexOf("kelinci")\n',
  ],
  adegan: {
    pesan: 'Lampu kandang menyala hanya bila hewan yang dicari memang ada di daftar.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'ada' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
      { jenis: 'kelinci', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'ada',
    gerak: 'diam',
  },
})

level.push({
  nomor: 21,
  judul: 'Ketika tidak ditemukan',
  instruksi:
    'Ada array `pohon` berisi "jati", "mahoni", "pinus". Cari posisi "bakau" dengan indexOf, lalu simpan hasilnya ke variabel `posisi`.',
  kodeAwal: `let pohon = ["jati", "mahoni", "pinus"]
let posisi = 

`,
  penjelasan: {
    konsep:
      'Bila nilai yang dicari tidak ada, indexOf mengembalikan -1. Angka itu konvensi JavaScript untuk "tidak ditemukan", bukan berarti isi pertama.',
    fungsi:
      'Memahami -1 penting agar program tidak salah bertindak: mencari nama yang tidak terdaftar lalu menganggapnya ada di posisi 0 akan mendatangkan data yang salah.',
    caraPakai:
      'Pakai indexOf seperti biasa. Setelah itu, periksa hasilnya: bila -1, artinya tidak ditemukan. Pemeriksaan seperti ini biasanya memakai if — materi P3.',
    contoh: {
      keterangan: 'Mencari nama yang tidak ada di daftar:',
      kode: 'let hadir = ["Ani", "Budi"]\nlet posisi = hadir.indexOf("Citra")\nconsole.log(posisi)',
      hasil: '-1',
    },
    jebakan: [
      'Mengira hasilnya 0 karena "tidak ditemukan dianggap awal".',
      'Menulis -1 sebagai teks "-1".',
      'Memakai includes padahal soal meminta posisi.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'posisi', harapan: -1 },
  solusiAcuan: `let pohon = ["jati", "mahoni", "pinus"]
let posisi = pohon.indexOf("bakau")
`,
  skor: skor(2, 1, 2, 3),
  xp: 18,
  petunjuk: [
    'indexOf mengembalikan -1 bila tidak ditemukan.',
    'Tulis pohon.indexOf("bakau").',
    'Hasilnya angka -1, bukan teks.',
  ],
  salahUmum: [
    'let pohon = ["jati", "mahoni", "pinus"]\nlet posisi = 0\n',
    'let pohon = ["jati", "mahoni", "pinus"]\nlet posisi = pohon.indexOf("jati")\n',
    'let pohon = ["jati", "mahoni", "pinus"]\nlet posisi = "-1"\n',
  ],
  adegan: {
    pesan: 'Kaktus tidak ditemukan di hutan ini. Papan menulis -1 sebagai tanda "tidak ada".',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 3, baris: 0 },
      { jenis: 'kaktus', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'posisi',
    gerak: 'diam',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — MENGGABUNG & BERSARANG (22–24)
// ---------------------------------------------------------------------------

level.push({
  nomor: 22,
  judul: 'Menggabung isi dengan join',
  instruksi:
    'Ada array `burung` berisi "merpati", "kenari", "parkit". Gabungkan isinya menjadi satu teks dengan pemisah ", " dan simpan ke variabel `gabungan`.',
  kodeAwal: `let burung = ["merpati", "kenari", "parkit"]
let gabungan = 

`,
  penjelasan: {
    konsep:
      'join menggabungkan semua isi array menjadi SATU teks. Pemisahnya bebas: koma, spasi, tanda hubung. Tanpa pemisah, isinya menempel langsung.',
    fungsi:
      'join dipakai saat array harus ditampilkan sebagai kalimat: daftar nama peserta, deretan bahan, rangkaian langkah. Ini juga cara termudah memeriksa isi array sekaligus.',
    caraPakai:
      'Tulis nama array, titik, join, lalu pemisahnya di dalam kurung sebagai teks. join(", ") menyisipkan koma dan spasi di antara isi.',
    contoh: {
      keterangan: 'Menggabung nama siswa dengan pemisah koma:',
      kode: 'let siswa = ["Ani", "Budi"]\nlet teks = siswa.join(", ")\nconsole.log(teks)',
      hasil: 'Ani, Budi',
    },
    jebakan: [
      'Lupa memberi pemisah, sehingga hasilnya merpatikenariparkit.',
      'Menulis join tanpa kurung — join itu fungsi, jadi kurung wajib ada.',
      'Meletakkan pemisah di antara isi array, bukan di dalam kurung join.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'gabungan', harapan: 'merpati, kenari, parkit' },
  solusiAcuan: `let burung = ["merpati", "kenari", "parkit"]
let gabungan = burung.join(", ")
`,
  skor: skor(3, 1, 2, 3),
  xp: 19,
  petunjuk: [
    'Gunakan burung.join(", ").',
    'Pemisahnya adalah teks ", " — koma diikuti satu spasi.',
    'Hasilnya satu teks: merpati, kenari, parkit.',
  ],
  salahUmum: [
    'let burung = ["merpati", "kenari", "parkit"]\nlet gabungan = burung.join()\n',
    'let burung = ["merpati", "kenari", "parkit"]\nlet gabungan = burung.join(",")\n',
    'let burung = ["merpati", "kenari", "parkit"]\nlet gabungan = burung\n',
  ],
  adegan: {
    pesan: 'Tiga burung terbang berbaris. Barisan itu adalah hasil join-array-mu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'burung', jumlah: 3, baris: 1 },
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
    ],
    variabelUtama: 'gabungan',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 23,
  judul: 'Join dengan pemisah lain',
  instruksi:
    'Ada array `langkah` berisi "cuci", "potong", "masak". Gabungkan isinya dengan pemisah " -> " dan simpan ke variabel `alur`.',
  kodeAwal: `let langkah = ["cuci", "potong", "masak"]
let alur = 

`,
  penjelasan: {
    konsep:
      'Pemisah pada join bisa berupa teks apa pun, termasuk panah, tanda hubung, atau baris baru. Pilihan pemisah menentukan apakah hasilnya mudah dibaca.',
    fungsi:
      'Alur kerja sering lebih jelas dengan pemisah panah daripada koma. Memilih pemisah yang tepat adalah bagian dari menyampaikan data, bukan sekadar teknis.',
    caraPakai:
      'Tulis join dengan pemisah yang diinginkan di dalam tanda kutip. Spasi di dalam pemisah ikut tercetak, jadi tulis persis seperti yang diinginkan.',
    contoh: {
      keterangan: 'Menggabung tahapan dengan panah:',
      kode: 'let tahap = ["isi", "didihkan"]\nlet alur = tahap.join(" -> ")\nconsole.log(alur)',
      hasil: 'isi -> didihkan',
    },
    jebakan: [
      'Lupa spasi di sekitar panah, sehingga hasilnya cuci->potong->masak.',
      'Memakai pemisah koma padahal soal meminta panah.',
      'Menulis panah tanpa tanda kutip, sehingga dianggap operator pengurangan.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'alur', harapan: 'cuci -> potong -> masak' },
  solusiAcuan: `let langkah = ["cuci", "potong", "masak"]
let alur = langkah.join(" -> ")
`,
  skor: skor(3, 1, 2, 3),
  xp: 19,
  petunjuk: [
    'Gunakan langkah.join(" -> ").',
    'Pemisahnya panah dengan spasi di kedua sisinya.',
    'Hasilnya: cuci -> potong -> masak.',
  ],
  salahUmum: [
    'let langkah = ["cuci", "potong", "masak"]\nlet alur = langkah.join("->")\n',
    'let langkah = ["cuci", "potong", "masak"]\nlet alur = langkah.join(", ")\n',
    'let langkah = ["cuci", "potong", "masak"]\nlet alur = langkah.join(" ")\n',
  ],
  adegan: {
    pesan: 'Seekor lebah mengikuti alur kerja yang kamu susun. Urutannya terbaca dari panahnya.',
    bawaan: 3,
    makhluk: [
      { jenis: 'bunga', jumlah: 3, baris: 2 },
      { jenis: 'lebah', jumlah: 1, baris: 1, tag: 'alur' },
    ],
    variabelUtama: 'alur',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 24,
  judul: 'Menghitung array di dalam array',
  instruksi:
    'Ada array `sarang` yang isinya tiga array, masing-masing berisi nama burung. Simpan JUMLAH sarang (bukan jumlah burung) ke variabel `jumlahSarang`.',
  kodeAwal: `let sarang = [["merpati"], ["kenari", "parkit"], ["gelatik"]]
let jumlahSarang = 

`,
  penjelasan: {
    konsep:
      'Array bisa berisi array lain. Panjang array luar menghitung jumlah kelompok, bukan jumlah seluruh isi di dalamnya. Untuk menjumlahkan seluruh isi, dibutuhkan cara lain yang dipelajari di materi MID.',
    fungsi:
      'Data di dunia nyata sering berkelompok: siswa per kelas, barang per rak, transaksi per hari. Mengenali bahwa .length menghitung kelompok — bukan anggota — mencegah salah hitung.',
    caraPakai:
      'Pakai .length seperti biasa pada array luar. Untuk melihat isi kelompok tertentu, tulis dua indeks: sarang[0] mengambil kelompok pertama.',
    contoh: {
      keterangan: 'Menghitung jumlah rak, bukan jumlah barang:',
      kode: 'let rak = [["beras"], ["gula", "kopi"]]\nconsole.log(rak.length)',
      hasil: '2',
    },
    jebakan: [
      'Menghitung seluruh burung (4), padahal soalnya jumlah sarang.',
      'Menulis sarang[0].length — itu panjang kelompok pertama, yaitu 1.',
      'Mengira array bersarang tidak bisa dihitung dengan .length.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlahSarang', harapan: 3 },
  solusiAcuan: `let sarang = [["merpati"], ["kenari", "parkit"], ["gelatik"]]
let jumlahSarang = sarang.length
`,
  skor: skor(3, 1, 3, 3),
  xp: 19,
  petunjuk: [
    'Array luar berisi tiga kelompok.',
    'Gunakan sarang.length — itu menghitung kelompoknya.',
    'Hasilnya 3, bukan 4.',
  ],
  salahUmum: [
    'let sarang = [["merpati"], ["kenari", "parkit"], ["gelatik"]]\nlet jumlahSarang = 4\n',
    'let sarang = [["merpati"], ["kenari", "parkit"], ["gelatik"]]\nlet jumlahSarang = sarang[0].length\n',
    'let sarang = [["merpati"], ["kenari", "parkit"], ["gelatik"]]\nlet jumlahSarang = sarang[1].length\n',
  ],
  adegan: {
    pesan: 'Tiga pohon jadi sarang burung. Jumlah pohon mengikuti jumlah kelompok di array-mu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 'jumlahSarang', baris: 0 },
      { jenis: 'burung', jumlah: 3, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlahSarang',
    gerak: 'tumbuh',
  },
})

// ---------------------------------------------------------------------------
// UJIAN (25) — tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 25,
  judul: 'Ujian: mengelola daftar belanja',
  instruksi:
    'Mulailah dari array `belanja` berisi ["beras", "gula"]. Tambahkan "kopi" di BELAKANG, lalu ambil isi TERAKHIR dengan pop dan simpan ke variabel `terakhir`. Terakhir, simpan jumlah isi yang tersisa ke variabel `sisa`.',
  kodeAwal: `let belanja = ["beras", "gula"]
// 1. push "kopi"
// 2. pop dan simpan ke terakhir
// 3. simpan jumlah sisanya ke sisa

`,
  penjelasan: {
    konsep:
      'Tiga operasi array digabung dalam satu urutan: menambah di belakang, mengambil dari belakang, lalu menghitung. Urutan pengerjaannya menentukan hasil — push harus sebelum pop.',
    fungsi:
      'Inilah bentuk pekerjaan nyata pada daftar: data masuk, sebagian diambil untuk diproses, sisanya dihitung. Kemampuan menggabungkan operasi dengan urutan benar adalah inti materi ini.',
    caraPakai:
      'Kerjakan bertahap, dan periksa dengan .length di antara langkah bila perlu. Push menambah, pop mengambil dan menghapus isi terakhir, length menghitung sisa.',
    contoh: {
      keterangan: 'Urutan serupa pada daftar tugas:',
      kode: 'let tugas = ["A"]\ntugas.push("B")\nlet diambil = tugas.pop()\nlet sisa = tugas.length',
      hasil: 'diambil = "B", sisa = 1',
    },
    jebakan: [
      'Melakukan pop sebelum push, sehingga yang terambil "gula" bukan "kopi".',
      'Menghitung sisa sebelum pop.',
      'Memakai unshift atau shift padahal soal menyebut belakang.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'terakhir', harapan: 'kopi' },
      { tipe: 'nilai', nama: 'sisa', harapan: 2 },
      { tipe: 'nilai', nama: 'belanja', harapan: ['beras', 'gula'] },
    ],
  },
  solusiAcuan: `let belanja = ["beras", "gula"]
belanja.push("kopi")
let terakhir = belanja.pop()
let sisa = belanja.length
`,
  skor: skor(3, 3, 3, 3),
  xp: 25,
  petunjuk: [],
  salahUmum: [
    '// Salah: pop dijalankan SEBELUM push, jadi yang terambil "gula".\nlet belanja = ["beras", "gula"]\nlet terakhir = belanja.pop()\nbelanja.push("kopi")\nlet sisa = belanja.length\n',
    '// Salah: "kopi" masuk di DEPAN, padahal soal minta di belakang.\nlet belanja = ["beras", "gula"]\nbelanja.unshift("kopi")\nlet terakhir = belanja.pop()\nlet sisa = belanja.length\n',
    '// Salah: sisa dikurangi satu lagi, padahal pop sudah mengeluarkan kopi.\nlet belanja = ["beras", "gula"]\nbelanja.push("kopi")\nlet terakhir = belanja.pop()\nlet sisa = belanja.length - 1\n',
  ],
  adegan: {
    pesan:
      'Keranjang belanja di pasar. Push menambah barang, pop mengeluarkannya, dan papan menulis sisanya.',
    bawaan: 2,
    makhluk: [
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'terakhir' },
      { jenis: 'apel', jumlah: 'sisa', baris: 2 },
    ],
    variabelAngka: 'sisa',
    gerak: 'muncul',
  },
})

export const P6: MateriKonten = {
  kode: 'P6',
  tingkatan: 1,
  urutan: 6,
  nama: 'Array dasar',
  tujuan:
    'Menyimpan banyak nilai sekaligus dan mengubahnya dengan push, pop, shift, unshift.',
  tahap: [
    'Membuat array & membaca isinya',
    'Menghitung panjang & memakai indeks',
    'Mengubah isi array',
    'Menambah di belakang (push)',
    'Mengambil dari belakang (pop)',
    'Bekerja di depan (unshift & shift)',
    'Mencari isi (indexOf & includes)',
    'Menggabung & array bersarang',
  ],
  level,
}

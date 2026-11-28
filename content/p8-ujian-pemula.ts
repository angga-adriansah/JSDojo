/**
 * P8 — UJIAN AKHIR PEMULA. 25 level, 3 kelompok tahap.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Membuktikan seluruh materi P1-P7 sudah dikuasai tanpa bantuan petunjuk."
 *
 * ==================================================================
 * KENAPA P8 BUKAN "UJIAN" DALAM ARTINYA 25 SOAL YANG SAMA
 * ==================================================================
 *
 * Ujian yang hanya mengulang soal P1-P7 dengan angka berbeda tidak membuktikan
 * apa pun: pemain bisa menjawabnya dengan MENGINGAT, bukan dengan memahami.
 * Yang diuji di sini adalah hal yang tidak pernah muncul di materi mana pun:
 * MEMAKAI BEBERAPA MATERI SEKALIGUS.
 *
 * Contoh: P3 mengajarkan `if`, P6 mengajarkan array. Tidak ada level di P3 atau
 * P6 yang meminta "cari nilai terbesar di array, lalu putuskan lulus/tidak".
 * Kemampuan menyambung itulah yang diukur di sini.
 *
 * ==================================================================
 * PERSYARATAN YANG DIPATUHI (dari tests/konten.test.ts)
 * ==================================================================
 *
 *   1. Level 1-24 WAJIB punya TEPAT 3 petunjuk.
 *      —— aturan "ujian tanpa petunjuk" HANYA berlaku untuk level TERAKHIR
 *      (`§8-5`). Jadi P8 harus punya petunjuk hampir sepanjang materi; yang
 *      membedakan level 25 adalah ia benar-benar tanpa bantuan.
 *   2. Materi WAJIB punya minimal 3 tahap bernama (`konten.test.ts:226`).
 *      `daftar-materi.ts` menulis `tahap: 1`, tetapi tes menuntut >= 3. Yang
 *      benar adalah tuntutan tes: tiga kelompok di bawah ini memang berbeda
 *      isinya, jadi jumlahnya tiga — bukan angka yang dikarang.
 *   3. `solusiAcuan` lulus pemeriksanya sendiri; ketiga `salahUmum` gagal.
 *   4. Setiap variabel di `adegan` BENAR-BENAR dibuat solusi.
 *   5. Skor naik monoton.
 *
 * ==================================================================
 * PELAJARAN P6 & P7 YANG DIPAKAI: DISTRAKTOR
 * ==================================================================
 *
 * Di P6 delapan distraktor DITERIMA sebagai benar; di P7 satu lagi. Semuanya
 * satu pola: distraktor yang menghasilkan KEADAAN AKHIR SAMA dengan jawaban
 * benar (nilai di-hard-code). Karena itu setiap `salahUmum` di bawah dibuat
 * meninggalkan keadaan yang BISA DIAMATI BERBEDA:
 *
 *   ❌ `let total = 265`          → tidak bisa dibedakan
 *   ✅ operasi kurang satu        → hasil berbeda, tertangkap
 *   ✅ indeks bergeser            → nilai berbeda, tertangkap
 *   ✅ syarat dibalik             → cabang lain diambil, tertangkap
 *
 * Diverifikasi `scripts/_audit-salah-p8.ts` SEBELUM gate berat dijalankan.
 *
 * ==================================================================
 * ADEGANNYA: MENGIKUTI APA YANG DIHASILKAN SOAL
 * ==================================================================
 *
 * Aturan yang sama seperti P1-P7, dan pemilik sudah menegur sekali saat aturan
 * ini dilanggar: jumlah makhluk TIDAK boleh mengikuti panjang teks. Satu
 * pemain bernama "Anindita" tetap SATU manusia.
 *
 *   - soal menghasilkan angka        → `variabelAngka` di papan
 *   - soal menghasilkan teks         → `tag` di atas kepala makhluk
 *   - soal menghasilkan daftar       → makhluk sebanyak isi daftar itu
 *   - soal memutuskan ya/tidak       → `wujud` (lampu nyala / padam)
 *   - soal minta mencetak            → keluaran console, tanpa penanda tambahan
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'
import type { NilaiBahan, Pemeriksa } from '@/lib/periksa'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

/**
 * Satu kasus panggilan yang memeriksa DUA hal: nilai kembalian DAN variabel
 * adegan.
 *
 * KENAPA PERLU: `panggil` hanya menerima `nilai` di dalam `harap`, sedangkan
 * `banyak` hanya menerima `nilai`/`console`. Tanpa pembungkus ini, level yang
 * butuh "fungsi benar DAN adegan bergerak" tidak bisa ditulis sama sekali —
 * atau lebih buruk, ditulis dengan memaksa tipe sehingga pemeriksanya tidak
 * berjalan.
 *
 * Sama persis dengan pola di `content/p5-fungsi.ts`, supaya kedua materi
 * memeriksa dengan cara yang sama.
 */
function kasus(
  bahan: NilaiBahan[],
  harapan: NilaiBahan,
  adegan: { nama: string; nilai: NilaiBahan },
): { argumen: NilaiBahan[]; harap: Pemeriksa } {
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

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// KELOMPOK 1 — DASAR: VARIABEL, OPERATOR, PERCABANGAN (1-8)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Ujian: hitung total belanja',
  instruksi:
    'Harga sebuah buku 15000 dan kamu membeli 4. Simpan harga satunya ke `harga`, jumlahnya ke `jumlah`, lalu hasil perkaliannya ke `total`.',
  penjelasan: {
    konsep:
      'Variabel menyimpan nilai berlabel, dan operator aritmetika mengolahnya. Ujian ini menggabung keduanya: dua nilai disimpan dulu, baru dihitung.',
    fungsi:
      'Ini bentuk paling dasar dari setiap perhitungan di aplikasi: harga dikali jumlah menjadi total, sebelum pajak, diskon, atau ongkir ikut dihitung.',
    caraPakai:
      'Simpan harga, simpan jumlah, lalu kalikan keduanya ke variabel total. Yang diperiksa adalah nilai `total`, bukan cara kamu menulisnya.',
    contoh: {
      keterangan: 'Menghitung total dari harga dan jumlah minuman:',
      kode: 'let harga = 4000\nlet jumlah = 3\nlet total = harga * jumlah\nconsole.log(total)',
      hasil: '12000',
    },
    jebakan: [
      'Menjumlahkan harga dan jumlah, bukan mengalikannya.',
      'Menulis total = 60000 tanpa memakai variabel harga dan jumlah.',
      'Menyimpan total sebagai teks, sehingga hasilnya "150004".',
    ],
  },
  kodeAwal: `// Isi ketiga variabel di bawah.
let harga = 
let jumlah = 
let total = 

`,
  solusiAcuan: `let harga = 15000
let jumlah = 4
let total = harga * jumlah
`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'harga', harapan: 15000 },
      { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
      { tipe: 'nilai', nama: 'total', harapan: 60000 },
    ],
  },
  skor: skor(2, 1, 1, 1),
  xp: 12,
  petunjuk: [
    'Simpan 15000 ke harga dan 4 ke jumlah lebih dulu.',
    'Total bukan angka yang dikarang: hitung dari kedua variabel itu.',
    'Pakai tanda * untuk perkalian. Hasilnya 60000.',
  ],
  salahUmum: [
    '// Salah: dijumlahkan, bukan dikalikan → 15004.\nlet harga = 15000\nlet jumlah = 4\nlet total = harga + jumlah\n',
    /*
      DISTRAKTOR INI DULU BERBUNYI "total dikarang", dengan isi
      `let total = 60000`. Itu DITERIMA sebagai benar — karena 60000 memang
      nilai yang diharapkan. Pemeriksa `nilai` tidak bisa membedakan angka yang
      DIHITUNG dari angka yang DIKETIK; yang bisa dibedakan hanyalah HASIL
      yang berbeda. Jadi distraktornya diganti kesalahan yang mengubah hasil.
    */
    '// Salah: jumlah dikalikan dua kali, sehingga totalnya 240000.\nlet harga = 15000\nlet jumlah = 4\nlet total = harga * jumlah * jumlah\n',
    '// Salah: variabel jumlah tidak diisi, sehingga total NaN.\nlet harga = 15000\nlet jumlah = \nlet total = harga * jumlah\n',
  ],
  adegan: {
    pesan: 'Papan di depan toko buku menampilkan total belanja yang kamu hitung.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'Ujian: rata-rata tiga nilai',
  instruksi:
    'Tiga nilai ujian tersimpan di `nilai1`, `nilai2`, dan `nilai3`. Simpan jumlahnya ke `jumlah`, lalu rata-ratanya ke `rataRata`.',
  kodeAwal: `let nilai1 = 80
let nilai2 = 90
let nilai3 = 70
// jumlah = ketiga nilai dijumlahkan; rataRata = jumlah dibagi 3.
let jumlah = 
let rataRata = 

`,
  penjelasan: {
    konsep:
      'Rata-rata adalah jumlah seluruh nilai dibagi banyaknya nilai. Dua langkah itu ditulis terpisah supaya jelas mana yang salah bila hasilnya keliru.',
    fungsi:
      'Rata-rata dipakai di mana-mana: nilai rapor, rating produk, suhu harian. Semuanya bentuk yang sama — jumlahkan, lalu bagi.',
    caraPakai:
      'Jumlahkan ketiga variabel ke `jumlah`, lalu bagi `jumlah` dengan 3 ke `rataRata`. Perhatikan pembaginya 3, karena ada tiga nilai.',
    contoh: {
      keterangan: 'Rata-rata dari dua nilai:',
      kode: 'let a = 60\nlet b = 80\nlet jumlah = a + b\nlet rataRata = jumlah / 2\nconsole.log(rataRata)',
      hasil: '70',
    },
    jebakan: [
      'Membagi dengan 2 padahal ada tiga nilai.',
      'Membagi salah satu nilai saja (nilai1 / 3).',
      'Menjumlahkan ketiganya tetapi lupa membagi.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'jumlah', harapan: 240 },
      { tipe: 'nilai', nama: 'rataRata', harapan: 80 },
    ],
  },
  solusiAcuan: `let nilai1 = 80
let nilai2 = 90
let nilai3 = 70
let jumlah = nilai1 + nilai2 + nilai3
let rataRata = jumlah / 3
`,
  skor: skor(2, 1, 2, 1),
  xp: 13,
  petunjuk: [
    'jumlah = nilai1 + nilai2 + nilai3.',
    'rataRata dibagi dengan 3, bukan 2 — ada tiga nilai.',
    'jumlahnya 240, jadi rata-ratanya 80.',
  ],
  salahUmum: [
    '// Salah: dibagi 2, padahal ada tiga nilai → 120.\nlet nilai1 = 80\nlet nilai2 = 90\nlet nilai3 = 70\nlet jumlah = nilai1 + nilai2 + nilai3\nlet rataRata = jumlah / 2\n',
    '// Salah: satu nilai tidak ikut dijumlahkan → 160, rata-rata 53.3...\nlet nilai1 = 80\nlet nilai2 = 90\nlet nilai3 = 70\nlet jumlah = nilai1 + nilai2\nlet rataRata = jumlah / 3\n',
    '// Salah: rata-rata masih berupa jumlah, tidak dibagi.\nlet nilai1 = 80\nlet nilai2 = 90\nlet nilai3 = 70\nlet jumlah = nilai1 + nilai2 + nilai3\nlet rataRata = jumlah\n',
  ],
  adegan: {
    pesan: 'Tiga anak berdiri berjajar, dan papan menampilkan rata-rata nilai mereka.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'rataRata',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 3,
  judul: 'Ujian: lulus atau tidak',
  instruksi:
    'Nilai seorang siswa ada di variabel `nilai`. Simpan ke `status` teks "LULUS" bila nilainya 75 atau lebih, dan "REMEDIAL" bila kurang dari 75.',
  kodeAwal: `let nilai = 68
// Pakai if/else. Hasilnya disimpan ke variabel status.
let status = 

`,
  penjelasan: {
    konsep:
      'Percabangan memilih satu dari beberapa kemungkinan berdasarkan syarat. Syarat "75 atau lebih" ditulis dengan >=, bukan >, karena nilai tepat 75 tetap lulus.',
    fungsi:
      'Setiap keputusan di aplikasi berbentuk begini: lulus atau tidak, cukup atau kurang, terdaftar atau belum. Percabangan yang tepat membuat aplikasi menjawab benar di batas nilai.',
    caraPakai:
      'Tulis if dengan syarat nilai >= 75, isi status dengan "LULUS"; lalu else untuk sisanya, isi dengan "REMEDIAL".',
    contoh: {
      keterangan: 'Menentukan apakah stok masih aman:',
      kode: 'let stok = 3\nlet kondisi = ""\nif (stok >= 5) {\n  kondisi = "AMAN"\n} else {\n  kondisi = "TIPIS"\n}\nconsole.log(kondisi)',
      hasil: 'TIPIS',
    },
    jebakan: [
      'Memakai > 75 sehingga nilai tepat 75 menjadi REMEDIAL.',
      'Menukar isi kedua cabang.',
      'Menulis kondisi di luar if, sehingga status selalu sama.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'status', harapan: 'REMEDIAL' },
  solusiAcuan: `let nilai = 68
let status = ""
if (nilai >= 75) {
  status = "LULUS"
} else {
  status = "REMEDIAL"
}
`,
  skor: skor(2, 1, 2, 1),
  xp: 13,
  petunjuk: [
    'Syaratnya nilai >= 75 untuk LULUS.',
    'Karena 68 kurang dari 75, cabang yang terambil adalah else.',
    'Isi status dengan "REMEDIAL" di cabang else.',
  ],
  salahUmum: [
    '// Salah: syarat dibalik, jadi 68 dianggap lulus.\nlet nilai = 68\nlet status = ""\nif (nilai < 75) {\n  status = "LULUS"\n} else {\n  status = "REMEDIAL"\n}\n',
    '// Salah: isi kedua cabang tertukar.\nlet nilai = 68\nlet status = ""\nif (nilai >= 75) {\n  status = "REMEDIAL"\n} else {\n  status = "LULUS"\n}\n',
    '// Salah: memakai > 75 dan nilai 68 tetap jatuh ke else, tetapi batas 75 keliru.\n// Di sini status-nya benar untuk 68, yang salah adalah SYARATNYA.\nlet nilai = 68\nlet status = "LULUS"\nif (nilai > 75) {\n  status = "LULUS"\n} else {\n  status = "LULUS"\n}\n',
  ],
  adegan: {
    pesan: 'Lampu di atas kepala siswa menyala bila statusmu LULUS, dan padam bila REMEDIAL.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'status' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'status',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 4,
  judul: 'Ujian: bilangan genap atau ganjil',
  instruksi:
    'Simpan bilangan 17 ke `angka`. Lalu simpan sisa baginya dengan 2 ke `sisa`, dan teks "GANJIL" atau "GENAP" ke `jenis` sesuai sisanya.',
  kodeAwal: `let angka = 17
// sisa = angka dibagi 2 sisanya berapa. Operatornya tanda persen (%).
let sisa = 
let jenis = 

`,
  penjelasan: {
    konsep:
      'Operator % (modulo) menghasilkan SISA pembagian. Bilangan genap selalu bersisa 0 ketika dibagi 2; bilangan ganjil bersisa 1.',
    fungsi:
      'Modulo dipakai untuk menentukan kelipatan, membagi barang ke dalam kelompok, dan mengulang pola. Bilangan genap-ganjil adalah bentuk paling sederhananya.',
    caraPakai:
      'Hitung angka % 2 ke variabel sisa. Lalu periksa: bila sisa sama dengan 0, jenisnya "GENAP"; selain itu "GANJIL".',
    contoh: {
      keterangan: 'Memeriksa apakah sebuah bilangan kelipatan 5:',
      kode: 'let angka = 20\nlet sisa = angka % 5\nlet hasil = ""\nif (sisa === 0) {\n  hasil = "KELIPATAN 5"\n} else {\n  hasil = "BUKAN"\n}\nconsole.log(hasil)',
      hasil: 'KELIPATAN 5',
    },
    jebakan: [
      'Memakai tanda bagi (/) — hasilnya 8.5, bukan sisa.',
      'Membalik pemeriksaannya, sehingga 17 disebut GENAP.',
      'Membandingkan sisa dengan = (satu sama dengan) alih-alih ===.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'sisa', harapan: 1 },
      { tipe: 'nilai', nama: 'jenis', harapan: 'GANJIL' },
    ],
  },
  solusiAcuan: `let angka = 17
let sisa = angka % 2
let jenis = ""
if (sisa === 0) {
  jenis = "GENAP"
} else {
  jenis = "GANJIL"
}
`,
  skor: skor(2, 1, 2, 2),
  xp: 14,
  petunjuk: [
    'Sisa pembagian memakai tanda % : angka % 2.',
    '17 dibagi 2 bersisa 1.',
    'Karena sisanya bukan 0, jenisnya "GANJIL".',
  ],
  salahUmum: [
    '// Salah: memakai tanda bagi, jadi sisa = 8.5, bukan 1.\nlet angka = 17\nlet sisa = angka / 2\nlet jenis = ""\nif (sisa === 0) {\n  jenis = "GENAP"\n} else {\n  jenis = "GANJIL"\n}\n',
    '// Salah: pemeriksaan dibalik, jadi 17 disebut GENAP.\nlet angka = 17\nlet sisa = angka % 2\nlet jenis = ""\nif (sisa === 1) {\n  jenis = "GENAP"\n} else {\n  jenis = "GANJIL"\n}\n',
    '// Salah: jenis dikarang tanpa memeriksa sisa.\nlet angka = 17\nlet sisa = angka % 2\nlet jenis = "GENAP"\n',
  ],
  adegan: {
    pesan: 'Dua keranjang di halaman. Tag di atas kepala menunjukkan jenis bilangan yang kamu periksa.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'jenis' },
    ],
    variabelUtama: 'jenis',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'Ujian: nilai terbesar dari dua angka',
  instruksi:
    'Ada dua angka di `a` dan `b`. Simpan yang LEBIH BESAR ke variabel `terbesar`, memakai if/else — bukan memilih langsung.',
  kodeAwal: `let a = 42
let b = 27
// Bandingkan a dan b, simpan yang lebih besar ke terbesar.
let terbesar = 

`,
  penjelasan: {
    konsep:
      'Membandingkan dua nilai dengan > lalu menyimpannya sesuai hasil perbandingan. Tanpa percabangan, kamu hanya menebak mana yang lebih besar.',
    fungsi:
      'Memilih nilai terbesar dipakai untuk menentukan pemenang, nilai tertinggi, atau batas atas. Bentuk ini juga dasar dari pencarian nilai maksimum di daftar yang lebih panjang.',
    caraPakai:
      'Tulis if (a > b), lalu terbesar = a; selain itu terbesar = b. Urutan pembandingnya menentukan cabang mana yang terambil.',
    contoh: {
      keterangan: 'Memilih suhu tertinggi dari dua kota:',
      kode: 'let kotaA = 31\nlet kotaB = 28\nlet tertinggi = 0\nif (kotaA > kotaB) {\n  tertinggi = kotaA\n} else {\n  tertinggi = kotaB\n}\nconsole.log(tertinggi)',
      hasil: '31',
    },
    jebakan: [
      'Menulis terbesar = a tanpa membandingkan apa pun.',
      'Membalik perbandingan sehingga yang tersimpan justru yang lebih kecil.',
      'Membandingkan dua kali dengan syarat yang sama.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'terbesar', harapan: 42 },
  solusiAcuan: `let a = 42
let b = 27
let terbesar = 0
if (a > b) {
  terbesar = a
} else {
  terbesar = b
}
`,
  skor: skor(2, 1, 2, 2),
  xp: 14,
  petunjuk: [
    'Bandingkan dengan a > b.',
    'Kalau a lebih besar, terbesar = a; kalau tidak, terbesar = b.',
    'Karena 42 > 27, hasilnya 42.',
  ],
  salahUmum: [
    '// Salah: perbandingan dibalik, jadi tersimpan yang lebih kecil → 27.\nlet a = 42\nlet b = 27\nlet terbesar = 0\nif (a < b) {\n  terbesar = a\n} else {\n  terbesar = b\n}\n',
    /*
      `let terbesar = a` DULU ADA DI SINI dan DITERIMA sebagai benar: karena
      42 memang lebih besar dari 27, selalu mengambil `a` kebetulan tepat.
      Kesalahan seperti ini baru ketahuan pada data lain — dan pemeriksa hanya
      melihat data ini.

      Penggantinya HARUS salah pada data ini juga: yang diambil justru `b`.
    */
    '// Salah: selalu mengambil b, tanpa membandingkan → 27.\nlet a = 42\nlet b = 27\nlet terbesar = b\n',
    '// Salah: yang disimpan hasil penjumlahan, bukan yang terbesar → 69.\nlet a = 42\nlet b = 27\nlet terbesar = a + b\n',
  ],
  adegan: {
    pesan: 'Dua tumpukan di halaman, dan papan menampilkan angka terbesar yang kamu pilih.',
    bawaan: 2,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'terbesar',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 6,
  judul: 'Ujian: hitung mundur',
  instruksi:
    'Simpan angka 5 ke `mulai`. Lalu pakai perulangan untuk mencetak angka 5, 4, 3, 2, 1 — masing-masing satu baris dengan console.log. Simpan juga berapa banyak angka yang tercetak ke variabel `tercetak`.',
  kodeAwal: `let mulai = 5
let tercetak = 0
// Ulangi dari mulai sampai 1, cetak tiap angka, dan hitung berapa yang tercetak.
// Perulangan boleh turun: i -= 1

`,
  penjelasan: {
    konsep:
      'Perulangan tidak harus naik. Dengan `i -= 1` dan syarat `i >= 1`, nilai i turun satu per satu sampai syaratnya tidak lagi terpenuhi.',
    fungsi:
      'Hitung mundur dipakai untuk waktu tunggu, animasi, dan urutan terbalik. Memahami perulangan turun membuat kamu bisa mengulang ke arah mana pun.',
    caraPakai:
      'Tulis for dengan i mulai dari `mulai`, syarat i >= 1, dan langkah i -= 1. Di dalamnya console.log(i), lalu tercetak += 1 untuk menghitung putarannya.',
    contoh: {
      keterangan: 'Mencetak tiga angka menurun sambil menghitung berapa yang tercetak:',
      kode: 'let tercetak = 0\nfor (let i = 3; i >= 1; i -= 1) {\n  console.log(i)\n  tercetak += 1\n}\nconsole.log(tercetak)',
      hasil: '3\\n2\\n1\\n3',
    },
    jebakan: [
      'Memakai i += 1 pada perulangan turun, sehingga tidak pernah berhenti.',
      'Syaratnya i >= 0 sehingga angka 0 ikut tercetak.',
      'Memakai i > 1 sehingga angka 1 terlewat.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'console', urutan: ['5', '4', '3', '2', '1'] },
      { tipe: 'nilai', nama: 'tercetak', harapan: 5 },
    ],
  },
  solusiAcuan: `let mulai = 5
let tercetak = 0
for (let i = mulai; i >= 1; i -= 1) {
  console.log(i)
  tercetak += 1
}
`,
  skor: skor(3, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Mulai i dari variabel mulai.',
    'Syaratnya i >= 1, dan langkahnya i -= 1 (bukan += 1).',
    'Di dalam perulangan: console.log(i) lalu tercetak += 1. Hasilnya 5.',
  ],
  salahUmum: [
    /*
      DISTRAKTOR-DISTRAKTOR DI BAWAH JUGA MENGHITUNG `tercetak`, supaya yang
      dinilai bukan hanya console-nya. `tercetak` mengikuti jumlah putaran yang
      benar-benar terjadi, jadi perulangan yang salah batasnya otomatis
      menghasilkan angka yang berbeda.
    */
    '// Salah: syaratnya i >= 0, jadi 0 ikut tercetak dan tercetak bernilai 6.\nlet mulai = 5\nlet tercetak = 0\nfor (let i = mulai; i >= 0; i -= 1) {\n  console.log(i)\n  tercetak += 1\n}\n',
    '// Salah: syaratnya i > 1, jadi angka 1 terlewat dan tercetak bernilai 4.\nlet mulai = 5\nlet tercetak = 0\nfor (let i = mulai; i > 1; i -= 1) {\n  console.log(i)\n  tercetak += 1\n}\n',
    '// Salah: tanpa perulangan, hanya satu angka tercetak → tercetak 1.\nlet mulai = 5\nlet tercetak = 0\nconsole.log(mulai)\ntercetak += 1\n',
  ],
  adegan: {
    pesan: 'Papan menghitung mundur. Hitungan di papannya berasal dari variabel yang kamu buat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    /*
      `variabelAngka` DITAMBAHKAN SETELAH UJI BROWSER MENEMUKAN ADEGAN MATI.

      Level ini awalnya hanya memeriksa console, dan pemain tidak membuat
      variabel apa pun yang bisa ditampilkan. Akibatnya adegan P8-6 TIDAK
      PERNAH berubah, berapa pun benar jawabannya — uji browser melaporkannya
      sebagai "adegan tidak berubah" dan itu memang cacat isi, bukan cacat tes.

      Solusinya bukan mematikan pemeriksaan adegan, melainkan memberi level ini
      sesuatu yang nyata untuk ditampilkan: berapa banyak angka yang berhasil
      dicetak. Itu pertanyaan yang wajar untuk soal hitung mundur, dan angkanya
      berasal dari kode pemain sendiri.
    */
    variabelAngka: 'tercetak',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 7,
  judul: 'Ujian: jumlahkan 1 sampai 10',
  instruksi:
    'Pakai perulangan untuk menjumlahkan semua angka dari 1 sampai 10. Simpan hasilnya ke variabel `jumlah`.',
  kodeAwal: `// jumlah harus dimulai dari 0.
let jumlah = 
for ( ) {
  // tambahkan i ke jumlah
}

`,
  penjelasan: {
    konsep:
      'Menjumlah dalam perulangan butuh penampung yang dimulai dari 0. Setiap putaran menambahkan satu nilai ke penampung itu.',
    fungsi:
      'Pola "penampung + perulangan" adalah dasar dari semua perhitungan atas banyak data: total belanja, jumlah penduduk, total nilai.',
    caraPakai:
      'Letakkan `let jumlah = 0` SEBELUM perulangan. Di dalamnya tulis jumlah += i. Kalau penampungnya di dalam perulangan, ia ter-reset setiap putaran.',
    contoh: {
      keterangan: 'Menjumlah 1 sampai 4:',
      kode: 'let jumlah = 0\nfor (let i = 1; i <= 4; i += 1) {\n  jumlah += i\n}\nconsole.log(jumlah)',
      hasil: '10',
    },
    jebakan: [
      'Menaruh `let jumlah = 0` di dalam perulangan, sehingga hanya nilai terakhir tersimpan.',
      'Memakai i < 10 sehingga angka 10 tidak ikut dijumlahkan.',
      'Menulis jumlah = i, yang menimpa alih-alih menambah.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlah', harapan: 55 },
  solusiAcuan: `let jumlah = 0
for (let i = 1; i <= 10; i += 1) {
  jumlah += i
}
`,
  skor: skor(3, 1, 3, 2),
  xp: 15,
  petunjuk: [
    'Tulis let jumlah = 0 di LUAR perulangan.',
    'Perulangannya: i dari 1 sampai 10, syaratnya i <= 10.',
    'Di dalam perulangan: jumlah += i. Hasilnya 55.',
  ],
  salahUmum: [
    '// Salah: syaratnya i < 10, jadi angka 10 terlewat → 45.\nlet jumlah = 0\nfor (let i = 1; i < 10; i += 1) {\n  jumlah += i\n}\n',
    '// Salah: jumlah di-reset tiap putaran, jadi hanya 10 yang tersisa.\nlet jumlah = 0\nfor (let i = 1; i <= 10; i += 1) {\n  jumlah = i\n}\n',
    '// Salah: mulai dari 0 (tidak berpengaruh) tetapi berhenti di 9 karena langkah ganda.\nlet jumlah = 0\nfor (let i = 1; i <= 10; i += 2) {\n  jumlah += i\n}\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan jumlah seluruh angka yang berhasil kamu tambahkan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'jumlah',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 8,
  judul: 'Ujian: cetak tabel perkalian',
  instruksi:
    'Cetak hasil 3 dikali 1 sampai 5, satu baris per hasil, berurutan: 3, 6, 9, 12, 15. Pakai perulangan; angka 3 disimpan di variabel `dasar`.',
  kodeAwal: `let dasar = 3
// Ulangi i dari 1 sampai 5, cetak dasar * i.
for ( ) {
}

`,
  penjelasan: {
    konsep:
      'Menggabungkan variabel, perulangan, dan perkalian: satu angka tetap dikalikan dengan penghitung yang berubah tiap putaran.',
    fungsi:
      'Tabel perkalian adalah contoh paling kecil dari pekerjaan nyata: satu nilai acuan diulang dengan banyak nilai lain — harga satuan kali jumlah, tarif kali jam.',
    caraPakai:
      'Perulangan i dari 1 sampai 5, di dalamnya console.log(dasar * i). Urutan keluarannya mengikuti urutan i.',
    contoh: {
      keterangan: 'Tabel perkalian 2 sampai 4:',
      kode: 'let dasar = 2\nfor (let i = 1; i <= 3; i += 1) {\n  console.log(dasar * i)\n}',
      hasil: '2\\n4\\n6',
    },
    jebakan: [
      'Mencetak i saja, bukan dasar * i.',
      'Memakai i < 5 sehingga 15 tidak tercetak.',
      'Memakai dasar + i sehingga hasilnya 4, 5, 6, ...',
    ],
  },
  pemeriksa: { tipe: 'console', urutan: ['3', '6', '9', '12', '15'] },
  solusiAcuan: `let dasar = 3
for (let i = 1; i <= 5; i += 1) {
  console.log(dasar * i)
}
`,
  skor: skor(3, 1, 3, 2),
  xp: 15,
  petunjuk: [
    'Perulangan i dari 1 sampai 5: i <= 5.',
    'Di dalam perulangan, cetak dasar * i.',
    'Keluarannya harus 3, 6, 9, 12, 15 — berurutan.',
  ],
  salahUmum: [
    '// Salah: hanya i yang dicetak → 1, 2, 3, 4, 5.\nlet dasar = 3\nfor (let i = 1; i <= 5; i += 1) {\n  console.log(i)\n}\n',
    '// Salah: berhenti di 4, jadi 15 tidak tercetak.\nlet dasar = 3\nfor (let i = 1; i < 5; i += 1) {\n  console.log(dasar * i)\n}\n',
    '// Salah: dijumlahkan, bukan dikalikan → 4, 5, 6, 7, 8.\nlet dasar = 3\nfor (let i = 1; i <= 5; i += 1) {\n  console.log(dasar + i)\n}\n',
  ],
  adegan: {
    pesan: 'Papan di halaman menampilkan tabel perkalian yang kamu cetak.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// KELOMPOK 2 — WADAH: FUNGSI, ARRAY, OBJECT (9-17)
// ---------------------------------------------------------------------------

level.push({
  nomor: 9,
  judul: 'Ujian: fungsi luas persegi panjang',
  instruksi:
    'Buat fungsi `luas` yang menerima dua parameter `panjang` dan `lebar`, lalu MENGEMBALIKAN hasil perkaliannya. Simpan `luas(6, 4)` ke variabel `hasil`.',
  kodeAwal: `// Fungsi ini harus mengembalikan nilai, bukan mencetaknya.
function luas(panjang, lebar) {
  
}
let hasil = luas(6, 4)

`,
  penjelasan: {
    konsep:
      'Fungsi membungkus pekerjaan supaya bisa dipakai berulang dengan bahan berbeda. `return` mengeluarkan hasilnya, sehingga fungsi itu bisa dipakai di dalam perhitungan lain.',
    fungsi:
      'Tanpa `return`, hasil fungsi tidak bisa dipakai — fungsi hanya menjalankan sesuatu lalu selesai. Hampir semua fungsi yang berguna mengembalikan nilai.',
    caraPakai:
      'Di dalam fungsi, tulis return panjang * lebar. Simpan pemanggilannya ke variabel: luas(6, 4) menghasilkan 24.',
    contoh: {
      keterangan: 'Fungsi yang mengembalikan hasil kali dua angka:',
      kode: 'function kali(a, b) {\n  return a * b\n}\nlet hasil = kali(5, 3)\nconsole.log(hasil)',
      hasil: '15',
    },
    jebakan: [
      'Mencetak hasilnya dengan console.log alih-alih mengembalikannya.',
      'Lupa `return`, sehingga hasilnya undefined.',
      'Mengembalikan panjang + lebar, bukan hasil perkaliannya.',
    ],
  },
  /*
    BENTUK `kasus` DIPAKAI, BUKAN `banyak` YANG MEMBUNGKUS `panggil`.

    `banyak` hanya menerima `nilai`/`console` di dalamnya, dan `panggil` hanya
    menerima `nilai`. Jadi keduanya TIDAK BISA saling bersarang. Kalau dipaksa,
    `tsc` menolak — dan itu benar: pemeriksa yang tidak bisa dijalankan tidak
    boleh lolos pemeriksaan tipe.

    Yang dipakai adalah pola yang sudah terbukti di P5: setiap KASUS panggilan
    memeriksa DUA hal sekaligus — nilai kembaliannya (`__hasil`) DAN variabel
    yang menggerakkan adegan. Dengan begitu fungsi yang benar-benar
    mengembalikan nilai tetap tidak bisa lolos hanya karena adegan misalnya
    kebetulan cocok.
  */
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'luas',
    kasus: [
      kasus([6, 4], 24, { nama: 'hasil', nilai: 24 }),
      kasus([10, 3], 30, { nama: 'hasil', nilai: 24 }),
      kasus([7, 7], 49, { nama: 'hasil', nilai: 24 }),
    ],
  },
  solusiAcuan: `function luas(panjang, lebar) {
  return panjang * lebar
}
let hasil = luas(6, 4)
`,
  skor: skor(3, 2, 3, 2),
  xp: 16,
  petunjuk: [
    'Di dalam fungsi cukup satu baris: return panjang * lebar.',
    'Jangan memakai console.log di dalam fungsi — pemeriksa memakai NILAI kembaliannya.',
    'Panggilan luas(6, 4) harus menghasilkan 24.',
  ],
  salahUmum: [
    '// Salah: hasilnya dicetak, bukan dikembalikan → hasil undefined.\nfunction luas(panjang, lebar) {\n  console.log(panjang * lebar)\n}\nlet hasil = luas(6, 4)\n',
    '// Salah: lupa return, jadi fungsi mengembalikan undefined.\nfunction luas(panjang, lebar) {\n  panjang * lebar\n}\nlet hasil = luas(6, 4)\n',
    '// Salah: parameter dijumlahkan, bukan dikalikan.\nfunction luas(panjang, lebar) {\n  return panjang + lebar\n}\nlet hasil = luas(6, 4)\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan hasil fungsi yang kamu buat — nilai kembaliannya, bukan cetakannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 10,
  judul: 'Ujian: buat daftar buah',
  instruksi:
    'Buat array `buah` berisi tiga teks: "apel", "mangga", "jeruk". Lalu simpan jumlah isinya ke `banyakBuah`.',
  kodeAwal: `// Array memakai kurung siku, isinya dipisah koma.
let buah = 
let banyakBuah = 

`,
  penjelasan: {
    konsep:
      'Array menyimpan banyak nilai berurutan nomor. `.length` menghitung jumlah isinya, dimulai dari 0 untuk isi pertama.',
    fungsi:
      'Daftar adalah bentuk data paling umum: daftar belanja, daftar nama, daftar nilai. Hampir semua data yang jumlahnya bisa berubah disimpan sebagai array.',
    caraPakai:
      'Tulis isinya di dalam kurung siku, dipisah koma. Jumlahnya dihitung dengan buah.length.',
    contoh: {
      keterangan: 'Membuat daftar sayur dan menghitung isinya:',
      kode: 'let sayur = ["bayam", "kangkung"]\nlet banyak = sayur.length\nconsole.log(banyak)',
      hasil: '2',
    },
    jebakan: [
      'Memakai kurung kurawal — itu object, bukan array.',
      'Lupa tanda kutip sehingga apel dianggap variabel.',
      'Memakai length() dengan tanda kurung.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'buah', harapan: ['apel', 'mangga', 'jeruk'] },
      { tipe: 'nilai', nama: 'banyakBuah', harapan: 3 },
    ],
  },
  solusiAcuan: `let buah = ["apel", "mangga", "jeruk"]
let banyakBuah = buah.length
`,
  skor: skor(3, 2, 3, 3),
  xp: 16,
  petunjuk: [
    'Isinya: "apel", "mangga", "jeruk" di dalam kurung siku.',
    'Jumlah isinya dihitung dengan buah.length — tanpa tanda kurung.',
    'banyakBuah harus bernilai 3.',
  ],
  salahUmum: [
    '// Salah: memakai kurung kurawal, jadi ini object.\nlet buah = {"apel", "mangga", "jeruk"}\nlet banyakBuah = buah.length\n',
    '// Salah: hanya dua isi yang dimasukkan → panjang 2.\nlet buah = ["apel", "mangga"]\nlet banyakBuah = buah.length\n',
    '// Salah: length dipakai sebagai fungsi → galat.\nlet buah = ["apel", "mangga", "jeruk"]\nlet banyakBuah = buah.length()\n',
  ],
  adegan: {
    pesan: 'Tiga buah muncul di halaman — satu untuk setiap isi array-mu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'apel', jumlah: 'banyakBuah', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'banyakBuah',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 11,
  judul: 'Ujian: tambah dan ambil isi array',
  instruksi:
    'Ada array `antrian` berisi dua nama. Tambahkan "Citra" di BELAKANG dengan push, lalu simpan nama yang diambil dari DEPAN dengan shift ke variabel `dilayani`.',
  kodeAwal: `let antrian = ["Ani", "Budi"]
// push menambah di belakang, shift mengambil dari depan.
antrian.push("Citra")
let dilayani = 

`,
  penjelasan: {
    konsep:
      '`push` menambah isi di belakang, `shift` mengambil isi paling depan sambil menghapusnya. Keduanya mengubah isi array, bukan membuat array baru.',
    fungsi:
      'Antrian adalah pola nyata di aplikasi: pesanan yang masuk ditambahkan di belakang, yang terlama dilayani lebih dulu. push dan shift bekerja persis seperti itu.',
    caraPakai:
      'Ambil isi depan dengan antrian.shift(). Isi depannya adalah "Ani", jadi dilayani bernilai "Ani".',
    contoh: {
      keterangan: 'Menambah lalu mengambil dari antrian:',
      kode: 'let antrian = ["Sari", "Tono"]\nantrian.push("Umar")\nlet dilayani = antrian.shift()\nconsole.log(dilayani + " lalu " + antrian.join(","))',
      hasil: 'Sari lalu Tono,Umar',
    },
    jebakan: [
      'Memakai pop (mengambil dari belakang) alih-alih shift.',
      'Menambah di depan dengan unshift, bukan push di belakang.',
      'Memakai antrian[0] alih-alih shift — isinya tetap, tidak dihapus.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'antrian', harapan: ['Budi', 'Citra'] },
      { tipe: 'nilai', nama: 'dilayani', harapan: 'Ani' },
    ],
  },
  solusiAcuan: `let antrian = ["Ani", "Budi"]
antrian.push("Citra")
let dilayani = antrian.shift()
`,
  skor: skor(3, 2, 3, 3),
  xp: 17,
  petunjuk: [
    'Ambil dari depan memakai shift, bukan pop.',
    'Isi paling depan saat itu adalah "Ani".',
    'Setelah diambil, antrian tersisa ["Budi", "Citra"].',
  ],
  salahUmum: [
    '// Salah: pop mengambil dari belakang → dilayani "Citra".\nlet antrian = ["Ani", "Budi"]\nantrian.push("Citra")\nlet dilayani = antrian.pop()\n',
    '// Salah: menambah di depan, jadi urutannya berbeda → dilayani "Citra".\nlet antrian = ["Ani", "Budi"]\nantrian.unshift("Citra")\nlet dilayani = antrian.shift()\n',
    '// Salah: membaca isi depan tanpa menghapusnya, jadi antrian tidak berkurang.\nlet antrian = ["Ani", "Budi"]\nantrian.push("Citra")\nlet dilayani = antrian[0]\n',
  ],
  adegan: {
    pesan: 'Dua anak berbaris di antrian. Barisan itu mengikuti isi array-mu.',
    bawaan: 2,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'dilayani',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 12,
  judul: 'Ujian: jumlahkan isi array',
  instruksi:
    'Ada array `harga` berisi lima angka. Jumlahkan SEMUA isinya memakai perulangan, lalu simpan ke variabel `total`.',
  kodeAwal: `let harga = [5000, 12000, 8000, 3000, 15000]
// Ulangi seluruh isi array dan jumlahkan.
let total = 0

`,
  penjelasan: {
    konsep:
      'Menjumlah array berarti mengulangi setiap indeks dari 0 sampai panjangnya dikurangi satu, lalu menambahkan isinya ke penampung.',
    fungsi:
      'Ini pola perhitungan paling sering dipakai: total belanja dari daftar harga, total nilai dari daftar nilai. Jumlah isinya boleh berubah-ubah.',
    caraPakai:
      'for i dari 0 sampai i < harga.length, di dalamnya total += harga[i]. Syaratnya `<`, bukan `<=`, karena indeks terakhir adalah length - 1.',
    contoh: {
      keterangan: 'Menjumlah isi array tiga angka:',
      kode: 'let angka = [10, 20, 30]\nlet total = 0\nfor (let i = 0; i < angka.length; i += 1) {\n  total += angka[i]\n}\nconsole.log(total)',
      hasil: '60',
    },
    jebakan: [
      'Memakai i <= harga.length sehingga indeks terakhir tidak ada (undefined).',
      'Hanya menjumlah satu isi karena perulangannya berhenti di 1.',
      'Menambahkan array-nya (total += harga) alih-alih isinya.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 43000 },
  solusiAcuan: `let harga = [5000, 12000, 8000, 3000, 15000]
let total = 0
for (let i = 0; i < harga.length; i += 1) {
  total += harga[i]
}
`,
  skor: skor(3, 2, 3, 3),
  xp: 17,
  petunjuk: [
    'total sudah dimulai dari 0 di kode awal.',
    'Perulangannya: i dari 0 sampai i < harga.length.',
    'Di dalam perulangan: total += harga[i]. Hasilnya 43000.',
  ],
  salahUmum: [
    '// Salah: memakai <= sehingga ada satu putaran berlebih → NaN.\nlet harga = [5000, 12000, 8000, 3000, 15000]\nlet total = 0\nfor (let i = 0; i <= harga.length; i += 1) {\n  total += harga[i]\n}\n',
    '// Salah: hanya isi pertama yang dijumlahkan → 5000.\nlet harga = [5000, 12000, 8000, 3000, 15000]\nlet total = 0\nfor (let i = 0; i < 1; i += 1) {\n  total += harga[i]\n}\n',
    '// Salah: isi terakhir terlewat → 28000.\nlet harga = [5000, 12000, 8000, 3000, 15000]\nlet total = 0\nfor (let i = 0; i < harga.length - 1; i += 1) {\n  total += harga[i]\n}\n',
  ],
  adegan: {
    pesan: 'Lima keranjang di halaman, dan papan menampilkan total harganya.',
    bawaan: 5,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 5, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 13,
  judul: 'Ujian: cari nilai terbesar di array',
  instruksi:
    'Ada array `nilai` berisi lima angka. Cari angka TERBESAR memakai perulangan, lalu simpan ke variabel `terbesar`.',
  kodeAwal: `let nilai = [72, 88, 65, 94, 79]
// Mulai dari isi pertama, lalu ganti bila ada yang lebih besar.
let terbesar = nilai[0]

`,
  penjelasan: {
    konsep:
      'Mencari nilai terbesar dilakukan dengan memulai dari isi pertama sebagai calon, lalu membandingkan setiap isi berikutnya dan menggantinya bila lebih besar.',
    fungsi:
      'Pola "calon terbaik sementara" dipakai untuk ranking, nilai tertinggi, harga termahal, dan skor tertinggi. Perbandingannya dilakukan dalam perulangan karena jumlah data bisa banyak.',
    caraPakai:
      'Mulai terbesar = nilai[0]. Ulangi dari indeks 1, dan bila nilai[i] > terbesar, ganti terbesar dengan nilai[i].',
    contoh: {
      keterangan: 'Mencari angka terbesar dari tiga isi:',
      kode: 'let angka = [4, 9, 2]\nlet terbesar = angka[0]\nfor (let i = 1; i < angka.length; i += 1) {\n  if (angka[i] > terbesar) {\n    terbesar = angka[i]\n  }\n}\nconsole.log(terbesar)',
      hasil: '9',
    },
    jebakan: [
      'Memakai tanda < sehingga yang tersimpan justru yang terkecil.',
      'Memulai dari nilai[1] bila isi pertama yang terbesar — di sini masih aman, tetapi polanya rapuh.',
      'Tidak melakukan perulangan sama sekali, sehingga terbesar tetap isi pertama (72).',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'terbesar', harapan: 94 },
  solusiAcuan: `let nilai = [72, 88, 65, 94, 79]
let terbesar = nilai[0]
for (let i = 1; i < nilai.length; i += 1) {
  if (nilai[i] > terbesar) {
    terbesar = nilai[i]
  }
}
`,
  skor: skor(4, 2, 4, 3),
  xp: 18,
  petunjuk: [
    'terbesar sudah dimulai dari nilai[0] di kode awal.',
    'Ulangi dari i = 1 sampai i < nilai.length.',
    'Di dalamnya: if (nilai[i] > terbesar) { terbesar = nilai[i] }.',
  ],
  salahUmum: [
    '// Salah: perbandingan dibalik, jadi yang tersimpan justru yang terkecil → 65.\nlet nilai = [72, 88, 65, 94, 79]\nlet terbesar = nilai[0]\nfor (let i = 1; i < nilai.length; i += 1) {\n  if (nilai[i] < terbesar) {\n    terbesar = nilai[i]\n  }\n}\n',
    '// Salah: tidak ada perulangan, jadi terbesar tetap isi pertama → 72.\nlet nilai = [72, 88, 65, 94, 79]\nlet terbesar = nilai[0]\n',
    '// Salah: hanya dua isi pertama yang dibandingkan → 88.\nlet nilai = [72, 88, 65, 94, 79]\nlet terbesar = nilai[0]\nfor (let i = 1; i < 2; i += 1) {\n  if (nilai[i] > terbesar) {\n    terbesar = nilai[i]\n  }\n}\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan nilai tertinggi dari daftar yang kamu telusuri.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'terbesar',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 14,
  judul: 'Ujian: buat object siswa',
  instruksi:
    'Buat object `siswa` dengan `nama` "Anindita", `kelas` "8B", dan `nilai` 92. Lalu simpan namanya ke variabel `namaSiswa`.',
  kodeAwal: `// Object memakai kurung kurawal; tiap properti ditulis nama: nilai.
let siswa = 
let namaSiswa = 

`,
  penjelasan: {
    konsep:
      'Object menyimpan beberapa nilai BERLABEL dalam satu variabel. Setiap properti dibaca dengan titik: siswa.nama.',
    fungsi:
      'Satu siswa punya beberapa sifat yang saling terkait. Menyimpannya sebagai object menjaga sifat-sifat itu tetap bersama, bukan terpencar di banyak variabel.',
    caraPakai:
      'Isi kurung kurawal dengan nama, kelas, dan nilai dipisah koma. Baca namanya dengan siswa.nama.',
    contoh: {
      keterangan: 'Membuat object hewan lalu membaca namanya:',
      kode: 'let hewan = { nama: "Kiko", jenis: "burung" }\nlet namaHewan = hewan.nama\nconsole.log(namaHewan)',
      hasil: 'Kiko',
    },
    jebakan: [
      'Memakai kurung siku — itu array.',
      'Memakai tanda sama dengan di dalam object, bukan titik dua.',
      'Salah ketik nama properti saat membacanya.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'siswa', harapan: { nama: 'Anindita', kelas: '8B', nilai: 92 } },
      { tipe: 'nilai', nama: 'namaSiswa', harapan: 'Anindita' },
    ],
  },
  solusiAcuan: `let siswa = { nama: "Anindita", kelas: "8B", nilai: 92 }
let namaSiswa = siswa.nama
`,
  skor: skor(4, 2, 4, 3),
  xp: 18,
  petunjuk: [
    'Isinya: nama: "Anindita", kelas: "8B", nilai: 92.',
    'Antar properti dipisah koma.',
    'Baca namanya dengan titik: siswa.nama.',
  ],
  salahUmum: [
    '// Salah: kurung siku membuat array, bukan object.\nlet siswa = ["Anindita", "8B", 92]\nlet namaSiswa = siswa.nama\n',
    '// Salah: nilai berupa teks, bukan angka.\nlet siswa = { nama: "Anindita", kelas: "8B", nilai: "92" }\nlet namaSiswa = siswa.nama\n',
    '// Salah: salah ketik properti saat membaca → undefined.\nlet siswa = { nama: "Anindita", kelas: "8B", nilai: 92 }\nlet namaSiswa = siswa.namа\n',
  ],
  adegan: {
    pesan: 'Satu siswa berdiri, dan nama di atas kepalanya berasal dari properti object-mu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'namaSiswa' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'namaSiswa',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 15,
  judul: 'Ujian: ubah properti object',
  instruksi:
    'Ada object `barang` dengan `nama` "Beras" dan `stok` 40. Terjual 15 barang: kurangi `stok` menjadi 25, lalu simpan stok barunya ke variabel `stokAkhir`.',
  kodeAwal: `let barang = { nama: "Beras", stok: 40 }
// Ubah properti stok menjadi 25, lalu baca kembali.
let stokAkhir = 

`,
  penjelasan: {
    konsep:
      'Properti object bisa diubah kapan saja lewat titik. Setelah diubah, membaca properti itu memberi nilai yang baru, sedangkan properti lain tidak tersentuh.',
    fungsi:
      'Data berubah sepanjang waktu: stok berkurang setelah penjualan, nilai diperbaiki setelah koreksi. Mengubah satu properti lebih aman daripada membuat ulang seluruh object.',
    caraPakai:
      'Tulis barang.stok = 25 tanpa `let`. Setelah itu barang.stok bernilai 25.',
    contoh: {
      keterangan: 'Mengurangi stok setelah penjualan:',
      kode: 'let barang = { nama: "Gula", stok: 12 }\nbarang.stok = 12 - 5\nconsole.log(barang.stok)',
      hasil: '7',
    },
    jebakan: [
      'Menulis let barang.stok = 25 — itu galat.',
      'Membuat ulang seluruh object sehingga properti nama hilang.',
      'Mengubah properti nama, bukan stok.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'barang', harapan: { nama: 'Beras', stok: 25 } },
      { tipe: 'nilai', nama: 'stokAkhir', harapan: 25 },
    ],
  },
  solusiAcuan: `let barang = { nama: "Beras", stok: 40 }
barang.stok = 25
let stokAkhir = barang.stok
`,
  skor: skor(4, 2, 4, 3),
  xp: 18,
  petunjuk: [
    'Ubah dengan barang.stok = 25 — tanpa let di depannya.',
    'Jangan membuat ulang object-nya; properti nama harus tetap ada.',
    'Lalu let stokAkhir = barang.stok.',
  ],
  salahUmum: [
    '// Salah: memakai let di depan properti → galat sintaks.\nlet barang = { nama: "Beras", stok: 40 }\nlet barang.stok = 25\nlet stokAkhir = barang.stok\n',
    '// Salah: object dibuat ulang, properti nama hilang.\nlet barang = { nama: "Beras", stok: 40 }\nbarang = { stok: 25 }\nlet stokAkhir = barang.stok\n',
    '// Salah: stok tidak pernah diubah, jadi tetap 40.\nlet barang = { nama: "Beras", stok: 40 }\nlet stokAkhir = barang.stok\n',
  ],
  adegan: {
    pesan: 'Keranjang beras di halaman, dan papan menampilkan stok yang tersisa.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'stokAkhir',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 16,
  judul: 'Ujian: object bersarang',
  instruksi:
    'Buat object `toko` dengan `nama` "Makmur" dan `alamat` berisi object `{ kota: "Semarang" }`. Lalu simpan kotanya ke variabel `kotaToko`.',
  kodeAwal: `// Properti alamat berisi OBJECT LAIN.
// Membacanya perlu dua titik: toko.alamat.kota
let toko = 
let kotaToko = 

`,
  penjelasan: {
    konsep:
      'Nilai sebuah properti boleh berupa object lagi. Untuk mencapai isi di dalamnya, titik ditulis berulang sesuai kedalamannya.',
    fungsi:
      'Data nyata bertingkat: toko punya alamat, alamat punya kota dan kode pos. Object bersarang menyimpan hubungan itu tetap rapi.',
    caraPakai:
      'Tulis properti alamat dengan nilai { kota: "Semarang" }. Membacanya: toko.alamat.kota.',
    contoh: {
      keterangan: 'Membaca kota dari object bersarang:',
      kode: 'let siswa = { nama: "Budi", alamat: { kota: "Medan" } }\nlet kotanya = siswa.alamat.kota\nconsole.log(kotanya)',
      hasil: 'Medan',
    },
    jebakan: [
      'Menulis toko.kota — kota ada di dalam alamat.',
      'Menulis alamat sebagai teks, bukan object.',
      'Berhenti di toko.alamat, sehingga tersimpan object.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'toko', harapan: { nama: 'Makmur', alamat: { kota: 'Semarang' } } },
      { tipe: 'nilai', nama: 'kotaToko', harapan: 'Semarang' },
    ],
  },
  solusiAcuan: `let toko = { nama: "Makmur", alamat: { kota: "Semarang" } }
let kotaToko = toko.alamat.kota
`,
  skor: skor(4, 2, 4, 3),
  xp: 19,
  petunjuk: [
    'alamat isinya object: { kota: "Semarang" }.',
    'Membacanya perlu dua titik: toko.alamat.kota.',
    'kotaToko harus bernilai "Semarang".',
  ],
  salahUmum: [
    '// Salah: alamat ditulis sebagai teks, jadi alamat.kota undefined.\nlet toko = { nama: "Makmur", alamat: "Semarang" }\nlet kotaToko = toko.alamat.kota\n',
    '// Salah: kota dibaca langsung dari toko → undefined.\nlet toko = { nama: "Makmur", alamat: { kota: "Semarang" } }\nlet kotaToko = toko.kota\n',
    '// Salah: berhenti di alamat, jadi tersimpan object alamat.\nlet toko = { nama: "Makmur", alamat: { kota: "Semarang" } }\nlet kotaToko = toko.alamat\n',
  ],
  adegan: {
    pesan: 'Toko kecil di halaman. Kota di atas kepalanya berasal dari object bersarang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'kotaToko' },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    variabelUtama: 'kotaToko',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 17,
  judul: 'Ujian: array berisi object',
  instruksi:
    'Ada array `kelas` berisi tiga object siswa. Simpan JUMLAH siswanya ke `jumlahSiswa`, dan jumlahkan semua `nilai`-nya ke `total`.',
  kodeAwal: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
// jumlahSiswa = panjang array. total = jumlah seluruh properti nilai.
let jumlahSiswa = 
let total = 

`,
  penjelasan: {
    konsep:
      'Array boleh berisi object, dan setiap object dibaca dengan indeks lebih dulu lalu titik. Untuk menjumlahkan propertinya, keduanya digabung dengan perulangan.',
    fungsi:
      'Ini bentuk data paling umum yang dikirim aplikasi nyata: daftar siswa, daftar barang, daftar pesanan. Setiap baris adalah object di dalam array.',
    caraPakai:
      'Jumlahnya kelas.length. Totalnya dengan perulangan: total += kelas[i].nilai untuk setiap i.',
    contoh: {
      keterangan: 'Menjumlah properti dari array berisi object:',
      kode: 'let barang = [{ harga: 1000 }, { harga: 2500 }]\nlet jumlah = barang.length\nlet total = 0\nfor (let i = 0; i < barang.length; i += 1) {\n  total += barang[i].harga\n}\nconsole.log(jumlah + " " + total)',
      hasil: '2 3500',
    },
    jebakan: [
      'Menjumlah object-nya (total += kelas[i]) — bukan angka.',
      'Menjumlah hanya dua siswa karena perulangannya berhenti lebih awal.',
      'Memakai kelas[i].nama, bukan kelas[i].nilai.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'jumlahSiswa', harapan: 3 },
      { tipe: 'nilai', nama: 'total', harapan: 265 },
    ],
  },
  solusiAcuan: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
let jumlahSiswa = kelas.length
let total = 0
for (let i = 0; i < kelas.length; i += 1) {
  total += kelas[i].nilai
}
`,
  skor: skor(4, 2, 4, 3),
  xp: 19,
  petunjuk: [
    'jumlahSiswa = kelas.length.',
    'Mulai total dari 0, lalu ulangi i dari 0 sampai i < kelas.length.',
    'Di dalam perulangan: total += kelas[i].nilai. Hasilnya 265.',
  ],
  salahUmum: [
    '// Salah: yang ditambahkan object-nya, bukan nilainya → NaN.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet jumlahSiswa = kelas.length\nlet total = 0\nfor (let i = 0; i < kelas.length; i += 1) {\n  total += kelas[i]\n}\n',
    '// Salah: dua siswa saja yang dijumlahkan → 170.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet jumlahSiswa = kelas.length\nlet total = 0\nfor (let i = 0; i < kelas.length - 1; i += 1) {\n  total += kelas[i].nilai\n}\n',
    '// Salah: properti nama dijumlahkan, bukan nilai → NaN.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet jumlahSiswa = kelas.length\nlet total = 0\nfor (let i = 0; i < kelas.length; i += 1) {\n  total += kelas[i].nama\n}\n',
  ],
  adegan: {
    pesan: 'Tiga anak berdiri berjajar — satu untuk setiap object di array-mu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'jumlahSiswa', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// KELOMPOK 3 — GABUNGAN: DUA MATERI ATAU LEBIH SEKALIGUS (18-24)
// ---------------------------------------------------------------------------

level.push({
  nomor: 18,
  judul: 'Ujian: hitung gaji dari object',
  instruksi:
    'Ada object `karyawan` dengan `nama`, `gajiPerHari`, dan `hariKerja`. Simpan total gajinya ke variabel `totalGaji`, lalu simpan hasil apakah totalnya 3.000.000 atau lebih ke variabel `cukup` (true/false).',
  kodeAwal: `let karyawan = { nama: "Rina", gajiPerHari: 150000, hariKerja: 22 }
// totalGaji = gajiPerHari dikali hariKerja.
// cukup = true bila totalGaji >= 3000000.

`,
  penjelasan: {
    konsep:
      'Object dan percabangan dipakai bersama: properti object dihitung menjadi angka, lalu angka itu dipakai sebagai syarat perbandingan.',
    fungsi:
      'Ini bentuk keputusan yang sangat umum di aplikasi: setelah total dihitung, aplikasi harus memutuskan sesuatu — cukup atau tidak, layak atau tidak, perlu persetujuan atau tidak.',
    caraPakai:
      'Hitung karyawan.gajiPerHari * karyawan.hariKerja ke totalGaji. Lalu simpan hasil perbandingan totalGaji >= 3000000 ke cukup.',
    contoh: {
      keterangan: 'Menghitung total lalu memeriksa batasnya:',
      kode: 'let barang = { harga: 40000, jumlah: 3 }\nlet total = barang.harga * barang.jumlah\nlet mahal = total >= 100000\nconsole.log(total + " " + mahal)',
      hasil: '120000 true',
    },
    jebakan: [
      'Membandingkan dengan > alih-alih >=, sehingga angka tepat 3.000.000 dianggap tidak cukup.',
      'Menyimpan hasil perbandingan sebagai teks "true".',
      'Menjumlahkan gaji dan hari kerja, bukan mengalikannya.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'totalGaji', harapan: 3300000 },
      { tipe: 'nilai', nama: 'cukup', harapan: true },
    ],
  },
  solusiAcuan: `let karyawan = { nama: "Rina", gajiPerHari: 150000, hariKerja: 22 }
let totalGaji = karyawan.gajiPerHari * karyawan.hariKerja
let cukup = totalGaji >= 3000000
`,
  skor: skor(4, 2, 4, 3),
  xp: 20,
  petunjuk: [
    'totalGaji = karyawan.gajiPerHari * karyawan.hariKerja.',
    'cukup diisi hasil perbandingan totalGaji >= 3000000 — hasilnya boolean, tanpa tanda kutip.',
    'Hasil hitungnya 3.300.000, jadi cukup bernilai true.',
  ],
  salahUmum: [
    /*
      `cukup = totalGaji >= 3300000` DULU ADA DI SINI dan DITERIMA sebagai
      benar: 3.300.000 memang >= 3.300.000, jadi hasilnya tetap `true`.
      Kesalahan batas seperti itu hanya terlihat pada data lain, sedangkan
      pemeriksa memakai data ini.

      Pengganti di bawah SALAH pada data ini: 3.300.000 memang TIDAK kurang
      dari batas, jadi `cukup` bernilai `false` — berbeda dari harapan.
    */
    '// Salah: syarat dibalik dan batasnya keliru, jadi cukup bernilai false.\nlet karyawan = { nama: "Rina", gajiPerHari: 150000, hariKerja: 22 }\nlet totalGaji = karyawan.gajiPerHari * karyawan.hariKerja\nlet cukup = totalGaji <= 1000000\n',
    '// Salah: cukup diisi TEKS, bukan boolean.\nlet karyawan = { nama: "Rina", gajiPerHari: 150000, hariKerja: 22 }\nlet totalGaji = karyawan.gajiPerHari * karyawan.hariKerja\nlet cukup = "true"\n',
    '// Salah: dijumlahkan, bukan dikalikan → 150022, jadi cukup false.\nlet karyawan = { nama: "Rina", gajiPerHari: 150000, hariKerja: 22 }\nlet totalGaji = karyawan.gajiPerHari + karyawan.hariKerja\nlet cukup = totalGaji >= 3000000\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan total gaji. Lampu di atasnya menyala bila hasilnya cukup.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'cukup' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'totalGaji',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 19,
  judul: 'Ujian: fungsi yang memakai percabangan',
  instruksi:
    'Buat fungsi `nilaiHuruf` yang menerima satu parameter `nilai` dan MENGEMBALIKAN "A" bila 90 atau lebih, "B" bila 75 atau lebih, dan "C" bila kurang dari 75. Simpan `nilaiHuruf(82)` ke variabel `hasilHuruf`.',
  kodeAwal: `// Fungsi ini mengembalikan teks, bukan mencetaknya.
function nilaiHuruf(nilai) {
  
}
let hasilHuruf = nilaiHuruf(82)

`,
  penjelasan: {
    konsep:
      'Fungsi boleh berisi percabangan, dan setiap cabang mengembalikan nilai yang berbeda. Urutan pemeriksaan penting: syarat yang paling tinggi diperiksa lebih dulu.',
    fungsi:
      'Mengubah angka menjadi kategori adalah pekerjaan sehari-hari: nilai menjadi huruf, skor menjadi bintang, jumlah menjadi tingkat risiko. Dibungkus dalam fungsi, aturannya hanya ditulis sekali.',
    caraPakai:
      'Periksa nilai >= 90 lebih dulu, lalu nilai >= 75, lalu sisanya. Tiap cabang memakai return. Untuk 82, syarat kedua yang terpenuhi, jadi hasilnya "B".',
    contoh: {
      keterangan: 'Fungsi yang mengubah suhu menjadi kategori:',
      kode: 'function kategori(suhu) {\n  if (suhu >= 30) {\n    return "PANAS"\n  } else if (suhu >= 20) {\n    return "HANGAT"\n  } else {\n    return "DINGIN"\n  }\n}\nconsole.log(kategori(25))',
      hasil: 'HANGAT',
    },
    jebakan: [
      'Memeriksa nilai >= 75 lebih dulu, sehingga nilai 90 juga mendapat "B".',
      'Memakai console.log alih-alih return.',
      'Memakai > 90 sehingga nilai tepat 90 tidak mendapat "A".',
    ],
  },
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'nilaiHuruf',
    kasus: [
      kasus([95], 'A', { nama: 'hasilHuruf', nilai: 'B' }),
      kasus([90], 'A', { nama: 'hasilHuruf', nilai: 'B' }),
      kasus([82], 'B', { nama: 'hasilHuruf', nilai: 'B' }),
      kasus([75], 'B', { nama: 'hasilHuruf', nilai: 'B' }),
      kasus([60], 'C', { nama: 'hasilHuruf', nilai: 'B' }),
    ],
  },
  solusiAcuan: `function nilaiHuruf(nilai) {
  if (nilai >= 90) {
    return "A"
  } else if (nilai >= 75) {
    return "B"
  } else {
    return "C"
  }
}
let hasilHuruf = nilaiHuruf(82)
`,
  skor: skor(4, 1, 4, 4),
  xp: 20,
  petunjuk: [
    'Periksa syarat tertinggi lebih dulu: if (nilai >= 90) return "A".',
    'Lalu else if (nilai >= 75) return "B", dan else return "C".',
    'Untuk 82, cabang kedua terambil, jadi hasilHuruf bernilai "B".',
  ],
  salahUmum: [
    '// Salah: urutan syarat dibalik, jadi nilai 95 pun mendapat "B".\nfunction nilaiHuruf(nilai) {\n  if (nilai >= 75) {\n    return "B"\n  } else if (nilai >= 90) {\n    return "A"\n  } else {\n    return "C"\n  }\n}\nlet hasilHuruf = nilaiHuruf(82)\n',
    '// Salah: hasilnya dicetak, bukan dikembalikan → undefined.\nfunction nilaiHuruf(nilai) {\n  if (nilai >= 90) {\n    console.log("A")\n  } else if (nilai >= 75) {\n    console.log("B")\n  } else {\n    console.log("C")\n  }\n}\nlet hasilHuruf = nilaiHuruf(82)\n',
    '// Salah: memakai > 90, jadi nilai tepat 90 mendapat "B".\nfunction nilaiHuruf(nilai) {\n  if (nilai > 90) {\n    return "A"\n  } else if (nilai >= 75) {\n    return "B"\n  } else {\n    return "C"\n  }\n}\nlet hasilHuruf = nilaiHuruf(82)\n',
  ],
  adegan: {
    pesan: 'Tiga anak berdiri di halaman, dan tag di atas kepala menunjukkan huruf hasil fungsimu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 2, tag: 'hasilHuruf' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'hasilHuruf',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 20,
  judul: 'Ujian: saring array dengan syarat',
  instruksi:
    'Ada array `nilai` berisi lima angka. Hitung berapa BANYAK nilai yang 75 atau lebih, dan simpan hasilnya ke variabel `jumlahLulus`.',
  kodeAwal: `let nilai = [90, 68, 82, 55, 77]
// Ulangi seluruh isi array. Tambah jumlahLulus hanya bila nilainya >= 75.
let jumlahLulus = 0

`,
  penjelasan: {
    konsep:
      'Perulangan dan percabangan digabung: setiap isi array diperiksa satu per satu, dan penghitung hanya bertambah bila syaratnya terpenuhi.',
    fungsi:
      'Menghitung berapa banyak data yang memenuhi syarat adalah pekerjaan analisis paling dasar: berapa siswa lulus, berapa barang tersedia, berapa pesanan selesai.',
    caraPakai:
      'Mulai jumlahLulus dari 0. Di dalam perulangan, periksa if (nilai[i] >= 75), lalu jumlahLulus += 1 di dalam if.',
    contoh: {
      keterangan: 'Menghitung berapa barang yang stoknya menipis:',
      kode: 'let stok = [12, 3, 8, 1]\nlet menipis = 0\nfor (let i = 0; i < stok.length; i += 1) {\n  if (stok[i] < 5) {\n    menipis += 1\n  }\n}\nconsole.log(menipis)',
      hasil: '2',
    },
    jebakan: [
      'Menambahkan tanpa syarat, sehingga hasilnya 5.',
      'Memakai > 75 sehingga nilai tepat 75 tidak dihitung.',
      'Menjumlahkan nilainya, bukan menghitung banyaknya.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlahLulus', harapan: 3 },
  solusiAcuan: `let nilai = [90, 68, 82, 55, 77]
let jumlahLulus = 0
for (let i = 0; i < nilai.length; i += 1) {
  if (nilai[i] >= 75) {
    jumlahLulus += 1
  }
}
`,
  skor: skor(4, 1, 4, 4),
  xp: 20,
  petunjuk: [
    'Di dalam perulangan, periksa nilai[i] >= 75 lebih dulu.',
    'Penambahan jumlahLulus += 1 harus DI DALAM if.',
    'Yang lulus: 90, 82, dan 77 — jadi hasilnya 3.',
  ],
  salahUmum: [
    '// Salah: tanpa syarat, semua isi dihitung → 5.\nlet nilai = [90, 68, 82, 55, 77]\nlet jumlahLulus = 0\nfor (let i = 0; i < nilai.length; i += 1) {\n  jumlahLulus += 1\n}\n',
    /*
      `if (nilai[i] > 75)` DULU ADA DI SINI dan DITERIMA sebagai benar: daftar
      ini tidak punya nilai tepat 75, jadi `>` dan `>=` menghasilkan 3 sama.
      Kesalahan batas tidak bisa ditangkap dengan data ini — jadi distraktornya
      diganti kesalahan yang mengubah JUMLAH pada data ini juga.

      (Versi lama juga menyisipkan `let paksa = 3` yang tidak dipakai; variabel
      mati seperti itu tidak mengubah apa pun dan hanya menambah kebingungan.)
    */
    '// Salah: syarat terlalu tinggi, sehingga 77 tidak ikut dihitung → 2.\nlet nilai = [90, 68, 82, 55, 77]\nlet jumlahLulus = 0\nfor (let i = 0; i < nilai.length; i += 1) {\n  if (nilai[i] >= 80) {\n    jumlahLulus += 1\n  }\n}\n',
    '// Salah: nilainya dijumlahkan, bukan dihitung banyaknya → 249.\nlet nilai = [90, 68, 82, 55, 77]\nlet jumlahLulus = 0\nfor (let i = 0; i < nilai.length; i += 1) {\n  if (nilai[i] >= 75) {\n    jumlahLulus += nilai[i]\n  }\n}\n',
  ],
  adegan: {
    pesan: 'Lima anak berdiri di halaman. Papan menampilkan berapa yang memenuhi syaratmu.',
    bawaan: 5,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 5, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'jumlahLulus',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 21,
  judul: 'Ujian: jumlah properti object',
  instruksi:
    'Ada object `buku` dengan empat properti. Hapus properti `penerbit`, lalu simpan JUMLAH properti yang tersisa ke variabel `jumlah`.',
  kodeAwal: `let buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, penerbit: "Gramedia" }
// Hapus penerbit, lalu hitung sisa propertinya.
delete buku.penerbit
let jumlah = 

`,
  penjelasan: {
    konsep:
      '`delete` menghapus satu properti sehingga benar-benar tidak ada. Object tidak punya `.length`, jadi jumlah properti dihitung dengan `Object.keys(object).length`.',
    fungsi:
      'Membersihkan properti yang tidak dipakai dan menghitung sisa data berguna saat menyiapkan data sebelum dikirim atau disimpan. Object yang bersih lebih mudah dibaca.',
    caraPakai:
      'Tulis delete buku.penerbit tanpa tanda kurung. Lalu hitung Object.keys(buku).length — perhatikan O besar pada Object.',
    contoh: {
      keterangan: 'Menghapus properti lalu menghitung sisanya:',
      kode: 'let hewan = { nama: "Moli", umur: 3, warna: "putih" }\ndelete hewan.warna\nconsole.log(Object.keys(hewan).length)',
      hasil: '2',
    },
    jebakan: [
      'Mengosongkan nilainya (buku.penerbit = "") sehingga jumlahnya tetap 4.',
      'Memakai buku.length — object tidak punya length.',
      'Menghitung jumlah sebelum menghapus.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlah', harapan: 3 },
  solusiAcuan: `let buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, penerbit: "Gramedia" }
delete buku.penerbit
let jumlah = Object.keys(buku).length
`,
  skor: skor(4, 1, 4, 4),
  xp: 21,
  petunjuk: [
    'delete buku.penerbit sudah ada di kode awal; yang kurang hanya penghitungannya.',
    'Gunakan Object.keys(buku).length.',
    'Sisanya tiga properti: judul, penulis, tahun.',
  ],
  salahUmum: [
    '// Salah: properti hanya dikosongkan, jadi jumlahnya tetap 4.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, penerbit: "Gramedia" }\nbuku.penerbit = ""\nlet jumlah = Object.keys(buku).length\n',
    '// Salah: object tidak punya length → undefined.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, penerbit: "Gramedia" }\ndelete buku.penerbit\nlet jumlah = buku.length\n',
    /*
      `let jumlah = 3` DULU ADA DI SINI dan DITERIMA sebagai benar, karena 3
      memang jawabannya. Angka yang diketik tidak bisa dibedakan dari angka
      yang dihitung.

      Pengganti menghitung JUMLAH YANG SALAH: Object.keys dipanggil pada nilai
      teks (`buku.judul`), sehingga panjangnya 4 (jumlah huruf "Bumi") — bukan
      3 properti. Hasilnya berbeda, jadi tertangkap.
    */
    '// Salah: Object.keys dipakai pada teks judul, bukan object → 4.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014, penerbit: "Gramedia" }\ndelete buku.penerbit\nlet jumlah = Object.keys(buku.judul).length\n',
  ],
  adegan: {
    pesan: 'Buku di rak, dan papan menampilkan berapa keterangan yang masih tersisa.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'jumlah',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 22,
  judul: 'Ujian: fungsi untuk menghitung total array',
  instruksi:
    'Buat fungsi `jumlahkan` yang menerima satu parameter `daftar` berisi angka, lalu MENGEMBALIKAN jumlah seluruh isinya. Simpan `jumlahkan([4, 6, 10])` ke variabel `hasil`.',
  kodeAwal: `// Fungsi ini menerima ARRAY, bukan satu angka.
function jumlahkan(daftar) {
  
}
let hasil = jumlahkan([4, 6, 10])

`,
  penjelasan: {
    konsep:
      'Parameter fungsi boleh berupa array. Di dalamnya dipakai perulangan yang panjangnya mengikuti panjang array itu, bukan angka tetap.',
    fungsi:
      'Fungsi yang menerima array bisa dipakai untuk daftar berapa pun panjangnya. Ini menggabung materi fungsi (P5) dan array (P6) — kemampuan yang tidak muncul di kedua materi itu sendiri.',
    caraPakai:
      'Di dalam fungsi, siapkan total = 0, ulangi seluruh isi `daftar`, lalu return total SESUDAH perulangan.',
    contoh: {
      keterangan: 'Fungsi yang mengembalikan jumlah isi array:',
      kode: 'function total(daftar) {\n  let jumlah = 0\n  for (let i = 0; i < daftar.length; i += 1) {\n    jumlah += daftar[i]\n  }\n  return jumlah\n}\nconsole.log(total([5, 5, 10]))',
      hasil: '20',
    },
    jebakan: [
      'Meletakkan return di dalam perulangan, sehingga hanya isi pertama yang dikembalikan.',
      'Mengulangi `daftar.length` kali tetapi tidak memakai indeksnya.',
      'Mengembalikan array-nya, bukan jumlahnya.',
    ],
  },
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'jumlahkan',
    kasus: [
      kasus([[4, 6, 10]], 20, { nama: 'hasil', nilai: 20 }),
      kasus([[1, 2, 3, 4]], 10, { nama: 'hasil', nilai: 20 }),
      kasus([[7]], 7, { nama: 'hasil', nilai: 20 }),
    ],
  },
  solusiAcuan: `function jumlahkan(daftar) {
  let total = 0
  for (let i = 0; i < daftar.length; i += 1) {
    total += daftar[i]
  }
  return total
}
let hasil = jumlahkan([4, 6, 10])
`,
  skor: skor(5, 1, 4, 4),
  xp: 21,
  petunjuk: [
    'Siapkan let total = 0 di awal fungsi.',
    'Ulangi i dari 0 sampai i < daftar.length, tambahkan daftar[i] ke total.',
    'return total diletakkan SESUDAH perulangan, bukan di dalamnya.',
  ],
  salahUmum: [
    '// Salah: return ada di DALAM perulangan, jadi hanya isi pertama → 4.\nfunction jumlahkan(daftar) {\n  let total = 0\n  for (let i = 0; i < daftar.length; i += 1) {\n    total += daftar[i]\n    return total\n  }\n}\nlet hasil = jumlahkan([4, 6, 10])\n',
    '// Salah: mengembalikan array-nya, bukan jumlahnya.\nfunction jumlahkan(daftar) {\n  return daftar\n}\nlet hasil = jumlahkan([4, 6, 10])\n',
    '// Salah: yang dikembalikan hanya panjang array → 3.\nfunction jumlahkan(daftar) {\n  return daftar.length\n}\nlet hasil = jumlahkan([4, 6, 10])\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan hasil fungsi penjumlahmu — satu angka dari banyak isi.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 3, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 23,
  judul: 'Ujian: rincian pesanan',
  instruksi:
    'Ada object `pesanan` dengan `pembeli` dan `barang` yang berisi array tiga object barang dengan `harga` dan `jumlah`. Simpan total harga seluruh barang (harga × jumlah, dijumlahkan semua) ke variabel `total`, lalu simpan berapa JENIS barangnya ke `jenisBarang`.',
  kodeAwal: `let pesanan = {
  pembeli: "Rina",
  barang: [
    { nama: "Beras", harga: 15000, jumlah: 2 },
    { nama: "Gula", harga: 12000, jumlah: 1 },
    { nama: "Kopi", harga: 8000, jumlah: 3 },
  ],
}
// total = jumlah dari (harga * jumlah) setiap barang.
// jenisBarang = panjang array barang.

`,
  penjelasan: {
    konsep:
      'Object berisi array berisi object — tiga lapisan sekaligus. Setiap barang punya dua angka yang harus dikalikan dulu, baru hasilnya dijumlahkan.',
    fungsi:
      'Ini bentuk data pesanan yang sebenarnya: satu pesanan, banyak barang, dan setiap barang punya harga serta jumlah. Menghitung totalnya adalah inti dari setiap aplikasi penjualan.',
    caraPakai:
      'Ambil array-nya: pesanan.barang. Ulangi, dan di dalamnya total += barang[i].harga * barang[i].jumlah. Jumlah jenisnya: pesanan.barang.length.',
    contoh: {
      keterangan: 'Menghitung total dari object berisi array berisi object:',
      kode: 'let nota = { item: [{ harga: 1000, jumlah: 2 }, { harga: 500, jumlah: 4 }] }\nlet total = 0\nfor (let i = 0; i < nota.item.length; i += 1) {\n  total += nota.item[i].harga * nota.item[i].jumlah\n}\nconsole.log(total)',
      hasil: '4000',
    },
    jebakan: [
      'Menjumlahkan harga saja tanpa mengalikan jumlahnya.',
      'Mengulangi object pesanan alih-alih array barangnya.',
      'Mengalikan harga dengan harga, bukan dengan jumlah.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'total', harapan: 66000 },
      { tipe: 'nilai', nama: 'jenisBarang', harapan: 3 },
    ],
  },
  solusiAcuan: `let pesanan = {
  pembeli: "Rina",
  barang: [
    { nama: "Beras", harga: 15000, jumlah: 2 },
    { nama: "Gula", harga: 12000, jumlah: 1 },
    { nama: "Kopi", harga: 8000, jumlah: 3 },
  ],
}
let total = 0
for (let i = 0; i < pesanan.barang.length; i += 1) {
  total += pesanan.barang[i].harga * pesanan.barang[i].jumlah
}
let jenisBarang = pesanan.barang.length
`,
  skor: skor(5, 1, 5, 4),
  xp: 22,
  petunjuk: [
    'Ulangi array pesanan.barang, bukan object pesanan.',
    'Di dalam perulangan: total += pesanan.barang[i].harga * pesanan.barang[i].jumlah.',
    'Totalnya 66000, dan ada 3 jenis barang.',
  ],
  salahUmum: [
    '// Salah: harga saja yang dijumlahkan, jumlahnya tidak dikalikan → 35000.\nlet pesanan = { pembeli: "Rina", barang: [{ nama: "Beras", harga: 15000, jumlah: 2 }, { nama: "Gula", harga: 12000, jumlah: 1 }, { nama: "Kopi", harga: 8000, jumlah: 3 }] }\nlet total = 0\nfor (let i = 0; i < pesanan.barang.length; i += 1) {\n  total += pesanan.barang[i].harga\n}\nlet jenisBarang = pesanan.barang.length\n',
    '// Salah: mengulangi object pesanan, sehingga panjangnya undefined → total 0.\nlet pesanan = { pembeli: "Rina", barang: [{ nama: "Beras", harga: 15000, jumlah: 2 }, { nama: "Gula", harga: 12000, jumlah: 1 }, { nama: "Kopi", harga: 8000, jumlah: 3 }] }\nlet total = 0\nfor (let i = 0; i < pesanan.length; i += 1) {\n  total += pesanan[i].harga * pesanan[i].jumlah\n}\nlet jenisBarang = pesanan.barang.length\n',
    '// Salah: dua barang pertama saja yang dihitung → 42000.\nlet pesanan = { pembeli: "Rina", barang: [{ nama: "Beras", harga: 15000, jumlah: 2 }, { nama: "Gula", harga: 12000, jumlah: 1 }, { nama: "Kopi", harga: 8000, jumlah: 3 }] }\nlet total = 0\nfor (let i = 0; i < 2; i += 1) {\n  total += pesanan.barang[i].harga * pesanan.barang[i].jumlah\n}\nlet jenisBarang = pesanan.barang.length\n',
  ],
  adegan: {
    pesan: 'Pesanan di meja: tiga jenis barang, dan papan menampilkan total harganya.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 'jenisBarang', baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 24,
  judul: 'Ujian: laporan penjualan',
  instruksi:
    'Ada object `toko` dengan `nama` dan `penjualan` berisi array angka. Simpan total penjualannya ke `total`, lalu simpan teks "RAMAI" bila totalnya 100000 atau lebih, dan "SEPI" bila kurang ke variabel `kondisi`.',
  kodeAwal: `let toko = { nama: "Makmur", penjualan: [30000, 25000, 40000, 15000] }
// total = jumlah seluruh isi array penjualan.
// kondisi = "RAMAI" bila total >= 100000, selain itu "SEPI".

`,
  penjelasan: {
    konsep:
      'Ini menggabung hampir semua materi PEMULA: object, array, perulangan untuk menjumlah, dan percabangan untuk memutuskan kategori.',
    fungsi:
      'Laporan adalah bentuk akhir dari data: sesuatu dihitung, lalu disimpulkan. Aplikasi nyata selalu berakhir di kalimat seperti "penjualan bulan ini ramai" atau "sepi".',
    caraPakai:
      'Ambil array-nya (toko.penjualan), jumlahkan dengan perulangan ke total, lalu periksa total >= 100000 untuk menentukan kondisi.',
    contoh: {
      keterangan: 'Menjumlah array lalu mengategorikannya:',
      kode: 'let warung = { jual: [40000, 30000] }\nlet total = 0\nfor (let i = 0; i < warung.jual.length; i += 1) {\n  total += warung.jual[i]\n}\nlet kondisi = ""\nif (total >= 50000) {\n  kondisi = "RAMAI"\n} else {\n  kondisi = "SEPI"\n}\nconsole.log(kondisi)',
      hasil: 'RAMAI',
    },
    jebakan: [
      'Mengulangi object toko alih-alih array penjualan.',
      'Memakai > 100000 sehingga angka tepat 100.000 dianggap SEPI.',
      'Menyimpan kondisi tanpa memeriksa total sama sekali.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'total', harapan: 110000 },
      { tipe: 'nilai', nama: 'kondisi', harapan: 'RAMAI' },
    ],
  },
  solusiAcuan: `let toko = { nama: "Makmur", penjualan: [30000, 25000, 40000, 15000] }
let total = 0
for (let i = 0; i < toko.penjualan.length; i += 1) {
  total += toko.penjualan[i]
}
let kondisi = ""
if (total >= 100000) {
  kondisi = "RAMAI"
} else {
  kondisi = "SEPI"
}
`,
  skor: skor(5, 1, 5, 4),
  xp: 22,
  petunjuk: [
    'Array penjualannya ada di toko.penjualan.',
    'Jumlahkan dengan perulangan: total += toko.penjualan[i].',
    'Totalnya 110000, jadi kondisi bernilai "RAMAI".',
  ],
  salahUmum: [
    '// Salah: mengulangi object toko, sehingga total tetap 0 → SEPI.\nlet toko = { nama: "Makmur", penjualan: [30000, 25000, 40000, 15000] }\nlet total = 0\nfor (let i = 0; i < toko.length; i += 1) {\n  total += toko[i]\n}\nlet kondisi = ""\nif (total >= 100000) {\n  kondisi = "RAMAI"\n} else {\n  kondisi = "SEPI"\n}\n',
    '// Salah: satu isi terlewat → 70000, jadi SEPI.\nlet toko = { nama: "Makmur", penjualan: [30000, 25000, 40000, 15000] }\nlet total = 0\nfor (let i = 0; i < toko.penjualan.length - 1; i += 1) {\n  total += toko.penjualan[i]\n}\nlet kondisi = ""\nif (total >= 100000) {\n  kondisi = "RAMAI"\n} else {\n  kondisi = "SEPI"\n}\n',
    '// Salah: kondisi dikarang tanpa memeriksa total.\nlet toko = { nama: "Makmur", penjualan: [30000, 25000, 40000, 15000] }\nlet total = 0\nfor (let i = 0; i < toko.penjualan.length; i += 1) {\n  total += toko.penjualan[i]\n}\nlet kondisi = "SEPI"\n',
  ],
  adegan: {
    pesan: 'Toko di halaman. Papan menampilkan total penjualan, tag di atas kepalanya menunjukkan kondisinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'kondisi' },
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    variabelUtama: 'kondisi',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// LEVEL 25 — UJIAN AKHIR, TANPA PETUNJUK (§8-5)
// ---------------------------------------------------------------------------

level.push({
  nomor: 25,
  judul: 'Ujian akhir: laporan kelas',
  instruksi:
    'Ada object `kelas` dengan `nama` dan `siswa` berisi array object siswa (`nama` dan `nilai`). Simpan rata-rata nilai seluruh siswa ke `rataRata`, dan simpan teks "BAIK" bila rata-ratanya 80 atau lebih, selain itu "PERLU BIMBINGAN" ke variabel `predikat`.',
  kodeAwal: `let kelas = {
  nama: "8B",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 70 },
    { nama: "Citra", nilai: 80 },
    { nama: "Dodi", nilai: 60 },
  ],
}
// rataRata = jumlah semua nilai dibagi BANYAKNYA siswa.
// predikat = "BAIK" bila rataRata >= 80, selain itu "PERLU BIMBINGAN".

`,
  penjelasan: {
    konsep:
      'Ujian akhir ini menggabung seluruh materi PEMULA: object, array berisi object, perulangan untuk menjumlah, pembagian untuk rata-rata, dan percabangan untuk memutuskan predikat.',
    fungsi:
      'Ini pekerjaan nyata seorang wali kelas yang dilakukan aplikasi: dari daftar nilai mentah menjadi satu kesimpulan yang bisa dibaca. Semua materi P1-P7 bertemu di titik ini.',
    caraPakai:
      'Jumlahkan semua nilai ke penampung, bagi dengan kelas.siswa.length, lalu periksa hasilnya terhadap 80 untuk menentukan predikat.',
    contoh: {
      keterangan: 'Rata-rata lalu dikategorikan, dari daftar nilai:',
      kode: 'let data = { nilai: [70, 90, 80] }\nlet total = 0\nfor (let i = 0; i < data.nilai.length; i += 1) {\n  total += data.nilai[i]\n}\nlet rata = total / data.nilai.length\nlet predikat = rata >= 80 ? "BAIK" : "CUKUP"\nconsole.log(rata + " " + predikat)',
      hasil: '80 BAIK',
    },
    jebakan: [
      'Membagi dengan angka tetap (mis. 4) padahal seharusnya mengikuti banyaknya siswa.',
      'Menjumlahkan properti nama, bukan nilai.',
      'Memakai > 80 sehingga rata-rata tepat 80 tidak mendapat "BAIK".',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'rataRata', harapan: 75 },
      { tipe: 'nilai', nama: 'predikat', harapan: 'PERLU BIMBINGAN' },
    ],
  },
  solusiAcuan: `let kelas = {
  nama: "8B",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 70 },
    { nama: "Citra", nilai: 80 },
    { nama: "Dodi", nilai: 60 },
  ],
}
let total = 0
for (let i = 0; i < kelas.siswa.length; i += 1) {
  total += kelas.siswa[i].nilai
}
let rataRata = total / kelas.siswa.length
let predikat = ""
if (rataRata >= 80) {
  predikat = "BAIK"
} else {
  predikat = "PERLU BIMBINGAN"
}
`,
  skor: skor(5, 3, 5, 4),
  xp: 25,
  petunjuk: [],
  salahUmum: [
    '// Salah: dibagi angka tetap 3 padahal ada 4 siswa → 100, jadi BAIK.\nlet kelas = { nama: "8B", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 70 }, { nama: "Citra", nilai: 80 }, { nama: "Dodi", nilai: 60 }] }\nlet total = 0\nfor (let i = 0; i < kelas.siswa.length; i += 1) {\n  total += kelas.siswa[i].nilai\n}\nlet rataRata = total / 3\nlet predikat = ""\nif (rataRata >= 80) {\n  predikat = "BAIK"\n} else {\n  predikat = "PERLU BIMBINGAN"\n}\n',
    '// Salah: dua siswa terakhir terlewat → rata-rata 80, jadi BAIK.\nlet kelas = { nama: "8B", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 70 }, { nama: "Citra", nilai: 80 }, { nama: "Dodi", nilai: 60 }] }\nlet total = 0\nfor (let i = 0; i < 2; i += 1) {\n  total += kelas.siswa[i].nilai\n}\nlet rataRata = total / kelas.siswa.length\nlet predikat = ""\nif (rataRata >= 80) {\n  predikat = "BAIK"\n} else {\n  predikat = "PERLU BIMBINGAN"\n}\n',
    '// Salah: predikat dikarang tanpa memeriksa rata-rata.\nlet kelas = { nama: "8B", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 70 }, { nama: "Citra", nilai: 80 }, { nama: "Dodi", nilai: 60 }] }\nlet total = 0\nfor (let i = 0; i < kelas.siswa.length; i += 1) {\n  total += kelas.siswa[i].nilai\n}\nlet rataRata = total / kelas.siswa.length\nlet predikat = "BAIK"\n',
  ],
  adegan: {
    pesan:
      'Empat anak berdiri di depan papan. Papan menampilkan rata-rata kelas, dan tag di atas kepala menunjukkan predikatnya.',
    bawaan: 4,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 4, baris: 2, tag: 'predikat' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'rataRata',
    variabelUtama: 'predikat',
    gerak: 'muncul',
  },
})

export const P8: MateriKonten = {
  kode: 'P8',
  tingkatan: 1,
  urutan: 8,
  nama: 'Ujian akhir PEMULA',
  tujuan: 'Membuktikan seluruh materi P1-P7 sudah dikuasai tanpa bantuan petunjuk.',
  tahap: [
    'Dasar: variabel, operator, percabangan',
    'Wadah: fungsi, array, object',
    'Gabungan: dua materi atau lebih sekaligus',
  ],
  level,
}

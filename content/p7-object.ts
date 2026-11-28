/**
 * P7 — OBJECT DASAR. 25 level, 7 tahap.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Menyimpan data berlabel dengan object, membaca properti, dan menelusuri
 *    object bersarang."
 *
 * TIGA KATA KUNCI: BERLABEL, MEMBACA PROPERTI, BERSARANG.
 *
 * ==================================================================
 * BEDA OBJECT DARI ARRAY — INI INTI SELURUH MATERI
 * ==================================================================
 *
 *   Array  : `daftar[0]`   — diingat NOMOR URUTNYA
 *   Object : `hewan.nama`  — diingat NAMA PROPERTINYA
 *
 * P6 sudah mengajarkan wadah bernomor. P7 mengajarkan wadah BERLABEL: satu benda
 * yang punya banyak sifat sekaligus (nama, umur, warna). Itu perbedaan yang
 * harus terlihat di layar, bukan hanya terbaca di teks:
 *
 *   - array  menambah JUMLAH benda  → P6: makhluk bertambah
 *   - object menambah SIFAT benda   → P7: satu makhluk, tag/angka berubah
 *
 * ==================================================================
 * KENAPA ADEGAN P7 HAMPIR SELALU SATU MAKHLUK
 * ==================================================================
 *
 * Kalau array digambarkan sebagai "banyak benda", object harus digambarkan
 * sebagai "satu benda dengan banyak keterangan". Menggambar tiga kucing untuk
 * `{ nama: "Moli", umur: 3 }` akan mengulang persis kesalahan P1 yang ditegur
 * pemilik (`nama = "Budi"` digambar empat kelinci).
 *
 * Jadi: SATU makhluk, dan yang berubah adalah TAG di atas kepalanya atau ANGKA
 * BESAR di papannya. Jumlah makhluk hanya mengikuti panjang array — dan di P7
 * itu selalu array yang MEMANG berisi banyak hal (daftar siswa, daftar hobi).
 *
 * ==================================================================
 * OPERASI OBJECT SUDAH DIBUKTIKAN DI SANDBOX SEBELUM MATERI INI DITULIS
 * ==================================================================
 *
 * `delete`, `in`, `Object.keys`, `Object.values`, object bersarang, dan
 * array-of-object belum pernah dipakai materi mana pun. `scripts/_cek-object-sandbox.ts`
 * menjalankan SEMUANYA lewat pemeriksa sungguhan: 16/16 lulus. Jadi level di
 * bawah tidak ditulis di atas asumsi.
 *
 * ==================================================================
 * PELAJARAN DARI P6 YANG DIPAKAI DI SINI
 * ==================================================================
 *
 * Di P6, DELAPAN `salahUmum` ternyata DITERIMA sebagai benar. Semuanya satu
 * pola: distraktor yang menghasilkan KEADAAN AKHIR YANG SAMA dengan jawaban
 * benar (nilai di-hard-code, atau jawaban benar didaftarkan sebagai salah).
 *
 * Aturan yang dipakai menulis setiap `salahUmum` di berkas ini:
 *
 *     Distraktor harus meninggalkan keadaan yang BISA DIAMATI BERBEDA.
 *
 *   ❌ `let nama = "Moli"`         → nilainya sama, tidak bisa dibedakan
 *   ✅ `hewan.namaa`               → undefined, tertangkap
 *   ✅ `hewan.nama` tanpa kurung   → tertangkap
 *   ✅ properti tertukar           → nilai berbeda, tertangkap
 *
 * ==================================================================
 * ATURAN YANG DIPATUHI SETIAP LEVEL
 * ==================================================================
 * 1. `solusiAcuan` WAJIB lulus pemeriksanya sendiri (§8-1).
 * 2. Tiga `salahUmum`, SEMUANYA gagal (§8-2).
 * 3. Tepat tiga petunjuk; ujian tanpa petunjuk (§8-4, §8-5).
 * 4. `penjelasan.contoh` memakai KASUS LAIN dari soal.
 * 5. Setiap variabel yang dipakai adegan BENAR-BENAR dibuat pemain.
 * 6. Skor naik monoton.
 */
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

const level: LevelKonten[] = []

// ---------------------------------------------------------------------------
// TAHAP 1 — MEMBUAT OBJECT & MEMBACA PROPERTI (1–3)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Membuat object pertama',
  instruksi:
    'Buat object bernama `hewan` dengan tiga properti: `nama` berisi "Moli", `jenis` berisi "kucing", dan `umur` berisi 3. Lalu simpan `hewan.nama` ke variabel `namaHewan`.',
  /*
    CONTOH MEMAKAI BURUNG, BUKAN KUCING. Pemain harus menulis ketiga properti
    kucingnya sendiri; contoh yang sama akan tinggal disalin.
  */
  penjelasan: {
    konsep:
      'Object adalah wadah yang menyimpan nilai BERLABEL. Kalau array menyimpan banyak nilai dengan nomor urut, object menyimpan banyak nilai dengan NAMA. Setiap pasangan nama dan nilai disebut properti.',
    fungsi:
      'Data di dunia nyata punya banyak sifat pada satu benda: satu siswa punya nama, kelas, dan nilai; satu barang punya nama, harga, dan stok. Object menyimpan semuanya dalam satu variabel, dan setiap sifat bisa dipanggil dengan namanya.',
    caraPakai:
      'Tulis nama variabel, tanda sama dengan, lalu isinya di dalam kurung KURAWAL. Tiap properti ditulis nama, titik dua, lalu nilainya, dipisah koma. Untuk membaca satu properti, tulis nama variabel, titik, lalu nama propertinya.',
    contoh: {
      keterangan: 'Membuat object burung lalu membaca namanya:',
      kode: 'let burung = { nama: "Kiko", warna: "kuning", bisaTerbang: true }\nlet namaBurung = burung.nama\nconsole.log(namaBurung)',
      hasil: 'Kiko',
    },
    jebakan: [
      'Memakai kurung SIKU seperti array — itu membuat array, bukan object.',
      'Memakai tanda sama dengan di dalam object ({ nama = "Moli" }) — harusnya titik dua.',
      'Lupa tanda kutip pada nilai teks, sehingga "Moli" dianggap variabel yang belum ada.',
    ],
  },
  kodeAwal: `// Object memakai kurung kurawal { }, dan tiap properti ditulis nama: nilai
// Variabel namaHewan diisi dengan membaca properti nama dari object hewan.
let hewan = { }

`,
  solusiAcuan: `let hewan = { nama: "Moli", jenis: "kucing", umur: 3 }
let namaHewan = hewan.nama
`,
  /*
    DIPERIKSA DUA HAL: seluruh isi object (supaya ketiga properti benar) DAN
    nilai yang dibaca (supaya pemain benar-benar memakai titik, bukan menyalin).
  */
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'hewan', harapan: { nama: 'Moli', jenis: 'kucing', umur: 3 } },
      { tipe: 'nilai', nama: 'namaHewan', harapan: 'Moli' },
    ],
  },
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Isi kurung kurawal dengan: nama: "Moli", jenis: "kucing", umur: 3.',
    'Antar properti dipisahkan koma, bukan titik koma.',
    'Untuk namaHewan, tulis hewan.nama — pakai titik, bukan kurung siku.',
  ],
  salahUmum: [
    '// Salah: kurung siku membuat ARRAY, bukan object.\nlet hewan = ["Moli", "kucing", 3]\nlet namaHewan = hewan.nama\n',
    '// Salah: nama properti tertukar, jadi namaHewan berisi "kucing".\nlet hewan = { jenis: "Moli", nama: "kucing", umur: 3 }\nlet namaHewan = hewan.nama\n',
    '// Salah: salah ketik nama properti → undefined.\nlet hewan = { nama: "Moli", jenis: "kucing", umur: 3 }\nlet namaHewan = hewan.namaa\n',
  ],
  adegan: {
    pesan:
      'Satu kucing berdiri di halaman. Nama di atas kepalanya berasal dari properti nama di object-mu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2, tag: 'namaHewan' },
    ],
    variabelUtama: 'namaHewan',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'Membaca beberapa properti',
  instruksi:
    'Ada object `bunga` berisi `nama`, `warna`, dan `tinggi`. Simpan warnanya ke variabel `warnaBunga`, dan tingginya ke variabel `tinggiBunga`.',
  kodeAwal: `let bunga = { nama: "Mawar", warna: "merah", tinggi: 40 }
// Baca properti warna dan tinggi memakai titik.
let warnaBunga = 
let tinggiBunga = 

`,
  penjelasan: {
    konsep:
      'Setiap properti dibaca dengan menulis nama object, titik, lalu nama propertinya. Titik itu berarti "milik": bunga.warna dibaca "warna milik bunga".',
    fungsi:
      'Membaca properti satu per satu adalah cara memindahkan sebagian data ke variabel yang lebih pendek namanya, atau mengambil hanya yang dibutuhkan untuk dihitung.',
    caraPakai:
      'Tulis nama object, titik, nama properti. Hasilnya bisa disimpan ke variabel lain, dicetak, atau dihitung.',
    contoh: {
      keterangan: 'Membaca dua properti dari object kendaraan:',
      kode: 'let mobil = { merek: "Avanza", tahun: 2020 }\nlet merekMobil = mobil.merek\nlet tahunMobil = mobil.tahun\nconsole.log(merekMobil + " " + tahunMobil)',
      hasil: 'Avanza 2020',
    },
    jebakan: [
      'Memakai kurung siku tanpa tanda kutip: bunga[warna] — dianggap variabel.',
      'Menulis nama properti yang tidak ada, sehingga hasilnya undefined.',
      'Menukar propertinya, sehingga warnaBunga berisi angka 40.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'warnaBunga', harapan: 'merah' },
      { tipe: 'nilai', nama: 'tinggiBunga', harapan: 40 },
    ],
  },
  solusiAcuan: `let bunga = { nama: "Mawar", warna: "merah", tinggi: 40 }
let warnaBunga = bunga.warna
let tinggiBunga = bunga.tinggi
`,
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Untuk warna: bunga.warna.',
    'Untuk tinggi: bunga.tinggi.',
    'Hasilnya teks "merah" dan angka 40 — perhatikan tipenya berbeda.',
  ],
  salahUmum: [
    '// Salah: properti tertukar, jadi warnaBunga berisi angka.\nlet bunga = { nama: "Mawar", warna: "merah", tinggi: 40 }\nlet warnaBunga = bunga.tinggi\nlet tinggiBunga = bunga.warna\n',
    '// Salah: kurung siku tanpa tanda kutip → galat.\nlet bunga = { nama: "Mawar", warna: "merah", tinggi: 40 }\nlet warnaBunga = bunga[warna]\nlet tinggiBunga = bunga[tinggi]\n',
    '// Salah: lupa nama properti, jadi tersimpan seluruh object.\nlet bunga = { nama: "Mawar", warna: "merah", tinggi: 40 }\nlet warnaBunga = bunga\nlet tinggiBunga = bunga\n',
  ],
  adegan: {
    pesan: 'Satu bunga di taman. Warna di atas kepalanya adalah hasil membaca properti warnamu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'bunga', jumlah: 1, baris: 2, tag: 'warnaBunga' },
      { jenis: 'kupuKupu', jumlah: 1, baris: 1 },
    ],
    variabelUtama: 'warnaBunga',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 3,
  judul: 'Menampilkan semua properti',
  instruksi:
    'Ada object `siswa` berisi `nama`, `kelas`, dan `nilai`. Tampilkan ketiga nilainya satu per satu dengan console.log, urut: nama, lalu kelas, lalu nilai.',
  kodeAwal: `let siswa = { nama: "Ani", kelas: "7A", nilai: 90 }
// Tampilkan tiga propertinya, satu console.log untuk tiap properti.

`,
  penjelasan: {
    konsep:
      'Setiap properti object bisa dicetak satu per satu dengan console.log. Urutan cetaknya ditentukan oleh urutan baris yang kamu tulis, bukan oleh urutan properti di object.',
    fungsi:
      'Menampilkan isi object adalah cara paling dasar memastikan object-mu benar. Tanpa mencetaknya, kamu hanya menebak apakah propertinya sudah lengkap.',
    caraPakai:
      'Tulis tiga baris console.log, masing-masing membaca satu properti dengan titik. Urutannya penting — pemeriksa membaca urutan keluaran.',
    contoh: {
      keterangan: 'Menampilkan dua properti dari object buku:',
      kode: 'let buku = { judul: "Bumi", penulis: "Tere Liye" }\nconsole.log(buku.judul)\nconsole.log(buku.penulis)',
      hasil: 'Bumi\\nTere Liye',
    },
    jebakan: [
      'Menulis console.log(siswa) — itu mencetak seluruh object dalam satu baris.',
      'Mengulang properti yang sama tiga kali.',
      'Mengubah urutannya, mis. mencetak nilai lebih dulu.',
    ],
  },
  pemeriksa: { tipe: 'console', urutan: ['Ani', '7A', '90'] },
  solusiAcuan: `let siswa = { nama: "Ani", kelas: "7A", nilai: 90 }
console.log(siswa.nama)
console.log(siswa.kelas)
console.log(siswa.nilai)
`,
  skor: skor(1, 2, 0, 0),
  xp: 12,
  petunjuk: [
    'Butuh tiga baris console.log, bukan satu.',
    'Baris pertama siswa.nama, kedua siswa.kelas, ketiga siswa.nilai.',
    'Urutan keluarannya: Ani, 7A, 90.',
  ],
  salahUmum: [
    '// Salah: mencetak seluruh object sekaligus, bukan satu per satu.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90 }\nconsole.log(siswa)\n',
    '// Salah: urutannya terbalik.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90 }\nconsole.log(siswa.nilai)\nconsole.log(siswa.kelas)\nconsole.log(siswa.nama)\n',
    '// Salah: properti yang sama dicetak berulang.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90 }\nconsole.log(siswa.nama)\nconsole.log(siswa.nama)\nconsole.log(siswa.nama)\n',
  ],
  adegan: {
    pesan: 'Seorang anak berdiri di depan papan. Setiap properti yang kamu tampilkan muncul di papannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — MENGUBAH & MENAMBAH PROPERTI (4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'Mengubah satu properti',
  instruksi:
    'Ada object `kucing` dengan `nama` "Moli" dan `umur` 2. Ulang tahunnya lewat: ubah `umur` menjadi 3. Lalu simpan `kucing.umur` ke variabel `umurSekarang`.',
  kodeAwal: `let kucing = { nama: "Moli", umur: 2 }
// Ubah properti umur, lalu baca kembali ke variabel umurSekarang.

`,
  penjelasan: {
    konsep:
      'Properti object bisa diubah dengan menulis nama object, titik, nama properti, lalu tanda sama dengan dan nilai baru. Hanya properti itu yang berubah; properti lain tetap.',
    fungsi:
      'Data berubah sepanjang waktu: umur bertambah, stok berkurang, nilai diperbaiki. Mengubah satu properti jauh lebih murah daripada membuat ulang seluruh object.',
    caraPakai:
      'Tulis kucing.umur = 3. Setelah itu membaca kucing.umur akan memberi nilai baru. Properti `nama` tidak tersentuh.',
    contoh: {
      keterangan: 'Memperbarui stok sebuah barang:',
      kode: 'let barang = { nama: "Beras", stok: 10 }\nbarang.stok = 7\nconsole.log(barang.stok)',
      hasil: '7',
    },
    jebakan: [
      'Menulis let kucing.umur = 3 — itu galat, karena propertinya sudah ada.',
      'Mengganti seluruh object, sehingga properti nama ikut hilang.',
      'Membaca umur sebelum mengubahnya, sehingga hasilnya masih 2.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kucing', harapan: { nama: 'Moli', umur: 3 } },
      { tipe: 'nilai', nama: 'umurSekarang', harapan: 3 },
    ],
  },
  solusiAcuan: `let kucing = { nama: "Moli", umur: 2 }
kucing.umur = 3
let umurSekarang = kucing.umur
`,
  skor: skor(2, 1, 1, 1),
  xp: 14,
  petunjuk: [
    'Tulis kucing.umur = 3 di baris kedua.',
    'Jangan pakai let di depannya.',
    'Lalu let umurSekarang = kucing.umur.',
  ],
  salahUmum: [
    '// Salah: memakai let di depan properti → galat sintaks.\nlet kucing = { nama: "Moli", umur: 2 }\nlet kucing.umur = 3\nlet umurSekarang = kucing.umur\n',
    '// Salah: yang diubah properti nama, bukan umur.\nlet kucing = { nama: "Moli", umur: 2 }\nkucing.nama = 3\nlet umurSekarang = kucing.umur\n',
    '// Salah: object dibuat ulang, properti nama hilang.\nlet kucing = { nama: "Moli", umur: 2 }\nkucing = { umur: 3 }\nlet umurSekarang = kucing.umur\n',
  ],
  adegan: {
    pesan:
      'Kucing yang sama, tetapi papannya berubah ketika properti umur benar-benar diganti.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      /*
        TIDAK ADA TAG DI KUCING INI.

        Versi pertama menulis `tag: 'namaTampil'`, padahal variabel itu tidak
        pernah dibuat pemain — salinan dari level lain. Adegan akan diam saja
        dan pemain tidak melihat apa pun berubah, padahal kodenya benar.

        Di level ini yang berubah adalah ANGKA di papan (umurSekarang), jadi
        itulah satu-satunya penanda yang dibutuhkan.
      */
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'umurSekarang',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 5,
  judul: 'Menambah properti baru',
  instruksi:
    'Ada object `burung` berisi `nama` "Kiko". Tambahkan properti baru `warna` berisi "kuning" dan `bisaTerbang` berisi true. Lalu simpan `burung.warna` ke variabel `warnaBurung`.',
  kodeAwal: `let burung = { nama: "Kiko" }
// Tambah dua properti baru, lalu baca salah satunya.

`,
  penjelasan: {
    konsep:
      'Object tidak punya daftar properti yang tetap. Properti baru bisa ditambahkan kapan saja dengan menulis nama object, titik, nama properti baru, lalu nilainya. Tidak perlu mendeklarasikan lebih dulu.',
    fungsi:
      'Menambah properti berguna saat data yang dibutuhkan bertambah seiring waktu: awalnya hanya nama, lalu butuh warna, lalu butuh status. Object lama tidak perlu ditulis ulang.',
    caraPakai:
      'Tulis burung.warna = "kuning", lalu burung.bisaTerbang = true. Keduanya kini menjadi properti object itu.',
    contoh: {
      keterangan: 'Menambahkan properti baru ke object siswa:',
      kode: 'let siswa = { nama: "Budi" }\nsiswa.kelas = "8B"\nconsole.log(siswa.kelas)',
      hasil: '8B',
    },
    jebakan: [
      'Menambahkan properti yang sudah ada — itu menimpa, bukan menambah.',
      'Menulis dengan kurung kurawal di luar object ({ burung.warna = ... }) — galat.',
      'Menambahkan nilai true sebagai teks "true", sehingga tipenya salah.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'burung', harapan: { nama: 'Kiko', warna: 'kuning', bisaTerbang: true } },
      { tipe: 'nilai', nama: 'warnaBurung', harapan: 'kuning' },
    ],
  },
  solusiAcuan: `let burung = { nama: "Kiko" }
burung.warna = "kuning"
burung.bisaTerbang = true
let warnaBurung = burung.warna
`,
  skor: skor(2, 1, 1, 1),
  xp: 14,
  petunjuk: [
    'Tulis burung.warna = "kuning".',
    'Tulis burung.bisaTerbang = true — tanpa tanda kutip, karena boolean.',
    'Lalu let warnaBurung = burung.warna.',
  ],
  salahUmum: [
    '// Salah: true ditulis sebagai TEKS, jadi tipenya salah.\nlet burung = { nama: "Kiko" }\nburung.warna = "kuning"\nburung.bisaTerbang = "true"\nlet warnaBurung = burung.warna\n',
    '// Salah: hanya satu properti yang ditambahkan.\nlet burung = { nama: "Kiko" }\nburung.warna = "kuning"\nlet warnaBurung = burung.warna\n',
    '// Salah: properti yang sudah ada ditimpa, properti baru tidak dibuat.\nlet burung = { nama: "Kiko" }\nburung.nama = "kuning"\nlet warnaBurung = burung.warna\n',
  ],
  adegan: {
    pesan:
      'Burung yang sama kini membawa keterangan baru di atas kepalanya — properti yang baru kamu tambahkan.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'burung', jumlah: 1, baris: 1, tag: 'warnaBurung' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'warnaBurung',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 6,
  judul: 'Menghapus properti',
  instruksi:
    'Ada object `siswa` dengan empat properti. Hapus properti `alamat` memakai delete, lalu simpan JUMLAH properti yang tersisa ke variabel `jumlah`.',
  kodeAwal: `let siswa = { nama: "Ani", kelas: "7A", nilai: 90, alamat: "Bandung" }
// Hapus properti alamat, lalu hitung properti yang tersisa.
// Variabel jumlah diisi dengan Object.keys(siswa).length

`,
  penjelasan: {
    konsep:
      'delete menghapus satu properti dari object. Setelah dihapus, properti itu benar-benar tidak ada — bukan hanya kosong. Jumlah properti bisa dihitung dengan Object.keys(object).length.',
    fungsi:
      'Menghapus properti dipakai saat data yang sudah tidak relevan tidak boleh ikut tersimpan: alamat lama, kata sandi sementara, penanda yang sudah selesai. Object yang bersih lebih mudah dibaca.',
    caraPakai:
      'Tulis delete diikuti nama object, titik, dan nama propertinya. Untuk menghitung sisa properti, pakai Object.keys(object).length.',
    contoh: {
      keterangan: 'Menghapus satu properti lalu menghitung sisanya:',
      kode: 'let barang = { nama: "Kopi", harga: 20000, diskon: 0 }\ndelete barang.diskon\nconsole.log(Object.keys(barang).length)',
      hasil: '2',
    },
    jebakan: [
      'Menulis delete siswa.alamat() — pakai kurung, padahal itu bukan fungsi.',
      'Mengosongkan nilainya (siswa.alamat = "") alih-alih menghapus, sehingga jumlahnya tetap 4.',
      'Menghitung jumlah sebelum menghapus.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'siswa', harapan: { nama: 'Ani', kelas: '7A', nilai: 90 } },
      { tipe: 'nilai', nama: 'jumlah', harapan: 3 },
    ],
  },
  solusiAcuan: `let siswa = { nama: "Ani", kelas: "7A", nilai: 90, alamat: "Bandung" }
delete siswa.alamat
let jumlah = Object.keys(siswa).length
`,
  skor: skor(2, 1, 2, 1),
  xp: 15,
  petunjuk: [
    'Tulis delete siswa.alamat — tanpa tanda kurung.',
    'Jumlah properti: Object.keys(siswa).length.',
    'Hasilnya 3, bukan 4.',
  ],
  salahUmum: [
    '// Salah: nilainya dikosongkan, propertinya masih ada → jumlah tetap 4.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90, alamat: "Bandung" }\nsiswa.alamat = ""\nlet jumlah = Object.keys(siswa).length\n',
    '// Salah: menghapus properti yang salah.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90, alamat: "Bandung" }\ndelete siswa.nilai\nlet jumlah = Object.keys(siswa).length\n',
    '// Salah: properti tidak pernah dihapus sama sekali.\nlet siswa = { nama: "Ani", kelas: "7A", nilai: 90, alamat: "Bandung" }\nlet jumlah = Object.keys(siswa).length\n',
  ],
  adegan: {
    pesan: 'Papan menulis berapa properti yang masih tersisa setelah kamu hapus satu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'jumlah',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — PROPERTI ANGKA & PERHITUNGAN (7–9)
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Menghitung dari properti',
  instruksi:
    'Ada object `kucing` dengan `nama` "Moli" dan `umur` 2. Umur manusia kira-kira tujuh kali umur kucing. Simpan hasilnya ke variabel `umurManusia`.',
  kodeAwal: `let kucing = { nama: "Moli", umur: 2 }
// Hitung umur manusia dari properti umur, lalu simpan ke umurManusia.

`,
  penjelasan: {
    konsep:
      'Properti yang berisi angka bisa dipakai dalam perhitungan seperti angka biasa. Yang dibaca adalah nilainya, bukan seluruh object-nya.',
    fungsi:
      'Ini yang membuat object berguna untuk menghitung: data tersimpan berlabel, lalu diolah. Harga total, nilai rata-rata, dan umur manusia semuanya dihitung dari properti.',
    caraPakai:
      'Tulis nama object, titik, nama properti, lalu operator dan angka. Contoh: kucing.umur * 7. Hasilnya disimpan ke variabel baru.',
    contoh: {
      keterangan: 'Menghitung total harga dari properti harga dan jumlah:',
      kode: 'let barang = { harga: 5000, jumlah: 4 }\nlet total = barang.harga * barang.jumlah\nconsole.log(total)',
      hasil: '20000',
    },
    jebakan: [
      'Menulis kucing * 7 — object tidak bisa dikalikan, hasilnya NaN.',
      'Menjumlahkan nama dan angka, sehingga hasilnya teks.',
      'Mengalikan dengan 2 (umurnya), bukan 7.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'umurManusia', harapan: 14 },
  solusiAcuan: `let kucing = { nama: "Moli", umur: 2 }
let umurManusia = kucing.umur * 7
`,
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'Baca propertinya dulu: kucing.umur.',
    'Kalikan dengan 7.',
    'Hasilnya angka 14.',
  ],
  salahUmum: [
    '// Salah: yang dikalikan object-nya, bukan propertinya → NaN.\nlet kucing = { nama: "Moli", umur: 2 }\nlet umurManusia = kucing * 7\n',
    '// Salah: dikali 2, jadi hasilnya 4.\nlet kucing = { nama: "Moli", umur: 2 }\nlet umurManusia = kucing.umur * 2\n',
    '// Salah: nilai umur di-hard-code tanpa membaca properti.\nlet kucing = { nama: "Moli", umur: 2 }\nlet umurManusia = 2 * 7 + 1\n',
  ],
  adegan: {
    pesan: 'Papan di samping kucing menampilkan hasil hitungan dari properti umurnya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'umurManusia',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 8,
  judul: 'Harga kali jumlah',
  instruksi:
    'Ada object `barang` berisi `nama` "Beras", `harga` 15000, dan `jumlah` 3. Simpan total harganya ke variabel `total`.',
  kodeAwal: `let barang = { nama: "Beras", harga: 15000, jumlah: 3 }
// total = harga dikali jumlah, dibaca dari properti.

`,
  penjelasan: {
    konsep:
      'Dua properti dari object yang sama bisa dipakai bersama dalam satu perhitungan. Keduanya dibaca dengan titik, lalu dikalikan.',
    fungsi:
      'Ini pola paling sering dipakai di aplikasi nyata: satu object berisi data mentah, lalu dihitung menjadi angka yang dibutuhkan (total belanja, subtotal, pajak).',
    caraPakai:
      'Tulis barang.harga * barang.jumlah. Simpan hasilnya ke variabel total.',
    contoh: {
      keterangan: 'Menghitung subtotal dari harga dan jumlah:',
      kode: 'let minuman = { harga: 4000, jumlah: 5 }\nlet subtotal = minuman.harga * minuman.jumlah\nconsole.log(subtotal)',
      hasil: '20000',
    },
    jebakan: [
      'Menjumlahkan harga dan jumlah (15003) alih-alih mengalikan.',
      'Membaca properti yang tidak ada, mis. barang.total.',
      'Menulis number-nya langsung (15000 * 3) tanpa membaca properti — benar hasilnya, tetapi tidak menguji apa pun.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 45000 },
  solusiAcuan: `let barang = { nama: "Beras", harga: 15000, jumlah: 3 }
let total = barang.harga * barang.jumlah
`,
  skor: skor(2, 1, 2, 2),
  xp: 15,
  petunjuk: [
    'total = barang.harga dikali barang.jumlah.',
    'Pakai tanda * untuk perkalian.',
    'Hasilnya 45000.',
  ],
  salahUmum: [
    '// Salah: dijumlahkan, bukan dikalikan → 15003.\nlet barang = { nama: "Beras", harga: 15000, jumlah: 3 }\nlet total = barang.harga + barang.jumlah\n',
    '// Salah: membaca properti yang tidak ada → NaN.\nlet barang = { nama: "Beras", harga: 15000, jumlah: 3 }\nlet total = barang.total * barang.harga\n',
    '// Salah: hanya harganya, jumlahnya tidak ikut dihitung.\nlet barang = { nama: "Beras", harga: 15000, jumlah: 3 }\nlet total = barang.harga\n',
  ],
  adegan: {
    pesan: 'Pedagang menyiapkan beras. Papan menampilkan total harga yang kamu hitung dari object-nya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 9,
  judul: 'Menjumlah dua object',
  instruksi:
    'Ada dua object: `pagi` berisi `harga` 5000, dan `siang` berisi `harga` 7000. Simpan jumlah kedua harganya ke variabel `total`.',
  kodeAwal: `let pagi = { harga: 5000 }
let siang = { harga: 7000 }
// Jumlahkan properti harga dari kedua object.

`,
  penjelasan: {
    konsep:
      'Dua object berbeda bisa dibaca bersamaan. Masing-masing punya properti `harga`, dan tidak saling mengganggu karena dibaca lewat nama object-nya masing-masing.',
    fungsi:
      'Menjumlah data dari beberapa sumber adalah pekerjaan sehari-hari: total belanja dua hari, jumlah pemasukan dari dua kasir, gabungan nilai dua kelas.',
    caraPakai:
      'Tulis pagi.harga + siang.harga, lalu simpan ke variabel total.',
    contoh: {
      keterangan: 'Menjumlah dua pengeluaran:',
      kode: 'let senin = { biaya: 3000 }\nlet selasa = { biaya: 4500 }\nlet jumlah = senin.biaya + selasa.biaya\nconsole.log(jumlah)',
      hasil: '7500',
    },
    jebakan: [
      'Menulis pagi + siang — kedua object tidak bisa dijumlahkan.',
      'Membaca harga yang sama dua kali: pagi.harga + pagi.harga.',
      'Menjumlah properti yang salah, mis. pagi.nama.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 12000 },
  solusiAcuan: `let pagi = { harga: 5000 }
let siang = { harga: 7000 }
let total = pagi.harga + siang.harga
`,
  skor: skor(2, 1, 3, 2),
  xp: 16,
  petunjuk: [
    'Total = pagi.harga + siang.harga.',
    'Tulis nama object-nya masing-masing, jangan digabung.',
    'Hasilnya 12000.',
  ],
  salahUmum: [
    '// Salah: object-nya yang dijumlahkan → teks "[object Object]...".\nlet pagi = { harga: 5000 }\nlet siang = { harga: 7000 }\nlet total = pagi + siang\n',
    '// Salah: harga yang sama dijumlahkan dua kali.\nlet pagi = { harga: 5000 }\nlet siang = { harga: 7000 }\nlet total = pagi.harga + pagi.harga\n',
    '// Salah: salah satu object tidak dibaca.\nlet pagi = { harga: 5000 }\nlet siang = { harga: 7000 }\nlet total = siang.harga\n',
  ],
  adegan: {
    pesan: 'Dua keranjang belanja, dan satu papan yang menunjukkan total keduanya.',
    bawaan: 2,
    makhluk: [
      { jenis: 'keranjang', jumlah: 2, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — OBJECT BERSARANG (10–13)
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'Object di dalam object',
  instruksi:
    'Buat object `kucing` dengan `nama` "Moli" dan properti `rumah` yang berisi object lain: `{ kota: "Bandung" }`. Lalu simpan `kucing.rumah.kota` ke variabel `kota`.',
  kodeAwal: `// Properti rumah berisi OBJECT LAIN, bukan teks.
// Untuk membacanya, titiknya ditulis dua kali: kucing.rumah.kota
let kucing = { }

`,
  penjelasan: {
    konsep:
      'Nilai sebuah properti boleh berupa object lagi. Bentuk ini disebut object bersarang. Untuk mencapai properti di dalamnya, titik ditulis berulang: kucing.rumah.kota berarti "kota milik rumah milik kucing".',
    fungsi:
      'Data nyata memang bertingkat: siswa punya alamat yang punya kota dan kode pos; pesanan punya pembeli yang punya nomor telepon. Object bersarang menyimpan hubungan itu tanpa memecahnya menjadi banyak variabel.',
    caraPakai:
      'Tulis properti rumah dengan nilainya berupa kurung kurawal berisi kota. Membacanya dengan dua titik: kucing.rumah.kota.',
    contoh: {
      keterangan: 'Membaca kota dari object bersarang:',
      kode: 'let siswa = { nama: "Budi", alamat: { kota: "Medan" } }\nlet kotaSiswa = siswa.alamat.kota\nconsole.log(kotaSiswa)',
      hasil: 'Medan',
    },
    jebakan: [
      'Menulis kucing.rumah saja — hasilnya object, bukan teks kota.',
      'Menulis kucing.kota — kota ada di dalam rumah, bukan langsung di kucing.',
      'Menulis nama properti tanpa tanda kutip pada nilainya.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kucing', harapan: { nama: 'Moli', rumah: { kota: 'Bandung' } } },
      { tipe: 'nilai', nama: 'kota', harapan: 'Bandung' },
    ],
  },
  solusiAcuan: `let kucing = { nama: "Moli", rumah: { kota: "Bandung" } }
let kota = kucing.rumah.kota
`,
  skor: skor(3, 1, 3, 2),
  xp: 16,
  petunjuk: [
    'Properti rumah isinya object: { kota: "Bandung" }.',
    'Membacanya perlu dua titik: kucing.rumah.kota.',
    'Hasilnya teks "Bandung".',
  ],
  salahUmum: [
    '// Salah: rumah ditulis sebagai teks, bukan object.\nlet kucing = { nama: "Moli", rumah: "Bandung" }\nlet kota = kucing.rumah.kota\n',
    '// Salah: hanya satu titik, jadi yang tersimpan object rumah.\nlet kucing = { nama: "Moli", rumah: { kota: "Bandung" } }\nlet kota = kucing.rumah\n',
    '// Salah: kota dibaca langsung dari kucing, padahal ada di dalam rumah.\nlet kucing = { nama: "Moli", rumah: { kota: "Bandung" } }\nlet kota = kucing.kota\n',
  ],
  adegan: {
    pesan: 'Rumah kecil di halaman, dan seekor kucing di depannya. Kota di atas kepala berasal dari object bersarang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 2, tag: 'kota' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'kota',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 11,
  judul: 'Bersarang dua tingkat',
  instruksi:
    'Ada object `toko` dengan properti `alamat` yang berisi object `{ jalan: "Merdeka", nomor: 10 }`. Simpan `toko.alamat.nomor` ke variabel `nomorToko`.',
  kodeAwal: `let toko = { nama: "Sumber Rejeki", alamat: { jalan: "Merdeka", nomor: 10 } }
let nomorToko = 

`,
  penjelasan: {
    konsep:
      'Object bersarang bisa punya lebih dari satu properti di dalamnya. Semua dicapai dengan rantai titik yang sama, hanya nama properti terakhirnya yang berbeda.',
    fungsi:
      'Alamat lengkap sering disimpan bertingkat supaya rapi: jalan dan nomor terpisah, sehingga bisa diambil sendiri-sendiri saat dibutuhkan.',
    caraPakai:
      'Tulis toko.alamat.nomor. Rantai titik dibaca dari kiri ke kanan: masuk ke toko, lalu ke alamat, lalu ambil nomor.',
    contoh: {
      keterangan: 'Membaca nomor rumah dari object bersarang:',
      kode: 'let siswa = { alamat: { jalan: "Melati", nomor: 5 } }\nlet nomorRumah = siswa.alamat.nomor\nconsole.log(nomorRumah)',
      hasil: '5',
    },
    jebakan: [
      'Menulis toko.nomor — nomor ada di dalam alamat.',
      'Menukar jalan dan nomor.',
      'Menambah titik ekstra di akhir.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'nomorToko', harapan: 10 },
  solusiAcuan: `let toko = { nama: "Sumber Rejeki", alamat: { jalan: "Merdeka", nomor: 10 } }
let nomorToko = toko.alamat.nomor
`,
  skor: skor(3, 1, 3, 2),
  xp: 16,
  petunjuk: [
    'Rantainya: toko, lalu alamat, lalu nomor.',
    'Tulis toko.alamat.nomor.',
    'Hasilnya angka 10, bukan teks.',
  ],
  salahUmum: [
    '// Salah: nomor dibaca langsung dari toko → undefined.\nlet toko = { nama: "Sumber Rejeki", alamat: { jalan: "Merdeka", nomor: 10 } }\nlet nomorToko = toko.nomor\n',
    '// Salah: yang diambil jalan (teks), bukan nomor.\nlet toko = { nama: "Sumber Rejeki", alamat: { jalan: "Merdeka", nomor: 10 } }\nlet nomorToko = toko.alamat.jalan\n',
    '// Salah: berhenti di alamat, jadi tersimpan seluruh object alamat.\nlet toko = { nama: "Sumber Rejeki", alamat: { jalan: "Merdeka", nomor: 10 } }\nlet nomorToko = toko.alamat\n',
  ],
  adegan: {
    pesan: 'Toko di tepi jalan. Papan menampilkan nomor bangunan yang kamu baca dari object bersarang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'nomorToko',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 12,
  judul: 'Mengubah properti bersarang',
  instruksi:
    'Ada object `siswa` dengan `alamat` berisi `{ kota: "Bandung" }`. Siswa itu pindah: ubah `siswa.alamat.kota` menjadi "Surabaya". Lalu simpan kota barunya ke variabel `kotaBaru`.',
  kodeAwal: `let siswa = { nama: "Ani", alamat: { kota: "Bandung" } }
// Ubah kota di dalam alamat, lalu baca kembali.

`,
  penjelasan: {
    konsep:
      'Properti bersarang bisa diubah dengan rantai titik yang sama, hanya ditulis di kiri tanda sama dengan. Yang berubah hanya properti di dalam; properti lain tetap.',
    fungsi:
      'Perubahan data sering terjadi di bagian dalam: kota pindah, nomor telepon berganti, status pesanan berubah. Rantai titik membuat bagian dalam itu bisa diperbarui tanpa menyentuh yang lain.',
    caraPakai:
      'Tulis siswa.alamat.kota = "Surabaya". Lalu baca kembali dengan siswa.alamat.kota.',
    contoh: {
      keterangan: 'Memperbarui nomor rumah yang bersarang:',
      kode: 'let siswa = { alamat: { nomor: 5 } }\nsiswa.alamat.nomor = 8\nconsole.log(siswa.alamat.nomor)',
      hasil: '8',
    },
    jebakan: [
      'Menulis siswa.kota = ... — itu menambah properti baru di luar alamat, bukan mengubah di dalamnya.',
      'Mengganti seluruh object alamat, sehingga data lain di dalamnya hilang.',
      'Membaca kota sebelum mengubahnya.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'siswa', harapan: { nama: 'Ani', alamat: { kota: 'Surabaya' } } },
      { tipe: 'nilai', nama: 'kotaBaru', harapan: 'Surabaya' },
    ],
  },
  solusiAcuan: `let siswa = { nama: "Ani", alamat: { kota: "Bandung" } }
siswa.alamat.kota = "Surabaya"
let kotaBaru = siswa.alamat.kota
`,
  skor: skor(3, 1, 3, 3),
  xp: 17,
  petunjuk: [
    'Tulis siswa.alamat.kota = "Surabaya".',
    'Jangan lupa kata alamat di tengahnya.',
    'Lalu let kotaBaru = siswa.alamat.kota.',
  ],
  salahUmum: [
    '// Salah: kota ditulis langsung di siswa, jadi alamat tidak berubah.\nlet siswa = { nama: "Ani", alamat: { kota: "Bandung" } }\nsiswa.kota = "Surabaya"\nlet kotaBaru = siswa.alamat.kota\n',
    '// Salah: seluruh object alamat diganti, tetapi isinya kota lain.\nlet siswa = { nama: "Ani", alamat: { kota: "Bandung" } }\nsiswa.alamat = { kota: "Medan" }\nlet kotaBaru = siswa.alamat.kota\n',
    '// Salah: kota tidak pernah diubah.\nlet siswa = { nama: "Ani", alamat: { kota: "Bandung" } }\nlet kotaBaru = siswa.alamat.kota\n',
  ],
  adegan: {
    pesan: 'Kucing berpindah rumah. Tag di atas kepalanya berubah mengikuti kota yang baru.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kucing', jumlah: 1, baris: 2, tag: 'kotaBaru' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'kotaBaru',
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 13,
  judul: 'Menghitung dari properti bersarang',
  instruksi:
    'Ada object `pabrik` dengan `gudang: { stok: 40 }` dan `penjualan: { terjual: 15 }`. Simpan sisa stok (stok dikurangi terjual) ke variabel `sisa`.',
  kodeAwal: `let pabrik = { gudang: { stok: 40 }, penjualan: { terjual: 15 } }
// sisa = stok dikurangi terjual, keduanya dari dalam object.

`,
  penjelasan: {
    konsep:
      'Dua properti bersarang dari cabang yang berbeda bisa dipakai bersama dalam satu perhitungan. Masing-masing dicapai dengan rantainya sendiri.',
    fungsi:
      'Menghitung sisa dari dua bagian data yang terpisah adalah pola nyata: stok dikurangi penjualan, anggaran dikurangi pengeluaran, kuota dikurangi pemakaian.',
    caraPakai:
      'Tulis pabrik.gudang.stok - pabrik.penjualan.terjual, lalu simpan ke variabel sisa.',
    contoh: {
      keterangan: 'Menghitung sisa dari dua cabang object:',
      kode: 'let toko = { gudang: { stok: 20 }, jual: { laku: 8 } }\nlet sisa = toko.gudang.stok - toko.jual.laku\nconsole.log(sisa)',
      hasil: '12',
    },
    jebakan: [
      'Menulis pabrik.stok — stok ada di dalam gudang.',
      'Mengurangkan dengan angka yang salah, mis. stok dikurangi stok.',
      'Menjumlahkan, bukan mengurangkan.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'sisa', harapan: 25 },
  solusiAcuan: `let pabrik = { gudang: { stok: 40 }, penjualan: { terjual: 15 } }
let sisa = pabrik.gudang.stok - pabrik.penjualan.terjual
`,
  skor: skor(3, 1, 3, 3),
  xp: 17,
  petunjuk: [
    'Stok dibaca dengan pabrik.gudang.stok.',
    'Terjual dibaca dengan pabrik.penjualan.terjual.',
    'Kurangkan keduanya: hasilnya 25.',
  ],
  salahUmum: [
    '// Salah: stok dibaca langsung dari pabrik → NaN.\nlet pabrik = { gudang: { stok: 40 }, penjualan: { terjual: 15 } }\nlet sisa = pabrik.stok - pabrik.terjual\n',
    '// Salah: dijumlahkan, bukan dikurangkan → 55.\nlet pabrik = { gudang: { stok: 40 }, penjualan: { terjual: 15 } }\nlet sisa = pabrik.gudang.stok + pabrik.penjualan.terjual\n',
    '// Salah: penjualan tidak dibaca sama sekali.\nlet pabrik = { gudang: { stok: 40 }, penjualan: { terjual: 15 } }\nlet sisa = pabrik.gudang.stok\n',
  ],
  adegan: {
    pesan: 'Gudang dan toko di satu halaman. Papan menampilkan sisa barang yang kamu hitung.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'sisa',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — ARRAY DI DALAM OBJECT & OBJECT DI DALAM ARRAY (14–17)
// ---------------------------------------------------------------------------

level.push({
  nomor: 14,
  judul: 'Array di dalam object',
  instruksi:
    'Ada object `siswa` dengan `nama` dan `hobi` yang berisi array tiga hobi. Simpan JUMLAH hobinya ke variabel `banyakHobi`.',
  kodeAwal: `let siswa = { nama: "Anindita", hobi: ["membaca", "berenang", "melukis"] }
let banyakHobi = 

`,
  penjelasan: {
    konsep:
      'Nilai properti boleh berupa array. Panjangnya dihitung dengan `.length`, sama seperti array biasa — properti itu hanya dibaca dengan titik lebih dulu.',
    fungsi:
      'Satu hal sering punya banyak nilai sejenis: siswa punya beberapa hobi, pesanan punya beberapa barang, lagu punya beberapa penyanyi. Menyimpannya sebagai array di dalam object menjaga hubungannya.',
    caraPakai:
      'Tulis siswa.hobi untuk mendapat array-nya, lalu .length untuk jumlahnya: siswa.hobi.length.',
    contoh: {
      keterangan: 'Menghitung jumlah barang dalam satu pesanan:',
      kode: 'let pesanan = { pembeli: "Budi", barang: ["kopi", "teh"] }\nlet banyakBarang = pesanan.barang.length\nconsole.log(banyakBarang)',
      hasil: '2',
    },
    jebakan: [
      'Menulis siswa.hobi.length() — length itu sifat, bukan fungsi.',
      'Menulis siswa.length — itu menghitung properti object, bukan isi hobi.',
      'Menghitung panjang nama, bukan panjang array hobi.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'banyakHobi', harapan: 3 },
  solusiAcuan: `let siswa = { nama: "Anindita", hobi: ["membaca", "berenang", "melukis"] }
let banyakHobi = siswa.hobi.length
`,
  skor: skor(3, 1, 3, 3),
  xp: 17,
  petunjuk: [
    'Ambil array-nya dulu: siswa.hobi.',
    'Lalu hitung panjangnya dengan .length.',
    'Hasilnya 3 — jumlah hobi, bukan jumlah huruf nama.',
  ],
  salahUmum: [
    /*
      NAMA SISWA DIBUAT PANJANG ("Anindita") DENGAN SENGAJA.

      Versi pertama memakai "Ani" (3 huruf) dan distraktor #3 menghitung
      `siswa.nama.length`. Hasilnya 3 — SAMA dengan jumlah hobi, sehingga
      pemeriksa `nilai` tidak bisa membedakannya dan menerimanya sebagai benar.
      Itu pola cacat yang sama dengan delapan temuan di P6.

      Dengan "Anindita" (8 huruf), distraktor itu menghasilkan 8 dan langsung
      tertangkap.
    */
    '// Salah: length dipakai sebagai fungsi → galat.\nlet siswa = { nama: "Anindita", hobi: ["membaca", "berenang", "melukis"] }\nlet banyakHobi = siswa.hobi.length()\n',
    '// Salah: menghitung properti object, bukan isi array hobi → 2.\nlet siswa = { nama: "Anindita", hobi: ["membaca", "berenang", "melukis"] }\nlet banyakHobi = siswa.length\n',
    '// Salah: panjang NAMA dihitung, bukan jumlah hobi → 8.\nlet siswa = { nama: "Anindita", hobi: ["membaca", "berenang", "melukis"] }\nlet banyakHobi = siswa.nama.length\n',
  ],
  adegan: {
    pesan: 'Satu anak berdiri, dan di sekelilingnya muncul benda sebanyak hobinya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'bunga', jumlah: 'banyakHobi', baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'banyakHobi',
    gerak: 'tumbuh',
  },
})

level.push({
  nomor: 15,
  judul: 'Object di dalam array',
  instruksi:
    'Ada array `kelas` yang isinya tiga object siswa. Simpan JUMLAH siswa ke variabel `jumlahSiswa`, lalu simpan nama siswa PERTAMA ke variabel `siswaPertama`.',
  kodeAwal: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
// jumlahSiswa = panjang array; siswaPertama = nama dari object pertama.

`,
  penjelasan: {
    konsep:
      'Array boleh berisi object. Panjang array menghitung jumlah object di dalamnya, dan setiap object dicapai dengan indeks lebih dulu, baru nama propertinya: kelas[0].nama.',
    fungsi:
      'Ini bentuk data paling umum di aplikasi nyata: daftar siswa, daftar barang, daftar pesanan. Setiap baris adalah object, dan semuanya dibungkus array.',
    caraPakai:
      'Untuk jumlah: kelas.length. Untuk nama siswa pertama: kelas[0].nama — indeks dulu, lalu titik.',
    contoh: {
      keterangan: 'Membaca nama dari object di dalam array:',
      kode: 'let barang = [{ nama: "Kopi" }, { nama: "Teh" }]\nlet jumlah = barang.length\nlet pertama = barang[0].nama\nconsole.log(jumlah + " " + pertama)',
      hasil: '2 Kopi',
    },
    jebakan: [
      'Menulis kelas.nama — array tidak punya properti nama.',
      'Menulis kelas[0] tanpa .nama — hasilnya object, bukan teks.',
      'Menulis kelas.nama[0] — urutannya terbalik.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'jumlahSiswa', harapan: 3 },
      { tipe: 'nilai', nama: 'siswaPertama', harapan: 'Ani' },
    ],
  },
  solusiAcuan: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
let jumlahSiswa = kelas.length
let siswaPertama = kelas[0].nama
`,
  skor: skor(3, 1, 3, 3),
  xp: 18,
  petunjuk: [
    'jumlahSiswa memakai kelas.length.',
    'siswaPertama: ambil indeks 0 dulu, lalu properti nama.',
    'Tulisnya kelas[0].nama — indeks di dalam kurung siku.',
  ],
  salahUmum: [
    '// Salah: urutan terbalik — array tidak punya properti nama → galat.\nlet kelas = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Citra" }]\nlet jumlahSiswa = kelas.length\nlet siswaPertama = kelas.nama[0]\n',
    '// Salah: berhenti di object, jadi tersimpan seluruh object.\nlet kelas = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Citra" }]\nlet jumlahSiswa = kelas.length\nlet siswaPertama = kelas[0]\n',
    '// Salah: mengambil siswa kedua, bukan pertama.\nlet kelas = [{ nama: "Ani" }, { nama: "Budi" }, { nama: "Citra" }]\nlet jumlahSiswa = kelas.length\nlet siswaPertama = kelas[1].nama\n',
  ],
  adegan: {
    pesan: 'Tiga anak berdiri berjajar — satu untuk setiap object di array-mu.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'jumlahSiswa', baris: 2, tag: 'siswaPertama' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'siswaPertama',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 16,
  judul: 'Menjumlah properti dari banyak object',
  instruksi:
    'Ada array `belanja` berisi tiga object barang, masing-masing punya `harga`. Jumlahkan semua harganya memakai perulangan, lalu simpan ke variabel `total`.',
  kodeAwal: `let belanja = [
  { nama: "Beras", harga: 15000 },
  { nama: "Gula", harga: 12000 },
  { nama: "Kopi", harga: 8000 },
]
// Jumlahkan semua harga memakai for, lalu simpan ke total.

`,
  penjelasan: {
    konsep:
      'Untuk menjumlah properti dari banyak object, dibutuhkan perulangan: setiap indeks dibaca, properti harganya diambil, lalu ditambahkan ke penampung.',
    fungsi:
      'Inilah pekerjaan paling sering di aplikasi: menghitung total dari daftar. Tanpa perulangan, jumlah barang yang berubah-ubah tidak mungkin ditangani.',
    caraPakai:
      'Siapkan total = 0. Lalu for dari 0 sampai belanja.length - 1, dan di dalamnya total += belanja[i].harga.',
    contoh: {
      keterangan: 'Menjumlah harga dari daftar barang:',
      kode: 'let daftar = [{ harga: 2000 }, { harga: 3000 }]\nlet total = 0\nfor (let i = 0; i < daftar.length; i += 1) {\n  total += daftar[i].harga\n}\nconsole.log(total)',
      hasil: '5000',
    },
    jebakan: [
      'Menjumlah object-nya (total += belanja[i]) — bukan angka.',
      'Lupa memulai total dari 0.',
      'Menjumlah hanya satu barang karena perulangannya salah batas (< 1).',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 35000 },
  solusiAcuan: `let belanja = [
  { nama: "Beras", harga: 15000 },
  { nama: "Gula", harga: 12000 },
  { nama: "Kopi", harga: 8000 },
]
let total = 0
for (let i = 0; i < belanja.length; i += 1) {
  total += belanja[i].harga
}
`,
  skor: skor(4, 1, 3, 3),
  xp: 18,
  petunjuk: [
    'Mulai dengan let total = 0.',
    'Ulangi i dari 0 sampai kurang dari belanja.length.',
    'Di dalam perulangan: total += belanja[i].harga.',
  ],
  salahUmum: [
    '// Salah: yang ditambahkan object-nya, bukan harganya → NaN.\nlet belanja = [{ nama: "Beras", harga: 15000 }, { nama: "Gula", harga: 12000 }, { nama: "Kopi", harga: 8000 }]\nlet total = 0\nfor (let i = 0; i < belanja.length; i += 1) {\n  total += belanja[i]\n}\n',
    '// Salah: perulangan berhenti di satu barang → 15000.\nlet belanja = [{ nama: "Beras", harga: 15000 }, { nama: "Gula", harga: 12000 }, { nama: "Kopi", harga: 8000 }]\nlet total = 0\nfor (let i = 0; i < 1; i += 1) {\n  total += belanja[i].harga\n}\n',
    '// Salah: hanya dua barang yang dijumlahkan.\nlet belanja = [{ nama: "Beras", harga: 15000 }, { nama: "Gula", harga: 12000 }, { nama: "Kopi", harga: 8000 }]\nlet total = 0\nfor (let i = 0; i < belanja.length - 1; i += 1) {\n  total += belanja[i].harga\n}\n',
  ],
  adegan: {
    pesan: 'Tiga keranjang di depan pedagang. Papan menampilkan total harga seluruh barang.',
    bawaan: 3,
    makhluk: [
      { jenis: 'keranjang', jumlah: 3, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 17,
  judul: 'Mencari satu object di dalam array',
  instruksi:
    'Ada array `kelas` berisi tiga object siswa dengan `nama` dan `nilai`. Simpan `nilai` siswa yang namanya "Budi" ke variabel `nilaiBudi`.',
  kodeAwal: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
// Budi ada di indeks 1. Simpan nilai miliknya.

`,
  penjelasan: {
    konsep:
      'Setiap object di dalam array dicapai dengan indeksnya. Setelah object-nya didapat, propertinya dibaca dengan titik: kelas[1].nilai.',
    fungsi:
      'Mengambil satu data tertentu dari daftar adalah hal yang paling sering dibutuhkan: nilai satu siswa, harga satu barang, nomor satu pesanan.',
    caraPakai:
      'Hitung dulu posisinya (indeks 1 untuk yang kedua), lalu tulis kelas[1].nilai.',
    contoh: {
      keterangan: 'Mengambil harga barang kedua:',
      kode: 'let barang = [{ harga: 1000 }, { harga: 2500 }]\nlet hargaKedua = barang[1].harga\nconsole.log(hargaKedua)',
      hasil: '2500',
    },
    jebakan: [
      'Menulis kelas.Budi.nilai — nama bukan indeks.',
      'Memakai indeks 0 (Ani) atau 2 (Citra).',
      'Lupa .nilai, sehingga tersimpan seluruh object.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'nilaiBudi', harapan: 80 },
  solusiAcuan: `let kelas = [
  { nama: "Ani", nilai: 90 },
  { nama: "Budi", nilai: 80 },
  { nama: "Citra", nilai: 95 },
]
let nilaiBudi = kelas[1].nilai
`,
  skor: skor(4, 1, 3, 4),
  xp: 18,
  petunjuk: [
    'Budi adalah object KEDUA, jadi indeksnya 1.',
    'Tulis kelas[1] dulu untuk mendapat object-nya.',
    'Lalu tambahkan .nilai: kelas[1].nilai.',
  ],
  salahUmum: [
    '// Salah: indeks 0 adalah Ani, nilainya 90.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet nilaiBudi = kelas[0].nilai\n',
    '// Salah: berhenti di object, bukan nilainya.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet nilaiBudi = kelas[1]\n',
    '// Salah: nama bukan indeks → undefined.\nlet kelas = [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }]\nlet nilaiBudi = kelas.Budi.nilai\n',
  ],
  adegan: {
    pesan: 'Tiga anak berjajar. Papan menampilkan nilai milik siswa yang kamu pilih.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'nilaiBudi',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — Object.keys, Object.values, MEMERIKSA PROPERTI (18–21)
// ---------------------------------------------------------------------------

level.push({
  nomor: 18,
  judul: 'Menghitung isi object dengan Object.keys',
  instruksi:
    'Ada object `hewan` dengan empat properti. Simpan JUMLAH propertinya ke variabel `jumlahProperti` memakai Object.keys.',
  kodeAwal: `let hewan = { nama: "Moli", jenis: "kucing", umur: 3, warna: "putih" }
// Object.keys(hewan) menghasilkan array nama-nama properti.
// Panjang array itu = jumlah properti.

`,
  penjelasan: {
    konsep:
      'Object.keys(object) mengembalikan array berisi NAMA semua properti. Karena hasilnya array, jumlahnya dihitung dengan .length.',
    fungsi:
      'Object sendiri tidak punya .length. Untuk mengetahui berapa banyak data di dalamnya, Object.keys adalah cara bakunya — dipakai saat memeriksa kelengkapan data.',
    caraPakai:
      'Tulis Object.keys(hewan).length. Perhatikan huruf besar O pada Object dan huruf besar K pada keys.',
    contoh: {
      keterangan: 'Menghitung properti sebuah barang:',
      kode: 'let barang = { nama: "Kopi", harga: 20000 }\nlet jumlah = Object.keys(barang).length\nconsole.log(jumlah)',
      hasil: '2',
    },
    jebakan: [
      'Menulis hewan.length — object tidak punya length, hasilnya undefined.',
      'Menulis object.keys dengan o kecil — galat, karena object bukan bawaan JavaScript.',
      'Lupa tanda kurung: Object.keys tanpa (hewan) adalah fungsi, bukan hasil.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'jumlahProperti', harapan: 4 },
  solusiAcuan: `let hewan = { nama: "Moli", jenis: "kucing", umur: 3, warna: "putih" }
let jumlahProperti = Object.keys(hewan).length
`,
  skor: skor(4, 1, 4, 4),
  xp: 19,
  petunjuk: [
    'Gunakan Object.keys(hewan) — O besar, K besar.',
    'Hasilnya array, jadi tambahkan .length.',
    'Hasil akhirnya 4.',
  ],
  salahUmum: [
    '// Salah: object tidak punya properti length → undefined.\nlet hewan = { nama: "Moli", jenis: "kucing", umur: 3, warna: "putih" }\nlet jumlahProperti = hewan.length\n',
    '// Salah: object (o kecil) bukan nama bawaan JavaScript → galat.\nlet hewan = { nama: "Moli", jenis: "kucing", umur: 3, warna: "putih" }\nlet jumlahProperti = object.keys(hewan).length\n',
    '// Salah: menghitung isi array nilai, tetapi salah satu properti terlewat.\nlet hewan = { nama: "Moli", jenis: "kucing", umur: 3, warna: "putih" }\nlet jumlahProperti = Object.keys({ nama: hewan.nama, jenis: hewan.jenis }).length\n',
  ],
  adegan: {
    pesan: 'Papan menampilkan berapa banyak keterangan yang dimiliki hewanmu.',
    bawaan: 1,
    makhluk: [
      { jenis: 'rumput', jumlah: 3, baris: 2 },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'jumlahProperti',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 19,
  judul: 'Mengambil semua nilai dengan Object.values',
  instruksi:
    'Ada object `buah` berisi `nama` "Apel" dan `harga` 5000. Simpan array nilainya ke variabel `nilaiBuah`, lalu tampilkan isi pertama dengan console.log dan isi kedua dengan console.log.',
  kodeAwal: `let buah = { nama: "Apel", harga: 5000 }
// nilaiBuah = Object.values(buah) → array berisi ["Apel", 5000]
// Lalu tampilkan kedua isinya, satu console.log untuk tiap isi.

`,
  penjelasan: {
    konsep:
      'Object.values(object) mengembalikan array berisi NILAI semua properti, tanpa namanya. Urutannya mengikuti urutan properti saat object dibuat.',
    fungsi:
      'Object.values dipakai saat yang dibutuhkan hanya isinya, bukan namanya: menampilkan semua data satu baris, atau menjumlahkan semua angka di dalam object.',
    caraPakai:
      'Tulis Object.values(buah) untuk mendapat array-nya. Setelah itu indeks berlaku seperti array biasa: nilaiBuah[0], nilaiBuah[1].',
    contoh: {
      keterangan: 'Mengambil nilai lalu menampilkan yang pertama:',
      kode: 'let siswa = { nama: "Ani", kelas: "7A" }\nlet nilaiSiswa = Object.values(siswa)\nconsole.log(nilaiSiswa[0])',
      hasil: 'Ani',
    },
    jebakan: [
      'Memakai Object.keys — itu menghasilkan nama properti, bukan nilainya.',
      'Menulis nilaiBuah(0) dengan kurung biasa, bukan kurung siku.',
      'Lupa menyimpan hasilnya, sehingga array tidak pernah dibuat.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'nilaiBuah', harapan: ['Apel', 5000] },
      { tipe: 'console', urutan: ['Apel', '5000'] },
    ],
  },
  solusiAcuan: `let buah = { nama: "Apel", harga: 5000 }
let nilaiBuah = Object.values(buah)
console.log(nilaiBuah[0])
console.log(nilaiBuah[1])
`,
  skor: skor(4, 1, 4, 4),
  xp: 19,
  petunjuk: [
    'Gunakan Object.values(buah).',
    'Hasilnya array: isi pertama "Apel", kedua 5000.',
    'Tampilkan dengan console.log(nilaiBuah[0]) lalu console.log(nilaiBuah[1]).',
  ],
  salahUmum: [
    '// Salah: Object.keys menghasilkan nama properti, bukan nilai.\nlet buah = { nama: "Apel", harga: 5000 }\nlet nilaiBuah = Object.keys(buah)\nconsole.log(nilaiBuah[0])\nconsole.log(nilaiBuah[1])\n',
    '// Salah: kurung biasa, bukan kurung siku → galat.\nlet buah = { nama: "Apel", harga: 5000 }\nlet nilaiBuah = Object.values(buah)\nconsole.log(nilaiBuah(0))\nconsole.log(nilaiBuah(1))\n',
    '// Salah: hanya satu isi yang ditampilkan.\nlet buah = { nama: "Apel", harga: 5000 }\nlet nilaiBuah = Object.values(buah)\nconsole.log(nilaiBuah[0])\n',
  ],
  adegan: {
    pesan: 'Buah di keranjang membawa keterangan yang kamu ambil dari object-nya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      /*
        TANPA TAG. Di level ini pemain memang tidak membuat variabel teks
        tunggal — hasilnya berupa array `nilaiBuah` yang DICETAK dengan
        console.log. `tag` hanya menerima NAMA VARIABEL, jadi menulis
        `nilaiBuah[0]` tidak akan terbaca. Yang tampil di layar adalah dua
        baris keluaran console, dan itu memang bukti yang benar untuk level
        ini.
      */
      { jenis: 'apel', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 20,
  judul: 'Menampilkan nama properti',
  instruksi:
    'Ada object `buku` berisi `judul`, `penulis`, dan `tahun`. Simpan `Object.keys(buku)` ke variabel `kunci`, lalu tampilkan ketiga nama propertinya satu per satu dengan console.log.',
  kodeAwal: `let buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014 }
// kunci = Object.keys(buku) → array nama properti.
// Tampilkan isinya satu per satu.

`,
  penjelasan: {
    konsep:
      'Object.keys menghasilkan array NAMA properti. Karena berupa array, isinya bisa dicetak satu per satu dengan indeks, seperti array biasa.',
    fungsi:
      'Menampilkan nama properti berguna saat kamu perlu tahu data apa saja yang dimiliki sebuah object — misalnya saat memeriksa hasil ambil data dari internet.',
    caraPakai:
      'Simpan Object.keys(buku) ke variabel, lalu cetak kunci[0], kunci[1], kunci[2].',
    contoh: {
      keterangan: 'Menampilkan nama properti sebuah barang:',
      kode: 'let barang = { nama: "Kopi", harga: 20000 }\nlet kunci = Object.keys(barang)\nconsole.log(kunci[0])\nconsole.log(kunci[1])',
      hasil: 'nama\\nharga',
    },
    jebakan: [
      'Memakai Object.values — itu nilainya, bukan namanya.',
      'Mencetak objek kunci utuh, bukan satu per satu.',
      'Mengubah urutan keluaran.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'kunci', harapan: ['judul', 'penulis', 'tahun'] },
      { tipe: 'console', urutan: ['judul', 'penulis', 'tahun'] },
    ],
  },
  solusiAcuan: `let buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014 }
let kunci = Object.keys(buku)
console.log(kunci[0])
console.log(kunci[1])
console.log(kunci[2])
`,
  skor: skor(4, 1, 4, 4),
  xp: 19,
  petunjuk: [
    'kunci = Object.keys(buku).',
    'Isi array itu: "judul", "penulis", "tahun".',
    'Cetak kunci[0], kunci[1], kunci[2] masing-masing satu console.log.',
  ],
  salahUmum: [
    '// Salah: yang diambil nilainya, bukan nama properti.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014 }\nlet kunci = Object.values(buku)\nconsole.log(kunci[0])\nconsole.log(kunci[1])\nconsole.log(kunci[2])\n',
    '// Salah: mencetak array utuh, bukan satu per satu.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014 }\nlet kunci = Object.keys(buku)\nconsole.log(kunci)\n',
    '// Salah: hanya dua nama yang dicetak.\nlet buku = { judul: "Bumi", penulis: "Tere Liye", tahun: 2014 }\nlet kunci = Object.keys(buku)\nconsole.log(kunci[0])\nconsole.log(kunci[1])\n',
  ],
  adegan: {
    pesan: 'Buku di rak. Setiap nama properti yang kamu tampilkan muncul di papannya.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 21,
  judul: 'Memeriksa properti dengan in',
  instruksi:
    'Ada object `hewan` berisi `nama` dan `jenis`, tanpa `umur`. Simpan hasil pemeriksaan apakah object itu punya properti `umur` ke variabel `punyaUmur`.',
  kodeAwal: `let hewan = { nama: "Moli", jenis: "kucing" }
// Kata kunci 'in' memeriksa apakah sebuah properti ADA di dalam object.
// Hasilnya true atau false.

`,
  penjelasan: {
    konsep:
      'Kata kunci in memeriksa keberadaan sebuah properti di dalam object dan menghasilkan boolean: true bila ada, false bila tidak. Namanya ditulis sebagai teks di sebelah kiri.',
    fungsi:
      'Memeriksa keberadaan properti mencegah kesalahan saat membaca data yang mungkin tidak lengkap: apakah alamat sudah diisi, apakah nomor telepon tersedia.',
    caraPakai:
      'Tulis "umur" in hewan. Perhatikan nama properti diapit tanda kutip, sedangkan nama object tidak.',
    contoh: {
      keterangan: 'Memeriksa apakah sebuah barang punya properti diskon:',
      kode: 'let barang = { nama: "Kopi", harga: 20000 }\nlet adaDiskon = "diskon" in barang\nconsole.log(adaDiskon)',
      hasil: 'false',
    },
    jebakan: [
      'Menulis hewan in "umur" — urutannya terbalik.',
      'Lupa tanda kutip pada nama properti.',
      'Memakai includes, yang untuk array, bukan object.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'punyaUmur', harapan: false },
  solusiAcuan: `let hewan = { nama: "Moli", jenis: "kucing" }
let punyaUmur = "umur" in hewan
`,
  skor: skor(4, 1, 4, 4),
  xp: 19,
  petunjuk: [
    'Bentuknya: "umur" in hewan.',
    'Nama properti diapit tanda kutip, nama object tidak.',
    'Karena properti umur tidak ada, hasilnya false.',
  ],
  salahUmum: [
    '// Salah: urutan terbalik → galat sintaks.\nlet hewan = { nama: "Moli", jenis: "kucing" }\nlet punyaUmur = hewan in "umur"\n',
    '// Salah: tanpa tanda kutip, umur dianggap variabel yang belum dibuat → galat.\nlet hewan = { nama: "Moli", jenis: "kucing" }\nlet punyaUmur = umur in hewan\n',
    '// Salah: memeriksa properti yang MEMANG ada, jadi hasilnya true.\nlet hewan = { nama: "Moli", jenis: "kucing" }\nlet punyaUmur = "nama" in hewan\n',
  ],
  adegan: {
    pesan: 'Lampu kandang menyala hanya bila properti yang kamu periksa benar-benar ada.',
    bawaan: 1,
    makhluk: [
      { jenis: 'lampu', jumlah: 1, baris: 1, wujud: { true: 'lampuNyala', false: 'lampuMati' }, wujudDari: 'punyaUmur' },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'punyaUmur',
    gerak: 'diam',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — MENGGABUNG (22–24)
// ---------------------------------------------------------------------------

level.push({
  nomor: 22,
  judul: 'Object tiga tingkat',
  instruksi:
    'Ada object `toko` dengan `gudang: { rak: { stok: 12 } }`. Simpan `toko.gudang.rak.stok` ke variabel `stok`.',
  kodeAwal: `let toko = { nama: "Sumber Rejeki", gudang: { rak: { stok: 12 } } }
let stok = 

`,
  penjelasan: {
    konsep:
      'Object bisa bersarang lebih dari dua tingkat. Setiap tingkat menambah satu titik, dan rantainya dibaca dari luar ke dalam.',
    fungsi:
      'Struktur bertingkat seperti ini meniru kenyataan: toko punya gudang, gudang punya rak, rak punya stok. Dengan begitu data tetap rapi walau bercabang banyak.',
    caraPakai:
      'Tulis toko, titik, gudang, titik, rak, titik, stok — empat nama digabung tiga titik.',
    contoh: {
      keterangan: 'Membaca nilai dari object tiga tingkat:',
      kode: 'let sekolah = { kelas: { rak: { buku: 30 } } }\nlet buku = sekolah.kelas.rak.buku\nconsole.log(buku)',
      hasil: '30',
    },
    jebakan: [
      'Melewatkan satu tingkat, mis. toko.gudang.stok — stok ada di dalam rak.',
      'Menulis terlalu banyak titik di akhir.',
      'Salah ketik nama salah satu tingkat.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'stok', harapan: 12 },
  solusiAcuan: `let toko = { nama: "Sumber Rejeki", gudang: { rak: { stok: 12 } } }
let stok = toko.gudang.rak.stok
`,
  skor: skor(4, 1, 4, 4),
  xp: 20,
  petunjuk: [
    'Rantainya: toko → gudang → rak → stok.',
    'Tulis toko.gudang.rak.stok.',
    'Hasilnya angka 12.',
  ],
  salahUmum: [
    '// Salah: tingkat rak dilewati → undefined.\nlet toko = { nama: "Sumber Rejeki", gudang: { rak: { stok: 12 } } }\nlet stok = toko.gudang.stok\n',
    '// Salah: berhenti di rak, jadi tersimpan object rak.\nlet toko = { nama: "Sumber Rejeki", gudang: { rak: { stok: 12 } } }\nlet stok = toko.gudang.rak\n',
    '// Salah: salah satu tingkat salah ketik → undefined.\nlet toko = { nama: "Sumber Rejeki", gudang: { rak: { stok: 12 } } }\nlet stok = toko.gudang.rak.stock\n',
  ],
  adegan: {
    pesan: 'Rak di dalam gudang toko. Papan menampilkan stok yang kamu baca dari object tiga tingkat.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'stok',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 23,
  judul: 'Object berisi array berisi object',
  instruksi:
    'Ada object `kelas` dengan `nama` dan `siswa` yang berisi array tiga object. Simpan JUMLAH siswa ke variabel `jumlahSiswa`, dan nilai siswa terakhir ke variabel `nilaiTerakhir`.',
  kodeAwal: `let kelas = {
  nama: "7A",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 80 },
    { nama: "Citra", nilai: 95 },
  ],
}
// jumlahSiswa = panjang array siswa di dalam object.
// nilaiTerakhir = nilai dari object terakhir di array itu.

`,
  penjelasan: {
    konsep:
      'Bentuk paling kompleks di materi ini: object berisi array, dan array berisi object. Setiap lapisan dicapai dengan caranya sendiri — titik untuk properti, kurung siku untuk indeks.',
    fungsi:
      'Ini bentuk data yang dikirim aplikasi nyata: satu kelas dengan daftar siswanya, satu pesanan dengan daftar barangnya. Menguasainya berarti bisa membaca data bertingkat apa pun.',
    caraPakai:
      'Jumlah: kelas.siswa.length. Nilai terakhir: kelas.siswa[kelas.siswa.length - 1].nilai — indeks dihitung dulu, lalu propertinya dibaca.',
    contoh: {
      keterangan: 'Membaca data dari object berisi array berisi object:',
      kode: 'let toko = { barang: [{ harga: 1000 }, { harga: 2000 }] }\nlet jumlah = toko.barang.length\nlet terakhir = toko.barang[jumlah - 1].harga\nconsole.log(jumlah + " " + terakhir)',
      hasil: '2 2000',
    },
    jebakan: [
      'Menulis kelas.length — itu bukan array, siswanya ada di kelas.siswa.',
      'Menulis kelas.siswa.length.length — length sudah berupa angka.',
      'Mengambil object terakhir tanpa .nilai, sehingga tersimpan object.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'jumlahSiswa', harapan: 3 },
      { tipe: 'nilai', nama: 'nilaiTerakhir', harapan: 95 },
    ],
  },
  solusiAcuan: `let kelas = {
  nama: "7A",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 80 },
    { nama: "Citra", nilai: 95 },
  ],
}
let jumlahSiswa = kelas.siswa.length
let nilaiTerakhir = kelas.siswa[kelas.siswa.length - 1].nilai
`,
  skor: skor(4, 1, 4, 4),
  xp: 20,
  petunjuk: [
    'Array siswanya ada di kelas.siswa.',
    'Jumlahnya: kelas.siswa.length.',
    'Nilai terakhir: kelas.siswa[kelas.siswa.length - 1].nilai.',
  ],
  salahUmum: [
    '// Salah: kelas bukan array → jumlahSiswa undefined.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet jumlahSiswa = kelas.length\nlet nilaiTerakhir = kelas.siswa[2].nilai\n',
    '// Salah: object terakhir diambil tanpa .nilai.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet jumlahSiswa = kelas.siswa.length\nlet nilaiTerakhir = kelas.siswa[2]\n',
    '// Salah: mengambil siswa pertama, bukan terakhir → 90.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet jumlahSiswa = kelas.siswa.length\nlet nilaiTerakhir = kelas.siswa[0].nilai\n',
  ],
  adegan: {
    pesan: 'Satu kelas, dan tiga anak berdiri di dalamnya. Jumlahnya mengikuti panjang array di dalam object.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 'jumlahSiswa', baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'jumlahSiswa',
    gerak: 'muncul',
  },
})

level.push({
  nomor: 24,
  judul: 'Menjumlah semua nilai siswa',
  instruksi:
    'Ada object `kelas` berisi array `siswa` dengan tiga object. Jumlahkan semua `nilai` siswanya memakai perulangan, lalu simpan ke variabel `total`.',
  kodeAwal: `let kelas = {
  nama: "7A",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 80 },
    { nama: "Citra", nilai: 95 },
  ],
}
// Ulangi array kelas.siswa, jumlahkan properti nilainya ke total.

`,
  penjelasan: {
    konsep:
      'Menjumlah properti dari array yang bersembunyi di dalam object memakai dua langkah sekaligus: ambil array-nya (kelas.siswa), lalu ulangi dan jumlahkan propertinya.',
    fungsi:
      'Menghitung total dari daftar bertingkat adalah pekerjaan nyata: total nilai satu kelas, total belanja satu pesanan, total gaji satu divisi.',
    caraPakai:
      'Simpan array-nya lebih dulu ke variabel untuk memperpendek kode, lalu for dari 0 sampai panjangnya, dan total += daftar[i].nilai.',
    contoh: {
      keterangan: 'Menjumlah harga dari array di dalam object:',
      kode: 'let toko = { barang: [{ harga: 1000 }, { harga: 2000 }] }\nlet daftar = toko.barang\nlet total = 0\nfor (let i = 0; i < daftar.length; i += 1) {\n  total += daftar[i].harga\n}\nconsole.log(total)',
      hasil: '3000',
    },
    jebakan: [
      'Mengulangi object kelas, bukan array siswanya.',
      'Menjumlah object-nya (total += daftar[i]) — bukan angka.',
      'Lupa memulai dari 0.',
    ],
  },
  pemeriksa: { tipe: 'nilai', nama: 'total', harapan: 265 },
  solusiAcuan: `let kelas = {
  nama: "7A",
  siswa: [
    { nama: "Ani", nilai: 90 },
    { nama: "Budi", nilai: 80 },
    { nama: "Citra", nilai: 95 },
  ],
}
let daftar = kelas.siswa
let total = 0
for (let i = 0; i < daftar.length; i += 1) {
  total += daftar[i].nilai
}
`,
  skor: skor(5, 1, 4, 4),
  xp: 20,
  petunjuk: [
    'Ambil array-nya dulu: let daftar = kelas.siswa.',
    'Mulai total dari 0, lalu ulangi i dari 0 sampai daftar.length.',
    'Di dalam perulangan: total += daftar[i].nilai. Hasilnya 265.',
  ],
  salahUmum: [
    '// Salah: yang dijumlahkan object siswa, bukan nilainya → NaN.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet daftar = kelas.siswa\nlet total = 0\nfor (let i = 0; i < daftar.length; i += 1) {\n  total += daftar[i]\n}\n',
    '// Salah: dua siswa saja yang dijumlahkan → 170.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet daftar = kelas.siswa\nlet total = 0\nfor (let i = 0; i < daftar.length - 1; i += 1) {\n  total += daftar[i].nilai\n}\n',
    '// Salah: yang diulang object kelas, sehingga daftar.length undefined → 0.\nlet kelas = { nama: "7A", siswa: [{ nama: "Ani", nilai: 90 }, { nama: "Budi", nilai: 80 }, { nama: "Citra", nilai: 95 }] }\nlet total = 0\nfor (let i = 0; i < kelas.length; i += 1) {\n  total += kelas[i].nilai\n}\n',
  ],
  adegan: {
    pesan: 'Tiga anak di depan papan. Papannya menampilkan jumlah seluruh nilai mereka.',
    bawaan: 3,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// UJIAN (25) — tanpa petunjuk
// ---------------------------------------------------------------------------

level.push({
  nomor: 25,
  judul: 'Ujian: data toko lengkap',
  instruksi:
    'Ada object `toko` dengan `nama` dan `barang: { stok: 20, terjual: 8 }`. Simpan sisa stok (stok dikurangi terjual) ke variabel `sisa`, dan jumlah properti paling luar object `toko` ke variabel `jumlahProperti`.',
  kodeAwal: `let toko = { nama: "Sumber Rejeki", barang: { stok: 20, terjual: 8 } }
// 1. sisa = stok dikurangi terjual (keduanya di dalam barang)
// 2. jumlahProperti = jumlah properti MILIK toko (bukan milik barang)

`,
  penjelasan: {
    konsep:
      'Ujian ini menggabung dua hal: membaca properti bersarang untuk menghitung, dan menghitung properti object dengan Object.keys. Keduanya memakai object yang sama.',
    fungsi:
      'Pekerjaan nyata sering menuntut dua jawaban dari satu data: berapa sisanya, dan berapa banyak keterangan yang dimiliki. Menguasai keduanya membuat satu object bisa menjawab banyak pertanyaan.',
    caraPakai:
      'Sisa: toko.barang.stok - toko.barang.terjual. Jumlah properti paling luar: Object.keys(toko).length — perhatikan yang dihitung hanya properti toko, bukan isi barang.',
    contoh: {
      keterangan: 'Dua hitungan dari satu object:',
      kode: 'let gudang = { nama: "A", isi: { masuk: 30, keluar: 10 } }\nlet sisa = gudang.isi.masuk - gudang.isi.keluar\nlet jumlah = Object.keys(gudang).length\nconsole.log(sisa + " " + jumlah)',
      hasil: '20 2',
    },
    jebakan: [
      'Menghitung Object.keys(toko.barang) — itu properti di dalam barang, bukan milik toko.',
      'Menulis toko.stok — stok ada di dalam barang.',
      'Menjumlahkan stok dan terjual, bukan mengurangkan.',
    ],
  },
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'sisa', harapan: 12 },
      { tipe: 'nilai', nama: 'jumlahProperti', harapan: 2 },
    ],
  },
  solusiAcuan: `let toko = { nama: "Sumber Rejeki", barang: { stok: 20, terjual: 8 } }
let sisa = toko.barang.stok - toko.barang.terjual
let jumlahProperti = Object.keys(toko).length
`,
  skor: skor(5, 3, 4, 4),
  xp: 25,
  petunjuk: [],
  salahUmum: [
    '// Salah: yang dihitung properti di dalam barang, bukan milik toko → 2 juga,\n// tetapi sisanya salah karena stok dibaca langsung dari toko.\nlet toko = { nama: "Sumber Rejeki", barang: { stok: 20, terjual: 8 } }\nlet sisa = toko.stok - toko.terjual\nlet jumlahProperti = Object.keys(toko.barang).length\n',
    '// Salah: dijumlahkan, bukan dikurangkan → 28.\nlet toko = { nama: "Sumber Rejeki", barang: { stok: 20, terjual: 8 } }\nlet sisa = toko.barang.stok + toko.barang.terjual\nlet jumlahProperti = Object.keys(toko).length\n',
    '// Salah: Object.keys dipakai pada nilai teks → jumlahnya 5 (panjang nama).\nlet toko = { nama: "Sumber Rejeki", barang: { stok: 20, terjual: 8 } }\nlet sisa = toko.barang.stok - toko.barang.terjual\nlet jumlahProperti = Object.keys(toko.nama).length\n',
  ],
  adegan: {
    pesan:
      'Toko dengan gudangnya. Papan menampilkan sisa stok yang kamu hitung dari object bersarang.',
    bawaan: 1,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'sisa',
    gerak: 'muncul',
  },
})

export const P7: MateriKonten = {
  kode: 'P7',
  tingkatan: 1,
  urutan: 7,
  nama: 'Object dasar',
  tujuan:
    'Menyimpan data berlabel dengan object, membaca properti, dan menelusuri object bersarang.',
  tahap: [
    'Membuat object & membaca properti',
    'Mengubah & menambah properti',
    'Properti angka & perhitungan',
    'Object bersarang',
    'Array di dalam object & object di dalam array',
    'Object.keys, Object.values & memeriksa properti',
    'Menggabung: data utuh',
  ],
  level,
}

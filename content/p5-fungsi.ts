/**
 * P5 — FUNGSI DASAR. 25 level, 9 tahap.
 *
 * MATERI (`content/daftar-materi.ts`):
 *   "Membuat fungsi, memberi parameter, dan mengembalikan nilai dengan return."
 *
 * TIGA KATA KUNCI: MEMBUAT, MEMBERI PARAMETER, MENGEMBALIKAN NILAI.
 * Bukan tentang mengulang (P4) atau memilih (P3), melainkan tentang MEMBUNGKUS
 * pekerjaan supaya bisa dipakai berkali-kali dengan bahan berbeda.
 *
 * ==================================================================
 * KENAPA P5 MEMAKAI PEMERIKSA `panggil`, BUKAN YANG LAIN
 * ==================================================================
 *
 * P5 adalah materi PERTAMA yang kodenya tidak melakukan apa pun saat dijalankan.
 * Kode P1–P4 langsung bekerja (`let apel = 6`, `for (...)`, `if (...)`). Kode P5
 * hanya MENDEKLARASIKAN sesuatu:
 *
 *     function luasPersegi(sisi) {
 *       return sisi * sisi
 *     }
 *
 * Dijalankan apa adanya, kode itu mencetak KOSONG dan tidak membuat variabel.
 * Solusi yang BENAR akan terlihat persis seperti kode kosong. Karena itu:
 *
 *   - `console` → pemain tidak diminta mencetak; solusi benar terlihat kosong
 *   - `nilai`   → `JSON.stringify(function(){})` menghasilkan `undefined`,
 *                 jadi sandbox selalu melapor "variabel tidak ditemukan"
 *   - `jalan`   → menjalankan kode, tetapi tidak pernah MEMANGGIL fungsinya
 *
 * `panggil` memanggil fungsi pemain dengan BEBERAPA bahan, lalu memeriksa
 * hasilnya. Inilah yang membuat jawaban seperti
 *
 *     function luasPersegi(sisi) { return 25 }     // abaikan parameter
 *
 * GAGAL — dan jawaban itu adalah kesalahan paling umum di materi ini.
 *
 * ==================================================================
 * ATURAN YANG DIPATUHI SETIAP LEVEL
 * ==================================================================
 *
 * 1. `solusiAcuan` WAJIB lulus pemeriksanya sendiri (§8-1).
 * 2. Tiga `salahUmum`, SEMUANYA gagal (§8-2). Untuk P5 artinya: yang
 *    mengabaikan parameter HARUS gagal.
 * 3. Tepat tiga petunjuk; ujian tanpa petunjuk (§8-4, §8-5).
 * 4. `penjelasan.contoh` memakai KASUS LAIN dari soal.
 * 5. VARIABEL ADEGAN WAJIB DIBUAT PEMAIN.
 *    `__hasil` adalah variabel internal sandbox — pemain tidak pernah
 *    menulisnya, dan `tests/adegan-semua-materi.test.ts` menolaknya dengan
 *    benar. Karena itu setiap level meminta pemain MENYIMPAN hasil fungsi ke
 *    variabel bernama, dan variabel itulah yang menggerakkan adegan. Ini juga
 *    kebiasaan yang benar untuk diajarkan: hasil fungsi disimpan dulu, baru
 *    dipakai.
 * 6. Skor naik monoton dari 4 sampai 12.
 */
import type { NilaiBahan, Pemeriksa } from '@/lib/periksa'
import type { LevelKonten, MateriKonten, Skor } from '@/lib/tipe'

/** Empat sumbu kesulitan, ditulis berurutan supaya mudah dibandingkan. */
function skor(langkah: number, bantuan: number, konsep: number, kebebasan: number): Skor {
  return { langkah, bantuan, konsep, kebebasan }
}

/**
 * Satu kasus panggilan: bahan masuk, hasil yang diharapkan, dan variabel adegan
 * yang ikut diperiksa.
 *
 * KENAPA VARIABEL ADEGAN DIPERIKSA DI DALAM KASUS: tanpa itu, adegan bisa diam
 * padahal jawabannya "benar" — mis. fungsi benar tetapi hasilnya tidak pernah
 * disimpan ke variabel yang diminta soal. Itu cacat yang paling sering lolos,
 * karena tes JSDOM tidak menjalankan sandbox.
 */
function kasus(
  bahan: NilaiBahan[],
  harapan: number | string | boolean,
  adegan: { nama: string; nilai: number | string | boolean },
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
// TAHAP 1 — FUNGSI PERTAMA (1–3)
// ---------------------------------------------------------------------------

level.push({
  nomor: 1,
  judul: 'Membuat fungsi pertama',
  instruksi:
    'Buat fungsi `sapa` tanpa parameter yang mengembalikan teks "Halo, petualang!". Lalu panggil fungsinya dan simpan hasilnya di variabel `sapaan`.',
  kodeAwal: `// Soal ini tidak meminta kamu MENCETAK apa pun.
// Kamu diminta MEMBUAT fungsi bernama sapa.
// Bentuknya:  function nama() { return ... }
// Tanpa return, fungsi tidak memberi hasil apa pun.

`,
  solusiAcuan: `function sapa() {
  return "Halo, petualang!"
}

let sapaan = sapa()
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'sapa',
    kasus: [
      kasus([], 'Halo, petualang!', { nama: 'sapaan', nilai: 'Halo, petualang!' }),
      kasus([], 'Halo, petualang!', { nama: 'sapaan', nilai: 'Halo, petualang!' }),
      kasus([], 'Halo, petualang!', { nama: 'sapaan', nilai: 'Halo, petualang!' }),
    ],
  },
  skor: skor(0, 3, 0, 0),
  xp: 10,
  petunjuk: [
    'Mulai dengan `function sapa() {`.',
    'Di dalamnya, tulis `return "Halo, petualang!"`.',
    'Lalu di luar fungsi: `let sapaan = sapa()`.',
  ],
  salahUmum: [
    'function sapa() {\n  "Halo, petualang!"\n}\n\nlet sapaan = sapa()\n',
    'function sapa() {\n  console.log("Halo, petualang!")\n}\n\nlet sapaan = sapa()\n',
    'const sapa = "Halo, petualang!"\nlet sapaan = sapa\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi adalah blok pekerjaan yang diberi nama, supaya kamu bisa memakainya berulang kali tanpa menulis ulang isinya.',
    fungsi:
      'Tanpa fungsi, menampilkan sapaan di lima tempat berarti menulis teks yang sama lima kali. Kalau teksnya berubah, kamu harus mengubah lima tempat, dan cepat atau lambat satu terlewat.',
    caraPakai:
      'Tulis `function nama() {` lalu isi pekerjaannya, lalu tutup dengan `}`. Kalau fungsi itu harus MENGHASILKAN sesuatu, tulis `return` diikuti nilainya.',
    contoh: {
      keterangan: 'Fungsi tanpa parameter yang mengembalikan kalimat perpisahan — kasus lain dari soal.',
      kode: 'function pamit() {\n  return "Sampai jumpa!"\n}\n\nlet ucapan = pamit()\nconsole.log(ucapan)',
      hasil: 'Sampai jumpa!',
    },
    jebakan: [
      'Lupa `return` — fungsinya berjalan, tetapi hasilnya `undefined`.',
      'Menulis nama fungsi dengan spasi, mis. `function sapa aku()`.',
      'Memakai `console.log` di dalam fungsi padahal soal meminta fungsi MENGEMBALIKAN nilai.',
    ],
  },
  adegan: {
    pesan: 'Penduduk desa menunggu sapaan. Panggil fungsimu, dan mereka membalas.',
    variabelTeks: 'sapaan',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'penunggu gerbang' },
      { jenis: 'kupuKupu', jumlah: 2, label: 'kabar baik' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 2,
  judul: 'Memanggil fungsi',
  instruksi:
    'Fungsi `nyalaApi` sudah tersedia di kode awal. Panggil fungsi itu, lalu simpan hasilnya ke variabel bernama `warnaApi`.',
  kodeAwal: `// Fungsi ini SUDAH dibuat untukmu — jangan diubah.
function nyalaApi() {
  return "jingga"
}

// Tugasmu: panggil fungsinya, simpan hasilnya di variabel warnaApi.
// Bentuknya:  let warnaApi = nyalaApi()

`,
  solusiAcuan: `function nyalaApi() {
  return "jingga"
}

let warnaApi = nyalaApi()
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'nyalaApi',
    kasus: [
      kasus([], 'jingga', { nama: 'warnaApi', nilai: 'jingga' }),
      kasus([], 'jingga', { nama: 'warnaApi', nilai: 'jingga' }),
      kasus([], 'jingga', { nama: 'warnaApi', nilai: 'jingga' }),
    ],
  },
  skor: skor(1, 2, 1, 0),
  xp: 10,
  petunjuk: [
    'Memanggil fungsi berarti menulis namanya diikuti `()`.',
    'Untuk menyimpan hasilnya, tulis `let warnaApi = ` lalu nama fungsinya.',
    'Hasil akhirnya: `let warnaApi = nyalaApi()`.',
  ],
  salahUmum: [
    'let warnaApi = nyalaApi\n',
    'let warnaApi = "jingga"\n',
    'nyalaApi()\n',
  ],
  penjelasan: {
    konsep:
      'Memanggil fungsi berarti MENJALANKAN isinya. Tanda `()` adalah pembeda antara "fungsi ini" dan "jalankan fungsi ini".',
    fungsi:
      'Fungsi yang dibuat tetapi tidak pernah dipanggil sama seperti resep yang disimpan di laci: benar, tetapi tidak menghasilkan makanan.',
    caraPakai:
      'Tulis nama fungsinya, lalu `()`. Kalau hasilnya perlu disimpan, taruh di kiri dengan `let nama = `.',
    contoh: {
      keterangan: 'Fungsi yang mengembalikan angka, lalu hasilnya dipakai untuk menghitung — kasus lain dari soal.',
      kode: 'function jumlahKaki() {\n  return 4\n}\n\nlet total = jumlahKaki() + 2\nconsole.log(total)',
      hasil: '6',
    },
    jebakan: [
      'Menulis `nyalaApi` tanpa `()` — itu mengambil fungsinya, bukan hasilnya.',
      'Menulis `nyalaApi()` tanpa menyimpannya, padahal soal meminta hasilnya disimpan.',
      'Memberi nama variabel yang berbeda dari yang diminta soal.',
    ],
  },
  adegan: {
    pesan: 'Api unggun padam. Panggil fungsinya, dan apinya menyala.',
    variabelTeks: 'warnaApi',
    makhluk: [
      { jenis: 'kupuKupu', jumlah: 1, label: 'percikan api' },
      { jenis: 'kuraKura', jumlah: 1, label: 'penjaga api' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 3,
  judul: 'Memakai hasil fungsi',
  instruksi:
    'Buat fungsi `namaHutan` tanpa parameter yang mengembalikan teks "Hutan Pinus". Lalu simpan hasilnya di variabel `papanNama`.',
  kodeAwal: `// Dua langkah:
//   1. buat fungsi namaHutan() yang mengembalikan "Hutan Pinus"
//   2. simpan hasilnya:  let papanNama = namaHutan()

`,
  solusiAcuan: `function namaHutan() {
  return "Hutan Pinus"
}

let papanNama = namaHutan()
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'namaHutan',
    kasus: [
      kasus([], 'Hutan Pinus', { nama: 'papanNama', nilai: 'Hutan Pinus' }),
      kasus([], 'Hutan Pinus', { nama: 'papanNama', nilai: 'Hutan Pinus' }),
      kasus([], 'Hutan Pinus', { nama: 'papanNama', nilai: 'Hutan Pinus' }),
    ],
  },
  skor: skor(1, 2, 1, 1),
  xp: 11,
  petunjuk: [
    'Buat fungsinya dulu, persis seperti level sebelumnya.',
    'Setelah kurung kurawal penutup fungsinya, tulis `let papanNama = namaHutan()`.',
    'Perhatikan: yang disimpan adalah HASIL panggilan, jadi harus ada `()`.',
  ],
  salahUmum: [
    'function namaHutan() {\n  return "Hutan Pinus"\n}\n\nlet papanNama = namaHutan\n',
    'function namaHutan() {\n  console.log("Hutan Pinus")\n}\n\nlet papanNama = namaHutan()\n',
    'let papanNama = "Hutan Pinus"\n',
  ],
  penjelasan: {
    konsep:
      'Nilai yang dikembalikan `return` bisa langsung dicetak, disimpan, atau dihitung — ia adalah NILAI biasa, bukan sesuatu yang khusus.',
    fungsi:
      'Ini yang membuat fungsi berguna: hasilnya bisa dirangkai dengan pekerjaan lain.',
    caraPakai:
      'Panggil fungsinya di kanan tanda sama dengan: `let hasil = namaFungsi()`.',
    contoh: {
      keterangan: 'Hasil fungsi disimpan lalu dirangkai dengan kalimat lain — kasus lain dari soal.',
      kode: 'function namaSungai() {\n  return "Sungai Serayu"\n}\n\nlet lokasi = namaSungai()\nconsole.log("Kami berkemah di " + lokasi)',
      hasil: 'Kami berkemah di Sungai Serayu',
    },
    jebakan: [
      '`let x = namaHutan` menyimpan FUNGSINYA, bukan teksnya.',
      'Menaruh `console.log` di dalam fungsi padahal soal meminta hasil disimpan.',
    ],
  },
  adegan: {
    pesan: 'Papan nama hutan kosong. Isi lewat fungsimu.',
    variabelTeks: 'papanNama',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 3, label: 'pinus' },
      { jenis: 'burung', jumlah: 1, tag: 'papanNama' },
    ],
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 2 — PARAMETER (4–6)
// ---------------------------------------------------------------------------

level.push({
  nomor: 4,
  judul: 'Satu parameter',
  instruksi:
    'Buat fungsi `kaliDua` dengan satu parameter `angka` yang mengembalikan `angka` dikali dua. Lalu panggil dengan bahan 7 dan simpan hasilnya di `hasilKali`.',
  kodeAwal: `// Parameter adalah "lubang" tempat bahan masuk.
// function kaliDua(angka) { ... }  <-- angka adalah parameter
//
// Soal akan memanggil fungsimu dengan BEBERAPA angka berbeda,
// jadi hasilnya harus benar untuk angka apa pun — bukan hanya satu.

`,
  solusiAcuan: `function kaliDua(angka) {
  return angka * 2
}

let hasilKali = kaliDua(7)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'kaliDua',
    kasus: [
      kasus([7], 14, { nama: 'hasilKali', nilai: 14 }),
      kasus([0], 0, { nama: 'hasilKali', nilai: 14 }),
      kasus([-3], -6, { nama: 'hasilKali', nilai: 14 }),
    ],
  },
  skor: skor(1, 3, 1, 1),
  xp: 11,
  petunjuk: [
    'Tulis `function kaliDua(angka) {`.',
    'Parameter `angka` hanya bisa dipakai DI DALAM kurung kurawal fungsi itu.',
    'Kembalikan hasilnya: `return angka * 2`, lalu `let hasilKali = kaliDua(7)`.',
  ],
  salahUmum: [
    'function kaliDua(angka) {\n  return 14\n}\n\nlet hasilKali = kaliDua(7)\n',
    'function kaliDua(angka) {\n  return 7 * 2\n}\n\nlet hasilKali = kaliDua(7)\n',
    'function kaliDua() {\n  return angka * 2\n}\n\nlet hasilKali = kaliDua(7)\n',
  ],
  penjelasan: {
    konsep:
      'Parameter adalah nama tempat bahan masuk ke dalam fungsi. Setiap kali fungsi dipanggil dengan bahan berbeda, parameter berisi bahan itu.',
    fungsi:
      'Dengan parameter, satu fungsi bisa dipakai untuk angka berapa pun. Tanpa parameter, kamu butuh satu fungsi untuk setiap angka yang mungkin.',
    caraPakai:
      'Tulis namanya di dalam kurung setelah nama fungsi: `function kaliDua(angka)`. Lalu pakai `angka` di dalam badan fungsi.',
    contoh: {
      keterangan: 'Satu parameter untuk menambah sepuluh — kasus lain dari soal.',
      kode: 'function tambahSepuluh(nilai) {\n  return nilai + 10\n}\n\nlet satu = tambahSepuluh(5)\nconsole.log(satu)',
      hasil: '15',
    },
    jebakan: [
      'Menulis angka mati di dalam fungsi (`return 14`) — benar untuk satu bahan saja.',
      'Lupa mencantumkan parameter di kurung, sehingga `angka` tidak dikenal.',
      'Menulis `return` di luar fungsi.',
    ],
  },
  adegan: {
    pesan: 'Seorang pengrajin menakar bahan. Berapa pun bahannya, aturannya sama.',
    variabelAngka: 'hasilKali',
    makhluk: [
      { jenis: 'kelinci', jumlah: 1, label: 'pengrajin' },
      { jenis: 'rumput', jumlah: 2, label: 'bahan' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 5,
  judul: 'Dua parameter',
  instruksi:
    'Buat fungsi `tambah` dengan dua parameter `a` dan `b` yang mengembalikan jumlah keduanya. Lalu panggil dengan 3 dan 4, simpan hasilnya di `jumlah`.',
  kodeAwal: `// Dua parameter dipisahkan koma:  function tambah(a, b)
// Urutannya penting: bahan pertama masuk ke a, bahan kedua ke b.

`,
  solusiAcuan: `function tambah(a, b) {
  return a + b
}

let jumlah = tambah(3, 4)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'tambah',
    kasus: [
      kasus([3, 4], 7, { nama: 'jumlah', nilai: 7 }),
      kasus([10, 1], 11, { nama: 'jumlah', nilai: 7 }),
      kasus([-5, 5], 0, { nama: 'jumlah', nilai: 7 }),
    ],
  },
  skor: skor(1, 3, 1, 1),
  xp: 12,
  petunjuk: [
    'Dua parameter dipisah koma: `function tambah(a, b) {`.',
    'Di dalam fungsi, `a` dan `b` bisa dipakai seperti variabel biasa.',
    'Kembalikan `a + b`, lalu `let jumlah = tambah(3, 4)`.',
  ],
  salahUmum: [
    'function tambah(a, b) {\n  return a - b\n}\n\nlet jumlah = tambah(3, 4)\n',
    'function tambah(a, b) {\n  return a + a\n}\n\nlet jumlah = tambah(3, 4)\n',
    'function tambah(a) {\n  return a + b\n}\n\nlet jumlah = tambah(3, 4)\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi bisa menerima lebih dari satu bahan. Urutan parameter menentukan bahan mana yang masuk ke mana.',
    fungsi:
      'Hampir semua hitungan nyata butuh lebih dari satu angka: harga dan jumlah, panjang dan lebar, berat dan jarak.',
    caraPakai:
      'Pisahkan parameter dengan koma di dalam kurung, lalu pakai namanya di dalam badan fungsi.',
    contoh: {
      keterangan: 'Dua parameter untuk menghitung luas persegi panjang — kasus lain dari soal.',
      kode: 'function luasPersegiPanjang(panjang, lebar) {\n  return panjang * lebar\n}\n\nlet luas = luasPersegiPanjang(6, 4)\nconsole.log(luas)',
      hasil: '24',
    },
    jebakan: [
      'Urutan parameter tertukar saat dipakai di dalam fungsi.',
      'Lupa koma di antara parameter.',
      'Menulis parameter kedua tetapi tidak memakainya.',
    ],
  },
  adegan: {
    pesan: 'Dua keranjang bahan digabung di meja kerja.',
    variabelAngka: 'jumlah',
    makhluk: [
      { jenis: 'kelinci', jumlah: 1, label: 'pekerja' },
      { jenis: 'bunga', jumlah: 2, label: 'bahan' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 6,
  judul: 'Parameter atau nilai mati?',
  instruksi:
    'Buat fungsi `kelilingPersegi` dengan parameter `sisi` yang mengembalikan `sisi` dikali 4. Lalu panggil dengan sisi 5 dan simpan hasilnya di `keliling`.',
  kodeAwal: `// Jawaban yang PALING SERING salah di soal seperti ini:
//   function kelilingPersegi(sisi) { return 20 }   <-- hanya benar untuk sisi 5
//
// Fungsimu harus benar untuk SETIAP sisi yang diberikan.

`,
  solusiAcuan: `function kelilingPersegi(sisi) {
  return sisi * 4
}

let keliling = kelilingPersegi(5)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'kelilingPersegi',
    kasus: [
      kasus([5], 20, { nama: 'keliling', nilai: 20 }),
      kasus([2], 8, { nama: 'keliling', nilai: 20 }),
      kasus([11], 44, { nama: 'keliling', nilai: 20 }),
    ],
  },
  skor: skor(1, 2, 1, 2),
  xp: 12,
  petunjuk: [
    'Pakai parameter `sisi` di dalam hitunganmu.',
    'Keliling persegi = 4 × sisi.',
    'Tulis `return sisi * 4`, lalu `let keliling = kelilingPersegi(5)`.',
  ],
  salahUmum: [
    'function kelilingPersegi(sisi) {\n  return 20\n}\n\nlet keliling = kelilingPersegi(5)\n',
    'function kelilingPersegi(sisi) {\n  return 5 * 4\n}\n\nlet keliling = kelilingPersegi(5)\n',
    'function kelilingPersegi(sisi) {\n  return sisi * sisi\n}\n\nlet keliling = kelilingPersegi(5)\n',
  ],
  penjelasan: {
    konsep:
      'Nilai mati adalah angka yang ditulis langsung. Ia berhasil untuk satu bahan, lalu gagal untuk bahan lain.',
    fungsi:
      'Inilah alasan fungsi punya parameter sejak awal. Kalau jawabanmu bisa ditulis tanpa memakai parameter, biasanya ada yang salah.',
    caraPakai:
      'Setiap kali kamu menulis angka di dalam fungsi, tanyakan: "angka ini seharusnya berasal dari parameter mana?"',
    contoh: {
      keterangan: 'Fungsi yang memakai parameternya, bukan angka mati — kasus lain dari soal.',
      kode: 'function kelilingSegitigaSama(sisi) {\n  return sisi * 3\n}\n\nlet pagar = kelilingSegitigaSama(7)\nconsole.log(pagar)',
      hasil: '21',
    },
    jebakan: [
      'Menguji kodenya sendiri di kepala dengan satu angka, lalu puas.',
      'Menulis `sisi = 5` di dalam fungsi — itu menimpa bahan yang masuk.',
    ],
  },
  adegan: {
    pesan: 'Pagar kebun diukur ulang. Setiap sisi berbeda, aturannya tetap.',
    variabelAngka: 'keliling',
    makhluk: [
      { jenis: 'lebah', jumlah: 4, label: 'sisi pagar' },
      { jenis: 'kelinci', jumlah: 1, label: 'tukang ukur' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 3 — RETURN (7–9)
// ---------------------------------------------------------------------------

level.push({
  nomor: 7,
  judul: 'Beda return dan console.log',
  instruksi:
    'Buat fungsi `hargaSetelahPajak` dengan parameter `harga` yang mengembalikan `harga` ditambah 10% dari `harga`. Jangan mencetak di dalam fungsi. Lalu simpan hasil untuk harga 20000 di `hargaAkhir`.',
  kodeAwal: `// return  = memberi nilai KELUAR dari fungsi (bisa disimpan & dihitung)
// console.log = hanya MENAMPILKAN, nilainya tetap undefined
//
// harga + 10% dari harga  =  harga + harga * 0.1

`,
  solusiAcuan: `function hargaSetelahPajak(harga) {
  return harga + harga * 0.1
}

let hargaAkhir = hargaSetelahPajak(20000)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'hargaSetelahPajak',
    kasus: [
      kasus([20000], 22000, { nama: 'hargaAkhir', nilai: 22000 }),
      kasus([10000], 11000, { nama: 'hargaAkhir', nilai: 22000 }),
      kasus([0], 0, { nama: 'hargaAkhir', nilai: 22000 }),
    ],
  },
  skor: skor(2, 2, 1, 2),
  xp: 13,
  petunjuk: [
    'Pajak 10% ditulis `harga * 0.1`.',
    'Kembalikan `harga + harga * 0.1`.',
    'Di luar fungsi: `let hargaAkhir = hargaSetelahPajak(20000)`.',
  ],
  salahUmum: [
    'function hargaSetelahPajak(harga) {\n  console.log(harga + harga * 0.1)\n}\n\nlet hargaAkhir = hargaSetelahPajak(20000)\n',
    'function hargaSetelahPajak(harga) {\n  return 22000\n}\n\nlet hargaAkhir = hargaSetelahPajak(20000)\n',
    'function hargaSetelahPajak(harga) {\n  return harga + 10\n}\n\nlet hargaAkhir = hargaSetelahPajak(20000)\n',
  ],
  penjelasan: {
    konsep:
      '`return` MENGELUARKAN nilai dari fungsi sehingga bisa disimpan atau dihitung. `console.log` hanya menampilkannya di layar dan meninggalkan `undefined`.',
    fungsi:
      'Kalau fungsi hanya mencetak, hasilnya tidak bisa dipakai untuk apa pun. Kamu tidak bisa menjumlahkan sesuatu yang hanya tampil di layar.',
    caraPakai:
      'Kalau hasilnya akan dipakai lagi, pakai `return`. Kalau hanya ingin dilihat manusia, `console.log` cukup.',
    contoh: {
      keterangan: 'Diskon 20%, memakai return supaya hasilnya bisa dihitung lagi — kasus lain dari soal.',
      kode: 'function hargaDiskon(harga) {\n  return harga - harga * 0.2\n}\n\nlet bayar = hargaDiskon(50000)\nconsole.log(bayar)',
      hasil: '40000',
    },
    jebakan: [
      'Menaruh `console.log` di dalam fungsi lalu berharap hasilnya bisa dipakai.',
      'Menghitung pajak sebagai `harga + 10` — itu menambah 10 rupiah, bukan 10 persen.',
    ],
  },
  adegan: {
    pesan: 'Pedagang menghitung ulang harga di papannya.',
    variabelAngka: 'hargaAkhir',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'pedagang' },
      { jenis: 'keranjang', jumlah: 2, label: 'dagangan' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 8,
  judul: 'Return menghentikan fungsi',
  instruksi:
    'Buat fungsi `cekSuhu` dengan parameter `derajat` yang mengembalikan "panas" bila `derajat` 30 atau lebih, dan "sejuk" bila kurang dari 30. Lalu simpan hasil untuk 34 di `keadaan`.',
  kodeAwal: `// return TIDAK HANYA memberi nilai — ia juga MENGHENTIKAN fungsi.
// Baris setelah return yang dijalankan tidak akan dieksekusi.
//
// Dua cabang, dua return:
//   if (derajat >= 30) { return "panas" }
//   return "sejuk"

`,
  solusiAcuan: `function cekSuhu(derajat) {
  if (derajat >= 30) {
    return "panas"
  }
  return "sejuk"
}

let keadaan = cekSuhu(34)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'cekSuhu',
    kasus: [
      kasus([34], 'panas', { nama: 'keadaan', nilai: 'panas' }),
      kasus([20], 'sejuk', { nama: 'keadaan', nilai: 'panas' }),
      kasus([30], 'panas', { nama: 'keadaan', nilai: 'panas' }),
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 13,
  petunjuk: [
    'Periksa dulu `if (derajat >= 30)`, kembalikan "panas" di dalamnya.',
    'Setelah kurung kurawal `if`, tulis `return "sejuk"` — itu untuk semua kasus lain.',
    'Di luar fungsi: `let keadaan = cekSuhu(34)`.',
  ],
  salahUmum: [
    'function cekSuhu(derajat) {\n  if (derajat >= 30) {\n    return "panas"\n  }\n  return "panas"\n}\n\nlet keadaan = cekSuhu(34)\n',
    'function cekSuhu(derajat) {\n  console.log(derajat >= 30 ? "panas" : "sejuk")\n}\n\nlet keadaan = cekSuhu(34)\n',
    'function cekSuhu(derajat) {\n  return "panas"\n}\n\nlet keadaan = cekSuhu(34)\n',
  ],
  penjelasan: {
    konsep:
      '`return` menghentikan fungsi saat itu juga. Sisa baris di bawahnya tidak dijalankan.',
    fungsi:
      'Karena itu `return` sering dipakai sebagai jalan keluar lebih awal: kalau syaratnya sudah terpenuhi, tidak perlu memeriksa lagi.',
    caraPakai:
      'Letakkan `return` untuk kasus khusus di atas, lalu `return` terakhir untuk semua kasus sisanya.',
    contoh: {
      keterangan: 'Penjaga lebih awal: kalau kosong, langsung keluar — kasus lain dari soal.',
      kode: 'function statusStok(jumlah) {\n  if (jumlah === 0) {\n    return "habis"\n  }\n  return "tersedia"\n}\n\nlet stok = statusStok(0)\nconsole.log(stok)',
      hasil: 'habis',
    },
    jebakan: [
      'Dua `return` di cabang yang sama — yang kedua tidak akan pernah tercapai.',
      'Lupa `return` terakhir, sehingga kasus lain menghasilkan `undefined`.',
      'Memakai `console.log` lalu tetap menulis `return` kosong.',
    ],
  },
  adegan: {
    pesan: 'Termometer di tepi kolam menentukan keadaan hari.',
    variabelTeks: 'keadaan',
    makhluk: [
      { jenis: 'termometer', jumlah: 1, label: 'suhu' },
      { jenis: 'kodok', jumlah: 2, label: 'penghuni kolam' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 9,
  judul: 'Mengembalikan angka, bukan teks',
  instruksi:
    'Buat fungsi `sisaBagi` dengan dua parameter `angka` dan `pembagi` yang mengembalikan SISA pembagian (pakai operator `%`). Lalu simpan hasil untuk 17 dibagi 5 di `sisa`.',
  kodeAwal: `// Operator % memberi SISA pembagian, bukan hasil bagi.
//   17 % 5  ->  2   (karena 17 = 3 x 5 + 2)
//
// Hasilnya harus ANGKA. Kalau kamu mengubahnya jadi teks,
// hasil itu tidak bisa dipakai untuk hitungan berikutnya.

`,
  solusiAcuan: `function sisaBagi(angka, pembagi) {
  return angka % pembagi
}

let sisa = sisaBagi(17, 5)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'sisaBagi',
    kasus: [
      kasus([17, 5], 2, { nama: 'sisa', nilai: 2 }),
      kasus([10, 3], 1, { nama: 'sisa', nilai: 2 }),
      kasus([8, 4], 0, { nama: 'sisa', nilai: 2 }),
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 13,
  petunjuk: [
    'Operator sisa pembagian adalah `%`, bukan `/`.',
    'Kembalikan `angka % pembagi`.',
    'Di luar fungsi: `let sisa = sisaBagi(17, 5)`.',
  ],
  salahUmum: [
    'function sisaBagi(angka, pembagi) {\n  return angka / pembagi\n}\n\nlet sisa = sisaBagi(17, 5)\n',
    'function sisaBagi(angka, pembagi) {\n  return 2\n}\n\nlet sisa = sisaBagi(17, 5)\n',
    'function sisaBagi(angka, pembagi) {\n  return String(angka % pembagi)\n}\n\nlet sisa = sisaBagi(17, 5)\n',
  ],
  penjelasan: {
    konsep:
      'Nilai kembalian punya TIPE. Fungsi yang mengembalikan angka memberi angka; kalau diubah jadi teks, ia tidak bisa dipakai berhitung.',
    fungsi:
      'Ini sering tidak terlihat sampai kamu mencoba menghitung lagi dengan hasilnya, lalu mendapat `"2" + 1 = "21"`.',
    caraPakai:
      'Kembalikan nilainya apa adanya, tanpa membungkusnya dengan `String()` atau tanda kutip.',
    contoh: {
      keterangan: 'Fungsi yang tetap mengembalikan angka meski hasilnya bulat — kasus lain dari soal.',
      kode: 'function bagiBulat(angka, pembagi) {\n  return Math.floor(angka / pembagi)\n}\n\nlet hasil = bagiBulat(17, 5)\nconsole.log(hasil + 1)',
      hasil: '4',
    },
    jebakan: [
      'Memakai `/` padahal soal meminta sisa — hasilnya 3.4, bukan 2.',
      'Membungkus hasil dengan `String(...)`.',
      'Menuliskan angka hasilnya langsung.',
    ],
  },
  adegan: {
    pesan: 'Batu dibagi rata ke dalam lubang. Sisanya ditaruh di papan.',
    variabelAngka: 'sisa',
    makhluk: [
      { jenis: 'kuraKura', jumlah: 1, label: 'penjaga batu' },
      { jenis: 'rumput', jumlah: 5, label: 'lubang' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 4 — TANPA RETURN (10–11)
// ---------------------------------------------------------------------------

level.push({
  nomor: 10,
  judul: 'Fungsi tanpa return',
  instruksi:
    'Buat fungsi `catatNama` dengan parameter `nama` yang mencetak "Mencatat: " diikuti `nama` (tanpa mengembalikan apa pun). Aplikasi akan memanggilnya dengan beberapa nama, jadi pastikan yang dicetak berasal dari parameter.',
  kodeAwal: `// Tidak semua fungsi perlu return.
// Fungsi yang tugasnya HANYA menampilkan sesuatu cukup memakai console.log.
// Fungsi seperti ini mengembalikan undefined - dan itu wajar.
//
// Soal akan memanggil fungsimu dengan LEBIH DARI SATU nama, jadi
// nama yang dicetak harus berasal dari parameter, bukan ditulis mati.

`,
  solusiAcuan: `function catatNama(nama) {
  console.log("Mencatat: " + nama)
}
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'catatNama',
    kasus: [
      {
        argumen: ['Budi'],
        harap: { tipe: 'console', urutan: ['Mencatat: Budi'] },
      },
      {
        argumen: ['Sari'],
        harap: { tipe: 'console', urutan: ['Mencatat: Sari'] },
      },
      {
        argumen: [''],
        harap: { tipe: 'console', urutan: ['Mencatat: '] },
      },
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 14,
  petunjuk: [
    'Fungsi `catatNama` mencetak "Mencatat: " diikuti parameternya.',
    'Di dalam fungsi: `console.log("Mencatat: " + nama)`.',
    'Tidak perlu `return` dan tidak perlu memanggil fungsinya — soal ini memang begitu.',
  ],
  salahUmum: [
    'function catatNama(nama) {\n  console.log("Mencatat")\n}\n',
    'function catatNama(nama) {\n  return "Mencatat: " + nama\n}\n',
    'function catatNama(nama) {\n  console.log("Mencatat: Budi")\n}\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi yang tidak menulis `return` mengembalikan `undefined`. Itu bukan kesalahan — memang ada pekerjaan yang hanya perlu ditampilkan.',
    fungsi:
      'Mengetahui bedanya membuatmu tahu kapan memakai `return` dan kapan cukup `console.log`.',
    caraPakai:
      'Kalau hasilnya tidak akan dipakai untuk hitungan lagi, `console.log` saja cukup.',
    contoh: {
      keterangan: 'Fungsi yang hanya mengumumkan sesuatu — kasus lain dari soal.',
      kode: 'function umumkan(pesan) {\n  console.log("Pengumuman: " + pesan)\n}\n\numumkan("Hutan ditutup")',
      hasil: 'Pengumuman: Hutan ditutup',
    },
    jebakan: [
      'Menulis `return` lalu mengharapkan teksnya tercetak — `return` tidak mencetak apa pun.',
      'Lupa memanggil fungsinya, sehingga tidak ada yang tercetak.',
    ],
  },
  adegan: {
    pesan: 'Petugas mencatat nama di buku besar desa.',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'petugas' },
      { jenis: 'burung', jumlah: 2, label: 'pengantar kabar' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 11,
  judul: 'Tanpa parameter',
  instruksi:
    'Buat fungsi `jumlahKakiKucing` tanpa parameter yang mengembalikan 4. Lalu simpan hasilnya di variabel `kaki`.',
  kodeAwal: `// Fungsi tanpa parameter: kurungnya tetap ditulis, isinya kosong.
//   function jumlahKakiKucing() { ... }

`,
  solusiAcuan: `function jumlahKakiKucing() {
  return 4
}

let kaki = jumlahKakiKucing()
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'jumlahKakiKucing',
    kasus: [
      kasus([], 4, { nama: 'kaki', nilai: 4 }),
      kasus([], 4, { nama: 'kaki', nilai: 4 }),
      kasus([], 4, { nama: 'kaki', nilai: 4 }),
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 14,
  petunjuk: [
    'Tulis `function jumlahKakiKucing() {` — kurungnya tetap ada meski kosong.',
    'Kembalikan angka 4: `return 4`.',
    'Simpan hasilnya: `let kaki = jumlahKakiKucing()`.',
  ],
  salahUmum: [
    'function jumlahKakiKucing() {\n  return "4"\n}\n\nlet kaki = jumlahKakiKucing()\n',
    'function jumlahKakiKucing() {\n  4\n}\n\nlet kaki = jumlahKakiKucing()\n',
    'let kaki = 4\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi boleh tidak menerima bahan sama sekali. Kurungnya tetap ditulis, hanya isinya kosong.',
    fungsi:
      'Berguna untuk nilai yang selalu sama tetapi sering dipakai, dan untuk memberi NAMA pada angka yang kalau ditulis langsung terasa seperti sihir.',
    caraPakai:
      'Tulis `function nama() { return nilai }`, lalu panggil dengan `nama()`.',
    contoh: {
      keterangan: 'Nilai tetap yang diberi nama — kasus lain dari soal.',
      kode: 'function jumlahHariSeminggu() {\n  return 7\n}\n\nlet hari = jumlahHariSeminggu()\nconsole.log(hari * 2)',
      hasil: '14',
    },
    jebakan: [
      'Mengembalikan teks `"4"` — itu bukan angka dan tidak bisa dihitung.',
      'Menulis `4` tanpa `return`, sehingga fungsinya mengembalikan `undefined`.',
    ],
  },
  adegan: {
    pesan: 'Kucing hutan menghitung kakinya sendiri di papan batu.',
    variabelAngka: 'kaki',
    makhluk: [
      { jenis: 'kucing', jumlah: 1, label: 'penghitung' },
      { jenis: 'rumput', jumlah: 3, label: 'alas duduk' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 5 — MEMAKAI HASILNYA (12–14)
// ---------------------------------------------------------------------------

level.push({
  nomor: 12,
  judul: 'Hasil fungsi dipakai menghitung',
  instruksi:
    'Buat fungsi `luasKebun` dengan parameter `sisi` yang mengembalikan `sisi * sisi`. Lalu hitung luas kebun dengan sisi 6, kalikan 2 (dua petak), dan simpan di `totalLuas`.',
  kodeAwal: `// Hasil fungsi adalah NILAI biasa, jadi bisa langsung dihitung:
//   let totalLuas = luasKebun(6) * 2

`,
  solusiAcuan: `function luasKebun(sisi) {
  return sisi * sisi
}

let totalLuas = luasKebun(6) * 2
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'luasKebun',
    kasus: [
      kasus([6], 36, { nama: 'totalLuas', nilai: 72 }),
      kasus([2], 4, { nama: 'totalLuas', nilai: 72 }),
      kasus([10], 100, { nama: 'totalLuas', nilai: 72 }),
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 14,
  petunjuk: [
    'Fungsinya cukup `return sisi * sisi`.',
    'Panggil dengan 6, lalu kalikan hasilnya dengan 2.',
    'Tulis `let totalLuas = luasKebun(6) * 2`.',
  ],
  salahUmum: [
    'function luasKebun(sisi) {\n  return sisi * 4\n}\n\nlet totalLuas = luasKebun(6) * 2\n',
    'function luasKebun(sisi) {\n  return 36\n}\n\nlet totalLuas = luasKebun(6) * 2\n',
    'function luasKebun(sisi) {\n  return sisi * sisi\n}\n\nlet totalLuas = luasKebun(6)\n',
  ],
  penjelasan: {
    konsep:
      'Nilai kembalian fungsi bisa langsung dipakai dalam hitungan, tanpa harus disimpan dulu.',
    fungsi:
      'Ini membuat fungsi bisa DIRANGKAI: hasil satu fungsi menjadi bahan hitungan berikutnya.',
    caraPakai:
      'Panggil fungsinya di dalam ekspresi: `luasKebun(6) * 2`.',
    contoh: {
      keterangan: 'Hasil fungsi dipakai lagi di dalam hitungan — kasus lain dari soal.',
      kode: 'function luasKotak(sisi) {\n  return sisi * sisi\n}\n\nlet tumpukan = luasKotak(3) + luasKotak(4)\nconsole.log(tumpukan)',
      hasil: '25',
    },
    jebakan: [
      'Lupa mengalikan 2 padahal soal meminta dua petak.',
      'Memakai `sisi * 4` — itu keliling, bukan luas.',
    ],
  },
  adegan: {
    pesan: 'Dua petak kebun diukur, lalu hasilnya digabung.',
    variabelAngka: 'totalLuas',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'petani' },
      { jenis: 'bunga', jumlah: 6, label: 'tanaman' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 13,
  judul: 'Hasil fungsi disimpan dulu',
  instruksi:
    'Buat fungsi `konversiMenit` dengan parameter `jam` yang mengembalikan `jam * 60`. Simpan hasil untuk 3 jam di variabel `menit`, lalu hitung sisa menit setelah dipakai 45 menit ke dalam `sisaMenit`.',
  kodeAwal: `// Simpan dulu, baru pakai berulang:
//   let menit = konversiMenit(3)
//   let sisaMenit = menit - 45

`,
  solusiAcuan: `function konversiMenit(jam) {
  return jam * 60
}

let menit = konversiMenit(3)
let sisaMenit = menit - 45
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'konversiMenit',
    kasus: [
      {
        argumen: [3],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 180 },
            { tipe: 'nilai', nama: 'menit', harapan: 180 },
            { tipe: 'nilai', nama: 'sisaMenit', harapan: 135 },
          ],
        },
      },
      {
        argumen: [1],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 60 },
            { tipe: 'nilai', nama: 'menit', harapan: 180 },
            { tipe: 'nilai', nama: 'sisaMenit', harapan: 135 },
          ],
        },
      },
      {
        argumen: [0],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 0 },
            { tipe: 'nilai', nama: 'menit', harapan: 180 },
            { tipe: 'nilai', nama: 'sisaMenit', harapan: 135 },
          ],
        },
      },
    ],
  },
  skor: skor(2, 2, 2, 2),
  xp: 15,
  petunjuk: [
    'Fungsinya: `return jam * 60`.',
    'Simpan hasilnya: `let menit = konversiMenit(3)`.',
    'Lalu `let sisaMenit = menit - 45`.',
  ],
  salahUmum: [
    'function konversiMenit(jam) {\n  return jam * 100\n}\n\nlet menit = konversiMenit(3)\nlet sisaMenit = menit - 45\n',
    'function konversiMenit(jam) {\n  return 180\n}\n\nlet menit = konversiMenit(3)\nlet sisaMenit = menit - 45\n',
    'function konversiMenit(jam) {\n  return jam * 60\n}\n\nlet sisaMenit = konversiMenit(3) - 45\n',
  ],
  penjelasan: {
    konsep:
      'Menyimpan hasil fungsi ke variabel membuatnya bisa dipakai berkali-kali tanpa memanggil ulang.',
    fungsi:
      'Selain lebih jelas dibaca, ini menghindari memanggil fungsi yang sama berulang kali hanya untuk nilai yang tidak berubah.',
    caraPakai:
      'Simpan dulu: `let menit = konversiMenit(3)`. Lalu pakai `menit` di hitungan berikutnya.',
    contoh: {
      keterangan: 'Menyimpan hasil konversi lalu memakainya dua kali — kasus lain dari soal.',
      kode: 'function keDetik(menit) {\n  return menit * 60\n}\n\nlet detik = keDetik(2)\nconsole.log(detik + 30)',
      hasil: '150',
    },
    jebakan: [
      'Menghitung 1 jam = 100 menit.',
      'Menulis `let sisaMenit = konversiMenit(3) - 45` tanpa menyimpan `menit`, padahal soal memintanya.',
    ],
  },
  adegan: {
    pesan: 'Jam pasir dibalik. Waktu yang tersisa ditulis di papan.',
    variabelAngka: 'sisaMenit',
    makhluk: [
      { jenis: 'termometer', jumlah: 1, label: 'jam pasir' },
      { jenis: 'kodok', jumlah: 2, label: 'penunggu' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 14,
  judul: 'Dua fungsi, satu hasil',
  instruksi:
    'Buat fungsi `kali` dengan parameter `a` dan `b`, dan fungsi `tambahLima` dengan parameter `n` yang mengembalikan `n + 5`. Hitung `kali(3, 4)` lalu masukkan ke `tambahLima`, simpan di `hasil`.',
  kodeAwal: `// Hasil satu fungsi bisa menjadi BAHAN fungsi lain:
//   let hasil = tambahLima(kali(3, 4))

`,
  solusiAcuan: `function kali(a, b) {
  return a * b
}

function tambahLima(n) {
  return n + 5
}

let hasil = tambahLima(kali(3, 4))
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'tambahLima',
    kasus: [
      kasus([12], 17, { nama: 'hasil', nilai: 17 }),
      kasus([0], 5, { nama: 'hasil', nilai: 17 }),
      kasus([-5], 0, { nama: 'hasil', nilai: 17 }),
    ],
  },
  skor: skor(3, 2, 3, 1),
  xp: 15,
  petunjuk: [
    'Buat kedua fungsinya lebih dulu, masing-masing satu baris `return`.',
    'Panggil yang dalam dulu: `kali(3, 4)` menghasilkan 12.',
    'Lalu `let hasil = tambahLima(kali(3, 4))`.',
  ],
  salahUmum: [
    'function kali(a, b) {\n  return a + b\n}\n\nfunction tambahLima(n) {\n  return n + 5\n}\n\nlet hasil = tambahLima(kali(3, 4))\n',
    'function kali(a, b) {\n  return a * b\n}\n\nfunction tambahLima(n) {\n  return n + 5\n}\n\nlet hasil = kali(3, 4)\n',
    'function kali(a, b) {\n  return a * b\n}\n\nlet hasil = 17\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi bisa memakai hasil fungsi lain sebagai bahan. Ini disebut merangkai fungsi.',
    fungsi:
      'Dengan merangkai, pekerjaan besar dipecah menjadi bagian kecil yang masing-masing mudah diuji.',
    caraPakai:
      'Panggil fungsi yang paling dalam lebih dulu, lalu hasilnya menjadi argumen fungsi luar.',
    contoh: {
      keterangan: 'Dua fungsi dirangkai untuk menghitung total bayar — kasus lain dari soal.',
      kode: 'function duaKali(n) {\n  return n * 2\n}\n\nfunction tambahSeratus(n) {\n  return n + 100\n}\n\nlet total = tambahSeratus(duaKali(10))\nconsole.log(total)',
      hasil: '120',
    },
    jebakan: [
      'Membalik urutannya sehingga bahan yang masuk bukan angka.',
      'Lupa memanggil salah satu fungsi (tanpa `()`).',
    ],
  },
  adegan: {
    pesan: 'Dua pengrajin bekerja berurutan: satu memotong, satu menyambung.',
    variabelAngka: 'hasil',
    makhluk: [
      { jenis: 'kelinci', jumlah: 1, label: 'pengrajin pertama' },
      { jenis: 'kucing', jumlah: 1, label: 'pengrajin kedua' },
      { jenis: 'tumpukan', jumlah: 1, label: 'hasil kerja' },
    ],
    gerak: 'muncul',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 6 — ARROW FUNCTION (15–17)
// ---------------------------------------------------------------------------

level.push({
  nomor: 15,
  judul: 'Arrow function',
  instruksi:
    'Tulis `kaliTiga` sebagai ARROW FUNCTION dengan parameter `angka` yang mengembalikan `angka * 3`. Lalu simpan hasil untuk 4 di `hasilKali`.',
  kodeAwal: `// Arrow function adalah bentuk singkat. Tidak memakai kata function.
//   const kaliTiga = (angka) => angka * 3
//
// Perhatikan: tidak ada kata "return" karena isinya satu ekspresi.

`,
  solusiAcuan: `const kaliTiga = (angka) => angka * 3

let hasilKali = kaliTiga(4)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'kaliTiga',
    kasus: [
      kasus([4], 12, { nama: 'hasilKali', nilai: 12 }),
      kasus([0], 0, { nama: 'hasilKali', nilai: 12 }),
      kasus([-2], -6, { nama: 'hasilKali', nilai: 12 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 15,
  petunjuk: [
    'Bentuknya `const kaliTiga = (angka) => ...`.',
    'Setelah `=>`, tulis ekspresinya: `angka * 3`.',
    'Simpan hasilnya: `let hasilKali = kaliTiga(4)`.',
  ],
  salahUmum: [
    'const kaliTiga = (angka) => 12\nlet hasilKali = kaliTiga(4)\n',
    'const kaliTiga = angka => angka * 4\nlet hasilKali = kaliTiga(4)\n',
    'const kaliTiga = (angka) => { angka * 3 }\nlet hasilKali = kaliTiga(4)\n',
  ],
  penjelasan: {
    konsep:
      'Arrow function (`=>`) adalah cara singkat menulis fungsi. Kalau isinya hanya satu ekspresi, hasil ekspresi itu langsung menjadi nilai kembalian.',
    fungsi:
      'Bentuk singkat membuat kode lebih mudah dibaca saat fungsinya pendek, dan arrow function dipakai sangat sering di JavaScript modern.',
    caraPakai:
      'Tulis `const nama = (parameter) => ekspresi`. Kalau perlu lebih dari satu baris, pakai `{ }` dan tulis `return` sendiri.',
    contoh: {
      keterangan: 'Arrow function untuk mengurangi, bukan mengali — kasus lain dari soal.',
      kode: 'const kurangLima = (angka) => angka - 5\n\nlet hasil = kurangLima(20)\nconsole.log(hasil)',
      hasil: '15',
    },
    jebakan: [
      'Memakai `{ }` tanpa `return` — kurung kurawal butuh `return` eksplisit.',
      'Menulis `= (angka) > angka * 3` — panahnya `=>`, bukan `>`.',
    ],
  },
  adegan: {
    pesan: 'Pengrajin muda bekerja dengan alat yang lebih ringkas.',
    variabelAngka: 'hasilKali',
    makhluk: [
      { jenis: 'kelinci', jumlah: 1, label: 'pengrajin' },
      { jenis: 'tumpukan', jumlah: 1, label: 'hasil' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 16,
  judul: 'Arrow satu parameter',
  instruksi:
    'Tulis `tambahSeratus` sebagai arrow function TANPA tanda kurung di parameternya, mengembalikan `n + 100`. Lalu simpan hasil untuk 25 di `total`.',
  kodeAwal: `// Kalau parameternya hanya SATU, tanda kurungnya boleh dihilangkan:
//   const tambahSeratus = n => n + 100
//
// Dua parameter atau lebih WAJIB memakai kurung.

`,
  solusiAcuan: `const tambahSeratus = n => n + 100

let total = tambahSeratus(25)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'tambahSeratus',
    kasus: [
      kasus([25], 125, { nama: 'total', nilai: 125 }),
      kasus([0], 100, { nama: 'total', nilai: 125 }),
      kasus([-100], 0, { nama: 'total', nilai: 125 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 16,
  petunjuk: [
    'Bentuknya `const tambahSeratus = n => ...`.',
    'Setelah `=>`, tulis `n + 100`.',
    'Simpan hasilnya: `let total = tambahSeratus(25)`.',
  ],
  salahUmum: [
    'const tambahSeratus = n => n + 10\nlet total = tambahSeratus(25)\n',
    'const tambahSeratus = n => 125\nlet total = tambahSeratus(25)\n',
    'const tambahSeratus = n => { return }\nlet total = tambahSeratus(25)\n',
  ],
  penjelasan: {
    konsep:
      'Tanda kurung di sekitar parameter boleh dihilangkan kalau parameternya hanya satu.',
    fungsi:
      'Ini hanya soal kerapian; fungsinya sama saja. Kamu akan sering melihatnya di kode orang lain, jadi perlu bisa membacanya.',
    caraPakai:
      'Satu parameter: `n => n + 100`. Dua parameter: `(a, b) => a + b` — kurungnya wajib.',
    contoh: {
      keterangan: 'Arrow function satu parameter untuk mengalikan — kasus lain dari soal.',
      kode: 'const kaliSepuluh = n => n * 10\n\nlet hasil = kaliSepuluh(7)\nconsole.log(hasil)',
      hasil: '70',
    },
    jebakan: [
      'Menghilangkan kurung padahal parameternya dua.',
      'Menulis `n = > n + 100` — spasi di antara `=` dan `>` merusak panahnya.',
    ],
  },
  adegan: {
    pesan: 'Alat yang lebih ringkas dipakai di bengkel desa.',
    variabelAngka: 'total',
    makhluk: [
      { jenis: 'kucing', jumlah: 1, label: 'tukang' },
      { jenis: 'papan', jumlah: 1, label: 'catatan upah' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 17,
  judul: 'Arrow dengan dua parameter',
  instruksi:
    'Tulis `selisih` sebagai arrow function dengan dua parameter `a` dan `b` yang mengembalikan `a - b`. Lalu simpan hasil untuk 20 dan 8 di `hasilSelisih`.',
  kodeAwal: `// Dua parameter WAJIB memakai tanda kurung:
//   const selisih = (a, b) => a - b
//
// Urutan penting: a - b berbeda hasilnya dari b - a.

`,
  solusiAcuan: `const selisih = (a, b) => a - b

let hasilSelisih = selisih(20, 8)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'selisih',
    kasus: [
      kasus([20, 8], 12, { nama: 'hasilSelisih', nilai: 12 }),
      kasus([5, 5], 0, { nama: 'hasilSelisih', nilai: 12 }),
      kasus([0, 7], -7, { nama: 'hasilSelisih', nilai: 12 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 16,
  petunjuk: [
    'Dua parameter butuh kurung: `(a, b) =>`.',
    'Kembalikan `a - b`, bukan `b - a`.',
    'Simpan hasilnya: `let hasilSelisih = selisih(20, 8)`.',
  ],
  salahUmum: [
    'const selisih = (a, b) => b - a\nlet hasilSelisih = selisih(20, 8)\n',
    'const selisih = (a, b) => a + b\nlet hasilSelisih = selisih(20, 8)\n',
    'const selisih = (a) => a - b\nlet hasilSelisih = selisih(20, 8)\n',
  ],
  penjelasan: {
    konsep:
      'Arrow function dengan dua parameter memakai tanda kurung, sama seperti fungsi biasa.',
    fungsi:
      'Urutan parameter menentukan hasil, dan kesalahan urutan adalah salah satu bug paling umum di hitungan.',
    caraPakai:
      'Tulis `const nama = (a, b) => ekspresi`.',
    contoh: {
      keterangan: 'Dua parameter untuk membagi — kasus lain dari soal.',
      kode: 'const bagi = (a, b) => a / b\n\nlet hasil = bagi(20, 4)\nconsole.log(hasil)',
      hasil: '5',
    },
    jebakan: [
      'Membalik urutan sehingga hasilnya negatif.',
      'Menulis kurung kosong `() =>` padahal butuh dua bahan.',
    ],
  },
  adegan: {
    pesan: 'Dua tumpukan hasil panen dibandingkan di papan.',
    variabelAngka: 'hasilSelisih',
    makhluk: [
      { jenis: 'tumpukan', jumlah: 2, label: 'panen' },
      { jenis: 'manusia', jumlah: 1, label: 'pencatat' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 7 — FUNGSI MEMANGGIL FUNGSI (18–20)
// ---------------------------------------------------------------------------

level.push({
  nomor: 18,
  judul: 'Fungsi memakai fungsi lain',
  instruksi:
    'Buat fungsi `luasPersegi` (parameter `sisi`, mengembalikan `sisi * sisi`). Lalu buat fungsi `luasDuaPetak` yang MEMANGGIL `luasPersegi` dan mengembalikan dua kali luasnya. Simpan hasil untuk sisi 5 di `luas`.',
  kodeAwal: `// Satu fungsi boleh memakai fungsi lain yang sudah kamu buat:
//   function luasDuaPetak(sisi) {
//     return luasPersegi(sisi) * 2
//   }

`,
  solusiAcuan: `function luasPersegi(sisi) {
  return sisi * sisi
}

function luasDuaPetak(sisi) {
  return luasPersegi(sisi) * 2
}

let luas = luasDuaPetak(5)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'luasDuaPetak',
    kasus: [
      kasus([5], 50, { nama: 'luas', nilai: 50 }),
      kasus([2], 8, { nama: 'luas', nilai: 50 }),
      kasus([10], 200, { nama: 'luas', nilai: 50 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 16,
  petunjuk: [
    'Buat `luasPersegi` lebih dulu: `return sisi * sisi`.',
    'Di `luasDuaPetak`, panggil `luasPersegi(sisi)` lalu kalikan 2.',
    'Simpan hasilnya: `let luas = luasDuaPetak(5)`.',
  ],
  salahUmum: [
    'function luasPersegi(sisi) {\n  return sisi * sisi\n}\n\nfunction luasDuaPetak(sisi) {\n  return sisi * 2\n}\n\nlet luas = luasDuaPetak(5)\n',
    'function luasPersegi(sisi) {\n  return sisi * 4\n}\n\nfunction luasDuaPetak(sisi) {\n  return luasPersegi(sisi) * 2\n}\n\nlet luas = luasDuaPetak(5)\n',
    'function luasPersegi(sisi) {\n  return sisi * sisi\n}\n\nfunction luasDuaPetak(sisi) {\n  return luasPersegi * 2\n}\n\nlet luas = luasDuaPetak(5)\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi yang sudah dibuat bisa dipanggil dari dalam fungsi lain.',
    fungsi:
      'Dengan cara ini pekerjaan disusun bertingkat: bagian kecil diuji sendiri, lalu digabung. Kalau ada yang salah, kamu tahu harus melihat bagian mana.',
    caraPakai:
      'Panggil fungsinya seperti biasa di dalam fungsi lain: `luasPersegi(sisi) * 2`.',
    contoh: {
      keterangan: 'Fungsi kecil dipakai ulang oleh fungsi lain — kasus lain dari soal.',
      kode: 'function duaKali(n) {\n  return n * 2\n}\n\nfunction empatKali(n) {\n  return duaKali(duaKali(n))\n}\n\nlet hasil = empatKali(3)\nconsole.log(hasil)',
      hasil: '12',
    },
    jebakan: [
      'Menulis `luasPersegi` tanpa `()` — itu fungsinya, bukan hasilnya.',
      'Mendefinisikan fungsi di dalam fungsi lain padahal tidak perlu.',
    ],
  },
  adegan: {
    pesan: 'Dua petak kebun diukur, lalu hasilnya digabung petani.',
    variabelAngka: 'luas',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'petani' },
      { jenis: 'bunga', jumlah: 5, label: 'tanaman' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 19,
  judul: 'Rantai tiga fungsi',
  instruksi:
    'Buat `kaliTiga(n)` dan `kurangDua(n)`, lalu `hitung(n)` yang memanggil `kaliTiga` dulu, lalu `kurangDua`. Uji dengan `hitung(4)` dan simpan di `total`.',
  kodeAwal: `// Urutan pemanggilan menentukan hasil. Perhatikan bahwa aturan ini
// TIDAK bisa diringkas menjadi satu ekspresi sederhana dengan aman —
// kebiasaan yang benar adalah memanggil fungsinya.

`,
  solusiAcuan: `function kaliTiga(n) {
  return n * 3
}

function kurangDua(n) {
  return n - 2
}

function hitung(n) {
  return kurangDua(kaliTiga(n))
}

let total = hitung(4)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'hitung',
    kasus: [
      kasus([4], 10, { nama: 'total', nilai: 10 }),
      kasus([0], -2, { nama: 'total', nilai: 10 }),
      kasus([1], 1, { nama: 'total', nilai: 10 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 17,
  petunjuk: [
    'Buat tiga fungsi, dua yang pertama sangat pendek.',
    'Di `hitung`, panggil `kaliTiga` DULU, lalu hasilnya masuk ke `kurangDua`.',
    'Tulis `return kurangDua(kaliTiga(n))`, lalu `let total = hitung(4)`.',
  ],
  salahUmum: [
    'function kaliTiga(n) {\n  return n * 3\n}\n\nfunction kurangDua(n) {\n  return n - 2\n}\n\nfunction hitung(n) {\n  return kaliTiga(kurangDua(n))\n}\n\nlet total = hitung(4)\n',
    'function kaliTiga(n) {\n  return n * 3\n}\n\nfunction kurangDua(n) {\n  return n - 2\n}\n\nfunction hitung(n) {\n  return kaliTiga(n) - kurangDua(n)\n}\n\nlet total = hitung(4)\n',
    'function kaliTiga(n) {\n  return n * 3\n}\n\nfunction kurangDua(n) {\n  return n - 2\n}\n\nfunction hitung(n) {\n  return kaliTiga(n)\n}\n\nlet total = hitung(4)\n',
  ],
  penjelasan: {
    konsep:
      'Merangkai fungsi berarti hasil satu fungsi menjadi bahan fungsi berikutnya. Urutannya mengubah hasil.',
    fungsi:
      'Ini cara menyusun perhitungan panjang tanpa menulis satu baris raksasa yang sulit dibaca.',
    caraPakai:
      'Tulis dari dalam ke luar: `kurangDua(kaliTiga(n))` berarti `kaliTiga` dijalankan lebih dulu.',
    contoh: {
      keterangan: 'Rantai dua fungsi untuk menghitung harga akhir — kasus lain dari soal.',
      kode: 'function diskon(n) {\n  return n - 1000\n}\n\nfunction pajak(n) {\n  return n + n * 0.1\n}\n\nlet total = pajak(diskon(11000))\nconsole.log(total)',
      hasil: '11000',
    },
    jebakan: [
      'Membalik urutan sehingga hasilnya beda.',
      'Menjumlahkan atau mengurangkan hasil dua fungsi padahal soal meminta dirangkai.',
    ],
  },
  adegan: {
    pesan: 'Tiga pengrajin bekerja berurutan di satu meja panjang.',
    variabelAngka: 'total',
    makhluk: [
      { jenis: 'kelinci', jumlah: 1, label: 'pemotong' },
      { jenis: 'kucing', jumlah: 1, label: 'penyambung' },
      { jenis: 'tumpukan', jumlah: 1, label: 'hasil akhir' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 20,
  judul: 'Fungsi bantu dipakai berkali-kali',
  instruksi:
    'Buat `setengah(n)` yang mengembalikan `n / 2`. Lalu `setengahDariJumlah(a, b)` yang mengembalikan setengah dari `a + b`. Uji dengan 10 dan 6, simpan di `rata`.',
  kodeAwal: `// Fungsi bantu dipakai lagi, bukan ditulis ulang:
//   function setengahDariJumlah(a, b) {
//     return setengah(a + b)
//   }

`,
  solusiAcuan: `function setengah(n) {
  return n / 2
}

function setengahDariJumlah(a, b) {
  return setengah(a + b)
}

let rata = setengahDariJumlah(10, 6)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'setengahDariJumlah',
    kasus: [
      kasus([10, 6], 8, { nama: 'rata', nilai: 8 }),
      kasus([0, 0], 0, { nama: 'rata', nilai: 8 }),
      kasus([5, 1], 3, { nama: 'rata', nilai: 8 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 17,
  petunjuk: [
    '`setengah` cukup `return n / 2`.',
    'Di fungsi kedua, jumlahkan dulu: `a + b`.',
    'Lalu bungkus: `return setengah(a + b)`.',
  ],
  /*
    CATATAN JUJUR TENTANG SATU "JAWABAN KELIRU" YANG TIDAK DIMASUKKAN.

    `return setengah(a) + setengah(b)` terlihat seperti melewatkan aturan
    "jumlahkan dulu", tetapi hasilnya SELALU sama dengan `setengah(a + b)`:
    a/2 + b/2 = (a+b)/2. Pemeriksa berbasis hasil tidak bisa membedakannya,
    dan memasangnya di sini akan gagal — bukan karena pemeriksanya longgar,
    melainkan karena jawaban itu memang BENAR secara hasil.

    Yang bisa diuji hanyalah jawaban yang benar-benar berbeda hasilnya. Itu
    yang di bawah ini.
  */
  salahUmum: [
    'function setengah(n) {\n  return n * 2\n}\n\nfunction setengahDariJumlah(a, b) {\n  return setengah(a + b)\n}\n\nlet rata = setengahDariJumlah(10, 6)\n',
    'function setengah(n) {\n  return n / 2\n}\n\nfunction setengahDariJumlah(a, b) {\n  return a + b / 2\n}\n\nlet rata = setengahDariJumlah(10, 6)\n',
    'function setengah(n) {\n  return n / 2\n}\n\nfunction setengahDariJumlah(a, b) {\n  return setengah(a + b) + 1\n}\n\nlet rata = setengahDariJumlah(10, 6)\n',
  ],
  penjelasan: {
    konsep:
      'Fungsi bantu adalah fungsi kecil yang dipakai oleh beberapa fungsi lain.',
    fungsi:
      'Kalau aturannya berubah (mis. pembagi jadi 3), kamu hanya mengubah satu tempat.',
    caraPakai:
      'Buat fungsinya kecil dan jelas namanya, lalu panggil dari mana pun kamu butuh.',
    contoh: {
      keterangan: 'Fungsi bantu luas dipakai di dua hitungan berbeda — kasus lain dari soal.',
      kode: 'function luas(sisi) {\n  return sisi * sisi\n}\n\nfunction catDuaKamar(sisi) {\n  return luas(sisi) * 2\n}\n\nlet kaleng = catDuaKamar(3)\nconsole.log(kaleng)',
      hasil: '18',
    },
    jebakan: [
      'Memanggil `setengah` pada masing-masing angka lalu menjumlahkan — hasilnya sama untuk kasus ini, tetapi salah untuk pembagian ganjil.',
      'Lupa `()` saat memanggil fungsi bantu.',
    ],
  },
  adegan: {
    pesan: 'Dua tumpukan disatukan lalu dibagi rata di antara warga.',
    variabelAngka: 'rata',
    makhluk: [
      { jenis: 'tumpukan', jumlah: 2, label: 'bahan' },
      { jenis: 'manusia', jumlah: 1, label: 'pembagi' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 8 — RETURN LEBIH AWAL (21–23)
// ---------------------------------------------------------------------------

level.push({
  nomor: 21,
  judul: 'Penjaga di awal fungsi',
  instruksi:
    'Buat fungsi `bagi` dengan parameter `a` dan `b`. Kalau `b` sama dengan 0, kembalikan teks "tidak bisa dibagi". Selain itu kembalikan `a / b`. Uji dengan 10 dan 2, simpan di `hasilBagi`.',
  kodeAwal: `// Ini pola PENJAGA (guard): periksa kasus berbahaya di awal,
// kembalikan lebih cepat, lalu sisanya berjalan tanpa rasa khawatir.
//
//   if (b === 0) { return "tidak bisa dibagi" }
//   return a / b

`,
  solusiAcuan: `function bagi(a, b) {
  if (b === 0) {
    return "tidak bisa dibagi"
  }
  return a / b
}

let hasilBagi = bagi(10, 2)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'bagi',
    kasus: [
      kasus([10, 2], 5, { nama: 'hasilBagi', nilai: 5 }),
      kasus([9, 3], 3, { nama: 'hasilBagi', nilai: 5 }),
      kasus([1, 0], 'tidak bisa dibagi', { nama: 'hasilBagi', nilai: 5 }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 17,
  petunjuk: [
    'Periksa dulu `if (b === 0)`, lalu `return "tidak bisa dibagi"`.',
    'Setelah `if`, tulis `return a / b` untuk semua kasus lain.',
    'Simpan hasilnya: `let hasilBagi = bagi(10, 2)`.',
  ],
  salahUmum: [
    'function bagi(a, b) {\n  return a / b\n}\n\nlet hasilBagi = bagi(10, 2)\n',
    'function bagi(a, b) {\n  if (b === 0) {\n    console.log("tidak bisa dibagi")\n  }\n  return a / b\n}\n\nlet hasilBagi = bagi(10, 2)\n',
    'function bagi(a, b) {\n  if (b > 0) {\n    return a / b\n  }\n}\n\nlet hasilBagi = bagi(10, 2)\n',
  ],
  penjelasan: {
    konsep:
      'Penjaga adalah `return` di awal fungsi untuk menangani kasus khusus lebih dulu, sehingga sisa fungsi bisa berjalan tanpa pemeriksaan tambahan.',
    fungsi:
      'Membagi dengan nol menghasilkan `Infinity`, bukan pesan galat. Tanpa penjaga, programmu diam-diam memberi jawaban yang salah.',
    caraPakai:
      'Tulis pemeriksaan kasus khusus di paling atas, kembalikan hasilnya, lalu tulis jalur normal di bawahnya tanpa `else`.',
    contoh: {
      keterangan: 'Penjaga untuk nilai kosong — kasus lain dari soal.',
      kode: 'function panjangTeks(teks) {\n  if (teks === "") {\n    return 0\n  }\n  return teks.length\n}\n\nlet panjang = panjangTeks("")\nconsole.log(panjang)',
      hasil: '0',
    },
    jebakan: [
      'Memakai `console.log` di penjaga lalu tetap melanjutkan — fungsi tidak berhenti.',
      'Lupa jalur normal di bawah `if`, sehingga kasus lain menghasilkan `undefined`.',
      'Memakai `=` (penugasan) padahal maksudnya `===` (perbandingan).',
    ],
  },
  adegan: {
    pesan: 'Penjaga gerbang memeriksa dulu sebelum siapa pun masuk.',
    variabelAngka: 'hasilBagi',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'penjaga' },
      { jenis: 'papan', jumlah: 1, label: 'aturan' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 22,
  judul: 'Dua penjaga berurutan',
  instruksi:
    'Buat fungsi `nilaiHuruf` dengan parameter `nilai`. Kembalikan "kosong" bila `nilai` 0, "kecil" bila kurang dari 50, dan "besar" bila 50 atau lebih. Uji dengan 0, simpan di `huruf`.',
  kodeAwal: `// Tiga jalur, ditulis sebagai penjaga berurutan — TANPA else:
//   if (nilai === 0) { return "kosong" }
//   if (nilai < 50)  { return "kecil" }
//   return "besar"

`,
  solusiAcuan: `function nilaiHuruf(nilai) {
  if (nilai === 0) {
    return "kosong"
  }
  if (nilai < 50) {
    return "kecil"
  }
  return "besar"
}

let huruf = nilaiHuruf(0)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'nilaiHuruf',
    kasus: [
      kasus([0], 'kosong', { nama: 'huruf', nilai: 'kosong' }),
      kasus([49], 'kecil', { nama: 'huruf', nilai: 'kosong' }),
      kasus([50], 'besar', { nama: 'huruf', nilai: 'kosong' }),
    ],
  },
  skor: skor(3, 2, 3, 2),
  xp: 18,
  petunjuk: [
    'Tiga `return`, tiga syarat. Urutannya penting: periksa yang paling khusus dulu.',
    'Penjaga kedua memakai `<` (kurang dari), bukan `<=`.',
    'Simpan hasilnya: `let huruf = nilaiHuruf(0)`.',
  ],
  salahUmum: [
    'function nilaiHuruf(nilai) {\n  if (nilai === 0) {\n    return "kosong"\n  }\n  if (nilai < 50) {\n    return "kecil"\n  }\n  return "kecil"\n}\n\nlet huruf = nilaiHuruf(0)\n',
    'function nilaiHuruf(nilai) {\n  if (nilai < 50) {\n    return "kecil"\n  }\n  if (nilai === 0) {\n    return "kosong"\n  }\n  return "besar"\n}\n\nlet huruf = nilaiHuruf(0)\n',
    'function nilaiHuruf(nilai) {\n  return "kosong"\n}\n\nlet huruf = nilaiHuruf(0)\n',
  ],
  penjelasan: {
    konsep:
      'Beberapa penjaga bisa ditulis berurutan. Yang pertama terpenuhi langsung menghentikan fungsi.',
    fungsi:
      'Penulisan ini menghindari `else` bertingkat yang membuat kode menjorok ke dalam dan sulit dibaca.',
    caraPakai:
      'Tulis syarat paling khusus lebih dulu, lalu syarat yang lebih longgar, lalu jalur terakhir tanpa syarat.',
    contoh: {
      keterangan: 'Penjaga berurutan untuk golongan umur — kasus lain dari soal.',
      kode: 'function golongan(umur) {\n  if (umur < 13) {\n    return "anak"\n  }\n  if (umur < 18) {\n    return "remaja"\n  }\n  return "dewasa"\n}\n\nlet g = golongan(10)\nconsole.log(g)',
      hasil: 'anak',
    },
    jebakan: [
      'Meletakkan syarat longgar lebih dulu, sehingga syarat khusus tidak pernah tercapai.',
      'Memakai `<=` sehingga batas 50 masuk ke golongan yang salah.',
    ],
  },
  adegan: {
    pesan: 'Papan pengumuman desa memilah warga menurut aturan yang berurutan.',
    variabelTeks: 'huruf',
    makhluk: [
      { jenis: 'papan', jumlah: 1, label: 'golongan' },
      { jenis: 'manusia', jumlah: 2, label: 'warga' },
    ],
    gerak: 'muncul',
  },
})

level.push({
  nomor: 23,
  judul: 'Penjaga di dalam perulangan',
  instruksi:
    'Buat fungsi `cariPertama` dengan parameter `daftar` (array angka) yang mengembalikan angka PERTAMA yang lebih besar dari 10, atau 0 bila tidak ada. Uji dengan `[5, 12, 20]`, simpan di `temu`.',
  kodeAwal: `// return di dalam perulangan MENGELUARKAN fungsi sekaligus —
// perulangan ikut berhenti. Ini yang membuatnya "pertama".
//
//   for (const angka of daftar) {
//     if (angka > 10) { return angka }
//   }
//   return 0

`,
  solusiAcuan: `function cariPertama(daftar) {
  for (const angka of daftar) {
    if (angka > 10) {
      return angka
    }
  }
  return 0
}

let temu = cariPertama([5, 12, 20])
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'cariPertama',
    kasus: [
      {
        argumen: [[5, 12, 20]],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 12 },
            { tipe: 'nilai', nama: 'temu', harapan: 12 },
          ],
        },
      },
      {
        argumen: [[20, 12]],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 20 },
            { tipe: 'nilai', nama: 'temu', harapan: 12 },
          ],
        },
      },
      {
        argumen: [[1, 2]],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 0 },
            { tipe: 'nilai', nama: 'temu', harapan: 12 },
          ],
        },
      },
    ],
  },
  skor: skor(3, 1, 3, 3),
  xp: 18,
  petunjuk: [
    'Telusuri `daftar` dengan `for (const angka of daftar)`.',
    'Di dalamnya, kalau `angka > 10`, langsung `return angka`.',
    'Setelah perulangan selesai, tulis `return 0` untuk kasus tidak ketemu.',
  ],
  salahUmum: [
    'function cariPertama(daftar) {\n  let hasil = 0\n  for (const angka of daftar) {\n    if (angka > 10) {\n      hasil = angka\n    }\n  }\n  return hasil\n}\n\nlet temu = cariPertama([5, 12, 20])\n',
    'function cariPertama(daftar) {\n  for (const angka of daftar) {\n    if (angka > 10) {\n      return daftar[daftar.length - 1]\n    }\n  }\n  return 0\n}\n\nlet temu = cariPertama([5, 12, 20])\n',
    'function cariPertama(daftar) {\n  return 12\n}\n\nlet temu = cariPertama([5, 12, 20])\n',
  ],
  penjelasan: {
    konsep:
      '`return` di dalam perulangan langsung menghentikan fungsi, jadi perulangannya juga berhenti.',
    fungsi:
      'Ini cara paling wajar mencari sesuatu: begitu ketemu, tidak perlu memeriksa sisanya.',
    caraPakai:
      'Tulis `return` di dalam `if` di dalam perulangan, lalu satu `return` cadangan setelah perulangan untuk kasus tidak ketemu.',
    contoh: {
      keterangan: 'Mencari angka negatif pertama — kasus lain dari soal.',
      kode: 'function negatifPertama(daftar) {\n  for (const angka of daftar) {\n    if (angka < 0) {\n      return angka\n    }\n  }\n  return 0\n}\n\nlet hasil = negatifPertama([3, -4, -9])\nconsole.log(hasil)',
      hasil: '-4',
    },
    jebakan: [
      'Menyimpan ke variabel lalu `return` setelah perulangan — yang didapat justru yang TERAKHIR.',
      'Lupa `return` cadangan, sehingga hasilnya `undefined` saat tidak ketemu.',
    ],
  },
  adegan: {
    pesan: 'Pencari berjalan menyusuri deretan dan berhenti di temuan pertama.',
    variabelAngka: 'temu',
    makhluk: [
      { jenis: 'lebah', jumlah: 3, label: 'deretan' },
      { jenis: 'manusia', jumlah: 1, label: 'pencari' },
    ],
    gerak: 'bergerak',
  },
})

// ---------------------------------------------------------------------------
// TAHAP 9 — SOAL CERITA & UJIAN (24–25)
// ---------------------------------------------------------------------------

level.push({
  nomor: 24,
  judul: 'Aturan berlapis dalam satu fungsi',
  instruksi:
    'Buat fungsi `ongkosKirim` dengan parameter `berat` (kg). Kembalikan 0 bila berat 0, 10000 bila berat sampai 2 kg, dan 25000 bila lebih dari 2 kg. Uji dengan 2, simpan di `ongkos`.',
  kodeAwal: `// Soal cerita: satu aturan, tiga lapis.
// Perhatikan batasnya: "sampai 2 kg" berarti berat <= 2.
//
// Simpan hasilnya di variabel ongkos.

`,
  solusiAcuan: `function ongkosKirim(berat) {
  if (berat === 0) {
    return 0
  }
  if (berat <= 2) {
    return 10000
  }
  return 25000
}

let ongkos = ongkosKirim(2)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'ongkosKirim',
    kasus: [
      kasus([2], 10000, { nama: 'ongkos', nilai: 10000 }),
      kasus([0], 0, { nama: 'ongkos', nilai: 10000 }),
      kasus([3], 25000, { nama: 'ongkos', nilai: 10000 }),
    ],
  },
  skor: skor(3, 1, 3, 3),
  xp: 19,
  petunjuk: [
    'Tiga lapis aturan: nol, sampai 2 kg, lalu sisanya.',
    'Batas "sampai 2 kg" ditulis `berat <= 2`.',
    'Simpan hasilnya: `let ongkos = ongkosKirim(2)`.',
  ],
  salahUmum: [
    'function ongkosKirim(berat) {\n  if (berat === 0) {\n    return 0\n  }\n  if (berat < 2) {\n    return 10000\n  }\n  return 25000\n}\n\nlet ongkos = ongkosKirim(2)\n',
    'function ongkosKirim(berat) {\n  if (berat === 0) {\n    return 0\n  }\n  if (berat <= 2) {\n    return 25000\n  }\n  return 10000\n}\n\nlet ongkos = ongkosKirim(2)\n',
    'function ongkosKirim(berat) {\n  if (berat === 0) {\n    return 0\n  }\n  return 10000\n}\n\nlet ongkos = ongkosKirim(2)\n',
  ],
  penjelasan: {
    konsep:
      'Soal cerita biasanya berisi beberapa aturan sekaligus. Tugasmu menerjemahkan tiap kalimat menjadi satu syarat.',
    fungsi:
      'Inilah bentuk pekerjaan nyata: aturan bisnis yang tertulis dalam kalimat, lalu diubah menjadi kode yang bisa diuji.',
    caraPakai:
      'Baca kalimatnya satu per satu, tentukan batasnya (`<=` atau `<`), lalu tulis sebagai penjaga berurutan.',
    contoh: {
      keterangan: 'Aturan berlapis untuk tarif parkir — kasus lain dari soal.',
      kode: 'function tarifParkir(jam) {\n  if (jam === 0) {\n    return 0\n  }\n  if (jam <= 1) {\n    return 2000\n  }\n  return 5000\n}\n\nlet tarif = tarifParkir(1)\nconsole.log(tarif)',
      hasil: '2000',
    },
    jebakan: [
      'Memakai `<` padahal kalimatnya "sampai 2" — berat tepat 2 jadi salah golongan.',
      'Lupa menangani berat 0.',
    ],
  },
  adegan: {
    pesan: 'Petugas pos menimbang paket dan menulis ongkosnya.',
    variabelAngka: 'ongkos',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'petugas pos' },
      { jenis: 'keranjang', jumlah: 2, label: 'paket' },
    ],
    gerak: 'bergerak',
  },
})

level.push({
  nomor: 25,
  judul: 'UJIAN: fungsi lengkap',
  instruksi:
    'Buat fungsi `hitungGaji` dengan parameter `jam` dan `upah`. Kembalikan 0 bila `jam` 0. Bila `jam` lebih dari 8, jam lembur (jam − 8) dibayar 1,5 kali upah. Selain itu bayar biasa. Uji dengan jam 10 dan upah 10000, simpan di `gaji`.',
  kodeAwal: `// UJIAN — tidak ada petunjuk.
//
// Yang diuji: membuat fungsi, dua parameter, return lebih awal,
// dan hitungan dua bagian (jam normal + jam lembur).

`,
  solusiAcuan: `function hitungGaji(jam, upah) {
  if (jam === 0) {
    return 0
  }
  if (jam > 8) {
    const lembur = jam - 8
    return 8 * upah + lembur * upah * 1.5
  }
  return jam * upah
}

let gaji = hitungGaji(10, 10000)
`,
  pemeriksa: {
    tipe: 'panggil',
    fungsi: 'hitungGaji',
    kasus: [
      kasus([10, 10000], 110000, { nama: 'gaji', nilai: 110000 }),
      kasus([0, 10000], 0, { nama: 'gaji', nilai: 110000 }),
      kasus([8, 10000], 80000, { nama: 'gaji', nilai: 110000 }),
      kasus([9, 10000], 95000, { nama: 'gaji', nilai: 110000 }),
    ],
  },
  skor: skor(3, 3, 3, 3),
  xp: 20,
  petunjuk: [],
  salahUmum: [
    'function hitungGaji(jam, upah) {\n  return jam * upah\n}\n\nlet gaji = hitungGaji(10, 10000)\n',
    'function hitungGaji(jam, upah) {\n  if (jam === 0) {\n    return 0\n  }\n  if (jam > 8) {\n    return jam * upah * 1.5\n  }\n  return jam * upah\n}\n\nlet gaji = hitungGaji(10, 10000)\n',
    'function hitungGaji(jam, upah) {\n  if (jam === 0) {\n    return 0\n  }\n  if (jam > 8) {\n    const lembur = jam - 8\n    return lembur * upah * 1.5\n  }\n  return jam * upah\n}\n\nlet gaji = hitungGaji(10, 10000)\n',
  ],
  penjelasan: {
    konsep:
      'Ujian ini menggabungkan seluruh materi P5: membuat fungsi, memberi parameter, `return` lebih awal, dan memakai variabel di dalam fungsi.',
    fungsi:
      'Upah lembur adalah contoh nyata aturan dua bagian: sebagian jam dibayar normal, sebagian dibayar lebih.',
    caraPakai:
      'Pisahkan dua bagian hitungan, lalu jumlahkan. Bagian normal selalu 8 jam; bagian lembur adalah sisanya.',
    contoh: {
      keterangan: 'Aturan dua bagian untuk tarif listrik — kasus lain dari soal.',
      kode: 'function tarifListrik(kwh) {\n  if (kwh === 0) {\n    return 0\n  }\n  if (kwh > 100) {\n    const lebih = kwh - 100\n    return 100 * 500 + lebih * 800\n  }\n  return kwh * 500\n}\n\nlet bayar = tarifListrik(150)\nconsole.log(bayar)',
      hasil: '90000',
    },
    jebakan: [
      'Membayar SEMUA jam dengan tarif lembur.',
      'Hanya membayar jam lemburnya, sehingga 8 jam normal hilang.',
      'Lupa menangani jam 0.',
    ],
  },
  adegan: {
    pesan: 'Bendahara desa menghitung upah kerja dengan aturan lembur.',
    variabelAngka: 'gaji',
    makhluk: [
      { jenis: 'manusia', jumlah: 1, label: 'bendahara' },
      { jenis: 'papan', jumlah: 1, label: 'catatan upah' },
      { jenis: 'tumpukan', jumlah: 2, label: 'upah' },
    ],
    gerak: 'bergerak',
  },
})

export const p5: MateriKonten = {
  kode: 'P5',
  tingkatan: 1,
  urutan: 5,
  nama: 'Fungsi dasar',
  tujuan: 'Membuat fungsi, memberi parameter, dan mengembalikan nilai dengan return.',
  tahap: [
    'Fungsi pertama',
    'Parameter',
    'Return',
    'Tanpa return',
    'Memakai hasilnya',
    'Arrow function',
    'Fungsi memanggil fungsi',
    'Return lebih awal',
    'Soal cerita & ujian',
  ],
  level,
}

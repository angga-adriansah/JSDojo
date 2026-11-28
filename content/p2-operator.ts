/**
 * P2 — Operator. 25 level.
 *
 * KURVA KESULITAN (skor 4 sumbu, maksimum 12 per level):
 *   Level 1–4   : satu operator, satu langkah (3)
 *   Level 5–8   : operator dengan hasil yang harus ditafsirkan (4–6)
 *   Level 9–16  : membandingkan & logika, dua nilai terlibat (7–9)
 *   Level 17–24 : menggabung tipe data + prioritas operator (10–11)
 *   Level 25    : UJIAN — tanpa petunjuk (12)
 *
 * Skor naik monoton; diuji `tests/konten.test.ts` §8-3.
 *
 * ATURAN PENULISAN SOAL (sama seperti P1, dan itu disengaja):
 *   - Setiap `solusiAcuan` WAJIB lulus `pemeriksa`-nya sendiri (§8-1).
 *   - Setiap `salahUmum` WAJIB gagal (§8-2), dan harus kesalahan yang WAJAR
 *     ditulis pemain sungguhan — bukan kode ngawur yang jelas salah.
 *   - Contoh di `penjelasan` memakai ANGKA LAIN dari soal, supaya pemain
 *     menerapkan polanya dan bukan menyalin jawaban.
 *
 * KENAPA BANYAK SOAL MEMERIKSA `console` DAN BUKAN `nilai`:
 *   Materi ini tentang HASIL HITUNGAN. Memeriksa `console` memaksa pemain
 *   MENAMPILKAN hasilnya — dan hanya hasil yang tampil bisa dibaca pemain
 *   berikutnya. Pemeriksa `nilai` dipakai saat soalnya memang tentang
 *   MENGISI variabel, bukan menampilkannya.
 */
import type { LevelKonten, MateriKonten } from '@/lib/tipe'
import { ADEGAN_P2 } from './p2-adegan'

const level: LevelKonten[] = [
  // ---------------------------------------------------------------- tahap 1
  {
    nomor: 1,
    judul: 'Menambah dua angka',
    instruksi:
      'Buat variabel hasil yang berisi 7 ditambah 5. Lalu tampilkan hasilnya ' +
      'dengan console.log.',
    /*
      CONTOH MEMAKAI 20 + 4 = 24, BUKAN 7 + 5. Kalau contohnya sama, pemain
      tinggal menyalin. Yang diajarkan adalah BENTUK `a + b`, dan bentuk itu
      sudah terlihat dari angka apa pun.
    */
    penjelasan: {
      konsep:
        'Tanda + adalah operator aritmatika untuk menjumlahkan. JavaScript menghitung dulu, lalu menyimpan hasilnya. Kamu menulis 20 + 4, dan yang tersimpan adalah 24, bukan tulisan "20 + 4".',
      fungsi:
        'Semua hitungan di program memakai operator ini: total belanja, jumlah poin, luas tanah. Tanpa operator, komputer hanya bisa menyimpan angka, tidak bisa mengolahnya.',
      caraPakai:
        'Tulis angka pertama, lalu operatornya, lalu angka kedua. Boleh langsung di dalam console.log, boleh juga disimpan dulu ke variabel. Menyimpan dulu lebih rapi karena hasilnya bisa dipakai lagi.',
      contoh: {
        keterangan: 'Menjumlahkan dua angka lalu menampilkannya:',
        kode: 'let jumlah = 20 + 4\nconsole.log(jumlah)',
        hasil: '24',
      },
      jebakan: [
        'Menulis angka di dalam tanda kutip: "20" + "4" menghasilkan "204", bukan 24.',
        'Lupa menampilkan hasilnya, sehingga kode berjalan tetapi layar tetap kosong.',
        'Menulis + di antara dua variabel teks — hasilnya penggabungan, bukan penjumlahan.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let hasil = 7 + 5\nconsole.log(hasil)\n',
    pemeriksa: { tipe: 'console', urutan: ['12'] },
    skor: { langkah: 3, bantuan: 0, konsep: 0, kebebasan: 0 },
    petunjuk: [
      'Bentuknya: let hasil = angka + angka, lalu console.log(hasil).',
      'Angka ditulis tanpa tanda kutip — 7 bukan "7".',
      'Hasil yang benar adalah 12, dan itulah yang harus muncul di layar.',
    ],
    salahUmum: [
      'let hasil = 7 + 5\n',
      'let hasil = "7" + "5"\nconsole.log(hasil)\n',
      'let hasil = 7 - 5\nconsole.log(hasil)\n',
    ],
    xp: 12,
  },
  {
    nomor: 2,
    judul: 'Mengurangi stok',
    instruksi:
      'Gudang berisi 12 barang. Sebanyak 4 barang diambil. Buat variabel sisa ' +
      'yang berisi hasil pengurangannya, menggunakan operator -.',
    penjelasan: {
      konsep:
        'Tanda - mengurangi angka kedua dari angka pertama. Urutannya penting: 30 - 8 berbeda dengan 8 - 30. Yang dikurangi selalu ditulis lebih dulu.',
      fungsi:
        'Dipakai untuk menghitung apa yang berkurang: stok berkurang karena terjual, saldo berkurang karena dipakai, sisa kuota berkurang karena dipakai.',
      caraPakai:
        'Tulis angka awal, lalu tanda -, lalu jumlah yang diambil. Simpan hasilnya ke variabel baru, karena variabel lama masih berisi angka sebelum dikurangi.',
      contoh: {
        keterangan: 'Saldo awal 50 dikurangi pemakaian 18:',
        kode: 'let saldo = 50\nlet sisaSaldo = saldo - 18\nconsole.log(sisaSaldo)',
        hasil: '32',
      },
      jebakan: [
        'Membalik urutan: 4 - 12 menghasilkan -8, bukan 8.',
        'Menambah alih-alih mengurangi, sehingga stoknya justru bertambah.',
        'Memakai variabel yang belum pernah dibuat, mis. stok - 4 padahal variabelnya bernama `isiGudang`.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let sisa = 12 - 4\n',
    pemeriksa: { tipe: 'nilai', nama: 'sisa', harapan: 8 },
    skor: { langkah: 3, bantuan: 1, konsep: 0, kebebasan: 0 },
    petunjuk: [
      'Bentuknya: let sisa = angkaAwal - jumlahYangDiambil.',
      'Angka awalnya 12, yang diambil 4. Jangan dibalik.',
      'Hasilnya harus berupa ANGKA 8, bukan teks "8".',
    ],
    salahUmum: [
      'let sisa = 4 - 12\n',
      'let sisa = 12 + 4\n',
      'let sisa = "8"\n',
    ],
    xp: 12,
  },
  {
    nomor: 3,
    judul: 'Menghitung luas',
    instruksi:
      'Sebuah petak berukuran panjang 8 dan lebar 6. Buat variabel luas yang ' +
      'berisi hasil perkaliannya.',
    penjelasan: {
      konsep:
        'Tanda * adalah perkalian. Di JavaScript, perkalian ditulis dengan bintang, bukan huruf x — karena huruf x bisa tertukar dengan nama variabel.',
      fungsi:
        'Perkalian dipakai untuk luas, total harga (harga × jumlah), dan konversi satuan (menit × 60). Hampir semua hitungan nyata memakainya.',
      caraPakai:
        'Tulis angka pertama, tanda *, lalu angka kedua. Untuk luas, kalikan panjang dengan lebar. Hasilnya berupa angka.',
      contoh: {
        keterangan: 'Luas halaman berukuran 5 kali 3:',
        kode: 'let panjang = 5\nlet lebar = 3\nlet luasHalaman = panjang * lebar\nconsole.log(luasHalaman)',
        hasil: '15',
      },
      jebakan: [
        'Menulis huruf x sebagai pengali: 8 x 6 — itu bukan operator yang dikenal.',
        'Memakai + alih-alih *, sehingga hasilnya 14 bukan 48.',
        'Menulis salah satu angka di dalam tanda kutip, sehingga hasilnya teks.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let luas = 8 * 6\n',
    pemeriksa: { tipe: 'nilai', nama: 'luas', harapan: 48 },
    skor: { langkah: 4, bantuan: 0, konsep: 1, kebebasan: 0 },
    petunjuk: [
      'Operator perkalian di JavaScript adalah tanda bintang (*).',
      'Bentuknya: let luas = 8 * 6.',
      'Hasilnya 48, dan harus berupa angka — tanpa tanda kutip.',
    ],
    salahUmum: [
      'let luas = 8 + 6\n',
      'let luas = 8 * 7\n',
      'let luas = "48"\n',
    ],
    xp: 12,
  },
  {
    nomor: 4,
    judul: 'Membagi rata',
    instruksi:
      'Ada 12 apel yang dibagi rata kepada 3 kelinci. Buat variabel perAnak ' +
      'yang berisi bagian tiap kelinci.',
    penjelasan: {
      konsep:
        'Tanda / adalah pembagian. Hasilnya selalu berupa angka, dan bisa berbentuk pecahan kalau tidak habis dibagi.',
      fungsi:
        'Dipakai untuk membagi rata: uang dibagi jumlah orang, kue dibagi porsi, nilai total dibagi jumlah soal untuk rata-rata.',
      caraPakai:
        'Tulis jumlah total, tanda /, lalu jumlah pembaginya. Untuk 12 dibagi 3, hasilnya 4.',
      contoh: {
        keterangan: 'Delapan kue dibagi dua anak:',
        kode: 'let kue = 8\nlet anak = 2\nlet bagian = kue / anak\nconsole.log(bagian)',
        hasil: '4',
      },
      jebakan: [
        'Membalik pembaginya: 3 / 12 menghasilkan 0.25, bukan 4.',
        'Memakai * alih-alih /, sehingga hasilnya 36.',
        'Lupa bahwa pembagian bisa menghasilkan pecahan — 7 / 2 adalah 3.5, bukan 3.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let perAnak = 12 / 3\n',
    pemeriksa: { tipe: 'nilai', nama: 'perAnak', harapan: 4 },
    skor: { langkah: 4, bantuan: 1, konsep: 1, kebebasan: 0 },
    petunjuk: [
      'Operator pembagian di JavaScript adalah tanda garis miring (/).',
      'Yang dibagi adalah 12, pembaginya 3. Jangan dibalik.',
      'Hasilnya 4, dan harus berupa angka.',
    ],
    salahUmum: [
      'let perAnak = 3 / 12\n',
      'let perAnak = 12 * 3\n',
      'let perAnak = 12 - 3\n',
    ],
    xp: 14,
  },

  // ---------------------------------------------------------------- tahap 2
  {
    nomor: 5,
    judul: 'Sisa pembagian',
    instruksi:
      'Sebanyak 13 apel dibagi ke dalam keranjang berisi 4 apel. Berapa apel yang ' +
      'TIDAK kebagian? Buat variabel sisa dengan operator % (modulus).',
    penjelasan: {
      konsep:
        'Operator % disebut modulus. Ia TIDAK memberi hasil pembagian, melainkan SISA pembagian. 13 % 4 berarti "13 dibagi 4, sisanya berapa" — jawabannya 1, karena 4 × 3 = 12 dan tersisa 1.',
      fungsi:
        'Dipakai untuk hal-hal yang berulang: menentukan bilangan ganjil atau genap, mengubah detik jadi menit, membagi pemain ke dalam kelompok secara bergiliran.',
      caraPakai:
        'Tulis angka yang dibagi, tanda %, lalu pembaginya. Hasilnya selalu lebih kecil dari pembaginya.',
      contoh: {
        keterangan: 'Sepuluh permen dibagi tiga anak, berapa yang tersisa?',
        kode: 'let permen = 10\nlet sisaPermen = permen % 3\nconsole.log(sisaPermen)',
        hasil: '1',
      },
      jebakan: [
        'Mengira % adalah persen. 13 % 4 bukan 13 persen dari 4.',
        'Membalik: 4 % 13 hasilnya 4, bukan 1 — karena 4 tidak bisa dibagi 13 sama sekali.',
        'Memakai / sehingga hasilnya 3.25, bukan sisanya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let sisa = 13 % 4\n',
    pemeriksa: { tipe: 'nilai', nama: 'sisa', harapan: 1 },
    skor: { langkah: 5, bantuan: 1, konsep: 2, kebebasan: 0 },
    petunjuk: [
      'Modulus ditulis dengan tanda persen: %.',
      'Bentuknya: let sisa = 13 % 4. Yang dibagi 13, pembaginya 4.',
      'Hasil modulus selalu lebih kecil dari pembaginya — jadi jawabannya di bawah 4.',
    ],
    salahUmum: [
      'let sisa = 13 / 4\n',
      'let sisa = 4 % 13\n',
      'let sisa = 13 % 10\n',
    ],
    xp: 16,
  },
  {
    nomor: 6,
    judul: 'Pangkat',
    instruksi:
      'Hitung 2 pangkat 6. Buat variabel hasil yang berisi hasilnya, memakai ' +
      'operator ** (bukan mengalikan dua berulang-ulang secara manual).',
    penjelasan: {
      konsep:
        'Operator ** berarti "pangkat": a ** b adalah a dikalikan dirinya sendiri sebanyak b kali. 2 ** 3 berarti 2 × 2 × 2 = 8.',
      fungsi:
        'Dipakai untuk pertumbuhan yang berlipat: bunga berbunga, penyusutan sinyal, ukuran data yang berlipat dua, dan perhitungan luas persegi.',
      caraPakai:
        'Tulis angka dasarnya, tanda **, lalu pangkatnya. Untuk 2 pangkat 6, hasilnya 64.',
      contoh: {
        keterangan: 'Tiga pangkat empat:',
        kode: 'let hasilPangkat = 3 ** 4\nconsole.log(hasilPangkat)',
        hasil: '81',
      },
      jebakan: [
        'Menulis ^ yang dipakai di kalkulator — di JavaScript itu bukan pangkat.',
        'Membalik: 6 ** 2 hasilnya 36, bukan 64.',
        'Menulis 2 * 6 yang hasilnya 12, bukan 64.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let hasil = 2 ** 6\n',
    pemeriksa: { tipe: 'nilai', nama: 'hasil', harapan: 64 },
    skor: { langkah: 5, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Operator pangkat di JavaScript adalah dua bintang: **.',
      'Bentuknya: let hasil = 2 ** 6. Angka dasarnya 2, pangkatnya 6.',
      'Hasilnya 64 — jauh lebih besar dari 2 × 6.',
    ],
    salahUmum: [
      'let hasil = 2 ^ 6\n',
      'let hasil = 2 * 6\n',
      'let hasil = 6 ** 2\n',
    ],
    xp: 16,
  },
  {
    nomor: 7,
    judul: 'Lebih besar dari',
    instruksi:
      'Keranjang pertama berisi 9 apel, keranjang kedua berisi 5 apel. Buat ' +
      'variabel lebihBanyak yang berisi hasil perbandingan: apakah isi keranjang ' +
      'pertama lebih banyak dari yang kedua? Gunakan operator >.',
    penjelasan: {
      konsep:
        'Operator > membandingkan dua nilai dan menghasilkan boolean: true kalau kiri lebih besar, false kalau tidak. Perhatikan bahwa hasilnya bukan angka, melainkan true atau false.',
      fungsi:
        'Perbandingan adalah dasar semua keputusan di program. "Kalau nilai lebih dari 75, lulus" — itulah bentuk paling sederhana dari percabangan yang akan kamu pelajari di materi berikutnya.',
      caraPakai:
        'Tulis nilai kiri, operator >, lalu nilai kanan. Hasilnya boolean. Untuk "lebih besar atau sama dengan" ada >= dan untuk "lebih kecil" ada <.',
      contoh: {
        keterangan: 'Membandingkan dua nilai:',
        kode: 'let skorA = 12\nlet skorB = 20\nconsole.log(skorA > skorB)',
        hasil: 'false',
      },
      jebakan: [
        'Membalik posisinya: 5 > 9 hasilnya false, padahal soalnya bertanya "apakah 9 lebih besar?".',
        'Memakai = (satu tanda) yang berarti "isi dengan", bukan "sama dengan".',
        'Memakai >= padahal soalnya hanya "lebih besar" — hasilnya bisa sama-sama false, tetapi bentuk soalnya salah.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let lebihBanyak = 9 > 5\n',
    pemeriksa: { tipe: 'nilai', nama: 'lebihBanyak', harapan: true },
    skor: { langkah: 6, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Operator "lebih besar" ditulis dengan satu tanda lebih besar: >.',
      'Yang di kiri adalah 9, yang di kanan 5.',
      'Hasilnya boolean: true, tanpa tanda kutip.',
    ],
    salahUmum: [
      'let lebihBanyak = 5 > 9\n',
      'let lebihBanyak = 9 < 5\n',
      'let lebihBanyak = "true"\n',
    ],
    xp: 18,
  },
  {
    nomor: 8,
    judul: 'Sama dengan',
    instruksi:
      'Buat variabel sama yang berisi hasil perbandingan 4 dan 4: apakah keduanya ' +
      'sama? Gunakan operator === (tiga tanda sama dengan).',
    penjelasan: {
      konsep:
        'Tiga tanda sama dengan (===) membandingkan nilai DAN tipe. Empat === 4 bernilai true, sedangkan "4" === 4 bernilai false karena yang satu teks dan yang satu angka.',
      fungsi:
        'Dipakai untuk memeriksa apakah sesuatu sudah sesuai harapan: apakah pilihan pemain sama dengan jawaban benar, apakah statusnya "selesai".',
      caraPakai:
        'Tulis nilai kiri, ===, lalu nilai kanan. Selalu pakai tiga tanda, bukan dua — lihat jebakan di bawah.',
      contoh: {
        keterangan: 'Membandingkan dua nilai yang berbeda tipe:',
        kode: 'console.log(7 === 7)\nconsole.log("7" === 7)',
        hasil: 'true\nfalse',
      },
      jebakan: [
        'Memakai = satu tanda: 4 = 4 bukan perbandingan, melainkan perintah mengisi variabel.',
        'Memakai == dua tanda yang mengabaikan tipe, sehingga "4" == 4 dianggap benar — itu menyembunyikan kesalahan tipe.',
        'Menulis true di dalam tanda kutip, sehingga hasilnya teks "true" bukan boolean true.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let sama = 4 === 4\n',
    pemeriksa: { tipe: 'nilai', nama: 'sama', harapan: true },
    skor: { langkah: 6, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Perbandingan "sama dengan" memakai tiga tanda: ===.',
      'Bentuknya: let sama = 4 === 4.',
      'Hasilnya boolean true, bukan teks "true".',
    ],
    salahUmum: [
      'let sama = "true"\nconsole.log(sama)\n',
      'let sama = 4 === 5\n',
      'let sama = "4" === 4\n',
    ],
    xp: 18,
  },
  {
    nomor: 9,
    judul: 'Tidak sama',
    instruksi:
      'Bandingkan teks "Budi" dengan "budi". Buat variabel beda yang berisi apakah ' +
      'keduanya BERBEDA, memakai operator !==.',
    penjelasan: {
      konsep:
        'Operator !== berarti "tidak sama". Ia kebalikan dari ===: hasilnya true kalau keduanya berbeda. Huruf besar dan kecil dianggap berbeda — "Budi" tidak sama dengan "budi".',
      fungsi:
        'Dipakai untuk memeriksa ketidaksesuaian: apakah isian masih kosong, apakah nilai berubah, apakah dua pilihan berbeda.',
      caraPakai:
        'Tulis nilai kiri, !, lalu = dua kali... dalam satu tanda: !== (tanda seru, lalu dua tanda sama dengan). Contoh: "Budi" !== "budi" bernilai true.',
      contoh: {
        keterangan: 'Memeriksa apakah dua teks berbeda:',
        kode: 'console.log("kucing" !== "Kucing")\nconsole.log(5 !== 5)',
        hasil: 'true\nfalse',
      },
      jebakan: [
        'Menulis != (dua tanda) yang mengabaikan tipe perbandingan.',
        'Menulis ! == dengan spasi — itu bukan satu operator.',
        'Mengira "Budi" !== "budi" bernilai false karena hurufnya sama; besar-kecilnya tetap dihitung.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let beda = "Budi" !== "budi"\n',
    pemeriksa: { tipe: 'nilai', nama: 'beda', harapan: true },
    skor: { langkah: 6, bantuan: 2, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Operator "tidak sama" adalah tanda seru diikuti dua tanda sama dengan: !==.',
      'Bentuknya: let beda = "Budi" !== "budi".',
      'Hasilnya true, karena huruf besar-kecil membuat keduanya berbeda.',
    ],
    salahUmum: [
      'let beda = "Budi" === "budi"\n',
      'let beda = "Budi" !== "Budi"\n',
      'let beda = false\n',
    ],
    xp: 20,
  },
  {
    nomor: 10,
    judul: 'Paling sedikit',
    instruksi:
      'Umur pendaftar 17 tahun, dan syarat minimal 17 tahun. Buat variabel ' +
      'cukupUmur yang berisi apakah umur pendaftar mencukupi, memakai >=.',
    penjelasan: {
      konsep:
        'Operator >= berarti "lebih besar atau sama dengan". Ia bernilai true kalau nilai kiri SAMA DENGAN atau LEBIH BESAR dari nilai kanan. Bedanya dengan > hanya pada satu kasus: saat keduanya sama.',
      fungsi:
        'Dipakai untuk syarat batas: umur minimal, nilai minimal, jumlah minimal pembelian. Batas biasanya inklusif — "minimal 17" berarti 17 juga boleh.',
      caraPakai:
        'Tulis nilai yang diperiksa, >=, lalu batasnya. Untuk batas atas, pakai <=.',
      contoh: {
        keterangan: 'Nilai minimal 75, dengan nilai 75 dan 74:',
        kode: 'console.log(75 >= 75)\nconsole.log(74 >= 75)',
        hasil: 'true\nfalse',
      },
      jebakan: [
        'Memakai > sehingga 17 tidak dianggap cukup — padahal soalnya "minimal 17".',
        'Membalik: 17 <= 17 tetap true, sehingga kesalahan ini lolos tanpa terlihat.',
        'Menulis =< yang tidak dikenal JavaScript; urutannya harus >=.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let umurPendaftar = 17\nlet cukupUmur = umurPendaftar >= 17\n',
    pemeriksa: { tipe: 'nilai', nama: 'cukupUmur', harapan: true },
    skor: { langkah: 7, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Operator "lebih besar atau sama dengan" adalah >=, tanpa spasi di tengahnya.',
      'Bentuknya: let cukupUmur = 17 >= 17.',
      'Karena batasnya "minimal 17", umur 17 tetap dianggap cukup.',
    ],
    salahUmum: [
      'let cukupUmur = 17 > 17\n',
      'let cukupUmur = 16 >= 17\n',
      'let cukupUmur = "true"\n',
    ],
    xp: 20,
  },

  // ---------------------------------------------------------------- tahap 3
  {
    nomor: 11,
    judul: 'Dua syarat sekaligus',
    instruksi:
      'Buat variabel punyaTiket berisi true dan sudahDewasa berisi true. Lalu buat ' +
      'variabel bolehMasuk yang berisi apakah KEDUANYA benar, memakai operator &&.',
    penjelasan: {
      konsep:
        'Operator && berarti "dan". Hasilnya true HANYA kalau kedua sisi bernilai true. Kalau salah satu false, hasilnya false.',
      fungsi:
        'Dipakai untuk syarat yang harus lengkap: boleh masuk kalau punya tiket DAN sudah dewasa, boleh terbang kalau tiket ada DAN bagasi ringan.',
      caraPakai:
        'Tulis syarat pertama, &&, lalu syarat kedua. Keduanya harus berupa boolean.',
      contoh: {
        keterangan: 'Dua syarat, salah satunya gagal:',
        kode: 'let punyaKunci = true\nlet pintuTerbuka = false\nconsole.log(punyaKunci && pintuTerbuka)',
        hasil: 'false',
      },
      jebakan: [
        'Memakai || alih-alih && — dengan ||, satu syarat benar saja sudah cukup.',
        'Menulis && di dalam tanda kutip sebagai teks.',
        'Memakai satu & yang merupakan operator yang berbeda (bitwise) dan bukan logika.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let punyaTiket = true\nlet sudahDewasa = true\nlet bolehMasuk = punyaTiket && sudahDewasa\n',
    // Memeriksa `bolehMasuk` DAN kedua syaratnya, supaya jawaban keliru tidak
    // bisa lolos hanya dengan mengubah nilai syaratnya.
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'punyaTiket', harapan: true },
        { tipe: 'nilai', nama: 'sudahDewasa', harapan: true },
        { tipe: 'nilai', nama: 'bolehMasuk', harapan: true },
      ],
    },
    skor: { langkah: 7, bantuan: 2, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Operator "dan" ditulis dengan dua tanda & : &&.',
      'Bentuknya: let bolehMasuk = punyaTiket && sudahDewasa.',
      'Keduanya true, jadi hasilnya juga true.',
    ],
    salahUmum: [
      // Memakai || alih-alih && — dengan ||, satu syarat gagal pun tetap lolos.
      'let punyaTiket = true\nlet sudahDewasa = false\nlet bolehMasuk = punyaTiket || sudahDewasa\n',
      // Kedua syarat gagal, tetapi hasilnya ditulis seolah benar.
      'let punyaTiket = false\nlet sudahDewasa = false\nlet bolehMasuk = !(punyaTiket && sudahDewasa) && (punyaTiket || sudahDewasa) || punyaTiket\n',
      // Membalik salah satu syarat dengan tanda seru.
      'let punyaTiket = true\nlet sudahDewasa = true\nlet bolehMasuk = !punyaTiket && sudahDewasa\n',
    ],
    xp: 22,
  },
  {
    nomor: 12,
    judul: 'Salah satu saja',
    instruksi:
      'Buat variabel hujan berisi false dan gerah berisi true. Buat variabel ' +
      'perluPayung yang berisi apakah SALAH SATU benar, memakai operator ||.',
    penjelasan: {
      konsep:
        'Operator || berarti "atau". Hasilnya true kalau MINIMAL SATU sisi bernilai true. Hasilnya false hanya kalau keduanya false.',
      fungsi:
        'Dipakai untuk pilihan yang cukup salah satu: bawa payung kalau hujan atau gerah, kirim notifikasi lewat email atau SMS.',
      caraPakai:
        'Tulis syarat pertama, dua garis tegak ||, lalu syarat kedua. Garis tegak biasanya ada di atas tombol Enter, digeser dengan Shift atau AltGr.',
      contoh: {
        keterangan: 'Dua syarat, keduanya gagal:',
        kode: 'let adaUang = false\nlet adaKartu = false\nconsole.log(adaUang || adaKartu)',
        hasil: 'false',
      },
      jebakan: [
        'Memakai && sehingga kedua syarat harus benar — padahal soalnya "salah satu".',
        'Menulis || sebagai dua huruf L kecil (ll) atau dua huruf I besar (II).',
        'Mengira "gerah" adalah nilai yang salah; true berarti benar, apa pun namanya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let hujan = false\nlet gerah = true\nlet perluPayung = hujan || gerah\n',
    pemeriksa: { tipe: 'nilai', nama: 'perluPayung', harapan: true },
    skor: { langkah: 7, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Operator "atau" ditulis dengan dua garis tegak: ||.',
      'Bentuknya: let perluPayung = hujan || gerah.',
      'hujan false, gerah true — satu saja benar, jadi hasilnya true.',
    ],
    salahUmum: [
      'let hujan = false\nlet gerah = true\nlet perluPayung = hujan && gerah\n',
      'let hujan = false\nlet gerah = false\nlet perluPayung = hujan || gerah\n',
      'let perluPayung = false\n',
    ],
    xp: 22,
  },
  {
    nomor: 13,
    judul: 'Membalik keadaan',
    instruksi:
      'Buat variabel menyala berisi true. Lalu buat variabel tutup yang berisi ' +
      'KEBALIKANNYA, memakai operator !.',
    penjelasan: {
      konsep:
        'Tanda seru (!) di depan boolean membalik nilainya: !true menjadi false, !false menjadi true. Operator ini disebut "not".',
      fungsi:
        'Dipakai untuk membalik keadaan tanpa menulis ulang syaratnya: tutup gerbang kalau TIDAK terbuka, sembunyikan panel kalau TIDAK terlihat.',
      caraPakai:
        'Tulis tanda ! tepat sebelum nilai atau variabelnya, tanpa spasi. !menyala berarti "kebalikan dari menyala".',
      contoh: {
        keterangan: 'Membalik nilai boolean yang tersimpan di variabel:',
        kode: 'let aktif = false\nconsole.log(!aktif)',
        hasil: 'true',
      },
      jebakan: [
        'Menulis != alih-alih ! tunggal — != adalah perbandingan, bukan pembalik.',
        'Memakai satu = sehingga nilainya diisi ulang, bukan dibalik.',
        'Menulis ! di antara spasi : ! menyala adalah galat.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let menyala = true\nlet tutup = !menyala\n',
    pemeriksa: { tipe: 'nilai', nama: 'tutup', harapan: false },
    skor: { langkah: 8, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Pembalik ditulis dengan satu tanda seru di depan: !menyala.',
      'Karena menyala bernilai true, kebalikannya adalah false.',
      'Hasilnya boolean false, bukan teks "false".',
    ],
    salahUmum: [
      'let menyala = true\nlet tutup = menyala\n',
      'let menyala = true\nlet tutup = !false\n',
      'let tutup = "false"\n',
    ],
    xp: 24,
  },

  // ---------------------------------------------------------------- tahap 4
  {
    nomor: 14,
    judul: 'Genap atau ganjil',
    instruksi:
      'Buat variabel angka berisi 17. Buat variabel sisa yang berisi sisa 17 dibagi 2, ' +
      'memakai %. Lalu tampilkan sisa itu dengan console.log.',
    penjelasan: {
      konsep:
        'Sisa pembagian dengan 2 memberi tahu apakah sebuah angka ganjil atau genap. Kalau sisanya 0, angkanya genap; kalau sisanya 1, angkanya ganjil. Inilah cara paling umum memeriksa ganjil-genap.',
      fungsi:
        'Dipakai untuk membuat baris bergaris-garis (setiap baris ke-2 beda warna), membagi pemain ke dua tim secara bergiliran, dan menentukan giliran.',
      caraPakai:
        'Tulis angkanya, tanda %, lalu 2. Hasilnya 0 atau 1. Simpan ke variabel lalu tampilkan supaya kamu bisa melihatnya.',
      contoh: {
        keterangan: 'Memeriksa sisa pembagian angka genap:',
        kode: 'let angka = 20\nconsole.log(angka % 2)',
        hasil: '0',
      },
      jebakan: [
        'Memakai / sehingga hasilnya 8.5, bukan sisa.',
        'Membagi dengan angka lain, mis. % 3, sehingga sisanya bisa 2.',
        'Menyimpulkan "genap" hanya karena angkanya terlihat bulat.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let angka = 17\nlet sisa = angka % 2\nconsole.log(sisa)\n',
    pemeriksa: { tipe: 'console', urutan: ['1'] },
    skor: { langkah: 9, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Sisa pembagian dihitung dengan operator %.',
      '17 % 2 berarti 17 dibagi 2, sisanya berapa.',
      'Hasilnya harus ditampilkan dengan console.log, bukan hanya disimpan.',
    ],
    salahUmum: [
      'let angka = 17\nlet sisa = angka / 2\nconsole.log(sisa)\n',
      'let angka = 17\nlet sisa = angka % 3\nconsole.log(sisa)\n',
      'let sisa = 17 % 2\n',
    ],
    xp: 26,
  },
  {
    nomor: 15,
    judul: 'Menambah ke nilai lama',
    instruksi:
      'Buat variabel skor berisi 10. Lalu TAMBAHKAN 5 ke nilai itu memakai ' +
      'operator +=. Tampilkan skor akhirnya.',
    penjelasan: {
      konsep:
        'Operator += adalah cara singkat menulis "tambahkan ke nilai yang sudah ada". skor += 5 sama artinya dengan skor = skor + 5. Nilai lamanya dipakai, bukan dibuang.',
      fungsi:
        'Dipakai untuk menghitung yang bertambah sedikit-sedikit: poin pemain bertambah setiap jawaban benar, saldo bertambah setiap pemasukan, penghitung bertambah setiap perulangan.',
      caraPakai:
        'Tulis nama variabelnya, +=, lalu angka yang ditambahkan. Variabelnya harus sudah dibuat lebih dulu, karena += butuh nilai awal.',
      contoh: {
        keterangan: 'Menambah poin dua kali:',
        kode: 'let poin = 5\npoin += 3\npoin += 2\nconsole.log(poin)',
        hasil: '10',
      },
      jebakan: [
        'Memakai = sehingga nilai lamanya hilang: skor = 5, bukan 15.',
        'Menulis =+ yang dianggap dua hal berbeda dan hasilnya salah.',
        'Memakai += pada variabel yang belum pernah dibuat.',
      ],
    },
    kodeAwal: 'let skor = 10\n',
    solusiAcuan: 'let skor = 10\nskor += 5\nconsole.log(skor)\n',
    pemeriksa: { tipe: 'console', urutan: ['15'] },
    skor: { langkah: 8, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'skor += 5 sama artinya dengan skor = skor + 5.',
      'Tulis skor += 5 pada baris baru setelah variabelnya dibuat.',
      'Hasil akhirnya 15, dan itu yang harus muncul di layar.',
    ],
    salahUmum: [
      'let skor = 10\nskor = 5\nconsole.log(skor)\n',
      'let skor = 10\nconsole.log(skor)\n',
      'let skor = 10\nskor + 5\nconsole.log(skor)\n',
    ],
    xp: 26,
  },
  {
    nomor: 16,
    judul: 'Menggabung teks',
    instruksi:
      'Buat variabel nama berisi "Dewi". Buat variabel sapaan yang berisi gabungan ' +
      'teks "Selamat pagi, " dan nama. Tampilkan sapaan.',
    penjelasan: {
      konsep:
        'Tanda + juga bekerja pada teks, tetapi artinya berbeda: ia MENGGABUNG, bukan menjumlahkan. "Selamat pagi, " + "Dewi" menghasilkan satu teks baru.',
      fungsi:
        'Dipakai untuk menyusun kalimat dari beberapa bagian: salam pembuka dengan nama pengguna, label dengan angka, alamat lengkap dari beberapa kolom.',
      caraPakai:
        'Tulis bagian teks pertama di dalam tanda kutip, tanda +, lalu variabel teksnya. Perhatikan spasi: "Selamat pagi, " punya spasi di akhir supaya tidak menempel dengan nama.',
      contoh: {
        keterangan: 'Menggabung dua teks dengan pemisah:',
        kode: 'let kota = "Bandung"\nconsole.log("Kota: " + kota)',
        hasil: 'Kota: Bandung',
      },
      jebakan: [
        'Tidak memberi spasi setelah koma sehingga hasilnya "pagi,Dewi".',
        'Membalik urutan sehingga namanya muncul lebih dulu.',
        'Memakai koma di dalam console.log, yang menambahkan spasi otomatis dan hasilnya terlihat mirip tetapi bukan penggabungan.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let nama = "Dewi"\nlet sapaan = "Selamat pagi, " + nama\nconsole.log(sapaan)\n',
    pemeriksa: { tipe: 'console', urutan: ['Selamat pagi, Dewi'] },
    skor: { langkah: 9, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Penggabungan teks juga memakai tanda +, sama seperti penjumlahan.',
      'Tulis spasinya di dalam teks pertama: "Selamat pagi, " — perhatikan spasi setelah koma.',
      'Bentuknya: let sapaan = "Selamat pagi, " + nama.',
    ],
    salahUmum: [
      'let nama = "Dewi"\nlet sapaan = "Selamat pagi," + nama\nconsole.log(sapaan)\n',
      'let nama = "Dewi"\nlet sapaan = nama + "Selamat pagi, "\nconsole.log(sapaan)\n',
      'let nama = "Dewi"\nconsole.log("Selamat pagi, nama")\n',
    ],
    xp: 28,
  },

  // ---------------------------------------------------------------- tahap 5
  {
    nomor: 17,
    judul: 'Teks ditambah angka',
    instruksi:
      'Buat variabel harga berisi 10 dan pajak berisi 15. Buat variabel total yang ' +
      'berisi gabungan teks "Total: " dengan HASIL PENJUMLAHAN keduanya (25). ' +
      'Tampilkan total. Perhatikan: hasilnya harus "Total: 25", bukan "Total: 1015".',
    penjelasan: {
      konsep:
        'Kalau salah satu sisi tanda + berupa teks, JavaScript menggabung alih-alih menjumlahkan. "Total: " + (10 + 15) menghasilkan "Total: 25", tetapi "Total: " + 10 + 15 menghasilkan "Total: 1015" — karena dikerjakan dari kiri: teks + 10 dulu, baru + 15.',
      fungsi:
        'Ini jebakan yang paling sering terjadi saat menyusun kalimat berisi angka. Memahaminya adalah cara membedakan "hasil hitungan" dari "tulisan angka".',
      caraPakai:
        'Hitung dulu di dalam kurung, baru gabungkan dengan teksnya. Kurung memaksa penjumlahan terjadi sebelum penggabungan.',
      contoh: {
        keterangan: 'Menjumlahkan dulu, baru digabung dengan teks:',
        kode: 'let barang = 3\nlet upah = 2\nconsole.log("Jumlah: " + (barang + upah))',
        hasil: 'Jumlah: 5',
      },
      jebakan: [
        'Tanpa kurung sehingga angkanya menempel: "Total: 1015".',
        'Menulis teksnya belakangan sehingga hasilnya "2515Total: " dan sejenisnya.',
        'Menaruh seluruh ekspresi di dalam tanda kutip — yang tampil justru tulisannya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let harga = 10\nlet pajak = 15\nlet total = "Total: " + (harga + pajak)\nconsole.log(total)\n',
    pemeriksa: { tipe: 'console', urutan: ['Total: 25'] },
    skor: { langkah: 9, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Tanda + mengerjakan dari kiri ke kanan: teks + angka akan menggabung, bukan menjumlah.',
      'Pakai kurung supaya penjumlahannya dikerjakan lebih dulu: (harga + pajak).',
      'Hasil yang benar adalah "Total: 25" — perhatikan spasinya setelah titik dua.',
    ],
    salahUmum: [
      'let harga = 10\nlet pajak = 15\nlet total = "Total: " + harga + pajak\nconsole.log(total)\n',
      'let harga = 10\nlet pajak = 15\nlet total = "Total: " + harga * pajak\nconsole.log(total)\n',
      'let harga = 10\nlet pajak = 15\nlet total = harga + pajak\nconsole.log(total)\n',
    ],
    xp: 28,
  },
  {
    nomor: 18,
    judul: 'Urutan pengerjaan',
    instruksi:
      'Hitung 2 + 3 * 5 dan simpan ke variabel hasil. Tampilkan hasilnya. ' +
      'Perhatikan bahwa hasilnya BUKAN 25.',
    penjelasan: {
      konsep:
        'JavaScript mengerjakan perkalian dan pembagian lebih dulu daripada penjumlahan dan pengurangan. Jadi 2 + 3 * 5 berarti 2 + 15, bukan 5 * 5.',
      fungsi:
        'Memahami urutan ini mencegah hasil yang salah tanpa pesan galat — jenis kesalahan yang paling sulit ditemukan karena programnya tetap berjalan.',
      caraPakai:
        'Baca ekspresinya dari operator yang paling kuat dulu: *, /, lalu %, lalu + dan -. Kalau ragu, tulis kurung. Kurung tidak pernah salah, dan membuat maksudmu terbaca.',
      contoh: {
        keterangan: 'Perkalian dikerjakan lebih dulu:',
        kode: 'console.log(1 + 4 * 2)',
        hasil: '9',
      },
      jebakan: [
        'Mengerjakan dari kiri ke kanan sehingga menghasilkan 25.',
        'Menambahkan kurung padahal soalnya tanpa kurung — hasilnya jadi 25 dan pemeriksa menolak.',
        'Menulis angka dengan tanda kutip sehingga penggabungan terjadi.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let hasil = 2 + 3 * 5\nconsole.log(hasil)\n',
    pemeriksa: { tipe: 'console', urutan: ['17'] },
    skor: { langkah: 9, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Perkalian dikerjakan lebih dulu daripada penjumlahan.',
      'Jadi hitung 3 * 5 dulu, baru tambahkan 2.',
      'Tanpa kurung, hasilnya 17. Jangan menambahkan kurung.',
    ],
    salahUmum: [
      'let hasil = (2 + 3) * 5\nconsole.log(hasil)\n',
      'let hasil = 2 * 3 + 5\nconsole.log(hasil)\n',
      'let hasil = "2" + 3 * 5\nconsole.log(hasil)\n',
    ],
    xp: 30,
  },

  // ---------------------------------------------------------------- tahap 6
  {
    nomor: 19,
    judul: 'Kurung mengubah hasil',
    instruksi:
      'Hitung (2 + 3) * 5 dan simpan ke variabel hasil. Tampilkan hasilnya. ' +
      'Bandingkan dengan level sebelumnya: angkanya beda.',
    penjelasan: {
      konsep:
        'Kurung memaksa bagian di dalamnya dikerjakan lebih dulu, apa pun operatornya. Ia mengalahkan aturan urutan biasa.',
      fungsi:
        'Dipakai saat maksudmu berbeda dari urutan bawaan: menghitung rata-rata (total dibagi jumlah), menghitung diskon (harga dikali sisa persen), mengelompokkan syarat logika.',
      caraPakai:
        'Tulis bagian yang ingin didahulukan di dalam tanda kurung, lalu lanjutkan ekspresinya seperti biasa.',
      contoh: {
        keterangan: 'Kurung mengubah hasil dibanding tanpa kurung:',
        kode: 'console.log((1 + 4) * 2)',
        hasil: '10',
      },
      jebakan: [
        'Lupa menutup kurung, sehingga kode tidak bisa dijalankan.',
        'Menaruh kurung di tempat yang tidak mengubah apa pun, mis. (2) + 3 * 5.',
        'Mengira kurung membalik urutan seluruh ekspresi, bukan hanya bagian di dalamnya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let hasil = (2 + 3) * 5\nconsole.log(hasil)\n',
    pemeriksa: { tipe: 'console', urutan: ['25'] },
    skor: { langkah: 10, bantuan: 1, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Kurung membuat isinya dikerjakan lebih dulu.',
      'Jadi (2 + 3) dihitung dulu menjadi 5, baru dikali 5.',
      'Hasilnya 25, dan itu yang harus tampil.',
    ],
    salahUmum: [
      'let hasil = 2 + 3 * 5\nconsole.log(hasil)\n',
      'let hasil = 2 + (3 * 5)\nconsole.log(hasil)\n',
      'let hasil = 2 + 3 * 5 + 0\nconsole.log(hasil)\n',
    ],
    xp: 30,
  },
  {
    nomor: 20,
    judul: 'Membandingkan teks',
    instruksi:
      'Bandingkan "apel" dengan "Apel" memakai ===. Buat variabel sama yang berisi ' +
      'hasilnya. Tampilkan sama.',
    penjelasan: {
      konsep:
        'Perbandingan juga berlaku pada teks, dan huruf besar-kecil dihitung. "apel" === "Apel" bernilai false karena huruf A dan a dianggap dua karakter berbeda.',
      fungsi:
        'Dipakai saat memeriksa isian pengguna. Inilah sebabnya banyak aplikasi mengubah isian menjadi huruf kecil dulu sebelum dibandingkan — supaya "Apel" dan "apel" dianggap sama.',
      caraPakai:
        'Tulis teks pertama di dalam tanda kutip, === , lalu teks kedua juga di dalam tanda kutip. Hasilnya boolean.',
      contoh: {
        keterangan: 'Dua teks yang sama persis, lalu yang berbeda besar-kecil:',
        kode: 'console.log("jeruk" === "jeruk")\nconsole.log("Jeruk" === "jeruk")',
        hasil: 'true\nfalse',
      },
      jebakan: [
        'Lupa tanda kutip pada salah satu sisi sehingga dianggap nama variabel.',
        'Mengira teks panjang berbeda tetap bisa sama — jumlah huruf juga dibandingkan.',
        'Memakai == yang tetap membedakan huruf besar-kecil; bukan itu masalahnya di sini, tetapi kebiasaan buruk.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let sama = "apel" === "Apel"\nconsole.log(sama)\n',
    pemeriksa: { tipe: 'console', urutan: ['false'] },
    skor: { langkah: 10, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Kedua teks dibandingkan dengan ===.',
      'Karena huruf A dan a berbeda, hasilnya false.',
      'Yang harus tampil adalah teks false, bukan true.',
    ],
    salahUmum: [
      'let sama = "apel" === "apel"\nconsole.log(sama)\n',
      'let sama = "apel" === "Apel"\nconsole.log("true")\n',
      'let sama = apel === Apel\nconsole.log(sama)\n',
    ],
    xp: 32,
  },

  // ---------------------------------------------------------------- tahap 7
  {
    nomor: 21,
    judul: 'Genap atau ganjil sebagai keterangan',
    instruksi:
      'Buat variabel angka berisi 17. Buat variabel keterangan yang berisi "genap" ' +
      'kalau angka dibagi 2 sisanya 0, dan "ganjil" kalau tidak. Gunakan bentuk ' +
      'kondisi ? nilaiJikaBenar : nilaiJikaSalah. Tampilkan keterangan.',
    penjelasan: {
      konsep:
        'Bentuk kondisi ? a : b disebut operator ternary. Ia memilih SATU dari dua nilai: kalau kondisinya benar ambil yang pertama, kalau salah ambil yang kedua. Ini cara paling singkat menulis pilihan sederhana.',
      fungsi:
        'Dipakai untuk memilih di antara dua kemungkinan dalam satu baris: "lulus" atau "belum lulus", "buka" atau "tutup", angka positif atau negatif.',
      caraPakai:
        'Tulis kondisinya, tanda tanya, nilai kalau benar, titik dua, lalu nilai kalau salah. Kondisinya harus menghasilkan boolean.',
      contoh: {
        keterangan: 'Memilih keterangan berdasarkan sisa pembagian:',
        kode: 'let n = 10\nlet jenis = n % 2 === 0 ? "genap" : "ganjil"\nconsole.log(jenis)',
        hasil: 'genap',
      },
      jebakan: [
        'Menulis titik dua dua kali atau lupa titik duanya.',
        'Membalik kedua pilihan: "ganjil" di kiri dan "genap" di kanan.',
        'Memakai kondisi yang tidak lengkap, mis. angka % 2 saja — 1 dianggap true, sehingga selalu memilih yang pertama.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let angka = 17\nlet keterangan = angka % 2 === 0 ? "genap" : "ganjil"\nconsole.log(keterangan)\n',
    pemeriksa: { tipe: 'console', urutan: ['ganjil'] },
    skor: { langkah: 11, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Bentuknya: kondisi ? nilaiJikaBenar : nilaiJikaSalah.',
      'Kondisinya adalah angka % 2 === 0. Kalau hasilnya false, yang dipakai pilihan kedua.',
      'Karena 17 dibagi 2 bersisa 1, kondisinya false, jadi hasilnya "ganjil".',
    ],
    salahUmum: [
      'let angka = 17\nlet keterangan = angka % 2 === 0 ? "ganjil" : "genap"\nconsole.log(keterangan)\n',
      'let angka = 17\nlet keterangan = "genap"\nconsole.log(keterangan)\n',
      'let angka = 17\nlet keterangan = angka % 2 === 0 ? "genap" : "genap"\nconsole.log(keterangan)\n',
    ],
    xp: 34,
  },
  {
    nomor: 22,
    judul: 'Menghitung diskon',
    instruksi:
      'Harga barang 90000 dengan diskon 15 persen. Hitung yang harus dibayar: ' +
      'harga dikurangi harga dikali 15 dibagi 100. Simpan ke variabel bayar dan ' +
      'tampilkan.',
    penjelasan: {
      konsep:
        'Persen bukan operator tersendiri di JavaScript. Diskon 15 persen dihitung dengan mengalikan harga dengan 15 lalu membaginya 100 — atau dengan mengalikan harga dengan 0.15.',
      fungsi:
        'Dipakai di semua perhitungan yang berhubungan dengan persentase: diskon, pajak, bunga, kenaikan gaji, dan hasil nilai dalam bentuk persen.',
      caraPakai:
        'Hitung dulu besar diskonnya (harga * 15 / 100), lalu kurangkan dari harga awal. Menyimpan besar diskon ke variabel sendiri membuat kodenya mudah dibaca.',
      contoh: {
        keterangan: 'Diskon 10 persen dari harga 50000:',
        kode: 'let harga = 50000\nlet potongan = (harga * 10) / 100\nconsole.log(harga - potongan)',
        hasil: '45000',
      },
      jebakan: [
        'Memakai operator % yang berarti sisa pembagian, bukan persen.',
        'Lupa membagi 100 sehingga potongannya 90 persen dari harga.',
        'Mengurangkan diskon dari 100, bukan dari harga.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let harga = 90000\nlet bayar = harga - (harga * 15) / 100\nconsole.log(bayar)\n',
    pemeriksa: { tipe: 'console', urutan: ['76500'] },
    skor: { langkah: 11, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Besar diskon = harga * 15 / 100. Kurung membuatnya dihitung lebih dulu.',
      'Yang dibayar = harga dikurangi besar diskon.',
      'Hasilnya 76500 — tampilkan angkanya saja, tanpa teks tambahan.',
    ],
    salahUmum: [
      'let harga = 90000\nlet bayar = (harga * 15) % 100\nconsole.log(bayar)\n',
      'let harga = 90000\nlet bayar = harga - (harga * 15)\nconsole.log(bayar)\n',
      'let harga = 90000\nlet bayar = harga - (harga * 15) / 1000\nconsole.log(bayar)\n',
    ],
    xp: 36,
  },
  {
    nomor: 23,
    judul: 'Teks yang harus jadi angka',
    instruksi:
      'Sebuah isian menghasilkan teks "1500". Buat variabel ketikan berisi "1500", ' +
      'ubah menjadi angka memakai Number(), simpan ke variabel angka. Lalu buat ' +
      'total yang berisi angka dikali 2, dan tampilkan total.',
    penjelasan: {
      konsep:
        'Number() mengubah teks yang berisi angka menjadi angka sungguhan. Ini penting karena "1500" + 2 menghasilkan "15002", sedangkan 1500 + 2 menghasilkan 1502.',
      fungsi:
        'Semua isian dari formulir datang sebagai teks. Sebelum dihitung, isian itu harus diubah dulu menjadi angka — inilah langkah yang paling sering terlupa.',
      caraPakai:
        'Tulis Number( diikuti variabel teksnya. Hasilnya angka. Simpan ke variabel baru supaya jelas mana yang teks dan mana yang angka.',
      contoh: {
        keterangan: 'Mengubah teks menjadi angka sebelum dijumlahkan:',
        kode: 'let isian = "40"\nlet angka = Number(isian)\nconsole.log(angka + 2)',
        hasil: '42',
      },
      jebakan: [
        'Lupa memakai Number() sehingga hasilnya teks yang menempel: "15002".',
        'Menulis number() dengan n kecil — JavaScript membedakan huruf besar-kecil.',
        'Memberi tanda kutip di dalam Number("1500") pada bagian yang seharusnya variabel — itu tetap jalan, tetapi tidak mengubah variabelnya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let ketikan = "1500"\nlet angka = Number(ketikan)\nlet total = angka * 2\nconsole.log(total)\n',
    pemeriksa: { tipe: 'console', urutan: ['3000'] },
    skor: { langkah: 11, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Number(ketikan) mengubah teks menjadi angka.',
      'Setelah jadi angka, barulah bisa dikalikan dengan 2.',
      'Hasilnya 3000, tampilkan angkanya saja.',
    ],
    salahUmum: [
      // Lupa Number(): teks + angka MENEMPEL, bukan menjumlah.
      'let ketikan = "1500"\nlet angka = ketikan\nlet total = angka + 2\nconsole.log(total)\n',
      // Membalik operasinya: ditambah dulu, bukan dikali.
      'let ketikan = "1500"\nlet angka = Number(ketikan)\nlet total = angka + 2\nconsole.log(total)\n',
      // Mengalikan dengan angka yang salah.
      'let ketikan = "1500"\nlet angka = Number(ketikan)\nlet total = angka * 3\nconsole.log(total)\n',
    ],
    xp: 36,
  },
  {
    nomor: 24,
    judul: 'Minggu dan sisa hari',
    instruksi:
      'Ada 100 hari. Hitung berapa minggu penuh dan berapa hari sisanya. Buat ' +
      'variabel minggu (pakai pembagian dan Math.floor) dan sisaHari (pakai %). ' +
      'Satu minggu = 7 hari. Tampilkan keduanya, minggu lebih dulu.',
    penjelasan: {
      konsep:
        'Math.floor membulatkan ke bawah, sehingga 100 / 7 = 14.28... menjadi 14. Operator % memberi sisanya, yaitu 2. Dua-duanya dipakai bersama saat mengubah satuan besar ke kecil.',
      fungsi:
        'Dipakai untuk mengubah detik jadi menit dan detik, hari jadi minggu, atau memecah total menjadi bagian-bagiannya.',
      caraPakai:
        'Bagi dengan Math.floor untuk bagian bulatnya, lalu pakai % dengan pembagi yang sama untuk sisanya. Keduanya memakai angka 7 yang sama.',
      contoh: {
        keterangan: 'Mengubah 50 jam menjadi hari dan jam:',
        kode: 'let jam = 50\nconsole.log(Math.floor(jam / 24))\nconsole.log(jam % 24)',
        hasil: '2\n2',
      },
      jebakan: [
        'Lupa Math.floor sehingga minggu berisi 14.285714285714286.',
        'Memakai angka berbeda untuk pembagian dan modulus, mis. / 7 tetapi % 5.',
        'Membulatkan ke atas dengan Math.ceil sehingga hasilnya 15 minggu — lebih dari yang sebenarnya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let hari = 100\nlet minggu = Math.floor(hari / 7)\nlet sisaHari = hari % 7\nconsole.log(minggu)\nconsole.log(sisaHari)\n',
    pemeriksa: { tipe: 'console', urutan: ['14', '2'] },
    skor: { langkah: 11, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Minggu penuh dihitung dengan Math.floor(hari / 7).',
      'Sisa hari dihitung dengan hari % 7.',
      'Tampilkan minggu dulu, baru sisaHari. Hasilnya 14 lalu 2.',
    ],
    salahUmum: [
      'let hari = 100\nlet minggu = hari / 7\nlet sisaHari = hari % 7\nconsole.log(minggu)\nconsole.log(sisaHari)\n',
      'let hari = 100\nlet minggu = Math.floor(hari / 7)\nlet sisaHari = hari % 5\nconsole.log(minggu)\nconsole.log(sisaHari)\n',
      'let hari = 100\nlet sisaHari = hari % 7\nlet minggu = Math.floor(hari / 7)\nconsole.log(sisaHari)\nconsole.log(minggu)\n',
    ],
    xp: 38,
  },

  // ---------------------------------------------------------------- UJIAN
  {
    nomor: 25,
    judul: 'Ujian akhir PEMULA — hitung, bandingkan, putuskan',
    instruksi:
      'Buat variabel harga 8000 dan jumlah 3. Buat variabel total berisi ' +
      'harga dikali jumlah. Buat variabel mahal berisi apakah total lebih besar ' +
      'dari 20000. Buat variabel keterangan berisi "mahal" kalau mahal bernilai ' +
      'true, dan "murah" kalau tidak. Tampilkan total, mahal, dan keterangan ' +
      'secara berurutan. Level ini tidak memberi petunjuk.',
    /*
      PENJELASAN UJIAN MEMAKAI ANGKA LAIN (6000 dan 4), tetapi STRUKTURNYA
      SAMA: satu perkalian, satu perbandingan, satu pemilihan. Yang diuji adalah
      apakah pemain paham POLANYA — bukan apakah ia bisa menghafal angka.
    */
    penjelasan: {
      konsep:
        'Level ini menggabungkan seluruh materi P2: operator aritmatika menghitung nilai, operator perbandingan memutuskan, dan operator pemilihan (ternary) memilih kata yang tepat. Ketiganya bekerja berurutan.',
      fungsi:
        'Hampir semua logika harga di aplikasi nyata berbentuk begini: hitung total, bandingkan dengan batas, lalu tampilkan keterangan yang sesuai. Menguasai pola ini berarti kamu sudah bisa membaca sebagian besar kode sehari-hari.',
      caraPakai:
        'Kerjakan berurutan: hitung dulu totalnya, baru bandingkan (perlu angka total), baru pilih keterangannya (perlu hasil boolean). Urutan ini tidak bisa dibalik, karena setiap langkah memakai hasil langkah sebelumnya.',
      contoh: {
        keterangan: 'Pola yang sama dengan angka berbeda:',
        kode:
          'let hargaBarang = 6000\n' +
          'let banyak = 4\n' +
          'let totalBayar = hargaBarang * banyak\n' +
          'let lebihMahal = totalBayar > 20000\n' +
          'let label = lebihMahal ? "mahal" : "murah"\n' +
          'console.log(totalBayar)\nconsole.log(lebihMahal)\nconsole.log(label)',
        hasil: '24000\ntrue\nmahal',
      },
      jebakan: [
        'Membandingkan harga dengan 20000 alih-alih total — hasilnya berbeda.',
        'Memakai keterangan sebelum `mahal` dibuat, sehingga nilainya undefined.',
        'Membalik pilihan ternary sehingga "murah" muncul saat totalnya mahal.',
        'Menampilkan dalam urutan yang salah; ketiga baris dibandingkan berurutan.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let harga = 8000\n' +
      'let jumlah = 3\n' +
      'let total = harga * jumlah\n' +
      'let mahal = total > 20000\n' +
      'let keterangan = mahal ? "mahal" : "murah"\n' +
      'console.log(total)\nconsole.log(mahal)\nconsole.log(keterangan)\n',
    pemeriksa: { tipe: 'console', urutan: ['24000', 'true', 'mahal'] },
    skor: { langkah: 10, bantuan: 5, konsep: 3, kebebasan: 3 },
    petunjuk: [],
    salahUmum: [
      // Membandingkan harga, bukan total.
      'let harga = 8000\nlet jumlah = 3\nlet total = harga * jumlah\nlet mahal = harga > 20000\nlet keterangan = mahal ? "mahal" : "murah"\nconsole.log(total)\nconsole.log(mahal)\nconsole.log(keterangan)\n',
      // Pilihan ternary terbalik.
      'let harga = 8000\nlet jumlah = 3\nlet total = harga * jumlah\nlet mahal = total > 20000\nlet keterangan = mahal ? "murah" : "mahal"\nconsole.log(total)\nconsole.log(mahal)\nconsole.log(keterangan)\n',
      // Urutan tampilan tertukar.
      'let harga = 8000\nlet jumlah = 3\nlet total = harga * jumlah\nlet mahal = total > 20000\nlet keterangan = mahal ? "mahal" : "murah"\nconsole.log(keterangan)\nconsole.log(mahal)\nconsole.log(total)\n',
    ],
    xp: 50,
  },
]

/*
  ==================================================================
  ADEGAN DISUNTIKKAN DARI SINI — BUKAN DITULIS DI DALAM SOAL
  ==================================================================

  Alasannya sama dengan P1: selama resep adegan menempel di dalam objek soal, ia
  mudah ditulis dengan pola yang sama berulang-ulang tanpa pernah ditanya "objek
  apa yang mewakili soal ini?". Keputusan visual dikeluarkan ke `p2-adegan.ts`,
  masing-masing dengan komentar TUJUAN / HARUS TERLIHAT / OBJEK.

  `map` dipakai supaya level yang belum punya resep dibiarkan TANPA adegan —
  bukan diam-diam meminjam adegan level lain.
*/
const levelBeradegan: LevelKonten[] = level.map((l) => {
  const resep = ADEGAN_P2[l.nomor]
  return resep ? { ...l, adegan: resep } : l
})

export const P2: MateriKonten = {
  kode: 'P2',
  tingkatan: 1,
  urutan: 2,
  nama: 'Operator',
  tujuan: 'Menghitung dengan operator aritmatika, membandingkan nilai, dan menggabung logika.',
  // Nama tahap untuk 24 level pertama. Level 25 adalah UJIAN dan dipisahkan
  // sendiri oleh `kelompokkan()` di `PetaLevel.tsx`, jadi tidak didaftarkan.
  tahap: [
    'Hitung dasar',
    'Sisa & pangkat',
    'Membandingkan',
    'Logika',
    'Teks & angka',
    'Urutan & kurung',
    'Soal cerita',
  ],
  level: levelBeradegan,
}

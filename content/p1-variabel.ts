/**
 * P1 — Variabel & tipe data. 25 level.
 *
 * KURVA KESULITAN (skor 4 sumbu, maksimum 12 per level):
 *   Level 1–4   : menyalin & mengenali (skor 1–2)
 *   Level 5–12  : menulis satu langkah dari instruksi (3–6)
 *   Level 13–20 : menggabung 2–3 konsep (7–9)
 *   Level 21–24 : hasil akhir saja, banyak cara (10–11)
 *   Level 25    : UJIAN — tanpa petunjuk (12)
 *
 * Skor naik monoton; diuji `tests/konten.test.ts` §8-3.
 *
 * ATURAN PENULISAN SOAL:
 *   - Setiap `solusiAcuan` WAJIB lulus `pemeriksa`-nya sendiri (§8-1).
 *   - Setiap `salahUmum` WAJIB gagal (§8-2), dan harus kesalahan yang WAJAR
 *     ditulis pemain sungguhan — bukan kode ngawur yang jelas salah.
 *   - Instruksi memakai bahasa Indonesia; istilah kode (`let`, `typeof`)
 *     tetap bahasa Inggris.
 */
import type { LevelKonten, MateriKonten } from '@/lib/tipe'
import { ADEGAN_P1 } from './p1-adegan'

const level: LevelKonten[] = [
  // ---------------------------------------------------------------- tahap 1
  {
    nomor: 1,
    judul: 'Menyapa dunia',
    instruksi:
      'Tulis satu baris kode yang menampilkan teks Halo, Dunia! lewat console.log. ' +
      'Kode awalnya sudah disiapkan; kamu hanya perlu melengkapi isi tanda kurung.',
    /*
      CONTOH DI LEVEL INI SENGAJA MENAMPILKAN TEKS LAIN ("Selamat pagi!"),
      bukan "Halo, Dunia!" seperti soalnya. Alasannya: yang diajarkan adalah
      BENTUK `console.log("...")`, dan bentuk itu sudah terlihat dari teks apa
      pun. Kalau contohnya sama persis dengan soal, pemain tinggal menyalin dan
      tidak perlu memahami apa yang ia tulis.
    */
    penjelasan: {
      konsep:
        'console.log adalah cara JavaScript "berbicara" kepada kita. Apa pun yang kamu taruh di dalam tanda kurungnya akan ditampilkan di layar console.',
      fungsi:
        'Dipakai untuk melihat apa yang sebenarnya terjadi di dalam kodemu. Tanpa console.log, kode hanya berjalan diam-diam dan kamu tidak tahu isi variabelmu benar atau salah.',
      caraPakai:
        'Tulis console.log, lalu tanda kurung, lalu isi yang ingin ditampilkan, lalu tutup kurung. Teks harus diapit tanda kutip dua. Setiap perintah biasanya ditulis di barisnya sendiri.',
      contoh: {
        keterangan: 'Menampilkan teks sapaan sederhana:',
        kode: 'console.log("Selamat pagi!")',
        hasil: 'Selamat pagi!',
      },
      jebakan: [
        'Lupa tanda kutip: console.log(Halo) dianggap nama variabel, bukan teks.',
        'Tanda kutipnya hanya satu di awal atau di akhir, sehingga kode tidak jalan.',
        'Huruf besar-kecil berpengaruh: "Halo" dan "halo" adalah teks yang berbeda.',
      ],
    },
    kodeAwal: 'console.log()\n',
    solusiAcuan: 'console.log("Halo, Dunia!")\n',
    pemeriksa: { tipe: 'console', urutan: ['Halo, Dunia!'] },
    skor: { langkah: 1, bantuan: 1, konsep: 0, kebebasan: 0 },
    petunjuk: [
      'Teks di JavaScript ditulis di antara tanda kutip: "seperti ini".',
      'Isi kurung console.log menjadi console.log("Halo, Dunia!").',
      'Huruf besar-kecil dan tanda koma di dalam teks harus sama persis.',
    ],
    salahUmum: [
      'console.log(Halo, Dunia!)\n',
      'console.log("halo, dunia!")\n',
      'console.log("Halo Dunia")\n',
    ],
    xp: 10,
  },
  {
    nomor: 2,
    judul: 'Menyimpan nama',
    instruksi:
      'Buat variabel bernama nama yang berisi teks "Budi". Gunakan let untuk membuatnya.',
    /*
      CONTOH MEMAKAI VARIABEL LAIN (`kota` = "Bandung"), BUKAN `nama` = "Budi".
      Pemilik meminta soal harus beda kasus dari penjelasannya — supaya pemain
      menerapkan polanya, bukan menyalin nilai dari contoh.
    */
    penjelasan: {
      konsep:
        'Variabel itu seperti kotak berlabel. Kamu memberi nama pada kotak itu, lalu menyimpan sesuatu di dalamnya. Kapan pun kamu menyebut namanya, JavaScript membuka kotak itu dan mengambil isinya.',
      fungsi:
        'Tanpa variabel, nilai apa pun harus ditulis ulang setiap kali dipakai, dan kalau nilainya berubah kamu harus mencari semua tempat. Dengan variabel, cukup ubah di satu tempat.',
      caraPakai:
        'Tulis kata kunci let, lalu nama variabelnya, lalu tanda sama dengan, lalu isinya. Teks harus diapit tanda kutip. Selesai — variabelnya sudah siap dipakai di baris berikutnya.',
      contoh: {
        keterangan: 'Menyimpan nama kota, lalu menampilkannya:',
        kode: 'let kota = "Bandung"\nconsole.log(kota)',
        hasil: 'Bandung',
      },
      jebakan: [
        'Menulis nama variabel di antara tanda kutip: let "nama" = "Budi" — nama variabel tidak pakai kutip.',
        'Lupa kata let di depannya, sehingga JavaScript mengira kamu memakai variabel yang belum pernah dibuat.',
        'Menulis isi teks tanpa tanda kutip: let nama = Budi — Budi dianggap variabel lain, bukan teks.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let nama = "Budi"\n',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Budi' },
    skor: { langkah: 1, bantuan: 1, konsep: 1, kebebasan: 0 },
    petunjuk: [
      'Bentuknya: let namaVariabel = nilai.',
      'Teks harus diapit tanda kutip, jadi nilainya "Budi" bukan Budi.',
      'Tanpa titik koma pun boleh, tetapi satu baris saja sudah cukup.',
    ],
    salahUmum: [
      'let nama = Budi\n',
      'let nama = "budi"\n',
      'nama = "Budi"\n',
    ],
    xp: 10,
  },
  {
    nomor: 3,
    judul: 'Angka tanpa tanda kutip',
    instruksi:
      'Buat variabel bernama umur yang berisi ANGKA 7, bukan teks "7". ' +
      'Ini soal tipe data: angka ditulis tanpa tanda kutip.',
    /*
      CONTOH MEMAKAI 30 (angka) dan "30" (teks), BUKAN 7 seperti soal.
      Soal meminta 7; contoh memakai 30 supaya pemain menulis sendiri.
    */
    penjelasan: {
      konsep:
        'JavaScript membedakan ANGKA dan TEKS. Angka ditulis apa adanya seperti 30, sedangkan teks selalu diapit tanda kutip seperti "30". Keduanya terlihat mirip di layar, tetapi diperlakukan berbeda oleh komputer.',
      fungsi:
        'Perbedaan ini menentukan apa yang bisa dilakukan. Angka bisa ditambah, dikali, dibandingkan. Teks tidak. Kalau kamu tidak sengaja menyimpan angka sebagai teks, hitunganmu bisa menghasilkan hal aneh — misalnya "30" + 5 menghasilkan "305", bukan 35.',
      caraPakai:
        'Tulis angkanya langsung tanpa tanda kutip sama sekali. Tidak perlu titik, koma, atau tanda khusus lain. Bilangan bulat ditulis begitu saja.',
      contoh: {
        keterangan: 'Menyimpan angka sungguhan, lalu memeriksa jenisnya:',
        kode: 'let suhu = 30\nconsole.log(typeof suhu)\nconsole.log(suhu + 5)',
        hasil: 'number\n35',
      },
      jebakan: [
        'Menulis "30" dengan tanda kutip — itu teks, dan suhu + 5 akan menghasilkan "305".',
        'Menambahkan titik ribuan seperti 1.000 — di JavaScript titik adalah tanda desimal, jadi nilainya jadi satu.',
        'Menulis angka dengan satuan seperti 30 derajat — itu sudah bukan angka lagi.',
      ],
    },
    kodeAwal: '\n',
    /*
      ANGKA 7, BUKAN 17.

      Soal ini tentang TIPE DATA, dan untuk itu angka 7 sudah cukup: pemain
      tetap harus membedakan 7 (angka) dari "7" (teks). Angka 17 dulu dipakai,
      tetapi kanvas adegan hanya sanggup menggambar ~10 makhluk dengan rapi —
      akibatnya penghitung menulis "17 apel" sementara yang tergambar 9. Itu
      kebohongan visual: pemain menulis kode benar lalu melihat gambar yang
      tidak cocok dengan angkanya, dan aplikasi terasa rusak.

      Aturan yang dipegang sekarang: ANGKA DI SOAL HARUS BISA DIGAMBAR. Kalau
      sebuah level butuh angka besar, level itu tidak boleh memakai adegan
      berhitung makhluk.
    */
    solusiAcuan: 'let umur = 7\n',
    pemeriksa: { tipe: 'nilai', nama: 'umur', harapan: 7 },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 0 },
    petunjuk: [
      'Angka ditulis apa adanya: let umur = 7.',
      'Kalau kamu menulis "7", isinya menjadi teks, bukan angka.',
      'Nama variabel harus umur, semua huruf kecil.',
    ],
    salahUmum: [
      'let umur = "7"\n',
      'let umur = String(7)\n',
      'let umur = 8\n',
    ],
    xp: 12,
  },
  {
    nomor: 4,
    judul: 'Benar atau salah',
    instruksi:
      'Buat variabel bernama sudahLogin yang berisi nilai boolean false ' +
      '(tanpa tanda kutip). Boolean hanya punya dua nilai: true dan false.',
    penjelasan: {
      konsep:
        'Boolean adalah tipe data yang hanya punya DUA nilai: true (benar) dan false (salah). Tidak ada nilai ketiga, tidak ada "mungkin".',
      fungsi:
        'Dipakai untuk menyimpan keadaan yang hanya punya dua kemungkinan: sudah login atau belum, lampu menyala atau mati, jawaban benar atau salah. Nanti boolean inilah yang menentukan cabang mana yang dijalankan saat kamu menulis if.',
      caraPakai:
        'Tulis true atau false apa adanya, HURUF KECIL semua, dan tanpa tanda kutip. Kalau diberi tanda kutip, ia menjadi teks biasa dan tidak bisa dipakai sebagai syarat.',
      contoh: {
        keterangan: 'Menyimpan keadaan lampu yang sedang mati:',
        kode: 'let lampuMenyala = false\nconsole.log(typeof lampuMenyala)',
        hasil: 'boolean',
      },
      jebakan: [
        'Menulis "false" dengan tanda kutip — itu teks, dan if ("false") justru dianggap BENAR karena teks apa pun dianggap ada isinya.',
        'Menulis False atau FALSE dengan huruf besar — JavaScript membedakan huruf besar-kecil, dan keduanya dianggap nama variabel yang tidak ada.',
        'Mengira 0 sama dengan false. 0 adalah angka, bukan boolean — berbeda tipe, meski sama-sama dianggap "tidak ada isi".',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let sudahLogin = false\n',
    pemeriksa: { tipe: 'nilai', nama: 'sudahLogin', harapan: false },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 1 },
    petunjuk: [
      'Boolean ditulis tanpa tanda kutip: true atau false.',
      'Nilai yang diminta adalah false, bukan true.',
      'Nama variabel sudahLogin memakai huruf besar di tengah (camelCase).',
    ],
    salahUmum: [
      'let sudahLogin = "false"\n',
      'let sudahLogin = true\n',
      'let sudahlogin = false\n',
    ],
    xp: 12,
  },

  // ---------------------------------------------------------------- tahap 2
  {
    nomor: 5,
    judul: 'Menampilkan isi variabel',
    instruksi:
      'Variabel judul sudah berisi "Belajar JS". Tampilkan isi variabel itu ' +
      'dengan console.log tanpa tanda kutip di sekitarnya.',
    penjelasan: {
      konsep:
        'Kalau kamu menulis console.log(judul) tanpa tanda kutip, JavaScript membuka variabel bernama judul dan menampilkan ISINYA. Kalau kamu menulis console.log("judul") dengan tanda kutip, yang tampil justru kata "judul" itu sendiri.',
      fungsi:
        'Inilah cara memeriksa apakah variabelmu benar-benar berisi yang kamu maksud. Tanpa menampilkan isinya, kamu hanya menebak. Hampir semua pencarian kesalahan dimulai dengan menampilkan isi variabel.',
      caraPakai:
        'Tulis nama variabelnya di dalam kurung console.log, tanpa tanda kutip apa pun. Nama variabel dan isinya dua hal berbeda — tanda kutip membedakan keduanya.',
      contoh: {
        keterangan: 'Menampilkan isi variabel, lalu membandingkan dengan versi bertanda kutip:',
        kode: 'let hewan = "kucing"\nconsole.log(hewan)\nconsole.log("hewan")',
        hasil: 'kucing\nhewan',
      },
      jebakan: [
        'Menulis console.log("judul") — yang tampil kata "judul", bukan isi variabelnya.',
        'Menulis console.log judul tanpa tanda kurung — kodenya galat.',
        'Menampilkan variabel yang belum dibuat — hasilnya galat "tidak ditemukan", bukan kosong.',
      ],
    },
    kodeAwal: 'let judul = "Belajar JS"\n',
    solusiAcuan: 'let judul = "Belajar JS"\nconsole.log(judul)\n',
    pemeriksa: { tipe: 'console', urutan: ['Belajar JS'] },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 2 },
    petunjuk: [
      'Untuk menampilkan ISI variabel, tulis nama variabelnya di dalam kurung.',
      'console.log(judul) menampilkan isinya; console.log("judul") menampilkan katanya.',
      'Jangan mengubah baris let judul — biarkan apa adanya.',
    ],
    salahUmum: [
      'let judul = "Belajar JS"\nconsole.log("judul")\n',
      'let judul = "Belajar JS"\nconsole.log()\n',
      'let judul = "Belajar JS"\nconsole.log(judul) \nconsole.log(judul)\n',
    ],
    xp: 14,
  },
  {
    nomor: 6,
    judul: 'Menggabung dua teks',
    instruksi:
      'Buat variabel namaDepan berisi "Siti" dan namaBelakang berisi "Rahma". ' +
      'Lalu buat variabel namaLengkap yang menggabungkan keduanya dengan spasi di tengah.',
    penjelasan: {
      konsep:
        'Tanda + pada teks bukan penjumlahan, melainkan PENYAMBUNG. "Siti" + " " + "Rahma" menghasilkan satu teks baru: "Siti Rahma".',
      fungsi:
        'Dipakai untuk menyusun kalimat dari beberapa bagian: nama depan dan belakang, sapaan dan nama, kota dan kode pos. Tanpa penyambungan, kamu harus menulis ulang teks yang panjang setiap kali salah satunya berubah.',
      caraPakai:
        'Tulis bagian pertama, tanda +, bagian kedua, dan seterusnya. Spasi tidak muncul sendiri — kalau kamu ingin ada spasi di antara dua kata, kamu harus menyambungkannya sendiri sebagai teks " ".',
      contoh: {
        keterangan: 'Menyambung dua kota menjadi satu alamat:',
        kode: 'let kota = "Bandung"\nlet provinsi = "Jawa Barat"\nlet alamat = kota + ", " + provinsi\nconsole.log(alamat)',
        hasil: 'Bandung, Jawa Barat',
      },
      jebakan: [
        'Lupa menyambung spasi: namaDepan + namaBelakang menghasilkan "SitiRahma" tanpa spasi.',
        'Menulis + " " dengan tiga bagian: namaDepan + " " + namaBelakang — bukan dua tanda + berderet tanpa spasi di tengah.',
        'Mengira + selalu menjumlahkan. Kalau salah satunya teks, hasilnya SELALU teks: 5 + "3" menghasilkan "53", bukan 8.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let namaDepan = "Siti"\nlet namaBelakang = "Rahma"\nlet namaLengkap = namaDepan + " " + namaBelakang\n',
    pemeriksa: { tipe: 'nilai', nama: 'namaLengkap', harapan: 'Siti Rahma' },
    skor: { langkah: 3, bantuan: 1, konsep: 1, kebebasan: 2 },
    petunjuk: [
      'Tanda + bisa menggabung teks, bukan hanya menjumlah angka.',
      'Spasi di tengah harus ditulis sendiri: " " (kutip, spasi, kutip).',
      'Kalau hasilmu "SitiRahma", kamu lupa menambahkan spasinya.',
    ],
    salahUmum: [
      'let namaDepan = "Siti"\nlet namaBelakang = "Rahma"\nlet namaLengkap = namaDepan + namaBelakang\n',
      'let namaDepan = "Siti"\nlet namaBelakang = "Rahma"\nlet namaLengkap = "SitiRahma"\n',
      'let namaDepan = "siti"\nlet namaBelakang = "rahma"\nlet namaLengkap = namaDepan + " " + namaBelakang\n',
    ],
    xp: 14,
  },
  {
    nomor: 7,
    judul: 'Mengenal typeof',
    instruksi:
      'Tampilkan hasil typeof untuk angka 42. Operator typeof memberitahu ' +
      'jenis data sebuah nilai; hasilnya berupa teks.',
    penjelasan: {
      konsep:
        'typeof adalah perintah untuk menanyakan: "nilai ini jenisnya apa?". Jawabannya berupa teks: "number", "string", "boolean", "undefined", atau "object".',
      fungsi:
        'Dipakai saat kamu tidak yakin sebuah variabel berisi apa. Ini alat pertama untuk mencari kesalahan tipe — misalnya ketika penjumlahan menghasilkan hal aneh, kamu bisa memeriksa apakah salah satu nilainya sebenarnya teks.',
      caraPakai:
        'Tulis typeof lalu nilainya, dipisah spasi. Untuk melihat hasilnya, bungkus dengan console.log. typeof bisa dipakai pada nilai langsung (typeof 42) maupun pada variabel (typeof skor).',
      contoh: {
        keterangan: 'Memeriksa jenis sebuah variabel yang berisi angka:',
        kode: 'let jumlahBuku = 12\nconsole.log(typeof jumlahBuku)',
        hasil: 'number',
      },
      jebakan: [
        'Menulis console.log("typeof 42") — yang tampil justru teks "typeof 42", bukan hasilnya.',
        'Menulis typeof(42) tanpa console.log — hasilnya ada, tetapi tidak ditampilkan ke layar.',
        'Mengira hasilnya angka. Hasil typeof SELALU teks, jadi "number" bukan number.',
      ],
    },
    kodeAwal: '// Tampung dulu hasil typeof-nya, lalu tampilkan juga.\nlet jenisnya = typeof 42\nconsole.log(jenisnya)\n',
    solusiAcuan: 'let jenisnya = typeof 42\nconsole.log(jenisnya)\n',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'jenisnya', harapan: 'number' },
        { tipe: 'console', urutan: ['number'] },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: typeof nilai. Hasilnya bisa disimpan ke variabel.',
      'Nilai yang diperiksa adalah angka 42, tanpa tanda kutip: let jenisnya = typeof 42.',
      'Hasil typeof berupa teks huruf kecil semua: number.',
    ],
    salahUmum: [
      'let jenisnya = typeof "42"\nconsole.log(jenisnya)\n',
      'let jenisnya = 42\nconsole.log(jenisnya)\n',
      'let jenisnya = typeof hasil\nconsole.log(jenisnya)\n',
    ],
    xp: 16,
  },
  {
    nomor: 8,
    judul: 'Teks atau angka',
    instruksi:
      'Tampilkan jenis dari teks "42" (pakai tanda kutip). Perhatikan bahwa ' +
      'hasilnya berbeda dari angka 42 pada level sebelumnya.',
    penjelasan: {
      konsep:
        'Tanda kutip MENGUBAH jenis nilai. 42 adalah angka; "42" adalah teks yang kebetulan berisi angka. Materi ini membuktikannya lewat typeof.',
      fungsi:
        'Ini sumber kebingungan paling sering saat belajar JavaScript. Nilai yang terlihat sama di layar bisa berperilaku sangat berbeda: 42 + 1 menghasilkan 43, sedangkan "42" + 1 menghasilkan "421".',
      caraPakai:
        'Bungkus nilainya dengan tanda kutip untuk menjadikannya teks, lalu periksa dengan typeof. Bandingkan hasilnya dengan versi tanpa kutip — di situlah bedanya terlihat.',
      contoh: {
        keterangan: 'Membandingkan dua nilai yang tampak sama tetapi berbeda jenis:',
        kode: 'let jenisAngka = typeof 7\nlet jenisTeks = typeof "7"\nconsole.log(jenisAngka)\nconsole.log(jenisTeks)',
        hasil: 'number\nstring',
      },
      jebakan: [
        'Mengira keduanya sama karena di layar terlihat sama: 7 dan "7".',
        'Menulis typeof "42" tetapi lupa console.log, sehingga tidak ada yang tampil.',
        'Menambah kutip hanya di satu sisi: "42 tanpa penutup membuat kode galat.',
      ],
    },
    kodeAwal: '// Tampung dulu hasil typeof-nya, lalu tampilkan juga.\nlet jenisnya = typeof "42"\nconsole.log(jenisnya)\n',
    solusiAcuan: 'let jenisnya = typeof "42"\nconsole.log(jenisnya)\n',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'jenisnya', harapan: 'string' },
        { tipe: 'console', urutan: ['string'] },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 2, kebebasan: 2 },
    petunjuk: [
      'Tanda kutip menentukan bahwa nilainya teks.',
      'Teks dalam JavaScript disebut string: let jenisnya = typeof "42".',
      'Hasilnya teks huruf kecil semua: string. Tampilkan juga dengan console.log.',
    ],
    salahUmum: [
      'let jenisnya = typeof 42\nconsole.log(jenisnya)\n',
      'let jenisnya = "42"\nconsole.log(jenisnya)\n',
      'let jenisnya = typeof 42\nconsole.log(42)\n',
    ],
    xp: 16,
  },

  // ---------------------------------------------------------------- tahap 3
  {
    nomor: 9,
    judul: 'Mengubah isi variabel',
    instruksi:
      'Variabel skor berisi 4. Ubah isinya menjadi 9, lalu tampilkan nilainya.',
    /*
      ANGKA 4 → 9, BUKAN 10 → 25.

      Soal ini tentang MENGUBAH isi variabel, jadi yang harus terlihat adalah
      perubahannya. Kanvas adegan hanya sanggup menggambar ~10 makhluk dengan
      rapi; dengan target 25, penghitung menulis "25 apel" sementara yang
      tergambar 10. Pemain menulis kode benar tapi gambar tidak cocok dengan
      angkanya.

      Dengan 4 → 9, perubahannya tetap jelas terlihat (apelnya lebih dari dua
      kali lipat) DAN bisa digambar semuanya. Aturannya: angka di soal harus
      bisa digambar.
    */
    penjelasan: {
      konsep:
        'Variabel tidak sekali pakai. Setelah dibuat, isinya boleh diganti kapan saja. Yang berubah hanya isinya — wadah dan namanya tetap sama. Kalau kamu menulis nama variabelnya lagi tanpa let, kamu sedang menimpa isi yang lama.',
      fungsi:
        'Inilah alasan variabel disebut "variabel" — nilainya bervariasi selama program berjalan. Tanpa kemampuan mengubah isi, kamu tidak bisa menghitung total belanja, menaikkan skor, atau menghitung mundur nyawa pemain.',
      caraPakai:
        'Pertama buat dengan let, lalu tulis nama variabelnya diikuti tanda sama dengan dan nilai baru. Jangan ulangi kata let-nya: menulis let dua kali untuk nama yang sama akan ditolak, karena itu membuat wadah BARU, bukan mengisi ulang wadah yang lama.',
      contoh: {
        keterangan: 'Membuat nyawa pemain, lalu mengubah isinya setelah kena serangan:',
        kode: 'let nyawa = 3\nconsole.log(nyawa)\nnyawa = 8\nconsole.log(nyawa)',
        hasil: '3\n8',
      },
      jebakan: [
        'Menulis let nyawa = 8 pada baris kedua — itu membuat variabel baru dan ditolak karena namanya sudah dipakai.',
        'Mengira isi lama masih tersimpan di suatu tempat setelah ditimpa. Nilai lama hilang begitu diganti.',
        'Mengganti dengan teks "8" bukan angka 8 — keluarannya terlihat sama, tetapi tipenya sudah berbeda.',
      ],
    },
    kodeAwal: 'let skor = 4\n',
    solusiAcuan: 'let skor = 4\nskor = 9\nconsole.log(skor)\n',
    // Pemeriksanya `nilai`, BUKAN `console`.
    //
    // Sebabnya terukur: dengan pemeriksa console, `skor = "9"` (teks) LULUS,
    // karena console.log("9") dan console.log(9) menghasilkan teks yang sama
    // persis. Soal ini justru tentang mengubah nilai dengan tipe yang benar,
    // jadi tipenya harus diperiksa.
    pemeriksa: { tipe: 'nilai', nama: 'skor', harapan: 9 },
    skor: { langkah: 3, bantuan: 2, konsep: 2, kebebasan: 3 },
    petunjuk: [
      'Untuk mengubah isi variabel yang sudah ada, tulis namanya lalu = nilai baru.',
      'skor = 9 mengubah isinya; let skor = 9 akan ditolak karena namanya sudah dipakai.',
      'Nilai barunya angka 9, bukan teks "9".',
    ],
    salahUmum: [
      'let skor = 4\nlet skor = 9\nconsole.log(skor)\n',
      'let skor = 4\nconsole.log(skor)\n',
      'let skor = 4\nskor = "9"\nconsole.log(skor)\n',
    ],
    xp: 16,
  },
  {
    nomor: 10,
    judul: 'Variabel yang tidak boleh berubah',
    instruksi:
      'Buat konstanta bernama NEGARA berisi "Indonesia" memakai const, ' +
      'lalu tampilkan isinya. Konstanta tidak bisa diubah setelah dibuat.',
    penjelasan: {
      konsep:
        'const sama seperti let — ia membuat wadah bernama. Bedanya: setelah dibuat, isinya TIDAK BOLEH diganti. Sekali diisi, terkunci.',
      fungsi:
        'Dipakai untuk nilai yang memang tidak seharusnya berubah selama program berjalan: tarif pajak, nama aplikasi, alamat server. Kalau suatu saat ada yang tidak sengaja mencoba mengubahnya, JavaScript langsung menolak dan memberi tahu — itu pengaman, bukan gangguan.',
      caraPakai:
        'Tulis const, lalu nama, tanda sama dengan, lalu isinya. Nama konstanta biasanya ditulis HURUF BESAR SEMUA supaya langsung terlihat bahwa nilainya tetap. Saat masih belajar, biasakan memakai const lebih dulu; ganti ke let hanya bila nilainya memang perlu berubah.',
      contoh: {
        keterangan: 'Konstanta tarif pajak yang dipakai untuk menghitung:',
        kode: 'const PAJAK = 0.11\nlet harga = 100000\nconsole.log(harga * PAJAK)',
        hasil: '11000',
      },
      jebakan: [
        'Mencoba mengubah isinya: PAJAK = 0.12 akan galat "Assignment to constant variable".',
        'Menulis const tanpa isi: const NEGARA — galat, karena const wajib langsung diberi nilai.',
        'Menulis nama konstanta dengan huruf kecil lalu lupa — bukan salah, tetapi menyulitkan orang lain membedakan mana yang tetap dan mana yang bisa berubah.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'const NEGARA = "Indonesia"\nconsole.log(NEGARA)\n',
    // Pemeriksa `nilai`, bukan `console`: soal ini menguji NAMA variabel
    // (NEGARA huruf besar semua, karena nilainya tetap). Dengan pemeriksa
    // console, `const negara = "Indonesia"` LULUS karena isinya sama —
    // padahal nama variabelnya yang sedang diajarkan.
    pemeriksa: { tipe: 'nilai', nama: 'NEGARA', harapan: 'Indonesia' },
    skor: { langkah: 4, bantuan: 2, konsep: 2, kebebasan: 3 },
    petunjuk: [
      'Kata kuncinya const, bukan let.',
      'Nama NEGARA ditulis huruf besar semua karena nilainya tetap.',
      'Isinya harus tepat "Indonesia", dengan I huruf besar.',
    ],
    salahUmum: [
      'const Negara = "Indonesia"\nconsole.log(Negara)\n',
      'const negara = "Indonesia"\nconsole.log(negara)\n',
      'const NEGARA = "indonesia"\nconsole.log(NEGARA)\n',
    ],
    xp: 18,
  },
  {
    nomor: 11,
    judul: 'Menjumlah dua angka',
    instruksi:
      'Buat variabel harga berisi 15000 dan jumlah berisi 3. Lalu buat variabel total ' +
      'yang berisi hasil perkalian keduanya, dan tampilkan total.',
    penjelasan: {
      konsep:
        'JavaScript bisa berhitung. Tanda * berarti kali, + tambah, - kurang, dan / bagi. Hasil hitungannya bisa langsung disimpan ke variabel lain.',
      fungsi:
        'Dipakai supaya angkanya tidak perlu kamu hitung sendiri lalu ditulis sebagai hasil jadi. Kalau salah satu angkanya berubah, hasilnya ikut berubah otomatis — kamu tidak perlu menghitung ulang.',
      caraPakai:
        'Tulis variabel tujuan, tanda sama dengan, lalu variabel pertama, tanda hitung, dan variabel kedua. Hasilnya angka, jadi bisa langsung dipakai untuk hitungan berikutnya.',
      contoh: {
        keterangan: 'Menghitung luas persegi panjang dari dua variabel:',
        kode: 'let panjang = 8\nlet lebar = 5\nlet luas = panjang * lebar\nconsole.log(luas)',
        hasil: '40',
      },
      jebakan: [
        'Menulis tanda hitungnya sebagai huruf x: harga x jumlah — JavaScript tidak mengenal itu.',
        'Menyimpan hasil sebagai teks: let total = "15000 * 3" akan menampilkan tulisan itu, bukan 45000.',
        'Mengira + pada teks menjumlahkan. Kalau salah satunya diapit kutip, + akan MENYAMBUNG, bukan menambah.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let harga = 15000\nlet jumlah = 3\nlet total = harga * jumlah\nconsole.log(total)\n',
    pemeriksa: { tipe: 'console', urutan: ['45000'] },
    skor: { langkah: 4, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Perkalian memakai tanda bintang: harga * jumlah.',
      'Ketiga variabel harus dibuat: harga, jumlah, total.',
      'Tampilkan total, bukan harga atau jumlah.',
    ],
    salahUmum: [
      'let harga = 15000\nlet jumlah = 3\nlet total = harga + jumlah\nconsole.log(total)\n',
      'let harga = 15000\nlet jumlah = 3\nlet total = harga * jumlah\nconsole.log(harga)\n',
      'let harga = 15000\nlet jumlah = 3\nlet total = harga * jumlah\nconsole.log(total * 2)\n',
    ],
    xp: 18,
  },
  {
    nomor: 12,
    judul: 'Teks dan angka bercampur',
    instruksi:
      'Buat variabel tahun berisi 2026 (angka) dan acara berisi "Piala Dunia". ' +
      'Buat variabel keterangan yang menggabungkan acara, spasi, dan tahun. ' +
      'Tampilkan keterangan.',
    penjelasan: {
      konsep:
        'Saat tanda + mempertemukan TEKS dan ANGKA, JavaScript mengubah angkanya menjadi teks lalu menyambungnya. Jadi "Tahun " + 2026 menghasilkan "Tahun 2026" — bukan galat, bukan penjumlahan.',
      fungsi:
        'Ini yang membuat kalimat campuran bisa disusun: nomor dan nama, tanggal dan acara, jumlah dan satuan. Kamu tidak perlu mengubah angka menjadi teks lebih dulu — JavaScript melakukannya sendiri.',
      caraPakai:
        'Susun bagian-bagiannya dengan tanda +, dan jangan lupa menyambung spasi sebagai teks sendiri. Urutannya bebas: teks dulu lalu angka, atau angka dulu lalu teks.',
      contoh: {
        keterangan: 'Menyusun kalimat dari teks dan angka:',
        kode: 'let jumlah = 4\nlet satuan = "buku"\nconsole.log(jumlah + " " + satuan)',
        hasil: '4 buku',
      },
      jebakan: [
        'Lupa spasi sehingga hasilnya "Piala Dunia2026" — angka menempel pada teks.',
        'Menaruh angka di dalam tanda kutip: "2026" — hasil tampilannya sama, tetapi tidak lagi angka, sehingga tidak bisa dihitung.',
        'Mengharapkan penjumlahan saat salah satu bagian teks: 1 + "2" menghasilkan "12", bukan 3.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let tahun = 2026\nlet acara = "Piala Dunia"\nlet keterangan = acara + " " + tahun\nconsole.log(keterangan)\n',
    pemeriksa: { tipe: 'console', urutan: ['Piala Dunia 2026'] },
    skor: { langkah: 5, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Angka otomatis berubah jadi teks saat digabung dengan tanda +.',
      'Urutannya: acara dulu, lalu spasi, lalu tahun.',
      'Hasilnya harus "Piala Dunia 2026" — dengan satu spasi di tengah.',
    ],
    salahUmum: [
      'let tahun = 2026\nlet acara = "Piala Dunia"\nlet keterangan = tahun + " " + acara\nconsole.log(keterangan)\n',
      'let tahun = 2026\nlet acara = "Piala Dunia"\nlet keterangan = acara + tahun\nconsole.log(keterangan)\n',
      'let tahun = 2026\nlet acara = "Piala Dunia"\nlet keterangan = acara + " " + tahun\nconsole.log(acara)\n',
    ],
    xp: 20,
  },

  // ---------------------------------------------------------------- tahap 4
  {
    nomor: 13,
    judul: 'Nilai yang belum diisi',
    instruksi:
      'Buat variabel alamat tanpa nilai sama sekali (hanya let alamat). ' +
      'Lalu simpan typeof alamat ke variabel jenisAlamat.',
    penjelasan: {
      konsep:
        'Variabel yang dibuat tetapi belum diberi nilai berisi undefined — artinya "belum ada isinya". Ini BUKAN galat dan bukan nol; ia hanya menandai bahwa wadahnya kosong.',
      fungsi:
        'Berguna saat kamu sudah tahu akan butuh sebuah variabel, tetapi nilainya baru didapat nanti — misalnya dari isian pengguna. Dengan menyiapkannya lebih dulu, kode tetap terbaca runtut.',
      caraPakai:
        'Tulis let lalu nama variabelnya, tanpa tanda sama dan tanpa isi. Nanti nilainya bisa diisi. Memeriksa typeof variabel seperti ini menghasilkan teks "undefined".',
      contoh: {
        keterangan: 'Menyiapkan variabel kosong, lalu memeriksa jenisnya:',
        kode: 'let catatan\nconsole.log(catatan)\nconsole.log(typeof catatan)',
        hasil: 'undefined\nundefined',
      },
      jebakan: [
        'Mengira undefined sama dengan teks "undefined" — yang pertama nilai kosong, yang kedua teks berisi delapan huruf.',
        'Memakai variabel yang belum pernah dibuat sama sekali: hasilnya galat "is not defined", bukan undefined. Bedanya: belum dibuat vs dibuat tetapi kosong.',
        'Menghitung dengan undefined: undefined + 5 menghasilkan NaN (bukan angka).',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let alamat\nlet jenisAlamat = typeof alamat\n',
    // Pemeriksa `console` di sini rapuh: `console.log(alamat)` juga mencetak
    // "undefined", padahal itu mencetak ISI variabel, bukan TYPENYA — dua
    // pelajaran yang berbeda. Karena itu diambil pemeriksa `nilai` pada
    // variabel hasil, dan instruksinya menyebut variabel itu.
    pemeriksa: { tipe: 'nilai', nama: 'jenisAlamat', harapan: 'undefined' },
    skor: { langkah: 5, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Variabel tanpa nilai otomatis berisi undefined.',
      'Cukup tulis let alamat, tanpa tanda sama dengan.',
      'Simpan typeof-nya ke variabel jenisAlamat, jangan langsung dicetak.',
    ],
    salahUmum: [
      'let alamat = null\nlet jenisAlamat = typeof alamat\n',
      'let alamat\nlet jenisAlamat = alamat\n',
      'let alamat = ""\nlet jenisAlamat = typeof alamat\n',
    ],
    xp: 20,
  },
  {
    nomor: 14,
    judul: 'Nol itu bukan kosong',
    instruksi:
      'Buat variabel stok berisi 0 (angka nol). Tampilkan typeof stok dan isinya, ' +
      'masing-masing satu baris. Perhatikan bahwa 0 tetap angka, bukan undefined.',
    penjelasan: {
      konsep:
        '0 adalah NILAI yang sah, bukan "tidak ada isi". Variabel berisi 0 tetap bertipe number dan tetap bisa dihitung. Kekosongan ditandai undefined, bukan 0.',
      fungsi:
        'Penting saat kamu nanti memeriksa data: stok barang yang habis (0) berbeda artinya dengan stok yang datanya belum diisi (undefined). Kalau keduanya dianggap sama, laporanmu salah diam-diam.',
      caraPakai:
        'Tulis 0 apa adanya, tanpa tanda kutip. Untuk memastikan, tampilkan typeof-nya dan isinya di dua baris terpisah — hasilnya "number" lalu "0".',
      contoh: {
        keterangan: 'Memeriksa bahwa nol tetap angka:',
        kode: 'let poin = 0\nconsole.log(typeof poin)\nconsole.log(poin === 0)',
        hasil: 'number\ntrue',
      },
      jebakan: [
        'Menulis "0" dengan tanda kutip — itu teks, dan "0" === 0 bernilai false.',
        'Mengira 0 otomatis berarti galat atau kosong, lalu menggantinya dengan undefined — justru menghilangkan informasi.',
        'Memakai if (stok) untuk memeriksa ketersediaan: saat stok 0, if dianggap SALAH, padahal barangnya ada — hanya habis. Untuk memeriksa kekosongan, bandingkan dengan undefined.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let stok = 0\nconsole.log(typeof stok)\nconsole.log(stok)\n',
    pemeriksa: { tipe: 'console', urutan: ['number', '0'] },
    skor: { langkah: 5, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Nol ditulis 0 tanpa tanda kutip.',
      'Urutan keluarannya: typeof dulu, lalu isinya.',
      'Dua baris console.log, bukan satu.',
    ],
    salahUmum: [
      'let stok = 0\nconsole.log(stok)\nconsole.log(typeof stok)\n',
      'let stok = "0"\nconsole.log(typeof stok)\nconsole.log(stok)\n',
      'let stok = 0\nconsole.log(typeof stok)\n',
    ],
    xp: 22,
  },
  {
    nomor: 15,
    judul: 'Mengubah angka jadi teks',
    instruksi:
      'Variabel nilai berisi angka 99. Buat variabel teksNilai berisi BENTUK TEKS ' +
      'dari nilai itu, memakai String(). Lalu tampilkan typeof teksNilai.',
    penjelasan: {
      konsep:
        'String() mengubah nilai menjadi teks. Angka 99 dan teks "99" terlihat sama di layar, tetapi hanya yang kedua yang bisa disambung tanpa kehilangan bentuk aslinya.',
      fungsi:
        'Dipakai saat kamu perlu menyusun kalimat dari sebuah angka — misalnya menampilkan skor dalam pesan — atau saat data dari luar datang sebagai angka padahal bagian lain kode mengharapkan teks.',
      caraPakai:
        'Tulis String, lalu kurung, lalu nilai atau variabel yang ingin diubah. Hasilnya bisa langsung disimpan ke variabel baru. Untuk memastikan berhasil, periksa dengan typeof.',
      contoh: {
        keterangan: 'Mengubah angka menjadi teks, lalu memeriksa hasilnya:',
        kode: 'let tinggi = 170\nlet teksTinggi = String(tinggi)\nconsole.log(typeof teksTinggi)',
        hasil: 'string',
      },
      jebakan: [
        'Menulis String tanpa kurung: String nilai — kodenya galat.',
        'Menulis string dengan s kecil: string(nilai) — dianggap nama variabel yang tidak ada.',
        'Mengira String() mengubah isi variabel aslinya. Variabel asli tetap angka; hanya nilai BARU yang menjadi teks.',
      ],
    },
    kodeAwal: 'let nilai = 99\n',
    solusiAcuan: 'let nilai = 99\nlet teksNilai = String(nilai)\nconsole.log(typeof teksNilai)\n',
    pemeriksa: { tipe: 'console', urutan: ['string'] },
    skor: { langkah: 6, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'String(nilai) mengubah angka menjadi teks.',
      'Bungkus variabelnya: String(nilai), bukan String("nilai").',
      'Yang ditampilkan adalah typeof teksNilai, hasilnya string.',
    ],
    salahUmum: [
      'let nilai = 99\nlet teksNilai = nilai\nconsole.log(typeof teksNilai)\n',
      'let nilai = 99\nlet teksNilai = String(nilai)\nconsole.log(teksNilai)\n',
      'let nilai = 99\nlet teksNilai = String(99)\nconsole.log(typeof nilai)\n',
    ],
    xp: 22,
  },
  {
    nomor: 16,
    judul: 'Mengubah teks jadi angka',
    instruksi:
      'Variabel ketikan berisi teks "250". Ubah menjadi angka memakai Number(), ' +
      'simpan di variabel angka, lalu tampilkan hasil angka + 50.',
    penjelasan: {
      konsep:
        'Number() adalah kebalikan String(): ia mengubah teks menjadi angka sungguhan, sehingga bisa dihitung. "250" + 50 menghasilkan "25050", sedangkan Number("250") + 50 menghasilkan 300.',
      fungsi:
        'Wajib dipakai saat menerima masukan dari pengguna atau dari isian teks. Semua yang diketik di kolom isian datang sebagai TEKS, bahkan kalau isinya angka. Tanpa Number(), semua hitunganmu akan menyambung teks, bukan menjumlah.',
      caraPakai:
        'Tulis Number, lalu kurung, lalu teks atau variabel yang ingin diubah. Simpan hasilnya ke variabel baru supaya bisa dipakai berulang. Periksa dengan typeof bila ragu.',
      contoh: {
        keterangan: 'Mengubah teks menjadi angka, lalu menghitungnya:',
        kode: 'let isian = "12"\nlet umur = Number(isian)\nconsole.log(umur + 3)',
        hasil: '15',
      },
      jebakan: [
        'Mengubah teks yang bukan angka: Number("dua belas") menghasilkan NaN, bukan galat — jadi kesalahannya tidak terlihat.',
        'Lupa memakai hasilnya: menulis Number(ketikan) tanpa disimpan, sehingga variabel angka tidak pernah dibuat.',
        'Menambahkan 50 ke teks sebelum diubah: ketikan + 50 menghasilkan "25050".',
      ],
    },
    kodeAwal: 'let ketikan = "250"\n',
    solusiAcuan: 'let ketikan = "250"\nlet angka = Number(ketikan)\nconsole.log(angka + 50)\n',
    pemeriksa: { tipe: 'console', urutan: ['300'] },
    skor: { langkah: 6, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Number(ketikan) mengubah teks angka menjadi angka sungguhan.',
      'Kalau tidak diubah, "250" + 50 menghasilkan "25050" — teks yang ditempel.',
      'Tampilkan hasil penjumlahan, jadi console.log(angka + 50).',
    ],
    salahUmum: [
      'let ketikan = "250"\nlet angka = ketikan\nconsole.log(angka + 50)\n',
      'let ketikan = "250"\nlet angka = Number(ketikan)\nconsole.log(ketikan + 50)\n',
      'let ketikan = "250"\nlet angka = Number(ketikan)\nconsole.log(angka)\n',
    ],
    xp: 24,
  },

  // ---------------------------------------------------------------- tahap 5
  {
    nomor: 17,
    judul: 'Nama variabel yang benar',
    instruksi:
      'Buat variabel bernama namaSiswa (camelCase, s di tengah huruf besar) berisi ' +
      '"Andi". Lalu buat namaKelas berisi "XI-2". Simpan gabungan keduanya dengan ' +
      'pemisah " - " ke variabel gabungan, lalu tampilkan gabungan.',
    penjelasan: {
      konsep:
        'Nama variabel itu bebas kamu tentukan, tetapi ada aturannya: tidak boleh ada spasi, tidak boleh diawali angka, dan tidak boleh memakai tanda baca. Bila terdiri dari dua kata, huruf pertama kata kedua ditulis besar — inilah camelCase.',
      fungsi:
        'Nama yang jelas membuat kode bisa dibaca ulang seminggu kemudian. namaSiswa langsung menjelaskan isinya; x1 tidak. Ini bukan soal gaya — kode yang tidak terbaca adalah sumber kesalahan.',
      caraPakai:
        'Gabungkan kata tanpa spasi dan tanpa tanda hubung, lalu besarkan huruf pertama setiap kata setelah kata pertama. Boleh juga memakai garis bawah seperti nama_siswa, tetapi pilih satu gaya dan pakai terus.',
      contoh: {
        keterangan: 'Nama variabel camelCase yang menjelaskan isinya:',
        kode: 'let namaKota = "Surabaya"\nlet jumlahPenduduk = 3000000\nconsole.log(namaKota)',
        hasil: 'Surabaya',
      },
      jebakan: [
        'Memakai spasi: let nama siswa — dibaca sebagai dua hal berbeda, dan kodenya galat.',
        'Mengawali dengan angka: let 2nama — tidak diperbolehkan.',
        'Menulis nama yang sama dengan huruf besar-kecil berbeda: namaSiswa dan namasiswa adalah DUA variabel berbeda. Ini sering jadi penyebab "is not defined".',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let namaSiswa = "Andi"\nlet namaKelas = "XI-2"\nlet gabungan = namaSiswa + " - " + namaKelas\nconsole.log(gabungan)\n',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'namaSiswa', harapan: 'Andi' },
        { tipe: 'nilai', nama: 'namaKelas', harapan: 'XI-2' },
        { tipe: 'nilai', nama: 'gabungan', harapan: 'Andi - XI-2' },
      ],
    },
    // Soal ini menuntut DUA hal, jadi keduanya diukur: nama variabel yang
    // benar (camelCase) DAN format keluarannya. Pemeriksa `console` saja
    // meloloskan `namasiswa`; pemeriksa `nilai` saja meloloskan pemisah yang
    // salah. Karena itu `gabungan` ikut diperiksa sebagai variabel.
    skor: { langkah: 7, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Pemisahnya persis " - ": spasi, tanda minus, spasi.',
      'Simpan hasil gabungan di variabel bernama gabungan.',
      'Nama variabelnya harus namaSiswa dan namaKelas, bukan namasiswa.',
    ],
    salahUmum: [
      'let namasiswa = "Andi"\nlet namakelas = "XI-2"\nlet gabungan = namasiswa + " - " + namakelas\n',
      'let namaSiswa = "Andi"\nlet namaKelas = "XI-2"\nlet gabungan = namaSiswa + "-" + namaKelas\n',
      'let namaSiswa = "Andi"\nlet namaKelas = "XI-2"\nlet gabungan = namaSiswa\n',
    ],
    xp: 24,
  },
  {
    nomor: 18,
    judul: 'Menghitung rata-rata',
    instruksi:
      'Buat variabel a berisi 80, b berisi 90, dan c berisi 70. Hitung rata-ratanya ' +
      'dan tampilkan hasilnya. Hasilnya harus angka 80.',
    penjelasan: {
      konsep:
        'Kurung menentukan urutan hitungan. JavaScript menghitung kali dan bagi lebih dulu daripada tambah dan kurang, seperti di matematika. Rata-rata harus menjumlahkan SEMUA dulu, baru dibagi — jadi penjumlahannya dikurung.',
      fungsi:
        'Tanpa kurung, a + b + c / 3 hanya membagi c saja, dan hasilnya salah tanpa pesan galat apa pun. Kesalahan urutan hitungan adalah salah satu bug tersulit ditemukan karena kodenya tetap berjalan.',
      caraPakai:
        'Bungkus bagian yang harus dihitung lebih dulu dengan tanda kurung, lalu bagi dengan banyaknya nilai. Untuk rata-rata, jumlahkan semua di dalam kurung, baru bagi hasilnya.',
      contoh: {
        keterangan: 'Rata-rata tiga nilai ujian:',
        kode: 'let ujian1 = 60\nlet ujian2 = 75\nlet ujian3 = 90\nlet rata = (ujian1 + ujian2 + ujian3) / 3\nconsole.log(rata)',
        hasil: '75',
      },
      jebakan: [
        'Lupa kurung: a + b + c / 3 menghasilkan hasil yang salah tetapi TIDAK galat.',
        'Membagi dengan angka yang keliru: (a + b + c) / 2 padahal ada tiga nilai.',
        'Membagi di dalam kurung: (a + b + c / 3) — hanya c yang dibagi.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let a = 80\nlet b = 90\nlet c = 70\nlet rataRata = (a + b + c) / 3\nconsole.log(rataRata)\n',
    pemeriksa: { tipe: 'console', urutan: ['80'] },
    skor: { langkah: 7, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Rata-rata = jumlah semua nilai dibagi banyaknya nilai.',
      'Kurung menentukan urutan hitung: (a + b + c) / 3.',
      'Tanpa kurung, c / 3 dihitung lebih dulu dan hasilnya salah.',
    ],
    salahUmum: [
      'let a = 80\nlet b = 90\nlet c = 70\nlet rataRata = a + b + c / 3\nconsole.log(rataRata)\n',
      'let a = 80\nlet b = 90\nlet c = 70\nlet rataRata = (a + b + c) / 2\nconsole.log(rataRata)\n',
      'let a = 80\nlet b = 90\nlet c = 70\nlet rataRata = (a + b + c) / 3\nconsole.log(a + b)\n',
    ],
    xp: 26,
  },
  {
    nomor: 19,
    judul: 'Nilai tukar dua variabel',
    instruksi:
      'Variabel kiri berisi "A" dan kanan berisi "B". Tukar isinya sehingga kiri ' +
      'berisi "B" dan kanan berisi "A". Tampilkan kiri lalu kanan.',
    penjelasan: {
      konsep:
        'Menukar isi dua variabel butuh wadah ketiga. Kalau kamu langsung menulis kiri = kanan, isi kiri yang lama hilang selamanya sebelum sempat dipindahkan.',
      fungsi:
        'Ini latihan berpikir tentang urutan. Pola "simpan dulu, baru timpa" dipakai di banyak tempat: menukar posisi, menyimpan nilai lama sebelum diganti, dan mencadangkan data sebelum diubah.',
      caraPakai:
        'Tiga langkah, urutannya tidak boleh diacak. Pertama, simpan isi variabel pertama ke variabel sementara. Kedua, isi variabel pertama dengan variabel kedua. Ketiga, isi variabel kedua dengan variabel sementara tadi.',
      contoh: {
        keterangan: 'Menukar dua angka lewat variabel sementara:',
        kode: 'let x = 1\nlet y = 2\nlet sementara = x\nx = y\ny = sementara\nconsole.log(x, y)',
        hasil: '2 1',
      },
      jebakan: [
        'Menukar tanpa wadah: kiri = kanan lalu kanan = kiri — keduanya berakhir berisi nilai yang sama.',
        'Mengisi wadah sementara SESUDAH menimpa: urutannya harus simpan dulu.',
        'Menukar nama variabelnya, bukan isinya — yang berubah hanya label, bukan data.',
      ],
    },
    kodeAwal: 'let kiri = "A"\nlet kanan = "B"\n',
    solusiAcuan:
      'let kiri = "A"\nlet kanan = "B"\nlet sementara = kiri\nkiri = kanan\nkanan = sementara\nconsole.log(kiri)\nconsole.log(kanan)\n',
    pemeriksa: { tipe: 'console', urutan: ['B', 'A'] },
    skor: { langkah: 8, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Kamu perlu variabel penampung sementara, kalau tidak salah satu nilai hilang.',
      'Urutannya: simpan kiri, isi kiri dengan kanan, isi kanan dengan simpanan.',
      'Tampilkan kiri dulu, baru kanan.',
    ],
    salahUmum: [
      'let kiri = "A"\nlet kanan = "B"\nkiri = kanan\nkanan = kiri\nconsole.log(kiri)\nconsole.log(kanan)\n',
      'let kiri = "A"\nlet kanan = "B"\nlet sementara = kiri\nkiri = kanan\nkanan = sementara\nconsole.log(kanan)\nconsole.log(kiri)\n',
      'let kiri = "A"\nlet kanan = "B"\nconsole.log(kiri)\nconsole.log(kanan)\n',
    ],
    xp: 28,
  },
  {
    nomor: 20,
    judul: 'Membaca isi object',
    instruksi:
      'Object siswa sudah berisi data. Tampilkan nilai properti nama dan umur ' +
      'dari object itu, masing-masing satu baris. Simpan nama siswanya ke ' +
      'variabel `namaSiswa` supaya namanya muncul di atas kepalanya.',
    penjelasan: {
      konsep:
        'Object mengelompokkan beberapa nilai yang saling berhubungan ke dalam satu wadah. Setiap nilai di dalamnya disebut properti dan punya nama sendiri, ditulis sebagai nama: nilai di antara kurung kurawal.',
      fungsi:
        'Dipakai saat satu hal punya banyak keterangan yang sebaiknya tidak terpisah-pisah. Data siswa berisi nama, umur, dan kota — kalau disimpan sebagai tiga variabel lepas, mudah tertukar dan sulit dibawa ke mana-mana sebagai satu kesatuan.',
      caraPakai:
        'Buat dengan const nama = { kunci: nilai, kunci2: nilai2 }. Untuk membaca isinya, tulis nama object, titik, lalu nama propertinya. Titik itu artinya "milik".',
      contoh: {
        keterangan: 'Membuat object sederhana lalu membaca dua propertinya:',
        kode: 'const buku = { judul: "Laskar Pelangi", tahun: 2005 }\nconsole.log(buku.judul)\nconsole.log(buku.tahun)',
        hasil: 'Laskar Pelangi\n2005',
      },
      jebakan: [
        'Menulis kurung siku untuk properti biasa: siswa["nama"] boleh, tetapi siswa[nama] akan mencari VARIABEL bernama nama.',
        'Lupa tanda titik: siswanama dianggap satu nama variabel yang tidak ada.',
        'Menulis nama properti yang tidak ada: siswa.alamat menghasilkan undefined, bukan galat — jadi kesalahannya lewat begitu saja.',
      ],
    },
    kodeAwal: 'const siswa = { nama: "Rina", umur: 16, kota: "Bandung" }\nlet namaSiswa = \n',
    solusiAcuan:
      'const siswa = { nama: "Rina", umur: 16, kota: "Bandung" }\nlet namaSiswa = siswa.nama\nconsole.log(siswa.nama)\nconsole.log(siswa.umur)\n',
    pemeriksa: {
      tipe: 'banyak',
      semua: [
        { tipe: 'nilai', nama: 'namaSiswa', harapan: 'Rina' },
        { tipe: 'console', urutan: ['Rina', '16'] },
      ],
    },
    skor: { langkah: 8, bantuan: 3, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Isi object dibaca memakai titik: siswa.nama.',
      'Simpan namanya dulu: let namaSiswa = siswa.nama. Lalu tampilkan nama dan umur.',
      'console.log(siswa) menampilkan seluruh object — yang diminta hanya dua properti.',
    ],
    salahUmum: [
      'const siswa = { nama: "Rina", umur: 16, kota: "Bandung" }\nlet namaSiswa = siswa\nconsole.log(siswa.nama)\nconsole.log(siswa.umur)\n',
      'const siswa = { nama: "Rina", umur: 16, kota: "Bandung" }\nlet namaSiswa = siswa.umur\nconsole.log(siswa.nama)\nconsole.log(siswa.umur)\n',
      'const siswa = { nama: "Rina", umur: 16, kota: "Bandung" }\nlet namaSiswa = "siswa.nama"\nconsole.log(siswa.nama)\nconsole.log(siswa.umur)\n',
    ],
    xp: 28,
  },

  // ---------------------------------------------------------------- tahap 6
  {
    nomor: 21,
    judul: 'Upah harian',
    instruksi:
      'Buat variabel upahPerJam berisi 25000 dan jamKerja berisi 8. Hitung upah ' +
      'seharian dan tampilkan. Setelah itu buat variabel lembur berisi 2 dan ' +
      'upahLembur (upahPerJam × lembur × 1.5), lalu tampilkan totalUpah ' +
      '(upah sehari + upah lembur).',
    penjelasan: {
      konsep:
        'Hitungan bertingkat dikerjakan bertahap: hasil satu hitungan disimpan ke variabel, lalu variabel itu dipakai untuk hitungan berikutnya. Tidak perlu menulis semuanya dalam satu baris raksasa.',
      fungsi:
        'Memecah hitungan menjadi bagian-bagian bernama membuat kesalahan mudah dilacak. Kalau totalnya salah, kamu bisa memeriksa upahLembur sendiri; kalau semuanya ditulis dalam satu baris, kamu tidak tahu bagian mana yang keliru.',
      caraPakai:
        'Hitung bagian kecil dulu dan simpan dengan nama yang menjelaskannya. Lalu susun bagian berikutnya dari variabel-variabel itu. Terakhir, tampilkan hasil akhirnya.',
      contoh: {
        keterangan: 'Menghitung total belanja dari beberapa bagian:',
        kode: 'let hargaSatuan = 5000\nlet banyak = 4\nlet subtotal = hargaSatuan * banyak\nlet ongkir = 10000\nlet total = subtotal + ongkir\nconsole.log(total)',
        hasil: '30000',
      },
      jebakan: [
        'Menulis angka 1.5 dengan koma: 1,5 — di JavaScript koma memisahkan bagian perintah, bukan desimal.',
        'Menghitung lembur dari upah sehari, padahal tarif lembur dihitung per jam.',
        'Menukar urutan hitungan sehingga ongkir ikut dikalikan.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let upahPerJam = 25000\nlet jamKerja = 8\nlet upahSehari = upahPerJam * jamKerja\n' +
      'let lembur = 2\nlet upahLembur = upahPerJam * lembur * 1.5\n' +
      /*
        `totalUpah` DISIMPAN KE VARIABEL, bukan langsung dicetak.

        CACAT YANG DIPERBAIKI: sebelumnya baris terakhir berbunyi
        `console.log(upahSehari + upahLembur)` — hasilnya benar 275000, tetapi
        variabel `totalUpah` TIDAK PERNAH DIBUAT. Adegan level ini memakai
        `variabelAngka: 'totalUpah'` untuk menulis angka besar di papan, jadi
        pemain menulis kode benar dan papannya tetap kosong. Tanpa
        `tests/adegan-semua-materi.test.ts` cacat ini tidak akan terlihat
        sampai ada pemain yang melaporkannya.
      */
      'let totalUpah = upahSehari + upahLembur\n' +
      'console.log(upahSehari)\nconsole.log(totalUpah)\n',
    pemeriksa: { tipe: 'console', urutan: ['200000', '275000'] },
    skor: { langkah: 9, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Hitung dulu upah sehari: upahPerJam * jamKerja.',
      'Upah lembur = upahPerJam * lembur * 1.5, jadi 25000 × 2 × 1.5.',
      'Total = upah sehari + upah lembur. Tampilkan upah sehari dulu, lalu total.',
    ],
    salahUmum: [
      'let upahPerJam = 25000\nlet jamKerja = 8\nlet upahSehari = upahPerJam * jamKerja\nlet lembur = 2\nlet upahLembur = upahPerJam * lembur\nconsole.log(upahSehari)\nconsole.log(upahSehari + upahLembur)\n',
      'let upahPerJam = 25000\nlet jamKerja = 8\nlet upahSehari = upahPerJam * jamKerja\nlet lembur = 2\nlet upahLembur = upahPerJam * lembur * 1.5\nconsole.log(upahSehari + upahLembur)\n',
      'let upahPerJam = 25000\nlet jamKerja = 8\nlet upahSehari = upahPerJam + jamKerja\nlet lembur = 2\nlet upahLembur = upahPerJam * lembur * 1.5\nconsole.log(upahSehari)\nconsole.log(upahSehari + upahLembur)\n',
    ],
    xp: 30,
  },
  {
    nomor: 22,
    judul: 'Suhu dalam Fahrenheit',
    instruksi:
      'Buat variabel celsius berisi 30. Hitung fahrenheit dengan rumus ' +
      'celsius * 9 / 5 + 32, lalu tampilkan hasilnya.',
    penjelasan: {
      konsep:
        'Rumus panjang bisa ditulis langsung dalam satu ungkapan, dan JavaScript mengerjakannya sesuai urutan: kali dan bagi lebih dulu, dari kiri ke kanan, lalu tambah dan kurang.',
      fungsi:
        'Ini cara mengubah satuan atau menerapkan rumus apa pun. Yang penting kamu tahu urutan hitungannya, karena menggeser satu tanda saja bisa mengubah hasil tanpa memunculkan galat.',
      caraPakai:
        'Tulis rumusnya mengikuti urutan matematika. Kali dan bagi dikerjakan lebih dulu, jadi celsius * 9 / 5 selesai dihitung dulu, baru ditambah 32. Bila ragu, bungkus bagian yang ingin didahulukan dengan kurung.',
      contoh: {
        keterangan: 'Mengubah meter menjadi sentimeter dari nilai variabel:',
        kode: 'let meter = 2.5\nlet sentimeter = meter * 100\nconsole.log(sentimeter)',
        hasil: '250',
      },
      jebakan: [
        'Menulis 9,5 dengan koma padahal maksudnya 9 / 5 — hasilnya jauh berbeda.',
        'Mengubah urutan menjadi celsius * (9 / 5 + 32), yang menghitung penambahan lebih dulu.',
        'Menukar pembagian menjadi 5 / 9 sehingga hasilnya mengecil, bukan membesar.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan: 'let celsius = 30\nlet fahrenheit = celsius * 9 / 5 + 32\nconsole.log(fahrenheit)\n',
    pemeriksa: { tipe: 'console', urutan: ['86'] },
    skor: { langkah: 9, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Rumusnya: celsius * 9 / 5 + 32.',
      'Perkalian dan pembagian dikerjakan lebih dulu daripada penjumlahan, jadi tidak perlu kurung.',
      'Hasil 30°C adalah 86°F.',
    ],
    salahUmum: [
      'let celsius = 30\nlet fahrenheit = celsius + 32\nconsole.log(fahrenheit)\n',
      'let celsius = 30\nlet fahrenheit = celsius * 9 / (5 + 32)\nconsole.log(fahrenheit)\n',
      'let celsius = 30\nlet fahrenheit = celsius * 9 / 5 + 32\nconsole.log(celsius)\n',
    ],
    xp: 32,
  },
  {
    nomor: 23,
    judul: 'Object bersarang',
    instruksi:
      'Object pesanan berisi data pembeli dan total. Tampilkan nama pembeli ' +
      'dan total pesanan, masing-masing satu baris.',
    penjelasan: {
      konsep:
        'Object bisa berisi object lain di dalamnya. Untuk mencapai nilai yang paling dalam, kamu menulis titiknya berderet: pesanan.pembeli.nama berarti "ambil pembeli dari pesanan, lalu ambil nama dari pembeli itu".',
      fungsi:
        'Struktur bersarang meniru data dunia nyata: satu pesanan punya pembeli, dan pembeli punya nama dan kota. Dengan cara ini data tetap terkelompok dan tidak perlu nama variabel yang makin panjang.',
      caraPakai:
        'Baca dari kiri ke kanan, satu titik per tingkat. Berhenti saat sudah mencapai properti yang kamu inginkan. Tingkat yang dilewati akan menghasilkan undefined.',
      contoh: {
        keterangan: 'Membaca properti di dalam object bersarang:',
        kode: 'const rumah = { pemilik: { nama: "Pak Budi" }, luas: 90 }\nconsole.log(rumah.pemilik.nama)\nconsole.log(rumah.luas)',
        hasil: 'Pak Budi\n90',
      },
      jebakan: [
        'Melewati satu tingkat: pesanan.nama menghasilkan undefined, karena nama ada di dalam pembeli.',
        'Menulis titik ganda: pesanan..pembeli — kodenya galat.',
        'Mengira total juga bersarang padahal ia ada di tingkat atas: pesanan.total, bukan pesanan.pembeli.total.',
      ],
    },
    kodeAwal:
      'const pesanan = { pembeli: { nama: "Dewi", kota: "Surabaya" }, total: 125000 }\n',
    solusiAcuan:
      'const pesanan = { pembeli: { nama: "Dewi", kota: "Surabaya" }, total: 125000 }\n' +
      /*
        `namaPembeli` DISIMPAN, bukan langsung dicetak.

        CACAT YANG DIPERBAIKI: sebelumnya baris kedua berbunyi
        `console.log(pesanan.pembeli.nama)` — benar, dan adegan memakai tag
        `namaPembeli` untuk menulis nama di atas kepala manusia. Karena variabel
        itu tidak pernah dibuat, tag-nya kosong dan manusianya tampil tanpa nama.
      */
      'let namaPembeli = pesanan.pembeli.nama\n' +
      'console.log(namaPembeli)\nconsole.log(pesanan.total)\n',
    pemeriksa: { tipe: 'console', urutan: ['Dewi', '125000'] },
    skor: { langkah: 10, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Object di dalam object dibaca dengan titik berantai: pesanan.pembeli.nama.',
      'total berada langsung di pesanan, jadi pesanan.total.',
      'Urutannya: nama pembeli dulu, lalu total.',
    ],
    salahUmum: [
      'const pesanan = { pembeli: { nama: "Dewi", kota: "Surabaya" }, total: 125000 }\nconsole.log(pesanan.nama)\nconsole.log(pesanan.total)\n',
      'const pesanan = { pembeli: { nama: "Dewi", kota: "Surabaya" }, total: 125000 }\nconsole.log(pesanan.total)\nconsole.log(pesanan.pembeli.nama)\n',
      'const pesanan = { pembeli: { nama: "Dewi", kota: "Surabaya" }, total: 125000 }\nconsole.log(pesanan.pembeli)\nconsole.log(pesanan.total)\n',
    ],
    xp: 34,
  },
  {
    nomor: 24,
    judul: 'Hitung dan rapikan jadi teks',
    instruksi:
      'Buat variabel qty berisi 12 dan harga berisi 4500. Hitung totalnya, lalu ' +
      'tampilkan dalam bentuk teks: Total: <angka> — dengan kata "Total: " dan ' +
      'spasi di depannya. Contoh bentuk keluaran: Total: 54000',
    penjelasan: {
      konsep:
        'Angka bisa diubah menjadi bagian dari kalimat dengan tanda +. Hasilnya selalu TEKS, meskipun isinya angka. Ini yang membuat keluaran program bisa dibaca manusia, bukan sekadar deretan angka.',
      fungsi:
        'Dipakai untuk menampilkan hasil hitungan dengan keterangan yang jelas. Angka 54000 tanpa label bisa berarti apa saja; "Total: 54000" langsung dipahami.',
      caraPakai:
        'Hitung dulu angkanya dan simpan ke variabel, baru susun kalimatnya: teks pembuka yang diapit kutip, tanda +, lalu variabel angka. Perhatikan spasi di dalam teks pembuka — spasi setelah titik dua harus ikut ditulis.',
      contoh: {
        keterangan: 'Menampilkan hasil hitungan dengan label:',
        kode: 'let jumlahBuku = 3\nlet hargaBuku = 20000\nlet bayar = jumlahBuku * hargaBuku\nconsole.log("Bayar: " + bayar)',
        hasil: 'Bayar: 20000',
      },
      jebakan: [
        'Lupa spasi setelah titik dua sehingga hasilnya "Total:54000".',
        'Membalik urutan: total + "Total: " menghasilkan "54000Total: ".',
        'Menghitung di dalam teks: "Total: qty * harga" — yang tampil justru tulisannya, bukan hasilnya.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let qty = 12\nlet harga = 4500\nlet total = qty * harga\n' +
      /*
        `pesan` DISIMPAN, bukan langsung dicetak.

        CACAT YANG DIPERBAIKI: adegan level ini memakai `tag: 'pesan'` pada papan
        harga — papannya harus bertuliskan "Total: 54000" PERSIS, karena soalnya
        memang tentang BENTUK TEKS. Sebelumnya variabel `pesan` tidak pernah
        dibuat, sehingga papannya kosong walaupun jawabannya benar.
      */
      'let pesan = "Total: " + total\nconsole.log(pesan)\n',
    pemeriksa: { tipe: 'console', urutan: ['Total: 54000'] },
    skor: { langkah: 10, bantuan: 3, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Hitung total lebih dulu, lalu gabungkan dengan teks "Total: ".',
      'Spasi setelah titik dua penting: "Total: " bukan "Total:".',
      'Angka otomatis berubah jadi teks saat digabung dengan tanda +.',
    ],
    salahUmum: [
      'let qty = 12\nlet harga = 4500\nlet total = qty * harga\nconsole.log("Total:" + total)\n',
      'let qty = 12\nlet harga = 4500\nlet total = qty + harga\nconsole.log("Total: " + total)\n',
      'let qty = 12\nlet harga = 4500\nlet total = qty * harga\nconsole.log(total)\n',
    ],
    xp: 36,
  },

  // ---------------------------------------------------------------- UJIAN
  {
    nomor: 25,
    judul: 'Ujian akhir PEMULA — profil siswa',
    instruksi:
      'Buat program yang membuat object siswa dengan properti nama (teks "Fajar"), ' +
      'kelas (teks "XI-3"), dan nilai (angka 88). Lalu buat variabel ringkas yang ' +
      'berisi gabungan: nama, " - ", kelas, " - ", dan nilai. Tampilkan ringkas. ' +
      'Setelah itu tampilkan typeof dari nilai. Level ini tidak memberi petunjuk.',
    /*
      PENJELASAN UJIAN MEMAKAI OBJECT LAIN (`buku`), BUKAN `siswa`.

      Sama seperti level lain: contoh harus beda kasus dari soal. Bedanya, di
      ujian ini contohnya sengaja dibuat SANGAT mirip strukturnya — object
      dengan tiga properti, digabung jadi satu teks, lalu diperiksa tipenya —
      karena yang diuji adalah apakah pemain paham POLANYA, bukan apakah ia
      bisa menghafal kata "siswa".
    */
    penjelasan: {
      konsep:
        'Level ini adalah ujian akhir PEMULA: ia menggabungkan semua yang sudah kamu pelajari — variabel, object, properti, penggabungan teks, dan typeof. Object menyimpan beberapa keterangan dalam satu wadah, dan tiap keterangan dipanggil lewat namanya.',
      fungsi:
        'Inilah bentuk data yang paling sering kamu temui di aplikasi nyata: satu barang punya nama, harga, dan stok; satu siswa punya nama, kelas, dan nilai. Memahami cara membacanya adalah dasar untuk semua materi berikutnya.',
      caraPakai:
        'Buat object dengan kurung kurawal, isi pasangan nama-nilai dipisah koma. Panggil satu properti dengan titik: objek.properti. Untuk menggabung jadi satu kalimat, sambung bagian-bagiannya dengan tanda + dan tambahkan pemisah berupa teks seperti " - " supaya hasilnya terbaca.',
      contoh: {
        keterangan: 'Object buku dengan tiga properti, digabung jadi satu kalimat:',
        kode:
          'let buku = { judul: "Laskar Pelangi", penulis: "Andrea Hirata", tahun: 2005 }\n' +
          'let label = buku.judul + " - " + buku.penulis + " - " + buku.tahun\n' +
          'console.log(label)\n' +
          'console.log(typeof buku.tahun)',
        hasil: 'Laskar Pelangi - Andrea Hirata - 2005\nnumber',
      },
      jebakan: [
        'Lupa memberi pemisah di antara bagian, sehingga semua kata menempel tanpa spasi.',
        'Menulis tahun sebagai teks "2005" — hasil typeof-nya jadi string, bukan number.',
        'Memanggil properti yang tidak ada, misalnya buku.kelas — hasilnya undefined, bukan pesan galat.',
        'Menulis nilai angka di dalam tanda kutip saat membuat object, sehingga penggabungan tetap jalan tetapi tipenya salah.',
      ],
    },
    kodeAwal: '\n',
    solusiAcuan:
      'let siswa = { nama: "Fajar", kelas: "XI-3", nilai: 88 }\n' +
      'let ringkas = siswa.nama + " - " + siswa.kelas + " - " + siswa.nilai\n' +
      'console.log(ringkas)\nconsole.log(typeof siswa.nilai)\n',
    pemeriksa: { tipe: 'console', urutan: ['Fajar - XI-3 - 88', 'number'] },
    skor: { langkah: 10, bantuan: 5, konsep: 3, kebebasan: 3 },
    petunjuk: [],
    salahUmum: [
      'let siswa = { nama: "Fajar", kelas: "XI-3", nilai: 88 }\nlet ringkas = siswa.nama + siswa.kelas + siswa.nilai\nconsole.log(ringkas)\nconsole.log(typeof siswa.nilai)\n',
      'let siswa = { nama: "Fajar", kelas: "XI-3", nilai: "88" }\nlet ringkas = siswa.nama + " - " + siswa.kelas + " - " + siswa.nilai\nconsole.log(ringkas)\nconsole.log(typeof siswa.nilai)\n',
      'let siswa = { nama: "Fajar", kelas: "XI-3", nilai: 88 }\nlet ringkas = siswa.nama + " - " + siswa.kelas + " - " + siswa.nilai\nconsole.log(ringkas)\nconsole.log(siswa.nilai)\n',
    ],
    xp: 50,
  },
]

/*
  ==================================================================
  ADEGAN DISUNTIKKAN DARI SINI — BUKAN DITULIS DI DALAM SOAL
  ==================================================================

  Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
  tentukan dan buat, jangan gunakan apa yang saya bilang, bilang apel, apel
  semua kamu buat".

  Teguran itu benar, dan akar kesalahannya ada di tempat adegan DITULIS: selama
  resep adegan menempel langsung di dalam objek soal, ia mudah ditulis dengan
  pola yang sama berulang-ulang (panjang angka/teks → jumlah hewan) tanpa
  pernah ditanya "objek apa yang mewakili soal ini?".

  Sekarang keputusan visual itu DIKELUARKAN ke `p1-adegan.ts`, satu blok per
  level, masing-masing dengan komentar TUJUAN / HARUS TERLIHAT / OBJEK. Berkas
  ini tetap berisi soal (instruksi, pemeriksa, petunjuk, skor) supaya soal
  mudah dibaca, dan penyambungannya dilakukan sekali di sini.

  KENAPA PAKAI `map`, BUKAN MENYALIN BLOK: kalau suatu saat ada level baru yang
  belum punya resep, `map` membiarkannya tanpa `adegan` — panel adegan tidak
  dirender, dan tidak ada level yang diam-diam memakai adegan level lain.
*/
const levelBeradegan: LevelKonten[] = level.map((l) => {
  const resep = ADEGAN_P1[l.nomor]
  return resep ? { ...l, adegan: resep } : l
})

export const P1: MateriKonten = {
  kode: 'P1',
  tingkatan: 1,
  urutan: 1,
  nama: 'Variabel & tipe data',
  tujuan: 'Menyimpan nilai dalam variabel dan mengenali beda teks, angka, dan boolean.',
  // Nama tahap untuk 24 level pertama (level 1–24). Level 25 adalah UJIAN
  // akhir dan dipisahkan sendiri oleh `kelompokkan()` di `PetaLevel.tsx`, jadi
  // ia TIDAK didaftarkan di sini. Sebelumnya daftar ini berisi "Ujian akhir"
  // sebagai tahap ke-8, sehingga level 22–24 tampil di bawah judul
  // "UJIAN AKHIR" — menyesatkan, karena ujiannya baru di level 25.
  tahap: [
    'Mengenal console.log & variabel',
    'Membaca isi variabel',
    'Mengubah & menghitung',
    'Teks, angka, dan typeof',
    'Menggabung konsep',
    'Soal cerita',
    'Object & campuran',
  ],
  level: levelBeradegan,
}

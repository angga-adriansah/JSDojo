/*
 * PENENTUAN ADEGAN P2 (OPERATOR) — DARI TUJUAN SOAL, BUKAN DARI CONTOH.
 *
 * ==================================================================
 * CARA MENENTUKANNYA (sama seperti P1, dan itu bukan kebetulan)
 * ==================================================================
 *
 * Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
 * tentukan dan buat, jangan gunakan apa yang saya bilang, bilang apel, apel
 * semua kamu buat".
 *
 * Jadi setiap level di bawah dijawab dengan tiga pertanyaan yang sama:
 *   1. Soal ini meminta pemain MENGHASILKAN apa?
 *   2. Kalau kodenya benar, apa yang HARUS TERLIHAT sehingga pemain yakin?
 *   3. Objek apa yang paling wajar mewakili hal itu?
 *
 * ==================================================================
 * KENAPA P2 MEMAKAI OBJEK YANG BERBEDA DARI P1
 * ==================================================================
 *
 * Materi P2 adalah OPERATOR: menghitung, membandingkan, menggabung logika. Ciri
 * khas materi ini adalah **HASIL BERUPA ANGKA YANG HARUS DIBACA**, bukan
 * sekumpulan benda yang bisa dihitung satu per satu.
 *
 * Karena itu pola yang dipakai di sini berbeda dari P1:
 *
 *   - HASIL HITUNGAN (12, 48, 64, 76500) → `variabelAngka`, ditulis APA ADANYA
 *     sebagai angka besar di papan. Memotongnya menjadi 10 hewan membuat adegan
 *     berbohong dua kali: angkanya salah, dan hewannya tidak ada hubungannya.
 *
 *   - PERBANDINGAN (9 > 5) → DUA benda yang jumlahnya benar-benar berbeda,
 *     supaya "lebih besar" bisa dilihat, bukan hanya dipercaya.
 *
 *   - LOGIKA (&&, ||, !) → SATU objek yang keadaannya berubah (`wujud`), karena
 *     hasil logika hanya punya dua kemungkinan: menyala atau padam.
 *
 *   - PEMBAGIAN / SISA → `apel`/`kelinci` yang jumlahnya memang arti soal.
 *     Ini satu-satunya jenis soal P2 di mana "jumlah benda" berarti jumlah.
 *
 * Angka besar juga TIDAK dijadikan jumlah makhluk karena kanvas hanya muat
 * ~10 makhluk (`BATAS_MAKHLUK`). Adegan yang menampilkan 10 dari 48 akan
 * membuat pemain mengira jawabannya 10.
 */
import type { LevelKonten } from '@/lib/tipe'

export const ADEGAN_P2: Record<number, NonNullable<LevelKonten['adegan']>> = {
  // ------------------------------------------------------------------ L1
  /*
    TUJUAN: 7 + 5 = 12, ditampilkan lewat console.log.
    HARUS TERLIHAT: angka 12 yang jelas terbaca sebagai HASIL. Awal adegan
      kosong (bawaan 0), sehingga saat kode benar angkanya MUNCUL — perubahannya
      terlihat tanpa perlu membandingkan apa pun.
    OBJEK: papan angka di langit (`variabelAngka` menggambar papan besar sendiri).
      TIDAK ada makhluk `papan` di tanah: itu akan menjadi papan KEDUA untuk
      angka yang sama, dan pemain akan bingung mana yang harus dibaca. Tanah
      diisi makhluk yang menandai "ini kebun tempat menghitung".
  */
  1: {
    pesan: 'Papan ini masih kosong. Begitu kodemu menghitung, hasilnya tertulis di sini.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L2
  /*
    TUJUAN: stok 12 dikurangi 4 → sisa 8.
    HARUS TERLIHAT: barang di gudang BERKURANG. Karena itu jumlahnya memakai
      `tumpukan` × variabel `sisa` — di sini "jumlah" memang arti soalnya:
      sisa 8 berarti delapan tumpukan tersisa.
    OBJEK: tumpukan barang + kelinci pembeli yang mengambil sebagian.
  */
  2: {
    pesan: 'Gudang ini berisi barang. Kelinci mengambil empat, dan sisanya harus kamu hitung.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 'sisa', baris: 1 },
      { jenis: 'kelinci', jumlah: 1, baris: 2, label: 'AMBIL 4' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelUtama: 'sisa',
    gerak: 'tumbuh',
  },

  // ------------------------------------------------------------------ L3
  /*
    TUJUAN: panjang 8 × lebar 6 = 48.
    HARUS TERLIHAT: luas 48. KENAPA BUKAN 48 bunga: luas adalah SATU angka, dan
      48 bunga tidak akan muat — pemain justru akan menghitung 10 lalu bingung.
    OBJEK: papan angka besar 48 (digambar oleh `variabelAngka`). Petak tanahnya
      diwakili pohon yang berjajar, bukan papan kedua.
  */
  3: {
    pesan: 'Petak tanah ini mau diukur. Luasnya ditulis di papan setelah kamu menghitung.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kaktus', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelAngka: 'luas',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L4
  /*
    TUJUAN: 12 apel dibagi 3 kelinci → 4 per kelinci.
    HARUS TERLIHAT: EMPAT KELINCI masing-masing dapat. Di sini jumlah makhluk
      memang arti soal: `perAnak` = 4 berarti empat bagian.
    OBJEK: kelinci pembagi. Apelnya tidak digambar karena 12 terlalu banyak.
  */
  4: {
    pesan: 'Apel dibagi rata ke kelinci. Jumlah kelinci yang datang sama dengan bagian tiap kelinci.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'kelinci', jumlah: 'perAnak', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'perAnak',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L5
  /*
    TUJUAN: 13 apel dibagi 4 → sisa 1.
    HARUS TERLIHAT: SATU apel yang tidak kebagian. Sisa adalah "apa yang
      tertinggal", dan satu apel sisa adalah gambarannya yang paling tepat.
    OBJEK: satu apel di keranjang. Kalau sisanya 0, keranjangnya kosong — dan itu
      memang jawaban yang benar untuk soal lain.
  */
  5: {
    pesan: 'Apel yang tidak bisa dibagi rata akan tertinggal di keranjang ini.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'apel', jumlah: 'sisa', baris: 2 },
    ],
    variabelUtama: 'sisa',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L6
  /*
    TUJUAN: 2 pangkat 6 = 64.
    HARUS TERLIHAT: angka 64. DUA pangkat ENAM tidak bisa digambar sebagai
      "dua barang dikali enam kali" — hasilnya 64 dan itulah yang harus dibaca.
    OBJEK: papan angka besar 64 (dari `variabelAngka`). Kupu-kupu jadi penanda
      "berlipat" — jumlahnya dua, dan dari dua itu lahir angka besar.
  */
  6: {
    pesan: 'Pangkat menggandakan berkali-kali. Hasil akhirnya ditulis di papan.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L7
  /*
    TUJUAN: 9 > 5 → true.
    HARUS TERLIHAT: DUA tumpukan dengan jumlah yang BERBEDA, sehingga pemain
      bisa MEMBANDINGKAN sendiri — bukan sekadar diberi tahu jawabannya.
    OBJEK: dua keranjang berisi 9 dan 5 apel. Jumlahnya tetap (bukan variabel),
      karena yang diperiksa adalah variabel `lebihBanyak` = boolean.
  */
  7: {
    pesan: 'Dua keranjang ini berbeda isinya. Bandingkan sendiri sebelum menulis jawabannya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2, label: '9' },
      { jenis: 'apel', jumlah: 6, baris: 2 },
      /*
        CACAT YANG DIPERBAIKI: level ini meminta `lebihBanyak` berisi HASIL
        PERBANDINGAN (true/false), tetapi resepnya hanya berisi keranjang dan
        apel dengan jumlah TETAP. Kode benar, maskot memuji, dan adegan tidak
        bergerak sama sekali — di peramban terasa seperti kode yang tidak
        berpengaruh.

        Perbandingan hanya punya dua hasil, jadi bentuk yang tepat adalah LAMPU:
        nyala berarti "ya, lebih banyak", padam berarti "tidak". Pola ini sama
        dengan P2-8/P2-11 dan sudah terbukti di layar.
      */
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'lebihBanyak',
      },
      { jenis: 'kelinci', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L8
  /*
    TUJUAN: 4 === 4 → true.
    HARUS TERLIHAT: "sama" hanya punya dua kemungkinan, seperti lampu.
      Memakai lampu menyala/padam membuat hasil perbandingan TERLIHAT, bukan
      hanya tertulis.
    OBJEK: lampu taman yang menyala saat `sama` benar.
  */
  8: {
    pesan: 'Kalau kedua nilai sama, lampu ini menyala. Kalau tidak, ia tetap padam.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'sama',
      },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L9
  /*
    TUJUAN: "Budi" !== "budi" → true.
    HARUS TERLIHAT: DUA manusia bertag berbeda, satu "BUDI" satu "budi".
      Inilah yang membuat soal ini bisa dipahami: bedanya cuma huruf besar-kecil,
      dan itu harus DILIHAT.
    OBJEK: dua manusia. Jumlahnya tetap; yang berubah hanya tag.
  */
  9: {
    pesan: 'Dua nama ini terlihat mirip. Perhatikan huruf besar-kecilnya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'BUDI' },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'budi' },
      /*
        CACAT YANG DIPERBAIKI: sebelumnya adegan ini hanya dua manusia bertag
        TETAP — hasil `beda` (true/false) tidak pernah muncul di layar. Dua nama
        tetap berguna sebagai soal, tetapi keputusannya harus TERLIHAT: lampu
        nyala berarti "memang beda".
      */
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'beda',
      },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L10
  /*
    TUJUAN: umur 17 >= 17 → cukupUmur true.
    HARUS TERLIHAT: sebuah KEPUTUSAN di depan pintu, dengan batas tertulis.
    OBJEK: manusia + papan bertulis batas umur. Ini soal izin, bukan hitungan.
  */
  10: {
    pesan: 'Papan ini menulis batas umurnya. Penjaga pintu memutuskan boleh atau tidak.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'MIN 17' },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      /*
        CACAT YANG DIPERBAIKI: `cukupUmur` adalah boolean, tetapi tidak ada
        satu pun bagian adegan yang membacanya. Pemain menulis
        `umurPendaftar >= 17`, maskot memuji, dan layar diam.

        Lampu di pintu membuat keputusannya TERLIHAT: nyala = boleh masuk.
      */
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'cukupUmur',
      },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L11
  /*
    TUJUAN: punyaTiket && sudahDewasa → bolehMasuk.
    HARUS TERLIHAT: lampu gerbang yang hanya menyala bila DUA syarat benar.
      `&&` adalah "dan", jadi satu lampu cukup: nyala = keduanya benar.
    OBJEK: lampu gerbang + manusia penjaga.
  */
  11: {
    pesan: 'Gerbang ini hanya terbuka kalau DUA syarat terpenuhi sekaligus.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'bolehMasuk',
      },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L12
  /*
    TUJUAN: hujan || gerah → perluPayung.
    HARUS TERLIHAT: satu keputusan dari DUA kemungkinan. Cukup satu lampu:
      nyala berarti minimal satu syarat benar. Itu persis arti `||`.
    OBJEK: lampu + kodok di tepi kolam (ia muncul saat hujan).
  */
  12: {
    pesan: 'Satu saja syaratnya benar, lampu ini menyala. Itulah arti "atau".',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'perluPayung',
      },
      { jenis: 'kodok', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L13
  /*
    TUJUAN: !menyala membalik keadaan.
    HARUS TERLIHAT: lampu yang keadaannya BERKEBALIKAN dari nilai aslinya.
      Inilah satu-satunya cara `!` bisa dipahami tanpa membaca penjelasan.
    OBJEK: lampu dengan wujud terbalik — `true` jadi padam.
  */
  13: {
    pesan: 'Tanda seru membalik keadaan. Lampu ini menyala justru saat nilainya false.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        wujud: { true: 'lampuMati', false: 'lampuNyala' },
        tag: 'tutup',
      },
      { jenis: 'kucing', jumlah: 1, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L14
  /*
    TUJUAN: 17 % 2 → 1, berarti ganjil.
    HARUS TERLIHAT: sisa pembagian sebagai ANGKA yang terbaca. Memakai
      berpasangan bunga akan membuat pemain menghitung 17 bunga.
    OBJEK: papan angka sisa di langit. Bunga hanya penanda taman — tiga kuntum,
      bukan tujuh belas, supaya pemain tidak menghitungnya.
  */
  14: {
    pesan: 'Sisa pembagian menentukan sesuatu. Hasilnya ditulis di papan ini.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'sisa',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L15
  /*
    TUJUAN: skor 10, ditambah 5 lewat += → 15.
    HARUS TERLIHAT: angka papan skor yang BERTAMBAH. `+=` adalah "tambahkan ke
      nilai lama", jadi yang harus terbaca adalah angka akhirnya.
    OBJEK: papan skor angka besar 15 di langit, dengan pemain di tanah — seperti
      papan skor lapangan yang menggantung di atas pemainnya.
  */
  15: {
    pesan: 'Papan skor ini menyimpan angka. Setiap tambahan mengubah angkanya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'skor',
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L16
  /*
    TUJUAN: "Selamat pagi, " + nama → sapaan lengkap.
    HARUS TERLIHAT: SATU orang yang sapannya berubah. Bukan banyak orang:
      penggabungan teks tidak menambah makhluk, ia mengubah ISI.
    OBJEK: satu manusia dengan tag hasil gabungan.
  */
  16: {
    pesan: 'Orang ini menyapa. Isi sapaanmu muncul di atas kepalanya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'sapaan' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L17
  /*
    TUJUAN: "Total: " + (10 + 15) → "Total: 25".
    HARUS TERLIHAT: angka 25 di papan SEBAGAI TEKS dalam kalimat. Soal ini
      tentang jebakan "5" + 20 = "520", jadi hasil akhirnya yang harus dibaca.
    OBJEK: manusia penjual + keranjang belanja. Angka totalnya ditulis papan
      besar di langit (`variabelAngka`), jadi tidak perlu papan kedua di tanah.
  */
  17: {
    pesan: 'Penjual ini menulis total belanja di papannya. Angkanya harus benar.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L18
  /*
    TUJUAN: 2 + 3 * 5 → 17 karena * dikerjakan lebih dulu.
    HARUS TERLIHAT: angka 17 yang BERBEDA dari hitungan kiri-ke-kanan (25).
      Perbedaan itulah pelajarannya.
    OBJEK: papan angka besar 17 di langit; lebah sebagai penanda urutan — mereka
      bergerak berurutan, bukan berbarengan.
  */
  18: {
    pesan: 'Urutan pengerjaan mengubah hasil. Angka di papan ini buktinya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'lebah', jumlah: 2, baris: 1 },
      { jenis: 'bunga', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L19
  /*
    TUJUAN: (2 + 3) * 5 → 25, berbeda dari L18.
    HARUS TERLIHAT: angka 25 di papan — dua level berdampingan yang hasilnya
      beda hanya karena kurung. Itu perbandingan yang mengajarkan.
    OBJEK: papan angka besar 25 di langit; kupu-kupu sebagai penanda "dua arah
      terbang" — kurung mengubah arah hitungan.
  */
  19: {
    pesan: 'Kurung mengubah urutan. Bandingkan angka ini dengan level sebelumnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'kupuKupu', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'hasil',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L20
  /*
    TUJUAN: "apel" === "Apel" → false.
    HARUS TERLIHAT: dua tulisan yang terlihat sama tetapi berbeda. Pakai dua
      papan dengan label berbeda supaya bisa dibandingkan langsung.
    OBJEK: dua papan + satu kelinci yang membandingkan.
  */
  20: {
    pesan: 'Dua tulisan ini hampir sama. Huruf besar-kecil membuatnya berbeda.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'apel' },
      { jenis: 'papan', jumlah: 1, baris: 2, label: 'Apel' },
      /*
        CACAT YANG DIPERBAIKI: `sama` adalah boolean hasil `===`, tetapi adegan
        hanya berisi dua papan bertag TETAP. Hasil perbandingannya tidak pernah
        tampil, sehingga kode benar terasa tidak berpengaruh.
      */
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 1,
        wujud: { true: 'lampuNyala', false: 'lampuMati' },
        tag: 'sama',
      },
      { jenis: 'kelinci', jumlah: 1, baris: 2 },
    ],
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L21
  /*
    TUJUAN: angka % 2 === 0 ? "genap" : "ganjil".
    HARUS TERLIHAT: KETERANGAN yang muncul, bukan angka. Jadi tag teks pada
      satu manusia — hasilnya kalimat, bukan hitungan.
    OBJEK: manusia penjaga + papan angka.
  */
  21: {
    pesan: 'Penjaga ini menuliskan keterangan angkamu. Genap atau ganjil?',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'keterangan' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L22
  /*
    TUJUAN: harga 90000, diskon 15% → bayar 76500.
    HARUS TERLIHAT: angka besar 76500 di papan kasir. 76500 mustahil digambar
      sebagai benda; yang bisa dibaca hanya angkanya.
    OBJEK: keranjang belanja + manusia pembeli. Angka 76500 ditulis papan besar
      di langit — 76500 mustahil digambar sebagai benda.
  */
  22: {
    pesan: 'Kasir ini menghitung yang harus kamu bayar setelah diskon.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
    ],
    variabelAngka: 'bayar',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L23
  /*
    TUJUAN: "1500" (teks) diubah jadi angka, dikali 2 → 3000.
    HARUS TERLIHAT: angka 3000. Soal ini tentang KONVERSI, jadi hasil akhirnya
      adalah buktinya: tanpa Number(), "1500" * 2 pun jadi 3000, tetapi
      "1500" + 2 menjadi "15002" — dan itu yang perlu dilihat bedanya.
    OBJEK: manusia yang sedang mengetik. Angka 3000 ditulis papan besar di
      langit; tidak ada papan kedua supaya tidak ada dua angka berbeda.
  */
  23: {
    pesan: 'Angka yang diketik masih berupa teks. Setelah diubah, hasilnya muncul di papan.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, label: 'KETIK' },
      { jenis: 'rumput', jumlah: 2, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L24
  /*
    TUJUAN: 100 hari → 14 minggu sisa 2 hari.
    HARUS TERLIHAT: DUA angka yang harus dibaca bersamaan (minggu dan sisa).
      Satu papan tidak cukup; jadi angkanya ditulis sebagai tag pada dua papan.
    OBJEK: dua papan + pohon.
  */
  24: {
    pesan: 'Dua angka ini harus dihitung dari jumlah hari yang sama.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 2, tag: 'minggu' },
      { jenis: 'papan', jumlah: 1, baris: 2, tag: 'sisaHari' },
      { jenis: 'burung', jumlah: 1, baris: 1 },
    ],
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L25
  /*
    TUJUAN: UJIAN — gabungkan aritmatika, perbandingan, dan logika.
    HARUS TERLIHAT: tiga hasil sekaligus, karena ujian menguji tiga hal.
      Angkanya ditulis besar di papan; makhluknya hanya panggung suasana.
    OBJEK: papan besar untuk angka total, plus manusia, kelinci, dan burung
      sebagai panggung penutup materi. Tanpa papan kedua di tanah.
  */
  25: {
    pesan: 'Ujian akhir: tiga jawabanmu diuji sekaligus. Papan ini menampilkan hasilnya.',
    bawaan: 0,
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'kelinci', jumlah: 1, baris: 2 },
      { jenis: 'burung', jumlah: 2, baris: 1 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelAngka: 'total',
    gerak: 'muncul',
  },
}

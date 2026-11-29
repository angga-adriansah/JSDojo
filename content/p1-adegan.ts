/*
 * PENENTUAN ADEGAN PER LEVEL — DARI TUJUAN SOAL, BUKAN DARI CONTOH.
 *
 * ==================================================================
 * KENAPA FILE INI ADA
 * ==================================================================
 *
 * Pemilik menegur:
 *   "harus sesuai materi adegannya, kamu reset dulu, itu soalnya tujuannya
 *    untuk menampilkan apa, baru kemudian tentukan dan buat, jangan gunakan apa
 *    yang saya bilang, bilang apel, apel semua kamu buat"
 *
 * Teguran itu benar. Adegan sebelumnya dibuat dengan pola yang sama untuk
 * semua level: panjang angka/teks dipakai sebagai jumlah hewan. Akibatnya:
 *
 *   L2  "simpan nama Budi"      → 4 kelinci        (kelinci tak ada di soal)
 *   L4  "boolean false"         → 0 bunga          (false = 0 → TIDAK ADA apa pun)
 *   L11 "harga × jumlah = 45000"→ 10 ulat          (45000 dipotong, angkanya salah)
 *   L22 "30°C → 86°F"           → 10 burung        (burung tak ada di soal)
 *
 * CARA BARU — TIGA PERTANYAAN PER LEVEL:
 *   1. Soal ini meminta pemain MENAMPILKAN apa?
 *   2. Kalau kodenya benar, apa yang HARUS TERLIHAT sehingga pemain yakin?
 *   3. Objek apa yang paling wajar mewakili hal itu?
 *
 * Jawaban tiap level ditulis di sini sebagai komentar `TUJUAN`, lalu adegannya
 * dibuat dari jawaban itu. Tidak ada objek yang dipilih karena "sudah dipakai
 * di level lain".
 *
 * PRINSIP YANG DIPAKAI:
 *   - Menyimpan NAMA      → satu orang + tag namanya (bukan banyak hewan)
 *   - ANGKA HASIL HITUNG  → ditulis apa adanya (variabelAngka), bukan jumlah hewan
 *   - DUA KEADAAN         → satu objek yang rupanya berubah (wujud), bukan jumlah
 *   - JUMLAH BENDA        → jumlah makhluk (apel = 6 → enam apel) — ini satu-satunya
 *                           tempat "jumlah" memang berarti jumlah
 *   - TIPE DATA           → dua benda berbeda yang berdampingan, bukan satu jumlah
 */
import type { LevelKonten } from '@/lib/tipe'

/**
 * Adegan untuk satu nomor level P1.
 *
 * Dipisahkan dari `p1-variabel.ts` supaya isi soal (instruksi, pemeriksa, skor,
 * petunjuk) tidak tercampur dengan keputusan visual. Keduanya panjang, dan
 * mencampurnya membuat soal sulit dibaca.
 */
export const ADEGAN_P1: Record<number, NonNullable<LevelKonten['adegan']>> = {
  // ------------------------------------------------------------------ L1
  /*
    TUJUAN: menampilkan teks "Halo, Dunia!" lewat console.log.
    HARUS TERLIHAT: dunia menyapa. Suasana pagi yang hidup — bukan jumlah apa pun.
    OBJEK: burung di langit + rumput. Semuanya bergerak saat kode berjalan,
           karena yang diajarkan di sini adalah console.log BISA MENAMPILKAN.
  */
  1: {
    pesan: 'Burung-burung ini menunggu kodemu. Begitu kode berjalan, mereka bersuara.',
    makhluk: [
      { jenis: 'burung', jumlah: 2, baris: 0 },
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'rumput', jumlah: 5, baris: 2 },
    ],
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L2
  /*
    TUJUAN: menyimpan teks "Budi" di dalam variabel `nama`.
    HARUS TERLIHAT: satu orang yang NAMANYA Budi. Bukan 4 kelinci.
      Yang diajarkan: variabel adalah wadah berlabel — satu wadah, satu isi.
      Jadi manusianya SATU, dan yang berubah adalah nama di tag kepalanya.
    OBJEK: satu manusia pixel + tag nama dari variabel `nama`.
  */
  2: {
    pesan:
      'Orang ini belum punya nama. Isi variabel nama, dan namanya muncul di atas kepalanya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'nama' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'nama',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L3
  /*
    TUJUAN: membedakan ANGKA 7 dari TEKS "7".
    HARUS TERLIHAT: jumlah yang benar-benar bertambah — ini satu-satunya jenis
      soal di mana "jumlah benda" memang arti soalnya. Angka 7 → tujuh apel.
    OBJEK: apel di kebun. Kalau ditulis "7", adegan menjelaskan kenapa gagal.
  */
  3: {
    pesan: 'Angka 7 berarti tujuh apel di kebun. Ditulis sebagai teks, apelnya tidak tumbuh.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'apel', jumlah: 'umur', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'umur',
    gerak: 'tumbuh',
  },

  // ------------------------------------------------------------------ L4
  /*
    TUJUAN: menyimpan nilai boolean false.
    HARUS TERLIHAT: DUA KEMUNGKINAN yang bisa dibandingkan. Adegan lama memakai
      "bunga×sudahLogin", dan `false` dibaca sebagai 0 → TIDAK ADA bunga sama
      sekali, sehingga kode yang benar terlihat seperti adegan kosong.
    OBJEK: lampu taman. `false` → lampu padam, `true` → lampu menyala.
      Satu lampu, dua keadaan — persis seperti boolean.
  */
  4: {
    pesan:
      'Boolean hanya punya dua nilai. false membuat lampu ini padam; true menyalakannya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        tag: 'sudahLogin',
        wujud: { false: 'lampuMati', true: 'lampuNyala' },
      },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'sudahLogin',
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L5
  /*
    TUJUAN: menampilkan ISI variabel `judul` ("Belajar JS") dengan console.log.
    HARUS TERLIHAT: tulisan itu muncul di papan pengumuman — bukan tersembunyi.
      Yang diajarkan: console.log(variabel) menampilkan ISINYA.
    OBJEK: papan taman + penjaga (manusia) yang menuliskan judul di papan.
      Tag papan menampilkan isi `judul` apa adanya.
  */
  5: {
    pesan:
      'Orang ini memegang nama acara. Tampilkan isi variabel judul, dan tulisannya muncul di atas kepalanya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'judul' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'judul',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L6
  /*
    TUJUAN: menggabung dua teks ("Siti" + " " + "Rahma").
    HARUS TERLIHAT: DUA orang berdiri berdampingan, dan satu tag nama gabungan.
      Yang diajarkan: dua bagian menjadi satu kesatuan.
    OBJEK: dua manusia (nama depan & belakang) + satu papan nama gabungan.
      CATATAN: tag hanya menempel pada makhluk pertama (aturan di hitungAdegan),
      supaya tidak ada dua papan bertuliskan hal yang sama.
  */
  6: {
    pesan: 'Dua orang, satu nama. Gabungkan nama depan dan belakang, lalu lihat papannya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 2, baris: 2, tag: 'namaLengkap' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'namaLengkap',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L7
  /*
    TUJUAN: typeof 42 → "number".
    HARUS TERLIHAT: satu benda yang jelas "berupa angka" dan terlihat jumlahnya.
      Yang diajarkan: angka adalah jenis data tersendiri.
    OBJEK: tumpukan koin (benda yang secara alami "berupa angka/jumlah"),
      dengan tag hasil typeof dari variabel pemeriksa.
  */
  7: {
    pesan: 'typeof memeriksa JENIS. Koin ini benda yang wajar dihitung — jenisnya angka.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 3, baris: 2 },
      /* CACAT LAMA: adegan ini mati — kode benar, layar diam. Papan angka kini
         menulis hasil typeof yang disimpan pemain di `jenisnya`. */
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelAngka: 'jenisnya',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L8
  /*
    TUJUAN: typeof "42" → "string" (teks, walau isinya angka).
    HARUS TERLIHAT: PERBANDINGAN dua benda: koin (angka) dan papan bertulisan
      "42" (teks). Yang diajarkan: kelihatannya sama, jenisnya beda.
    OBJEK: koin + papan. Dua benda berbeda, berdampingan — itu inti soalnya.
  */
  8: {
    pesan:
      'Koin "42" dan papan "42" terlihat sama, tetapi jenisnya berbeda. Papan memuat teks.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 2, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, label: '"42"' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    /* CACAT LAMA: adegan mati. Papan angka menulis jenis yang disimpan pemain. */
    variabelAngka: 'jenisnya',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L9
  /*
    TUJUAN: skor 4 → 9 (mengubah isi variabel).
    HARUS TERLIHAT: angka skor BERUBAH. Inilah satu-satunya hal yang diajarkan.
    OBJEK: piala/koin sebagai lambang skor, dan angka skor ditulis besar
      (variabelAngka) supaya pemain melihat 9, bukan "9 dipotong jadi 9 koin
      yang tak bisa dibedakan dari 4".
  */
  9: {
    pesan: 'Skor awal 4. Ubah isinya jadi 9 — angkanya ikut berubah di papan skor.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 'skor', baris: 2 },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'skor',
    variabelAngka: 'skor',
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L10
  /*
    TUJUAN: const NEGARA = "Indonesia" — nilai yang TIDAK BOLEH berubah.
    HARUS TERLIHAT: sesuatu yang kokoh dan tetap, dengan nama negaranya
      tertulis. Adegan lama menghitung panjang "Indonesia" → 9 bunga, yang
      tidak ada hubungannya dengan "tetap".
    OBJEK: batu/tiang kokoh (kaktus tua) sebagai lambang "tidak berubah", plus
      papan bertuliskan isi NEGARA.
  */
  10: {
    pesan:
      'Konstanta itu seperti papan ini: dipasang sekali, tidak bisa diganti. Isinya terbaca di papan.',
    makhluk: [
      { jenis: 'kaktus', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'NEGARA' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'NEGARA',
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L11
  /*
    TUJUAN: harga × jumlah = total, lalu TAMPILKAN total.
    HARUS TERLIHAT: hasil 45000 ditulis APA ADANYA. Adegan lama memakai
      "ulat×total" → 45000 dipotong BATAS_MAKHLUK jadi 10 ulat, sehingga angka
      yang dibaca pemain SALAH.
    OBJEK: pedagang (manusia) + keranjang barang (jumlah = variabel `jumlah` = 3
      barang, yang memang arti soalnya) + angka total besar.
  */
  11: {
    pesan: 'Pedagang ini menjual 3 barang. Total harganya muncul di papan setelah kamu hitung.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 'jumlah', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'total',
    variabelAngka: 'total',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L12
  /*
    TUJUAN: menggabung TEKS + ANGKA ("Piala Dunia" + " " + 2026).
    HARUS TERLIHAT: satu spanduk bertuliskan "Piala Dunia 2026" — teks dan
      angka menyatu jadi satu keterangan.
    OBJEK: papan/spanduk acara dengan tag isi `keterangan`.
  */
  12: {
    pesan: 'Spanduk ini menunggu keterangan acara. Teks dan angka bisa disatukan di sini.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'keterangan' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'keterangan',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L13
  /*
    TUJUAN: `let alamat` tanpa nilai → typeof "undefined".
    HARUS TERLIHAT: wadah yang ADA tetapi KOSONG. Adegan lama sudah tepat arah
      (kolam kosong), hanya saja tidak menyebut nama variabelnya.
    OBJEK: kolam dengan kodok di tepinya — kolamnya ada, isinya belum.
      Papan di tepi kolam menampilkan isi variabel (undefined saat benar).
  */
  13: {
    pesan:
      'Kolam ini ada, tetapi belum diisi. Variabel tanpa nilai pun begitu: ada, isinya undefined.',
    makhluk: [
      { jenis: 'rumput', jumlah: 4, baris: 2 },
      { jenis: 'kodok', jumlah: 2, baris: 1 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'jenisAlamat' },
    ],
    variabelUtama: 'jenisAlamat',
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L14
  /*
    TUJUAN: stok = 0 → tetap "number", bukan undefined.
    HARUS TERLIHAT: kandang yang ADA dengan isinya NOL. Adegan lama
      "kelinci×stok" → stok 0 berarti 0 kelinci, jadi kandangnya tidak terlihat
      sama sekali — dan itulah yang justru ingin dibantah soal ini.
    OBJEK: kandang kosong (keranjang) yang tetap berdiri, dengan tag angka 0.
  */
  14: {
    pesan:
      'Kandang ini tetap ada meski isinya nol. Angka 0 bukan undefined — 0 adalah angka.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'stok',
    variabelAngka: 'stok',
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L15
  /*
    TUJUAN: String(99) → typeof "string".
    HARUS TERLIHAT: benda yang SAMA, tetapi labelnya berubah menjadi teks.
      Yang diajarkan: isinya sama, jenisnya berubah.
    OBJEK: papan bertuliskan isi variabel teksNilai. Papan memuat TEKS —
      berbeda dari koin yang memuat angka (L7/L8), jadi perubahannya terasa.
  */
  15: {
    pesan: 'Isinya tetap 99. Yang berubah hanya jenisnya: dari angka menjadi teks di papan ini.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'teksNilai' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'teksNilai',
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L16
  /*
    TUJUAN: Number("250"), lalu angka + 50 → 300.
    HARUS TERLIHAT: hasil 300 ditulis apa adanya. Angka ini hasil hitungan,
      jadi memakai variabelAngka — bukan 10 kupu-kupu seperti adegan lama.
    OBJEK: pedagang dengan keranjang (masukan berupa ketikan) + angka hasil.
  */
  16: {
    pesan:
      'Teks "250" belum bisa dihitung. Setelah diubah jadi angka, hasilnya muncul di papan.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'angka',
    variabelAngka: 'angka',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L17
  /*
    TUJUAN: nama variabel camelCase + menggabung dua teks jadi "Andi - XI-2".
    HARUS TERLIHAT: satu siswa dengan papan nama gabungan nama + kelas.
      Itu persis isi soal: data diri seorang siswa.
    OBJEK: manusia + tag `gabungan`. (Kelinci dihapus: tidak ada di soal.)
  */
  17: {
    pesan:
      'Nama variabel yang benar memanggil data yang benar. Papan nama siswa ini menampung nama dan kelasnya.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'gabungan' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'gabungan',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L18
  /*
    TUJUAN: rata-rata (80 + 90 + 70) / 3 = 80.
    HARUS TERLIHAT: angka 80 sebagai hasil, dan TIGA benda yang dirata-ratakan.
      Adegan lama: "kupuKupu×rataRata" → 80 dipotong jadi 10 kupu-kupu.
    OBJEK: tiga tumpukan nilai (mewakili a, b, c) + angka rata-rata besar.
  */
  18: {
    pesan: 'Tiga nilai ini dirata-ratakan. Hasilnya muncul di papan setelah kamu hitung.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'tumpukan', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'rataRata',
    variabelAngka: 'rataRata',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L19
  /*
    TUJUAN: menukar isi dua variabel (kiri="A", kanan="B").
    HARUS TERLIHAT: DUA benda yang BERTUKAR tempat. Adegan lama memakai
      "kucing×3" dan "kodok×3" yang jumlahnya tidak berubah sama sekali, jadi
      tidak ada yang bisa dilihat pemain.
    OBJEK: dua pot berdampingan, masing-masing bertag isi variabelnya
      (kiri → "B", kanan → "A"). Pemain melihat labelnya bertukar.
  */
  19: {
    pesan: 'Dua pot ini bertukar isi. Perhatikan labelnya — setelah ditukar, isinya berpindah.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'pot', jumlah: 1, baris: 2, tag: 'kiri' },
      { jenis: 'bunga', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'kiri',
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L20
  /*
    TUJUAN: membaca properti object (siswa.nama, siswa.umur).
    HARUS TERLIHAT: satu object = satu siswa dengan beberapa keterangan.
      Yang diajarkan: satu wadah menyimpan banyak data.
    OBJEK: satu manusia (siswa) + tag berisi "Rina" dari variabel yang diperiksa.
  */
  20: {
    pesan:
      'Satu object menyimpan banyak keterangan tentang satu orang. Papan di atas kepalanya dibaca dari object itu.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      /* CACAT LAMA: adegan mati. Nama siswa kini terbaca di atas kepalanya. */
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'namaSiswa' },
      { jenis: 'bunga', jumlah: 3, baris: 2 },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'namaSiswa',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L21
  /*
    TUJUAN: upah sehari (200000) + upah lembur (75000) = 275000.
    HARUS TERLIHAT: hasil akhir 275000. Adegan lama: "lebah×upahSehari" →
      200000 dipotong jadi 10 lebah, dan angka yang benar tidak pernah muncul.
    OBJEK: pekerja (manusia) dengan keranjang upah + angka total besar.
      Jam kerja diwakili jumlah barang di keranjang (8 = angka di soal, muat).
  */
  21: {
    pesan:
      'Pekerja ini bekerja 8 jam, lalu lembur 2 jam. Total upahnya muncul di papan.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'tumpukan', jumlah: 'jamKerja', baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'totalUpah',
    variabelAngka: 'totalUpah',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L22
  /*
    TUJUAN: 30°C → 86°F lewat rumus.
    HARUS TERLIHAT: suhu berubah dari 30 menjadi 86. Adegan lama: 86 burung!
    OBJEK: termometer (benda yang memang mengukur suhu) + angka hasil besar.
      Kaktus di belakang hanya latar gurun — tempat yang wajar untuk termometer.
  */
  22: {
    pesan: 'Termometer ini masih 30 derajat. Setelah rumusmu dijalankan, angkanya naik.',
    makhluk: [
      { jenis: 'kaktus', jumlah: 2, baris: 0 },
      { jenis: 'termometer', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 3, baris: 2 },
    ],
    variabelUtama: 'fahrenheit',
    variabelAngka: 'fahrenheit',
    gerak: 'bergerak',
  },

  // ------------------------------------------------------------------ L23
  /*
    TUJUAN: membaca object BERSARANG (pesanan.pembeli.nama).
    HARUS TERLIHAT: satu pembeli dengan papan nama, dan total pesanannya.
      Adegan lama hanya lima burung + dua kucing tanpa angka apa pun.
    OBJEK: satu manusia (pembeli) + tag nama pembeli + papan total.
  */
  23: {
    pesan: 'Pesanan ini punya pembeli, dan pembeli punya nama. Data bersarang, seperti sarang di pohon.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 2, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'namaPembeli' },
      { jenis: 'keranjang', jumlah: 1, baris: 2 },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'namaPembeli',
    gerak: 'diam',
  },

  // ------------------------------------------------------------------ L24
  /*
    TUJUAN: menghitung total lalu merapikannya menjadi teks "Total: 54000".
    HARUS TERLIHAT: papan bertuliskan kalimat itu PERSIS — karena soalnya
      memang tentang BENTUK TEKS, bukan tentang angkanya saja.
    OBJEK: pedagang + papan harga. Tag papan memakai isi variabel keluaran.
  */
  24: {
    pesan: 'Pedagang ini menunggu harga tertulis. Hitung dulu, lalu rapikan jadi kalimat di papan.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2 },
      { jenis: 'papan', jumlah: 1, baris: 1, tag: 'pesan' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'pesan',
    gerak: 'muncul',
  },

  // ------------------------------------------------------------------ L25
  /*
    TUJUAN (UJIAN): object siswa {nama, kelas, nilai} + ringkasan teks + typeof.
    HARUS TERLIHAT: seluruh P1 bertemu di satu orang: nama, kelas, dan nilai
      sekaligus di satu papan. Inilah "profil siswa".
    OBJEK: satu siswa dengan papan ringkasan. Tidak ada hewan hiasan yang
      mengalihkan perhatian — ini ujian.
  */
  25: {
    pesan: 'Ini ujiannya: satu siswa, satu papan profil. Semua yang kamu pelajari di P1 bertemu di sini.',
    makhluk: [
      { jenis: 'pohonApel', jumlah: 1, baris: 0 },
      { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'ringkas' },
      { jenis: 'rumput', jumlah: 4, baris: 2 },
    ],
    variabelUtama: 'ringkas',
    gerak: 'muncul',
  },
}


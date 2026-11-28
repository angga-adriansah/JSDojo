/**
 * P3 — Percabangan. 25 level.
 *
 * ==================================================================
 * KENAPA MATERI INI MEMAKAI PEMERIKSA `jalan`
 * ==================================================================
 *
 * Percabangan adalah materi pertama yang kodenya BERPERILAKU BERBEDA pada
 * keadaan berbeda. Pemeriksa biasa (`console`/`nilai`) hanya menjalankan kode
 * SEKALI, sehingga:
 *
 *   - `console.log("boleh masuk")` tanpa percabangan akan LULUS untuk soal
 *     "kalau umur >= 17 tampilkan boleh masuk";
 *   - `if (true) { ... }` juga LULUS;
 *   - cabang `else` tidak pernah diuji, padahal itulah inti materinya.
 *
 * Pemeriksa `jalan` menjalankan kode sekali per kondisi (lihat `periksa.ts`),
 * jadi jawaban curang di atas GAGAL. Itu sebabnya SEMUA level di sini memakai
 * `jalan`, termasuk level pertama.
 *
 * ==================================================================
 * ATURAN PENULISAN — BEDA DARI P1/P2, DAN ITU DISENGAJA
 * ==================================================================
 *
 *   1. VARIABEL DI `jalan[].dengan` DISIAPKAN SOAL. Pemain TIDAK menulis
 *      `let` untuk variabel itu, dan `kodeAwal`/`solusiAcuan` juga tidak
 *      membuatnya. Kalau dibuat, sandbox menolaknya dengan pesan jelas
 *      ("variabel sudah disiapkan soal") — karena nilai suntikan akan tertimpa
 *      dan kedua jalan jadi sama, sehingga pemeriksaan cabang tidak bermakna.
 *      Ini alasan `kodeAwal` di bawah sering berupa komentar pengingat.
 *
 *   2. KONDISI PERTAMA ADALAH YANG DIGAMBAR ADEGAN (`jalanTampil`). Pemeriksa
 *      memeriksa SEMUA kondisi; adegan hanya bisa menggambar satu. Karena itu
 *      pesan adegan dan `jalanTampil.label` menyebut kondisinya, supaya pemain
 *      tidak menyimpulkan "hanya satu kondisi yang diuji".
 *
 *   3. `salahUmum` WAJIB menggambarkan kesalahan yang BENAR-BENAR wajar untuk
 *      materi ini — dan yang paling penting: kode yang LOLOS di pemeriksa lama
 *      (`console.log` tanpa if, `if (true)`) HARUS ikut didaftarkan di sini,
 *      supaya pagar §8 membuktikan pemeriksa barunya memang lebih ketat.
 *
 * ==================================================================
 * KURVA KESULITAN (skor 4 sumbu, maksimum 12 per level)
 * ==================================================================
 *   Level 1–3   : satu percabangan, satu langkah                 (5)
 *   Level 4–6   : perbandingan yang harus tepat                  (6)
 *   Level 7     : if bersarang                                   (7)
 *   Level 8–10  : logika di dalam cabang                         (8)
 *   Level 11–13 : switch                                         (9)
 *   Level 14–18 : bentuk singkat & teks                          (10)
 *   Level 19–24 : soal cerita berlapis                           (11)
 *   Level 25    : UJIAN — tanpa petunjuk                         (12)
 *
 * Skor naik monoton; diuji `tests/konten.test.ts` §8-3.
 */
import type { LevelKonten, MateriKonten } from '@/lib/tipe'
import { ADEGAN_P3 } from './p3-adegan'

/**
 * Pengingat yang ditulis di `kodeAwal` level berperiksa `jalan`.
 *
 * KENAPA ADA: pemain PEMULA terbiasa melihat "kode awal" berisi variabel yang
 * harus diisi (pola P1). Di sini variabelnya sudah disiapkan soal, dan menulis
 * `let umur = ...` justru DITOLAK. Tanpa pengingat, pemain akan menabraknya
 * berkali-kali dan menyimpulkan aplikasinya rusak.
 *
 * KENAPA MENYEBUT NAMA DAN NILAINYA (perbaikan dari keluhan pemilik):
 *   Versi pertama hanya berbunyi "Variabel soal sudah disiapkan — jangan
 *   ditulis ulang". Pemain melihat dua baris komentar tanpa tahu variabel APA
 *   yang tersedia, isinya berapa, dan mana yang boleh diubah. Akibatnya ia
 *   menebak, dan tebakan pertama selalu sama: menulis `let umur = 20`.
 *
 *   Sekarang komentarnya menyebut nama variabelnya, nilainya pada kondisi yang
 *   digambar adegan, dan variabel mana yang HARUS ia buat sendiri. Ini juga
 *   menjawab pertanyaan yang paling sering muncul: "kalau umurnya sudah ada,
 *   yang harus aku tulis apanya?"
 */
function ingatSuntikan(nilai: string, buatSendiri: string): string {
  return (
    '// Variabel soal sudah disiapkan — JANGAN ditulis ulang:\n'
    + `//   ${nilai}\n`
    + '// Tulis percabangannya saja. Tugasmu: ' + buatSendiri + '\n'
  )
}

const level: LevelKonten[] = [
  // ---------------------------------------------------------------- tahap 1
  {
    nomor: 1,
    judul: 'If yang pertama',
    instruksi:
      'Variabel umur sudah disiapkan soal (jangan dibuat ulang). Tulis if yang '
      + 'memeriksa apakah umur lebih besar atau sama dengan 17. Kalau benar, '
      + 'tampilkan "boleh masuk" dengan console.log.',
    penjelasan: {
      konsep:
        'If adalah pintu: kode di dalam kurung kurawalnya hanya dijalankan kalau syaratnya bernilai true. Kalau syaratnya false, seluruh isi kurung dilewati dan program lanjut ke baris berikutnya.',
      fungsi:
        'Inilah cara program mengambil keputusan sendiri. Tanpa if, program hanya bisa menjalankan urutan yang sama untuk semua keadaan — tidak bisa membedakan pengunjung yang sudah cukup umur dari yang belum.',
      caraPakai:
        'Tulis if, lalu syaratnya di dalam tanda kurung, lalu blok kode di dalam kurung kurawal. Syaratnya harus menghasilkan boolean: perbandingan seperti >=, >, atau ===. Isi bloknya adalah yang dilakukan kalau syarat benar.',
      contoh: {
        keterangan: 'Syarat batas nilai kelulusan — kasus lain, bukan soal umur:',
        kode: 'let nilai = 80\nif (nilai >= 75) {\n  console.log("lulus")\n}',
        hasil: 'lulus',
      },
      jebakan: [
        'Lupa kurung kurawal, sehingga hanya baris pertama yang ikut syarat — baris lain jalan terus tanpa diperiksa.',
        'Menulis satu tanda = (mengisi) alih-alih perbandingan >= atau ===.',
        'Menaruh titik koma setelah kurung tutup syarat, mis. if (umur >= 17); — blok sesudahnya jadi tidak berhubungan dengan if.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 20 (lalu diuji juga 17 dan 15)',
      'buat `status` berisi "nyala"/"padam" dan tampilkan "boleh masuk".',
    ),
    /*
      `umur` TIDAK dibuat di sini: soal menyiapkannya lewat `jalan`.

      `status` DIBUAT, dan itulah yang menggerakkan lampu di adegan. Tanpa
      variabel ini, tes lintas-materi akan menolaknya — dan pemain yang menulis
      kode benar akan melihat lampu tetap padam.
    */
    solusiAcuan:
      'let status = "padam"\nif (umur >= 17) {\n  status = "nyala"\n  console.log("boleh masuk")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { umur: 20 }, harap: { tipe: 'console', urutan: ['boleh masuk'] } },
        /*
          TEPAT DI BATAS (17) ikut diuji sejak level pertama.
          Tanpa kondisi ini, `if (umur > 17)` lolos — dan soal yang tidak bisa
          membedakan `>` dari `>=` mengajarkan kebiasaan yang keliru. Pagar §8
          menemukannya, bukan saya.
        */
        { dengan: { umur: 17 }, harap: { tipe: 'console', urutan: ['boleh masuk'] } },
        /*
          Kondisi ketiga sengaja TIDAK mengharapkan keluaran apa pun. Pemain yang
          menulis `else` di level ini tetap lulus — soalnya memang belum meminta
          else. Yang ditolak hanya keluaran yang muncul padahal seharusnya tidak.
        */
        { dengan: { umur: 15 }, harap: { tipe: 'console', urutan: [] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: if (syarat) { ... }. Syaratnya umur >= 17.',
      'console.log("boleh masuk") ditulis DI DALAM kurung kurawal.',
      'Jangan menulis let umur = ... — soal sudah memberi nilai umurnya.',
    ],
    salahUmum: [
      // Kesalahan yang LOLOS di pemeriksa lama: ini bukti pemeriksa bekerja.
      'console.log("boleh masuk")\n',
      'if (true) {\n  console.log("boleh masuk")\n}\n',
      // Salah tulis yang wajar: batasnya kurang satu.
      'if (umur > 17) {\n  console.log("boleh masuk")\n}\n',
      // Pengingat yang diabaikan: menulis ulang variabel suntikan.
      'let umur = 20\nif (umur >= 17) {\n  console.log("boleh masuk")\n}\n',
    ],
    xp: 12,
  },
  {
    nomor: 2,
    judul: 'Else: jalan kedua',
    instruksi:
      'Variabel nilai sudah disiapkan soal. Tulis if yang memeriksa nilai >= 75 '
      + 'lalu tampilkan "lulus". Tambahkan else supaya saat tidak lulus tampil '
      + '"belum lulus".',
    penjelasan: {
      konsep:
        'Else adalah jalan kedua. Ia hanya dijalankan ketika syarat if bernilai false. Jadi if dan else tidak pernah berjalan bersamaan — selalu tepat satu yang dijalankan.',
      fungsi:
        'Tanpa else, program hanya tahu apa yang harus dilakukan kalau syaratnya benar, dan tidak tahu apa-apa soal sisanya. Dengan else, setiap kemungkinan punya jawaban, dan pemain tidak menemukan layar kosong.',
      caraPakai:
        'Tulis blok if seperti biasa, lalu tepat setelah kurung kurawal penutupnya tulis else, diikuti kurung kurawal blok kedua. Else tidak punya syarat — ia menangkap semua sisa kemungkinan.',
      contoh: {
        keterangan: 'Kasus lampu, bukan nilai ujian:',
        kode: 'let saklarMenyala = false\nif (saklarMenyala) {\n  console.log("terang")\n} else {\n  console.log("gelap")\n}',
        hasil: 'gelap',
      },
      jebakan: [
        'Menaruh titik koma atau baris lain di antara kurung kurawal if dan else — else harus langsung menempel.',
        'Menulis else dengan syarat, mis. else (nilai < 75) — untuk itu pakai else if.',
        'Lupa menutup kurung kurawal if sehingga else dianggap bagian lain dan muncul galat.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'nilai = 80 (lalu diuji juga 75 dan 50)',
      'buat `mekar` dan `kering` untuk menggerakkan bunganya.',
    ),
    solusiAcuan:
      'let mekar = 0\nlet kering = 0\nif (nilai >= 75) {\n  mekar = 1\n  console.log("lulus")\n} else {\n  kering = 1\n  console.log("belum lulus")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { nilai: 80 }, harap: { tipe: 'console', urutan: ['lulus'] } },
        // Tepat di batas: 75 harus lulus, jadi `>` tidak boleh dipakai.
        { dengan: { nilai: 75 }, harap: { tipe: 'console', urutan: ['lulus'] } },
        { dengan: { nilai: 50 }, harap: { tipe: 'console', urutan: ['belum lulus'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 1 },
    petunjuk: [
      'Awali dengan if (nilai >= 75) { console.log("lulus") }.',
      'Lalu else { console.log("belum lulus") } — tanpa syarat, tanpa titik koma di antaranya.',
      'Perhatikan: saat nilainya 50, satu-satunya keluaran adalah "belum lulus".',
    ],
    salahUmum: [
      'if (nilai >= 75) {\n  console.log("lulus")\n}\n',
      'if (nilai >= 75) {\n  console.log("lulus")\n} else {\n  console.log("lulus")\n}\n',
      'if (nilai > 75) {\n  console.log("lulus")\n} else {\n  console.log("belum lulus")\n}\n',
      'console.log("lulus")\n',
    ],
    xp: 13,
  },
  {
    nomor: 3,
    judul: 'Else if: tiga jalan',
    instruksi:
      'Variabel skor sudah disiapkan. Tulis tiga jenjang: skor >= 90 tampilkan '
      + '"A", skor >= 75 tampilkan "B", selain itu tampilkan "C". Pakai if, '
      + 'else if, lalu else.',
    penjelasan: {
      konsep:
        'Else if menambahkan syarat lain yang diperiksa setelah syarat sebelumnya gagal. JavaScript memeriksa dari atas ke bawah dan berhenti di syarat pertama yang benar — sisanya tidak diperiksa lagi.',
      fungsi:
        'Dipakai untuk keputusan berjenjang: nilai huruf, golongan harga, tingkat risiko. Satu nilai bisa cocok dengan beberapa syarat sekaligus (95 cocok dengan >= 90 dan >= 75), dan urutan dari atas ke bawah itulah yang memilih satu di antaranya.',
      caraPakai:
        'Tulis if untuk syarat paling ketat lebih dulu, lalu else if untuk syarat berikutnya, lalu else sebagai penampung terakhir. Urutannya penting: kalau >= 75 ditulis lebih dulu, semua nilai di atas 75 akan berhenti di situ dan tidak pernah sampai ke jenjang A.',
      contoh: {
        keterangan: 'Kasus kecepatan kendaraan, bukan nilai skor:',
        kode: 'let kecepatan = 40\nif (kecepatan > 100) {\n  console.log("cepat")\n} else if (kecepatan > 60) {\n  console.log("sedang")\n} else {\n  console.log("lambat")\n}',
        hasil: 'lambat',
      },
      jebakan: [
        'Menulis syarat yang longgar lebih dulu, sehingga jenjang di bawahnya tidak pernah tercapai.',
        'Menulis else if tanpa else, sehingga nilai terendah tidak menghasilkan apa pun.',
        'Menulis rentang sebagai 75 <= skor <= 90 padahal JavaScript tidak membacanya begitu — yang benar skor >= 75 && skor <= 90.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'skor = 95 (lalu diuji juga 80 dan 60)',
      'buat `tunas` sesuai jenjang nilainya.',
    ),
    solusiAcuan:
      'let tunas = 0\nif (skor >= 90) {\n  tunas = 1\n  console.log("A")\n} else if (skor >= 75) {\n  tunas = 2\n  console.log("B")\n} else {\n  tunas = 3\n  console.log("C")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { skor: 95 }, harap: { tipe: 'console', urutan: ['A'] } },
        { dengan: { skor: 80 }, harap: { tipe: 'console', urutan: ['B'] } },
        { dengan: { skor: 60 }, harap: { tipe: 'console', urutan: ['C'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Mulai dari syarat paling tinggi: if (skor >= 90).',
      'Jenjang kedua ditulis else if (skor >= 75), bukan if baru.',
      'Jenjang terakhir cukup else, tanpa syarat.',
    ],
    salahUmum: [
      'if (skor >= 75) {\n  console.log("B")\n} else if (skor >= 90) {\n  console.log("A")\n} else {\n  console.log("C")\n}\n',
      'if (skor >= 90) {\n  console.log("A")\n} else if (skor >= 75) {\n  console.log("B")\n}\n',
      'if (skor >= 90) {\n  console.log("A")\n} else {\n  console.log("C")\n}\n',
      'if (skor === 90) {\n  console.log("A")\n} else if (skor === 80) {\n  console.log("B")\n} else {\n  console.log("C")\n}\n',
    ],
    xp: 14,
  },

  // ---------------------------------------------------------------- tahap 2
  {
    nomor: 4,
    judul: 'Perbedaan > dan >=',
    instruksi:
      'Variabel umur sudah disiapkan. Tulis if yang memeriksa umur >= 17 lalu '
      + 'tampilkan "boleh masuk", dan else menampilkan "belum cukup". Perhatikan '
      + 'bedanya: umur tepat 17 harus tetap boleh masuk.',
    penjelasan: {
      konsep:
        'Tanda > berarti lebih besar SAJA, sedangkan >= berarti lebih besar ATAU sama dengan. Pada angka tepat di batas, keduanya memberi hasil berbeda: 17 > 17 bernilai false, tetapi 17 >= 17 bernilai true.',
      fungsi:
        'Batas umur, batas nilai, batas diskon — semuanya bergantung pada satu tanda ini. Salah memilih tanda berarti orang yang tepat di batas ditolak, dan kesalahan itu tidak terlihat sampai ada yang mengeluh.',
      caraPakai:
        'Tentukan dulu apakah batasnya ikut dihitung. Kalau ikut ("minimal 17" berarti 17 termasuk), pakai >=. Kalau tidak ("lebih dari 17"), pakai >. Semua syarat lain di level ini memakai >=.',
      contoh: {
        keterangan: 'Kasus berat bagasi, bukan umur:',
        kode: 'let berat = 20\nif (berat >= 20) {\n  console.log("kena biaya")\n} else {\n  console.log("gratis")\n}',
        hasil: 'kena biaya',
      },
      jebakan: [
        'Menulis > padahal batasnya ikut dihitung, sehingga 17 ditolak.',
        'Menulis => atau =< yang bukan operator JavaScript dan langsung menjadi galat.',
        'Menukar arah: 17 >= umur, sehingga semua umur di bawah 17 justru lolos.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 17 (lalu diuji juga 16)',
      'buat `petugas` berisi "buka"/"tutup".',
    ),
    solusiAcuan:
      'let petugas = "tutup"\nif (umur >= 17) {\n  petugas = "buka"\n  console.log("boleh masuk")\n} else {\n  console.log("belum cukup")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        // 17 TEPAT di batas: hanya >= yang meluluskan.
        { dengan: { umur: 17 }, harap: { tipe: 'console', urutan: ['boleh masuk'] } },
        { dengan: { umur: 16 }, harap: { tipe: 'console', urutan: ['belum cukup'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Tanda yang benar adalah >= (lebih besar atau sama dengan).',
      'Blok if berisi console.log("boleh masuk"), blok else berisi console.log("belum cukup").',
      'Kondisi umur = 17 diuji khusus: kalau kamu menulis >, level ini gagal.',
    ],
    salahUmum: [
      'if (umur > 17) {\n  console.log("boleh masuk")\n} else {\n  console.log("belum cukup")\n}\n',
      'if (umur <= 17) {\n  console.log("boleh masuk")\n} else {\n  console.log("belum cukup")\n}\n',
      'if (umur = 17) {\n  console.log("boleh masuk")\n} else {\n  console.log("belum cukup")\n}\n',
      'if (umur >= 17) {\n  console.log("boleh masuk")\n}\n',
    ],
    xp: 15,
  },
  {
    nomor: 5,
    judul: 'Sama dengan ===',
    instruksi:
      'Variabel nama sudah disiapkan. Kalau nama sama dengan "Budi", tampilkan '
      + '"Halo, pemilik". Selain itu tampilkan "Halo, tamu". Pakai === untuk '
      + 'membandingkan.',
    penjelasan: {
      konsep:
        '=== membandingkan dua nilai sekaligus TIPENYA: apakah isinya sama, dan apakah jenisnya sama. Hasilnya selalu true atau false. Untuk teks, huruf besar-kecil ikut diperhitungkan — "Budi" tidak sama dengan "budi".',
      fungsi:
        'Dipakai setiap kali program perlu mengenali sesuatu: nama pengguna, kode barang, kata kunci. Tanpa perbandingan, program tidak bisa membedakan satu pengguna dari yang lain.',
      caraPakai:
        'Tulis nilai pertama, lalu ===, lalu nilai kedua. Untuk teks, nilai kedua ditulis di dalam tanda kutip. Simpan hasilnya kalau perlu dipakai lagi, atau langsung taruh di dalam kurung if.',
      contoh: {
        keterangan: 'Kasus kode warna, bukan nama orang:',
        kode: 'let warna = "merah"\nif (warna === "merah") {\n  console.log("berhenti")\n} else {\n  console.log("jalan")\n}',
        hasil: 'berhenti',
      },
      jebakan: [
        'Memakai satu tanda = sehingga yang terjadi adalah MENGISI, bukan membandingkan.',
        'Memakai == (dua tanda) yang mengubah tipe sebelum membandingkan — bisa meloloskan hal yang seharusnya berbeda.',
        'Menulis nama variabel di dalam tanda kutip, mis. "nama" === "Budi", sehingga yang dibandingkan teks "nama" dan selalu false.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'nama = "Budi" (lalu diuji juga "budi" huruf kecil)',
      'buat `sapaan` sesuai isi namanya.',
    ),
    solusiAcuan:
      'let sapaan = "Halo, tamu"\nif (nama === "Budi") {\n  sapaan = "Halo, pemilik"\n  console.log("Halo, pemilik")\n} else {\n  console.log("Halo, tamu")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { nama: 'Budi' }, harap: { tipe: 'console', urutan: ['Halo, pemilik'] } },
        // Huruf besar-kecil: "budi" BUKAN "Budi". Inilah bedanya === dengan
        // perbandingan yang mengabaikan huruf.
        { dengan: { nama: 'budi' }, harap: { tipe: 'console', urutan: ['Halo, tamu'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: if (nama === "Budi") { ... } else { ... }.',
      'Teks pembanding ditulis di dalam tanda kutip ganda.',
      'Kondisi kedua berisi "budi" huruf kecil, dan itu harus dianggap tamu.',
    ],
    salahUmum: [
      'if (nama = "Budi") {\n  console.log("Halo, pemilik")\n} else {\n  console.log("Halo, tamu")\n}\n',
      'if ("nama" === "Budi") {\n  console.log("Halo, pemilik")\n} else {\n  console.log("Halo, tamu")\n}\n',
      'if (nama !== "Budi") {\n  console.log("Halo, pemilik")\n} else {\n  console.log("Halo, tamu")\n}\n',
      'console.log("Halo, pemilik")\n',
    ],
    xp: 16,
  },
  {
    nomor: 6,
    judul: 'Tidak sama !==',
    instruksi:
      'Variabel pengunjung sudah disiapkan. Kalau pengunjung TIDAK sama dengan '
      + '"Sari", tampilkan "silakan masuk". Kalau sama, tampilkan "tunggu di '
      + 'luar". Pakai !==.',
    penjelasan: {
      konsep:
        '!== adalah kebalikan dari ===: hasilnya true justru ketika kedua nilai BERBEDA. Ia membandingkan tipe juga, sama seperti ===.',
      fungsi:
        'Sering lebih mudah menyebut pengecualian daripada menyebut semua kemungkinan. "Semua selain Sari boleh masuk" jauh lebih pendek daripada mendaftar semua nama lain — dan tidak akan pernah ketinggalan satu nama.',
      caraPakai:
        'Bentuknya sama seperti ===, hanya tandanya yang berbeda: nilai pertama, lalu !==, lalu nilai kedua. Kalau ragu, ingat bahwa tanda ! di depan artinya "bukan".',
      contoh: {
        keterangan: 'Kasus kata sandi, bukan nama pengunjung:',
        kode: 'let sandi = "rahasia"\nif (sandi !== "1234") {\n  console.log("sandi kuat")\n} else {\n  console.log("sandi lemah")\n}',
        hasil: 'sandi kuat',
      },
      jebakan: [
        'Menukar kedua blok, sehingga justru Sari yang diloloskan.',
        'Menulis !=== atau =! yang bukan operator JavaScript.',
        'Menulis !== dengan pembanding kosong "", sehingga nama kosong ikut dianggap berbeda — padahal soalnya bukan tentang itu.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'pengunjung = "Budi" (lalu diuji juga "Sari")',
      'buat `kucing` untuk menggerakkan adegannya.',
    ),
    solusiAcuan:
      'let kucing = 0\nif (pengunjung !== "Sari") {\n  kucing = 1\n  console.log("silakan masuk")\n} else {\n  console.log("tunggu di luar")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { pengunjung: 'Budi' }, harap: { tipe: 'console', urutan: ['silakan masuk'] } },
        { dengan: { pengunjung: 'Sari' }, harap: { tipe: 'console', urutan: ['tunggu di luar'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: if (pengunjung !== "Sari") { ... } else { ... }.',
      'Blok if berisi "silakan masuk" — itu untuk yang BUKAN Sari.',
      'Kalau bloknya tertukar, kondisi Sari akan salah dan level ini gagal.',
    ],
    salahUmum: [
      'if (pengunjung !== "Sari") {\n  console.log("tunggu di luar")\n} else {\n  console.log("silakan masuk")\n}\n',
      'if (pengunjung === "Sari") {\n  console.log("silakan masuk")\n} else {\n  console.log("tunggu di luar")\n}\n',
      'console.log("silakan masuk")\n',
    ],
    xp: 17,
  },

  // ---------------------------------------------------------------- tahap 3
  {
    nomor: 7,
    judul: 'If di dalam if',
    instruksi:
      'Dua variabel sudah disiapkan: umur dan sudahDaftar. Kalau umur >= 17, '
      + 'periksa lagi di dalamnya: kalau sudahDaftar bernilai true tampilkan '
      + '"boleh ikut", kalau tidak tampilkan "daftar dulu". Kalau umurnya kurang, '
      + 'tampilkan "belum cukup umur".',
    penjelasan: {
      konsep:
        'If bersarang adalah if yang ditulis di dalam blok if lain. If bagian dalam hanya DIPERIKSA kalau if bagian luar benar. Kalau luar salah, seluruh isinya dilewati tanpa diperiksa.',
      fungsi:
        'Dipakai ketika satu syarat baru masuk akal setelah syarat lain terpenuhi. Menanyakan "sudah daftar?" kepada orang yang belum cukup umur itu tidak ada gunanya — karena itu pertanyaannya diletakkan di dalam.',
      caraPakai:
        'Tulis if luar seperti biasa, lalu di dalam kurung kurawalnya tulis if kedua beserta else-nya. Beri indentasi (geser ke kanan) supaya terlihat mana yang di dalam mana. Else untuk if luar ditulis setelah kurung kurawal if dalam ditutup.',
      contoh: {
        keterangan: 'Kasus lift, bukan pendaftaran:',
        kode: 'let beratBadan = 70\nlet pintuTertutup = true\nif (beratBadan < 80) {\n  if (pintuTertutup) {\n    console.log("lift jalan")\n  } else {\n    console.log("tutup pintunya")\n  }\n} else {\n  console.log("terlalu berat")\n}',
        hasil: 'lift jalan',
      },
      jebakan: [
        'Menutup kurung kurawal terlalu cepat, sehingga if dalam menjadi if terpisah di luar.',
        'Menaruh else milik if dalam di luar, sehingga ia menempel ke if yang salah.',
        'Menggabung dua syarat dengan && padahal soalnya meminta dua keluaran berbeda untuk kegagalan yang berbeda — hasilnya kehilangan satu pesan.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 20 dan sudahDaftar = true (diuji 3 kombinasi)',
      'buat `keranjang` sesuai hasil kedua syaratnya.',
    ),
    solusiAcuan:
      'let keranjang = 0\nif (umur >= 17) {\n  if (sudahDaftar) {\n    keranjang = 1\n    console.log("boleh ikut")\n  } else {\n    console.log("daftar dulu")\n  }\n} else {\n  console.log("belum cukup umur")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { umur: 20, sudahDaftar: true },
          harap: { tipe: 'console', urutan: ['boleh ikut'] },
        },
        {
          dengan: { umur: 20, sudahDaftar: false },
          harap: { tipe: 'console', urutan: ['daftar dulu'] },
        },
        {
          dengan: { umur: 15, sudahDaftar: true },
          harap: { tipe: 'console', urutan: ['belum cukup umur'] },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'If luar: if (umur >= 17) { ... } else { console.log("belum cukup umur") }.',
      'Di DALAM blok if luar, tulis if (sudahDaftar) dengan else-nya sendiri.',
      '`sudahDaftar` sudah berupa boolean, jadi cukup ditulis if (sudahDaftar) tanpa perbandingan.',
    ],
    salahUmum: [
      'if (umur >= 17) {\n  console.log("boleh ikut")\n} else {\n  console.log("belum cukup umur")\n}\n',
      'if (umur >= 17 && sudahDaftar) {\n  console.log("boleh ikut")\n} else {\n  console.log("belum cukup umur")\n}\n',
      'if (umur >= 17) {\n  if (sudahDaftar) {\n    console.log("boleh ikut")\n  }\n} else {\n  console.log("belum cukup umur")\n}\n',
      'if (umur >= 17) {\n  if (sudahDaftar) {\n    console.log("boleh ikut")\n  } else {\n    console.log("daftar dulu")\n  }\n}\n',
    ],
    xp: 18,
  },

  // ---------------------------------------------------------------- tahap 4
  {
    nomor: 8,
    judul: 'Dan: dua syarat sekaligus',
    instruksi:
      'Variabel umur dan punyaTiket sudah disiapkan. Tampilkan "masuk" hanya '
      + 'kalau umur >= 17 DAN punyaTiket bernilai true. Selain itu tampilkan '
      + '"ditolak".',
    penjelasan: {
      konsep:
        '&& (dan) bernilai true hanya kalau KEDUA sisinya benar. Kalau salah satu saja salah, hasilnya false. JavaScript berhenti memeriksa begitu menemukan yang salah.',
      fungsi:
        'Banyak aturan dunia nyata butuh dua syarat sekaligus: cukup umur dan punya tiket, sudah login dan punya izin, stok ada dan saldo cukup. Tanpa &&, kamu harus menulis if bersarang yang lebih panjang.',
      caraPakai:
        'Tulis syarat pertama, lalu &&, lalu syarat kedua, semuanya di dalam satu kurung if. Boleh lebih dari dua. Untuk keterbacaan, bungkus tiap perbandingan dalam kurung sendiri bila syaratnya panjang.',
      contoh: {
        keterangan: 'Kasus kendaraan, bukan tiket:',
        kode: 'let adaBensin = true\nlet mesinHidup = false\nif (adaBensin && mesinHidup) {\n  console.log("siap jalan")\n} else {\n  console.log("tidak bisa jalan")\n}',
        hasil: 'tidak bisa jalan',
      },
      jebakan: [
        'Memakai || padahal artinya "dan" — dengan ||, satu syarat benar saja sudah lolos.',
        'Menulis && di antara dua blok if terpisah, bukan di dalam satu syarat.',
        'Menulis syarat kedua dengan tanda kutip, mis. punyaTiket === "true" — itu membandingkan teks, bukan boolean.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 20 dan punyaTiket = true (diuji 3 kombinasi)',
      'buat `nyala` berisi true/false.',
    ),
    solusiAcuan:
      'let nyala = false\nif (umur >= 17 && punyaTiket) {\n  nyala = true\n  console.log("masuk")\n} else {\n  console.log("ditolak")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { umur: 20, punyaTiket: true }, harap: { tipe: 'console', urutan: ['masuk'] } },
        // Umur cukup tetapi tanpa tiket: HARUS ditolak. Di sinilah `||` gagal.
        { dengan: { umur: 20, punyaTiket: false }, harap: { tipe: 'console', urutan: ['ditolak'] } },
        { dengan: { umur: 15, punyaTiket: true }, harap: { tipe: 'console', urutan: ['ditolak'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Gabungkan dua syarat dalam satu kurung: if (umur >= 17 && punyaTiket).',
      '`punyaTiket` sudah boolean, jadi tidak perlu dibandingkan dengan apa pun.',
      'Uji dua kegagalan: umur cukup tanpa tiket, dan tiket ada tetapi umur kurang. Keduanya harus "ditolak".',
    ],
    salahUmum: [
      'if (umur >= 17 || punyaTiket) {\n  console.log("masuk")\n} else {\n  console.log("ditolak")\n}\n',
      'if (punyaTiket) {\n  console.log("masuk")\n} else {\n  console.log("ditolak")\n}\n',
      'if (umur >= 17 && !punyaTiket) {\n  console.log("masuk")\n} else {\n  console.log("ditolak")\n}\n',
      'if (umur >= 17 && punyaTiket) {\n  console.log("masuk")\n}\n',
    ],
    xp: 19,
  },
  {
    nomor: 9,
    judul: 'Atau: salah satu cukup',
    instruksi:
      'Variabel malam dan adaOrang sudah disiapkan. Nyalakan lampu — tampilkan '
      + '"lampu menyala" — kalau malam bernilai true ATAU adaOrang bernilai '
      + 'true. Selain itu tampilkan "lampu padam".',
    penjelasan: {
      konsep:
        '|| (atau) bernilai true kalau SALAH SATU sisinya benar. Ia hanya bernilai false ketika kedua sisinya salah. Berbeda dengan && yang menuntut keduanya.',
      fungsi:
        'Dipakai untuk aturan yang punya beberapa jalan masuk: lampu menyala karena gelap, atau karena ada orang. Kalau || ditulis sebagai &&, lampu baru menyala ketika dua-duanya terjadi — dan itu jarang terjadi.',
      caraPakai:
        'Tulis syarat pertama, lalu ||, lalu syarat kedua, di dalam satu kurung if. Pilih && kalau kedua syarat wajib, pilih || kalau cukup salah satu.',
      contoh: {
        keterangan: 'Kasus kipas, bukan lampu:',
        kode: 'let panas = false\nlet pengap = true\nif (panas || pengap) {\n  console.log("nyalakan kipas")\n} else {\n  console.log("kipas mati")\n}',
        hasil: 'nyalakan kipas',
      },
      jebakan: [
        'Menukar && dan || sehingga lampu hanya menyala bila dua syarat benar.',
        'Menulis | tunggal, yang melakukan operasi bit — hasilnya angka, bukan boolean.',
        'Menulis "false" di dalam tanda kutip; teks "false" dianggap benar oleh JavaScript.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'malam = true dan adaOrang = false (diuji 3 kombinasi)',
      'buat `nyala` berisi true/false.',
    ),
    solusiAcuan:
      'let nyala = false\nif (malam || adaOrang) {\n  nyala = true\n  console.log("lampu menyala")\n} else {\n  console.log("lampu padam")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { malam: true, adaOrang: false }, harap: { tipe: 'console', urutan: ['lampu menyala'] } },
        { dengan: { malam: false, adaOrang: true }, harap: { tipe: 'console', urutan: ['lampu menyala'] } },
        // KEDUANYA salah: satu-satunya kondisi yang memadamkan lampu.
        { dengan: { malam: false, adaOrang: false }, harap: { tipe: 'console', urutan: ['lampu padam'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: if (malam || adaOrang) { ... } else { ... }.',
      'Lampu padam HANYA ketika dua-duanya false.',
      'Kalau kamu memakai &&, kondisi "malam saja" akan gagal.',
    ],
    salahUmum: [
      'if (malam && adaOrang) {\n  console.log("lampu menyala")\n} else {\n  console.log("lampu padam")\n}\n',
      'if (malam || adaOrang) {\n  console.log("lampu menyala")\n}\n',
      'if (malam || adaOrang) {\n  console.log("lampu padam")\n} else {\n  console.log("lampu menyala")\n}\n',
      'console.log("lampu menyala")\n',
    ],
    xp: 20,
  },
  {
    nomor: 10,
    judul: 'Tidak: membalik keadaan',
    instruksi:
      'Variabel pintuTertutup sudah disiapkan. Tampilkan "aman" kalau pintunya '
      + 'BELUM tertutup (pakai tanda !), dan tampilkan "periksa lagi" kalau '
      + 'sudah tertutup.',
    penjelasan: {
      konsep:
        'Tanda ! membalik nilai boolean: !true menjadi false, !false menjadi true. Ia juga bisa dipakai di depan variabel, mis. !pintuTertutup, yang artinya "pintunya belum tertutup".',
      fungsi:
        'Membalik hampir selalu lebih mudah dibaca daripada membandingkan dengan false. `if (!sudahLogin)` lebih jelas daripada `if (sudahLogin === false)`, dan tidak mudah salah tulis.',
      caraPakai:
        'Tulis ! tepat di depan variabel atau di depan tanda kurung berisi syarat. Dua tanda sekaligus (!!) mengembalikan nilai ke boolean aslinya — berguna nanti, tetapi belum perlu di materi ini.',
      contoh: {
        keterangan: 'Kasus lampu, bukan pintu:',
        kode: 'let lampuMati = true\nif (!lampuMati) {\n  console.log("terang")\n} else {\n  console.log("gelap")\n}',
        hasil: 'gelap',
      },
      jebakan: [
        'Meletakkan ! di belakang variabel (pintuTertutup!) — sintaks itu tidak ada di JavaScript.',
        'Lupa bahwa ! membalik: menulis if (!pintuTertutup) padahal maksudnya "kalau tertutup".',
        'Menulis != padahal yang dimaksud membalik boolean — != itu pembanding, bukan pembalik.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'pintuTertutup = true (lalu diuji juga false)',
      'buat `nyala` berisi true/false.',
    ),
    solusiAcuan:
      'let nyala = false\nif (!pintuTertutup) {\n  nyala = true\n  console.log("aman")\n} else {\n  console.log("periksa lagi")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        // Sudah tertutup (true) → !true = false → blok else.
        { dengan: { pintuTertutup: true }, harap: { tipe: 'console', urutan: ['periksa lagi'] } },
        { dengan: { pintuTertutup: false }, harap: { tipe: 'console', urutan: ['aman'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: if (!pintuTertutup) { console.log("aman") } else { ... }.',
      'Tanda ! ditulis di DEPAN variabel, bukan di belakangnya.',
      'Saat pintuTertutup bernilai true, keluarannya "periksa lagi".',
    ],
    salahUmum: [
      'if (pintuTertutup) {\n  console.log("aman")\n} else {\n  console.log("periksa lagi")\n}\n',
      'if (pintuTertutup!) {\n  console.log("aman")\n} else {\n  console.log("periksa lagi")\n}\n',
      'if (!pintuTertutup) {\n  console.log("periksa lagi")\n} else {\n  console.log("aman")\n}\n',
      'if (pintuTertutup != false) {\n  console.log("aman")\n} else {\n  console.log("periksa lagi")\n}\n',
    ],
    xp: 21,
  },

  // ---------------------------------------------------------------- tahap 5
  {
    nomor: 11,
    judul: 'Switch: memilih musim',
    instruksi:
      'Variabel musim sudah disiapkan. Pakai switch untuk memilih: "hujan" → '
      + '"bunga bermekaran", "kemarau" → "bunga tidur", "semi" → "bunga '
      + 'bertunas". Jangan lupa break di setiap case, dan tambahkan default '
      + 'yang menampilkan "musim tidak dikenal".',
    penjelasan: {
      konsep:
        'Switch adalah cara memilih dari banyak kemungkinan nilai yang sama. Ia membandingkan satu nilai dengan tiap case, dan menjalankan case yang cocok. Tanpa break, eksekusi terus turun ke case berikutnya walau tidak cocok.',
      fungsi:
        'Lebih rapi daripada deretan else if ketika yang diperiksa adalah SATU nilai dengan banyak kemungkinan: nama bulan, kode warna, jenis kendaraan. Semua pilihan terlihat sejajar, jadi mudah dibaca dan ditambah.',
      caraPakai:
        'Tulis switch (nilai) { lalu case nilaiPertama: diikuti kode dan break, begitu seterusnya, lalu default: untuk sisanya. Setiap case diakhiri titik dua; break menghentikan pemeriksaan.',
      contoh: {
        keterangan: 'Kasus ukuran baju, bukan musim:',
        kode: 'let ukuran = "M"\nswitch (ukuran) {\n  case "S":\n    console.log("kecil")\n    break\n  case "M":\n    console.log("sedang")\n    break\n  default:\n    console.log("tidak dikenal")\n}',
        hasil: 'sedang',
      },
      jebakan: [
        'Lupa break, sehingga case sesudahnya ikut dijalankan.',
        'Menulis case "hujan" { tanpa titik dua — switch memakai titik dua, bukan kurung kurawal.',
        'Memakai switch untuk memeriksa rentang (umur >= 17); switch hanya cocok untuk nilai pasti.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'musim = "hujan" (lalu diuji "kemarau", "semi", "salju")',
      'buat `bunga` berisi 1–4 sesuai cabangnya.',
    ),
    solusiAcuan:
      'let bunga = 0\nswitch (musim) {\n  case "hujan":\n    bunga = 1\n    console.log("bunga bermekaran")\n    break\n  case "kemarau":\n    bunga = 2\n    console.log("bunga tidur")\n    break\n  case "semi":\n    bunga = 3\n    console.log("bunga bertunas")\n    break\n  default:\n    bunga = 4\n    console.log("musim tidak dikenal")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { musim: 'hujan' }, harap: { tipe: 'console', urutan: ['bunga bermekaran'] } },
        { dengan: { musim: 'kemarau' }, harap: { tipe: 'console', urutan: ['bunga tidur'] } },
        { dengan: { musim: 'semi' }, harap: { tipe: 'console', urutan: ['bunga bertunas'] } },
        {
          dengan: { musim: 'salju' },
          harap: { tipe: 'console', urutan: ['musim tidak dikenal'] },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: switch (musim) { case "hujan": ... break ... default: ... }.',
      'Setiap case diakhiri titik dua, dan diakhiri break sebelum case berikutnya.',
      'Default menangani musim yang tidak ada di daftar, mis. "salju".',
    ],
    salahUmum: [
      // Lupa break: semua keluaran muncul berderet.
      'switch (musim) {\n  case "hujan":\n    console.log("bunga bermekaran")\n  case "kemarau":\n    console.log("bunga tidur")\n  case "semi":\n    console.log("bunga bertunas")\n  default:\n    console.log("musim tidak dikenal")\n}\n',
      // Tanpa default: musim asing tidak menghasilkan apa pun.
      'switch (musim) {\n  case "hujan":\n    console.log("bunga bermekaran")\n    break\n  case "kemarau":\n    console.log("bunga tidur")\n    break\n  case "semi":\n    console.log("bunga bertunas")\n    break\n}\n',
      // Memakai if yang hanya menangani satu musim.
      'if (musim === "hujan") {\n  console.log("bunga bermekaran")\n}\n',
    ],
    xp: 22,
  },
  {
    nomor: 12,
    judul: 'Switch: angka jadi nama hari',
    instruksi:
      'Variabel kode sudah disiapkan. Untuk kode 1 tampilkan "Senin", kode 2 '
      + '"Selasa", kode 3 "Rabu". Selain itu tampilkan "hari libur". '
      + 'Simpan hasilnya di variabel hari lalu tampilkan.',
    penjelasan: {
      konsep:
        'Switch membandingkan dengan ===, jadi angka dibandingkan dengan angka, bukan dengan teks. Memilih nama dari sebuah angka adalah pemakaian switch yang paling umum.',
      fungsi:
        'Data dari komputer hampir selalu berupa angka, sedangkan manusia butuh nama. Switch adalah jembatan sederhana di antara keduanya: kode 1 menjadi Senin, status 2 menjadi "dikirim".',
      caraPakai:
        'Tulis switch (kode) dengan case 1:, case 2:, case 3: — angkanya tanpa tanda kutip. Di dalam tiap case isi variabel hasilnya, lalu break. Setelah switch selesai, tampilkan variabel itu.',
      contoh: {
        keterangan: 'Kasus tombol remote, bukan hari:',
        kode: 'let tombol = 2\nlet aksi\nswitch (tombol) {\n  case 1:\n    aksi = "nyalakan"\n    break\n  case 2:\n    aksi = "matikan"\n    break\n  default:\n    aksi = "tidak ada tombol itu"\n}\nconsole.log(aksi)',
        hasil: 'matikan',
      },
      jebakan: [
        'Menulis case "1" (teks) padahal yang dibandingkan angka 1 — tidak akan pernah cocok.',
        'Mendeklarasikan variable hasil di dalam case tanpa break, sehingga nilainya tertimpa case berikutnya.',
        'Menampilkan di dalam setiap case alih-alih sekali setelah switch, sehingga mudah ada case yang terlewat.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'kode = 1 (lalu diuji juga 3 dan 9)',
      'buat `hari` berisi nama harinya.',
    ),
    solusiAcuan:
      'let hari\nswitch (kode) {\n  case 1:\n    hari = "Senin"\n    break\n  case 2:\n    hari = "Selasa"\n    break\n  case 3:\n    hari = "Rabu"\n    break\n  default:\n    hari = "hari libur"\n}\nconsole.log(hari)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { kode: 1 }, harap: { tipe: 'console', urutan: ['Senin'] } },
        { dengan: { kode: 3 }, harap: { tipe: 'console', urutan: ['Rabu'] } },
        { dengan: { kode: 9 }, harap: { tipe: 'console', urutan: ['hari libur'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Buat dulu let hari, lalu isi di dalam tiap case, lalu console.log(hari) setelah switch.',
      'Angka di case ditulis tanpa tanda kutip: case 1:, bukan case "1":.',
      'Kode 9 tidak ada di daftar, jadi hasilnya dari default.',
    ],
    salahUmum: [
      'let hari\nswitch (kode) {\n  case "1":\n    hari = "Senin"\n    break\n  case "2":\n    hari = "Selasa"\n    break\n  case "3":\n    hari = "Rabu"\n    break\n  default:\n    hari = "hari libur"\n}\nconsole.log(hari)\n',
      'let hari\nswitch (kode) {\n  case 1:\n    hari = "Senin"\n  case 2:\n    hari = "Selasa"\n  case 3:\n    hari = "Rabu"\n  default:\n    hari = "hari libur"\n}\nconsole.log(hari)\n',
      'let hari = "Senin"\nconsole.log(hari)\n',
    ],
    xp: 23,
  },
  {
    nomor: 13,
    judul: 'Switch dengan default',
    instruksi:
      'Variabel warna sudah disiapkan. Untuk "merah" tampilkan "berhenti", '
      + 'untuk "kuning" tampilkan "hati-hati", untuk "hijau" tampilkan "jalan". '
      + 'Warna lain harus tampilkan "warna tidak dikenal". Pastikan pilihan yang '
      + 'tidak dikenal tetap menghasilkan keluaran.',
    penjelasan: {
      konsep:
        'Default adalah case terakhir yang dijalankan kalau tidak ada case yang cocok. Ia tidak punya nilai pembanding, dan posisinya sebaiknya di paling bawah supaya mudah dibaca.',
      fungsi:
        'Default adalah jaring penyelamat. Tanpa default, switch bisa selesai tanpa menjalankan apa pun — dan pemain melihat layar kosong tanpa tahu apakah kodenya salah atau datanya memang aneh. Dengan default, selalu ada jawaban.',
      caraPakai:
        'Tulis default: di akhir semua case, diikuti kode dan (boleh) break. Tidak perlu break di case terakhir, tetapi menuliskannya membuat switch aman bila nanti ada case baru ditambahkan di bawahnya.',
      contoh: {
        keterangan: 'Kasus tombol lampu, bukan warna lalu lintas:',
        kode: 'let tombol = "off"\nswitch (tombol) {\n  case "on":\n    console.log("lampu nyala")\n    break\n  default:\n    console.log("tombol tidak dikenal")\n}',
        hasil: 'tombol tidak dikenal',
      },
      jebakan: [
        'Lupa default, sehingga nilai di luar daftar tidak menghasilkan apa pun.',
        'Menaruh default di atas, lalu lupa break sehingga case di bawahnya ikut jalan.',
        'Menulis defaultnya dengan syarat, mis. default (warna) — default tidak punya syarat.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'warna = "merah" (lalu diuji juga "hijau" dan "ungu")',
      'buat `pilihan` sesuai cabangnya.',
    ),
    solusiAcuan:
      'let pilihan = ""\nswitch (warna) {\n  case "merah":\n    pilihan = "berhenti"\n    console.log("berhenti")\n    break\n  case "kuning":\n    pilihan = "hati-hati"\n    console.log("hati-hati")\n    break\n  case "hijau":\n    pilihan = "jalan"\n    console.log("jalan")\n    break\n  default:\n    pilihan = "warna tidak dikenal"\n    console.log("warna tidak dikenal")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { warna: 'merah' }, harap: { tipe: 'console', urutan: ['berhenti'] } },
        { dengan: { warna: 'hijau' }, harap: { tipe: 'console', urutan: ['jalan'] } },
        {
          dengan: { warna: 'ungu' },
          harap: { tipe: 'console', urutan: ['warna tidak dikenal'] },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya sama seperti switch sebelumnya: case nilai diakhiri titik dua, lalu break.',
      'Default: ditulis di paling bawah, tanpa nilai pembanding.',
      'Kondisi "ungu" adalah ujiannya: tanpa default, level ini gagal.',
    ],
    salahUmum: [
      'switch (warna) {\n  case "merah":\n    console.log("berhenti")\n    break\n  case "kuning":\n    console.log("hati-hati")\n    break\n  case "hijau":\n    console.log("jalan")\n    break\n}\n',
      'switch (warna) {\n  case "merah":\n    console.log("berhenti")\n    break\n  case "kuning":\n    console.log("hati-hati")\n    break\n  case "hijau":\n    console.log("jalan")\n}\n',
      'if (warna === "merah") {\n  console.log("berhenti")\n} else if (warna === "hijau") {\n  console.log("jalan")\n}\n',
    ],
    xp: 24,
  },

  // ---------------------------------------------------------------- tahap 6
  {
    nomor: 14,
    judul: 'Bentuk singkat: ternary',
    instruksi:
      'Variabel hujan sudah disiapkan. Dengan SATU baris ternary, isi variabel '
      + 'cuaca: kalau hujan bernilai true isinya "bawa payung", kalau tidak '
      + '"santai". Lalu tampilkan cuaca.',
    penjelasan: {
      konsep:
        'Ternary adalah if/else yang ditulis sebagai satu ungkapan: syarat ? nilaiKalauBenar : nilaiKalauSalah. Ia menghasilkan NILAI, jadi bisa langsung dimasukkan ke variabel atau ke console.log.',
      fungsi:
        'Untuk pilihan sederhana dengan dua kemungkinan, ternary jauh lebih pendek dan lebih mudah dibaca daripada if lima baris. Untuk tiga kemungkinan atau lebih, kembalilah memakai if/else — ternary bersarang cepat menjadi tidak terbaca.',
      caraPakai:
        'Tulis syarat, lalu tanda ?, lalu nilai bila benar, lalu titik dua, lalu nilai bila salah. Ingat titik duanya: itu yang paling sering terlupa.',
      contoh: {
        keterangan: 'Kasus lampu, bukan cuaca:',
        kode: 'let saklar = true\nlet keadaan = saklar ? "nyala" : "padam"\nconsole.log(keadaan)',
        hasil: 'nyala',
      },
      jebakan: [
        'Lupa titik dua di antara dua hasilnya.',
        'Menulis kode yang berisi console.log di dalam ternary — ternary menghasilkan nilai, bukan menjalankan perintah.',
        'Memakai ternary bersarang tiga tingkat, sehingga sulit dibaca dan susah dicari kesalahannya.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'hujan = true (lalu diuji juga false)',
      'buat `cuaca` dengan ternary dan `burung` untuk adegannya.',
    ),
    solusiAcuan:
      'let cuaca = hujan ? "bawa payung" : "santai"\nlet burung = hujan ? 0 : 1\nconsole.log(cuaca)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { hujan: true }, harap: { tipe: 'console', urutan: ['bawa payung'] } },
        { dengan: { hujan: false }, harap: { tipe: 'console', urutan: ['santai'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: let cuaca = hujan ? "bawa payung" : "santai".',
      'Jangan lupa titik dua di antara dua kemungkinan.',
      'Setelah variabelnya terisi, tampilkan dengan console.log(cuaca).',
    ],
    salahUmum: [
      'let cuaca = hujan ? "bawa payung"\nconsole.log(cuaca)\n',
      'let cuaca = hujan ? "santai" : "bawa payung"\nconsole.log(cuaca)\n',
      'let cuaca = "bawa payung"\nconsole.log(cuaca)\n',
      'if (hujan) {\n  console.log("bawa payung")\n}\n',
    ],
    xp: 25,
  },
  {
    nomor: 15,
    judul: 'Menebak angka',
    instruksi:
      'Dua variabel sudah disiapkan: tebakan dan rahasia. Kalau tebakan lebih '
      + 'kecil tampilkan "terlalu kecil", kalau lebih besar tampilkan "terlalu '
      + 'besar", kalau tepat tampilkan "tepat".',
    penjelasan: {
      konsep:
        'Tiga kemungkinan dari dua angka dibaca dengan tiga jenjang: <, >, dan sisanya. Karena "sisanya" hanya satu kemungkinan, ia cukup ditulis dengan else tanpa syarat.',
      fungsi:
        'Ini pola umpan balik yang dipakai di semua permainan tebak-tebakan dan di semua sistem yang memberi petunjuk arah: sebutkan ke arah mana harus bergerak, bukan hanya "salah".',
      caraPakai:
        'Tulis if untuk kemungkinan pertama, else if untuk kemungkinan kedua, lalu else untuk sisanya. Urutannya bebas selama ketiganya tidak tumpang tindih.',
      contoh: {
        keterangan: 'Kasus suhu, bukan tebak angka:',
        kode: 'let suhu = 45\nif (suhu < 20) {\n  console.log("dingin")\n} else if (suhu > 35) {\n  console.log("panas")\n} else {\n  console.log("nyaman")\n}',
        hasil: 'panas',
      },
      jebakan: [
        'Memakai else if untuk kemungkinan terakhir dan lupa bahwa masih ada sisa — akibatnya tidak ada keluaran untuk nilai lain.',
        'Menulis <= dan >= sekaligus, sehingga nilai yang sama bisa cocok dua kali.',
        'Membalik arah: tebakan < rahasia dilaporkan "terlalu besar".',
      ],
    },
    kodeAwal: ingatSuntikan(
      'tebakan = 3 dan rahasia = 7 (diuji 3 kombinasi)',
      'buat `hadiah` berisi 1 hanya saat tepat.',
    ),
    solusiAcuan:
      'let hadiah = 0\nif (tebakan < rahasia) {\n  console.log("terlalu kecil")\n} else if (tebakan > rahasia) {\n  console.log("terlalu besar")\n} else {\n  hadiah = 1\n  console.log("tepat")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { tebakan: 3, rahasia: 7 }, harap: { tipe: 'console', urutan: ['terlalu kecil'] } },
        { dengan: { tebakan: 9, rahasia: 7 }, harap: { tipe: 'console', urutan: ['terlalu besar'] } },
        { dengan: { tebakan: 7, rahasia: 7 }, harap: { tipe: 'console', urutan: ['tepat'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 2, kebebasan: 3 },
    petunjuk: [
      'Tiga jenjang: tebakan < rahasia, lalu tebakan > rahasia, lalu else.',
      'Jenjang ketiga tidak perlu syarat — kalau tidak kecil dan tidak besar, berarti tepat.',
      'Kondisi tebakan = 7 dan rahasia = 7 harus menghasilkan "tepat".',
    ],
    salahUmum: [
      'if (tebakan < rahasia) {\n  console.log("terlalu kecil")\n} else if (tebakan > rahasia) {\n  console.log("terlalu besar")\n}\n',
      'if (tebakan > rahasia) {\n  console.log("terlalu kecil")\n} else if (tebakan < rahasia) {\n  console.log("terlalu besar")\n} else {\n  console.log("tepat")\n}\n',
      'if (tebakan <= rahasia) {\n  console.log("terlalu kecil")\n} else if (tebakan >= rahasia) {\n  console.log("terlalu besar")\n} else {\n  console.log("tepat")\n}\n',
    ],
    xp: 26,
  },
  {
    nomor: 16,
    judul: 'Kelipatan tiga',
    instruksi:
      'Variabel angka sudah disiapkan. Kalau angka habis dibagi 3 (sisa baginya '
      + '0), tampilkan "kelipatan tiga". Selain itu tampilkan "bukan kelipatan". '
      + 'Gunakan operator sisa bagi %.',
    penjelasan: {
      konsep:
        'Tanda % membaca SISA pembagian. 9 % 3 menghasilkan 0 karena 9 habis dibagi 3; 10 % 3 menghasilkan 1. Jadi "habis dibagi" berarti sisanya 0.',
      fungsi:
        'Ini cara paling umum memeriksa kelipatan: baris ganjil-genap, jadwal tiap sekian hari, pembagian barang ke dalam keranjang. Tanpa %, kamu harus membagi lalu memeriksa apakah hasilnya bilangan bulat.',
      caraPakai:
        'Tulis angka % pembagi, lalu bandingkan hasilnya dengan 0 memakai ===. Untuk bilangan negatif, hasil % bisa negatif, jadi amannya membandingkan dengan 0 saja.',
      contoh: {
        keterangan: 'Kasus baris meja, bukan kelipatan tiga:',
        kode: 'let nomorKursi = 8\nif (nomorKursi % 2 === 0) {\n  console.log("baris genap")\n} else {\n  console.log("baris ganjil")\n}',
        hasil: 'baris genap',
      },
      jebakan: [
        'Memakai / (bagi) alih-alih % — 9 / 3 menghasilkan 3, bukan 0.',
        'Membandingkan dengan = alih-alih ===.',
        'Menulis angka % 3 = 0 yang merupakan galat sintaks karena sisi kiri tidak bisa diisi.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'angka = 9 (lalu diuji juga 10 dan 0)',
      'buat `bunga` untuk menggerakkan adegannya.',
    ),
    solusiAcuan:
      'let bunga = 0\nif (angka % 3 === 0) {\n  bunga = 1\n  console.log("kelipatan tiga")\n} else {\n  console.log("bukan kelipatan")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { angka: 9 }, harap: { tipe: 'console', urutan: ['kelipatan tiga'] } },
        { dengan: { angka: 10 }, harap: { tipe: 'console', urutan: ['bukan kelipatan'] } },
        // 0 juga kelipatan semua bilangan: 0 % 3 === 0.
        { dengan: { angka: 0 }, harap: { tipe: 'console', urutan: ['kelipatan tiga'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: if (angka % 3 === 0) { ... } else { ... }.',
      'Tanda % adalah sisa bagi, bukan pembagian.',
      'Nol juga kelipatan tiga, jadi harus menghasilkan "kelipatan tiga".',
    ],
    salahUmum: [
      'if (angka / 3 === 0) {\n  console.log("kelipatan tiga")\n} else {\n  console.log("bukan kelipatan")\n}\n',
      'if (angka % 3 === 1) {\n  console.log("kelipatan tiga")\n} else {\n  console.log("bukan kelipatan")\n}\n',
      'if (angka % 3 === 0) {\n  console.log("kelipatan tiga")\n}\n',
    ],
    xp: 27,
  },
  {
    nomor: 17,
    judul: 'Kalau namanya kosong',
    instruksi:
      'Variabel nama sudah disiapkan. Kalau nama masih kosong (sama dengan teks '
      + 'kosong ""), isi variabel sapa dengan "Halo, tamu". Selain itu isi '
      + 'dengan "Halo, " + nama. Lalu tampilkan sapa.',
    penjelasan: {
      konsep:
        'Teks kosong "" adalah teks yang panjangnya nol, dan itu berbeda dari variabel yang belum pernah diisi. Membandingkannya dengan "" adalah cara paling jelas memeriksa "belum diisi apa-apa".',
      fungsi:
        'Input dari pengguna selalu bisa kosong: kolom nama yang dilewati, kotak pencarian yang langsung ditekan enter. Program yang tidak memeriksanya akan menampilkan "Halo, " dengan koma menggantung — terlihat seperti aplikasi rusak.',
      caraPakai:
        'Tulis if (nama === "") untuk memeriksa kosong. Isi variabel hasil di kedua cabang, lalu tampilkan sekali saja setelah percabangan selesai. Ini lebih rapi daripada menampilkan di dalam tiap cabang.',
      contoh: {
        keterangan: 'Kasus kata kunci pencarian, bukan nama:',
        kode: 'let kataKunci = ""\nlet pesan\nif (kataKunci === "") {\n  pesan = "menampilkan semua"\n} else {\n  pesan = "mencari " + kataKunci\n}\nconsole.log(pesan)',
        hasil: 'menampilkan semua',
      },
      jebakan: [
        'Memeriksa dengan if (nama) saja — itu juga menolak angka 0 dan nilai lain yang sebenarnya sah, dan soalnya meminta perbandingan dengan teks kosong.',
        'Menulis dua tanda kutip tunggal dan ganda campur, mis. \'\' dengan ``, sehingga isinya berbeda.',
        'Mengisi variabel sapa hanya di satu cabang, sehingga cabang lainnya menghasilkan undefined.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'nama = "" (lalu diuji juga "Budi")',
      'buat `sapa` di kedua cabang, lalu tampilkan sekali.',
    ),
    solusiAcuan:
      'let sapa\nif (nama === "") {\n  sapa = "Halo, tamu"\n} else {\n  sapa = "Halo, " + nama\n}\nconsole.log(sapa)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { nama: '' }, harap: { tipe: 'console', urutan: ['Halo, tamu'] } },
        { dengan: { nama: 'Budi' }, harap: { tipe: 'console', urutan: ['Halo, Budi'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Buat dulu let sapa, lalu isi di kedua cabang, lalu console.log(sapa).',
      'Pemeriksaan kosong: if (nama === "") — dua tanda kutip tanpa spasi.',
      'Untuk nama yang ada isinya, gabungkan dengan +: "Halo, " + nama.',
    ],
    salahUmum: [
      'let sapa = "Halo, " + nama\nconsole.log(sapa)\n',
      'let sapa\nif (nama === " ") {\n  sapa = "Halo, tamu"\n} else {\n  sapa = "Halo, " + nama\n}\nconsole.log(sapa)\n',
      'let sapa\nif (nama === "") {\n  sapa = "Halo, tamu"\n}\nconsole.log(sapa)\n',
    ],
    xp: 28,
  },
  {
    nomor: 18,
    judul: 'Huruf besar dan kecil',
    instruksi:
      'Variabel nama sudah disiapkan dan isinya berhuruf besar. Ubah dulu '
      + 'seluruhnya menjadi huruf kecil dengan toLowerCase(), simpan di variabel '
      + 'rapi. Kalau rapi sama dengan "budi", tampilkan "selamat datang". Selain '
      + 'itu tampilkan "nama tidak dikenal".',
    penjelasan: {
      konsep:
        'toLowerCase() mengembalikan SALINAN teks dengan semua huruf kecil. Teks aslinya tidak berubah — karena teks di JavaScript tidak bisa diubah, setiap pengolahan menghasilkan teks baru.',
      fungsi:
        'Membandingkan teks apa adanya membuat "Budi" dan "BUDI" dianggap dua orang berbeda. Menyeragamkan huruf lebih dulu adalah kebiasaan wajib saat membandingkan nama, email, atau perintah yang diketik pengguna.',
      caraPakai:
        'Tulis namaVariabel.toLowerCase() dengan tanda kurung kosong. Simpan hasilnya ke variabel baru, lalu bandingkan variabel baru itu dengan teks yang sudah huruf kecil semua.',
      contoh: {
        keterangan: 'Kasus perintah, bukan nama:',
        kode: 'let perintah = "HAPUS"\nlet rapi = perintah.toLowerCase()\nif (rapi === "hapus") {\n  console.log("menghapus data")\n} else {\n  console.log("perintah tidak dikenal")\n}',
        hasil: 'menghapus data',
      },
      jebakan: [
        'Lupa tanda kurung: nama.toLowerCase tanpa () tidak memanggil apa pun.',
        'Mengira nama aslinya berubah, lalu membandingkan `nama` alih-alih `rapi`.',
        'Membandingkan dengan "Budi" (masih huruf besar) padahal nilainya sudah huruf kecil.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'nama = "BUDI" (lalu diuji juga "SITI")',
      'buat `rapi` dengan toLowerCase(), lalu bandingkan.',
    ),
    solusiAcuan:
      'let rapi = nama.toLowerCase()\nif (rapi === "budi") {\n  console.log("selamat datang")\n} else {\n  console.log("nama tidak dikenal")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { nama: 'BUDI' }, harap: { tipe: 'console', urutan: ['selamat datang'] } },
        { dengan: { nama: 'SITI' }, harap: { tipe: 'console', urutan: ['nama tidak dikenal'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Langkah pertama: let rapi = nama.toLowerCase().',
      'Lalu bandingkan `rapi` dengan "budi" (huruf kecil semua).',
      'Kalau kamu membandingkan `nama` langsung, kondisi BUDI akan gagal.',
    ],
    salahUmum: [
      'let rapi = nama.toLowerCase\nif (rapi === "budi") {\n  console.log("selamat datang")\n} else {\n  console.log("nama tidak dikenal")\n}\n',
      'let rapi = nama.toLowerCase()\nif (rapi === "Budi") {\n  console.log("selamat datang")\n} else {\n  console.log("nama tidak dikenal")\n}\n',
      'if (nama === "budi") {\n  console.log("selamat datang")\n} else {\n  console.log("nama tidak dikenal")\n}\n',
      'let rapi = nama.toUpperCase()\nif (rapi === "budi") {\n  console.log("selamat datang")\n} else {\n  console.log("nama tidak dikenal")\n}\n',
    ],
    xp: 29,
  },

  // ---------------------------------------------------------------- tahap 7
  {
    nomor: 19,
    judul: 'Pajak berjenjang',
    instruksi:
      'Variabel gaji sudah disiapkan. Hitung pajaknya: kalau gaji < 5000000 '
      + 'pajaknya "0%", kalau gaji < 10000000 pajaknya "5%", selain itu "10%". '
      + 'Simpan golongannya di variabel golongan dan pajaknya di variabel pajak, '
      + 'lalu tampilkan keduanya berurutan.',
    penjelasan: {
      konsep:
        'Soal cerita berjenjang dibaca dengan else if, dan urutan syaratnya menentukan hasil. Di sini syarat ditulis dari batas terkecil, sehingga gaji 30 juta tidak berhenti di jenjang pertama.',
      fungsi:
        'Aturan nyata hampir selalu berjenjang dan saling bergantung: pajak menurut penghasilan, ongkos kirim menurut berat, diskon menurut total belanja. Satu variabel menyimpan golongannya, variabel lain menyimpan akibatnya.',
      caraPakai:
        'Kerjakan satu keputusan dulu sampai benar, baru yang kedua. Deklarasikan kedua variabel lebih awal, isi di dalam tiap cabang, lalu tampilkan setelah percabangan selesai — bukan di dalam tiap cabang.',
      contoh: {
        keterangan: 'Kasus ongkos kirim, bukan pajak:',
        kode: 'let berat = 3\nlet ongkos\nif (berat < 1) {\n  ongkos = "gratis"\n} else if (berat < 5) {\n  ongkos = "10 ribu"\n} else {\n  ongkos = "25 ribu"\n}\nconsole.log(ongkos)',
        hasil: '10 ribu',
      },
      jebakan: [
        'Menulis syarat dari yang terbesar lebih dulu, sehingga semua nilai besar berhenti di jenjang pertama.',
        'Mengisi golongan saja tanpa mengisi pajak, sehingga salah satu keluarannya kosong.',
        'Menampilkan di dalam setiap cabang, sehingga ada cabang yang terlewat.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'gaji = 4000000 (lalu diuji juga 8 juta dan 20 juta)',
      'buat `golongan` DAN `pajak` di tiap cabang.',
    ),
    solusiAcuan:
      'let golongan\nlet pajak\nif (gaji < 5000000) {\n  golongan = "rendah"\n  pajak = "0%"\n} else if (gaji < 10000000) {\n  golongan = "menengah"\n  pajak = "5%"\n} else {\n  golongan = "tinggi"\n  pajak = "10%"\n}\nconsole.log(golongan)\nconsole.log(pajak)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { gaji: 4000000 }, harap: { tipe: 'console', urutan: ['rendah', '0%'] } },
        { dengan: { gaji: 8000000 }, harap: { tipe: 'console', urutan: ['menengah', '5%'] } },
        { dengan: { gaji: 20000000 }, harap: { tipe: 'console', urutan: ['tinggi', '10%'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Deklarasikan let golongan dan let pajak lebih dulu, isi keduanya di setiap cabang.',
      'Urutkan syarat dari kecil: gaji < 5000000, lalu gaji < 10000000, lalu else.',
      'Tampilkan sesudah percabangan: console.log(golongan) lalu console.log(pajak).',
    ],
    salahUmum: [
      'let golongan\nlet pajak\nif (gaji < 10000000) {\n  golongan = "menengah"\n  pajak = "5%"\n} else if (gaji < 5000000) {\n  golongan = "rendah"\n  pajak = "0%"\n} else {\n  golongan = "tinggi"\n  pajak = "10%"\n}\nconsole.log(golongan)\nconsole.log(pajak)\n',
      'let golongan = "rendah"\nlet pajak = "0%"\nconsole.log(golongan)\nconsole.log(pajak)\n',
      'let golongan\nlet pajak\nif (gaji < 5000000) {\n  golongan = "rendah"\n  pajak = "0%"\n} else if (gaji < 10000000) {\n  golongan = "menengah"\n  pajak = "5%"\n} else {\n  golongan = "tinggi"\n  pajak = "10%"\n}\nconsole.log(pajak)\nconsole.log(golongan)\n',
    ],
    xp: 30,
  },
  {
    nomor: 20,
    judul: 'Dua syarat sekaligus',
    instruksi:
      'Variabel hangat dan kenyang sudah disiapkan. Kalau hangat DAN kenyang '
      + 'dua-duanya benar, tampilkan "ikan muncul". Selain itu tampilkan '
      + '"ikan bersembunyi".',
    penjelasan: {
      konsep:
        'Ketika satu keputusan bergantung pada dua hal sekaligus, keduanya digabung di dalam satu syarat dengan &&. Yang diuji tetap satu percabangan, tetapi syaratnya majemuk.',
      fungsi:
        'Semua aturan yang menyebut "dan" memakai pola ini: boleh masuk kalau membawa kartu dan belum terlambat, mesin menyala kalau bahan bakar ada dan tombol ditekan. Menulisnya sebagai satu syarat membuat aturannya terbaca utuh di satu tempat.',
      caraPakai:
        'Tulis if (syaratPertama && syaratKedua), lalu blok untuk keadaan benar, lalu else untuk sisanya. Kalau salah satu syarat masih berupa perbandingan, tulis perbandingan utuhnya.',
      contoh: {
        keterangan: 'Kasus pintu, bukan ikan:',
        kode: 'let punyaKunci = true\nlet pintuTerkunci = true\nif (punyaKunci && pintuTerkunci) {\n  console.log("pintu dibuka")\n} else {\n  console.log("tetap di luar")\n}',
        hasil: 'pintu dibuka',
      },
      jebakan: [
        'Memakai || sehingga satu syarat benar saja sudah membuat ikan muncul.',
        'Menulis if (hangat && kenyang === true) — bukan salah, tetapi mudah lupa menaruh kurung sehingga salah baca.',
        'Memeriksa dua syarat dengan dua if terpisah, sehingga keluarannya bisa muncul dua kali atau tidak sama sekali.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'hangat = true dan kenyang = true (diuji 3 kombinasi)',
      'buat `ikan` untuk menggerakkan adegannya.',
    ),
    solusiAcuan:
      'let ikan = 0\nif (hangat && kenyang) {\n  ikan = 1\n  console.log("ikan muncul")\n} else {\n  console.log("ikan bersembunyi")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { hangat: true, kenyang: true },
          harap: { tipe: 'console', urutan: ['ikan muncul'] },
        },
        {
          dengan: { hangat: true, kenyang: false },
          harap: { tipe: 'console', urutan: ['ikan bersembunyi'] },
        },
        {
          dengan: { hangat: false, kenyang: true },
          harap: { tipe: 'console', urutan: ['ikan bersembunyi'] },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Bentuknya: if (hangat && kenyang) { ... } else { ... }.',
      'Kedua variabel sudah boolean, jadi tidak perlu perbandingan.',
      'Dua kondisi dengan satu syarat saja benar harus menghasilkan "ikan bersembunyi".',
    ],
    salahUmum: [
      'if (hangat || kenyang) {\n  console.log("ikan muncul")\n} else {\n  console.log("ikan bersembunyi")\n}\n',
      'if (hangat) {\n  console.log("ikan muncul")\n} else {\n  console.log("ikan bersembunyi")\n}\n',
      'if (hangat && kenyang) {\n  console.log("ikan muncul")\n}\n',
    ],
    xp: 31,
  },
  {
    nomor: 21,
    judul: 'Akibat lupa break',
    instruksi:
      'Variabel pilihan sudah disiapkan (1 sampai 4). Tulis switch TANPA break, '
      + 'supaya semua case sesudah yang cocok ikut berjalan. Setiap case '
      + 'menambah satu bunga dengan menaikkan variabel bunga. Mulai dari '
      + 'let bunga = 0. Terakhir tampilkan bunga.',
    penjelasan: {
      konsep:
        'Tanpa break, switch tidak berhenti setelah case yang cocok — ia terus turun dan menjalankan case berikutnya sampai bertemu break atau akhir switch. Ini disebut "fall-through", dan pada switch yang setiap casenya berbeda, itu bug.',
      fungsi:
        'Mengetahui fall-through penting karena inilah kesalahan switch yang paling sering terjadi, dan gejalanya membingungkan: satu pilihan menghasilkan BANYAK keluaran. Di sisi lain, fall-through bisa dimanfaatkan memang — beberapa case yang berbagi satu tindakan cukup ditulis sekali di case terakhir.',
      caraPakai:
        'Untuk SOAL INI sengaja tidak memakai break, supaya kamu melihat akibatnya sendiri. Untuk kode sehari-hari, selalu akhiri setiap case dengan break, kecuali kamu memang ingin beberapa case berbagi tindakan.',
      contoh: {
        keterangan: 'Fall-through yang DISENGAJA untuk berbagi tindakan:',
        kode: 'let hari = "Sabtu"\nswitch (hari) {\n  case "Sabtu":\n  case "Minggu":\n    console.log("akhir pekan")\n    break\n  default:\n    console.log("hari kerja")\n}',
        hasil: 'akhir pekan',
      },
      jebakan: [
        'Mengira switch hanya menjalankan satu case — tanpa break, ia menjalankan semua case di bawahnya.',
        'Menambah bunga setelah console.log sehingga keluaran dan adegan tidak cocok.',
        'Menulis bunga + 1 tanpa menyimpannya kembali ke bunga, sehingga nilainya tetap 0.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'pilihan = 1 (lalu diuji juga 2 dan 4)',
      'buat `bunga` mulai dari 0, lalu tambah di tiap case tanpa break.',
    ),
    solusiAcuan:
      'let bunga = 0\nswitch (pilihan) {\n  case 1:\n    bunga = bunga + 1\n  case 2:\n    bunga = bunga + 1\n  case 3:\n    bunga = bunga + 1\n  case 4:\n    bunga = bunga + 1\n}\nconsole.log(bunga)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        // Mulai dari case 1: keempat case berjalan → 4.
        { dengan: { pilihan: 1 }, harap: { tipe: 'console', urutan: ['4'] } },
        // Mulai dari case 2: tiga case berjalan → 3.
        { dengan: { pilihan: 2 }, harap: { tipe: 'console', urutan: ['3'] } },
        // Mulai dari case 4: satu case berjalan → 1.
        { dengan: { pilihan: 4 }, harap: { tipe: 'console', urutan: ['1'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Mulai dengan let bunga = 0, lalu tulis switch (pilihan) dengan case 1 sampai 4.',
      'Di setiap case tulis bunga = bunga + 1, dan JANGAN tulis break.',
      'Pilihan 1 akan menjalankan semua case, jadi hasilnya 4.',
    ],
    salahUmum: [
      // Ini jawaban "ra pi" yang menambahkan break — bukan yang diminta soal.
      'let bunga = 0\nswitch (pilihan) {\n  case 1:\n    bunga = bunga + 1\n    break\n  case 2:\n    bunga = bunga + 1\n    break\n  case 3:\n    bunga = bunga + 1\n    break\n  case 4:\n    bunga = bunga + 1\n    break\n}\nconsole.log(bunga)\n',
      'let bunga = 0\nbunga = bunga + 1\nconsole.log(bunga)\n',
      'let bunga = 0\nswitch (pilihan) {\n  case 1:\n    bunga + 1\n  case 2:\n    bunga + 1\n  case 3:\n    bunga + 1\n  case 4:\n    bunga + 1\n}\nconsole.log(bunga)\n',
    ],
    xp: 32,
  },
  {
    nomor: 22,
    judul: 'If di dalam fungsi',
    instruksi:
      'Variabel suhu sudah disiapkan. Buat fungsi bernama cekCuaca yang menerima '
      + 'satu parameter derajat, dan mengembalikan true kalau derajat >= 25, '
      + 'selain itu false. Lalu panggil fungsinya dengan suhu: kalau hasilnya '
      + 'true tampilkan "keluar rumah", kalau tidak tampilkan "di dalam saja".',
    penjelasan: {
      konsep:
        'Fungsi adalah blok kode bernama yang bisa dipanggil berkali-kali. Dengan return, fungsi mengirim satu nilai kembali ke tempat ia dipanggil. Percabangan di dalam fungsi menentukan nilai apa yang dikirim.',
      fungsi:
        'Memindahkan keputusan ke dalam fungsi membuatnya bisa dipakai untuk banyak nilai, bukan hanya satu. Sekali ditulis, aturan "hangat itu di atas 25 derajat" berlaku di mana pun fungsinya dipanggil.',
      caraPakai:
        'Tulis function namaFungsi(parameter) { ... }, isi percabangannya, dan pastikan SETIAP cabang mengembalikan nilai dengan return. Setelah itu panggil dengan namaFungsi(nilai) dan pakai hasilnya langsung di kurung if.',
      contoh: {
        keterangan: 'Kasus nilai huruf, bukan suhu:',
        kode: 'function lulus(poin) {\n  if (poin >= 75) {\n    return true\n  } else {\n    return false\n  }\n}\nif (lulus(80)) {\n  console.log("selamat")\n} else {\n  console.log("coba lagi")\n}',
        hasil: 'selamat',
      },
      jebakan: [
        'Lupa return, sehingga fungsi menghasilkan undefined dan if selalu dianggap salah.',
        'Menulis return di satu cabang saja, sehingga cabang lain menghasilkan undefined.',
        'Memakai nama parameter yang berbeda dari yang dipakai di dalam fungsi.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'suhu = 28 (lalu diuji juga 25 dan 20)',
      'buat fungsi `cekCuaca` dan variabel `kuraKura`.',
    ),
    solusiAcuan:
      'function cekCuaca(derajat) {\n  if (derajat >= 25) {\n    return true\n  } else {\n    return false\n  }\n}\nlet kuraKura = 0\nif (cekCuaca(suhu)) {\n  kuraKura = 1\n  console.log("keluar rumah")\n} else {\n  console.log("di dalam saja")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { suhu: 28 },
          /*
            Memeriksa `kuraKura` SEKALIGUS keluaran console.
            KENAPA: fungsi tanpa `return` di cabang else menghasilkan
            `undefined`, dan `undefined` juga falsy — jadi keluaran console-nya
            tampak benar. Yang membongkarnya adalah variabel adegan, yang hanya
            terisi 1 di cabang yang benar.
          */
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['keluar rumah'] },
              { tipe: 'nilai', nama: 'kuraKura', harapan: 1 },
            ],
          },
        },
        {
          dengan: { suhu: 25 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['keluar rumah'] },
              { tipe: 'nilai', nama: 'kuraKura', harapan: 1 },
            ],
          },
        },
        { dengan: { suhu: 20 }, harap: { tipe: 'console', urutan: ['di dalam saja'] } },
      ],
    },
    skor: { langkah: 4, bantuan: 2, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Buat function cekCuaca(derajat) { ... } dengan if (derajat >= 25) { return true } else { return false }.',
      'Panggil fungsinya dengan suhu: if (cekCuaca(suhu)) { ... }.',
      'Suhu tepat 25 harus "keluar rumah", jadi pakai >= bukan >.',
    ],
    salahUmum: [
      'function cekCuaca(derajat) {\n  if (derajat >= 25) {\n    return true\n  }\n}\nif (cekCuaca(suhu)) {\n  console.log("keluar rumah")\n} else {\n  console.log("di dalam saja")\n}\n',
      'function cekCuaca(derajat) {\n  if (derajat >= 25) {\n    true\n  } else {\n    false\n  }\n}\nif (cekCuaca(suhu)) {\n  console.log("keluar rumah")\n} else {\n  console.log("di dalam saja")\n}\n',
      'function cekCuaca(derajat) {\n  if (derajat > 25) {\n    return true\n  } else {\n    return false\n  }\n}\nif (cekCuaca(suhu)) {\n  console.log("keluar rumah")\n} else {\n  console.log("di dalam saja")\n}\n',
    ],
    xp: 33,
  },
  {
    nomor: 23,
    judul: 'Cabang yang menghitung',
    instruksi:
      'Variabel hariLibur sudah disiapkan. Mulai dengan let apel = 0. Kalau '
      + 'hariLibur bernilai true, tambahkan 2 apel. Selain itu tambahkan 1 apel. '
      + 'Lalu tampilkan apel.',
    penjelasan: {
      konsep:
        'Cabang tidak harus berisi console.log — ia bisa berisi hitungan. Di sini kedua cabang menjalankan PEKERJAAN yang berbeda pada variabel yang sama, sehingga hasil akhirnya berbeda.',
      fungsi:
        'Ini pola dasar sistem yang punya aturan berbeda per keadaan: bonus hari libur, biaya tambahan akhir pekan, poin ganda untuk pengguna tertentu. Satu variabel hasil, dua cara mencapainya.',
      caraPakai:
        'Siapkan variabel hasil dengan nilai awal di luar percabangan, ubah nilainya di dalam cabang mana pun yang terpilih, lalu tampilkan sekali setelah percabangan. Jangan menampilkan di dalam cabang.',
      contoh: {
        keterangan: 'Kasus poin belanja, bukan apel:',
        kode: 'let poin = 0\nlet member = true\nif (member) {\n  poin = poin + 5\n} else {\n  poin = poin + 1\n}\nconsole.log(poin)',
        hasil: '5',
      },
      jebakan: [
        'Menulis apel + 2 tanpa menyimpannya kembali, sehingga apel tetap 0.',
        'Membuat ulang let apel di dalam cabang, sehingga variabel luar tidak berubah.',
        'Menampilkan di dalam setiap cabang, sehingga bisa muncul dua kali.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'hariLibur = true (lalu diuji juga false)',
      'buat `apel` mulai dari 0, lalu tambah sesuai cabangnya.',
    ),
    solusiAcuan:
      'let apel = 0\nif (hariLibur) {\n  apel = apel + 2\n} else {\n  apel = apel + 1\n}\nconsole.log(apel)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { hariLibur: true }, harap: { tipe: 'console', urutan: ['2'] } },
        { dengan: { hariLibur: false }, harap: { tipe: 'console', urutan: ['1'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Mulai dengan let apel = 0 di luar percabangan.',
      'Di cabang hari libur: apel = apel + 2. Di cabang lain: apel = apel + 1.',
      'console.log(apel) ditulis sekali, setelah percabangan selesai.',
    ],
    salahUmum: [
      'let apel = 0\nif (hariLibur) {\n  apel + 2\n} else {\n  apel + 1\n}\nconsole.log(apel)\n',
      'let apel = 0\nif (hariLibur) {\n  apel = apel + 1\n} else {\n  apel = apel + 2\n}\nconsole.log(apel)\n',
      'let apel = 0\nconsole.log(apel)\n',
    ],
    xp: 34,
  },
  {
    nomor: 24,
    judul: 'Harga tiket menurut umur',
    instruksi:
      'Variabel umur sudah disiapkan. Tentukan harga tiket: umur < 12 harganya '
      + '"10000", umur < 60 harganya "25000", selain itu harganya "15000". '
      + 'Simpan di variabel harga, lalu tampilkan.',
    penjelasan: {
      konsep:
        'Syarat berjenjang yang tidak berurutan butuh perhatian: golongan anak (di bawah 12) dan golongan lansia (60 ke atas) sama-sama di luar golongan dewasa, tetapi letaknya di ujung yang berbeda. Karena itu urutannya harus dipilih dengan sadar.',
      fungsi:
        'Hampir semua daftar harga nyata berjenjang seperti ini: tiket masuk, tarif listrik, biaya parkir. Kesalahan satu tanda kurung atau satu urutan langsung terlihat di kasir, dan itulah alasan latihan seperti ini penting.',
      caraPakai:
        'Periksa dari kasus yang paling sempit lebih dulu. Di sini umur < 12 diperiksa paling awal, lalu umur < 60 untuk dewasa, lalu else untuk sisanya (lansia). Bila dibalik, semua orang di bawah 60 akan berhenti di jenjang dewasa.',
      contoh: {
        keterangan: 'Kasus biaya parkir, bukan tiket masuk:',
        kode: 'let jam = 3\nlet biaya\nif (jam < 1) {\n  biaya = "2000"\n} else if (jam < 4) {\n  biaya = "5000"\n} else {\n  biaya = "10000"\n}\nconsole.log(biaya)',
        hasil: '5000',
      },
      jebakan: [
        'Menulis syarat lansia lebih dulu dengan umur > 60, sehingga umur tepat 60 tidak masuk golongan mana pun yang benar.',
        'Menukar harga anak dan dewasa — kesalahan yang paling sering dan paling mahal di kasir.',
        'Lupa menampilkan harga, sehingga kode benar tetapi layar kosong.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 8 (lalu diuji juga 30, 65, dan 60)',
      'buat `harga` sesuai golongan umurnya.',
    ),
    solusiAcuan:
      'let harga\nif (umur < 12) {\n  harga = "10000"\n} else if (umur < 60) {\n  harga = "25000"\n} else {\n  harga = "15000"\n}\nconsole.log(harga)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { umur: 8 }, harap: { tipe: 'console', urutan: ['10000'] } },
        { dengan: { umur: 30 }, harap: { tipe: 'console', urutan: ['25000'] } },
        { dengan: { umur: 65 }, harap: { tipe: 'console', urutan: ['15000'] } },
        // Tepat 60: bukan anak, bukan dewasa → lansia.
        { dengan: { umur: 60 }, harap: { tipe: 'console', urutan: ['15000'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 3 },
    petunjuk: [
      'Periksa umur < 12 lebih dulu, lalu umur < 60, lalu else untuk sisanya.',
      'Harga ditulis sebagai teks karena ada tanda kutipnya di soal: "10000".',
      'Umur tepat 60 masuk golongan terakhir, jadi hasilnya "15000".',
    ],
    salahUmum: [
      'let harga\nif (umur < 60) {\n  harga = "25000"\n} else if (umur < 12) {\n  harga = "10000"\n} else {\n  harga = "15000"\n}\nconsole.log(harga)\n',
      'let harga\nif (umur < 12) {\n  harga = "25000"\n} else if (umur < 60) {\n  harga = "10000"\n} else {\n  harga = "15000"\n}\nconsole.log(harga)\n',
      'let harga\nif (umur < 12) {\n  harga = "10000"\n} else if (umur < 60) {\n  harga = "25000"\n}\nconsole.log(harga)\n',
      'let harga = "25000"\nconsole.log(harga)\n',
    ],
    xp: 35,
  },

  // ---------------------------------------------------------------- UJIAN
  {
    nomor: 25,
    judul: 'Ujian: golongan pengunjung',
    instruksi:
      'Dua variabel sudah disiapkan: umur dan punyaTiket. Tentukan golongan '
      + 'pengunjung: kalau belum punya tiket, golongannya "ditolak". Kalau punya '
      + 'tiket: umur < 12 → "anak", umur < 60 → "dewasa", selain itu → "lansia". '
      + 'Simpan di variabel golongan dan tampilkan.',
    penjelasan: {
      konsep:
        'Ujian ini menggabungkan semua yang sudah dipelajari: if bersarang untuk tiket, else if berjenjang untuk umur, dan else sebagai penampung terakhir. Satu variabel hasil, satu tempat menampilkannya.',
      fungsi:
        'Inilah bentuk keputusan yang sebenarnya dipakai aplikasi: ada syarat mutlak (punya tiket) dan ada penggolongan sesudahnya. Menulisnya dengan urutan yang benar membuat aturannya mudah dibaca dan mudah diperiksa.',
      caraPakai:
        'Periksa syarat mutlak lebih dulu dengan if. Di dalam blok itu, tulis jenjang umurnya. Else untuk syarat mutlak menangani penolakan. Tampilkan golongan sekali saja, setelah seluruh percabangan selesai.',
      contoh: {
        keterangan: 'Kasus izin masuk lab, bukan tiket bioskop:',
        kode: 'let punyaJasLab = true\nlet jam = 20\nlet izin\nif (!punyaJasLab) {\n  izin = "tidak boleh masuk"\n} else if (jam > 17) {\n  izin = "harus didampingi"\n} else {\n  izin = "boleh masuk"\n}\nconsole.log(izin)',
        hasil: 'harus didampingi',
      },
      jebakan: [
        'Memeriksa umur lebih dulu, sehingga orang tanpa tiket tetap mendapat golongan umur.',
        'Menulis syarat umur < 60 lebih dulu, sehingga golongan anak tidak pernah tercapai.',
        'Mengisi golongan hanya di sebagian cabang, sehingga ada kondisi yang menghasilkan undefined.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'umur = 8 dan punyaTiket = false (diuji 4 kombinasi)',
      'buat `golongan` dari tiket dan umurnya.',
    ),
    solusiAcuan:
      'let golongan\nif (!punyaTiket) {\n  golongan = "ditolak"\n} else if (umur < 12) {\n  golongan = "anak"\n} else if (umur < 60) {\n  golongan = "dewasa"\n} else {\n  golongan = "lansia"\n}\nconsole.log(golongan)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        // Tanpa tiket, UMUR TIDAK PEDULI: harus "ditolak" meski masih anak.
        { dengan: { umur: 8, punyaTiket: false }, harap: { tipe: 'console', urutan: ['ditolak'] } },
        { dengan: { umur: 8, punyaTiket: true }, harap: { tipe: 'console', urutan: ['anak'] } },
        { dengan: { umur: 30, punyaTiket: true }, harap: { tipe: 'console', urutan: ['dewasa'] } },
        { dengan: { umur: 70, punyaTiket: true }, harap: { tipe: 'console', urutan: ['lansia'] } },
      ],
    },
    skor: { langkah: 3, bantuan: 2, konsep: 3, kebebasan: 4 },
    petunjuk: [],
    salahUmum: [
      // Memeriksa umur lebih dulu: orang tanpa tiket tetap dapat golongan.
      'let golongan\nif (umur < 12) {\n  golongan = "anak"\n} else if (umur < 60) {\n  golongan = "dewasa"\n} else {\n  golongan = "lansia"\n}\nconsole.log(golongan)\n',
      // Lupa memeriksa tiket sama sekali.
      'let golongan = "dewasa"\nconsole.log(golongan)\n',
      // Urutan umur terbalik: golongan anak tidak pernah tercapai.
      'let golongan\nif (!punyaTiket) {\n  golongan = "ditolak"\n} else if (umur < 60) {\n  golongan = "dewasa"\n} else if (umur < 12) {\n  golongan = "anak"\n} else {\n  golongan = "lansia"\n}\nconsole.log(golongan)\n',
      // Tiket diabaikan, hanya umur yang diperiksa.
      'let golongan\nif (!punyaTiket) {\n  golongan = "ditolak"\n}\nconsole.log(golongan)\n',
    ],
    xp: 40,
  },
]

const levelBeradegan: LevelKonten[] = level.map((l) => {
  const resep = ADEGAN_P3[l.nomor]
  return resep ? { ...l, adegan: resep } : l
})

export const P3: MateriKonten = {
  kode: 'P3',
  tingkatan: 1,
  urutan: 3,
  nama: 'Percabangan',
  tujuan: 'Membuat program memilih jalan sendiri dengan if, else if, else, dan switch.',
  // Nama tahap untuk 24 level pertama. Level 25 adalah UJIAN dan dipisahkan
  // sendiri oleh `kelompokkan()` di `PetaLevel.tsx`, jadi tidak didaftarkan.
  tahap: [
    'Pintu pertama',
    'Membandingkan',
    'If bersarang',
    'Logika dalam cabang',
    'Switch',
    'Bentuk singkat & teks',
    'Soal cerita',
  ],
  level: levelBeradegan,
}

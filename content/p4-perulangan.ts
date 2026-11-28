/*
 * P4 — PERULANGAN (25 level, 6 tahap)
 *
 * Acuan: content/daftar-materi.ts ("Mengulang pekerjaan dengan for, while,
 * do while, break, dan continue") dan docs/catatan/rancangan-p4.md.
 *
 * ==================================================================
 * KENAPA BANYAK LEVEL MEMAKAI PEMERIKSA `jalan`
 * ==================================================================
 *
 * Soal "tampilkan 1 sampai 5" hanya bisa diperiksa secara dangkal: pemain boleh
 * menulis lima baris `console.log` dan lulus. Itu tidak bisa ditolak pemeriksa
 * mana pun yang membaca KELUARAN, dan menolaknya butuh membaca KODE SUMBER —
 * yang justru rapuh dan mudah diakali.
 *
 * Jadi jumlah putarannya SELALU berasal dari variabel yang disuntikkan soal
 * (`jalan`), di beberapa nilai sekaligus (mis. 5, 3, dan 1). Perulangan yang
 * menulis batas mati di dalam kode (`i <= 5`) GAGAL pada kondisi kedua dan
 * ketiga, sementara lima baris `console.log` harus ditulis ulang tiga kali —
 * pekerjaan yang jelas lebih besar daripada menulis satu `for`. Pemain yang
 * mencobanya belajar pelajarannya sendiri.
 *
 * Konsekuensi yang WAJIB dipatuhi: variabel di `jalan[].dengan` TIDAK BOLEH
 * dibuat di `solusiAcuan`. Kalau dibuat, nilai suntikan tertimpa dan semua
 * kondisi jadi sama.
 *
 * ==================================================================
 * ATURAN KOMENTAR `kodeAwal` (pelajaran dari P3)
 * ==================================================================
 * Komentar harus menyebut NAMA variabel dan NILAINYA, bukan hanya "sudah
 * disiapkan". Pemain yang tidak tahu isinya akan menebak dengan menulis
 * `let jumlah = 5` — dan ditolak.
 */
import type { LevelKonten, MateriKonten } from '@/lib/tipe'

import { ADEGAN_P4 } from './p4-adegan'

/**
 * Pengingat variabel suntikan, menyebut nama dan nilainya.
 *
 * Sama seperti `ingatSuntikan` di P3, dan sengaja disalin bentuknya: dua materi
 * yang memberi pengingat dengan gaya berbeda akan membuat pemain mengira
 * aturannya berubah.
 */
function ingatSuntikan(nilai: string, buatSendiri: string): string {
  return (
    '// Variabel soal sudah disiapkan — JANGAN ditulis ulang:\n'
    + `//   ${nilai}\n`
    + '// Tulis perulangannya saja. Tugasmu: ' + buatSendiri + '\n'
  )
}

/** Membentuk `['1','2','3', …]` untuk harapan pemeriksa `console`. */
function deret(dari: number, sampai: number, langkah = 1): string[] {
  const hasil: string[] = []
  for (let i = dari; langkah > 0 ? i <= sampai : i >= sampai; i += langkah) {
    hasil.push(String(i))
  }
  return hasil
}

/** Membentuk deret teks yang sama diulang `n` kali. */
function ulang(teks: string, n: number): string[] {
  return Array.from({ length: n }, () => teks)
}

const level: LevelKonten[] = [
  // =================================================================== tahap 1
  {
    nomor: 1,
    judul: 'For yang pertama',
    instruksi:
      'Variabel jumlah sudah disiapkan soal. Tulis for yang mencetak angka 1 '
      + 'sampai jumlah. Setiap angka dicetak di barisnya sendiri dengan console.log.',
    penjelasan: {
      konsep:
        'For mengulang satu blok kode berkali-kali. Ia punya tiga bagian di dalam tanda kurung: nilai awal, syarat berhenti, dan perubahan tiap putaran. Ketiganya dipisah titik koma.',
      fungsi:
        'Tanpa perulangan, mencetak 100 angka berarti menulis 100 baris. Dengan for, kamu menulis satu baris dan komputer yang mengulanginya. Inilah alasan komputer ada.',
      caraPakai:
        'Tulis for, lalu buka kurung: for (let i = 1; i <= jumlah; i++). Bagian pertama membuat penghitung i mulai dari 1. Bagian kedua adalah syarat: ulangi selama i masih kurang dari atau sama dengan jumlah. Bagian ketiga menambah i satu setiap putaran.',
      contoh: {
        keterangan: 'Kasus tangga, bukan angka:',
        kode: 'let anakTangga = 3\nfor (let t = 1; t <= anakTangga; t++) {\n  console.log("tangga ke-" + t)\n}',
        hasil: 'tangga ke-1\ntangga ke-2\ntangga ke-3',
      },
      jebakan: [
        'Menulis batas mati di dalam kode (i <= 5) padahal jumlahnya sudah disiapkan soal — kodenya tidak akan ikut berubah saat jumlahnya berbeda.',
        'Lupa i++ sehingga syaratnya selalu benar dan perulangan tidak pernah berhenti.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 5 (lalu diuji juga 3 dan 1)',
      'cetak 1 sampai jumlah, satu angka per baris.',
    ),
    solusiAcuan: 'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 5 }, harap: { tipe: 'console', urutan: deret(1, 5) } },
        { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: deret(1, 3) } },
        { dengan: { jumlah: 1 }, harap: { tipe: 'console', urutan: deret(1, 1) } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 0, kebebasan: 1 },
    petunjuk: [
      'Bentuknya: for (let i = 1; i <= jumlah; i++) { ... }',
      'console.log(i) ditulis DI DALAM kurung kurawal for.',
      'Jangan menulis let jumlah = 5 — soal sudah memberi nilai jumlahnya.',
    ],
    salahUmum: [
      // Batas mati: lolos untuk jumlah=5, gagal untuk 3 dan 1.
      'for (let i = 1; i <= 5; i++) {\n  console.log(i)\n}\n',
      // Lupa menambah i.
      'for (let i = 1; i <= jumlah; i) {\n  console.log(i)\n}\n',
      // Salah satu sisi: tidak pernah mencetak apa pun untuk jumlah=1.
      'for (let i = 2; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      // Menulis ulang variabel suntikan.
      'let jumlah = 5\nfor (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
    ],
    xp: 12,
  },
  {
    nomor: 2,
    judul: 'Mulai dari nol',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak angka 0 sampai (jumlah - 1) dengan '
      + 'for. Ini cara programmer menghitung: mulai dari 0, bukan dari 1.',
    penjelasan: {
      konsep:
        'Penghitung di dalam for tidak harus mulai dari 1. Ia boleh mulai dari angka mana pun, termasuk 0. Yang berubah hanya isi bagian pertamanya.',
      fungsi:
        'Mulai dari 0 dipakai hampir di semua bahasa pemrograman, karena banyak hal (urutan, daftar, indeks) dihitung dari 0. Membiasakannya sekarang membuat materi berikutnya terasa wajar.',
      caraPakai:
        'Ganti bagian pertama menjadi let i = 0, dan syaratnya menjadi i < jumlah (bukan i <= jumlah). Kalau kamu memakai <= dengan awal 0, hasilnya jadi satu angka lebih banyak.',
      contoh: {
        keterangan: 'Kasus anak ayam, bukan deret angka:',
        kode: 'let kandang = 3\nfor (let k = 0; k < kandang; k++) {\n  console.log("anak ayam nomor " + k)\n}',
        hasil: 'anak ayam nomor 0\nanak ayam nomor 1\nanak ayam nomor 2',
      },
      jebakan: [
        'Memakai i <= jumlah padahal mulai dari 0 — hasilnya satu angka lebih banyak dari yang diminta.',
        'Mulai dari 1 padahal soal meminta deret yang dimulai dari 0.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 4 (lalu diuji juga 2 dan 1)',
      'cetak 0 sampai jumlah - 1, satu angka per baris.',
    ),
    solusiAcuan: 'for (let i = 0; i < jumlah; i++) {\n  console.log(i)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 4 }, harap: { tipe: 'console', urutan: deret(0, 3) } },
        { dengan: { jumlah: 2 }, harap: { tipe: 'console', urutan: deret(0, 1) } },
        { dengan: { jumlah: 1 }, harap: { tipe: 'console', urutan: deret(0, 0) } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 1 },
    petunjuk: [
      'Mulailah penghitungnya dari 0: let i = 0.',
      'Karena mulai dari 0, syaratnya cukup i < jumlah — jangan pakai <=.',
      'Hasilnya harus berakhir di jumlah - 1, bukan di jumlah.',
    ],
    salahUmum: [
      'for (let i = 0; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = 0; i < 4; i++) {\n  console.log(i)\n}\n',
    ],
    xp: 12,
  },
  {
    nomor: 3,
    judul: 'Mengulang teks',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak teks "halo" sebanyak jumlah kali, '
      + 'satu kali per baris. Yang diulang bukan angka, melainkan teks yang sama.',
    penjelasan: {
      konsep:
        'For tidak peduli apa yang diulang. Angka, teks, atau gabungan keduanya — semuanya bisa dicetak berkali-kali di dalam badan perulangan.',
      fungsi:
        'Banyak pekerjaan nyata adalah mengulang teks: menulis baris tabel, menampilkan pesan berkali-kali, menyusun laporan. Polanya sama dengan mengulang angka.',
      caraPakai:
        'Badan perulangannya sama seperti sebelumnya, hanya isinya diganti console.log("halo"). Tanda kutip membuat "halo" dibaca sebagai teks, jadi yang tercetak adalah kata itu, bukan nama variabel.',
      contoh: {
        keterangan: 'Kasus bendera, bukan sapaan:',
        kode: 'let tiang = 2\nfor (let t = 0; t < tiang; t++) {\n  console.log("bendera naik")\n}',
        hasil: 'bendera naik\nbendera naik',
      },
      jebakan: [
        'Menulis console.log(halo) tanpa tanda kutip — JavaScript mengira halo adalah nama variabel, lalu berhenti dengan galat.',
        'Mencetak angka penghitungnya padahal soal meminta teks yang sama.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 4 (lalu diuji juga 2)',
      'cetak "halo" sebanyak jumlah kali.',
    ),
    solusiAcuan: 'for (let i = 1; i <= jumlah; i++) {\n  console.log("halo")\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 4 }, harap: { tipe: 'console', urutan: ulang('halo', 4) } },
        { dengan: { jumlah: 2 }, harap: { tipe: 'console', urutan: ulang('halo', 2) } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 1, kebebasan: 1 },
    petunjuk: [
      'Badan perulangannya berisi console.log("halo") — dengan tanda kutip.',
      'Tanpa tanda kutip, halo dianggap nama variabel dan kodenya berhenti.',
      'Jumlah baris "halo" harus sama dengan nilai jumlah.',
    ],
    salahUmum: [
      // Tanpa tanda kutip: galat, jadi gagal — tetapi penting sebagai contoh.
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(halo)\n}\n',
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = 1; i <= 4; i++) {\n  console.log("halo")\n}\n',
    ],
    xp: 12,
  },
  {
    nomor: 4,
    judul: 'Memakai nomor putaran',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak dua kali nomor putaran: untuk i dari '
      + '1 sampai jumlah, cetak i * 2. Penghitungnya boleh dipakai di dalam hitungan.',
    penjelasan: {
      konsep:
        'Penghitung i bukan hanya untuk menghitung putaran. Ia berisi ANGKA yang boleh dipakai di dalam badan perulangan — dikalikan, ditambah, atau digabung dengan teks.',
      fungsi:
        'Inilah yang membuat for berguna: setiap putaran bisa mengerjakan hal yang sedikit berbeda, karena i ikut berubah. Tanpa memakai i, setiap putaran mengerjakan hal yang sama persis.',
      caraPakai:
        'Tulis console.log(i * 2) di dalam badan perulangan. JavaScript menghitung i * 2 lebih dulu, baru mencetak hasilnya.',
      contoh: {
        keterangan: 'Kasus uang, bukan kelipatan dua:',
        kode: 'let hari = 3\nfor (let h = 1; h <= hari; h++) {\n  console.log("uang hari ke-" + h + ": " + h * 1000)\n}',
        hasil: 'uang hari ke-1: 1000\nuang hari ke-2: 2000\nuang hari ke-3: 3000',
      },
      jebakan: [
        'Mencetak i saja, bukan i * 2 — hasilnya deret biasa, bukan kelipatan dua.',
        'Menulis i * 2 di luar badan perulangan, sehingga hanya dihitung sekali.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 4 (lalu diuji juga 3)',
      'cetak i * 2 untuk i dari 1 sampai jumlah.',
    ),
    solusiAcuan: 'for (let i = 1; i <= jumlah; i++) {\n  console.log(i * 2)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 4 }, harap: { tipe: 'console', urutan: ['2', '4', '6', '8'] } },
        { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: ['2', '4', '6'] } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Di dalam badan perulangan, tulis console.log(i * 2).',
      'i berisi nomor putaran, jadi nilainya berubah setiap putaran.',
      'Hasil untuk jumlah = 3 adalah 2, 4, 6 — bukan 1, 2, 3.',
    ],
    salahUmum: [
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(i + 2)\n}\n',
      'for (let i = 1; i <= 4; i++) {\n  console.log(i * 2)\n}\n',
    ],
    xp: 13,
  },

  // =================================================================== tahap 2
  {
    nomor: 5,
    judul: 'Batas yang tepat',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak 1 sampai jumlah, TEPAT sebanyak '
      + 'jumlah. Soal ini diuji dengan tiga nilai jumlah berbeda, jadi batas mati '
      + 'di dalam kode tidak akan lolos.',
    penjelasan: {
      konsep:
        'Batas perulangan menentukan berapa kali ia berputar. Tanda <= berarti "selama masih kurang dari ATAU SAMA DENGAN", sedangkan < berarti "selama masih kurang dari". Beda satu karakter, hasilnya beda satu putaran.',
      fungsi:
        'Kesalahan batas adalah bug paling sering di dunia pemrograman — bukan karena sulit, tetapi karena akibatnya halus: program tetap jalan, hanya hasilnya kelebihan atau kekurangan satu.',
      caraPakai:
        'Kalau ingin mencetak 1 sampai jumlah, tulis i <= jumlah. Kalau ingin 0 sampai jumlah - 1, tulis i < jumlah. Perhatikan dari mana penghitungnya mulai sebelum memilih tandanya.',
      contoh: {
        keterangan: 'Kasus kursi, bukan angka:',
        kode: 'let kursi = 3\nfor (let k = 1; k <= kursi; k++) {\n  console.log("kursi " + k)\n}',
        hasil: 'kursi 1\nkursi 2\nkursi 3',
      },
      jebakan: [
        'Menulis batas angka mati (i <= 5) — lolos untuk satu nilai jumlah saja, gagal untuk nilai lain.',
        'Memakai i < jumlah padahal mulai dari 1, sehingga angka terakhir tidak pernah tercetak.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 5 (lalu diuji juga 3 dan 1)',
      'cetak 1 sampai jumlah dengan batas yang mengikuti variabelnya.',
    ),
    solusiAcuan: 'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 5 }, harap: { tipe: 'console', urutan: deret(1, 5) } },
        { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: deret(1, 3) } },
        { dengan: { jumlah: 1 }, harap: { tipe: 'console', urutan: deret(1, 1) } },
      ],
    },
    skor: { langkah: 2, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Syaratnya harus memakai variabel jumlah, bukan angka mati.',
      'Karena mulai dari 1, pakai i <= jumlah supaya angka terakhir ikut tercetak.',
      'Kalau kamu memakai i < jumlah, angka terakhirnya hilang satu.',
    ],
    salahUmum: [
      'for (let i = 1; i <= 5; i++) {\n  console.log(i)\n}\n',
      'for (let i = 1; i < jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = 0; i < jumlah; i++) {\n  console.log(i)\n}\n',
    ],
    xp: 13,
  },
  {
    nomor: 6,
    judul: 'Menghitung mundur',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak angka dari jumlah TURUN ke 1 '
      + '(mundur). Penghitungnya mulai dari jumlah, syaratnya i >= 1, dan tiap '
      + 'putaran dikurangi satu.',
    penjelasan: {
      konsep:
        'For bisa berjalan mundur. Yang berubah hanya tiga bagiannya: mulai dari angka besar, syaratnya "selama masih lebih besar atau sama dengan", dan perubahannya i-- (mengurangi satu).',
      fungsi:
        'Menghitung mundur dipakai untuk hitungan siap (countdown), menelusuri data dari belakang, dan menghapus banyak item dengan aman.',
      caraPakai:
        'Tulis for (let i = jumlah; i >= 1; i--). Perhatikan tandanya berbalik: syaratnya >= karena nilainya mengecil, bukan membesar.',
      contoh: {
        keterangan: 'Kasus roket, bukan deret angka:',
        kode: 'let siap = 3\nfor (let s = siap; s >= 1; s--) {\n  console.log("roket meluncur dalam " + s)\n}',
        hasil: 'roket meluncur dalam 3\nroket meluncur dalam 2\nroket meluncur dalam 1',
      },
      jebakan: [
        'Tetap memakai i++ saat syaratnya i >= 1 — nilainya makin besar dan perulangan tidak pernah berhenti.',
        'Memakai i <= jumlah saat mulai dari jumlah — hanya satu putaran yang jalan.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 5 (lalu diuji juga 3 dan 2)',
      'cetak jumlah turun sampai 1.',
    ),
    solusiAcuan: 'for (let i = jumlah; i >= 1; i--) {\n  console.log(i)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 5 }, harap: { tipe: 'console', urutan: deret(5, 1, -1) } },
        { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: deret(3, 1, -1) } },
        { dengan: { jumlah: 2 }, harap: { tipe: 'console', urutan: deret(2, 1, -1) } },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 2, kebebasan: 1 },
    petunjuk: [
      'Mulai dari jumlah: let i = jumlah.',
      'Syaratnya i >= 1, dan perubahannya i-- (bukan i++).',
      'Urutannya harus 5, 4, 3, 2, 1 — bukan 1, 2, 3, 4, 5.',
    ],
    salahUmum: [
      'for (let i = 1; i <= jumlah; i++) {\n  console.log(i)\n}\n',
      'for (let i = jumlah; i >= 1; i++) {\n  console.log(i)\n}\n',
      'for (let i = jumlah; i >= 2; i--) {\n  console.log(i)\n}\n',
    ],
    xp: 14,
  },
  {
    nomor: 7,
    judul: 'Melompat dua langkah',
    instruksi:
      'Variabel batas sudah disiapkan. Cetak angka GANJIL dari 1 sampai batas '
      + 'dengan melompat dua: 1, 3, 5, dan seterusnya. Pakai i += 2, bukan i++.',
    penjelasan: {
      konsep:
        'Bagian ketiga for tidak harus menambah satu. Ia boleh menambah berapa pun. Menambah dua membuat penghitung melompati setiap angka kedua.',
      fungsi:
        'Langkah yang lebih besar dipakai untuk mengambil data selang-seling, menghitung kelipatan, dan melewati nilai yang tidak perlu diproses.',
      caraPakai:
        'Ganti i++ menjadi i += 2. Artinya "tambahkan dua ke i". Syaratnya tetap i <= batas.',
      contoh: {
        keterangan: 'Kasus baris kursi, bukan angka:',
        kode: 'let baris = 7\nfor (let b = 1; b <= baris; b += 3) {\n  console.log("baris " + b)\n}',
        hasil: 'baris 1\nbaris 4\nbaris 7',
      },
      jebakan: [
        'Tetap memakai i++ sehingga semua angka tercetak, bukan hanya yang ganjil.',
        'Menulis i = i + 2 tanpa let saat pertama kali membuat penghitung, sehingga kodenya berhenti.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 10 (lalu diuji juga 7 dan 5)',
      'cetak angka ganjil 1 sampai batas dengan langkah dua, dan hitung banyaknya di `banyakLebah`.',
    ),
    solusiAcuan:
      'let banyakLebah = 0\nfor (let i = 1; i <= batas; i += 2) {\n  console.log(i)\n  banyakLebah += 1\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 10 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '3', '5', '7', '9'] },
              { tipe: 'nilai', nama: 'banyakLebah', harapan: 5 },
            ],
          },
        },
        {
          dengan: { batas: 7 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '3', '5', '7'] },
              { tipe: 'nilai', nama: 'banyakLebah', harapan: 4 },
            ],
          },
        },
        {
          dengan: { batas: 5 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '3', '5'] },
              { tipe: 'nilai', nama: 'banyakLebah', harapan: 3 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 1 },
    petunjuk: [
      'Bagian ketiga for diisi i += 2, bukan i++.',
      'Itu artinya penghitungnya bertambah dua setiap putaran.',
      'Hitung juga banyaknya di `banyakLebah` supaya lebah di adegan ikut datang.',
    ],
    salahUmum: [
      'let banyakLebah = 0\nfor (let i = 1; i <= batas; i++) {\n  console.log(i)\n  banyakLebah += 1\n}\n',
      'let banyakLebah = 0\nfor (let i = 2; i <= batas; i += 2) {\n  console.log(i)\n  banyakLebah += 1\n}\n',
      'let banyakLebah = 0\nfor (let i = 1; i <= 10; i += 2) {\n  console.log(i)\n  banyakLebah += 1\n}\n',
      // Benar mencetak, tetapi tidak menghitung: adegan tidak bergerak.
      'let banyakLebah = 0\nfor (let i = 1; i <= batas; i += 2) {\n  console.log(i)\n}\n',
    ],
    xp: 14,
  },
  {
    nomor: 8,
    judul: 'Nama penghitung bebas',
    instruksi:
      'Variabel jumlah sudah disiapkan. Cetak 1 sampai jumlah, tetapi pakai nama '
      + 'penghitung n (bukan i). Hasilnya harus sama persis — nama penghitung '
      + 'tidak mengubah apa pun.',
    penjelasan: {
      konsep:
        'Penghitung di dalam for hanyalah variabel biasa. Namanya bebas: i, n, k, nomor, hitungan. Huruf i dipakai karena kebiasaan, bukan karena aturan.',
      fungsi:
        'Memilih nama yang jelas membuat kode mudah dibaca. Di perulangan bersarang nanti, dua nama berbeda wajib dipakai supaya keduanya tidak saling menimpa.',
      caraPakai:
        'Ganti semua huruf i di dalam for menjadi n — di bagian pertama, syarat, perubahan, dan di dalam badan. Ketiganya harus memakai nama yang sama.',
      contoh: {
        keterangan: 'Kasus piring, bukan angka:',
        kode: 'let piring = 2\nfor (let p = 1; p <= piring; p++) {\n  console.log("piring " + p)\n}',
        hasil: 'piring 1\npiring 2',
      },
      jebakan: [
        'Mengganti nama di bagian pertama tetapi lupa di dalam badan, sehingga kodenya berhenti karena i tidak dikenal.',
        'Membuat variabel i juga di luar for — tidak salah, tetapi membingungkan saat dibaca.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'jumlah = 6 (lalu diuji juga 4 dan 2)',
      'cetak 1 sampai jumlah memakai penghitung bernama n.',
    ),
    solusiAcuan: 'for (let n = 1; n <= jumlah; n++) {\n  console.log(n)\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        { dengan: { jumlah: 6 }, harap: { tipe: 'console', urutan: deret(1, 6) } },
        { dengan: { jumlah: 4 }, harap: { tipe: 'console', urutan: deret(1, 4) } },
        { dengan: { jumlah: 2 }, harap: { tipe: 'console', urutan: deret(1, 2) } },
      ],
    },
    skor: { langkah: 2, bantuan: 2, konsep: 2, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: for (let n = 1; n <= jumlah; n++)',
      'Di dalam badan, cetak n — bukan i.',
      'Ketiga tempat di dalam for (awal, syarat, perubahan) harus memakai nama yang sama.',
    ],
    salahUmum: [
      // Nama tidak konsisten: n di awal, i di badan.
      'for (let n = 1; n <= jumlah; n++) {\n  console.log(i)\n}\n',
      'for (let n = 1; n <= 6; n++) {\n  console.log(n)\n}\n',
      'for (let n = 0; n <= jumlah; n++) {\n  console.log(n)\n}\n',
    ],
    xp: 14,
  },

  // =================================================================== tahap 3
  {
    nomor: 9,
    judul: 'Menjumlah satu per satu',
    instruksi:
      'Variabel batas sudah disiapkan. Hitung jumlah 1 + 2 + 3 + ... + batas, lalu '
      + 'cetak hasilnya SEKALI saja di akhir. Simpan hasilnya di variabel total.',
    penjelasan: {
      konsep:
        'Akumulasi berarti menampung hasil dari putaran ke putaran. Caranya: buat variabel total bernilai 0 SEBELUM perulangan, lalu di dalam perulangan tambahkan nilainya: total += i.',
      fungsi:
        'Hampir semua laporan berisi akumulasi: total belanja, jumlah nilai, rata-rata. Pola "mulai dari 0, tambah tiap putaran" adalah cara baku menghitungnya.',
      caraPakai:
        'Tulis let total = 0 di atas perulangan. Di dalam badan, tulis total += i. Sesudah perulangan selesai, cetak total dengan console.log(total) — di LUAR kurung kurawal, supaya hanya dicetak sekali.',
      contoh: {
        keterangan: 'Kasus tabungan, bukan angka berurutan:',
        kode: 'let minggu = 3\nlet tabungan = 0\nfor (let m = 1; m <= minggu; m++) {\n  tabungan += 1000\n}\nconsole.log(tabungan)',
        hasil: '3000',
      },
      jebakan: [
        'Menaruh console.log(total) di DALAM perulangan — hasilnya tercetak berkali-kali, bukan sekali.',
        'Membuat total di dalam perulangan, sehingga nilainya kembali 0 setiap putaran dan hasil akhirnya hanya angka terakhir.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 5 (lalu diuji juga 3 dan 1)',
      'jumlahkan 1 sampai batas dan simpan di `total`, cetak sekali.',
    ),
    solusiAcuan:
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 5 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['15'] },
              { tipe: 'nilai', nama: 'total', harapan: 15 },
            ],
          },
        },
        {
          dengan: { batas: 3 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['6'] },
              { tipe: 'nilai', nama: 'total', harapan: 6 },
            ],
          },
        },
        {
          dengan: { batas: 1 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1'] },
              { tipe: 'nilai', nama: 'total', harapan: 1 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 2, kebebasan: 2 },
    petunjuk: [
      'Buat let total = 0 SEBELUM perulangan, bukan di dalamnya.',
      'Di dalam badan perulangan, tambahkan nilainya: total += i.',
      'Cetak total sesudah perulangan selesai — di luar kurung kurawal.',
    ],
    salahUmum: [
      // Cetak di dalam perulangan: banyak baris, bukan satu.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n  console.log(total)\n}\n',
      // total dibuat di dalam: selalu kembali 0.
      'for (let i = 1; i <= batas; i++) {\n  let total = 0\n  total += i\n}\nconsole.log(total)\n',
      // Lupa menambah: selalu 0.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n}\nconsole.log(total)\n',
      // Batas mati.
      'let total = 0\nfor (let i = 1; i <= 5; i++) {\n  total += i\n}\nconsole.log(total)\n',
    ],
    xp: 15,
  },
  {
    nomor: 10,
    judul: 'Hanya yang genap',
    instruksi:
      'Variabel batas sudah disiapkan. Jumlahkan hanya angka GENAP dari 1 sampai '
      + 'batas, simpan di total, lalu cetak sekali. Pakai if di dalam perulangan '
      + 'untuk memilih yang genap.',
    penjelasan: {
      konsep:
        'Perulangan dan percabangan bisa digabung. For mengunjungi setiap angka, dan if di dalamnya memutuskan angka mana yang ikut dijumlahkan. Yang tidak lolos syarat dilewati.',
      fungsi:
        'Hampir semua pengolahan data nyata berisi penyaringan: hanya transaksi yang lunas, hanya siswa yang lulus, hanya barang yang tersedia. Pola "ulangi semua, ambil sebagian" ini dasarnya.',
      caraPakai:
        'Di dalam badan perulangan, tulis if (i % 2 === 0) { total += i }. Tanda % menghasilkan sisa bagi; bilangan genap punya sisa 0 saat dibagi 2.',
      contoh: {
        keterangan: 'Kasus lampu, bukan angka genap:',
        kode: 'let ruangan = 4\nlet menyala = 0\nfor (let r = 1; r <= ruangan; r++) {\n  if (r % 2 === 1) {\n    menyala += 1\n  }\n}\nconsole.log(menyala)',
        hasil: '2',
      },
      jebakan: [
        'Memakai i % 2 === 1 sehingga yang dijumlahkan justru angka ganjil.',
        'Menjumlahkan semua angka tanpa if, sehingga hasilnya lebih besar dari yang diminta.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 6 (lalu diuji juga 4 dan 3)',
      'jumlahkan angka genap 1 sampai batas, simpan di `total`, cetak sekali.',
    ),
    solusiAcuan:
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 2 === 0) {\n    total += i\n  }\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['12'] },
              { tipe: 'nilai', nama: 'total', harapan: 12 },
            ],
          },
        },
        {
          dengan: { batas: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['6'] },
              { tipe: 'nilai', nama: 'total', harapan: 6 },
            ],
          },
        },
        {
          // Tidak ada angka genap sama sekali: hasilnya 0.
          dengan: { batas: 3 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['2'] },
              { tipe: 'nilai', nama: 'total', harapan: 2 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Di dalam perulangan, tambahkan if (i % 2 === 0) { total += i }.',
      'Tanda % memberi sisa bagi. Genap berarti sisanya 0 saat dibagi 2.',
      'Untuk batas = 6 hasilnya 12 (2 + 4 + 6), bukan 21.',
    ],
    salahUmum: [
      // Ganjil, bukan genap.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 2 === 1) {\n    total += i\n  }\n}\nconsole.log(total)\n',
      // Tanpa if: menjumlah semua.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n}\nconsole.log(total)\n',
      // Batas mati.
      'let total = 0\nfor (let i = 1; i <= 6; i++) {\n  if (i % 2 === 0) {\n    total += i\n  }\n}\nconsole.log(total)\n',
    ],
    xp: 15,
  },
  {
    nomor: 11,
    judul: 'Menghitung, bukan menjumlah',
    instruksi:
      'Variabel batas sudah disiapkan. Hitung ADA BERAPA angka kelipatan 3 dari 1 '
      + 'sampai batas, simpan di variabel jumlahUlat, lalu cetak sekali. Bedanya '
      + 'dengan soal sebelumnya: yang ditambah adalah 1, bukan nilainya.',
    penjelasan: {
      konsep:
        'Ada dua pekerjaan yang mirip tetapi berbeda: menjumlahkan NILAI (total += i) dan menghitung BANYAKNYA (total += 1). Yang pertama menghasilkan besar nilainya, yang kedua menghasilkan jumlah bendanya.',
      fungsi:
        'Membedakan keduanya penting sejak awal. "Total belanja" adalah jumlah nilai; "jumlah pembeli" adalah banyaknya. Tertukar, laporannya salah tanpa ada galat.',
      caraPakai:
        'Di dalam if, tambahkan 1 ke penghitung: jumlahUlat += 1. Jangan tambahkan i, karena i adalah nilainya, bukan banyaknya.',
      contoh: {
        keterangan: 'Kasus kelas, bukan kelipatan:',
        kode: 'let siswa = 5\nlet lulus = 0\nfor (let s = 1; s <= siswa; s++) {\n  if (s % 2 === 0) {\n    lulus += 1\n  }\n}\nconsole.log(lulus)',
        hasil: '2',
      },
      jebakan: [
        'Menulis jumlahUlat += i sehingga yang dijumlahkan nilainya, bukan banyaknya.',
        'Lupa memulai dari 0, sehingga hasilnya bukan jumlah yang sebenarnya.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 9 (lalu diuji juga 6 dan 2)',
      'hitung banyak kelipatan 3 di `jumlahUlat`, cetak sekali.',
    ),
    solusiAcuan:
      'let jumlahUlat = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 3 === 0) {\n    jumlahUlat += 1\n  }\n}\nconsole.log(jumlahUlat)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 9 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['3'] },
              { tipe: 'nilai', nama: 'jumlahUlat', harapan: 3 },
            ],
          },
        },
        {
          dengan: { batas: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['2'] },
              { tipe: 'nilai', nama: 'jumlahUlat', harapan: 2 },
            ],
          },
        },
        {
          // Tidak ada kelipatan 3 di 1..2: hasilnya 0.
          dengan: { batas: 2 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['0'] },
              { tipe: 'nilai', nama: 'jumlahUlat', harapan: 0 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 3, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Yang ditambah adalah 1: jumlahUlat += 1, bukan += i.',
      'Syaratnya i % 3 === 0 (habis dibagi tiga).',
      'Untuk batas = 9 hasilnya 3, yaitu 3, 6, dan 9 — bukan 18.',
    ],
    salahUmum: [
      // Menjumlah nilai, bukan menghitung banyaknya.
      'let jumlahUlat = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 3 === 0) {\n    jumlahUlat += i\n  }\n}\nconsole.log(jumlahUlat)\n',
      // Syarat keliru.
      'let jumlahUlat = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 2 === 0) {\n    jumlahUlat += 1\n  }\n}\nconsole.log(jumlahUlat)\n',
      // Penghitung tidak pernah bertambah.
      'let jumlahUlat = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 3 === 0) {\n    jumlahUlat += 0\n  }\n}\nconsole.log(jumlahUlat)\n',
    ],
    xp: 15,
  },
  {
    nomor: 12,
    judul: 'Rata-rata',
    instruksi:
      'Variabel banyak sudah disiapkan. Hitung rata-rata dari angka 1 sampai '
      + 'banyak: jumlahkan semuanya, lalu bagi dengan banyak. Simpan hasilnya di '
      + 'variabel rata dan cetak sekali.',
    penjelasan: {
      konsep:
        'Rata-rata adalah dua pekerjaan yang digabung: menjumlahkan semua nilai, lalu membaginya dengan banyaknya nilai. Keduanya sudah kamu pelajari terpisah.',
      fungsi:
        'Rata-rata dipakai untuk nilai rapor, suhu harian, harga pasar. Ia meringkas banyak angka menjadi satu yang mewakili.',
      caraPakai:
        'Buat total = 0, lalu di dalam perulangan total += i. SESUDAH perulangan, bagi: let rata = total / banyak. Pembagiannya dilakukan di luar perulangan, supaya hanya sekali.',
      contoh: {
        keterangan: 'Kasus suhu, bukan angka berurutan:',
        kode: 'let hari = 3\nlet jumlah = 0\nfor (let h = 1; h <= hari; h++) {\n  jumlah += 30\n}\nconsole.log(jumlah / hari)',
        hasil: '30',
      },
      jebakan: [
        'Membagi di dalam perulangan, sehingga hasilnya berubah setiap putaran dan yang tercetak bukan rata-rata akhir.',
        'Membagi dengan angka mati padahal banyaknya berasal dari variabel.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'banyak = 4 (lalu diuji juga 2)',
      'hitung rata-rata 1 sampai banyak di `rata`, cetak sekali.',
    ),
    solusiAcuan:
      'let total = 0\nfor (let i = 1; i <= banyak; i++) {\n  total += i\n}\nlet rata = total / banyak\nconsole.log(rata)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { banyak: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['2.5'] },
              { tipe: 'nilai', nama: 'rata', harapan: 2.5 },
            ],
          },
        },
        {
          dengan: { banyak: 2 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1.5'] },
              { tipe: 'nilai', nama: 'rata', harapan: 1.5 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Jumlahkan dulu di dalam perulangan: total += i.',
      'Pembagiannya dilakukan SESUDAH perulangan: total / banyak.',
      'Untuk banyak = 4 hasilnya 10 / 4 = 2.5.',
    ],
    salahUmum: [
      // Membagi di dalam perulangan.
      'let total = 0\nfor (let i = 1; i <= banyak; i++) {\n  total += i\n  console.log(total / banyak)\n}\n',
      // Membagi dengan angka mati.
      'let total = 0\nfor (let i = 1; i <= banyak; i++) {\n  total += i\n}\nlet rata = total / 4\nconsole.log(rata)\n',
      // Lupa membagi sama sekali.
      'let total = 0\nfor (let i = 1; i <= banyak; i++) {\n  total += i\n}\nlet rata = total\nconsole.log(rata)\n',
    ],
    xp: 16,
  },

  // =================================================================== tahap 4
  {
    nomor: 13,
    judul: 'While: selama masih bisa',
    instruksi:
      'Variabel tenaga sudah disiapkan. Pakai while untuk mencetak "lompat" '
      + 'selama tenaga masih lebih besar dari 0. Di dalam perulangan, kurangi '
      + 'tenaga satu setiap putaran. Simpan banyak lompatan di variabel jumlah.',
    penjelasan: {
      konsep:
        'While mengulang SELAMA syaratnya benar. Ia tidak punya bagian "nilai awal" dan "perubahan" seperti for — semuanya ditulis manual. Berapa kali ia berputar tidak terbaca di kepala perulangan, melainkan dari isi variabelnya.',
      fungsi:
        'While dipakai saat jumlah putarannya tidak diketahui di awal: selama masih ada data, selama permainan belum selesai, selama saldo masih cukup.',
      caraPakai:
        'Tulis while (tenaga > 0) { ... }. Di dalam badan, WAJIB ada sesuatu yang mengubah tenaga — mis. tenaga--. Tanpa itu, syaratnya selalu benar dan perulangan tidak pernah berhenti.',
      contoh: {
        keterangan: 'Kasus lilin, bukan tenaga:',
        kode: 'let lilin = 3\nlet ditiup = 0\nwhile (lilin > 0) {\n  ditiup += 1\n  lilin--\n}\nconsole.log(ditiup)',
        hasil: '3',
      },
      jebakan: [
        'Lupa mengurangi tenaga di dalam badan — perulangannya tidak pernah berhenti dan kodenya dimatikan sandbox setelah 3 detik.',
        'Menghitung lompatan di luar perulangan, sehingga hasilnya selalu 1.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'tenaga = 4 (lalu diuji juga 2 dan 1)',
      'cetak "lompat" selama tenaga > 0, hitung banyaknya di `jumlah`.',
    ),
    solusiAcuan:
      'let jumlah = 0\nwhile (tenaga > 0) {\n  console.log("lompat")\n  jumlah += 1\n  tenaga--\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { tenaga: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ulang('lompat', 4) },
              { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
            ],
          },
        },
        {
          dengan: { tenaga: 2 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ulang('lompat', 2) },
              { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
            ],
          },
        },
        {
          dengan: { tenaga: 1 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ulang('lompat', 1) },
              { tipe: 'nilai', nama: 'jumlah', harapan: 1 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: while (tenaga > 0) { ... }',
      'Di dalam badan, WAJIB ada tenaga-- supaya perulangannya berhenti.',
      'Hitung lompatannya dengan jumlah += 1 di dalam badan.',
    ],
    salahUmum: [
      // Tanpa tenaga--: kode dimatikan karena melewati batas waktu.
      'let jumlah = 0\nwhile (tenaga > 0) {\n  console.log("lompat")\n  jumlah += 1\n}\n',
      // Syarat keliru: tidak pernah jalan.
      'let jumlah = 0\nwhile (tenaga < 0) {\n  console.log("lompat")\n  jumlah += 1\n  tenaga--\n}\n',
      // jumlah tidak pernah bertambah.
      'let jumlah = 0\nwhile (tenaga > 0) {\n  console.log("lompat")\n  tenaga--\n}\n',
    ],
    xp: 16,
  },
  {
    nomor: 14,
    judul: 'Do while: sekali dulu',
    instruksi:
      'Variabel tenaga sudah disiapkan. Pakai do while supaya "lompat" TETAP '
      + 'tercetak SEKALI walau tenaga sudah 0. Hitung banyak lompatan di jumlah. '
      + 'Bedanya dengan while: syaratnya diperiksa di AKHIR.',
    penjelasan: {
      konsep:
        'Do while menjalankan badannya LEBIH DULU, baru memeriksa syarat. Artinya badannya selalu dijalankan minimal satu kali, bahkan kalau syaratnya sudah salah sejak awal.',
      fungsi:
        'Do while dipakai saat pekerjaan harus terjadi sekali apa pun keadaannya: meminta masukan minimal sekali, menampilkan menu, mencoba sekali sebelum menyerah.',
      caraPakai:
        'Tulis do { ... } while (syarat). Kurung kurawal ditutup LEBIH DULU, baru syaratnya ditulis setelah kata while. Jangan lupa titik koma setelah kurung tutupnya.',
      contoh: {
        keterangan: 'Kasus pintu, bukan tenaga:',
        kode: 'let pintu = 0\nlet dibuka = 0\ndo {\n  dibuka += 1\n  pintu--\n} while (pintu > 0)\nconsole.log(dibuka)',
        hasil: '1',
      },
      jebakan: [
        'Menulis while di depan (seperti while biasa) — badannya tidak pernah jalan saat tenaga sudah 0.',
        'Lupa titik koma setelah while (syarat); JavaScript tetap menjalankannya, tetapi kode berikutnya bisa terbaca sebagai lanjutan.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'tenaga = 4 (lalu diuji juga 0)',
      'pakai do while supaya "lompat" tetap sekali saat tenaga = 0.',
    ),
    solusiAcuan:
      'let jumlah = 0\ndo {\n  console.log("lompat")\n  jumlah += 1\n  tenaga--\n} while (tenaga > 0)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { tenaga: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ulang('lompat', 4) },
              { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
            ],
          },
        },
        {
          // INI INTI SOALNYA: while biasa tidak akan mencetak apa pun di sini,
          // do while tetap mencetak sekali.
          dengan: { tenaga: 0 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ulang('lompat', 1) },
              { tipe: 'nilai', nama: 'jumlah', harapan: 1 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: do { ... } while (tenaga > 0)',
      'Badan perulangannya ditulis LEBIH DULU, syaratnya di akhir.',
      'Saat tenaga = 0, hasilnya harus tetap satu "lompat" — while biasa akan menghasilkan nol.',
    ],
    salahUmum: [
      // while biasa: gagal saat tenaga = 0.
      'let jumlah = 0\nwhile (tenaga > 0) {\n  console.log("lompat")\n  jumlah += 1\n  tenaga--\n}\n',
      // Syaratnya >= sehingga saat tenaga = 0 jalan sekali lagi.
      'let jumlah = 0\ndo {\n  console.log("lompat")\n  jumlah += 1\n  tenaga--\n} while (tenaga >= 0)\n',
      // jumlah tidak pernah bertambah.
      'let jumlah = 0\ndo {\n  console.log("lompat")\n  tenaga--\n} while (tenaga > 0)\n',
    ],
    xp: 16,
  },
  {
    nomor: 15,
    judul: 'Syarat yang berubah sendiri',
    instruksi:
      'Variabel nilai sudah disiapkan. Pakai while untuk membagi dua nilai terus '
      + 'menerus sampai nilainya 0, dan hitung berapa kali pembagian itu terjadi '
      + 'di variabel jumlah. Nilai awal tidak menentukan jumlah putaran secara '
      + 'langsung — ia membelah dua tiap putaran.',
    penjelasan: {
      konsep:
        'While berhenti karena NILAI, bukan karena hitungan. Kalau di dalam badan nilainya dibagi dua, jumlah putaran mengikuti berapa kali angka itu bisa dibelah sampai habis.',
      fungsi:
        'Ini pola yang dipakai untuk menelusuri data berlapis, mencari akar, dan membagi pekerjaan menjadi setengah-setengah. Jumlah putarannya kecil walau nilainya besar.',
      caraPakai:
        'Tulis while (nilai > 0) { nilai = Math.floor(nilai / 2); jumlah += 1 }. Math.floor membulatkan ke bawah, supaya 5 / 2 menjadi 2 dan bukan 2.5.',
      contoh: {
        keterangan: 'Kasus kertas, bukan angka:',
        kode: 'let kertas = 4\nlet lipatan = 0\nwhile (kertas > 0) {\n  kertas = Math.floor(kertas / 2)\n  lipatan += 1\n}\nconsole.log(lipatan)',
        hasil: '3',
      },
      jebakan: [
        'Lupa Math.floor sehingga nilainya menjadi pecahan dan tidak pernah mencapai 0 — perulangannya tidak berhenti.',
        'Mengurangi satu (nilai--) padahal soalnya membagi dua, sehingga jumlah putarannya jauh lebih banyak.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'nilai = 8 (lalu diuji juga 4 dan 1)',
      'bagi dua `nilai` sampai 0, hitung putarannya di `jumlah`.',
    ),
    solusiAcuan:
      'let jumlah = 0\nwhile (nilai > 0) {\n  nilai = Math.floor(nilai / 2)\n  jumlah += 1\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { nilai: 8 },
          harap: {
            tipe: 'banyak',
            semua: [{ tipe: 'nilai', nama: 'jumlah', harapan: 4 }],
          },
        },
        {
          dengan: { nilai: 4 },
          harap: {
            tipe: 'banyak',
            semua: [{ tipe: 'nilai', nama: 'jumlah', harapan: 3 }],
          },
        },
        {
          dengan: { nilai: 1 },
          harap: {
            tipe: 'banyak',
            semua: [{ tipe: 'nilai', nama: 'jumlah', harapan: 1 }],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 3, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: while (nilai > 0) { nilai = Math.floor(nilai / 2); jumlah += 1 }',
      'Math.floor penting: tanpa itu nilainya jadi pecahan dan tidak pernah mencapai 0.',
      'Untuk nilai = 8 hasilnya 4: 8 → 4 → 2 → 1 → 0.',
    ],
    salahUmum: [
      // Tanpa Math.floor: pecahan, tidak pernah berhenti.
      'let jumlah = 0\nwhile (nilai > 0) {\n  nilai = nilai / 2\n  jumlah += 1\n}\n',
      // Mengurangi satu, bukan membagi.
      'let jumlah = 0\nwhile (nilai > 0) {\n  nilai--\n  jumlah += 1\n}\n',
      // jumlah tidak pernah bertambah.
      'let jumlah = 0\nwhile (nilai > 0) {\n  nilai = Math.floor(nilai / 2)\n}\n',
    ],
    xp: 17,
  },
  {
    nomor: 16,
    judul: 'While yang menjumlah',
    instruksi:
      'Variabel batas sudah disiapkan. Pakai while untuk menjumlahkan kuadrat: '
      + '1×1 + 2×2 + 3×3 + ... selama hasilnya belum melewati batas. Simpan '
      + 'hasilnya di total, lalu cetak sekali. Berhentinya ditentukan hasil '
      + 'penjumlahan, bukan hitungan putaran.',
    penjelasan: {
      konsep:
        'Syarat while boleh memakai variabel APA PUN, termasuk variabel hasil yang sedang kamu bangun sendiri. Jadi perulangan bisa berhenti karena hasilnya sudah cukup besar.',
      fungsi:
        'Pola ini dipakai saat batasnya berupa hasil akhir, bukan jumlah putaran: "tambah terus sampai tabungan cukup", "ulangi sampai nilainya melewati ambang".',
      caraPakai:
        'Siapkan total = 0 dan i = 1 di luar. Tulis while (total < batas) { total += i * i; i++ }. Perhatikan: yang diperiksa adalah total, sedangkan i tetap harus dinaikkan setiap putaran.',
      contoh: {
        keterangan: 'Kasus tangki air, bukan penjumlahan:',
        kode: 'let muat = 5\nlet isi = 0\nlet ember = 1\nwhile (isi < muat) {\n  isi += ember * 2\n  ember += 1\n}\nconsole.log(isi)',
        hasil: '6',
      },
      jebakan: [
        'Lupa menaikkan i, sehingga yang ditambahkan selalu 1×1 dan hasilnya berhenti di angka yang salah.',
        'Memeriksa i < batas padahal soalnya memeriksa hasil penjumlahannya.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 6 (lalu diuji juga 20 dan 1)',
      'jumlahkan 1,4,9,16,... selama `total` masih di bawah batas; cetak `total` sekali.',
    ),
    solusiAcuan:
      'let total = 0\nlet i = 1\nwhile (total < batas) {\n  total += i * i\n  i++\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          // 1 → 5 → 14 → 30. Berhenti saat 30 tidak < 6? Tidak: 1<6, 5<6, 14 tidak <6.
          dengan: { batas: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['14'] },
              { tipe: 'nilai', nama: 'total', harapan: 14 },
            ],
          },
        },
        {
          // 1 → 5 → 14 → 30. 30 tidak < 20.
          dengan: { batas: 20 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['30'] },
              { tipe: 'nilai', nama: 'total', harapan: 30 },
            ],
          },
        },
        {
          // 1 sudah tidak < 1? 0 < 1 benar, jadi sekali jalan → 1.
          dengan: { batas: 1 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1'] },
              { tipe: 'nilai', nama: 'total', harapan: 1 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Syaratnya memeriksa total, bukan i: while (total < batas).',
      'Yang ditambahkan adalah i * i, dan i harus tetap dinaikkan setiap putaran.',
      'Untuk batas = 6 hasilnya 14, yaitu 1 + 4 + 9.',
    ],
    salahUmum: [
      // Lupa menaikkan i: selalu menambah 1, hasilnya berhenti di 6.
      'let total = 0\nlet i = 1\nwhile (total < batas) {\n  total += i * i\n}\nconsole.log(total)\n',
      // Memeriksa i, bukan total.
      'let total = 0\nlet i = 1\nwhile (i < batas) {\n  total += i * i\n  i++\n}\nconsole.log(total)\n',
      // Menambah i, bukan i * i.
      'let total = 0\nlet i = 1\nwhile (total < batas) {\n  total += i\n  i++\n}\nconsole.log(total)\n',
    ],
    xp: 17,
  },

  // =================================================================== tahap 5
  {
    nomor: 17,
    judul: 'Break: berhenti lebih awal',
    instruksi:
      'Variabel target sudah disiapkan. Pakai for untuk mencari angka target dari '
      + '1 sampai 10, dan hentikan perulangan dengan break begitu ketemu. Hitung '
      + 'berapa angka yang SEMPAT dilewati sebelum berhenti, simpan di dilewati.',
    penjelasan: {
      konsep:
        'Break menghentikan perulangan seketika, tanpa menunggu syaratnya selesai. Sisa putaran yang belum dijalankan tidak akan pernah dijalankan.',
      fungsi:
        'Break dipakai saat pekerjaannya sudah selesai sebelum waktunya: barang sudah ketemu, kesalahan sudah ditemukan, jawabannya sudah pasti. Tanpa break, komputer bekerja sia-sia.',
      caraPakai:
        'Tulis if (i === target) { break } di dalam perulangan. Letakkan break di dalam if, karena ia hanya ingin berhenti pada keadaan tertentu.',
      contoh: {
        keterangan: 'Kasus kunci, bukan angka:',
        kode: 'let kunci = 2\nlet dicoba = 0\nfor (let k = 1; k <= 5; k++) {\n  dicoba += 1\n  if (k === kunci) {\n    break\n  }\n}\nconsole.log(dicoba)',
        hasil: '2',
      },
      jebakan: [
        'Meletakkan break di luar if, sehingga perulangannya berhenti di putaran pertama.',
        'Lupa menghitung, sehingga tidak ada bukti di mana ia berhenti.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'target = 3 (lalu diuji juga 1 dan 6)',
      'cari `target` dari 1..10 dengan break, hitung yang dilewati di `dilewati`.',
    ),
    solusiAcuan:
      'let dilewati = 0\nfor (let i = 1; i <= 10; i++) {\n  if (i === target) {\n    break\n  }\n  dilewati += 1\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { target: 3 },
          harap: { tipe: 'nilai', nama: 'dilewati', harapan: 2 },
        },
        {
          // Target di angka pertama: tidak ada yang dilewati.
          dengan: { target: 1 },
          harap: { tipe: 'nilai', nama: 'dilewati', harapan: 0 },
        },
        {
          dengan: { target: 6 },
          harap: { tipe: 'nilai', nama: 'dilewati', harapan: 5 },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Di dalam perulangan, tambahkan if (i === target) { break }.',
      'Hitung yang dilewati SESUDAH pemeriksaan break, jadi angka targetnya tidak ikut dihitung.',
      'Untuk target = 3 hasilnya 2, yaitu angka 1 dan 2.',
    ],
    salahUmum: [
      // Tanpa break: semua 10 angkanya dihitung.
      'let dilewati = 0\nfor (let i = 1; i <= 10; i++) {\n  dilewati += 1\n}\n',
      // break di luar if: berhenti di putaran pertama.
      'let dilewati = 0\nfor (let i = 1; i <= 10; i++) {\n  break\n  dilewati += 1\n}\n',
      // Menghitung sebelum memeriksa: targetnya ikut terhitung.
      'let dilewati = 0\nfor (let i = 1; i <= 10; i++) {\n  dilewati += 1\n  if (i === target) {\n    break\n  }\n}\n',
    ],
    xp: 17,
  },
  {
    nomor: 18,
    judul: 'While true dengan break',
    instruksi:
      'Variabel target sudah disiapkan. Tulis while (true) yang menaikkan hitungan '
      + 'mulai dari 1, lalu keluar dengan break saat hitungannya TEPAT mencapai '
      + 'target. Simpan angka yang membuat perulangan berhenti di berhentiDi. '
      + 'Soal ini juga diuji dengan nilai yang BUKAN kelipatan langkahmu, jadi '
      + 'naikkan hitungannya satu per satu.',
    penjelasan: {
      konsep:
        'while (true) berarti "ulangi selamanya". Perulangan seperti ini hanya masuk akal kalau di dalamnya ada break — tanpanya, program tidak akan pernah selesai.',
      fungsi:
        'Pola ini dipakai saat syarat berhentinya baru bisa diketahui di tengah pekerjaan, mis. menunggu masukan benar, membaca sampai akhir data.',
      caraPakai:
        'Tulis while (true) { ... }. Di dalamnya, naikkan hitungan, lalu if (hitungan === target) { break }. Urutan ini penting: naikkan dulu, baru periksa.',
      contoh: {
        keterangan: 'Kasus lift, bukan angka:',
        kode: 'let tujuan = 3\nlet lantai = 0\nwhile (true) {\n  lantai += 1\n  if (lantai === tujuan) {\n    break\n  }\n}\nconsole.log(lantai)',
        hasil: '3',
      },
      jebakan: [
        'Memeriksa sebelum menaikkan, sehingga berhentinya satu lebih awal.',
        'Lupa break sama sekali — sandbox mematikan kodenya setelah 3 detik.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'target = 2 (lalu diuji juga 1, 5, dan 3)',
      'pakai while (true) + break; simpan angka yang membuat perulangan berhenti di `berhentiDi`.',
    ),
    solusiAcuan:
      'let berhentiDi = 0\nwhile (true) {\n  berhentiDi += 1\n  if (berhentiDi === target) {\n    break\n  }\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        /*
          Kondisi 3 dan 4 sengaja memakai target GANJIL. Langkah yang tidak
          sesuai (`+= 2` lalu `>=`) akan melompati 3 dan berhenti di 4,
          sedangkan solusi yang benar berhenti TEPAT di 3. Inilah yang membuat
          "berhenti karena syarat sama dengan" teruji, bukan hanya "berhenti
          karena sudah lewat".

          Catatan jujur: kode yang memeriksa SEBELUM menaikkan (dengan `===`
          maupun `>=`) tetap berakhir di angka yang sama, hanya satu putaran
          lebih awal. Pemeriksa berbasis KELUARAN tidak bisa membedakannya,
          jadi soal ini tidak mengklaim mengujinya. Yang benar-benar diuji
          adalah langkahnya dan nilai berhentinya.
        */
        { dengan: { target: 2 }, harap: { tipe: 'nilai', nama: 'berhentiDi', harapan: 2 } },
        { dengan: { target: 1 }, harap: { tipe: 'nilai', nama: 'berhentiDi', harapan: 1 } },
        { dengan: { target: 5 }, harap: { tipe: 'nilai', nama: 'berhentiDi', harapan: 5 } },
        { dengan: { target: 3 }, harap: { tipe: 'nilai', nama: 'berhentiDi', harapan: 3 } },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Bentuknya: while (true) { berhentiDi += 1; if (berhentiDi === target) { break } }',
      'Naikkan satu per satu. Kalau melompat dua, target ganjil tidak akan pernah kena.',
      'Tanpa break, kodenya akan dimatikan karena melewati batas 3 detik.',
    ],
    salahUmum: [
      // Melompat dua lalu >= : untuk target 3 berhenti di 4, bukan 3.
      'let berhentiDi = 0\nwhile (true) {\n  berhentiDi += 2\n  if (berhentiDi >= target) {\n    break\n  }\n}\n',
      // Tanpa break: batas waktu.
      'let berhentiDi = 0\nwhile (true) {\n  berhentiDi += 1\n}\n',
      // Memakai for berbatas mati: hanya benar untuk satu nilai target.
      'let berhentiDi = 0\nfor (let i = 1; i <= 2; i++) {\n  berhentiDi = i\n}\n',
      // break di luar if: berhenti di 1 untuk semua target.
      'let berhentiDi = 0\nwhile (true) {\n  berhentiDi += 1\n  break\n}\n',
    ],
    xp: 18,
  },
  {
    nomor: 19,
    judul: 'Continue: melewati satu',
    instruksi:
      'Variabel batas sudah disiapkan. Cetak angka 1 sampai batas, TETAPI lewati '
      + 'angka 3 dengan continue. Hitung berapa angka yang benar-benar tercetak di '
      + 'variabel muncul.',
    penjelasan: {
      konsep:
        'Continue tidak menghentikan perulangan. Ia hanya melewati SISA badan perulangan untuk putaran itu, lalu lanjut ke putaran berikutnya. Bedanya dengan break: break keluar, continue hanya lompat satu.',
      fungsi:
        'Continue dipakai untuk membuang kasus yang tidak perlu diproses tanpa membuat kode bercabang dalam-dalam: lewati data kosong, lewati angka yang tidak valid.',
      caraPakai:
        'Tulis if (i === 3) { continue } di dalam perulangan. Letakkan SEBELUM baris yang ingin dilewati, karena continue langsung melompat ke putaran berikutnya.',
      contoh: {
        keterangan: 'Kasus kursi, bukan angka:',
        kode: 'let baris = 4\nlet dipakai = 0\nfor (let b = 1; b <= baris; b++) {\n  if (b === 2) {\n    continue\n  }\n  dipakai += 1\n}\nconsole.log(dipakai)',
        hasil: '3',
      },
      jebakan: [
        'Meletakkan continue SETELAH penghitung, sehingga angka yang dilewati tetap terhitung.',
        'Memakai break, bukan continue — perulangannya berhenti total, bukan hanya melewati satu.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 6 (lalu diuji juga 4 dan 3)',
      'cetak 1..batas kecuali 3 (continue), hitung yang tercetak di `muncul`.',
    ),
    solusiAcuan:
      'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i === 3) {\n    continue\n  }\n  console.log(i)\n  muncul += 1\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '2', '4', '5', '6'] },
              { tipe: 'nilai', nama: 'muncul', harapan: 5 },
            ],
          },
        },
        {
          dengan: { batas: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '2', '4'] },
              { tipe: 'nilai', nama: 'muncul', harapan: 3 },
            ],
          },
        },
        {
          // Batas 3: angka 3 dilewati, jadi yang tercetak hanya 1 dan 2.
          dengan: { batas: 3 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '2'] },
              { tipe: 'nilai', nama: 'muncul', harapan: 2 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Di dalam perulangan, tulis if (i === 3) { continue } SEBELUM pencetakan.',
      'Continue melewati putaran itu saja, bukan menghentikan perulangan.',
      'Untuk batas = 6 yang tercetak: 1, 2, 4, 5, 6 — lima angka.',
    ],
    salahUmum: [
      // Memakai break: berhenti total setelah angka 3.
      'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i === 3) {\n    break\n  }\n  console.log(i)\n  muncul += 1\n}\n',
      // continue diletakkan setelah pencetakan: tidak ada yang dilewati.
      'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  console.log(i)\n  muncul += 1\n  if (i === 3) {\n    continue\n  }\n}\n',
      // Lupa menghitung.
      'let muncul = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i === 3) {\n    continue\n  }\n  console.log(i)\n}\n',
    ],
    xp: 18,
  },
  {
    nomor: 20,
    judul: 'Continue di dalam penjumlahan',
    instruksi:
      'Variabel batas sudah disiapkan. Jumlahkan 1 sampai batas, tetapi LEWATI '
      + 'angka yang habis dibagi 3 dengan continue. Simpan hasilnya di total dan '
      + 'cetak sekali.',
    penjelasan: {
      konsep:
        'Continue juga bisa dipakai untuk melewati PENAMBAHAN, bukan hanya pencetakan. Yang penting: ia diletakkan sebelum baris yang ingin dilewati.',
      fungsi:
        'Ini cara yang lebih rapi daripada membalik syaratnya dengan if bersarang. Kode terbaca sebagai "buang yang tidak perlu, lalu kerjakan sisanya".',
      caraPakai:
        'Tulis if (i % 3 === 0) { continue } sebagai baris PERTAMA di dalam perulangan, baru total += i di bawahnya. Dengan urutan ini, angka kelipatan tiga tidak pernah sampai ke penjumlahan.',
      contoh: {
        keterangan: 'Kasus taman, bukan angka:',
        kode: 'let pohon = 6\nlet disiram = 0\nfor (let p = 1; p <= pohon; p++) {\n  if (p % 4 === 0) {\n    continue\n  }\n  disiram += 1\n}\nconsole.log(disiram)',
        hasil: '5',
      },
      jebakan: [
        'Meletakkan continue setelah total += i, sehingga tidak ada yang dilewati.',
        'Memakai break sehingga penjumlahannya berhenti di angka pertama yang kelipatan tiga.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'batas = 6 (lalu diuji juga 9 dan 2)',
      'jumlahkan 1..batas kecuali kelipatan 3 (continue) di `total`, cetak sekali.',
    ),
    solusiAcuan:
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 3 === 0) {\n    continue\n  }\n  total += i\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { batas: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['12'] },
              { tipe: 'nilai', nama: 'total', harapan: 12 },
            ],
          },
        },
        {
          dengan: { batas: 9 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['27'] },
              { tipe: 'nilai', nama: 'total', harapan: 27 },
            ],
          },
        },
        {
          // Tidak ada kelipatan 3 di 1..2: semua ikut dijumlahkan.
          dengan: { batas: 2 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['3'] },
              { tipe: 'nilai', nama: 'total', harapan: 3 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 4, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Letakkan if (i % 3 === 0) { continue } SEBELUM total += i.',
      'Continue hanya melewati putaran itu; perulangannya tetap lanjut.',
      'Untuk batas = 6 hasilnya 12, yaitu 1+2+4+5 — angka 3 dan 6 dilewati.',
    ],
    salahUmum: [
      // continue setelah penambahan: tidak ada yang dilewati.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n  if (i % 3 === 0) {\n    continue\n  }\n}\nconsole.log(total)\n',
      // break, bukan continue.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  if (i % 3 === 0) {\n    break\n  }\n  total += i\n}\nconsole.log(total)\n',
      // Tanpa continue sama sekali.
      'let total = 0\nfor (let i = 1; i <= batas; i++) {\n  total += i\n}\nconsole.log(total)\n',
    ],
    xp: 18,
  },

  // =================================================================== tahap 6
  {
    nomor: 21,
    judul: 'Perulangan di dalam perulangan',
    instruksi:
      'Variabel baris dan kolom sudah disiapkan. Pakai dua for bersarang untuk '
      + 'mengunjungi setiap sel: untuk setiap baris, ulangi sebanyak kolom. Hitung '
      + 'seluruh sel yang dikunjungi di variabel jumlah.',
    penjelasan: {
      konsep:
        'Perulangan boleh berada di dalam perulangan. Yang di luar berjalan lambat, yang di dalam berjalan penuh setiap kali putaran luar berganti. Jadi jumlah totalnya adalah hasil KALI, bukan hasil tambah.',
      fungsi:
        'Perulangan bersarang dipakai untuk data dua dimensi: tabel, papan permainan, gambar, dan semua yang punya baris dan kolom.',
      caraPakai:
        'Buat dua for. Yang luar memakai penghitung i, yang dalam memakai penghitung j — namanya HARUS berbeda. Di dalam yang paling dalam, tambahkan penghitungnya: jumlah += 1.',
      contoh: {
        keterangan: 'Kasus ubin, bukan sel:',
        kode: 'let lebar = 2\nlet tinggi = 3\nlet ubin = 0\nfor (let t = 1; t <= tinggi; t++) {\n  for (let l = 1; l <= lebar; l++) {\n    ubin += 1\n  }\n}\nconsole.log(ubin)',
        hasil: '6',
      },
      jebakan: [
        'Memakai nama penghitung yang sama (i) di kedua perulangan — yang dalam menimpa yang luar dan hasilnya kacau.',
        'Menjumlahkan baris + kolom (bukan dikali), sehingga hasilnya jauh lebih kecil.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'baris = 3, kolom = 2 (lalu diuji baris 2/kolom 2 dan baris 4/kolom 1)',
      'hitung semua sel dengan dua for bersarang di `jumlah`.',
    ),
    solusiAcuan:
      'let jumlah = 0\nfor (let i = 1; i <= baris; i++) {\n  for (let j = 1; j <= kolom; j++) {\n    jumlah += 1\n  }\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { baris: 3, kolom: 2 },
          harap: { tipe: 'nilai', nama: 'jumlah', harapan: 6 },
        },
        {
          dengan: { baris: 2, kolom: 2 },
          harap: { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
        },
        {
          dengan: { baris: 4, kolom: 1 },
          harap: { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
        },
      ],
    },
    skor: { langkah: 5, bantuan: 1, konsep: 4, kebebasan: 1 },
    petunjuk: [
      'Tulis for kedua DI DALAM kurung kurawal for pertama.',
      'Kedua penghitung harus bernama berbeda, mis. i dan j.',
      'Hasilnya baris × kolom: untuk 3 dan 2 hasilnya 6.',
    ],
    salahUmum: [
      // Perulangan dalam memakai variabel putaran LUAR sebagai batas: hasilnya 1+2+3 = 6 untuk baris 3 kolom 2.
      'let jumlah = 0\nfor (let i = 1; i <= baris; i++) {\n  for (let j = 1; j <= i; j++) {\n    jumlah += 1\n  }\n}\n',
      // Dijumlah, bukan dikali.
      'let jumlah = 0\nfor (let i = 1; i <= baris; i++) {\n  jumlah += 1\n}\nfor (let j = 1; j <= kolom; j++) {\n  jumlah += 1\n}\n',
      // Hanya satu perulangan.
      'let jumlah = 0\nfor (let i = 1; i <= baris; i++) {\n  jumlah += 1\n}\n',
      // Batas mati: hanya benar untuk satu kombinasi.
      'let jumlah = 0\nfor (let i = 1; i <= 3; i++) {\n  for (let j = 1; j <= 2; j++) {\n    jumlah += 1\n  }\n}\n',
    ],
    xp: 19,
  },
  {
    nomor: 22,
    judul: 'Pola bertingkat',
    instruksi:
      'Variabel tinggi sudah disiapkan. Buat pola bertingkat: baris pertama satu '
      + 'bintang, baris kedua dua bintang, dan seterusnya sampai baris ke-tinggi. '
      + 'Setiap baris dicetak sebagai satu teks. Simpan banyak bintang terakhir di '
      + 'variabel lebar.',
    penjelasan: {
      konsep:
        'Perulangan dalam bisa bergantung pada putaran luar. Kalau batas perulangan dalam memakai penghitung luar, jumlahnya bertambah setiap baris — dan itulah yang membentuk pola bertingkat.',
      fungsi:
        'Pola seperti ini dipakai untuk membuat segitiga, piramida, dan grafik batang di terminal. Lebih penting: ia melatih cara berpikir "batas dalam mengikuti luar".',
      caraPakai:
        'For luar untuk baris, lalu di dalamnya bangun teks kosong dengan for kedua sebanyak nomor barisnya, lalu cetak teks itu sekali per baris. Untuk menggabung teks, gunakan tanda +.',
      contoh: {
        keterangan: 'Kasus tangga, bukan bintang:',
        kode: 'let anakTangga = 3\nfor (let t = 1; t <= anakTangga; t++) {\n  let teks = ""\n  for (let s = 1; s <= t; s++) {\n    teks += "="\n  }\n  console.log(teks)\n}\nconsole.log(anakTangga)',
        hasil: '=\n==\n===\n3',
      },
      jebakan: [
        'Memakai `tinggi` sebagai batas perulangan dalam, sehingga setiap baris sama panjang.',
        'Mencetak di dalam perulangan dalam, sehingga satu baris terpecah menjadi banyak baris.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'tinggi = 4 (lalu diuji juga 2)',
      'cetak pola 1, 2, ... bintang per baris; simpan baris terakhir di `lebar`.',
    ),
    solusiAcuan:
      'let lebar = 0\nfor (let i = 1; i <= tinggi; i++) {\n  let teks = ""\n  for (let j = 1; j <= i; j++) {\n    teks += "*"\n  }\n  console.log(teks)\n  lebar = i\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { tinggi: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['*', '**', '***', '****'] },
              { tipe: 'nilai', nama: 'lebar', harapan: 4 },
            ],
          },
        },
        {
          dengan: { tinggi: 2 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['*', '**'] },
              { tipe: 'nilai', nama: 'lebar', harapan: 2 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 5, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Batas perulangan DALAM harus memakai penghitung LUAR: j <= i.',
      'Bangun teksnya di dalam perulangan dalam, lalu cetak SEKALI per baris.',
      'Untuk tinggi = 4, hasilnya: *, **, ***, **** (empat baris).',
    ],
    salahUmum: [
      // Batas dalam memakai tinggi: semua baris sama panjang.
      'let lebar = 0\nfor (let i = 1; i <= tinggi; i++) {\n  let teks = ""\n  for (let j = 1; j <= tinggi; j++) {\n    teks += "*"\n  }\n  console.log(teks)\n  lebar = i\n}\n',
      // Cetak di dalam perulangan dalam: baris terpecah.
      'let lebar = 0\nfor (let i = 1; i <= tinggi; i++) {\n  for (let j = 1; j <= i; j++) {\n    console.log("*")\n  }\n  lebar = i\n}\n',
      // lebar tidak pernah diisi.
      'let lebar = 0\nfor (let i = 1; i <= tinggi; i++) {\n  let teks = ""\n  for (let j = 1; j <= i; j++) {\n    teks += "*"\n  }\n  console.log(teks)\n}\n',
    ],
    xp: 19,
  },
  {
    nomor: 23,
    judul: 'Mencari faktor',
    instruksi:
      'Variabel bilangan sudah disiapkan. Cari semua faktor bilangan itu (angka '
      + 'yang membaginya habis) dari 1 sampai bilangan, cetak satu per baris, dan '
      + 'hitung banyaknya di variabel jumlah.',
    penjelasan: {
      konsep:
        'Perulangan bisa dipakai untuk MENCARI, bukan hanya mengulang. Di sini setiap angka dicoba: kalau habis membagi, ia dicatat. Yang dicatat hanya yang lolos.',
      fungsi:
        'Pola "coba semua kemungkinan, catat yang memenuhi syarat" adalah cara paling dasar untuk mencari jawaban yang tidak bisa dihitung langsung.',
      caraPakai:
        'Ulangi i dari 1 sampai bilangan. Kalau bilangan % i === 0, maka i adalah faktor: cetak, dan tambahkan penghitung.',
      contoh: {
        keterangan: 'Kasus pot, bukan faktor:',
        kode: 'let bibit = 6\nlet pot = 0\nfor (let p = 1; p <= bibit; p++) {\n  if (bibit % p === 1) {\n    pot += 1\n  }\n}\nconsole.log(pot)',
        hasil: '0',
      },
      jebakan: [
        'Memakai bilangan % i === 1 sehingga hampir tidak ada yang lolos.',
        'Mengulang hanya sampai bilangan - 1, sehingga bilangannya sendiri tidak ikut sebagai faktor.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'bilangan = 12 (lalu diuji juga 7 dan 6)',
      'cetak semua faktor 1..bilangan, hitung banyaknya di `jumlah`.',
    ),
    solusiAcuan:
      'let jumlah = 0\nfor (let i = 1; i <= bilangan; i++) {\n  if (bilangan % i === 0) {\n    console.log(i)\n    jumlah += 1\n  }\n}\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { bilangan: 12 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '2', '3', '4', '6', '12'] },
              { tipe: 'nilai', nama: 'jumlah', harapan: 6 },
            ],
          },
        },
        {
          // Bilangan prima: faktornya hanya 1 dan dirinya sendiri.
          dengan: { bilangan: 7 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '7'] },
              { tipe: 'nilai', nama: 'jumlah', harapan: 2 },
            ],
          },
        },
        {
          dengan: { bilangan: 6 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['1', '2', '3', '6'] },
              { tipe: 'nilai', nama: 'jumlah', harapan: 4 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 5, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Ulangi i dari 1 sampai bilangan — jangan berhenti di bilangan - 1.',
      'Syaratnya bilangan % i === 0, artinya habis dibagi.',
      'Untuk 12 hasilnya 1, 2, 3, 4, 6, 12 — enam angka.',
    ],
    salahUmum: [
      // Berhenti di bilangan - 1.
      'let jumlah = 0\nfor (let i = 1; i < bilangan; i++) {\n  if (bilangan % i === 0) {\n    console.log(i)\n    jumlah += 1\n  }\n}\n',
      // Syarat keliru.
      'let jumlah = 0\nfor (let i = 1; i <= bilangan; i++) {\n  if (bilangan % i === 1) {\n    console.log(i)\n    jumlah += 1\n  }\n}\n',
      // Menghitung tanpa mencetak: console kosong.
      'let jumlah = 0\nfor (let i = 1; i <= bilangan; i++) {\n  if (bilangan % i === 0) {\n    jumlah += 1\n  }\n}\n',
    ],
    xp: 20,
  },
  {
    nomor: 24,
    judul: 'Soal cerita: loket tiket',
    instruksi:
      'Variabel penumpang sudah disiapkan. Hitung total harga tiket untuk '
      + 'penumpang bernomor 1 sampai penumpang. Aturannya: nomor kelipatan 3 '
      + 'bayar 5000, selain itu 10000. Simpan totalnya di variabel total dan cetak '
      + 'sekali.',
    penjelasan: {
      konsep:
        'Soal cerita menggabungkan semua yang sudah dipelajari: perulangan untuk mengunjungi setiap penumpang, percabangan untuk memilih harga, dan akumulasi untuk menjumlahkannya.',
      fungsi:
        'Ini bentuk pekerjaan yang sebenarnya: aturan berbeda untuk kasus berbeda, dikalikan banyak kasus, lalu dijumlahkan menjadi satu laporan.',
      caraPakai:
        'Ulangi i dari 1 sampai penumpang. Di dalamnya, if (i % 3 === 0) { total += 5000 } else { total += 10000 }. Kedua cabang menambah ke variabel yang sama, jadi totalnya tetap satu.',
      contoh: {
        keterangan: 'Kasus parkir, bukan tiket:',
        kode: 'let motor = 4\nlet biaya = 0\nfor (let m = 1; m <= motor; m++) {\n  if (m % 2 === 0) {\n    biaya += 2000\n  } else {\n    biaya += 3000\n  }\n}\nconsole.log(biaya)',
        hasil: '10000',
      },
      jebakan: [
        'Menaruh console.log(total) di dalam perulangan sehingga tercetak berkali-kali.',
        'Memakai if tanpa else sehingga penumpang yang bukan kelipatan tiga tidak dihitung sama sekali.',
      ],
    },
    kodeAwal: ingatSuntikan(
      'penumpang = 4 (lalu diuji juga 3 dan 1)',
      'jumlahkan harga tiket tiap penumpang di `total`, cetak sekali.',
    ),
    solusiAcuan:
      'let total = 0\nfor (let i = 1; i <= penumpang; i++) {\n  if (i % 3 === 0) {\n    total += 5000\n  } else {\n    total += 10000\n  }\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          dengan: { penumpang: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['35000'] },
              { tipe: 'nilai', nama: 'total', harapan: 35000 },
            ],
          },
        },
        {
          // Penumpang 3: 10000 + 10000 + 5000.
          dengan: { penumpang: 3 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['25000'] },
              { tipe: 'nilai', nama: 'total', harapan: 25000 },
            ],
          },
        },
        {
          dengan: { penumpang: 1 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['10000'] },
              { tipe: 'nilai', nama: 'total', harapan: 10000 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 6, bantuan: 1, konsep: 4, kebebasan: 2 },
    petunjuk: [
      'Di dalam perulangan, pakai if (i % 3 === 0) { total += 5000 } else { total += 10000 }.',
      'Kedua cabang menambah ke variabel total yang sama.',
      'Untuk penumpang = 4 hasilnya 35000: 10000 + 10000 + 5000 + 10000.',
    ],
    salahUmum: [
      // Tanpa else: penumpang lain tidak dihitung.
      'let total = 0\nfor (let i = 1; i <= penumpang; i++) {\n  if (i % 3 === 0) {\n    total += 5000\n  }\n}\nconsole.log(total)\n',
      // Cetak di dalam perulangan.
      'let total = 0\nfor (let i = 1; i <= penumpang; i++) {\n  if (i % 3 === 0) {\n    total += 5000\n  } else {\n    total += 10000\n  }\n  console.log(total)\n}\n',
      // Harga tertukar.
      'let total = 0\nfor (let i = 1; i <= penumpang; i++) {\n  if (i % 3 === 0) {\n    total += 10000\n  } else {\n    total += 5000\n  }\n}\nconsole.log(total)\n',
    ],
    xp: 20,
  },

  // =================================================================== ujian
  {
    nomor: 25,
    judul: 'Ujian akhir P4',
    instruksi:
      'UJIAN — tanpa petunjuk. Variabel kebun sudah disiapkan. Setiap pohon '
      + 'bernomor 1 sampai kebun menghasilkan buah. Panennya: nomor kelipatan 4 '
      + 'TIDAK dipanen (lewati dengan continue), nomor kelipatan 2 menghasilkan 3 '
      + 'buah, sisanya menghasilkan 1 buah. Jumlahkan seluruh buah yang dipanen ke '
      + 'variabel total dan cetak sekali di akhir.',
    penjelasan: {
      konsep:
        'Ini penggabungan seluruh materi P4: perulangan untuk mengunjungi setiap pohon, continue untuk melewati yang tidak dipanen, percabangan untuk memilih jumlah buah, dan akumulasi untuk menjumlahkan semuanya.',
      fungsi:
        'Bentuk soal seperti ini yang paling mirip pekerjaan nyata: beberapa aturan berlaku sekaligus, dan urutannya menentukan hasil. Melewati sebelum menghitung berbeda hasilnya dengan menghitung sebelum melewati.',
      caraPakai:
        'Periksa syarat continue PALING DULU di dalam perulangan, baru tentukan buahnya. Urutannya wajib: continue harus di atas, karena ia menghentikan putaran itu sebelum aturan lain sempat dijalankan.',
      contoh: {
        keterangan: 'Kasus gudang, bukan kebun:',
        kode: 'let rak = 5\nlet stok = 0\nfor (let r = 1; r <= rak; r++) {\n  if (r % 5 === 0) {\n    continue\n  }\n  if (r % 2 === 0) {\n    stok += 4\n  } else {\n    stok += 2\n  }\n}\nconsole.log(stok)',
        hasil: '12',
      },
      jebakan: [
        'Menaruh continue SETELAH penambahan, sehingga pohon kelipatan 4 tetap dihitung.',
        'Memakai break sehingga panennya berhenti di pohon keempat, bukan hanya melewatinya.',
      ],
    },
    kodeAwal:
      '// Variabel soal sudah disiapkan — JANGAN ditulis ulang:\n'
      + '//   kebun = 8 (lalu diuji juga 5 dan 4)\n'
      + '// Tulis perulangannya saja. Tugasmu: hitung panen di `total` dan hitung\n'
      + '// berapa petani yang membawa hasil di `petani`, lalu cetak `total` sekali.\n',
    solusiAcuan:
      'let total = 0\nlet petani = 0\nfor (let i = 1; i <= kebun; i++) {\n  if (i % 4 === 0) {\n    continue\n  }\n  petani += 1\n  if (i % 2 === 0) {\n    total += 3\n  } else {\n    total += 1\n  }\n}\nconsole.log(total)\n',
    pemeriksa: {
      tipe: 'jalan',
      jalan: [
        {
          /*
            1..8: 1→1, 2→3, 3→1, 4→lewat, 5→1, 6→3, 7→1, 8→lewat
            Jumlah = 1+3+1+1+3+1 = 10, petani = 6
          */
          dengan: { kebun: 8 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['10'] },
              { tipe: 'nilai', nama: 'total', harapan: 10 },
              { tipe: 'nilai', nama: 'petani', harapan: 6 },
            ],
          },
        },
        {
          // 1..5: 1→1, 2→3, 3→1, 4→lewat, 5→1 = 6, petani = 4
          dengan: { kebun: 5 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['6'] },
              { tipe: 'nilai', nama: 'total', harapan: 6 },
              { tipe: 'nilai', nama: 'petani', harapan: 4 },
            ],
          },
        },
        {
          // 1..4: 1→1, 2→3, 3→1, 4→lewat = 5, petani = 3
          dengan: { kebun: 4 },
          harap: {
            tipe: 'banyak',
            semua: [
              { tipe: 'console', urutan: ['5'] },
              { tipe: 'nilai', nama: 'total', harapan: 5 },
              { tipe: 'nilai', nama: 'petani', harapan: 3 },
            ],
          },
        },
      ],
    },
    skor: { langkah: 6, bantuan: 3, konsep: 4, kebebasan: 2 },
    petunjuk: [],
    salahUmum: [
      // continue setelah penambahan: pohon kelipatan 4 ikut dihitung.
      'let total = 0\nlet petani = 0\nfor (let i = 1; i <= kebun; i++) {\n  petani += 1\n  if (i % 2 === 0) {\n    total += 3\n  } else {\n    total += 1\n  }\n  if (i % 4 === 0) {\n    continue\n  }\n}\nconsole.log(total)\n',
      // break, bukan continue.
      'let total = 0\nlet petani = 0\nfor (let i = 1; i <= kebun; i++) {\n  if (i % 4 === 0) {\n    break\n  }\n  petani += 1\n  if (i % 2 === 0) {\n    total += 3\n  } else {\n    total += 1\n  }\n}\nconsole.log(total)\n',
      // Tanpa aturan kelipatan 4 sama sekali.
      'let total = 0\nlet petani = 0\nfor (let i = 1; i <= kebun; i++) {\n  petani += 1\n  if (i % 2 === 0) {\n    total += 3\n  } else {\n    total += 1\n  }\n}\nconsole.log(total)\n',
      // Aturan buah tertukar.
      'let total = 0\nlet petani = 0\nfor (let i = 1; i <= kebun; i++) {\n  if (i % 4 === 0) {\n    continue\n  }\n  petani += 1\n  if (i % 2 === 0) {\n    total += 1\n  } else {\n    total += 3\n  }\n}\nconsole.log(total)\n',
    ],
    xp: 22,
  },
]

/** Menempelkan resep adegan ke levelnya masing-masing. */
for (const l of level) {
  l.adegan = ADEGAN_P4[l.nomor]
}

export const P4: MateriKonten = {
  kode: 'P4',
  tingkatan: 1,
  urutan: 4,
  nama: 'Perulangan',
  tujuan: 'Mengulang pekerjaan dengan for, while, do while, break, dan continue.',
  /*
    NAMA TAHAP — 6 tahap, sesuai `daftar-materi.ts` (kolom "Tahap nyata").
    Dipakai peta level; jumlahnya diuji `tests/konten.test.ts`.
  */
  tahap: [
    'For pertama',
    'Batas & arah',
    'Menjumlah',
    'While & do while',
    'Break & continue',
    'Bersarang & cerita',
  ],
  level,
}

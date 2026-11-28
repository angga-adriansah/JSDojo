/**
 * Daftar 16 materi JSDojo — 8 PEMULA + 8 MID.
 *
 * Acuan: docs/desain-v4.md §3 dan §4.
 *
 * BERKAS INI SENGAJA HANYA BERISI METADATA, TANPA LEVEL.
 * Level ditulis di berkas terpisah (`content/p1-variabel.ts`, dst.) supaya:
 *   1. Rencana bisa dipakai sebagian — satu materi bisa dimainkan sebelum
 *      materi lain ditulis.
 *   2. `jumlahLevel` bisa dipakai sebagai JANJI yang diuji, bukan angka yang
 *      dihitung dari isi. Materi yang levelnya belum ditulis akan GAGAL di
 *      `tests/konten.test.ts`, bukan diam-diam dianggap selesai.
 *
 * ATURAN JUMLAH LEVEL (keputusan pemilik, desain v4 §4):
 *   Materi luas mendapat level lebih banyak — M3 dan M5 = 35, M6 = 30.
 *   Sisanya 25. Total 425.
 */

/** 1 = PEMULA, 2 = MID. Tingkatan berarti KESULITAN, bukan topik. */
type NomorTingkatan = 1 | 2

export type MateriDaftar = {
  kode: string
  tingkatan: NomorTingkatan
  urutan: number
  nama: string
  tujuan: string
  /** Janji jumlah level. Diuji terhadap isi nyata di tests/konten.test.ts. */
  jumlahLevel: number
  /** Jumlah tahap nyata di dalam materi (desain v4 §3/§4, kolom "Tahap nyata"). */
  tahap: number
}

export const DAFTAR_MATERI: readonly MateriDaftar[] = [
  // ---------------------------------------------------------------------
  // TINGKATAN 1 — PEMULA (200 level)
  // Tujuan akhir: menulis program yang menghitung, memilih, mengulang, dan
  // mengolah data sederhana.
  // ---------------------------------------------------------------------
  {
    kode: 'P1',
    tingkatan: 1,
    urutan: 1,
    nama: 'Variabel & tipe data',
    tujuan: 'Menyimpan nilai dalam variabel dan mengenali beda teks, angka, dan boolean.',
    jumlahLevel: 25,
    tahap: 8,
  },
  {
    kode: 'P2',
    tingkatan: 1,
    urutan: 2,
    nama: 'Operator',
    tujuan: 'Menghitung dengan operator aritmatika, membandingkan nilai, dan menggabung logika.',
    jumlahLevel: 25,
    tahap: 7,
  },
  {
    kode: 'P3',
    tingkatan: 1,
    urutan: 3,
    nama: 'Percabangan',
    tujuan: 'Membuat program memilih jalan sendiri dengan if, else if, else, dan switch.',
    jumlahLevel: 25,
    tahap: 7,
  },
  {
    kode: 'P4',
    tingkatan: 1,
    urutan: 4,
    nama: 'Perulangan',
    tujuan: 'Mengulang pekerjaan dengan for, while, do while, break, dan continue.',
    jumlahLevel: 25,
    tahap: 6,
  },
  {
    kode: 'P5',
    tingkatan: 1,
    urutan: 5,
    nama: 'Fungsi dasar',
    tujuan: 'Membuat fungsi, memberi parameter, dan mengembalikan nilai dengan return.',
    jumlahLevel: 25,
    tahap: 9,
  },
  {
    kode: 'P6',
    tingkatan: 1,
    urutan: 6,
    nama: 'Array dasar',
    tujuan: 'Menyimpan banyak nilai sekaligus dan mengubahnya dengan push, pop, shift, unshift.',
    jumlahLevel: 25,
    tahap: 8,
  },
  {
    kode: 'P7',
    tingkatan: 1,
    urutan: 7,
    nama: 'Object dasar',
    tujuan: 'Menyimpan data berlabel dengan object, membaca properti, dan menelusuri object bersarang.',
    jumlahLevel: 25,
    tahap: 7,
  },
  {
    kode: 'P8',
    tingkatan: 1,
    urutan: 8,
    nama: 'Ujian akhir PEMULA',
    tujuan: 'Membuktikan seluruh materi P1-P7 sudah dikuasai tanpa bantuan petunjuk.',
    jumlahLevel: 25,
    /*
      TIGA, BUKAN SATU.

      Berkas ini awalnya menulis `tahap: 1` karena P8 dikira satu blok ujian
      besar. Tetapi kelompoknya memang tiga dan isinya berbeda (dasar, wadah,
      gabungan), dan `tests/konten.test.ts` menuntut minimal tiga tahap bernama
      untuk setiap materi. Angka 1 akan membuat peta level menampilkan satu
      kelompok raksasa berisi 25 level — tidak membantu pemain melihat
      kemajuannya.
    */
    tahap: 3,
  },

  // ---------------------------------------------------------------------
  // TINGKATAN 2 — MID (225 level)
  // Tujuan akhir: membuat halaman web yang berinteraksi — menampilkan data,
  // merespons klik, mengambil data dari internet, dan menangani kegagalan.
  //
  // YANG SENGAJA TIDAK MASUK (desain v4 §4.1): closure, localStorage,
  // Map/Set, modul import/export, class, rekursi.
  // ---------------------------------------------------------------------
  {
    kode: 'M1',
    tingkatan: 2,
    urutan: 1,
    nama: 'Fungsi lanjutan & scope',
    tujuan: 'Memahami jangkauan variabel dan menulis fungsi ringkas dengan arrow function.',
    jumlahLevel: 25,
    tahap: 8,
  },
  {
    kode: 'M2',
    tingkatan: 2,
    urutan: 2,
    nama: 'Array & Object lanjutan',
    tujuan: 'Mengolah kumpulan data dengan map, filter, find, reduce, sort, dan Object.keys.',
    jumlahLevel: 25,
    tahap: 9,
  },
  {
    kode: 'M3',
    tingkatan: 2,
    urutan: 3,
    nama: 'DOM — memilih & mengubah',
    tujuan: 'Memilih elemen halaman dan mengubah teks, gaya, serta kelasnya dengan JavaScript.',
    jumlahLevel: 35,
    tahap: 10,
  },
  {
    kode: 'M4',
    tingkatan: 2,
    urutan: 4,
    nama: 'DOM — membuat & menghapus',
    tujuan: 'Membuat elemen baru, menyisipkannya ke halaman, dan menghapus yang tidak perlu.',
    jumlahLevel: 25,
    tahap: 8,
  },
  {
    kode: 'M5',
    tingkatan: 2,
    urutan: 5,
    nama: 'Event',
    tujuan: 'Merespons klik, ketikan, dan formulir — termasuk memvalidasi isian pemain.',
    jumlahLevel: 35,
    tahap: 10,
  },
  {
    kode: 'M6',
    tingkatan: 2,
    urutan: 6,
    nama: 'Async-1: Promise & await',
    tujuan: 'Menunggu pekerjaan yang butuh waktu dengan Promise, then, catch, dan await.',
    jumlahLevel: 30,
    tahap: 8,
  },
  {
    kode: 'M7',
    tingkatan: 2,
    urutan: 7,
    nama: 'Async-2: fetch, JSON, error',
    tujuan: 'Mengambil data dari internet, mengubahnya dengan JSON, dan menangani kegagalannya.',
    jumlahLevel: 25,
    tahap: 8,
  },
  {
    kode: 'M8',
    tingkatan: 2,
    urutan: 8,
    nama: 'Ujian akhir MID',
    tujuan: 'Membuktikan seluruh materi M1–M7 sudah dikuasai tanpa bantuan petunjuk.',
    jumlahLevel: 25,
    tahap: 1,
  },
] as const

/** Total level yang dijanjikan. Harus 425 — angka yang disetujui pemilik. */
export const TOTAL_LEVEL = 425

/** Mencari satu materi berdasarkan kodenya. `undefined` bila tidak ada. */
export function cariMateri(kode: string): MateriDaftar | undefined {
  return DAFTAR_MATERI.find((m) => m.kode === kode)
}

/** Semua materi pada satu tingkatan, urut menurut `urutan`. */
export function materiTingkatan(tingkatan: NomorTingkatan): MateriDaftar[] {
  return DAFTAR_MATERI.filter((m) => m.tingkatan === tingkatan).sort((a, b) => a.urutan - b.urutan)
}

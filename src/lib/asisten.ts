/**
 * NAGA KECIL SEBAGAI ASISTEN APLIKASI.
 *
 * PERMINTAAN PEMILIK:
 *   "apk web lebih interaktif dengan USER, buat maskot menjadi asisten APK
 *    web nya."
 *
 * APA YANG MEMBUAT IA ASISTEN, BUKAN HIASAN:
 *   1. Ia tahu SEDANG DI MANA pemain. Pesannya bergantung pada keadaan nyata:
 *      kode belum ditulis, kode salah, kode benar, level ujian, atau petunjuk
 *      sedang dibuka.
 *   2. Ia menjelaskan APA YANG BARU TERJADI. Kalau jawaban salah karena tipe
 *      data, ia menyebut tipe data — bukan kalimat semangat kosong.
 *   3. Ia tidak pernah menghalangi. Pesannya pendek (maksimal ~2 baris), dan
 *      selalu bisa ditutup.
 *
 * KENAPA PESAN DISUSUN DI SINI, BUKAN DI KOMPONEN:
 *   Supaya bisa diuji tanpa peramban. Kalimat asisten adalah bagian dari
 *   pengalaman belajar, jadi ia harus punya tes seperti bagian lain — bukan
 *   string acak yang tidak pernah diperiksa.
 */

/** Keadaan pemain saat ini. Menentukan apa yang dikatakan asisten. */
export type KeadaanAsisten =
  | 'menyapa'
  | 'belumDijalankan'
  | 'sedangJalan'
  | 'benar'
  | 'salah'
  | 'galat'
  | 'waktuHabis'
  | 'ujian'
  | 'petunjukDibuka'
  /** Asisten baru saja menemukan sesuatu di kode yang sedang diketik. */
  | 'meninjau'

export type KonteksAsisten = {
  keadaan: KeadaanAsisten
  /** Nomor level, untuk menyebutkan posisi pemain. */
  nomorLevel?: number
  jumlahLevel?: number
  /** Pesan kegagalan dari pemeriksa, kalau ada. */
  pesanGagal?: string
  /** Berapa petunjuk yang sudah dibuka. */
  petunjukDibuka?: number
  /** Pesan temuan dari pengawas kode, dipakai keadaan `meninjau`. */
  pesanTemuan?: string
  /**
   * Pesan galat JavaScript yang sudah diterjemahkan, dipakai keadaan `galat`.
   *
   * KENAPA ADA: kotak hasil di bawah tombol JALANKAN sudah dihapus atas
   * permintaan pemilik ("hapus saja, cukup menggunakan asisten … menggunakan
   * popup pesan balon"). Sebelumnya galat tampil di kotak itu; kalau tidak
   * diteruskan ke sini, pemain hanya melihat "ada kesalahan" tanpa tahu
   * kesalahannya apa — dan tidak bisa memperbaikinya.
   */
  pesanGalat?: string
  /**
   * Kode berjalan tanpa galat, tetapi console tidak mengeluarkan apa pun.
   *
   * KENAPA DIPISAH DARI `salah`: keduanya butuh tindakan berbeda. `salah`
   * berarti kodenya jalan tetapi jawabannya belum tepat. `tanpaKeluaran`
   * berarti tidak ada yang bisa diperiksa sama sekali.
   */
  tanpaKeluaran?: boolean
}

/**
 * Pesan asisten.
 *
 * NADA: teman yang sudah pernah salah berkali-kali. Tidak memuji berlebihan,
 * tidak menyalahkan. Setiap kalimat menyebut SATU hal yang bisa dilakukan
 * berikutnya — kalimat tanpa tindakan hanya menambah kebisingan.
 */
const PESAN: Record<KeadaanAsisten, (k: KonteksAsisten) => string> = {
  menyapa: () =>
    'Halo! Aku Naga Kecil, pemandu belajarmu. Tulis kodemu, lalu tekan JALANKAN — aku akan menunjukkan hasilnya di adegan.',

  belumDijalankan: () =>
    'Adegan di atas masih keadaan awal. Tekan JALANKAN & PERIKSA untuk melihat kodemu mengubahnya.',

  sedangJalan: () => 'Sebentar, aku sedang menjalankan kodemu…',

  benar: (k) =>
    k.nomorLevel && k.jumlahLevel && k.nomorLevel === k.jumlahLevel
      ? 'Materi ini tamat! Kamu menyelesaikan semua levelnya. Aku ikut bangga.'
      : 'Tepat sekali! Adegannya berubah sesuai kodemu. Lanjut ke level berikutnya?',

  salah: (k) => {
    /*
      TIGA KEMUNGKINAN YANG BERBEDA TINDAKANNYA.

      Sejak kotak hasil dihapus, balon ini satu-satunya tempat pemain tahu apa
      yang terjadi — jadi ia harus cukup spesifik untuk ditindaklanjuti.

      1. Kode jalan tetapi console kosong: yang salah bukan nilainya, melainkan
         belum ada yang ditampilkan. Menyuruh "baca lagi Yang diperiksa" tidak
         menolong, karena tidak ada keluaran untuk dibandingkan.
      2. Pemeriksa memberi pesan spesifik: teruskan apa adanya.
      3. Tidak ada pesan: arahkan ke panel pemeriksa.
    */
    if (k.tanpaKeluaran) {
      return 'Kodemu berjalan tanpa galat, tetapi tidak ada yang ditampilkan. Pastikan kamu memakai console.log untuk mengeluarkan hasilnya.'
    }
    return k.pesanGagal
      ? `Belum tepat. ${k.pesanGagal}`
      : 'Belum tepat. Baca lagi "Yang diperiksa" di atas, lalu bandingkan dengan kodemu.'
  },

  galat: (k) =>
    /*
      Pesan galat yang sudah diterjemahkan DITERUSKAN, bukan diganti kalimat
      umum. Pemilik menghapus kotak hasil; kalau di sini hanya ada "ada
      kesalahan", satu-satunya keterangan tentang kesalahannya ikut hilang.
    */
    k.pesanGalat
      ? `Kodemu berhenti karena kesalahan: ${k.pesanGalat}`
      : 'Kodemu berhenti karena ada kesalahan. Periksa tanda kurung dan tanda kutipnya dulu.',

  waktuHabis: () =>
    'Kodemu berjalan terlalu lama dan kuhentikan supaya halamanmu tidak membeku. Coba periksa perulanganmu: apakah ada yang tidak pernah berhenti?',

  ujian: () =>
    'Ini level ujian — tidak ada petunjuk dari siapa pun, termasuk aku. Percaya diri saja, kamu sudah lewati 24 level sebelumnya.',

  petunjukDibuka: (k) =>
    k.petunjukDibuka && k.petunjukDibuka > 1
      ? 'Petunjuk dibuka karena kamu memang butuh. Tidak apa-apa — yang penting kamu paham kenapa jawabannya begitu.'
      : 'Petunjuk dibuka. Baca, lalu tutup dan coba tulis sendiri tanpa melihatnya.',

  // Pesan ini datang dari `pengawas-kode.ts` — asisten membaca kode sambil
  // pemain mengetik. Kalimatnya sudah disusun di sana (menyebut hal yang
  // konkret), jadi di sini hanya diteruskan.
  meninjau: (k) => k.pesanTemuan ?? 'Aku sedang membaca kodemu…',
}

/**
 * Menyusun pesan asisten untuk keadaan tertentu.
 *
 * ATURAN: pesan tidak pernah kosong. Maskot yang diam terlihat seperti gambar
 * rusak, dan pemain kehilangan satu-satunya pemandu di layar.
 */
export function pesanAsisten(konteks: KonteksAsisten): string {
  const penyusun = PESAN[konteks.keadaan] ?? PESAN.menyapa
  const teks = penyusun(konteks).trim()
  return teks.length > 0 ? teks : PESAN.menyapa(konteks)
}

/**
 * Menentukan keadaan asisten dari apa yang terjadi pada level.
 *
 * Dipisahkan dari komponen supaya urutan prioritasnya bisa diuji. Urutan ini
 * penting: kalau galat DAN waktu habis terjadi bersamaan, waktu habis yang
 * lebih menjelaskan, jadi ia diperiksa lebih dulu.
 */
export function keadaanDariHasil(hasil: {
  galat?: string | null
  lulus?: boolean
  sedangJalan?: boolean
  sudahDijalankan?: boolean
  adalahUjian?: boolean
}): KeadaanAsisten {
  if (hasil.sedangJalan) return 'sedangJalan'
  if (hasil.galat) {
    return /waktu habis/i.test(hasil.galat) ? 'waktuHabis' : 'galat'
  }
  if (hasil.lulus === true) return 'benar'
  if (hasil.lulus === false) return 'salah'
  if (hasil.adalahUjian) return 'ujian'
  if (hasil.sudahDijalankan) return 'belumDijalankan'
  return 'menyapa'
}

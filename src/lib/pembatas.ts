/**
 * PEMBATAS LAJU — untuk Server Action yang bisa dipanggil berulang.
 *
 * =====================================================================
 * MASALAH YANG DITUTUP
 * =====================================================================
 *
 * `simpanProgresLevel` dan `unggahProgresPeramban` adalah Server Action
 * (`'use server'`). Artinya keduanya bisa dipanggil siapa pun yang punya sesi,
 * berulang kali, secepat jaringan mengizinkan.
 *
 * Pagar yang SUDAH ada dan bagus:
 *   - `unggahProgresPeramban` memvalidasi `^[PM]\d+$` dan `nomor <= 99`,
 *   - daftar dibatasi `.slice(0, 400)`,
 *   - XP dihitung ulang dari jumlah baris, bukan ditambah.
 *
 * Yang BELUM ada: batas JUMLAH PANGGILAN. Satu skrip bisa memanggil 400 level
 * ratusan kali per menit. Tidak merusak data, tetapi menghabiskan kuota Neon
 * gratis — dan Neon gratis menjeda database saat kuotanya habis, sehingga
 * SEMUA pemain kehilangan progres sampai bulan berikutnya.
 *
 * =====================================================================
 * KENAPA PER-PENGGUNA, BUKAN PER-IP
 * =====================================================================
 *
 * Di Vercel, `x-forwarded-for` diisi oleh Vercel dan bisa dipercaya. Tetapi
 * banyak pemain bisa berbagi satu IP (sekolah, kantor, jaringan seluler).
 * Membatasi per-IP akan menghukum pemain yang tidak bersalah.
 *
 * Yang dimiliki setiap pemain dan tidak bisa dipalsukan adalah `userId` dari
 * sesi. Itulah kuncinya.
 *
 * =====================================================================
 * BATASAN YANG DITERIMA DENGAN SADAR
 * =====================================================================
 *
 * Penyimpanan ada di memori proses. Di Vercel, setiap instans fungsi punya
 * memori sendiri, dan instans bisa dimatikan kapan saja. Jadi ini BUKAN pagar
 * yang tidak bisa ditembus — ini pagar yang membuat penyalahgunaan menjadi
 * lambat dan mahal, bukan mustahil.
 *
 * Batas yang benar-benar kuat butuh penyimpanan bersama (Redis/Upstash), dan
 * itu layanan berbayar yang tidak sepadan untuk aplikasi belajar gratis.
 * Yang penting: pagar ini murah, tidak pernah salah menolak pemain yang wajar,
 * dan menaikkan biaya penyalahgunaan dari "gratis" menjadi "lambat".
 */

/** Satu jendela waktu dan batasnya. */
export type AturanBatas = {
  /** Nama aturan — muncul di pesan galat dan di tes. */
  nama: string
  /** Jendela waktu dalam milidetik. */
  jendelaMs: number
  /** Berapa kali boleh dipanggil di dalam jendela itu. */
  maks: number
}

/**
 * Aturan untuk aksi progres.
 *
 * ANGKA INI DIPILIH DARI PERILAKU PEMAIN SUNGGUHAN, bukan dari rasa aman:
 *
 *   - Satu level diselesaikan dalam ±30–120 detik. Bahkan pemain yang
 *     mengulang cepat tidak akan menyelesaikan 30 level dalam satu menit.
 *   - `unggahProgresPeramban` dipanggil SEKALI setelah login. Batas 10 per
 *     menit memberi ruang untuk muat ulang halaman berkali-kali.
 *
 * Kalau angka ini terlalu ketat, pemain sah akan melihat "terlalu sering" dan
 * itu jauh lebih merugikan daripada penyalahgunaan yang melambat.
 */
export const BATAS_PROGRES: AturanBatas = {
  nama: 'simpan progres',
  jendelaMs: 60_000,
  maks: 30,
}

export const BATAS_UNGGAH: AturanBatas = {
  nama: 'unggah progres peramban',
  jendelaMs: 60_000,
  maks: 10,
}

export type HasilBatas = {
  boleh: boolean
  /** Sisa waktu tunggu dalam detik. 0 bila boleh. */
  tungguDetik: number
}

/**
 * Pembuat pembatas. Dibuat sebagai fungsi pabrik supaya tes bisa memakai
 * penyimpanan bersih tanpa menyentuh yang dipakai aplikasi.
 */
export function buatPembatas(sekarang: () => number = () => Date.now()) {
  /** kunci -> daftar waktu panggilan (milidetik), terlama di depan. */
  const catatan = new Map<string, number[]>()

  /*
   * Pembersihan berkala. Tanpa ini, `catatan` tumbuh selama proses hidup:
   * satu kunci per pemain, dan setiap pemain baru menambah satu. Untuk
   * ribuan pemain itu masih kecil, tetapi tidak ada alasan membiarkannya
   * tumbuh tanpa batas.
   *
   * Dijalankan malas (saat memeriksa), bukan dengan `setInterval`: timer di
   * fungsi serverless tidak bisa diandalkan dan bisa membuat proses tidak
   * pernah tidur.
   */
  let pembersihanTerakhir = 0
  const JEDA_BERSIH_MS = 5 * 60_000

  const bersihkan = (waktuSekarang: number) => {
    if (waktuSekarang - pembersihanTerakhir < JEDA_BERSIH_MS) return
    pembersihanTerakhir = waktuSekarang
    for (const [kunci, waktu] of catatan) {
      /* Buang kunci yang seluruh catatannya sudah kedaluwarsa. */
      const masihRelevan = waktu.filter((t) => waktuSekarang - t < JEDA_BERSIH_MS)
      if (masihRelevan.length === 0) catatan.delete(kunci)
      else catatan.set(kunci, masihRelevan)
    }
  }

  return {
    /**
     * Memeriksa dan MENCATAT satu panggilan.
     *
     * `periksa` dan `catat` sengaja satu fungsi: kalau dipisah, ada pemanggil
     * yang lupa memanggil `catat` dan pembatasnya tidak pernah menghitung
     * apa pun — bug yang tidak akan pernah terlihat di tes.
     */
    periksa(kunci: string, aturan: AturanBatas): HasilBatas {
      const sekarangMs = sekarang()
      bersihkan(sekarangMs)

      const kunciPenuh = `${aturan.nama}:${kunci}`
      const waktu = catatan.get(kunciPenuh) ?? []

      /* Buang catatan di luar jendela — hitungan mundur, bukan penghitung. */
      const dalamJendela = waktu.filter((t) => sekarangMs - t < aturan.jendelaMs)

      if (dalamJendela.length >= aturan.maks) {
        /*
         * Yang ditunggu adalah sampai catatan TERTUA keluar dari jendela,
         * bukan sampai jendela berikutnya mulai. Dengan begitu pemain yang
         * menunggu sesuai pesan benar-benar bisa mencoba lagi.
         */
        const tertua = dalamJendela[0] ?? sekarangMs
        const sisaMs = aturan.jendelaMs - (sekarangMs - tertua)
        catatan.set(kunciPenuh, dalamJendela)
        return { boleh: false, tungguDetik: Math.max(1, Math.ceil(sisaMs / 1000)) }
      }

      dalamJendela.push(sekarangMs)
      catatan.set(kunciPenuh, dalamJendela)
      return { boleh: true, tungguDetik: 0 }
    },

    /** Untuk tes: mengosongkan seluruh catatan. */
    kosongkan() {
      catatan.clear()
      pembersihanTerakhir = 0
    },
  }
}

/**
 * Pembatas yang dipakai aplikasi.
 *
 * Satu instans per proses, disimpan di `globalThis` supaya tidak dibuat ulang
 * setiap kali modul dievaluasi (Next.js kadang mengevaluasi ulang modul saat
 * hot reload, dan pembatas yang dibuat ulang tidak membatasi apa pun).
 */
const globalPembatas = globalThis as unknown as {
  pembatasLaju: ReturnType<typeof buatPembatas> | undefined
}

export const pembatasLaju: ReturnType<typeof buatPembatas> =
  globalPembatas.pembatasLaju ?? buatPembatas()

if (!globalPembatas.pembatasLaju) globalPembatas.pembatasLaju = pembatasLaju

/** Pesan untuk pemain — bahasa manusia, bukan kode galat. */
export function pesanTerlaluSering(aturan: AturanBatas, tungguDetik: number): string {
  return `Terlalu sering. Coba lagi dalam ${tungguDetik} detik.`
}

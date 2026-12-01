/**
 * ATURAN AKSES LEVEL — SATU TEMPAT.
 *
 * =====================================================================
 * KEPUTUSAN YANG DIKUNCI DI SINI
 * =====================================================================
 *
 * Pemilik sudah memutuskan: **tidak ada lompat level** (D1). Tetapi keputusan
 * itu tadinya hanya tertulis sebagai KOMENTAR di `PetaLevel.tsx`:
 *
 *   "LEVEL TERKUNCI TETAP BISA DIKLIK. Keputusan pemilik: tidak ada lompat
 *    level (D1) — tetapi itu berarti pemain baru hanya bisa menekan Level 1,
 *    dan peta terasa mati. Jadi level terkunci tetap ditautkan…"
 *
 * Komentar tidak bisa ditegakkan kode. Siapa pun yang kelak menambahkan tombol
 * baru, atau menulis ulang peta, akan menebak-nebak sendiri: apakah level 17
 * boleh dibuka langsung? Kalau tebakannya beda, pemain bisa melompat ke ujian
 * materi tanpa pernah belajar satu level pun — dan itu bukan sekadar tampilan,
 * karena XP dan grafik progres di `/profil` menjadi tidak berarti.
 *
 * =====================================================================
 * BENTUK ATURANNYA
 * =====================================================================
 *
 * Level TERBUKA bila nomornya 1, ATAU level sebelumnya sudah selesai.
 * Level 1 selalu terbuka: pemain baru tidak punya progres apa pun, dan kalau
 * tidak ada pintu masuk, tidak ada yang bisa dimainkan.
 *
 * =====================================================================
 * KENAPA HANYA MENGURUT NOMOR, BUKAN MENGURUT TANGGAL
 * =====================================================================
 *
 * `sudahSelesai` hanya menjawab "punya catatan atau tidak". Pemain yang
 * mengulang level 1 sesudah level 4 tidak menjadi "belum menyelesaikan level 2".
 * Membandingkan waktu penyelesaian akan membuat pengulangan level lama justru
 * MENCABUT akses level sesudahnya — perilaku yang akan dilaporkan sebagai bug.
 */

/** Bentuk minimal progres yang dibutuhkan aturan ini. Sengaja sempit, supaya
 *  bisa diuji tanpa `localStorage` dan tanpa database. */
export type ProgresUntukAkses = {
  /** Nomor level yang sudah selesai, untuk satu materi. Boleh berurutan apa pun. */
  selesai: readonly number[]
}

/**
 * Apakah level ke-`nomor` boleh dibuka.
 *
 * @param nomor nomor level yang ditanyakan (mulai dari 1)
 * @param progres nomor-nomor level yang sudah selesai pada materi yang sama
 */
export function levelTerbuka(nomor: number, progres: ProgresUntukAkses): boolean {
  if (!Number.isFinite(nomor) || nomor < 1) return false
  if (nomor === 1) return true

  /*
    ======================================================================
    LEVEL YANG SUDAH SELESAI SELALU TERBUKA — DIPERIKSA LEBIH DULU
    ======================================================================

    BUG YANG DIPERBAIKI DI SINI (dilaporkan pemilik):
    "bug level terkunci padahal sudah diselesaikan".

    Versi sebelumnya langsung bertanya "apakah level SEBELUMNYA selesai":

        if (nomor === 1) return true
        return progres.selesai.includes(nomor - 1)   // SALAH

    Untuk pemain yang menyelesaikan level berurutan hasilnya sama saja, jadi
    cacat ini tidak pernah terlihat di pengembangan. Baru muncul ketika data
    punya celah: level 3 tercatat selesai tetapi level 2 tidak. Saat itu level
    3 — yang SUDAH dia lulus — dilaporkan terkunci, dan ia dipaksa menyelesaikan
    level 2 dulu.

    Celah seperti itu bukan kemungkinan teoretis. Ia muncul dari progres yang
    dimuat dari akun (isi database bisa tidak lengkap), dari data versi lama,
    atau dari penyimpanan yang terputus di tengah jalan.

    MAKNA ATURAN D1 YANG BENAR: "tidak ada lompat level" berarti level BARU
    hanya terbuka setelah level sebelumnya selesai. Ia TIDAK berarti level
    yang sudah lulus boleh dicabut kembali. Menyelesaikan sebuah level tidak
    boleh menjadi alasan level itu sendiri tidak bisa dibuka.

    Baris di bawah TIDAK membuka lompatan: level 4 hanya terbuka bila 3
    selesai, atau bila 4 sendiri sudah selesai (untuk diulang).
  */
  if (progres.selesai.includes(nomor)) return true

  return progres.selesai.includes(nomor - 1)
}

/**
 * Nomor level tertinggi yang boleh dibuka pada sebuah materi.
 *
 * KENAPA PERLU, PADAHAL `levelTerbuka` SUDAH ADA: ada dua pertanyaan berbeda di
 * aplikasi ini.
 *   - "Boleh buka level 7?"        → `levelTerbuka(7, …)`
 *   - "Sampai level berapa aku?"   → `levelTerbukaMaksimal(…)`
 *
 * Yang kedua dipakai `PetaLevel` untuk menandai batas dan dipakai halaman level
 * untuk memutuskan level mana yang tetap bisa diklik. Menjawabnya dengan
 * memanggil `levelTerbuka` berulang-ulang dari 1 sampai 25 akan berhenti di
 * celah pertama — padahal pemain bisa saja menyelesaikan level 1..5 dan 8
 * (lewat data lama), dan level 8 itu tetap boleh dibuka.
 */
export function levelTerbukaMaksimal(progres: ProgresUntukAkses, jumlahLevel: number): number {
  let tertinggi = 1
  // Naik selama level berikutnya berurutan sudah selesai — itulah batasnya.
  while (tertinggi < jumlahLevel && progres.selesai.includes(tertinggi)) {
    tertinggi += 1
  }
  return Math.min(tertinggi, jumlahLevel)
}

/**
 * Pesan singkat untuk pemain yang mencoba membuka level terkunci.
 *
 * KENAPA DISEBUTKAN LEVEL MANA YANG HARUS DISELESAIKAN: "level ini terkunci"
 * saja membuat pemain menebak apakah aplikasinya rusak. Menyebut nomor yang
 * harus diselesaikan memberi satu langkah berikutnya yang jelas.
 */
export function pesanTerkunci(nomor: number): string {
  return `Selesaikan Level ${nomor - 1} dulu, ya. Level ${nomor} terbuka sesudahnya.`
}

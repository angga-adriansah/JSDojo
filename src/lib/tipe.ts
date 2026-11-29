/**
 * Tipe data konten & penilaian JSDojo — satu sumber kebenaran.
 *
 * Acuan: docs/desain-v4.md §5 (struktur level), §6 (skor 4 sumbu),
 * §7.3 (model data), §8 (pagar kualitas).
 *
 * ATURAN YANG DIJAGA BERKAS INI:
 *   1. `Pemeriksa` adalah DATA, bukan kode. Ia disimpan sebagai Json di
 *      database dan dikirim apa adanya ke browser. Tidak pernah dieksekusi di
 *      server, jadi tidak bisa menyelundupkan kode berbahaya.
 *   2. Hanya ada DUA tingkatan — PEMULA (1) dan MID (2). Tingkatan berarti
 *      KESULITAN, bukan topik. Ini keputusan pemilik dan pernah salah dibaca
 *      dua kali (v2 dan v3 desain), jadi dikunci di sini dan diuji.
 *   3. Skor punya 4 sumbu, masing-masing 0..3, jadi maksimum 12. Pagar
 *      kualitas menuntut skor NAIK MONOTON dalam satu materi.
 */

// ---------------------------------------------------------------------------
// Pemeriksa — cara memutuskan jawaban pemain benar atau tidak
// ---------------------------------------------------------------------------

/**
 * Cara memeriksa jawaban. Tiga bentuk, sesuai desain v4 §7.3.
 *
 * `console` — bandingkan keluaran `console.log`. `urutan` berisi nilai yang
 *   diharapkan, terurut. Dipakai untuk soal "tampilkan hasil".
 *
 * `nilai` — bandingkan isi satu variabel.
 *
 * `dom` — bandingkan HTML hasil. Dipakai materi DOM (M3, M4).
 *
 * Definisi aslinya di `src/lib/periksa.ts` karena di sanalah ia dipakai.
 * Diekspor ulang di sini supaya konten dan skema hanya perlu satu impor.
 */
export type { Pemeriksa } from './periksa'

/** Keempat sumbu kesulitan. Masing-masing 0..3 (desain v4 §6.2). */
export type Skor = {
  /** Jumlah langkah penyelesaian: 1 → 0, 2-3 → 1, 4-5 → 2, 6+ → 3 */
  langkah: number
  /** Bantuan yang tersedia: hampir lengkap → 0, setengah → 1, komentar → 2, kosong → 3 */
  bantuan: number
  /** Konsep yang digabung: 1 → 0, 2 → 1, 3 → 2, 4+ → 3 */
  konsep: number
  /** Kebebasan cara: 1 cara → 0, 2-3 cara → 1, banyak cara → 2, hasil akhir saja → 3 */
  kebebasan: number
}

// ---------------------------------------------------------------------------
// Konten
// ---------------------------------------------------------------------------

/**
 * PENJELASAN MATERI — diajarkan SEBELUM pemain mengerjakan soal.
 *
 * PERMINTAAN PEMILIK:
 *   "di setiap materi yang dipelajari harus ada penjelasan mengenai materinya,
 *    seperti fungsi variabel, cara penggunaannya, contoh menulisnya, tetapi
 *    pada soal yang diselesaikan harus beda case."
 *
 * KENAPA DIPISAH DARI `instruksi`:
 *   `instruksi` adalah PERINTAH untuk satu soal ("buat variabel bernama umur").
 *   `penjelasan` adalah ILMU-nya ("variabel itu wadah bernilai; let membuatnya").
 *   Menyatukan keduanya membuat instruksi jadi dinding teks yang dilewati
 *   pemain, dan konsepnya tidak pernah benar-benar diajarkan.
 *
 * KENAPA `contoh` HARUS BEDA KASUS DARI SOAL (bukan sekadar hiasan):
 *   Kalau contohnya persis soal, pemain hanya menyalin — tidak ada yang diuji.
 *   Jadi `contoh` sengaja memakai variabel & nilai LAIN, dan ada
 *   `contohBeda` yang menjelaskan kenapa contoh itu beda dari tugasnya.
 *   Pagar `tests/penjelasan.test.ts` menolak contoh yang terlalu mirip soal.
 */
export type PenjelasanMateri = {
  /** Apa itu konsepnya, dalam satu-dua kalimat bahasa manusia. */
  konsep: string
  /** Untuk apa konsep ini dipakai — alasannya, bukan definisinya. */
  fungsi: string
  /** Bagaimana menulisnya, langkah demi langkah. */
  caraPakai: string
  /** Contoh kode yang SUDAH JADI, dengan kasus berbeda dari soal. */
  contoh: {
    /** Satu kalimat: contoh ini sedang menunjukkan apa. */
    keterangan: string
    /**
     * Kode contoh. Ditampilkan sebagai blok kode — TIDAK dijalankan, jadi
     * tidak bisa dipakai menyelundupkan apa pun.
     */
    kode: string
    /** Hasil yang keluar bila contoh ini dijalankan. */
    hasil: string
  }
  /**
   * Kesalahan yang paling sering terjadi untuk konsep ini, beserta kenapa
   * salah. Ditampilkan sebagai daftar pendek — bukan ceramah.
   */
  jebakan?: string[]
}

/** Satu level. Bentuknya sama persis dengan model `Level` di Prisma. */
export type LevelKonten = {
  /** 1..25 (M3/M5 = 35, M6 = 30) */
  nomor: number
  judul: string
  instruksi: string
  /**
   * Penjelasan konsep materi sebelum pemain mengerjakan.
   *
   * OPSIONAL DI TIPE, WAJIB DI PRAKTIK untuk semua level yang mengajarkan
   * konsep baru — dijaga `tests/penjelasan.test.ts`. Kalau kosong, panel
   * penjelasan tidak digambar sama sekali (bukan panel kosong), sehingga
   * level yang belum ditulisi penjelasan tetap bisa dimainkan.
   */
  penjelasan?: PenjelasanMateri
  kodeAwal: string
  /**
   * Solusi yang WAJIB lulus pemeriksanya sendiri. Ini pagar kualitas §8 tes 1:
   * kalau solusi acuan gagal, yang salah pemeriksanya, bukan pemainnya.
   */
  solusiAcuan: string
  pemeriksa: import('./periksa').Pemeriksa
  skor: Skor
  /**
   * Tepat 3 petunjuk untuk level biasa. Level ujian (terakhir) boleh array
   * kosong — di aplikasi petunjuk tidak ditampilkan untuk level ujian.
   */
  petunjuk: string[]
  /**
   * Jawaban keliru yang WAJAR ditulis pemain. Semuanya harus GAGAL di
   * pemeriksa (pagar §8 tes 2: pemeriksa tidak boleh terlalu longgar).
   */
  salahUmum: string[]
  /** XP yang didapat saat level selesai. */
  xp?: number
  /**
   * ADEGAN MAKHLUK HIDUP yang dikendalikan kode pemain.
   *
   * Pemilik meminta setiap level punya objek nyata, bukan sekadar teks:
   * "contoh variabel: buat object apel ini jadi 6". Kalau `adegan` kosong,
   * level tampil sebagai soal teks biasa — dan itu hanya boleh untuk level
   * yang memang tidak punya objek (mis. mengubah gaya tulisan judul).
   */
  adegan?: import('./adegan').ResepAdegan
  /**
   * PANGGUNG DOM — HTML awal yang DILIHAT dan DIMANIPULASI pemain.
   *
   * ==================================================================
   * PERMINTAAN PEMILIK
   * ==================================================================
   *
   *   "jika dom USER pasti butuh html dan element yang mau di manipulasi kan,
   *    khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa
   *    yang harus dimanipulasinya."
   *
   * Materi DOM (M3–M5) tidak bisa diajarkan dengan soal teks: pemain harus
   * MELIHAT halaman, tahu elemen apa saja yang ada beserta `id`/`class`-nya,
   * lalu memilihnya. Tanpa ini, `document.querySelector` hanya kata tanpa
   * rujukan — pemain menebak nama elemen dan tidak pernah tahu hasilnya.
   *
   * KENAPA DIISI PER LEVEL, BUKAN SATU DOKUMEN BERSAMA:
   *   Tiap level mengajarkan hal berbeda, dan halaman yang SAMA di semua level
   *   membuat 95 level terasa templat. Level M3-1 memakai halaman toko buah,
   *   M4-1 memakai daftar belanja, M5-1 memakai panel saklar lampu. Yang sama
   *   hanyalah CARA memeriksanya.
   *
   * KENAPA `html` DIBATASI (lihat `src/lib/panggung-dom.ts`):
   *   HTML ini diurai oleh shim DOM kita sendiri di dalam worker sandbox, bukan
   *   oleh peramban. Hanya tag/atribut yang didukung shim yang boleh dipakai —
   *   dijaga `tests/panggung-dom.test.ts`.
   */
  panggung?: PanggungDom
}

/**
 * Satu halaman latihan DOM: HTML awal + keterangan elemennya.
 *
 * `elemen` WAJIB diisi: itulah bagian yang membuat pemain tahu apa yang bisa
 * dipilih. Ia ditampilkan sebagai panel "Elemen di halaman" di atas editor,
 * lengkap dengan `id`, `class`, dan selektor siap pakai.
 */
export type PanggungDom = {
  /**
   * HTML isi `<body>`. Tidak boleh memuat `<script>`, `<style>`, atau
   * `onclick=`: shim tidak menjalankannya, dan mengizinkannya hanya mengundang
   * kode yang berjalan di sini tetapi gagal di peramban sungguhan.
   */
  html: string
  /**
   * Daftar elemen penting beserta kegunaannya. Ditampilkan ke pemain supaya
   * ia tahu apa yang harus dimanipulasi — bukan menebak dari nama tag.
   */
  elemen: ElemenPanggung[]
  /**
   * Kejadian yang DIPICU soal setelah kode pemain selesai berjalan.
   *
   * Materi Event (M5) tidak bisa diuji tanpa ada yang menekan tombolnya. Sandbox
   * tidak bisa menunggu klik sungguhan (kode pemain berjalan lalu selesai dalam
   * satu putaran), jadi soal menyebutkan kejadian apa yang dipicu — dan pemain
   * melihatnya tertulis di instruksi, bukan disembunyikan.
   */
  picu?: { selektor: string; jenis: string }[]
  /**
   * Berapa lama WAKTU MAYA dimajukan setelah kode pemain selesai.
   *
   * Hanya untuk level yang memakai `setTimeout` (materi async M6).
   *
   * KENAPA ADA: `setTimeout` di sandbox adalah TIMER MAYA — ia hanya mencatat
   * tugas pada waktu maya dan tidak berjalan sendiri. Tanpa sesuatu yang
   * memajukan waktu, tugas itu tidak pernah dijalankan, dan level yang
   * memakai `setTimeout` menjadi MUSTAHIL diselesaikan.
   *
   * KENAPA MAYA, BUKAN NYATA: PERIKSA harus di bawah 50 ms dan hasilnya harus
   * sama setiap kali. Timer nyata membuat keduanya mustahil.
   *
   * level yang TIDAK memakai `setTimeout` tidak perlu mengisi ini. Gerbang
   * `tests/` memeriksa bahwa level yang memakai `setTimeout` punya `tunggu` —
   * kalau tidak, itu kesalahan soal, bukan kesalahan pemain.
   */
  tunggu?: number
  /**
   * Daftar alamat yang bisa dihubungi `fetch` di soal ini (materi M7).
   *
   * ==================================================================
   * KENAPA ALAMATNYA DITULIS DI SOAL, BUKAN DIKIRIM KE INTERNET
   * ==================================================================
   *
   * Keputusan lengkap: `docs/_keputusan-m7-fetch.md`.
   *
   * Sandbox tidak memberi akses jaringan — dan itu harus dipertahankan: PERIKSA
   * wajib di bawah 50 ms dengan hasil yang sama setiap kali, dan kode pemain
   * datang dari kolom editor. `fetch` sungguhan sudah terukur sebagai cacat
   * keamanan (`docs/_temuan-sandbox-global.md`).
   *
   * Mengisi kunci ini memasang `fetch` TIRUAN (`src/lib/fetch-tiruan.ts`) yang
   * bentuknya sama dengan aslinya, termasuk dua perilaku yang paling sering
   * disalahpahami:
   *
   *   1. status >= 400 TIDAK menolak (hanya `ok` menjadi false);
   *   2. `.json()` MELEMPAR bila badannya bukan JSON.
   *
   * Alamat yang TIDAK ada di sini akan MENOLAK, dan itu memang dipakai soal
   * untuk mengajarkan penanganan kegagalan jaringan.
   */
  server?: Record<string, { status: number; isi: unknown; bukanJson?: string }>
}

/** Satu elemen yang ditampilkan di panel "Elemen di halaman". */
export type ElemenPanggung = {
  /** Selektor siap pakai, mis. `#judul` atau `.item`. */
  selektor: string
  /** Apa elemen ini di halaman, dalam bahasa manusia. */
  keterangan: string
  /** Jumlah elemen yang cocok — `> 1` berarti hasilnya kumpulan. */
  jumlah?: number
}

/** Satu materi: 8 per tingkatan, berisi 25–35 level. */
export type MateriKonten = {
  /** "P1", "M3" — unik di seluruh aplikasi */
  kode: string
  /** 1 = PEMULA, 2 = MID */
  tingkatan: 1 | 2
  /** 1..8 dalam satu tingkatan */
  urutan: number
  nama: string
  tujuan: string
  /** Nama tahap di dalam materi, dipakai peta level. */
  tahap: string[]
  level: LevelKonten[]
}

// ---------------------------------------------------------------------------
// Tingkatan
// ---------------------------------------------------------------------------

export type NamaTingkatan = 'pemula' | 'mid'

export type DeskripsiTingkatan = {
  nomor: 1 | 2
  nama: 'PEMULA' | 'MID'
  /** Huruf awal kode materi: PEMULA memakai "P", MID memakai "M". */
  awalanKode: 'P' | 'M'
  jumlahMateri: 8
  ringkas: string
}

/**
 * Dua tingkatan, tidak lebih.
 *
 * KENAPA DIKUNCI SEBAGAI KONSTANTA: desain v1, v2, dan v3 masing-masing
 * memakai 8, 25, dan 18 tingkatan karena "tingkatan" disalahartikan sebagai
 * topik. Pemilik sudah menegaskan: tingkatan = KESULITAN, dan hanya ada dua.
 * Konstanta ini mencegah angka itu muncul lagi di kode mana pun.
 */
export const TINGKATAN: readonly DeskripsiTingkatan[] = [
  {
    nomor: 1,
    nama: 'PEMULA',
    awalanKode: 'P',
    jumlahMateri: 8,
    ringkas: 'JavaScript dasar: menghitung, memilih, mengulang, dan mengolah data.',
  },
  {
    nomor: 2,
    nama: 'MID',
    awalanKode: 'M',
    jumlahMateri: 8,
    ringkas: 'Membuat halaman yang berinteraksi: DOM, event, dan data dari internet.',
  },
] as const

/**
 * Menerjemahkan nomor tingkatan menjadi nama.
 *
 * Sengaja MELEMPAR galat untuk nomor di luar 1..2, bukan diam-diam
 * mengembalikan 'pemula'. Kesalahan yang diam adalah kesalahan yang paling
 * mahal: level MID bisa tampil sebagai PEMULA tanpa ada yang sadar.
 */
export function tipeTingkatan(nomor: number): NamaTingkatan {
  if (nomor === 1) return 'pemula'
  if (nomor === 2) return 'mid'
  throw new Error(`Tingkatan tidak dikenal: ${nomor}. Hanya ada 1 (PEMULA) dan 2 (MID).`)
}

// ---------------------------------------------------------------------------
// Perhitungan
// ---------------------------------------------------------------------------

/** Jumlah skor keempat sumbu. Maksimum 12. */
export function totalSkor(skor: Skor): number {
  return skor.langkah + skor.bantuan + skor.konsep + skor.kebebasan
}

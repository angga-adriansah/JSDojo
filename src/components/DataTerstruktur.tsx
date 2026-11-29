/**
 * JSON-LD — data terstruktur yang dibaca mesin pencari.
 *
 * ==================================================================
 * KENAPA ADA, DAN APA YANG SEBELUMNYA HILANG
 * ==================================================================
 *
 * Pemindaian seluruh `src/` menemukan NOL kemunculan `application/ld+json`,
 * `schema.org`, maupun tipe apa pun. Artinya Google sama sekali tidak tahu
 * bahwa JSDojo adalah platform belajar: ia hanya melihat sekumpulan halaman
 * berisi teks.
 *
 * Data terstruktur mengubahnya. Untuk situs materi, dua tipe yang relevan:
 *
 *   EducationalOrganization  — menerangkan SIAPA penerbitnya (beranda).
 *   Course                   — menerangkan APA yang diajarkan (materi/level).
 *
 * ==================================================================
 * TIPE YANG SENGAJA TIDAK DIPAKAI
 * ==================================================================
 *
 * `CourseInfo` — RESMI DIHENTIKAN Google pada Juni 2025; dokumentasinya
 * dihapus 9 September 2025 dan Rich Results Test tidak lagi mengenalinya.
 * Memakainya hari ini tidak menghasilkan apa pun selain markup mati.
 *
 * Yang masih hidup adalah `Course` — dan `Course` + `ItemList` masih
 * menghasilkan carousel "Course list". Itu sebabnya halaman materi juga
 * mengirim `BreadcrumbList`: tanpa jejak remah, Google sulit mengetahui
 * hubungan level -> materi -> tingkatan.
 *
 * `FAQPage` juga sengaja dihindari: rich result-nya dihentikan penuh pada
 * 7 Mei 2026.
 *
 * ==================================================================
 * KENAPA TIDAK ADA SATU PUN ANGKA KARANGAN
 * ==================================================================
 *
 * `aggregateRating`, `reviewCount`, dan `offers` SENGAJA tidak diisi. Umpan
 * yang tidak benar membuat situs kena tindakan manual "structured data spam",
 * dan itu jauh lebih merugikan daripada tidak punya rich result. Yang dikirim
 * hanya fakta yang memang bisa dibuktikan dari isi situs: nama, alamat,
 * penjelasan, dan jumlah level yang benar-benar ada.
 */

import { ALAMAT_DASAR, NAMA_SITUS, RINGKASAN_SITUS, urlAbsolut } from '@/lib/situs'

/** Bentuk bebas JSON-LD; nilainya diperiksa oleh pembaca, bukan oleh TypeScript. */
export type DataLd = Record<string, unknown>

/**
 * Merender satu blok JSON-LD.
 *
 * `JSON.stringify` sudah cukup untuk mencegah `</script>` merusak dokumen:
 * karakter `<` di dalam JSON objek biasa tidak mungkin muncul sebagai tag,
 * dan semua nilai di sini berasal dari konstanta kode — bukan dari input
 * pengguna. Meski begitu `<` di-escape di bawah, karena satu nilai dari konten
 * (judul level) tetap berasal dari berkas yang bisa berubah.
 */
export function SkripDataTerstruktur({ data }: { data: DataLd }) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return (
    <script
      type="application/ld+json"
      // React tidak menjalankan skrip ini; ia hanya menempelkannya ke dokumen
      // untuk dibaca crawler. `suppressHydrationWarning` tidak diperlukan karena
      // isinya sama di server dan klien.
      dangerouslySetInnerHTML={{ __html: json }}
    />
  )
}

/** Penerbit situs — dipakai beranda dan dirujuk halaman lain lewat `@id`. */
export function orgPendidikan(): DataLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': `${ALAMAT_DASAR}/#organisasi`,
    name: NAMA_SITUS,
    url: ALAMAT_DASAR,
    description: RINGKASAN_SITUS,
    /*
      `inLanguage` penting untuk situs berbahasa Indonesia: tanpa ini Google
      menebak dari teks, dan teks kode (variabel bahasa Inggris) bisa
      menyesatkannya menjadi "en".
    */
    inLanguage: 'id',
  }
}

/**
 * Satu materi sebagai `Course`.
 *
 * `numberOfCredits` dan `educationalCredentialAwarded` sengaja TIDAK dipakai:
 * JSDojo tidak memberikan kredit atau sertifikat, dan mengarangnya adalah
 * kebohongan yang mudah diperiksa.
 */
export function kursusMateri(materi: {
  kode: string
  nama: string
  tujuan: string
  jumlahLevel: number
}): DataLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    '@id': urlAbsolut(`/materi/${materi.kode}#kursus`),
    name: `${materi.nama} — ${NAMA_SITUS}`,
    description: materi.tujuan,
    url: urlAbsolut(`/materi/${materi.kode}`),
    inLanguage: 'id',
    /*
      `isPartOf` merangkai materi ke penerbitnya. Tanpa ini, Google melihat
      16 `Course` terpisah tanpa pemilik.
    */
    isPartOf: { '@id': `${ALAMAT_DASAR}/#organisasi` },
    provider: {
      '@type': 'EducationalOrganization',
      '@id': `${ALAMAT_DASAR}/#organisasi`,
      name: NAMA_SITUS,
      url: ALAMAT_DASAR,
    },
    /*
      `teaches` adalah tempat yang JUJUR untuk menyebut isi: berapa level yang
      benar-benar ada. Angkanya datang dari konten, bukan dari `TOTAL_LEVEL`.
    */
    teaches: materi.tujuan,
    numberOfLessons: materi.jumlahLevel,
  }
}

/** Remah roti: beranda -> tingkatan -> materi -> level. */
export function remahRoti(
  jejak: { nama: string; path: string }[],
): DataLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: jejak.map((langkah, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: langkah.nama,
      item: urlAbsolut(langkah.path),
    })),
  }
}

/** Satu level sebagai bagian dari kursusnya. */
export function latihanLevel(level: {
  kode: string
  nomor: number
  judul: string
  instruksi: string
}): DataLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    '@id': urlAbsolut(`/level/${level.kode}-${level.nomor}#latihan`),
    name: level.judul,
    description: level.instruksi.slice(0, 200),
    url: urlAbsolut(`/level/${level.kode}-${level.nomor}`),
    inLanguage: 'id',
    learningResourceType: 'Latihan',
    /*
      `isPartOf` menunjuk ke Course materi induknya. Inilah yang membuat 425
      halaman level terbaca sebagai SATU program belajar, bukan 425 halaman
      lepas tanpa hubungan.
    */
    isPartOf: { '@id': urlAbsolut(`/materi/${level.kode}#kursus`) },
  }
}

/**
 * DAFTAR KURSUS — satu-satunya bentuk data terstruktur kursus yang MASIH
 * menghasilkan tampilan di Google.
 *
 * ==================================================================
 * KENAPA `ItemList` YANG DIPAKAI, BUKAN `CourseInfo`
 * ==================================================================
 *
 * Google menghentikan rich result "Course info" (kartu satu kursus) pada Juni
 * 2025; dokumentasinya dihapus 9 September 2025 dan Rich Results Test tidak
 * lagi mengenalinya. Yang TETAP hidup adalah "Course list": sebuah `ItemList`
 * yang anggotanya `Course`, yang tampil sebagai carousel.
 *
 * Karena itu daftar materi di sini dibungkus `ItemList` dan diletakkan di
 * beranda — di sanalah Google mengharapkan daftar program belajar, bukan di
 * setiap halaman level.
 *
 * `numberOfItems` diisi dari panjang daftar yang BENAR-BENAR dikirim, bukan
 * dari `TOTAL_LEVEL` yang berupa janji. Kalau suatu saat keduanya berbeda, yang
 * dilaporkan harus isi nyata.
 */
export function daftarKursus(
  materi: readonly { kode: string; nama: string; tujuan: string; jumlahLevel: number }[],
): DataLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${ALAMAT_DASAR}/#daftar-kursus`,
    name: `Materi belajar ${NAMA_SITUS}`,
    numberOfItems: materi.length,
    itemListElement: materi.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: kursusMateri(m),
    })),
  }
}

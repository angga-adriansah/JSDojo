import type { Metadata } from 'next'
import Script from 'next/script'
import { Pixelify_Sans, Plus_Jakarta_Sans, Silkscreen } from 'next/font/google'
import { SkripDataTerstruktur, orgPendidikan } from '@/components/DataTerstruktur'
import { PemandanganPixel } from '@/components/PemandanganPixel'
import { PenyediaSesi } from '@/components/PenyediaSesi'
import { TombolTema } from '@/components/TombolTema'
import { ALAMAT_DASAR, NAMA_SITUS, RINGKASAN_SITUS } from '@/lib/situs'
import './globals.css'

/**
 * Tiga font sesuai §2.2 sistem desain:
 * - Pixelify Sans  → judul H1 & logo (maks 2 baris pendek)
 * - Silkscreen     → badge / label versi / kode level
 * - Plus Jakarta   → SEMUA paragraf, tombol, form (aturan 70% modern)
 */
const pixelify = Pixelify_Sans({
  weight: ['500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-pixelify',
})

const silkscreen = Silkscreen({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-silkscreen',
})

const jakarta = Plus_Jakarta_Sans({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jakarta',
})

export const metadata: Metadata = {
  /*
    `metadataBase` WAJIB untuk URL absolut.

    Tanpa ini, Next menghasilkan `canonical`, `og:url`, dan `og:image` dalam
    bentuk RELATIF (`/level/P1-1`). Google mengabaikan canonical relatif,
    sehingga 425 halaman level berisiko dianggap duplikat; dan WhatsApp,
    Discord, serta X tidak bisa menampilkan kartu tautan karena tidak dapat
    mengetahui alamat lengkapnya.

    Nilainya dari `NEXT_PUBLIC_SITE_URL` (lihat `src/lib/situs.ts`), bukan
    ditulis mati — supaya deployment ke domain lain tidak menunjuk ke situs
    orang lain.
  */
  metadataBase: new URL(ALAMAT_DASAR),
  title: {
    default: 'JSDojo — belajar JavaScript sambil bermain',
    /*
      `template` membuat setiap halaman cukup menulis judulnya sendiri, lalu
      akhiran " — JSDojo" ditambahkan otomatis. Tanpa ini, 425 halaman level
      akan mengulang nama situs secara manual dan mudah lupa di satu-dua tempat.
    */
    template: '%s — JSDojo',
  },
  description: RINGKASAN_SITUS,
  applicationName: NAMA_SITUS,
  /*
    `alternates.canonical: '/'` di root hanya berlaku untuk beranda; halaman
    lain menimpanya dengan canonical masing-masing. Ia penting karena beranda
    bisa diakses sebagai `/` maupun `/index`, dan tanpa canonical keduanya
    dihitung sebagai dua halaman berbeda.
  */
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: NAMA_SITUS,
    title: 'JSDojo — belajar JavaScript sambil bermain',
    description: RINGKASAN_SITUS,
    url: '/',
    /* `images` eksplisit: berkas `opengraph-image.tsx` menghasilkan gambar
       1200x630. Tanpa baris ini, alamatnya masih benar tetapi ditambahkan
       hash build, sedangkan halaman lain memakai `/opengraph-image` polos —
       dua bentuk URL untuk gambar yang sama. */
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: NAMA_SITUS }],
  },
  /*
    `summary_large_image` meminta kartu BESAR. Gambarnya disediakan
    `src/app/opengraph-image.tsx` (1200x630) — terukur lewat HTTP: menjawab
    200 dengan `content-type: image/png`, 60.693 bytes.

    `summary` (kartu kecil) akan memotong gambar itu jadi thumbnail persegi,
    sehingga judul besar di dalam kartu tidak terbaca. Untuk kartu tautan yang
    memang dibuat selebar 1200x630, `summary_large_image` adalah pilihan yang
    benar.
  */
  twitter: {
    card: 'summary_large_image',
    title: 'JSDojo — belajar JavaScript sambil bermain',
    description: RINGKASAN_SITUS,
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
  },
}

/**
 * SKRIP TEMA — DIJALANKAN SEBELUM HALAMAN DICAT.
 *
 * KENAPA HARUS SEBELUM CAT PERTAMA:
 *   Tema disimpan di localStorage, dan server tidak bisa membacanya. Kalau tema
 *   baru diterapkan setelah React terpasang, pemain melihat halaman TERANG dulu
 *   lalu berkedip menjadi gelap. Pada mode malam kedipan itu paling menyakitkan
 *   mata, dan membuat aplikasi terasa rusak.
 *
 * KENAPA MEMAKAI `next/script` + `beforeInteractive`, BUKAN `<script>` BIASA:
 *   Percobaan pertama menaruh `<script dangerouslySetInnerHTML>` langsung di
 *   dalam `<head>` Server Component. HTML-nya memang sampai ke peramban, tetapi
 *   React MENOLAK menjalankannya dan menulis peringatan:
 *     "Encountered a script tag while rendering React component. Scripts inside
 *      React components are never executed when rendering on the client."
 *   Akibatnya `data-tema` yang dikirim server ('siang') berbeda dengan yang
 *   seharusnya di peramban ('malam' dari localStorage), React menganggap HTML
 *   tidak cocok, lalu MEMUAT ULANG HALAMAN BERULANG-ULANG tanpa henti —
 *   terukur di `scripts/_diag-navigasi.mjs`: navigasi ke `/` setiap ±300 ms,
 *   lebih dari 15 kali dalam 5 detik. Itu bug yang akan langsung terlihat
 *   pemain, bukan sekadar peringatan.
 *
 *   `next/script` dengan `strategy="beforeInteractive"` adalah cara resmi
 *   Next.js: skrip disuntikkan ke `<head>` oleh framework dan DIJALANKAN
 *   sebelum hidrasi, sehingga React tidak pernah melihatnya sebagai komponen.
 *
 * KENAPA `try/catch`: localStorage bisa MELEMPAR galat (bukan sekadar
 * mengembalikan null) di mode privat atau saat cookie diblokir. Tanpa
 * penangkap, seluruh skrip berhenti dan halaman gagal memasang tema.
 *
 * KENAPA MENGHORMATI `prefers-color-scheme`:
 *   Pemain yang perangkatnya sudah gelap biasanya memang ingin gelap. Itu
 *   hanya berlaku bila ia BELUM pernah memilih — pilihan eksplisitnya selalu
 *   menang, kalau tidak, tombolnya terasa tidak berfungsi.
 */
const SKRIP_TEMA = `
(function () {
  try {
    var pilih = localStorage.getItem('jsdojo:tema');
    var malam = pilih === 'malam' ||
      (pilih === null && window.matchMedia &&
       window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.tema = malam ? 'malam' : 'siang';
  } catch (e) {
    document.documentElement.dataset.tema = 'siang';
  }
})();
`

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      /*
        `data-tema` ditulis skrip di bawah sebelum React sempat berjalan.
        Nilai 'siang' di sini hanya cadangan bila JavaScript dimatikan —
        dengan begitu halaman tetap memakai palet terang yang terbaca, bukan
        tanpa tema sama sekali.

        `suppressHydrationWarning` WAJIB di sini: skrip tema sengaja mengubah
        atribut milik elemen ini sebelum React sempat membacanya. Tanpa itu
        React melaporkan ketidakcocokan yang memang disengaja.
      */
      data-tema="siang"
      suppressHydrationWarning
      className={`${pixelify.variable} ${silkscreen.variable} ${jakarta.variable}`}
    >
      <head>
        <Script id="skrip-tema" strategy="beforeInteractive">
          {SKRIP_TEMA}
        </Script>
      </head>
      <body className="font-sans text-ink-primary antialiased">
        {/*
          DATA TERSTRUKTUR PENERBIT — satu kali untuk SELURUH situs.

          Sebelum perbaikan ini, pemindaian `src/` menemukan NOL kemunculan
          `application/ld+json` dan `schema.org`. Google hanya melihat halaman
          berisi teks, tanpa tahu bahwa ini platform belajar dan tanpa tahu
          siapa penerbitnya.

          Diletakkan di `layout.tsx` karena `EducationalOrganization` menerangkan
          SITUS, bukan satu halaman. Halaman materi dan level merujuknya lewat
          `@id` `.../#organisasi`, jadi cukup satu definisi.
        */}
        <SkripDataTerstruktur data={orgPendidikan()} />
        {/*
          ================================================================
          PEMANDANGAN SEBAGAI LATAR SEMUA HALAMAN
          ================================================================

          PERMINTAAN PEMILIK: "maskot dan background awal terapkan di semua
          halaman". Pemilik memilih bentuk yang paling lengkap: latar
          pemandangan PENUH di setiap halaman.

          KENAPA DI `layout.tsx`, BUKAN DI SETIAP `page.tsx`:
            `layout.tsx` membungkus SEMUA rute. Menaruhnya di sini berarti latar
            otomatis ada di halaman yang belum ditulis pun, dan tidak ada
            halaman baru yang bisa "lupa" diberi latar. Kalau ditempel satu per
            satu di lima `page.tsx`, itu lima salinan yang pasti berbeda diam-diam
            begitu salah satunya diperbaiki.

          KENAPA `fixed`, BUKAN `absolute`:
            Pemain menggulir halaman level dan halaman penjelasan. Dengan
            `absolute`, pemandangan ikut tergulir dan berhenti di tengah layar —
            di bawahnya kembali kosong. `fixed` membuat langit tetap di tempatnya
            seperti langit sungguhan, dan parallax gulir tetap bekerja karena
            `PemandanganPixel` menulis variabel CSS sendiri.

          KENAPA `z-0` DAN KONTEN DI ATASNYA:
            Pemandangan bersifat `pointer-events-none`, jadi ia tidak pernah
            menghalangi klik. Tetapi tanpa lapisan z yang jelas, kartu dan panel
            di atasnya bisa tertimbun di sebagian peramban. Konten diberi
            `relative z-10` supaya urutannya tidak bergantung pada urutan DOM.

          HALAMAN PEMBUKA TIDAK TERPENGARUH:
            `page.tsx` merender `PemandanganPixel` sendiri di dalam hero-nya.
            Itu tetap berlaku; lapisan ini berada DI BELAKANGNYA dan tertutup
            sepenuhnya oleh hero. Tidak ada dua pemandangan yang terlihat
            bertumpuk.
        */}
        <div className="fixed inset-0 z-0 overflow-hidden">
          {/*
            `latar` DIBIARKAN `true` (bawaan) — BUKAN `false`.

            KENAPA: dengan `latar={true}`, `PemandanganPixel` memasang pendengar
            kursor di ELEMEN INDUKNYA, bukan di dirinya sendiri. Itu perlu karena
            pemandangan sendiri `pointer-events-none` sehingga tidak pernah
            menerima event. Kalau dipaksa `false`, pendengar dipasang pada
            elemen yang tidak bisa menerima event — dan parallax kursor MATI
            TOTAL padahal semuanya tampak benar. Kesalahan ini sudah pernah
            terjadi di proyek ini dan tercatat di `PemandanganPixel`.

            KENAPA PEMBUNGKUS INI TIDAK `pointer-events-none`:
            justru karena alasan di atas — ia yang menangkap gerakan kursor.
            Yang dijaga agar tidak menghalangi klik adalah lapisan di dalamnya
            (`PemandanganPixel` sendiri sudah `pointer-events-none`), bukan
            pembungkusnya. Pembungkus `fixed inset-0` yang menangkap klik akan
            menutupi SELURUH halaman, jadi ia diberi `z-0` dan seluruh konten
            berada di `z-10` — klik selalu sampai ke konten lebih dulu.
          */}
          <PemandanganPixel />
        </div>

        {/* Lapisan konten — SELALU di atas pemandangan. */}
        <div className="relative z-10">
          <PenyediaSesi>{children}</PenyediaSesi>
        </div>

        {/*
          ================================================================
          TOMBOL SIANG/MALAM DI SEMUA HALAMAN
          ================================================================

          MASALAH YANG DIPERBAIKI: tombol tema hanya hidup di dalam `Navbar`,
          dan `Navbar` hanya dirender oleh halaman pembuka. Akibatnya pemain
          yang sudah masuk ke halaman level atau halaman materi TIDAK BISA
          mengganti mode sama sekali — padahal justru di sanalah ia menghabiskan
          sebagian besar waktunya. Terukur di peramban sebelum perbaikan ini:
          `[data-tombol-tema]` berjumlah 1 di `/` dan 0 di empat rute lainnya.

          KENAPA DI SINI, BUKAN MENYALIN NAVBAR:
            Menyalin Navbar ke setiap halaman berarti empat salinan menu
            (Materi / Cara Kerja / Tentang) yang tautannya `#materi` dan
            `#cara-kerja` — jangkar yang HANYA ada di halaman pembuka. Tautan
            itu akan mati di halaman lain. Yang dibutuhkan di semua halaman
            hanyalah tombol tema, jadi hanya tombol tema yang dipasang global.

          KENAPA `fixed` DI SUDUT:
            Halaman-halaman ini punya tinggi berbeda dan bisa digulir. Tombol
            yang ikut tergulir akan hilang saat pemain membaca penjelasan di
            bawah. `fixed` membuatnya selalu terjangkau.

          KENAPA KIRI-ATAS TIDAK DIPAKAI:
            Percobaan pertama menaruhnya di kiri-bawah: tombolnya TIDAK BISA
            DIKLIK di keenam halaman. Penyebabnya terukur, bukan dugaan:
            `document.elementFromPoint` di titik tengah tombol mengembalikan
            `nextjs-portal` — indikator dev Next.js yang duduk di pojok
            kiri-bawah, berukuran 0x0 tetapi tetap menangkap klik. Tombolnya ADA
            di DOM, lolos pemeriksaan "jumlah elemen", dan tetap tidak bisa
            ditekan; hanya uji klik sungguhan yang menemukannya.
            Percobaan kedua memindahkannya ke kiri-atas, dan di halaman pembuka
            ia MENUTUPI logo JSDojo — terlihat jelas di tangkapan layar.

          KENAPA KANAN-ATAS, DI BAWAH TOMBOL MASUK:
            Di halaman pembuka, navbar sudah memakai kanan-atas untuk tombol
            Masuk. Tombol tema diletakkan tepat DI BAWAHNYA, tidak menimpa apa
            pun. Jaraknya sekarang 86px karena navbar setinggi 78px: logo 28px
            tidak menentukan tinggi, tombol aksi 44px (target sentuh minimum)
            plus padding vertikal 16px di atas dan bawah yang menentukan.
            Angka 68px yang lama berasal dari tombol aksi 36px, dan sejak
            tombol memakai ukuran sentuh 44px angka itu membuat tombol tema
            menimpa sudut bawah tombol Masuk.
            Di halaman lain tidak ada navbar, jadi tombolnya tampak mengambang
            di tempat yang sama — konsisten, dan jauh dari maskot asisten
            (kanan-bawah).
        */}
        <div
          data-tema-mengambang
          className="pointer-events-none fixed right-3 top-[86px] z-40 print:hidden"
        >
          <div className="pointer-events-auto">
            <TombolTema />
          </div>
        </div>
      </body>
    </html>
  )
}

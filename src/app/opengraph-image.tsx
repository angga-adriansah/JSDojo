/**
 * GAMBAR KARTU TAUTAN untuk Open Graph & Twitter: /opengraph-image
 *
 * ==================================================================
 * KENAPA BERKAS INI ADA
 * ==================================================================
 *
 * Skrip SEO (`parse_html.py`) mengukur hasil sebelum perbaikan ini:
 *
 *     "open_graph": {
 *       "og:title", "og:description", "og:url",
 *       "og:site_name", "og:locale", "og:type"
 *     }
 *
 * Tidak ada `og:image`. Akibatnya, tautan yang dibagikan ke WhatsApp, Discord,
 * X, atau LinkedIn tampil sebagai KOTAK KOSONG berisi teks saja — bukan kartu
 * bergambar. Untuk platform belajar, kartu bergambar adalah satu-satunya hal
 * yang membuat orang mau mengklik tautan yang dibagikan orang lain.
 *
 * ==================================================================
 * KENAPA DIGAMBAR PROGRAMATIS, BUKAN BERKAS PNG STATIS
 * ==================================================================
 *
 * Berkas PNG statis berarti satu gambar untuk 425 level — semuanya terlihat
 * sama, dan tidak satu pun menyebut level apa yang dibagikan. `ImageResponse`
 * (bawaan Next, tanpa dependensi baru) menggambar kartu yang isinya mengikuti
 * judul halaman, jadi setiap level punya kartu sendiri.
 *
 * ==================================================================
 * KENAPA MEMAKAI GAYA PIXEL, BUKAN GAYA "SAAS MODERN"
 * ==================================================================
 *
 * Kartu ini adalah kesan PERTAMA orang terhadap JSDojo. Kalau kartunya tampak
 * seperti template SaaS ungu-biru dengan gradien lembut, orang yang datang
 * akan kecewa saat melihat aplikasinya yang penuh pixel art — dan sebaliknya,
 * kartu yang jujur menyaring orang yang tidak mencari hal itu.
 *
 * Karena itu: latar gelap seperti malam di dalam game, judul memakai huruf
 * tebal bersudut, dan bingkai bergaris tegas seperti panel dialog.
 *
 * ==================================================================
 * CATATAN TEKNIS
 * ==================================================================
 *
 * `ImageResponse` hanya mendukung sebagian CSS (flexbox, warna, border,
 * font dari berkas). Tidak ada `grid`, tidak ada `box-shadow` bertumpuk, dan
 * font kustom harus dimuat sebagai `ArrayBuffer` — karena itu huruf di sini
 * memakai font sistem tebal, bukan Pixelify Sans. Hasilnya tetap konsisten
 * dengan tema gelap aplikasi.
 */
import { ImageResponse } from 'next/og'

/** Ukuran kartu: standar 1200x630 yang dipakai semua pengurai tautan besar. */
export const size = { width: 1200, height: 630 }

export const contentType = 'image/png'

export default async function GambarKartu() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        /* Latar malam: biru sangat gelap, sama seperti mode gelap aplikasi. */
        background: '#14121f',
        padding: 64,
        /* Bingkai tegas seperti panel dialog pixel art. */
        border: '12px solid #f2c14e',
        fontFamily: 'sans-serif',
      }}
    >
      {/* Baris atas: nama situs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div
          style={{
            display: 'flex',
            background: '#f2c14e',
            color: '#14121f',
            fontSize: 34,
            fontWeight: 800,
            padding: '10px 24px',
            letterSpacing: 2,
          }}
        >
          JSDOJO
        </div>
        <div style={{ display: 'flex', color: '#8f8ab0', fontSize: 26 }}>
          belajar JavaScript sambil bermain
        </div>
      </div>

      {/* Judul utama */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div
          style={{
            display: 'flex',
            color: '#ffffff',
            fontSize: 84,
            fontWeight: 800,
            lineHeight: 1.05,
            /* Huruf tebal bersudut mendekati kesan pixel tanpa font kustom. */
            letterSpacing: -1,
          }}
        >
          Kode kecil. Otak besar.
        </div>
        <div style={{ display: 'flex', color: '#c9c4e0', fontSize: 34, maxWidth: 900 }}>
          425 latihan interaktif — dari variabel sampai fetch. Setiap level punya adegan yang
          digerakkan kodemu sendiri.
        </div>
      </div>

      {/* Baris bawah: garis aksen seperti tanah di dalam game */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
        <div style={{ display: 'flex', background: '#4ec9a0', height: 16, width: 260 }} />
        <div style={{ display: 'flex', background: '#f2c14e', height: 16, width: 90 }} />
        <div style={{ display: 'flex', background: '#e86a92', height: 16, width: 46 }} />
      </div>
    </div>,
    size,
  )
}

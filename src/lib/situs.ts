/**
 * ALAMAT DASAR SITUS — satu sumber untuk canonical, Open Graph, sitemap, dan JSON-LD.
 *
 * ==================================================================
 * KENAPA HARUS ADA, PADAHAL APLIKASINYA JALAN TANPA INI
 * ==================================================================
 *
 * Mesin pencari dan pengurai pratinjau tautan menuntut URL **ABSOLUT**:
 * `https://jsdojo.example/level/P1-1`, bukan `/level/P1-1`. Tanpa alamat dasar,
 * Next menulis `metadataBase` kosong dan menghasilkan salah satu dari dua hal:
 *
 *   - `<link rel="canonical" href="/level/P1-1">` — Google mengabaikan canonical
 *     relatif, sehingga 425 halaman level berisiko dianggap duplikat;
 *   - `og:url`/`og:image` relatif — WhatsApp, Discord, dan X menampilkan kartu
 *     tautan KOSONG, bukan judul dan gambar.
 *
 * ==================================================================
 * KENAPA DIBACA DARI ENV, BUKAN DITULIS MATI
 * ==================================================================
 *
 * Alamat produksi belum ada, dan menuliskan tebakan seperti
 * `https://jsdojo.vercel.app` ke dalam kode berarti setiap deployment ke domain
 * lain menghasilkan canonical yang menunjuk ke situs ORANG LAIN. Itu jauh lebih
 * berbahaya daripada tidak punya canonical: Google akan menganggap halaman kita
 * salinan dari alamat asing itu.
 *
 * `NEXT_PUBLIC_SITE_URL` dibaca saat build. Bila kosong, dipakai `localhost`
 * supaya pengembangan tetap menghasilkan URL absolut yang sah — bukan string
 * kosong yang membuat `new URL()` melempar galat di tengah build.
 */

/** Alamat dasar tanpa garis miring di ujung. */
export const ALAMAT_DASAR: string = (() => {
  const dariEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (dariEnv) return dariEnv.replace(/\/+$/, '')
  /*
    Cadangan pengembangan. `http://localhost:3000` adalah alamat `next start`
    bawaan, jadi canonical di mesin lokal menunjuk ke halaman yang memang ada.
  */
  return 'http://localhost:3000'
})()

/** Menggabungkan alamat dasar dengan path, selalu menghasilkan URL absolut. */
export function urlAbsolut(path: string): string {
  const bersih = path.startsWith('/') ? path : `/${path}`
  return `${ALAMAT_DASAR}${bersih}`
}

/** Nama situs, dipakai di `og:site_name` dan JSON-LD. */
export const NAMA_SITUS = 'JSDojo'

/** Kalimat satu baris yang menjelaskan situs; dipakai saat halaman butuh ringkasan. */
export const RINGKASAN_SITUS =
  'Belajar JavaScript dengan mengerjakan tantangan kode bergambar. Dari variabel sampai membuat halaman web yang berinteraksi.'

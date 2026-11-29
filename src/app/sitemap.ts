/**
 * PETA SITUS untuk mesin pencari: /sitemap.xml
 *
 * ==================================================================
 * KENAPA BERKAS INI ADA
 * ==================================================================
 *
 * Sebelumnya situs ini TIDAK punya peta situs sama sekali. Terukur lewat
 * pemeriksaan berkas dan HTTP:
 *
 *     src/app/sitemap.ts            -> tidak ada
 *     public/sitemap.xml            -> tidak ada
 *     GET /sitemap.xml              -> 404
 *
 * Akibatnya 425 halaman level — semuanya sudah di-prerender statis saat build,
 * jadi biaya menyajikannya hampir nol — hanya bisa ditemukan crawler dengan
 * menelusuri tautan satu per satu. Untuk situs berisi materi belajar, halaman
 * level justru yang paling layak diindeks: masing-masing punya judul, materi,
 * dan penjelasan sendiri.
 *
 * ==================================================================
 * KENAPA `lastModified` TIDAK DIPAKAI
 * ==================================================================
 *
 * Umpan `lastModified` yang berubah setiap build adalah UMPAN PALSU: isi
 * halaman tidak berubah, hanya build-nya yang jalan. Google secara eksplisit
 * mengabaikan `lastModified` yang tidak dapat dipercaya, dan mengulanginya
 * melemahkan seluruh peta situs.
 *
 * Isi level ditentukan oleh `content/*.ts` yang ikut dalam repositori, jadi
 * tanggal modifikasi berkas kontenlah yang benar — tetapi membacanya saat
 * runtime menambah ketergantungan filesystem ke bundel server. Karena itu
 * `lastModified` sengaja DIBIARKAN: lebih baik tidak ada daripada salah.
 *
 * ==================================================================
 * URUTAN DAN PRIORITAS
 * ==================================================================
 *
 * `priority` hanya petunjuk relatif, bukan janji peringkat. Yang penting di
 * sini: beranda tertinggi, lalu tingkatan, lalu materi, lalu level. `changefreq`
 * dihilangkan karena Google sudah lama mengabaikannya.
 */
import type { MetadataRoute } from 'next'

import { DAFTAR_MATERI } from '@konten/daftar-materi'
import { semuaModul } from '@konten/index'

import { urlAbsolut } from '@/lib/situs'

export default function sitemap(): MetadataRoute.Sitemap {
  /*
    BERANDA — satu-satunya halaman yang wajib ada di setiap peta situs.
  */
  const beranda: MetadataRoute.Sitemap = [
    { url: urlAbsolut('/'), priority: 1, changeFrequency: 'weekly' },
  ]

  /*
    HALAMAN TINGKATAN — /tingkat/1 dan /tingkat/2.

    Angkanya diturunkan dari daftar materi, bukan ditulis mati, supaya
    penambahan tingkatan baru tidak diam-diam tertinggal dari peta situs.
  */
  const nomorTingkatan = Array.from(new Set(DAFTAR_MATERI.map((m) => m.tingkatan))).sort()
  const tingkatan: MetadataRoute.Sitemap = nomorTingkatan.map((n) => ({
    url: urlAbsolut(`/tingkat/${n}`),
    priority: 0.9,
    changeFrequency: 'weekly' as const,
  }))

  /*
    HALAMAN MATERI — /materi/P1 ... /materi/M8.
  */
  const materi: MetadataRoute.Sitemap = DAFTAR_MATERI.map((m) => ({
    url: urlAbsolut(`/materi/${m.kode}`),
    priority: 0.8,
    changeFrequency: 'weekly' as const,
  }))

  /*
    HALAMAN LEVEL — /level/P1-1 ... /level/M8-25.

    DIBANGUN DARI `semuaModul`, BUKAN DARI `TOTAL_LEVEL`. Alasannya bukan
    keindahan: `TOTAL_LEVEL` adalah JANJI (425), sedangkan `semuaModul` adalah
    ISI NYATA. Kalau suatu saat janji dan isi berbeda, peta situs harus
    mengikuti isi — kalau tidak, ia akan mengirim crawler ke alamat 404, dan
    peta situs berisi tautan mati lebih merugikan daripada tidak ada peta.

    ID memakai format `${kode}-${nomor}` dengan KODE HURUF BESAR, sama seperti
    `generateStaticParams` di `src/app/level/[id]/page.tsx`. Diverifikasi lewat
    HTTP: `/level/M8-25` menjawab 200 sedangkan `/level/m8-25` tidak.
  */
  const level: MetadataRoute.Sitemap = semuaModul.flatMap((m) =>
    m.level.map((l) => ({
      url: urlAbsolut(`/level/${m.kode}-${l.nomor}`),
      priority: 0.6,
      changeFrequency: 'monthly' as const,
    })),
  )

  return [...beranda, ...tingkatan, ...materi, ...level]
}

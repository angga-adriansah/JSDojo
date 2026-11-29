/**
 * ARAHAN CRAWLER: /robots.txt
 *
 * ==================================================================
 * KENAPA BERKAS INI ADA
 * ==================================================================
 *
 * Sebelumnya tidak ada. Terukur lewat HTTP:
 *
 *     GET /robots.txt   ->  404
 *
 * Dampaknya bukan "tidak boleh di-crawl" — tanpa `robots.txt` crawler memang
 * bebas menjelajah. Yang hilang adalah dua hal:
 *
 *   1. DEKLARASI PETA SITUS. Crawler menemukan `sitemap.xml` dari baris
 *      `Sitemap:` di sini. Tanpa itu, peta situs hanya ditemukan bila
 *      kebetulan ditebak — dan untuk situs baru itu jarang terjadi.
 *   2. ARAHAN TEGAS untuk halaman yang tidak perlu diindeks. Tanpa arahan,
 *      halaman pribadi bisa ikut terindeks lalu muncul di hasil pencarian.
 *
 * ==================================================================
 * YANG TIDAK DIIZINKAN, DAN KENAPA
 * ==================================================================
 *
 *   /profil   — berisi nama, email, dan progres pemain. Halaman pribadi tidak
 *               boleh masuk indeks: isinya berbeda per orang, dan URL-nya tidak
 *               berarti apa pun bagi pengunjung lain.
 *   /masuk    — halaman login. Tidak punya isi yang berguna di hasil pencarian,
 *               dan mengindeksnya membuat tautan "masuk" muncul untuk orang
 *               yang belum punya akun.
 *   /sandbox  — rute internal tempat kode pemain dijalankan di dalam worker.
 *               Bukan halaman; tidak boleh di-crawl sama sekali.
 *   /api/     — titik akhir data, bukan halaman.
 *
 * CATATAN PENTING: `Disallow` hanya mencegah CRAWL, bukan mencegah INDEKS.
 * Halaman yang dilarang tetapi masih ditautkan dari halaman lain bisa tetap
 * terindeks tanpa cuplikan. Karena itu halaman pribadi juga perlu `noindex`
 * di metadatanya — pengaman berlapis, bukan pilihan salah satu.
 */
import type { MetadataRoute } from 'next'

import { urlAbsolut } from '@/lib/situs'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/profil', '/masuk', '/sandbox', '/api/'],
      },
    ],
    /*
      Alamat peta situs HARUS absolut. Crawler tidak mengizinkan path relatif di
      baris `Sitemap:` — barisnya akan diabaikan tanpa pesan galat, dan peta
      situs yang sudah dibuat dengan susah payah tidak pernah terbaca.
    */
    sitemap: urlAbsolut('/sitemap.xml'),
    /*
      `host` hanya dipakai Yandex. Untuk situs tanpa domain tetap nilainya tidak
      berarti, tetapi tidak merugikan: ia menunjuk alamat yang sama dengan
      `ALAMAT_DASAR`.
    */
    host: urlAbsolut('/'),
  }
}

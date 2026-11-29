/**
 * DATA TERSTRUKUR KHUSUS BERANDA — daftar kursus untuk carousel Google.
 *
 * ==================================================================
 * KENAPA BERKAS INI TERPISAH, PADAHAL HANYA SATU BARIS
 * ==================================================================
 *
 * `src/app/page.tsx` (beranda) memakai `'use client'` karena tombol tema dan
 * interaksi pemain hidup di sana. Komponen klien TIDAK BISA merender JSON-LD
 * dengan benar untuk crawler: skripnya ikut ke bundel peramban, dan yang
 * dibaca Google hanyalah HTML awal — bukan hasil hidrasi.
 *
 * Karena itu JSON-LD-nya harus berasal dari Server Component. Berkas ini
 * bertindak sebagai pembungkus tipis yang dirender di server, lalu disisipkan
 * ke beranda.
 *
 * ==================================================================
 * KENAPA TIDAK DITARUH DI `layout.tsx` SAJA
 * ==================================================================
 *
 * Percobaan pertama saya menaruhnya di `layout.tsx` — dan itu SALAH, terbukti
 * lewat pengukuran HTTP: `/profil` dan `/masuk` ikut mengirim `ItemList` berisi
 * 16 kursus. Dua halaman itu bukan bagian dari program belajar, dan `/profil`
 * bahkan `noindex`. Menyuntikkan data kursus ke sana adalah kebocoran: Google
 * menerima sinyal "halaman ini daftar kursus" dari halaman yang bukan apa-apa.
 *
 * `ItemList` menerangkan PROGRAM BELAJAR yang ditawarkan, dan program itu
 * ditawarkan di BERANDA. Jadi tempatnya di beranda, bukan di semua rute.
 */
import { SkripDataTerstruktur, daftarKursus } from '@/components/DataTerstruktur'
import { DAFTAR_MATERI } from '@konten/daftar-materi'

export function DataKursusBeranda() {
  return <SkripDataTerstruktur data={daftarKursus(DAFTAR_MATERI)} />
}

'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { GAYA_TOMBOL, type JenisTombol } from './Tombol'

/**
 * TAUTAN YANG TAMPIL DAN TERASA SEPERTI TOMBOL PIXEL.
 *
 * PERMINTAAN PEMILIK: *"bikin button juga di masing-masing tempat yang bisa
 * diklik"* — dan saat ditanya, pemilik memilih **semua halaman aplikasi**.
 *
 * ==================================================================
 * KENAPA KOMPONEN TERSENDIRI, BUKAN `<Tombol onClick={router.push}>`
 * ==================================================================
 *
 * Tautan dan tombol BUKAN hal yang sama, dan perbedaannya nyata bagi pemain:
 *
 *   1. **Bisa dibuka di tab baru** (Ctrl+klik, klik tengah). Tombol yang
 *      memanggil `router.push` tidak bisa — pemain yang ingin membandingkan dua
 *      level harus kehilangan halaman sekarang.
 *   2. **Alamatnya terlihat** di status bar peramban sebelum diklik. Itu satu-
 *      satunya cara pemain tahu ke mana ia akan pergi.
 *   3. **Pembaca layar mengumumkannya sebagai tautan** dan bisa melompat
 *      antar-tautan dengan tombol navigasi cepat. Kalau semua navigasi menjadi
 *      `<button>`, kemampuan itu hilang.
 *   4. **Bekerja tanpa JavaScript.** `next/link` tetap merender `<a href>`.
 *
 * Jadi bentuknya tetap `<a>`, hanya rupanya yang tombol. Itu bukan pengelabuan:
 * tampilan tombol dipakai karena memang bisa ditekan dan membawa pemain pergi.
 *
 * ==================================================================
 * KENAPA GAYANYA DIIMPOR DARI `Tombol`, BUKAN DISALIN
 * ==================================================================
 *
 * Kalau gaya disalin, kelak satu perubahan pada `Tombol` membuat tautan-berbentuk
 * -tombol menyimpang diam-diam, dan pemain melihat dua jenis tombol yang hampir
 * sama di satu halaman. Satu sumber, dua bentuk HTML.
 */
export function TautanTombol({
  href,
  children,
  jenis = 'kedua',
  judul,
  lebarPenuh = false,
  className = '',
  fisika = false,
}: {
  href: string
  children: ReactNode
  jenis?: JenisTombol
  /** Muncul sebagai tooltip DAN sebagai nama aksesibel tambahan. */
  judul?: string
  lebarPenuh?: boolean
  className?: string
  /**
   * Menyalakan fisika tombol 16-bit (`.px-btn-physics`): turun 4px saat
   * ditekan, bayangan bawah menyusut. Sama seperti prop `fisika` di `Tombol`.
   *
   * KENAPA OPSIONAL: komponen ini dipakai di seluruh aplikasi. Halaman yang
   * sudah digilir menyalakannya; halaman lain tidak berubah sampai gilirannya.
   */
  fisika?: boolean
}) {
  return (
    <Link
      href={href}
      title={judul}
      /*
        `aria-label` hanya diisi bila ada `judul`. Tanpa itu, teks di dalamnya
        sudah menjadi nama aksesibel yang benar — dan menimpanya dengan label
        lain justru membuat pembaca layar mengumumkan hal yang tidak tertulis.
      */
      aria-label={judul}
      className={[
        // `pixel-tegas` = sudut 0 + sudut tergambar bertangga (panduan §3).
        'pixel-tegas inline-flex items-center justify-center gap-1.5',
        'font-sans font-extrabold text-sm px-4 py-2.5',
        'select-none touch-manipulation transition-transform duration-75',
        GAYA_TOMBOL[jenis],
        lebarPenuh ? 'w-full' : '',
        /*
          Fisika 16-bit menggantikan bayangan keras bawaan varian: kelas ini
          sudah memasang bayangan bawah dan gerak turunnya sendiri.
        */
        fisika ? 'px-btn-physics min-h-[44px]' : '',
        // Umpan balik "amblas" 3px seperti tombol fisik 8-bit (§2.3).
        fisika ? '' : 'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </Link>
  )
}

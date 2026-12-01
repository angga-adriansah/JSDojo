'use client'

import { useCallback, useState, type ReactNode } from 'react'

type Jenis = 'utama' | 'kedua' | 'halus' | 'sukses' | 'utama-gelap'

type Props = {
  children: ReactNode
  onClick?: () => void
  jenis?: Jenis
  lebarPenuh?: boolean
  nonaktif?: boolean
  type?: 'button' | 'submit'
  judul?: string
  /**
   * Memakai fisika tombol 16-bit (`.px-btn-physics`): border 3px, bevel
   * dalam, dan tombol TURUN 4px saat ditekan dengan bayangan bawah yang
   * menyusut.
   *
   * KENAPA OPSIONAL, BUKAN BAWAAN: `Tombol` dipakai di seluruh aplikasi
   * (level, profil, dialog). Mengubahnya sekaligus berarti mengubah semua
   * halaman dalam satu langkah, padahal halaman diubah satu per satu.
   * Halaman yang sudah memakai sistem baru menyalakan prop ini; halaman
   * lain tetap seperti sebelumnya sampai gilirannya.
   */
  fisika?: boolean
}

/**
 * Tombol PIXEL ART — sudut tajam, bayangan keras (§2.3), tanpa blur.
 *
 * Sengaja TIDAK memakai `rounded-full`: bentuk membulat membuat tombol terbaca
 * sebagai UI modern, bukan pixel art. Yang membuatnya terasa pixel adalah
 * kombinasi tiga hal:
 *   1. sudut 0 (`.pixel-tegas` di globals.css memaksa border-radius: 0)
 *   2. bayangan keras tanpa blur (--shadow-pixel-sm)
 *   3. saat ditekan, tombol "amblas" 3px dan bayangannya hilang — persis
 *      tombol fisik 8-bit.
 *
 * Umpan balik harus seketika (< 100 ms, NFR-26): hanya transisi transform
 * 75 ms, tanpa permintaan jaringan.
 */
const GAYA: Record<Jenis, string> = {
  utama:
    'bg-brand text-white border-[3px] border-ink-primary shadow-pixel-sm hover:bg-brand-hover',
  /*
    Varian utama untuk tombol yang duduk DI ATAS bidang pink.

    KENAPA PERLU: teks putih di atas pink #EC268F hanya 4,01:1, di bawah ambang
    WCAG AA (4,5:1) untuk teks 14px. Tinta gelap di atas pink mencapai 4,68:1.

    KENAPA `hover:bg-brand-hover` TIDAK DIPAKAI DI SINI: `--color-brand-hover`
    berbeda di tiap mode (siang #D41C7D, malam #FF4FA8). Tinta gelap di atas
    #D41C7D hanya 3,80:1. Jadi umpan balik hover diberikan lewat kecerahan
    (`.px-btn-physics` sudah melakukannya), bukan dengan mengubah latar.

    KENAPA TIDAK MENGUBAH `utama` SAJA: tombol `utama` dipakai di seluruh
    aplikasi (navbar, dialog, level). Mengubahnya berarti mengubah semua
    halaman sekaligus, padahal halaman digilir satu per satu.
  */
  'utama-gelap':
    'bg-brand text-di-atas-brand border-[3px] border-ink-primary shadow-pixel-sm hover:brightness-105',
  kedua:
    'bg-surface-white text-ink-primary border-[3px] border-ink-primary shadow-pixel-sm hover:bg-brand-soft',
  halus:
    'bg-brand-soft text-ink-primary border-2 border-ink-primary hover:bg-brand hover:text-di-atas-brand',
  sukses:
    /*
      Tinta gelap di atas hijau: putih di atas `--color-sukses` hanya 3,15:1
      dan gagal WCAG AA. `hover:bg-sukses-tekan` juga dibuang — hijau tekannya
      lebih gelap, dan tinta gelap di atasnya tinggal 3,74:1. Umpan balik hover
      diberikan lewat kecerahan, sama seperti `utama-gelap`.
    */
    'bg-sukses text-di-atas-brand border-[3px] border-ink-primary shadow-pixel-sm hover:brightness-105',
}

/**
 * Gaya dasar tombol, DIEKSPOR supaya `TautanTombol` memakai sumber yang SAMA.
 *
 * KENAPA DIEKSPOR, BUKAN DISALIN: `TautanTombol` adalah tautan (`<a>`) yang
 * tampil seperti tombol, dan ia butuh gaya yang identik. Kalau gayanya disalin,
 * setiap perubahan pada `Tombol` akan membuat tautan-berbentuk-tombol menyimpang
 * diam-diam — dan pemain melihat dua jenis tombol yang mirip tapi tak sama di
 * satu halaman.
 */
export const GAYA_TOMBOL = GAYA

export type JenisTombol = Jenis

export function Tombol({
  children,
  onClick,
  jenis = 'utama',
  lebarPenuh = false,
  nonaktif = false,
  type = 'button',
  judul,
  fisika = false,
}: Props) {
  const [ditekan, setDitekan] = useState(false)

  const tekan = useCallback(() => {
    if (nonaktif) return
    setDitekan(true)
    onClick?.()
    window.setTimeout(() => setDitekan(false), 90)
  }, [nonaktif, onClick])

  return (
    <button
      type={type}
      title={judul}
      aria-disabled={nonaktif}
      disabled={nonaktif}
      onClick={tekan}
      className={[
        // `pixel-tegas` = border-radius 0 + sudut tergambar bertangga
        'pixel-tegas font-sans font-extrabold text-sm px-6 py-3 min-h-[44px]',
        'select-none touch-manipulation transition-transform duration-75',
        GAYA[jenis],
        /*
          Fisika 16-bit menggantikan bayangan keras biasa: `.px-btn-physics`
          sudah memasang bayangan bawah 5px dan gerak turunnya sendiri, jadi
          `shadow-pixel-sm` dan `translate-*` di bawah tidak perlu ikut.
        */
        fisika ? 'px-btn-physics' : '',
        lebarPenuh ? 'w-full' : '',
        nonaktif
          ? 'opacity-50 cursor-not-allowed'
          : ditekan && !fisika
            ? 'translate-x-[3px] translate-y-[3px] shadow-none'
            : fisika
              ? ''
              : 'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

'use client'

import { useCallback, useState, type ReactNode } from 'react'

type Jenis = 'utama' | 'kedua' | 'halus' | 'sukses'

type Props = {
  children: ReactNode
  onClick?: () => void
  jenis?: Jenis
  lebarPenuh?: boolean
  nonaktif?: boolean
  type?: 'button' | 'submit'
  judul?: string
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
  kedua:
    'bg-surface-white text-ink-primary border-[3px] border-ink-primary shadow-pixel-sm hover:bg-brand-soft',
  halus:
    'bg-brand-soft text-brand border-2 border-ink-primary hover:bg-brand hover:text-white',
  sukses:
    'bg-sukses text-white border-[3px] border-ink-primary shadow-pixel-sm hover:bg-sukses-tekan',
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
        'pixel-tegas font-sans font-extrabold text-sm px-6 py-3',
        'select-none touch-manipulation transition-transform duration-75',
        GAYA[jenis],
        lebarPenuh ? 'w-full' : '',
        nonaktif
          ? 'opacity-50 cursor-not-allowed'
          : ditekan
            ? 'translate-x-[3px] translate-y-[3px] shadow-none'
            : 'active:translate-x-[3px] active:translate-y-[3px] active:shadow-none',
      ].join(' ')}
    >
      {children}
    </button>
  )
}

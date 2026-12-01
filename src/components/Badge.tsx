import type { ReactNode } from 'react'

/**
 * Badge — bagian 30% titik pixel (§1). Satu-satunya tempat selain judul yang
 * boleh memakai font Silkscreen (§2.2). Dipakai untuk label versi, kode level,
 * dan status tingkatan.
 *
 * WARNA: ketiga nada memakai pasangan yang lulus kontras di SIANG dan MALAM.
 *
 *   brand  -> pink pekat + tinta gelap tetap (4,68:1). Putih di atas pink
 *             hanya 4,01:1 dan gagal.
 *   ink    -> kebalikan kanvas: gelap-terang di siang, terang-gelap di malam.
 *             Dulu `bg-ink-primary text-white`, yang di mode malam menjadi
 *             teks putih di atas kotak hampir putih (1,1:1, tidak terbaca).
 *   lembut -> pink muda + tinta. `text-brand` di atas pink muda hanya 3,43:1.
 */
type Nada = 'brand' | 'ink' | 'lembut'

const NADA: Record<Nada, string> = {
  brand: 'bg-brand text-di-atas-brand border-ink-primary',
  ink: 'bg-ink-primary text-canvas border-ink-primary',
  lembut: 'bg-brand-soft text-ink-primary border-ink-primary',
}

export function Badge({
  children,
  nada = 'lembut',
  className = '',
}: {
  children: ReactNode
  nada?: Nada
  className?: string
}) {
  return (
    <span
      className={[
        'font-badge text-[11px] uppercase tracking-wider leading-none',
        // Sudut tegas: badge membulat terbaca sebagai UI modern, bukan pixel.
        'inline-flex items-center px-2.5 py-1.5 border-2 pixel-tegas',
        NADA[nada],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}

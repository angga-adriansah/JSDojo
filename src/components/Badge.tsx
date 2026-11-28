import type { ReactNode } from 'react'

/**
 * Badge — bagian 30% titik pixel (§1). Satu-satunya tempat selain judul yang
 * boleh memakai font Silkscreen (§2.2). Dipakai untuk label versi, kode level,
 * dan status tingkatan.
 */
type Nada = 'brand' | 'ink' | 'lembut'

const NADA: Record<Nada, string> = {
  brand: 'bg-brand text-white border-ink-primary',
  ink: 'bg-ink-primary text-white border-ink-primary',
  lembut: 'bg-brand-soft text-brand border-ink-primary',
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

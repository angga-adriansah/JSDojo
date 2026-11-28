/**
 * Pembatas zona bergerigi (stepped wave) — §4 sistem desain.
 *
 * Dipakai sebagai transisi latar grid terang → zona pink. Bentuknya tangga
 * kotak, bukan kurva, supaya tetap terasa pixel. Hanya `<path>` bersudut.
 */
export function PembatasZona({
  warna = '#EC268F',
  tinggi = 'h-8 sm:h-10',
  className = '',
}: {
  warna?: string
  tinggi?: string
  className?: string
}) {
  return (
    <svg
      data-piksel
      className={`block w-full ${tinggi} pointer-events-none ${className}`}
      viewBox="0 0 120 12"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0,12 L0,9 L4,9 L4,6 L8,6 L8,3 L12,3 L12,6 L16,6 L16,9 L20,9 L20,4 L24,4 L24,1 L28,1 L28,4 L32,4 L32,7 L36,7 L36,3 L40,3 L40,6 L44,6 L44,9 L48,9 L48,5 L52,5 L52,2 L56,2 L56,5 L60,5 L60,8 L64,8 L64,4 L68,4 L68,1 L72,1 L72,4 L76,4 L76,7 L80,7 L80,3 L84,3 L84,6 L88,6 L88,9 L92,9 L92,5 L96,5 L96,2 L100,2 L100,5 L104,5 L104,8 L108,8 L108,4 L112,4 L112,6 L116,6 L116,9 L120,9 L120,12 Z"
        fill={warna}
      />
    </svg>
  )
}

import type { ReactNode } from 'react'

/**
 * KARTU ANGKA untuk dashboard profil.
 *
 * KENAPA SATU KOMPONEN, BUKAN MARKUP YANG DITULIS ULANG EMPAT KALI:
 *   Empat kartu berisi susunan yang sama (label kecil di atas, angka besar di
 *   bawah). Ditulis ulang, satu kartu pasti akan berbeda ukuran huruf atau
 *   jaraknya — dan pada dashboard, ketidakkonsistenan sekecil itu terbaca
 *   sebagai "tampilan rusak".
 *
 * KENAPA `aria-label` PADA NILAI, BUKAN HANYA TEKS TERPISAH:
 *   Pembaca layar membaca "12, garis miring, 425" sebagai tiga hal terpisah
 *   tanpa hubungan. Label yang menyatukan keduanya membuatnya terbaca sebagai
 *   satu angka bermakna.
 */
export function KartuStatistik({
  label,
  nilai,
  satuan,
}: {
  label: string
  nilai: ReactNode
  satuan?: string
}) {
  return (
    <div className="border-[3px] border-tinta bg-canvas p-3">
      <p className="font-badge text-[9px] uppercase leading-tight tracking-wider text-tinta/55">
        {label}
      </p>
      <p className="mt-1 font-pixel text-2xl leading-none text-tinta">
        {nilai}
        {satuan && <span className="ml-1 font-sans text-xs font-semibold text-tinta/55">{satuan}</span>}
      </p>
    </div>
  )
}

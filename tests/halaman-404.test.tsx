import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import TidakDitemukan from '@/app/not-found'

/**
 * HALAMAN TERAKHIR DARI PENGGILIRAN KONTEN — 404.
 *
 * Dua hal yang dikunci:
 *
 *   1. Teks 404 duduk LANGSUNG di atas pemandangan (bintang & bulan). Kicker
 *      "Galat 404" memakai `text-brand` tanpa bidang, dan paragrafnya memakai
 *      `border-tinta` yang tidak punya token. Solusinya: seluruh isi masuk satu
 *      `px-frame bg-canvas` — pola yang sama dengan kartu tamu profil & /masuk.
 *
 *   2. Tombol "PILIH TINGKATAN" memakai varian `utama` (putih di atas #EC268F
 *      = 4,01:1, gagal AA). Harus `utama-gelap` (4,68:1).
 *
 * Catatan: di berkas ini `<Tombol>` dibungkus `<Link>` — tombol di dalam
 * tautan, dua kontrol interaktif bersarang. Diganti `TautanTombol` (satu
 * elemen `<a>` bergaya tombol), dan tes memastikan tidak ada `a > button`.
 */

const akar = join(__dirname, '..')
const baca = (relatif: string) => readFileSync(join(akar, relatif), 'utf8')

function kodeSaja(isi: string): string {
  return isi
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((baris) => {
      const t = baris.trim()
      return !t.startsWith('*') && !t.startsWith('//')
    })
    .join('\n')
}

describe('404 — sumber', () => {
  it('tidak memakai kelas `tinta`, `shadow-pixel` hantu, atau `pixel-kartu`', () => {
    const kode = kodeSaja(baca('src/app/not-found.tsx'))
    expect(kode).not.toMatch(/\b(?:text|border|bg|divide|from|to)-tinta\b/)
    expect(kode).not.toMatch(/\bshadow-pixel\b(?!-)/)
    expect(kode).not.toContain('pixel-kartu')
    expect(kode).toContain('px-frame')
  })
})

describe('404 — render', () => {
  it('seluruh isi berada di panel px-frame tanpa kelas hantu', () => {
    const { container } = render(<TidakDitemukan />)
    expect(container.querySelector('.px-frame')).toBeTruthy()
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta|kertas/),
    )
    expect(sisa).toHaveLength(0)
  })

  it('dua jalan pulang berupa tautan bertombol dengan fisika', () => {
    const { container, getByText } = render(<TidakDitemukan />)
    const tautan = [...container.querySelectorAll('a')]
    expect(tautan).toHaveLength(2)
    for (const a of tautan) expect(a.className).toContain('px-btn-physics')

    // Tidak ada kontrol interaktif bersarang (a > button).
    expect(container.querySelectorAll('a button')).toHaveLength(0)

    expect(getByText('PILIH TINGKATAN').className).toContain('text-di-atas-brand')
    expect(getByText('KE BERANDA').className).not.toContain('text-white')
  })
})
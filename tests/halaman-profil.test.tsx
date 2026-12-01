import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { AvatarProfil } from '@/components/AvatarProfil'
import { GrafikBatang } from '@/components/GrafikBatang'
import { KartuStatistik } from '@/components/KartuStatistik'
import { LevelPemain } from '@/components/LevelPemain'
import { ProgresTamu } from '@/components/ProgresTamu'

/**
 * HALAMAN KELIMA — /profil.
 *
 * Cacat yang dikunci di sini:
 *
 *   1. `tinta` tetap kelas hantu di seluruh komponen halaman ini. Dampaknya
 *      paling parah pada ANGKA: "Level selesai", "Total XP", level pemain, dan
 *      grafik semuanya memakai `text-tinta`. Tanpa token, teks mewarisi warna
 *      induk dan hierarki angka hilang.
 *
 *   2. `shadow-pixel` (tanpa akhiran) juga hantu. Yang terdefinisi hanya
 *      `--shadow-pixel-ink` dan `--shadow-pixel-sm`; kartu tamu menulis
 *      `shadow-pixel` yang tidak menghasilkan bayangan.
 *
 * Komponen `TombolMasuk`/`TombolKeluar` TIDAK dirender: keduanya menarik
 * `next-auth/react` → `next/server`, yang gagal di jsdom. Yang mengunci
 * keduanya cukup pemindaian sumber.
 */

const akar = join(__dirname, '..')
const baca = (relatif: string) => readFileSync(join(akar, relatif), 'utf8')

/** Buang komentar supaya dokumentasi lama tidak dituduh sebagai kode. */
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

const BERKAS_PROFIL = [
  'src/app/profil/page.tsx',
  'src/components/AvatarProfil.tsx',
  'src/components/GrafikBatang.tsx',
  'src/components/KartuStatistik.tsx',
  'src/components/LevelPemain.tsx',
  'src/components/ProgresTamu.tsx',
  'src/components/TombolKeluar.tsx',
  'src/components/TombolMasuk.tsx',
]

describe('/profil — token hantu dibersihkan', () => {
  it.each(BERKAS_PROFIL)('%s tidak memakai kelas `tinta`', (relatif) => {
    const kode = kodeSaja(baca(relatif))
    expect(kode).not.toMatch(/\b(?:text|border|bg|divide|from|to)-tinta\b/)
  })

  it('page.tsx tidak lagi memakai `shadow-pixel` (hantu) maupun `pixel-kartu`', () => {
    const kode = kodeSaja(baca('src/app/profil/page.tsx'))
    expect(kode).not.toMatch(/\bshadow-pixel\b(?!-)/)
    expect(kode).not.toContain('pixel-kartu')
    expect(kode).toContain('px-frame')
  })

  it('page.tsx menyalakan fisika pada tautan/tombolnya', () => {
    const kode = kodeSaja(baca('src/app/profil/page.tsx'))
    expect(kode).toMatch(/<TautanTombol[\s\S]*?fisika/)
  })
})

describe('AvatarProfil', () => {
  it('memakai border nyata dan inisial tinta, bukan pink di atas pink', () => {
    const { container } = render(<AvatarProfil nama="Rani Putri" gambar={null} />)
    expect(container.innerHTML).toContain('border-ink-primary')
    expect(container.textContent).toContain('RP')
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta/),
    )
    expect(sisa).toHaveLength(0)
  })
})

const dataGrafik = [
  { label: 'P1', nama: 'Dasar', nilai: 3, maks: 25, aktif: true },
  { label: 'P2', nama: 'Lanjut', nilai: 0, maks: 20, aktif: false },
]

describe('GrafikBatang', () => {
  it('label dan angka memakai token tinta nyata', () => {
    const { container } = render(<GrafikBatang data={dataGrafik} judul="Level selesai" />)
    expect(container.innerHTML).toContain('text-ink-secondary')
    expect(container.innerHTML).toContain('border-ink-primary')
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta/),
    )
    expect(sisa).toHaveLength(0)
  })
})

describe('KartuStatistik', () => {
  it('memakai px-frame dan angka tinta nyata', () => {
    const { container } = render(<KartuStatistik label="Total XP" nilai={425} />)
    expect(container.querySelector('.px-frame')).toBeTruthy()
    expect(container.textContent).toContain('425')
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta/),
    )
    expect(sisa).toHaveLength(0)
  })
})

describe('LevelPemain', () => {
  it('trek pakai px-well dan angka level tinta nyata', () => {
    const { container } = render(
      <LevelPemain
        data={{
          level: 3,
          xpDiLevel: 40,
          butuh: 120,
          sisa: 80,
          persen: 0.333,
          totalXp: 1000,
        }}
      />,
    )
    expect(container.querySelector('.px-well')).toBeTruthy()
    expect(container.textContent).toContain('3')
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta/),
    )
    expect(sisa).toHaveLength(0)
  })
})

describe('ProgresTamu', () => {
  it('kartu angka tamu memakai px-frame tanpa kelas hantu', () => {
    const { container } = render(<ProgresTamu />)
    expect(container.querySelectorAll('.px-frame').length).toBeGreaterThanOrEqual(1)
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta/),
    )
    expect(sisa).toHaveLength(0)
  })
})

/*
  Tombol pink tidak boleh memakai `utama`: teks putihnya di atas #EC268F cuma
  4,01:1 dan gagal WCAG AA. Varian yang benar adalah `utama-gelap` (tinta
  gelap di atas pink, 4,68:1).
*/
describe('/profil — tombol pink memakai varian berkontras cukup', () => {
  it.each(['src/components/TombolMasuk.tsx', 'src/components/TombolKeluar.tsx'])(
    '%s memakai utama-gelap, bukan utama',
    (relatif) => {
      const kode = kodeSaja(baca(relatif))
      expect(kode).toContain('utama-gelap')
      expect(kode).not.toMatch(/jenis="utama"/)
    },
  )

  it('CTA dashboard tidak memakai `utama` mentah', () => {
    const kode = kodeSaja(baca('src/app/profil/page.tsx'))
    expect(kode).not.toMatch(/jenis="utama"/)
    expect(kode).toContain('utama-gelap')
  })
})
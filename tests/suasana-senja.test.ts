import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

/*
  SUASANA SENJA UNTUK MODE SIANG.

  Pemilik memutuskan latar mode siang terlalu terang dan harus terbaca sebagai
  senja: langit ungu tua di atas, plum di tengah, jingga bara di ufuk. Karena
  langitnya menjadi gelap, teks hero TIDAK BISA lagi memakai tinta gelap.
  Tes ini mengunci tiga hal sekaligus:

    1. nilai token pemandangan siang memang palet senja,
    2. teks di atas hero memakai token terang yang tidak ikut berubah di mode
       malam (seperti `di-atas-brand`, nilainya sengaja tetap),
    3. latar hero diisi warna ufuk supaya bagian pemandangan yang transparan
       tidak lagi menampilkan kanvas terang sebagai pita putih.
*/

const AKAR = path.resolve(__dirname, '..')

function baca(relatif: string): string {
  return readFileSync(path.join(AKAR, relatif), 'utf8')
}

/** Ambil isi satu blok CSS berdasarkan pembuka yang berdiri di awal baris. */
function blok(css: string, pembuka: string): string {
  const aman = pembuka.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const pola = new RegExp(`(?:^|\\n)\\s*${aman}\\s*\\{`)
  const cocok = pola.exec(css)
  if (!cocok) return ''
  const kurung = cocok.index + cocok[0].length - 1
  let dalam = 0
  for (let i = kurung; i < css.length; i++) {
    if (css[i] === '{') dalam++
    else if (css[i] === '}') {
      dalam--
      if (dalam === 0) return css.slice(kurung + 1, i)
    }
  }
  return ''
}

function nilai(blokCss: string, nama: string): string {
  const hasil = blokCss.match(new RegExp(`--${nama}:\\s*(#[0-9a-fA-F]{6})`))
  return (hasil?.[1] ?? '').toLowerCase()
}

const css = baca('src/app/globals.css')
const siang = blok(css, ':root')
const malam = blok(css, "[data-tema='malam']")
const tema = blok(css, '@theme')

const PALET_SENJA: Record<string, string> = {
  'pemandangan-langit-atas': '#2a1036',
  'pemandangan-langit-tengah': '#5c2a52',
  'pemandangan-langit-bawah': '#b85446',
  'pemandangan-matahari': '#ffb36b',
  'pemandangan-matahari-terang': '#ffe6c4',
  'pemandangan-matahari-halo': '#e0855a',
  'pemandangan-awan': '#e2a08f',
  'pemandangan-awan-bayang': '#9c5c68',
  'pemandangan-burung': '#1c0c22',
  'pemandangan-gunung-jauh': '#5a3359',
  'pemandangan-gunung-dekat': '#3b2038',
  'pemandangan-daratan': '#5a3040',
  'pemandangan-daratan-gelap': '#4a2a3c',
  'pemandangan-bukit': '#8a4560',
  'pemandangan-bukit-gelap': '#5e2c42',
  'pemandangan-air': '#2f3b63',
  'pemandangan-air-terang': '#7fa7c9',
  'pemandangan-air-gelap': '#22344f',
  'pemandangan-batang': '#2a1522',
  'pemandangan-daun': '#6b3b55',
  'pemandangan-pohon': '#a8356b',
  'pemandangan-pohon-terang': '#d45c9a',
}

describe('Senja — palet pemandangan mode siang', () => {
  it.each(Object.entries(PALET_SENJA))('%s memakai nilai senja', (nama, harapan) => {
    expect(nilai(siang, nama), `--${nama} di :root`).toBe(harapan)
  })

  it('langit senja lebih gelap daripada langit mode malam? Tidak — malam tetap paling gelap', () => {
    const atasSenja = Number.parseInt(nilai(siang, 'pemandangan-langit-atas').slice(1, 3), 16)
    const atasMalam = Number.parseInt(nilai(malam, 'pemandangan-langit-atas').slice(1, 3), 16)
    expect(atasMalam).toBeLessThan(atasSenja)
  })
})

describe('Senja — teks di atas langit gelap', () => {
  it('menyediakan token teks senja yang selalu terang di kedua mode', () => {
    expect(nilai(tema, 'color-di-atas-senja')).toBe('#fff3e8')
    expect(nilai(tema, 'color-di-atas-senja-lembut')).toBe('#f0cfd8')

    // Seperti `di-atas-brand`: latar senja tetap gelap di mode malam, jadi
    // nilainya tidak boleh ditimpa menjadi lain.
    expect(malam).not.toContain('--color-di-atas-senja')
  })

  it('judul dan subjudul hero tidak lagi memakai tinta gelap', () => {
    const halaman = baca('src/app/page.tsx')

    const judul = halaman.match(/<h1[^>]*className="([^"]*)"/)
    expect(judul).not.toBeNull()
    expect(judul![1]).toContain('text-di-atas-senja')
    expect(judul![1]).not.toContain('text-ink-primary')

    const subjudul = halaman.match(/<p[^>]*className="([^"]*)"[\s\S]*?JSDojo mengajarkan/)
    expect(subjudul).not.toBeNull()
    expect(subjudul![1]).toContain('text-di-atas-senja-lembut')
    expect(subjudul![1]).not.toContain('text-ink-secondary')
  })

  it('wordmark dan menu desktop Navbar memakai teks senja', () => {
    const navbar = baca('src/components/Navbar.tsx')
    const wordmark = navbar.match(/<span className="([^"]*)">JSDojo<\/span>/)
    expect(wordmark).not.toBeNull()
    expect(wordmark![1]).toContain('text-di-atas-senja')

    const menuDesktop = navbar.match(/aria-label="Bagian halaman"[\s\S]*?className="([^"]*)"/)
    expect(menuDesktop).not.toBeNull()
    expect(menuDesktop![1]).toContain('text-di-atas-senja')
  })
})

describe('Senja — panel menu tetap terbaca', () => {
  it('tautan panel ponsel tetap memakai tinta gelap di atas kanvas terang', () => {
    const navbar = baca('src/components/Navbar.tsx')
    const panel = navbar.slice(navbar.indexOf('id="menu-ponsel"'))
    expect(panel).toContain('bg-canvas')
    expect(panel).toContain('text-ink-primary')
    expect(panel).not.toContain('text-di-atas-senja')
  })
})

describe('Senja — latar hero menutup celah pemandangan', () => {
  it('hero memakai kelas ufuk dan CSS-nya mengambil token langit bawah', () => {
    expect(baca('src/app/page.tsx')).toContain('px-hero-senja')
    expect(css).toMatch(/\.px-hero-senja\s*\{[^}]*background:\s*var\(--pemandangan-langit-bawah\)/)
  })
})

describe('Senja — kontras teks hero terukur', () => {
  const luminans = (hex: string) => {
    const kanal = [1, 3, 5].map((i) => {
      const s = Number.parseInt(hex.slice(i, i + 2), 16) / 255
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
    })
    return 0.2126 * kanal[0] + 0.7152 * kanal[1] + 0.0722 * kanal[2]
  }
  const rasio = (a: string, b: string) => {
    const [terang, gelap] = [luminans(a), luminans(b)].sort((x, y) => y - x)
    return (terang + 0.05) / (gelap + 0.05)
  }

  it('judul dan subjudul lolos AA di pita langit tempatnya duduk', () => {
    const judul = nilai(tema, 'color-di-atas-senja')
    const subjudul = nilai(tema, 'color-di-atas-senja-lembut')

    for (const pita of ['pemandangan-langit-atas', 'pemandangan-langit-tengah']) {
      const latar = nilai(siang, pita)
      expect(rasio(judul, latar), `judul di ${pita}`).toBeGreaterThanOrEqual(4.5)
      expect(rasio(subjudul, latar), `subjudul di ${pita}`).toBeGreaterThanOrEqual(4.5)
    }
  })
})
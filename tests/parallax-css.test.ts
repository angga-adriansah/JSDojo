import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Uji CSS parallax — PASANGAN WAJIB dari tests/parallax.test.tsx.
 *
 * Kenapa dipisah: komponen hanya menulis variabel `--px`/`--py`. Kalau CSS
 * lupa memakainya, tes komponen tetap hijau padahal layar tidak bergerak
 * sama sekali. Berkas ini mengunci sisi CSS-nya.
 */

const css = readFileSync(resolve(process.cwd(), 'src/app/globals.css'), 'utf8')

/** Membuang komentar agar pencocokan tidak tertipu teks penjelasan. */
const polos = css.replace(/\/\*[\s\S]*?\*\//g, '')

describe('globals.css — parallax penuh', () => {
  it('mendaftarkan --px / --py / --tx / --ty lewat @property', () => {
    for (const nama of ['--px', '--py', '--tx', '--ty']) {
      const pola = new RegExp(`@property\\s+${nama}\\s*\\{[^}]*syntax:\\s*'<number>'`)
      expect(polos, `${nama} belum terdaftar sebagai <number>`).toMatch(pola)
    }
  })

  it('lapisan memakai --px dan --py untuk menghitung pergeseran', () => {
    const aturan = polos.match(/\[data-parallax\]\s*\[data-parallax-depth\]\s*\{[^}]*\}/g)
    expect(aturan).not.toBeNull()
    const gabung = aturan!.join('\n')
    expect(gabung).toContain('var(--px)')
    expect(gabung).toContain('var(--py)')
    expect(gabung).toContain('translate3d')
  })

  it('amplitudo sesuai §6: 5px horizontal dan 2.5px vertikal', () => {
    const aturan = polos.match(/\[data-parallax\]\s*\[data-parallax-depth\]\s*\{[^}]*\}/g)
    const gabung = aturan!.join('\n')
    expect(gabung).toContain('-5px')
    expect(gabung).toContain('-2.5px')
  })

  it('kedalaman dibaca dari atribut via attr(), bukan konstanta ganda', () => {
    const aturan = polos.match(/\[data-parallax\]\s*\[data-parallax-depth\]\s*\{[^}]*\}/g)
    expect(aturan!.join('\n')).toContain('attr(data-parallax-depth')
  })

  it('hanya memakai properti yang aman untuk compositor', () => {
    const aturan = polos.match(/\[data-parallax\][^{]*\{[^}]*\}/g)!.join('\n')
    // transform/opacity/translate boleh; top/left/margin tidak
    expect(aturan).not.toMatch(/(^|\s)(top|left|right|bottom|margin|width|height):/)
  })

  it('animasi scroll dibungkus prefers-reduced-motion: no-preference', () => {
    // Pola yang diminta panduan `motion`: deklarasikan DI DALAM no-preference,
    // bukan deklarasikan lalu matikan dengan animation:none.
    const blok = polos.match(
      /@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{[\s\S]*?animation:\s*geserScroll/,
    )
    expect(blok).not.toBeNull()
  })

  it('memakai view-timeline, bukan listener scroll', () => {
    expect(polos).toContain('view-timeline')
    expect(polos).toContain('animation-timeline')
    expect(polos).toContain('animation-range')
  })

  it('memberi jarak scroll berbeda per lapisan (efek berlapis)', () => {
    for (const [depth, jarak] of [
      ['0.4', '8px'],
      ['0.8', '18px'],
      ['1.3', '32px'],
      ['2.0', '52px'],
    ]) {
      const pola = new RegExp(
        `\\[data-parallax-depth='${depth.replace('.', '\\.')}'\\]\\s*\\{\\s*--jarak-scroll:\\s*${jarak}`,
      )
      expect(polos, `lapisan ${depth} belum punya --jarak-scroll: ${jarak}`).toMatch(pola)
    }
  })

  it('menghormati prefers-reduced-motion: reduce dengan mengunci transform', () => {
    const blok = polos.match(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{[\s\S]*?\}/)
    expect(blok).not.toBeNull()
    expect(blok![0]).toContain('transform: none')
  })

  it('wadah parallax memakai overflow clip, bukan scroll container', () => {
    const aturan = polos.match(/\[data-parallax\]\s*\{[^}]*\}/g)!.join('\n')
    expect(aturan).toContain('overflow: clip')
  })

  it('tidak memakai animation-duration 0.01ms (dilarang panduan motion)', () => {
    expect(polos).not.toContain('0.01ms')
  })
})

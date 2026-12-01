import { describe, it, expect } from 'vitest'
import { render as renderAsli, fireEvent } from '@testing-library/react'
import { SessionProvider } from 'next-auth/react'
import type { ReactElement } from 'react'

import Pembuka from '@/app/page'

/**
 * MEMBUNGKUS DENGAN `SessionProvider` — SAMA SEPERTI APLIKASI SEBENARNYA.
 *
 * KENAPA PERLU: `Navbar` memakai `useSession` untuk memilih label tombol
 * ("Masuk" atau "Profil"). Tanpa provider, `useSession` melempar galat dan
 * SELURUH 21 tes di berkas ini gagal — bukan karena beranda rusak, melainkan
 * karena tesnya me-render lebih teliti daripada aplikasi.
 *
 * KENAPA `session={null}`: keadaan yang diuji adalah "belum masuk", yang
 * memang bawaan bagi pengunjung baru. Dengan `null`, provider tidak mencoba
 * menghubungi endpoint sesi, sehingga tesnya tetap cepat dan tidak butuh
 * jaringan.
 */
function render(ui: ReactElement) {
  return renderAsli(
    <SessionProvider session={null} refetchOnWindowFocus={false}>
      {ui}
    </SessionProvider>,
  )
}

/**
 * Mengunci SUSUNAN layar pembuka sesuai referensi posisi pemilik:
 *
 *   navbar (atas) -> judul + subjudul -> maskot -> CTA
 *   pemandangan = LATAR di dasar hero (absolute bottom-0, z-0)
 *   pembatas gerigi -> zona pink berisi kartu
 */
describe('Layar pembuka — susunan posisi', () => {
  it('ada navbar di paling atas hero', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const blokKonten = hero.querySelector('div.relative')
    expect(blokKonten).not.toBeNull()

    // Elemen pertama di dalam konten hero adalah <header> (navbar)
    const pertama = blokKonten!.firstElementChild!
    expect(pertama.tagName.toLowerCase()).toBe('header')
  })

  /*
   * KEPUTUSAN PEMILIK (opsi B): kartu CTA + maskot PINDAH keluar hero.
   *
   * Saat keduanya masih di dalam hero, latar pemandangan sudah `inset-0`
   * sehingga kartu duduk DI ATAS gunung, maskot besar, dan air sungai —
   * terlihat jelas di tangkapan layar desktop maupun mobile. Pemilik memilih
   * hero jadi panggung pemandangan murni.
   *
   * Yang diuji: hero TIDAK lagi memuat CTA/maskot, dan keduanya ADA di zona
   * pink (bukan dihapus).
   */
  it('hero murni panggung pemandangan: tidak ada CTA maupun maskot di dalamnya', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!

    expect(hero.querySelector('a[href="/tingkat"]')).toBeNull()
    // Maskot naga (aria-label-nya menyebut "naga") juga tidak boleh di hero.
    expect(hero.querySelector('button[aria-label*="naga"]')).toBeNull()
    expect(hero.querySelector('button[aria-label*="Jojo"]')).toBeNull()
  })

  it('CTA + maskot tetap ada, dipindah ke zona pink di bawah gerigi', () => {
    const { container, getByRole } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const pink = container.querySelector('section.bg-brand')!

    const cta = pink.querySelector('a[href="/tingkat"]')
    expect(cta).not.toBeNull()
    expect(hero.contains(cta!)).toBe(false)

    const maskot = getByRole('button', { name: /Maskot naga pixel 360 derajat/ })
    expect(pink.contains(maskot)).toBe(true)
    expect(hero.contains(maskot)).toBe(false)
  })

  it('urutan di dalam hero: navbar lalu judul, tanpa maskot/CTA', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const konten = hero.querySelector('div.relative')!

    const semua = Array.from(konten.querySelectorAll('*'))
    const navbar = semua.indexOf(konten.querySelector('header')!)
    const judul = semua.indexOf(konten.querySelector('h1')!)

    expect(judul).toBeGreaterThan(navbar)
  })

  it('pemandangan adalah LATAR PENUH hero: absolute inset-0, z-0', () => {
    const { container } = render(<Pembuka />)
    const kelas = (container.querySelector('[data-parallax]') as HTMLElement).className

    expect(kelas).toContain('absolute')
    // Permintaan pemilik: latar mengisi dari paling atas batas web sampai batas
    // section kedua — jadi `inset-0`, bukan pita di dasar (`bottom-0`).
    expect(kelas).toContain('inset-0')
    expect(kelas).not.toMatch(/\bbottom-0\b/)
    expect(kelas).toContain('z-0')
  })

  it('konten hero berada di atas latar (relative z-10)', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const konten = hero.querySelector('div.relative')!
    expect(konten.className).toContain('z-10')
  })

  it('latar berada SEBELUM konten di DOM agar tertimpa, bukan menimpa', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const anak = Array.from(hero.children)
    const indeksLatar = anak.findIndex((el) => el.hasAttribute('data-parallax'))
    const indeksKonten = anak.findIndex((el) => el.querySelector('h1') !== null)

    expect(indeksLatar).toBeGreaterThanOrEqual(0)
    expect(indeksKonten).toBeGreaterThan(indeksLatar)
  })

  /*
   * CACAT YANG PERNAH TERJADI (diukur lewat scripts/_ukur-latar.mjs):
   * `PembatasZona` diletakkan DI ANTARA hero dan zona pink. Akibatnya latar
   * pemandangan berhenti 40px di atas zona pink — pemilik melihat "bagian
   * bawah background tidak sampai batas section kedua".
   *
   * Perbaikannya: gerigi dipindah ke DALAM hero (absolute bottom-0), sehingga
   * hero langsung bersambung ke section berikutnya. jsdom tidak menghitung
   * layout, jadi yang dikunci di sini adalah SEBABNYA: gerigi harus anak hero,
   * dan tidak boleh ada gerigi yang berdiri sendiri di antara section.
   */
  it('gerigi pemisah berada DI DALAM hero, bukan di antara dua section', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    const konten = container.querySelector('main')!

    // Gerigi = svg dengan viewBox 120x12
    const gerigi = Array.from(container.querySelectorAll('svg')).filter(
      (el) => el.getAttribute('viewBox') === '0 0 120 12',
    )
    expect(gerigi).toHaveLength(1)

    // Harus berada di dalam hero...
    expect(hero.contains(gerigi[0])).toBe(true)
    // ...dan tidak lagi menjadi saudara section (anak langsung <main>).
    expect(konten.contains(gerigi[0])).toBe(true)
    expect(gerigi[0].parentElement).not.toBe(konten)
  })

  it('hero langsung bersambung ke section berikutnya (tanpa pita pemisah)', () => {
    const { container } = render(<Pembuka />)
    const main = container.querySelector('main')!
    const anakLangsung = Array.from(main.children)
    const indeksHero = anakLangsung.findIndex((el) => el.tagName === 'SECTION')
    const indeksSection2 = anakLangsung.findIndex(
      (el, i) => i > indeksHero && el.tagName === 'SECTION',
    )

    // Tidak ada elemen lain (gerigi) di antara hero dan section kedua.
    expect(indeksSection2).toBe(indeksHero + 1)
  })

  it('hero memakai tinggi layar penuh agar latar menutupi seluruh bidang', () => {
    const { container } = render(<Pembuka />)
    const hero = container.querySelector('section')!
    expect(hero.className).toContain('min-h-screen')
  })

  /*
   * Kartu CTA pindah ke zona pink (opsi B). Yang diuji hanya BENTUK-nya: gaya
   * pixel art (sudut tajam, bayangan keras), bukan tata letaknya.
   *
   * PERUBAHAN 2026-12-01: bentuknya naik dari "border tebal + bayangan" ke
   * `.px-frame`, yaitu bevel 16-bit: border 3px, kilau dalam di sisi atas-kiri,
   * bayangan dalam di sisi bawah-kanan, ditambah bayangan luar keras.
   * Alasannya: kotak dengan bayangan saja terbaca sebagai kartu modern yang
   * ditempeli bayangan, bukan sebagai lempeng pixel. Yang diuji tetap hal yang
   * sama (bentuk pixel, bukan kartu membulat), hanya penandanya yang berganti.
   */
  it('kartu CTA memakai bentuk pixel art, bukan kartu membulat', () => {
    const { container } = render(<Pembuka />)
    const kartu = container.querySelector('a[href="/tingkat"]')!.parentElement!

    // Sudut tajam + bevel keras = pixel art. `rounded-*` dilarang.
    expect(kartu.className).toContain('px-frame')
    expect(kartu.className).not.toMatch(/\brounded-(full|md|lg|xl|2xl|3xl)\b/)

    // Wajib punya latar kanvas penuh agar teks kecil tetap terbaca di zona pink
    expect(kartu.className).toContain('bg-canvas')
  })

  /*
   * KONTRAS TEKS DI ATAS BIDANG PINK.
   *
   * Pink brand #EC268F tidak berubah di mode malam, jadi latarnya tetap terang
   * di kedua mode. Artinya teks di atasnya juga harus tetap GELAP.
   *
   * Angkanya (WCAG, teks 11px butuh 4,5:1):
   *   putih penuh di atas pink        = 4,01:1  GAGAL
   *   putih 80% di atas pink          = 3,00:1  GAGAL
   *   tinta malam (hampir putih)      = 3,53:1  GAGAL
   *   tinta gelap tetap `di-atas-brand` = 4,68:1  LULUS
   *
   * Karena itu label, badge tingkat, dan angka langkah memakai token
   * `--color-di-atas-brand`, bukan `text-white` atau `text-ink-primary`.
   */
  it('label zona pink memakai tinta gelap tetap, bukan putih', () => {
    const { container } = render(<Pembuka />)
    const label = Array.from(container.querySelectorAll('p')).find((p) =>
      /dua tingkatan/i.test(p.textContent ?? ''),
    )

    expect(label).toBeTruthy()
    expect(label!.className).toContain('text-di-atas-brand')
    expect(label!.className).not.toContain('text-white')
  })

  /*
   * WCAG 2.2.2 (Pause, Stop, Hide): pemandangan bergerak terus, jadi tombol
   * Jeda wajib ada dan wajib bisa dijangkau. Tombol ini ikut pindah bersama
   * kartu CTA — kalau ia tertinggal di hero, ia akan tertutup lapisan latar.
   */
  it('tombol Jeda ada dan berada di zona pink bersama kartu CTA', () => {
    const { container, getByRole } = render(<Pembuka />)
    const pink = container.querySelector('section.bg-brand')!

    const jeda = getByRole('button', { name: /gerak pemandangan/ })
    expect(pink.contains(jeda)).toBe(true)
    expect(jeda.textContent).toBe('Jeda')
  })

  it('hanya ada SATU pemandangan, dan bukan anak langsung <main>', () => {
    const { container } = render(<Pembuka />)
    const main = container.querySelector('main')!
    expect(main.querySelectorAll('[data-parallax]').length).toBe(1)
    expect(
      Array.from(main.children).some((el) => el.hasAttribute('data-parallax')),
    ).toBe(false)
  })

  it('tidak ada gerigi yang berdiri sendiri di antara hero dan zona pink', () => {
    const { container } = render(<Pembuka />)
    const main = container.querySelector('main')!
    const anak = Array.from(main.children)

    const indeksHero = anak.findIndex((el) => el.tagName.toLowerCase() === 'section')
    const indeksPink = anak.findIndex(
      (el) => el.tagName.toLowerCase() === 'section' && el.className.includes('bg-brand'),
    )

    // Hero dan zona pink harus BERSAMBUNGAN. Dulu `PembatasZona` diletakkan
    // di antaranya sehingga latar pemandangan berhenti 40px di atas zona pink;
    // pemilik melihat bagian bawah latar tidak sampai batas section kedua.
    expect(indeksHero).toBeGreaterThanOrEqual(0)
    expect(indeksPink).toBe(indeksHero + 1)
  })

  it('zona pink berisi kartu tingkatan', () => {
    const { container } = render(<Pembuka />)
    const pink = container.querySelector('section.bg-brand')!
    expect(pink.querySelectorAll('article').length).toBe(2)
  })

  it('judul memakai font-pixel, SEMUA paragraf memakai font-sans (§2.2)', () => {
    const { container } = render(<Pembuka />)
    expect(container.querySelector('h1')!.className).toContain('font-pixel')

    const paragraf = Array.from(container.querySelectorAll('p'))
    expect(paragraf.length).toBeGreaterThan(0)
    for (const p of paragraf) {
      expect(p.className).toContain('font-sans')
      expect(p.className).not.toContain('font-pixel')
    }
  })

  it('tombol CTA bersudut tajam dan font-sans, bukan font pixel', () => {
    const { getByText } = render(<Pembuka />)
    const tombol = getByText('Mulai Belajar - Gratis')
    expect(tombol.className).toContain('pixel-tegas')
    expect(tombol.className).not.toMatch(/\brounded-full\b/)
    expect(tombol.className).toContain('font-sans')
    expect(tombol.className).not.toContain('font-pixel')
  })

  // ---- WCAG 2.2.2: Pause, Stop, Hide ------------------------------------
  it('menyediakan tombol JEDA gerak yang terjangkau keyboard', () => {
    const { getByRole } = render(<Pembuka />)
    const tombol = getByRole('button', { name: /^Jeda gerak pemandangan$/i })
    expect(tombol.tagName.toLowerCase()).toBe('button')
    // <button type="button"> otomatis fokusable & bisa ditekan Enter/Spasi
    expect(tombol.getAttribute('type')).toBe('button')
  })

  it('tombol JEDA berada di lapisan konten, bukan di dalam latar', () => {
    const { container, getByRole } = render(<Pembuka />)
    const latar = container.querySelector('[data-parallax]')!
    const tombol = getByRole('button', { name: /^Jeda gerak pemandangan$/i })
    // Kalau tombol ada di dalam latar, ia tidak akan pernah bisa diklik
    // karena latar pointer-events-none dan tertutup konten z-10.
    expect(latar.contains(tombol)).toBe(false)
  })

  it('menekan JEDA menghentikan parallax dan labelnya berubah', () => {
    const { container, getByRole } = render(<Pembuka />)
    const latar = () => container.querySelector('[data-parallax]') as HTMLElement

    expect(latar().getAttribute('data-parallax')).toBe('aktif')

    fireEvent.click(getByRole('button', { name: /^Jeda gerak pemandangan$/i }))

    expect(latar().getAttribute('data-parallax')).toBe('nonaktif')
    expect(latar().getAttribute('data-parallax-scroll')).toBe('tidak')
    expect(getByRole('button', { name: /^Lanjutkan gerak pemandangan$/i })).toBeTruthy()
  })

  it('label JEDA tidak memakai aria-pressed bersamaan (panduan motion)', () => {
    const { getByRole } = render(<Pembuka />)
    const tombol = getByRole('button', { name: /^Jeda gerak pemandangan$/i })
    expect(tombol.hasAttribute('aria-pressed')).toBe(false)
  })
})

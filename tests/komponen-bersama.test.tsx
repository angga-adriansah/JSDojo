import { describe, it, expect, vi } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { render, fireEvent } from '@testing-library/react'

/*
  `Navbar` memakai `useSession`, yang menarik `next-auth/react` → `next/server`
  dan gagal dimuat di jsdom. Mock dipasang sebelum impor Navbar.
*/
vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
  useSession: () => ({ data: null, status: 'unauthenticated' }),
}))

import { Navbar } from '@/components/Navbar'
import { GAYA_TOMBOL } from '@/components/Tombol'

/**
 * KOMPONEN BERSAMA — Navbar dan varian tombol `utama`.
 *
 * Ini penutup penggiliran: perubahan di sini berlaku untuk semua halaman, jadi
 * cacat yang dikunci di sini adalah cacat yang selama ini dibayar di setiap
 * navigasi.
 *
 *   1. `utama` (varian BAWAAN `Tombol`) memakai teks putih di atas pink
 *      #EC268F = 4,01:1, gagal WCAG AA. Karena ia bawaan, setiap tombol yang
 *      tidak menyebut `jenis` ikut gagal. Varian `utama-gelap` dulu dipakai
 *      sebagai tambalan; sekarang tambalannya jadi obatnya, dan nama gandanya
 *      dihapus supaya tidak ada dua nama untuk satu rupa.
 *
 *   2. Navbar tidak punya menu ponsel: `hidden md:flex` membuat tautan section
 *      HILANG di bawah 768px tanpa pengganti. Ponsel hanya melihat logo dan
 *      tombol masuk.
 *
 *   3. Navbar menautkan `#tentang`, section yang tidak pernah ada di halaman
 *      beranda. Tautan mati (antislop R-24).
 *
 *   4. Tombol aksi Navbar ditulis tangan: putih di atas pink (4,01:1) plus
 *      panah "→" dekoratif.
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

function semuaBerkasSumber(dir: string, keluar: string[] = []): string[] {
  for (const nama of readdirSync(dir)) {
    const penuh = join(dir, nama)
    if (statSync(penuh).isDirectory()) semuaBerkasSumber(penuh, keluar)
    else if (/\.(tsx|ts)$/.test(nama)) keluar.push(penuh)
  }
  return keluar
}

describe('varian `utama` — satu nama, kontras AA', () => {
  it('teks di atas pink memakai tinta gelap, bukan putih', () => {
    expect(GAYA_TOMBOL.utama).toContain('text-di-atas-brand')
    expect(GAYA_TOMBOL.utama).not.toContain('text-white')
  })

  it('nama ganda `utama-gelap` sudah tidak ada di mana pun', () => {
    const sisa = semuaBerkasSumber(join(akar, 'src'))
      .filter((berkas) => kodeSaja(baca(berkas.slice(akar.length + 1))).includes('utama-gelap'))
      .map((berkas) => berkas.slice(akar.length + 1))
    expect(sisa).toEqual([])
  })
})

describe('Navbar — setiap tautan menuju section yang benar-benar ada', () => {
  it('semua href `#...` punya pasangan id di halaman beranda', () => {
    const { container } = render(<Navbar />)
    const idBeranda = new Set(
      [...baca('src/app/page.tsx').matchAll(/id="([^"]+)"/g)].map((m) => m[1]),
    )
    const anchor = [...container.querySelectorAll('a[href^="#"]')]
    expect(anchor.length).toBeGreaterThanOrEqual(1)
    for (const a of anchor) {
      const tujuan = a.getAttribute('href')!.slice(1)
      expect(idBeranda.has(tujuan), `#${tujuan} tidak ada di beranda`).toBe(true)
    }
  })
})

describe('Navbar — menu ponsel', () => {
  it('punya tombol menu yang menyatakan keadaan terbuka/tertutup', () => {
    const { getByRole } = render(<Navbar />)
    const tombol = getByRole('button', { name: /buka menu/i })
    expect(tombol.getAttribute('aria-expanded')).toBe('false')
    expect(tombol.getAttribute('aria-controls')).toBe('menu-ponsel')
  })

  it('panel menu tersembunyi saat tertutup, terbuka saat ditekan', () => {
    const { getByRole } = render(<Navbar />)
    const panel = document.getElementById('menu-ponsel')!
    expect(panel).toBeTruthy()
    expect(panel.hidden).toBe(true)

    fireEvent.click(getByRole('button', { name: /buka menu/i }))
    expect(getByRole('button', { name: /tutup menu/i }).getAttribute('aria-expanded')).toBe('true')
    expect(panel.hidden).toBe(false)
  })

  it('Escape menutup menu dan mengembalikan fokus ke tombolnya', () => {
    const { getByRole } = render(<Navbar />)
    const tombol = getByRole('button', { name: /buka menu/i })
    fireEvent.click(tombol)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(getByRole('button', { name: /buka menu/i }).getAttribute('aria-expanded')).toBe('false')
    expect(document.getElementById('menu-ponsel')!.hidden).toBe(true)
    expect(document.activeElement).toBe(tombol)
  })

  it('tautan di panel ponsel memakai tujuan yang sama dengan menu desktop', () => {
    const { getByRole, container } = render(<Navbar />)
    fireEvent.click(getByRole('button', { name: /buka menu/i }))
    const panel = document.getElementById('menu-ponsel')!
    const desktop = [...container.querySelectorAll('nav.hidden a')].map((a) =>
      a.getAttribute('href'),
    )
    const ponsel = [...panel.querySelectorAll('a')].map((a) => a.getAttribute('href'))
    expect(ponsel).toEqual(desktop)
  })

  /*
    Tombol tema mengambang (`fixed z-40` di `layout.tsx`) tidak bisa dikalahkan
    panel menu, karena seluruh halaman dibungkus `div.relative.z-10`. Jadi
    selama menu terbuka ia disembunyikan lewat penanda di `<body>`.
  */
  it('menandai <body> selama menu terbuka', () => {
    const { getByRole } = render(<Navbar />)
    expect(document.body.dataset.menuPonsel).toBe('tutup')

    fireEvent.click(getByRole('button', { name: /buka menu/i }))
    expect(document.body.dataset.menuPonsel).toBe('buka')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(document.body.dataset.menuPonsel).toBe('tutup')
  })

  it('aturan penyembunyian tombol tema terpasang di CSS dan layout', () => {
    expect(kodeSaja(baca('src/app/globals.css'))).toContain(
      "body[data-menu-ponsel='buka'] [data-tema-mengambang]",
    )
    expect(kodeSaja(baca('src/app/layout.tsx'))).toContain('data-tema-mengambang')
  })
})

describe('Navbar — tombol aksi', () => {
  it('memakai gaya tombol bersama, bukan kelas tulis tangan', () => {
    const { container } = render(<Navbar />)
    const aksi = container.querySelector('a[href="/masuk"]')!
    expect(aksi.className).toContain('text-di-atas-brand')
    expect(aksi.className).toContain('px-btn-physics')
    expect(aksi.className).not.toContain('text-white')
  })

  it('tidak memakai panah dekoratif', () => {
    const { container } = render(<Navbar />)
    const aksi = container.querySelector('a[href="/masuk"]')!
    expect(aksi.textContent).not.toContain('→')
    expect(aksi.textContent!.trim()).toBe('Masuk')
  })

  it('sumber Navbar bebas kelas tulis tangan yang bermasalah', () => {
    const kode = kodeSaja(baca('src/components/Navbar.tsx'))
    expect(kode).not.toContain('text-white')
    expect(kode).not.toContain('hover:text-brand')
    expect(kode).not.toContain('pixel-tangga')
    expect(kode).not.toContain('#tentang')
  })
})
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/*
  `TombolMasuk` menarik `next-auth/react` → `next/server`, yang gagal dimuat di
  jsdom. Mock ini dipasang SEBELUM impor halaman supaya modul aslinya tidak
  pernah dievaluasi, sehingga whole page bisa dirender dan diperiksa.
*/
vi.mock('next-auth/react', () => ({
  signIn: vi.fn(),
  signOut: vi.fn(),
  useSession: () => ({ data: null, status: 'unauthenticated' }),
}))

import Halaman from '@/app/masuk/page'

/**
 * HALAMAN KEENAM — /masuk.
 *
 * Cacat yang dikunci:
 *   1. Sama seperti kartu tamu profil: `pixel-kartu` + `shadow-pixel` (hantu)
 *      dan `tinta` tanpa token di seluruh panel.
 *   2. Tombol masuk memakai pink; teksnya harus tinta gelap (4,68:1), bukan
 *      putih (4,01:1). Ini sudah benar di `TombolMasuk`, tes ini menjaganya.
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

describe('/masuk — sumber', () => {
  it('tidak memakai kelas `tinta`, `shadow-pixel`, atau `pixel-kartu`', () => {
    const kode = kodeSaja(baca('src/app/masuk/page.tsx'))
    expect(kode).not.toMatch(/\b(?:text|border|bg|divide|from|to)-tinta\b/)
    expect(kode).not.toMatch(/\bshadow-pixel\b(?!-)/)
    expect(kode).not.toContain('pixel-kartu')
    expect(kode).toContain('px-frame')
  })

  it('setiap tautan/tombol menyalakan fisika', () => {
    const kode = kodeSaja(baca('src/app/masuk/page.tsx'))
    const tautan = kode.match(/<TautanTombol[\s\S]*?>/g) ?? []
    expect(tautan.length).toBeGreaterThanOrEqual(2)
    for (const t of tautan) expect(t).toContain('fisika')
  })
})

describe('/masuk — render', () => {
  it('merender panel px-frame tanpa satu kelas hantu pun', () => {
    const { container } = render(<Halaman />)
    expect(container.querySelector('.px-frame')).toBeTruthy()
    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).match(/tinta|kertas/),
    )
    expect(sisa).toHaveLength(0)
  })

  it('tombol MASUK memakai varian berkontras dan fisika', () => {
    const { getByText } = render(<Halaman />)
    const tombol = getByText(/MASUK DENGAN GOOGLE/).closest('button')
    expect(tombol).toBeTruthy()
    expect(tombol!.className).toContain('text-di-atas-brand')
    expect(tombol!.className).toContain('px-btn-physics')
    expect(tombol!.className).not.toContain('text-white')
  })

  it('tautan kembali dan lanjut tanpa akun memakai fisika', () => {
    const { container } = render(<Halaman />)
    const tautan = [...container.querySelectorAll('a')]
    expect(tautan.length).toBeGreaterThanOrEqual(2)
    for (const a of tautan) expect(a.className).toContain('px-btn-physics')
  })
})
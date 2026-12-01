import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'

import HalamanMateri from '@/app/materi/[kode]/page'

/**
 * HALAMAN KETIGA DARI PENGGILIRAN UI: peta materi.
 *
 * Halaman ini punya satu cacat yang lebih berbahaya daripada warna: tombol
 * "PROFIL & PROGRES" menaut ke `/materi/${kode}` — halaman yang sedang dibuka.
 * Pemain menekan tombol yang menjanjikan profil, lalu tidak ke mana-mana.
 * Tes di bawah mengunci tujuan yang benar.
 */

async function renderMateri(kode = 'P1') {
  const ui = await HalamanMateri({ params: Promise.resolve({ kode }) })
  return render(ui)
}

describe('Halaman /materi/[kode]', () => {
  it('memakai bevel px-frame pada panel dan kartu samping', async () => {
    const { container } = await renderMateri()

    // Panel peta + tiga kartu di kolom kanan.
    expect(container.querySelectorAll('.px-frame').length).toBeGreaterThanOrEqual(4)
  })

  it('tidak lagi memakai kelas token `tinta` yang tidak ada', async () => {
    const { container } = await renderMateri()

    const sisa = [...container.querySelectorAll('*')].filter((el) =>
      String(el.className).includes('tinta'),
    )
    expect(sisa).toHaveLength(0)
  })

  it('setiap tautan punya fisika tekan-turun', async () => {
    const { container } = await renderMateri()

    const tautan = [...container.querySelectorAll('a')]
    expect(tautan.length).toBeGreaterThanOrEqual(3)
    for (const a of tautan) {
      expect(a.className).toContain('px-btn-physics')
    }
  })

  it('tombol PROFIL & PROGRES menuju /profil, bukan halaman itu sendiri', async () => {
    const { container } = await renderMateri()

    const tautan = [...container.querySelectorAll('a')].find((a) =>
      (a.textContent ?? '').includes('PROFIL & PROGRES'),
    )
    expect(tautan, 'tombol PROFIL & PROGRES tidak ditemukan').toBeTruthy()
    expect(tautan!.getAttribute('href')).toBe('/profil')
  })

  it('bilah kemajuan memakai trek cekung px-well', async () => {
    const { container } = await renderMateri()

    const bilah = container.querySelector('[role="progressbar"]')
    expect(bilah, 'bilah kemajuan tidak ditemukan').toBeTruthy()
    expect(bilah!.className).toContain('px-well')
  })
})

describe('PetaLevel — kotak level sebagai tombol fisik', () => {
  it('setiap level memakai px-btn-physics dan tidak memakai putih mati', async () => {
    const { container } = await renderMateri()

    const level = [...container.querySelectorAll('a[href^="/level/"]')]
    expect(level.length).toBeGreaterThanOrEqual(5)

    for (const a of level) {
      expect(a.className).toContain('px-btn-physics')
      expect(a.className).not.toContain('text-white')
    }
  })

  it('persentase tidak memakai pink di atas putih', async () => {
    const { container } = await renderMateri()

    /*
      `text-brand` di atas kanvas putih hanya 4,01:1 — gagal untuk teks 12px.
      Angka persentase harus memakai tinta.
    */
    const persen = [...container.querySelectorAll('p')].find((p) =>
      /^\d+%$/.test((p.textContent ?? '').trim()),
    )
    expect(persen, 'persentase kemajuan tidak ditemukan').toBeTruthy()
    expect(persen!.className).not.toContain('text-brand')
  })
})
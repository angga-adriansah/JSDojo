import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'

import HalamanTingkat from '@/app/tingkat/page'
import HalamanTingkatan from '@/app/tingkat/[n]/page'

/**
 * HALAMAN KEDUA DARI PENGGILIRAN UI.
 *
 * Yang diuji di sini bukan isi materi, melainkan BENTUK: apakah halaman ini
 * memakai sistem 16-bit yang sama dengan beranda, dan apakah ia sudah lepas
 * dari kelas `tinta` yang sebenarnya TIDAK ADA tokennya.
 *
 * KENAPA `tinta` PENTING: `src/app/globals.css` mendefinisikan
 * `--color-ink-primary`, `--color-ink-secondary`, dan seterusnya. Tidak ada
 * `--color-tinta`. Akibatnya `text-tinta/75` dan `border-tinta` tidak
 * menghasilkan apa pun: teks memakai warna warisan dan border memakai
 * `currentColor`. Halaman tetap "terlihat bekerja", jadi cacat ini tidak
 * pernah ketahuan sampai diukur.
 */

describe('Halaman /tingkat', () => {
  it('memakai bevel px-frame, bukan kotak datar', () => {
    const { container } = render(<HalamanTingkat />)

    // Panel kiri, dua kartu tingkatan, dan plakat catatan skor.
    expect(container.querySelectorAll('.px-frame').length).toBeGreaterThanOrEqual(4)
  })

  it('setiap tombol navigasi punya fisika tekan-turun', () => {
    const { container } = render(<HalamanTingkat />)
    const tautan = [...container.querySelectorAll('a')]

    expect(tautan.length).toBeGreaterThanOrEqual(3)
    for (const a of tautan) {
      expect(a.className).toContain('px-btn-physics')
    }
  })

  it('tidak lagi memakai kelas token `tinta` yang tidak ada', () => {
    const { container } = render(<HalamanTingkat />)
    expect(container.innerHTML).not.toContain('tinta')
  })
})

describe('Halaman /tingkat/[n]', () => {
  it('menampilkan delapan materi sebagai kartu ber-bevel', async () => {
    const ui = await HalamanTingkatan({ params: Promise.resolve({ n: '1' }) })
    const { container } = render(ui)

    expect(container.querySelectorAll('li.px-frame').length).toBe(8)
  })

  it('tidak lagi memakai kelas token `tinta` yang tidak ada', async () => {
    const ui = await HalamanTingkatan({ params: Promise.resolve({ n: '1' }) })
    const { container } = render(ui)

    expect(container.innerHTML).not.toContain('tinta')
  })

  it('setiap tombol navigasi punya fisika tekan-turun', async () => {
    const ui = await HalamanTingkatan({ params: Promise.resolve({ n: '1' }) })
    const { container } = render(ui)

    const tautan = [...container.querySelectorAll('a')]
    expect(tautan.length).toBeGreaterThanOrEqual(3)
    for (const a of tautan) {
      expect(a.className).toContain('px-btn-physics')
    }
  })
})
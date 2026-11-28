/**
 * Tes perilaku maskot naga: KLIK = PUTAR, HADAP DEPAN, BALON PESAN.
 *
 * PERMINTAAN PEMILIK (terbaru) yang dijaga di sini:
 *   "maskot nya hilang tombol untuk membuat dia berputar"
 *
 * Pemilik memilih opsi "tombol hilang, naga tetap bisa menghadap 8 arah".
 * Jadi yang berubah adalah CARA memutar, bukan kemampuan memutarnya:
 *   - baris tombol `‹  Depan  ›` DIHAPUS,
 *   - klik pada naga memutar satu langkah 45°.
 *
 * KENAPA TES LAMA DIGANTI, BUKAN DIHAPUS:
 *   Tes lama mengunci keberadaan tombol "Putar maskot ke kiri/kanan". Kalau
 *   hanya dihapus, tidak ada yang menahan kalau nanti tombolnya dikembalikan —
 *   dan kalau hanya ditambah, tes akan menuntut dua perilaku yang bertentangan.
 *   Karena itu tes ditulis ulang: ia sekarang menguji bahwa tombol TIDAK ADA
 *   dan bahwa klik MEMUTAR. Keduanya sama-sama bisa gagal.
 *
 * TIGA HAL YANG DIKUNCI:
 *   1. Sudut awal 0° = Depan. Naga yang menyapa harus menatap pemain.
 *   2. Klik memutar 45°; 8 klik kembali ke 0°; tidak ada tombol panah.
 *   3. Gerakan kursor TIDAK mengubah sudut (keluhan lama pemilik:
 *      "maskot otomatis berputar ke belakang bila kena kursor").
 */
import { describe, expect, it } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { Maskot } from '@/components/Maskot'

/** Membaca sudut dari aria-label tombol (satu-satunya angka yang diumumkan). */
function bacaSudut(el: HTMLElement): number {
  const m = el.getAttribute('aria-label')?.match(/Sudut (\d+(?:\.\d+)?) derajat/)
  expect(m, 'aria-label harus memuat "Sudut N derajat"').not.toBeNull()
  return Math.round(Number(m![1]))
}

function bacaArah(el: HTMLElement): string {
  return el.getAttribute('aria-label')?.match(/menghadap ([^.]+)\./)?.[1] ?? ''
}

function tombolNaga(getByRole: (r: string, o?: { name: RegExp }) => HTMLElement) {
  return getByRole('button', { name: /Maskot naga/ })
}

describe('Maskot — posisi awal', () => {
  it('sudut awal 0° = menghadap DEPAN, bukan samping', () => {
    const { getByRole } = render(<Maskot />)
    const tombol = tombolNaga(getByRole)
    expect(bacaSudut(tombol)).toBe(0)
    expect(bacaArah(tombol)).toBe('Depan')
  })
})

describe('Maskot — TIDAK ADA tombol putar (permintaan pemilik)', () => {
  it('tidak merender tombol panah kiri maupun kanan', () => {
    const { queryByRole } = render(<Maskot />)
    expect(queryByRole('button', { name: /Putar maskot ke kiri/ })).toBeNull()
    expect(queryByRole('button', { name: /Putar maskot ke kanan/ })).toBeNull()
  })

  it('tidak merender label arah sebagai teks terpisah', () => {
    /*
      Dulu ada `‹  Depan  ›`: label "Depan" tampil sebagai teks di bawah naga.
      Sekarang arah hanya boleh hidup di `aria-label`, bukan sebagai tulisan
      yang menambah baris di bawah tokoh.
    */
    const { container } = render(<Maskot />)
    const teks = container.textContent ?? ''
    expect(teks).not.toMatch(/^(Depan|Kiri|Kanan)$/m)
  })

  it('naga tetap satu-satunya tombol di komponen ini', () => {
    // Bukti bahwa baris tombol benar-benar hilang, bukan sekadar tak bernama.
    const { getAllByRole } = render(<Maskot />)
    expect(getAllByRole('button')).toHaveLength(1)
  })
})

describe('Maskot — klik memutar satu langkah', () => {
  it('klik memutar 45° dan mengubah arah dari Depan', () => {
    const { getByRole } = render(<Maskot />)
    const naga = tombolNaga(getByRole)
    expect(bacaSudut(naga)).toBe(0)

    fireEvent.click(naga)
    expect(bacaSudut(naga)).toBe(45)
    expect(bacaArah(naga)).not.toBe('Depan')
  })

  it('8 klik kembali tepat ke 0° (depan), bukan 360°', () => {
    const { getByRole } = render(<Maskot />)
    const naga = tombolNaga(getByRole)

    // 45° × 8 = 360°. Tanpa modulo, sudutnya menumpuk jadi 360 dan naga
    // kehilangan sisi "Depan" yang seharusnya dikenali.
    for (let i = 0; i < 8; i += 1) fireEvent.click(naga)
    expect(bacaSudut(naga)).toBe(0)
    expect(bacaArah(naga)).toBe('Depan')
  })

  it('sudut selalu berada di 0..359 (tidak pernah negatif)', () => {
    const { getByRole } = render(<Maskot />)
    const naga = tombolNaga(getByRole)
    for (let i = 0; i < 12; i += 1) {
      fireEvent.click(naga)
      const s = bacaSudut(naga)
      expect(s).toBeGreaterThanOrEqual(0)
      expect(s).toBeLessThan(360)
    }
  })

  it('naga tetap bisa dijangkau keyboard dan berlabel lengkap', () => {
    // Tombol panah dihapus; satu-satunya cara memutar sekarang adalah tombol
    // ini, jadi ia WAJIB tetap <button> dan berlabel jelas.
    const { getByRole } = render(<Maskot />)
    const naga = tombolNaga(getByRole)
    expect(naga.tagName).toBe('BUTTON')
    expect(naga.getAttribute('aria-label')).toMatch(/360 derajat/)
    expect(naga.getAttribute('aria-label')).toMatch(/menghadap Depan/)
  })

  it('pesan dari luar tidak diputar-paksa (asisten beku)', () => {
    /*
      Asisten memakai `pesan` tetap. Saat itu, klik tidak boleh mengubah
      sudut: naga asisten yang berputar-putar setiap kali balonnya disentuh
      akan mengalihkan perhatian dari kode pemain.
    */
    const { getByRole } = render(<Maskot pesan="Kode belum ditutup kutipnya." />)
    const naga = tombolNaga(getByRole)
    fireEvent.click(naga)
    expect(bacaSudut(naga)).toBe(0)
  })
})

describe('Maskot — kursor TIDAK boleh memutar (keluhan lama pemilik)', () => {
  it('gerakan kursor tidak mengubah sudut sama sekali', () => {
    const { getByRole, container } = render(<Maskot />)
    const naga = tombolNaga(getByRole)
    const kanvas = container.querySelector('canvas')!
    kanvas.getBoundingClientRect = () =>
      ({ left: 460, top: 0, width: 80, height: 80, right: 540, bottom: 80 }) as DOMRect

    fireEvent.mouseEnter(naga)
    for (const x of [0, 250, 500, 750, 1000]) {
      fireEvent.mouseMove(window, { clientX: x, clientY: 40 })
      // Alasan angka 500 di daftar: dulu koordinat ini menghasilkan 180°
      // (belakang) karena rumusnya `klienX / window.innerWidth`.
      expect(bacaSudut(naga), `kursor x=${x} memutar naga`).toBe(0)
    }
  })

  it('drag tidak memutar (klik, bukan geser)', () => {
    const { getByRole } = render(<Maskot />)
    const naga = tombolNaga(getByRole)

    fireEvent.mouseDown(naga, { clientX: 500 })
    fireEvent.mouseMove(window, { clientX: 700 })
    fireEvent.mouseUp(window)
    expect(bacaSudut(naga)).toBe(0)
  })
})

describe('Maskot — balon pesan', () => {
  it('menampilkan balon pesan, bukan kartu berjudul', () => {
    const { container, getByRole } = render(<Maskot />)
    const balon = getByRole('status')
    expect(balon.textContent?.length).toBeGreaterThan(10)
    // Tidak ada judul/kartu: permintaan pemilik "hanya ada maskot saja".
    expect(container.textContent).not.toContain('Naga Kecil\n')
  })

  it('klik berganti pesan', () => {
    const { getByRole } = render(<Maskot />)
    const status = getByRole('status')
    const sebelum = status.textContent
    fireEvent.click(tombolNaga(getByRole))
    expect(status.textContent).not.toBe(sebelum)
  })

  it('pesan dari luar dipakai apa adanya (dipakai asisten)', () => {
    const { getByRole } = render(<Maskot pesan="Kode belum ditutup kutipnya." />)
    expect(getByRole('status').textContent).toBe('Kode belum ditutup kutipnya.')
  })

  it('pesan kosong TIDAK merender balon (mencegah dua aria-live kosong)', () => {
    // Bug nyata: gelembung kosong dengan role="status" membuat pembaca layar
    // mengumumkan kekosongan, dan penguji mengira asisten bisu.
    const { queryByRole } = render(<Maskot pesan="" />)
    expect(queryByRole('status')).toBeNull()
  })
})

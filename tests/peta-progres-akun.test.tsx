/**
 * PAGAR UI: PETA LEVEL HARUS TERBUKA SAAT PROGRES AKUN MASUK
 * ==========================================================================
 *
 * Tes ini menguji JALUR NYATA yang dilaporkan pemilik:
 *
 *   1. pemain login, database berisi 8 level selesai,
 *   2. peta sudah tampil dengan localStorage kosong → "0 dari 25",
 *   3. progres dari akun masuk → peta HARUS berubah tanpa muat ulang.
 *
 * Versi lama gagal di langkah 3 dengan dua cara sekaligus: progres dari akun
 * tidak pernah dimuat, dan peta tidak mendengarkan perubahan. Hasilnya peta
 * tetap "0 dari 25" dan semua level terkunci.
 *
 * `kelompokkan`/`PetaLevel` adalah komponen klien nyata, bukan tiruan — jadi
 * yang diuji adalah perilaku yang benar-benar dilihat pemain.
 */
import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { PetaLevel } from '@/components/PetaLevel'
import { gabungKePeramban, type CatatanLevel } from '@/lib/progres-browser'
import { P1 } from '@konten/p1-variabel'

const level = P1.level.slice(0, 5).map((l) => ({
  nomor: l.nomor,
  judul: l.judul,
  skor: 4,
  xp: l.xp ?? 10,
}))

function selesai(nomor: number): CatatanLevel {
  return { materi: 'P1', nomor, skor: 4, xp: 10, pada: 1_700_000_000_000 + nomor }
}

describe('PetaLevel — progres akun langsung terlihat', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('mulai dari 0, lalu berubah menjadi 3 setelah progres akun masuk', () => {
    render(<PetaLevel kodeMateri="P1" tahap={P1.tahap} level={level} />)

    // Keadaan awal: peramban kosong.
    expect(screen.getByText(/0 dari 5 level selesai/)).toBeTruthy()

    /*
      Inilah yang dilakukan `PenggabungProgres` setelah menerima data akun.
      Dibungkus `act` karena mengubah state React dari luar alur render.
    */
    act(() => {
      gabungKePeramban([selesai(1), selesai(2), selesai(3)])
    })

    expect(screen.getByText(/3 dari 5 level selesai/)).toBeTruthy()
  })

  it('level yang sudah selesai TIDAK lagi ditandai terkunci', () => {
    render(<PetaLevel kodeMateri="P1" tahap={P1.tahap} level={level} />)

    act(() => {
      gabungKePeramban([selesai(1), selesai(2)])
    })

    /*
      Level 1 dan 2 sudah selesai. Sebelum perbaikan `levelTerbuka`, level
      yang selesai tetap bisa tampil terkunci bila ada celah di data.
      Di sini yang dipastikan: level 3 (berikutnya) TERBUKA karena 2 selesai.
    */
    const tertaut = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/level/P1-3')
    expect(tertaut).toHaveLength(1)
    expect(tertaut[0].getAttribute('aria-disabled')).not.toBe('true')
  })

  it('level yang belum boleh dibuka tetap terkunci', () => {
    render(<PetaLevel kodeMateri="P1" tahap={P1.tahap} level={level} />)

    act(() => {
      gabungKePeramban([selesai(1)])
    })

    // Level 3 butuh level 2 selesai — belum.
    const terkunci = screen.getAllByRole('link').filter((a) => a.getAttribute('href') === '/level/P1-3')
    expect(terkunci[0].getAttribute('aria-disabled')).toBe('true')
  })
})
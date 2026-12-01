/**
 * PAGAR: `ambilProgresAkun` — membaca progres dari database untuk mengisi
 * peramban.
 *
 * KENAPA DIUJI TERPISAH, PADAHAL ADA TES `gabungKePeramban`:
 *   `gabungKePeramban` menguji sisi peramban. Yang belum terbukti adalah
 *   apakah data dari database benar-benar terbaca dengan bentuk yang benar.
 *   Satu kesalahan kecil di sini — mis. memisah `levelId` dari KIRI sehingga
 *   "M10-3" menjadi materi "M10-" dan nomor `NaN` — akan membuat progres
 *   terlihat kosong lagi, tanpa satu pun galat muncul.
 *
 * Sesi dan Prisma DITIRUKAN supaya tes tidak butuh login Google dan tidak
 * menyentuh database sungguhan.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'

const authTiruan = vi.fn()
const findManyTiruan = vi.fn()

vi.mock('@/lib/auth', () => ({ auth: () => authTiruan() }))
vi.mock('@/lib/prisma', () => ({
  prisma: { progres: { findMany: (...a: unknown[]) => findManyTiruan(...a) } },
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

const { ambilProgresAkun } = await import('@/actions/progres')

/** Satu baris seperti yang dikembalikan Prisma. */
const baris = (levelId: string, xp = 10, selesaiPada = new Date('2026-11-01T10:00:00Z')) => ({
  levelId,
  selesaiPada,
  level: { xp },
})

describe('ambilProgresAkun', () => {
  beforeEach(() => {
    authTiruan.mockReset()
    findManyTiruan.mockReset()
  })

  it('belum login → daftar kosong, tanpa menyentuh database', async () => {
    authTiruan.mockResolvedValue(null)

    await expect(ambilProgresAkun()).resolves.toEqual([])
    expect(findManyTiruan).not.toHaveBeenCalled()
  })

  it('mengubah 8 baris database menjadi 8 catatan yang bisa disimpan peramban', async () => {
    authTiruan.mockResolvedValue({ user: { id: 'u1' } })
    findManyTiruan.mockResolvedValue(
      Array.from({ length: 8 }, (_, i) => baris(`P1-${i + 1}`, 10, new Date(1_700_000_000_000))),
    )

    const hasil = await ambilProgresAkun()

    expect(hasil).toHaveLength(8)
    expect(hasil[0]).toMatchObject({ materi: 'P1', nomor: 1, xp: 10, pada: 1_700_000_000_000 })
    expect(hasil[7]).toMatchObject({ materi: 'P1', nomor: 8 })
  })

  it('memisah levelId dari KANAN — "M10-3" bukan materi "M10-"', async () => {
    /*
      Kode materi memang bisa lebih dari satu digit (M10, M12). Memisah dari
      kiri pada tanda "-" pertama akan menghasilkan nomor `NaN` untuk materi
      dua digit — dan progres materi itu hilang tanpa galat.
    */
    authTiruan.mockResolvedValue({ user: { id: 'u1' } })
    findManyTiruan.mockResolvedValue([baris('M10-3')])

    const hasil = await ambilProgresAkun()

    expect(hasil).toHaveLength(1)
    expect(hasil[0]).toMatchObject({ materi: 'M10', nomor: 3 })
  })

  it('membuang baris dengan levelId yang tidak masuk akal', async () => {
    authTiruan.mockResolvedValue({ user: { id: 'u1' } })
    findManyTiruan.mockResolvedValue([baris('P1-1'), baris('rusak'), baris('X9-2'), baris('P1-abc')])

    const hasil = await ambilProgresAkun()

    expect(hasil).toHaveLength(1)
    expect(hasil[0]).toMatchObject({ materi: 'P1', nomor: 1 })
  })

  it('database galat → daftar kosong, TIDAK melempar', async () => {
    /*
      Permainan harus tetap berjalan dengan apa yang ada di peramban. Galat
      yang dilempar ke sini akan merusak halaman, bukan sekadar melewatkan
      pemulihan.
    */
    authTiruan.mockResolvedValue({ user: { id: 'u1' } })
    findManyTiruan.mockRejectedValue(new Error('koneksi putus'))

    await expect(ambilProgresAkun()).resolves.toEqual([])
  })
})
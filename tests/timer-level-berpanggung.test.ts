/*
 * PAGAR: LEVEL YANG MEMAKAI `setTimeout` WAJIB PUNYA `panggung.tunggu`.
 *
 * ==================================================================
 * CACAT YANG DICEGAH
 * ==================================================================
 *
 * Timer di sandbox adalah TIMER MAYA: `setTimeout` hanya MENCATAT tugas dan
 * tidak berjalan sendiri. Sesuatu harus memajukan waktu — yaitu
 * `panggung.tunggu` — sesudah kode pemain selesai dan sesudah `picu`.
 *
 * Tanpa `tunggu`, tugas itu TIDAK PERNAH berjalan. Akibatnya level yang
 * mengajarkan "pekerjaan yang butuh waktu" menjadi MUSTAHIL: pemain menulis
 * kode yang benar, halaman tidak berubah, dan pesannya menyalahkan kode pemain.
 *
 * Kesalahan ini mudah terjadi karena dua sebab:
 *   1. `setTimeout` bisa muncul di `solusiAcuan`, di `kodeAwal`, atau di
 *      `salahUmum` — dan hanya yang pertama dijalankan pemeriksa.
 *   2. Level tanpa DOM juga boleh memakai `setTimeout` (materi async murni),
 *      jadi tidak semua `setTimeout` butuh `panggung`.
 *
 * Karena itu pagar ini memeriksa LEVEL YANG PUNYA `panggung` saja: kalau
 * halamannya ada dan kodenya memakai `setTimeout`, `tunggu` harus ada dan
 * lebih besar dari 0.
 */
import { describe, expect, it } from 'vitest'
import { semuaModul } from '@konten/index'

/** Apakah kode memakai `setTimeout`. */
function memakaiSetTimeout(kode: string | undefined): boolean {
  if (!kode) return false
  return /\bsetTimeout\s*\(/.test(kode)
}

describe('timer maya: level yang memakai setTimeout harus memajukan waktu', () => {
  it('setiap level berpanggung dengan setTimeout punya panggung.tunggu > 0', () => {
    const salah: string[] = []

    for (const modul of semuaModul) {
      for (const level of modul.level) {
        const panggung = level.panggung
        if (!panggung) continue

        const dipakaiDiSolusi = memakaiSetTimeout(
          (level as { solusiAcuan?: string }).solusiAcuan,
        )
        const dipakaiDiAwal = memakaiSetTimeout((level as { kodeAwal?: string }).kodeAwal)
        const dipakai = dipakaiDiSolusi || dipakaiDiAwal
        if (!dipakai) continue

        const tunggu = (panggung as { tunggu?: number }).tunggu ?? 0
        if (tunggu <= 0) {
          salah.push(
            `${modul.kode} L${level.nomor} "${level.judul}" memakai setTimeout tetapi ` +
              `panggung.tunggu tidak diisi — tugas timernya tidak akan PERNAH berjalan, ` +
              `sehingga level ini mustahil diselesaikan.`,
          )
        }
      }
    }

    expect(salah).toEqual([])
  })
})

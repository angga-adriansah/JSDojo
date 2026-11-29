import { describe, expect, it } from 'vitest'
import { periksaDom } from '../src/lib/periksa-dom'

/*
 * ==================================================================
 * PAGAR: `harapan.jumlah` HARUS BISA MEMBEDAKAN KOSONG DARI SATU
 * ==================================================================
 *
 * CACAT YANG DICEGAH (terukur di scripts/_selidik-periksa-jumlah.ts)
 *
 * Sebelum diperbaiki, `periksa-dom.ts` menghitung `jumlah` begini:
 *
 *     let jumlah = dokumen.querySelectorAll(selektor).length
 *     if (jumlah === 1) {
 *       const anak = elemen.children.length
 *       if (anak > 0) jumlah = anak      // <-- `anak === 0` dilewati
 *     }
 *
 * Untuk selektor yang menunjuk SATU wadah (`#daftar`), `jumlah` selalu 1.
 * Ketika wadahnya KOSONG, `anak` = 0 sehingga syarat `anak > 0` gagal dan
 * `jumlah` TIDAK diganti — hasilnya tetap 1. Artinya:
 *
 *     #daftar kosong        + jumlah: 1  -> LULUS   (seharusnya GAGAL)
 *     #daftar berisi 1 <li> + jumlah: 1  -> LULUS   (benar)
 *
 * KEDUA keadaan tidak bisa dibedakan. Akibatnya pemain bisa lulus 37 level
 * (M3, M4, M5, M6, M8) tanpa membuat elemen apa pun.
 *
 * `jumlah: 0` juga ikut salah: pada wadah kosong hasilnya "ada 1", sehingga
 * soal "hapus semua baris" MUSTAHIL dinyatakan benar.
 *
 * KENAPA TES INI DITULIS DI SINI, BUKAN HANYA DI SKRIP
 *   `scripts/` tidak dijalankan CI, dan cacat ini tidak menimbulkan galat —
 *   hanya kelulusan palsu. Tanpa tes, ia akan kembali tanpa ada yang tahu.
 */

const KOSONG = '<ul id="daftar"></ul>'
const SATU = '<ul id="daftar"><li>Anak ayam</li></ul>'
const TIGA = '<ul id="daftar"><li>a</li><li>b</li><li>c</li></ul>'

describe('periksaDom — harapan `jumlah`', () => {
  it('jumlah: 1 GAGAL pada wadah kosong', async () => {
    const h = await periksaDom('#daftar', { jumlah: 1 }, KOSONG)
    expect(h.lulus).toBe(false)
  })

  it('jumlah: 1 LULUS pada wadah berisi satu anak', async () => {
    const h = await periksaDom('#daftar', { jumlah: 1 }, SATU)
    expect(h.lulus).toBe(true)
  })

  it('jumlah: 1 GAGAL pada wadah berisi tiga anak', async () => {
    const h = await periksaDom('#daftar', { jumlah: 1 }, TIGA)
    expect(h.lulus).toBe(false)
  })

  it('jumlah: 3 membedakan kosong, satu, dan tiga', async () => {
    expect((await periksaDom('#daftar', { jumlah: 3 }, KOSONG)).lulus).toBe(false)
    expect((await periksaDom('#daftar', { jumlah: 3 }, SATU)).lulus).toBe(false)
    expect((await periksaDom('#daftar', { jumlah: 3 }, TIGA)).lulus).toBe(true)
  })

  it('jumlah: 0 LULUS hanya pada wadah kosong — soal "hapus semua" bisa dinilai', async () => {
    expect((await periksaDom('#daftar', { jumlah: 0 }, KOSONG)).lulus).toBe(true)
    expect((await periksaDom('#daftar', { jumlah: 0 }, SATU)).lulus).toBe(false)
  })

  it('selektor BUKAN id tetap menghitung elemen yang cocok', async () => {
    // `li` menunjuk kumpulan, jadi hitungan querySelectorAll yang dipakai.
    const html = '<ul><li>a</li><li>b</li></ul>'
    expect((await periksaDom('li', { jumlah: 2 }, html)).lulus).toBe(true)
    expect((await periksaDom('li', { jumlah: 1 }, html)).lulus).toBe(false)
  })
})

describe('periksaDom — `teks` tidak ikut berubah', () => {
  it('teks cocok pada satu anak, tidak cocok pada wadah kosong', async () => {
    expect((await periksaDom('#daftar', { teks: 'Anak ayam' }, SATU)).lulus).toBe(true)
    expect((await periksaDom('#daftar', { teks: 'Anak ayam' }, KOSONG)).lulus).toBe(false)
  })
})

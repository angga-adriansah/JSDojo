/**
 * PAGAR: halaman level tidak boleh MENGGELEMBUNG dari blok kecil ke halaman
 * penuh tepat setelah hidrasi.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (terukur di produksi, bukan ditebak)
 * ==========================================================================
 *
 *     TANPA JavaScript : main  266 px, h1 "Memeriksa level…"
 *     DENGAN JavaScript: main 1723 px, h1 "Janji yang sudah ditepati"
 *
 * `PerformanceObserver` mencatat CLS **0,2914** di `/level/P1-1` dan
 * **0,2728** di `/level/M6-1`, dengan pemicu `MAIN` itu sendiri. Itu lebih
 * buruk daripada bug CLS 0,1192 yang diperbaiki sebelumnya.
 *
 * ==========================================================================
 * KENAPA INI PENTING SEBAGAI CERITA
 * ==========================================================================
 *
 * Perbaikan KEAMANAN (level terkunci tidak boleh mengirim isinya) MENIMBULKAN
 * regresi tata letak. Sebelumnya HTML server berisi halaman level penuh, jadi
 * tingginya sudah benar sejak awal. Setelah isinya ditahan, HTML server hanya
 * berisi satu baris "Memeriksa level…" — dan seluruh halaman muncul belakangan.
 *
 * Dua pelajaran yang dikunci tes ini:
 *   1. Memperbaiki satu hal bisa merusak hal lain. Harus diukur ULANG.
 *   2. "Lebih aman" dan "terasa benar" bisa bertabrakan, dan tabrakannya tidak
 *      terlihat dari tes unit mana pun — hanya dari mengukur peramban.
 *
 * ==========================================================================
 * YANG DIKUNCI
 * ==========================================================================
 *
 * Layar "memeriksa/terkunci" harus punya tinggi minimum, supaya tata letak
 * tidak melompat dari blok kecil di tengah layar kosong menjadi halaman penuh.
 * `min-h-*` TIDAK menghapus pergeseran seluruhnya (isi level memang jauh lebih
 * tinggi) — ia menghapus lompatan yang paling terasa.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkas = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')

/** Potongan kode dari `if (terkunci` sampai `return (` berikutnya. */
function layarTerkunci(): string {
  const mulai = berkas.search(/if\s*\(\s*terkunci\s*!==\s*false\s*\)/)
  expect(mulai, 'cabang `terkunci !== false` tidak ditemukan').toBeGreaterThan(-1)
  const akhir = berkas.indexOf('</main>', mulai)
  expect(akhir, 'penutup </main> layar terkunci tidak ditemukan').toBeGreaterThan(mulai)
  return berkas.slice(mulai, akhir)
}

describe('layar memeriksa/terkunci tidak membuat halaman melompat', () => {
  it('punya tinggi minimum', () => {
    const potongan = layarTerkunci()
    const kelasMain = potongan.match(/<main className="([^"]*)"/)?.[1] ?? ''

    expect(
      kelasMain,
      'Layar "memeriksa/terkunci" harus punya tinggi minimum (`min-h-*`). ' +
        'Tanpa itu, HTML server mengirim blok kecil (terukur 266 px) lalu ' +
        'seluruh halaman level muncul setelah hidrasi (terukur 1723 px) — CLS ' +
        '0,2914 di /level/P1-1, di atas ambang Google 0,1.',
    ).toMatch(/\bmin-h-/)

    expect(kelasMain, 'kelas min-h-* tidak boleh nilai nol').not.toMatch(/min-h-0\b/)
  })

  it('isi layar dirapikan secara vertikal agar tidak menempel di atas', () => {
    /*
      `flex flex-col justify-center` membuat blok kecil itu duduk di tengah
      bidang minimum, bukan di puncak layar — perpindahannya terasa lebih halus
      daripada blok yang menempel di atas lalu melebar ke bawah.
    */
    const kelasMain = layarTerkunci().match(/<main className="([^"]*)"/)?.[1] ?? ''
    expect(kelasMain).toMatch(/\bflex\b/)
    expect(kelasMain).toMatch(/justify-center/)
  })

  it('tidak memakai tinggi penuh layar (100vh) — itu menyisakan ruang kosong besar', () => {
    const kelasMain = layarTerkunci().match(/<main className="([^"]*)"/)?.[1] ?? ''
    expect(kelasMain, '100vh membuat halaman terasa rusak saat level terkunci').not.toMatch(
      /min-h-\[100vh\]|min-h-screen/,
    )
  })
})

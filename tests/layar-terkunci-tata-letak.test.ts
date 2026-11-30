/**
 * PAGAR: layar "memeriksa/terkunci" harus SEUKURAN halaman level.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (terukur di produksi, bukan ditebak)
 * ==========================================================================
 *
 * Memeriksa kunci level hanya bisa di peramban (progres tamu ada di
 * `localStorage`), jadi HTML server tidak berisi isi level. Akibatnya layar
 * sementara itu pendek, lalu halaman "meletus" setelah hidrasi:
 *
 *     t=  150 ms  main  630 px  "Memeriksa level…"
 *     t= 1772 ms  main 1700 px  "Menyapa dunia"
 *
 * `PerformanceObserver` mencatat CLS 0,2667 di `/level/P1-1` dan 0,2728 di
 * `/level/M6-1` — jauh di atas ambang "baik" Google (0,1).
 *
 * ==========================================================================
 * KENAPA TES INI DITULIS ULANG, BUKAN DIPERLUAS
 * ==========================================================================
 *
 * Versi pertama tes ini menuntut `min-h-*` pada elemen `<main>` layar sementara.
 * Terbukti SALAH DUA KALI:
 *
 *   1. `min-h-[70vh]` TIDAK memperbaiki apa pun — CLS tetap 0,2667. Tinggi
 *      minimum hanya memindahkan titik mulai, bukan menghapus lompatannya.
 *   2. Setelah diperbaiki dengan kerangka, `<main>`-nya justru TIDAK punya
 *      `min-h-*` — tingginya datang dari bagian-bagian di dalamnya, yang
 *      memang lebih benar: satu angka di `<main>` tidak bisa meniru tata letak
 *      yang berbeda antara layar besar dan layar kecil.
 *
 * Jadi yang diuji sekarang adalah HAL YANG BENAR-BENAR MENENTUKAN: layar
 * sementara memakai `KerangkaLevel`, dan kerangka itu punya tinggi minimum per
 * bagian. Rincian kerangkanya diuji di `tests/kerangka-level.test.ts`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkas = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')

describe('layar memeriksa/terkunci tidak membuat halaman melompat', () => {
  it('memakai KerangkaLevel', () => {
    expect(
      berkas,
      'Layar sementara harus memakai `KerangkaLevel`. Blok pendek membuat ' +
        'halaman melompat dari 630 px ke 1700 px setelah hidrasi (CLS 0,2667).',
    ).toMatch(/<KerangkaLevel\b/)
  })

  it('kerangka berada di dalam main dengan lebar yang SAMA seperti halaman level', () => {
    /*
      Kalau lebarnya berbeda, isi asli tetap bergeser horizontal — dan itu
      juga terasa sebagai lompatan, meski tingginya sudah benar.
    */
    const mulai = berkas.search(/if\s*\(\s*terkunci\s*!==\s*false\s*\)/)
    expect(mulai, 'cabang terkunci tidak ditemukan').toBeGreaterThan(-1)
    const potongan = berkas.slice(mulai)

    expect(
      potongan,
      'Kerangka harus memakai `max-w-3xl px-4 pb-40 pt-8` — sama dengan ' +
        'halaman level yang sebenarnya, supaya lebarnya tidak bergeser.',
    ).toMatch(/max-w-3xl px-4 pb-40 pt-8/)
  })
})

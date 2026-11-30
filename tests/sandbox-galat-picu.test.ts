/**
 * PAGAR: galat yang tertangkap saat MEMICU kejadian HARUS sampai ke pemain.
 *
 * =====================================================================
 * CELAH YANG DITUTUP TES INI
 * =====================================================================
 *
 * Alurnya begini: kode pemain dijalankan → kejadian dipicu (`__picu`) → HTML
 * diambil. Kalau pendengar kejadian melempar galat, galat itu disimpan di
 * `galatPicuTambahan` dan dikirim ke pemain.
 *
 * MASALAHNYA: `var galatPicuTambahan = null` dideklarasikan DUA KALI di
 * `skrip-worker.ts`. Yang kedua berada SESUDAH `ambilHtml()`, dan — karena
 * `var` di-*hoist* tetapi inisialisasinya TIDAK — ia MENIMPA galat yang baru
 * saja disimpan dengan `undefined` tepat sebelum `selesai()` dipanggil.
 *
 * Akibat yang dialami pemain: pendengarnya melempar galat, halaman tidak
 * berubah, dan sandbox melaporkan "berhasil" tanpa pesan apa pun. Pemain
 * melihat hasil kosong dan menyimpulkan kodenya tidak berpengaruh — padahal
 * kodenya memang salah dan galatnya SUDAH tertangkap, lalu dibuang.
 *
 * Ini kelas bug yang paling merugikan di aplikasi belajar: kegagalan yang
 * diam. Karena itu tes ini memeriksa BENTUK SUMBER, bukan hanya perilaku —
 * supaya deklarasi ganda tidak bisa muncul lagi.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const AKAR = path.resolve(import.meta.dirname, '..')
const sumber = readFileSync(path.join(AKAR, 'src', 'lib', 'sandbox', 'skrip-worker.ts'), 'utf8')

/** Badan skrip worker, tanpa komentar (dokumentasi sering menyebut nama variabel). */
const kode = sumber.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')

describe('skrip-worker — galat pemicu tidak boleh hilang', () => {
  it('galatPicuTambahan dideklarasikan TEPAT SEKALI', () => {
    /*
     * Deklarasi ganda dengan `var` adalah bug yang akan terulang setiap kali
     * berkas ini disunting: menambah `var x = null` di bawah tidak
     * menghasilkan galat apa pun dari `tsc` (di dalam string!) maupun dari
     * `vitest` — karena seluruh isi worker adalah STRING, tidak pernah
     * dikompilasi sebagai TypeScript.
     *
     * Itulah kenapa pemeriksaan ini harus berbasis teks.
     */
    const deklarasi = [...kode.matchAll(/\bvar\s+galatPicuTambahan\b/g)].length

    expect(
      deklarasi,
      `\`galatPicuTambahan\` dideklarasikan ${deklarasi} kali. Dengan \`var\`, ` +
        'deklarasi kedua yang berada di bawah akan MENIMPA nilai yang sudah ' +
        'disimpan dengan `undefined` — galat pemicu hilang tanpa jejak, dan ' +
        'pemain melihat "berhasil" padahal kodenya gagal.',
    ).toBe(1)
  })

  it('deklarasi berada SEBELUM pemakaian pertamanya', () => {
    const posisiDeklarasi = kode.indexOf('var galatPicuTambahan')
    const posisiPakai = kode.indexOf('galatPicuTambahan = ')

    expect(posisiDeklarasi, 'galatPicuTambahan tidak dideklarasikan').toBeGreaterThan(-1)
    expect(
      posisiDeklarasi < posisiPakai,
      'deklarasi `galatPicuTambahan` berada SESUDAH pemakaian pertamanya',
    ).toBe(true)
  })

  it('galat pemicu benar-benar diteruskan ke selesai()', () => {
    /*
     * Deklarasi yang benar saja tidak cukup: nilainya harus benar-benar
     * dibaca saat melapor. Kalau `selesai()` dipanggil tanpa argumen, seluruh
     * penyimpanan galat di atasnya tidak ada gunanya.
     */
    const pemakaian = [...kode.matchAll(/selesai\(\s*([^)]*)\)/g)].map((m) => m[1].trim())

    expect(
      pemakaian.some((arg) => arg.includes('galatPicuTambahan')),
      '`selesai()` tidak pernah menerima `galatPicuTambahan`. Galat pemicu ' +
        `tertangkap lalu dibuang. Pemakaian terukur: ${pemakaian.join(' | ')}`,
    ).toBe(true)
  })
})

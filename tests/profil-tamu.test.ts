/**
 * PAGAR: profil TAMU harus menampilkan progresnya sendiri.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI
 * ==========================================================================
 *
 * `/profil` bagi pemain yang belum masuk hanya menampilkan kartu
 * "Kamu belum masuk" — TANPA satu pun angka. Padahal kalimat tepat di bawah
 * judul kartu itu berbunyi:
 *
 *     "Progresmu saat ini tersimpan di peramban ini."
 *
 * Aplikasi mengklaim progresnya ADA, lalu tidak menunjukkannya. Pemain yang
 * menyelesaikan belasan level membuka profil dan melihat layar kosong — wajar
 * bila ia menyimpulkan usahanya hilang.
 *
 * Semua `fetch()` di produksi melaporkan "200" untuk halaman ini, karena HTML
 * yang dikirim memang benar. Yang hilang bukan status, melainkan ISI: data
 * progres tamu ada di `localStorage`, dan Server Component tidak pernah
 * membacanya (`src/app/profil/page.tsx:117-141` langsung `return` sebelum
 * menyentuh `bacaProgres()`).
 *
 * ==========================================================================
 * MENGAPA DIUJI DI SUMBER, BUKAN DI PERAMBAN
 * ==========================================================================
 *
 * Membuktikan ini lewat peramban butuh Playwright + peramban 130 MB dan
 * hanya berjalan bila ada jaringan. Yang menentukan di sini semata-mata
 * apakah pohon JSX profil tamu memuat komponen yang membaca `localStorage`.
 * Itu bisa dibaca langsung dari berkas — cepat, tanpa jaringan, dan gagal
 * dengan pesan yang menunjuk tepat ke penyebabnya.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkasProfil = readFileSync(join(akar, 'src/app/profil/page.tsx'), 'utf8')

/**
 * Mengambil potongan kode cabang "belum login" pada halaman profil.
 *
 * Ditandai dari komentar `BELUM LOGIN` sampai komentar `SUDAH LOGIN` — dua
 * penanda yang memang sudah ada di berkas dan menjelaskan maksud masing-masing
 * cabang. Memotong dengan cara ini lebih tahan lama daripada menghitung nomor
 * baris.
 */
function cabangTamu(): string {
  const mulai = berkasProfil.indexOf('BELUM LOGIN')
  const akhir = berkasProfil.indexOf('SUDAH LOGIN')
  expect(mulai, 'penanda "BELUM LOGIN" tidak ditemukan di src/app/profil/page.tsx').toBeGreaterThan(-1)
  expect(akhir, 'penanda "SUDAH LOGIN" tidak ditemukan di src/app/profil/page.tsx').toBeGreaterThan(mulai)
  return berkasProfil.slice(mulai, akhir)
}

describe('profil tamu menampilkan progres peramban', () => {
  it('cabang belum-login memuat komponen yang membaca progres peramban', () => {
    const cabang = cabangTamu()

    /*
     * Profil tamu WAJIB memakai komponen klien. Data progres tamu hanya ada di
     * `localStorage`, dan `localStorage` tidak ada di server.
     */
    const memakaiKomponenKlien =
      /<ProgresTamu\b/.test(cabang) || /from '@\/components\/[A-Za-z]*ProgresTamu/.test(berkasProfil)

    /*
      Pesan galat HARUS berupa STRING. Versi pertama tes ini mengoper objek
      `{ pesan, cabang }` — `tsc` menolaknya (TS2769), dan Vitest pun
      mencetaknya sebagai `{}` sehingga penyebabnya tidak terbaca.
    */
    expect(
      memakaiKomponenKlien,
      'Cabang "belum login" di src/app/profil/page.tsx tidak menampilkan progres ' +
        'peramban. Pemain tamu melihat "Kamu belum masuk" tanpa satu angka pun, ' +
        'padahal teks di bawahnya menjanjikan "Progresmu saat ini tersimpan di ' +
        'peramban ini." Tambahkan komponen ProgresTamu di cabang itu.\n\n' +
        'Potongan cabang yang diperiksa:\n' +
        cabang.slice(0, 400),
    ).toBe(true)
  })

  it('komponen ProgresTamu benar-benar membaca localStorage', () => {
    const berkas = readFileSync(join(akar, 'src/components/ProgresTamu.tsx'), 'utf8')

    expect(berkas.startsWith("'use client'"), 'ProgresTamu harus komponen klien').toBe(true)

    /* Membaca lewat modul bersama, sehingga bentuk datanya sama dengan yang ditulis. */
    expect(berkas, 'ProgresTamu harus memakai bacaProgres()').toMatch(/bacaProgres\s*\(/)

    /*
      DIBACA DI DALAM `useEffect`, BUKAN LANGSUNG DI BADAN KOMPONEN.

      Membacanya saat render membuat HTML server (selalu kosong) berbeda dengan
      hasil klien (berisi data). React lalu membuang HTML server dan merender
      ulang dari nol: halaman berkedip, dan angka progres sempat tampil nol.

      Cara memeriksanya: `bacaProgres()` di badan komponen yang diekspor harus
      NOL. Kalau nol, satu-satunya tempat ia boleh dipanggil adalah efek.

      Versi pertama tes ini memakai satu regex yang MELARANG pola apa pun —
      termasuk pola yang benar di dalam efek. Tes itu menuduh kode yang sudah
      benar. Yang menentukan bukan bentuk barisnya, melainkan DI MANA ia berada.
    */
    const badanKomponen = berkas.slice(berkas.indexOf('export function ProgresTamu'))
    expect(badanKomponen, 'export function ProgresTamu harus ada').not.toBe('')

    /*
      Yang dihitung adalah panggilan di BADAN fungsi, bukan di komentar.
      Komentar di berkas ini menyebut `bacaProgres()` sebagai penjelasan, dan
      versi pertama tes ini ikut menghitungnya sehingga melaporkan "1
      panggilan" padahal badannya bersih. Komentar dibuang dulu.
    */
    const badanTanpaKomentar = badanKomponen
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '')

    const isiEfek = (sumber: string) => {
      const mulai = sumber.indexOf('useEffect(')
      if (mulai === -1) return ''
      /* Cari `})` penutup efek; efek di sini tidak bersarang di dalam efek lain. */
      const akhir = sumber.indexOf('\n  })', mulai)
      return akhir === -1 ? sumber.slice(mulai) : sumber.slice(mulai, akhir)
    }

    const efekKomponen = isiEfek(badanTanpaKomentar)
    const diLuarEfek = badanTanpaKomentar.split(efekKomponen).join('')

    const panggilanDiLuarEfek = (diLuarEfek.match(/bacaProgres\s*\(/g) ?? []).length
    expect(
      panggilanDiLuarEfek,
      'bacaProgres() dipanggil langsung di badan komponen (di luar useEffect). ' +
        'Pindahkan ke dalam useEffect supaya HTML server dan klien sama (tanpa kedip).',
    ).toBe(0)

    expect(berkas).toMatch(/useEffect\s*\(/)
    expect(berkas).toMatch(/}\s*,\s*\[\s*\]\s*\)/) // efek hanya berjalan sekali
  })

  it('angka yang ditampilkan berasal dari data peramban, bukan angka tetap', () => {
    const berkas = readFileSync(join(akar, 'src/components/ProgresTamu.tsx'), 'utf8')

    /*
     * `totalXpBrowser()` dan jumlah `level` adalah dua sumber angka yang nyata.
     * Menampilkan angka sastra ("0", "1") tidak akan berubah saat pemain
     * menyelesaikan level, dan itulah yang harus dicegah.
     */
    expect(berkas, 'XP harus dihitung dari progres peramban').toMatch(/totalXpBrowser|jumlahXp/)
    expect(berkas, 'jumlah level harus dihitung dari progres peramban').toMatch(/Object\.(keys|values)\s*\(\s*\w*\.?level/)
  })
})

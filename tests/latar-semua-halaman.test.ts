/**
 * BENTENG: PEMANDANGAN + TOMBOL TEMA ADA DI SEMUA HALAMAN.
 *
 * KENAPA TES INI ADA — tiga cacat nyata yang pernah lolos:
 *
 *   1. PEMANDANGAN HANYA DI HALAMAN PEMBUKA.
 *      `PemandanganPixel` hanya diimpor `page.tsx`. Terukur di peramban:
 *      SVG pemandangan berjumlah 1 di `/` dan 0 di `/tingkat`, `/tingkat/1`,
 *      `/materi/P1`, `/level/P1-2`. Pemilik meminta latar ini di semua halaman.
 *
 *   2. TOMBOL TEMA HANYA DI HALAMAN PEMBUKA.
 *      Tombolnya menumpang di `Navbar`, dan `Navbar` hanya dirender halaman
 *      pembuka. Pemain yang sudah di halaman level tidak bisa mengganti mode.
 *
 *   3. TOMBOL TEMA ADA TETAPI TIDAK BISA DIKLIK.
 *      Percobaan pertama menaruhnya `fixed bottom-3 left-3`. Di semua halaman,
 *      `document.elementFromPoint` di titik tengahnya mengembalikan
 *      `nextjs-portal` (indikator dev Next.js). Tombolnya ADA di DOM dan lolos
 *      pemeriksaan "jumlah elemen", tetapi tidak bisa ditekan.
 *
 * Tes ini menjaga yang bisa dijaga dari kode: sumbernya (dipasang di
 * `layout.tsx`, bukan di tiap `page.tsx`) dan posisinya (tidak di pojok
 * kiri-bawah). Perilaku klik sesungguhnya tetap harus dibuktikan di peramban
 * oleh `scripts/_uji-tombol-tema-semua.mjs` — berkas ini tidak dapat
 * menggantikannya, dan tidak mencoba.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const baca = (jalur: string) => readFileSync(resolve(process.cwd(), jalur), 'utf8')

const layout = baca('src/app/layout.tsx')
const navbar = baca('src/components/Navbar.tsx')

/** Membuang komentar agar dokumentasi tidak dianggap kode. */
const tanpaKomentar = (s: string) =>
  s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')

describe('Latar pemandangan di semua halaman', () => {
  it('layout.tsx merender PemandanganPixel', () => {
    /*
      INI INTI PERBAIKANNYA. `layout.tsx` membungkus SEMUA rute, jadi latar
      otomatis ada di halaman yang belum ditulis pun. Kalau pemasangan ini
      dipindah ke tiap `page.tsx`, halaman baru bisa "lupa" diberi latar.
    */
    const kode = tanpaKomentar(layout)
    expect(kode).toContain("from '@/components/PemandanganPixel'")
    expect(kode).toMatch(/<PemandanganPixel\s*\/>/)
  })

  it('latar memakai `fixed`, bukan `absolute`', () => {
    /*
      Dengan `absolute`, pemandangan ikut tergulir dan berhenti di tengah
      layar — di bawahnya kembali kosong. `fixed` membuat langit tetap di
      tempatnya seperti langit sungguhan.
    */
    expect(tanpaKomentar(layout)).toMatch(/className="fixed inset-0 z-0[^"]*"[\s\S]{0,400}<PemandanganPixel/)
  })

  it('konten berada DI ATAS pemandangan (`relative z-10`)', () => {
    expect(tanpaKomentar(layout)).toMatch(/relative z-10/)
  })

  it('halaman pembuka tidak memasang latar kedua yang bertumpuk', () => {
    /*
      `page.tsx` merender pemandangannya sendiri di dalam hero. Itu tetap
      berlaku dan tertutup lapisan layout. Yang dicegah: menambah satu lagi
      lapisan `fixed` di sana.
    */
    const pembuka = tanpaKomentar(baca('src/app/page.tsx'))
    expect(pembuka).not.toMatch(/fixed inset-0/)
  })
})

describe('Tombol tema di semua halaman', () => {
  it('dipasang di layout.tsx, bukan di Navbar', () => {
    /*
      KENAPA BUKAN DI NAVBAR: `Navbar` hanya dirender halaman pembuka. Menu
      tengahnya juga berisi jangkar `#materi` dan `#cara-kerja` yang HANYA ada
      di halaman pembuka — menyalin Navbar ke halaman lain akan menghasilkan
      tautan mati. Yang dibutuhkan semua halaman hanyalah tombol tema.
    */
    expect(tanpaKomentar(layout)).toContain("from '@/components/TombolTema'")
    expect(tanpaKomentar(layout)).toMatch(/<TombolTema\s*\/>/)

    expect(
      tanpaKomentar(navbar).includes('TombolTema'),
      'Navbar tidak boleh memasang tombol tema lagi — akan ada dua tombol',
    ).toBe(false)
  })

  it('TIDAK di pojok kiri-bawah (tempat nextjs-portal menangkap klik)', () => {
    /*
      CACAT YANG PERNAH TERJADI, TERUKUR: dengan `fixed bottom-3 left-3`,
      `elementFromPoint` di titik tengah tombol mengembalikan `nextjs-portal`
      di keenam halaman. Tombolnya ada, tetapi tidak bisa ditekan.

      Karena itu posisi ini dilarang secara eksplisit, bukan sekadar "diuji
      ada". Kalau kelak ada yang memindahkannya kembali ke sana, tes ini
      menjelaskan kenapa itu gagal.
    */
    const kode = tanpaKomentar(layout)
    const barisTombol = kode
      .split('\n')
      .filter((l) => l.includes('fixed') && l.includes('z-40'))[0]

    expect(barisTombol, 'pembungkus tombol tema tidak ditemukan').toBeDefined()
    expect(barisTombol, 'jangan pakai pojok kiri-bawah').not.toMatch(/\bbottom-3\b[\s\S]*\bleft-3\b/)
    expect(barisTombol, 'jangan pakai pojok kiri-atas (menutupi logo)').not.toMatch(/\bleft-3\b[\s\S]*\btop-3\b/)
    expect(barisTombol).toMatch(/\bright-3\b/)
  })

  it('pembungkus tombol tidak menghalangi klik halaman', () => {
    /*
      Pembungkus `fixed` menutupi area layar. Kalau ia menangkap klik, tombol
      di bawahnya tidak bisa ditekan. `pointer-events-none` di pembungkus dan
      `pointer-events-auto` di anaknya adalah pola yang dipakai.
    */
    const kode = tanpaKomentar(layout)
    expect(kode).toMatch(/pointer-events-none fixed[^"]*z-40/)
    expect(kode).toMatch(/pointer-events-auto/)
  })
})

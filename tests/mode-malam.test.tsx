/**
 * PENJAGA MODE MALAM.
 *
 * PERMINTAAN PEMILIK: "buat toggle mode dark, jika dark maka akan menjadi malam".
 * Pemilik juga memilih **"1 dan 2 digabung"** — artinya bukan sekadar latar
 * menjadi hitam, tetapi:
 *   (1) langit & tanah berganti warna: biru → biru tua berbintang,
 *       matahari → bulan; dan
 *   (2) benda khas malam muncul: kunang-kunang, pantulan bulan di air.
 *
 * MENGAPA TES INI ADA, PADAHAL SUDAH ADA PEMERIKSAAN DI PERAMBAN:
 *   Semua yang dibuktikan di sini pernah RUSAK dengan cara yang tidak terlihat
 *   oleh tes biasa:
 *     - Kanopi pohon memakai token `matahari`. Saat matahari berubah jadi bulan,
 *       SELURUH POHON ikut memutih menyala. Tidak ada galat; gambarnya saja yang
 *       salah. Diperbaiki dengan token `--pemandangan-pohon` sendiri.
 *     - Kata kunci kode di editor memakai penyorotan bawaan bertema terang,
 *       sehingga `let` nyaris tak terbaca di latar gelap.
 *     - `bg-white` (putih mati) dipakai di 13 tempat, sehingga panel tetap putih
 *       menyala di tengah halaman gelap.
 *   Karena itu tes ini mengunci STRUKTUR yang membuat mode malam bekerja, bukan
 *   sekadar "ada tombol".
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { PemandanganPixel } from '@/components/PemandanganPixel'

const AKAR = join(__dirname, '..')
const baca = (relatif: string) => readFileSync(join(AKAR, relatif), 'utf8')

/**
 * Mengambil isi satu blok CSS berdasarkan selektornya.
 *
 * KENAPA TIDAK CUKUP `indexOf` BIASA: nama selektor juga muncul di dalam
 * KOMENTAR penjelasan (mis. "`:root`" disebut di dokumentasi token). `indexOf`
 * menemukan yang pertama — yaitu di dalam komentar — lalu mengambil blok yang
 * salah, sehingga tes gagal atau LULUS dengan alasan yang keliru. Versi ini
 * hanya menerima kemunculan yang berada di LUAR komentar.
 */
function blok(css: string, selektor: string): string {
  let dari = 0
  for (;;) {
    const ketemu = css.indexOf(selektor, dari)
    expect(ketemu, `blok "${selektor}" tidak ditemukan di globals.css`).toBeGreaterThan(-1)

    // Hitung apakah posisi ini berada di dalam komentar /* ... */.
    const sebelum = css.slice(0, ketemu)
    const bukaKomentar = sebelum.lastIndexOf('/*')
    const tutupKomentar = sebelum.lastIndexOf('*/')
    const diDalamKomentar = bukaKomentar > tutupKomentar

    if (!diDalamKomentar) {
      const buka = css.indexOf('{', ketemu)
      /*
        KURUNG TUTUP PERTAMA YANG DI LUAR KOMENTAR.

        KENAPA PERLU: blok `:root` di berkas ini berisi komentar penjelasan yang
        di dalamnya ada tanda `}` (mis. contoh CSS di dokumentasi). `indexOf('}')`
        biasa akan berhenti di situ dan mengembalikan blok yang terpotong —
        sehingga tes melaporkan "token tidak ada" padahal ada.
      */
      let i = buka + 1
      while (i < css.length) {
        if (css.startsWith('/*', i)) {
          i = css.indexOf('*/', i) + 2
          continue
        }
        if (css[i] === '}') return css.slice(buka + 1, i)
        i += 1
      }
      throw new Error(`blok "${selektor}" tidak ditutup`)
    }
    dari = ketemu + selektor.length
  }
}

describe('Mode malam — token tema', () => {
  const css = baca('src/app/globals.css')

  it('punya blok malam yang menimpa token, bukan palet kedua yang terpisah', () => {
    expect(css).toContain("[data-tema='malam']")
  })

  it('langit malam lebih gelap daripada langit siang', () => {
    /*
      Diuji dengan NILAI, bukan nama. Kalau kelak ada yang tidak sengaja
      menyalin nilai siang ke blok malam, tes ini langsung menolak — dan itu
      kesalahan yang mustahil dilihat dari kode saja karena bentuknya benar.
    */
    const terang = blok(css, ':root')
    const gelap = blok(css, "[data-tema='malam']")
    const ambil = (s: string, nama: string) =>
      Number.parseInt(s.match(new RegExp(`--${nama}:\\s*#([0-9a-f]{2})`))?.[1] ?? 'ff', 16)

    for (const nama of ['pemandangan-langit-atas', 'pemandangan-daratan', 'adegan-tanah-0']) {
      expect(ambil(gelap, nama), `${nama} malam harus lebih gelap dari siang`).toBeLessThan(
        ambil(terang, nama),
      )
    }
  })

  it('merek pink TIDAK berubah di malam hari', () => {
    /*
      Keputusan pemilik: identitas JSDojo tidak boleh hilang saat gelap.

      Yang diuji adalah NILAI AKHIRNYA, bukan cara penulisannya. Di blok malam
      `--color-brand` memang ditulis ulang dengan nilai yang SAMA (#ec268f) —
      itu disengaja: token lain di sekitar Anda ditimpa di blok yang sama, dan
      menuliskan pink sekali lagi membuat blok malam bisa dibaca utuh tanpa
      melompat ke blok siang.

      Yang dilarang: pink BERUBAH menjadi warna lain.
    */
    const PINK = '#ec268f'
    /*
      `--color-brand` hidup di blok `@theme` (L41), BUKAN di `:root`.
      Itu memang tempat yang benar untuk Tailwind 4: `@theme` menghasilkan
      utilitas seperti `bg-brand`. `:root` hanya menampung token pemandangan,
      adegan, dan sintaks.
    */
    const pinkSiang = blok(css, '@theme').match(/--color-brand:\s*(#[0-9a-f]{6})/)?.[1]
    const pinkMalam = blok(css, "[data-tema='malam']").match(/--color-brand:\s*(#[0-9a-f]{6})/)?.[1]

    expect(pinkSiang, 'pink siang harus ada di @theme').toBe(PINK)
    expect(pinkMalam, 'pink malam harus sama dengan siang').toBe(PINK)
  })

  it('bayangan jadi TERANG di malam hari (pixel art tidak kenal blur)', () => {
    // Bayangan hitam di atas latar gelap tidak terlihat, tombol kehilangan
    // kesan timbul. Karena itu warnanya harus dibalik.
    const gelap = blok(css, "[data-tema='malam']")
    const bayangan = gelap.match(/--color-bayangan:\s*#([0-9a-f]{6})/)?.[1]
    expect(bayangan).toBeDefined()
    const r = Number.parseInt(bayangan!.slice(0, 2), 16)
    expect(r, 'bayangan malam harus terang, bukan hitam').toBeGreaterThan(200)
  })
})

describe('Mode malam — pemandangan', () => {
  it('tidak ada satu pun warna mati di pemandangan (semua harus token)', () => {
    /*
      Satu warna mati saja berarti satu bagian pemandangan yang tetap siang
      saat halaman sudah malam. Dulu ada 256 warna mati di berkas ini.
    */
    const isi = baca('src/components/PemandanganPixel.tsx')
    // Komentar boleh menyebut hex sebagai dokumentasi; yang dilarang adalah
    // pemakaian nyata pada atribut fill/stroke.
    const mati = [...isi.matchAll(/(?:fill|stroke|stopColor)="(#[0-9A-Fa-f]{3,8})"/g)].map(
      (m) => m[1],
    )
    expect(mati, `warna mati di pemandangan: ${mati.join(', ')}`).toEqual([])
  })

  it('pohon TIDAK memakai token matahari (pernah membuat pohon putih menyala)', () => {
    /*
      CACAT YANG PERNAH TERJADI: kanopi pohon memakai `--pemandangan-matahari`.
      Saat matahari diganti bulan berwarna pucat, seluruh mahkota pohon ikut
      memutih. Terlihat di scripts/bukti-malam.png. Tes ini menahan agar tidak
      terulang.
    */
    const isi = baca('src/components/PemandanganPixel.tsx')
    const awal = isi.indexOf('POHON SAKURA')
    const akhir = isi.indexOf('LIMA HEWAN DARAT')
    expect(awal).toBeGreaterThan(-1)
    expect(akhir).toBeGreaterThan(awal)
    const blokPohon = isi.slice(awal, akhir)
    expect(blokPohon).not.toContain('pemandangan-matahari')
    expect(blokPohon).toContain('pemandangan-pohon')
  })

  it('menggambar elemen khas malam: bintang, kunang-kunang, pantulan bulan', () => {
    const { container } = render(<PemandanganPixel />)
    // Penanda struktural, bukan tebakan dari warna.
    const lapisan = container.querySelectorAll('.lapisan-malam')
    expect(lapisan.length, 'harus ada lapisan khusus malam').toBeGreaterThanOrEqual(3)
  })
})

describe('Mode malam — CSS penyembunyi', () => {
  const css = baca('src/app/globals.css')

  it('lapisan malam disembunyikan saat siang lewat CSS, bukan kondisi React', () => {
    /*
      KENAPA CSS: tema dibaca dari localStorage yang tidak diketahui server.
      Kalau memakai `{malam && ...}`, HTML server dan peramban berbeda dan React
      melaporkan galat hidrasi. CSS sudah tahu tema sebelum React berjalan.
    */
    expect(css).toMatch(/\[data-tema='siang'\]\s+\.lapisan-malam\s*\{[^}]*display:\s*none/)
  })
})

describe('Mode malam — tidak ada putih mati', () => {
  it('tidak ada kelas `bg-white` di komponen maupun halaman', () => {
    /*
      `bg-white` adalah kelas Tailwind bawaan yang SELALU putih, apa pun
      temanya. Setiap pemakaiannya adalah satu panel yang tetap menyala di
      tengah halaman gelap. Dulu ada 13.
    */
    const berkas = [
      'src/components/AdeganMakhluk.tsx',
      'src/components/Editor.tsx',
      'src/components/HalamanLevel.tsx',
      'src/components/Maskot.tsx',
      'src/components/PanelPenjelasan.tsx',
      'src/components/PetaLevel.tsx',
      'src/app/page.tsx',
      'src/app/tingkat/page.tsx',
    ]
    const pelanggar: string[] = []
    for (const b of berkas) {
      const isi = baca(b)
      if (/\bbg-white\b/.test(isi)) pelanggar.push(b)
    }
    expect(pelanggar, `masih memakai bg-white: ${pelanggar.join(', ')}`).toEqual([])
  })
})

describe('Mode malam — sintaks editor', () => {
  it('kodemu terbaca di kedua tema, dan tidak memakai warna mati', () => {
    const isi = baca('src/components/Editor.tsx')
    // Warna editor harus token supaya ikut tema; CodeMirror menanam warnanya
    // di JavaScript sehingga kelas `dark:` tidak bisa menjangkaunya.
    for (const token of ['--sintaks-kunci', '--sintaks-nilai', '--sintaks-komentar']) {
      expect(isi, `editor harus memakai ${token}`).toContain(token)
    }
    // Latar & teks editor juga token, bukan putih mati.
    expect(isi).toContain('var(--color-surface-white)')
    expect(isi).toContain('var(--color-ink-primary)')
  })
})

describe('Mode malam — skrip anti-kedip', () => {
  const layout = baca('src/app/layout.tsx')

  it('memakai next/script beforeInteractive, bukan tag skrip mentah', () => {
    /*
      KENAPA INI PENTING, DAN BUKAN SEKADAR GAYA PENULISAN:
        Percobaan pertama menaruh tag skrip mentah langsung di dalam kepala
        halaman. React menolaknya ("Scripts inside React components are never
        executed when rendering on the client"), sehingga `data-tema` dari
        localStorage tidak pernah terpasang. Akibatnya server mengirim 'siang'
        sementara peramban seharusnya 'malam', dan halaman MEMUAT ULANG BERULANG
        KALI — terukur 21 kali dalam 6 detik lewat scripts/_diag-navigasi.mjs.
        Pemain akan melihat halaman yang berkedip terus.
    */
    expect(layout).toContain("from 'next/script'")
    expect(layout).toContain('beforeInteractive')
    /*
      Ditulis dengan kode karakter, bukan tanda `<` apa adanya: tanda itu di
      dalam berkas .ts membuat esbuild mengira ada tag JSX lalu gagal
      mem-parse seluruh berkas tes ini.

      KOMENTAR DIBUANG DULU. Berkas layout memang MENYEBUT tag skrip mentah di
      komentar penjelasan — itu dokumentasi, bukan pemakaian. Tanpa membuang
      komentar, tes ini akan menuduh kode yang benar.
    */
    const tandaBuka = String.fromCharCode(60)
    const tanpaKomentar = layout
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '')
    expect(
      tanpaKomentar.includes(tandaBuka + 'script'),
      'tidak boleh ada tag skrip mentah di kode',
    ).toBe(false)
  })

  it('menghormati prefers-color-scheme, tetapi pilihan pemain menang', () => {
    expect(layout).toContain('prefers-color-scheme: dark')
    expect(layout).toContain('jsdojo:tema')
    // Pilihan eksplisit harus diperiksa lebih dulu.
    expect(layout).toMatch(/pilih === 'malam'/)
  })

  it('html memakai suppressHydrationWarning karena tema diubah sebelum React', () => {
    expect(layout).toContain('suppressHydrationWarning')
  })
})

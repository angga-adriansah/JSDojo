import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { Tombol } from '@/components/Tombol'
import { Badge } from '@/components/Badge'
import { Maskot } from '@/components/Maskot'
import { PembatasZona } from '@/components/PembatasZona'
import { PemandanganPixel } from '@/components/PemandanganPixel'

/* ------------------------------------------------------------------ *
 * Tombol — bagian 70% UI modern (§1): font-sans + sudut membulat
 * ------------------------------------------------------------------ */

describe('Tombol', () => {
  it('memakai font-sans, BUKAN font-pixel (aturan 70/30 §1)', () => {
    const { getByText } = render(<Tombol>MULAI</Tombol>)
    const kelas = getByText('MULAI').className
    expect(kelas).toContain('font-sans')
    expect(kelas).not.toContain('font-pixel')
    expect(kelas).not.toContain('font-badge')
  })

  it('bersudut TAJAM, bukan membulat (gaya pixel art)', () => {
    const { getByText } = render(<Tombol>MULAI</Tombol>)
    const kelas = getByText('MULAI').className
    // Pixel art tidak mengenal lengkung: wajib sudut tegas
    expect(kelas).toContain('pixel-tegas')
    expect(kelas).not.toMatch(/\brounded-(full|md|lg|xl|2xl|3xl)\b/)
  })

  it('memakai bayangan keras, bukan bayangan buram (§2.3)', () => {
    const { getByText } = render(<Tombol>MULAI</Tombol>)
    const kelas = getByText('MULAI').className
    expect(kelas).toContain('shadow-pixel-sm')
    expect(kelas).not.toMatch(/shadow-(2xl|xl|lg|md)\b/)
  })

  it('bisa diklik dan memanggil onClick sekali', () => {
    const onClick = vi.fn()
    const { getByText } = render(<Tombol onClick={onClick}>MULAI</Tombol>)
    fireEvent.click(getByText('MULAI'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('tidak bisa diklik saat nonaktif, dan ditandai untuk pembaca layar', () => {
    const onClick = vi.fn()
    const { getByText } = render(
      <Tombol onClick={onClick} nonaktif>
        TERKUNCI
      </Tombol>,
    )
    const tombol = getByText('TERKUNCI')
    fireEvent.click(tombol)
    expect(onClick).not.toHaveBeenCalled()
    expect(tombol.getAttribute('aria-disabled')).toBe('true')
  })

  it('umpan balik tekan tidak lebih dari 100 ms (NFR-26)', () => {
    const { getByText } = render(<Tombol>X</Tombol>)
    const kelas = getByText('X').className
    const durasi = kelas.match(/duration-(\d+)/)
    expect(durasi).not.toBeNull()
    expect(Number(durasi![1])).toBeLessThanOrEqual(100)
  })
})

/* ------------------------------------------------------------------ *
 * Badge — bagian 30% pixel, satu-satunya pemakai font-badge (§2.2)
 * ------------------------------------------------------------------ */

describe('Badge', () => {
  it('memakai font-badge Silkscreen', () => {
    const { getByText } = render(<Badge>P1</Badge>)
    expect(getByText('P1').className).toContain('font-badge')
  })

  it('bersudut TAJAM seperti badge pixel, bukan pil', () => {
    const { getByText } = render(<Badge>P1</Badge>)
    const kelas = getByText('P1').className
    expect(kelas).toContain('pixel-tegas')
    expect(kelas).not.toMatch(/\brounded-full\b/)
  })
})

/* ------------------------------------------------------------------ *
 * Maskot — bagian 30% pixel, hadir di setiap layar (§6)
 * ------------------------------------------------------------------ */

describe('Maskot', () => {
  it('punya label aksesibel dan bisa diklik berkali-kali', () => {
    const { getByRole } = render(<Maskot pesan="Klik aku!" />)
    // Label kini menyebut sudut & arah hadap (§07: maskot bisa diputar),
    // jadi dicocokkan dengan regex, bukan teks persis.
    const tombol = getByRole('button', { name: /Klik aku!/ })
    fireEvent.click(tombol)
    fireEvent.click(tombol)
    expect(tombol).toBeTruthy()
  })

  it('memakai kanvas 80×80 yang pixelated, sesuai §07 (bukan SVG 32×32)', () => {
    const { container } = render(<Maskot />)
    const kanvas = container.querySelector('canvas')!

    // Panduan §07: "80×80px Voxel-to-Pixel Projection".
    expect(kanvas).not.toBeNull()
    expect(kanvas.getAttribute('width')).toBe('80')
    expect(kanvas.getAttribute('height')).toBe('80')

    // §07 butir 4 / §3: image-rendering pixelated wajib.
    expect(kanvas.className).toContain('image-rendering:pixelated')

    // Maskot lama (hantu) sudah pensiun — tidak boleh ada SVG-nya lagi.
    expect(container.querySelector('svg')).toBeNull()
  })

  it('tidak memuat berkas gambar eksternal (NFR-05 muat cepat)', () => {
    const { container } = render(<Maskot />)
    expect(container.querySelectorAll('img').length).toBe(0)
  })
})

/* ------------------------------------------------------------------ *
 * Aset pixel
 * ------------------------------------------------------------------ */

describe('PembatasZona', () => {
  it('berupa SVG pixel dengan path tangga (tanpa kurva)', () => {
    const { container } = render(<PembatasZona />)
    const svg = container.querySelector('svg')!
    expect(svg.getAttribute('data-piksel')).not.toBeNull()
    const d = container.querySelector('path')!.getAttribute('d')!
    expect(d).not.toMatch(/[CcSsQqTtAa]/)
  })

  it('memakai warna brand #EC268F secara bawaan', () => {
    const { container } = render(<PembatasZona />)
    expect(container.querySelector('path')!.getAttribute('fill')).toBe('#EC268F')
  })
})

describe('PemandanganPixel', () => {
  it('memakai pointer-events-none agar tidak menghalangi klik (§5)', () => {
    const { container } = render(<PemandanganPixel />)
    expect(container.querySelector('svg')!.getAttribute('class')).toContain('pointer-events-none')
  })

  it('bentuknya hanya <rect> (§3) — grup dan definisi gradasi dikecualikan', () => {
    const { container } = render(<PemandanganPixel />)

    // BENTUK hanya boleh <rect>. `g` adalah grup, dan `defs`/`linearGradient`/
    // `stop` adalah definisi gradasi langit (bukan bentuk yang digambar),
    // jadi keduanya dikecualikan dari aturan ini.
    const IZIN_NON_BENTUK = new Set(['g', 'defs', 'lineargradient', 'stop'])

    const semua = Array.from(container.querySelectorAll('svg *')).map((n) =>
      n.tagName.toLowerCase(),
    )
    const bentuk = semua.filter((tag) => !IZIN_NON_BENTUK.has(tag))
    expect(bentuk.length).toBeGreaterThan(50)
    expect(bentuk.every((tag) => tag === 'rect')).toBe(true)

    // Tidak ada kurva sama sekali — hanya segi empat.
    expect(container.querySelectorAll('circle, ellipse, path, polygon, polyline').length).toBe(0)
  })

  it('langit memakai gradasi dari token, bukan ratusan warna hasil hitungan', () => {
    const { container } = render(<PemandanganPixel />)
    const svg = container.querySelector('svg')!

    const gradasi = svg.querySelectorAll('linearGradient')
    expect(gradasi).toHaveLength(1)

    // Gradasi dirujuk oleh sebuah <rect> langit. jsdom tidak selalu
    // mengekspos atribut `fill` berawalan `url(`, jadi yang diperiksa adalah
    // keberadaan rujukan `url(#langit-pixel)` di markup svg.
    expect(svg.outerHTML).toContain('url(#langit-pixel)')

    /*
      SETIAP STOP WAJIB MEMAKAI TOKEN TEMA.

      Dulu tes ini menerima tiga warna SIANG yang ditulis apa adanya
      (#F8F8FA, #FFFFFF, #FCE8F3). Sejak mode malam ada, warna mati seperti
      itu justru jadi kesalahan: langit akan tetap biru muda saat seluruh
      halaman sudah gelap. Yang diuji sekarang adalah BENTUKNYA — semua stop
      harus merujuk `var(--pemandangan-*)` — sehingga tema bisa menimpanya.
    */
    const stop = Array.from(gradasi[0].querySelectorAll('stop')).map((s) =>
      s.getAttribute('stop-color'),
    )
    expect(stop.length).toBeGreaterThanOrEqual(2)
    for (const c of stop) {
      expect(c, `stop langit harus token, bukan warna mati: ${c}`).toMatch(
        /^var\(--pemandangan-langit/,
      )
    }
  })

})

/* ------------------------------------------------------------------ *
 * Pagar aturan desain — diperiksa langsung pada berkas sumber
 * ------------------------------------------------------------------ */

const AKAR = path.resolve(__dirname, '..')

function baca(relatif: string): string {
  return readFileSync(path.join(AKAR, relatif), 'utf8')
}

/** Berkas yang ikut dijaga dari mojibake (semua yang berisi teks Indonesia). */
const BERKAS_SUMBER = [
  'src/app/globals.css',
  'src/app/layout.tsx',
  'src/app/page.tsx',
  'src/components/Badge.tsx',
  'src/components/Maskot.tsx',
  'src/components/Navbar.tsx',
  'src/components/PemandanganPixel.tsx',
  'src/components/PembatasZona.tsx',
  'src/components/Tombol.tsx',
  'src/lib/auth.ts',
]

describe('Pagar sistem desain Neo-Pixel', () => {
  it('globals.css memakai palet TERANG dan tidak memuat palet gelap', () => {
    const css = baca('src/app/globals.css')
    expect(css).toContain('#f8f8fa')
    expect(css).toContain('#ec268f')
    expect(css).toContain('#141115')
    expect(css.toLowerCase()).not.toContain('#1a1c2c')
  })

  /*
   * Pink brand tidak berubah di mode malam, jadi latarnya tetap terang.
   * Teks di atasnya harus tetap gelap, dan satu-satunya cara menjamin itu
   * adalah token yang TIDAK ditimpa di blok `[data-tema='malam']`.
   * Kalau suatu hari ada yang menambahkannya ke sana, tes ini merah.
   */
  it('token teks di atas brand tetap gelap di mode malam', () => {
    const css = baca('src/app/globals.css')
    expect(css).toContain('--color-di-atas-brand: #141115')

    const blokMalam = css.slice(css.lastIndexOf("[data-tema='malam']"))
    expect(blokMalam).not.toContain('--color-di-atas-brand')
  })

  /*
   * Badge dipakai di hampir semua halaman, jadi warnanya harus lulus di kedua
   * mode sekaligus. Tiga pasangan lama gagal:
   *   brand  : putih di atas pink        4,01:1
   *   ink    : putih di atas tinta malam 1,1:1  (badge HILANG di mode malam)
   *   lembut : pink di atas pink muda    3,43:1
   * Yang diuji di sini hanya sumbernya, karena hasil render-nya sudah diukur
   * langsung di peramban (lihat laporan penggiliran halaman).
   */
  it('badge memakai pasangan warna yang lulus di kedua mode', () => {
    const src = baca('src/components/Badge.tsx')
    // Komentar boleh menyebut warna lama; yang diperiksa hanya kode kelasnya.
    const kode = src
      .split('\n')
      .filter((baris) => !baris.trim().startsWith('*') && !baris.trim().startsWith('//'))
      .join('\n')

    expect(kode).toContain('text-di-atas-brand')
    expect(kode).toContain('text-canvas')
    expect(kode).not.toContain('text-white')
  })

  it('globals.css menyediakan utilitas bentuk pixel (sudut tegas)', () => {
    const css = baca('src/app/globals.css')
    // Permintaan pemilik: seluruh UI bergaya pixel art, jadi sudut membulat
    // TIDAK dipakai. Utilitas ini yang dipakai tombol/kartu/badge.
    expect(css).toContain('.pixel-tegas')
    expect(css).toContain('.pixel-tangga')
    expect(css).toContain('.pixel-kartu')
    // `border-radius: 0` hanya boleh diterapkan lewat kelas utilitas,
    // bukan global ke semua elemen.
    expect(css).not.toMatch(/^\s*\*\s*\{[^}]*border-radius:\s*0/m)
  })

  it('layout memuat ketiga font sistem desain, bukan Press Start 2P', () => {
    const layout = baca('src/app/layout.tsx')
    expect(layout).toContain('Pixelify_Sans')
    expect(layout).toContain('Silkscreen')
    expect(layout).toContain('Plus_Jakarta_Sans')
    expect(layout).not.toContain('Press_Start_2P')
  })

  it('body memakai font-sans (bukan font pixel) sebagai font isi (§2.2)', () => {
    const layout = baca('src/app/layout.tsx')
    const badan = layout.match(/<body[^>]*className=\{?[`"]([^`"]*)/)
    expect(badan).not.toBeNull()
    expect(badan![1]).toContain('font-sans')
    expect(badan![1]).not.toContain('font-pixel')
  })

  it('tidak ada warna di luar token di komponen (hex acak dilarang)', () => {
    const diizinkan = new Set(
      [
        '#EC268F', '#D41C7D', '#FCE8F3', '#FFF6FA', '#FFFFFF',
        '#141115', '#5A5560', '#8C8594', '#E4DFEA', '#F8F8FA', '#EAEAEF',
        '#E6D4E3', '#D5B8D0', '#E87DB4', '#C2528C', '#F7C6E0', '#F2ACD2',
        '#EA90C0', '#38BDF8', '#0284C7', '#B8146A', '#FF7AC2', '#592E42',
        '#16A34A', '#15803D',
        // Buih/kilau air — dipakai di §6 panduan (pemandangan)
        '#E0F2FE',

        /* ---------------------------------------------------------------
         * MASKOT NAGA PIXEL 360° — Bagian 07 panduan desain.
         *
         * Warna-warna ini BUKAN karangan: semuanya tertulis di §07 sebagai
         * anatomi wajib maskot (ujung hidung peach, jambul teal, tanduk amber,
         * perut segmen sunset, sayap merah bergerigi, ekor limau, hati-api
         * coral) ditambah double-rim sticker `#1A0F24` + `#FFFFFF`.
         *
         * Dulu daftar ini hanya berisi token UI + pemandangan, jadi pengawal
         * menolak naga. Yang benar adalah MENAMBAH warna yang sudah ditetapkan
         * panduan — bukan mengganti warna panduan dengan warna lain supaya lolos.
         * --------------------------------------------------------------- */
        // Double-rim sticker (§07 butir 4)
        '#1A0F24', '#140D1B',
        // Kulit: mint → zamrud → teal → hijau paling dalam
        '#A7F3D0', '#6EE7B7', '#34D399', '#10B981', '#059669',
        '#0D9488', '#065F46', '#0F766E', '#115E59', '#064E3B',
        // Tanduk amber (lengkung §07 butir 1)
        '#FBBF24', '#F59E0B', '#D97706', '#B45309', '#92400E',
        '#78350F', '#451A03',
        // Moncong & hidung peach
        '#FDA4AF', '#FB7185', '#FECDD3',
        // Perut segmen sunset (§07 butir 2)
        '#FEF08A', '#FB923C', '#EA580C', '#ECFDF5', '#FDE68A',
        // Mata glossy: iris & pantulan
        '#64748B', '#475569', '#CBD5E1',
        // Sayap merah bergerigi (§07 butir 3)
        '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D', '#EF4444',
        // Ekor huruf-S berujung daun limau
        '#BEF264', '#A3E635', '#4ADE80', '#22C55E', '#ECFCCB',
        // Hati-api coral
        '#FDBA74', '#FED7AA', '#F97316', '#E11D48', '#BE123C', '#9F1239',
      ].map((h) => h.toUpperCase()),
    )

    const berkas = [
      'src/components/Maskot.tsx',
      'src/components/PemandanganPixel.tsx',
      'src/components/PembatasZona.tsx',
      'src/app/page.tsx',
    ]

    for (const relatif of berkas) {
      const isi = baca(relatif)
      const hex = isi.match(/#[0-9A-Fa-f]{6}\b/g) ?? []
      const asing = hex.filter((h) => !diizinkan.has(h.toUpperCase()))
      expect(asing, `warna tak dikenal di ${relatif}: ${asing.join(', ')}`).toEqual([])
    }
  })

  /*
   * PAGAR ENKODING — cacat nyata yang pernah terjadi.
   *
   * Penulisan berkas lewat PowerShell (`Set-Content -Encoding utf8`) menyandikan
   * ulang isi sebagai ANSI, sehingga em-dash "—" (UTF-8 E2 80 94) menjadi
   * "â€”" dan judul halaman ikut rusak. Tes ini gagal bila itu terulang.
   * Pemeriksaan dilakukan pada BYTE nyata berkas, bukan pada tampilan konsol.
   */
  it('tidak ada teks rusak akibat salah enkoding (mojibake)', () => {
    for (const relatif of BERKAS_SUMBER) {
      const isi = baca(relatif)
      // â€ / â† / Ã— dst adalah tanda khas UTF-8 yang dibaca sebagai Latin-1
      const rusak = isi.match(/[\uFFFD]|â€|Ã[\u0080-\u00BF]/g) ?? []
      expect(rusak, `mojibake di ${relatif}: ${rusak.join(' ')}`).toEqual([])
    }
  })

  it('setiap SVG pixel punya data-piksel untuk crispEdges (§3)', () => {
    for (const relatif of [
      'src/components/Maskot.tsx',
      'src/components/PemandanganPixel.tsx',
      'src/components/PembatasZona.tsx',
    ]) {
      expect(baca(relatif)).toContain('data-piksel')
    }
  })
})

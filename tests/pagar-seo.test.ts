/**
 * PAGAR SEO — menjaga hasil audit tetap benar tanpa harus diaudit ulang manual.
 *
 * ==================================================================
 * KENAPA PAGAR INI ADA
 * ==================================================================
 *
 * Audit SEO menemukan lima cacat nyata, dan TIGA di antaranya lahir dari
 * perbaikan saya sendiri:
 *
 *   1. Judul dobel `— JSDojo — JSDojo` karena template root layout menambah
 *      akhiran yang sudah ditulis tangan di tiap `generateMetadata`.
 *   2. `ItemList` kursus bocor ke `/profil` dan `/masuk` karena ditaruh di
 *      `<body>` layout yang membungkus semua rute.
 *   3. `og:image` HILANG di 425 halaman level karena `openGraph` yang
 *      dikembalikan `generateMetadata` mengganti seluruh blok induk.
 *
 * Ketiganya tidak tertangkap `tsc` (bukan galat tipe), tidak tertangkap
 * `vitest` lama (tidak ada tes untuk metadata), dan tidak tertangkap build
 * (build tetap hijau). Yang menangkapnya hanya mengukur HTML yang benar-benar
 * terkirim.
 *
 * Tes ini mengunci pelajarannya: sumber metadata dibaca langsung, dan setiap
 * aturan di bawah adalah cacat yang PERNAH terjadi.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const AKAR = join(__dirname, '..')

function baca(relatif: string): string {
  return readFileSync(join(AKAR, relatif), 'utf8')
}

const HALAMAN_DINAMIS = [
  'src/app/level/[id]/page.tsx',
  'src/app/materi/[kode]/page.tsx',
  'src/app/tingkat/[n]/page.tsx',
] as const

describe('pagar SEO: judul tidak dobel', () => {
  it('template root layout menambahkan akhiran sekali saja', () => {
    const layout = baca('src/app/layout.tsx')
    expect(layout).toMatch(/template:\s*'%s — JSDojo'/)
  })

  /*
    INTI ATURAN: `title:` di `generateMetadata` TIDAK BOLEH menulis "JSDojo".
    Template sudah menambahkannya. Kalau ini dilanggar, hasilnya
    "Menyapa dunia — P1 — JSDojo — JSDojo" — cacat yang benar-benar terkirim
    ke produksi sebelum diperbaiki.
  */
  it.each(HALAMAN_DINAMIS)('%s tidak menulis "JSDojo" di title', (berkas) => {
    const isi = baca(berkas)
    const judul = isi.match(/^\s*title:\s*(.+)$/gm) ?? []
    expect(judul.length).toBeGreaterThan(0)
    for (const baris of judul) {
      expect(baris).not.toContain('JSDojo')
    }
  })

  it('halaman tingkat dan not-found juga tidak menulis "JSDojo" di title', () => {
    for (const berkas of ['src/app/tingkat/page.tsx', 'src/app/not-found.tsx']) {
      const isi = baca(berkas)
      const judul = isi.match(/^\s*title:\s*(.+)$/gm) ?? []
      for (const baris of judul) {
        expect(baris).not.toContain('JSDojo')
      }
    }
  })
})

describe('pagar SEO: gambar kartu tautan', () => {
  /*
    INTI ATURAN: setiap `openGraph` di halaman dinamis WAJIB menyebut `images`.

    `opengraph-image.tsx` HANYA diwarisi halaman yang tidak mendefinisikan
    `openGraph` sendiri. Begitu `generateMetadata` mengembalikan `openGraph`,
    Next mengganti seluruh blok induk — termasuk gambarnya.

    Terukur sebelum diperbaiki: beranda 8 tag gambar, `/level/P1-1` 0 tag.
    Artinya 425 halaman paling layak dibagikan justru tanpa kartu.
  */
  it.each(HALAMAN_DINAMIS)('%s menyebut images di openGraph', (berkas) => {
    const isi = baca(berkas)
    const blokOpenGraph = isi.match(/openGraph:\s*\{[\s\S]*?\n\s{4}\}/g) ?? []
    expect(blokOpenGraph.length).toBeGreaterThan(0)
    for (const blok of blokOpenGraph) {
      expect(blok).toContain('images')
    }
  })

  it('berkas opengraph-image.tsx ada dan berukuran 1200x630', () => {
    const isi = baca('src/app/opengraph-image.tsx')
    expect(isi).toContain('width: 1200')
    expect(isi).toContain('height: 630')
    expect(isi).toContain("contentType = 'image/png'")
  })

  /*
    INTI ATURAN: `twitter:*` TIDAK diturunkan dari `og:*` oleh Next — ia hanya
    mewarisi dari metadata induk. Tanpa `twitter` eksplisit, kartu di X memakai
    judul SITUS untuk semua 425 halaman.
  */
  it.each(HALAMAN_DINAMIS)('%s punya twitter card sendiri', (berkas) => {
    expect(baca(berkas)).toContain('twitter:')
  })
})

describe('pagar SEO: data terstruktur', () => {
  it('beranda mengirim ItemList kursus lewat Server Component', () => {
    const beranda = baca('src/app/page.tsx')
    expect(beranda).toContain('DataKursusBeranda')
    /*
      Beranda adalah komponen klien; JSON-LD dari komponen klien tidak sampai ke
      HTML awal yang dibaca crawler. Karena itu ItemList harus lewat komponen
      lain. `'use client'` ada di baris pertama SETELAH komentar dokumentasi,
      jadi diperiksa dengan regex, bukan `startsWith`.
    */
    expect(beranda).toMatch(/^\s*'use client'/m)
    expect(baca('src/components/DataKursusBeranda.tsx')).toContain('daftarKursus')
    /* Komponen pembungkus itu TIDAK BOLEH ikut jadi komponen klien. */
    expect(baca('src/components/DataKursusBeranda.tsx')).not.toMatch(/^\s*'use client'/m)
  })

  /*
    INTI ATURAN: `ItemList` TIDAK BOLEH ada di layout.

    Layout membungkus SEMUA rute. Saat `ItemList` ditaruh di sana, `/profil`
    (yang `noindex`) ikut mengirim 16 kursus — sinyal "halaman ini daftar
    kursus" dari halaman yang bukan apa-apa. Terukur: 2 blok ld+json di
    `/profil`, seharusnya 1.
  */
  it('layout TIDAK mengirim ItemList kursus', () => {
    const layout = baca('src/app/layout.tsx')
    expect(layout).not.toContain('daftarKursus')
    expect(layout).not.toContain('DAFTAR_MATERI')
  })

  it('layout tetap mengirim EducationalOrganization', () => {
    expect(baca('src/app/layout.tsx')).toContain('orgPendidikan()')
  })

  it('tipe CourseInfo yang sudah dihentikan Google tidak dipakai', () => {
    for (const berkas of [
      'src/components/DataTerstruktur.tsx',
      'src/app/layout.tsx',
      'src/app/materi/[kode]/page.tsx',
    ]) {
      expect(baca(berkas)).not.toMatch(/'@type':\s*'CourseInfo'/)
    }
  })
})

describe('pagar SEO: halaman pribadi', () => {
  it.each(['src/app/profil/page.tsx', 'src/app/masuk/page.tsx'])(
    '%s noindex dan punya canonical sendiri',
    (berkas) => {
      const isi = baca(berkas)
      expect(isi).toContain('index: false')
      /*
        Tanpa canonical sendiri, halaman ini mewarisi `canonical: '/'` dari root
        layout — menunjuk BERANDA, bukan dirinya. Terukur sebelum diperbaiki.
      */
      expect(isi).toMatch(/canonical:\s*'\/[a-z]+'/)
    },
  )
})

describe('pagar SEO: peta situs dan crawler', () => {
  it('sitemap dibangun dari isi nyata, bukan dari TOTAL_LEVEL', () => {
    const isi = baca('src/app/sitemap.ts')
    /*
      Komentar sengaja DIKUPAS sebelum diperiksa: berkas itu MENYEBUT
      `TOTAL_LEVEL` justru untuk menjelaskan kenapa angka janji itu tidak
      dipakai. Memeriksa teks mentah akan menuduh dokumentasinya sendiri.
    */
    const kode = isi
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '')
    expect(kode).toContain('semuaModul')
    /*
      `TOTAL_LEVEL` adalah JANJI (425); `semuaModul` adalah ISI. Kalau keduanya
      berbeda, peta situs harus mengikuti isi — peta berisi tautan 404 lebih
      merugikan daripada tidak ada peta.
    */
    expect(kode).not.toContain('TOTAL_LEVEL')
  })

  it('sitemap memakai KODE HURUF BESAR sesuai rute yang terbukti 200', () => {
    /* Diverifikasi lewat HTTP: /level/M8-25 menjawab 200. */
    expect(baca('src/app/sitemap.ts')).toContain('${m.kode}-${l.nomor}')
  })

  it('robots memblokir halaman pribadi dan mendeklarasikan sitemap absolut', () => {
    const isi = baca('src/app/robots.ts')
    for (const jalur of ['/profil', '/masuk', '/sandbox', '/api/']) {
      expect(isi).toContain(jalur)
    }
    expect(isi).toContain('urlAbsolut')
  })

  it('alamat dasar dibaca dari env, tidak ditulis mati ke domain tebakan', () => {
    const isi = baca('src/lib/situs.ts')
    expect(isi).toContain('NEXT_PUBLIC_SITE_URL')
    expect(isi).not.toMatch(/return 'https:\/\/[a-z0-9.-]+\.(app|com|id)'/)
  })
})

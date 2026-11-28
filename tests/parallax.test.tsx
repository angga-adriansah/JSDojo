import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { PemandanganPixel } from '@/components/PemandanganPixel'

/**
 * Uji PARALLAX PENUH — tiga sumber gerak.
 *
 * PELAJARAN DARI KEGAGALAN NYATA (dua kali):
 *  1. Mode latar memakai `pointer-events-none`, jadi elemen latar TIDAK
 *     menerima event di peramban. Event di sini ditembakkan ke elemen INDUK.
 *  2. Mekanisme gerak sekarang lewat variabel CSS (`--px`/`--py`) yang
 *     dihitung CSS, bukan `style.transform` per lapisan. Tes harus memeriksa
 *     variabel itu, lalu membuktikan CSS-nya benar-benar memakai variabel
 *     tersebut — kalau tidak, tes bisa lulus padahal layar diam.
 */

function wadahDenganKotak(container: HTMLElement, lebar = 400, tinggi = 300) {
  const wadah = container.querySelector('[data-parallax]') as HTMLElement
  vi.spyOn(wadah, 'getBoundingClientRect').mockReturnValue({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: lebar,
    bottom: tinggi,
    width: lebar,
    height: tinggi,
    toJSON: () => ({}),
  } as DOMRect)
  return wadah
}

/** Merender latar di dalam induk, seperti di halaman sungguhan. */
function renderDalamInduk(props: Record<string, unknown> = {}) {
  const hasil = render(
    <div data-uji-induk>
      <PemandanganPixel {...props} />
    </div>,
  )
  const induk = hasil.container.querySelector('[data-uji-induk]') as HTMLElement
  const wadah = wadahDenganKotak(hasil.container)
  return { ...hasil, induk, wadah }
}

function lapisan(container: HTMLElement, depth: string) {
  return container.querySelector(`[data-parallax-depth="${depth}"]`) as SVGGElement
}

/** Membaca variabel CSS numerik dari elemen. */
function variabel(el: HTMLElement, nama: string): number {
  const nilai = el.style.getPropertyValue(nama)
  return nilai === '' ? 0 : Number(nilai)
}

describe('PemandanganPixel — parallax penuh', () => {
  /*
   * UKURAN GAMBAR — akar dari tiga cacat yang pernah dilaporkan pemilik:
   * "gunung kepotong, tidak ada langit", "ada celah kosong kiri-kanan", dan
   * "latar tidak sampai batas section kedua". Semuanya diukur di peramban
   * lewat `scripts/_ukur-hero.mjs` dan `scripts/_ukur-latar.mjs`:
   *
   *   a. `w-[116%]` + `slice` — skala = max(wSvg/240, h/112). Lebar yang dipaksa
   *      menentukan skala, gambar membesar melebihi kotak, lalu dipotong:
   *      desktop hanya tampil y 25..87 sehingga awan (y 10..22) HILANG.
   *   b. `height:100%` + `meet` — tidak ada pemotongan, tapi `meet` tidak
   *      pernah memperbesar gambar untuk mengisi lebar: terukur 229px celah
   *      kiri + 229px celah kanan di 1280px (549px di 1920px).
   *   c. Gerigi `PembatasZona` diletakkan di antara hero dan zona pink, jadi
   *      latar berhenti 40px sebelum batas section kedua.
   *
   * Perbaikan final: LEBAR & TINGGI 100% wadah + `preserveAspectRatio="none"`
   * + wadah `inset-0`, dan kanvas diperpanjang ke 240x320 supaya tidak gepeng.
   */
  it('SVG mengisi SELURUH wadah agar tidak ada celah', () => {
    const { container } = render(<PemandanganPixel />)
    const svg = container.querySelector('svg')!

    expect(svg.style.width).toBe('100%')
    expect(svg.style.height).toBe('100%')
    // Lebar TIDAK boleh dipaksa persen (w-[116%] dsb) — itu yang dulu membuat
    // skala `slice` melonjak dan memotong langit.
    expect(svg.getAttribute('class')).not.toMatch(/\bw-\[\d+%\]/)
  })

  it('wadah latar mengisi SELURUH hero (inset-0), bukan pita di dasar', () => {
    const { container } = render(<PemandanganPixel />)
    const wadah = container.querySelector('[data-parallax]') as HTMLElement

    // Permintaan pemilik: atas latar menempel paling atas batas web, bawahnya
    // tepat di batas section kedua. Itu hanya bisa dicapai dengan `inset-0`.
    expect(wadah.className).toContain('inset-0')
    expect(wadah.className).not.toMatch(/\bbottom-0\b/)
    // Tidak boleh ada tinggi tetap: tinggi mengikuti hero.
    expect(wadah.className).not.toMatch(/\bh-\d+\b/)
  })

  it('memakai viewBox 240x320 dan "none" agar gambar pas di kotak', () => {
    const { container } = render(<PemandanganPixel />)
    const svg = container.querySelector('svg')!

    // Kanvas diperpanjang dari 240x112 (panduan §6) ke 240x320 (3:4) karena
    // latar kini setinggi hero: kanvas 240x112 akan teregang ~3x ke samping
    // sehingga gunung terlihat gepeng.
    expect(svg.getAttribute('viewBox')).toBe('0 0 240 320')

    const par = svg.getAttribute('preserveAspectRatio')!
    // `slice` = potong (awan/pohon hilang). `meet` = sisa celah kanvas.
    // `none` = petakan tepat ke kotak; satu-satunya yang memenuhi dua syarat
    // pemilik sekaligus: penuh DAN tidak ada yang terpotong.
    expect(par).toBe('none')
    expect(par, '"slice" memotong pemandangan').not.toContain('slice')
    expect(par, '"meet" menyisakan celah kanvas').not.toContain('meet')
  })

  it('punya tujuh lapisan siang: langit, matahari, awan, gunung, sungai, pohon, rawa', () => {
    const { container } = render(<PemandanganPixel />)
    /*
      Hanya lapisan SIANG yang dihitung.

      Lapisan malam (bintang, pantulan bulan, kunang-kunang) memakai kedalaman
      yang sama dengan lapisan siangnya, jadi ia akan muncul sebagai duplikat
      di daftar dan membuat tes ini gagal padahal tidak ada yang rusak.
      Penyaring `:not([data-malam])` membuat yang diuji tetap "tujuh lapisan
      pemandangan siang", persis seperti maksud tes ini sejak awal.
    */
    const kedalaman = Array.from(
      container.querySelectorAll('[data-parallax-depth]:not([data-malam])'),
    ).map((el) => el.getAttribute('data-parallax-depth'))
    // Urut dari paling jauh ke paling dekat. Tiga nilai tengah (0.8/1.3/2.0)
    // adalah kedalaman resmi panduan §6; 0.15/0.2/0.25/2.6 adalah tambahan
    // untuk mengisi tinggi hero. Nilai 0.4 (awan garis tipis §6) dibuang: di
    // kanvas setinggi 320 ia mengambang tanpa konteks dan terbaca sebagai
    // coretan — awan sekarang digambar ulang sebagai awan besar di 0.25.
    expect(kedalaman).toEqual(['0.15', '0.2', '0.25', '0.8', '1.3', '2.0', '2.6'])
  })

  it('SVG tetap pointer-events-none agar tidak menghalangi klik', () => {
    const { container } = render(<PemandanganPixel />)
    expect(container.querySelector('svg')!.getAttribute('class')).toContain('pointer-events-none')
  })

  it('bawaannya dipakai sebagai LATAR: menutupi seluruh wadah, z-0', () => {
    const { container } = render(<PemandanganPixel />)
    const kelas = (container.querySelector('[data-parallax]') as HTMLElement).getAttribute(
      'class',
    )!

    expect(kelas).toContain('absolute')
    expect(kelas).toContain('inset-0')
    expect(kelas).toContain('z-0')
    expect(kelas).toContain('pointer-events-none')
    expect(kelas).not.toMatch(/\brelative\b/)
  })

  it('bisa dipakai sebagai blok biasa bila latar={false}', () => {
    const { container } = render(<PemandanganPixel latar={false} />)
    const kelas = (container.querySelector('[data-parallax]') as HTMLElement).getAttribute(
      'class',
    )!
    expect(kelas).toContain('relative')
    expect(kelas).toContain('overflow-hidden')
    expect(kelas).not.toContain('absolute')
  })

  // ---- SUMBER GERAK 1: KURSOR --------------------------------------------
  it('mode latar mendengar gerakan dari elemen INDUK, bukan dirinya sendiri', () => {
    const { induk, wadah } = renderDalamInduk()
    expect(wadah.getAttribute('data-parallax-latar')).toBe('ya')

    // Kursor di pojok kanan bawah -> normX = +1, normY = +1
    fireEvent.pointerMove(induk, { clientX: 400, clientY: 300 })
    expect(variabel(wadah, '--px')).toBe(1)
    expect(variabel(wadah, '--py')).toBe(1)
  })

  it('mode blok mendengar gerakan dari dirinya sendiri', () => {
    const hasil = render(<PemandanganPixel latar={false} />)
    const wadah = wadahDenganKotak(hasil.container)
    fireEvent.pointerMove(wadah, { clientX: 400, clientY: 300 })
    expect(variabel(wadah, '--px')).toBe(1)
  })

  it('kursor di tengah menghasilkan posisi netral', () => {
    const { induk, wadah } = renderDalamInduk()
    fireEvent.pointerMove(induk, { clientX: 200, clientY: 150 })
    expect(variabel(wadah, '--px')).toBe(0)
    expect(variabel(wadah, '--py')).toBe(0)
  })

  it('kursor di kiri atas menghasilkan nilai negatif', () => {
    const { induk, wadah } = renderDalamInduk()
    fireEvent.pointerMove(induk, { clientX: 0, clientY: 0 })
    expect(variabel(wadah, '--px')).toBe(-1)
    expect(variabel(wadah, '--py')).toBe(-1)
  })

  it('nilai posisi selalu bilangan dengan maksimal 2 desimal (anti-blur)', () => {
    const { induk, wadah } = renderDalamInduk()
    wadahDenganKotak(containerDari(wadah), 437, 291) // ukuran ganjil -> pecahan

    for (const [clientX, clientY] of [
      [13, 7],
      [101, 43],
      [222, 179],
      [318, 251],
    ]) {
      fireEvent.pointerMove(induk, { clientX, clientY })
      for (const nama of ['--px', '--py']) {
        const mentah = wadah.style.getPropertyValue(nama)
        expect(Number.isNaN(Number(mentah))).toBe(false)
        // Dibulatkan ke 2 desimal, jadi tidak ada angka panjang berantakan
        const desimal = mentah.split('.')[1] ?? ''
        expect(desimal.length).toBeLessThanOrEqual(2)
      }
    }
  })

  it('kembali ke posisi netral saat kursor keluar', () => {
    const { induk, wadah } = renderDalamInduk()

    fireEvent.pointerMove(induk, { clientX: 400, clientY: 300 })
    expect(variabel(wadah, '--px')).toBe(1)

    act(() => {
      fireEvent.pointerLeave(induk)
    })

    expect(variabel(wadah, '--px')).toBe(0)
    expect(variabel(wadah, '--py')).toBe(0)
  })

  it('tidak menghitung apa pun saat parallax dimatikan', () => {
    const { induk, wadah } = renderDalamInduk({ parallax: false })

    expect(wadah.getAttribute('data-parallax')).toBe('nonaktif')
    fireEvent.pointerMove(induk, { clientX: 400, clientY: 300 })
    expect(variabel(wadah, '--px')).toBe(0)
  })

  it('ukuran kotak nol tidak membuat nilai NaN', () => {
    const { induk, wadah } = renderDalamInduk()
    vi.spyOn(wadah, 'getBoundingClientRect').mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: 0,
      height: 0,
      toJSON: () => ({}),
    } as DOMRect)

    fireEvent.pointerMove(induk, { clientX: 10, clientY: 10 })
    expect(Number.isNaN(variabel(wadah, '--px'))).toBe(false)
    expect(Number.isNaN(variabel(wadah, '--py'))).toBe(false)
  })

  // ---- SUMBER GERAK 2: SCROLL -------------------------------------------
  it('menandai dirinya untuk parallax scroll (view-timeline)', () => {
    const { container } = render(<PemandanganPixel />)
    const wadah = container.querySelector('[data-parallax]') as HTMLElement
    expect(wadah.getAttribute('data-parallax-scroll')).toBe('ya')
  })

  it('parallax scroll bisa dimatikan lewat prop', () => {
    const { container } = render(<PemandanganPixel scroll={false} />)
    const wadah = container.querySelector('[data-parallax]') as HTMLElement
    expect(wadah.getAttribute('data-parallax-scroll')).toBe('tidak')
  })

  // ---- SUMBER GERAK 3: TILT HP ------------------------------------------
  it('membaca deviceorientation bila tersedia', () => {
    // jsdom tidak punya DeviceOrientationEvent, jadi kita tanam tiruannya
    const asli = (window as unknown as Record<string, unknown>).DeviceOrientationEvent
    ;(window as unknown as Record<string, unknown>).DeviceOrientationEvent = function () {}

    try {
      const { wadah } = renderDalamInduk()
      act(() => {
        const ev = new Event('deviceorientation')
        Object.assign(ev, { gamma: 15, beta: 60 })
        window.dispatchEvent(ev)
      })
      // gamma 15/30 = 0.5
      expect(variabel(wadah, '--tx')).toBe(0.5)
    } finally {
      ;(window as unknown as Record<string, unknown>).DeviceOrientationEvent = asli
    }
  })

  // ---- AKSESIBILITAS: WCAG 2.2.2 ----------------------------------------
  it('menerima kendali jeda dari luar (prop jeda)', () => {
    // Tombol JEDA ada di lapisan konten halaman, bukan di dalam komponen ini,
    // karena wadah latar pointer-events-none dan tertutup konten hero.
    const { container } = render(<PemandanganPixel jeda />)
    const wadah = container.querySelector('[data-parallax]') as HTMLElement
    expect(wadah.getAttribute('data-parallax')).toBe('nonaktif')
    expect(wadah.getAttribute('data-parallax-scroll')).toBe('tidak')
  })

  it('saat dijeda, gerakan kursor tidak lagi menggeser lapisan', () => {
    const { container } = render(
      <div data-uji-induk>
        <PemandanganPixel jeda />
      </div>,
    )
    const induk = container.querySelector('[data-uji-induk]') as HTMLElement
    const wadah = wadahDenganKotak(container)

    fireEvent.pointerMove(induk, { clientX: 400, clientY: 300 })
    expect(variabel(wadah, '--px')).toBe(0)
  })

  // ---- ATURAN SENI -------------------------------------------------------
  it('bentuknya hanya <rect> (§3); grup dan definisi gradasi dikecualikan', () => {
    const { container } = render(<PemandanganPixel />)

    // BENTUK hanya boleh <rect>. `g` = grup, sedangkan `defs`/`linearGradient`/
    // `stop` = definisi gradasi langit (bukan bentuk yang digambar).
    const IZIN = new Set(['rect', 'g', 'defs', 'lineargradient', 'stop'])
    const tag = Array.from(container.querySelectorAll('svg *')).map((n) =>
      n.tagName.toLowerCase(),
    )
    expect(tag.every((t) => IZIN.has(t))).toBe(true)

    // Tidak ada kurva sama sekali.
    expect(container.querySelectorAll('circle, ellipse, path, polygon, polyline').length).toBe(0)
  })
})

/** Helper kecil: ambil wadah dari elemen (untuk spy ulang ukuran). */
function containerDari(el: HTMLElement): HTMLElement {
  return el.parentElement ?? el
}

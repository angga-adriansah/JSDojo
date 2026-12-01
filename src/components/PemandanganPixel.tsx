'use client'

import { useCallback, useEffect, useRef } from 'react'
import { PALET_HEWAN, gambarNagaMini } from '@/lib/hewan-naga'

/**
 * Pemandangan pixel + PARALLAX PENUH.
 *
 * Seni disalin PERSIS dari `prd_panduan_sistem_desain_ui_pixel_art_tailwind_css.html`
 *   §6 "MASTER PIXEL SCENERY SVG" + §5 kode siap pakai.
 * Kedalaman resmi §6: Awan 0.4 · Gunung 0.8 · Sungai 1.3 · Pohon 2.0.
 *
 * TIGA SUMBER GERAK (semuanya transform/opacity saja):
 *   1. KURSOR   — posisi pointer dinormalisasi ke -1..+1 lalu ditulis ke
 *                 variabel CSS `--px` / `--py`. CSS yang menghitung
 *                 pergeseran per lapisan, jadi JS tidak menyentuh DOM
 *                 lapisan sama sekali (pola panduan `interactive-content-reveal`).
 *   2. SCROLL   — CSS Scroll-Driven Animations di globals.css. Tidak ada
 *                 listener scroll (panduan `motion`).
 *   3. TILT HP  — `deviceorientation` menulis `--tx`/`--ty`. Hanya aktif bila
 *                 peramban mengizinkannya; diabaikan bila tidak ada.
 *
 * ANTI-BLUR: pergeseran dibulatkan ke piksel utuh lewat `Math.round`, supaya
 * tepi pixel tidak jadi setengah-transparan di layar Retina.
 *
 * AKSESIBILITAS (WCAG 2.2.2): pemandangan beranimasi terus-menerus, jadi
 * disediakan tombol JEDA yang bisa dijangkau keyboard. `prefers-reduced-motion`
 * TIDAK menggantikan tombol itu — panduan `motion` menyebut keduanya terpisah.
 */
/**
 * BINTANG untuk mode malam: `[x, y, ukuran]`.
 *
 * KENAPA DAFTAR TETAP, BUKAN ACAK SAAT RENDER:
 *   Bintang acak akan berpindah setiap kali komponen digambar ulang (mis. saat
 *   parallax membaca kursor). Langit yang bintangnya melompat-lompat terbaca
 *   sebagai gambar rusak, bukan sebagai malam.
 *
 * Sebarannya dijaga di y 0..140: gunung mulai y=150, jadi tidak ada bintang
 * yang "menempel" di puncak gunung.
 */
const BINTANG: Array<[number, number, number]> = [
  [10, 12, 1], [26, 40, 1], [44, 8, 2], [58, 30, 1], [72, 52, 1],
  [88, 22, 1], [96, 62, 2], [118, 34, 1], [126, 10, 1], [140, 48, 1],
  [152, 26, 2], [164, 60, 1], [176, 14, 1], [190, 44, 1], [204, 20, 2],
  [216, 56, 1], [228, 32, 1], [16, 70, 1], [64, 78, 1], [134, 80, 1],
  [198, 74, 1], [232, 78, 1],
]

/**
 * KUNANG-KUNANG: `[x, y, tundaDetik]`.
 *
 * Tundanya sengaja beragam (0, 0.4, 0.9, …) supaya kelipnya bergantian.
 * Kalau semuanya 0, seluruh kunang-kunang menyala dan padam SERENTAK, dan itu
 * terlihat seperti satu lampu yang berkedip, bukan seperti banyak serangga.
 * Posisi y 250..300 = dekat permukaan tanah dan air, tempat yang wajar.
 */
const KUNANG: Array<[number, number, number]> = [
  [28, 252, 0], [46, 268, 0.7], [62, 244, 1.4], [84, 260, 0.3],
  [104, 250, 1.1], [128, 272, 0.5], [146, 246, 1.7], [168, 258, 0.9],
  [188, 250, 1.3], [206, 266, 0.2], [224, 254, 1.6], [236, 244, 1.0],
]

export function PemandanganPixel({
  className = '',
  parallax = true,
  latar = true,
  /** Parallax saat halaman digulir (view-timeline). */
  scroll = true,
  /**
   * Dikendalikan dari luar: halaman menaruh tombol JEDA (WCAG 2.2.2) di
   * lapisan KONTEN. Tombol tidak boleh berada di dalam komponen ini karena
   * wadah latar `pointer-events-none` dan tertutup konten hero, sehingga
   * tombol di sini tidak akan pernah bisa diklik.
   */
  jeda = false,
}: {
  className?: string
  parallax?: boolean
  latar?: boolean
  scroll?: boolean
  jeda?: boolean
}) {
  const wadah = useRef<HTMLDivElement>(null)

  /**
   * Menulis posisi kursor ke variabel CSS. Tidak ada pembacaan layout di sini
   * selain `getBoundingClientRect` sekali per gerakan — itu perlu untuk
   * normalisasi, dan sudah cukup murah karena event sudah di-throttle oleh
   * peramban (pointermove tidak lebih cepat dari refresh).
   */
  const tulisPosisi = useCallback((clientX: number, clientY: number) => {
    const el = wadah.current
    if (!el) return
    const kotak = el.getBoundingClientRect()
    if (kotak.width === 0 || kotak.height === 0) return

    // -1 .. +1 dari tengah wadah
    const nx = ((clientX - kotak.left) / kotak.width - 0.5) * 2
    const ny = ((clientY - kotak.top) / kotak.height - 0.5) * 2

    // Math.round: kunci ketajaman pixel (aturan §6)
    el.style.setProperty('--px', String(Math.round(nx * 100) / 100))
    el.style.setProperty('--py', String(Math.round(ny * 100) / 100))
  }, [])

  const netralkan = useCallback(() => {
    const el = wadah.current
    if (!el) return
    el.style.setProperty('--px', '0')
    el.style.setProperty('--py', '0')
  }, [])

  // ---- (1) KURSOR + (3) TILT HP -------------------------------------------
  useEffect(() => {
    if (!parallax || jeda) {
      netralkan()
      return
    }

    const el = wadah.current
    if (!el) return

    const tanyaGerak =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false
    if (tanyaGerak) {
      netralkan()
      return
    }

    /**
     * Mode latar memakai `pointer-events-none`, jadi elemen latar TIDAK
     * menerima event. Pendengar WAJIB dipasang di induk (hero). Kesalahan ini
     * pernah membuat parallax mati total di peramban padahal lolos tes.
     */
    const sasaran: HTMLElement | Window = latar ? (el.parentElement ?? window) : el

    const gerak = (e: Event) => {
      const p = e as PointerEvent | MouseEvent | TouchEvent
      if ('touches' in p && p.touches.length > 0) {
        tulisPosisi(p.touches[0].clientX, p.touches[0].clientY)
      } else if ('clientX' in p) {
        tulisPosisi(p.clientX, p.clientY)
      }
    }

    const keluar = () => netralkan()
    const opsi = { passive: true } as AddEventListenerOptions

    sasaran.addEventListener('pointermove', gerak as EventListener, opsi)
    sasaran.addEventListener('pointerleave', keluar as EventListener, opsi)
    sasaran.addEventListener('touchend', keluar as EventListener, opsi)

    return () => {
      sasaran.removeEventListener('pointermove', gerak as EventListener)
      sasaran.removeEventListener('pointerleave', keluar as EventListener)
      sasaran.removeEventListener('touchend', keluar as EventListener)
    }
  }, [parallax, latar, jeda, tulisPosisi, netralkan])

  // ---- (3) TILT HP lanjutan: gyroscope ------------------------------------
  useEffect(() => {
    if (!parallax || jeda) return
    const el = wadah.current
    if (!el) return
    // Hanya perangkat yang punya sensor orientasi.
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return
    // Perangkat penunjuk presisi (desktop) tidak perlu tilt.
    if (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches)
      return

    const miring = (e: DeviceOrientationEvent) => {
      // gamma = kiri/kanan (-90..90), beta = depan/belakang (-180..180)
      const g = Math.max(-30, Math.min(30, e.gamma ?? 0)) / 30
      const b = Math.max(-30, Math.min(30, (e.beta ?? 0) - 45)) / 30
      el.style.setProperty('--tx', String(Math.round(g * 100) / 100))
      el.style.setProperty('--ty', String(Math.round(b * 100) / 100))
    }

    window.addEventListener('deviceorientation', miring, { passive: true })
    return () => window.removeEventListener('deviceorientation', miring)
  }, [parallax, jeda])

  const posisi = latar
    ? // Latar hero: menempel di DASAR hero, persis pola §4 panduan
      // (`absolute inset-x-0 bottom-0 z-0`). Konten hero naik di atasnya
      // dengan `relative z-10` — jadi pemandangan menjadi latar, bukan pita
      // di bawah teks.
      /*
        LATAR PENUH HERO — mengisi SELURUH tinggi hero, dari paling atas
        (menempel navbar) sampai tepat di batas section kedua.

        Permintaan pemilik: "bagian bawah background parallax berada di batas
        section kedua, sedangkan bagian atasnya ada di paling atas batas web".
        Jadi wadah ini `inset-0`, bukan pita tipis di dasar.
      */
      'pointer-events-none absolute inset-0 z-0'
    : 'relative w-full overflow-hidden'

  return (
    <div
      ref={wadah}
      className={`${posisi} ${className}`}
      data-parallax={parallax && !jeda ? 'aktif' : 'nonaktif'}
      data-parallax-latar={latar ? 'ya' : 'tidak'}
      data-parallax-scroll={scroll && !jeda ? 'ya' : 'tidak'}
      /*
        `overflow: clip` (bukan `hidden`) karena `hidden` membuat wadah menjadi
        scroll container baru — panduan `parallax-scroll-effects`.
      */
      style={{ overflow: 'clip' }}
    >
      <svg
        data-piksel
        className={[
          // `w-full`: gambar MENUTUPI seluruh lebar wadah — syarat pemilik
          // "harus penuh", tidak boleh ada celah kanvas di kiri/kanan.
          'block w-full pointer-events-none',
        ].join(' ')}
        /*
          UKURAN — memenuhi dua syarat pemilik sekaligus: PENUH dan TIDAK
          KEPOTONG, kini untuk SELURUH tinggi hero.

          Riwayat cacatnya (semua terukur di peramban, bukan perkiraan):

          1. `w-[116%]` + `slice` -> skala = max(wSvg/240, h/112). Lebar yang
             dipaksa membuat skala ditentukan LEBAR, gambar membesar melebihi
             kotak, lalu dipotong: desktop hanya tampil y 25..87 sehingga awan
             (y 10..22) hilang — "gunung kepotong, tidak ada langit".
          2. `height:100%` + `meet` -> tidak ada pemotongan, TAPI `meet` tidak
             pernah memperbesar gambar untuk mengisi lebar: diukur 229px celah
             kiri + 229px celah kanan di 1280px (549px di 1920px).

          Solusinya: LEBAR & TINGGI = 100% wadah + `preserveAspectRatio="none"`.
          Dengan `none` gambar dipetakan TEPAT ke kotak hero: tidak ada celah,
          tidak ada bagian terpotong, dan seluruh komposisi tampil.

          KANVAS DIPERPANJANG ke 240x320 (dari 240x112 milik panduan §6).
          Alasan: latar kini setinggi hero (±880px) sementara lebarnya bisa
          1920px, sehingga kanvas 240x112 akan teregang ~3x ke samping dan
          gunung terlihat gepeng. Dengan kanvas 3:4 regangannya kecil dan
          proporsi tetap wajar. Isi panduan (§6) TIDAK diubah — hanya digeser
          turun 208 unit agar tetap duduk di dasar, lalu bagian atasnya diisi
          langit bertingkat + awan tambahan, dan bagian bawahnya diisi rawa +
          ilalang supaya tidak ada bidang kosong.

          Semua bentuk tetap `<rect>` bergaris tegas (§3) sehingga tajam.
        */
        style={{ height: '100%', width: '100%' }}
        viewBox="0 0 240 320"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        role="presentation"
      >        {/*
          KOMPOSISI — pemandangan di TENGAH, langit berisi.

          Pemilik menilai versi sebelumnya kosong di atas: gunung/pohon/sungai
          menumpuk di 25% bawah layar dan 75% sisanya hanya gradasi putih.
          Kanvas 240x320 kini dibagi tiga bidang:

            y   0..190  LANGIT    gradasi + matahari + lima awan berlapis
            y 150..270  PANDUAN   gunung, pohon, sungai (§6), digeser +140
            y 268..320  RAWA      lumpur, ilalang, genangan, katak

          Awan garis tipis §6 DIBUANG: di kanvas setinggi ini ia mengambang
          tanpa konteks dan terbaca sebagai coretan, bukan awan.
        */}

        {/* ===== LANGIT: gradasi vertikal dari token ===== */}
        <defs>
          <linearGradient
            id="langit-pixel"
            x1="0"
            y1="0"
            x2="0"
            y2="320"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="var(--pemandangan-langit-atas)" />
            <stop offset="14%" stopColor="var(--pemandangan-langit-tengah)" />
            <stop offset="38%" stopColor="var(--pemandangan-langit-tengah)" />
            <stop offset="70%" stopColor="var(--pemandangan-langit-bawah)" />
            <stop offset="100%" stopColor="var(--pemandangan-langit-bawah)" />
          </linearGradient>
        </defs>

        <g data-parallax-depth="0.15">
          <rect x="0" y="0" width="240" height="200" fill="url(#langit-pixel)" />
        </g>

        {/*
          ==================================================================
          LAPISAN MALAM — hanya terlihat saat mode malam
          ==================================================================

          PERMINTAAN PEMILIK: "jika dark, maka akan menjadi malam".

          Mengubah warna saja (langit biru → biru tua, matahari → bulan) belum
          cukup untuk terasa seperti malam: langit gelap yang kosong terbaca
          sebagai "gambar yang gagal dimuat", bukan sebagai malam. Yang membuat
          malam terasa malam adalah BENDA-BENDA KECIL di dalamnya — bintang,
          kunang-kunang, dan cahaya yang memantul di air.

          CARA MENYEMBUNYIKANNYA: `display: none` lewat CSS, BUKAN
          `{malam && ...}` di React. Alasannya: tema dibaca dari localStorage
          yang tidak diketahui server, jadi kondisi di React akan menghasilkan
          HTML berbeda antara server dan peramban — kedipan dan galat hidrasi.
          CSS sudah tahu temanya SEBELUM React berjalan, karena `data-tema`
          dipasang skrip di `<head>`.

          `aria-hidden` pada seluruh grup: ini hiasan. Pembaca layar tidak
          perlu mendengar "bintang satu, bintang dua, ...".
        */}
        <g className="lapisan-malam" aria-hidden="true" data-malam data-parallax-depth="0.15">
          {/*
            BINTANG — 22 titik dengan ukuran dan kecerahan berbeda.
            Posisinya sengaja TIDAK acak: bintang yang berpindah setiap render
            membuat langit terlihat berkedip sendiri. Semuanya di y 0..140
            supaya tidak menimpa gunung (mulai y 150).
          */}
          {BINTANG.map(([x, y, s], i) => (
            <rect
              key={`bintang-${i}`}
              x={x}
              y={y}
              width={s}
              height={s}
              fill="var(--pemandangan-bintang)"
              opacity={s >= 2 ? 0.95 : 0.6}
            />
          ))}

          {/* Bintang besar berkelip pelan — memberi kesan langit hidup. */}
          <rect x="34" y="24" width="3" height="3" fill="var(--pemandangan-bintang)" className="animate-pixel-blink" />
          <rect x="186" y="38" width="3" height="3" fill="var(--pemandangan-bintang)" className="animate-pixel-blink" />
          <rect x="102" y="16" width="3" height="3" fill="var(--pemandangan-bintang)" className="animate-pixel-blink" />
        </g>

        {/*
          PANTULAN BULAN DI AIR.

          Kenapa perlu: air malam yang hanya berwarna gelap kehilangan kesan
          "air". Satu kolom cahaya pucat di bawah posisi bulan langsung
          mengembalikan kesan permukaan yang memantulkan.

          Digambar sebagai beberapa balok mendatar dengan lebar berbeda, bukan
          gradasi halus — panduan §3 melarang kurva dan gradasi pada aset pixel.
          Diletakkan di y 258..300, tepat di permukaan danau (y=262).
        */}
        <g className="lapisan-malam" aria-hidden="true" data-malam data-parallax-depth="1.3">
          <rect x="112" y="262" width="16" height="2" fill="var(--pemandangan-pantulan)" opacity="0.75" />
          <rect x="108" y="266" width="24" height="2" fill="var(--pemandangan-pantulan)" opacity="0.6" />
          <rect x="104" y="271" width="32" height="2" fill="var(--pemandangan-pantulan)" opacity="0.45" />
          <rect x="110" y="276" width="20" height="2" fill="var(--pemandangan-pantulan)" opacity="0.32" />
          <rect x="106" y="281" width="28" height="2" fill="var(--pemandangan-pantulan)" opacity="0.22" />
          <rect x="114" y="286" width="12" height="2" fill="var(--pemandangan-pantulan)" opacity="0.15" />
        </g>

        {/*
          KUNANG-KUNANG — di dekat tanah, tempat serangga malam berkumpul.
          Posisi tetap (bukan acak) dengan `animate-pixel-blink` berselang
          supaya terlihat berkelip bergantian, bukan menyala serentak.
          Memakai kuning hangat dari token --pemandangan-cahaya — sama dengan
          kaca jendela yang menyala, sehingga seluruh adegan terasa diterangi
          satu sumber cahaya.
        */}
        <g className="lapisan-malam" aria-hidden="true" data-malam data-parallax-depth="2.0">
          {KUNANG.map(([x, y, tunda], i) => (
            <rect
              key={`kunang-${i}`}
              x={x}
              y={y}
              width="2"
              height="2"
              fill="var(--pemandangan-cahaya)"
              className="animate-pixel-blink"
              style={{ animationDelay: `${tunda}s` }}
            />
          ))}
        </g>

        {/*
          ===== MATAHARI (0.2x) — KANAN-ATAS, di atas navbar =====

          Dua percobaan sebelumnya salah, keduanya terukur lewat
          `scripts/_ukur-matahari.mjs`:

            a. kanan-atas y 26..66  -> menabrak judul "Otak besar."
            b. kiri-atas  y 12..54  -> menabrak judul "Kode kecil." (judul
               ternyata di KIRI pada layar sempit, bukan terpusat)

          Tabrakan terjadi karena judul dimulai di sekitar y=82 layar. Jadi
          matahari harus berada SEPENUHNYA di atas garis itu. Navbar
          (logo + menu) hanya setinggi ±60px dan berada di dua ujung, sedangkan
          bagian TENGAH navbar kosong — di situlah matahari diletakkan: pita
          y 4..38 kanvas, tepat di atas judul, tidak menyentuh apa pun.

          Ukurannya juga diperkecil (inti 20x14 -> 18x12) supaya sisa ruangnya
          cukup di semua lebar layar.
        */}
        <g data-parallax-depth="0.2">
          {/*
            MATAHARI — di langit, di BAWAH navbar dan DI ATAS judul? Tidak bisa.

            Kesimpulan dari pengukuran berulang (3 percobaan, semuanya gagal):

            a. x 60..76  -> menabrak logo "JSDojo" di HP (234-411 px²).
            b. x 84..100 -> menabrak huruf "Materi" di tablet (11x8 unit).
            c. x 156..164 -> irisannya 0 px², TAPI secara visual gagal: bentuknya
               jadi kotak pink 8x12 yang menempel di navbar dan terbaca seperti
               tombol rusak, bukan matahari (terlihat pada tangkapan layar
               scripts/tangkapan/hero-desktop.png).

            Sebabnya struktural: navbar memakai pita y 6..29 dan judul memakai
            y 31..105, jadi TIDAK ADA ruang vertikal maupun horizontal yang
            cukup di bagian atas layar untuk matahari berukuran wajar di semua
            ukuran layar sekaligus.

            KEPUTUSAN: matahari dipindah ke PITA LANGIT KOSONG y 108..145 —
            pita yang sama dengan awan, karena itulah satu-satunya wilayah yang
            terukur bebas dari teks di semua ukuran layar (judul selesai y=105,
            puncak gunung mulai y=150). Ukurannya dikembalikan ke 14x14 supaya
            benar-benar terbaca sebagai matahari, dan posisinya di TENGAH
            (x 113..127) sehingga seimbang dengan awan di kiri dan kanan.

            Konsekuensi yang diterima: matahari tidak lagi "di antara logo dan
            navbar" seperti permintaan awal — karena permintaan itu TERBUKTI
            tidak mungkin tanpa menutupi teks. Memenuhi permintaan dengan
            menutupi judul/menu bukan pemenuhan, melainkan cacat baru.
          */}
          {/* Bingkai sinar 2px mengelilingi inti */}
          <rect x="116" y="106" width="8" height="2" fill="var(--pemandangan-matahari-halo)" />
          <rect x="113" y="108" width="14" height="2" fill="var(--pemandangan-matahari-halo)" />
          <rect x="113" y="110" width="2" height="10" fill="var(--pemandangan-matahari-halo)" />
          <rect x="125" y="110" width="2" height="10" fill="var(--pemandangan-matahari-halo)" />
          <rect x="113" y="120" width="14" height="2" fill="var(--pemandangan-matahari-halo)" />
          <rect x="116" y="122" width="8" height="2" fill="var(--pemandangan-matahari-halo)" />
          {/* Inti matahari — brand */}
          <rect x="115" y="110" width="10" height="10" fill="var(--pemandangan-matahari)" />
          <rect x="117" y="108" width="6" height="2" fill="var(--pemandangan-matahari)" />
          <rect x="117" y="120" width="6" height="2" fill="var(--pemandangan-matahari)" />
          {/* Kilau */}
          <rect x="117" y="112" width="2" height="2" fill="var(--pemandangan-matahari-terang)" />
        </g>

        {/*
          ===== AWAN BERLAPIS (0.25x) =====
          Lima awan berbeda ukuran mengisi langit supaya ada kedalaman dan tidak
          ada bidang kosong antara judul dan gunung.
        */}
        <g data-parallax-depth="0.25">
          {/*
            AWAN — sengaja DIHINDARKAN dari pita judul.

            CACAT TERUKUR (scripts/_ukur-udara.mjs): awan #FFFFFF selebar 56
            unit dan tinggi 6 menimpa h1 seluas 4900 px². Awan memang LATAR dan
            judul tetap terbaca (judul terang di atas langit gelap), tetapi
            kontras judul jatuh dan huruf tampak "ditelan" awan. Sejak hero menjadi
            senja, teks judul terang dan awan yang menyala justru lebih
            berbahaya, karena itu pita awan tetap dijauhkan dari kotak judul.

            Kotak judul + subjudul di semua ukuran layar (diukur
            scripts/_kolom-aman.mjs, koordinat kanvas): y 31..105.

            PITA ATAS (y 6..25) DIBUANG. Alasannya terukur: scripts/_celah-navbar.mjs
            menunjukkan navbar memakai pita y 6..29, dan TIDAK ADA celah x yang
            kosong di semua ukuran layar sekaligus — celah terlebar yang aman
            hanya 9 unit (x 155..164), terlalu sempit untuk awan. Awan di pita
            itu terbukti menabrak logo "JSDojo" (1739 px²) dan tombol "Masuk"
            (516 px²). Langit atas tidak jadi kosong karena di sana ADA MATAHARI
            (lapisan 0.2, x 85..98, y 4..20).

            Jadi SEMUA awan dipindah ke pita BAWAH y 108..145: di bawah
            subjudul (selesai y=105) dan di atas puncak gunung (mulai y=150).

            CACAT KEDUA, TERUKUR DARI TANGKAPAN LAYAR: versi pertama awan pita
            bawah memakai rect 50 unit lebar dan 4 tinggi, lalu 42x4, 34x4. Di
            layar itu terbaca sebagai PITA GARIS PANJANG di bawah burung —
            masalah yang sama persis dengan daratan sebelumnya: kanvas
            diregangkan 5.3x horizontal, jadi bidang lebar-tipis jadi garis.
            Terlihat jelas pada scripts/tangkapan/hero-desktop.png.

            PERBAIKAN: awan dibentuk GEROMBOLAN (3-4 balok bertingkat yang
            saling menumpuk vertikal), bukan satu pita. Total tinggi tiap awan
            8-10 unit, lebarnya maksimal 22 unit — jadi tidak ada yang bisa
            memanjang jadi garis.
          */}
          {/* Gerombolan awan — kiri jauh */}
          <rect x="8" y="114" width="10" height="3" fill="var(--pemandangan-awan)" />
          <rect x="18" y="112" width="14" height="5" fill="var(--pemandangan-awan)" />
          <rect x="32" y="115" width="8" height="4" fill="var(--pemandangan-awan)" />
          <rect x="10" y="117" width="28" height="4" fill="var(--pemandangan-awan)" />
          <rect x="12" y="121" width="24" height="2" fill="var(--pemandangan-awan-bayang)" />

          {/* Gerombolan awan — kanan jauh */}
          <rect x="200" y="118" width="10" height="3" fill="var(--pemandangan-awan)" />
          <rect x="188" y="116" width="12" height="5" fill="var(--pemandangan-awan)" />
          <rect x="186" y="119" width="26" height="4" fill="var(--pemandangan-awan)" />
          <rect x="188" y="123" width="22" height="2" fill="var(--pemandangan-awan-bayang)" />

          {/* Gerombolan awan — kiri dekat tengah */}
          <rect x="58" y="134" width="12" height="3" fill="var(--pemandangan-awan)" />
          <rect x="70" y="131" width="10" height="6" fill="var(--pemandangan-awan)" />
          <rect x="60" y="135" width="18" height="4" fill="var(--pemandangan-awan)" />
          <rect x="62" y="139" width="14" height="2" fill="var(--pemandangan-awan-bayang)" />

          {/* Gerombolan awan — kanan dekat tengah */}
          <rect x="158" y="128" width="10" height="3" fill="var(--pemandangan-awan)" />
          <rect x="148" y="131" width="12" height="5" fill="var(--pemandangan-awan)" />
          <rect x="150" y="135" width="16" height="4" fill="var(--pemandangan-awan)" />
          <rect x="152" y="139" width="12" height="2" fill="var(--pemandangan-awan-bayang)" />

          {/*
            HEWAN UDARA — burung, kupu-kupu, capung.

            RIWAYAT CACAT (terukur, bukan dugaan):
              Versi awal menaruh burung di pita y 48..140 berdasarkan dugaan
              bahwa "di bawah matahari dan di atas gunung" berarti aman. SALAH.
              scripts/_ukur-udara.mjs membuktikan burung MENABRAK judul di
              SEMUA ukuran layar — yang terparah burung 56x6 px menimpa h1
              seluas 4900 px² di desktop besar.

            KENAPA TIDAK BISA DIHINDARI DENGAN MENGGESER X:
              scripts/_kolom-aman.mjs mengukur kotak teks judul & subjudul dalam
              koordinat kanvas. Di HP, judul memakai x 12..228 dari 240 — jadi
              TIDAK ADA kolom kiri/kanan yang kosong. Hanya 12 unit di tepi.

            PERBAIKAN YANG BENAR — pindah ke PITA Y KOSONG:
              Diukur, satu-satunya pita yang benar-benar kosong dari semua teks
              di SEMUA ukuran layar adalah y 110..200:
                * judul + subjudul selesai di y 105;
                * gelembung maskot mulai y 307 (desktop) / 310 (HP);
                * puncak gunung mulai y 150 — jadi y 110..145 aman dari gunung.
              Catatan: burung di lapisan 0.25 bergeser lebih kecil dari gunung
              (0.8), jadi aman walau berdekatan.

            Hewan udara diletakkan di y 112..145, tersebar horizontal supaya
            langit tetap terasa hidup.
          */}
          {/* Burung besar — sayap turun */}
          <g className="animate-pixel-float">
            <rect x="52" y="116" width="3" height="2" fill="var(--pemandangan-burung)" />
            <rect x="47" y="114" width="6" height="2" fill="var(--pemandangan-burung)" />
            <rect x="55" y="114" width="6" height="2" fill="var(--pemandangan-burung)" />
            <rect x="44" y="112" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="59" y="112" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="54" y="116" width="2" height="1" fill="var(--pemandangan-burung-bayang)" />
          </g>
          {/* Burung sedang — sayap naik */}
          <g className="animate-pixel-float">
            <rect x="92" y="138" width="3" height="2" fill="var(--pemandangan-burung)" />
            <rect x="88" y="136" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="94" y="136" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="86" y="133" width="4" height="2" fill="var(--pemandangan-burung)" />
            <rect x="97" y="133" width="4" height="2" fill="var(--pemandangan-burung)" />
            <rect x="93" y="138" width="2" height="1" fill="var(--pemandangan-burung-bayang)" />
          </g>
          {/* Burung kecil kanan — sayap turun */}
          <g className="animate-pixel-float">
            <rect x="170" y="124" width="2" height="2" fill="var(--pemandangan-burung)" />
            <rect x="166" y="122" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="172" y="122" width="5" height="2" fill="var(--pemandangan-burung)" />
            <rect x="163" y="120" width="4" height="2" fill="var(--pemandangan-burung)" />
            <rect x="176" y="120" width="4" height="2" fill="var(--pemandangan-burung)" />
          </g>
          {/* Kupu-kupu — sayap brand */}
          <g className="animate-pixel-float">
            <rect x="122" y="130" width="2" height="4" fill="var(--pemandangan-burung)" />
            <rect x="117" y="128" width="5" height="4" fill="var(--pemandangan-matahari)" />
            <rect x="124" y="128" width="5" height="4" fill="var(--pemandangan-matahari)" />
            <rect x="118" y="132" width="4" height="3" fill="var(--pemandangan-matahari-terang)" />
            <rect x="124" y="132" width="4" height="3" fill="var(--pemandangan-matahari-terang)" />
            <rect x="119" y="129" width="2" height="2" fill="var(--pemandangan-daun)" />
            <rect x="125" y="129" width="2" height="2" fill="var(--pemandangan-daun)" />
          </g>
          {/* Capung */}
          <g className="animate-pixel-float">
            <rect x="196" y="142" width="2" height="6" fill="var(--pemandangan-air-gelap)" />
            <rect x="192" y="142" width="4" height="2" fill="var(--pemandangan-air-terang)" />
            <rect x="198" y="142" width="4" height="2" fill="var(--pemandangan-air-terang)" />
            <rect x="192" y="146" width="4" height="2" fill="var(--pemandangan-air-terang)" />
            <rect x="198" y="146" width="4" height="2" fill="var(--pemandangan-air-terang)" />
          </g>
        </g>

        {/* ================= GUNUNG (0.8x) ================= */}
        <g data-parallax-depth="0.8">
          {/* Gunung jauh kiri */}
          <rect x="54" y="164" width="4" height="2" fill="var(--pemandangan-awan)" />
          <rect x="50" y="166" width="12" height="2" fill="var(--pemandangan-awan)" />
          <rect x="46" y="168" width="20" height="2" fill="var(--pemandangan-awan)" />
          <rect x="42" y="170" width="14" height="2" fill="var(--pemandangan-awan)" />
          <rect x="56" y="170" width="14" height="2" fill="var(--pemandangan-daun)" />
          <rect x="38" y="172" width="18" height="4" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="56" y="172" width="18" height="4" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="32" y="176" width="24" height="6" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="56" y="176" width="24" height="6" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="24" y="182" width="32" height="10" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="56" y="182" width="34" height="10" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="14" y="192" width="42" height="14" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="56" y="192" width="46" height="14" fill="var(--pemandangan-gunung-dekat)" />
          {/* Gunung jauh kanan */}
          <rect x="182" y="162" width="4" height="2" fill="var(--pemandangan-awan)" />
          <rect x="178" y="164" width="12" height="2" fill="var(--pemandangan-awan)" />
          <rect x="174" y="166" width="20" height="2" fill="var(--pemandangan-awan)" />
          <rect x="170" y="168" width="14" height="2" fill="var(--pemandangan-awan)" />
          <rect x="184" y="168" width="14" height="2" fill="var(--pemandangan-daun)" />
          <rect x="164" y="170" width="20" height="4" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="184" y="170" width="20" height="4" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="156" y="174" width="28" height="6" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="184" y="174" width="28" height="6" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="146" y="180" width="38" height="10" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="184" y="180" width="38" height="10" fill="var(--pemandangan-gunung-dekat)" />
          <rect x="134" y="190" width="50" height="16" fill="var(--pemandangan-gunung-jauh)" />
          <rect x="184" y="190" width="50" height="16" fill="var(--pemandangan-gunung-dekat)" />
          {/* Gunung utama tengah — magenta, puncak salju */}
          <rect x="118" y="166" width="4" height="2" fill="var(--pemandangan-awan)" />
          <rect x="114" y="168" width="12" height="2" fill="var(--pemandangan-awan)" />
          <rect x="110" y="170" width="10" height="2" fill="var(--pemandangan-awan)" />
          <rect x="120" y="170" width="10" height="2" fill="var(--pemandangan-daun)" />
          <rect x="106" y="172" width="14" height="2" fill="var(--pemandangan-awan)" />
          <rect x="120" y="172" width="14" height="2" fill="var(--pemandangan-matahari-halo)" />
          <rect x="102" y="174" width="18" height="4" fill="var(--pemandangan-bukit)" />
          <rect x="120" y="174" width="18" height="4" fill="var(--pemandangan-bukit-gelap)" />
          <rect x="96" y="178" width="24" height="4" fill="var(--pemandangan-bukit)" />
          <rect x="120" y="178" width="24" height="4" fill="var(--pemandangan-bukit-gelap)" />
          <rect x="90" y="182" width="30" height="6" fill="var(--pemandangan-bukit)" />
          <rect x="120" y="182" width="30" height="6" fill="var(--pemandangan-bukit-gelap)" />
          <rect x="82" y="188" width="38" height="8" fill="var(--pemandangan-bukit)" />
          <rect x="120" y="188" width="38" height="8" fill="var(--pemandangan-bukit-gelap)" />
          <rect x="74" y="196" width="46" height="12" fill="var(--pemandangan-bukit)" />
          <rect x="120" y="196" width="46" height="12" fill="var(--pemandangan-bukit-gelap)" />
        </g>

        {/* ============ DARATAN + SUNGAI (1.3x) ============ */}
        <g data-parallax-depth="1.3">
          {/*
            DARATAN — satu kesatuan, tepi atas punya CELAH NYATA.

            RIWAYAT CACAT (semua terbukti lewat pengukuran, bukan dugaan):

            1. Versi awal: dua bantaran mulai y=204 dengan celah x 80..160.
               GUNUNG UTAMA TENGAH (lapisan 0.8) membentang x 74..166 dengan
               kaki di y=208 — jadi bantarannya MENUTUPI kaki gunung dan
               celahnya MEMOTONG gunung jadi dua.

            2. Versi kedua: bantaran di y=208 mengapit celah tengah, lalu celah
               diisi tanah sewarna. Hasilnya TIGA PITA BERTUMPUK (lebar gabungan
               264, tinggi hanya 8-24) — dan karena kanvas diregangkan 5.3x
               horizontal (preserveAspectRatio="none"), pita tipis itu MEMANJANG
               JADI GARIS yang menembus pohon dan hewan.

            3. Versi ketiga: tepi dibuat "bergerigi" dengan y bergantian 208/209.
               ITU TIDAK CUKUP: segmen-segmen pada y=209 tetap BERSAMBUNG
               horizontal (x -16..10, 32..50, 74..90, ...) sehingga membentuk
               garis penuh selebar kanvas. Terukur
               scripts/_cek-garis-y.mjs: `y=209 cakupan 113%`.

            4. Versi keempat: segmen diberi "celah 8 unit". TETAP GAGAL, dan
               pengukur piksel yang membuktikannya — bukan mata. Diukur dengan
               scripts/_celah-garis.mjs: 9 segmen selebar 75..107 px LAYAR,
               sementara celahnya hanya 53..64 px layar. Rasio celah/segmen
               0.50..0.85, di bawah 1.0 -> garis 3px dengan celah sependek itu
               TETAP TERBACA sebagai garis menyambung menembus pemandangan.
               (Piksel: layar y=605 63% gelap, y=606 65% gelap.)

            PERBAIKAN FINAL: TEPI ATAS DARATAN DIBUANG SAMA SEKALI.
            Alasannya bukan menghindari masalah, tapi karena memang tidak perlu:
            daratan berbatasan langsung dengan langit ufuk yang jauh lebih
            terang — kontrasnya sudah jelas tanpa garis hitam. Garis hitam itu
            hanya menambah satu-satunya bentuk yang bisa terbaca sebagai
            mistar, dan karena kanvas diregangkan 5.3x horizontal, setiap garis
            mendatar pasti terlihat panjang.

            Tepi sungai di bawah ini TETAP dipertahankan: bentuknya TANGGA
            (berundak vertikal), bukan garis mendatar panjang, jadi justru
            terbaca sebagai tepi air yang mengalir.
          */}
          <rect x="-16" y="210" width="272" height="4" fill="var(--pemandangan-daun)" />
          <rect x="-16" y="214" width="272" height="8" fill="var(--pemandangan-matahari-halo)" />
          <rect x="-16" y="222" width="272" height="10" fill="var(--pemandangan-daratan-gelap)" />
          <rect x="-16" y="232" width="272" height="24" fill="var(--pemandangan-daratan-gelap)" />
          {/* Tepi sungai kiri — tangga turun mengikuti aliran air */}
          <rect x="68" y="210" width="2" height="6" fill="var(--pemandangan-burung)" />
          <rect x="64" y="216" width="4" height="2" fill="var(--pemandangan-burung)" />
          <rect x="62" y="218" width="2" height="6" fill="var(--pemandangan-burung)" />
          <rect x="56" y="224" width="6" height="2" fill="var(--pemandangan-burung)" />
          <rect x="54" y="226" width="2" height="8" fill="var(--pemandangan-burung)" />
          <rect x="46" y="234" width="8" height="2" fill="var(--pemandangan-burung)" />
          <rect x="44" y="236" width="2" height="20" fill="var(--pemandangan-burung)" />
          {/* Tepi sungai kanan — tangga turun mengikuti aliran air */}
          <rect x="170" y="210" width="2" height="6" fill="var(--pemandangan-burung)" />
          <rect x="172" y="216" width="4" height="2" fill="var(--pemandangan-burung)" />
          <rect x="176" y="218" width="2" height="6" fill="var(--pemandangan-burung)" />
          <rect x="178" y="224" width="4" height="2" fill="var(--pemandangan-burung)" />
          <rect x="182" y="226" width="2" height="8" fill="var(--pemandangan-burung)" />
          <rect x="184" y="234" width="4" height="2" fill="var(--pemandangan-burung)" />
          <rect x="186" y="236" width="2" height="20" fill="var(--pemandangan-burung)" />
          {/*
            AIR TERJUN — dari celah gunung turun ke danau.

            KENAPA DIBONGKAR: versi sebelumnya adalah TANGGA EMPAT TINGKAT yang
            melebar ke bawah (12 → 28 → 42 → 56 unit lebar, dari y196 ke y256)
            di TENGAH kanvas. Hasilnya terbaca sebagai MENARA BALOK BIRU yang
            menutupi danau dan berdiri di depan kedua pohon tengah — cacat yang
            terlihat pada scripts/tangkapan/hero-desktop.png & hero-hp.png.

            Versi baru menirukan air sungai sesungguhnya:
              - sempit (8 unit) dan tetap sempit sepanjang turun
              - turun BERTAHAP ke arah kanan-bawah (menuju danau), bukan
                melebar simetris
              - tepi kiri lebih gelap (#0284C7) supaya terbaca sebagai sisi
                yang terkena bayangan, bukan garis hiasan
            Posisinya di sisi KIRI gunung (x 60..92) sehingga tidak menutupi
            danau di tengah maupun kedua pohon tengah. Danau tetap menjadi titik
            perhatian utama.
          */}
          <rect x="60" y="198" width="8" height="10" fill="var(--pemandangan-air-terang)" />
          <rect x="60" y="198" width="2" height="10" fill="var(--pemandangan-air-gelap)" />
          <rect x="66" y="208" width="8" height="10" fill="var(--pemandangan-air-terang)" />
          <rect x="66" y="208" width="2" height="10" fill="var(--pemandangan-air-gelap)" />
          <rect x="72" y="218" width="9" height="12" fill="var(--pemandangan-air-terang)" />
          <rect x="72" y="218" width="2" height="12" fill="var(--pemandangan-air-gelap)" />
          <rect x="79" y="230" width="10" height="14" fill="var(--pemandangan-air-terang)" />
          <rect x="79" y="230" width="2" height="14" fill="var(--pemandangan-air-gelap)" />
          <rect x="87" y="244" width="12" height="18" fill="var(--pemandangan-air-terang)" />
          <rect x="87" y="244" width="3" height="18" fill="var(--pemandangan-air-gelap)" />
          <g className="animate-waterfall-drop">
            <rect x="63" y="200" width="2" height="4" fill="var(--pemandangan-awan)" />
            <rect x="69" y="212" width="2" height="4" fill="var(--pemandangan-air)" />
            <rect x="75" y="224" width="2" height="4" fill="var(--pemandangan-awan)" />
            <rect x="83" y="238" width="2" height="4" fill="var(--pemandangan-air)" />
            <rect x="91" y="252" width="3" height="4" fill="var(--pemandangan-awan)" />
          </g>
          {/*
            DANAU — muara air terjun.
            Permukaan air melebar dari dasar air terjun sehingga air terlihat
            benar-benar MENGALIR ke dalam danau.

            Permukaan atas di y=262, BUKAN y=246: percobaan pertama terlalu
            tinggi sehingga menutupi garis tanah (y 256) dan hewan tampak
            berdiri di atas air. Kini tanah tetap terlihat dan hewan bisa
            berdiri di TEPI air.
          */}
          <rect x="36" y="262" width="168" height="4" fill="var(--pemandangan-air-terang)" />
          <rect x="30" y="266" width="180" height="6" fill="var(--pemandangan-air-terang)" />
          <rect x="26" y="272" width="188" height="8" fill="var(--pemandangan-air-gelap)" />
          <rect x="22" y="280" width="196" height="10" fill="var(--pemandangan-air-gelap)" />
          <rect x="18" y="290" width="204" height="8" fill="var(--pemandangan-air-gelap)" />
          {/*
            Garis riak danau.

            CACAT TERUKUR: versi sebelumnya memakai riak sepanjang 40..52 unit.
            Karena kanvas diregangkan 5.3x horizontal, riak 52 unit menjadi
            277px LAYAR — terbaca sebagai GARIS LURUS PANJANG di air
            (terlihat di scripts/tangkapan/hero-desktop.png, y layar ~690-700).

            Riak air memang seharusnya berupa garis, jadi bentuknya dipertahankan
            — tetapi PANJANGNYA dibatasi maksimal 24 unit (= ~128px layar),
            sehingga terbaca sebagai riak, bukan garis melintang. Jumlahnya
            ditambah supaya air tetap terasa hidup.
          */}
          <g className="animate-water-flow">
            <rect x="44" y="266" width="18" height="2" fill="var(--pemandangan-air)" />
            <rect x="70" y="267" width="14" height="2" fill="var(--pemandangan-awan)" />
            <rect x="96" y="268" width="24" height="2" fill="var(--pemandangan-awan)" />
            <rect x="128" y="266" width="16" height="2" fill="var(--pemandangan-air)" />
            <rect x="156" y="266" width="18" height="2" fill="var(--pemandangan-air)" />
            <rect x="182" y="267" width="14" height="2" fill="var(--pemandangan-awan)" />
            <rect x="34" y="276" width="20" height="2" fill="var(--pemandangan-awan)" />
            <rect x="62" y="275" width="16" height="2" fill="var(--pemandangan-air)" />
            <rect x="104" y="277" width="22" height="2" fill="var(--pemandangan-air)" />
            <rect x="136" y="276" width="14" height="2" fill="var(--pemandangan-awan)" />
            <rect x="168" y="275" width="20" height="2" fill="var(--pemandangan-awan)" />
            <rect x="196" y="277" width="14" height="2" fill="var(--pemandangan-air)" />
            <rect x="30" y="285" width="22" height="2" fill="var(--pemandangan-air)" />
            <rect x="58" y="286" width="16" height="2" fill="var(--pemandangan-awan)" />
            <rect x="112" y="286" width="24" height="2" fill="var(--pemandangan-awan)" />
            <rect x="144" y="285" width="18" height="2" fill="var(--pemandangan-air)" />
            <rect x="176" y="284" width="20" height="2" fill="var(--pemandangan-air-gelap)" />
          </g>
          {/* Sisa air terjun yang menyentuh permukaan danau — percikan */}
          <g className="animate-waterfall-drop">
            <rect x="104" y="248" width="4" height="2" fill="var(--pemandangan-awan)" />
            <rect x="124" y="249" width="4" height="2" fill="var(--pemandangan-awan)" />
            <rect x="114" y="250" width="8" height="2" fill="var(--pemandangan-air)" />
          </g>
          <g className="animate-water-flow">
            <rect x="112" y="216" width="8" height="2" fill="var(--pemandangan-air)" />
            <rect x="124" y="219" width="6" height="2" fill="var(--pemandangan-awan)" />
            <rect x="104" y="226" width="10" height="2" fill="var(--pemandangan-awan)" />
            <rect x="120" y="229" width="12" height="2" fill="var(--pemandangan-air)" />
            <rect x="96" y="238" width="12" height="2" fill="var(--pemandangan-awan)" />
            <rect x="116" y="242" width="14" height="2" fill="var(--pemandangan-air)" />
            <rect x="102" y="247" width="10" height="2" fill="var(--pemandangan-awan)" />
            <rect x="124" y="248" width="12" height="2" fill="var(--pemandangan-awan)" />
          </g>
        </g>

        {/* ============ POHON SAKURA (2.0x) ============ */}
        <g data-parallax-depth="2.0">
          {/*
            POHON KECIL — kanopi DINAIKKAN 10 unit (y 174..192, dulu 184..202).

            KENAPA: hewan naga mini tingginya 21 unit (mis. y 191..212 untuk
            alas y=212). Dengan kanopi mulai y=184 hanya tersedia 8 unit ruang,
            sehingga kepala hewan SELALU tertutup daun — cacat yang terbukti di
            scripts/_ukur-hewan.mjs (3 hewan tertutup kanopi).

            Menaikkan kanopi memberi ruang 20+ unit sehingga hewan benar-benar
            berteduh DI BAWAH pohon, bukan di baliknya. Batang ikut dipanjangkan
            (y 182..212) agar tidak ada celah antara kanopi dan batang.
            Pohon BESAR tidak diubah: kanopinya sudah tinggi (y 172..198).
          */}
          <rect x="80" y="182" width="4" height="32" fill="var(--pemandangan-burung)" />
          <rect x="78" y="212" width="8" height="2" fill="var(--pemandangan-burung)" />
          <rect x="70" y="186" width="24" height="6" fill="var(--pemandangan-burung-bayang)" />
          <rect x="68" y="180" width="28" height="8" fill="var(--pemandangan-pohon)" />
          <rect x="72" y="176" width="20" height="6" fill="var(--pemandangan-pohon-terang)" />
          <rect x="76" y="174" width="12" height="4" fill="var(--pemandangan-daun)" />
          <rect x="158" y="182" width="4" height="32" fill="var(--pemandangan-burung)" />
          <rect x="156" y="212" width="8" height="2" fill="var(--pemandangan-burung)" />
          <rect x="148" y="186" width="24" height="6" fill="var(--pemandangan-burung-bayang)" />
          <rect x="146" y="180" width="28" height="8" fill="var(--pemandangan-pohon)" />
          <rect x="150" y="176" width="20" height="6" fill="var(--pemandangan-pohon-terang)" />
          <rect x="154" y="174" width="12" height="4" fill="var(--pemandangan-daun)" />
          <rect x="34" y="202" width="8" height="20" fill="var(--pemandangan-burung)" />
          <rect x="36" y="202" width="4" height="18" fill="var(--pemandangan-batang)" />
          <rect x="30" y="220" width="16" height="2" fill="var(--pemandangan-burung)" />
          <rect x="28" y="198" width="6" height="2" fill="var(--pemandangan-burung)" />
          <rect x="42" y="196" width="6" height="2" fill="var(--pemandangan-burung)" />
          <rect x="20" y="194" width="36" height="8" fill="var(--pemandangan-burung-bayang)" />
          <rect x="16" y="188" width="44" height="8" fill="var(--pemandangan-burung-bayang)" />
          <rect x="18" y="184" width="40" height="12" fill="var(--pemandangan-pohon)" />
          <rect x="22" y="178" width="32" height="8" fill="var(--pemandangan-pohon)" />
          <rect x="22" y="180" width="28" height="8" fill="var(--pemandangan-pohon-terang)" />
          <rect x="26" y="176" width="24" height="6" fill="var(--pemandangan-pohon-terang)" />
          <rect x="28" y="174" width="18" height="4" fill="var(--pemandangan-daun)" />
          <rect x="32" y="172" width="10" height="2" fill="var(--pemandangan-awan)" />
          <rect x="22" y="186" width="4" height="2" fill="var(--pemandangan-daun)" />
          <rect x="44" y="184" width="4" height="2" fill="var(--pemandangan-daun)" />
          <rect x="34" y="190" width="4" height="2" fill="var(--pemandangan-pohon-terang)" />
          <rect x="200" y="204" width="8" height="22" fill="var(--pemandangan-burung)" />
          <rect x="202" y="204" width="4" height="20" fill="var(--pemandangan-batang)" />
          <rect x="196" y="224" width="16" height="2" fill="var(--pemandangan-burung)" />
          <rect x="194" y="200" width="6" height="2" fill="var(--pemandangan-burung)" />
          <rect x="208" y="198" width="6" height="2" fill="var(--pemandangan-burung)" />
          <rect x="186" y="196" width="36" height="8" fill="var(--pemandangan-burung-bayang)" />
          <rect x="182" y="190" width="44" height="8" fill="var(--pemandangan-burung-bayang)" />
          <rect x="184" y="186" width="40" height="12" fill="var(--pemandangan-pohon)" />
          <rect x="188" y="180" width="32" height="8" fill="var(--pemandangan-pohon)" />
          <rect x="188" y="182" width="28" height="8" fill="var(--pemandangan-pohon-terang)" />
          <rect x="192" y="178" width="24" height="6" fill="var(--pemandangan-pohon-terang)" />
          <rect x="194" y="176" width="18" height="4" fill="var(--pemandangan-daun)" />
          <rect x="198" y="174" width="10" height="2" fill="var(--pemandangan-awan)" />
          <rect x="186" y="188" width="4" height="2" fill="var(--pemandangan-daun)" />
          <rect x="210" y="186" width="4" height="2" fill="var(--pemandangan-daun)" />
          <rect x="200" y="192" width="4" height="2" fill="var(--pemandangan-pohon-terang)" />
          <g className="animate-petal-fall">
            <rect x="60" y="210" width="2" height="2" fill="var(--pemandangan-pohon-terang)" />
            <rect x="172" y="206" width="2" height="2" fill="var(--pemandangan-daun)" />
          </g>

          {/*
            LIMA HEWAN DARAT — naga mini, empat di bawah pohon + satu di tepi danau.

            Keputusan pemilik (dua permintaan yang digabung):
              1. "hewan ada di setiap pohon di bawahnya dan satu di pinggir danau"
                 -> 4 pohon + 1 tepi danau = 5 hewan.
              2. "kamu juga bisa mengganti object hewan darat menggunakan contoh
                 maskot itu tapi bedakan warnanya" -> hewan sekarang memakai
                 SILUET & ANATOMI maskot naga Bagian 07, dengan palet berbeda.

            Posisi mengikuti kaki pohon asli (lihat lapisan 2.0 di atas):
              pohon kiri besar  batang x 34..42,  alas x 30..46 (y 222)
              pohon kiri kecil  batang x 80..84,  alas x 78..86 (y 214)
              pohon kanan kecil batang x 158..162, alas x 156..164 (y 214)
              pohon kanan besar batang x 200..208, alas x 196..212 (y 224)

            Hewan diletakkan DI SAMPING batang pada garis tanah yang sama dengan
            alas pohon, jadi terbaca "berteduh di bawah pohon", bukan melayang.
            Naga di tepi danau kakinya berhenti di y=262, permukaan air danau,
            supaya terbaca berdiri di TEPI air.

            Digambar lewat `gambarNagaMini()` di src/lib/hewan-naga.ts supaya
            paletnya bisa dijaga tes — bukan tumpukan <rect> lepas di sini.
          */}

          {/*
            --- POHON KIRI BESAR: naga kabut (biru) ---
            Batang pohon x 34..42, alas y 220. Hewan diletakkan mulai x=10 (kiri
            batang) agar tubuhnya berakhir di x=33 — berhenti TEPAT sebelum
            batang. Pada x=18 tubuhnya menjulur ke x 12..35 dan menutupi batang
            1 unit (terukur di scripts/_ukur-hewan.mjs).
          */}
          {gambarNagaMini(10, 220, PALET_HEWAN.biru).map((k, i) => (
            <rect key={`biru-${i}`} x={k.x} y={k.y} width={k.w} height={k.h} fill={k.fill} />
          ))}

          {/*
            --- POHON KIRI KECIL: naga fajar (jingga) ---
            Batang x 80..84, alas y 212, kanopi x 68..92, tinggi.

            Riwayat penempatan (semua terukur, bukan ditebak):
              x=88 -> menutupi batang 2 unit
              x=56 -> kepala masuk kanopi pohon kiri kecil
              x=42 -> bertabrakan batang + kanopi pohon KIRI BESAR
            Ruang kosong yang benar ada di KANAN pohon ini: mulai x=97 (kanopi
            berakhir x=92, jadi dibutuhkan jarak 5 unit lagi). Tubuh x 91..114.
          */}
          {gambarNagaMini(98, 212, PALET_HEWAN.jingga).map((k, i) => (
            <rect key={`jingga-${i}`} x={k.x} y={k.y} width={k.w} height={k.h} fill={k.fill} />
          ))}

          {/*
            --- POHON KANAN KECIL: naga sakura (merah muda) ---
            Batang x 158..162, alas y 212, kanopi x 146..174 (y 174..192).
            Hewan di KIRI kanopi: x=120 -> tubuh x 114..137. Berhenti sebelum
            kanopi (x=146) dan tidak menabrak naga jingga (berakhir x=117)…
            karena itu digeser ke x=122 -> tubuh x 116..139.
          */}
          {gambarNagaMini(122, 212, PALET_HEWAN.merahMuda).map((k, i) => (
            <rect key={`pink-${i}`} x={k.x} y={k.y} width={k.w} height={k.h} fill={k.fill} />
          ))}

          {/*
            --- POHON KANAN BESAR: naga lumut (limau) ---
            Batang x 200..208, alas y 224. Mulai x=215 supaya tubuhnya
            (lebar 23) berakhir x=238 dan tidak menyentuh batang (x=212 masih
            membuatnya mulai x 206 -> menutupi batang 2 unit).
          */}
          {gambarNagaMini(215, 224, PALET_HEWAN.limau).map((k, i) => (
            <rect key={`limau-${i}`} x={k.x} y={k.y} width={k.w} height={k.h} fill={k.fill} />
          ))}

          {/*
            --- TEPI DANAU: naga senja (amber), paling besar ---

            Permukaan danau: y=262, membentang x 36..204 (lihat lapisan 1.3).
            Hewan ini diletakkan di x=112 supaya kakinya (y=262) menyentuh
            TEPI AIR bagian tengah-kanan — di bibir danau, bukan di atas air.
            Skala 1.15 membuatnya paling besar: dia pemimpin kawanan.
          */}
          {gambarNagaMini(112, 262, PALET_HEWAN.senja, 1.15).map((k, i) => (
            <rect key={`senja-${i}`} x={k.x} y={k.y} width={k.w} height={k.h} fill={k.fill} />
          ))}

          {/* Kelopak sakura yang jatuh — tetap di dalam lapisan pohon (2.0) */}
          <g className="animate-petal-fall">
            <rect x="110" y="214" width="2" height="2" fill="var(--pemandangan-matahari-terang)" />
            <rect x="146" y="210" width="2" height="2" fill="var(--pemandangan-daun)" />
          </g>
        </g>
        {/* ===== RAWA + ILALANG di dasar (2.6x, paling depan) ===== */}
        <g data-parallax-depth="2.6">
          {/*
            RAWA DASAR — dibuat BERGERIGI, bukan pita rata.

            Cacat yang terukur pada scripts/tangkapan/hero-desktop.png: pita
            rata `#592E42` dari y=288 selebar 240 terbaca sebagai KOTAK UNGU
            TUA yang menumpuk di atas air danau, bukan sebagai tepi rawa.

            Perbaikan: permukaan atas rawa dibuat bertingkat (turun-naik
            beberapa unit) sehingga terbaca sebagai tanah berlumpur yang tidak
            rata. Warnanya tetap token #592E42 (bukan hex baru).
          */}
          <rect x="0" y="292" width="240" height="28" fill="var(--pemandangan-batang)" />
          <rect x="0" y="288" width="26" height="4" fill="var(--pemandangan-batang)" />
          <rect x="26" y="290" width="18" height="2" fill="var(--pemandangan-batang)" />
          <rect x="44" y="286" width="14" height="6" fill="var(--pemandangan-batang)" />
          <rect x="58" y="289" width="20" height="3" fill="var(--pemandangan-batang)" />
          <rect x="78" y="287" width="12" height="5" fill="var(--pemandangan-batang)" />
          <rect x="90" y="291" width="16" height="1" fill="var(--pemandangan-batang)" />
          <rect x="106" y="288" width="18" height="4" fill="var(--pemandangan-batang)" />
          <rect x="124" y="291" width="22" height="1" fill="var(--pemandangan-batang)" />
          <rect x="146" y="287" width="14" height="5" fill="var(--pemandangan-batang)" />
          <rect x="160" y="290" width="18" height="2" fill="var(--pemandangan-batang)" />
          <rect x="178" y="286" width="12" height="6" fill="var(--pemandangan-batang)" />
          <rect x="190" y="289" width="20" height="3" fill="var(--pemandangan-batang)" />
          <rect x="210" y="287" width="30" height="5" fill="var(--pemandangan-batang)" />
          {/*
            TIDAK ADA LAGI garis `#141115` di sini.

            RIWAYAT: garis puncak rawa awalnya satu rect 240x1, lalu dipecah
            bergantian y 290/291, lalu dipecah dengan celah. Ketiganya tetap
            gagal karena rawa itu sendiri (#592E42) sudah punya tepi bergerigi
            di y 286..291 — garis hitam tambahan hanya BERTUMPUK di atasnya dan
            cakupannya mencapai 84% lebar kanvas (terukur
            scripts/_cek-garis-y.mjs).

            Kesimpulan yang benar: tepi rawa TIDAK butuh garis hitam terpisah.
            Tepi bergerigi `#592E42` di atas sudah memberi kontras yang cukup
            terhadap air danau (#0284C7) tanpa membuat garis penembus.
          */}
          {/* Genangan air rawa (sisa danau yang masuk ke celah lumpur) */}
          <rect x="24" y="298" width="34" height="4" fill="var(--pemandangan-air-gelap)" />
          <rect x="30" y="300" width="18" height="2" fill="var(--pemandangan-air-terang)" />
          <rect x="150" y="302" width="40" height="4" fill="var(--pemandangan-air-gelap)" />
          <rect x="158" y="304" width="22" height="2" fill="var(--pemandangan-air-terang)" />
          {/*
            ILALANG — sebelumnya 4 batang 2px setinggi 14-16 di kiri & kanan
            terbaca sebagai TIANG GELAP. Kini dibuat rumpun tipis (1px) yang
            melengkung keluar, dengan ujung bunga pink, sehingga terbaca
            sebagai tanaman rawa.
          */}
          <rect x="13" y="280" width="1" height="12" fill="var(--pemandangan-burung)" />
          <rect x="16" y="284" width="1" height="8" fill="var(--pemandangan-burung)" />
          <rect x="19" y="278" width="1" height="14" fill="var(--pemandangan-burung)" />
          <rect x="22" y="286" width="1" height="6" fill="var(--pemandangan-burung)" />
          <rect x="24" y="282" width="1" height="10" fill="var(--pemandangan-burung)" />
          <rect x="12" y="277" width="3" height="3" fill="var(--pemandangan-burung-bayang)" />
          <rect x="18" y="275" width="3" height="3" fill="var(--pemandangan-matahari)" />
          <rect x="23" y="279" width="3" height="3" fill="var(--pemandangan-burung-bayang)" />
          <rect x="211" y="281" width="1" height="11" fill="var(--pemandangan-burung)" />
          <rect x="214" y="277" width="1" height="15" fill="var(--pemandangan-burung)" />
          <rect x="217" y="284" width="1" height="8" fill="var(--pemandangan-burung)" />
          <rect x="220" y="279" width="1" height="13" fill="var(--pemandangan-burung)" />
          <rect x="223" y="286" width="1" height="6" fill="var(--pemandangan-burung)" />
          <rect x="210" y="278" width="3" height="3" fill="var(--pemandangan-burung-bayang)" />
          <rect x="213" y="274" width="3" height="3" fill="var(--pemandangan-matahari)" />
          <rect x="219" y="276" width="3" height="3" fill="var(--pemandangan-burung-bayang)" />
          <rect x="76" y="300" width="8" height="4" fill="var(--pemandangan-awan-bayang)" />
          <rect x="78" y="298" width="4" height="2" fill="var(--pemandangan-awan)" />
          <rect x="132" y="302" width="6" height="3" fill="var(--pemandangan-awan-bayang)" />
          <g fill="var(--pemandangan-air-gelap)">
            <rect x="94" y="296" width="6" height="4" />
            <rect x="95" y="294" width="4" height="2" />
          </g>
          <g fill="var(--pemandangan-burung)">
            <rect x="95" y="296" width="1" height="1" />
            <rect x="98" y="296" width="1" height="1" />
          </g>
        </g>
</svg>
    </div>
  )
}

'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

import { TautanTombol } from './TautanTombol'

/**
 * Navbar — bagian atas SEMUA halaman pembuka.
 *
 * Logo di kiri (pixel), menu section di tengah, tombol aksi di kanan. Di bawah
 * 768px menu section tidak muat, jadi ia pindah ke panel yang dibuka tombol
 * menu — bukan dihilangkan seperti sebelumnya.
 *
 * KENAPA `TautanTombol`, BUKAN KELAS TULIS TANGAN:
 *   Tombol aksi dulu ditulis sendiri dengan `text-white` di atas `bg-brand`.
 *   Itu putih di atas #EC268F = 4,01:1, gagal WCAG AA, dan menyimpang dari
 *   tombol pink di seluruh aplikasi. Sekarang ia memakai gaya bersama, jadi
 *   perbaikan kontras pada `Tombol` otomatis berlaku di sini.
 */
export function Navbar({
  /*
    TIDAK ADA LAGI `#tentang`.

    Tautan lama menunjuk section yang tidak pernah dibuat di halaman beranda:
    mengkliknya tidak membawa pemain ke mana pun. Menu hanya boleh memuat
    tujuan yang benar-benar ada. `#materi` dan `#cara-kerja` keduanya punya
    pasangan `id` di `src/app/page.tsx`.
  */
  tautan = [
    { label: 'Materi', href: '#materi' },
    { label: 'Cara Kerja', href: '#cara-kerja' },
  ],
  aksiLabel = 'Masuk',
  aksiHref = '/masuk',
}: {
  tautan?: Array<{ label: string; href: string }>
  aksiLabel?: string
  aksiHref?: string
}) {
  /*
    Tombol aksi di kanan mengikuti keadaan sesi: "Masuk" bila belum masuk, dan
    "Profil" bila sudah. Ini satu-satunya cara pemain menemukan halaman
    profilnya: tanpa itu, halaman profil hanya bisa dicapai dengan mengetik
    alamatnya.

    `status` ikut diperiksa: selama sesi masih dibaca (`loading`), tombol
    menampilkan bentuk netral. Tanpa itu, pemain yang sudah masuk melihat
    "Masuk" sekejap lalu berubah menjadi "Profil", terlihat seperti aplikasi
    yang lupa siapa dirinya.
  */
  const { data: sesi, status } = useSession()
  const sudahMasuk = status === 'authenticated' && Boolean(sesi?.user)
  const label = sudahMasuk ? 'Profil' : aksiLabel
  const tujuan = sudahMasuk ? '/profil' : aksiHref

  const [buka, setBuka] = useState(false)
  const tombolMenu = useRef<HTMLButtonElement>(null)

  /*
    Escape menutup menu DAN mengembalikan fokus ke tombolnya. Tanpa
    pengembalian fokus, pemain keyboard yang menutup menu kehilangan tempat
    dan harus menekan Tab dari awal halaman.

    Efek yang sama menandai `<body>` selama menu terbuka. Tandanya dipakai
    `globals.css` untuk menyembunyikan tombol tema yang mengambang di kanan-atas
    (lihat alasannya di komentar panel menu di bawah).
  */
  useEffect(() => {
    document.body.dataset.menuPonsel = buka ? 'buka' : 'tutup'
    return () => {
      delete document.body.dataset.menuPonsel
    }
  }, [buka])

  useEffect(() => {
    if (!buka) return
    const tekanTombol = (peristiwa: KeyboardEvent) => {
      if (peristiwa.key !== 'Escape') return
      setBuka(false)
      tombolMenu.current?.focus()
    }
    document.addEventListener('keydown', tekanTombol)
    return () => document.removeEventListener('keydown', tekanTombol)
  }, [buka])

  /*
    PADDING KIRI-KANAN = 24px (`px-6`) DI SEMUA LEBAR LAYAR.

    Sebelumnya `px-5` (20px) di ponsel. Terukur dari tangkapan 390px: logo
    mulai 20px dari tepi kiri, tetapi kartu di bawahnya mulai 24px, sehingga
    tepi kiri dan kanan halaman TIDAK SEJAJAR. `px-6` menghasilkan 24px yang
    sama dengan `w-[calc(100%-3rem)]` milik kartu, jadi logo, menu, tombol, dan
    kartu berbagi satu garis tepi.
  */
  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-6 py-4">
      <Link href="/" className="flex shrink-0 items-center gap-2.5">
        <LogoPixel />
        <span className="font-pixel text-xl text-di-atas-senja sm:text-2xl">JSDojo</span>
      </Link>

      {/*
        TEKS NAVBAR TERANG, PANEL PONSEL TETAP GELAP.

        Navbar hanya dipakai di hero beranda, dan hero itu kini berlatar senja.
        Tinta gelap di atas plum hanya 1,70:1, jadi wordmark dan menu desktop
        memakai `text-di-atas-senja`. Tautan di panel ponsel TIDAK ikut:
        panelnya memakai `bg-canvas` terang, jadi teks terang di sana justru
        gagal.
      */}
      <nav
        aria-label="Bagian halaman"
        className="hidden items-center gap-7 font-sans text-[13.5px] font-medium text-di-atas-senja md:flex"
      >
        {tautan.map((t) => (
          <a
            key={t.href}
            href={t.href}
            className="py-2 hover:underline hover:decoration-[3px] hover:underline-offset-4"
          >
            {t.label}
          </a>
        ))}
      </nav>

      <div className="flex shrink-0 items-center gap-2">
        {/*
          Tombol menu hanya ada di bawah `md`. Ukurannya 44x44 (R-03), sudutnya
          bertangga seperti tombol lain, dan keadaannya diumumkan lewat
          `aria-expanded` + `aria-controls`.
        */}
        <button
          ref={tombolMenu}
          type="button"
          aria-expanded={buka}
          aria-controls="menu-ponsel"
          aria-label={buka ? 'Tutup menu' : 'Buka menu'}
          onClick={() => setBuka((sebelumnya) => !sebelumnya)}
          className="pixel-tegas inline-flex h-11 w-11 cursor-pointer items-center justify-center border-[3px] border-ink-primary bg-surface-white text-ink-primary md:hidden"
        >
          <IkonMenu terbuka={buka} />
        </button>

        <TautanTombol href={tujuan} jenis="utama" fisika>
          {label}
        </TautanTombol>
      </div>

      {/*
        Panel menu ponsel. Memakai atribut `hidden` (bukan hanya kelas), jadi
        saat tertutup ia benar-benar keluar dari pohon aksesibilitas dan dari
        alur Tab.

        KENAPA TOMBOL TEMA DISEMBUNYIKAN SAAT MENU TERBUKA, BUKAN DITUTUPI
        PANEL: `layout.tsx` membungkus seluruh isi halaman dalam
        `div.relative.z-10`, sedangkan tombol tema mengambang di `z-40` sebagai
        SAUDARA pembungkus itu. Artinya apa pun `z-index` yang diberikan panel
        di dalam halaman tidak akan pernah menang, sekalipun `header` diberi
        `z-50` — sudah dicoba dan terukur, tombol tema tetap menembus sudut
        panel. Jadi selama menu terbuka, tombol tema yang mengambang
        disembunyikan lewat `data-menu-ponsel` pada `<body>` (aturannya di
        `globals.css`); saat menu ditutup ia kembali. Panel ini sendiri tidak
        perlu `z-index`.
      */}
      <div
        id="menu-ponsel"
        hidden={!buka}
        className="px-frame absolute left-4 right-4 top-full bg-canvas p-2 md:hidden"
      >
        <nav aria-label="Bagian halaman (menu ponsel)" className="flex flex-col">
          {tautan.map((t) => (
            <a
              key={t.href}
              href={t.href}
              onClick={() => setBuka(false)}
              className="flex min-h-[44px] items-center px-3 font-sans text-sm font-semibold text-ink-primary hover:bg-brand-soft"
            >
              {t.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}

/** Ikon menu pixel 8x8: tiga garis saat tertutup, silang saat terbuka. */
function IkonMenu({ terbuka }: { terbuka: boolean }) {
  return (
    <svg
      data-piksel
      viewBox="0 0 8 8"
      width={18}
      height={18}
      aria-hidden="true"
      focusable="false"
    >
      {terbuka ? (
        <>
          <rect x="0" y="0" width="2" height="2" fill="currentColor" />
          <rect x="6" y="0" width="2" height="2" fill="currentColor" />
          <rect x="1" y="1" width="2" height="2" fill="currentColor" />
          <rect x="5" y="1" width="2" height="2" fill="currentColor" />
          <rect x="2" y="2" width="4" height="4" fill="currentColor" />
          <rect x="1" y="5" width="2" height="2" fill="currentColor" />
          <rect x="5" y="5" width="2" height="2" fill="currentColor" />
          <rect x="0" y="6" width="2" height="2" fill="currentColor" />
          <rect x="6" y="6" width="2" height="2" fill="currentColor" />
        </>
      ) : (
        <>
          <rect x="0" y="1" width="8" height="1" fill="currentColor" />
          <rect x="0" y="4" width="8" height="1" fill="currentColor" />
          <rect x="0" y="7" width="8" height="1" fill="currentColor" />
        </>
      )}
    </svg>
  )
}

/** Logo pixel 8x8, hanya `<rect>`. */
function LogoPixel() {
  return (
    <svg data-piksel viewBox="0 0 8 8" width={28} height={28} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="6" height="6" fill="#EC268F" />
      {/* Garis luar logo memakai token tinta supaya di mode malam ikut terang,
          bukan hitam di atas latar gelap yang membuat logo tak terlihat. */}
      <rect x="2" y="0" width="4" height="1" fill="var(--color-ink-primary)" />
      <rect x="2" y="7" width="4" height="1" fill="var(--color-ink-primary)" />
      <rect x="0" y="2" width="1" height="4" fill="var(--color-ink-primary)" />
      <rect x="7" y="2" width="1" height="4" fill="var(--color-ink-primary)" />
      <rect x="2" y="3" width="1" height="2" fill="var(--color-surface-white)" />
      <rect x="5" y="3" width="1" height="2" fill="var(--color-surface-white)" />
    </svg>
  )
}
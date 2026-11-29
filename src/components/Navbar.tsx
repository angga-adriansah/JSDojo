'use client'

import { useSession } from 'next-auth/react'
import Link from 'next/link'

/**
 * Navbar hero — bagian 70% UI modern (§1).
 *
 * Logo di kiri (pixel), menu di tengah (`font-sans`), tombol aksi di kanan
 * (`rounded-full`). Menu disembunyikan di layar kecil (§checklist responsif).
 */
export function Navbar({
  tautan = [
    { label: 'Materi', href: '#materi' },
    { label: 'Cara Kerja', href: '#cara-kerja' },
    { label: 'Tentang', href: '#tentang' },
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
    profilnya — tanpa itu, halaman profil hanya bisa dicapai dengan mengetik
    alamatnya.

    `status` ikut diperiksa: selama sesi masih dibaca (`loading`), tombol
    menampilkan bentuk netral. Tanpa itu, pemain yang sudah masuk melihat
    "Masuk" sekejap lalu berubah menjadi "Profil" — terlihat seperti aplikasi
    yang lupa siapa dirinya.
  */
  const { data: sesi, status } = useSession()
  const sudahMasuk = status === 'authenticated' && Boolean(sesi?.user)
  const label = sudahMasuk ? 'Profil' : aksiLabel
  const tujuan = sudahMasuk ? '/profil' : aksiHref

  /*
    PADDING KIRI-KANAN = 24px (`px-6`) DI SEMUA LEBAR LAYAR.

    Sebelumnya `px-5` (20px) di ponsel. Terukur dari tangkapan 390px: logo
    mulai 20px dari tepi kiri, tetapi kartu di bawahnya mulai 24px — tepi kiri
    dan kanan halaman jadi TIDAK SEJAJAR, dan tombol "Masuk" nyaris menyentuh
    tepi kanan layar.

    `px-6` menghasilkan 24px yang sama dengan `w-[calc(100%-3rem)]` milik kartu
    (100% - 48px, dibagi rata 24px kiri dan 24px kanan). Jadi logo, menu,
    tombol, dan kartu berbagi satu garis tepi.
  */
  return (
    <header className="relative z-20 flex items-center justify-between gap-4 px-6 py-4">
      <Link href="/" className="flex items-center gap-2.5 shrink-0">
        <LogoPixel />
        <span className="font-pixel text-xl sm:text-2xl font-bold text-ink-primary tracking-tight">
          JSDojo
        </span>
      </Link>

      <nav className="hidden md:flex items-center gap-7 font-sans text-[13.5px] font-medium text-ink-primary">
        {tautan.map((t) => (
          <a key={t.href} href={t.href} className="hover:text-brand transition-colors duration-75">
            {t.label}
          </a>
        ))}
      </nav>

      {/*
        TOMBOL TEMA TIDAK LAGI DI SINI — ia dipindahkan ke `layout.tsx`.

        KENAPA: tombol tema dulu hanya hidup di navbar, dan navbar hanya
        dirender halaman pembuka. Pemain yang sudah masuk ke halaman level atau
        materi tidak bisa mengganti mode sama sekali — padahal di sanalah ia
        menghabiskan sebagian besar waktunya. Terukur di peramban:
        `[data-tombol-tema]` berjumlah 1 di `/` dan 0 di empat rute lainnya.

        Sekarang `layout.tsx` memasangnya di sudut kiri-bawah untuk SEMUA
        halaman, termasuk beranda. Menyisakannya di sini juga akan menghasilkan
        DUA tombol tema pada satu layar — membingungkan, karena keduanya
        mengubah hal yang sama.
      */}
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href={tujuan}
          className="pixel-tangga bg-brand hover:bg-brand-hover text-white font-sans font-extrabold text-xs sm:text-[13px] px-4 sm:px-5 py-2.5 inline-flex items-center gap-1.5 border-[3px] border-ink-primary shadow-pixel-sm transition-transform duration-75 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none shrink-0"
        >
          <span>{label}</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </header>
  )
}

/** Logo pixel 8×8 — hanya `<rect>` (§3). */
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

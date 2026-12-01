'use client'

import { signIn } from 'next-auth/react'
import { useState } from 'react'

import { Tombol } from './Tombol'

/**
 * TOMBOL MASUK GOOGLE.
 *
 * KENAPA `signIn` DIPANGGIL DARI KLIEN, BUKAN LEWAT SERVER ACTION:
 *   OAuth Google mengharuskan peramban DIARAHKAN ke halaman Google. Server
 *   action mengembalikan data ke komponen, bukan mengalihkan halaman pengguna
 *   ke domain lain. `signIn` dari `next-auth/react` melakukan pengalihan itu.
 *
 * KENAPA ADA KEADAAN "SEDANG MENGHUBUNGKAN":
 *   Pengalihan ke Google butuh waktu pada jaringan lambat. Tanpa umpan balik,
 *   pemain menekan tombolnya berkali-kali — dan setiap tekanan memulai alur
 *   OAuth baru. Tombolnya dimatikan begitu ditekan sekali.
 */
export function TombolMasuk() {
  const [sedang, setSedang] = useState(false)

  return (
    <Tombol
      jenis="utama-gelap"
      lebarPenuh
      nonaktif={sedang}
      judul="Masuk dengan akun Google"
      fisika
      onClick={() => {
        setSedang(true)
        /*
          `callbackUrl: '/profil'` — setelah berhasil, pemain langsung melihat
          hasilnya (progres yang digabungkan), bukan dilempar ke beranda tanpa
          penjelasan.
        */
        void signIn('google', { callbackUrl: '/profil' })
      }}
    >
      <span className="inline-flex items-center justify-center gap-2">
        <IkonGoogle />
        {sedang ? 'MENGHUBUNGKAN…' : 'MASUK DENGAN GOOGLE'}
      </span>
    </Tombol>
  )
}

/**
 * Ikon "G" digambar dari `<rect>` saja, sesuai panduan §3 yang melarang kurva
 * pada aset pixel. Ukurannya 12×12 kotak.
 */
function IkonGoogle() {
  return (
    <svg data-piksel viewBox="0 0 12 12" width={16} height={16} aria-hidden="true" focusable="false">
      <rect x="3" y="1" width="6" height="1" fill="#FFFFFF" />
      <rect x="2" y="2" width="2" height="1" fill="#FFFFFF" />
      <rect x="1" y="3" width="1" height="6" fill="#FFFFFF" />
      <rect x="2" y="9" width="2" height="1" fill="#FFFFFF" />
      <rect x="3" y="10" width="5" height="1" fill="#FFFFFF" />
      <rect x="8" y="9" width="1" height="1" fill="#FFFFFF" />
      <rect x="7" y="6" width="4" height="1" fill="#FFFFFF" />
      <rect x="7" y="7" width="3" height="1" fill="#FFFFFF" />
      <rect x="6" y="2" width="3" height="1" fill="#FFFFFF" />
    </svg>
  )
}

'use client'

import { SessionProvider } from 'next-auth/react'
import type { ReactNode } from 'react'

import { PenggabungProgres } from './PenggabungProgres'

/**
 * PEMBUNGKUS SESI untuk seluruh aplikasi.
 *
 * KENAPA DI SATU TEMPAT, BUKAN DI TIAP HALAMAN:
 *   `useSession` hanya bekerja di bawah `SessionProvider`. Kalau provider
 *   dipasang per halaman, halaman baru yang lupa memasangnya akan menampilkan
 *   "belum masuk" meskipun pemain sudah masuk — dan itu bug yang sulit dilihat
 *   karena halamannya tetap tampil normal.
 *
 * KENAPA `refetchOnWindowFocus={false}`:
 *   Setiap kali jendela kembali fokus, `useSession` memanggil ulang endpoint
 *   sesi. Pada aplikasi ini sesi hanya berubah saat login/logout, jadi
 *   permintaan itu murni pemborosan — dan di jaringan lambat, tombol yang
 *   bergantung pada sesi bisa berkedip "belum masuk" sekejap.
 */
export function PenyediaSesi({ children }: { children: ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      {/* Bekerja di latar: menggabungkan progres peramban ke akun setelah login. */}
      <PenggabungProgres />
      {children}
    </SessionProvider>
  )
}

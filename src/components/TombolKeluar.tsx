'use client'

import { signOut } from 'next-auth/react'
import { useState } from 'react'

import { Tombol } from './Tombol'

/**
 * TOMBOL KELUAR.
 *
 * KENAPA MEMINTA KONFIRMASI DULU:
 *   Keluar bukan tindakan yang merusak progres — progres ada di akun dan aman.
 *   Tetapi pemain di perangkat bersama bisa menekannya tanpa sengaja, lalu
 *   bingung kenapa namanya hilang. Satu ketukan konfirmasi jauh lebih murah
 *   daripada kebingungan itu.
 *
 * KENAPA DI KLIEN, BUKAN SERVER ACTION:
 *   `signOut` perlu memperbarui cookie sesi sekaligus mengalihkan halaman.
 *   `next-auth/react` menangani keduanya dengan benar.
 */
export function TombolKeluar() {
  const [konfirmasi, setKonfirmasi] = useState(false)
  const [sedang, setSedang] = useState(false)

  if (!konfirmasi) {
    return (
      <Tombol jenis="kedua" lebarPenuh fisika onClick={() => setKonfirmasi(true)}>
        KELUAR
      </Tombol>
    )
  }

  return (
    <div className="border-[3px] border-ink-primary/25 p-2">
      <p className="font-sans text-xs text-ink-secondary">Yakin ingin keluar?</p>
      <div className="mt-2 flex gap-2">
        <Tombol
          jenis="kedua"
          nonaktif={sedang}
          judul="Batal keluar"
          fisika
          onClick={() => setKonfirmasi(false)}
        >
          BATAL
        </Tombol>
        <Tombol
          jenis="utama-gelap"
          nonaktif={sedang}
          judul="Keluar dari akun"
          fisika
          onClick={() => {
            setSedang(true)
            void signOut({ callbackUrl: '/' })
          }}
        >
          {sedang ? 'KELUAR…' : 'YA, KELUAR'}
        </Tombol>
      </div>
    </div>
  )
}

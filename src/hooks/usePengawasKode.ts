/**
 * usePengawasKode — asisten yang membaca kode sambil pemain mengetik.
 *
 * PERMINTAAN PEMILIK:
 *   "tambahkan tugasnya untuk memeriksa kode realtime yang ditulis oleh user
 *    dan memberikan pesan sesuai kondisi."
 *
 * TIGA HAL YANG MEMBUAT INI BERGUNA DAN BUKAN MENGGANGGU:
 *
 * 1. MENUNGGU KODE DIAM. Setiap temuan punya `tunda` sendiri. Kalau pemain
 *    masih mengetik, penghitungnya diulang terus dan pesan tidak pernah
 *    muncul. Jadi asisten hanya berbunyi pada jeda alami — saat pemain
 *    berhenti sejenak untuk berpikir. Tanpa ini, ia akan berbunyi di tengah
 *    kata dan pemain mematikannya.
 *
 * 2. TIDAK MENGULANG TEMUAN YANG SAMA. Kalau asisten sudah mengatakan
 *    "kutip belum ditutup", ia tidak mengatakannya lagi pada setiap ketikan.
 *    Diulang hanya bila temuan itu HILANG lalu muncul kembali — artinya
 *    pemain benar-benar mengulanginya.
 *
 * 3. DIAM SAAT SUDAH LULUS. Setelah level selesai, asisten tidak menegur
 *    kode yang sudah benar. Yang salah hanya boleh disebut sekali.
 *
 * KENAPA `setTimeout`, BUKAN DEBOUNCE LIBRARY: kebutuhannya hanya satu
 * penghitung waktu. Menambah dependensi untuk ini akan memperberat halaman
 * yang targetnya dimuat di bawah 2 detik.
 */
'use client'

import { useEffect, useRef, useState } from 'react'

import { periksaKodeRealtime, type Temuan } from '@/lib/pengawas-kode'
import type { LevelKonten } from '@/lib/tipe'

/** Level yang dibutuhkan pengawas: tanpa `solusiAcuan`, karena tidak dipakai. */
type LevelPengawas = Omit<LevelKonten, 'solusiAcuan'>

export type HasilPengawasan = {
  /** Temuan yang pantas disampaikan SEKARANG, atau null. */
  temuan: Temuan | null
  /** Benar saat pemain sedang mengetik dan asisten masih menunggu. */
  menunggu: boolean
}

export function usePengawasKode(
  kode: string,
  level: LevelPengawas | undefined,
  /** Pengawasan dimatikan saat level sudah lulus. */
  nonaktif = false,
): HasilPengawasan {
  const [temuan, setTemuan] = useState<Temuan | null>(null)
  const [menunggu, setMenunggu] = useState(false)

  // Kunci temuan terakhir yang sudah disampaikan. Disimpan di ref supaya
  // perubahan ini tidak memicu render ulang.
  const terakhirRef = useRef<string | null>(null)
  // Penghitung waktu aktif, supaya bisa dibatalkan saat pemain mengetik lagi.
  const waktuRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (waktuRef.current) clearTimeout(waktuRef.current)

    if (nonaktif) {
      setTemuan(null)
      setMenunggu(false)
      terakhirRef.current = null
      return
    }

    const hasil = periksaKodeRealtime(kode, level)

    // Tidak ada temuan: bersihkan, dan lupakan kunci terakhir supaya temuan
    // yang muncul lagi nanti tetap disampaikan.
    if (!hasil) {
      setMenunggu(false)
      setTemuan(null)
      terakhirRef.current = null
      return
    }

    // Temuan yang sama persis dengan yang terakhir disampaikan: jangan ulangi.
    if (terakhirRef.current === hasil.kunci) {
      setMenunggu(false)
      return
    }

    setMenunggu(true)
    waktuRef.current = setTimeout(() => {
      // Periksa sekali lagi: pemain mungkin sudah mengetik lagi semenjak
      // penghitung ini dipasang, dan menegur kode yang sudah diperbaiki
      // membuat asisten terlihat tidak memperhatikan.
      const terbaru = periksaKodeRealtime(kode, level)
      if (terbaru?.kunci === hasil.kunci) {
        setTemuan(terbaru)
        terakhirRef.current = terbaru.kunci
      }
      setMenunggu(false)
    }, hasil.tunda)

    return () => {
      if (waktuRef.current) clearTimeout(waktuRef.current)
    }
  }, [kode, level, nonaktif])

  return { temuan, menunggu }
}

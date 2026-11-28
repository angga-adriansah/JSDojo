'use client'

/**
 * PENGGABUNG PROGRES — dipasang sekali di `layout.tsx`.
 *
 * APA YANG DILAKUKAN:
 *   Begitu seorang pemain TERBUKTI sudah login, seluruh progres yang tercatat
 *   di peramban ini dikirim ke akunnya, lalu catatan peramban dibersihkan.
 *
 * KENAPA HARUS OTOMATIS, BUKAN LEWAT TOMBOL "Gabungkan progres":
 *   Pemain menyelesaikan 5 level tanpa akun (keputusan D2), lalu login. Kalau
 *   penggabungan menunggu ia menekan tombol, pemain yang tidak menekannya akan
 *   kehilangan lima level itu — dan tidak akan pernah tahu. Yang paling parah:
 *   halaman profil akan menampilkan "0 level selesai" pada akun yang baru saja
 *   ia buat, yang terbaca sebagai "progres saya hilang".
 *
 * KENAPA DICEK BERKALI-KALI (interval), BUKAN HANYA SAAT DIPASANG:
 *   Komponen ini terpasang SEBELUM pemain login. Saat ia menekan tombol Google,
 *   peramban berpindah halaman (bukan memuat ulang komponen ini). Tanpa
 *   pemeriksaan berkala, penggabungan baru terjadi pada navigasi berikutnya —
 *   dan pemain yang langsung menutup tab setelah login akan kehilangan progres.
 *
 * KENAPA TIDAK MENGGANGGU APA PUN SAAT GAGAL:
 *   Penggabungan adalah kemudahan, bukan syarat bermain. Kalau server tidak
 *   bisa dihubungi, peramban TIDAK dibersihkan, sehingga percobaan berikutnya
 *   masih membawa data yang sama. Data hanya dihapus setelah server
 *   mengonfirmasi berhasil — urutan ini yang mencegah kehilangan progres.
 */
import { useSession } from 'next-auth/react'
import { useEffect, useRef } from 'react'

import { unggahProgresPeramban } from '@/actions/progres'
import { bacaProgres, hapusProgresBrowser } from '@/lib/progres-browser'

/** Kunci penanda bahwa penggabungan untuk akun ini sudah pernah dilakukan. */
const KUNCI = 'jsdojo:gabung-terakhir'

export function PenggabungProgres() {
  const { data: sesi, status } = useSession()

  /*
    `sedangJalan` mencegah dua pengiriman bersamaan. Tanpa ini, interval yang
    berdetak saat pengiriman sebelumnya belum selesai akan mengirim data yang
    sama dua kali — tidak berbahaya bagi database (ada `skipDuplicates`), tetapi
    membuang kuota dan bisa menampilkan pesan "5 level digabungkan" dua kali.
  */
  const sedangJalan = useRef(false)

  useEffect(() => {
    if (status !== 'authenticated') return
    const userId = sesi?.user?.id
    if (!userId) return

    const jalankan = async () => {
      if (sedangJalan.current) return

      const { level } = bacaProgres()
      const daftar = Object.values(level)
      if (daftar.length === 0) return

      /*
        Penanda per akun mencegah pengiriman berulang setiap kali halaman
        dimuat. Tanpa ini, setiap navigasi mengirim seluruh progres lagi.
        Penanda ditulis SETELAH berhasil, bukan sebelum — kalau ditulis lebih
        dulu lalu pengiriman gagal, progres tidak akan pernah dicoba lagi.
      */
      const terakhir = (() => {
        try {
          return window.localStorage.getItem(`${KUNCI}:${userId}`)
        } catch {
          return null
        }
      })()
      if (terakhir === String(daftar.length)) return

      sedangJalan.current = true
      try {
        const hasil = await unggahProgresPeramban(
          daftar.map((c) => ({ materi: c.materi, nomor: c.nomor, skor: c.skor, xp: c.xp })),
        )

        if (hasil.ok) {
          /*
            Peramban baru dibersihkan SETELAH server menyatakan berhasil.
            Urutan sebaliknya adalah cara paling umum kehilangan data: hapus
            lokal dulu, lalu pengiriman gagal, dan tidak ada yang tersisa.
          */
          hapusProgresBrowser()
          try {
            window.localStorage.setItem(`${KUNCI}:${userId}`, String(daftar.length))
          } catch {
            // Gagal menandai bukan masalah: percobaan berikutnya akan
            // menemukan peramban sudah kosong dan berhenti sendiri.
          }
        }
      } catch {
        // Server tidak terjangkau. Peramban TIDAK dibersihkan, jadi percobaan
        // berikutnya masih membawa data yang sama.
      } finally {
        sedangJalan.current = false
      }
    }

    void jalankan()
    const timer = window.setInterval(() => void jalankan(), 4000)
    return () => window.clearInterval(timer)
  }, [status, sesi?.user?.id])

  // Komponen ini tidak menggambar apa pun — ia hanya bekerja di latar.
  return null
}

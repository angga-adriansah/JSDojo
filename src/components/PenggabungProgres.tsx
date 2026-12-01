'use client'

/**
 * PENYINKRON PROGRES — dipasang sekali di `layout.tsx`.
 *
 * ==========================================================================
 * BUG YANG DIPERBAIKI BERKAS INI (dilaporkan pemilik)
 * ==========================================================================
 *
 *   "saya main dan menyelesaikan level pakai akun Google, ketika menyelesaikan
 *    beberapa level lalu keluar dan masuk lagi, progres tidak tersimpan dan
 *    harus mengulang dari awal."
 *
 * Sebelumnya komponen ini HANYA bekerja satu arah:
 *
 *     1. ambil progres dari localStorage,
 *     2. kirim ke akun,
 *     3. HAPUS localStorage.
 *
 * Sementara itu `PetaLevel` dan `HalamanLevel` menentukan level mana yang
 * terbuka dengan membaca localStorage SAJA. Jadi tepat setelah langkah 3:
 *
 *     database    : 8 level selesai   → /profil menampilkan "8 level"
 *     localStorage: kosong            → peta "0 dari 25", semua terkunci
 *
 * Pemain melihat profilnya membanggakan 8 level, lalu dipaksa mulai dari
 * level 1. Datanya TIDAK hilang — hanya tidak pernah dibawa kembali ke tempat
 * permainan membacanya.
 *
 * Sekarang arah keduanya ada: peramban → akun, lalu akun → peramban.
 *
 * ==========================================================================
 * KENAPA SELALU MEMUAT DARI AKUN, BUKAN HANYA SAAT ADA PROGRES LOKAL
 * ==========================================================================
 *
 * Versi lama berhenti lebih awal bila `localStorage` kosong. Itu justru
 * keadaan yang paling butuh pemulihan: perangkat baru, peramban yang datanya
 * dibersihkan, atau mode penyamaran. Di sana progres lokal kosong, tetapi
 * akun penuh — dan tanpa pemuatan, pemain benar-benar mulai dari nol.
 *
 * ==========================================================================
 * KENAPA TIDAK ADA `location.reload()`
 * ==========================================================================
 *
 * Sinkronisasi berjalan tiap beberapa detik selama sesi. Memuat ulang halaman
 * berarti menghapus kode yang sedang diketik pemain di editor. Sebagai
 * gantinya, `gabungKePeramban` mengumumkan `EVENT_PROGRES_BERUBAH`, dan
 * komponen yang peduli mendengarkannya sendiri.
 */
import { useSession } from 'next-auth/react'
import { useEffect, useRef } from 'react'

import { ambilProgresAkun, unggahProgresPeramban } from '@/actions/progres'
import { bacaProgres, gabungKePeramban, tandaiPemilik } from '@/lib/progres-browser'

/** Penanda bahwa kondisi sinkron terakhir untuk akun ini. */
const KUNCI = 'jsdojo:sinkron-terakhir'

export function PenggabungProgres() {
  const { data: sesi, status } = useSession()

  /*
    `sedangJalan` mencegah dua sinkronisasi bersamaan. Tanpa ini, interval yang
    berdetak saat pengiriman sebelumnya belum selesai akan mengirim data yang
    sama dua kali — tidak berbahaya bagi database (ada `skipDuplicates`), tetapi
    membuang kuota.
  */
  const sedangJalan = useRef(false)

  useEffect(() => {
    if (status !== 'authenticated') return
    const userId = sesi?.user?.id
    if (!userId) return

    const jalankan = async () => {
      if (sedangJalan.current) return

      /*
        Penanda menyimpan JUMLAH level lokal saat sinkronisasi terakhir
        berhasil. Selama jumlahnya sama, tidak ada yang perlu dikirim maupun
        dimuat — jadi interval berikutnya berhenti seketika tanpa menyentuh
        server.
      */
      const semua = Object.values(bacaProgres().level)

      /*
        HANYA catatan milik pengguna ini (atau progres tamu tanpa pemilik)
        yang diunggah. Catatan milik akun LAIN tidak boleh ikut: di laptop
        yang dipakai bergantian, akun kedua akan mewarisi progres akun pertama
        dan mengklaimnya sebagai miliknya.
      */
      const daftar = semua.filter((c) => !c.akun || c.akun === userId)

      const tanda = String(semua.length)

      let penanda = ''
      try {
        penanda = window.localStorage.getItem(`${KUNCI}:${userId}`) ?? ''
      } catch {
        penanda = ''
      }
      if (penanda === tanda) return

      sedangJalan.current = true
      let semuaTerunggah = true

      try {
        /* ---------------------------------------------------------------
           1. PERAMBAN → AKUN
           --------------------------------------------------------------- */
        if (daftar.length > 0) {
          const hasil = await unggahProgresPeramban(
            daftar.map((c) => ({ materi: c.materi, nomor: c.nomor, skor: c.skor, xp: c.xp })),
          )
          /*
            Gagal unggah (jaringan putus, batas laju) bukan alasan berhenti:
            progres lokal TETAP ADA karena tidak ada lagi yang menghapusnya.
            Penanda tidak ditulis, jadi percobaan berikutnya mengirim lagi.
          */
          if (!hasil.ok) semuaTerunggah = false
        }

        /* ---------------------------------------------------------------
           2. AKUN → PERAMBAN  ← INI YANG SELAMA INI HILANG
           --------------------------------------------------------------- */
        const lengkap = await ambilProgresAkun()
        if (lengkap.length > 0) {
          /*
            `gabungKePeramban` adalah UNION: progres lokal tidak pernah
            dikurangi. Kalau server hanya tahu sebagian (mis. unggahan
            sebelumnya gagal di tengah), sisanya tetap selamat.

            `userId` diteruskan supaya catatan yang baru masuk ditandai
            sebagai milik akun ini — bukan milik siapa pun yang login nanti.
          */
          gabungKePeramban(lengkap, userId)
        }

        /*
          Setelah sinkron berhasil, progres tamu di perangkat ini resmi
          menjadi milik pengguna yang sedang login. Tanpa penandaan ini,
          progres tamu akan ikut terunggah ke akun berikutnya di perangkat
          yang sama.
        */
        tandaiPemilik(userId)
      } catch {
        semuaTerunggah = false
      } finally {
        sedangJalan.current = false
      }

      if (semuaTerunggah) {
        try {
          /*
            Ditulis SESUDAH berhasil. Kalau ditulis lebih dulu lalu pengiriman
            gagal, progres tidak akan pernah dicoba lagi.
          */
          const akhir = String(Object.keys(bacaProgres().level).length)
          window.localStorage.setItem(`${KUNCI}:${userId}`, akhir)
        } catch {
          // Gagal menandai bukan masalah: percobaan berikutnya mengulang.
        }
      }
    }

    void jalankan()
    const timer = window.setInterval(() => void jalankan(), 4000)
    return () => window.clearInterval(timer)
  }, [status, sesi?.user?.id])

  // Komponen ini tidak menggambar apa pun — ia hanya bekerja di latar.
  return null
}
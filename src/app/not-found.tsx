/**
 * Halaman 404 — mengikuti tema, memakai pemandangan yang sama.
 *
 * KENAPA FILE INI ADA, PADAHAL 404 BAWAAN NEXT SUDAH BEKERJA:
 *   Halaman 404 bawaan Next.js berada di luar sistem desain aplikasi ini. Ia
 *   memakai latar putihnya sendiri dan teks abu bawaan, sehingga pada mode
 *   MALAM pemain melihat kotak putih menyala di tengah halaman gelap —
 *   terbukti di tangkapan layar `scripts/bukti-malam-masuk.png` sebelum file
 *   ini dibuat. Itu terlihat seperti aplikasi yang rusak, tepat pada saat
 *   pemain sudah salah alamat.
 *
 * KENAPA MEMAKAI `font-sans` UNTUK PARAGRAF:
 *   Aturan desain yang mengikat (`docs/sistem-desain-ui.md`): semua paragraf
 *   memakai font sans modern. Font pixel hanya untuk judul pendek.
 *
 * KENAPA TIDAK MEMUAT PEMANDANGAN SENDIRI:
 *   `layout.tsx` sudah memasang pemandangan di belakang SEMUA halaman,
 *   termasuk halaman ini. Menambahkannya lagi di sini akan menggambar dua
 *   pemandangan bertumpuk.
 */
import Link from 'next/link'

import { Tombol } from '@/components/Tombol'

export const metadata = {
  title: 'Halaman tidak ditemukan — JSDojo',
}

export default function TidakDitemukan() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col justify-center px-4 py-20">
      <p
        className="font-badge text-[11px] uppercase tracking-wider text-brand"
        aria-hidden="true"
      >
        Galat 404
      </p>

      <h1 className="mt-2 font-pixel text-4xl leading-none text-ink-primary">
        Halaman ini tidak ada
      </h1>

      {/*
        PARAGRAF DIBERI LATAR SENDIRI.

        MASALAH YANG DIPERBAIKI: tanpa latar, teks ini duduk langsung di atas
        bulan dan bintang. Terbukti di `scripts/bukti2-malam-404.png`: kata-kata
        di baris kedua tertimpa bulan sehingga sulit dibaca. Pemandangan tetap
        menjadi latar halaman, tetapi teksnya harus punya bidang sendiri.
      */}
      <p className="mt-4 border-[3px] border-tinta bg-canvas p-4 font-sans text-sm leading-relaxed text-ink-secondary">
        Mungkin alamatnya salah tulis, atau halamannya sudah dipindahkan. Tidak
        apa-apa — naga sudah menunjukkan jalan pulang.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/tingkat">
          <Tombol jenis="utama">PILIH TINGKATAN</Tombol>
        </Link>
        <Link href="/">
          {/*
            Tombol ini dulu memakai `jenis="halus"`, yang latarnya transparan.
            Di mode malam latar transparan berarti tombolnya lenyap ke dalam
            langit gelap — terlihat di tangkapan layar sebagai kotak kosong.
            Karena itu dipakai `kedua`, yang punya latar solid.
          */}
          <Tombol jenis="kedua">KE BERANDA</Tombol>
        </Link>
      </div>
    </main>
  )
}

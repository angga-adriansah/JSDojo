'use client'

import Link from 'next/link'
import { useState } from 'react'
import { DataKursusBeranda } from '@/components/DataKursusBeranda'
import { Maskot } from '@/components/Maskot'
import { Navbar } from '@/components/Navbar'
import { PembatasZona } from '@/components/PembatasZona'
import { PemandanganPixel } from '@/components/PemandanganPixel'
import { Tombol } from '@/components/Tombol'

/**
 * Layar pembuka (FR-01).
 *
 * SUSUNAN mengikuti referensi posisi pemilik (bukan tafsiran):
 *
 *   â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
 *   â”‚ navbar: logo Â· menu Â· tombol               â”‚
 *   â”‚              JUDUL BESAR (2 baris)         â”‚
 *   â”‚              subjudul 1–2 baris            â”‚
 *   â”‚  â•â•â•â•â•â•â• pemandangan mengisi PENUH â•â•â•â•â•â•â•  â”‚  â† latar (z-0, inset-0)
 *   â”‚        (tidak ada konten lain di sini)      â”‚
 *   â”œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ pembatas gerigi pink â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¤
 *   â”‚ zona pink: MASKOT + kartu CTA              â”‚  â† dipindah dari hero
 *   â”‚ zona pink: kartu tingkatan                 â”‚
 *   â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
 *
 * Pemandangan = LATAR penuh (`absolute inset-0 z-0`), konten di atasnya
 * `relative z-10`. Proporsi 70/30 tetap dipatuhi: judul & maskot pixel,
 * sedangkan paragraf dan tombol memakai `font-sans`.
 *
 * Kartu CTA + maskot SENGAJA tidak lagi berada di dalam hero. Saat hero masih
 * memuatnya, keduanya menutupi gunung, maskot besar, dan air sungai. Pemilik
 * memilih opsi B: hero jadi panggung pemandangan murni, CTA pindah ke zona
 * pink. Satu-satunya konten yang masih menimpa latar adalah JUDUL, dan itu
 * memang disengaja — judul duduk di bidang langit yang lapang.
 *
 * BENTUK: seluruh UI bergaya PIXEL ART — sudut tajam (`.pixel-tegas` /
 * `.pixel-tangga` / `.pixel-kartu`), border tebal, bayangan keras tanpa blur.
 * Tidak ada `rounded-*` di markup mana pun.
 */
export default function Pembuka() {
  /**
   * Kendali JEDA (WCAG 2.2.2 — Pause, Stop, Hide).
   * Pemandangan bergerak terus (air, kelopak, parallax kursor/tilt/scroll),
   * jadi pengguna wajib punya cara menghentikannya. `prefers-reduced-motion`
   * tidak menggantikan tombol ini — panduan `motion` menyebut keduanya
   * terpisah, karena pengguna yang belum mengubah setelan sistem juga berhak
   * menghentikan gerak.
   *
   * Tombol diletakkan di lapisan KONTEN (bukan di dalam PemandanganPixel)
   * supaya benar-benar bisa diklik: wadah latar bersifat `pointer-events-none`
   * dan tertutup konten `z-10`.
   */
  const [jedaGerak, setJedaGerak] = useState(false)

  return (
    <main className="min-h-screen flex flex-col bg-canvas">
      {/*
        DATA TERSTRUKTUR PROGRAM BELAJAR.

        Dirender oleh Server Component (`DataKursusBeranda`), bukan langsung di
        sini: berkas ini `'use client'`, dan JSON-LD yang dirender komponen
        klien tidak sampai ke HTML awal yang dibaca crawler.

        Kenapa di beranda saja: `ItemList` menerangkan program belajar yang
        DITAWARKAN, dan tawaran itu ada di beranda. Percobaan pertama saya
        menaruhnya di `layout.tsx`, dan pengukuran HTTP membuktikan akibatnya:
        `/profil` dan `/masuk` ikut mengirim 16 kursus — padahal `/profil`
        `noindex` dan tidak ada hubungannya dengan daftar materi.
      */}
      <DataKursusBeranda />
      {/*
        HERO: satu wadah relative.

        SUSUNAN (dari atas): navbar → judul → keterangan, dengan PEMANDANGAN
        sebagai LATAR PENUH hero: dari paling atas (menempel batas web/body)
        sampai tepat di batas section kedua.

        Tidak ada lagi maskot/CTA di sini — lihat catatan di kepala berkas.
      */}
      <section className="relative overflow-hidden flex flex-col min-h-screen sm:min-h-[860px]">
        {/* Pemandangan pixel + PARALLAX PENUH (kursor + scroll + tilt) */}
        <PemandanganPixel jeda={jedaGerak} />

        {/* Konten di atas latar */}
        <div className="relative z-10 flex flex-col flex-1">
          <Navbar aksiLabel="Masuk" aksiHref="/masuk" />

          {/* Judul + subjudul: di bagian atas, rata tengah */}
          <div className="px-5 pt-2 sm:pt-6 text-center">
            <h1 className="font-pixel text-[34px] sm:text-[56px] font-bold leading-[1.05] text-ink-primary max-w-2xl mx-auto">
              Kode kecil.
              <br />
              Otak besar.
            </h1>

            <p className="font-sans text-xs sm:text-[15px] text-ink-secondary max-w-md mx-auto mt-4 leading-relaxed">
              JSDojo mengajarkan JavaScript lewat tantangan kode pendek.
              Tulis, jalankan, dan lihat hasilnya langsung.
            </p>
          </div>

          {/*
            HERO sekarang MURNI PANGGUNG PEMANDANGAN: judul + subjudul saja.

            Keputusan pemilik (opsi B): "kartu CTA pindah ke luar hero supaya
            tidak ada yang menutupi pemandangan". Sebelumnya maskot + kartu CTA
            duduk di dasar hero dan MENUTUPI gunung, maskot besar, serta air
            sungai — terlihat di tangkapan layar desktop maupun mobile.

            Konsekuensi lain yang disengaja: dengan kartu keluar, tidak ada lagi
            blok konten berwarna kanvas yang menutup bidang langit, jadi langit
            boleh setinggi apa pun tanpa terasa "kosong".
          */}
        </div>

        {/*
          PEMBATAS GERIGI ada DI DALAM hero, sebagai unsur paling bawah latar.

          Sebelumnya gerigi ini diletakkan di ANTARA hero dan zona pink. Akibatnya
          latar pemandangan berhenti 40px di atas zona pink, dan pemilik melihat
          "bagian bawah background tidak sampai batas section kedua". Sekarang
          gerigi menutup dasar hero sehingga latar benar-benar mentok ke batas
          section berikutnya — diukur `scripts/_ukur-latar.mjs`: celah 0px.
        */}
        <PembatasZona className="absolute inset-x-0 bottom-0 z-10" />
      </section>

      {/* ================= ZONA PINK ================= */}
      <section id="materi" className="bg-brand pb-14">
        <div className="mx-auto max-w-5xl px-5">
          {/*
            KARTU CTA — dipindah ke SINI dari dalam hero (keputusan pemilik:
            opsi B). Kartu ini yang tadinya menutupi gunung, maskot besar, dan
            air sungai. Di zona pink ia tidak mungkin lagi menutupi pemandangan.

            Diberi `-mt-*` supaya naik sedikit menimpa tepi gerigi: gerigi jadi
            terlihat seperti panggung yang menopang kartu, bukan pita kosong.
          */}
          <div className="mx-auto -mt-9 mb-8 w-full max-w-md">
            <div className="flex justify-center mb-3">
              {/*
                Maskot Naga Pixel 360° (Bagian 07 panduan). Prop `lantai`
                dihapus: naga menggambar alasnya sendiri di dalam kanvas
                (garis lantai pixel), jadi tidak butuh warna bayangan luar.
              */}
              <Maskot ukuran={192} />
            </div>

            {/*
              Kartu CTA: latar kanvas PENUH (bukan semi-transparan) supaya teks
              kecil "Tidak perlu akun..." tetap terbaca, dengan bayangan keras
              khas pixel.
            */}
            <div className="border-[3px] border-ink-primary bg-canvas px-4 py-4 shadow-pixel-sm">
              <Link href="/tingkat" className="block">
                <Tombol lebarPenuh>Mulai Belajar - Gratis</Tombol>
              </Link>

              <div className="mt-2.5 flex items-center justify-center gap-2">
                <p className="font-sans text-[11px] text-ink-muted">
                  Tidak perlu akun untuk 5 level pertama.
                </p>

                {/*
                  Kendali JEDA gerak (WCAG 2.2.2 — Pause, Stop, Hide).
                  Ditaruh sebaris dengan keterangan, bukan di kaki pemandangan,
                  supaya tidak menutupi gambar. Tetap <button>, jadi bisa
                  dijangkau Tab dan ditekan Enter/Spasi.
                */}
                <button
                  type="button"
                  onClick={() => setJedaGerak((v) => !v)}
                  aria-label={`${jedaGerak ? 'Lanjutkan' : 'Jeda'} gerak pemandangan`}
                  title={`${jedaGerak ? 'Lanjutkan' : 'Jeda'} gerak pemandangan`}
                  className="pixel-tegas shrink-0 border-2 border-ink-primary bg-brand-soft px-2 py-1 font-sans text-[10px] font-bold text-brand hover:bg-brand hover:text-white"
                >
                  {jedaGerak ? 'Lanjutkan' : 'Jeda'}
                </button>
              </div>
            </div>
          </div>

          <p className="font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-white/80 mb-5 text-center">
            Dua tingkatan, satu perjalanan
          </p>

          <div className="grid gap-5 sm:grid-cols-2">
            <KartuTingkatan
              kode="PEMULA"
              judul="Mulai dari nol"
              deskripsi="Variabel, kondisi, perulangan, fungsi, dan array. Delapan materi, 200 level."
              jumlahLevel={200}
            />
            <KartuTingkatan
              kode="MID"
              judul="Satu tingkat di atas dasar"
              deskripsi="Arrow function, DOM, event, async/await, fetch, dan metode array. Delapan materi, 225 level."
              jumlahLevel={225}
            />
          </div>

          <div
            id="cara-kerja"
            className="pixel-kartu mt-6 bg-surface-card p-5"
          >
            <h2 className="font-pixel text-base font-bold text-ink-primary mb-2">
              Bagaimana cara belajarnya?
            </h2>
            <ul className="font-sans text-sm text-ink-secondary space-y-2 leading-relaxed">
              <li>1. Baca instruksi singkat dan lihat hasil yang diharapkan.</li>
              <li>2. Tulis kodemu di editor, lalu tekan JALANKAN.</li>
              <li>3. Tekan PERIKSA. Kalau salah, kamu dapat petunjuk.</li>
              <li>4. Selesaikan ujian di akhir setiap materi.</li>
            </ul>
          </div>
        </div>
      </section>
    </main>
  )
}

function KartuTingkatan({
  kode,
  judul,
  deskripsi,
  jumlahLevel,
}: {
  kode: string
  judul: string
  deskripsi: string
  jumlahLevel: number
}) {
  return (
    <article className="pixel-kartu-terang bg-surface-white p-5 flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-3">
        {/* Badge tingkat: kotak tegas, font Silkscreen (§2.2 badge) */}
        <span className="pixel-tegas font-badge text-[11px] uppercase tracking-wider px-2.5 py-1.5 bg-ink-primary text-white">
          {kode}
        </span>
        <IkonBendera />
      </div>

      <h3 className="font-pixel text-xl font-bold text-ink-primary leading-tight">{judul}</h3>

      <p className="font-sans text-sm text-ink-secondary mt-2 leading-relaxed flex-1">
        {deskripsi}
      </p>

      {/* Penghitung level bergaya bar progres pixel */}
      <div className="mt-4 flex items-center gap-2">
        <span className="font-badge text-[10px] uppercase tracking-wider text-white bg-brand px-2 py-1">
          {jumlahLevel} level
        </span>
        <span aria-hidden="true" className="h-2 flex-1 bg-ink-primary/15">
          <span className="block h-full w-full bg-brand" />
        </span>
      </div>
    </article>
  )
}

/** Ikon pixel 16×16 — hanya `<rect>` (§3). */
function IkonBendera() {
  return (
    <svg data-piksel viewBox="0 0 16 16" width={32} height={32} aria-hidden="true" focusable="false">
      <rect x="4" y="1" width="1" height="14" fill="#141115" />
      <rect x="5" y="2" width="7" height="2" fill="#EC268F" />
      <rect x="5" y="4" width="5" height="1" fill="#FF7AC2" />
    </svg>
  )
}

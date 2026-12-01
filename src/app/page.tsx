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
      <section className="px-hero-senja relative overflow-hidden flex flex-col min-h-screen sm:min-h-[860px]">
        {/* Pemandangan pixel + PARALLAX PENUH (kursor + scroll + tilt) */}
        <PemandanganPixel jeda={jedaGerak} />

        {/* Konten di atas latar */}
        <div className="relative z-10 flex flex-col flex-1">
          <Navbar aksiLabel="Masuk" aksiHref="/masuk" />

          {/* Judul + subjudul: di bagian atas, rata tengah */}
          <div className="px-5 pt-2 sm:pt-6 text-center">
            <h1 className="px-text-outline font-pixel text-[34px] sm:text-[56px] font-bold leading-[1.05] text-di-atas-senja max-w-2xl mx-auto">
              Kode kecil.
              <br />
              Otak besar.
            </h1>

            <p className="font-sans text-xs sm:text-[15px] text-di-atas-senja-lembut max-w-md mx-auto mt-4 leading-relaxed">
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
              Kartu CTA: permukaan TERANG PENUH dengan bevel 16-bit.

              Dulu kartu ini hanya border tebal + bayangan keras. Sekarang ia
              memakai `.px-frame`: sisi atas-kiri bergaris terang, sisi
              bawah-kanan bergaris gelap, sehingga terbaca sebagai lempeng
              yang menonjol dari zona pink, bukan kotak datar yang ditempeli
              bayangan.
            */}
            <div className="px-frame bg-canvas px-4 py-4">
              <Link href="/tingkat" className="block uppercase tracking-wide">
                {/*
                  `fisika` menyalakan `.px-btn-physics`: tombol turun 4px saat
                  ditekan. Halaman lain belum memakai prop ini, jadi tombol di
                  sana belum berubah.
                */}
                <Tombol lebarPenuh fisika jenis="utama">Mulai Belajar - Gratis</Tombol>
              </Link>

              <div className="mt-3 flex items-center justify-center gap-2">
                <p className="font-sans text-[11px] text-ink-secondary">
                  Tidak perlu akun untuk 5 level pertama.
                </p>

                {/*
                  Kendali JEDA gerak (WCAG 2.2.2 — Pause, Stop, Hide).
                  Ukurannya dinaikkan ke 44x44 px: sebelumnya 10px teks dengan
                  padding tipis, jauh di bawah ukuran sasaran sentuh minimum.
                */}
                <button
                  type="button"
                  onClick={() => setJedaGerak((v) => !v)}
                  aria-label={`${jedaGerak ? 'Lanjutkan' : 'Jeda'} gerak pemandangan`}
                  title={`${jedaGerak ? 'Lanjutkan' : 'Jeda'} gerak pemandangan`}
                  /*
                    Warna teks `ink-primary`, bukan `brand`.
                    Pink di atas pink muda hanya 3,43:1 (siang) dan 3,75:1
                    (malam) — dua-duanya gagal WCAG AA untuk teks 11px.
                    Tinta di atas pink muda jauh di atas ambang di kedua mode.
                  */
                  className="pixel-tegas min-h-[44px] min-w-[44px] shrink-0 border-2 border-ink-primary bg-brand-soft px-3 py-2 font-sans text-[11px] font-bold text-ink-primary hover:bg-brand hover:text-di-atas-brand"
                >
                  {jedaGerak ? 'Lanjutkan' : 'Jeda'}
                </button>
              </div>
            </div>
          </div>

          <p className="mb-5 text-center font-sans text-[11px] font-bold uppercase tracking-[0.1em] text-di-atas-brand">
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

          <div id="cara-kerja" className="px-frame mt-6 bg-surface-card p-5 sm:p-6">
            {/*
              KOMPOSISI SENGAJA BERBEDA dari dua kartu di atas.

              Dua kartu tingkatan tadi bersebelahan dan sama besar, jadi
              menambah satu kartu lagi akan membuat bagian ini terasa seperti
              deretan kotak yang diulang. Di sini isinya dibentangkan sebagai
              daftar dua kolom bernomor, sehingga ritme halaman berubah
              sebelum masuk ke footer: deret kartu, lalu satu plakat lebar.
            */}
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="font-pixel text-base font-bold text-ink-primary">
                Bagaimana cara belajarnya?
              </h2>
              <p className="font-sans text-[11px] text-ink-secondary">
                Empat langkah, satu level per putaran.
              </p>
            </div>

            <ol className="mt-4 grid gap-3 sm:grid-cols-2">
              {LANGKAH_BELAJAR.map((langkah, i) => (
                <li key={langkah} className="flex items-start gap-3">
                  {/*
                    Angka diletakkan di tengah kotak dengan flex, bukan
                    `leading-[20px]`. Cara lama membuat angka 1 pada font
                    Silkscreen tampil sebagai garis tipis yang nyaris tidak
                    terbaca di kotak 24px; ukurannya sekarang 28px dengan
                    angka 13px.
                  */}
                  <span
                    aria-hidden="true"
                    className="pixel-tegas mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center border-2 border-ink-primary bg-brand font-badge text-[13px] leading-none text-di-atas-brand"
                  >
                    {i + 1}
                  </span>
                  <span className="font-sans text-sm leading-relaxed text-ink-secondary">
                    {langkah}
                  </span>
                </li>
              ))}
            </ol>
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
    <article className="px-frame flex flex-col bg-surface-white p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        {/*
          Badge tingkat memakai AKSEN PINK, bukan `bg-ink-primary`.

          CACAT YANG DITEMUKAN SAAT UJI MODE MALAM: `bg-ink-primary text-white`
          benar di siang hari (tinta gelap, teks putih). Di mode malam
          `--color-ink-primary` menjadi hampir putih, sehingga badge
          berubah menjadi kotak putih dengan teks putih: label "PEMULA" dan
          "MID" HILANG sama sekali, bukan sekadar pudar.

          Karena itu warnanya sekarang memakai `--color-di-atas-brand`, token
          yang SELALU gelap di kedua mode (lihat globals.css).
        */}
        <span className="pixel-tegas bg-brand px-2.5 py-1.5 font-badge text-[11px] uppercase tracking-wider text-di-atas-brand">
          {kode}
        </span>
        <IkonBendera />
      </div>

      <h3 className="font-pixel text-xl font-bold leading-tight text-ink-primary">{judul}</h3>

      <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-ink-secondary">{deskripsi}</p>

      {/*
        Penghitung level sebagai TREK BERCekUNG (`.px-well`), bukan bilah datar.

        Alasannya bukan hiasan: angka "200 level" adalah janji isi. Menaruhnya
        di trek yang menjorok ke dalam membuatnya terbaca sebagai meteran
        yang akan terisi saat pemain maju, bukan sebagai label statis.
      */}
      <div className="mt-4">
        <div className="flex items-baseline justify-between gap-2">
          {/*
            Label "TOTAL", bukan "ISI MATERI".

            Alasan ganti: pada font Silkscreen, "ISI" terbaca "IS I" karena
            jarak antarhurufnya lebar dan huruf I-nya hanya garis tipis. Label
            yang harus dibaca dua kali lebih buruk daripada label pendek.
          */}
          <span className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
            Total
          </span>
          <span className="font-badge text-[11px] tabular-nums text-ink-primary">
            {jumlahLevel} level
          </span>
        </div>
        <span aria-hidden="true" className="px-well mt-1.5 block h-4 bg-canvas">
          <span className="block h-full w-full bg-brand" />
        </span>
      </div>
    </article>
  )
}

/** Empat langkah pemakaian. Ditulis apa adanya: ini yang benar-benar terjadi. */
const LANGKAH_BELAJAR = [
  'Baca instruksi singkat dan lihat hasil yang diharapkan.',
  'Tulis kodemu di editor, lalu tekan JALANKAN.',
  'Tekan PERIKSA. Kalau belum tepat, kamu mendapat petunjuk.',
  'Selesaikan ujian di akhir setiap materi.',
]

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

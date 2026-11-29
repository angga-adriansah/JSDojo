/**
 * Pemilih tingkatan: /tingkat
 *
 * Hanya DUA pilihan, dan itu bukan penyederhanaan visual — itu keputusan
 * pemilik. Halaman ini sengaja tidak menampilkan daftar materi; tugasnya
 * hanya satu: memilih tingkat kesulitan.
 */
import Link from 'next/link'

import { Badge } from '@/components/Badge'
import { TautanTombol } from '@/components/TautanTombol'
import { materiTingkatan } from '@konten/daftar-materi'
import { TINGKATAN, totalSkor } from '@/lib/tipe'
import { cariModul } from '@konten/index'

export const revalidate = 3600

export const metadata = {
  title: 'Pilih tingkatan',
  description: 'Dua tingkatan: PEMULA dan MID. Pilih sesuai pengalamanmu.',
  alternates: { canonical: '/tingkat' },
  openGraph: {
    type: 'article',
    locale: 'id_ID',
    siteName: 'JSDojo',
    title: 'Pilih tingkatan',
    description: 'Dua tingkatan: PEMULA dan MID. Pilih sesuai pengalamanmu.',
    url: '/tingkat',
  },
}

export default function Halaman() {
  return (
    /*
      DASHBOARD: 2 kolom di PC/laptop, 1 kolom di HP.
      Lihat catatan lengkap di `src/app/materi/[kode]/page.tsx` — alasannya sama:
      satu kolom selebar 768px menyisakan ruang kosong besar di layar lebar.
    */
    <main className="mx-auto w-full max-w-[1100px] px-4 pb-24 pt-10">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* ===== KIRI (1/3): JUDUL & NAVIGASI ===== */}
        <section className="border-[3px] border-tinta bg-canvas p-5 sm:p-6 lg:col-span-1">
          <TautanTombol href="/" jenis="halus" judul="Kembali ke beranda">
            ← Beranda
          </TautanTombol>

          <h1 className="mt-4 font-pixel text-4xl leading-none text-tinta">Pilih tingkatan</h1>
          <p className="mt-3 font-sans text-sm leading-relaxed text-tinta/75">
            Tingkatan menunjukkan tingkat kemahiran, bukan topik yang berbeda. Keduanya memakai
            JavaScript yang sama — bedanya seberapa besar bantuan yang diberikan.
          </p>

          <div className="mt-6 border-t-[3px] border-tinta/15 pt-5">
            <TautanTombol href="/profil" jenis="kedua" lebarPenuh judul="Buka profil dan progresmu">
              PROFIL &amp; PROGRES
            </TautanTombol>
          </div>
        </section>

        {/* ===== KANAN (2/3): DUA TINGKATAN ===== */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          {TINGKATAN.map((t) => {
            const materi = materiTingkatan(t.nomor as 1 | 2)
            const siap = materi.filter((m) => cariModul(m.kode)).length
            const totalLevel = materi.reduce((n, m) => n + m.jumlahLevel, 0)
            return (
              <div
                key={t.nomor}
                className="flex flex-col border-[3px] border-tinta bg-canvas p-5"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Badge nada="brand">TINGKAT {t.nomor}</Badge>
                  {siap > 0 && <Badge nada="lembut">BISA DIMAINKAN</Badge>}
                </div>
                <h2 className="mt-3 font-pixel text-2xl text-tinta">{t.nama}</h2>
                <p className="mt-2 flex-1 font-sans text-sm text-tinta/70">{t.ringkas}</p>
                <p className="mt-4 font-badge text-[11px] uppercase text-tinta/50">
                  {t.jumlahMateri} materi · {totalLevel} level
                </p>
                {/*
                  TOMBOL NYATA DI DALAM KARTU.

                  KENAPA TIDAK MENJADIKAN SELURUH KARTU TAUTAN SAJA: kartu yang
                  bisa diklik tidak memberi tahu pemain bahwa ia bisa diklik —
                  tidak ada yang tampak seperti tombol, tidak ada label yang
                  bisa dibaca pembaca layar sebagai satu tindakan. Tombol di
                  dalamnya menyebut tujuannya dengan jelas, dan tetap bisa
                  dibuka di tab baru.

                  Kartunya kini `<div>`, BUKAN `<Link>` yang membungkus `<a>`:
                  tautan di dalam tautan adalah HTML tidak sah, dan peramban
                  menanganinya dengan cara yang berbeda-beda.
                */}
                <TautanTombol
                  href={`/tingkat/${t.nomor}`}
                  jenis="utama"
                  judul={`Buka tingkatan ${t.nama}`}
                  lebarPenuh
                  className="mt-4"
                >
                  PILIH {t.nama}
                </TautanTombol>
              </div>
            )
          })}
        </section>
      </div>

      <p className="mt-4 border-[3px] border-tinta bg-canvas p-4 font-sans text-sm text-tinta/60">
        Setiap level diberi skor 0–
        {totalSkor({ langkah: 3, bantuan: 3, konsep: 3, kebebasan: 3 })} menurut banyaknya langkah,
        bantuan, dan kebebasan cara. Skor naik perlahan sepanjang materi, jadi kamu bisa melihat
        sendiri kemajuanmu.
      </p>
    </main>
  )
}

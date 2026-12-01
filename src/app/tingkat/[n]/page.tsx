/**
 * Daftar 8 materi dalam satu tingkatan: /tingkat/1 dan /tingkat/2
 *
 * Tingkatan berarti KESULITAN, bukan topik (keputusan pemilik yang pernah
 * salah dibaca dua kali). Karena itu judulnya menyebut tingkat kemahiran, dan
 * isinya menjelaskan apa yang bisa dilakukan pemain SETELAH menyelesaikannya
 * — bukan daftar topik kering.
 */
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Badge } from '@/components/Badge'
import { TautanTombol } from '@/components/TautanTombol'
import { DAFTAR_MATERI, materiTingkatan } from '@konten/daftar-materi'
import { cariModul } from '@konten/index'
import { TINGKATAN } from '@/lib/tipe'

export const revalidate = 3600

type Props = { params: Promise<{ n: string }> }

export function generateStaticParams() {
  return TINGKATAN.map((t) => ({ n: String(t.nomor) }))
}

export async function generateMetadata({ params }: Props) {
  const { n } = await params
  const t = TINGKATAN.find((x) => String(x.nomor) === n)
  if (!t) return { title: 'Tingkatan tidak ditemukan' }
  const alamat = `/tingkat/${t.nomor}`
  return {
    title: t.nama,
    description: t.ringkas,
    alternates: { canonical: alamat },
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      siteName: 'JSDojo',
      title: t.nama,
      description: t.ringkas,
      url: alamat,
      /* `images` eksplisit: `opengraph-image.tsx` tidak diwarisi begini halaman
         mendefinisikan `openGraph` sendiri. Lihat catatan di level/[id]. */
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: t.nama }],
    },
    /*
      TWITTER CARD eksplisit — sama alasannya dengan halaman materi: Next tidak
      menurunkan `twitter:*` dari `og:*`, jadi tanpa ini kartu tautan memakai
      judul situs generik.
    */
    twitter: {
      card: 'summary_large_image',
      title: t.nama,
      description: t.ringkas,
      images: ['/opengraph-image'],
    },
  }
}

export default async function Halaman({ params }: Props) {
  const { n } = await params
  const nomor = Number(n)
  const tingkatan = TINGKATAN.find((x) => x.nomor === nomor)
  if (!tingkatan) notFound()

  const materi = materiTingkatan(tingkatan.nomor as 1 | 2)
  const lain = TINGKATAN.find((x) => x.nomor !== nomor)!

  return (
    /*
      DASHBOARD 2 kolom di PC/laptop. Lihat `src/app/tingkat/page.tsx`.

      Kolom kanan sengaja TIDAK dibungkus bevel: delapan kartu materi sudah
      masing-masing ber-bevel, dan membungkusnya lagi menghasilkan bevel
      bersarang yang saling menutupi bayangan.
    */
    <main className="mx-auto w-full max-w-[1100px] overflow-x-hidden px-4 pb-24 pt-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ===== KIRI (1/3): JUDUL ===== */}
        <section className="px-frame self-start bg-surface-white p-6 lg:col-span-1">
          <TautanTombol href="/" jenis="halus" fisika judul="Kembali ke beranda">
            ← Beranda
          </TautanTombol>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge nada="brand">TINGKATAN {tingkatan.nomor}</Badge>
            <span className="font-sans text-xs font-semibold text-ink-secondary">
              {tingkatan.jumlahMateri} materi
            </span>
          </div>

          <h1 className="mt-3 font-pixel text-4xl leading-none text-ink-primary">
            {tingkatan.nama}
          </h1>
          <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
            {tingkatan.ringkas}
          </p>

          <div className="mt-6 border-t-[3px] border-ink-primary/15 pt-6">
            <p className="font-sans text-sm leading-relaxed text-ink-secondary">
              Ingin lihat tingkatan lain? Total seluruh aplikasi:{' '}
              {DAFTAR_MATERI.reduce((n2, m) => n2 + m.jumlahLevel, 0)} level.
            </p>
            <TautanTombol
              href={`/tingkat/${lain.nomor}`}
              jenis="kedua"
              fisika
              lebarPenuh
              judul={`Buka tingkatan ${lain.nama}`}
              className="mt-3"
            >
              {lain.nama}
            </TautanTombol>
          </div>
        </section>

        {/* ===== KANAN (2/3): DAFTAR MATERI ===== */}
        <section className="lg:col-span-2">
          <header className="border-b-[3px] border-ink-primary pb-3">
            <span className="block font-badge text-[10px] uppercase tracking-widest text-ink-secondary">
              Tingkatan {tingkatan.nomor}
            </span>
            <h2 className="mt-1 font-pixel text-2xl text-ink-primary">Materi di tingkatan ini</h2>
          </header>

          <ol className="mt-5 space-y-4">
            {materi.map((m) => {
              const siap = Boolean(cariModul(m.kode))
              return (
                <li key={m.kode} className="px-frame bg-surface-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge nada={siap ? 'brand' : 'lembut'}>{m.kode}</Badge>
                    <span className="font-pixel text-lg text-ink-primary">{m.nama}</span>
                    <span className="ml-auto font-badge text-[10px] uppercase tracking-wider tabular-nums text-ink-secondary">
                      {m.jumlahLevel} level
                    </span>
                  </div>
                  <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
                    {m.tujuan}
                  </p>

                  {/*
                    TOMBOL NYATA, bukan seluruh kartu menjadi tautan. Tautan yang
                    membungkus paragraf tidak terbaca sebagai satu tindakan oleh
                    pembaca layar, dan tidak memberi tahu pemain bahwa ia bisa
                    diklik.
                  */}
                  <TautanTombol
                    href={`/materi/${m.kode}`}
                    jenis={siap ? 'utama-gelap' : 'kedua'}
                    fisika
                    judul={`Buka materi ${m.kode} ${m.nama}`}
                    className="mt-3"
                  >
                    {siap ? `BUKA ${m.kode}` : `LIHAT ${m.kode}`}
                  </TautanTombol>
                </li>
              )
            })}
          </ol>
        </section>
      </div>
    </main>
  )
}

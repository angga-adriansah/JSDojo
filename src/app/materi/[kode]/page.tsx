/**
 * Peta level satu materi: /materi/P1
 *
 * KENAPA PETA INI SERVER-COMPONENT, TAPI STATUS SELESAI DI KLIEN:
 *   Daftar level tidak bergantung pada pemain, jadi bisa dirender statis dan
 *   tampil seketika. Tetapi "mana yang sudah selesai" hidup di localStorage
 *   yang hanya ada di peramban. Jadi kerangkanya statis, statusnya menyusul —
 *   dan kalau localStorage dilarang, peta tetap tampil tanpa status.
 */
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Badge } from '@/components/Badge'
import { SkripDataTerstruktur, kursusMateri, remahRoti } from '@/components/DataTerstruktur'
import { PetaLevel } from '@/components/PetaLevel'
import { TautanTombol } from '@/components/TautanTombol'
import { cariMateri } from '@konten/daftar-materi'
import { cariModul, semuaModul } from '@konten/index'
import { skorSah, xpLevel } from '@/lib/nilai'
import { TINGKATAN } from '@/lib/tipe'

export const revalidate = 3600

type Props = { params: Promise<{ kode: string }> }

export function generateStaticParams() {
  return semuaModul.map((m) => ({ kode: m.kode }))
}

export async function generateMetadata({ params }: Props) {
  const { kode } = await params
  const daftar = cariMateri(kode)
  if (!daftar) return { title: 'Materi tidak ditemukan' }
  const alamat = `/materi/${daftar.kode}`
  const judul = `${daftar.kode} ${daftar.nama}`
  return {
    title: judul,
    description: daftar.tujuan,
    /*
      CANONICAL: alamat resmi materi ini. Tiga belas materi lain punya pola URL
      yang sama, jadi tanpa canonical masing-masing, Google harus menebak mana
      alamat yang benar bila materi tertaut dari beberapa tempat.
    */
    alternates: { canonical: alamat },
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      siteName: 'JSDojo',
      title: judul,
      description: daftar.tujuan,
      url: alamat,
      /*
        `images` eksplisit — `opengraph-image.tsx` TIDAK diwarisi begitu halaman
        mendefinisikan `openGraph` sendiri. Terukur: tanpa baris ini,
        `/materi/P1` mengirim 0 tag gambar sementara beranda mengirim 8.
      */
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: judul }],
    },
    /*
      TWITTER CARD eksplisit — terukur lewat `parse_html.py`: sebelum perbaikan
      ini `twitter:title` masih judul situs, bukan judul materi. Next tidak
      menurunkan `twitter:*` dari `og:*`.
    */
    twitter: {
      card: 'summary_large_image',
      title: judul,
      description: daftar.tujuan,
      images: ['/opengraph-image'],
    },
  }
}

export default async function Halaman({ params }: Props) {
  const { kode } = await params
  const daftar = cariMateri(kode)
  const modul = cariModul(kode)
  if (!daftar) notFound()

  const tingkatan = TINGKATAN.find((t) => t.nomor === daftar.tingkatan)!

  // Materi yang sudah dijanjikan tetapi levelnya belum ditulis.
  if (!modul) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 pb-24 pt-10">
        <TautanTombol href={`/tingkat/${daftar.tingkatan}`} jenis="halus" fisika>
          ← {tingkatan.nama}
        </TautanTombol>
        <h1 className="mt-4 font-pixel text-3xl text-ink-primary">
          {daftar.kode} — {daftar.nama}
        </h1>
        <p className="mt-3 font-sans text-sm text-ink-secondary">{daftar.tujuan}</p>
        <div className="px-frame mt-6 bg-brand-soft p-4">
          <Badge nada="brand">SEGERA</Badge>
          <p className="mt-3 font-sans text-sm text-ink-primary">
            Materi ini sedang ditulis. Level pertamanya akan muncul di sini. Sementara itu, materi{' '}
            <Link href="/materi/P1" className="font-bold underline">
              P1 Variabel &amp; tipe data
            </Link>{' '}
            sudah bisa dimainkan dari awal sampai akhir.
          </p>
        </div>
      </main>
    )
  }

  const semuaLevel = modul.level.map((l) => ({
    nomor: l.nomor,
    judul: l.judul,
    // `skorSah`/`xpLevel` = rumus yang sama dengan server (`@/lib/nilai`).
    skor: skorSah(l.skor),
    xp: xpLevel(l),
  }))

  return (
    /*
      DASHBOARD 2 KOLOM DI PC/LAPTOP, 1 KOLOM DI HP.

      PERMINTAAN PEMILIK: *"khusus layout PC dan laptop yang masing-masing
      menggunakan 1 kolom buat menjadi dashboard"* — dan saat ditanya, pemilik
      memilih SEMUA halaman menjadi dashboard satu layar.

      KENAPA DUA KOLOM, BUKAN SATU KOLOM LEBAR:
        Di layar 1440px, satu kolom selebar 672px menyisakan ±380px kosong di
        kiri dan kanan. Peta level 25 kotak yang tadinya bertumpuk ke bawah
        (±1100px, harus digulir) bisa dibentangkan di kolom lebar sehingga
        SELURUH peta terlihat tanpa menggulir — itu yang membuatnya terasa
        dashboard, bukan halaman artikel.

      KENAPA KOLOM KANAN, BUKAN DI ATAS:
        Pemain datang ke halaman ini untuk MULAI BERMAIN. Tombol mulai dan
        ringkasan progres harus terlihat tanpa menggulir, sementara judul hanya
        perlu dibaca sekali.
    */
    <main className="mx-auto w-full max-w-[1500px] px-4 pb-24 pt-8">
      {/*
        DATA TERSTRUKTUR MATERI.

        `Course` menerangkan apa yang diajarkan; `BreadcrumbList` memberi tahu
        posisi materi ini dalam hierarki beranda -> tingkatan -> materi.
        Keduanya dirangkai lewat `@id` yang sama dengan `EducationalOrganization`
        di root layout, sehingga Google membaca SATU program belajar yang utuh.

        `CourseInfo` sengaja tidak dipakai: tipe itu dihentikan Google pada Juni
        2025. Yang masih hidup adalah `Course`.
      */}
      <SkripDataTerstruktur
        data={kursusMateri({
          kode: daftar.kode,
          nama: daftar.nama,
          tujuan: daftar.tujuan,
          jumlahLevel: modul.level.length,
        })}
      />
      <SkripDataTerstruktur
        data={remahRoti([
          { nama: 'Beranda', path: '/' },
          {
            nama: `Tingkatan ${daftar.tingkatan === 1 ? 'Pemula' : 'Menengah'}`,
            path: `/tingkat/${daftar.tingkatan}`,
          },
          { nama: daftar.nama, path: `/materi/${daftar.kode}` },
        ])}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ===== KIRI (2/3): PETA LEVEL ===== */}
        <section className="px-frame bg-surface-white p-5 lg:col-span-2 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge nada="brand">{daftar.kode}</Badge>
            <Badge>{tingkatan.nama}</Badge>
            <span className="font-sans text-sm text-ink-secondary">{modul.level.length} level</span>
          </div>

          <h1 className="mt-3 font-pixel text-3xl leading-tight text-ink-primary">{daftar.nama}</h1>
          <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">{daftar.tujuan}</p>

          <div className="mt-6">
            <PetaLevel kodeMateri={modul.kode} tahap={modul.tahap} level={semuaLevel} />
          </div>
        </section>

        {/* ===== KANAN (1/3): AKSI & INFORMASI ===== */}
        <aside className="flex flex-col gap-4 lg:col-span-1">
          <div className="px-frame bg-surface-white p-5">
            <TautanTombol
              href={`/tingkat/${daftar.tingkatan}`}
              jenis="halus"
              fisika
              judul={`Kembali ke ${tingkatan.nama}`}
            >
              ← {tingkatan.nama}
            </TautanTombol>

            <div className="mt-4">
              {/*
                `utama-gelap`, bukan `utama`: label putih di atas pink hanya
                4,01:1 dan gagal WCAG AA untuk teks 14px. Tinta gelap di atas
                pink mencapai 4,68:1.
              */}
              <TautanTombol href={`/level/${modul.kode}-1`} jenis="utama-gelap" fisika lebarPenuh>
                MULAI DARI LEVEL 1
              </TautanTombol>
            </div>

            <p className="mt-3 font-sans text-xs leading-relaxed text-ink-secondary">
              Tidak ada lompat level: setiap level terbuka setelah yang
              sebelumnya selesai.
            </p>
          </div>

          <div className="px-frame bg-surface-white p-5">
            <h2 className="font-pixel text-base text-ink-primary">Isi materi ini</h2>
            <ol className="mt-3 space-y-2">
              {modul.tahap.map((namaTahap, i) => (
                <li key={namaTahap} className="flex gap-2 font-sans text-sm text-ink-secondary">
                  {/*
                    Nomor urut memakai Silkscreen, bukan `text-brand`: pink di
                    atas putih 4,01:1, gagal untuk teks 12px.
                  */}
                  <span aria-hidden="true" className="font-badge text-xs text-ink-secondary">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{namaTahap}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="px-frame bg-surface-white p-5">
            {/*
              TUJUAN YANG BENAR. Sebelumnya tautan ini menunjuk
              `/materi/${modul.kode}` — halaman yang sedang dibuka. Pemain
              menekan tombol berlabel PROFIL lalu tidak ke mana-mana.
            */}
            <TautanTombol href="/profil" jenis="kedua" fisika lebarPenuh judul="Buka profil dan progresmu">
              PROFIL &amp; PROGRES
            </TautanTombol>
          </div>
        </aside>
      </div>
    </main>
  )
}

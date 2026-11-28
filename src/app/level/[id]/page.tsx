/**
 * Halaman satu level: /level/P1-7
 *
 * KENAPA ID BERBENTUK "P1-7" DAN BUKAN UUID:
 *   Level ditentukan sepenuhnya oleh konten (materi + nomor), bukan oleh baris
 *   database. Dengan id yang bisa dibaca, alamat level bisa ditebak, dibagikan,
 *   dan diuji tanpa database — dan `generateStaticParams` bisa membangun
 *   semuanya saat build. Database hanya menyimpan PROGRES, bukan level.
 */
import { notFound } from 'next/navigation'

import { HalamanLevel } from '@/components/HalamanLevel'
import { cariModul, semuaModul } from '@konten/index'

export const revalidate = 3600

type Props = { params: Promise<{ id: string }> }

/** Memecah "P1-7" menjadi kode materi dan nomor level. */
export function pecahIdLevel(id: string): { kode: string; nomor: number } | null {
  const cocok = id.match(/^([PM]\d+)-(\d+)$/)
  if (!cocok) return null
  const nomor = Number(cocok[2])
  if (!Number.isInteger(nomor) || nomor < 1) return null
  return { kode: cocok[1], nomor }
}

/**
 * Semua level yang sudah ditulis dibangkitkan saat build.
 *
 * Keuntungannya besar untuk target kecepatan: halaman level menjadi berkas
 * statis di CDN, sehingga perpindahan antar level tidak menunggu server.
 */
export function generateStaticParams() {
  return semuaModul.flatMap((m) => m.level.map((l) => ({ id: `${m.kode}-${l.nomor}` })))
}

export async function generateMetadata({ params }: Props) {
  const { id } = await params
  const pecahan = pecahIdLevel(id)
  const materi = pecahan ? cariModul(pecahan.kode) : undefined
  const level = materi?.level.find((l) => l.nomor === pecahan?.nomor)
  if (!level) return { title: 'Level tidak ditemukan — JSDojo' }
  return {
    title: `${level.judul} — ${materi!.kode} — JSDojo`,
    description: level.instruksi.slice(0, 150),
  }
}

export default async function Halaman({ params }: Props) {
  const { id } = await params
  const pecahan = pecahIdLevel(id)
  if (!pecahan) notFound()

  const materi = cariModul(pecahan.kode)
  if (!materi) notFound()
  if (pecahan.nomor > materi.level.length) notFound()

  return <HalamanLevel materi={materi} nomor={pecahan.nomor} />
}

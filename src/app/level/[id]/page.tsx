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

import {
  SkripDataTerstruktur,
  latihanLevel,
  remahRoti,
} from '@/components/DataTerstruktur'
import { HalamanLevel, type LevelTampil, type MateriTampil } from '@/components/HalamanLevel'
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
  if (!level) return { title: 'Level tidak ditemukan' }
  const alamat = `/level/${materi!.kode}-${level.nomor}`
  const judulOg = `${level.judul} — ${materi!.kode}`

  /*
    ==================================================================
    noindex UNTUK LEVEL DI LUAR 5 PERTAMA — KEAMANAN, BUKAN SEO
    ==================================================================

    Kunci level hanya bisa diperiksa DI PERAMBAN: progres pemain tanpa akun
    hidup di `localStorage`, yang tidak ada di server. Akibatnya HTML server
    untuk level ke-6 dan seterusnya SELALU berisi instruksi soal dan jawaban
    acuan — sudah terukur: `/level/M3-15` mengirim 225 KB termasuk
    `solusiAcuan` kepada siapa pun yang memintanya.

    Isi HTML itu tidak bisa dicegah tanpa membuang seluruh halaman dari CDN
    statis (lihat catatan di `HalamanLevel`). Yang BISA dicegah: mesin pencari
    mengindeks 400 halaman yang isinya jawaban latihan. Itu bukan sekadar
    soal peringkat — itu membocorkan bahan ujian ke indeks publik.

    BATASNYA 5, DAN ITU BUKAN ANGKA KARANGAN: keputusan D2 menyebut pemain
    boleh bermain tanpa akun "untuk 5 level pertama" (dijanjikan di beranda,
    dan dipakai `AMBANG_AJAKAN` di `AjakanMasuk`). Lima level pertama per
    materi tetap boleh diindeks supaya halaman level tetap ditemukan pencari;
    di situlah letak manfaat SEO-nya, dan di situ pula tidak ada yang perlu
    dilindungi.
  */
  const nomorKecil = level.nomor <= 5

  return {
    title: `${level.judul} — ${materi!.kode}`,
    description: level.instruksi.slice(0, 150),
    robots: nomorKecil ? undefined : { index: false, follow: true },
    /*
      CANONICAL: alamat resmi halaman ini.

      Tanpa ini, `/level/P1-1` dan `/level/P1-1/` (dengan garis miring di ujung)
      bisa dihitung Google sebagai dua halaman berbeda dengan isi sama — lalu
      keduanya bersaing di hasil pencarian dan saling menurunkan peringkat.
      Diverifikasi lewat HTTP: versi bertrailing-slash menjawab 308, jadi
      halaman aslinya memang satu.
    */
    alternates: { canonical: alamat },
    /*
      `images` WAJIB ditulis eksplisit di sini.

      `opengraph-image.tsx` memasang gambar otomatis — TAPI hanya untuk halaman
      yang tidak mendefinisikan `openGraph` sendiri. Begitu `generateMetadata`
      mengembalikan `openGraph`, Next MENGGANTI seluruh blok induk, termasuk
      gambarnya. Terukur lewat `parse_html.py` sebelum perbaikan ini:

          beranda     -> 8 tag gambar
          /profil     -> 8 tag gambar
          /level/P1-1 -> 0 tag gambar   <-- 425 halaman tanpa kartu

      Jadi tanpa baris di bawah, justru halaman level — yang paling layak
      dibagikan — yang kartunya kosong.
    */
    openGraph: {
      type: 'article',
      locale: 'id_ID',
      siteName: 'JSDojo',
      title: judulOg,
      description: level.instruksi.slice(0, 150),
      url: alamat,
      images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: judulOg }],
    },
    /*
      TWITTER CARD — diisi EKSPLISIT, bukan diwarisi.

      Terukur lewat `parse_html.py`: sebelum perbaikan ini, `twitter:title` di
      halaman level masih "JSDojo — belajar JavaScript sambil bermain" (judul
      SITUS), sementara `og:title` sudah benar "Menyapa dunia — P1". Next TIDAK
      menurunkan `twitter:*` dari `og:*` — ia hanya mewarisi dari metadata
      induk. Akibatnya kartu tautan di X menampilkan judul generik untuk 425
      halaman berbeda, dan tidak ada satu pun yang menyebut levelnya.
    */
    twitter: {
      card: 'summary_large_image',
      title: judulOg,
      description: level.instruksi.slice(0, 150),
      images: ['/opengraph-image'],
    },
  }
}

export default async function Halaman({ params }: Props) {
  const { id } = await params
  const pecahan = pecahIdLevel(id)
  if (!pecahan) notFound()

  const materi = cariModul(pecahan.kode)
  if (!materi) notFound()
  if (pecahan.nomor > materi.level.length) notFound()

  const level = materi.level[pecahan.nomor - 1]

  /*
    MEMANGKAS SEBELUM MENYEBERANG — BUKAN SESUDAH.

    `HalamanLevel` adalah Client Component, jadi props-nya diserialisasi ke
    payload RSC. Mengirim `materi` apa adanya berarti mengirim SELURUH 35 level
    materi ini, lengkap dengan `solusiAcuan`, ke setiap pengunjung halaman mana
    pun di materi tersebut. Terukur di `/level/M3-15`: markup bersih, tetapi
    payload RSC memuat `solusiAcuan` 35 kali.

    `solusiAcuan` dibuang karena komponen itu tidak pernah memakainya —
    penilaian memakai `pemeriksa`. Level tetangga dipangkas menjadi judul saja:
    hanya judul yang dipakai tombol SEBELUMNYA/BERIKUTNYA dan `jumlahLevel`.

    Level yang SEDANG dimainkan dibiarkan utuh (kecuali `solusiAcuan`), karena
    `pemeriksa`, `panggung`, `adegan`, dan `petunjuk` memang dibutuhkan di
    peramban untuk menjalankan dan menilai latihan.
  */
  const materiTampil: MateriTampil = {
    kode: materi.kode,
    tingkatan: materi.tingkatan,
    urutan: materi.urutan,
    nama: materi.nama,
    tujuan: materi.tujuan,
    tahap: materi.tahap,
    level: materi.level.map((l) =>
      l.nomor === level.nomor
        ? (() => {
            const { solusiAcuan: _dibuang, ...sisa } = l
            return sisa
          })()
        : ({ nomor: l.nomor, judul: l.judul } as LevelTampil),
    ),
  }

  /*
    DATA TERSTRUKTUR LATIHAN.

    `LearningResource` menerangkan satu latihan, dan `isPartOf` merangkainya ke
    `Course` materi induknya. Inilah yang membuat 425 halaman level terbaca
    sebagai SATU program belajar, bukan ratusan halaman lepas tanpa hubungan.

    Diletakkan di sini, bukan di `generateMetadata`: metadata hanya menerima
    objek terbatas, sedangkan JSON-LD perlu elemen `<script>` sungguhan di
    dalam dokumen.
  */
  return (
    <>
      <SkripDataTerstruktur
        data={latihanLevel({
          kode: materi.kode,
          nomor: level.nomor,
          judul: level.judul,
          instruksi: level.instruksi,
        })}
      />
      <SkripDataTerstruktur
        data={remahRoti([
          { nama: 'Beranda', path: '/' },
          { nama: `Tingkatan ${materi.tingkatan === 1 ? 'Pemula' : 'Menengah'}`, path: `/tingkat/${materi.tingkatan}` },
          { nama: materi.nama, path: `/materi/${materi.kode}` },
          { nama: level.judul, path: `/level/${materi.kode}-${level.nomor}` },
        ])}
      />
      <HalamanLevel materi={materiTampil} nomor={pecahan.nomor} />
    </>
  )
}
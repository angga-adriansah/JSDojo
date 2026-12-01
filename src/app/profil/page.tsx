/**
 * HALAMAN PROFIL & PROGRES: /profil
 *
 * PERMINTAAN PEMILIK: "ada manajemen khusus user juga, yang menampilkan progres
 * grafik, level user, nama user, profile user".
 *
 * KENAPA SERVER COMPONENT:
 *   Seluruh isinya berasal dari akun (nama, email, XP, progres). Membacanya di
 *   server berarti pemain melihat angka yang SUDAH benar pada tampilan pertama
 *   — bukan angka nol yang berubah sekejap kemudian. Itu juga menghilangkan
 *   satu permintaan jaringan tambahan.
 *
 * KENAPA HALAMAN INI TETAP BERGUNA TANPA LOGIN:
 *   Pemain boleh bermain tanpa akun (keputusan D2). Kalau /profil langsung
 *   mengalihkan ke /masuk, pemain yang penasaran kehilangan kesempatan melihat
 *   seberapa jauh ia sudah berjalan. Karena itu: belum login → tampilkan
 *   profil "tamu" dengan ajakan masuk, bukan pengalihan paksa.
 */
import { redirect } from 'next/navigation'

import { AvatarProfil } from '@/components/AvatarProfil'
import { GrafikBatang, type BatangData } from '@/components/GrafikBatang'
import { KartuStatistik } from '@/components/KartuStatistik'
import { LevelPemain } from '@/components/LevelPemain'
import { ProgresTamu } from '@/components/ProgresTamu'
import { TautanTombol } from '@/components/TautanTombol'
import { TombolKeluar } from '@/components/TombolKeluar'
import { TombolMasuk } from '@/components/TombolMasuk'
import { cariModul } from '@konten/index'
import { DAFTAR_MATERI } from '@konten/daftar-materi'
import { auth } from '@/lib/auth'
import { gelarLevel, hitungLevel } from '@/lib/level'
import { prisma, isDatabaseConfigured } from '@/lib/prisma'

export const metadata = {
  title: 'Profil',
  description: 'Progres, level, dan statistik belajarmu.',
  /*
    `noindex` — PENGAMAN BERLAPIS, BUKAN PENGGANTI `robots.txt`.

    `/profil` berisi nama, email, dan progres pribadi pemain. Alamatnya sama
    untuk semua orang tetapi isinya berbeda per pemain, sehingga tidak ada
    gunanya di indeks pencarian — dan berisiko: cuplikan hasil pencarian bisa
    memuat nama atau statistik seseorang.

    `robots.txt` hanya mencegah CRAWL, bukan mencegah INDEKS: halaman yang
    dilarang tetapi masih tertaut dari halaman lain bisa tetap masuk indeks
    tanpa cuplikan. Karena itu `noindex` di sini wajib, dan keduanya dipakai
    bersama.
  */
  robots: { index: false, follow: false },
  /*
    CANONICAL untuk halaman `noindex`.

    Tanpa ini, `/profil` mewarisi `canonical: '/'` dari root layout — menunjuk
    ke BERANDA. Itu keliru dua kali: alamatnya bukan beranda, dan bila suatu
    saat `noindex` dilepas, Google akan menganggap seluruh isi profil sebagai
    salinan beranda. Canonical harus selalu menunjuk DIRINYA SENDIRI.
  */
  alternates: { canonical: '/profil' },
}

/** Harus selalu segar: XP berubah setiap level selesai. */
export const dynamic = 'force-dynamic'

type BarisProgres = { levelId: string; selesaiPada: Date }

/**
 * Menghitung rentetan hari belajar berturut-turut.
 *
 * CARA KERJA: kumpulkan tanggal unik (tanpa jam), urutkan menurun, lalu hitung
 * berapa hari berurutan tanpa bolong sampai hari ini.
 *
 * KENAPA TIDAK MEMBANDINGKAN "kemarin" SAJA: pemain yang belajar 30 hari
 * berturut-turut berhak melihat angka 30, bukan 1. Membandingkan hanya dengan
 * kemarin akan selalu menghasilkan 1 atau 0.
 *
 * KENAPA HARI INI DIHITUNG DARI AWAL HARI LOKAL: memakai selisih milidetik
 * membuat "hari" berganti pada jam yang salah (dan berbeda untuk tiap pemain).
 */
function hitungStreak(tanggalSelesai: Date[]): number {
  if (tanggalSelesai.length === 0) return 0

  const hariDari = (d: Date) => {
    const lokal = new Date(d.getFullYear(), d.getMonth(), d.getDate())
    return lokal.getTime()
  }

  const hariUnik = [...new Set(tanggalSelesai.map(hariDari))].sort((a, b) => b - a)

  const SEHARI = 24 * 60 * 60 * 1000
  const hariIni = hariDari(new Date())

  /*
    Rentetan boleh dimulai KEMARIN. Kalau pemain belum belajar hari ini tetapi
    belajar kemarin, rentetannya belum putus — ia masih punya sisa hari ini
    untuk melanjutkan. Memulai hanya dari hari ini akan menampilkan 0 dan
    membuat pemain merasa usahanya kemarin hangus.
  */
  const mulai = hariUnik[0]
  if (mulai !== hariIni && mulai !== hariIni - SEHARI) return 0

  let streak = 1
  for (let i = 1; i < hariUnik.length; i += 1) {
    if (hariUnik[i - 1] - hariUnik[i] === SEHARI) streak += 1
    else break
  }
  return streak
}

export default async function Halaman() {
  const sesi = await auth()
  const pengguna = sesi?.user

  // ---------------------------------------------------------------------
  // BELUM LOGIN — profil tamu, bukan pengalihan paksa.
  // ---------------------------------------------------------------------
  if (!pengguna?.id) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <div className="px-frame bg-canvas p-6 sm:p-8">
          <p className="font-badge text-[11px] uppercase tracking-wider text-ink-secondary">Profil</p>
          <h1 className="mt-2 font-pixel text-3xl leading-none text-ink-primary">Kamu belum masuk</h1>

          <p className="mt-4 font-sans text-sm leading-relaxed text-ink-secondary">
            Progresmu saat ini tersimpan di peramban ini. Masuk dengan Google
            untuk menyimpannya ke akun, lalu lanjutkan dari perangkat mana pun.
          </p>

          {/*
            ANGKANYA HARUS DITAMPILKAN DI SINI, BUKAN HANYA DIJANJIKAN.

            Kalimat di atas memberi tahu pemain bahwa progresnya tersimpan. Tanpa
            komponen ini, janji itu tidak disertai bukti: pemain yang sudah
            menyelesaikan belasan level membuka /profil, melihat layar kosong, dan
            menyimpulkan usahanya hilang. `ProgresTamu` membaca `localStorage` —
            satu-satunya tempat progres tamu berada — lalu menampilkan XP, jumlah
            level selesai, dan rinciannya per materi.
          */}
          <ProgresTamu />

          <div className="mt-6">
            <TombolMasuk />
          </div>

          <div className="mt-4">
            <TautanTombol href="/tingkat" jenis="kedua" lebarPenuh fisika>
              LANJUT BERMAIN
            </TautanTombol>
          </div>
        </div>
      </main>
    )
  }

  // ---------------------------------------------------------------------
  // SUDAH LOGIN
  // ---------------------------------------------------------------------
  if (!isDatabaseConfigured()) {
    // Konfigurasi server belum lengkap. Dikatakan apa adanya — lebih baik
    // daripada menampilkan profil kosong yang terlihat seperti data hilang.
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <div className="px-frame bg-canvas p-6">
          <h1 className="font-pixel text-2xl text-ink-primary">Profil belum bisa dimuat</h1>
          <p className="mt-3 font-sans text-sm text-ink-secondary">
            Database di server ini belum dikonfigurasi. Progresmu tetap aman di
            peramban.
          </p>
        </div>
      </main>
    )
  }

  let baris: BarisProgres[] = []
  let xpTersimpan = 0
  let galatDb = false

  try {
    const data = await prisma.user.findUnique({
      where: { id: pengguna.id },
      select: {
        xp: true,
        progres: { select: { levelId: true, selesaiPada: true } },
      },
    })
    if (data) {
      xpTersimpan = data.xp
      baris = data.progres
    }
  } catch (e) {
    console.error('[/profil] gagal membaca progres:', e)
    galatDb = true
  }

  if (galatDb) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <div className="px-frame bg-canvas p-6">
          <h1 className="font-pixel text-2xl text-ink-primary">Progres belum bisa dimuat</h1>
          <p className="mt-3 font-sans text-sm text-ink-secondary">
            Server sedang tidak bisa dihubungi. Coba muat ulang halaman ini.
          </p>
          <TautanTombol href="/tingkat" jenis="kedua" className="mt-4" fisika>
            KEMBALI BERMAIN
          </TautanTombol>
        </div>
      </main>
    )
  }

  // --- Perhitungan ------------------------------------------------------
  const level = hitungLevel(xpTersimpan)

  /** Jumlah level selesai per kode materi, dari `levelId` ("P1-7"). */
  const selesaiPerMateri = new Map<string, number>()
  for (const b of baris) {
    const kode = b.levelId.split('-')[0]
    selesaiPerMateri.set(kode, (selesaiPerMateri.get(kode) ?? 0) + 1)
  }

  const dataGrafik: BatangData[] = DAFTAR_MATERI.map((m) => {
    const modul = cariModul(m.kode)
    return {
      label: m.kode,
      nama: m.nama,
      nilai: selesaiPerMateri.get(m.kode) ?? 0,
      maks: modul?.level.length ?? m.jumlahLevel,
      aktif: (selesaiPerMateri.get(m.kode) ?? 0) > 0,
    }
  })

  const totalSelesai = baris.length
  const totalLevel = DAFTAR_MATERI.reduce((n, m) => n + m.jumlahLevel, 0)
  const streak = hitungStreak(baris.map((b) => b.selesaiPada))

  const SEHARI = 24 * 60 * 60 * 1000
  const awalHariIni = new Date()
  awalHariIni.setHours(0, 0, 0, 0)
  const selesaiHariIni = baris.filter((b) => b.selesaiPada.getTime() >= awalHariIni.getTime()).length
  const selesaiPekanIni = baris.filter((b) => b.selesaiPada.getTime() >= Date.now() - 7 * SEHARI).length

  return (
    <main className="mx-auto w-full max-w-[1500px] px-4 pb-24 pt-8">
      {/*
        DASHBOARD 2 KOLOM DI PC/LAPTOP, 1 KOLOM DI HP.
        Permintaan pemilik: layout PC/laptop menjadi dashboard. Di `lg` ke atas,
        kolom kiri memuat identitas & level, kolom kanan memuat grafik & angka.
      */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* ===== KOLOM KIRI: IDENTITAS ===== */}
        <section className="px-frame bg-canvas p-5 lg:col-span-1">
          <AvatarProfil nama={pengguna.name ?? 'Pemain'} gambar={pengguna.image ?? null} />

          <h1 className="mt-4 font-pixel text-2xl leading-tight text-ink-primary">
            {pengguna.name ?? 'Pemain'}
          </h1>
          <p className="mt-1 break-all font-sans text-sm text-ink-secondary">{pengguna.email}</p>

          <div className="mt-3">
            <span className="border-2 border-ink-primary bg-brand-soft px-2 py-1 font-badge text-[10px] uppercase text-ink-primary">
              {gelarLevel(level.level)}
            </span>
          </div>

          <div className="mt-5 border-t-[3px] border-ink-primary/15 pt-5">
            <LevelPemain data={level} />
          </div>

          <div className="mt-5 flex flex-col gap-2 border-t-[3px] border-ink-primary/15 pt-5">
            <TautanTombol href="/tingkat" jenis="utama-gelap" lebarPenuh fisika>
              LANJUT BERMAIN
            </TautanTombol>
            <TombolKeluar />
          </div>
        </section>

        {/* ===== KOLOM KANAN: PROGRES ===== */}
        <section className="flex flex-col gap-4 lg:col-span-2">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <KartuStatistik label="Level selesai" nilai={totalSelesai} satuan={`/ ${totalLevel}`} />
            <KartuStatistik label="Total XP" nilai={level.totalXp} />
            <KartuStatistik label="Hari ini" nilai={selesaiHariIni} />
            <KartuStatistik label="Rentetan" nilai={streak} satuan="hari" />
          </div>

          <div className="px-frame bg-canvas p-5">
            <h2 className="font-pixel text-lg text-ink-primary">Progres per materi</h2>
            <p className="mt-1 font-sans text-sm text-ink-secondary">
              Berapa level yang sudah kamu selesaikan di tiap materi.
            </p>
            <div className="mt-4">
              <GrafikBatang data={dataGrafik} judul="Level selesai per materi" />
            </div>
          </div>

          <div className="px-frame bg-canvas p-5">
            <h2 className="font-pixel text-lg text-ink-primary">Minggu ini</h2>
            <p className="mt-2 font-sans text-sm text-ink-secondary">
              Kamu menyelesaikan <strong className="text-ink-primary">{selesaiPekanIni} level</strong> dalam
              tujuh hari terakhir
              {streak > 0 ? (
                <>
                  , dan belajar {streak} hari berturut-turut.
                </>
              ) : (
                '. Selesaikan satu level hari ini untuk memulai rentetan.'
              )}
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}

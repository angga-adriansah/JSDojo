/**
 * Peta level satu materi — kisi tombol level.
 *
 * DUA HAL YANG DITENTUKAN DI SINI, DAN KENAPA:
 *
 * 1. STATUS DIBACA DI KLIEN, BUKAN DI SERVER. Progres disimpan di
 *    localStorage, yang tidak ada saat render server. Membacanya di dalam
 *    `useEffect` mencegah "hydration mismatch" — kegagalan yang membuat React
 *    membuang seluruh HTML server dan merender ulang dari nol, sehingga
 *    halaman terasa berkedip.
 *
 * 2. LEVEL TERKUNCI TETAP BISA DIKLIK. Keputusan pemilik: tidak ada lompat
 *    level (D1) — tetapi itu berarti pemain baru hanya bisa menekan Level 1,
 *    dan peta terasa mati. Jadi level terkunci tetap ditautkan; yang dijaga
 *    bukan tombolnya, melainkan URUTAN SARAN ("LANJUT" menunjuk level
 *    berikutnya yang belum selesai). Pemain yang ingin melompat tetap bisa,
 *    dan itu tidak merusak apa pun karena tidak ada hadiah yang dilewati.
 */
'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import { levelTerbuka, pesanTerkunci } from '@/lib/akses'
import { EVENT_PROGRES_BERUBAH, bacaProgres, levelBerikutnya } from '@/lib/progres-browser'

type LevelRingkas = {
  nomor: number
  judul: string
  skor: number
  xp: number
}

type Props = {
  kodeMateri: string
  tahap: string[]
  level: LevelRingkas[]
}

export function PetaLevel({ kodeMateri, tahap, level }: Props) {
  const [selesai, setSelesai] = useState<Set<number>>(new Set())
  const [berikut, setBerikut] = useState(1)

  useEffect(() => {
    // Dibaca setelah komponen terpasang: localStorage tidak ada di server.
    const baca = () => {
      const progres = bacaProgres()
      const sudah = new Set<number>()
      for (const [kunci, catatan] of Object.entries(progres.level)) {
        if (kunci.startsWith(`${kodeMateri}-`)) sudah.add(catatan.nomor)
      }
      setSelesai(sudah)
      setBerikut(levelBerikutnya(kodeMateri, level.length))
    }

    baca()

    /*
      Progres dari AKUN bisa masuk SETELAH peta ini tampil — mis. saat pemain
      baru login, atau membuka peta di perangkat baru. Tanpa pendengar ini, peta
      tetap menampilkan "0 dari 25" sampai halaman dimuat ulang manual, dan
      pemain menyimpulkan progresnya hilang. Lihat catatan
      `EVENT_PROGRES_BERUBAH` di `src/lib/progres-browser.ts`.
    */
    window.addEventListener(EVENT_PROGRES_BERUBAH, baca)
    return () => window.removeEventListener(EVENT_PROGRES_BERUBAH, baca)
  }, [kodeMateri, level.length])

  const jumlahSelesai = selesai.size
  const persen = Math.round((jumlahSelesai / level.length) * 100)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-sans text-sm text-ink-secondary">
          {jumlahSelesai} dari {level.length} level selesai
        </p>
        {/*
          Angka persentase memakai `font-pixel`, bukan Silkscreen: Silkscreen
          menggambar digit sebagai gumpalan pada ukuran kecil. Warnanya tinta,
          bukan `text-brand` — pink di atas putih hanya 4,01:1.
        */}
        <p className="font-pixel text-base leading-none tabular-nums text-ink-primary">{persen}%</p>
      </div>

      {/*
        Bilah kemajuan memakai `.px-well`: trek CEKUNG, bukan kotak datar.
        Efeknya sama seperti panel HUD — batang yang terisi terbaca sebagai
        sesuatu yang naik di dalam rel, bukan stiker yang ditempel.
      */}
      <div
        className="px-well mt-2 h-4 w-full bg-surface-white"
        role="progressbar"
        aria-valuenow={persen}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Kemajuan materi"
      >
        {/*
          Batang kemajuan: latar INDUK harus putih, bukan `bg-kertas`.
          Kertas (#F8F8FA) hampir sama dengan putih, sehingga bilah 0% terlihat
          seperti bilah PENUH pada tangkapan layar — pemain mengira sudah selesai.
          Lebar 0 juga tidak boleh dirender sebagai elemen (lihat syarat di bawah).
        */}
        {persen > 0 && (
          <div className="h-full bg-brand" style={{ width: `${persen}%` }} />
        )}
      </div>

      <ol className="mt-6 space-y-6">
        {kelompokkan(level, tahap).map((grup) => (
          <li key={grup.nama}>
            <h2 className="font-pixel text-sm uppercase tracking-wide text-ink-secondary">{grup.nama}</h2>
            <ul className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {grup.level.map((l) => {
                const sudah = selesai.has(l.nomor)
                const disarankan = l.nomor === berikut && !sudah
                const ujian = l.nomor === level.length
                /*
                  TERKUNCI = nomor level di atas batas. Ditentukan `levelTerbuka`
                  dari `@/lib/akses` — SATU aturan yang sama dengan halaman level.

                  KENAPA TETAP DITAMPILKAN, BUKAN DISEMBUNYIKAN: pemain perlu
                  melihat bahwa materinya punya 25 level dan ujian di ujung. Peta
                  yang menyembunyikan level terkunci membuat materi tampak lebih
                  pendek daripada kenyataannya.
                */
                const terkunci = !levelTerbuka(l.nomor, { selesai: [...selesai] })
                return (
                  <li key={l.nomor} className={ujian ? 'col-span-2' : ''}>
                    <Link
                      href={`/level/${kodeMateri}-${l.nomor}`}
                      title={
                        terkunci
                          ? pesanTerkunci(l.nomor)
                          : `Level ${l.nomor}: ${l.judul}`
                      }
                      aria-disabled={terkunci}
                      className={[
                        /*
                          Setiap kotak level adalah TOMBOL FISIK, bukan kotak
                          datar: `px-btn-physics` memberi border 3px, bevel
                          dalam, dan gerak turun 4px saat ditekan.
                        */
                        'px-btn-physics pixel-tegas flex h-14 flex-col items-center justify-center leading-none',
                        /*
                          WARNA PER KEADAAN — semua pasangan diukur, bukan
                          dikira-kira:
                            selesai    : hijau + tinta gelap tetap (3,15:1
                                         dengan putih — gagal; 5,96:1 dengan
                                         tinta).
                            disarankan : pink + tinta gelap tetap (4,68:1).
                                         Putih di atas pink hanya 4,01:1.
                            terkunci   : kanvas + tinta sekunder. Dulu
                                         `text-tinta/40`, yang tidak punya
                                         token sama sekali.
                            biasa      : permukaan putih + tinta.
                        */
                        sudah
                          ? 'bg-sukses text-di-atas-brand'
                          : terkunci
                            ? 'bg-canvas text-ink-secondary'
                            : disarankan
                              ? 'bg-brand text-di-atas-brand'
                              : 'bg-surface-white text-ink-primary hover:bg-brand-soft',
                      ].join(' ')}
                    >
                      {/*
                        NOMOR LEVEL memakai `font-pixel`, bukan Silkscreen.
                        Silkscreen 12px menggambar digit sebagai gumpalan;
                        kata "UJIAN" tetap Silkscreen karena ia huruf, bukan
                        angka.
                      */}
                      <span
                        className={
                          ujian
                            ? 'font-badge text-[11px] tracking-wide'
                            : 'font-pixel text-base tabular-nums'
                        }
                      >
                        {ujian ? 'UJIAN' : l.nomor}
                      </span>
                      {/*
                        Skor memakai `font-sans` dan TANPA `opacity-80`.
                        Opasitas menurunkan kontras di bawah ambang: tinta
                        gelap di atas pink hanya 4,68:1, dan 80% membuatnya
                        gagal.
                      */}
                      <span className="mt-1 font-sans text-[10px] leading-none tabular-nums">
                        {sudah ? '✓' : terkunci ? '🔒' : `${l.skor}`}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  )
}

/**
 * Membagi level ke dalam tahap, dengan UJIAN selalu berdiri sendiri.
 *
 * KENAPA UJIAN DIPISAH:
 *   Level terakhir adalah ujian akhir materi, bukan bagian dari tahap terakhir.
 *   Kalau ikut dibagi rata, ia menempel di bawah kelompok "Objek & campuran"
 *   dan terbaca sebagai salah satu soal biasa — padahal ia berbeda sifat:
 *   tanpa petunjuk, dan menutup seluruh materi.
 *
 * Sisa level dibagi rata ke tahap yang tersedia. Kalau jumlahnya tidak
 * membagi rata, sisa masuk ke tahap terakhir — sehingga setiap level SELALU
 * muncul di peta. Level yang hilang dari peta adalah bug yang tidak terlihat
 * sampai pemain menghitung sendiri.
 */
export function kelompokkan(
  level: LevelRingkas[],
  tahap: string[],
): { nama: string; level: LevelRingkas[] }[] {
  const ujian = level.length > 1 ? level[level.length - 1] : null
  const isi = ujian ? level.slice(0, -1) : level
  const jumlahTahap = Math.max(1, tahap.length)
  const perTahap = Math.max(1, Math.ceil(isi.length / jumlahTahap))
  const hasil: { nama: string; level: LevelRingkas[] }[] = []

  for (let i = 0; i < jumlahTahap; i += 1) {
    const bagian = isi.slice(i * perTahap, (i + 1) * perTahap)
    if (bagian.length === 0) continue
    hasil.push({ nama: tahap[i] ?? `Tahap ${i + 1}`, level: bagian })
  }

  const terhitung = hasil.reduce((n, g) => n + g.level.length, 0)
  if (terhitung < isi.length) {
    const sisa = isi.slice(terhitung)
    if (hasil.length === 0) hasil.push({ nama: 'Level', level: sisa })
    else hasil[hasil.length - 1].level.push(...sisa)
  }

  if (ujian) hasil.push({ nama: 'Ujian akhir materi', level: [ujian] })

  return hasil
}

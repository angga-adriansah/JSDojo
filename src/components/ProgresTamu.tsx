'use client'

/**
 * PROGRES TAMU — angka progres yang tersimpan di peramban ini saja.
 *
 * ==========================================================================
 * KENAPA KOMPONEN INI ADA
 * ==========================================================================
 *
 * Sebelum ini, `/profil` bagi pemain yang belum masuk hanya menampilkan kartu
 * "Kamu belum masuk" — tanpa satu angka pun. Padahal kalimat di kartu yang
 * sama menjanjikan *"Progresmu saat ini tersimpan di peramban ini."*
 *
 * Aplikasi memberi tahu pemain bahwa progresnya ada, lalu tidak menunjukkan
 * apa pun. Pemain yang sudah menyelesaikan belasan level membuka profil,
 * melihat layar kosong, dan menyimpulkan usahanya hilang. Itu bukan sekadar
 * tampilan kurang lengkap — itu janji yang dilanggar.
 *
 * ==========================================================================
 * KENAPA HARUS KOMPONEN KLIEN
 * ==========================================================================
 *
 * Sumber datanya `localStorage`, dan `localStorage` tidak ada di server.
 * Halaman profil adalah Server Component sehingga tidak bisa membacanya
 * sendiri; ia hanya bisa menitipkan bagian ini kepada komponen klien.
 *
 * ==========================================================================
 * KENAPA DIBACA DI DALAM `useEffect`, BUKAN SAAT RENDER
 * ==========================================================================
 *
 * Membaca `localStorage` saat render membuat hasil di server (selalu kosong)
 * berbeda dengan hasil di klien (berisi data). React lalu membuang HTML server
 * dan merender ulang dari nol: halaman berkedip, dan angka progres sempat
 * tampil nol sebelum berubah. Membacanya sesudah terpasang membuat semua
 * ketidakcocokan itu tidak pernah terjadi. Ini pola yang sama dengan
 * `AjakanMasuk` (`src/components/AjakanMasuk.tsx`).
 *
 * ==========================================================================
 * KENAPA ANGKANYA TIDAK DITEBAK
 * ==========================================================================
 *
 * Semua angka dihitung dari `bacaProgres()` — modul yang sama yang dipakai
 * untuk MENULIS progres di halaman level. Tidak ada angka tetap di sini, jadi
 * tampilan ini mustahil "benar" saat pemain belum menyelesaikan apa pun dan
 * salah setelah ia menyelesaikannya.
 */
import { useEffect, useState } from 'react'

import { bacaProgres, totalXpBrowser } from '@/lib/progres-browser'
import { gelarLevel, hitungLevel } from '@/lib/level'
import { DAFTAR_MATERI } from '@konten/daftar-materi'

type Ringkas = {
  jumlahLevel: number
  xp: number
  level: { nomor: number; gelar: string }
  /** Jumlah level selesai per kode materi, mis. `{ P1: 3, P2: 1 }`. */
  perMateri: Record<string, number>
}

const KOSONG: Ringkas = { jumlahLevel: 0, xp: 0, level: { nomor: 1, gelar: '' }, perMateri: {} }

/**
 * `null` berarti belum dibaca (efek belum berjalan). Selama itu komponen
 * menampilkan kerangka kosong — BUKAN angka nol, karena nol terbaca sebagai
 * "progresmu hilang" bagi pemain yang sebenarnya sudah menyelesaikan level.
 */
export function ProgresTamu() {
  const [ringkas, setRingkas] = useState<Ringkas | null>(null)

  useEffect(() => {
    const progres = bacaProgres()
    const perMateri: Record<string, number> = {}
    for (const catatan of Object.values(progres.level)) {
      perMateri[catatan.materi] = (perMateri[catatan.materi] ?? 0) + 1
    }

    const xp = totalXpBrowser()
    /*
      `hitungLevel()` mengembalikan objek lengkap (level, xpDiLevel, persen, …),
      sedangkan `gelarLevel()` menerima ANGKA level saja. Versi pertama komponen
      ini menulis `gelarLevel(hitungLevel(xp))` — `tsc` menolaknya. Yang benar:
      hitung sekali, ambil `level`-nya, lalu beri ke `gelarLevel`.
    */
    const level = hitungLevel(xp).level

    setRingkas({
      jumlahLevel: Object.keys(progres.level).length,
      xp,
      level: { nomor: level, gelar: gelarLevel(level) },
      perMateri,
    })
  }, [])

  /* Belum terbaca: tampilkan kartu dengan tempat angka yang masih kosong. */
  const data = ringkas ?? KOSONG
  const sudahDibaca = ringkas !== null

  return (
    <div className="mt-6 border-t-[3px] border-ink-primary/15 pt-5">
      <p className="font-badge text-[11px] uppercase tracking-wider text-ink-secondary">
        Progres di perangkat ini
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-3">
        <div className="px-frame bg-surface-white p-3">
          <dt className="font-badge text-[10px] uppercase text-ink-secondary">XP</dt>
          <dd className="mt-1 font-pixel text-2xl text-ink-primary">
            {sudahDibaca ? data.xp : '—'}
          </dd>
        </div>
        <div className="px-frame bg-surface-white p-3">
          <dt className="font-badge text-[10px] uppercase text-ink-secondary">Level selesai</dt>
          <dd className="mt-1 font-pixel text-2xl text-ink-primary">
            {sudahDibaca ? data.jumlahLevel : '—'}
          </dd>
        </div>
      </dl>

      {sudahDibaca && data.jumlahLevel > 0 && (
        <>
          <p className="mt-3 font-sans text-sm text-ink-secondary">
            Gelar: <span className="font-badge text-ink-primary">{data.level.gelar}</span> (level{' '}
            {data.level.nomor})
          </p>

          {/*
            DIRINCI PER MATERI, bukan satu angka total saja. Pemain bisa melihat
            MATERI MANA yang tertinggal — angka total tidak memberi tahu itu,
            dan justru itu yang ia butuhkan untuk melanjutkan.
            Daftar materinya mengikuti urutan resmi `DAFTAR_MATERI`, bukan
            urutan kunci objek, supaya tampilannya sama setiap kali dibuka.
          */}
          <ul className="mt-3 space-y-1">
            {DAFTAR_MATERI.filter((m) => (data.perMateri[m.kode] ?? 0) > 0).map((m) => (
              <li
                key={m.kode}
                className="flex items-baseline justify-between gap-3 font-sans text-sm text-ink-secondary"
              >
                <span className="truncate">
                  <span className="font-badge text-[11px] text-ink-secondary">{m.kode}</span> {m.nama}
                </span>
                <span className="shrink-0 font-badge text-[11px] text-ink-secondary">
                  {data.perMateri[m.kode]}/{m.jumlahLevel}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      {sudahDibaca && data.jumlahLevel === 0 && (
        <p className="mt-3 font-sans text-sm text-ink-secondary">
          Belum ada level yang selesai di perangkat ini. Mulai dari level pertama — tidak perlu akun.
        </p>
      )}
    </div>
  )
}

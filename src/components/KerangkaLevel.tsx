/**
 * KERANGKA HALAMAN LEVEL — pengganti sementara selama kunci level diperiksa.
 *
 * ==========================================================================
 * MASALAH YANG DISELESAIKAN (terukur, bukan ditebak)
 * ==========================================================================
 *
 * Kunci level hanya bisa diperiksa DI PERAMBAN: progres pemain tanpa akun
 * hidup di `localStorage`, yang tidak ada di server. Konsekuensinya HTML server
 * tidak boleh berisi isi level — kalau berisi, soal dan jawaban acuan terbaca
 * siapa pun lewat "View Source" (pernah terjadi: 225 KB per halaman).
 *
 * Jadi HTML server berisi layar "Memeriksa level…" yang pendek. Lalu, setelah
 * hidrasi, halaman level yang sebenarnya muncul. Terukur:
 *
 *     t=  150 ms  main  630 px  h1 "Memeriksa level…"
 *     t= 1772 ms  main 1700 px  h1 "Menyapa dunia"
 *
 * Lompatan 1070 px. `PerformanceObserver` mencatat CLS 0,2667 — jauh di atas
 * ambang "baik" Google (0,1). Pemain melihat halaman berubah wujud ~1,7 detik
 * setelah tampil. `min-h-[70vh]` TIDAK memperbaikinya sama sekali: angkanya
 * tetap 0,2667, karena tinggi minimum hanya memindahkan titik mulai.
 *
 * ==========================================================================
 * CARA KERJANYA
 * ==========================================================================
 *
 * Kerangka ini MENIRU tata letak halaman level — kepala, grid dua kolom,
 * panel penjelasan — dengan tinggi yang sama seperti aslinya, tetapi tanpa
 * satu huruf pun isi soal, tanpa editor, dan tanpa `solusiAcuan`.
 *
 * Angka-angkanya DIUKUR dari halaman P1-1 yang sudah dirender (1440×900):
 *
 *     kepala (badge + judul + skor)   134 px
 *     grid baris pertama (adegan+kode) 718 px
 *     panel penjelasan (baris kedua)   688 px
 *
 * Kerangka tidak akan pernah persis sama untuk semua level — panjang kode dan
 * panjang penjelasan berbeda-beda. Yang penting: lonjakannya tidak lagi dari
 * sepertiga layar menjadi dua layar penuh, melainkan beberapa puluh piksel.
 *
 * ==========================================================================
 * KENAPA TIDAK MEMAKAI `Suspense` + `loading.tsx`
 * ==========================================================================
 *
 * Itu tidak menyelesaikan masalahnya. `loading.tsx` juga dirender SERVER, jadi
 * ia pun tidak tahu kunci mana yang terbuka — dan Next tidak mendukung konten
 * statis per-pengguna. Kunci tetap harus diputuskan di peramban; yang bisa
 * diperbaiki hanyalah BENTUK layar sementaranya.
 */
import { TautanTombol } from '@/components/TautanTombol'

import type { MateriTampil } from './HalamanLevel'

export function KerangkaLevel({
  pesan,
  materi,
}: {
  /** `null` = masih memeriksa; berisi = level memang terkunci. */
  pesan: string | null
  materi: MateriTampil
}) {
  return (
    <>
      {/* KEPALA — 134 px di halaman asli: badge, judul, dan baris skor. */}
      <div
        data-kerangka="kepala"
        className="px-frame flex min-h-[134px] flex-col justify-center bg-surface-white p-4"
      >
        <p className="font-badge text-[11px] uppercase tracking-wider text-ink-secondary">
          Level {materi.kode}
        </p>
        <h1 className="mt-1 font-pixel text-2xl leading-tight text-ink-primary">
          {pesan ? 'Level ini masih terkunci' : 'Memeriksa level…'}
        </h1>
        {pesan ? (
          <p className="mt-2 font-sans text-sm text-ink-secondary">{pesan}</p>
        ) : (
          <p className="mt-2 font-sans text-sm text-ink-secondary">
            Sebentar ya, kami memeriksa progresmu di perangkat ini.
          </p>
        )}
      </div>

      {/*
        GRID DUA KOLOM — 718 px. Di layar besar kolom kiri (adegan) dan kanan
        (kode) berdampingan; di layar kecil bertumpuk. Kerangka mengikuti bentuk
        yang sama supaya peralihan ke isi asli tidak mengubah susunan.
      */}
      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-start">
        <div
          data-kerangka="adegan"
          className="min-h-[300px] border-[3px] border-ink-primary/15 bg-canvas/60 lg:min-h-[718px]"
          aria-hidden="true"
        />
        <div
          data-kerangka="kode"
          className="min-h-[220px] border-[3px] border-ink-primary/15 bg-canvas/60 lg:min-h-[718px]"
          aria-hidden="true"
        />
      </div>

      {/*
        PANEL PENJELASAN — 688 px, membentang penuh. Hanya ditampilkan saat
        level MEMANG terkunci, karena pemain butuh jalan keluar. Saat masih
        "memeriksa", panel ini sekadar ruang kosong: tidak ada gunanya membaca
        apa pun yang mungkin berubah sepersekian detik lagi.
      */}
      {pesan ? (
        <div className="px-frame mt-4 bg-surface-white p-6 pb-52 lg:pb-60">
          <p className="font-sans text-ink-secondary">
            Level {materi.kode} punya {materi.level.length} level. Selesaikan level
            sebelumnya dulu, ya.
          </p>
          <TautanTombol
            href={`/materi/${materi.kode}`}
            judul={`Daftar level ${materi.nama}`}
            fisika
            className="mt-6"
          >
            Kembali ke daftar level
          </TautanTombol>
        </div>
      ) : (
        <div
          data-kerangka="penjelasan"
          className="mt-4 min-h-[280px] border-[3px] border-ink-primary/15 bg-canvas/60 pb-52 lg:min-h-[688px] lg:pb-60"
          aria-hidden="true"
        />
      )}
    </>
  )
}

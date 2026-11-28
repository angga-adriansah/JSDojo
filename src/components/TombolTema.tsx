'use client'

import { useEffect, useState } from 'react'

/**
 * TOMBOL GANTI SIANG / MALAM.
 *
 * PERMINTAAN PEMILIK: "buat toggle mode dark, jika dark maka akan menjadi malam".
 *
 * ==================================================================
 * KENAPA TEMA DITULIS SEBAGAI ATRIBUT, BUKAN KELAS `dark:`
 * ==================================================================
 *
 * Seluruh warna aplikasi berasal dari token CSS (`--color-canvas`,
 * `--color-ink-primary`, `--pemandangan-*`). Mode malam hanya MENIMPA nilai
 * token itu di `[data-tema='malam']`. Akibatnya:
 *
 *   1. **Tidak ada satu pun kelas `dark:` yang perlu ditulis.** Ratusan elemen
 *      ikut berubah tanpa disentuh. Kalau memakai pendekatan `dark:`, setiap
 *      elemen butuh kelas tambahan, dan satu elemen yang terlewat = satu kotak
 *      putih menyala di tengah halaman gelap.
 *   2. **Pemandangan ikut berubah.** `PemandanganPixel` memakai
 *      `var(--pemandangan-*)`, jadi matahari menjadi bulan dan langit menjadi
 *      berbintang tanpa file gambar kedua.
 *
 * ==================================================================
 * KENAPA TEMA DIBACA SEBELUM RENDER (skrip di `layout.tsx`)
 * ==================================================================
 *
 * Kalau tema baru dibaca di `useEffect`, mula-mula halaman selalu digambar
 * TERANG, lalu berkedip menjadi gelap. Kedipan itu terlihat seperti bug, dan
 * pada mode malam justru paling menyilaukan. Karena itu `layout.tsx` menaruh
 * skrip kecil di `<head>` yang menulis `data-tema` SEBELUM elemen `<body>`
 * dicat. Komponen ini hanya perlu membaca hasilnya.
 */

const KUNCI = 'jsdojo:tema'

export type Tema = 'siang' | 'malam'

/** Membaca tema yang sudah dipasang skrip awal di `<html>`. */
function temaSekarang(): Tema {
  if (typeof document === 'undefined') return 'siang'
  return document.documentElement.dataset.tema === 'malam' ? 'malam' : 'siang'
}

export function TombolTema({ className = '' }: { className?: string }) {
  /*
    NILAI AWAL `null`, bukan 'siang'.

    KENAPA: server merender HTML tanpa tahu tema pemain (tersimpan di
    localStorage). Kalau nilai awalnya 'siang', server mengirim ikon matahari
    dan React akan "memperbaikinya" setelah hidrasi bila temanya malam —
    kedipan ikon. Dengan `null`, tombol dirender DALAM KEADAAN TIDAK
    MENENTUKAN sampai benar-benar terpasang, lalu menampilkan ikon yang benar
    tanpa pernah salah.
  */
  const [tema, setTema] = useState<Tema | null>(null)

  useEffect(() => {
    setTema(temaSekarang())
  }, [])

  const ganti = () => {
    const berikut: Tema = temaSekarang() === 'malam' ? 'siang' : 'malam'
    document.documentElement.dataset.tema = berikut
    try {
      window.localStorage.setItem(KUNCI, berikut)
    } catch {
      /*
        localStorage bisa ditolak (mode privat, kebijakan cookie). Tema tetap
        berganti untuk sesi ini — gagal MENYIMPAN tidak boleh berarti gagal
        MENGGANTI. Diam saja: pemain tidak perlu tahu soal penyimpanan.
      */
    }
    setTema(berikut)
  }

  const malam = tema === 'malam'

  return (
    <button
      type="button"
      onClick={ganti}
      data-tombol-tema
      data-tema-aktif={tema ?? ''}
      /*
        aria-label harus menyebut AKIBATNYA, bukan keadaannya. Pembaca layar
        yang mendengar "Mode malam" tidak tahu apakah itu keadaan sekarang
        atau yang akan terjadi setelah ditekan.
      */
      aria-label={malam ? 'Ganti ke mode siang' : 'Ganti ke mode malam'}
      title={malam ? 'Ganti ke mode siang' : 'Ganti ke mode malam'}
      /*
        `aria-pressed` memberi tahu pembaca layar bahwa ini tombol SAKLAR,
        dan keadaannya sekarang. Tanpa itu, tombol ini terdengar seperti
        perintah sekali pakai.
      */
      aria-pressed={malam}
      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center border-[3px] border-ink-primary bg-surface-white text-ink-primary shadow-pixel-sm transition-transform duration-75 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${className}`}
    >
      {/*
        Ikon digambar dengan `<rect>`, bukan emoji atau ikon vektor bersudut
        lengkung: panduan §3 melarang kurva pada aset pixel.
        Saat tema belum terbaca, keduanya digambar tetapi transparan — jadi
        tidak ada lompatan ukuran saat ikon asli muncul.
      */}
      {tema === null ? (
        <span className="block h-4 w-4 opacity-0" aria-hidden="true" />
      ) : malam ? (
        <IkonBulan />
      ) : (
        <IkonMatahari />
      )}
    </button>
  )
}

/** Matahari pixel: kotak inti + delapan sinar pendek. */
function IkonMatahari() {
  return (
    <svg data-piksel viewBox="0 0 16 16" width={18} height={18} aria-hidden="true" focusable="false">
      <rect x="6" y="6" width="4" height="4" fill="#EC268F" />
      <rect x="7" y="0" width="2" height="3" fill="#141115" />
      <rect x="7" y="13" width="2" height="3" fill="#141115" />
      <rect x="0" y="7" width="3" height="2" fill="#141115" />
      <rect x="13" y="7" width="3" height="2" fill="#141115" />
      <rect x="2" y="2" width="2" height="2" fill="#141115" />
      <rect x="12" y="2" width="2" height="2" fill="#141115" />
      <rect x="2" y="12" width="2" height="2" fill="#141115" />
      <rect x="12" y="12" width="2" height="2" fill="#141115" />
    </svg>
  )
}

/**
 * Bulan sabit pixel.
 *
 * KENAPA TIDAK MEMAKAI `currentColor` UNTUK SEMUA BAGIAN: bulan perlu dua
 * warna (badan terang + bayangan pemotong) supaya terbaca sebagai sabit, bukan
 * sebagai lingkaran penuh. Bayangan pemotong memakai warna permukaan tombol
 * supaya terlihat seperti "dipotong", bukan seperti noda.
 */
function IkonBulan() {
  return (
    <svg data-piksel viewBox="0 0 16 16" width={18} height={18} aria-hidden="true" focusable="false">
      {/* Badan bulan */}
      <rect x="3" y="2" width="7" height="12" fill="#FDE047" />
      <rect x="2" y="4" width="3" height="8" fill="#FDE047" />
      <rect x="5" y="1" width="4" height="1" fill="#FDE047" />
      <rect x="5" y="14" width="4" height="1" fill="#FDE047" />
      {/* Pemotong: warna latar tombol, membuat bentuk sabit */}
      <rect x="7" y="3" width="5" height="10" fill="var(--color-surface-white)" />
      <rect x="6" y="5" width="3" height="6" fill="var(--color-surface-white)" />
      {/* Bintang kecil di samping bulan */}
      <rect x="12" y="4" width="2" height="2" fill="#FDE047" />
      <rect x="11" y="12" width="2" height="2" fill="#FDE047" />
    </svg>
  )
}

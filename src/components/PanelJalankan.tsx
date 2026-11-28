/**
 * Panel "JALANKAN" — menjalankan kode pemain dan menampilkan hasilnya.
 *
 * ATURAN YANG DIJAGA:
 *
 * 1. SANDBOX DIBUAT SEKALI per panel, bukan sekali per klik. Membuat iframe
 *    butuh ±40–90 ms; kalau dibuat ulang tiap klik, tombol JALANKAN terasa
 *    lambat (target pemilik < 200 ms).
 *
 * 2. Selama kode berjalan, tombol DINONAKTIFKAN. Kalau tidak, pemain bisa
 *    menekan berulang dan hasil percobaan lama muncul sebagai hasil baru.
 *
 * 3. Galat ditampilkan sebagai pesan bahasa Indonesia yang menyebut MASALAHNYA,
 *    bukan nama galat JavaScript mentah. Pemain PEMULA tidak tahu arti
 *    "is not defined".
 */
'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { Tombol } from '@/components/Tombol'
import type { Penjalan } from '@/lib/sandbox/jalankan'
import { buatPenjalan } from '@/lib/sandbox/jalankan'

export type HasilTampil = {
  log: string[]
  galat: string | null
  nilai: Record<string, unknown>
}

type Props = {
  /** Kode yang akan dijalankan. */
  kode: string
  /** Dipanggil setiap kali kode selesai dijalankan (untuk penilaian). */
  onHasil?: (hasil: HasilTampil) => void
  /** Variabel yang perlu diambil untuk pemeriksa `nilai`. */
  namaAmbil?: string[]
  /** Label tombol. */
  label?: string
}

export function PanelJalankan({ kode, onHasil, namaAmbil = [], label = 'JALANKAN' }: Props) {
  const wadahRef = useRef<HTMLDivElement>(null)
  const penjalanRef = useRef<Penjalan | null>(null)
  const [sedangJalan, setSedangJalan] = useState(false)
  /*
    TIDAK ADA LAGI STATE `hasil`.

    Dulu hasil disimpan di sini karena kotak hasil di bawah tombol perlu
    menggambarnya. Sejak kotak itu dihapus (permintaan pemilik: "hapus saja,
    cukup menggunakan asisten"), hasil hanya diteruskan ke `onHasil` dan
    `HalamanLevel` yang menyampaikannya lewat balon asisten. Menyimpan salinan
    di sini hanya akan menjadi data mati yang menyesatkan pembaca berikutnya.
  */

  // Sandbox disiapkan sekali saat panel dipasang, lalu dibuang saat dilepas.
  // Kalau tidak dibuang, iframe tertinggal di dokumen setiap kali pemain
  // berpindah level.
  useEffect(() => {
    if (!wadahRef.current) return
    penjalanRef.current = buatPenjalan(wadahRef.current)
    return () => {
      penjalanRef.current?.buang()
      penjalanRef.current = null
    }
  }, [])

  const jalankan = useCallback(async () => {
    if (!penjalanRef.current || sedangJalan) return
    setSedangJalan(true)

    try {
      const keluaran = await penjalanRef.current.jalankan(kode, namaAmbil)
      onHasil?.({
        log: keluaran.log,
        galat: keluaran.galat ? rapikanGalat(keluaran.galat) : null,
        nilai: keluaran.nilai,
      })
    } finally {
      setSedangJalan(false)
    }
  }, [kode, namaAmbil, onHasil, sedangJalan])

  return (
    <div className="mt-3">
      <div className="flex flex-wrap items-center gap-2">
        <Tombol onClick={jalankan} nonaktif={sedangJalan} aria-busy={sedangJalan}>
          {sedangJalan ? 'MENJALANKAN…' : label}
        </Tombol>
        <span className="text-xs text-tinta/60">
          Kode dijalankan di perambanmu sendiri, tidak dikirim ke server.
        </span>
      </div>

      {/*
        WADAH IFRAME SANDBOX — tetap tidak terlihat, tetapi WAJIB ada.

        Ini bukan tampilan: di sinilah kode pemain benar-benar dijalankan, di
        dalam iframe yang terkurung. Menghapusnya berarti perintah JALANKAN
        tidak melakukan apa pun.
      */}
      <div ref={wadahRef} className="pointer-events-none absolute h-0 w-0 overflow-hidden" />

      {/*
        KOTAK HASIL SUDAH DIHAPUS — DIGANTI BALON ASISTEN.

        PERMINTAAN PEMILIK:
          "ini hapus saja, cukup menggunakan asisten saja untuk memastikan kode
           berhasil eror, perlu perbaikan menggunakan popup pesan balon"

        Kotak ini dulu menampilkan keluaran console, pesan galat, dan kalimat
        "Kode berjalan, tetapi tidak menampilkan apa pun." Pemilik menilainya
        sebagai panel kedua yang bersaing dengan asisten: dua tempat berbeda
        yang memberi tahu hal yang sama, dan pemain harus memilih mana yang
        dibaca.

        Sekarang hasilnya hanya lewat SATU jalur — balon asisten naga di sudut
        layar. `onHasil` tetap dipanggil seperti sebelumnya, jadi
        `HalamanLevel` yang menentukan apa yang dikatakan asisten. Tidak ada
        informasi yang hilang: galat, keluaran kosong, dan jawaban salah
        semuanya tetap disampaikan, hanya oleh satu suara.
      */}
    </div>
  )
}

/**
 * Mengubah galat JavaScript menjadi kalimat yang bisa ditindaklanjuti.
 *
 * KENAPA: "tidakAda is not defined" tidak memberitahu pemain PEMULA apa yang
 * harus dilakukan. Pesan di bawah menyebut nama variabelnya dan menyarankan
 * satu langkah perbaikan.
 */
export function rapikanGalat(galat: string): string {
  const tidakAda = galat.match(/^(\w+) is not defined/)
  if (tidakAda) {
    return `variabel "${tidakAda[1]}" belum dibuat. Periksa ejaan namanya, atau buat dulu dengan let/const.`
  }

  const bukanFungsi = galat.match(/^(\w+) is not a function/)
  if (bukanFungsi) {
    return `"${bukanFungsi[1]}" bukan fungsi yang bisa dipanggil. Periksa cara penulisannya.`
  }

  if (/Unexpected token|Unexpected end of input|Invalid or unexpected/.test(galat)) {
    return 'ada tanda kurung, kutip, atau titik koma yang belum ditutup. Periksa baris terakhir kodemu.'
  }

  if (/sudah dideklarasikan|already been declared|Identifier .* has already/.test(galat)) {
    return 'nama variabel itu sudah dipakai. Ganti namanya, atau ubah isinya tanpa let/const lagi.'
  }

  if (/Assignment to constant/.test(galat)) {
    return 'variabel yang dibuat dengan const tidak bisa diubah. Pakai let kalau nilainya perlu berubah.'
  }

  if (/Waktu habis/.test(galat)) return galat

  return galat
}

/**
 * PANEL PENJELASAN MATERI — "ilmu"-nya dulu, baru soalnya.
 *
 * PERMINTAAN PEMILIK:
 *   "di setiap materi yang dipelajari harus ada penjelasan mengenai materinya,
 *    seperti fungsi variabel, cara penggunaannya, contoh menulisnya, tetapi
 *    pada soal yang diselesaikan harus beda case."
 *
 * KENAPA PANEL INI TERBUKA OTOMATIS, BUKAN DISEMBUNYIKAN DI BALIK TOMBOL:
 *   Pemain yang baru membuka level belum tahu apa pun. Kalau penjelasannya
 *   harus diklik dulu, ia akan langsung menulis kode asal-asalan lalu menekan
 *   JALANKAN — dan belajar lewat coba-coba tanpa pernah paham. Penjelasan
 *   adalah bagian dari level, bukan lampiran.
 *
 * KENAPA TETAP BISA DILIPAT:
 *   Pada level ke-20, pemain yang sudah paham tidak perlu membaca ulang
 *   definisi variabel setiap kali. Tombol lipat menghormati itu, dan pilihan
 *   lipatannya DISIMPAN supaya tidak perlu diulang tiap level.
 *
 * KENAPA CONTOH DIBERI HASILNYA:
 *   Kode contoh tanpa hasil adalah teks mati. Dengan hasilnya ("-> 30"),
 *   pemain bisa menebak dulu lalu mencocokkan — itu satu putaran belajar yang
 *   utuh tanpa harus mengetik apa pun.
 */
'use client'

import { useCallback, useEffect, useState } from 'react'

import type { PenjelasanMateri } from '@/lib/tipe'

/** Kunci localStorage untuk mengingat pilihan lipat. */
const KUNCI_LIPAT = 'jsdojo:penjelasan-terlipat'

export function PanelPenjelasan({
  penjelasan,
  judul,
}: {
  penjelasan: PenjelasanMateri
  /** Judul level — dipakai sebagai label pembuka. */
  judul: string
}) {
  const [terlipat, setTerlipat] = useState(false)
  const [siap, setSiap] = useState(false)

  /*
    Pilihan lipat dibaca SESUDAH render pertama.

    Kenapa tidak dibaca langsung di `useState` awal: nilai awal harus sama
    antara render server dan render klien. Membaca localStorage saat inisialisasi
    membuat keduanya berbeda, dan React melaporkan "hydration mismatch" —
    sudah pernah terjadi di komponen lain dan membuat halaman berkedip.
  */
  useEffect(() => {
    try {
      const tersimpan = window.localStorage.getItem(KUNCI_LIPAT)
      if (tersimpan === '1') setTerlipat(true)
    } catch {
      // localStorage bisa dilarang (mode privat ketat). Bukan alasan untuk
      // menggagalkan halaman — penjelasan tetap tampil terbuka.
    }
    setSiap(true)
  }, [])

  const ubahLipat = useCallback(() => {
    setTerlipat((lama) => {
      const baru = !lama
      try {
        window.localStorage.setItem(KUNCI_LIPAT, baru ? '1' : '0')
      } catch {
        // Diabaikan dengan sengaja: gagal menyimpan pilihan bukan kesalahan.
      }
      return baru
    })
  }, [])

  return (
    <section
      data-penjelasan
      /*
        `bg-penjelasan` ADALAH TOKEN, BUKAN HEX MENTAH.

        CACAT YANG DIPERBAIKI (terlihat langsung oleh pemilik di mode malam):
        kelas ini dulu `bg-[#FFFBEB]` — kuning kertas yang ditulis mati. Di mode
        malam latarnya tetap kuning terang, sementara seluruh teks di dalamnya
        memakai `text-tinta` yang berubah menjadi terang (#F3EFF5). Hasilnya
        panel kuning dengan tulisan nyaris putih: hampir tidak terbaca.

        KENAPA TIDAK CUKUP MENAMBAH KELAS `dark:`: mode malam di aplikasi ini
        bekerja dengan MENIMPA NILAI TOKEN, bukan dengan kelas `dark:`. Warna
        hex mentah berada di luar sistem itu, jadi ia tidak pernah ikut berubah.
        Setiap hex mentah pada elemen berteks adalah calon cacat yang sama.
      */
      className="px-frame bg-penjelasan"
      aria-labelledby="judul-penjelasan"
    >
      <button
        type="button"
        onClick={ubahLipat}
        aria-expanded={!terlipat}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <h2 id="judul-penjelasan" className="font-pixel text-sm uppercase text-ink-primary">
          Sebelum mulai: {judul}
        </h2>
        <span
          aria-hidden="true"
          className="shrink-0 border-[2px] border-ink-primary bg-surface-white px-1.5 leading-none font-bold text-ink-primary"
        >
          {terlipat ? '+' : '−'}
        </span>
      </button>

      {/* `siap` menahan isi sampai pilihan lipat terbaca, supaya tidak ada
          kedipan "terbuka lalu menutup" pada render kedua. */}
      {siap && !terlipat && (
        <div className="border-t-[3px] border-ink-primary/15 px-4 pt-3 pb-4">
          {/* APA ITU */}
          <p className="font-sans text-sm leading-relaxed text-ink-primary">{penjelasan.konsep}</p>

          {/* UNTUK APA */}
          <div className="mt-3">
            <h3 className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
              Untuk apa
            </h3>
            <p className="mt-1 font-sans text-sm leading-relaxed text-ink-primary">
              {penjelasan.fungsi}
            </p>
          </div>

          {/* CARA PAKAI */}
          <div className="mt-3">
            <h3 className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
              Cara menulisnya
            </h3>
            <p className="mt-1 font-sans text-sm leading-relaxed text-ink-primary">
              {penjelasan.caraPakai}
            </p>
          </div>

          {/* CONTOH — kasusnya SENGAJA beda dari soal */}
          <div className="mt-3">
            <h3 className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
              Contoh
            </h3>
            <p className="mt-1 font-sans text-sm leading-relaxed text-ink-primary">
              {penjelasan.contoh.keterangan}
            </p>
            <pre className="px-well mt-2 overflow-x-auto bg-surface-white px-3 py-2">
              <code className="font-mono text-[13px] leading-relaxed whitespace-pre text-ink-primary">
                {penjelasan.contoh.kode}
              </code>
            </pre>
            <p className="mt-1 font-mono text-[12px] text-ink-secondary">
              hasil: {penjelasan.contoh.hasil}
            </p>
          </div>

          {/* JEBAKAN — kesalahan yang paling sering */}
          {penjelasan.jebakan && penjelasan.jebakan.length > 0 && (
            <div className="mt-3">
              <h3 className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
                Sering keliru
              </h3>
              <ul className="mt-1 space-y-1">
                {penjelasan.jebakan.map((j, i) => (
                  <li key={i} className="font-sans text-sm leading-relaxed text-ink-primary">
                    <span aria-hidden="true" className="mr-1 text-ink-secondary">
                      ✕
                    </span>
                    {j}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

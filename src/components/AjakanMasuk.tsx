'use client'

import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

import { bacaProgres } from '@/lib/progres-browser'

import { TautanTombol } from './TautanTombol'

/**
 * AJAKAN MENYIMPAN PROGRES SETELAH 5 LEVEL SELESAI.
 *
 * =====================================================================
 * KEPUTUSAN PEMILIK (D2)
 * =====================================================================
 *
 * Login TIDAK dipaksa di awal. Pemain boleh langsung bermain tanpa akun.
 * Setelah ia menyelesaikan 5 level, barulah ditawarkan — pada titik itu ia
 * sudah punya sesuatu yang berharga untuk disimpan, sehingga tawarannya masuk
 * akal. Menawarkan lebih awal berarti meminta kepercayaan sebelum memberi
 * manfaat apa pun.
 *
 * =====================================================================
 * KENAPA INI KARTU, BUKAN DIALOG MODAL
 * =====================================================================
 *
 * Dialog modal di tengah layar memutus alur bermain: pemain harus menutupnya
 * dulu sebelum bisa mengetik lagi. Kartu di kolom kode bisa diabaikan sambil
 * terus bermain, dan tidak perlu tombol "tutup" yang harus diingat.
 *
 * =====================================================================
 * KENAPA HANYA MUNCUL SEKALI PER PERANGKAT
 * =====================================================================
 *
 * Pemain yang sudah menolak tawaran ini akan melihatnya lagi di setiap level
 * berikutnya — dan itu berubah dari "ajakan" menjadi "gangguan". Penolakan
 * disimpan supaya tawarannya tidak diulang. Kalau ia berubah pikiran, tombol
 * "Masuk" di navbar tetap ada.
 */

const KUNCI_TOLAK = 'jsdojo:tolak-ajakan-masuk:v1'

/** Jumlah level yang harus selesai sebelum ajakan ini muncul. Lihat D2. */
export const AMBANG_AJAKAN = 5

type Props = {
  /** Benar bila ajakan ini sudah tidak relevan — mis. pemain baru saja lulus. */
  nonaktif?: boolean
}

export function AjakanMasuk({ nonaktif = false }: Props) {
  const { status } = useSession()
  const [jumlah, setJumlah] = useState(0)
  const [ditolak, setDitolak] = useState(true)

  useEffect(() => {
    /*
      Dibaca setelah komponen terpasang. `localStorage` tidak ada di server, dan
      membacanya saat render membuat HTML server dan klien berbeda — React lalu
      membuang seluruh HTML itu dan merender ulang dari nol (halaman berkedip).
    */
    try {
      const mentah = window.localStorage.getItem(KUNCI_TOLAK)
      setDitolak(Boolean(mentah))
    } catch {
      // Penyimpanan diblokir (mode privat). Anggap sudah ditolak: lebih baik
      // tidak menawarkan apa pun daripada galat di tengah pelajaran.
      setDitolak(true)
    }
    setJumlah(Object.keys(bacaProgres().level).length)
  }, [])

  /*
    TIDAK DITAMPILKAN bila:
      - sesi masih dibaca (`loading`) — supaya tidak berkedip pada pemain yang
        sudah login,
      - pemain sudah masuk (`authenticated`) — progresnya sudah tersimpan,
      - belum mencapai ambang, atau ia sudah menolak.
  */
  const tampil =
    !nonaktif &&
    status === 'unauthenticated' &&
    !ditolak &&
    jumlah >= AMBANG_AJAKAN

  if (!tampil) return null

  return (
    <aside
      data-ajakan-masuk
      className="px-frame mt-4 bg-surface-white p-4"
    >
      <p className="font-pixel text-sm text-ink-primary">Simpan progresmu, yuk</p>
      <p className="mt-2 font-sans text-sm leading-relaxed text-ink-secondary">
        Kamu sudah menyelesaikan {jumlah} level. Progres ini baru tersimpan di
        peramban ini — kalau kamu berganti perangkat atau membersihkan data
        peramban, angkanya hilang. Masuk dengan Google supaya tersimpan di akunmu.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <TautanTombol href="/masuk" judul="Masuk dengan akun Google" fisika>
          Masuk &amp; simpan
        </TautanTombol>
        <button
          type="button"
          onClick={() => {
            try {
              window.localStorage.setItem(KUNCI_TOLAK, '1')
            } catch {
              /* Penyimpanan diblokir — cukup sembunyikan untuk sesi ini. */
            }
            setDitolak(true)
          }}
          className="font-sans text-sm text-ink-secondary underline underline-offset-2 hover:text-ink-primary"
        >
          Nanti saja
        </button>
      </div>
    </aside>
  )
}

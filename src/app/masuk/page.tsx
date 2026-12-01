/**
 * Halaman masuk: /masuk
 *
 * KEPUTUSAN PEMILIK (D2): login TIDAK dipaksakan di awal. Ia ditawarkan
 * setelah Level 5 materi pertama, dan halaman ini adalah tujuannya.
 *
 * KENAPA HANYA GOOGLE:
 *   Satu provider berarti tidak ada kata sandi yang perlu disimpan, direset,
 *   atau bocor dari sisi kita. Keputusan pemilik, dan alasan teknisnya nyata.
 *
 * KENAPA HALAMAN INI MENJELASKAN AKIBATNYA, BUKAN HANYA MENAMPILKAN TOMBOL:
 *   Pemain tiba di sini setelah menyelesaikan beberapa level TANPA akun. Yang
 *   ia khawatirkan bukan "bagaimana cara login", melainkan "apakah progres saya
 *   hilang". Halaman ini menjawab pertanyaan itu lebih dulu.
 */
import { TautanTombol } from '@/components/TautanTombol'
import { TombolMasuk } from '@/components/TombolMasuk'

export const metadata = {
  title: 'Masuk',
  description: 'Masuk dengan Google untuk menyimpan progresmu ke akun.',
  /*
    `noindex`: halaman login tidak punya isi yang berguna di hasil pencarian.
    Mengindeksnya membuat tautan "masuk" muncul untuk orang yang belum punya
    akun, dan bisa membingungkan crawler yang mengira itu halaman konten.
  */
  robots: { index: false, follow: true },
  alternates: { canonical: '/masuk' },
}

export default function Halaman() {
  return (
    <main className="mx-auto flex min-h-[80vh] w-full max-w-lg flex-col justify-center px-4 py-16">
      {/*
        JALAN PULANG — DI ATAS PANEL, DI LUAR KARTU.

        Tanpa ini, pemain yang membuka /masuk dari tautan mana pun hanya punya
        satu cara pergi: "LANJUT TANPA AKUN", yang melemparnya ke /tingkat.
        Pemain yang tadinya sedang di tengah level lalu ingin kembali ke level
        itu harus menavigasi ulang dari peta. Terukur di peramban: halaman ini
        TIDAK punya satu pun tautan ke beranda.

        Diletakkan di luar kartu supaya tidak bersaing dengan tombol utama:
        ini jalan keluar, bukan ajakan. `aria-label` disebut karena teksnya
        hanya "← Kembali" — pembaca layar perlu tahu kembali KE MANA.
      */}
      <div className="mb-4">
        <TautanTombol href="/" jenis="halus" judul="Kembali ke beranda" fisika>
          ← KEMBALI
        </TautanTombol>
      </div>

      {/*
        Panel berlatar solid: sejak pemandangan dipakai sebagai latar semua
        halaman, teks tanpa bidang duduk langsung di atas bulan dan bintang.
      */}
      <div className="px-frame bg-canvas p-6 sm:p-8">
        <p className="font-badge text-[11px] uppercase tracking-wider text-ink-secondary">Masuk</p>

        <h1 className="mt-2 font-pixel text-3xl leading-none text-ink-primary">Simpan progresmu</h1>

        <p className="mt-4 font-sans text-sm leading-relaxed text-ink-secondary">
          Kamu sudah bisa bermain tanpa akun. Dengan masuk, level yang sudah kamu
          selesaikan di perangkat ini <strong>ikut dipindahkan</strong> ke akunmu —
          tidak ada yang hilang.
        </p>

        <ul className="mt-5 space-y-2 font-sans text-sm text-ink-secondary">
          {[
            'Progres tersimpan, tidak hilang saat ganti perangkat.',
            'Bisa lanjut dari HP lalu lanjut lagi di laptop.',
            'Hanya butuh akun Google — tidak ada kata sandi baru.',
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <span aria-hidden="true" className="text-ink-primary">
                ▪
              </span>
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-7">
          <TombolMasuk />
        </div>

        <div className="mt-6 border-t-[3px] border-ink-primary/15 pt-5">
          <TautanTombol href="/tingkat" jenis="kedua" lebarPenuh judul="Lanjut bermain tanpa akun" fisika>
            LANJUT TANPA AKUN
          </TautanTombol>
          <p className="mt-2 text-center font-sans text-xs text-ink-secondary">
            Progresmu tetap tersimpan di peramban ini.
          </p>
        </div>
      </div>
    </main>
  )
}

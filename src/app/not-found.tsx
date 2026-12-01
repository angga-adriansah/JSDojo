/**
 * Halaman 404 — mengikuti tema, memakai pemandangan yang sama.
 *
 * KENAPA FILE INI ADA, PADAHAL 404 BAWAAN NEXT SUDAH BEKERJA:
 *   Halaman 404 bawaan Next.js berada di luar sistem desain aplikasi ini. Ia
 *   memakai latar putihnya sendiri dan teks abu bawaan, sehingga pada mode
 *   MALAM pemain melihat kotak putih menyala di tengah halaman gelap —
 *   terbukti di tangkapan layar `scripts/bukti-malam-masuk.png` sebelum file
 *   ini dibuat. Itu terlihat seperti aplikasi yang rusak, tepat pada saat
 *   pemain sudah salah alamat.
 *
 * KENAPA MEMAKAI `font-sans` UNTUK PARAGRAF:
 *   Aturan desain yang mengikat (`docs/sistem-desain-ui.md`): semua paragraf
 *   memakai font sans modern. Font pixel hanya untuk judul pendek.
 *
 * KENAPA SELURUH ISI MASUK SATU `px-frame bg-canvas`:
 *   Sebelumnya kicker "Galat 404" dan judul duduk LANGSUNG di atas pemandangan.
 *   Di mode malam, bintang dan bulan menembus sela huruf — komentar lama di
 *   berkas ini sendiri mencatat paragraf yang tertimpa bulan. Bidang solid
 *   menjamin kontras di siang maupun malam, dan bentuknya sama dengan kartu
 *   tamu `/profil` serta panel `/masuk`.
 *
 * KENAPA `TautanTombol`, BUKAN `<Link><Tombol>`:
 *   Markup lama menaruh `<button>` di dalam `<a>` — dua kontrol interaktif
 *   bersarang. `TautanTombol` adalah satu `<a>` yang tampil seperti tombol,
 *   sehingga tetap bisa dibuka di tab baru dan terbaca benar oleh pembaca layar.
 *
 * KENAPA TIDAK MEMUAT PEMANDANGAN SENDIRI:
 *   `layout.tsx` sudah memasang pemandangan di belakang SEMUA halaman,
 *   termasuk halaman ini. Menambahkannya lagi di sini akan menggambar dua
 *   pemandangan bertumpuk.
 */
import { TautanTombol } from '@/components/TautanTombol'

export const metadata = {
  title: 'Halaman tidak ditemukan',
}

export default function TidakDitemukan() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-lg flex-col justify-center px-4 py-20">
      <div className="px-frame bg-canvas p-6 sm:p-8">
        <p
          className="font-badge text-[11px] uppercase tracking-wider text-ink-secondary"
          aria-hidden="true"
        >
          Galat 404
        </p>

        <h1 className="mt-2 font-pixel text-4xl leading-none text-ink-primary">
          Halaman ini tidak ada
        </h1>

        <p className="mt-4 font-sans text-sm leading-relaxed text-ink-secondary">
          Mungkin alamatnya salah tulis, atau halamannya sudah dipindahkan. Tidak
          apa-apa — naga sudah menunjukkan jalan pulang.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <TautanTombol href="/tingkat" jenis="utama-gelap" fisika>
            PILIH TINGKATAN
          </TautanTombol>
          <TautanTombol href="/" jenis="kedua" fisika>
            KE BERANDA
          </TautanTombol>
        </div>
      </div>
    </main>
  )
}
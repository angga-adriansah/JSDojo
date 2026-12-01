/**
 * Pemilih tingkatan: /tingkat
 *
 * Hanya DUA pilihan, dan itu bukan penyederhanaan visual — itu keputusan
 * pemilik. Halaman ini sengaja tidak menampilkan daftar materi; tugasnya
 * hanya satu: memilih tingkat kesulitan.
 *
 * BENTUK (sistem `pixel-art-parallax`, lihat DESIGN.md):
 *   - panel kiri dan dua kartu tingkatan memakai `.px-frame` (bevel 16-bit);
 *   - angka materi/level duduk di trek cekung `.px-well` seperti HUD;
 *   - setiap tautan memakai fisika tombol (`fisika`), bukan bayangan statis.
 */
import { Badge } from '@/components/Badge'
import { TautanTombol } from '@/components/TautanTombol'
import { materiTingkatan } from '@konten/daftar-materi'
import { TINGKATAN, totalSkor } from '@/lib/tipe'
import { cariModul } from '@konten/index'

export const revalidate = 3600

export const metadata = {
  title: 'Pilih tingkatan',
  description: 'Dua tingkatan: PEMULA dan MID. Pilih sesuai pengalamanmu.',
  alternates: { canonical: '/tingkat' },
  openGraph: {
    type: 'article',
    locale: 'id_ID',
    siteName: 'JSDojo',
    title: 'Pilih tingkatan',
    description: 'Dua tingkatan: PEMULA dan MID. Pilih sesuai pengalamanmu.',
    url: '/tingkat',
  },
}

export default function Halaman() {
  return (
    /*
      DASHBOARD: 2 kolom di PC/laptop, 1 kolom di HP.
      Lihat catatan lengkap di `src/app/materi/[kode]/page.tsx` — alasannya sama:
      satu kolom selebar 768px menyisakan ruang kosong besar di layar lebar.

      `overflow-x-hidden` mengikuti aturan layout-shells: lapisan dekoratif
      tidak boleh memicu gulir mendatar di layar sempit.
    */
    <main className="mx-auto w-full max-w-[1100px] overflow-x-hidden px-4 pb-24 pt-10 sm:px-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* ===== KIRI (1/3): JUDUL & NAVIGASI ===== */}
        <section className="px-frame self-start bg-surface-white p-6 lg:col-span-1">
          <TautanTombol href="/" jenis="halus" fisika judul="Kembali ke beranda">
            ← Beranda
          </TautanTombol>

          <span className="mt-6 block font-badge text-[10px] uppercase tracking-widest text-ink-secondary">
            Dua tingkatan
          </span>
          <h1 className="mt-1.5 font-pixel text-4xl leading-none text-ink-primary">
            Pilih tingkatan
          </h1>
          <p className="mt-3 font-sans text-sm leading-relaxed text-ink-secondary">
            Tingkatan menunjukkan tingkat kemahiran, bukan topik yang berbeda. Keduanya memakai
            JavaScript yang sama — bedanya seberapa besar bantuan yang diberikan.
          </p>

          <div className="mt-6 border-t-[3px] border-ink-primary/15 pt-6">
            <TautanTombol
              href="/profil"
              jenis="kedua"
              fisika
              lebarPenuh
              judul="Buka profil dan progresmu"
            >
              PROFIL &amp; PROGRES
            </TautanTombol>
          </div>
        </section>

        {/* ===== KANAN (2/3): DUA TINGKATAN ===== */}
        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:col-span-2">
          {TINGKATAN.map((t) => {
            const materi = materiTingkatan(t.nomor as 1 | 2)
            const siap = materi.filter((m) => cariModul(m.kode)).length
            const totalLevel = materi.reduce((n, m) => n + m.jumlahLevel, 0)
            return (
              <div key={t.nomor} className="px-frame flex flex-col bg-surface-white p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge nada="brand">TINGKAT {t.nomor}</Badge>
                  {siap > 0 && <Badge nada="lembut">BISA DIMAINKAN</Badge>}
                </div>
                <h2 className="mt-3 font-pixel text-2xl text-ink-primary">{t.nama}</h2>
                <p className="mt-2 flex-1 font-sans text-sm leading-relaxed text-ink-secondary">
                  {t.ringkas}
                </p>

                {/*
                  DUA ANGKA, DUA SEL. Bukan kalimat "8 materi · 200 level".

                  Angka adalah janji isi, jadi ia diletakkan di trek cekung
                  `.px-well` seperti panel HUD: terpisah, sejajar, dan
                  `tabular-nums` supaya tidak bergeser saat nilainya berubah.

                  NILAI memakai `font-pixel`, BUKAN `font-badge`. Saat diukur
                  pada 3x, angka 8 di Silkscreen 18px tampil sebagai gumpalan
                  kotak-kotak yang nyaris terbaca "¤". Font pixel yang lebih
                  tebal membuat satu digit tetap satu digit.
                */}
                <dl className="px-well mt-5 grid grid-cols-2 bg-canvas">
                  <div className="border-r-[3px] border-ink-primary px-3 py-2.5">
                    <dt className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
                      Materi
                    </dt>
                    <dd className="mt-1 font-pixel text-2xl leading-none tabular-nums text-ink-primary">
                      {t.jumlahMateri}
                    </dd>
                  </div>
                  <div className="px-3 py-2.5">
                    <dt className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
                      Level
                    </dt>
                    <dd className="mt-1 font-pixel text-2xl leading-none tabular-nums text-ink-primary">
                      {totalLevel}
                    </dd>
                  </div>
                </dl>

                {/*
                  TOMBOL NYATA DI DALAM KARTU.

                  KENAPA TIDAK MENJADIKAN SELURUH KARTU TAUTAN SAJA: kartu yang
                  bisa diklik tidak memberi tahu pemain bahwa ia bisa diklik —
                  tidak ada yang tampak seperti tombol, tidak ada label yang
                  bisa dibaca pembaca layar sebagai satu tindakan. Tombol di
                  dalamnya menyebut tujuannya dengan jelas, dan tetap bisa
                  dibuka di tab baru.

                  Kartunya `<div>`, BUKAN `<Link>` yang membungkus `<a>`:
                  tautan di dalam tautan adalah HTML tidak sah.

                  `jenis="utama-gelap"`: isi pink dengan label gelap (4,68:1).
                  Label putih di atas pink hanya 4,01:1 dan gagal WCAG AA.
                */}
                <TautanTombol
                  href={`/tingkat/${t.nomor}`}
                  jenis="utama-gelap"
                  fisika
                  judul={`Buka tingkatan ${t.nama}`}
                  lebarPenuh
                  className="mt-5"
                >
                  PILIH {t.nama}
                </TautanTombol>
              </div>
            )
          })}
        </section>
      </div>

      <p className="px-frame mt-6 bg-surface-card p-5 font-sans text-sm leading-relaxed text-ink-secondary sm:px-6">
        Setiap level diberi skor 0–
        {totalSkor({ langkah: 3, bantuan: 3, konsep: 3, kebebasan: 3 })} menurut banyaknya langkah,
        bantuan, dan kebebasan cara. Skor naik perlahan sepanjang materi, jadi kamu bisa melihat
        sendiri kemajuanmu.
      </p>
    </main>
  )
}
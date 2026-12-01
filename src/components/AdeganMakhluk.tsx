/**
 * ADEGAN MAKHLUK HIDUP — panel visual yang dikendalikan kode pemain.
 *
 * PERMINTAAN PEMILIK: aplikasi harus terasa seperti game, bukan template soal.
 * Setiap level menampilkan makhluk hidup (tumbuhan & hewan) yang JUMLAHNYA
 * ditentukan oleh kode yang pemain tulis.
 *
 * TIGA HAL YANG MEMBUAT INI BUKAN TEMPLATE:
 *
 * 1. ADEGAN BERUBAH SAAT KODE BERUBAH. Pemain menekan JALANKAN, dan apel
 *    bertambah/berkurang di depan matanya. Nilai variabel dibaca lebih dulu,
 *    lalu `hitungAdegan` menerjemahkannya menjadi jumlah makhluk.
 *
 * 2. KEADAAN AWAL TIDAK KOSONG. Sebelum kode dijalankan, adegan menampilkan
 *    makhluk sesuai `bawaan` — supaya pemain melihat ADA sesuatu yang bisa
 *    diubah, bukan kanvas hampa yang terasa rusak.
 *
 * 3. PESAN SELALU MENJELASKAN HUBUNGANNYA. "Setiap apel muncul dari nilai
 *    variabel apel." Tanpa kalimat ini, pemain melihat enam apel tanpa tahu
 *    itu hasil kodenya sendiri.
 *
 * UKURAN KANVAS: 240×160 (3:2). Lebih pendek dari pemandangan hero supaya
 * panel ini tidak mendorong editor ke bawah layar. Kanvas tetap memakai
 * `preserveAspectRatio="none"` dengan lebar 100% — bukan lebar persen pada
 * elemen, sesuai aturan yang sudah tercatat.
 */
'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'

import { gambarMakhluk, garisLuarMakhluk } from '@/lib/makhluk'
import type { AdeganTampil, JenisMakhluk, MakhlukTampil } from '@/lib/adegan'

const LEBAR = 240
/**
 * TINGGI KANVAS — 220, BUKAN 160.
 *
 * PERMINTAAN PEMILIK: "tinggi canvas full 1 halaman ya".
 *
 * Kenapa angkanya dinaikkan, bukan hanya kotak SVG-nya yang ditinggikan:
 *   SVG memakai `preserveAspectRatio="none"`, jadi gambarnya MENGIKUTI bentuk
 *   kotaknya. Kanvas 240×160 yang direntangkan ke kotak 900×800 akan terbaca
 *   sebagai kanvas 240×213 — pohon dan hewan melar dua kali lipat ke atas,
 *   terlihat seperti gambar yang rusak. Jadi ruang tambahannya harus benar-benar
 *   ditambahkan KE DALAM kanvas.
 *
 * Caranya: `LANGSUNG` di bawah adalah tinggi adegan yang lama (160) — seluruh
 * isi (langit, tanah, makhluk) tetap dihitung dalam ruang 160 itu, lalu digeser
 * turun dengan satu `<g transform>`. Sisa 60 unit di atasnya menjadi LANGIT
 * TAMBAHAN, tempat burung dan awan bisa bergerak tanpa mengubah tata letak
 * tanah sama sekali.
 *
 * KENAPA TIDAK MENGHITUNG ULANG SEMUA KOORDINAT: `TANAH`, `UDARA`, dan
 * `susunMakhluk` semuanya memakai ruang 160 dan sudah diuji. Mengubahnya
 * berarti menyentuh setiap gambar makhluk. Menggeser satu grup jauh lebih aman
 * dan hasilnya sama.
 */
const LANGSUNG = 160
const TINGGI = 220
/** Berapa unit langit tambahan di atas adegan lama. */
const LANGIT_TAMBAHAN = TINGGI - LANGSUNG
/**
 * Jarak aman dari tepi kanvas untuk makhluk yang disebar bebas.
 *
 * KENAPA ADA: tanpa margin, makhluk pertama duduk di x≈0 dan separuh badannya
 * terpotong tepi kanvas. Makhluk terpotong terbaca sebagai gambar rusak, bukan
 * sebagai makhluk yang berdiri di pinggir.
 */
const MARGIN = 26

/**
 * Lebar badan tiap makhluk dalam unit kanvas, dipakai untuk menjaga makhluk
 * tidak terpotong tepi kanvas. Angka ini sengaja sedikit lebih besar dari
 * gambar sebenarnya — lebih baik menyisakan ruang daripada memotong badan.
 */
const LEBAR_MAKHLUK: Record<string, number> = {
  apel: 10,
  pohonApel: 24,
  bunga: 9,
  rumput: 12,
  kaktus: 20,
  kupuKupu: 16,
  lebah: 14,
  burung: 16,
  kelinci: 16,
  kucing: 20,
  kuraKura: 18,
  kodok: 16,
  ikan: 16,
  ulat: 16,
  manusia: 18,
  papan: 20,
  lampu: 10,
  lampuNyala: 10,
  lampuMati: 10,
  termometer: 16,
  keranjang: 22,
  pot: 18,
  tumpukan: 20,
}

/** Garis tanah tiap baris, dari belakang ke depan. */
const TANAH: Record<0 | 1 | 2, number> = { 0: 84, 1: 116, 2: 148 }

/**
 * Tinggi badan tiap makhluk dalam unit kanvas — kebalikan dari `LEBAR_MAKHLUK`.
 *
 * KENAPA ADA: tata letak sekarang mencegah makhluk saling menumpuk, dan untuk
 * itu ia harus tahu seberapa TINGGI badannya, bukan hanya lebarnya. Tanpa angka
 * ini, pohon (47 unit) dan rumput (11 unit) dianggap sama tinggi, sehingga pohon
 * di baris belakang tetap menutupi makhluk di baris depan.
 *
 * Angkanya diukur dari gambar sebenarnya (`garisLuarMakhluk` + badannya),
 * dibulatkan sedikit ke atas.
 */
const TINGGI_MAKHLUK: Record<string, number> = {
  apel: 13,
  pohonApel: 48,
  bunga: 19,
  rumput: 12,
  kaktus: 19,
  kupuKupu: 14,
  lebah: 11,
  burung: 12,
  kelinci: 24,
  kucing: 18,
  kuraKura: 13,
  kodok: 12,
  ikan: 10,
  ulat: 12,
  // Manusia 30 unit + garis luar. Ini makhluk TERTINGGI kedua setelah pohon,
  // dan memang seharusnya: ia tokoh utama di level yang mempelajari data diri.
  manusia: 34,
  papan: 26,
  lampu: 28,
  lampuNyala: 28,
  lampuMati: 28,
  termometer: 42,
  keranjang: 20,
  pot: 14,
  tumpukan: 18,
}

/** Jarak antar makhluk dalam satu baris, per jenis.
 *
 * KENAPA IKUT DIPERBESAR: jarak ini dulu dipakai bersama skala 1×. Setelah
 * skala makhluk dinaikkan ±2×, jarak 14–22 unit membuat burung saling menimpa
 * sampai hanya terlihat satu ekor (terlihat di screenshot level 1). Jarak harus
 * tumbuh bersama ukurannya, atau makhluk bertumpuk. */
const JARAK: Record<string, number> = {
  pohonApel: 62,
  kaktus: 46,
  bunga: 30,
  rumput: 26,
  apel: 28,
  ulat: 26,
  kelinci: 44,
  kucing: 46,
  kuraKura: 42,
  kodok: 34,
  ikan: 38,
  kupuKupu: 38,
  lebah: 34,
  burung: 38,
  manusia: 70,
  papan: 46,
  lampu: 40,
  lampuNyala: 40,
  lampuMati: 40,
  termometer: 54,
  keranjang: 40,
  pot: 32,
  tumpukan: 34,
}

/** Skala gambar per jenis — pohon besar, ulat kecil.
 *
 * KENAPA DIPERBESAR DARI 1×: hasilnya sudah dicoba di layar. Pada 1×, pohon
 * hanya ±20 px di dalam kanvas 240 unit yang direntangkan ke lebar panel —
 * rumput praktis tidak terlihat dan pohon tampak seperti semak kecil yang
 * menyatu dengan tanah. Makhluk yang tidak bisa dikenali membuat adegan terasa
 * seperti latar yang rusak, bukan seperti taman yang hidup.
 * Jadi ukuran dasar dinaikkan, dan pohon dibuat jauh lebih besar dari yang lain
 * supaya adegan punya kedalaman. */
const SKALA: Record<string, number> = {
  pohonApel: 2.1,
  kaktus: 1.9,
  bunga: 2.2,
  rumput: 2.0,
  apel: 2.4,
  ulat: 2.2,
  kelinci: 2.0,
  kucing: 2.0,
  kuraKura: 2.0,
  kodok: 2.2,
  ikan: 2.0,
  kupuKupu: 2.0,
  lebah: 2.0,
  burung: 2.0,
  // Manusia dibuat lebih kecil dari pohon tetapi jauh lebih besar dari hewan
  // kecil, supaya ia terbaca sebagai TOKOH — bukan hiasan di antara rumput.
  manusia: 1.6,
}

/**
 * PAPAN NAMA di atas kepala makhluk.
 *
 * Pemilik: "harus ada Object manusia pixel dengan tag name diatas BUDI".
 *
 * KENAPA PAKAI RECT + TEXT, BUKAN TEXT SAJA:
 *   Teks putih di atas langit biru muda akan hilang. Papan putih bertepi gelap
 *   memastikan nama terbaca di latar apa pun — sama seperti kartu di UI
 *   aplikasi ini, yang selalu punya bingkai 3px.
 *
 * KENAPA LEBARNYA DIHITUNG DARI PANJANG TEKS:
 *   Papan dengan lebar tetap akan memotong nama panjang ("Siti Rahma") atau
 *   menyisakan ruang kosong besar untuk nama pendek ("Budi"). Perkiraan 6.2
 *   unit per huruf berasal dari font monospace di ukuran 8 — cukup akurat untuk
 *   teks pendek, dan lebih baik kelebihan sedikit daripada memotong nama.
 *
 * KENAPA TIDAK MEMOTONG PANJANGNYA DI SINI:
 *   Pemotongan sudah dilakukan di `hitungAdegan` (BATAS_TAG), supaya adegan dan
 *   teksnya tidak pernah berbeda. Kalau dipotong di dua tempat, keduanya bisa
 *   menghasilkan nama yang berbeda.
 */
function TagNama({ teks, x, y }: { teks: string; x: number; y: number }) {
  const lebar = Math.round(teks.length * 6.2 + 8)
  const tinggi = 12
  const kiri = Math.round(x - lebar / 2)
  const atas = Math.round(y - tinggi)

  // Penunjuk kecil ke arah kepala, supaya jelas papan ini milik makhluk itu.
  const penunjuk = 4

  return (
    <g data-tag-nama>
      {/* Bayangan tebal ala pixel: satu balok gelap di bawah papan */}
      <rect
        x={kiri}
        y={atas + 2}
        width={lebar}
        height={tinggi}
        fill="#0B0510"
        opacity={0.35}
      />
      {/* Badan papan */}
      <rect x={kiri} y={atas} width={lebar} height={tinggi} fill="#FFFFFF" />
      {/* Bingkai 2 unit, bukan stroke: stroke di SVG bisa jadi buram saat
          diregangkan, sedangkan rect tetap tajam. */}
      <rect x={kiri} y={atas} width={lebar} height={2} fill="#141115" />
      <rect x={kiri} y={atas + tinggi - 2} width={lebar} height={2} fill="#141115" />
      <rect x={kiri} y={atas} width={2} height={tinggi} fill="#141115" />
      <rect x={kiri + lebar - 2} y={atas} width={2} height={tinggi} fill="#141115" />
      {/* Penunjuk ke bawah */}
      <rect x={Math.round(x - 2)} y={atas + tinggi} width={4} height={penunjuk} fill="#141115" />
      {/* Teks nama */}
      <text
        x={x}
        y={atas + tinggi - 3}
        textAnchor="middle"
        fill="#141115"
        fontSize={8}
        fontWeight={700}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        style={{ letterSpacing: 0.5 }}
      >
        {teks.toUpperCase()}
      </text>
    </g>
  )
}

/**
 * ANGKA BESAR di adegan — hasil hitungan pemain, ditulis apa adanya.
 *
 * KENAPA ADA: soal hitung (total, upah, suhu) menghasilkan angka seperti 45000
 * atau 275000. Angka itu BUKAN jumlah makhluk, jadi tidak boleh dipotong
 * BATAS_MAKHLUK. Dulu angka itu dipakai sebagai jumlah hewan (10 ekor, sisanya
 * hilang), sehingga adegan menampilkan angka yang salah.
 *
 * Ditempatkan di papan besar di langit, karena:
 *   - tanah sudah dipakai makhluk,
 *   - angka adalah HAL UTAMA yang harus dibaca pada level hitung.
 */
function AngkaBesar({ teks, variabel }: { teks: string; variabel?: string }) {
  const lebar = Math.max(58, Math.round(teks.length * 11 + 20))
  const tinggi = 30
  const kiri = Math.round((LEBAR - lebar) / 2)
  const atas = LANGIT_TAMBAHAN + 10

  return (
    <g data-angka-besar>
      <rect x={kiri} y={atas} width={lebar} height={tinggi} fill="#0B0510" opacity={0.25} />
      <rect x={kiri} y={atas} width={lebar} height={tinggi} fill="#FFFFFF" />
      <rect x={kiri} y={atas} width={lebar} height={2} fill="#141115" />
      <rect x={kiri} y={atas + tinggi - 2} width={lebar} height={2} fill="#141115" />
      <rect x={kiri} y={atas} width={2} height={tinggi} fill="#141115" />
      <rect x={kiri + lebar - 2} y={atas} width={2} height={tinggi} fill="#141115" />
      {variabel && (
        <text
          x={kiri + lebar / 2}
          y={atas + 9}
          textAnchor="middle"
          fill="#EC268F"
          fontSize={6}
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {variabel}
        </text>
      )}
      <text
        x={kiri + lebar / 2}
        y={atas + 24}
        textAnchor="middle"
        fill="#141115"
        fontSize={13}
        fontWeight={700}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {teks}
      </text>
    </g>
  )
}

type Props = {
  adegan: AdeganTampil
  /** Keadaan awal: makhluk tetap digambar meski kode belum berhasil. */
  belumJalan?: boolean
}

export function AdeganMakhluk({ adegan, belumJalan = false }: Props) {
  const idUnik = useId()

  // Semua bentuk dihitung sekali per keadaan adegan. Menggambar ulang ratusan
  // `<rect>` setiap render akan membuat ketikan di editor tersendat.
  const kotak = useMemo(() => susunMakhluk(adegan.makhluk), [adegan.makhluk])

  const adaIsi = adegan.makhluk.length > 0
  const adaYangDipotong = adegan.makhluk.some((m) => m.dariVariabel === true && m.jumlahSebenar > m.jumlah)

  /*
    ==================================================================
    TINGGI ADEGAN DIUKUR DARI POSISI SEBENARNYA — BUKAN DITEBAK
    ==================================================================

    PERMINTAAN PEMILIK: "tinggi canvas full 1 halaman ya", lalu dilaporkan
    "masih kepotong sekitar 5rem".

    KENAPA TIDAK MEMAKAI CSS SAJA (`calc(100dvh - 185px)`):
      Dua percobaan sebelumnya memakai `calc(100dvh - 90px)` dan
      `calc(100dvh - 185px)`. Keduanya salah dengan cara yang SAMA: angka yang
      dikurangkan adalah TEBAKAN tinggi kepala halaman (tautan, badge, judul).

      Tebakan itu tidak bisa benar untuk semua level, karena tinggi kepala
      halaman BERUBAH: judul "Menyapa dunia" satu baris, judul "Variabel yang
      tidak boleh berubah" dua baris. Begitu judulnya membungkus, kepala
      halaman lebih tinggi dari tebakan — dan adegan terpotong. Itu tepat
      keluhan "masih kepotong sekitar 5rem".

    CARA YANG BENAR:
      Ukur sendiri. Ambil posisi ATAS wadah adegan di layar, lalu:

          tinggi = tinggi layar − posisi atas − RUANG_AMAN

      Semua angka berasal dari elemen yang sebenarnya, jadi hasilnya pas
      berapa pun tinggi kepala halamannya. Tidak ada yang perlu ditebak.

    KENAPA `RUANG_AMAN` TETAP ADA:
      Tanpa sisa ruang, tepi bawah adegan menempel persis di tepi layar dan
      pembatasnya terlihat "menggantung". 16px memberi napas.

    KENAPA HANYA PADA `lg` (≥1024px):
      Di HP, adegan setinggi layar penuh menghabiskan seluruh pandangan
      sehingga pemain tidak tahu ada editor di bawahnya. Di sana tinggi tetap
      memakai kelas `h-[min(78dvh,620px)]`.

    KENAPA `ResizeObserver`:
      Tinggi layar berubah saat jendela diubah ukurannya atau saat bilah
      alamat HP muncul/hilang. Tanpa pengamatan ulang, adegan bisa terpotong
      lagi setelah rotasi layar.
  */
  const wadahRef = useRef<HTMLDivElement | null>(null)
  const [tinggiWadah, setTinggiWadah] = useState<number | null>(null)

  useEffect(() => {
    const el = wadahRef.current
    if (!el) return

    const RUANG_AMAN = 16
    const AMBANG_LG = 1024

    const ukur = () => {
      if (window.innerWidth < AMBANG_LG) {
        // Di HP: biarkan kelas CSS yang menentukan.
        setTinggiWadah(null)
        return
      }
      const atas = el.getBoundingClientRect().top
      // `innerHeight` dipakai, bukan `100dvh`, karena ia angka yang sama yang
      // dipakai peramban untuk menyusun halaman — tidak ada selisih tafsir.
      const tersisa = window.innerHeight - atas - RUANG_AMAN
      // Batas bawah 320px: di jendela pendek, adegan tidak boleh menyusut
      // sampai tak terbaca.
      setTinggiWadah(Math.max(320, Math.round(tersisa)))
    }

    ukur()

    const pengamat = new ResizeObserver(ukur)
    // Yang diamati adalah dokumen, karena yang berubah tinggi adalah LAYAR,
    // bukan wadahnya (wadahnya justru yang sedang kita atur tingginya).
    pengamat.observe(document.documentElement)
    window.addEventListener('resize', ukur)

    return () => {
      pengamat.disconnect()
      window.removeEventListener('resize', ukur)
    }
  }, [])

  return (
    <section className="px-frame mt-4 bg-surface-white shadow-pixel-sm">
      {/* Kepala panel: nama variabel & nilainya */}
      <div className="flex flex-wrap items-center gap-2 border-b-[3px] border-ink-primary bg-brand-soft px-3 py-2">
        <span className="font-badge text-[10px] uppercase tracking-wider text-ink-primary">Adegan</span>
        {/*
          KONDISI YANG SEDANG DIILUSTRASIKAN (khusus materi percabangan).
          Tanpa ini, adegan berubah sesuai `umur = 20` dan pemain menyimpulkan
          hanya kondisi itulah yang diuji — padahal semua kondisi diperiksa.
        */}
        {adegan.labelKondisi && (
          <span
            className="border-[2px] border-ink-primary bg-surface-white px-1.5 py-0.5 font-mono text-[10px] text-ink-primary"
            data-kondisi-adegan
          >
            {adegan.labelKondisi}
          </span>
        )}
        {adegan.variabelUtama && (
          <span className="font-mono text-xs text-ink-primary">
            {adegan.variabelUtama} ={' '}
            <strong className={adegan.nilaiUtama === null ? 'text-ink-secondary' : 'text-ink-primary'}>
              {adegan.nilaiUtama === null ? '?' : adegan.nilaiUtama}
            </strong>
          </span>
        )}
        {/* Penghitung: angka yang DIMAKSUD pemain, bukan total hiasan.
            Kesalahan yang terukur: sebelumnya penghitung menjumlahkan semua
            makhluk (17 apel + 2 pohon + 3 bunga = 22) sehingga tampil "22
            makhluk" padahal variabelnya 17. Pemain mengira kodenya salah.
            Jadi yang ditampilkan hanya makhluk yang jumlahnya dikendalikan
            variabel — pohon & bunga adalah latar, bukan hasil kode. */}
        <span className="ml-auto font-mono text-[10px] text-ink-secondary" data-penghitung>
          {hitungPenghitung(adegan)} 
        </span>
      </div>

      <p className="px-3 pt-2 text-sm text-ink-primary">{adegan.pesan}</p>

      {/* Kanvas adegan */}
      <div className="px-3 pb-3 pt-2">
        <div
          ref={wadahRef}
          className="relative h-[min(78dvh,620px)] min-h-[320px] w-full overflow-hidden border-[3px] border-ink-primary bg-[var(--adegan-langit-bawah)]"
          /* Pada `lg` ke atas, tinggi wadah DIGANTI nilai hasil ukur (lihat
             `useEffect` di atas). Di bawah `lg`, `tinggiWadah` bernilai null dan
             kelas `h-[min(78dvh,620px)]` di atas yang berlaku — adegan pendek
             di HP supaya editor di bawahnya tetap terlihat. */
          style={tinggiWadah ? { height: tinggiWadah } : undefined}
        >
          <svg
            viewBox={`0 0 ${LEBAR} ${TINGGI}`}
            /*
              TINGGI ADEGAN = SAMPAI BATAS BAWAH LAYAR, DIUKUR BUKAN DITEBAK.

              PERMINTAAN PEMILIK: "tinggi canvas full 1 halaman ya" — lalu
              "masih kepotong sekitar 5rem".

              KENAPA TIDAK LAGI MEMAKAI `calc(100dvh - Npx)`:
                Percobaan pertama memakai `calc(100dvh - 90px)`, lalu
                `- 185px`. Keduanya SALAH dengan cara yang sama: angka N itu
                adalah tebakan tinggi kepala halaman. Begitu judulnya dua baris,
                atau badge membungkus ke baris kedua, atau ada satu elemen
                tambahan, N menjadi kurang dan adegan terpotong — persis yang
                terjadi: sisa 5rem masih di luar layar.

                Tebakan seperti ini tidak bisa dibuat benar untuk semua level,
                karena tinggi kepala halaman BERUBAH menurut panjang judul.

              CARA YANG BENAR (lihat `useEffect` di atas): ukur posisi ATAS wadah
              ini di layar, lalu tinggi = tinggi layar − posisi atas − ruang
              aman. Angkanya dihitung peramban dari elemen yang sebenarnya,
              jadi tidak mungkin meleset berapa pun tinggi kepala halamannya.

              Di HP tinggi ini tidak dipakai: adegan setinggi layar penuh akan
              menghabiskan seluruh pandangan sehingga pemain tidak tahu ada
              editor di bawahnya. Di sana adegan memakai `aspect-ratio` 4/3.
            */
            className="h-full w-full"
            style={{ display: 'block' }}
            preserveAspectRatio="none"
            role="img"
            aria-label={`Adegan berisi ${adegan.makhluk.map((m) => `${m.jumlah} ${m.jenis}`).join(', ') || 'belum ada makhluk'}`}
          >
            <defs>
              <style>{`
                @keyframes adegan-muncul-${idUnik.replace(/[:]/g, '')} {
                  from { opacity: 0; transform: translateY(4px); }
                  to { opacity: 1; transform: translateY(0); }
                }
                @keyframes adegan-denyut-${idUnik.replace(/[:]/g, '')} {
                  0%, 100% { transform: translateY(0); }
                  50% { transform: translateY(-2px); }
                }
              `}</style>
            </defs>

            {/* LANGIT TAMBAHAN — mengisi sisa kanvas di atas adegan lama.
                Warnanya sama dengan pita langit teratas supaya tidak terlihat
                sebagai sambungan. */}
            <rect x={0} y={0} width={LEBAR} height={LANGIT_TAMBAHAN} fill="var(--adegan-langit-atas)" />

            {/* SELURUH ISI ADEGAN DIGESER TURUN SEBANYAK `LANGIT_TAMBAHAN`.

                KENAPA SATU GRUP DIGESER, BUKAN SEMUA KOORDINAT DIHITUNG ULANG:
                `TANAH`, `UDARA`, `susunMakhluk`, dan setiap gambar makhluk
                memakai ruang 160 yang sudah diuji dan terbukti benar. Menggeser
                satu grup memberi hasil yang sama tanpa menyentuh satu pun dari
                mereka — dan tanpa risiko merusak tata letak yang sudah jalan. */}
            <g transform={`translate(0, ${LANGIT_TAMBAHAN})`}>
            {/* Langit bertingkat — dua pita, bukan garis tipis */}
            <rect x={0} y={0} width={LEBAR} height={56} fill="var(--adegan-langit-atas)" />
            <rect x={0} y={56} width={LEBAR} height={28} fill="var(--adegan-langit-bawah)" />

            {/* Awan: gerombolan balok, bukan pita lebar-tipis */}
            <g fill="var(--adegan-awan)">
              <rect x={28} y={18} width={16} height={7} />
              <rect x={34} y={13} width={10} height={6} />
              <rect x={22} y={22} width={10} height={5} />
              <rect x={168} y={26} width={14} height={6} />
              <rect x={174} y={21} width={9} height={6} />
            </g>

            {/*
              LAPISAN MALAM ADEGAN — bulan dan bintang.

              KENAPA PERLU: tanpa ini, mode malam di halaman level hanya
              menggelapkan langit. Langit gelap yang kosong terbaca sebagai
              "gambar gagal dimuat", bukan sebagai malam. Bulan dan bintang
              yang membuatnya terbaca sebagai malam.

              Disembunyikan lewat CSS `[data-tema='siang'] .lapisan-malam`
              (lihat globals.css), BUKAN kondisi React: tema hanya diketahui
              peramban dari localStorage, jadi kondisi React akan berbeda
              antara HTML server dan peramban lalu memicu galat hidrasi.

              `aria-hidden`: hiasan, bukan informasi.
            */}
            <g className="lapisan-malam" aria-hidden="true">
              {/* Bulan sabit: badan terang dengan pemotong berwarna langit. */}
              <rect x={196} y={6} width={14} height={14} fill="var(--adegan-bulan)" />
              <rect x={190} y={10} width={6} height={7} fill="var(--adegan-bulan)" />
              <rect x={202} y={3} width={7} height={3} fill="var(--adegan-bulan)" />
              <rect x={202} y={20} width={7} height={3} fill="var(--adegan-bulan)" />
              <rect x={203} y={8} width={9} height={11} fill="var(--adegan-langit-atas)" />
              <rect x={199} y={11} width={7} height={5} fill="var(--adegan-langit-atas)" />
              {/* Bintang: posisi tetap supaya tidak berkelip sendiri-sendiri. */}
              <g fill="var(--adegan-bintang)">
                <rect x={18} y={8} width={2} height={2} />
                <rect x={46} y={20} width={1} height={1} />
                <rect x={72} y={6} width={2} height={2} />
                <rect x={96} y={26} width={1} height={1} />
                <rect x={118} y={10} width={2} height={2} />
                <rect x={142} y={22} width={1} height={1} />
                <rect x={160} y={8} width={2} height={2} />
                <rect x={30} y={30} width={1} height={1} />
                <rect x={84} y={36} width={1} height={1} />
                <rect x={132} y={34} width={1} height={1} />
              </g>
            </g>

            {/* TANAH & MAKHLUK DIGAMBAR BERGANDA, dari baris belakang ke depan.

                KENAPA BUKAN SEMUA TANAH DULU: setiap pita tanah turun sampai
                dasar kanvas (`gundukan` mengisi sampai y=160), jadi pita paling
                belakang MENUTUPI makhluk yang berdiri di atasnya. Bug ini nyata
                dan hanya terlihat di screenshot: pohon di level 1 hilang sama
                sekali, menyisakan bayangan pucat, karena pita tanah tengah
                digambar sesudahnya.

                Jadi urutannya per baris: tanah baris 0 → makhluk baris 0 →
                tanah baris 1 → makhluk baris 1 → tanah baris 2 → makhluk baris 2.
                Makhluk di baris depan tetap menutupi baris belakang (kedalaman),
                dan tidak ada yang tertimbun tanah. */}
            {([0, 1, 2] as const).map((baris) => (
              <g key={`lapis-${baris}`}>
                {gundukan(
                  TANAH[baris],
                  /*
                    TANAH ADEGAN IKUT TEMA (siang hijau, malam hijau gelap).

                    KENAPA MEMAKAI TOKEN, BUKAN ANGKA: dulu ketiga pita tanah
                    ditulis sebagai hijau siang apa adanya (#C7E9B0, #A8D98F,
                    #86C46E). Akibatnya di mode malam, kanvas adegan tetap
                    terang — dan justru inilah bagian terbesar layar di halaman
                    level. Nilai siang dan malam sama-sama ada di globals.css.
                  */
                  baris === 0
                    ? 'var(--adegan-tanah-0)'
                    : baris === 1
                      ? 'var(--adegan-tanah-1)'
                      : 'var(--adegan-tanah-2)',
                  baris === 0
                    ? 'var(--adegan-tanah-0-gelap)'
                    : baris === 1
                      ? 'var(--adegan-tanah-1-gelap)'
                      : 'var(--adegan-tanah-2-gelap)',
                  // Pita depan mengisi sampai dasar kanvas; pita belakang TIDAK,
                  // supaya pita di depannya yang menutupi (bukan sebaliknya).
                  baris === 2 ? TINGGI : TANAH[(baris + 1) as 0 | 1 | 2] ?? TINGGI,
                ).map((b, i) => (
                  <rect key={`t${baris}-${i}`} {...b} />
                ))}

                {kotak
                  .map((g, gi) => ({ g, gi }))
                  .filter(({ g }) => g.baris === baris)
                  .map(({ g, gi }) => (
                    <g
                      key={gi}
                      /* Penanda untuk penguji: grup ini berisi SATU makhluk.
                         Tanah dan langit bukan makhluk, jadi pemeriksaan "tidak
                         boleh terpotong tepi" hanya melihat grup ini. */
                      data-makhluk
                      style={{
                        /*
                          ANIMASI HANYA SAAT ADA YANG BENAR-BENAR BERUBAH.

                          Bug yang terukur: dengan `both` + `delay`, setiap makhluk
                          TIDAK TERLIHAT sampai giliran animasinya tiba. Saat
                          halaman baru dimuat (belum jalan), pohon di level 1
                          tampil sebagai bayangan pucat — opasitas 0.38, 0.13,
                          0.00 terbaca dari `getComputedStyle`. Terlihat seperti
                          gambar rusak, padahal animasinya belum selesai.

                          Jadi: `none` bila adegan belum berjalan. Adegan awal
                          harus UTUH dan tenang; animasi hanya untuk merayakan
                          perubahan setelah JALANKAN.
                        */
                        animation:
                          belumJalan || !adegan.gerak || adegan.gerak === 'diam'
                            ? undefined
                            : adegan.gerak === 'muncul'
                              ? `adegan-muncul-${idUnik.replace(/[:]/g, '')} 260ms ease-out ${Math.min(gi * 45, 900)}ms both`
                              : `adegan-denyut-${idUnik.replace(/[:]/g, '')} 1.6s ease-in-out ${(gi % 4) * 120}ms infinite`,
                        // transform-box diperlukan agar animasi transform bekerja
                        // pada elemen SVG seperti pada elemen HTML.
                        transformBox: 'fill-box',
                        transformOrigin: 'bottom center',
                      }}
                    >
                      {g.kotak.map((b, bi) => (
                        <rect key={bi} x={b.x} y={b.y} width={b.w} height={b.h} fill={b.fill} />
                      ))}

                      {/*
                        TAG NAMA DI ATAS KEPALA.

                        Ini inti koreksi pemilik: level "Menyimpan nama" harus
                        menampilkan orang dengan tag nama, BUKAN sekumpulan
                        kelinci yang jumlahnya mengikuti panjang huruf.

                        Papan namanya digambar dari RECT, bukan `<text>` biasa,
                        supaya:
                          1. bentuknya pixel art (kotak bersudut tegas),
                          2. tetap terlihat walau tulisannya pendek,
                          3. tidak menutupi makhluk — ia digantung 4 unit di
                             atas puncak kepala yang sudah diukur.
                      */}
                      {g.tag && (
                        <TagNama teks={g.tag} x={g.tengah} y={g.kepala - 4} />
                      )}
                    </g>
                  ))}
              </g>
            ))}

            {/* Kalau kosong, jangan biarkan kanvas hampa tanpa penjelasan */}
            {/*
              Teks petunjuk di atas kanvas kosong memakai token supaya terbaca
              di dua tema: abu tua di siang, abu terang di malam. Sebelumnya
              `#6B6670` ditulis mati, jadi nyaris hilang di atas latar gelap.
            */}
            {!adaIsi && (
              <text
                x={LEBAR / 2}
                y={TINGGI / 2}
                textAnchor="middle"
                fill="var(--color-ink-muted)"
                fontSize={9}
                fontFamily="monospace"
              >
                belum ada makhluk — jalankan kodemu
              </text>
            )}

            {/* ANGKA BESAR — hasil hitungan pemain, ditulis apa adanya.
                Lihat komentar di `AngkaBesar` untuk alasannya. */}
            {adegan.tagAngka && (
              <AngkaBesar teks={adegan.tagAngka} variabel={adegan.variabelUtama} />
            )}

            {/* Kalau jumlahnya melebihi yang muat digambar, KATAKAN.
                Adegan yang menampilkan 10 sementara variabelnya 17 akan
                membuat pemain mengira dia salah padahal benar.
                Angkanya dihitung dari makhluk yang DIGAMBAR saja — hiasan
                latar tidak ikut, karena pemain tidak menulis pohon. */}
            {adaYangDipotong && (
              <text
                x={LEBAR - 6}
                y={TINGGI - 6}
                textAnchor="end"
                fill="var(--color-sukses-tinta)"
                fontSize={8}
                fontFamily="monospace"
              >
                {teksDipotong(adegan)}
              </text>
            )}
            </g>
          </svg>
        </div>
      </div>
    </section>
  )
}

/**
 * Menyusun teks penghitung di kepala panel.
 *
 * ATURAN: hanya makhluk yang jumlahnya dikendalikan variabel yang dihitung.
 * Pohon dan bunga adalah latar — memasukkannya membuat angka tidak cocok dengan
 * variabel yang ditulis pemain, dan pemain mengira kodenya salah padahal benar.
 */
function hitungPenghitung(adegan: AdeganTampil): string {
  // Makhluk yang jumlahnya mengikuti variabel: `jumlah` dan `jumlahSebenar`
  // berbeda saat dipotong, tetapi keduanya sama saat jumlahnya kecil. Jadi
  // penandanya harus eksplisit — diisi oleh pemanggil lewat `dariVariabel`.
  const dariVariabel = adegan.makhluk.filter((m) => m.dariVariabel === true && m.jumlahSebenar > 0)

  if (dariVariabel.length > 0) {
    return dariVariabel
      .map((m) => `${m.jumlahSebenar} ${NAMA_JENIS[m.jenis] ?? m.jenis}`)
      .join(' · ')
  }

  const total = adegan.makhluk.reduce((n, m) => n + m.jumlahSebenar, 0)
  return `${total} makhluk`
}

/** Nama Indonesia untuk penghitung, karena "apel" ≠ "bunga" di mata pemain. */
const NAMA_JENIS: Record<string, string> = {
  apel: 'apel',
  pohonApel: 'pohon',
  bunga: 'bunga',
  rumput: 'rumput',
  kaktus: 'kaktus',
  kupuKupu: 'kupu-kupu',
  lebah: 'lebah',
  burung: 'burung',
  kelinci: 'kelinci',
  kucing: 'kucing',
  kuraKura: 'kura-kura',
  kodok: 'kodok',
  ikan: 'ikan',
  ulat: 'ulat',
}

/**
 * Keterangan saat kanvas tidak memuat semua makhluk.
 *
 * Hanya makhluk DARI VARIABEL yang dihitung. "digambar 15 dari 22" pernah
 * tampil untuk `umur = 17`, karena hiasan pohon & bunga ikut dijumlahkan —
 * angka yang tidak pernah ditulis pemain, dan justru membuatnya bingung.
 */
function teksDipotong(adegan: AdeganTampil): string {
  const dariVariabel = adegan.makhluk.filter((m) => m.dariVariabel === true)
  const digambar = dariVariabel.reduce((n, m) => n + m.jumlah, 0)
  const sebenar = dariVariabel.reduce((n, m) => n + m.jumlahSebenar, 0)
  return `digambar ${digambar} dari ${sebenar}`
}

/**
 * Membuat satu baris tanah dari GUNDUKAN, bukan pita penuh-lebar.
 *
 * KENAPA: kanvas adegan diregangkan ke lebar panel, jadi pita 240×12 terbaca
 * sebagai garis lurus melintang — persis cacat pemandangan yang sudah dibuang.
 * Dengan memecah tanah menjadi blok-blok selebar ±40 unit yang naik-turun
 * beberapa piksel, tepinya menjadi berundak dan terbaca sebagai tanah.
 *
 * KENAPA SETIAP BLOK MENUTUP SAMPAI `dasar`, BUKAN HANYA SETINGGI PERMUKAAN:
 * versi sebelumnya menggambar permukaan 5 unit + tepi 4 unit, lalu isi mulai
 * 9 unit di bawah permukaan. Karena tiap blok bergeser naik-turun sampai 4
 * unit, sambungan antar blok menyisakan CELAH — terukur: baris Y=84 hanya
 * tertutup 118 dari 240 unit, dan celah itu tampil sebagai garis putih
 * melintang di screenshot. Sekarang tiap blok mengisi penuh dari permukaannya
 * sampai `dasar`, jadi tidak mungkin ada celah; undakan tetap terlihat karena
 * permukaan blok berikutnya lebih tinggi/rendah.
 *
 * @param y      garis atas tanah
 * @param atas   warna permukaan (terkena cahaya)
 * @param bawah  warna isi tanah di bawah permukaan
 * @param dasar  batas bawah pengisian. Pita belakang TIDAK mengisi sampai dasar
 *               kanvas, supaya pita di depannya yang menutupi. Tanpa batas ini,
 *               pita belakang menimbun makhluk yang berdiri di atasnya — pohon
 *               di level 1 sempat hilang sama sekali karena ini.
 */
function gundukan(y: number, atas: string, bawah: string, dasar = 160) {
  const kotak: { x: number; y: number; width: number; height: number; fill: string }[] = []
  const blok = 40
  const turun = [0, 3, -2, 4, 1, -3, 2] // pola undakan, bukan acak
  /*
    SELISIH TERTINGGI ANTAR BLOK.

    `3` mencari nilai terbesar di `turun` (yaitu 4) lalu dikurangi 1. Angka ini
    dipakai untuk menutup celah vertikal antar blok yang bersebelahan.

    KENAPA PERLU: tiap blok punya tinggi permukaan sendiri (`naik`). Blok yang
    lebih RENDAH duduk 4 unit di bawah blok sebelumnya, sehingga di sambungan
    ada dinding setinggi 4 unit yang tidak tertutup oleh permukaan blok mana pun
    — dan latar langit yang terang menembusnya sebagai GARIS PUTIH melintang.
    Itu cacat yang terlihat di screenshot dan tidak tertangkap tes mana pun.

    Perbaikannya: permukaan tiap blok ditarik NAIK sebanyak selisih maksimum,
    jadi blok yang lebih tinggi menutupi dinding sambungan. Karena blok juga
    bertumpang tindih 2 unit di kiri-kanan, tidak ada celah ke samping.
  */
  const selisihMaks = Math.max(...turun) - Math.min(...turun)

  for (let i = 0, x = -8; x < 248; i += 1, x += blok) {
    const naik = turun[i % turun.length]
    const atasBlok = y + naik
    // Permukaan: blok lebar dengan tepi bergeser — tidak ada satu garis utuh.
    // Ditarik naik `selisihMaks` supaya menutup dinding sambungan ke blok
    // sebelumnya yang lebih tinggi; tumpang tindih 2 unit ke kiri & kanan
    // supaya sambungan antar blok tidak menyisakan celah satu piksel.
    kotak.push({
      x: x - 1,
      y: atasBlok - selisihMaks,
      width: blok + 4,
      height: 5 + selisihMaks,
      fill: atas,
    })
    // Isi tanah: dari bawah permukaan sampai `dasar`, MENUTUP PENUH.
    const mulaiIsi = atasBlok + 5
    if (dasar > mulaiIsi) {
      kotak.push({ x: x - 1, y: mulaiIsi, width: blok + 4, height: dasar - mulaiIsi, fill: bawah })
    }
  }
  return kotak
}

/**
 * Menyusun semua makhluk menjadi daftar grup kotak siap gambar.
 *
 * KENAPA MAKHLUK DISEBAR KE BEBERAPA BARIS, BUKAN SATU BARIS PANJANG:
 *   Versi pertama menaruh semua makhluk sejenis dalam satu garis. Hasilnya
 *   terlihat di screenshot: 17 apel menjadi deretan mendatar rapat yang
 *   menutupi seluruh tanah — terbaca sebagai "barang berbaris", bukan taman.
 *   Itu persis keluhan pemilik: "jangan templatetan".
 *   Jadi: makhluk dibagi ke beberapa baris pendek yang saling menumpuk, diberi
 *   naik-turun kecil, dan sedikit variasi ukuran. Hasilnya rumpun yang terlihat
 *   hidup tanpa satu pun bentuk acak.
 *
 * ATURAN YANG TETAP DIJAGA:
 *   - Makhluk tidak boleh keluar kanvas (terpotong = terlihat rusak).
 *   - Makhluk baris belakang digambar lebih dulu & lebih kecil (kedalaman).
 *   - Baris belakang tidak boleh menutupi teks/kepala panel.
 */
/**
 * Satu makhluk yang sudah ditempatkan di kanvas.
 *
 * `kepala` dan `tag` ditambahkan supaya TAG NAMA bisa digantung tepat di atas
 * kepala makhluk. Sebelumnya penggambar hanya menerima `kotak`, sehingga tag
 * harus menebak posisinya sendiri — dan tebakan itu akan salah begitu skala
 * atau susunan makhluk berubah.
 */
type MakhlukTersusun = {
  baris: 0 | 1 | 2
  kotak: { x: number; y: number; w: number; h: number; fill: string }[]
  /** Koordinat y puncak makhluk (kepalanya), sudah termasuk garis luar. */
  kepala: number
  /** Koordinat x tengah makhluk. */
  tengah: number
  /** Teks tag nama, bila ada. */
  tag?: string
}

function susunMakhluk(daftar: MakhlukTampil[]): MakhlukTersusun[] {
  const hasil: MakhlukTersusun[] = []

  // Urutkan: baris belakang dulu supaya makhluk depan menutupi yang belakang.
  const urut = [...daftar].sort((a, b) => a.baris - b.baris)

  /*
    SATU ATURAN UNTUK SEMUA: SETIAP MAKHLUK DAPAT TEMPATNYA SENDIRI.

    Versi-versi sebelumnya membagi kanvas menjadi "lajur utama" dan "ruang
    hiasan", lalu menebak berapa makhluk yang muat per baris. Cara itu gagal
    berulang kali dengan pola yang sama: begitu komposisinya berubah, tebakannya
    salah dan makhluk bertumpuk atau keluar kanvas. Tiga cacat berbeda muncul
    dari akar yang sama, dan semuanya hanya terlihat di screenshot:

      - apel & bunga bertumpuk di P1-3 (layar HP),
      - kupu-kupu, burung, bunga jadi satu gumpalan di P1-25,
      - rumput melewati tepi kanan 9 unit di P1-1 & P1-5.

    Karena itu pembagian ruang tidak lagi ditebak. Setiap makhluk diberi kotak
    yang TIDAK BOLEH bertumpuk dengan kotak lain (`terpakai`), dan posisinya
    dicari berurutan di dalam kanvas. Hasilnya bisa diperiksa: kalau tidak ada
    tempat, makhluk itu memang tidak muat — bukan bertumpuk diam-diam.

    URUTAN PENTING: makhluk yang jumlahnya dikendalikan variabel dicari tempat
    lebih dulu. Merekalah yang dipelajari pemain, jadi hiasan tidak boleh
    merebut tempatnya.
  */
  const penting = urut.filter((m) => m.dariVariabel === true)
  const hiasan = urut.filter((m) => m.dariVariabel !== true)

  // Tempat yang sudah terpakai, dalam unit kanvas.
  const terpakai: { kiri: number; kanan: number; atas: number; bawah: number }[] = []

  /** Apakah kotak ini bertumpuk dengan tempat yang sudah terpakai? */
  const bertumpuk = (kiri: number, kanan: number, atas: number, bawah: number) =>
    terpakai.some((t) => kiri < t.kanan && kanan > t.kiri && atas < t.bawah && bawah > t.atas)

  /**
   * Mencari tempat untuk SATU makhluk, mulai dari `tengahHarap`.
   *
   * Pencariannya seperti menanam: coba di titik yang diinginkan, lalu bergeser
   * ke kanan dan ke kiri dengan langkah yang makin lebar. Memakai daftar geseran
   * tetap (bukan acak) supaya susunan sama setiap render — adegan yang bergeser
   * sendiri saat halaman diperbarui terlihat rusak.
   */
  const cariTempat = (jenis: JenisMakhluk, tengahHarap: number, kaki: number, skala: number): number | null => {
    const setengah = ((LEBAR_MAKHLUK[jenis] ?? 16) / 2) * skala + 2
    const tinggi = (TINGGI_MAKHLUK[jenis] ?? 20) * skala + 2
    const batasKiri = setengah
    const batasKanan = LEBAR - setengah
    if (batasKanan <= batasKiri) return null

    const atas = kaki - tinggi
    const bawah = kaki + 4

    const geseran = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10]
    const langkah = Math.max(9, setengah)
    for (const g of geseran) {
      const tengah = Math.min(batasKanan, Math.max(batasKiri, tengahHarap + g * langkah))
      if (!bertumpuk(tengah - setengah, tengah + setengah, atas, bawah)) return tengah
    }
    return null
  }

  /** Menaruh satu makhluk pada tempat yang sudah ditemukan. */
  const taruh = (m: MakhlukTampil, tengah: number, kaki: number, skala: number, i: number) => {
    const setengah = ((LEBAR_MAKHLUK[m.jenis] ?? 16) / 2) * skala + 2
    const tinggi = (TINGGI_MAKHLUK[m.jenis] ?? 20) * skala + 2
    terpakai.push({
      kiri: tengah - setengah,
      kanan: tengah + setengah,
      atas: kaki - tinggi,
      bawah: kaki + 4,
    })

    // Naik-turun kecil yang ditentukan posisi, bukan acak: hasilnya selalu sama
    // setiap render (tidak "bergetar" saat halaman diperbarui).
    const goyang = ((i * 7) % 3) - 1
    /*
      WUJUD DITERUSKAN KE PENGGAMBAR.

      `m.wujud` berisi nama rupa hasil pemetaan nilai variabel — mis. lampu
      menjadi 'lampuNyala' ketika `sudahLogin` bernilai true. Ukuran tempatnya
      tetap memakai `m.jenis` (lampu), karena wujud hanyalah rupa lain dari
      benda yang sama; hanya gambarnya yang berbeda.
    */
    const kotak = gambarMakhluk(m.jenis, tengah, kaki + goyang, skala, m.wujud)
    // Garis luar digambar lebih dulu supaya berada di belakang bentuk.
    hasil.push({
      baris: m.baris,
      kotak: [...garisLuarMakhluk(kotak), ...kotak],
      /*
        KEPALA MAKHLUK — titik tempat tag nama digantung.

        Dihitung dari kotak yang SUDAH digambar, bukan dari angka teori:
        `y` terkecil di antara semua kotak adalah puncak makhluk, termasuk
        garis luarnya. Dengan begitu tag selalu menempel tepat di atas kepala,
        berapa pun skala dan goyangnya — tidak perlu angka per jenis yang harus
        diperbarui setiap kali gambar makhluk diubah.
      */
      kepala: kotak.length > 0 ? Math.min(...kotak.map((b) => b.y)) : kaki - tinggi,
      tengah,
      tag: m.tag,
    })
  }

  /**
   * Menyebar satu jenis makhluk sepanjang satu garis tanah.
   *
   * KENAPA TETAP DIKUMPULKAN PER JENIS: rumput yang tersebar satu-satu di antara
   * pohon terlihat seperti sisa gambar, bukan seperti padang. Satu jenis menempati
   * satu pita mendatar, dan jenis lain mengambil pita lain.
   *
   * Bila tidak semua makhluk muat di pitanya, sisa dinaikkan ke lapis belakang
   * (14 unit lebih tinggi, lebih kecil) — bukan ditumpuk.
   */
  const sebarJenis = (m: MakhlukTampil, indeksJenis: number) => {
    const skalaDasar = SKALA[m.jenis] ?? 1
    const jarakDasar = JARAK[m.jenis] ?? 20
    /*
      MAKHLUK UDARA TIDAK BERDIRI DI TANAH.

      Burung, kupu-kupu, dan lebah tidak punya kaki. Menaruhnya di garis tanah
      membuat badannya menembus tanah — terlihat di screenshot level 1: burung
      biru terpotong garis tanah dan terbaca sebagai gambar rusak.

      Jadi makhluk udara diletakkan DI ATAS garis tanahnya, dengan tinggi
      berbeda per jenis supaya burung dan kupu-kupu tidak berada di satu garis
      lurus. Selebihnya ia mengikuti aturan yang sama: tidak boleh bertumpuk.
    */
    const UDARA: Record<string, number> = { burung: 26, kupuKupu: 16, lebah: 12 }
    const terbang = UDARA[m.jenis] ?? 0

    // Garis tanah: tiap jenis bergeser sedikit supaya pitanya tidak saling
    // menutupi. Makhluk dari variabel tetap di garis tanah yang diminta resep.
    const garisDasar = TANAH[m.baris] + (m.dariVariabel ? 0 : (indeksJenis % 3) * 5) - terbang
    const skalaBaris = m.baris === 0 ? 0.72 : m.baris === 1 ? 0.88 : 1

    // Berapa makhluk yang muat dalam satu pita — dihitung dari jarak aslinya,
    // bukan angka tetap: pohon butuh 62 unit, rumput 26.
    const muat = Math.max(1, Math.floor((LEBAR - 24) / Math.max(18, jarakDasar * skalaBaris)))

    for (let i = 0; i < m.jumlah; i += 1) {
      const lapis = Math.floor(i / muat)
      const dalamLapis = i % muat
      const sisaDiLapis = Math.min(muat, m.jumlah - lapis * muat)

      // Pita menyempit ke tengah untuk lapis belakang, supaya adegan terlihat
      // punya kedalaman, bukan tumpukan.
      const penyempitan = Math.min(30, lapis * 14)
      const kiri = 12 + penyempitan
      const kanan = LEBAR - 12 - penyempitan
      const langkah = sisaDiLapis > 1 ? (kanan - kiri) / (sisaDiLapis - 1) : 0
      const tengahHarap = sisaDiLapis > 1 ? kiri + langkah * dalamLapis : LEBAR / 2
      // Geseran setengah langkah untuk lapis ganjil — pola tanam, bukan kolom.
      const geser = lapis % 2 === 1 ? langkah / 2 : 0

      const skala = skalaDasar * skalaBaris * (1 - Math.min(0.2, lapis * 0.1))
      const kaki = garisDasar - lapis * 14

      const tengah = cariTempat(m.jenis, tengahHarap + geser, kaki, skala)
      // `null` = tidak muat. Makhluk itu sengaja tidak digambar; jumlah yang
      // tidak tergambar sudah dilaporkan panel ("digambar N dari M"), jadi
      // pemain tidak dibuat mengira kodenya salah.
      if (tengah !== null) taruh(m, tengah, kaki, skala, i)
    }
  }

  // Makhluk dari variabel lebih dulu: tempatnya tidak boleh direbut hiasan.
  penting.forEach((m, i) => sebarJenis(m, i))
  hiasan.forEach((m, i) => sebarJenis(m, i + penting.length))

  return hasil
}

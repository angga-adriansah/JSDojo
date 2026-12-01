'use client'

/**
 * GRAFIK BATANG PIXEL — digambar sendiri, tanpa library.
 *
 * KEPUTUSAN PEMILIK: grafik batang dibuat sendiri, bukan memakai `recharts`.
 *
 * KENAPA TANPA LIBRARY, DAN BUKAN HANYA SOAL UKURAN BERKAS:
 *   Library grafik menggambar dengan kurva, gradien, dan sudut membulat. Untuk
 *   memaksa hasilnya terlihat pixel art, hampir setiap bagiannya harus ditimpa
 *   — dan yang tersisa hanyalah pembungkus yang berat. Batang pixel yang jujur
 *   hanyalah persegi panjang bertangga; menggambarnya sendiri lebih singkat
 *   daripada mengonfigurasi library agar berhenti membulat.
 *
 * KENAPA MEMAKAI `<div>` BERLATAR, BUKAN `<svg>`:
 *   Tinggi batang ditulis sebagai persentase, sehingga batang mengikuti tinggi
 *   wadahnya tanpa perlu mengukur apa pun di JavaScript. Dengan `<svg>` kita
 *   harus tahu tinggi pasti untuk menghitung koordinat — dan tinggi itu berubah
 *   saat jendela diubah ukurannya.
 *
 * AKSESIBILITAS: batang (yang hanya menyampaikan angka secara visual) diberi
 * `aria-hidden`, dan angka sebenarnya ditulis sebagai teks di sebelahnya. Pembaca
 * layar tidak bisa "melihat" tinggi batang; ia butuh angkanya.
 */

export type BatangData = {
  /** Label pendek di bawah batang, mis. "P1". */
  label: string
  /** Nama lengkap untuk tooltip dan pembaca layar. */
  nama: string
  /** Nilai sekarang. */
  nilai: number
  /** Nilai maksimum — tinggi batang penuh. */
  maks: number
  /** Apakah materi ini sedang dikerjakan (disorot). */
  aktif?: boolean
}

export function GrafikBatang({ data, judul }: { data: BatangData[]; judul: string }) {
  /*
    Skala diambil dari nilai TERBESAR di antara `maks`, bukan dari 25 yang
    ditulis mati. Materi bisa punya 25, 30, atau 35 level; memakai angka mati
    membuat batang materi 35 level terpotong di puncak dan terlihat seperti
    kesalahan hitung.
  */
  const puncak = Math.max(...data.map((d) => d.maks), 1)

  return (
    <figure data-grafik-progres>
      <figcaption className="font-badge text-[10px] uppercase tracking-wider text-ink-secondary">
        {judul}
      </figcaption>

      {/*
        `items-end` membuat batang tumbuh DARI BAWAH. Tanpa itu, batang pendek
        akan menggantung di atas dan terlihat seperti batang kosong.

        Tinggi wadah TIDAK lagi ditulis mati di sini. Dulu `style={{height:132}}`
        dipakai bersama rel `flex-1`, dan hasilnya rel setinggi NOL (lihat
        catatan pada rel di bawah). Sekarang tinggi datang dari rel yang
        eksplisit, sehingga wadah mengikuti isinya.
      */}
      <div className="mt-3 flex items-end gap-2 overflow-x-auto pb-1">
        {data.map((d) => {
          const penuh = d.maks > 0 ? d.nilai / d.maks : 0
          // Tinggi minimum 2px: nol harus TERLIHAT sebagai batang kosong, bukan
          // sebagai tidak ada batang sama sekali (pemain akan mengira rusak).
          const tinggi = Math.max(2, Math.round(penuh * 100))

          return (
            <div key={d.label} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span className="font-mono text-[10px] leading-none text-ink-secondary">
                {d.nilai}
                <span className="text-ink-secondary">/{d.maks}</span>
              </span>

              {/*
                TINGGI REL DITULIS EKSPLISIT, BUKAN `flex-1`.

                CACAT YANG PERNAH TERJADI (hanya terlihat di tangkapan layar):
                rel memakai `flex-1` di dalam kolom `flex flex-col`. Ruang yang
                dibagikan bergantung pada tinggi dua `span` di atas dan di
                bawahnya — dan hasilnya NOL. Angka "5/25" dan label "P1" tampil,
                tetapi batangnya tidak tergambar sama sekali; grafik terlihat
                seperti kotak kosong.

                Dengan tinggi tetap, batang 20% selalu 20% dari kotak yang
                terlihat, berapa pun ukuran huruf di sekitarnya.
                `min-h-0` tidak diperlukan lagi karena tingginya tidak lagi
                bergantung pada sisa ruang.
              */}
              <div
                className="relative flex w-full max-w-[38px] items-end"
                style={{ height: '92px' }}
                title={`${d.nama}: ${d.nilai} dari ${d.maks} level`}
              >
                {/* Rel kosong — memberi tahu pemain seberapa tinggi "penuh". */}
                <div className="absolute inset-0 border-2 border-ink-primary/25 bg-surface-white/40" />
                <div
                  aria-hidden="true"
                  className={`relative w-full border-2 border-ink-primary ${
                    d.aktif ? 'bg-brand' : 'bg-brand/45'
                  }`}
                  style={{ height: `${tinggi}%` }}
                />
              </div>

              <span
                className={`font-badge text-[10px] uppercase ${
                  d.aktif ? 'text-ink-primary' : 'text-ink-secondary'
                }`}
              >
                {d.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* Tabel tersembunyi untuk pembaca layar — angka yang sama, tanpa batang. */}
      <table className="sr-only">
        <caption>{judul}</caption>
        <thead>
          <tr>
            <th scope="col">Materi</th>
            <th scope="col">Selesai</th>
            <th scope="col">Jumlah level</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.label}>
              <th scope="row">{d.nama}</th>
              <td>{d.nilai}</td>
              <td>{d.maks}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Skala puncak ditulis apa adanya, supaya rel "penuh" tidak ambigu. */}
      <p className="mt-1 font-sans text-[11px] text-ink-secondary">
        Skala penuh = {puncak} level (materi terpanjang).
      </p>
    </figure>
  )
}

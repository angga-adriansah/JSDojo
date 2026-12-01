/**
 * NAGA KECIL — asisten APK yang MELAYANG dan MEMBACA KODE REALTIME.
 *
 * PERMINTAAN PEMILIK:
 *   "buat maskot menjadi asisten APK web nya"
 *   "tambahkan tugasnya untuk memeriksa kode realtime yang ditulis oleh user
 *    dan memberikan pesan sesuai kondisi. posisinya juga harus fixed agar
 *    keliatan walaupun di scroll ke bawah."
 *   "interaksi gunakan balon pesan, jadi hanya ada maskot saja, seperti pada
 *    laprakgen"
 *
 * BENTUKNYA: HANYA MASKOT + BALON PESAN.
 *
 *   Versi pertama komponen ini adalah KARTU: bingkai, judul "Naga Kecil",
 *   tombol tutup, dan naga kecil di dalamnya. Pemilik menolaknya — di LaprakGen
 *   maskot tampil sebagai tokoh yang bicara lewat balon, bukan sebagai panel.
 *   Bedanya bukan kosmetik: kartu membuat maskot terasa seperti notifikasi yang
 *   bisa ditutup, sedangkan balon membuatnya terasa seperti teman yang sedang
 *   menemani.
 *
 * KENAPA `fixed`, BUKAN DI DALAM ALUR HALAMAN:
 *   Pemain menulis kode di tengah halaman. Saat ia scroll (ke petunjuk, ke
 *   hasil, ke adegan), asisten yang berada di alur halaman akan hilang dari
 *   pandangan — dan asisten yang tidak terlihat bukan asisten.
 *
 * KENAPA MEMAKAI `Maskot` YANG SUDAH ADA:
 *   Naga di `Maskot.tsx` sudah disetujui pemilik dan perilakunya dikunci tes
 *   regresi. Menggambar naga kedua berarti punya dua kebenaran yang akan
 *   berbeda diam-diam.
 */
'use client'

import { Maskot } from '@/components/Maskot'
import type { KeadaanAsisten } from '@/lib/asisten'

type Props = {
  pesan: string
  keadaan: KeadaanAsisten
  ukuran?: number
  /** Benar saat asisten sedang menunggu jeda ketik — menampilkan titik-titik. */
  menunggu?: boolean
}

/**
 * Warna tepi balon menurut keadaan — memberi isyarat tanpa harus membaca.
 *
 * KENAPA MASIH ADA walau tanpa kartu: balon yang selalu putih membuat pemain
 * harus membaca setiap kali. Warna tepi menyampaikan "ini kabar baik" atau
 * "ini perlu diperbaiki" dalam sekali pandang, dan itu tidak menambah elemen
 * apa pun — hanya warna pada balon yang sudah ada.
 *
 * Ditulis LENGKAP, bukan disusun dari variabel: Tailwind hanya menghasilkan
 * kelas yang tertulis utuh di sumber. Kelas yang dirakit dinamis tidak pernah
 * dibuat, sehingga warnanya diam-diam tidak berlaku.
 */
const TEPI: Record<KeadaanAsisten, string> = {
  menyapa: 'border-ink-primary',
  belumDijalankan: 'border-ink-primary',
  sedangJalan: 'border-ink-primary',
  /*
    Warna keadaan memakai TOKEN (`sukses`, `peringatan`, `penjelasan`), bukan
    hex mentah. Hex di dalam kelas Tailwind tidak ikut berubah di mode malam,
    sehingga balon "benar" akan tetap berlatar hijau muda dengan tulisan
    terang di atasnya — hampir tidak terbaca. Token ini punya nilai siang dan
    malam masing-masing di `globals.css`.
  */
  benar: 'border-sukses bg-sukses-latar',
  salah: 'border-brand bg-brand-soft',
  galat: 'border-brand bg-brand-soft',
  waktuHabis: 'border-brand bg-brand-soft',
  ujian: 'border-ink-primary bg-peringatan-latar',
  petunjukDibuka: 'border-ink-primary',
  meninjau: 'border-peringatan bg-penjelasan',
}

export function AsistenNaga({ pesan, keadaan, ukuran = 138, menunggu = false }: Props) {
  /*
    Titik-titik saat menunggu jeda ketik.

    Ditambahkan pada pesan, bukan pada komponen balon, supaya balon di `Maskot`
    tetap tidak tahu apa-apa soal keadaan asisten. Maskot hanya tahu "ini yang
    harus kukatakan".
  */
  const teks = menunggu ? `${pesan} …` : pesan

  return (
    /*
      `fixed` + `z-40`: di atas isi halaman, selalu terlihat saat scroll.

      ==============================================================
      DIPINDAH KE KIRI BAWAH — PERMINTAAN PEMILIK
      ==============================================================

      *"ubah posisi maskot di pojok kiri bawah bukan kanan karena itu manggagu
      penulisa dan penjelasan kode."*

      KENAPA KANAN BAWAH MEMANG MENGANGGU, bukan sekadar kurang enak dilihat:
        Di layout dashboard, kolom kanan adalah TEMPAT MENULIS KODE. Bawaannya
        `items-end` menempelkan balon ke tepi kanan, tepat di atas kolom itu —
        dan pada sebagian besar level kolom kanan hanya selebar 1/3 layar.
        Akibatnya balon, badan naga, dan ujung kalimat "Yang diperiksa" berbagi
        ruang yang sama. Terlihat di tangkapan layar pemilik: balon menutupi
        kalimat petunjuk.

      KENAPA KIRI BAWAH AMAN:
        Kolom kiri berisi KANVAS ADEGAN, yang tidak punya kontrol yang bisa
        ditekan di bagian bawahnya. Naga yang menutupi sebagian rumput dan bunga
        tidak menghalangi siapa pun mengetik atau membaca.

      KENAPA `items-start` IKUT DIGANTI:
        Kalau hanya `left` yang diganti sementara `items-end` dibiarkan, balon
        akan melebar ke KIRI dan keluar layar. `items-start` membuatnya melebar
        ke kanan — ke arah kolom kode, tetapi hanya pada lebar balon itu sendiri
        dan tanpa menutupi tempat menulis.

      CATATAN PENTING — JANGAN PINDAHKAN KE `bottom-3 left-3` PENUH:
        Indikator Next dev (`nextjs-portal`) duduk di sudut kiri bawah dan
        menelan klik walaupun ukurannya 0×0. Sudah pernah terjadi: tombol tema
        yang diletakkan di `bottom-3 left-3` TIDAK BISA DIKLIK sama sekali di
        keenam rute. Karena itu naga diberi jarak bawah (`bottom-8` = 2rem) agar
        tidak bertumpuk dengan sudut itu. Di produksi indikator tersebut tidak
        ada, tetapi jarak ini tetap dipertahankan supaya tampilannya sama di
        dua keadaan.

      JARAK KIRI 1rem — PERMINTAAN PEMILIK: *"buat jarak 1rem ke sisi kiri"*.

      KENAPA `left-4` (1rem = 16px) TANPA PEMBEDA `sm:`:
        Sebelumnya tertulis `left-3 sm:left-4` — 12px di layar sempit, 16px di
        layar lebar. Pemilik meminta SATU jarak, jadi angka 12px itu dibuang.
        Dua nilai berbeda untuk hal yang sama hanya membuat orang bertanya
        kenapa naganya bergeser saat jendela dilebarkan.
    */
    <aside
      aria-label="Asisten Naga Kecil"
      data-keadaan={keadaan}
      className="fixed bottom-8 left-4 z-40 flex flex-col items-start"
    >
      {/*
        `data-asisten` menandai balon ini SECARA EKSPLISIT untuk penguji.
        `role="status"` di dalam `<aside>` bisa lebih dari satu (maskot pun
        punya), jadi "ambil yang pertama" pernah salah baca dan membuat
        asisten tampak bisu.

        Teksnya sama dengan balon yang terlihat, jadi pembaca layar tidak
        kehilangan apa pun; ini hanya memastikan penguji menemukannya.
      */}
      <span data-asisten className="sr-only">
        {teks}
      </span>

      <Maskot
        ukuran={ukuran}
        pesan={teks}
        kelasBalon={TEPI[keadaan]}
        /*
          Panah disembunyikan pada asisten: di sudut kanan bawah HP, panah
          menambah tinggi dan menutupi editor. Pemain tetap bisa mengklik naga
          untuk memutar? Tidak — putaran hanya lewat panah sejak permintaan
          pemilik. Jadi di sini naga tidak diputar, hanya menemani.
        */
        tanpaPanah
      />
    </aside>
  )
}

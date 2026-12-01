'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { PALET_NAGA, labelArah, renderNaga, UKURAN_NAGA } from '@/lib/naga-pixel'

/**
 * MASKOT NAGA PIXEL 360° — Bagian 07 panduan desain pemilik
 * (`docs/panduan-desain-neo-pixel.md` §7).
 *
 * Menggantikan maskot hantu "Jojo". Spesifikasi yang dipenuhi:
 *   - kanvas 80×80 voxel turntable, `image-rendering: pixelated`
 *   - rotasi sumbu-Y 0°–360° dengan Math.round
 *   - double-rim: garis luar #1A0F24 + bingkai stiker #FFFFFF
 *   - interaksi: TOMBOL PANAH (kiri/kanan), reaksi saat diklik
 *
 * KENAPA PAKAI <canvas> DAN BUKAN <svg>:
 *   Panduan §07 secara eksplisit memakai `<canvas width="80" height="80">`.
 *   Turntable 80×80 butuh ratusan sel berubah tiap derajat; `<svg>` akan
 *   membuat ribuan node DOM dan membuat putaran tersendat (target NFR-05:
 *   muat pertama < 2 detik, klik < 100 ms). Satu `drawImage`/`fillRect` per
 *   sel di canvas jauh lebih murah.
 *
 * KENAPA PALET DIPISAH DI `src/lib/naga-pixel.ts`:
 *   Supaya warnanya bisa dijaga tes (hanya token Neo-Pixel + anatomi §07),
 *   sama seperti pengawal di `tests/desain.test.tsx`.
 *
 * ==========================================================================
 * PERUBAHAN PENTING — PERMINTAAN PEMILIK
 * ==========================================================================
 *   "daripada geser pake kursor mending bikin arah panah yang bisa di klik
 *    agar berubah-ubah dan posisi awal harus hadap depan, interaksi gunakan
 *    balon pesan, jadi hanya ada maskot saja, seperti pada laprakgen"
 *
 * Tiga hal yang berubah, dan alasannya:
 *
 * 1. TOMBOL PANAH, BUKAN GESER.
 *    Geser-butuh-kursor tidak bisa dipakai di HP (tidak ada kursor) dan tidak
 *    bisa dipakai pembaca layar maupun keyboard. Pemain yang hanya ingin
 *    melihat sisi lain naganya harus menemukan dulu bahwa badannya bisa
 *    ditarik — tidak ada yang memberi tahu. Tombol panah memberi tahu dirinya
 *    sendiri: terlihat, bisa diklik, bisa difokus keyboard, dan berlabel.
 *    Karena itu SELURUH jalur geser-kursor dan "ikuti kursor" DIHAPUS, bukan
 *    hanya disembunyikan: menyisakan keduanya berarti naga tetap berputar saat
 *    kursor lewat, dan itu justru keluhan lama pemilik
 *    ("maskot otomatis berputar ke belakang bila kena kursor").
 *
 * 2. POSISI AWAL 0° = HADAP DEPAN.
 *    Sebelumnya 90° (Samping Kiri). Pemain yang membuka aplikasi melihat naga
 *    dari samping, bukan disapa. Naga yang menyapa harus menatap pemain.
 *
 * 3. BALON PESAN SAJA, TANPA KARTU.
 *    Seperti di LaprakGen: yang tampil hanya naga dan balon ucapannya. Tidak
 *    ada bingkai, judul, atau tombol tutup — kartu membuat maskot terasa
 *    seperti panel notifikasi, bukan tokoh yang menemani.
 */

/** Pesan saat maskot belum diapa-apakan. */
const PESAN_DIAM = [
  'Halo! Aku Naga Kecil, pemandu belajarmu.',
  'Tekan panah di bawahku kalau mau lihat aku dari sisi lain.',
  'Klik aku kalau kamu butuh semangat.',
]

/**
 * MEMOTONG KATA YANG LEBIH PANJANG DARI LEBAR BALON.
 *
 * KENAPA PERLU, padahal balon sudah dibuat selebar tanah:
 *   Setelah balon dipersempit, satu kata panjang yang tidak bisa dibungkus akan
 *   DIDORONG KELUAR oleh peramban (`overflow-wrap: normal`), menembus tepi
 *   balon dan menutupi adegan. Kata terpanjang di balon asisten dalam bahasa
 *   Indonesia — "JALANKAN" (8 huruf) — sudah lebar untuk balon 138px.
 *
 * KENAPA `overflow-wrap: anywhere` DI CSS BELUM CUKUP:
 *   Itu jalan pintas, dan ia memotong kata di tempat yang salah karena ia
 *   bekerja per huruf pada lebar yang tersedia. Untuk teks yang dibaca pemula,
 *   kata yang terpotong di tengah ("JALA-NKAN") lebih membingungkan daripada
 *   balon yang sedikit lebih tinggi.
 *
 * CARA DI SINI: kata yang lebih panjang dari `maks` huruf diberi titik potong
 * yang tidak terlihat (`&#8203;`, zero-width space) setiap `maks` huruf. Kata
 * pendek tidak disentuh sama sekali, jadi kalimat biasa tidak berubah bentuk.
 *
 * `maks` DIHITUNG DARI LEBAR BALON, BUKAN DITEBAK: huruf balon 11px dan balon
 * memakai `font-semibold`, sehingga satu huruf rata-rata ±6,2px. Balon 138px
 * dikurangi padding 24px dan tepi 6px menyisakan ±108px → ±17 huruf per baris.
 * Dibulatkan ke bawah (16) supaya ada sisa aman untuk huruf lebar seperti "M".
 */
function pecahKataPanjang(teks: string, lebarBalon: number): string {
  const hurufPerBaris = Math.max(8, Math.floor((lebarBalon - 30) / 6.2))
  const PEMOTONG = '\u200b'
  return teks
    .split(' ')
    .map((kata) => {
      if (kata.length <= hurufPerBaris) return kata
      const bagian: string[] = []
      for (let i = 0; i < kata.length; i += hurufPerBaris) {
        bagian.push(kata.slice(i, i + hurufPerBaris))
      }
      return bagian.join(PEMOTONG)
    })
    .join(' ')
}

/**
 * Pesan saat maskot DIKLIK.
 *
 * Sejak tombol panah dihapus, klik = putar. Pesan penyemangat di bawah ini
 * tetap dipakai — tetapi BERGANTIAN dengan `PESAN_PUTAR`, tidak lagi eksklusif.
 *
 * KENAPA DIGABUNG: kalau hanya `PESAN_PUTAR` yang muncul, setiap klik selalu
 * berbicara soal badan naga ("lihat sayapku"), dan naga kehilangan perannya
 * sebagai pendamping belajar. Sebaliknya kalau hanya pesan penyemangat, klik
 * terasa tidak berhubungan dengan naganya yang berputar. Dua kumpulan pesan
 * yang diacak bersama membuat tiap klik terasa berbeda tanpa menambah tombol.
 */
const PESAN_KLIK = [
  'Semangat! Salah itu bagian dari belajar.',
  'Coba baca pesan galatnya pelan-pelan. Di situ ada petunjuk.',
  'Kamu sudah jauh lebih paham daripada kemarin.',
  'Lihat tandukku? Itu hasil banyak salah dulu.',
  'Kita ulangi lagi, tidak apa-apa. Naga juga belajar terbang bertahap.',
]

/** Pesan saat maskot berputar (dulu: lewat panah, kini: lewat klik). */
const PESAN_PUTAR = [
  'Wih, aku berputar! Coba sisi lainnya.',
  'Bagian belakangku ada ekor daun limau, lihat!',
  'Dari sini kamu bisa lihat sayapku.',
]

/** Semua pesan yang boleh muncul saat naga diklik. */
const SEMUA_PESAN = [...PESAN_PUTAR, ...PESAN_KLIK]

/** Satu langkah putar = berapa derajat. 45° memberi 8 sisi yang jelas berbeda. */
const LANGKAH_DERAJAT = 45

/**
 * `BARIS_KAKI` = baris terakhir yang berisi piksel naga di dalam kanvas 80×80.
 *
 *   DIUKUR, BUKAN DITEBAK — `scripts/_ukur-kaki-naga.mjs` menjalankan
 *   `renderNaga()` untuk kedelapan sudut (0°, 45°, …, 315°) dan mencetak baris
 *   terbawah yang berisi sel. Hasilnya SAMA di semua sudut: y=66. Jadi kakinya
 *   ada di baris 66 dari 80, dan 14 baris terbawah kanvas KOSONG.
 *
 *   Kenapa ini penting: kanvas naga direntangkan ke `ukuran` piksel layar.
 *   Ruang kosong 14/80 itu ikut membesar — pada ukuran 192 px menjadi 33,6 px.
 *   Tanpa koreksi, naga MELAYANG 33 px di atas rumputnya sendiri. Itu persis
 *   keluhan pemilik: "kaki maskot harus menginjak tanahnya".
 *
 *   Cara memakainya: kanvas yang TERLIHAT dipotong setinggi
 *   `ukuran × BARIS_KAKI / UKURAN_NAGA`, sehingga baris terakhir yang terlihat
 *   adalah baris kaki. Tanah yang diletakkan sesudahnya otomatis menempel.
 *   Tidak ada angka margin yang perlu ditebak.
 */
const BARIS_KAKI = 66

/**
 * PIJAKAN TANAH untuk maskot — variasi rumpun & bunga.
 *
 * PERMINTAAN PEMILIK:
 *   "bikin maskotnya ada pijakan seperti tanah yang ada variasi rumpun dan
 *    bunga"
 *
 * KENAPA MASKOT BUTUH PIJAKAN:
 *   Naga yang berdiri di atas kekosongan terlihat seperti stiker yang ditempel,
 *   bukan tokoh yang berdiri di dunia. Pijakan memberi tahu di mana kakinya
 *   menyentuh tanah, sehingga maskot terasa berada di dalam taman yang sama
 *   dengan adegan level — satu bahasa visual.
 *
 * KENAPA DIGAMBAR SEBAGAI BLOK PIXEL, BUKAN SVG/SHADOW:
 *   Panduan §3 melarang kurva dan segi empat lebar-tipis. Pijakan dibuat dari
 *   blok-blok pendek yang naik-turun (undakan), warnanya dari palet Neo-Pixel
 *   yang sama dengan pemandangan. Susunannya DITENTUKAN, bukan acak, supaya
 *   gambarnya sama setiap render — taman yang bergeser sendiri saat halaman
 *   diperbarui terlihat rusak.
 *
 * Variannya: rumput tinggi-rendah berselang-seling, satu rumpun bunga di kiri,
 * satu di kanan, dan batu kecil di tengah supaya tidak terlihat seperti dua
 * potongan rumput yang sama.
 */
function PijakanTanah({ lebar }: { lebar: number }) {
  /*
    UKURAN PIJAKAN — dihitung, bukan dikira-kira.

    `PERMUKAAN` adalah BARIS tempat kaki naga menyentuh tanah. Ia diekspor
    sebagai `BARIS_PERMUKAAN` supaya `Maskot` bisa menarik pijakan ini ke atas
    sebesar tepat ruang kosong di bawah kaki naga. Dua angka itu (baris kaki
    naga = 66, baris permukaan = `PERMUKAAN`) adalah satu-satunya yang
    menentukan apakah naganya menginjak tanah — jadi keduanya harus
    terdefinisi, bukan hasil coba-coba margin.

    KENAPA 26 BARIS, BUKAN 18: pada 18 baris, rumput dan bunga hanya setinggi
    2–3 piksel di dalam kanvas yang lalu DIRENTANGKAN ke layar. Hasilnya persis
    yang terlihat di screenshot: pita hijau datar, rumpun dan bunga tidak
    terbaca. Tanah harus cukup tinggi untuk memuat rumpun (±8 baris) dan bunga
    (±11 baris), ditambah isi tanah di bawah permukaan.
  */
  const PERMUKAAN = 12
  const tinggi = 26
  const unit = Math.max(3, Math.round(lebar / 24))

  /*
    KENAPA <canvas>, BUKAN <svg>:

    Tes desain (`tests/desain.test.tsx`) mengunci bahwa maskot TIDAK memakai
    SVG — panduan §07 menetapkan maskot sebagai kanvas voxel. Pijakan ini
    bagian dari maskot, jadi ia harus memakai jalur gambar yang sama. Memakai
    SVG akan membuat aturan itu bolong hanya untuk tanah.

    KENAPA WARNA INI, BUKAN WARNA BARU:

    Pagar desain menolak hex di luar token. Hijau tanah & abu batu yang dipakai
    adegan level SUDAH ada di palet pemandangan (dan sudah lolos pagar), jadi
    pijakan memakai warna yang sama — bukan mengarang hijau baru yang membuat
    taman maskot berbeda warna dari taman adegan.
  */
  const kanvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const kanvas = kanvasRef.current
    if (!kanvas) return
    const ctx = kanvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, lebar, tinggi)

    const TANAH_ATAS = '#15803D'
    const TANAH_ISI = '#16A34A'
    const RUMPUT_TUA = '#064E3B'
    const RUMPUT_MUDA = '#4ADE80'
    const BUNGA_KELOPAK = '#EC268F'
    const BUNGA_TENGAH = '#FBBF24'
    const BATU = '#64748B'
    const BATU_TERANG = '#CBD5E1'

    const kotak = (x: number, y: number, w: number, h: number, fill: string) => {
      ctx.fillStyle = fill
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
    }

    /* Permukaan tanah: blok selebar `unit*2` dengan tinggi bergantian.
       Pola naik-turun tetap (0,1,0,1,2,1,0,1,2,1) — bukan acak, tapi juga
       tidak lurus seperti penggaris (panduan §3: hindari pita lebar-tipis).

       KENAPA SEMUA DIUKUR DARI `PERMUKAAN`, BUKAN `tinggi - 6`: dulu tiap
       rumput dihitung dari dasar kanvas (`tinggi - 6`). Begitu tinggi kanvas
       diubah, rumput dan tanah bergeser sendiri-sendiri dan rumpunnya keluar
       dari tanah. Sekarang SATU baris (`PERMUKAAN`) menjadi acuan: permukaan
       tanah, isi tanah, rumput, dan bunga semuanya mengacu ke sana. */
    const pola = [0, 1, 0, 1, 2, 1, 0, 1, 2, 1]
    let i = 0
    for (let x = 0; x < lebar; x += unit * 2, i += 1) {
      const naik = pola[i % pola.length]
      const w = Math.min(unit * 2 + 1, lebar - x)
      // Blok permukaan naik-turun; yang lebih tinggi menutupi yang di kiri.
      kotak(x, PERMUKAAN - naik, w, naik + 1, TANAH_ATAS)
    }
    // Isi tanah di bawah permukaan, sampai dasar kanvas. Satu blok penuh supaya
    // tidak ada celah terang yang terbaca sebagai garis putih.
    kotak(0, PERMUKAAN + 1, lebar, tinggi - PERMUKAAN - 1, TANAH_ISI)
    // Garis gelap tipis tepat di bawah permukaan: memberi kesan kedalaman.
    kotak(0, PERMUKAAN + 1, lebar, 1, RUMPUT_TUA)

    /**
     * Rumpun rumput: tiga helai berbeda tinggi, tumbuh KE ATAS dari permukaan.
     *
     * `naik` = tinggi helai tertinggi. Helai tengah paling tinggi dan paling
     * terang supaya rumpunnya terbaca sebagai rumpun, bukan tiga balok.
     */
    const rumpun = (cx: number, naik: number) => {
      kotak(cx, PERMUKAAN - naik + 2, unit, naik - 1, RUMPUT_TUA)
      kotak(cx + unit, PERMUKAAN - naik, unit, naik + 1, RUMPUT_MUDA)
      kotak(cx + unit * 2, PERMUKAAN - naik + 3, unit, naik - 2, RUMPUT_TUA)
    }

    /**
     * Bunga: batang + kelopak bentuk plus + tengah.
     *
     * Kelopak dibuat dari TIGA blok mendatar bertingkat (bukan satu balok
     * lebar) supaya bentuknya tetap pixel-art dan tidak menjadi pita.
     */
    const bunga = (cx: number, naik: number) => {
      // Batang
      kotak(cx, PERMUKAAN - naik, unit, naik + 1, RUMPUT_TUA)
      // Daun kecil di tengah batang
      kotak(cx + unit, PERMUKAAN - Math.round(naik / 2), unit, 2, RUMPUT_MUDA)
      // Kelopak: tengah + dua sisi + atas
      kotak(cx - unit, PERMUKAAN - naik - unit, unit * 3, unit, BUNGA_KELOPAK)
      kotak(cx, PERMUKAAN - naik - unit * 2, unit, unit, BUNGA_KELOPAK)
      // Tengah bunga
      kotak(cx, PERMUKAAN - naik - unit, unit, unit, BUNGA_TENGAH)
    }

    /*
      Tata letak DITENTUKAN, bukan acak: acak membuat taman bergeser setiap
      render dan terlihat rusak. Urutannya berselang-seling rumput/bunga/batu
      supaya tidak ada dua rumpun sejenis yang berdempetan.
    */
    rumpun(Math.round(lebar * 0.03), 7)
    bunga(Math.round(lebar * 0.17), 11)
    rumpun(Math.round(lebar * 0.3), 6)
    // Batu: dua blok bertumpuk + pantulan terang.
    kotak(Math.round(lebar * 0.44), PERMUKAAN - 3, unit * 2, 4, BATU)
    kotak(Math.round(lebar * 0.44) + unit, PERMUKAAN - 5, unit, 2, BATU)
    kotak(Math.round(lebar * 0.44), PERMUKAAN - 3, unit, 1, BATU_TERANG)
    rumpun(Math.round(lebar * 0.56), 8)
    bunga(Math.round(lebar * 0.72), 9)
    rumpun(Math.round(lebar * 0.86), 6)
    bunga(Math.round(lebar * 0.94), 8)
  }, [lebar, tinggi, unit])

  return (
    <canvas
      ref={kanvasRef}
      width={lebar}
      height={tinggi}
      data-pijakan
      /* Baris permukaan tanah di dalam kanvas pijakan. Dipakai `Maskot` untuk
         menarik pijakan ke atas sehingga baris ini jatuh TEPAT di baris kaki
         naga. Tanpa angka ini, penempatan hanya bisa ditebak marginnya — dan
         tebakan itulah yang membuat naganya melayang. */
      data-permukaan={PERMUKAAN}
      aria-hidden="true"
      className="block [image-rendering:pixelated]"
      style={{ imageRendering: 'pixelated' }}
    />
  )
}

export function Maskot({
  /*
    UKURAN 1,5× LEBIH BESAR — permintaan pemilik.
    Bawaan naik dari 96 ke 144 (96 × 1,5) supaya naga terbaca sebagai tokoh
    utama, bukan ornamen kecil. Pemanggil yang butuh lebih kecil mengisi
    sendiri (asisten memakai ukuran sendiri).
  */
  ukuran = 144,
  pesan,
  className = '',
  /** Sudah tidak berpengaruh: tombol panah dihapus, jadi tidak ada yang perlu disembunyikan. Tetap diterima agar pemanggil lama tidak rusak. */
  tanpaPanah = false,
  /**
   * Kelas tambahan untuk BALON pesan — dipakai asisten untuk mewarnai tepi
   * sesuai keadaan (kabar baik / perlu diperbaiki).
   *
   * KENAPA PROP TERPISAH, BUKAN DISUSUN DARI LUAR: Tailwind hanya menghasilkan
   * kelas yang tertulis LENGKAP di kode sumber. Menyusun nama kelas secara
   * dinamis (`${warna}`) menghasilkan kelas yang tidak pernah dibuat, sehingga
   * warnanya diam-diam tidak berlaku — bug yang sulit dilihat karena tampilan
   * tetap "hampir benar".
   */
  kelasBalon = '',
}: {
  ukuran?: number
  /** Bila diisi, balon pesan memakai teks ini dan tidak berganti sendiri. */
  pesan?: string
  className?: string
  tanpaPanah?: boolean
  kelasBalon?: string
}) {
  const kanvasRef = useRef<HTMLCanvasElement | null>(null)

  /*
    SKALA RESPONSIF — PONSEL MENGECILKAN SELURUH TOKOH, BUKAN MENGUBAH BAGIANNYA.

    CACAT YANG DIPERBAIKI (terukur dari tangkapan 390px): pemanggil memberi
    `ukuran={192}`, jadi di layar 390px naga memakan 192px dari 390px lebar.
    Sekitar separuh layar, dan bidang magenta kosong di kiri-kanannya lebar.

    KENAPA SATU FAKTOR, BUKAN UBAH TIAP BAGIAN: lebar kanvas, lebar balon, dan
    lebar pijakan tanah WAJIB tetap SAMA satu sama lain — permintaan pemilik:
    "buat ukuran lebar maskotnya sama dengan tanahnya". Kalau tiap bagian
    diskalakan sendiri-sendiri, ketiganya bisa berbeda dan kaki naga tidak lagi
    menempel tepat di tepi tanahnya.

    Jadi `faktorUkuran` dihitung sekali, lalu dikalikan ke SETIAP dimensi. Di
    layar >= 480px faktornya 1, sehingga tampilan desktop sama persis seperti
    sebelumnya. Naga 192px di ponsel 390px menjadi 192 x (390/480) = 156px:
    lebih kecil, tetapi proporsinya utuh.
  */
  const [faktorUkuran, setFaktorUkuran] = useState(1)
  useEffect(() => {
    if (typeof window === 'undefined') return
    // `matchMedia` tidak ada di jsdom; tanpa cek ini seluruh halaman gagal
    // dirender di tes (`window.matchMedia is not a function`).
    if (typeof window.matchMedia !== 'function') return

    const tanya = window.matchMedia('(max-width: 479px)')
    const hitung = () => {
      /*
        Lebar layar dibagi 480 — BUKAN dikurangi angka tetap. Dengan pembagian,
        factor selalu <= 1 dan menyusut mulus dari 1,0 (layar 480px) ke 0,81
        (layar 390px). Mengurangi angka tetap akan membuat naga tetap 192px di
        layar 320px dan mendorong keluar batas.
      */
      setFaktorUkuran(tanya.matches ? Math.min(1, window.innerWidth / 480) : 1)
    }
    hitung()

    // `addEventListener` dicek karena peramban lama hanya punya
    // `addListener`; tanpa cek, halaman ponsel lama melempar galat.
    if (typeof tanya.addEventListener === 'function') {
      tanya.addEventListener('change', hitung)
      window.addEventListener('resize', hitung)
      return () => {
        tanya.removeEventListener('change', hitung)
        window.removeEventListener('resize', hitung)
      }
    }
  }, [])

  /*
    UKURAN EFEKTIF — satu angka yang dipakai SEMUA bagian di bawah.

    Dibulatkan supaya tidak ada setengah piksel: pixel art dengan lebar pecahan
    membuat `image-rendering: pixelated` menghasilkan baris yang tidak rata.
  */
  const ukuranEfektif = Math.round(ukuran * faktorUkuran)

  /*
    SUDUT AWAL 0° = HADAP DEPAN.

    KENAPA BUKAN 90°: pemilik meminta "posisi awal harus hadap depan". Naga
    yang menyapa pemain harus menatap pemain, bukan memperlihatkan sampingnya.
  */
  const [sudut, setSudut] = useState(0)
  const [pesanAktif, setPesanAktif] = useState<string>(pesan ?? PESAN_DIAM[0])
  const [kilau, setKilau] = useState(false)

  // Animasi idle: sayap & api naik-turun bergantian (§07 toggle "Sayap & Api").
  const [detak, setDetak] = useState(0)
  useEffect(() => {
    if (typeof window === 'undefined') return
    // Sama seperti `PemandanganPixel`: `matchMedia` tidak ada di jsdom dan di
    // peramban lama, jadi harus diperiksa dulu sebelum dipanggil. Tanpa cek ini
    // seluruh halaman gagal dirender di tes (`window.matchMedia is not a
    // function`) — bukan kegagalan kosmetik, tapi kegagalan total.
    if (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const id = window.setInterval(() => setDetak((n) => (n + 1) % 28), 90)
    return () => window.clearInterval(id)
  }, [])

  const geserSayap = detak < 14 ? 0 : -1
  const geserApi = detak < 20 ? 0 : -1

  // --- Menggambar satu frame ke canvas 80×80 ---
  useEffect(() => {
    const kanvas = kanvasRef.current
    if (!kanvas) return
    const ctx = kanvas.getContext('2d')
    if (!ctx) return

    const grid = renderNaga(sudut, geserSayap, geserApi)
    ctx.clearRect(0, 0, UKURAN_NAGA, UKURAN_NAGA)
    for (let y = 0; y < UKURAN_NAGA; y++) {
      for (let x = 0; x < UKURAN_NAGA; x++) {
        const sel = grid[y][x]
        if (!sel) continue
        ctx.fillStyle = sel.warna
        ctx.fillRect(x, y, 1, 1)
      }
    }

    /*
      GARIS LANTAI PALSU DIHAPUS.

      Dulu di sini digambar dua garis pucat di baris 66–67 sebagai "alas".
      Sejak maskot punya pijakan tanah sungguhan, garis itu justru merusak:
      ia tergambar TEPAT DI BAWAH kaki, dan yang berwarna putih 70% membuat
      kaki terlihat terpisah dari tanah — seperti naga yang berdiri di atas
      papan, bukan di atas tanah. Semua kesan "alas" sekarang datang dari
      `PijakanTanah`, jadi tidak boleh ada alas kedua.
    */
  }, [sudut, geserSayap, geserApi])

  /**
   * Memutar satu langkah — SEKARANG LEWAT KLIK NAGA, BUKAN TOMBOL PANAH.
   *
   * PERMINTAAN PEMILIK: "maskot nya hilang tombol untuk membuat dia berputar".
   * Baris tombol `‹  Depan  ›` di bawah naga dihapus, tetapi kemampuan
   * memutarnya TIDAK dihapus — pemilik memilih opsi "tombol hilang, naga tetap
   * bisa menghadap 8 arah". Jadi putarannya dipindah ke naga itu sendiri.
   *
   * KENAPA KLIK = PUTAR, BUKAN KLIK = PESAN SAJA:
   *   Kalau klik hanya mengganti pesan, kemampuan 360° yang sudah dibangun
   *   (delapan sisi berbeda) jadi tidak bisa dijangkau sama sekali — fitur yang
   *   hilang tanpa disadari. Satu klik kini melakukan keduanya: naga berpaling
   *   DAN berbicara. Keduanya wajar terjadi bersamaan saat orang menyentuh
   *   mainan, jadi tidak terasa seperti dua aksi yang dipaksakan.
   *
   * Dibulatkan ke kelipatan `LANGKAH_DERAJAT` supaya naga selalu berhenti pada
   * sisi yang bisa dikenali (depan, 3/4 depan, samping, …). Tanpa pembulatan,
   * klik berulang kali membuat sudut menumpuk angka ganjil seperti 37° yang
   * tidak ada artinya bagi pemain.
   */
  const putar = useCallback(
    (arah: 1 | -1) => {
      setSudut((lama) => {
        const berikut = lama + arah * LANGKAH_DERAJAT
        return ((berikut % 360) + 360) % 360
      })
      if (!pesan) setPesanAktif(SEMUA_PESAN[Math.floor(Math.random() * SEMUA_PESAN.length)])
    },
    [pesan],
  )

  /**
   * Klik pada naga: PUTAR SATU LANGKAH + reaksi melompat.
   *
   * `putar` dipanggil lebih dulu supaya sudut dan pesan berubah bersamaan.
   * `kilau` tetap ada sebagai umpan balik visual bahwa kliknya diterima —
   * tanpa itu, pada naga yang menghadap depan, satu klik ke 3/4 depan hanya
   * mengubah beberapa piksel dan terasa seperti klik yang gagal.
   */
  const klik = useCallback(() => {
    if (pesan) return
    putar(1)
    setKilau(true)
    window.setTimeout(() => setKilau(false), 420)
  }, [pesan, putar])

  const label = pesan ?? pesanAktif
  const arah = labelArah(sudut)

  return (
    /*
      CATATAN PENTING — `relative z-20` pada pembungkus maskot.

      Bug yang terukur (scripts/_bedah-zindex.mjs): gelembung ucapan tampak
      KOSONG. Teksnya ada di DOM, warnanya #141115 di atas latar putih, dan
      `checkVisibility()` mengembalikan true — jadi bukan soal kontras.

      Penyebabnya lapisan: hero punya `div.relative.z-10` setinggi 0..860px,
      sedangkan maskot duduk di zona pink mulai y 824. Gelembungnya
      (y 824..872) jatuh di area yang masih tertutup lapisan hero yang ber
      z-10. Elemen tanpa z-index selalu dicat DI BAWAH elemen ber-z-index.

      Perbaikan: pembungkus ini diberi `relative z-20` supaya seluruh maskot
      (gelembung + kanvas + label) berada di atas lapisan hero. z-20 dipilih
      karena di halaman ini lapisan tertinggi lain adalah z-10 (navbar &
      pembatas gerigi) — jadi angka ini jelas di atasnya tanpa perlu lompat
      ke nilai besar yang mengaburkan maksud.
    */
    <div className={`relative z-20 flex flex-col items-center ${className}`}>
      {/*
        BALON PESAN — inilah satu-satunya interaksi teks maskot.

        `role="status"` supaya pembaca layar mengumumkan pesan baru tanpa
        merebut fokus. `aria-live="polite"` penting: maskot berbicara sendiri
        saat diputar atau diklik.

        KENAPA BALON, BUKAN KARTU: permintaan pemilik — "interaksi gunakan
        balon pesan, jadi hanya ada maskot saja, seperti pada laprakgen".
        Balon menempel pada tokoh; kartu memisahkannya menjadi panel.

        KENAPA BISA TIDAK DIRENDER SAMA SEKALI:
        Saat maskot dipakai sebagai ASISTEN di halaman level (`AsistenNaga`),
        pesannya ditampilkan di balon yang sama, jadi `pesan` diisi. Kalau
        `pesan` sengaja dikosongkan (""), tidak ada yang mau dikatakan — dan
        gelembung kosong dengan `role="status"` akan diumumkan pembaca layar
        sebagai bisu. Sudah terukur: `role="status"` berisi string kosong
        membuat pemeriksa mengira asisten bisu. Jadi: kalau tidak ada yang mau
        dikatakan, jangan gambar balonnya.
      */}
      {label.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          /* Balon: sudut kecil di bawah menunjuk ke naga. `pixel-tegas` memberi
             tepi keras khas neo-pixel, sesuai panduan §3. */
          style={{ width: ukuranEfektif, maxWidth: ukuranEfektif }}
          className={`pixel-tegas relative mb-2 box-border border-[3px] border-ink-primary bg-surface-white px-3 py-2 text-center ${kelasBalon}`}
        >
          <p className="font-sans text-[11px] leading-snug font-semibold text-ink-primary">
            {pecahKataPanjang(label, ukuranEfektif)}
          </p>
          {/* Ekor balon: bentuk kecil di bawah, menunjuk ke maskot. */}
          <span
            aria-hidden="true"
            className="absolute -bottom-[9px] left-1/2 -ml-[6px] h-0 w-0 border-x-[6px] border-t-[9px] border-x-transparent border-t-tinta"
          />
        </div>
      )}

      {/*
        NAGA BERDIRI TEPAT DI ATAS TANAHNYA — DENGAN MEMOTONG RUANG KOSONG.

        PENGUKURAN (scripts/_ukur-kaki-naga.mjs): kaki naga selalu berada di
        baris y=66 dari kanvas 80 baris, di SEMUA sudut 0°–360°. Jadi ada 14
        baris kosong di bawah kakinya, dan itu 17,5% tinggi kanvas.

        KENAPA MEMOTONG, BUKAN MENARIK TANAH KE ATAS:
          Percobaan pertama memakai `marginTop` negatif untuk menarik pijakan
          ke atas. Hasilnya TERUKUR SALAH BESAR: tanah naik 100 px melewati
          kaki dan MENUTUPI badan naga (lihat screenshots
          scripts/_shot/maskot-hero.png sebelum perbaikan ini). Margin negatif
          tidak bisa diandalkan karena ia menghitung dari kotak elemen, bukan
          dari baris piksel tempat kakinya berada, dan di dalam flex-column ia
          menimpa elemen lain alih-alih merapatkannya.

          Solusi yang benar: BUANG ruang kosongnya. Kanvas digambar penuh
          80×80, tetapi kotak yang terlihat hanya setinggi baris kaki —
          `tinggiTampil = ukuran × 66/80`. Sisanya dipotong oleh pembungkus
          `overflow-hidden`. Dengan begitu baris TERAKHIR kanvas yang terlihat
          ADALAH baris kaki, dan tanah yang diletakkan sesudahnya otomatis
          menempel tepat di kakinya — tanpa satu pun angka margin.

        KENAPA `ukuran` MASIH 192/138: pemilik meminta maskot 1,5× lebih besar.
        Yang 1,5× adalah TINGGI TOKOH yang terlihat, dan itu tetap terjaga
        karena seluruh 66 baris naga direntangkan selebar `ukuran`.
      */}
      <div
        className="overflow-hidden"
        style={{ width: ukuranEfektif, height: Math.round((ukuranEfektif * BARIS_KAKI) / UKURAN_NAGA) }}
      >
        <button
          type="button"
          onClick={klik}
          title={`${label} — ${arah}`}
          aria-label={`Maskot naga pixel 360 derajat. Sudut ${Math.round(sudut)} derajat, menghadap ${arah}. ${label}`}
          className="block cursor-pointer touch-manipulation select-none bg-transparent p-0 leading-none"
          style={{ width: ukuranEfektif, height: ukuranEfektif }}
        >
          <canvas
            ref={kanvasRef}
            width={UKURAN_NAGA}
            height={UKURAN_NAGA}
            data-piksel
            /* Baris kaki naga. Dipakai tes & penguji untuk memastikan pijakan
               menempel tepat di kaki, bukan ditebak. */
            data-kaki={BARIS_KAKI}
            className={`h-full w-full [image-rendering:pixelated] ${kilau ? 'animate-pixel-float' : ''}`}
            style={{ imageRendering: 'pixelated' }}
            aria-hidden="true"
          />
        </button>
      </div>

      {/*
        PIJAKAN TANAH — diletakkan LANGSUNG di bawah kanvas yang sudah dipotong,
        jadi baris permukaan tanahnya berimpit dengan baris kaki naga.

        ==============================================================
        LEBAR TANAH = LEBAR KANVAS NAGA — PERMINTAAN PEMILIK
        ==============================================================

        *"buat ukuran lebar maskotnya sama dengan tanahnya"*

        ANGKA LAMA: tanah 1,15× kanvas (terukur 159px vs 138px), lalu digeser
        -8px agar meluber ke kiri-kanan. Maksudnya "naga berdiri di tengah taman
        kecil". Yang terlihat di layar justru sebaliknya: kaki naga yang hanya
        138px lebar berdiri di atas tanah 159px, sehingga ada rumput kosong di
        kiri-kanan kaki — dan naga terbaca seperti mengambang di depan tanah,
        bukan menginjaknya.

        SEKARANG: tanah dibuat SAMA LEBAR dengan kanvas, tanpa geseran. Kaki naga
        dan tepi tanah berakhir di garis yang sama, jadi namanya "pijakan" menjadi
        benar: yang ia pijak adalah miliknya, bukan taman milik orang lain.

        KENAPA TIDAK PERLU DIGESER LAGI: karena lebarnya sama, `marginLeft` negatif
        hanya akan membuatnya keluar batas kiri. Nilai 0 berarti tepat.
      */}
      <div data-pijakan style={{ marginLeft: 0 }}>
        <PijakanTanah lebar={ukuranEfektif} />
      </div>

      {/*
        TIDAK ADA BARIS TOMBOL DI SINI.

        RIWAYAT: dulu ada `‹  Depan  ›` di bawah naga sebagai pengganti
        geser-kursor. Pemilik meminta tombol itu DIHILANGKAN — "maskot nya
        hilang tombol untuk membuat dia berputar". Alasannya masuk akal: baris
        tombol membuat naga terbaca seperti alat dengan panel kendali, bukan
        seperti tokoh yang menemani pemain.

        Putarannya tidak hilang: klik pada naga memutar satu langkah 45°.
        Lihat komentar pada `klik` di atas. Prop `tanpaPanah` tetap
        dipertahankan API-nya agar pemanggil lama (asisten) tidak perlu diubah,
        tetapi sekarang tidak ada tombol yang bisa disembunyikan.
      */}
    </div>
  )
}

/** Warna maskot, diekspor agar halaman lain bisa menyelaraskan aksen. */
export const WARNA_MASKOT = PALET_NAGA

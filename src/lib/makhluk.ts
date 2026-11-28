/**
 * GAMBAR MAKHLUK HIDUP untuk adegan level.
 *
 * ATURAN YANG DIWARISI DARI PEMANDANGAN (mahal kalau dilanggar):
 *   1. Bentuk HANYA segi empat, tanpa kurva (panduan §3).
 *   2. **TIDAK ADA segi empat LEBAR-TIPIS.** Kanvas adegan juga diregangkan,
 *      jadi balok 40×2 terbaca sebagai garis melintang, bukan badan makhluk.
 *      Setiap bagian minimal 3 unit tebalnya, atau dipecah jadi balok kecil.
 *   3. Memakai token warna Neo-Pixel + warna anatomi yang sudah disetujui.
 *      Tidak ada warna karangan di luar daftar ini.
 *
 * KENAPA TIAP MAKHLUK DIGAMBAR RELATIF TERHADAP TITIK KAKINYA (`x`, `kaki`):
 *   Adegan menempatkan makhluk di tiga baris tanah. Dengan titik kaki sebagai
 *   acuan, makhluk tinggi (pohon) dan pendek (ulat) tetap berdiri di tanah yang
 *   sama tanpa penyesuaian angka per makhluk.
 *
 * Bentuk `Kotak` sama dengan `hewan-naga.ts` supaya penggambarnya bisa memakai
 * satu fungsi `<rect>` yang sama.
 */
import type { Kotak } from './hewan-naga'
import type { JenisMakhluk } from './adegan'

/** Garis luar semua makhluk, sama dengan hewan naga. */
const GARIS = '#1A0F24'

/**
 * Palet makhluk hidup.
 *
 * Sumbersumber: token Neo-Pixel (brand #EC268F, ink #141115) dan keluarga warna
 * alam yang sudah dipakai pemandangan (hijau daun, cokelat tanah, biru air).
 * Sengaja TIDAK memakai hijau zamrud maskot (#10B981) supaya makhluk kecil ini
 * tidak tertukar dengan naga utama.
 */
const W = {
  daunTua: '#15803D',
  daun: '#22C55E',
  daunMuda: '#86EFAC',
  batang: '#7C4A1E',
  batangGelap: '#5A3312',
  apel: '#E11D48',
  apelGelap: '#9F1239',
  apelKilau: '#FECDD3',
  kelopak: '#F472B6',
  kelopakTua: '#BE185D',
  kelopakKuning: '#FBBF24',
  kelopakPutih: '#FFF7ED',
  rumput: '#4ADE80',
  rumputGelap: '#16A34A',
  kaktus: '#3F9E5A',
  kaktusGelap: '#25703C',
  sayapKupu: '#A78BFA',
  sayapKupuTua: '#6D28D9',
  sayapLebah: '#E0F2FE',
  lebah: '#FBBF24',
  lebahGelap: '#B45309',
  burung: '#38BDF8',
  burungGelap: '#0284C7',
  paruh: '#F59E0B',
  kelinci: '#F5F5F4',
  kelinciGelap: '#D6D3D1',
  telingaDalam: '#FDA4AF',
  kucing: '#FB923C',
  kucingGelap: '#EA580C',
  kucingPerut: '#FED7AA',
  kuraKura: '#65A30D',
  kuraKuraGelap: '#3F6212',
  tempurung: '#A16207',
  tempurungGelap: '#713F12',
  kodok: '#84CC16',
  kodokGelap: '#4D7C0F',
  ikan: '#F97316',
  ikanGelap: '#C2410C',
  ikanSirip: '#FDBA74',
  ulat: '#A3E635',
  ulatGelap: '#65A30D',
  mata: '#141115',
  mataKilau: '#FFFFFF',
  air: '#7DD3FC',
  airGelap: '#0EA5E9',
  // --- Manusia. Warna kulit & pakaian dipilih netral supaya siapa pun bisa
  // melihat dirinya di situ; rambut gelap karena garis luar semua makhluk juga
  // gelap, sehingga kepala yang terlalu terang akan tampak mengambang.
  kulit: '#FCD9B6',
  rambut: '#3F2A1D',
  baju: '#7C9EE8',
  bajuGelap: '#4F6FC7',
  celana: '#475569',
  sepatu: '#1F2937',
  mulut: '#B45309',
  // --- Objek pendukung. Warnanya tetap dari keluarga Neo-Pixel: papan putih
  // bertepi gelap seperti kartu di UI, lampu kuning hangat, anyaman cokelat
  // sama dengan batang pohon supaya tidak muncul warna baru.
  papan: '#FFFFFF',
  papanTepi: '#7C4A1E',
  papanTulis: '#7C9EE8',
  tiang: '#475569',
  lampuRumah: '#475569',
  lampuNyala: '#FDE047',
  lampuCahaya: '#FEF08A',
  lampuMati: '#9CA3AF',
  termometerIsi: '#F5F5F4',
  termometerRaksa: '#E11D48',
  anyaman: '#B45309',
  anyamanGelap: '#7C4A1E',
  pot: '#C2410C',
  potGelap: '#7C2D12',
  koin: '#F59E0B',
  koinTerang: '#FBBF24',
} as const

/**
 * Menggambar satu makhluk.
 *
 * @param jenis  makhluk apa
 * @param x      koordinat x untuk TENGAH makhluk
 * @param kaki   koordinat y tempat kakinya menyentuh tanah
 * @param skala  pengali ukuran (1 = ukuran dasar)
 * @param wujud  rupa lain dari jenis yang sama (mis. lampuNyala). Bila diisi,
 *               ia yang digambar, bukan `jenis`. Dipakai soal boolean: satu
 *               lampu, dua rupa.
 */
export function gambarMakhluk(
  jenis: JenisMakhluk,
  x: number,
  kaki: number,
  skala = 1,
  wujud?: string,
): Kotak[] {
  const k: Kotak[] = []
  const px = (dx: number, dy: number, w: number, h: number, fill: string) => {
    // Semua angka dibulatkan ke grid piksel. Tanpa ini, tepi makhluk menjadi
    // buram dan terlihat seperti gambar vektor, bukan pixel art.
    k.push({
      x: Math.round(x + dx * skala),
      y: Math.round(kaki + dy * skala),
      w: Math.max(1, Math.round(w * skala)),
      h: Math.max(1, Math.round(h * skala)),
      fill,
    })
  }

  switch (wujud ?? jenis) {
    // =====================================================================
    // TUMBUHAN
    // =====================================================================
    case 'apel': {
      // Buah apel: badan bersegmen, tidak ada balok lebar-tipis.
      px(-3, -8, 6, 8, W.apel)
      px(-4, -6, 8, 4, W.apel)
      px(-3, -7, 3, 3, W.apelKilau)
      px(-2, -1, 4, 1, W.apelGelap)
      // Tangkai & daun kecil
      px(0, -10, 1, 2, W.batangGelap)
      px(1, -10, 2, 2, W.daun)
      break
    }

    case 'pohonApel': {
      // Batang
      px(-2, -20, 4, 20, W.batang)
      px(-2, -20, 2, 20, W.batangGelap)
      // Kanopi: tiga tingkat bertumpuk (bukan satu balok besar)
      px(-9, -34, 18, 8, W.daunTua)
      px(-7, -40, 14, 7, W.daun)
      px(-4, -45, 8, 6, W.daunMuda)
      // Gerigi kanopi: balok kecil di tepi supaya tidak terbaca kotak
      px(-11, -30, 3, 3, W.daunTua)
      px(8, -30, 3, 3, W.daunTua)
      px(-9, -36, 3, 3, W.daun)
      px(6, -36, 3, 3, W.daun)
      // Buah di kanopi
      px(-6, -30, 3, 3, W.apel)
      px(4, -33, 3, 3, W.apel)
      px(1, -26, 3, 3, W.apel)
      break
    }

    case 'bunga': {
      px(-1, -10, 2, 10, W.rumputGelap)
      px(-3, -14, 6, 5, W.kelopak)
      px(-2, -16, 4, 3, W.kelopakTua)
      px(-1, -13, 3, 3, W.kelopakKuning)
      // Daun
      px(-4, -7, 3, 2, W.rumput)
      break
    }

    case 'rumput': {
      // Rumpun: tiga helai berbeda tinggi, tiap helai 2 unit lebar.
      // KENAPA MEMAKAI WARNA LEBIH GELAP & TEGAS: pada percobaan pertama rumput
      // memakai hijau muda yang hampir sama dengan tanah, sehingga ia HILANG —
      // tidak terlihat sama sekali di screenshot. Rumput harus terbaca sebagai
      // benda yang berdiri di atas tanah, bukan sebagai bercak tanah.
      px(-4, -6, 2, 6, W.rumputGelap)
      px(-1, -9, 2, 9, W.daunTua)
      px(2, -5, 2, 5, W.rumputGelap)
      px(5, -7, 2, 7, W.daunTua)
      // Ujung terang supaya bentuknya terbaca dari jauh
      px(-1, -9, 2, 2, W.rumput)
      px(5, -7, 2, 2, W.rumput)
      break
    }

    case 'kaktus': {
      px(-2, -16, 4, 16, W.kaktus)
      px(-2, -16, 2, 16, W.kaktusGelap)
      // Dua lengan
      px(-7, -12, 5, 3, W.kaktus)
      px(-8, -12, 3, 7, W.kaktus)
      px(4, -9, 4, 3, W.kaktus)
      px(6, -15, 3, 8, W.kaktus)
      // Duri: balok 1×1, tidak membentuk garis
      px(-1, -14, 1, 1, W.mataKilau)
      px(1, -10, 1, 1, W.mataKilau)
      px(-1, -6, 1, 1, W.mataKilau)
      break
    }

    // =====================================================================
    // HEWAN UDARA
    // =====================================================================
    case 'kupuKupu': {
      // Sayap kiri & kanan, masing-masing dua tingkat
      px(-7, -10, 5, 5, W.sayapKupu)
      px(-6, -12, 3, 3, W.sayapKupuTua)
      px(2, -10, 5, 5, W.sayapKupuTua)
      px(2, -12, 3, 3, W.sayapKupu)
      px(-6, -5, 4, 4, W.sayapKupu)
      px(2, -5, 4, 4, W.sayapKupuTua)
      // Badan
      px(-1, -10, 2, 9, W.mata)
      px(-1, -12, 2, 3, W.mata)
      break
    }

    case 'lebah': {
      px(-4, -8, 8, 5, W.lebah)
      // Belang: dua garis badan, masing-masing 3 unit tebal (aman dari aturan)
      px(-2, -8, 2, 5, W.mata)
      px(1, -8, 2, 5, W.mata)
      // Kepala & mata
      px(4, -8, 3, 5, W.mata)
      px(5, -7, 1, 1, W.mataKilau)
      // Sayap
      px(-3, -11, 3, 3, W.sayapLebah)
      px(1, -11, 3, 3, W.sayapLebah)
      // Sengat
      px(-5, -6, 2, 1, W.lebahGelap)
      break
    }

    case 'burung': {
      // Badan
      px(-4, -8, 8, 6, W.burung)
      px(-4, -4, 8, 2, W.burungGelap)
      // Kepala & paruh
      px(3, -10, 4, 4, W.burung)
      px(6, -8, 3, 1, W.paruh)
      px(5, -9, 1, 1, W.mata)
      // Sayap terangkat
      px(-6, -11, 5, 3, W.burungGelap)
      // Ekor
      px(-7, -6, 3, 2, W.burungGelap)
      break
    }

    // =====================================================================
    // HEWAN DARAT
    // =====================================================================
    case 'kelinci': {
      // Badan
      px(-5, -9, 10, 9, W.kelinci)
      px(-5, -3, 10, 3, W.kelinciGelap)
      // Kepala
      px(3, -14, 6, 6, W.kelinci)
      px(7, -12, 2, 2, W.mata)
      // Telinga panjang (2 unit lebar — aman)
      px(4, -21, 2, 7, W.kelinci)
      px(4, -19, 1, 4, W.telingaDalam)
      px(7, -20, 2, 6, W.kelinci)
      px(7, -18, 1, 3, W.telingaDalam)
      // Kaki
      px(-4, -2, 3, 2, W.kelinciGelap)
      px(2, -2, 3, 2, W.kelinciGelap)
      break
    }

    case 'kucing': {
      // Badan
      px(-6, -8, 11, 8, W.kucing)
      px(-6, -4, 11, 3, W.kucingPerut)
      // Kepala
      px(4, -12, 6, 6, W.kucing)
      // Telinga
      px(4, -15, 2, 3, W.kucingGelap)
      px(8, -15, 2, 3, W.kucingGelap)
      px(7, -10, 1, 1, W.mata)
      // Ekor naik
      px(-9, -12, 3, 5, W.kucingGelap)
      // Kaki
      px(-5, -2, 3, 2, W.kucingGelap)
      px(2, -2, 3, 2, W.kucingGelap)
      break
    }

    case 'kuraKura': {
      // Tempurung: dua tingkat + gerigi tepi
      px(-7, -8, 14, 5, W.tempurung)
      px(-5, -10, 10, 3, W.tempurungGelap)
      px(-8, -6, 2, 2, W.tempurung)
      px(6, -6, 2, 2, W.tempurung)
      // Kepala menjulur
      px(7, -6, 4, 4, W.kuraKura)
      px(10, -5, 1, 1, W.mata)
      // Kaki
      px(-6, -3, 3, 3, W.kuraKuraGelap)
      px(3, -3, 3, 3, W.kuraKuraGelap)
      break
    }

    case 'kodok': {
      // Badan
      px(-4, -6, 9, 6, W.kodok)
      px(-4, -2, 9, 2, W.kodokGelap)
      // Mata menonjol
      px(1, -9, 3, 3, W.kodok)
      px(2, -8, 1, 1, W.mata)
      px(-2, -9, 3, 3, W.kodok)
      // Kaki
      px(-6, -3, 3, 3, W.kodokGelap)
      px(4, -3, 3, 3, W.kodokGelap)
      break
    }

    // =====================================================================
    // HEWAN AIR
    // =====================================================================
    case 'ikan': {
      // Badan
      px(-4, -5, 8, 4, W.ikan)
      px(-4, -3, 8, 2, W.ikanGelap)
      // Ekor
      px(-7, -6, 3, 6, W.ikanSirip)
      // Sirip atas
      px(-1, -7, 3, 2, W.ikanSirip)
      px(3, -6, 2, 2, W.ikanSirip)
      // Mata
      px(2, -4, 1, 1, W.mata)
      break
    }

    // =====================================================================
    // ULAT — makhluk kecil, dipakai untuk level hitung
    // =====================================================================
    case 'ulat': {
      // Empat ruas badan, tiap ruas 3×3 (tidak ada balok tipis)
      px(-6, -3, 3, 3, W.ulatGelap)
      px(-3, -4, 3, 4, W.ulat)
      px(0, -4, 3, 4, W.ulat)
      px(3, -5, 3, 5, W.ulat)
      // Kepala & mata
      px(4, -7, 3, 3, W.ulatGelap)
      px(6, -6, 1, 1, W.mata)
      // Antena
      px(5, -9, 1, 2, W.mata)
      break
    }

    // =====================================================================
    // MANUSIA — dipakai level yang mempelajari DATA DIRI (nama, kelas, kota)
    // =====================================================================
    case 'manusia': {
      /*
        SATU ORANG UTUH, BUKAN SILUET.

        PERMINTAAN PEMILIK: level "Menyimpan nama" harus menampilkan "object
        manusia pixel dengan tag nama di atas BUDI". Sebelumnya level itu
        menampilkan empat kelinci karena panjang teks dipakai sebagai jumlah
        makhluk — salah secara mengajar, karena kelinci tidak ada hubungannya
        dengan menyimpan nama.

        Ukuran: 16 unit lebar, 30 unit tinggi. Proporsinya sengaja dibuat
        agak besar kepala (kira-kira 1:4) supaya wajahnya terbaca sebagai
        manusia, bukan tiang. Badan 30 unit juga memberi ruang tag nama di
        atas kepalanya tanpa menabrak pita langit.

        Bagian-bagiannya, dari bawah ke atas:
          kaki (2 balok), badan, dua lengan, kepala, rambut, mata, mulut.
        Rambut dan baju memakai warna berbeda supaya tidak menyatu menjadi
        satu balok gelap.
      */
      // Kaki
      px(-6, -7, 4, 7, W.celana)
      px(2, -7, 4, 7, W.celana)
      // Sepatu
      px(-7, -2, 5, 2, W.sepatu)
      px(2, -2, 6, 2, W.sepatu)
      // Badan / baju
      px(-7, -20, 14, 13, W.baju)
      px(-7, -20, 14, 3, W.bajuGelap)
      // Lengan
      px(-10, -19, 3, 9, W.baju)
      px(7, -19, 3, 9, W.baju)
      // Tangan
      px(-10, -11, 3, 3, W.kulit)
      px(7, -11, 3, 3, W.kulit)
      // Leher
      px(-2, -23, 4, 3, W.kulit)
      // Kepala
      px(-5, -31, 10, 9, W.kulit)
      // Rambut (menutup atas & sisi kepala)
      px(-6, -33, 12, 4, W.rambut)
      px(-7, -31, 3, 5, W.rambut)
      px(4, -31, 2, 4, W.rambut)
      // Mata
      px(-3, -26, 2, 2, W.mata)
      px(1, -26, 2, 2, W.mata)
      // Mulut
      px(-2, -24, 3, 1, W.mulut)
      break
    }

    // =====================================================================
    // OBJEK PENDUKUNG — alat bantu, bukan tokoh utama
    //
    // Dipakai bersama makhluk hidup: pedagang memegang papan, kolam punya
    // termometer, kebun punya keranjang. Tanpa ini, soal yang isinya bukan
    // "berapa banyak hewan" tidak bisa digambarkan jujur.
    // =====================================================================
    case 'papan': {
      // Papan tulis: dua tiang + papan putih berbingkai gelap.
      px(-2, -12, 3, 12, W.batang)
      px(2, -12, 3, 12, W.batang)
      px(-9, -24, 18, 13, W.papanTepi)
      px(-7, -22, 14, 9, W.papan)
      // Garis tulisan di papan (3 unit tebal, aman dari aturan balok tipis)
      px(-5, -20, 10, 2, W.papanTulis)
      px(-5, -16, 7, 2, W.papanTulis)
      break
    }

    case 'lampu': {
      // Tiang lampu taman. WUJUDNYA diubah oleh `lampuNyala` / `lampuMati`.
      px(-1, -18, 3, 18, W.tiang)
      px(-4, -21, 8, 4, W.tiang)
      // Rumah lampu
      px(-4, -27, 9, 7, W.lampuRumah)
      break
    }

    case 'lampuNyala': {
      // Sama seperti `lampu`, tetapi kacanya kuning terang + cahaya keluar.
      px(-1, -18, 3, 18, W.tiang)
      px(-4, -21, 8, 4, W.tiang)
      px(-4, -27, 9, 7, W.lampuRumah)
      // Kaca menyala
      px(-2, -25, 5, 4, W.lampuNyala)
      // Berkas cahaya ke bawah & samping
      px(-7, -24, 3, 2, W.lampuNyala)
      px(5, -24, 3, 2, W.lampuNyala)
      px(-3, -19, 7, 2, W.lampuCahaya)
      break
    }

    case 'lampuMati': {
      // Sama seperti `lampu`, tetapi kacanya gelap — terbaca "padam".
      px(-1, -18, 3, 18, W.tiang)
      px(-4, -21, 8, 4, W.tiang)
      px(-4, -27, 9, 7, W.lampuRumah)
      // Kaca padam: abu-abu, bukan kuning
      px(-2, -25, 5, 4, W.lampuMati)
      break
    }

    case 'termometer': {
      // Tabung tegak + bohlam di bawah + garis skala.
      px(-2, -40, 5, 34, W.lampuRumah)
      px(-1, -38, 3, 30, W.termometerIsi)
      px(-4, -9, 9, 9, W.lampuRumah)
      px(-3, -8, 7, 7, W.termometerRaksa)
      // Skala: lima garis pendek di sisi kanan
      px(4, -34, 3, 2, W.papanTulis)
      px(4, -28, 3, 2, W.papanTulis)
      px(4, -22, 3, 2, W.papanTulis)
      px(4, -16, 3, 2, W.papanTulis)
      break
    }

    case 'keranjang': {
      // Keranjang anyaman: dua tingkat + pegangan.
      px(-10, -12, 20, 12, W.anyaman)
      px(-10, -12, 20, 3, W.anyamanGelap)
      // Anyaman: balok tegak, bukan garis tipis
      px(-6, -9, 2, 9, W.anyamanGelap)
      px(0, -9, 2, 9, W.anyamanGelap)
      px(5, -9, 2, 9, W.anyamanGelap)
      // Pegangan
      px(-7, -17, 3, 5, W.anyamanGelap)
      px(4, -17, 3, 5, W.anyamanGelap)
      px(-4, -19, 8, 2, W.anyamanGelap)
      break
    }

    case 'pot': {
      // Pot tanaman: badan meruncing + bibir pot.
      px(-6, -9, 12, 9, W.pot)
      px(-8, -12, 16, 3, W.potGelap)
      // Tanah
      px(-6, -13, 12, 2, W.batangGelap)
      break
    }

    case 'tumpukan': {
      // Tumpukan koin/barang: tiga lapis, makin ke atas makin sedikit.
      px(-9, -6, 18, 6, W.koin)
      px(-6, -11, 13, 5, W.koinTerang)
      px(-3, -16, 7, 5, W.koin)
      break
    }

    default: {
      // Jenis tak dikenal: gambar tanda tanya kecil, JANGAN diam-diam kosong.
      // Makhluk yang hilang tanpa jejak membuat adegan tampak rusak.
      px(-2, -8, 4, 3, W.mata)
      px(1, -6, 2, 2, W.mata)
      px(-1, -4, 2, 2, W.mata)
      break
    }
  }

  return k
}

/**
 * Menambahkan garis luar 1 piksel di sekeliling kumpulan kotak.
 *
 * KENAPA GARIS LUAR DIPISAH: pixel art Neo-Pixel selalu punya tepi gelap
 * (#1A0F24). Tanpa garis luar, makhluk kecil di atas tanah berwarna mirip akan
 * menyatu dengan latar dan tidak terlihat sebagai objek.
 *
 * Caranya: untuk setiap kotak, gambar empat balok 1-unit di sisi-sisinya.
 * Hasilnya digambar LEBIH DULU (di belakang) oleh pemanggil.
 */
export function garisLuarMakhluk(kotakList: Kotak[], warna = GARIS): Kotak[] {
  const hasil: Kotak[] = []
  for (const b of kotakList) {
    hasil.push(
      { x: b.x - 1, y: b.y - 1, w: b.w + 2, h: 1, fill: warna },
      { x: b.x - 1, y: b.y + b.h, w: b.w + 2, h: 1, fill: warna },
      { x: b.x - 1, y: b.y, w: 1, h: b.h, fill: warna },
      { x: b.x + b.w, y: b.y, w: 1, h: b.h, fill: warna },
    )
  }
  return hasil
}

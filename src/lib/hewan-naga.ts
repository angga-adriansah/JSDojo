/*
 * HEWAN DARAT BERGAYA MASKOT NAGA — permintaan pemilik:
 *   "kamu juga bisa mengganti object hewan darat menggunakan contoh maskot itu
 *    tapi bedakan warnanya."
 *
 * Keputusan desain:
 *   - SILUET & ANATOMI mengikuti maskot naga Bagian 07: kepala chibi, jambul,
 *     tanduk lengkung, sirip pipi tiga tingkat, sayap bergerigi, perut
 *     bersegmen, paha papan catur, ekor huruf-S berujung daun.
 *   - WARNA DIBEDAKAN per hewan. Maskot utama memakai hijau zamrud; kelima
 *     hewan memakai keluarga warna lain supaya tidak tertukar dengan maskot.
 *   - Digambar sebagai fungsi yang MENGHASILKAN daftar <rect>, bukan path.
 *     Aturan §3 panduan: bentuk hanya segi empat, tanpa kurva.
 *
 * Kenapa bukan voxel 80×80 seperti maskot: hewan ini hidup di dalam kanvas
 * pemandangan 240×320 sebagai objek kecil (±14 unit). Render voxel 80×80 lalu
 * diperkecil akan kehilangan bentuk. Jadi di sini saya pakai proyeksi samping
 * (satu sudut, 90°) dengan grid 14×14 — anatomi sama, kerumitan sesuai ukuran.
 *
 * Semua warna WAJIB ada di PALET_HEWAN di bawah; hewan memakai token
 * Neo-Pixel + warna anatomi naga yang sudah disetujui, bukan warna karangan.
 */

export type PaletHewan = {
  /** Kulit utama (punggung & sisi) */
  kulit: string
  /** Sisi gelap untuk bayangan */
  kulitGelap: string
  /** Kilau terang di dahi / puncak kepala */
  kilau: string
  /** Perut bersegmen (tiga tingkat) */
  perutTerang: string
  perutSedang: string
  perutGaris: string
  /** Membran sayap */
  sayap: string
  sayapGelap: string
  /** Tulang sayap */
  tulangSayap: string
  /** Jambul kepala */
  jambul: string
  /** Tanduk lengkung */
  tanduk: string
  tandukGelap: string
  /** Ujung ekor daun */
  ekorDaun: string
  /** Hati-api melayang */
  api: string
  apiTerang: string
}

export const GARIS_LUAR = '#1A0F24'
export const MATA = '#141115'
export const MATA_KILAU = '#FFFFFF'

/*
 * LIMA PALET — satu per hewan. Semuanya bersumber dari warna yang sudah
 * diizinkan sistem desain (token Neo-Pixel atau anatomi naga Bagian 07).
 */
export const PALET_HEWAN = {
  /** Di bawah pohon 1 — naga kabut, biru langit */
  biru: {
    kulit: '#38BDF8',
    kulitGelap: '#0284C7',
    kilau: '#E0F2FE',
    perutTerang: '#E0F2FE',
    perutSedang: '#FFFFFF',
    perutGaris: '#0284C7',
    sayap: '#38BDF8',
    sayapGelap: '#0284C7',
    tulangSayap: '#592E42',
    jambul: '#0284C7',
    tanduk: '#E0F2FE',
    tandukGelap: '#38BDF8',
    ekorDaun: '#BEF264',
    api: '#FF7AC2',
    apiTerang: '#FCE8F3',
  },

  /** Di bawah pohon 2 — naga fajar, oranye matahari */
  jingga: {
    kulit: '#FB923C',
    kulitGelap: '#EA580C',
    kilau: '#FEF08A',
    perutTerang: '#FEF08A',
    perutSedang: '#FDBA74',
    perutGaris: '#991B1B',
    sayap: '#DC2626',
    sayapGelap: '#991B1B',
    tulangSayap: '#592E42',
    jambul: '#EA580C',
    tanduk: '#FEF08A',
    tandukGelap: '#FB923C',
    ekorDaun: '#A3E635',
    api: '#FCE8F3',
    apiTerang: '#FFFFFF',
  },

  /** Di bawah pohon 3 — naga sakura, merah muda brand */
  merahMuda: {
    kulit: '#FF7AC2',
    kulitGelap: '#B8146A',
    kilau: '#FCE8F3',
    perutTerang: '#FCE8F3',
    perutSedang: '#FFFFFF',
    perutGaris: '#B8146A',
    sayap: '#EC268F',
    sayapGelap: '#B8146A',
    tulangSayap: '#592E42',
    jambul: '#B8146A',
    tanduk: '#FCE8F3',
    tandukGelap: '#FF7AC2',
    ekorDaun: '#BEF264',
    api: '#FEF08A',
    apiTerang: '#FFFFFF',
  },

  /** Di bawah pohon 4 — naga lumut, hijau limau (tetap beda dari maskot zamrud) */
  limau: {
    kulit: '#A3E635',
    kulitGelap: '#4ADE80',
    kilau: '#ECFCCB',
    perutTerang: '#ECFCCB',
    perutSedang: '#FEF08A',
    perutGaris: '#15803D',
    sayap: '#22C55E',
    sayapGelap: '#15803D',
    tulangSayap: '#592E42',
    jambul: '#15803D',
    tanduk: '#ECFCCB',
    tandukGelap: '#A3E635',
    ekorDaun: '#BEF264',
    api: '#FB923C',
    apiTerang: '#FEF08A',
  },

  /** Tepi danau — naga senja, ungu-amber, paling besar & paling tua */
  senja: {
    kulit: '#D97706',
    kulitGelap: '#92400E',
    kilau: '#FBBF24',
    perutTerang: '#FEF08A',
    perutSedang: '#FB923C',
    perutGaris: '#7F1D1D',
    sayap: '#B91C1C',
    sayapGelap: '#7F1D1D',
    tulangSayap: '#141115',
    jambul: '#92400E',
    tanduk: '#FEF08A',
    tandukGelap: '#D97706',
    ekorDaun: '#BEF264',
    api: '#FDBA74',
    apiTerang: '#FED7AA',
  },
} as const

/** Satu kotak piksel. Ditulis sebagai atribut siap-pakai untuk `<rect>`. */
export type Kotak = { x: number; y: number; w: number; h: number; fill: string }

/**
 * Menggambar seekor naga mini menghadap KANAN.
 *
 * @param kiri  koordinat x kanvas untuk tepi kiri badan
 * @param kaki  koordinat y kanvas untuk garis telapak kaki (dasar)
 * @param p     palet warna hewan
 * @param skala 1 = ±14 unit; boleh 0.9–1.1 untuk variasi ukuran
 */
export function gambarNagaMini(kiri: number, kaki: number, p: PaletHewan, skala = 1): Kotak[] {
  const k: Kotak[] = []
  const kotak = (x: number, y: number, w: number, h: number, fill: string) => {
    k.push({ x, y, w, h, fill })
  }

  // Semua ukuran di bawah ditulis untuk skala 1, lalu dibulatkan agar tetap
  // jatuh di grid piksel. `Math.round` wajib (§5 panduan: snap ke grid).
  const s = (n: number) => Math.round(n * skala)

  const kiriBadan = kiri
  const kakiY = kaki

  // ======================= PUNDAK & DASAR =======================
  const dasarBadan = kakiY - s(4) // alas badan, tepat di atas telapak

  // ======================= KAKI (papan catur) =======================
  // Kaki belakang
  kotak(kiriBadan + s(1), dasarBadan, s(3), s(4), p.kulit)
  kotak(kiriBadan + s(1), dasarBadan + s(2), s(3), s(2), p.kulitGelap)
  // Kaki depan
  kotak(kiriBadan + s(7), dasarBadan, s(3), s(4), p.kulit)
  kotak(kiriBadan + s(7), dasarBadan + s(2), s(3), s(2), p.kulitGelap)
  // Telapak + cakar
  kotak(kiriBadan + s(1), kakiY - s(1), s(4), s(1), p.tandukGelap)
  kotak(kiriBadan + s(7), kakiY - s(1), s(4), s(1), p.tandukGelap)
  // Celah jari
  kotak(kiriBadan + s(2), kakiY - s(1), s(1), s(1), GARIS_LUAR)
  kotak(kiriBadan + s(8), kakiY - s(1), s(1), s(1), GARIS_LUAR)

  // ======================= BADAN =======================
  const atasBadan = dasarBadan - s(6)
  kotak(kiriBadan, atasBadan, s(10), s(6), p.kulit)
  // Sisi punggung gelap (kiri = jauh dari penonton)
  kotak(kiriBadan, atasBadan, s(2), s(6), p.kulitGelap)
  // Perut bersegmen (kanan = menghadap penonton)
  kotak(kiriBadan + s(5), atasBadan + s(1), s(5), s(5), p.perutTerang)
  kotak(kiriBadan + s(5), atasBadan + s(3), s(5), s(1), p.perutSedang)
  kotak(kiriBadan + s(5), atasBadan + s(5), s(5), s(1), p.perutGaris)
  kotak(kiriBadan + s(5), atasBadan + s(1), s(5), s(1), p.perutGaris)

  // ======================= SAYAP BERGERIGI =======================
  // Dilipat di punggung, membran merah/kontras dengan tiga gerigi.
  const sayapX = kiriBadan - s(1)
  kotak(sayapX, atasBadan - s(3), s(4), s(2), p.sayap)
  kotak(sayapX + s(1), atasBadan - s(5), s(3), s(2), p.sayapGelap)
  // tulang sayap atas
  kotak(sayapX - s(1), atasBadan - s(3), s(6), s(1), p.tulangSayap)
  // tiga lekukan bergerigi ke bawah
  for (let i = 0; i < 3; i++) {
    kotak(sayapX + i * s(2), atasBadan - s(1), s(1), s(1), p.sayapGelap)
  }

  // ======================= LEHER & KEPALA CHIBI =======================
  const kepalaY = atasBadan - s(6)
  // leher
  kotak(kiriBadan + s(6), atasBadan - s(2), s(4), s(2), p.kulit)
  // tengkorak membulat (dua lapis, sudut dipotong → terlihat bulat)
  kotak(kiriBadan + s(5), kepalaY, s(7), s(6), p.kulit)
  kotak(kiriBadan + s(6), kepalaY - s(1), s(5), s(1), p.kulit)
  kotak(kiriBadan + s(6), kepalaY + s(6), s(5), s(1), p.kulitGelap)
  // kilau dahi
  kotak(kiriBadan + s(6), kepalaY, s(3), s(1), p.kilau)
  // moncong (maju ke kanan)
  kotak(kiriBadan + s(11), kepalaY + s(3), s(3), s(3), p.kulit)
  kotak(kiriBadan + s(11), kepalaY + s(3), s(3), s(1), p.kilau)
  // ujung hidung peach khas maskot
  kotak(kiriBadan + s(13), kepalaY + s(4), s(1), s(1), '#FDA4AF')
  // lubang hidung
  kotak(kiriBadan + s(13), kepalaY + s(5), s(1), s(1), GARIS_LUAR)
  // senyum
  kotak(kiriBadan + s(11), kepalaY + s(6), s(3), s(1), GARIS_LUAR)

  // ======================= MATA GLOSSY =======================
  kotak(kiriBadan + s(9), kepalaY + s(2), s(2), s(3), MATA)
  kotak(kiriBadan + s(9), kepalaY + s(2), s(1), s(1), MATA_KILAU)
  // alis mint/kilau di atas mata
  kotak(kiriBadan + s(8), kepalaY + s(1), s(3), s(1), p.kilau)

  // ======================= JAMBUL & TANDUK =======================
  // jambul berdiri (dua duri)
  kotak(kiriBadan + s(6), kepalaY - s(2), s(2), s(2), p.jambul)
  kotak(kiriBadan + s(8), kepalaY - s(3), s(2), s(3), p.jambul)
  // tanduk lengkung: naik lalu mundur ke kiri
  kotak(kiriBadan + s(5), kepalaY - s(2), s(2), s(3), p.tanduk)
  kotak(kiriBadan + s(4), kepalaY - s(4), s(2), s(2), p.tanduk)
  kotak(kiriBadan + s(3), kepalaY - s(5), s(2), s(2), p.tandukGelap)

  // ======================= SIRIP PIPI 3 TINGKAT =======================
  kotak(kiriBadan + s(4), kepalaY + s(2), s(1), s(1), p.kulitGelap)
  kotak(kiriBadan + s(3), kepalaY + s(3), s(2), s(1), p.kulitGelap)
  kotak(kiriBadan + s(4), kepalaY + s(4), s(1), s(2), p.kulitGelap)

  // ======================= EKOR HURUF-S =======================
  const ekorY = atasBadan + s(2)
  kotak(kiriBadan - s(2), ekorY, s(2), s(2), p.kulit)
  kotak(kiriBadan - s(4), ekorY - s(2), s(2), s(3), p.kulitGelap)
  kotak(kiriBadan - s(5), ekorY - s(4), s(2), s(2), p.kulit)
  // ujung daun limau
  kotak(kiriBadan - s(6), ekorY - s(6), s(2), s(2), p.ekorDaun)
  kotak(kiriBadan - s(5), ekorY - s(7), s(1), s(1), p.ekorDaun)

  // ======================= HATI-API MELAYANG =======================
  // Melayang di depan moncong — tanda makhluk maskot, bukan hewan biasa.
  const apiX = kiriBadan + s(15)
  const apiY = kepalaY + s(1)
  kotak(apiX, apiY, s(2), s(1), p.api)
  kotak(apiX + s(1), apiY - s(1), s(1), s(1), p.apiTerang)
  kotak(apiX, apiY + s(1), s(1), s(1), p.api)

  return k
}

/**
 * Garis luar 1px di sekeliling gabungan semua kotak — meniru "double-rim
 * sticker" maskot (§07 butir 4): setiap hewan punya garis tegas supaya terbaca
 * di atas latar pemandangan yang ramai.
 *
 * Dihitung pada grid piksel: sebuah sel kosong yang bersebelahan (atas/bawah/
 * kiri/kanan) dengan sel terisi akan menjadi garis luar.
 */
export function garisLuar(kotakList: Kotak[], warna = GARIS_LUAR): Kotak[] {
  const terisi = new Set<string>()
  for (const k of kotakList) {
    for (let x = k.x; x < k.x + k.w; x++) {
      for (let y = k.y; y < k.y + k.h; y++) {
        terisi.add(`${x},${y}`)
      }
    }
  }

  const hasil: Kotak[] = []
  const arah = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]
  for (const sel of terisi) {
    const [sx, sy] = sel.split(',').map(Number)
    for (const [dx, dy] of arah) {
      const nx = sx + dx
      const ny = sy + dy
      if (!terisi.has(`${nx},${ny}`)) {
        hasil.push({ x: nx, y: ny, w: 1, h: 1, fill: warna })
      }
    }
  }
  return hasil
}

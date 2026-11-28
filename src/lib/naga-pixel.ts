/*
 * MASKOT NAGA PIXEL 360° — Bagian 07 panduan sistem desain pemilik
 * (`prd_panduan_sistem_desain_ui_pixel_art_tailwind_css.html`).
 *
 * Panduan menetapkan: 80×80 voxel turntable, rotasi sumbu-Y 0°–360°, snap
 * `Math.round`, outline 1px `#1A0F24` + bingkai stiker putih 1px.
 *
 * KENAPA BERKAS INI TERPISAH DARI KOMPONEN:
 *   - `Maskot.tsx` berisi JSX; berkas TS murni bisa diuji langsung oleh Vitest
 *     tanpa DOM, sehingga aturan di bawah (warna hanya dari token, hasil render
 *     deterministik) bisa dikunci oleh tes.
 *   - Semua warna diambil dari PALET di bawah, yang isinya HANYA token
 *     Neo-Pixel + warna anatomi naga yang ditetapkan Bagian 07. Tidak ada warna
 *     yang dikarang sendiri — ini pagar yang sama dengan `tests/desain.test.tsx`.
 *
 * Voxel di sini adalah PEMETAAN 1:1 dari `buildDragonVoxels80()` di panduan.
 * Yang diubah hanya wadahnya: fungsi panduan memanggil `add()` ke array, di sini
 * datanya ditulis sebagai daftar titik hasil gelung yang sama.
 */

export type GrupVoxel = 'body' | 'flame'

export type Voxel = {
  x: number
  y: number
  z: number
  warna: string
  grup: GrupVoxel
}

/* ------------------------------------------------------------------------- *
 * PALET — hanya token Neo-Pixel + warna anatomi naga dari Bagian 07.
 * ------------------------------------------------------------------------- */

export const PALET_NAGA = {
  inkPrimary: '#141115',
  brand: '#EC268F',
  brandSoft: '#FCE8F3',
  brandMuda: '#FF7AC2',
  subtle: '#E4DFEA',
  surfaceWhite: '#FFFFFF',
  canvas: '#F8F8FA',

  // Outline & bingkai stiker (Bagian 07 butir 4)
  garisLuar: '#1A0F24',

  // Kulit: hijau zamrud → teal → mint
  mint: '#A7F3D0',
  mintSedang: '#6EE7B7',
  zamrud: '#34D399',
  hijau: '#10B981',
  hijauTua: '#059669',
  tealMuda: '#0D9488',
  hijauDalam: '#065F46',
  tealGelap: '#0F766E',
  tealPaling: '#115E59',
  hijauPaling: '#064E3B',

  // Tanduk amber
  amberMuda: '#FBBF24',
  amber: '#F59E0B',
  amberTua: '#D97706',
  amberSangatTua: '#B45309',
  amberDalam: '#92400E',
  amberPaling: '#78350F',
  cokelatPaling: '#451A03',

  // Moncong & hidung
  hidung: '#FDA4AF',
  hidungTua: '#FB7185',
  hidungKilau: '#FECDD3',

  // Perut segmen sunset
  krem: '#FEF08A',
  jingga: '#FB923C',
  jinggaTua: '#EA580C',
  kremMint: '#ECFDF5',
  kremKuning: '#FDE68A',

  // Mata
  pupil: '#140D1B',
  irisBiru: '#64748B',
  irisGelap: '#475569',
  pantulAbu: '#CBD5E1',
  pantulBiru: '#E0F2FE',

  // Sayap merah bergerigi
  merah: '#DC2626',
  crimson: '#B91C1C',
  merahTua: '#991B1B',
  merahSangatTua: '#7F1D1D',
  merahCerah: '#EF4444',

  // Ekor daun limau
  limauMuda: '#BEF264',
  limau: '#A3E635',
  hijauMuda: '#4ADE80',
  hijauSedang: '#22C55E',
  limauPucat: '#ECFCCB',

  // Hati-api coral
  apiPucat: '#FDBA74',
  apiKrem: '#FED7AA',
  apiJingga: '#F97316',
  apiMerah: '#E11D48',
  apiMerahTua: '#BE123C',
  apiMerahPekat: '#9F1239',
} as const

/* ------------------------------------------------------------------------- *
 * GEOMETRI — padanan 1:1 buildDragonVoxels80(wingOffsetY, flameOffsetY)
 * ------------------------------------------------------------------------- */

export function bangunVoxelNaga(geserSayapY: number, geserApiY: number): Voxel[] {
  const v: Voxel[] = []
  const P = PALET_NAGA
  const add = (x: number, y: number, z: number, warna: string, grup: GrupVoxel = 'body') => {
    v.push({ x, y, z, warna, grup })
  }

  // --- 1. KEPALA CHIBI MEMBULAT (y 15..32) ---
  for (let y = 15; y <= 32; y++) {
    const ny = (y - 23.5) / 8.8
    const r = Math.sqrt(Math.max(0, 1 - ny * ny))
    const rx = Math.round(r * 9.5)
    const rz = Math.round(r * 9.2)
    for (let x = -rx; x <= rx; x++) {
      for (let z = -rz; z <= rz; z++) {
        const jarak = (x * x) / (rx * rx + 0.6) + (z * z) / (rz * rz + 0.6)
        if (jarak <= 1.04) {
          let col: string = P.hijau
          if (y <= 19 && z >= 0 && Math.abs(x) <= 6) {
            col = y <= 17 ? P.mint : P.mintSedang
          } else if (y <= 21 && z >= 2 && Math.abs(x) <= 7) {
            col = P.mintSedang
          } else if (z <= -5 || y >= 30) {
            col = P.hijauDalam
          } else if (z <= -2 || y >= 28) {
            col = P.tealMuda
          } else if ((Math.abs(x) + y + Math.abs(z)) % 2 === 0 && (z < 1 || y > 26)) {
            col = P.hijauTua
          }
          add(x, y, z + 1, col)
        }
      }
    }
  }

  // Jambul kepala berduri swept-back
  const jambul = [
    [0, 14, 3, P.zamrud],
    [0, 13, 1, P.tealGelap],
    [0, 14, 0, P.tealMuda],
    [0, 12, -2, P.hijauDalam],
    [0, 13, -3, P.tealGelap],
    [0, 14, -4, P.tealPaling],
    [0, 13, -6, P.hijauPaling],
    [0, 15, -7, P.tealGelap],
    [0, 17, -8, P.hijauDalam],
    [-2, 14, -1, P.tealGelap],
    [2, 14, -1, P.tealGelap],
    [-3, 15, -4, P.hijauDalam],
    [3, 15, -4, P.hijauDalam],
  ] as const
  for (const [cx, cy, cz, cc] of jambul) add(cx, cy, cz, cc)

  // Moncong bulat (z 8..14, y 22..30)
  for (let y = 22; y <= 30; y++) {
    for (let x = -5; x <= 5; x++) {
      for (let z = 8; z <= 14; z++) {
        if (Math.abs(x) === 5 && (z >= 13 || y === 22 || y === 30)) continue
        if (Math.abs(x) >= 4 && z === 14) continue
        let col: string = P.zamrud
        if (y <= 24 && z >= 10) col = P.mintSedang
        else if (y === 30) col = P.tealGelap
        else if (y >= 29) col = P.tealMuda
        add(x, y, z, col)
      }
    }
  }

  // Ujung hidung peach (ciri khas referensi)
  for (let x = -2; x <= 2; x++) {
    add(x, 23, 14, P.hidung)
    add(x, 24, 14, P.hidungTua)
  }
  add(-1, 23, 14, P.hidungKilau)

  // Lubang hidung
  add(-3, 24, 13, P.garisLuar)
  add(3, 24, 13, P.garisLuar)

  // Senyum & dagu
  for (let x = -4; x <= 4; x++) add(x, 28, 14, P.garisLuar)
  add(-4, 27, 13, P.garisLuar)
  add(4, 27, 13, P.garisLuar)
  for (let x = -3; x <= 3; x++) add(x, 29, 13, P.mint)

  // Mata besar glossy + pantulan ganda
  for (const sisi of [-1, 1]) {
    for (let y = 20; y <= 25; y++) {
      for (let z = 4; z <= 8; z++) {
        if ((y === 20 || y === 25) && (z === 4 || z === 8)) continue
        let col: string = P.pupil
        if (y === 25 && z >= 5 && z <= 7) col = P.irisBiru
        if (y === 24 && z === 4) col = P.irisGelap
        add(sisi * 9, y, z, col)
        add(sisi * 8, y, z, col)
      }
    }
    add(sisi * 9, 21, 7, P.surfaceWhite)
    add(sisi * 9, 21, 6, P.surfaceWhite)
    add(sisi * 9, 22, 7, P.surfaceWhite)
    add(sisi * 9, 22, 6, P.pantulBiru)
    add(sisi * 9, 24, 5, P.pantulAbu)
    for (let z = 5; z <= 8; z++) add(sisi * 9, 19, z, P.mint)
    add(sisi * 9, 26, 6, P.kremMint)
    add(sisi * 9, 26, 7, P.kremKuning)
  }

  // Tanduk lengkung amber
  for (const sisi of [-1, 1]) {
    const tanduk = [
      [5, 15, -1, P.amber],
      [5, 14, -2, P.amberMuda],
      [6, 13, -3, P.amberTua],
      [6, 12, -4, P.amberTua],
      [7, 11, -5, P.amberSangatTua],
      [7, 10, -6, P.amberDalam],
      [8, 9, -7, P.amberPaling],
      [8, 8, -8, P.cokelatPaling],
    ] as const
    for (const [hx, hy, hz, hc] of tanduk) {
      add(sisi * hx, hy, hz, hc)
      add(sisi * hx, hy + 1, hz, P.amberPaling)
    }
  }

  // 3 tingkat sirip pipi
  for (const sisi of [-1, 1]) {
    add(sisi * 10, 21, -2, P.mintSedang)
    add(sisi * 11, 21, -3, P.zamrud)
    add(sisi * 11, 21, -4, P.hijau)
    add(sisi * 11, 22, -4, P.hijauDalam)

    add(sisi * 10, 24, -2, P.mintSedang)
    add(sisi * 11, 24, -3, P.zamrud)
    add(sisi * 12, 24, -4, P.hijau)
    add(sisi * 12, 24, -5, P.tealMuda)
    add(sisi * 11, 25, -4, P.hijauPaling)

    add(sisi * 10, 27, -2, P.zamrud)
    add(sisi * 11, 27, -3, P.hijau)
    add(sisi * 11, 28, -4, P.hijauDalam)
  }

  // --- 2. BADAN PEAR-SHAPED & PERUT SEGMEN SUNSET (y 33..58) ---
  for (let y = 33; y <= 58; y++) {
    const t = (y - 33) / 25
    const rx = Math.round(5.4 + Math.sin(t * Math.PI * 0.76) * 3.6)
    const rz = Math.round(5.2 + Math.sin(t * Math.PI * 0.76) * 3.4)
    for (let x = -rx; x <= rx; x++) {
      for (let z = -rz; z <= rz; z++) {
        const jarak = (x * x) / (rx * rx + 0.5) + (z * z) / (rz * rz + 0.5)
        if (jarak > 1.03) continue
        if (z >= rz - 2 && Math.abs(x) <= Math.max(3, rx - 2)) {
          const pemisah = y % 4 === 3
          const tepi = Math.abs(x) >= rx - 2 || z === rz - 2
          if (pemisah) add(x, y, z, P.merahTua)
          else if (tepi) add(x, y, z, P.crimson)
          else if (Math.abs(x) <= 1 && (y % 4 === 0 || y % 4 === 1)) add(x, y, z, P.krem)
          else if (Math.abs(x) <= 2) add(x, y, z, P.jingga)
          else add(x, y, z, P.jinggaTua)
        } else {
          let col: string = P.hijau
          if (z <= -rz + 1) col = P.hijauPaling
          else if (z <= -rz + 3) col = P.hijauDalam
          else if ((Math.abs(x) + y + Math.abs(z)) % 2 === 0) col = P.tealMuda
          add(x, y, z, col)
        }
      }
    }
    if (y % 4 === 1 && y <= 53) {
      add(0, y, -rz - 1, P.mintSedang)
      add(0, y + 1, -rz - 1, P.amberTua)
    }
  }

  // --- 3. TANGAN KECIL & CAKAR (y 38..43) ---
  for (const sisi of [-1, 1]) {
    const geser = sisi === -1 ? 1 : 0
    for (let z = 5; z <= 9; z++) {
      add(sisi * 6, 39, z + geser, P.mintSedang)
      add(sisi * 6, 40, z + geser, P.hijau)
      add(sisi * 6, 41, z + geser, P.hijauDalam)
    }
    add(sisi * 5, 40, 10 + geser, P.mint)
    add(sisi * 5, 41, 10 + geser, P.kremKuning)
  }

  // --- 4. SAYAP KELELAWAR BERGERIGI (z -5..-18) ---
  for (const sisi of [-1, 1]) {
    const tulang = [
      [5, 35, -5],
      [6, 33, -7],
      [7, 31, -9],
      [8, 30, -11],
      [9, 31, -13],
      [10, 32, -15],
      [11, 34, -17],
      [11, 36, -18],
    ] as const
    tulang.forEach(([wxRel, yBase, wz], idx) => {
      const wx = sisi * wxRel
      const yTulang = yBase + geserSayapY
      add(wx, yTulang, wz, P.tealGelap)
      add(wx, yTulang + 1, wz, P.hijauPaling)
      if (idx === 3) add(wx, yTulang - 1, wz, P.hijau)
      const gerigi = idx % 3 === 0 ? 7 : idx % 3 === 1 ? 5 : 4
      for (let dy = 2; dy <= gerigi; dy++) {
        let col: string = P.merah
        if (dy === 2) col = P.merahTua
        else if ((idx + dy) % 2 === 0) col = P.merahCerah
        add(wx, yTulang + dy, wz, col)
      }
    })
  }

  // --- 5. PAHA CHECKERBOARD & KAKI (y 48..64) ---
  for (const sisi of [-1, 1]) {
    for (let y = 48; y <= 61; y++) {
      const ny = (y - 54.5) / 6.8
      const r = Math.sqrt(Math.max(0, 1 - ny * ny))
      const dzMax = Math.round(r * 5.2)
      for (let x = 6; x <= 10; x++) {
        for (let z = -dzMax; z <= dzMax; z++) {
          if (x === 10 && (Math.abs(ny) > 0.75 || Math.abs(z) >= dzMax - 1)) continue
          if (y <= 53 && z >= 0 && x >= 8) {
            add(sisi * x, y, z, y <= 51 && z >= 1 ? P.mint : P.mintSedang)
          } else {
            const papanCatur = (x + y + z) % 2 === 0
            add(sisi * x, y, z, papanCatur ? P.hijau : P.hijauPaling)
          }
        }
      }
    }
    for (let x = 6; x <= 10; x++) {
      for (let z = -2; z <= 6; z++) {
        if (z >= 5 && (x === 7 || x === 9)) continue
        const col = z >= 4 ? P.mintSedang : x >= 9 ? P.hijau : P.hijauDalam
        add(sisi * x, 62, z, P.hijau)
        add(sisi * x, 63, z, col)
        add(sisi * x, 64, z, P.hijauPaling)
      }
    }
  }

  // --- 6. EKOR HURUF-S + UJUNG DAUN LIMAU ---
  const ekor = [
    { y: 56, z: -7, r: 3 },
    { y: 59, z: -10, r: 3 },
    { y: 61, z: -13, r: 3 },
    { y: 61, z: -16, r: 2 },
    { y: 59, z: -19, r: 2 },
    { y: 55, z: -21, r: 2 },
    { y: 51, z: -22, r: 2 },
    { y: 47, z: -22, r: 2 },
    { y: 43, z: -21, r: 2 },
    { y: 39, z: -20, r: 1 },
    { y: 36, z: -19, r: 1 },
  ]
  ekor.forEach((seg, idx) => {
    for (let dx = -seg.r; dx <= seg.r; dx++) {
      for (let dy = -seg.r; dy <= seg.r; dy++) {
        if (Math.abs(dx) === seg.r && Math.abs(dy) === seg.r) continue
        let col: string = (dx + dy + idx) % 2 === 0 ? P.hijau : P.hijauDalam
        if (idx <= 5 && dy === seg.r) col = P.merahSangatTua
        add(dx, seg.y + dy, seg.z, col)
      }
    }
  })

  // Ujung ekor daun / api limau
  for (let y = 24; y <= 35; y++) {
    const w = y >= 27 && y <= 32 ? 3 : 2
    for (let dx = -w; dx <= w; dx++) {
      for (let z = -21; z <= -18; z++) {
        if (Math.abs(dx) === w && (z === -21 || z === -18)) continue
        let col: string = P.hijauMuda
        if (y <= 27) col = P.limauMuda
        else if (y <= 30) col = (dx + z) % 2 === 0 ? P.limau : P.hijauMuda
        else col = (dx + y + z) % 2 === 0 ? P.hijauSedang : P.hijau
        add(dx, y, z, col)
      }
    }
  }
  add(0, 23, -19, P.limauPucat)
  add(0, 22, -20, P.limauMuda)
  add(0, 21, -21, P.limau)
  add(-1, 23, -20, P.limauMuda)
  add(1, 23, -20, P.limauMuda)

  // --- 7. HATI-API CORAL MELAYANG ---
  const fy = 22 + geserApiY
  add(0, fy + 1, 16, P.apiPucat)
  add(0, fy + 1, 17, P.jingga)
  add(0, fy, 18, P.apiJingga)

  const hati: Array<[number, number, number, string]> = [
    [-2, fy - 2, 20, P.apiPucat],
    [-1, fy - 2, 21, P.apiKrem],
    [1, fy - 2, 21, P.apiPucat],
    [2, fy - 2, 20, P.jingga],
    [-3, fy - 1, 20, P.jingga],
    [-2, fy - 1, 21, P.apiKrem],
    [-1, fy - 1, 21, P.apiPucat],
    [0, fy - 1, 21, P.jingga],
    [1, fy - 1, 21, P.apiJingga],
    [2, fy - 1, 21, P.jinggaTua],
    [3, fy - 1, 20, P.merah],
    [-3, fy, 20, P.apiJingga],
    [-2, fy, 21, P.jingga],
    [-1, fy, 21, P.apiJingga],
    [0, fy, 21, P.jinggaTua],
    [1, fy, 21, P.apiMerah],
    [2, fy, 21, P.merah],
    [3, fy, 20, P.apiMerahTua],
    [-2, fy + 1, 20, P.jinggaTua],
    [-1, fy + 1, 21, P.apiMerah],
    [0, fy + 1, 21, P.merah],
    [1, fy + 1, 21, P.apiMerahTua],
    [2, fy + 1, 20, P.apiMerahPekat],
    [-1, fy + 2, 20, P.merah],
    [0, fy + 2, 21, P.apiMerahTua],
    [1, fy + 2, 20, P.apiMerahPekat],
    [0, fy + 3, 20, P.apiMerahPekat],
  ]
  for (const [hx, hy, hz, hc] of hati) add(hx, hy, hz, hc, 'flame')

  return v
}

/* ------------------------------------------------------------------------- *
 * RENDER — voxel → matriks 80×80 (z-buffer + outline + bingkai stiker)
 * ------------------------------------------------------------------------- */

export const UKURAN_NAGA = 80

export type Sel = { warna: string; grup: string }

export function renderNaga(
  sudutDerajat: number,
  geserSayapY: number,
  geserApiY: number,
  ukuran = UKURAN_NAGA,
): Array<Array<Sel | null>> {
  const theta = (sudutDerajat * Math.PI) / 180
  const cosT = Math.cos(theta)
  const sinT = Math.sin(theta)
  const tengah = ukuran / 2

  const grid: Array<Array<Sel | null>> = Array.from({ length: ukuran }, () =>
    Array<Sel | null>(ukuran).fill(null),
  )
  const zBuf: number[][] = Array.from({ length: ukuran }, () => Array<number>(ukuran).fill(-999))

  for (const v of bangunVoxelNaga(geserSayapY, geserApiY)) {
    const rx = v.x * cosT - v.z * sinT
    const rz = v.x * sinT + v.z * cosT
    const sx = Math.round(tengah + rx)
    const sy = Math.round(v.y)
    if (sx >= 2 && sx < ukuran - 2 && sy >= 2 && sy < ukuran - 2) {
      if (rz >= zBuf[sy][sx]) {
        zBuf[sy][sx] = rz
        grid[sy][sx] = { warna: v.warna, grup: v.grup }
      }
    }
  }

  const arah = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ] as const

  // Outline 1px di sekeliling badan
  for (let y = 1; y < ukuran - 1; y++) {
    for (let x = 1; x < ukuran - 1; x++) {
      if (grid[y][x]) continue
      const menyentuhBadan = arah.some(([dx, dy]) => grid[y + dy][x + dx]?.grup === 'body')
      if (menyentuhBadan) grid[y][x] = { warna: PALET_NAGA.garisLuar, grup: 'outline' }
    }
  }

  // Bingkai stiker putih 1px di luar outline & api
  for (let y = 1; y < ukuran - 1; y++) {
    for (let x = 1; x < ukuran - 1; x++) {
      if (grid[y][x]) continue
      const menyentuhLuar = arah.some(([dx, dy]) => {
        const grup = grid[y + dy][x + dx]?.grup
        return grup === 'outline' || grup === 'flame'
      })
      if (menyentuhLuar) grid[y][x] = { warna: PALET_NAGA.surfaceWhite, grup: 'rim' }
    }
  }

  return grid
}

/** Label arah hadap, dipakai untuk aria-label & teks HUD. */
export function labelArah(derajat: number): string {
  const n = ((Math.round(derajat) % 360) + 360) % 360
  if (n >= 338 || n < 23) return 'Depan'
  if (n < 68) return '3/4 Depan-Kiri'
  if (n < 113) return 'Samping Kiri'
  if (n < 158) return '3/4 Belakang-Kiri'
  if (n < 203) return 'Belakang'
  if (n < 248) return '3/4 Belakang-Kanan'
  if (n < 293) return 'Samping Kanan'
  return '3/4 Depan-Kanan'
}

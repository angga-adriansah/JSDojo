/**
 * Tes mesin maskot naga (Bagian 07 panduan desain).
 *
 * Berkas ini menguji `src/lib/naga-pixel.ts` secara langsung — tanpa DOM —
 * karena di sanalah aturan panduan yang bisa dilanggar diam-diam:
 *   - warna hanya dari token/panduan (§07 + pengawal desain)
 *   - proyeksi memakai Math.round (snap ke grid piksel)
 *   - hasil render deterministik & tidak berubah ukuran
 *   - double-rim #1A0F24 + #FFFFFF benar-benar terbentuk
 *   - hewan darat memakai palet BERBEDA satu sama lain
 *
 * Kenapa diuji di sini dan bukan di komponen: `Maskot.tsx` menggambar ke
 * <canvas>, dan jsdom tidak punya konteks 2D. Yang bisa diperiksa tanpa
 * peramban adalah DATA yang akan digambar — dan itulah yang menegakkan aturan.
 */
import { describe, expect, it } from 'vitest'
import {
  PALET_NAGA,
  UKURAN_NAGA,
  bangunVoxelNaga,
  labelArah,
  renderNaga,
} from '@/lib/naga-pixel'
import { PALET_HEWAN, gambarNagaMini, garisLuar, GARIS_LUAR } from '@/lib/hewan-naga'

/* Daftar warna yang sah: token Neo-Pixel + anatomi §07 (sama dengan pengawal
 * desain di tests/desain.test.tsx). */
const WARNA_SAH = new Set(
  [
    '#F8F8FA', '#FFFFFF', '#EC268F', '#D41C7D', '#FCE8F3', '#FFF6FA',
    '#141115', '#5A5560', '#8C8594', '#E4DFEA', '#EAEAEF',
    '#E6D4E3', '#D5B8D0', '#E87DB4', '#C2528C', '#F7C6E0', '#F2ACD2',
    '#EA90C0', '#38BDF8', '#0284C7', '#B8146A', '#FF7AC2', '#592E42',
    '#16A34A', '#15803D', '#E0F2FE',
    // §07 maskot
    '#1A0F24', '#140D1B',
    '#A7F3D0', '#6EE7B7', '#34D399', '#10B981', '#059669',
    '#0D9488', '#065F46', '#0F766E', '#115E59', '#064E3B',
    '#FBBF24', '#F59E0B', '#D97706', '#B45309', '#92400E',
    '#78350F', '#451A03',
    '#FDA4AF', '#FB7185', '#FECDD3',
    '#FEF08A', '#FB923C', '#EA580C', '#ECFDF5', '#FDE68A',
    '#64748B', '#475569', '#CBD5E1',
    '#DC2626', '#B91C1C', '#991B1B', '#7F1D1D', '#EF4444',
    '#BEF264', '#A3E635', '#4ADE80', '#22C55E', '#ECFCCB',
    '#FDBA74', '#FED7AA', '#F97316', '#E11D48', '#BE123C', '#9F1239',
  ].map((h) => h.toUpperCase()),
)

describe('Naga 360° — data voxel', () => {
  it('membangun ribuan voxel (bukan gambar kosong)', () => {
    const v = bangunVoxelNaga(0, 0)
    // Kalau angkanya jatuh drastis, berarti ada blok anatomi yang hilang.
    expect(v.length).toBeGreaterThan(4000)
  })

  it('setiap voxel memakai warna yang diizinkan panduan/token', () => {
    const asing = new Set<string>()
    for (const vox of bangunVoxelNaga(0, 0)) {
      if (!WARNA_SAH.has(vox.warna.toUpperCase())) asing.add(vox.warna)
    }
    expect([...asing]).toEqual([])
  })

  it('animasi sayap & api menggeser bentuk, bukan menghapusnya', () => {
    const diam = bangunVoxelNaga(0, 0).length
    const gerak = bangunVoxelNaga(-1, -1).length
    // Menggeser posisi tidak boleh mengubah jumlah voxel.
    expect(gerak).toBe(diam)
  })
})

describe('Naga 360° — render matriks', () => {
  it('selalu menghasilkan matriks 80×80 sesuai §07', () => {
    for (const sudut of [0, 45, 90, 135, 180, 270, 359]) {
      const grid = renderNaga(sudut, 0, 0)
      expect(grid).toHaveLength(UKURAN_NAGA)
      expect(grid.every((baris) => baris.length === UKURAN_NAGA)).toBe(true)
    }
  })

  it('membentuk double-rim: garis luar #1A0F24 DAN bingkai putih #FFFFFF', () => {
    const grid = renderNaga(90, 0, 0)
    const grup = new Set<string>()
    const warna = new Set<string>()
    for (const baris of grid) {
      for (const sel of baris) {
        if (!sel) continue
        grup.add(sel.grup)
        warna.add(sel.warna.toUpperCase())
      }
    }
    // §07 butir 4: kedua lapisan itu wajib ada.
    expect(grup.has('outline')).toBe(true)
    expect(grup.has('rim')).toBe(true)
    expect(warna.has('#1A0F24')).toBe(true)
    expect(warna.has('#FFFFFF')).toBe(true)
  })

  it('bentuknya berubah saat diputar (bukan gambar statis)', () => {
    const depan = renderNaga(0, 0, 0)
    const samping = renderNaga(90, 0, 0)
    const isi = (g: ReturnType<typeof renderNaga>) =>
      g.flat().filter(Boolean).length
    // Dari depan vs samping harus berbeda nyata, tapi sama-sama terisi.
    expect(isi(depan)).toBeGreaterThan(1000)
    expect(isi(samping)).toBeGreaterThan(1000)
    expect(Math.abs(isi(depan) - isi(samping))).toBeGreaterThan(20)
  })

  it('deterministik: sudut sama selalu menghasilkan gambar sama', () => {
    const a = renderNaga(137, 0, 0)
    const b = renderNaga(137, 0, 0)
    expect(JSON.stringify(a)).toBe(JSON.stringify(b))
  })

  it('label arah mengikuti delapan penjuru §07', () => {
    expect(labelArah(0)).toBe('Depan')
    expect(labelArah(90)).toBe('Samping Kiri')
    expect(labelArah(180)).toBe('Belakang')
    expect(labelArah(270)).toBe('Samping Kanan')
    expect(labelArah(360)).toBe('Depan')
    expect(labelArah(-90)).toBe('Samping Kanan')
  })

  it('palet naga memakai hijau zamrud sebagai kulit (ciri maskot utama)', () => {
    // §07: kulit kepala default #10B981.
    expect(PALET_NAGA.hijau.toUpperCase()).toBe('#10B981')
    // Ujung hidung peach wajib ada.
    expect(PALET_NAGA.hidung.toUpperCase()).toBe('#FDA4AF')
  })
})

describe('Hewan darat bergaya naga mini', () => {
  it('menghasilkan kotak yang semuanya bersudut (tanpa kurva)', () => {
    const kotak = gambarNagaMini(40, 250, PALET_HEWAN.biru)
    expect(kotak.length).toBeGreaterThan(30)
    for (const k of kotak) {
      expect(k.w).toBeGreaterThan(0)
      expect(k.h).toBeGreaterThan(0)
      expect(Number.isInteger(k.x)).toBe(true)
      expect(Number.isInteger(k.y)).toBe(true)
    }
  })

  it('setiap hewan memakai warna yang diizinkan', () => {
    const asing = new Set<string>()
    for (const palet of Object.values(PALET_HEWAN)) {
      for (const k of gambarNagaMini(40, 250, palet)) {
        if (!WARNA_SAH.has(k.fill.toUpperCase())) asing.add(k.fill)
      }
    }
    expect([...asing]).toEqual([])
  })

  it('kelima hewan punya palet BERBEDA (permintaan pemilik)', () => {
    const daftar = Object.values(PALET_HEWAN)
    expect(daftar).toHaveLength(5)

    // Warna kulit tiap hewan harus unik.
    const kulit = new Set(daftar.map((p) => p.kulit.toUpperCase()))
    expect(kulit.size).toBe(5)

    // Dan tidak ada yang memakai hijau zamrud maskot utama, supaya hewan
    // tidak tertukar dengan maskot.
    expect(kulit.has(PALET_NAGA.hijau.toUpperCase())).toBe(false)
  })

  it('kaki hewan berhenti tepat di garis yang diminta', () => {
    const kaki = 252
    const kotak = gambarNagaMini(40, kaki, PALET_HEWAN.senja)
    const palingBawah = Math.max(...kotak.map((k) => k.y + k.h))
    // Telapak tidak boleh melewati garis tanah (mencegah hewan "tenggelam",
    // cacat yang pernah terjadi dan diukur dengan scripts/_ukur-tabrakan2.mjs).
    expect(palingBawah).toBeLessThanOrEqual(kaki)
  })

  it('garis luar mengelilingi bentuk dan memakai #1A0F24', () => {
    const kotak = gambarNagaMini(40, 250, PALET_HEWAN.limau)
    const tepi = garisLuar(kotak)
    expect(tepi.length).toBeGreaterThan(20)
    expect(tepi.every((k) => k.fill === GARIS_LUAR)).toBe(true)
    expect(GARIS_LUAR.toUpperCase()).toBe('#1A0F24')
  })
})

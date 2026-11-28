// MENGUKUR KELIMA HEWAN: posisi, tumpang-tindih, dan apakah keluar kanvas.
//
// Permintaan pemilik: "hewan ada di setiap pohon di bawahnya dan satu di
// pinggir danau". Jadi yang harus dibuktikan:
//   1. Ada 5 hewan, masing-masing di kaki pohon yang benar (atau tepi danau).
//   2. Tidak ada dua hewan yang saling menumpuk.
//   3. Tidak ada yang keluar dari kanvas 240×320.
//   4. Kaki setiap hewan menyentuh garis yang dimaksud (alas pohon / tepi air).
import { PALET_HEWAN, gambarNagaMini } from '../src/lib/hewan-naga.ts'

// Garis kaki & titik x sesuai komentar di PemandanganPixel.tsx
const daftar = [
  { nama: 'biru  (pohon kiri besar)', x: 10, kaki: 220, palet: PALET_HEWAN.biru, skala: 1 },
  { nama: 'jingga(pohon kiri kecil)', x: 98, kaki: 212, palet: PALET_HEWAN.jingga, skala: 1 },
  { nama: 'pink  (pohon kanan kecil)', x: 122, kaki: 212, palet: PALET_HEWAN.merahMuda, skala: 1 },
  { nama: 'limau (pohon kanan besar)', x: 215, kaki: 224, palet: PALET_HEWAN.limau, skala: 1 },
  { nama: 'senja (tepi danau)', x: 112, kaki: 262, palet: PALET_HEWAN.senja, skala: 1.15 },
]

// Batang pohon (dari PemandanganPixel.tsx lapisan 2.0). Hewan TIDAK boleh
// menutupi batang: kalau tertutup, hewan terbaca "menelan pohon".
const batang = [
  { nama: 'kiri besar', kiri: 34, kanan: 42 },
  { nama: 'kiri kecil', kiri: 80, kanan: 84 },
  { nama: 'kanan kecil', kiri: 158, kanan: 162 },
  { nama: 'kanan besar', kiri: 200, kanan: 208 },
]

// Kanopi pohon (posisi SETELAH perbaikan di PemandanganPixel.tsx).
// Hewan yang masuk area ini akan TERTUTUP daun karena lapisan hewan digambar
// setelah pohon. Cacat ini terbukti di pengukur ini sebelum kanopi dinaikkan.
const kanopi = [
  { nama: 'kiri besar', kiri: 16, kanan: 60, atas: 172, bawah: 198 },
  { nama: 'kiri kecil', kiri: 68, kanan: 92, atas: 174, bawah: 192 },
  { nama: 'kanan kecil', kiri: 146, kanan: 174, atas: 174, bawah: 192 },
  { nama: 'kanan besar', kiri: 182, kanan: 226, atas: 172, bawah: 198 },
]

console.log('=== KOTAK TIAP HEWAN ===')
const kotak = []
for (const h of daftar) {
  const bagian = gambarNagaMini(h.x, h.kaki, h.palet, h.skala)
  const kiri = Math.min(...bagian.map((k) => k.x))
  const kanan = Math.max(...bagian.map((k) => k.x + k.w))
  const atas = Math.min(...bagian.map((k) => k.y))
  const bawah = Math.max(...bagian.map((k) => k.y + k.h))
  kotak.push({ nama: h.nama, kiri, kanan, atas, bawah })
  console.log(
    `  ${h.nama}  x ${kiri}..${kanan}  y ${atas}..${bawah}  ` +
      `(lebar ${kanan - kiri}, kaki ${bawah} vs target ${h.kaki})`,
  )
}

console.log('')
console.log('=== KAKI TEPAT DI GARIS? ===')
let kakiSalah = 0
for (let i = 0; i < kotak.length; i++) {
  const beda = kotak[i].bawah - daftar[i].kaki
  if (beda !== 0) {
    kakiSalah++
    console.log(`  ✗ ${kotak[i].nama}: meleset ${beda} unit`)
  }
}
console.log(kakiSalah === 0 ? '  ✓ semua kaki tepat di garis' : `  ✗ ${kakiSalah} hewan meleset`)

console.log('')
console.log('=== TUMPANG-TINDIH ANTAR HEWAN ===')
let tumpang = 0
for (let i = 0; i < kotak.length; i++) {
  for (let j = i + 1; j < kotak.length; j++) {
    const a = kotak[i]
    const b = kotak[j]
    const geserX = Math.min(a.kanan, b.kanan) - Math.max(a.kiri, b.kiri)
    const geserY = Math.min(a.bawah, b.bawah) - Math.max(a.atas, b.atas)
    if (geserX > 0 && geserY > 0) {
      tumpang++
      console.log(`  ✗ ${a.nama} <-> ${b.nama}: tumpang ${geserX}x${geserY} unit`)
    }
  }
}
console.log(tumpang === 0 ? '  ✓ tidak ada hewan yang saling menumpuk' : `  ✗ ${tumpang} pasang menumpuk`)

console.log('')
console.log('=== KELUAR KANVAS 240x320? ===')
let keluar = 0
for (const k of kotak) {
  if (k.kiri < 0 || k.kanan > 240 || k.atas < 0 || k.bawah > 320) {
    keluar++
    console.log(`  ✗ ${k.nama} keluar: x ${k.kiri}..${k.kanan}, y ${k.atas}..${k.bawah}`)
  }
}
console.log(keluar === 0 ? '  ✓ semua hewan di dalam kanvas' : `  ✗ ${keluar} hewan keluar kanvas`)

console.log('')
console.log('=== HEWAN MENUTUPI BATANG POHON? ===')
let timpaBatang = 0
for (const k of kotak) {
  for (const b of batang) {
    const geserX = Math.min(k.kanan, b.kanan) - Math.max(k.kiri, b.kiri)
    if (geserX > 0) {
      timpaBatang++
      console.log(`  ✗ ${k.nama} menutupi batang pohon ${b.nama} selebar ${geserX} unit`)
    }
  }
}
console.log(
  timpaBatang === 0 ? '  ✓ tidak ada hewan yang menutupi batang' : `  ✗ ${timpaBatang} hewan menutupi batang`,
)

console.log('')
console.log('=== HEWAN TERTUTUP KANOPI POHON? ===')
let timpaKanopi = 0
for (const k of kotak) {
  for (const c of kanopi) {
    const geserX = Math.min(k.kanan, c.kanan) - Math.max(k.kiri, c.kiri)
    const geserY = Math.min(k.bawah, c.bawah) - Math.max(k.atas, c.atas)
    if (geserX > 0 && geserY > 0) {
      timpaKanopi++
      console.log(`  ✗ ${k.nama} masuk kanopi ${c.nama} seluas ${geserX}x${geserY} unit`)
    }
  }
}
console.log(
  timpaKanopi === 0 ? '  ✓ tidak ada hewan yang tertutup kanopi' : `  ✗ ${timpaKanopi} hewan tertutup kanopi`,
)

console.log('')
const lulus = kakiSalah === 0 && tumpang === 0 && keluar === 0 && timpaBatang === 0 && timpaKanopi === 0
console.log(lulus ? '=> SEMUA LULUS' : '=> ADA YANG GAGAL')

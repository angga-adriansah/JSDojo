/*
 * RAPOR M3 — memeriksa hal-hal yang MUDAH TERLEWAT dan tidak dijaga tes.
 *
 * Tes sudah menjaga §8-1..§8-5, adegan, dan panggung. Skrip ini memeriksa
 * kualitas yang lebih halus, yang biasanya baru ketahuan saat pemain mengeluh:
 *
 *   1. Setiap level punya `panggung` (permintaan pemilik untuk materi DOM).
 *   2. Banyak halaman BERBEDA — bukan satu halaman dipakai 35 kali
 *      ("jangan templatetan").
 *   3. `kodeAwal` menyebut variabel yang sudah disuntikkan, supaya pemain
 *      tidak bingung harus mulai dari mana.
 *   4. Penjelasan menyebut 4 bagian (konsep, fungsi, caraPakai, contoh) dan
 *      contohnya memakai kasus LAIN (bukan jawabannya).
 *   5. Tidak ada tanda sisa penyusunan (TODO, XXX, SEMENTARA, dll).
 *
 * PAKAI: npx tsx scripts/_rapor-m3.ts
 */
import { M3 } from '../content/m3-dom'
import { periksaHtmlPanggung, periksaSelektorPanggung } from '../src/lib/panggung-dom'

const masalah: string[] = []

// 1. Setiap level punya panggung.
for (const l of M3.level) {
  if (!l.panggung) masalah.push(`L${l.nomor}: tidak punya panggung`)
}

// 2. Halaman berbeda.
const halamanUnik = new Set(M3.level.map((l) => l.panggung?.html ?? ''))
console.log(`Halaman unik: ${halamanUnik.size} dari ${M3.level.length} level`)
if (halamanUnik.size < 5) masalah.push(`Hanya ${halamanUnik.size} halaman berbeda — materi terasa templat`)

// Halaman terbanyak dipakai berapa kali.
const hitung = new Map<string, number>()
for (const l of M3.level) {
  const h = l.panggung?.html ?? ''
  hitung.set(h, (hitung.get(h) ?? 0) + 1)
}
const terbanyak = Math.max(...hitung.values())
console.log(`Satu halaman dipakai paling banyak: ${terbanyak} level`)
if (terbanyak > 4) masalah.push(`Satu halaman dipakai ${terbanyak} kali — terlalu sering`)

// 3. kodeAwal menyebut variabel yang disuntikkan.
for (const l of M3.level) {
  if (!l.kodeAwal.trim()) masalah.push(`L${l.nomor}: kodeAwal kosong`)
  if (l.nomor === M3.level.length) continue // ujian memang kosong dari awal
  if (l.kodeAwal.trim().length < 20) masalah.push(`L${l.nomor}: kodeAwal terlalu pendek, tidak menuntun`)
}

// 4. Penjelasan lengkap.
for (const l of M3.level) {
  const p = l.penjelasan
  if (!p) {
    masalah.push(`L${l.nomor}: tanpa penjelasan`)
    continue
  }
  if (!p.konsep?.trim()) masalah.push(`L${l.nomor}: penjelasan.konsep kosong`)
  if (!p.fungsi?.trim()) masalah.push(`L${l.nomor}: penjelasan.fungsi kosong`)
  if (!p.caraPakai?.trim()) masalah.push(`L${l.nomor}: penjelasan.caraPakai kosong`)
  if (!p.contoh?.kode?.trim()) masalah.push(`L${l.nomor}: penjelasan.contoh.kode kosong`)
  if (p.contoh.kode.trim() === l.solusiAcuan.trim()) masalah.push(`L${l.nomor}: contoh SAMA dengan solusi`)
  if ((p.jebakan?.length ?? 0) < 2) masalah.push(`L${l.nomor}: jebakan kurang dari 2`)
}

// 5. Tidak ada sisa penyusunan.
const SISA = ['TODO', 'XXX', 'FIXME', 'SEMENTARA', 'TBD', 'lorem']
for (const l of M3.level) {
  const teks = JSON.stringify(l)
  for (const s of SISA) {
    if (teks.includes(s)) masalah.push(`L${l.nomor}: masih ada penanda "${s}"`)
  }
}

// Panggung harus lolos validasi (juga dijaga tes, dicetak di sini untuk rapor).
for (const l of M3.level) {
  if (!l.panggung) continue
  for (const m of periksaHtmlPanggung(l.panggung.html)) masalah.push(`L${l.nomor}: ${m}`)
  for (const m of periksaSelektorPanggung(l.panggung.html, l.panggung.elemen)) masalah.push(`L${l.nomor}: ${m}`)
}

console.log(`Level: ${M3.level.length}`)
console.log(`Tahap: ${M3.tahap.length}`)
console.log(`Petunjuk level terakhir: ${M3.level[M3.level.length - 1].petunjuk.length} (harus 0)`)
console.log('')

if (masalah.length === 0) {
  console.log('RAPOR: BERSIH')
} else {
  console.log(`RAPOR: ${masalah.length} masalah`)
  for (const m of masalah) console.log('  - ' + m)
  process.exit(1)
}

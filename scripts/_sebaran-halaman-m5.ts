/*
 * SEBARAN HALAMAN M5 — memastikan materi tidak "templatetan".
 *
 * Pemilik: "setiap meteri ada objectnya ... jangan templatetan". Cara paling
 * terukur untuk memeriksanya: berapa HALAMAN BERBEDA dipakai 35 level ini, dan
 * berapa kali halaman yang sama dipakai ulang.
 *
 * Batas yang dipakai: maksimal 4 level per halaman.
 */
import { M5 } from '../content/m5-event'

const hitung = new Map<string, number[]>()
for (const l of M5.level) {
  const html = l.panggung?.html ?? ''
  if (!hitung.has(html)) hitung.set(html, [])
  hitung.get(html)!.push(l.nomor)
}

console.log(`Level: ${M5.level.length}`)
console.log(`Halaman unik: ${hitung.size}`)
console.log('')

const urut = [...hitung.entries()].sort((a, b) => a[1][0] - b[1][0])
let melebihi = 0
for (const [, nomor] of urut) {
  const judul = M5.level.find((l) => l.nomor === nomor[0])?.panggung?.html.match(/<h1[^>]*>([^<]*)</)?.[1] ?? '(tanpa judul)'
  const tanda = nomor.length > 4 ? '  <-- MELEBIHI 4' : ''
  if (nomor.length > 4) melebihi += 1
  console.log(`${judul.padEnd(26)} ${nomor.join(', ')}  (${nomor.length}x)${tanda}`)
}

console.log('')
console.log(melebihi === 0 ? 'BERSIH — tidak ada halaman yang dipakai lebih dari 4 kali' : `${melebihi} halaman melebihi batas`)

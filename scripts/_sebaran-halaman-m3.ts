import { M3 } from '../content/m3-dom'

const hitung = new Map<string, number[]>()
for (const l of M3.level) {
  const h = l.panggung?.html ?? ''
  if (!hitung.has(h)) hitung.set(h, [])
  hitung.get(h)!.push(l.nomor)
}

for (const [h, nomor] of hitung) {
  const cocok = h.match(/<h1[^>]*>([^<]+)<\/h1>/)
  const judul = cocok ? cocok[1] : '(?)'
  console.log(judul.padEnd(30), `${nomor.length}x`, 'level:', nomor.join(','))
}

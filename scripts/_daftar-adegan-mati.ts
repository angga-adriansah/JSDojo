/*
 * MELAPORKAN level yang adegannya TIDAK BISA BERUBAH setelah JALANKAN.
 *
 * Aturannya SAMA dengan gerbang `tests/adegan-semua-materi.test.ts`:
 * adegan dianggap hidup bila punya salah satu dari
 *   jumlah/tag/wujud/variabelAngka/variabelTeks/gerak(bukan 'diam').
 *
 * Skrip ini hanya untuk MELIHAT, bukan menilai. Sumber kebenarannya tetap tes.
 *
 * PAKAI: npx tsx scripts/_daftar-adegan-mati.ts
 */
import { semuaModul } from '../content/index'

let total = 0

for (const m of semuaModul) {
  const mati: string[] = []
  for (const l of m.level) {
    const a = l.adegan
    if (!a) continue

    const punyaJumlah = a.makhluk.some((x) => typeof x.jumlah === 'string')
    const punyaTag = a.makhluk.some((x) => Boolean(x.tag))
    const punyaWujud = a.makhluk.some((x) => Boolean(x.wujud) || Boolean(x.wujudDari))
    const beranimasi = Boolean(a.gerak) && a.gerak !== 'diam'
    const hidup =
      punyaJumlah ||
      punyaTag ||
      punyaWujud ||
      beranimasi ||
      Boolean(a.variabelAngka) ||
      Boolean(a.variabelTeks)

    if (!hidup) mati.push(`L${l.nomor}`)
  }
  if (mati.length > 0) {
    total += mati.length
    console.log(`${m.kode}: ${mati.length} mati → ${mati.join(' ')}`)
  }
}

console.log(`\nTOTAL adegan mati: ${total}`)

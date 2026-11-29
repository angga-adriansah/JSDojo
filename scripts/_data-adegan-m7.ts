/*
 * MENDATA variabel adegan M7 yang TIDAK dibuat solusi acuan.
 *
 * Gate `tests/adegan-semua-materi.test.ts` melaporkan 21 pelanggaran sekaligus
 * tanpa menyebut level mana — pesan `expected [ …(21) ] to deeply equal []`
 * memotong daftarnya. Skrip ini mengulang pemeriksaan yang SAMA dan mencetak
 * setiap pelanggaran satu per satu.
 *
 * PAKAI: npx tsx scripts/_data-adegan-m7.ts
 */
import { M7 } from '../content/m7-fetch'

/** Nama variabel yang ditulis `let`/`const`/`var` di kode (salinan dari tes). */
function variabelDibuat(kode: string): Set<string> {
  const hasil = new Set<string>()
  for (const m of kode.matchAll(/\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)/g)) hasil.add(m[1])
  return hasil
}

/** Nama variabel yang DISUNTIKKAN soal lewat `jalan` (salinan dari tes). */
function variabelDisuntik(level: { pemeriksa: unknown }): Set<string> {
  const hasil = new Set<string>()
  const p = level.pemeriksa as { tipe?: string; jalan?: { dengan?: Record<string, unknown> }[] }
  if (p?.tipe !== 'jalan' || !Array.isArray(p.jalan)) return hasil
  for (const j of p.jalan) {
    for (const nama of Object.keys(j.dengan ?? {})) hasil.add(nama)
  }
  return hasil
}

function main() {
  for (const l of M7.level) {
    if (!l.adegan) continue
    const dibuat = new Set([...variabelDibuat(l.solusiAcuan), ...variabelDisuntik(l)])

    const dipakai: string[] = []
    for (const m of l.adegan.makhluk) {
      if (typeof m.jumlah === 'string') dipakai.push(m.jumlah)
      if (m.tag) dipakai.push(m.tag)
    }
    if (l.adegan.variabelUtama) dipakai.push(l.adegan.variabelUtama)
    if (l.adegan.variabelAngka) dipakai.push(l.adegan.variabelAngka)
    if (l.adegan.variabelTeks) dipakai.push(l.adegan.variabelTeks)

    const salah = dipakai.filter((n) => !dibuat.has(n))
    if (salah.length > 0) {
      console.log(`L${l.nomor}: ${salah.map((s) => `"${s}"`).join(', ')}`)
    }
  }
  console.log('SELESAI_DATA_ADEGAN')
}

main()

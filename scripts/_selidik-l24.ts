/*
 * M5 L24: MENGAPA "removeEventListener" MASIH GAGAL DI RAPOR?
 *
 * Solusi acuannya:
 *
 *     function saatMerah() { document.querySelector("#kotak").textContent = "Merah" }
 *     document.querySelector("#merah").addEventListener("click", saatMerah)
 *     document.querySelector("#merah").removeEventListener("click", saatMerah)
 *
 * Di peramban jawaban ini BENAR (#kotak tetap "Kotak"). Di rapor dilaporkan
 * "#kotak berubah menjadi Merah", yang berarti pendengar masih terpasang saat
 * `picu` dijalankan.
 *
 * Yang diukur di sini, terpisah dari rapor:
 *   1. apakah `jalankanDomDiNode` sendiri benar (jsdom)
 *   2. apakah jalur pemeriksa penuh benar
 *   3. apakah `#merah` dan `#kotak` memang ada di halaman M5 L24
 *
 * PAKAI: npx tsx scripts/_selidik-l24.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'
import { semuaModul } from '@konten/index'

const KODE = `function saatMerah() {
  document.querySelector("#kotak").textContent = "Merah"
}
document.querySelector("#merah").addEventListener("click", saatMerah)
document.querySelector("#merah").removeEventListener("click", saatMerah)
`

async function main() {
  const m5 = semuaModul.find((m) => m.kode === 'M5')
  if (!m5) {
    console.log('M5 tidak ditemukan')
    return
  }
  const level = m5.level.find((l) => l.nomor === 24)!
  const panggung = level.panggung!
  console.log('  html:', panggung.html.replace(/\s+/g, ' ').slice(0, 200))
  console.log('  picu:', JSON.stringify(panggung.picu))

  const h = await jalankanDomDiNode(KODE, panggung.html, panggung.picu ?? [], 0)
  console.log('  diNode galat:', h.galat)
  console.log('  diNode html :', h.html.replace(/\s+/g, ' '))

  const pemeriksa = level.pemeriksa as unknown as Pemeriksa
  const hasil = await jalankanPemeriksa(pemeriksa, KODE, undefined, panggung)
  console.log('  pemeriksa   :', hasil.lulus ? 'LULUS' : `GAGAL — ${hasil.pesan}`)
}

main()

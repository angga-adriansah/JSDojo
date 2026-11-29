/*
 * MELACAK DI MANA `suntikan` HILANG.
 *
 * Terukur (scripts/_uji-fetch-pisah.ts):
 *   A. suntikan eksplisit, pemeriksa `dom`   -> "fetch is not defined"
 *   B. panggung.server, pemeriksa `dom`      -> "fetch is not defined"
 *   C. panggung.server, pemeriksa `jalan`    -> LULUS
 *
 * A gagal padahal tidak bergantung pada pemasangan otomatis. Jadi `suntikan`
 * hilang di suatu titik antara `periksa.ts` dan `new Function` pada cabang
 * `dom`. Skrip ini memanggil SETIAP lapisan secara langsung, satu per satu,
 * supaya lapisan yang putus terlihat jelas.
 *
 * PAKAI: npx tsx scripts/_lacak-suntikan.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { buatFetchTiruan } from '../src/lib/fetch-tiruan'
import { JSDOM } from 'jsdom'

const HTML = '<p id="pesan">kosong</p>'
const SERVER = { '/api/burung': { status: 200, isi: { nama: 'Kenari' } } }
const KODE = `let r = await fetch("/api/burung")
let d = await r.json()
document.querySelector("#pesan").textContent = d.nama
`

function teks(html: string) {
  const d = new JSDOM(`<!DOCTYPE html><html><body>${html}</body></html>`)
  return (d.window.document.querySelector('#pesan')?.textContent ?? '').trim()
}

async function main() {
  console.log('== LAPIS 1: jalankanDomDiNode LANGSUNG, dengan suntikan ==')
  const h = await jalankanDomDiNode(KODE, HTML, [], 0, { fetch: buatFetchTiruan(SERVER) })
  console.log(`  hasil: "${teks(h.html)}"${h.galat ? ` | galat: ${h.galat}` : ''}`)

  console.log('')
  console.log('== LAPIS 2: jalankanDomDiNode tanpa suntikan (pembanding) ==')
  const h2 = await jalankanDomDiNode(KODE, HTML, [], 0)
  console.log(`  hasil: "${teks(h2.html)}"${h2.galat ? ` | galat: ${h2.galat}` : ''}`)

  console.log('')
  console.log('SELESAI_LACAK_SUNTIKAN')
}

main()

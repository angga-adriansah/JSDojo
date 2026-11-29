/*
 * APAKAH `fetch` SUNGGUHAN TERJANGKAU DARI JALUR JSDOM (pemeriksa `dom`)?
 *
 * ==================================================================
 * MENGAPA HARUS DIPERIKSA TERPISAH
 * ==================================================================
 *
 * Dua jalur menjalankan kode pemain:
 *
 *   - jalur `vm`   (mengambil variabel)  -> TERUKUR BERSIH: `fetch` undefined
 *                                          (scripts/_selidik-fetch-bocor.ts)
 *   - jalur jsdom  (memeriksa `dom`)     -> BELUM diukur
 *
 * Jalur jsdom memakai `new Function` DI DALAM proses Node, bukan `vm`. `new
 * Function` TIDAK punya kotak sendiri: ia melihat lingkup global Node. Jadi
 * sangat mungkin `fetch`, `require`, dan `process` TERJANGKAU di sana.
 *
 * Kalau benar, maka:
 *
 *   - pemain bisa memanggil `fetch` sungguhan dari soal bertipe `dom`;
 *   - `fetch` Node mencoba menyelesaikan URL relatif dan gagal dengan pesan
 *     "Failed to parse URL" — pesan NODE, bukan pesan soal;
 *   - pemeriksaan bergantung jaringan.
 *
 * ==================================================================
 * YANG DIUKUR
 * ==================================================================
 *
 * Kode pemain menulis hasil `typeof` untuk `fetch`, `require`, `process`,
 * `__dirname` ke DOM, lalu kita baca HTML-nya. Ini menjawab pertanyaan tanpa
 * menebak, dan hasilnya menentukan apakah M7 butuh penutup eksplisit.
 *
 * PAKAI: npx tsx scripts/_selidik-fetch-jsdom.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { JSDOM } from 'jsdom'

const HTML = '<p id="pesan">kosong</p>'

async function main() {
  const kode = `document.querySelector("#pesan").textContent = [
  "fetch=" + typeof fetch,
  "require=" + typeof require,
  "process=" + typeof process,
  "globalThis=" + typeof globalThis,
].join(" ")
`
  const h = await jalankanDomDiNode(kode, HTML, [], 0)
  const d = new JSDOM(`<!DOCTYPE html><html><body>${h.html}</body></html>`)
  const teks = d.window.document.querySelector('#pesan')?.textContent ?? '(tidak ada)'
  console.log('== apa yang terjangkau dari jalur jsdom ==')
  console.log(`  ${teks}`)
  if (h.galat) console.log(`  galat: ${h.galat.slice(0, 120)}`)

  console.log('')
  console.log('== pembanding: `window` jsdom sendiri ==')
  const d2 = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
    runScripts: 'outside-only',
  })
  console.log(`  typeof window.fetch   = ${typeof (d2.window as unknown as Record<string, unknown>).fetch}`)
  console.log(`  typeof window.process = ${typeof (d2.window as unknown as Record<string, unknown>).process}`)

  console.log('')
  console.log('SELESAI_FETCH_JSDOM')
}

main()

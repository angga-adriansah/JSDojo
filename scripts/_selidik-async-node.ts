/*
 * MENGAPA `jalankanDomDiNode` MASIH GAGAL UNTUK HANDLER async?
 *
 * `_selidik-dokumen-param.ts` membuktikan pola tambalan + `new Function` +
 * picu + `allSettled` BEKERJA di luar modul. Jadi yang berbeda harus ada di
 * dalam `panggung-node.ts` sendiri.
 *
 * Yang diukur: hasil mentah `jalankanDomDiNode` (html + galat) untuk kode yang
 * SAMA, lalu variasi untuk mempersempit penyebabnya.
 *
 * PAKAI: npx tsx scripts/_selidik-async-node.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'

const HTML = `<h1 id="judul">Judul</h1><p id="pesan">kosong</p><button id="tombol">Klik</button>`
const PIC = [{ selektor: '#tombol', jenis: 'click' }]

async function cek(nama: string, kode: string) {
  const h = await jalankanDomDiNode(kode, HTML, PIC)
  const ok = h.html.includes('handler async selesai')
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  ${nama}`)
  if (!ok) console.log(`          galat=${h.galat ?? '-'}  html=${h.html}`)
}

async function main() {
  await cek(
    'pendengar async, satu await',
    `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`,
  )
  await cek(
    'pendengar async tanpa await (kontrol)',
    `document.querySelector("#tombol").addEventListener("click", async function () {
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`,
  )
  await cek(
    'pendengar sinkron (kontrol)',
    `document.querySelector("#tombol").addEventListener("click", function () {
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`,
  )
  await cek(
    'pendengar async TANPA deklarasi picu (kontrol negatif)',
    `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`,
  )
}

main()

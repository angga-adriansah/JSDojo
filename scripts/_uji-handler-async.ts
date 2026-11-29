/*
 * MEMBUKTIKAN HANDLER `async` SEKARANG DITUNGGU — CACAT 2 DARI _temuan-m6.md.
 *
 * Ketiga jalur DOM punya cacat yang sama: nilai kembalian pendengar dibuang,
 * sehingga pendengar `async` baru berjalan SETELAH HTML diambil. Level
 * "handler async mengubah halaman" karena itu menolak jawaban BENAR.
 *
 * Skrip ini menguji KETIGA jalur secara terpisah, karena ketiganya bisa
 * berbeda:
 *
 *   1. jalur Node lewat `jalankanDomDiNode` (jsdom)  -> panggung-node.ts
 *   2. jalur shim/peramban lewat `__picu`            -> shim-dom.ts
 *   3. jalur pemeriksa penuh                         -> periksa.ts
 *
 * KENAPA PISAH: kalau hanya diuji lewat jalur penuh, satu jalur yang benar
 * bisa menutupi jalur lain yang masih rusak — dan justru jalur peramban yang
 * paling penting (itu yang dipakai pemain).
 *
 * PAKAI: npx tsx scripts/_uji-handler-async.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const HTML_TOMBOL = `<h1 id="judul">Judul</h1>
<p id="pesan">kosong</p>
<button id="tombol">Klik</button>`

let gagal = 0
function lapor(ok: boolean, jalur: string, catatan: string) {
  if (!ok) gagal += 1
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  ${jalur.padEnd(22)} ${catatan}`)
}

/** Jalur 1: jsdom lewat panggung-node.ts. */
async function ujiNode() {
  const kode = `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`
  const h = await jalankanDomDiNode(kode, HTML_TOMBOL, [{ selektor: '#tombol', jenis: 'click' }])
  const ok = h.html.includes('handler async selesai')
  lapor(ok, 'jsdom (panggung-node)', ok ? 'teks berubah' : `masih awal — galat: ${h.galat ?? '-'}`)
}

/** Jalur 2: shim peramban lewat __picu. */
async function ujiShim() {
  // SKRIP_SHIM_DOM adalah program yang mendefinisikan shimBuatDokumen di lingkup global.
  const fn = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)
  const buat = fn() as (html: string) => Record<string, unknown>
  const dokumen = buat(HTML_TOMBOL)

  const kode = `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`
  const jalankan = new Function('document', `return (async () => {\n${kode}\n})()`)
  await jalankan(dokumen)
  const hasilPicu = (dokumen.__picu as (d: unknown[]) => unknown)([
    { selektor: '#tombol', jenis: 'click' },
  ])
  // __picu mengembalikan janji bila ada pendengar async — wajib ditunggu.
  await hasilPicu
  const html = (dokumen.__htmlHasil as () => string)()
  const ok = html.includes('handler async selesai')
  lapor(ok, 'shim (peramban)', ok ? 'teks berubah' : `masih awal — html: ${html}`)
}

/** Jalur 3: pemeriksa penuh, seperti yang dipakai rapor. */
async function ujiPeriksa() {
  const pemeriksa = {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: 'handler async selesai' },
  } as unknown as Pemeriksa
  const kode = `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`
  const h = await jalankanPemeriksa(pemeriksa, kode, undefined, {
    html: HTML_TOMBOL,
    picu: [{ selektor: '#tombol', jenis: 'click' }],
  })
  lapor(h.lulus, 'pemeriksa penuh', h.lulus ? 'LULUS' : `GAGAL — ${h.pesan ?? ''}`)
}

async function main() {
  console.log('== handler async ditunggu sebelum HTML diambil ==')
  await ujiNode()
  await ujiShim()
  await ujiPeriksa()
  console.log('')
  console.log(gagal === 0 ? 'SEMUA_JALUR_MENUNGGU' : `TOTAL_GAGAL ${gagal}`)
}

main()

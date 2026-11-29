/*
 * MENELUSURI MENGAPA `jalankanDomDiNode` MASIH GAGAL UNTUK HANDLER async.
 *
 * `scripts/_selidik-pendengar-jsdom.ts` membuktikan tambalan prototype BEKERJA
 * saat dipakai langsung. Tetapi `_uji-handler-async.ts` menunjukkan jalur
 * `jalankanDomDiNode` masih gagal. Bedanya: di sana kode pemain dijalankan
 * `new Function('console','document','window',...)`.
 *
 * Yang diukur di sini: apakah `window.document.querySelector` mengembalikan
 * elemen yang `addEventListener`-nya adalah TAMBALAN, ketika kode berjalan
 * dalam fungsi yang menerima `document` sebagai PARAMETER (bukan sebagai
 * variabel bebas)?
 *
 * PAKAI: npx tsx scripts/_selidik-dokumen-param.ts
 */
import { JSDOM } from 'jsdom'

const HTML = `<h1 id="judul">Judul</h1><p id="pesan">kosong</p><button id="tombol">Klik</button>`

async function jalur(kode: string, namaJalur: string) {
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${HTML}</body></html>`, {
    runScripts: 'outside-only',
  })
  const { window } = dom
  const janji: Promise<unknown>[] = []

  const asli = window.EventTarget.prototype.addEventListener
  window.EventTarget.prototype.addEventListener = function (
    this: EventTarget,
    nama: string,
    pendengar: EventListenerOrEventListenerObject | null,
    opsi?: boolean | AddEventListenerOptions,
  ) {
    if (nama !== 'click' || !pendengar) return asli.call(this, nama, pendengar, opsi)
    const bungkus = function (this: EventTarget, ev: Event) {
      const hasil: unknown =
        typeof pendengar === 'function' ? pendengar.call(this, ev) : pendengar.handleEvent(ev)
      if (hasil && typeof (hasil as Promise<unknown>).then === 'function') {
        janji.push(hasil as Promise<unknown>)
      }
    } as EventListener
    return asli.call(this, nama, bungkus, opsi)
  } as typeof window.EventTarget.prototype.addEventListener

  const fn = new Function('console', 'document', 'window', `return (async () => {\n${kode}\n})()`)
  await fn(console, window.document, window)

  const el = window.document.querySelector('#tombol')
  console.log(`  [${namaJalur}] janji sebelum picu: ${janji.length}`)
  el?.dispatchEvent(new window.Event('click', { bubbles: true }))
  console.log(`  [${namaJalur}] janji sesudah picu: ${janji.length}`)
  await Promise.allSettled(janji)
  const html = window.document.body.innerHTML
  console.log(`  [${namaJalur}] halaman: ${html}`)
}

async function main() {
  const kode = `document.querySelector("#tombol").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`
  // A: persis bentuk di panggung-node.ts
  await jalur(kode, 'A: new Function(document param)')

  // B: bandingkan — tanpa pembungkus async di dalam
  await jalur(kode.replace('async function', 'function').replace('await Promise.resolve()', ''),
    'B: handler SINKRON')
}

main()

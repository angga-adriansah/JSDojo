/*
 * MENGAPA `removeEventListener` TIDAK MENCABUT DI jsdom?
 *
 * Terukur: `jalankanDomDiNode` dengan
 *
 *     function saatMerah() { ... }
 *     el("#merah").addEventListener("click", saatMerah)
 *     el("#merah").removeEventListener("click", saatMerah)
 *
 * menghasilkan #kotak = "Merah" SETELAH picu — artinya pendengar masih
 * berjalan. Di peramban (shim) jawaban yang sama BENAR.
 *
 * Dugaan: pembungkus `addEventListener` di `panggung-node.ts` mendaftarkan
 * `bungkus`, sedangkan `removeEventListener` milik jsdom mencari
 * `saatMerah` — dua fungsi berbeda, jadi tidak ada yang dicabut.
 *
 * Itu berarti pembungkus kita MERUSAK removeEventListener. Yang diukur di sini:
 *   1. tanpa pembungkus  -> apakah jsdom mencabut dengan benar?
 *   2. dengan pembungkus -> apakah masih mencabut?
 *
 * PAKAI: npx tsx scripts/_selidik-remove-jsdom.ts
 */
import { JSDOM } from 'jsdom'

const HTML = `<p id="kotak">Kotak</p><button id="merah">Merah</button>`

async function jalur(pakaiPembungkus: boolean) {
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${HTML}</body></html>`, {
    runScripts: 'outside-only',
  })
  const { window } = dom

  if (pakaiPembungkus) {
    const addAsli = window.EventTarget.prototype.addEventListener
    window.EventTarget.prototype.addEventListener = function (
      this: EventTarget,
      nama: string,
      pendengar: EventListenerOrEventListenerObject | null,
      opsi?: boolean | AddEventListenerOptions,
    ) {
      if (!pendengar) return addAsli.call(this, nama, pendengar, opsi)
      const bungkus = function (this: EventTarget, ev: Event) {
        return typeof pendengar === 'function' ? pendengar.call(this, ev) : pendengar.handleEvent(ev)
      } as EventListener
      return addAsli.call(this, nama, bungkus, opsi)
    } as typeof window.EventTarget.prototype.addEventListener
  }

  const kode = `function saatMerah() {
  document.querySelector("#kotak").textContent = "Merah"
}
document.querySelector("#merah").addEventListener("click", saatMerah)
document.querySelector("#merah").removeEventListener("click", saatMerah)
`
  const fn = new Function('document', `return (async () => {\n${kode}\n})()`)
  await fn(window.document)

  window.document.querySelector('#merah')!.dispatchEvent(new window.Event('click', { bubbles: true }))
  const teks = window.document.querySelector('#kotak')!.textContent
  const ok = teks === 'Kotak'
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  pembungkus=${pakaiPembungkus ? 'ya' : 'tidak'}  #kotak="${teks}"`)
  return ok
}

async function main() {
  const tanpa = await jalur(false)
  const dengan = await jalur(true)
  console.log('')
  if (tanpa && !dengan) {
    console.log('PENYEBAB: PEMBUNGKUS MERUSAK removeEventListener')
  } else if (tanpa && dengan) {
    console.log('PEMBUNGKUS BUKAN PENYEBAB')
  } else if (!tanpa) {
    console.log('jsdom SENDIRI tidak mencabut dengan benar')
  }
}

main()

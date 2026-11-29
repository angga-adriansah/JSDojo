/*
 * MENGAPA HANDLER `async` MASIH GAGAL DI JALUR jsdom?
 *
 * Perbaikan di `panggung-node.ts` membungkus
 * `window.EventTarget.prototype.addEventListener`. Shim peramban sudah LULUS,
 * jsdom masih GAGAL. Sebelum menebak, ukur dulu: apakah pembungkusnya
 * benar-benar terpasang, dan apakah pendengarnya dipanggil?
 *
 * PAKAI: npx tsx scripts/_selidik-pendengar-jsdom.ts
 */
import { JSDOM } from 'jsdom'

const dom = new JSDOM(`<!DOCTYPE html><html><body><button id="tombol">K</button></body></html>`, {
  runScripts: 'outside-only',
})
const { window } = dom

// 1. Apakah tambalan prototype benar-benar dipakai dispatchEvent?
const janji: Promise<unknown>[] = []
const asli = window.EventTarget.prototype.addEventListener
window.EventTarget.prototype.addEventListener = function (
  this: EventTarget,
  nama: string,
  pendengar: EventListenerOrEventListenerObject | null,
  opsi?: boolean | AddEventListenerOptions,
) {
  if (nama !== 'click' || !pendengar) return asli.call(this, nama, pendengar, opsi)
  console.log('  tambalan addEventListener DIPAKAI untuk', nama)
  const bungkus = function (this: EventTarget, ev: Event) {
    const hasil: unknown =
      typeof pendengar === 'function' ? pendengar.call(this, ev) : pendengar.handleEvent(ev)
    console.log('  bungkus dipanggil; nilai kembali =', Object.prototype.toString.call(hasil))
    if (hasil && typeof (hasil as Promise<unknown>).then === 'function') {
      janji.push(hasil as Promise<unknown>)
    }
  } as EventListener
  return asli.call(this, nama, bungkus, opsi)
} as typeof window.EventTarget.prototype.addEventListener

const el = window.document.getElementById('tombol')!
el.addEventListener('click', async () => {
  console.log('  handler async berjalan')
  await Promise.resolve()
  console.log('  handler async SESUDAH await')
})
el.dispatchEvent(new window.Event('click', { bubbles: true }))
console.log('  janji terkumpul:', janji.length)

// 2. Pembanding: apakah elemen dari querySelector memakai prototype yang SAMA?
const el2 = window.document.querySelector('#tombol')!
console.log('  elemen === elemen:', el === el2)
console.log('  prototype sama :', Object.getPrototypeOf(el) === Object.getPrototypeOf(el2))
console.log(
  '  addEventListener milik:',
  el.addEventListener === window.EventTarget.prototype.addEventListener ? 'tambalan' : 'LAIN',
)

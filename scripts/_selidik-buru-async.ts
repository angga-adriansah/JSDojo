/*
 * MEMBURU PENYEBAB: pendengar `async` DENGAN await gagal di jalur jsdom.
 *
 * Terukur (`_selidik-async-node.ts`):
 *   - pendengar async TANPA await  -> OK
 *   - pendengar async DENGAN await -> GAGAL, tanpa galat
 *   - pendengar sinkron            -> OK
 *
 * Karena tanpa galat, kode pemain berjalan normal; yang salah adalah URUTAN:
 * HTML diambil sebelum microtask di dalam handler selesai. Jadi pertanyaannya:
 * apakah janji pendengar BENAR-BENAR ditunggu?
 *
 * Skrip ini mengukur `then` pada janji pendengar: dipanggil atau tidak, dan
 * kapan. Kalau `then` tidak pernah dipanggil, janji itu tidak pernah masuk
 * daftar tunggu. Kalau dipanggil SETELAH pemeriksaan, `allSettled` tidak
 * menunggunya.
 *
 * PAKAI: npx tsx scripts/_selidik-buru-async.ts
 */
import { JSDOM } from 'jsdom'

async function main() {
  const dom = new JSDOM(`<!DOCTYPE html><html><body><p id="pesan">kosong</p></body></html>`, {
    runScripts: 'outside-only',
  })
  const { window } = dom
  const dikumpulkan: Promise<unknown>[] = []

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
      console.log('    bungkus: hasil =', Object.prototype.toString.call(hasil))
      if (hasil && typeof (hasil as Promise<unknown>).then === 'function') {
        dikumpulkan.push(hasil as Promise<unknown>)
        /*
          MEMBUNGKUS dengan .then milik REALM MODUL INI.
          Kalau janji pemain berasal dari realm lain (di sini: realm proses
          Node karena `new Function` dibuat modul), `.then` kita tetap
          menghasilkan janji realm modul yang PASTI ditunggu `allSettled`.
        */
      }
    } as EventListener
    return asli.call(this, nama, bungkus, opsi)
  } as typeof window.EventTarget.prototype.addEventListener

  const kode = `document.querySelector("#pesan").addEventListener("click", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "handler async selesai"
})
`
  const fn = new Function('document', `return (async () => {\n${kode}\n})()`)
  await fn(window.document)

  const el = window.document.querySelector('#pesan')!
  el.dispatchEvent(new window.Event('click', { bubbles: true }))
  console.log('  janji dikumpulkan:', dikumpulkan.length)

  if (dikumpulkan.length > 0) {
    const j = dikumpulkan[0] as Promise<unknown>
    console.log('  jenis janji      :', Object.prototype.toString.call(j))
    console.log('  instanceof Promise(modul):', j instanceof Promise)
    let lewat = false
    const terbungkus = Promise.resolve(j).then(
      () => {
        lewat = true
      },
      () => {
        lewat = true
      },
    )
    await Promise.allSettled([terbungkus])
    console.log('  ditunggu sampai selesai  :', lewat)
  }

  console.log('  halaman:', window.document.body.innerHTML)
}

main()

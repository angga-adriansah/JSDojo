/*
 * MEMBANDINGKAN DUA PEMBUNGKUS, DI DALAM MODUL YANG SAMA DENGAN panggung-node.ts.
 *
 * Skrip terpisah (`_selidik-buru-async.ts`) MEMBUKTIKAN pola tambalan +
 * `Promise.allSettled` bekerja. Tetapi `jalankanDomDiNode` tetap gagal untuk
 * pendengar yang berisi `await`. Bedanya harus di dalam modul itu sendiri.
 *
 * Yang diukur di sini, memakai jsdom dan pola yang sama PERSIS:
 *
 *   A. seperti `panggung-node.ts` sekarang: janji mentah dikumpulkan
 *   B. janji DIBUNGKUS `Promise.resolve(j).then(...)` dulu
 *   C. tanpa menunggu sama sekali (kontrol negatif — harus gagal)
 *
 * Kalau A gagal sedangkan B berhasil, penyebabnya adalah janji lintas-realm:
 * `new Function` dijalankan di konteks modul, tetapi `Promise` yang dipakai
 * pemain mungkin milik konteks lain, sehingga `allSettled` tidak menunggunya.
 *
 * PAKAI: npx tsx scripts/_selidik-banding-bungkus.ts
 */
import { JSDOM } from 'jsdom'

const HTML = `<p id="pesan">kosong</p>`

async function jalur(mode: 'mentah' | 'dibungkus' | 'tanpa') {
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
    if (nama !== 'klik' || !pendengar) return asli.call(this, nama, pendengar, opsi)
    const bungkus = function (this: EventTarget, ev: Event) {
      const hasil: unknown =
        typeof pendengar === 'function' ? pendengar.call(this, ev) : pendengar.handleEvent(ev)
      if (hasil && typeof (hasil as Promise<unknown>).then === 'function') {
        if (mode === 'dibungkus') {
          janji.push(
            Promise.resolve(hasil as Promise<unknown>).then(
              () => undefined,
              () => undefined,
            ),
          )
        } else {
          janji.push(hasil as Promise<unknown>)
        }
      }
    } as EventListener
    return asli.call(this, nama, bungkus, opsi)
  } as typeof window.EventTarget.prototype.addEventListener

  const kode = `document.querySelector("#pesan").addEventListener("klik", async function () {
  await Promise.resolve()
  document.querySelector("#pesan").textContent = "selesai"
})
`
  const fn = new Function('document', `return (async () => {\n${kode}\n})()`)
  await fn(window.document)

  window.document.querySelector('#pesan')!.dispatchEvent(new window.Event('klik', { bubbles: true }))

  if (mode !== 'tanpa' && janji.length > 0) {
    await Promise.allSettled(janji)
  }

  const ok = window.document.body.innerHTML.includes('selesai')
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  mode ${mode.padEnd(10)} janji=${janji.length}`)
  return ok
}

async function main() {
  const a = await jalur('mentah')
  const b = await jalur('dibungkus')
  const c = await jalur('tanpa')
  console.log('')
  console.log(`mentah=${a}  dibungkus=${b}  tanpa=${c}`)
  console.log(
    a === b ? 'PENYEBAB BUKAN PEMBUNGKUSAN' : 'PENYEBAB: janji mentah tidak ditunggu (realm)',
  )
}

main()

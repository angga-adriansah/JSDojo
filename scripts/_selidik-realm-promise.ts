/*
 * REALM `Promise` DI DALAM `new Function` PADA jsdom.
 *
 * Gejala yang harus dijelaskan:
 *   - pendengar async TANPA await  -> OK
 *   - pendengar async DENGAN await -> GAGAL (tanpa galat), padahal
 *     `Promise.allSettled` sudah menunggu janji yang dikumpulkan.
 *
 * Dugaan: janji yang dikumpulkan tidak ditunggu oleh `allSettled` karena
 * sesuatu tentang realm-nya, atau karena microtask-nya berjalan SETELAH
 * pemeriksaan selesai.
 *
 * PAKAI: npx tsx scripts/_selidik-realm-promise.ts
 */
import { JSDOM } from 'jsdom'

async function main() {
  const dom = new JSDOM(`<!DOCTYPE html><html><body><p id="pesan">kosong</p></body></html>`, {
    runScripts: 'outside-only',
  })
  const { window } = dom

  const kode = `let janji = Promise.resolve().then(function () {
  document.querySelector("#pesan").textContent = "sesudah microtask"
})
return janji
`
  const fn = new Function('document', `return (async () => {\n${kode}\n})()`)
  const janji = (await fn(window.document)) as Promise<unknown>

  console.log('  jenis janji      :', Object.prototype.toString.call(janji))
  console.log('  sama dgn Promise :', janji instanceof Promise)
  console.log('  punya .then      :', typeof (janji as { then?: unknown }).then)

  let lewatThen = false
  await Promise.allSettled([
    (janji as Promise<unknown>).then(() => {
      lewatThen = true
    }),
  ])
  console.log('  allSettled menunggu:', lewatThen)
  console.log('  halaman          :', window.document.body.innerHTML)

  // Bandingkan: janji yang dibuat DI MODUL INI (realm tsx), bukan di new Function.
  let lewatThen2 = false
  await Promise.allSettled([
    Promise.resolve().then(() => {
      lewatThen2 = true
      window.document.querySelector('#pesan')!.textContent = 'realm modul'
    }),
  ])
  console.log('  janji realm modul :', lewatThen2)
  console.log('  halaman          :', window.document.body.innerHTML)
}

main()

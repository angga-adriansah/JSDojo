/*
 * APAKAH `nextjs-portal` PENYEBAB BERKEDIP?
 *
 * Log server bersih: /profil hanya diminta SEKALI per pengukuran, tanpa galat.
 * Jadi berkedipnya terjadi di peramban, bukan di server.
 *
 * `nextjs-portal` adalah elemen overlay milik dev server Next.js. Elemen ini
 * SUDAH PERNAH mengganggu proyek ini (menghalangi klik). Sekarang dicurigai
 * memicu muat ulang berulang.
 *
 * Tiga pengukuran pada halaman yang sama:
 *   1. apa adanya
 *   2. dengan `nextjs-portal` disembunyikan via CSS
 *   3. dengan JavaScript dimatikan (kontrol: tanpa JS, tidak ada yang bisa
 *      memuat ulang diri sendiri)
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const DETIK = 8

async function hitung(browser, opsi) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...opsi.konteks })
  const page = await ctx.newPage()
  let doc = 0
  page.on('request', (r) => {
    if (r.resourceType() === 'document') doc += 1
  })
  if (opsi.css) await page.addInitScript(opsi.css)
  await page.goto(`${DASAR}/profil`, { waitUntil: 'load', timeout: 90_000 })
  await new Promise((r) => setTimeout(r, DETIK * 1000))
  await ctx.close()
  return doc
}

const browser = await chromium.launch()

const apaAdanya = await hitung(browser, {})
console.log(`1. apa adanya                  : ${apaAdanya} dokumen`)

const tanpaPortal = await hitung(browser, {
  css: () => {
    const g = document.createElement('style')
    g.textContent = 'nextjs-portal { display: none !important; }'
    document.addEventListener('DOMContentLoaded', () => document.head.appendChild(g))
  },
})
console.log(`2. nextjs-portal disembunyikan : ${tanpaPortal} dokumen`)

const tanpaJs = await hitung(browser, { konteks: { javaScriptEnabled: false } })
console.log(`3. JavaScript dimatikan        : ${tanpaJs} dokumen`)

await browser.close()

console.log('---')
console.log('Kalau (3) = 1 dan (1) besar  -> penyebabnya JavaScript di halaman.')
console.log('Kalau (2) jauh lebih kecil   -> penyebabnya nextjs-portal (overlay dev).')

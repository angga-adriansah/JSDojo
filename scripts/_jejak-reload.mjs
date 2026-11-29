/*
 * MENANGKAP JEJAK: siapa yang memanggil location.reload() / reload halaman?
 *
 * Setelah terbukti JavaScript halaman yang menyebabkan muat ulang (tanpa JS
 * hanya 1 dokumen), sekarang dicari PEMANGGILNYA.
 *
 * Caranya: bungkus `window.location.reload`, `location.assign`, `location.replace`,
 * dan `history.go/replaceState` sebelum skrip halaman berjalan, lalu cetak
 * jejak tumpukannya.
 */
import { chromium } from 'playwright'

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } })
const page = await ctx.newPage()

const jejak = []
page.on('console', (m) => {
  const t = m.text()
  if (t.startsWith('JEJAK')) jejak.push(t)
})

await page.addInitScript(() => {
  const laporkan = (apa) => {
    const st = new Error().stack ?? '(tanpa jejak)'
    console.log('JEJAK ' + apa + ' :: ' + st.split('\n').slice(1, 6).join(' | '))
  }

  // location.reload tidak bisa ditimpa langsung (read-only), jadi dibungkus
  // lewat proxy pada objek location milik prototype.
  try {
    const asli = window.location.reload.bind(window.location)
    Object.defineProperty(window.location, 'reload', {
      configurable: true,
      value: (...a) => {
        laporkan('location.reload')
        return asli(...a)
      },
    })
  } catch (e) {
    console.log('JEJAK gagal-membungkus-reload :: ' + String(e).slice(0, 120))
  }

  for (const nama of ['assign', 'replace']) {
    try {
      const asli = window.location[nama].bind(window.location)
      window.location[nama] = (...a) => {
        laporkan('location.' + nama + '(' + String(a[0]).slice(0, 80) + ')')
        return asli(...a)
      }
    } catch {
      // abaikan
    }
  }

  /*
    Juga laporkan setiap kali Next.js meminta router refresh: ia memakai
    `history.pushState/replaceState` atau navigasi dokumen penuh.
  */
  for (const nama of ['pushState', 'replaceState']) {
    const asli = history[nama].bind(history)
    history[nama] = (...a) => {
      laporkan('history.' + nama + '(' + String(a[2]).slice(0, 80) + ')')
      return asli(...a)
    }
  }
})

await page.goto('http://localhost:3000/profil', { waitUntil: 'load', timeout: 90_000 })
await new Promise((r) => setTimeout(r, 8000))

console.log('--- jejak yang tertangkap (' + jejak.length + ') ---')
for (const j of jejak.slice(0, 12)) console.log(j.slice(0, 400))

await browser.close()

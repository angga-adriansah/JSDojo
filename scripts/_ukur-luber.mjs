// MENGAPA div konten hero menutupi gelembung maskot di ZONA PINK?
//
// `div.relative.z-10.flex.flex-1` adalah pembungkus konten HERO. Ia seharusnya
// berhenti di dasar hero (sekitar 900px pada viewport 1400). Kalau ia sampai
// menutupi area y=824..872 (gelembung), berarti hero-nya sendiri meluber ke
// bawah — dan itu juga berarti pemandangan bisa menimpa zona pink.
//
// Diukur: kotak hero, kotak pembungkus konten, kotak zona pink.
import { chromium } from 'playwright'

const peramban = await chromium.launch()

for (const [nama, w, h] of [
  ['desktop 1280x900', 1280, 900],
  ['desktop 1280x1400', 1280, 1400],
  ['HP 390x844', 390, 844],
]) {
  const halaman = await peramban.newPage({ viewport: { width: w, height: h } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(1200)

  const k = await halaman.evaluate(() => {
    const hero = document.querySelector('section')
    const kontenHero = hero.querySelector('div.relative.z-10')
    const pink = document.querySelector('section.bg-brand')
    const status = document.querySelector('[role="status"]')
    const r = (el) => {
      if (!el) return null
      const b = el.getBoundingClientRect()
      return {
        atas: Math.round(b.top + window.scrollY),
        bawah: Math.round(b.bottom + window.scrollY),
        tinggi: Math.round(b.height),
      }
    }
    return {
      hero: r(hero),
      kontenHero: r(kontenHero),
      pink: r(pink),
      gelembung: r(status),
      tinggiDokumen: Math.round(document.body.scrollHeight),
    }
  })

  console.log(`\n=== ${nama} ===`)
  console.log('hero        :', JSON.stringify(k.hero))
  console.log('kontenHero  :', JSON.stringify(k.kontenHero))
  console.log('zonaPink    :', JSON.stringify(k.pink))
  console.log('gelembung   :', JSON.stringify(k.gelembung))
  console.log('dokumen     :', k.tinggiDokumen, 'px')
  const meluber = k.kontenHero.bawah > k.pink.atas
  console.log('konten hero MELUBER ke zona pink :', meluber)
  if (meluber) console.log('   selisih:', k.kontenHero.bawah - k.pink.atas, 'px')

  await halaman.close()
}

await peramban.close()

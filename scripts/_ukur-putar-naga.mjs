// PENGUKUR YANG BENAR untuk turntable maskot.
//
// Kesalahan pengukur sebelumnya (jujur dicatat supaya tidak diulang):
//   scripts/_cek-putar.mjs membandingkan sidik piksel SEBELUM dan SESUDAH drag,
//   lalu menyimpulkan "drag tidak memutar". Itu positif palsu: setelah
//   `mouse.up()` nilai `sudut` justru direset oleh mode "ikuti kursor" ke
//   posisi kursor yang sama (cx+120), sehingga kedua potret diambil pada sudut
//   yang SAMA. Mesinnya sendiri benar.
//
// Pengukur ini menahan mouse TETAP ditekan, menggeser bertahap, dan mengambil
// potret piksel pada TIAP langkah — jadi perubahan di tengah gerakan tertangkap.
import { chromium } from 'playwright'

const peramban = await chromium.launch()
// Viewport sengaja TINGGI: maskot berada di zona pink (±880px dari atas), jadi
// dengan viewport 900px tombolnya jatuh di tepi bawah layar, `mouse.down()`
// tidak mengenai apa pun, dan `elementFromPoint` mengembalikan null. Itu yang
// dulu membuat pengukur menyimpulkan "tidak berputar" — masalah pengukuran,
// bukan masalah komponen.
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1400 } })
await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
await halaman.waitForTimeout(1800)

// Pastikan maskot benar-benar terlihat sebelum diuji.
await halaman.locator('button[aria-label*="Maskot naga"]').scrollIntoViewIfNeeded()
await halaman.waitForTimeout(300)

/** Potret isi kanvas: hanya piksel yang berwarna, jadi sidik bisa dibandingkan. */
const potret = () =>
  halaman.evaluate(() => {
    const kanvas = document.querySelector('canvas')
    if (!kanvas) return null
    const d = kanvas.getContext('2d').getImageData(0, 0, 80, 80).data
    const bagian = []
    let terisi = 0
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue
      terisi++
      bagian.push(`${i / 4}:${d[i]},${d[i + 1]},${d[i + 2]}`)
    }
    return { terisi, sidik: bagian.join('|') }
  })

const derajat = () =>
  halaman.evaluate(() => {
    const t = document.querySelector('button[aria-label*="Maskot naga"]')
    const m = t?.getAttribute('aria-label')?.match(/Sudut (\d+(?:\.\d+)?) derajat/)
    return m ? Math.round(Number(m[1])) : null
  })

const kotak = await halaman.locator('canvas').boundingBox()
const cx = kotak.x + kotak.width / 2
const cy = kotak.y + kotak.height / 2

const sisiAwal = await potret()
const derajatAwal = await derajat()

// Drag pelan, potret di tiap langkah SELAGI tombol masih ditekan.
await halaman.mouse.move(cx, cy)
await halaman.mouse.down()
const langkah = []
for (let i = 1; i <= 5; i++) {
  await halaman.mouse.move(cx + i * 25, cy)
  await halaman.waitForTimeout(120)
  langkah.push({ d: await derajat(), p: await potret() })
}
await halaman.mouse.up()

const sidikUnik = new Set([sisiAwal.sidik, ...langkah.map((l) => l.p.sidik)])
const derajatUnik = new Set([derajatAwal, ...langkah.map((l) => l.d)])

console.log('=== MASKOT NAGA 360° — UJI PUTAR ===')
console.log(`sudut awal            : ${derajatAwal}°`)
console.log(`sudut tiap langkah    : ${langkah.map((l) => `${l.d}°`).join(' -> ')}`)
console.log(`piksel terisi (awal)  : ${sisiAwal.terisi}`)
console.log(`piksel tiap langkah   : ${langkah.map((l) => l.p.terisi).join(' -> ')}`)
console.log('')
console.log(`jumlah GAMBAR BERBEDA  : ${sidikUnik.size} (dari ${langkah.length + 1} potret)`)
console.log(`jumlah SUDUT BERBEDA   : ${derajatUnik.size}`)
console.log('')

const lulus = sidikUnik.size >= 3 && derajatUnik.size >= 3
console.log(
  lulus
    ? '=> LULUS: naga benar-benar berputar, gambar berubah nyata'
    : '=> GAGAL: gambar tidak berubah',
)

// Tangkap gambar naga untuk diperiksa mata.
const elemen = await halaman.locator('button[aria-label*="Maskot naga"]').boundingBox()
await halaman.screenshot({
  path: 'scripts/tangkapan/maskot-naga.png',
  clip: {
    x: elemen.x - 30,
    y: elemen.y - 55,
    width: elemen.width + 60,
    height: elemen.height + 95,
  },
})

await peramban.close()

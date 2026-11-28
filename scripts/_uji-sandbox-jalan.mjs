import { chromium } from 'playwright'

/*
  UJI SANDBOX SUNGGUHAN untuk pemeriksa `jalan`.
  Tes Vitest memakai `node:vm`; yang ini memakai iframe sandbox yang sama dengan
  yang dipakai pemain. Keduanya harus setuju, karena jalurnya berbeda kode.
*/
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
const galatHalaman = []
p.on('pageerror', (e) => galatHalaman.push(String(e)))

await p.goto('http://localhost:3000/', { waitUntil: 'load' })
await p.waitForTimeout(1200)
await p.evaluate(() => localStorage.setItem('jsdojo:tema', 'siang'))

/*
  Halaman uji sementara: memakai modul yang sama dengan aplikasi, dijalankan
  lewat bundel dev Next. Kalau halaman ini tidak ada, kita bikin sendiri rutenya
  sebentar — lebih jujur daripada menebak.
*/
await p.goto('http://localhost:3000/level/P2-1', { waitUntil: 'load' })
await p.waitForTimeout(9000)

// Jalankan uji langsung di peramban memakai sandbox asli.
const hasil = await p.evaluate(async () => {
  const mod = await import('/src/lib/sandbox/jalankan.ts')
  const wadah = document.createElement('div')
  document.body.appendChild(wadah)
  const penjalan = mod.buatPenjalan(wadah)

  const kondisi = [{ umur: 20 }, { umur: 15 }]
  const benar = 'if (umur >= 17) { console.log("dewasa") } else { console.log("anak") }\n'
  const curang = 'console.log("dewasa")\n'
  const kenaLet = 'let umur = 20\n' + benar

  const jalan = async (kode) => {
    const keluar = []
    for (const dengan of kondisi) {
      const r = await penjalan.jalankan(kode, [], dengan)
      keluar.push({ log: r.log, galat: r.galat })
    }
    return keluar
  }

  const out = {
    benar: await jalan(benar),
    curang: await jalan(curang),
    kenaLet: await jalan(kenaLet),
  }
  penjalan.buang()
  wadah.remove()
  return out
})

console.log(JSON.stringify(hasil, null, 2))
console.log('GALAT HALAMAN:', galatHalaman.length ? galatHalaman : 'tidak ada')
await b.close()

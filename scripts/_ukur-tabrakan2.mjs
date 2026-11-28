// Mengukur tabrakan PER BENTUK (bukan per grup) dan mengabaikan latar.
//
// RIWAYAT KESALAHAN YANG DIPERBAIKI DI SINI:
//   Versi sebelumnya hanya memeriksa lapisan 0.2 (matahari), 0.8 (gunung),
//   1.3 (danau), 2.0 (pohon/hewan darat), 2.6 (rawa). Lapisan 0.25 DILEWATI
//   karena dianggap "latar murni".
//
//   Akibatnya dua cacat nyata LOLOS selama beberapa putaran:
//     a. burung menimpa judul h1 (hingga 4900 px² di desktop besar);
//     b. awan menimpa logo "JSDojo" (1739 px²) dan tombol "Masuk" (516 px²).
//   Keduanya baru ketahuan dari melihat tangkapan layar, bukan dari pengukur.
//
//   Sekarang lapisan 0.25 IKUT diperiksa. Yang dikecualikan bukan lapisannya,
//   melainkan bentuk yang memang latar: pita langit (lebar >= 70% kanvas) dan
//   awan besar (lebar >= 30 unit). Burung (<= 8 unit) dan awan yang lebih
//   kecil tetap diuji — karena awan yang menimpa navbar memang cacat.
//
// Prinsip lain tetap: setiap <rect> diukur satu per satu, bukan kotak grupnya,
// karena kotak grup selalu beririsan dengan apa pun.
import { chromium } from 'playwright'

const peramban = await chromium.launch()

const LAPISAN = {
  langit: '0.15',
  matahari: '0.2',
  awanDanHewanUdara: '0.25',
  gunung: '0.8',
  danau: '1.3',
  pohonDanHewan: '2.0',
  rawa: '2.6',
}

const hasilSemua = []

for (const [nama, lebar, tinggi] of [
  ['HP kecil', 360, 640],
  ['HP umum', 390, 844],
  ['tablet', 768, 1024],
  ['desktop', 1280, 900],
  ['desktop besar', 1920, 1080],
]) {
  const halaman = await peramban.newPage({ viewport: { width: lebar, height: tinggi } })
  await halaman.goto('http://localhost:3000', { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(500)

  const keluhan = await halaman.evaluate((lapisan) => {
    const hero = document.querySelector('section')
    const svg = document.querySelector('[data-parallax] svg')

    // Teks/kontrol yang terlihat, DI DALAM hero.
    // <header> dilewati; anak-anaknya (a/button/span) yang diperiksa, karena
    // kotak header selebar layar dan selalu beririsan dengan apa pun.
    const teks = Array.from(hero.querySelectorAll('h1, p, a, button, nav span, nav a'))
      .filter((el) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && el.textContent.trim().length > 0
      })
      .map((el) => ({
        label: `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 22).replace(/\s+/g, ' ')}"`,
        r: el.getBoundingClientRect(),
      }))

    const out = []

    for (const [namaLapis, depth] of Object.entries(lapisan)) {
      const grup = svg.querySelector(`[data-parallax-depth="${depth}"]`)
      if (!grup) continue

      // PER BENTUK, bukan kotak grup.
      // Pita langit & awan sangat besar dikecualikan karena memang latar;
      // yang diuji adalah bentuk yang bisa terbaca sebagai OBJEK.
      const bentuk = Array.from(grup.querySelectorAll('rect')).filter((r) => {
        const w = Number(r.getAttribute('width'))
        const h = Number(r.getAttribute('height'))
        if (w >= 168) return false // pita >= 70% lebar kanvas = langit
        if (w > 60 && h > 40) return false // bidang latar sangat besar
        return true
      })

      for (const t of teks) {
        let luasTerbesar = 0
        for (const b of bentuk) {
          const rB = b.getBoundingClientRect()
          const kiri = Math.max(rB.left, t.r.left)
          const kanan = Math.min(rB.right, t.r.right)
          const atas = Math.max(rB.top, t.r.top)
          const bawah = Math.min(rB.bottom, t.r.bottom)
          const luas = Math.max(0, kanan - kiri) * Math.max(0, bawah - atas)
          if (luas > luasTerbesar) luasTerbesar = luas
        }
        if (luasTerbesar > 60) {
          out.push({ lapisan: namaLapis, teks: t.label, luas: Math.round(luasTerbesar) })
        }
      }
    }

    return out
  }, LAPISAN)

  hasilSemua.push({ nama, keluhan })
  await halaman.close()
}

await peramban.close()

for (const { nama, keluhan } of hasilSemua) {
  if (keluhan.length === 0) {
    console.log(`${nama.padEnd(15)} AMAN`)
    continue
  }
  console.log(`${nama.padEnd(15)} ${keluhan.length} tabrakan`)
  for (const k of keluhan) {
    console.log(`   ${k.lapisan.padEnd(13)} x ${k.teks.padEnd(30)} ${k.luas}px²`)
  }
}

const total = hasilSemua.reduce((n, h) => n + h.keluhan.length, 0)
console.log(`\n=> ${total === 0 ? 'TIDAK ADA TABRAKAN' : `MASIH ${total} TABRAKAN`}`)

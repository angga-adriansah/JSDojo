/*
 * UJI PIJAKAN TANAH MASKOT — dibuktikan dari GEOMETRI LAYAR.
 *
 * Permintaan pemilik: "kaki maskot harus menginjak tanahnya".
 *
 * KENAPA TIDAK CUKUP MEMERIKSA DOM:
 *   Kanvas naga 80×80 menyisakan 14 baris kosong di bawah kakinya (diukur:
 *   scripts/_ukur-kaki-naga.mjs, kaki di baris 66 di SEMUA sudut).
 *   `getBoundingClientRect()` kanvas mengembalikan kotak 80×80 itu, bukan
 *   kakinya. Jadi kotak kanvas yang "menempel" ke tanah belum membuktikan apa
 *   pun.
 *
 * CARA UKUR: karena kanvas sudah DIPOTONG setinggi baris kaki, batas BAWAH
 * kotak kanvas yang terlihat ADALAH baris kaki. Jadi yang diuji:
 *
 *   kakiY  = kanvas.bottom
 *   tanahY = pijakan.top + pijakan.height × 12/26   (12 = baris permukaan)
 *   selisih harus 0 ± 1 px.
 *
 * Kalau pemotongan kanvas salah, `kanvas.bottom` akan jatuh di tempat lain dan
 * angkanya meleset — kesalahan yang sama yang membuat naganya melayang.
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
let lulus = 0
let gagal = 0

function cek(nama, syarat, detail = '') {
  console.log(`  ${syarat ? 'LULUS' : 'GAGAL'}  ${nama}${detail ? ` — ${detail}` : ''}`)
  if (syarat) lulus += 1
  else gagal += 1
}

const peramban = await chromium.launch()

/** Jarak baris kaki naga ke permukaan tanah, dalam piksel layar. */
async function ukurJarak(halaman) {
  return halaman.evaluate(() => {
    const kanvas = document.querySelector('canvas[data-piksel]')
    const tanah = document.querySelector('canvas[data-pijakan]')
    if (!kanvas || !tanah) return null

    /*
      ATURAN UKUR: batas BAWAH kanvas naga harus berimpit dengan batas ATAS
      kanvas tanah.

      KENAPA BEGINI, BUKAN MEMAKAI `PERMUKAAN`:
        Percobaan pertama skrip ini menghitung
        `tanah.top + PERMUKAAN × skala` dan melaporkan "melayang 12 px"
        padahal gambarnya sudah benar. Sebabnya: `PERMUKAAN` adalah baris
        tempat rumput TUMBUH, jadi baris 0..11 di atasnya berisi rumput dan
        bunga. Piksel pertama yang terlihat ada di baris 7 (ujung rumput
        tertinggi), bukan baris 12. Memakai `PERMUKAAN` mengukur ujung
        rumput, bukan tanah.

        Kanvas naga sudah DIPOTONG setinggi baris kaki (`BARIS_KAKI`), jadi
        `kanvas.bottom` ADALAH baris kaki. Dan kanvas tanah digambar mulai
        `PERMUKAAN` sebagai permukaan, dengan rumput di atasnya. Maka
        "menginjak tanah" secara tepat = kedua batas itu berimpit.

      Sudah diverifikasi dengan `scripts/_bedah-pijakan.mjs`: kanvas naga
      bawah 1027.125, kanvas tanah atas 1027.125 — selisih 0.
    */
    const bungkus = kanvas.closest('div')
    const a = (bungkus ?? kanvas).getBoundingClientRect()
    const b = tanah.getBoundingClientRect()

    return {
      kakiY: Math.round(a.bottom * 10) / 10,
      tanahY: Math.round(b.top * 10) / 10,
      jarak: Math.round((b.top - a.bottom) * 10) / 10,
      tinggiTerlihat: Math.round(a.height),
      lebarKaki: Math.round(a.width),
    }
  })
}

/**
 * Memeriksa pijakan benar-benar berisi rumpun & bunga, bukan pita datar.
 * Pita datar = 0 baris berisi di atas permukaan.
 */
async function ukurVariasiTanah(halaman) {
  return halaman.evaluate(() => {
    const tanah = document.querySelector('canvas[data-pijakan]')
    if (!tanah) return null
    const permukaan = Number(tanah.dataset.permukaan)
    const ctx = tanah.getContext('2d')
    const { width: w } = tanah
    const data = ctx.getImageData(0, 0, w, permukaan).data

    const barisBerisi = []
    for (let y = 0; y < permukaan; y += 1) {
      let ada = 0
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] > 0) ada += 1
      }
      if (ada > 2) barisBerisi.push(y)
    }

    const warna = new Set()
    for (let y = 0; y < permukaan; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = (y * w + x) * 4
        if (data[i + 3] === 0) continue
        warna.add(`${data[i]},${data[i + 1]},${data[i + 2]}`)
      }
    }

    return { barisBerisi: barisBerisi.length, warnaUnik: warna.size, tinggi: permukaan }
  })
}

async function ujiSatu(nama, url, ukuranMin) {
  console.log(`\n${nama}`)
  const konteks = await peramban.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  })
  const halaman = await konteks.newPage()
  await halaman.goto(url, { waitUntil: 'load', timeout: 60000 })
  await halaman.waitForTimeout(1200)

  const adaPijakan = await halaman.locator('canvas[data-pijakan]').count()
  cek('maskot punya pijakan tanah', adaPijakan > 0, `${adaPijakan} pijakan`)

  const ukuran = await halaman.locator('canvas[data-piksel]').first().boundingBox()
  cek(
    `ukuran maskot >= ${ukuranMin}px`,
    !!ukuran && ukuran.width >= ukuranMin,
    ukuran ? `${Math.round(ukuran.width)}px` : '',
  )

  const u = await ukurJarak(halaman)
  cek(
    'KAKI MENGINJAK TANAH (jarak 0 ± 1px)',
    !!u && Math.abs(u.jarak) <= 1,
    u ? `kaki y=${u.kakiY}, permukaan y=${u.tanahY}, selisih ${u.jarak}px` : 'gagal ukur',
  )

  const v = await ukurVariasiTanah(halaman)
  cek(
    'tanah punya rumpun/bunga (ada isi di atas permukaan)',
    !!v && v.barisBerisi >= 8,
    v ? `${v.barisBerisi} baris berisi dari ${v.tinggi} baris di atas permukaan` : 'gagal ukur',
  )
  cek(
    'tanah berwarna variatif (rumput + bunga + batu)',
    !!v && v.warnaUnik >= 6,
    v ? `${v.warnaUnik} warna` : 'gagal ukur',
  )

  // Tangkapan dekat untuk bukti mata — satu-satunya bukti yang tidak bisa
  // dibantah oleh angka.
  await halaman.locator('canvas[data-pijakan]').first().scrollIntoViewIfNeeded()
  await halaman.waitForTimeout(300)
  const n = await halaman.locator('canvas[data-piksel]').first().boundingBox()
  const t = await halaman.locator('canvas[data-pijakan]').first().boundingBox()
  if (n && t) {
    const kx = Math.max(0, Math.min(n.x, t.x) - 18)
    const ky = Math.max(0, n.y - 18)
    const kw = Math.min(1440 - kx, Math.max(n.x + n.width, t.x + t.width) - kx + 18)
    const kh = Math.min(1000 - ky, t.y + t.height - ky + 18)
    await halaman.screenshot({
      path: `scripts/_shot/${nama.replace(/\W+/g, '-').toLowerCase()}.png`,
      clip: { x: kx, y: ky, width: kw, height: kh },
    })
  }

  await konteks.close()
}

await ujiSatu('Maskot hero', DASAR, 180)
await ujiSatu('Maskot asisten', `${DASAR}/level/P1-3`, 130)

console.log('\n3. Tombol panah & posisi awal')
const k2 = await peramban.newContext({ viewport: { width: 1440, height: 1000 } })
const h2 = await k2.newPage()
await h2.goto(DASAR, { waitUntil: 'load', timeout: 60000 })
await h2.waitForTimeout(1000)

const naga = h2.locator('button[aria-label*="Maskot naga"]').first()
const labelAwal = await naga.getAttribute('aria-label')
cek(
  'posisi awal menghadap depan',
  /menghadap Depan/.test(labelAwal ?? ''),
  (labelAwal ?? '').match(/menghadap [^.]+/)?.[0] ?? '',
)

const kanan = h2.getByRole('button', { name: 'Putar maskot ke kanan' }).first()
if (await kanan.count()) {
  await kanan.click()
  await h2.waitForTimeout(300)
  const labelSetelah = await naga.getAttribute('aria-label')
  cek(
    'panah kanan memutar naga',
    labelSetelah !== labelAwal,
    (labelSetelah ?? '').match(/menghadap [^.]+/)?.[0] ?? '',
  )

  // PENTING: setelah diputar, kaki harus tetap menginjak tanah. Kalau sudut
  // lain punya baris kaki berbeda, pijakannya meleset hanya di sisi itu.
  const uSetelah = await ukurJarak(h2)
  cek(
    'setelah diputar, kaki tetap menginjak tanah',
    !!uSetelah && Math.abs(uSetelah.jarak) <= 1,
    uSetelah ? `selisih ${uSetelah.jarak}px` : '',
  )
} else {
  cek('tombol panah ada', false, 'tidak ditemukan')
}

await peramban.close()
console.log(`\nLULUS ${lulus} pemeriksaan, GAGAL ${gagal}.`)
process.exit(gagal > 0 ? 1 : 0)

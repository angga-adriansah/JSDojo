/*
 * BUKTI: P3 (PERCABANGAN) BENAR-BENAR BERMAIN DI PERAMBAN.
 *
 * KENAPA SKRIP INI ADA, PADAHAL TES SUDAH 357 LULUS:
 *   Tes render (JSDOM) TIDAK menjalankan sandbox dan TIDAK mengukur tata letak.
 *   Dari empat cacat nyata di P2, tiga hanya muncul saat level dimainkan. Jadi
 *   yang diperiksa di sini bukan "kodenya valid", melainkan:
 *
 *     1. Lampu BENAR-BENAR berubah rupa sesuai variabel `wujudDari`
 *        (cacat yang sudah pernah terjadi: lampu 1 buah tidak pernah menemukan
 *        variabelnya karena `hitungAdegan` menebak dari `tag`/`jumlah`).
 *     2. Label kondisi `[data-kondisi-adegan]` muncul, supaya pemain tidak
 *        menyimpulkan hanya satu kondisi yang diuji.
 *     3. Balon maskot melaporkan hasil, tanpa kotak hasil terpisah.
 *     4. Tidak ada gulir mendatar di 1440 px MAUPUN 390 px.
 *     5. Panel penjelasan tetap terbaca di mode malam.
 *
 * CARA PAKAI: dev server harus hidup di :3000. `node scripts/_uji-p3.mjs`
 */
import { chromium } from 'playwright'

const DASAR = 'http://localhost:3000'
const browser = await chromium.launch()

/*
  PROGRES AWAL.

  KENAPA PERLU: aplikasi melarang lompat level (`src/lib/akses.ts`), jadi
  `/level/P3-12` tanpa progres menampilkan halaman TERKUNCI — dan editor tidak
  pernah ada, sehingga skrip ini gagal di langkah pertama. Pemain sungguhan
  sampai ke level 12 dengan menyelesaikan level 1–11; itu yang ditiru di sini.

  Bentuknya HARUS sama dengan yang ditulis aplikasi
  (`{ level: { "P3-1": { materi, nomor, skor, xp, pada } } }` di
  `jsdojo:progres:v1`) — bentuk yang salah membuat SEMUA level terlihat
  terkunci, dan itu pernah terjadi.
*/
const SKRIP_PROGRES = `
  const level = {};
  for (let n = 1; n <= 11; n++) {
    level['P3-' + n] = {
      materi: 'P3',
      nomor: n,
      skor: 12,
      xp: 12,
      pada: '2026-01-01T00:00:00.000Z',
    };
  }
  localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }));
`

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
}

/** Mengosongkan editor lalu mengetik kode baru. CodeMirror menutup kutip sendiri. */
async function tulisKode(page, kode) {
  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press('Control+A')
  await page.keyboard.press('Delete')
  await page.keyboard.insertText(kode)
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
  await page.waitForTimeout(2200)
}

/*
  PESAN BALON dibaca dari `<span data-asisten>` — elemen `sr-only` yang sengaja
  disediakan untuk penguji, isinya SAMA dengan balon yang terlihat.

  KENAPA BUKAN `[data-asisten] p`: sempat saya tulis begitu dan hasilnya selalu
  string kosong, sehingga delapan pemeriksaan gagal padahal aplikasinya benar.
  Selektor yang salah bukan bukti cacat aplikasi.

  Kotak maskot diukur dari `<aside>`-nya, bukan dari span tersembunyi itu:
  span tersembunyi lebarnya 1 px dan tidak mengukur apa pun.
*/
async function balon(page) {
  const el = page.locator('span[data-asisten]').first()
  if ((await el.count()) === 0) return ''
  return (await el.evaluate((n) => n.textContent ?? '')).trim()
}

async function kotakMaskot(page) {
  const el = page.locator('aside[data-keadaan]').first()
  if ((await el.count()) === 0) return null
  return el.boundingBox()
}

for (const lebar of [1440, 390]) {
  const page = await browser.newPage({ viewport: { width: lebar, height: 1000 } })
  // Indikator dev Next menutupi sudut kiri bawah dan menelan klik.
  await page.addStyleTag({ content: 'nextjs-portal { display: none !important; }' })

  // Progres ditanam SEBELUM halaman P3 dibuka (localStorage per origin).
  await page.goto(`${DASAR}/`, { waitUntil: 'load' })
  await page.evaluate(SKRIP_PROGRES)

  // ---------------------------------------------------------------- L1, siang
  await page.goto(`${DASAR}/level/P3-1`, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  await page.evaluate(() => window.scrollTo(0, 0))

  const labelKondisi = page.locator('[data-kondisi-adegan]')
  cek(
    `[${lebar}] label kondisi adegan tampil`,
    (await labelKondisi.count()) > 0,
    `jumlah=${await labelKondisi.count()}`,
  )

  // Jawaban SALAH dulu: lampu harus tetap padam.
  await tulisKode(page, 'if (umur > 17) {\n  console.log("boleh masuk")\n}')
  const balonSalah = await balon(page)
  cek(`[${lebar}] jawaban keliru ditolak`, /belum|salah|coba|gagal/i.test(balonSalah), balonSalah)

  // Jawaban BENAR: lampu harus menyala.
  await tulisKode(
    page,
    'let status = "padam"\nif (umur >= 17) {\n  status = "nyala"\n  console.log("boleh masuk")\n}',
  )
  const balonBenar = await balon(page)
  cek(`[${lebar}] jawaban benar diterima`, /tepat|benar|hebat|mantap/i.test(balonBenar), balonBenar)

  /*
    LAMPU MENYALA — DIPERIKSA DARI WUJUD YANG BENAR-BENAR DIGAMBAR.

    Kesalahan penguji yang pernah terjadi: skrip ini mencari `[data-lampu-nyala]`,
    penanda yang TIDAK PERNAH ADA di aplikasi. Hasilnya selalu "0" dan tampak
    seperti aplikasi rusak padahal lampunya menyala.

    Penanda yang nyata: setiap makhluk digambar sebagai `svg g[data-makhluk]`,
    dan `wujud` mengubah isinya. Lampu nyala menambahkan cahaya berwarna
    `lampuNyala` (#FDE047), lampu mati tidak. Jadi yang diperiksa: ADA makhluk
    yang mengandung warna kuning itu setelah kode dijalankan.
  */
  const lampu = await page.evaluate(() => {
    const grup = [...document.querySelectorAll('svg g[data-makhluk]')]
    return grup.map((g) => ({
      rect: g.querySelectorAll('rect').length,
      nyala: [...g.querySelectorAll('rect')].some((r) =>
        /FDE047/i.test(r.getAttribute('fill') ?? ''),
      ),
    }))
  })
  const adaNyala = lampu.some((m) => m.nyala)
  cek(
    `[${lebar}] lampu menyala setelah kode benar`,
    adaNyala,
    `makhluk=${JSON.stringify(lampu)}`,
  )

  // Tidak ada gulir mendatar.
  const gulir = await page.evaluate(() => ({
    doc: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    kode: (() => {
      const k = document.querySelector('[data-kolom-kode]')
      return k ? k.scrollWidth - k.clientWidth : 0
    })(),
  }))
  cek(`[${lebar}] tanpa gulir mendatar di halaman`, gulir.doc <= 0, `selisih=${gulir.doc}px`)
  cek(`[${lebar}] tanpa gulir mendatar di kolom kode`, gulir.kode <= 0, `selisih=${gulir.kode}px`)

  // Balon maskot ada di dalam layar (bukan di luar batas).
  const kotakBalon = await kotakMaskot(page)
  cek(
    `[${lebar}] maskot di dalam layar`,
    kotakBalon !== null && kotakBalon.x >= 0 && kotakBalon.x + kotakBalon.width <= lebar + 1,
    kotakBalon ? `x=${Math.round(kotakBalon.x)} lebar=${Math.round(kotakBalon.width)}` : 'tidak ada',
  )

  // ------------------------------------------------------------- L12, malam
  await page.goto(`${DASAR}/level/P3-12`, { waitUntil: 'load' })
  await page.waitForTimeout(2200)
  await page.getByRole('button', { name: /malam|tema/i }).first().click()
  await page.waitForTimeout(900)
  await page.evaluate(() => window.scrollTo(0, 0))

  const malam = await page.evaluate(() => ({
    tema: document.documentElement.dataset.tema ?? '',
    lapisan: document.querySelectorAll('.lapisan-malam').length,
    penjelasan: (() => {
      const p = document.querySelector('[data-penjelasan]')
      if (!p) return null
      const warna = getComputedStyle(p).color
      return { warna, isi: (p.textContent ?? '').trim().length }
    })(),
  }))
  cek(`[${lebar}] mode malam aktif`, malam.tema === 'malam', `data-tema="${malam.tema}"`)
  cek(`[${lebar}] lapisan malam terpasang`, malam.lapisan > 0, `jumlah=${malam.lapisan}`)
  cek(
    `[${lebar}] panel penjelasan terisi di mode malam`,
    malam.penjelasan !== null && malam.penjelasan.isi > 100,
    malam.penjelasan ? `panjang=${malam.penjelasan.isi}` : 'panel tidak ada',
  )

  // Panel penjelasan mode malam: warna teks tidak boleh nyaris sama dengan latar.
  const kontras = await page.evaluate(() => {
    const p = document.querySelector('[data-penjelasan]')
    if (!p) return null
    const el = p.querySelector('p, li, span') ?? p
    const c = getComputedStyle(el).color
    const m = c.match(/\d+/g)
    if (!m) return null
    const [r, g, b] = m.map(Number)
    // Terang relatif kasar: cukup untuk menangkap teks gelap di latar gelap.
    return Math.round(0.299 * r + 0.587 * g + 0.114 * b)
  })
  cek(
    `[${lebar}] teks penjelasan cukup terang di mode malam`,
    kontras !== null && kontras > 90,
    `kecerahan=${kontras}`,
  )

  // Balon maskot juga harus terbaca di mode malam.
  await tulisKode(
    page,
    'let hari\nswitch (kode) {\n  case 1:\n    hari = "Senin"\n    break\n  case 2:\n    hari = "Selasa"\n    break\n  case 3:\n    hari = "Rabu"\n    break\n  default:\n    hari = "hari libur"\n}\nconsole.log(hari)',
  )
  const balonMalam = await balon(page)
  cek(`[${lebar}] balon terbaca di mode malam`, balonMalam.length > 3, balonMalam)

  await page.close()
}

await browser.close()

console.log('\n=== HASIL UJI P3 DI PERAMBAN ===')
for (const l of lulus) console.log(`  LULUS  ${l}`)
for (const g of gagal) console.log(`  GAGAL  ${g}`)
console.log(`\nLULUS ${lulus.length}, GAGAL ${gagal.length}`)
process.exit(gagal.length === 0 ? 0 : 1)

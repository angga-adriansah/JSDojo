// UJI EDITOR: apakah kode awal level benar-benar MUNCUL di editor?
//
// KENAPA TES INI ADA:
//   Tangkapan layar halaman level menampilkan kotak editor yang tampak kosong.
//   Dua penyebab berbeda terlihat identik di gambar:
//     (a) tema gelap di atas latar gelap  -> kode ada tapi tak terbaca
//     (b) `kodeAwal` memang kosong        -> tidak ada yang perlu ditampilkan
//   Tes ini memisahkan keduanya dengan membaca ISI DOM, bukan warna.
//
//   Selain itu, tes ini mengunci bug yang nyata: efek pemasangan CodeMirror
//   berjalan sekali dan menangkap `nilai` dari render pertama. Kalau nilai itu
//   kosong, editor tidak pernah terisi.
import { chromium } from 'playwright'

const BASE = 'http://localhost:3000'
const hasil = []
const catat = (nama, ok, ket) => hasil.push({ nama, ok, ket })

const peramban = await chromium.launch()
const halaman = await peramban.newPage({ viewport: { width: 1280, height: 1100 } })

const galat = []
halaman.on('pageerror', (e) => galat.push(e.message))

/** Membaca teks yang benar-benar ada di dalam editor. */
async function isiEditor() {
  await halaman.locator('.cm-content, textarea#kode-pemain').first().waitFor({ state: 'visible', timeout: 20000 })
  await halaman.waitForTimeout(600)
  if ((await halaman.locator('textarea#kode-pemain').count()) > 0) {
    return halaman.locator('textarea#kode-pemain').inputValue()
  }
  return halaman.locator('.cm-content').first().innerText()
}

// ---------------------------------------------------------------------------
// 1. Level dengan kode awal berisi: kodenya HARUS muncul
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-1`, { waitUntil: 'load', timeout: 60000 })
const isi1 = await isiEditor()
catat('P1-1 kode awal tampil', isi1.includes('console.log('), JSON.stringify(isi1.slice(0, 80)))

// ---------------------------------------------------------------------------
// 2. Level yang memang kosong: editor boleh kosong — TAPI warna teksnya harus
//    gelap di atas latar terang (kalau tidak, kode pemain tak akan terbaca
//    begitu ia mengetik).
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.locator('.cm-content').first().waitFor({ state: 'visible', timeout: 20000 })
await halaman.waitForTimeout(600)

const rupa = await halaman
  .locator('.cm-line')
  .first()
  .evaluate((el) => {
    const gaya = getComputedStyle(el)
    const editor = el.closest('.cm-editor')
    return {
      warnaTeks: gaya.color,
      latarEditor: editor ? getComputedStyle(editor).backgroundColor : 'tidak ada',
      tinggi: el.closest('.cm-editor')?.getBoundingClientRect().height ?? 0,
    }
  })
  .catch(() => null)

catat('P1-3 editor punya tinggi wajar', Boolean(rupa && rupa.tinggi > 40), `tinggi=${rupa?.tinggi}`)

// Kontras: warna teks harus JAUH lebih gelap daripada latar editor.
if (rupa) {
  const angka = (w) => (w.match(/\d+/g) ?? []).slice(0, 3).map(Number)
  const [r, g, b] = angka(rupa.warnaTeks)
  const [rl, gl, bl] = angka(rupa.latarEditor)
  const terang = (r + g + b) / 3
  const terangLatar = (rl + gl + bl) / 3
  catat(
    'teks editor kontras terhadap latarnya',
    terangLatar - terang > 100,
    `teks=${rupa.warnaTeks} latar=${rupa.latarEditor}`,
  )
}

// ---------------------------------------------------------------------------
// 3. Kode yang DIKETIK pemain terlihat di editor (bukan hanya di state React)
// ---------------------------------------------------------------------------
await halaman.locator('.cm-content').first().click()
await halaman.keyboard.insertText('let umur = 17')
const isi3 = await isiEditor()
catat('kode ketikan muncul di editor', isi3.includes('let umur = 17'), JSON.stringify(isi3.slice(0, 80)))

// ---------------------------------------------------------------------------
// 4. Tombol "Buka petunjuk" benar-benar membuka petunjuk, satu per satu
// ---------------------------------------------------------------------------
await halaman.goto(`${BASE}/level/P1-3`, { waitUntil: 'load', timeout: 60000 })
await halaman.getByRole('button', { name: /Buka petunjuk 1/i }).waitFor({ state: 'visible', timeout: 20000 })

const sebelum = await halaman.getByText(/Petunjuk 1:/).count()
await halaman.getByRole('button', { name: /Buka petunjuk 1/i }).click()
await halaman.waitForTimeout(300)
const sesudah = await halaman.getByText(/Petunjuk 1:/).count()
catat('petunjuk 1 terbuka setelah ditekan', sebelum === 0 && sesudah > 0, `${sebelum} -> ${sesudah}`)

const tombol2 = await halaman.getByRole('button', { name: /Buka petunjuk 2/i }).count()
catat('petunjuk 2 baru bisa dibuka setelah petunjuk 1', tombol2 === 1, `${tombol2} tombol`)

await peramban.close()

// ---------------------------------------------------------------------------
console.log('')
console.log('=== UJI EDITOR & PETUNJUK ===')
let gagal = 0
for (const h of hasil) {
  console.log(`  ${h.ok ? 'OK   ' : 'GAGAL'} ${h.nama}${h.ket ? `  -> ${h.ket}` : ''}`)
  if (!h.ok) gagal += 1
}
if (galat.length) console.log('galat halaman:', galat.slice(0, 4).join(' | '))
console.log('')
console.log(gagal === 0 ? `=> LULUS: ${hasil.length} pemeriksaan` : `=> GAGAL: ${gagal} dari ${hasil.length}`)
process.exit(gagal === 0 && galat.length === 0 ? 0 : 1)

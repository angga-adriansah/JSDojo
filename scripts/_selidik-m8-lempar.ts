/*
 * SELIDIK KEEMPAT — MENGAPA SATU GALAT MEMBUAT SEMUA VARIABEL HILANG.
 *
 * Skrip ketiga menunjukkan `total` DIAMBIL bila kodenya hanya `let`.
 * Selisihnya hanya baris `document.querySelector(...)`, yang di jalur `vm`
 * MELEMPAR (`document is not defined`), karena jalur `vm` memang tidak punya
 * DOM — DOM dijalankan terpisah di jsdom.
 *
 * Yang perlu dibuktikan: ketika kode pemain MELEMPAR, apakah `pengambil` masih
 * berjalan? Konstruksi di jalankan-uji.ts adalah
 *
 *     globalThis.__selesai = (async function () {
 *       <kode pemain>
 *       <pengambil>
 *     })().then(ok, err)
 *
 * Jadi bila kode pemain melempar, `pengambil` TIDAK pernah dijalankan, dan
 * `__kumpul` tetap kosong. Kode yang mengubah DOM lalu memeriksa variabel akan
 * SELALU melaporkan "variabel tidak ditemukan" — pesan yang menunjuk ke tempat
 * yang salah sama sekali.
 *
 * Skrip ini mengukur keduanya: sebelum dan sesudah pengambil dibuat
 * `try/finally`.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-lempar.ts
 */
import vm from 'node:vm'

type Hasil = { kumpul: Record<string, unknown>; galat: string | null }

function jalankan(kode: string, denganFinally: boolean): Hasil {
  const konteks = vm.createContext({})
  const badan = denganFinally
    ? `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
  try {
${kode}
  } finally {
    try { globalThis.__kumpul.total = typeof total === 'undefined' ? null : total } catch (e) {}
  }
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) })`
    : `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
${kode}
  try { globalThis.__kumpul.total = typeof total === 'undefined' ? null : total } catch (e) {}
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) })`

  vm.runInContext(badan, konteks)
  const c = konteks as Record<string, unknown> & { __kumpul: Record<string, unknown> }
  return { kumpul: c.__kumpul, galat: null }
}

async function main() {
  const KODE_GALAT = `let total = 41500
document.querySelector("#total").textContent = String(total)`
  const KODE_OK = `let total = 41500`

  console.log('== kode TANPA galat ==')
  console.log('  sebelum finally →', JSON.stringify(jalankan(KODE_OK, false).kumpul))
  console.log('  sesudah finally →', JSON.stringify(jalankan(KODE_OK, true).kumpul))

  console.log('')
  console.log('== kode yang MELEMPAR karena document tidak ada di jalur vm ==')
  console.log('  sebelum finally →', JSON.stringify(jalankan(KODE_GALAT, false).kumpul))
  console.log('  sesudah finally →', JSON.stringify(jalankan(KODE_GALAT, true).kumpul))

  console.log('')
  console.log('artinya: bila angka kedua di blok terakhir BUKAN {"total":41500},')
  console.log('maka pemain yang mengubah DOM lalu memeriksa variabel SELALU disalahkan.')
}

main()

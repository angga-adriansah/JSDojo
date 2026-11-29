/*
 * SELIDIK KETIGA — MENGAPA SATU BARIS `document.querySelector` MENGHAPUS VARIABEL.
 *
 * Bukti terukur (scripts/_selidik-m8-kumpul.ts):
 *
 *     let total = ...reduce(...)                                  → LULUS
 *     let total = ...reduce(...)                                  → GAGAL
 *     document.querySelector("#total").textContent = String(total)
 *
 * Hipotesis: `pengambil` di jalankan-uji.ts menolak nama yang
 * `typeof globalThis[nama] !== 'undefined'` (untuk menolak `nama = "Budi"`
 * tanpa `let`). Tetapi di sandbox Node, `document` DISUNTIKKAN sebagai properti
 * global — jadi `globalThis.document` terdefinisi walaupun pemain tidak pernah
 * menyentuhnya.
 *
 * KENAPA INI PENTING LEBIH DARI SEGALANYA: aturan itu memeriksa SATU nama
 * dengan `globalThis[nama]`. Untuk satu level, satu nama variabel pemain yang
 * kebetulan bernama sama dengan variabel suntikan (`document`, `window`,
 * `console`, atau nama apa pun di `dengan`) hilang tanpa galat. Tidak ada pesan
 * yang menyebut sebabnya.
 *
 * Skrip ini mengukur langsung di dalam konteks `vm` yang sama, tanpa menebak.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-global.ts
 */
import vm from 'node:vm'

function cek(kode: string, nama: string) {
  const konteks = vm.createContext({})
  // Meniru suntingan sandbox: `document` ADA di global, walau hanya tiruan.
  vm.runInContext('globalThis.document = { palsu: true }', konteks)
  vm.runInContext('globalThis.console = { log: function () {} }', konteks)

  const program = `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
${kode}
try {
  if (typeof globalThis[${JSON.stringify(nama)}] !== 'undefined') {
    // dianggap "menempel di global" -> TIDAK diambil
  } else {
    const __nilai = ${nama}
    globalThis.__kumpul[${JSON.stringify(nama)}] = __nilai === undefined ? null : __nilai
  }
} catch (e) {
}
})()`
  vm.runInContext(program, konteks)
  return konteks as { __kumpul?: Record<string, unknown> }
}

async function main() {
  console.log('== apakah `document` terlihat sebagai properti global? ==')
  const k1 = cek('let total = 41500\n', 'total')
  await new Promise((r) => setTimeout(r, 10))
  console.log('  total                       →', JSON.stringify(k1.__kumpul))

  const k2 = cek(
    'let total = 41500\ndocument.querySelector("#total").textContent = String(total)\n',
    'total',
  )
  await new Promise((r) => setTimeout(r, 10))
  console.log('  total + document.querySelector →', JSON.stringify(k2.__kumpul))

  console.log('')
  console.log('== nama variabel pemain yang kebetulan sama dengan variabel suntikan ==')
  const k3 = cek('let document = "punyaku"\n', 'document')
  console.log('  let document = "punyaku"     →', JSON.stringify(k3.__kumpul))

  const k4 = cek('let console = "punyaku"\n', 'console')
  console.log('  let console = "punyaku"      →', JSON.stringify(k4.__kumpul))

  console.log('')
  console.log('== pembanding: nama yang TIDAK ada di global ==')
  const k5 = cek('let total = 41500\n', 'total')
  console.log('  total                       →', JSON.stringify(k5.__kumpul))
  const k6 = cek('total = 41500\n', 'total')
  console.log('  total = 41500 (tanpa let)   →', JSON.stringify(k6.__kumpul), '← HARUS kosong')
}

main()

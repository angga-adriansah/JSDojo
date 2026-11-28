/**
 * Skrip Web Worker sandbox, sebagai STRING.
 *
 * KENAPA BERUPA STRING DI DALAM MODUL TS, BUKAN BERKAS .js YANG DIIMPOR:
 *   Percobaan pertama memakai `import workerMentah from './worker.js?raw'`.
 *   `tsc` dan Vitest menerimanya, tetapi `next build` GAGAL saat prerender:
 *
 *       ReferenceError: self is not defined
 *       at module evaluation (src/lib/sandbox/worker.js?raw:21:1)
 *
 *   Artinya Next TIDAK mengubah `?raw` menjadi string — berkasnya tetap
 *   dievaluasi sebagai modul, dan `self` (API Web Worker) tidak ada di Node.
 *   Karena itu isinya sekarang disimpan sebagai template literal: tidak ada
 *   pemuat modul yang bisa "membantu" dengan mengeksekusinya.
 *
 *   Sumber asli juga disimpan di `worker-sumber.txt` supaya bisa dibaca mata
 *   dan dijalankan apa adanya di peramban saat menelusuri masalah.
 *
 * ATURAN PENULISAN (mahal kalau dilanggar):
 *   - Jangan memakai backtick di dalam skrip ini; ia akan menutup template.
 *   - Jangan memakai `${` di dalam skrip ini; ia akan ditafsirkan sebagai
 *     interpolasi.
 *   - Escape seperti `\n` di sini adalah `\\n` supaya sampai ke peramban
 *     sebagai `\n` yang akan ditafsirkan saat runtime.
 *
 * BATAS KEAMANAN: skrip ini berjalan di dalam Web Worker di dalam iframe
 * berorigin opaque. Ia tidak bisa menyentuh halaman induk.
 */

export const SKRIP_WORKER: string = `
self.onmessage = function (e) {
  var kode = e.data.kode
  var namaAmbil = e.data.namaAmbil || []
  var log = []
  var nilai = {}

  function keTeks(v) {
    if (typeof v === 'string') return v
    if (v === null) return 'null'
    if (v === undefined) return 'undefined'
    if (typeof v === 'number' || typeof v === 'boolean') return String(v)
    try {
      return JSON.stringify(v)
    } catch (err) {
      return String(v)
    }
  }

  // console.log diganti: menampung, bukan mencetak. Beberapa argumen digabung
  // dengan spasi, sama seperti console.log asli.
  var consolePalsu = {
    log: function () {
      var bagian = []
      for (var i = 0; i < arguments.length; i += 1) bagian.push(keTeks(arguments[i]))
      log.push(bagian.join(' '))
    },
    error: function () {
      consolePalsu.log.apply(null, arguments)
    },
    warn: function () {},
    info: function () {},
    table: function () {},
    debug: function () {},
  }

  // Satu-satunya jalan keluar dari kode pemain: hasil sebagai data.
  function selesai(galat) {
    self.postMessage({ log: log, nilai: nilai, galat: galat || null, html: null })
  }

  // Kode pemain DAN pengambilan variabel dijalankan dalam SATU fungsi.
  //
  // KENAPA: percobaan pertama memakai new Function('return x') terpisah untuk
  // mengambil nilai. Itu SELALU gagal (terukur: nilai x = null padahal x = 5),
  // karena let/const tingkat atas hidup di lingkup fungsi pemain.
  //
  // KENAPA async: kode pemain boleh memakai await (materi M6). Tanpa async,
  // console.log sesudah await hilang — terukur sebagai log kosong.
  var pengambil = ''
  for (var k = 0; k < namaAmbil.length; k += 1) {
    var nm = namaAmbil[k]
    pengambil +=
      'try { if (typeof ' +
      nm +
      ' !== \\u0022undefined\\u0022) { __kumpul[' +
      JSON.stringify(nm) +
      '] = JSON.parse(JSON.stringify(' +
      nm +
      ')) } } catch (e) {}\\n'
  }

  var program =
    'var __kumpul = {};\\n' +
    'return (async function () {\\n' +
    kode +
    '\\n' +
    pengambil +
    '\\nreturn __kumpul\\n' +
    '})()\\n'

  var keluaran
  try {
    var fn = new Function('console', program)
    keluaran = fn(consolePalsu)
  } catch (err) {
    selesai(err && err.message ? err.message : String(err))
    return
  }

  // keluaran SELALU janji (fungsinya async). Balasan dikirim setelah janji
  // selesai, sehingga seluruh console.log ikut terkirim.
  if (keluaran && typeof keluaran.then === 'function') {
    keluaran.then(
      function (kumpul) {
        nilai = kumpul || {}
        selesai(null)
      },
      function (err) {
        selesai(err && err.message ? err.message : String(err))
      },
    )
    return
  }

  nilai = keluaran || {}
  selesai(null)
}
`

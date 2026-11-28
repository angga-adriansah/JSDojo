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
 *   - Escape seperti `\n` di sini adalah `"
"` supaya sampai ke peramban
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
  /*
    PEMISAH BARIS SEBAGAI NILAI, BUKAN SEBAGAI ESCAPE.

    Berkas ini adalah TEMPLATE LITERAL yang dikirim sebagai TEKS ke peramban.
    Dulu baris baru ditulis dengan escape di dalam string, dan itu bekerja —
    sampai escape bersarang membuat pekerjaannya rapuh: satu penggantian teks
    yang salah mengubah escape itu menjadi tanda kutip + baris baru + tanda
    kutip, dan skrip yang sampai ke peramban jadi RUSAK sebagai teks.

    Gejalanya menipu: bukan galat TypeScript, melainkan
    "Unexpected identifier 'undefined'" saat kode pemain dijalankan, karena
    variabel pemisah tidak pernah terdefinisi.

    Sekarang tidak ada escape sama sekali: baris baru diambil dari
    String.fromCharCode(10). NL WAJIB dideklarasikan SEBELUM pemakaian
    pertamanya, dan pemakaian pertamanya ada di blok pengambil di bawah.
  */
  var NL = String.fromCharCode(10)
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

  // NILAI SUNTIKAN — dipakai pemeriksa jalan (materi percabangan).
  //
  // Kode pemain dijalankan di dalam fungsi, jadi variabel suntikan harus
  // menjadi PARAMETER fungsi itu, bukan var di luar. Kalau pemain menulis
  // let umur = 20 sendiri, ia akan menutupi parameter dan kedua jalan jadi
  // sama — karena itu ditolak dengan pesan jelas di bawah.
  var dengan = e.data.dengan || {}
  var namaDengan = Object.keys(dengan)
  for (var d = 0; d < namaDengan.length; d += 1) {
    var polaDeklarasi = new RegExp('\\\\b(?:let|const|var)\\\\s+' + namaDengan[d] + '\\\\b')
    if (polaDeklarasi.test(kode)) {
      selesai(
        'Variabel ' + namaDengan[d] + ' sudah disiapkan soal dengan nilai awal. ' +
          'Jangan menulis let/const/var untuk variabel itu, langsung pakai namanya.',
      )
      return
    }
  }

  var namaParam = namaDengan.length > 0 ? namaDengan.join(', ') : ''
  var nilaiParam = namaDengan.length > 0 ? namaDengan.map(function (n) { return dengan[n] }) : []

  /*
    NILAI SUNTIKAN DITERUSKAN SEBAGAI ARGUMEN FUNGSI DALAM — BUKAN KE fn.

    CACAT YANG PERNAH TERJADI (dan hanya terlihat di peramban):
      Dulu fn dibuat dengan new Function('console', program) — jadi fn HANYA
      punya satu parameter, yaitu console. Lalu nilainya dikirim lewat

        fn.apply(null, [consolePalsu].concat(nilaiParam))

      Argumen pertama masuk ke console (benar), tetapi nilaiParam menjadi
      argumen KEDUA dan seterusnya — dan fn tidak punya parameter untuk
      menampungnya. Karena fn juga tidak meneruskannya ke
      async function (umur) (fungsi itu dipanggil dengan () kosong), nilai
      suntikan HILANG tanpa galat apa pun.

      Akibatnya umur selalu undefined, if (umur >= 17) selalu false,
      console.log di dalam cabang tidak pernah tercetak, dan pemeriksa
      menyatakan jawaban BENAR sebagai salah. Seluruh 357 tes lulus karena
      jalur tes memakai jalankan-uji.ts (Node), yang menyuntik dengan let
      di awal kode — bukan jalur ini.

    PERBAIKANNYA: nilai dikirim ke fungsi yang MEMANG berparameter, yaitu
    async function (namaParam). Dibuat lewat
    new Function('console', '__nilai', program) dan dipanggil dengan __nilai
    berisi deret nilainya, lalu di dalam program fungsi itu dipanggil dengan
    ...__nilai.
  */
  var panggil = e.data.panggil || null
  var pemanggil = ''
  if (panggil && panggil.fungsi) {
    var daftarBahan = (panggil.argumen || []).map(function (a) {
      return JSON.stringify(a)
    })
    /*
      Baris baru disusun dengan NL, BUKAN escape di dalam literal.
      Escape bersarang di berkas ini pernah ditulis ulang menjadi baris baru
      SUNGGUHAN di dalam tanda kutip. Itu galat sintaks JavaScript, tetapi
      pemeriksa tipe tidak melihatnya karena berkas ini template literal yang
      dikirim sebagai TEKS. Gejala di peramban: Unexpected identifier undefined.
    */
    pemanggil =
      'try {' + NL +
      "  if (typeof " + panggil.fungsi + " === 'function') {" + NL +
      '    var __kembali = await ' + panggil.fungsi + '(' + daftarBahan.join(', ') + ')' + NL +
      '    __kumpul.__hasil = __kembali === undefined ? null : JSON.parse(JSON.stringify(__kembali))' + NL +
      '  } else {' + NL +
      "    __kumpul.__hasil = '__bukan_fungsi__'" + NL +
      '  }' + NL +
      '} catch (e) {' + NL +
      '  __kumpul.__galat_panggil = e && e.message ? e.message : String(e)' + NL +
      '}' + NL
  }
  var program =
    'var __kumpul = {};' + NL +
    'return (async function (' + namaParam + ') {' + NL +
    kode + NL +
    pengambil + NL +
    pemanggil + NL +
    'return __kumpul' + NL +
    '})(...__nilai)' + NL
  var keluaran
  try {
    /*
      __nilai sengaja berupa ARRAY, bukan parameter tersebar, supaya jumlah
      parameter fn selalu dua berapa pun banyaknya variabel suntikan.
      ...__nilai yang menyebarkannya ke async function (namaParam).
    */
    var fn = new Function('console', '__nilai', program)
    keluaran = fn(consolePalsu, nilaiParam)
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

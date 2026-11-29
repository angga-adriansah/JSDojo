/**
 * Isi `<iframe sandbox>` tempat kode pemain berjalan.
 *
 * BERKAS INI BUKAN MODUL APLIKASI BIASA. Ia dibaca sebagai TEKS oleh rute
 * `/sandbox` (src/app/sandbox/route.ts), lalu dikirim ke peramban sebagai
 * respons HTML. Berkas ini juga harus bisa dibaca dari Node saat tes, jadi
 * tidak boleh memakai API peramban di tingkat atas.
 *
 * CATATAN PENTING TENTANG CARA DOKUMEN INI DIKIRIM:
 * dokumen ini DULU dikirim lewat `srcdoc` iframe, lalu lewat `blob:` yang
 * dibuat halaman induk. Keduanya MEWARISI Content-Security-Policy halaman
 * induk, sehingga `'unsafe-eval'` di `<meta>` di bawah tidak berdaya — CSP
 * hanya bisa diperketat anak, tidak diperlonggar. Sekarang dokumen ini
 * disajikan sebagai respons HTTP dari `/sandbox`, sehingga punya policy
 * container sendiri dan `'unsafe-eval'`-nya benar-benar berlaku.
 *
 * ============================================================================
 * JANJI KEAMANAN (docs/desain-v4.md §7.2) — dan mengapa tiap bagian ada
 * ============================================================================
 *
 * 1. `sandbox="allow-scripts"` TANPA `allow-same-origin` (dipasang di
 *    `jalankan.ts`). Tanpa `allow-same-origin`, dokumen ini mendapat ORIGIN
 *    OPAQUE: ia tidak bisa membaca cookie, localStorage, DOM, maupun variabel
 *    JavaScript halaman induk. Kalau `allow-same-origin` ditambahkan, kode
 *    pemain bisa membuka kembali atribut `sandbox` lewat DOM induk — sandbox
 *    jadi sia-sia. Ini baris yang tidak boleh diubah tanpa persetujuan pemilik.
 *
 * 2. CSP `connect-src 'none'` — kode pemain tidak bisa mengirim data ke mana
 *    pun. `default-src 'none'` menutup gambar/skrip/font luar.
 *
 * 3. Batas waktu 3 detik, dijalankan di dalam WORKER. Kalau kode pemain
 *    berisi while(true){}, mematikannya dari luar tidak mungkin: satu thread
 *    yang sibuk tidak bisa memeriksa dirinya sendiri. Karena itu kode
 *    dijalankan di Web Worker terpisah yang bisa di-terminate().
 *
 * 4. Hasil dikirim sebagai DATA (JSON), bukan HTML yang disisipkan.
 *
 * 5. SEMUA DATA YANG DIBUTUHKAN KODE PEMAIN HARUS DITERUSKAN DI DUA PERBATASAN
 *    postMessage: induk → iframe (`jalankan.ts`) dan iframe → worker (di sini).
 *
 *    CACAT YANG PERNAH TERJADI (dan hanya terlihat saat level dimainkan):
 *    `pekerja.postMessage` dulu hanya mengirim `kode` dan `namaAmbil` — `dengan`
 *    tidak disebut. Nilai suntikan dari halaman induk dibuang tepat di
 *    perbatasan ini, sehingga worker menerima `dengan` kosong, `Object.keys`
 *    kosong, dan tidak ada variabel soal yang menjadi parameter fungsi. `umur`
 *    selalu undefined, cabang `if` tidak pernah dijalankan, dan jawaban BENAR
 *    ditolak dengan "variabel umur belum dibuat".
 *
 *    Mengapa lama tidak ketahuan: halaman mengirim 3 kondisi dengan benar,
 *    `buatPenjalan` meneruskannya dengan benar, dan worker juga sudah benar —
 *    yang hilang hanya satu properti di persimpangan. Tes sandbox memanggil
 *    worker LANGSUNG, jadi tidak ada satu pun yang melewati perbatasan ini.
 *    Kalau menambah data baru untuk kode pemain, tambahkan di KEDUA tempat.
 *
 * RIWAYAT KESALAHAN YANG MAHAL: versi pertama menyusun skrip worker sebagai
 * string di dalam template literal. Escape bersarang (`\\u0022`, `\\n`)
 * membuat skrip yang sampai ke peramban BERBEDA dari yang tertulis, dan
 * galatnya hanya muncul sebagai "Invalid or unexpected token" saat dijalankan
 * — tidak terlihat saat dibaca. Sekarang skrip worker ada di `worker.js`
 * sebagai berkas mandiri, jadi isinya adalah dirinya sendiri.
 */

/** Batas waktu satu kali menjalankan kode pemain, dalam milidetik. */
export const BATAS_MS = 3000

/**
 * Skrip worker. Diisi oleh pemanggil (`dokumen.ts` tidak membaca berkas
 * sendiri) supaya modul yang sama bisa dipakai di peramban dan di tes Node.
 */
export function buatDokumenSandbox(skripWorker: string, skripShimDom = ''): string {
  // Skrip host di dalam iframe: membuat Worker, menjalankan, dan menegakkan
  // batas waktu. Ditulis sebagai fungsi yang di-`toString()` supaya isinya
  // tetap terbaca sebagai JavaScript di berkas ini, bukan sebagai string
  // dengan escape bersarang.
  const skripHost = `
    var BATAS_MS = ${BATAS_MS}
    var SKRIP_SHIM_DOM = ${JSON.stringify(skripShimDom)}
    var skripWorker = ${JSON.stringify(skripWorker)}
    /*
      SHIM DOM DITEMPELKAN KE SKRIP WORKER, bukan dikirim sebagai pesan.

      KENAPA: worker membutuhkannya sebelum kode pemain berjalan, dan
      mengirimnya lewat postMessage berarti shim harus menunggu pesan kedua —
      urutan yang bisa kacau. Menempelkannya di sini membuat 'SKRIP_SHIM_DOM'
      menjadi variabel global DI DALAM worker, tepat di samping SKRIP_WORKER
      yang memakainya.

      'JSON.stringify' dipakai dua kali (di sini dan di 'SKRIP_WORKER') dengan
      sengaja: shim sudah berbentuk teks JavaScript, jadi ia harus sampai ke
      worker sebagai TEKS di dalam string, bukan sebagai kode yang dieksekusi
      saat pemuatan.
    */
    var skripWorkerLengkap = 'var SKRIP_SHIM_DOM = ' + JSON.stringify(SKRIP_SHIM_DOM) + ';' + String.fromCharCode(10) + skripWorker
    var urlWorker = URL.createObjectURL(new Blob([skripWorkerLengkap], { type: 'text/javascript' }))

    window.addEventListener('message', function (e) {
      var data = e.data || {}
      if (data.jenis !== 'jalankan') return

      var selesai = false
      var pekerja = new Worker(urlWorker)

      var jam = setTimeout(function () {
        if (selesai) return
        selesai = true
        pekerja.terminate()
        window.parent.postMessage({
          jenis: 'hasil',
          id: data.id,
          hasil: {
            log: [],
            nilai: {},
            galat: 'Waktu habis: kode berjalan lebih dari ' + (BATAS_MS / 1000) + ' detik. Periksa apakah ada perulangan yang tidak pernah berhenti.',
            html: null,
            tampilan: null
          }
        }, '*')
      }, BATAS_MS)

      pekerja.onmessage = function (ev) {
        if (selesai) return
        selesai = true
        clearTimeout(jam)
        pekerja.terminate()
        window.parent.postMessage({ jenis: 'hasil', id: data.id, hasil: ev.data }, '*')
      }

      pekerja.onerror = function (ev) {
        if (selesai) return
        selesai = true
        clearTimeout(jam)
        pekerja.terminate()
        window.parent.postMessage({
          jenis: 'hasil',
          id: data.id,
          hasil: { log: [], nilai: {}, galat: ev.message || 'Kode gagal dijalankan.', html: null, tampilan: null }
        }, '*')
      }

      pekerja.postMessage({
        kode: data.kode,
        namaAmbil: data.namaAmbil || [],
        dengan: data.dengan || {},
        // Pemeriksa panggil (materi Fungsi). WAJIB diteruskan di sini juga:
        // kalau lupa, worker menerima null dan fungsi pemain tidak pernah
        // dipanggil, sehingga jawaban BENAR terlihat seperti kode kosong.
        panggil: data.panggil || null,
        /*
          PANGGUNG DOM (materi M3–M5) — DUA BARIS YANG WAJIB ADA.

          Inilah perbatasan postMessage kedua (induk → iframe → worker). Data
          yang lupa diteruskan di sini HILANG TANPA GALAT, dan itulah cacat
          yang pernah terjadi dengan 'dengan' (lihat catatan di atas). Kalau
          'panggungHtml' tidak sampai ke worker, 'document' tidak dipasang,
          setiap kode pemain gagal dengan "document is not defined", dan
          seluruh 95 level DOM menolak jawaban BENAR.
        */
        panggungHtml: data.panggungHtml || null,
        picu: data.picu || []
      })
    })

    window.parent.postMessage({ jenis: 'siap' }, '*')
  `

  // Dokumen ini sekecil mungkin: tidak ada yang dimuat dari luar.
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'; img-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>JSDojo Sandbox</title>
</head>
<body>
<script>${skripHost}<\/script>
</body>
</html>`
}

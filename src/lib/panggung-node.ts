/**
 * PANGGUNG DOM UNTUK JALUR NODE (tes pagar kualitas).
 *
 * ==================================================================
 * KENAPA BERKAS INI ADA — DAN CACAT BESAR YANG DICEGAH
 * ==================================================================
 *
 * Sebelum ini, `jalankan-uji.ts` mengakhiri pemeriksa `dom` dengan:
 *
 *     // Pemeriksa DOM tidak bisa dijalankan di Node tanpa DOM.
 *     return { lulus: true }
 *
 * Artinya SEMUA kode DOM dinyatakan LULUS, apa pun isinya. Terukur: 9 kasus
 * uji DOM (querySelector, createElement, addEventListener, …) lulus tanpa satu
 * pun baris shim ditulis — uji yang hijau secara hampa.
 *
 * Kalau dibiarkan, 95 level M3–M5 akan lolos `tests/konten.test.ts`, lalu
 * perilakunya di peramban berbeda. Itu persis dua-jalur-yang-menyimpang yang
 * dilarang proyek ini.
 *
 * ==================================================================
 * KENAPA jsdom, DAN KENAPA BUKAN SHIM YANG SAMA
 * ==================================================================
 *
 * Memakai shim yang SAMA di Node berarti menguji shim dengan shim itu sendiri:
 * kesalahan shim akan lolos tanpa jejak. jsdom adalah DOM sungguhan yang
 * ditulis pihak lain, jadi ia menjadi pembanding yang jujur: HTML yang shim
 * hasilkan diurai jsdom, dan hasilnya diperiksa dengan `querySelector`
 * sungguhan. Kalau shim dan jsdom berbeda pendapat, itu tanda ada yang salah.
 *
 * KONSEKUENSINYA: kode pemain di Node berjalan dengan `document` dari jsdom,
 * bukan shim. Detail kecil yang berbeda (mis. `style.color` yang dinormalisasi
 * menjadi `rgb(...)`) bisa muncul — dan itu memang ingin kita ketahui SEBELUM
 * level ditulis, bukan sesudahnya.
 *
 * `jsdom` sudah menjadi devDependency (dipakai Vitest), jadi tidak menambah
 * berat produksi: berkas ini hanya diimpor dari `jalankan-uji.ts`, yang sudah
 * memakai `await import()` dan tidak pernah masuk bundel peramban.
 */

/*
 * KENAPA BERKAS INI **TIDAK** MEMAKAI `import 'server-only'` — INI KEPUTUSAN,
 * BUKAN KELALAIAN. Sudah dicoba, dan build GAGAL (terukur).
 *
 * Jejak impornya:
 *
 *     panggung-node.ts  ->  jalankan-uji.ts  ->  periksa.ts
 *                       ->  HalamanLevel.tsx ("use client")  ->  build merah
 *
 * `periksa.ts` MEMANG dipakai komponen klien. Ia mengimpor `jalankan-uji`
 * lewat `await import()` di cabang "kode mentah", cabang yang hanya dipakai
 * tes pagar kualitas (`konten.test.ts`) dan tidak pernah dieksekusi di
 * peramban. Tetapi Turbopack menelusuri impor dinamis juga — jadi cabangnya
 * ikut ke bundel klien.
 *
 * Pagar yang MENJAGA berkas ini bukan `server-only`, melainkan alias `jsdom`
 * di `next.config.ts` (`jsdom` -> `src/lib/modul-kosong.ts` untuk peramban).
 * Itu pagar yang tepat sasaran: yang berbahaya di sini adalah `jsdom`,
 * sedangkan berkas ini sendiri tidak memegang kredensial apa pun.
 *
 * Dijaga `tests/server-only.test.ts`, yang memeriksa arah sebaliknya juga:
 * modul yang dirujuk rantai klien TIDAK boleh dikunci `server-only`.
 */

/**
 * Ringkasan yang TIDAK TERLIHAT di `innerHTML` tetapi diperiksa soal.
 *
 * ==================================================================
 * CACAT YANG DICEGAH (terukur di scripts/_cek-m3-dom.ts)
 * ==================================================================
 *
 * Dua pemeriksaan DOM yang paling wajar TIDAK terlihat di `innerHTML`:
 *
 *   - `el.style.color = 'merah'`  → mengubah OBJECT style, bukan atribut
 *     `style="…"`. `innerHTML` tidak memuatnya.
 *   - `el.value = 'Budi'`         → mengisi PROPERTI, bukan atribut `value`.
 *
 * Di peramban, shim kita MENYERIALKAN keduanya ke `tampilan` sehingga panggung
 * bisa memperlihatkannya. Di Node tidak ada lapisan itu, jadi hasilnya harus
 * diambil langsung dari dokumen jsdom.
 *
 * KENAPA TIDAK MENGANDALKAN `tampilan` SAJA: pemeriksa `dom` memeriksa `html`,
 * bukan `tampilan` — dan itu disengaja, supaya yang diperiksa adalah apa yang
 * benar-benar ditulis pemain, bukan hasil normalisasi peramban.
 */
export type HasilDomNode = {
  html: string
  galat: string | null
  /**
   * HTML yang sama dengan `html`, dipertahankan sebagai nama tersendiri karena
   * dua pemeriksa membutuhkannya dengan alasan berbeda.
   *
   * Dulu berkas ini mengembalikan SATU html saja dan pemeriksaan `gaya`/`nilai`
   * gagal, karena pengganti `style` belum ada. Sekarang pengganti itu menulis
   * langsung ke atribut `style`, jadi `html` sudah memuatnya dan kedua nilai
   * ini sama. Nama `htmlProperti` tetap ada supaya pemanggil tidak perlu diubah
   * kalau nanti sumbernya berbeda lagi.
   */
  htmlProperti: string
}

/** `background-color` -> `backgroundColor`, sama seperti properti di shim. */
function namaCamel(css: string): string {
  return css.replace(/-([a-z])/g, (_, h: string) => h.toUpperCase())
}

/**
 * BATAS WAKTU NYATA untuk menunggu kode pemain di jalur Node.
 *
 * KENAPA DIPISAH DARI `panggung.tunggu`: keduanya mengukur hal yang berbeda.
 * `panggung.tunggu` adalah waktu MAYA yang boleh dilewati (deterministik, 0 ms
 * nyata). Konstanta ini adalah jaring pengaman untuk janji yang TIDAK AKAN
 * PERNAH selesai apa pun yang kita lakukan — misalnya pemain menulis
 * `await new Promise(function (selesai) {})` tanpa pernah memanggil `selesai`.
 *
 * Tanpa jaring ini pemeriksaan menggantung selamanya, dan pemain tidak pernah
 * menerima jawaban apa pun. Terukur: 3 `salahUmum` M6 membuat pemeriksaan
 * menggantung, dan Node keluar diam-diam tanpa menjawab.
 *
 * Nilainya kecil karena waktu ia hanya terpakai pada kasus yang MEMANG gagal:
 * semua jalur yang benar selesai dalam hitungan milidetik (terukur 1-40 ms).
 */
const BATAS_TUNGGU_NYATA_MS = 1000

/**
 * TIMER MAYA untuk jalur Node — pasangan dari timer maya di `shim-dom.ts`.
 *
 * KENAPA DIPISAH DARI jsdom: jsdom MEMPUNYAI `setTimeout` asli, dan timer asli
 * berjalan sendiri memakai waktu dinding. Untuk materi async itu berbahaya:
 * hasil pemeriksaan menjadi perlombaan waktu (kadang tugas sempat jalan
 * sebelum HTML diambil, kadang tidak), dan tiap pemeriksaan memakan waktu
 * nyata sehingga PERIKSA bisa melewati batas 50 ms.
 *
 * Di sini tugas hanya DICATAT. Ia berjalan saat `maju()` dipanggil, berurutan
 * menurut waktu lalu urutan pendaftaran — deterministik dan 0 ms.
 *
 * `maju()` juga dipakai untuk memajukan waktu SETELAH kode pemain selesai
 * sebesar `panggung.tunggu`, karena hanya soal yang tahu berapa lama waktu
 * yang perlu dilewati.
 */
function buatTimerMaya() {
  let waktu = 0
  let urutan = 0
  interface Tugas {
    waktu: number
    urutan: number
    fungsi: () => void
    batal: boolean
  }
  const antrean: Tugas[] = []

  const setTimeoutMaya = (fungsi: () => void, jeda?: number): Tugas => {
    const tugas: Tugas = {
      waktu: waktu + (typeof jeda === 'number' && jeda > 0 ? jeda : 0),
      urutan: urutan++,
      fungsi,
      batal: false,
    }
    antrean.push(tugas)
    return tugas
  }

  const clearTimeoutMaya = (tugas?: Tugas | null): void => {
    if (tugas && typeof tugas === 'object') tugas.batal = true
  }

  const maju = (batas: number): void => {
    const tujuan = waktu + (typeof batas === 'number' && batas > 0 ? batas : 0)
    /*
      Batas putaran melindungi dari timer yang menjadwalkan dirinya sendiri
      tanpa henti (`setTimeout(f, 0)` di dalam `f`). Tanpa itu pemeriksaan
      menggantung, dan pemain melihat layar yang tidak pernah selesai.
    */
    for (let putaran = 0; putaran < 1000; putaran += 1) {
      let berikut: Tugas | null = null
      for (const t of antrean) {
        if (t.batal || t.waktu > tujuan) continue
        if (
          berikut === null ||
          t.waktu < berikut.waktu ||
          (t.waktu === berikut.waktu && t.urutan < berikut.urutan)
        ) {
          berikut = t
        }
      }
      if (berikut === null) break
      berikut.batal = true
      if (berikut.waktu > waktu) waktu = berikut.waktu
      berikut.fungsi()
    }
    if (tujuan > waktu) waktu = tujuan
  }

  return { setTimeout: setTimeoutMaya, clearTimeout: clearTimeoutMaya, maju }
}

/**
 * Menjalankan kode pemain di atas DOM jsdom yang dibangun dari `htmlAwal`.
 *
 * Mengembalikan HTML akhir — bentuknya sama dengan `html` yang dikirim sandbox
 * peramban, sehingga `periksaDom` bisa memakainya tanpa perubahan.
 */
export async function jalankanDomDiNode(
  kode: string,
  htmlAwal: string,
  picu: { selektor: string; jenis: string }[] = [],
  tunggu = 0,
  /**
   * ==================================================================
   * NILAI SUNTIKAN — untuk pemeriksa `jalan` yang memeriksa DOM
   * ==================================================================
   *
   * ALASAN ADA (terukur di docs/_temuan-m6-tulis-mati.md):
   *
   * Pemeriksa `dom` hanya bertanya "elemen ini berisi apa?", sehingga jawaban
   * yang MENULIS HASILNYA MATI lulus meskipun tidak memakai apa pun dari
   * materinya:
   *
   *     document.querySelector("#nilai").textContent = "12"
   *
   * Terukur: 20 `salahUmum` M6 diterima sebagai benar karena pola ini. Satu-
   * satunya cara membedakannya TANPA membaca sumber kode adalah memberi
   * MASUKAN BERBEDA dan menuntut KELUARAN BERBEDA — itu yang dilakukan
   * `jalan`. Tetapi `jalan` memakai jalur `vm` yang tidak punya DOM, dan jalur
   * ini tidak punya suntikan. Parameter inilah yang menyambungkan keduanya.
   *
   * KENAPA `undefined` BUKAN `{}`: parameter ini OPSIONAL, dan 100% pemanggil
   * lama tidak mengisinya. Dengan `undefined`, `new Function` diberi daftar
   * argumen yang SAMA PERSIS seperti sebelumnya, jadi perilaku lama tidak
   * berubah sedikit pun.
   */
  suntikan?: Record<string, unknown>,
): Promise<HasilDomNode> {
  const { JSDOM } = await import('jsdom')

  /*
    `runScripts: 'outside-only'` — jsdom TIDAK menjalankan `<script>` di dalam
    HTML, tetapi tetap menyediakan `window` yang lengkap. Kode pemain dijalankan
    oleh kita lewat `new Function`, sama seperti sandbox peramban menjalankannya
    lewat `new Function`. Jadi tidak ada jalur eksekusi yang tidak kita kendalikan.
  */
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${htmlAwal}</body></html>`, {
    runScripts: 'outside-only',
  })

  const { window } = dom

  /*
    ==================================================================
    PEMBUNGKUS PENDENGAR DIPASANG SEBELUM KODE PEMAIN — BUKAN SESUDAH
    ==================================================================

    CACAT YANG DICEGAH (terukur: `_selidik-async-node.ts`)

    Versi pertama memasang pembungkus ini SETELAH kode pemain dijalankan.
    Akibatnya `addEventListener` milik pemain sudah terdaftar pada versi ASLI,
    sehingga tidak ada satu pun janji yang terkumpul — dan karena tidak ada
    galat, gejalanya menyesatkan: handler async tampak "tidak mengubah apa pun".

    Urutan yang benar tidak bisa ditawar: pemain HARUS mendaftar lewat versi
    yang membungkus, jadi pembungkusnya harus ada lebih dulu.

    KENAPA PEMBUNGKUSAN PERLU: `dispatchEvent` mengembalikan `true/false`,
    BUKAN janji yang dikembalikan pendengar. Pendengar `async` mengembalikan
    Promise, dan Promise itu dibuang bersama nilai kembalian `dispatchEvent`.
    Akibatnya handler async baru berjalan SETELAH HTML diambil, dan level
    "handler async mengubah halaman" menolak jawaban BENAR.

    Ini bukan kasus pinggiran: M5 mengajarkan event, M6 mengajarkan async.
    Pola paling wajar di dunia nyata — pendengar async — adalah gabungan
    keduanya.

    `Promise.allSettled` dipakai, bukan `all`: satu pendengar yang menolak
    tidak boleh membatalkan pemanggilan pendengar lain, dan penolakannya
    dilaporkan sebagai galat — bukan ditelan diam-diam.

    Pembungkus dipasang untuk SEMUA jenis kejadian, bukan hanya yang ada di
    `picu`: level tanpa `picu` tidak pernah memicu apa pun, jadi tidak ada
    bedanya, dan jenis yang tidak terduga tidak akan lolos tanpa terpantau.
  */
  const janjiPendengar: Promise<unknown>[] = []
  const addAsli = window.EventTarget.prototype.addEventListener
  const removeAsli = window.EventTarget.prototype.removeEventListener
  /*
    PETA PENDE NGAR ASLI -> PEMBUNGKUSNYA, PER SIMPUL + JENIS.

    KENAPA PERLU (terukur di scripts/_selidik-remove-jsdom.ts):

        function saatMerah() { ... }
        el.addEventListener("click", saatMerah)
        el.removeEventListener("click", saatMerah)   // <- saatMerah, tapi yang
                                                     //    terdaftar: bungkus

    `removeEventListener` mencocokkan fungsi yang DIDAFTARKAN. Kita mendaftarkan
    `bungkus`, bukan `saatMerah`, jadi jsdom tidak menemukan yang cocok dan tidak
    mencabut apa pun. Terukur: dengan pembungkus, #kotak berubah "Merah" —
    artinya M5 level 24 ("Melepas pendengar") menjadi MUSTAHIL, di rapor saja,
    sementara di peramban jawaban yang sama BENAR.

    Jadi `removeEventListener` juga diganti: ia mencari pembungkus yang kita
    daftarkan untuk pendengar itu, lalu meneruskannya ke versi asli.
  */
  const petaPendengar = new WeakMap<object, Map<string, EventListener>>()
  const nomorPendengar = new WeakMap<object, Map<unknown, number>>()

  const simpanPendengar = (
    jenis: string,
    pendengar: EventListenerOrEventListenerObject,
    bungkus: EventListener,
    simpul: object,
  ) => {
    /*
      PENDENGAR DISIMPAN SEBAGAI REFERENSI, BUKAN DI-STRING.

      `String(fungsi)` memberi sumber fungsi, dan dua fungsi berbeda dengan
      sumber sama akan bertabrakan. Jadi kuncinya memakai NOMOR URUT: setiap
      pendengar asli mendapat nomor lewat `Map` identitas.
    */
    let nomor = nomorPendengar.get(simpul)
    if (!nomor) {
      nomor = new Map()
      nomorPendengar.set(simpul, nomor)
    }
    if (!nomor.has(pendengar)) nomor.set(pendengar, nomor.size)
    let perSimpul = petaPendengar.get(simpul)
    if (!perSimpul) {
      perSimpul = new Map()
      petaPendengar.set(simpul, perSimpul)
    }
    perSimpul.set(`${jenis}\u0000${nomor.get(pendengar)!}`, bungkus)
  }

  window.EventTarget.prototype.addEventListener = function (
    this: EventTarget,
    nama: string,
    pendengar: EventListenerOrEventListenerObject | null,
    opsi?: boolean | AddEventListenerOptions,
  ) {
    if (!pendengar) return addAsli.call(this, nama, pendengar, opsi)
    const bungkus = function (this: EventTarget, ev: Event) {
      const hasil: unknown =
        typeof pendengar === 'function' ? pendengar.call(this, ev) : pendengar.handleEvent(ev)
      if (hasil && typeof (hasil as Promise<unknown>).then === 'function') {
        janjiPendengar.push(hasil as Promise<unknown>)
      }
    } as EventListener
    simpanPendengar(nama, pendengar, bungkus, this as object)
    return addAsli.call(this, nama, bungkus, opsi)
  } as typeof window.EventTarget.prototype.addEventListener

  window.EventTarget.prototype.removeEventListener = function (
    this: EventTarget,
    nama: string,
    pendengar: EventListenerOrEventListenerObject | null,
    opsi?: boolean | EventListenerOptions,
  ) {
    if (!pendengar) return removeAsli.call(this, nama, pendengar, opsi)
    const simpul = this as object
    const nomor = nomorPendengar.get(simpul)
    const id = nomor?.get(pendengar)
    const bungkus = id === undefined ? undefined : petaPendengar.get(simpul)?.get(`${nama}\u0000${id}`)
    return removeAsli.call(this, nama, bungkus ?? pendengar, opsi)
  } as typeof window.EventTarget.prototype.removeEventListener

  /*
    ==================================================================
    MENAMBAL `style` YANG RUSAK DI LINGKUNGAN INI — WAJIB, BUKAN PILIHAN
    ==================================================================

    `el.style.color = 'merah'` TIDAK BERBUAT APA-APA di proyek ini. Bukan
    karena kode pemain salah, tetapi karena jsdom memakai `cssstyle`, dan di
    sini `cssstyle` gagal menginisialisasi: `new CSSStyleDeclaration()` lalu
    `setProperty('color','red')` menghasilkan string kosong. Sudah diukur
    langsung di luar Vitest:

        require('cssstyle') -> color: ""   cssText: ""

    Tanpa tambalan ini, level "ubah warna judul" mustahil lulus di jalur tes,
    sementara di peramban (memakai shim) jawaban yang sama LULUS. Itu dua jalur
    yang menyimpang — persis yang dilarang proyek ini.

    Yang dipasang di sini hanyalah pengganti `style` yang menulis ke ATRIBUT
    `style` pada elemen, karena itulah satu-satunya hal yang dibaca
    `periksaDom` (`gaya`) dan satu-satunya hal yang bisa dilihat panggung.
    Hanya properti warna yang diterapkan — sama dengan `WARNA_DIDUKUNG` di
    shim, supaya jalur Node dan peramban tidak berbeda pendapat soal properti
    mana yang "boleh" memindahkan layar.
  */
  const WARNA = ['color', 'background-color', 'background']
  window.document.querySelectorAll('*').forEach((el) => {
    Object.defineProperty(el, 'style', {
      configurable: true,
      get() {
        const simpul = el as HTMLElement & { __gaya?: Record<string, string> }
        if (!simpul.__gaya) simpul.__gaya = {}
        const g = simpul.__gaya
        const api = {
          cssText: Object.keys(g).map((k) => `${k}: ${g[k]}`).join('; '),
          setProperty(nama: string, nilai: unknown) {
            api[namaCamel(nama)] = String(nilai)
          },
          getPropertyValue(nama: string) {
            return g[nama.toLowerCase()] ?? ''
          },
        } as Record<string, unknown> & { cssText: string; setProperty: unknown; getPropertyValue: unknown }
        for (const css of WARNA) {
          Object.defineProperty(api, namaCamel(css), {
            enumerable: true,
            get: () => g[css] ?? '',
            set: (v: unknown) => {
              g[css] = String(v)
              const teks = Object.keys(g).map((k) => `${k}: ${g[k]}`).join('; ')
              el.setAttribute('style', teks)
            },
          })
        }
        return api
      },
    })
    // Properti `value` pada input juga ikut rusak di lingkungan ini; samakan
    // perilakunya dengan shim: menulis `.value` menulis atribut `value`.
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      let nilaiAwal = el.getAttribute('value') ?? ''
      Object.defineProperty(el, 'value', {
        configurable: true,
        get: () => nilaiAwal,
        set: (v: unknown) => {
          nilaiAwal = String(v)
          el.setAttribute('value', nilaiAwal)
        },
      })
    }
  })

  const log: string[] = []
  const consolePalsu = {
    log: (...a: unknown[]) => log.push(a.map(keTeks).join(' ')),
    error: (...a: unknown[]) => log.push(a.map(keTeks).join(' ')),
    warn: () => {},
    info: () => {},
  } as unknown as Console

  let galat: string | null = null

  /*
    ==================================================================
    TIMER MAYA DI JALUR NODE — sama persis dengan `shim-dom.ts`.
    ==================================================================

    KENAPA HARUS SAMA: materi async (M6) memakai `setTimeout`. Di jsdom,
    `setTimeout` yang asli MEMAKAI WAKTU NYATA dan berjalan sendiri, sehingga
    hasil pemeriksaan bergantung pada perlombaan waktu — kadang tugas
    sempat jalan sebelum HTML diambil, kadang tidak. Di peramban, timernya
    MAYA. Dua jalur yang berperilaku berbeda persis yang dilarang proyek ini:
    pemain bisa lulus di tes dan gagal di layar, atau sebaliknya.

    Jadi jalur Node juga memakai timer maya: tugas dicatat, tidak berjalan
    sendiri, lalu dijalankan saat waktu dimajukan sebesar `tunggu`.
  */
  const waktuMaya = buatTimerMaya()

  /*
    KODE PEMAIN DIBUNGKUS FUNGSI ASYNC — sama seperti `skrip-worker.ts`.

    Tanpa ini, `await` di tingkat atas gagal di jalur Node padahal berjalan di
    peramban. `document` diberikan sebagai parameter agar tidak bergantung
    pada `window` di lingkup modul.

    `new Function` sendiri bisa MELEMPAR bila kodenya tidak bisa diurai (salah
    tulis). Itu galat pemain, jadi dicatat sebagai `galat` — bukan dibiarkan
    lolos ke pemanggil sebagai galat mesin.
  */
  let fn: ((...isi: unknown[]) => Promise<unknown>) | null = null
  /*
    ==================================================================
    GLOBAL NODE DITUTUP EKSPLISIT — CACAT KEAMANAN YANG DICEGAH
    ==================================================================

    TERUKUR (scripts/_selidik-fetch-jsdom.ts, _selidik-fetch-parah.ts)

    Jalur ini memakai `new Function`, yang TIDAK punya kotak sendiri: ia melihat
    global proses Node. Terukur, kode pemain yang berjalan di sini bisa:

        typeof fetch            -> function  (mencoba menghubungi jaringan;
                                              terukur "fetch failed" pada
                                              127.0.0.1:1 — jadi SSRF nyata)
        typeof process.exit     -> function  (bisa MEMATIKAN server)
        typeof process.env      -> object    (82 kunci — rahasia deploy terbaca)
        typeof process.binding  -> function  (bisa menembus ke native)
        typeof require          -> undefined (satu-satunya yang tertutup)

    Padahal `jalankan-uji.ts` menyatakan "Tidak ada require, process, fetch, fs".
    Jalur `vm` memang sudah bersih (terukur), tetapi jalur ini TIDAK.

    KENAPA INI PENTING UNTUK DEPLOY, BUKAN TEORI: aplikasi ini akan dipasang
    di server, dan kode pemain datang dari editor. `process.exit` cukup satu
    baris untuk mematikan seluruh layanan, dan `process.env` cukup satu baris
    untuk membocorkan kredensial database.

    ==================================================================
    CARA MENUTUPNYA
    ==================================================================

    Nama-nama berbahaya dijadikan PARAMETER `new Function` bernilai `undefined`.
    Parameter membayangi global, jadi di dalam badan fungsi nama itu benar-benar
    tidak ada — terukur: sesudah ditimpa, `typeof fetch` menjadi "function" bila
    sengaja diberi tiruan (M7), dan `typeof process` menjadi "undefined".

    KENAPA BUKAN `vm`: memindahkan seluruh jalur DOM ke `vm` akan mengubah
    perilaku jsdom yang sudah teruji di 556 tes, dan jsdom butuh `window`
    sungguhan. Menutup nama yang berbahaya jauh lebih kecil risikonya.

    `require` ikut didaftarkan meskipun terukur sudah `undefined`, supaya
    perilakunya TIDAK bergantung pada versi Node: kalau suatu saat Node
    mengeksposnya lagi, parameter ini tetap menutupnya.
  */
  const namaTerlarang = [
    'process',
    'require',
    'global',
    'globalThis',
    'Buffer',
    'module',
    '__dirname',
    '__filename',
    'setImmediate',
    'queueMicrotask',
    /*
      `fetch` ADA DI SINI dan itu yang paling penting.

      Tanpa ini, terukur (scripts/_selidik-fetch-parah.ts) kode pemain bisa
      memanggil `fetch("http://127.0.0.1:1/x")` dan menerima "fetch failed" —
      artinya permintaan itu BENAR-BENAR dikirim dari server. Itu SSRF: pemain
      bisa memindai jaringan internal lewat kolom editor.

      Soal M7 tetap bisa mengajarkan fetch karena `suntikan` MENANG: bila soal
      mengirim `fetch` tiruan, nama itu dikeluarkan dari daftar di bawah dan
      tiruannya yang dipakai. Jadi yang tertutup hanya fetch SUNGGUHAN.
    */
    'fetch',
    'XMLHttpRequest',
    'WebSocket',
    'navigator',
  ] as const
  /*
    NAMA PARAMETER SUNTIKAN DITAMBAHKAN SESUDAH PARAMETER TETAP.

    `new Function` menerima daftar nama sebagai argumen; jadi menyuntikkan
    `{ benih: 6 }` berarti menambah parameter `benih` dan meneruskan 6 sebagai
    argumen ke-enam. Urutan parameter lama TIDAK diubah, supaya kode pemain
    yang mengandalkan `document` sebagai parameter kedua tetap berjalan.
  */
  const namaSuntikan = suntikan ? Object.keys(suntikan) : []
  /*
    `fetch` SELALU ditutup, baik soal memakai tiruannya atau tidak.

    Untuk M7, soal MENGIRIM tiruannya lewat `suntikan`, jadi yang dipakai adalah
    tiruan itu (lihat `fetchTiruan` di bawah). Untuk soal lain, `fetch` menjadi
    `undefined` — sama seperti di jalur `vm` dan di peramban, sehingga kode yang
    memanggilnya berhenti dengan galat yang jelas, bukan diam-diam menghubungi
    jaringan dari server.
  */
  const namaTerlarangDipakai = namaTerlarang.filter((n) => !namaSuntikan.includes(n))
  try {
    fn = new Function(
      'console',
      'document',
      'window',
      'setTimeout',
      'clearTimeout',
      ...namaTerlarangDipakai,
      ...namaSuntikan,
      `return (async () => {\n${kode}\n})()`,
    ) as (...isi: unknown[]) => Promise<unknown>
  } catch (e) {
    galat = e instanceof Error ? e.message : String(e)
  }

  /*
    ==================================================================
    CACAT YANG DICEGAH: `await` PADA JANJI BERTIMER SELALU MENGGANTUNG
    ==================================================================

    (terukur di docs/_temuan-m6-maju.md dan scripts/_selidik-maju-terlambat.ts)

    Urutan versi sebelumnya:

        await fn(...)            <- menunggu janji pemain SELESAI
        ...picu...
        if (tunggu > 0) maju()   <- waktu maya BARU dimajukan di sini

    Pemain yang menulis

        let nilai = await new Promise(function (selesai) {
          setTimeout(function () { selesai(5) }, 10)
        })

    menunggu `selesai`, yang hanya dipanggil tugas timer, yang hanya berjalan
    bila `maju()` dipanggil — dan `maju()` dipanggil SESUDAH penantian itu
    selesai. Kedua arah saling menunggu.

    Terukur: urutan lama MENGGANTUNG 3011 ms; urutan baru SELESAI 20 ms.
    Pembanding penting: janji TANPA timer berhasil di kedua urutan (1 ms / 7 ms),
    jadi perbaikan ini tidak mengubah perilaku yang sudah benar.

    Bentuk `await` seperti itu bukan kasus pinggiran — itulah bentuk async paling
    wajar bagi pemula, dan materi M6 mengajarkannya.
  */
  const janjiPemain =
    fn === null
      ? Promise.resolve(null)
      : (fn(
          consolePalsu,
          window.document,
          window,
          waktuMaya.setTimeout,
          waktuMaya.clearTimeout,
          ...namaTerlarangDipakai.map(() => undefined),
          ...namaSuntikan.map((n) => (suntikan as Record<string, unknown>)[n]),
        ) as Promise<unknown>)

  /* Janji pemain ditangani di sini SEBELUM ditunggu, supaya penolakannya tidak
     pernah menjadi "unhandled rejection" selama kita masih memajukan waktu. */
  let galatPemain: string | null = null
  const pemainSelesai = janjiPemain.then(
    () => null,
    (e: unknown) => {
      galatPemain = e instanceof Error ? e.message : String(e)
      return null
    },
  )

  /*
    MEMICU KEJADIAN setelah kode pemain SEMPAT BERJALAN — sama seperti sandbox
    peramban. Urutannya wajib sama: jalankan kode → picu → ambil HTML.

    "SEMPAT BERJALAN" bukan "SUDAH SELESAI": kode pemain tidak ditunggu sampai
    tuntas di sini, karena ia bisa sedang `await` janji yang ditepati timer
    maya — dan timer maya belum dimajukan. Menunggunya sampai tuntas berarti
    menunggu sesuatu yang baru terjadi SESUDAH baris ini.
  */
  for (const p of picu) {
    try {
      const el = window.document.querySelector(p.selektor)
      if (el) {
        el.dispatchEvent(new window.Event(p.jenis, { bubbles: true }))
      }
    } catch (e) {
      if (!galat) galat = e instanceof Error ? e.message : String(e)
    }
  }

  /*
    ==================================================================
    MENUNGGU KODE PEMAIN SAMBIL MEMAJUKAN WAKTU MAYA
    ==================================================================

    (terukur di docs/_temuan-m6-maju.md)

    Yang ditunggu adalah `pemainSelesai` — janji yang SELALU selesai, baik
    berhasil maupun gagal. Jadi galat pemain tidak lolos sebagai galat mesin,
    dan tidak ada penolakan yang tidak tertangani.

    `tunggu` adalah JUMLAH milidetik yang boleh dilewati, berdasarkan jeda
    timer TERPANJANG di soal itu (dihitung di `pemeriksa`). Selama masih ada
    `setTimeout` yang lebih panjang dari itu, jawabannya adalah "gagal" — bukan
    menunggu selamanya. Karena itu ada dua batas:

      1. `tunggu` — waktu MAYA yang boleh dilewati (deterministik, 0 ms nyata).
      2. `BATAS_TUNGGU_NYATA_MS` — waktu NYATA, hanya untuk janji yang tidak
         akan pernah selesai apa pun yang kita lakukan (mis. pemain lupa
         memanggil `selesai()`). Tanpa ini pemeriksaan menggantung dan pemain
         tidak pernah menerima jawaban.

    Urutan 5 langkah ini bukan pilihan gaya; ia yang membuat `await` pada janji
    bertimer bisa diputuskan:

      1. jalankan kode tanpa ditunggu
      2. beri kesempatan mencapai `await` pertama
      3. picu kejadian (di atas)
      4. majukan waktu maya
      5. tunggu hasilnya, berbatas
  */
  if (tunggu > 0) {
    try {
      waktuMaya.maju(tunggu)
    } catch (e) {
      if (!galat) galat = e instanceof Error ? e.message : String(e)
    }
  }

  /*
    ==================================================================
    WAKTU MAYA DIMAJUKAN BERULANG, BUKAN SEKALI
    ==================================================================

    (terukur di scripts/_uji-maju.ts kasus 5)

    Kode yang meng-`await` DUA janji bertimer berurutan:

        let a = await new Promise(function (selesai) {
          setTimeout(function () { selesai("A") }, 50)
        })
        let b = await new Promise(function (selesai) {
          setTimeout(function () { selesai("B") }, 50)
        })

    Timer untuk `b` BARU DIJADWALKAN sesudah timer untuk `a` menyala. Jadi satu
    kali `maju` hanya menyelesaikan `a`; `b` menunggu waktu berikutnya, dan
    pemeriksaan berakhir "tidak selesai" padahal kodenya BENAR.

    Karena itu pemajuan diulang beberapa kali, dan di antara pemajuan kita
    memberi kesempatan microtask berjalan (`setImmediate`) supaya kode pemain
    sempat menjadwalkan timer berikutnya.

    BATAS PUTARAN bukan pilihan gaya: tanpa batas, kode yang menjadwalkan timer
    tanpa henti membuat pemeriksaan tidak pernah selesai. Jumlahnya kecil
    (3) karena rangkaian `await` bertimer yang wajar di materi ini paling
    panjang tiga tahap, dan setiap putaran 0 ms nyata.
  */
  const PUTARAN_MAJU = 3
  const beriKesempatan = () => new Promise((r) => setImmediate(r))

  for (let putaran = 0; putaran < PUTARAN_MAJU && tunggu > 0; putaran += 1) {
    await beriKesempatan()
    // Berhenti lebih awal kalau kode pemain sudah selesai.
    const sudah = await Promise.race([
      pemainSelesai.then(() => 'SELESAI' as const),
      Promise.resolve('BELUM' as const),
    ])
    if (sudah === 'SELESAI') break
    try {
      waktuMaya.maju(tunggu)
    } catch (e) {
      if (!galat) galat = e instanceof Error ? e.message : String(e)
      break
    }
  }

  /*
    PEMICU TAMBAHAN: kejadian yang dijadwalkan timer maya.

    `waktuMaya.maju` hanya memanggil fungsi timer; kalau timer itu sendiri
    memicu `dispatchEvent`, pendengarnya berjalan sekarang dan janjinya masuk
    `janjiPendengar`. Jadi `janjiPendengar` harus dibaca ULANG sesudah `maju`,
    bukan hanya sekali sesudah `picu`.
  */
  const semuaJanji = [...janjiPendengar]
  const batasNyata = new Promise<'HABIS'>((r) =>
    setTimeout(() => r('HABIS'), BATAS_TUNGGU_NYATA_MS),
  )

  let habisWaktu = false
  const hasilPemain = await Promise.race([pemainSelesai, batasNyata])
  if (hasilPemain === 'HABIS') habisWaktu = true

  if (semuaJanji.length > 0) {
    const hasilPendengar = await Promise.race([
      Promise.allSettled(semuaJanji),
      batasNyata.then(() => 'HABIS' as const),
    ])
    if (hasilPendengar === 'HABIS') {
      habisWaktu = true
    } else {
      for (const h of hasilPendengar) {
        if (h.status === 'rejected' && !galat) {
          galat = h.reason instanceof Error ? h.reason.message : String(h.reason)
        }
      }
    }
  }

  if (galatPemain && !galat) galat = galatPemain

  if (habisWaktu && !galat) {
    /*
      PESAN UNTUK PEMAIN, bukan untuk penulis soal.

      Kasus yang paling mungkin: `await` sebuah janji yang tidak pernah
      ditepati (`new Promise(function (selesai) {})` tanpa memanggil
      `selesai`), atau menunggu timer yang lebih panjang daripada yang
      disediakan soal. Pemain perlu tahu itu, dan perlu tahu apa yang harus
      diperiksa.
    */
    galat =
      'Kode tidak selesai: masih ada pekerjaan yang menunggu. Periksa apakah ' +
      'setiap janji benar-benar ditepati (fungsi `selesai` dipanggil), dan ' +
      'apakah `await` tidak menunggu sesuatu yang tidak pernah datang.'
  }

  /*
    `htmlProperti`: `style` dan `value` DIPINDAHKAN KE ATRIBUT, pada dokumen
    yang sama, SETELAH `html` diambil.

    KENAPA BUKAN `cloneNode`: style dan value adalah objek/properti HIDUP, dan
    `cloneNode` menyalin ATRIBUT saja — ia membuang `el.style.color` yang
    diubah pemain. Percobaan pertama memakai clone, dan hasilnya
    `htmlProperti` identik dengan `html` sehingga level "ubah warna judul"
    selalu gagal.

    `html` DIAMBIL LEBIH DULU supaya ia tetap berisi apa yang DITULIS pemain,
    bukan hasil normalisasi.
  */
  const html = window.document.body.innerHTML

  for (const el of Array.from(window.document.querySelectorAll('*'))) {
    const gaya = (el as HTMLElement).style
    if (gaya && gaya.cssText) {
      el.setAttribute('style', gaya.cssText)
    }
    const nilai = (el as HTMLInputElement).value
    if (typeof nilai === 'string' && nilai !== '') {
      el.setAttribute('value', nilai)
    }
  }

  return { html, galat, htmlProperti: window.document.body.innerHTML }
}

function keTeks(v: unknown): string {
  if (typeof v === 'string') return v
  if (v === null) return 'null'
  if (v === undefined) return 'undefined'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  try {
    return JSON.stringify(v)
  } catch {
    return String(v)
  }
}

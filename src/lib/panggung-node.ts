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
    TIMER MAYA DI JALUR NODE — sama persis dengan `shim-dom.ts`.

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

  try {
    /*
      KODE PEMAIN DIBUNGKUS FUNGSI ASYNC — sama seperti `skrip-worker.ts`.

      Tanpa ini, `await` di tingkat atas gagal di jalur Node padahal berjalan di
      peramban. `document` diberikan sebagai parameter agar tidak bergantung
      pada `window` di lingkup modul.
    */
    const fn = new Function(
      'console',
      'document',
      'window',
      'setTimeout',
      'clearTimeout',
      `return (async () => {\n${kode}\n})()`,
    )
    await fn(consolePalsu, window.document, window, waktuMaya.setTimeout, waktuMaya.clearTimeout)
  } catch (e) {
    galat = e instanceof Error ? e.message : String(e)
  }

  /*
    MEMICU KEJADIAN setelah kode selesai — sama seperti sandbox peramban.
    Urutannya wajib sama: jalankan kode → picu → ambil HTML.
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

  if (janjiPendengar.length > 0) {
    const hasilPendengar = await Promise.allSettled(janjiPendengar)
    for (const h of hasilPendengar) {
      if (h.status === 'rejected' && !galat) {
        galat = h.reason instanceof Error ? h.reason.message : String(h.reason)
      }
    }
  }

  /*
    WAKTU MAYA DIMAJUKAN SESUDAH PICU, SEBELUM HTML DIAMBIL.

    Urutannya penting: handler event biasanya MENJADWALKAN timer, jadi waktu
    baru boleh dimajukan setelah pendengar berjalan — kalau tidak, tugas yang
    dijadwalkan handler tidak ikut dijalankan.

    Timer yang dijadwalkan handler `async` juga ikut, karena janji pendengar
    sudah ditunggu di atas: handler yang `await` sesuatu sebelum menjadwalkan
    timer sudah selesai lebih dulu.
  */
  if (tunggu > 0) {
    try {
      waktuMaya.maju(tunggu)
    } catch (e) {
      if (!galat) galat = e instanceof Error ? e.message : String(e)
    }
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

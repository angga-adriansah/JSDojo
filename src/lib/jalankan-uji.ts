/**
 * Penjalan kode untuk LINGKUNGAN TES saja.
 *
 * KENAPA BERKAS INI TERPISAH DAN TIDAK BOLEH DIPAKAI DI APLIKASI:
 *   Di produksi, kode pemain HANYA berjalan di browser di dalam
 *   `<iframe sandbox="allow-scripts">` + Web Worker (desain v4 �7.2). Server
 *   tidak pernah menjalankan kode pemain � itu janji keamanan, bukan
 *   preferensi.
 *
 *   Pagar kualitas �8 menuntut hal yang berbeda: solusi acuan dan jawaban
 *   keliru harus benar-benar DIJALANKAN untuk membuktikan pemeriksanya benar.
 *   Itu perlu penjalan kode di Node, dan itu hanya boleh ada di sini.
 *
 *   Karena itu berkas ini:
 *     - hanya diimpor lewat `await import()` di dalam jalur yang dipakai tes;
 *     - memakai `node:vm` dengan konteks TERISOLASI (bukan `eval` global);
 *     - memasang batas waktu, jadi kode yang mengulang tanpa henti tidak
 *       menggantungkan proses tes;
 *     - tidak menyediakan `require`, `fetch`, `process`, atau `fs`.
 *
 *   Bila di masa depan ada yang mengimpor berkas ini dari `src/app/`, itu
 *   tanda janji keamanan dilanggar. `tests/keamanan-periksa.test.ts`
 *   memeriksanya.
 */
import vm from 'node:vm'
import type { Pemeriksa } from './periksa'
import { namaVariabelDiperiksa } from './periksa'

/**
 * Halaman latihan seperti yang diterima jalur pemeriksaan.
 *
 * `server` DISERTAKAN karena materi M7 memasang `fetch` tiruan dari daftar
 * alamat soal — lihat `docs/_keputusan-m7-fetch.md`. Tanpa kunci ini, soal M7
 * harus menulis `fetch` sendiri di setiap kondisi `jalan`, dan mudah lupa di
 * satu level sehingga level itu mustahil lulus.
 */
export type PanggungUji = {
  html: string
  picu?: { selektor: string; jenis: string }[]
  tunggu?: number
  server?: Record<string, { status: number; isi: unknown; bukanJson?: string }>
}

/** Batas waktu satu kali menjalankan kode, dalam milidetik. */
const BATAS_MS = 2000

type HasilJalan = {
  log: string[]
  nilai: Record<string, unknown>
  galat?: string
  /**
   * Konteks `vm` tempat kode dijalankan.
   *
   * KENAPA DISIMPAN: pemeriksa `panggil` harus MEMANGGIL fungsi pemain di
   * dalam konteks yang sama dengan tempat ia dideklarasikan. `function
   * luasPersegi` di tingkat atas tidak menempel di objek global (sama seperti
   * `let`), jadi memanggilnya dari konteks lain akan gagal dengan
   * "luasPersegi is not defined" padahal fungsinya ada.
   */
  konteks?: vm.Context
}

function ubahKeTeks(nilai: unknown): string {
  if (typeof nilai === 'string') return nilai
  if (nilai === null) return 'null'
  if (nilai === undefined) return 'undefined'
  if (typeof nilai === 'number' || typeof nilai === 'boolean') return String(nilai)
  try {
    return JSON.stringify(nilai)
  } catch {
    return String(nilai)
  }
}

/**
 * Menjalankan kode di konteks terisolasi dan mengumpulkan hasilnya.
 *
 * `console.log` diganti versi yang menampung ke array � bukan mencetak ke
 * terminal, supaya keluarannya bisa dibandingkan.
 */
/**
 * Dokumen TIRUAN untuk jalur `vm`.
 *
 * KENAPA ADA � dan kenapa TIDAK memakai shim DOM yang asli:
 * `src/lib/sandbox/shim-dom.ts` sudah punya dokumen tiruan lengkap, TETAPI ia
 * berbentuk STRING JavaScript yang disuntikkan ke Web Worker, dan ia mengurai
 * HTML sungguhan. Memakainya di sini berarti mengimpor mesin sandbox peramban
 * ke dalam jalur Node � dua jalur yang sengaja dipisah (lihat komentar
 * `periksaDomDiNode`).
 *
 * Yang dibutuhkan di sini HANYA satu hal: baris DOM pemain tidak melempar,
 * supaya `pengambil` di bawahnya tetap berjalan. Tidak ada nilai yang dibaca
 * dari objek ini � HTML hasilnya tetap datang dari jsdom.
 *
 * Karena itu setiap metode mengembalikan simpul kosong yang menerima tulisan
 * apa pun. Kalau pemain memanggil metode yang belum ada di sini, ia melempar �
 * dan itu memang benar: metode itu tidak dikenal shim peramban juga, jadi
 * pemain harus tahu lebih awal.
 */
export function buatDokumenTiruan(): Record<string, unknown> {
  /*
    KUMPULAN HASIL HARUS BISA DIBERI INDEKS.

    `querySelectorAll` dulu mengembalikan `[]` � kosong. Akibat terukur: solusi
    acuan M3 level 20 ("Memilih satu dari kumpulan") gagal dengan "Cannot set
    properties of undefined (setting 'textContent')", karena `semuaKarya[1]`
    tidak ada. Padahal di peramban jawaban itu BENAR.

    Sekarang ia mengembalikan 8 simpul tiruan: cukup untuk indeks mana pun yang
    wajar dipakai materi (M3 memakai paling jauh `[2]`). Angka ini sengaja
    BUKAN tak terbatas � indeks di luar kumpulan sungguhan memang `undefined`
    di peramban, dan pemain harus melihat galatnya, bukan lolos diam-diam.

    Panjangnya tidak dipakai untuk memeriksa apa pun: pemeriksaan tetap
    dilakukan pada HTML dari jsdom.
  */
  const NILAI_SIMPUL_TIRUAN = 8

  /*
    SIMPUL HARUS DIINGAT PER SELEKTOR � BUKAN DIBUAT BARU TIAP PANGGILAN.

    Awalnya setiap `querySelector` mengembalikan objek BARU. Akibat terukur:
    solusi acuan M5 level 24 ("Melepas pendengar") GAGAL, dengan pesan yang
    menyesatkan � "#kotak seharusnya Kotak, tetapi Merah". Pemain memanggil

        document.querySelector("#merah").addEventListener("click", saatMerah)
        document.querySelector("#merah").removeEventListener("click", saatMerah)

    dan karena kedua panggilan mendapat objek BERBEDA, pendengar yang dilepas
    bukan pendengar yang dipasang. Di peramban keduanya menunjuk elemen yang
    SAMA, jadi jawaban itu benar.

    Jadi simpul di sini diingat per kunci selektor, dan pendengar disimpan per
    simpul: memasang lalu melepas benar-benar mencabut, persis seperti shim.
  */
  const ingatan = new Map<string, Record<string, unknown>>()

  /*
    LENGKAPI SAMA DENGAN SHIM PERAMBAN.

    `toggle` dulu TIDAK ada di sini, sementara di `shim-dom.ts` ia ada. Akibat
    terukur: solusi acuan M3 level 11 ("Membalik kelas") lulus di peramban
    tetapi GAGAL di rapor dengan "classList.toggle is not a function" � level
    yang mustahil, karena pemeriksa menyalahkan kode yang benar.

    Aturan yang dipakai: setiap metode yang ADA di shim harus ADA di sini,
    karena pemain menulis untuk shim. Sebaliknya, metode yang TIDAK ada di shim
    tidak boleh ada di sini � kalau ada, pemain bisa memakainya, lulus di
    rapor, lalu gagal di peramban.
  */
  let kelasTiruan = ''
  const daftarKelas = (): string[] => kelasTiruan.split(/\s+/).filter(Boolean)

  /** Pendengar per simpul � supaya pasang lalu lepas benar-benar mencabut. */
  const pendengarSimpul = new Map<Record<string, unknown>, Record<string, unknown[]>>()

  const simpul = (): Record<string, unknown> => {
    const aku: Record<string, unknown> = {
      textContent: '',
      innerHTML: '',
      style: {},
      classList: {
        add(k: string) {
          const d = daftarKelas()
          if (!d.includes(k)) d.push(k)
          kelasTiruan = d.join(' ')
        },
        remove(k: string) {
          kelasTiruan = daftarKelas()
            .filter((x) => x !== k)
            .join(' ')
        },
        contains: (k: string) => daftarKelas().includes(k),
        toggle(k: string) {
          if (daftarKelas().includes(k)) {
            kelasTiruan = daftarKelas()
              .filter((x) => x !== k)
              .join(' ')
            return false
          }
          const d = daftarKelas()
          d.push(k)
          kelasTiruan = d.join(' ')
          return true
        },
      },
      /*
        SELURUH METODE YANG ADA DI SHIM PERAMBAN HARUS ADA DI SINI.

        Berkas ini tidak bisa mengimpor `shim-dom.ts` (bentuknya string JS untuk
        Web Worker), jadi daftarnya ditulis ulang � dan daftar yang ditulis ulang
        SELALU menyimpang cepat atau lambat. Terukur: tiga level mustahil dibaca
        sebagai "kode pemain salah" padahal jawabannya benar:

          M3 L11  classList.toggle is not a function
          M3 L20  Cannot set properties of undefined (setting 'textContent')
          M4 L7   menu.insertBefore is not a function

        Pagar `tests/panggung-semua-materi.test.ts` sekarang membandingkan daftar
        di sini dengan daftar di shim, sehingga penyimpangan berikutnya tertangkap
        sebagai kesalahan mesin � bukan sebagai kesalahan pemain.
      */
      getAttribute: () => null,
      setAttribute() {},
      removeAttribute() {},
      querySelector: () => simpul(),
      querySelectorAll: () => Array.from({ length: NILAI_SIMPUL_TIRUAN }, () => simpul()),
      getElementsByTagName: () => Array.from({ length: NILAI_SIMPUL_TIRUAN }, () => simpul()),
      appendChild: (anak: unknown) => anak,
      insertBefore: (baru: unknown) => baru,
      removeChild: (anak: unknown) => anak,
      remove() {},
      replaceChildren() {},
      addEventListener(jenis: string, fungsi: unknown) {
        if (!pendengarSimpul.has(aku)) pendengarSimpul.set(aku, {})
        const daftar = pendengarSimpul.get(aku)!
        if (!daftar[jenis]) daftar[jenis] = []
        daftar[jenis].push(fungsi)
      },
      removeEventListener(jenis: string, fungsi: unknown) {
        const daftar = pendengarSimpul.get(aku)
        if (!daftar || !daftar[jenis]) return
        const pos = daftar[jenis].indexOf(fungsi)
        if (pos !== -1) daftar[jenis].splice(pos, 1)
      },
      dispatchEvent: () => true,
    }
    return aku
  }

  /** Simpul yang SAMA untuk selektor yang sama � seperti di peramban. */
  const simpulUntuk = (kunci: string): Record<string, unknown> => {
    const ada = ingatan.get(kunci)
    if (ada) return ada
    const baru = simpul()
    ingatan.set(kunci, baru)
    return baru
  }

  const dokumen = simpul()
  /*
    KUMPULAN HASIL HARUS BISA DIBERI INDEKS.

    `querySelectorAll` dulu mengembalikan `[]` � kosong. Akibat terukur: solusi
    acuan M3 level 20 ("Memilih satu dari kumpulan") gagal dengan "Cannot set
    properties of undefined (setting 'textContent')", karena `semuaKarya[1]`
    tidak ada. Padahal di peramban jawaban itu BENAR.

    Sekarang ia mengembalikan 8 simpul tiruan: cukup untuk indeks mana pun yang
    wajar dipakai materi (M3 memakai paling jauh `[2]`). Angka ini sengaja
    BUKAN tak terbatas � indeks di luar kumpulan sungguhan memang `undefined`
    di peramban, dan pemain harus melihat galatnya, bukan lolos diam-diam.

    Panjangnya tidak dipakai untuk memeriksa apa pun: pemeriksaan tetap
    dilakukan pada HTML dari jsdom.

    `querySelector`/`getElementById` memakai `simpulUntuk` supaya selektor yang
    SAMA memberi simpul yang SAMA � syarat agar pasang-lalu-lepas pendengar
    (M5 level 24) bekerja.
  */
  dokumen.querySelector = (selektor: string) => simpulUntuk(String(selektor))
  dokumen.querySelectorAll = (selektor: string) =>
    Array.from({ length: NILAI_SIMPUL_TIRUAN }, (_, i) =>
      simpulUntuk(`${String(selektor)}[${i}]`),
    )
  dokumen.getElementById = (id: string) => simpulUntuk(`#${String(id)}`)
  dokumen.getElementsByTagName = (tag: string) =>
    Array.from({ length: NILAI_SIMPUL_TIRUAN }, (_, i) =>
      simpulUntuk(`${String(tag)}[${i}]`),
    )
  dokumen.createElement = () => simpul()
  dokumen.createTextNode = () => simpul()
  dokumen.body = simpulUntuk('#body')
  dokumen.documentElement = simpulUntuk('#html')
  return dokumen
}

async function jalankan(
  kode: string,
  namaYangDiambil: string[],
  dengan: Record<string, unknown> = {},
  /**
   * Nama fungsi yang akan DIPANGGIL pemeriksa `panggil`.
   *
   * KENAPA HARUS DIKETAHUI DI SINI: kode pemain hidup di dalam pembungkus
   * `(async function () { � })()`, sehingga fungsinya tidak bisa dijangkau dari
   * tingkat atas konteks. `pengambil` yang berjalan DI DALAM pembungkus harus
   * menyalinnya ke `globalThis.__fungsi` agar bisa dipanggil dari luar.
   */
  namaFungsiDiperiksa?: string,
  /**
   * Pasang `document` TIRUAN di konteks `vm`.
   *
   * ==================================================================
   * CACAT YANG DICEGAH (terukur di M8: enam level menolak jawaban BENAR)
   * ==================================================================
   *
   * Jalur `vm` � satu-satunya jalur yang BISA mengambil variabel pemain � tidak
   * punya `document`. Akibatnya kode yang mengubah DOM melempar
   * `document is not defined` SEBELUM `pengambil` berjalan, `__kumpul` tetap
   * kosong, dan pemeriksa melaporkan
   *
   *     Variabel "total" tidak ditemukan.
   *
   * padahal `total` ADA dan DOM-nya sudah benar. Pesan itu menunjuk ke tempat
   * yang salah: pemain akan menghapus baris `document` yang justru diminta soal.
   *
   * MENGAPA TIDAK DIPERBAIKI DENGAN try/finally ATAU PENGAMBIL CADANGAN DI catch:
   * sudah DIUKUR dan semuanya gagal (scripts/_selidik-m8-bentuk.ts dan
   * _selidik-m8-bentuk2.ts). `let`/`const` hanya terlihat di blok tempat ia
   * dideklarasikan; begitu blok itu dilewati karena galat, nama itu tidak ada di
   * blok lain � bahkan `typeof` melempar TDZ. Terukur: {"total":41500} ? {}.
   *
   * MENGAPA TIRUAN, BUKAN jsdom: menjalankan jsdom di sini berarti mengimpor
   * jsdom di setiap pemeriksaan `nilai`, memperlambat semua level, dan
   * mencampur dua jalur yang sengaja dipisah. Tiruan di bawah hanya perlu
   * "tidak melempar"; hasil HTML-nya tetap diambil dari jsdom lewat
   * `periksaDomDiNode`. Terukur: dengan tiruan minimal ini, variabel kembali
   * terbaca dan seluruh 25 level M8 lulus.
   *
   * `document` tiruan HANYA dipasang bila soalnya memang punya halaman
   * latihan. Level variabel/array biasa tidak mendapatkannya, supaya pemain
   * tidak bisa memakai `document` di materi yang tidak mengajarkannya.
   */
  pakaiDokumenTiruan = false,
  /**
   * ==================================================================
   * NILAI SUNTIKAN BERUPA FUNGSI — dipasang sebagai PROPERTI KONTEKS `vm`
   * ==================================================================
   *
   * KENAPA ADA (cacat terukur saat menulis M7)
   *
   * `jalankanKodeUntukUji` menjalankan kode pemain di jalur `vm` LEBIH DULU
   * untuk semua pemeriksa, bahkan yang akhirnya diperiksa lewat jsdom. Jalur
   * `vm` tidak punya `fetch`, jadi kode M7 berhenti dengan
   *
   *     Kode berhenti karena galat: fetch is not defined
   *
   * SEBELUM sempat sampai ke jalur jsdom yang punya `fetch` tiruan. Terukur
   * (scripts/_uji-fetch-pisah.ts): pemeriksa `dom` gagal, pemeriksa `jalan`
   * lulus — karena `jalan` tidak melewati titik ini.
   *
   * KENAPA BUKAN `dengan`: `dengan` diubah menjadi `let nama = <JSON>`, dan
   * `JSON.stringify` mengubah fungsi menjadi `undefined`. Terukur: nilai
   * suntikan berupa fungsi hilang tanpa galat. `dengan` juga sengaja menolak
   * deklarasi pemain untuk nama yang sama, aturan yang tidak berlaku di sini.
   *
   * KENAPA PROPERTI KONTEKS CUKUP: yang disuntikkan adalah fungsi `fetch`
   * tiruan yang sudah jadi — tidak ada pemeriksaan yang membaca "apakah ini
   * `let` atau `var`", jadi perbedaan `let`/properti konteks tidak berarti.
   */
  suntikan?: Record<string, unknown>,
): Promise<HasilJalan> {
  const log: string[] = []
  const nilai: Record<string, unknown> = {}

  const consolePalsu = {
    log: (...argumen: unknown[]) => {
      // Sama seperti console.log asli: beberapa argumen digabung dengan spasi.
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    error: (...argumen: unknown[]) => {
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    warn: () => {},
    info: () => {},
  }

  const kotak = {
    console: consolePalsu,
    // Tidak ada require, process, fetch, fs � hanya yang dibutuhkan materi
    // P1�M7. Percobaan memakai yang tidak ada akan melempar galat, dan itu
    // memang yang diinginkan.
  } as Record<string, unknown>

  /*
    `setTimeout`/`clearTimeout` DI JALUR `vm`.
    ==================================================================

    CACAT YANG DICEGAH (terukur di scripts/_cek-api-m6-baru.ts)

    Jalur ini yang mengambil variabel pemain, dan ia berjalan SEBELUM jalur DOM.
    Tanpa `setTimeout` di sini, setiap kode pemain yang memakai timer berhenti
    dengan "setTimeout is not defined" � padahal jawabannya BENAR, dan padahal
    di peramban fungsi itu ADA. Lima bentuk uji M6 gagal karenanya.

    KENAPA TIMER MAYA, BUKAN `setTimeout` NODE: timer nyata membuat PERIKSA
    bergantung waktu dinding dan hasilnya tidak deterministik, sementara proyek
    ini mensyaratkan PERIKSA di bawah 50 ms dan hasil yang sama setiap kali.
    Timer maya di sini AKAN SAMA dengan timer maya di `shim-dom.ts` dan
    `panggung-node.ts`: tugas dicatat, lalu dijalankan saat waktu dimajukan.

    Bedanya di jalur ini waktu TIDAK dimajukan � jalur `vm` hanya mengambil
    variabel, dan pemeriksaan DOM sesungguhnya terjadi di jalur DOM yang punya
    `panggung.tunggu`. Jadi tugas timer di sini tidak pernah berjalan, dan itu
    memang benar: nilai yang dibaca jalur ini tidak boleh bergantung pada timer.

    Batas waktu `__tunggu` memakai `__batasSetTimeout`/`__batasClearTimeout`
    (versi Node) supaya penunggunya sendiri tidak ikut tertahan timer maya.
  */
  ;(kotak as Record<string, unknown>).__batasSetTimeout = setTimeout
  ;(kotak as Record<string, unknown>).__batasClearTimeout = clearTimeout
  ;(kotak as Record<string, unknown>).setTimeout = () => 0
  ;(kotak as Record<string, unknown>).clearTimeout = () => undefined

  if (pakaiDokumenTiruan) {
    kotak.document = buatDokumenTiruan()
  }

  const namaDengan = Object.keys(dengan)

  /*
    SUNTIKAN FUNGSI DIPASANG SEBAGAI PROPERTI KONTEKS.

    Lihat catatan pada parameter `suntikan` di tanda tangan fungsi ini:
    `dengan` tidak bisa dipakai karena `JSON.stringify(fungsi)` menghasilkan
    `undefined`, dan `fetch` tiruan M7 memang sebuah fungsi.
  */
  if (suntikan) {
    for (const [nama, nilaiSuntikan] of Object.entries(suntikan)) {
      kotak[nama] = nilaiSuntikan
    }
  }

  /*
    NILAI SUNTIKAN untuk pemeriksa `jalan`.

    Disuntikkan sebagai `let` di AWAL kode, bukan sebagai properti konteks:
    variabel tingkat atas yang ditulis dengan `let` di dalam `vm.Script` TIDAK
    menempel ke objek global (itulah yang dipakai `jalankanKodeUntukUji` untuk
    membedakan `let` dari `var`). Menaruhnya di objek konteks akan membuatnya
    terlihat seperti `var`, dan pemeriksa bisa salah menyimpulkan.

    Deklarasi pemain untuk nama yang sama DITOLAK, sama seperti di sandbox
    peramban � kalau tidak, nilai suntikan tertimpa dan kedua jalan jadi sama.
  */
  let kodeFinal = kode
  if (namaDengan.length > 0) {
    for (const nama of namaDengan) {
      const pola = new RegExp(`\\b(?:let|const|var)\\s+${nama}\\b`)
      if (pola.test(kode)) {
        return {
          log,
          nilai,
          galat: `Variabel ${nama} sudah disiapkan soal dengan nilai awal. Jangan menulis let/const/var untuk variabel itu.`,
        }
      }
    }
    const awal = namaDengan
      .map((nama) => `let ${nama} = ${JSON.stringify(dengan[nama])};`)
      .join('\n')
    kodeFinal = `${awal}\n${kode}`
  }

  const konteks = vm.createContext(kotak)

  /*
    PEMBUNGKUS ASYNC � WAJIB, DAN HARUS SAMA DENGAN SANDBOX PERAMBAN.

    ==================================================================
    CACAT YANG DICEGAH (terukur lewat scripts/_cek-m6m7-sandbox.ts)
    ==================================================================

    Sebelum ini, kode pemain dijalankan apa adanya lewat
    `new vm.Script(kodeFinal)`. Itu SCRIPT BIASA, bukan fungsi async, sehingga
    setiap `await` di tingkat atas gagal dengan

        await is only valid in async functions and the top level bodies of modules

    22 dari 28 kasus async/await GAGAL karenanya. Yang berbahaya: sandbox
    PERAMBAN (`skrip-worker.ts`) sudah membungkus kode dengan
    `return (async function () { ... })()`, jadi di layar await BEKERJA.
    Dua jalur pemeriksa jadi berbeda � persis yang dilarang proyek ini.
    Akibat yang akan terjadi tanpa perbaikan: materi M6/M7 lolos semua tes
    Node, lalu di peramban hasilnya berbeda, atau sebaliknya.

    CARA MEMBUNGKUS: `return (async function () { kode; return __kumpul })()`
    dijalankan sebagai script. `return` di tingkat atas script sah di dalam
    `vm.Script` karena dibungkus oleh pembungkus modul internal V8? TIDAK �
    karena itu pembungkusnya ditulis sebagai ekspresi yang langsung dipanggil:

        var __kumpul = {};
        (async function () { kode; __kumpul.x = x; })()
          .then(...)

    Sayangnya cara itu membuat `let` pemain tidak terlihat dari luar. Karena
    itu pengambilan variabel dilakukan DI DALAM fungsi async yang sama
    (persis seperti `pengambil` di skrip-worker.ts), dan hasilnya dikumpulkan
    ke `__kumpul` yang menempel di objek global.
  */
  const namaAmbil = namaYangDiambil
  const pengambil = namaAmbil
    .map(
      (nama) =>
        /*
          MEMBEDAKAN `let` DARI PENETAPAN TANPA DEKLARASI � DI DALAM FUNGSI.

          ================================================================
          BUG NYATA YANG DICEGAH (terukur lewat scripts/_isolasi-penyebab.ts)
          ================================================================

          Kode pemain dibungkus `async function` supaya `await` bisa dipakai
          (materi M6/M7). Akibat sampingnya: `let nama = "Budi"` dan
          `nama = "Budi"` SAMA-SAMA terlihat sebagai nilai yang ada, sehingga
          pemeriksaan "Apakah ini variabel atau cuma properti global?"
          tidak bisa lagi dilakukan dari luar � keduanya berakhir di
          `__kumpul`.

          Terukur, tanpa pemeriksaan ini:
              kode `nama = "Budi"` (tanpa let)  ? lulus=true   ? SALAH
              kode `let alamat`                 ? "tidak ditemukan" ? SALAH

          Yang benar (sama dengan versi sebelum pembungkus async ada):
            syarat 1: `globalThis[nama]` harus undefined
                      ? menolak `nama = "Budi"` dan `var`, karena keduanya
                        menempel di objek global. Terukur: tanpa deklarasi
                        menghasilkan "string", `let` menghasilkan "undefined".
            syarat 2: menyentuh `nama` TIDAK melempar
                      ? membedakan "dideklarasikan tapi kosong" dari "tidak ada".

          Pemeriksaan ini dijalankan DI DALAM fungsi yang sama, karena hanya di
          sana `let` pemain terlihat. Hasilnya: nama yang menempel di global
          TIDAK dimasukkan ke `__kumpul`, sehingga pemeriksa melaporkannya
          "tidak ditemukan" � persis perilaku versi sebelumnya.
        */
        `try {
  if (typeof globalThis[${JSON.stringify(nama)}] !== 'undefined') {
    // menempel di objek global -> bukan let, jangan diambil
  } else {
    const __nilai = ${nama}
    // PENANDA "ADA TAPI KOSONG".
    // JSON.stringify(undefined) menghasilkan undefined, dan menetapkannya tidak
    // menyimpan apa pun � sehingga deklarasi tanpa nilai (mis. let alamat)
    // terlaporkan "tidak ditemukan", padahal variabelnya ADA dan kesalahannya
    // lain (nilainya kosong). Tanpa penanda ini dua kesalahan berbeda itu
    // memperoleh pesan yang sama, dan pemain memperbaiki yang salah.
    if (typeof __nilai === 'undefined') {
      __kumpul[${JSON.stringify(nama)}] = null
    } else if (typeof __nilai === 'function') {
      // FUNGSI TIDAK BISA DI-JSON.
      // JSON.stringify(fungsi) menghasilkan undefined dan JSON.parse(undefined)
      // MELEMPAR � dulu galat itu tertelan catch, sehingga fungsi yang BENAR
      // (materi P5) dilaporkan "belum ada di kodemu". Terukur: P5 level 1
      // "Membuat fungsi pertama" gagal �8-1.
      // Fungsi disalin APA ADANYA ke __kumpul dan, bila ini fungsi yang sedang
      // diperiksa, juga ke globalThis.__fungsi � satu-satunya cara menjangkaunya
      // dari luar pembungkus async. Sengaja TIDAK dipanggil di sini: memanggil
      // saat pengambilan menjalankan efek samping sebelum pemeriksa siap.
      __kumpul[${JSON.stringify(nama)}] = __nilai
      ${
        nama === namaFungsiDiperiksa
          ? 'globalThis.__fungsi = __nilai'
          : '// bukan fungsi yang diperiksa soal ini'
      }
    } else {
      __kumpul[${JSON.stringify(nama)}] = JSON.parse(JSON.stringify(__nilai))
    }
  }
} catch (e) {
  // menyentuh nama melempar = benar-benar tidak dideklarasikan -> tidak diambil
}`,
    )
    .join('\n')

  /*
    PENUNGGU YANG BENAR-BENAR DITUNGGU.

    Dua hal harus dipenuhi sekaligus, dan keduanya pernah gagal:

    1. Harus menunggu janji `__selesai` SELESAI, bukan sekadar memberi beberapa
       putaran microtask. Karena itu yang ditunggu adalah janji itu sendiri.
    2. Harus berhenti walau janji TIDAK PERNAH selesai (mis.
       `new Promise(() => {})`), supaya tes tidak menggantung.

    Kalau batas waktu tercapai lebih dulu, itu BUKAN galat pemain: kode yang
    menunggu sesuatu yang tidak pernah datang memang tidak bisa diperiksa, dan
    pesannya harus menyebut sebabnya, bukan menyalahkan variabel yang kosong.

    CATATAN PENULISAN: komentar ini harus berada DI LUAR template literal di
    bawah. Backtick di dalam template literal menutup stringnya, dan itu sudah
    membuat berkas ini gagal diurai sekali.
  */
  const program = `globalThis.__kumpul = {};
globalThis.__galatPemain = null;
globalThis.__selesai = (async function () {
${kodeFinal}
${pengambil}
})().then(function () { return null }, function (e) {
  globalThis.__galatPemain = e && e.message ? e.message : String(e);
  return null;
});
globalThis.__tunggu = function () {
  var BATAS = ${BATAS_MS};
  return new Promise(function (selesai) {
    var sudah = false;
    var akhiri = function () { if (sudah) return; sudah = true; selesai(); };
    var pengawas = globalThis.__batasSetTimeout(akhiri, BATAS);
    globalThis.__selesai.then(
      function () { globalThis.__batasClearTimeout(pengawas); akhiri(); },
      function () { globalThis.__batasClearTimeout(pengawas); akhiri(); }
    );
  });
};
globalThis.__galatAsync = function () { return globalThis.__galatPemain || null; };
`

  try {
    // Dijalankan sebagai SCRIPT (bukan modul) supaya konteks `vm` tetap dipakai.
    // `await` di dalamnya hidup di dalam `async function`, jadi sah.
    new vm.Script(program, { filename: 'kode-pemain.js' }).runInContext(konteks, { timeout: BATAS_MS })
  } catch (e) {
    return { log, nilai, galat: e instanceof Error ? e.message : String(e) }
  }

  /*
    MENUNGGU JANJI SELESAI � DAN KALI INI BENAR-BENAR DITUNGGU.

    ==================================================================
    CACAT YANG DICEGAH (terukur: SELURUH await dan .then gagal)
    ==================================================================

    Versi sebelumnya menyimpan penunggu ke `kotak.__tunggu` lalu LANGSUNG
    membaca variabel. `__tunggu` tidak pernah di-await oleh siapa pun � grep
    menemukan dua penulis dan NOL pembaca. Akibatnya janji pemain hanya
    ditunggu oleh microtask yang kebetulan sempat berjalan sebelum pembacaan.

    Terukur di scripts/_selidik-tunggu.ts, jawaban BENAR ditolak:

        let hasil = 0
        await Promise.resolve()
        hasil = 7                    ->  "Variabel hasil tidak ditemukan"

    bahkan `.then` TUNGGAL pun gagal, bukan hanya yang berantai seperti
    tercatat sebelumnya. Artinya SELURUH materi M6 (Promise & await) mustahil
    diselesaikan, dan pesannya menyalahkan pemain ("variabel tidak ditemukan")
    padahal variabelnya ada � hanya belum sempat diisi.

    `jalankan` sekarang `async` supaya bisa benar-benar menunggu. Ini bukan
    pilihan gaya: satu-satunya cara menunggu microtask adalah memberi kendali
    kembali ke event loop, dan itu hanya bisa dari fungsi async.
  */
  const janji = kotak.__selesai as Promise<string | null> | undefined
  let galatAsync: string | null = null
  if (janji && typeof janji.then === 'function') {
    const penunggu = kotak.__tunggu as (() => Promise<void>) | null

    if (penunggu) {
      /*
        BATAS WAKTU NYATA, bukan jumlah putaran.

        `kumpulSelesai` memutar `setImmediate` sampai janji selesai ATAU batas
        waktu habis. Tanpa batas, `await` pada janji yang tidak pernah selesai
        (mis. `new Promise(() => {})`) akan menggantung tes selamanya. Materi
        tidak boleh menulis level seperti itu, tetapi mesin tidak boleh
        bergantung pada kebaikan penulis soal.
      */
      await penunggu()
    }

    galatAsync = (kotak.__galatAsync as (() => string | null) | undefined)?.() ?? null
  }

  for (const nama of namaYangDiambil) {
    try {
      /*
        PENGAMBILAN NILAI DARI `__kumpul`.

        Dulu nilai dibaca langsung dari konteks (`runInContext(nama)`), dan itu
        bekerja selama variabel pemain berada di tingkat atas script. Sekarang
        kode dibungkus `async function`, sehingga `let`/`const` pemain hidup di
        lingkup FUNGSI ITU dan tidak terlihat dari luar. Karena itu nilainya
        sudah dikumpulkan oleh `pengambil` di dalam fungsi yang sama.

        PEMBEDAAN `let` DARI PENETAPAN TANPA DEKLARASI TETAP BERLAKU:
        `pengambil` hanya membaca nama yang memang bisa disentuh tanpa galat.
        Nama yang tidak pernah dideklarasikan tidak masuk `__kumpul`, sehingga
        pemeriksa melaporkannya "tidak ditemukan" � sama seperti sebelumnya.
      */
      const adaDiKumpul = vm.runInContext(
        `Object.prototype.hasOwnProperty.call(globalThis.__kumpul || {}, ${JSON.stringify(nama)})`,
        konteks,
        { timeout: BATAS_MS },
      )
      if (!adaDiKumpul) continue

      const diambil = vm.runInContext(`globalThis.__kumpul[${JSON.stringify(nama)}]`, konteks, {
        timeout: BATAS_MS,
      })
      // Sudah disalin lewat JSON di dalam sandbox; tidak memegang referensi.
      nilai[nama] = diambil
    } catch {
      // Tidak terbaca = pemeriksa akan melaporkannya sebagai tidak ditemukan.
    }
  }

  return { log, nilai, galat: galatAsync ?? undefined, konteks }
}

/**
 * Menjalankan kode lalu memeriksanya. Dipakai HANYA oleh tes pagar kualitas.
 *
 * KENAPA VARIABEL DIAMBIL DENGAN `typeof` DULU:
 *   Pada percobaan pertama, `nama = "Budi"` (tanpa `let`) LULUS, karena di
 *   dalam `vm` penetapan tanpa deklarasi menjadi properti global, sehingga
 *   `runInContext('nama')` menemukannya. Akibatnya pemeriksa tidak bisa
 *   membedakan "membuat variabel" dari "menempel properti di objek global" �
 *   padahal materi P1 justru mengajarkan `let`. Karena itu keberadaan
 *   variabel diperiksa dengan `typeof`, yang MELOMPAR galat untuk nama yang
 *   benar-benar belum pernah dideklarasikan.
 */
export async function jalankanKodeUntukUji(
  pemeriksa: Pemeriksa,
  kode: string,
  /**
   * Halaman latihan (materi DOM). WAJIB untuk pemeriksa `dom` � tanpa ini
   * tidak ada DOM yang bisa dijalankan dan pemeriksaan ditolak dengan pesan
   * yang menyebut soal, bukan diluluskan diam-diam.
   */
  panggung?: PanggungUji | null,
  /**
   * Nilai yang disuntikkan ke kode pemain (parameter `new Function`).
   *
   * Dipakai `jalan` untuk `dom`, dan dipakai soal M7 untuk memasang `fetch`
   * tiruan. `undefined` berarti tidak ada suntikan sama sekali � perilaku lama
   * tidak berubah.
   */
  suntikan?: Record<string, unknown>,
): Promise<{ lulus: boolean; pesan?: string }> {
  /*
    `fetch` TIRUAN DIPASANG OTOMATIS BILA SOAL MENYEDIAKAN DAFTAR ALAMAT.

    KENAPA OTOMATIS, BUKAN DISEBUT PER LEVEL: kalau soal harus menulis `fetch`
    sendiri di dalam `dengan`, nama itu bisa bentrok dengan variabel pemain dan
    membuat soal gagal pada kondisi kedua dengan pesan membingungkan; mudah lupa
    di satu level sehingga level itu mustahil lulus; dan harus diulang di SETIAP
    kondisi `jalan`.

    Dengan dipasang di sini, seluruh level M7 cukup mengisi `panggung.server`.
    Suntikan eksplisit MENANG, supaya tes masih bisa memasang tiruannya sendiri.
  */
  const suntikanEfektif = panggung?.server
    ? { fetch: (await import('./fetch-tiruan')).buatFetchTiruan(panggung.server), ...suntikan }
    : suntikan
  /*
    PEMERIKSA `jalan` — kode dijalankan SEKALI PER KONDISI.

    Inilah yang membuat materi percabangan bisa diuji jujur: pemain yang
    menulis `if (true) console.log("dewasa")` akan gagal pada kondisi kedua,
    karena cabang `else`-nya tidak pernah menghasilkan apa pun.
  */
  if (pemeriksa.tipe === 'jalan') {
    for (const satu of pemeriksa.jalan) {
      const syarat = Object.entries(satu.dengan)
        .map(([nama, nilai]) => `${nama} = ${ubahKeTeks(nilai)}`)
        .join(', ')

      /*
        ==================================================================
        `jalan` DENGAN `harap` BERISI `dom` � CACAT YANG DICEGAH
        ==================================================================

        (terukur di docs/_temuan-m6-tulis-mati.md, scripts/_selidik-jalan-panggung.ts)

        MASALAH YANG HARUS DIPECAHKAN: pemeriksa `dom` hanya bertanya "elemen ini
        berisi apa?", sehingga jawaban yang MENULIS JAWABANNYA MATI lulus:

            document.querySelector("#pesan").textContent = "siap"

        Kode itu tidak memakai janji sama sekali � materinya tidak dipelajari �
        tetapi hasil akhirnya cocok. Terukur: 20 `salahUmum` M6 diterima sebagai
        benar karena pola ini.

        SATU-SATUNYA cara membedakannya TANPA membaca sumber kode adalah
        memberi MASUKAN BERBEDA dan menuntut KELUARAN BERBEDA. Itu tepat yang
        dilakukan `jalan`: kode dijalankan sekali per kondisi, dengan nilai
        suntikan berbeda.

        Tetapi `jalan` dan `dom` dulu tidak bisa dipakai bersama: `jalan`
        memakai `jalankan()` yang tidak punya DOM ("document is not defined"),
        dan `dom` tidak menyuntikkan nilai ("benih is not defined").

        Karena itu di sini `dom` di dalam `jalan` dijalankan lewat jalur DOM
        (`periksaDomDiNode`) dengan nilai suntikan yang sama. Yang perlu
        disuntikkan adalah `namaVariabelDiperiksa(satu.harap)` DITAMBAH kunci
        `satu.dengan` � tanpa yang kedua, nilainya tidak sampai ke pemain.

        KENAPA TIDAK MERUSAK LEVEL LAIN: terukur 0 dari 50 level `jalan` yang
        sudah ada memakai `panggung` atau `dom` di dalam `harap`
        (scripts/_hitung-jalan-panggung.ts). Jadi cabang ini murni tambahan.
      */
      if (panggung && memakaiDom(satu.harap)) {
        const dalam = await periksaDomDiNode(
          satu.harap as Extract<Pemeriksa, { tipe: 'dom' | 'banyak' }>,
          kode,
          panggung,
          /* Suntikan dari soal DITAMBAH nilai `dengan`, supaya `fetch` tiruan
             (M7) tetap tersedia di dalam kondisi mana pun. `dengan` menang bila
             namanya bentrok, karena itu yang menentukan kondisi. */
          { ...suntikanEfektif, ...satu.dengan },
        )
        if (!dalam.lulus) {
          return {
            lulus: false,
            pesan: `Dengan ${syarat} � ${dalam.pesan ?? 'hasilnya belum sesuai.'}`,
          }
        }
        continue
      }

      const namaDiambil = namaVariabelDiperiksa(satu.harap)
      const hasil = await jalankan(kode, namaDiambil, satu.dengan)

      if (hasil.galat) {
        return { lulus: false, pesan: `Dengan ${syarat} � kode berhenti karena galat: ${hasil.galat}` }
      }

      const hasilDalam = periksaLangsung(satu.harap, hasil)
      if (!hasilDalam.lulus) {
        return {
          lulus: false,
          pesan: `Dengan ${syarat} � ${hasilDalam.pesan ?? 'hasilnya belum sesuai.'}`,
        }
      }
    }
    return { lulus: true }
  }

  /*
    PEMERIKSA `panggil` � kode dijalankan sekali, lalu fungsinya DIPANGGIL
    untuk tiap kasus.

    KENAPA HARUS MENJALANKAN ULANG PER KASUS, BUKAN SEKALI: fungsi yang memakai
    variabel di luar dirinya (mis. `function bayar(h){ return h + pajak }`)
    butuh keadaan awal yang sama setiap kali. Menjalankan ulang membuat tiap
    kasus berangkat dari keadaan yang identik, sehingga hasilnya adil.
  */
  if (pemeriksa.tipe === 'panggil') {
    for (const satu of pemeriksa.kasus) {
      /*
        NAMA FUNGSINYA IKUT DIAMBIL.

        ==================================================================
        CACAT YANG DICEGAH (terukur: 9 tes periksa-panggil merah)
        ==================================================================

        `namaVariabelDiperiksa` sengaja TIDAK mengembalikan nama fungsi (lihat
        komentarnya: "nama FUNGSINYA tetap tidak boleh masuk ke sini" � karena
        dulu JSON.stringify(fungsi) menghasilkan undefined dan dilaporkan
        "variabel tidak ditemukan").

        Tetapi sejak kode pemain dibungkus `async function`, fungsi pemain
        TIDAK terlihat dari tingkat atas konteks. Satu-satunya cara
        menjangkaunya adalah menyalinnya lewat `pengambil`, dan `pengambil`
        hanya menyalin nama yang ADA di daftar ini. Jadi nama fungsinya wajib
        ikut � penanganan fungsinya sekarang aman (disalin apa adanya, bukan
        di-JSON).

        Tanpa ini: P5-1 "Membuat fungsi pertama" GAGAL walau solusinya benar.
      */
      const namaDiambil = Array.from(new Set([...namaVariabelDiperiksa(satu.harap), pemeriksa.fungsi]))
      const hasil = await jalankan(kode, namaDiambil, {}, pemeriksa.fungsi)
      const bahan = satu.argumen.map(ubahKeTeks).join(', ')

      if (hasil.galat) {
        return {
          lulus: false,
          pesan: `Kalau bahannya ${bahan} � kode berhenti karena galat: ${hasil.galat}`,
        }
      }

      /*
        Memanggil fungsinya di dalam konteks yang SAMA dengan kode pemain.

        ==================================================================
        FUNGSI PEMAIN HIDUP DI DALAM PEMBUNGKUS async � CACAT YANG DICEGAH
        ==================================================================

        GEJALA TERUKUR (tests/konten.test.ts �8-1, P5-1 "Membuat fungsi pertama"):

            solusi acuan GAGAL � Fungsi "sapa" belum ada di kodemu.

        padahal `__kumpul` DIUKUR berisi `sapa` sebagai fungsi dan `sapa()`
        mengembalikan "Halo, petualang!" dengan benar.

        Sebabnya: kode pemain dibungkus

            (async function () { <kode pemain> })()

        supaya `await` di tingkat atas bisa dipakai (materi M6/M7). Akibatnya
        `function sapa() {}` dan `const sapa = �` hidup di lingkup FUNGSI itu,
        sedangkan `vm.runInContext('typeof sapa === "function" �')` berjalan di
        TINGKAT ATAS konteks dan tidak melihatnya.

        CARA YANG BENAR (dua langkah, bukan satu):
          1. `pengambil` � yang SUDAH berjalan di dalam pembungkus � menyalin
             fungsinya ke `globalThis.__fungsi`. Ini tidak boleh memanggilnya:
             memanggil saat pengambilan akan menjalankan efek samping fungsi
             sebelum pemeriksa siap.
          2. Di sini kita MEMANGGIL `__fungsi` dari luar, sekali per kasus.

        KENAPA BUKAN MEMANGGIL DI DALAM PEMBUNGKUS: `panggil` dijalankan SEKALI
        PER KASUS, dan tiap kasus butuh kode pemain dijalankan ulang. Memanggil
        di dalam pembungkus berarti memanggil sebelum `hasil` ada.
      */
      const panggilan = `
globalThis.__hasil = (function () {
  try {
    if (typeof __fungsi !== 'function') return { ok: false, alasan: '__bukan_fungsi__' }
    return { ok: true, nilai: __fungsi(${satu.argumen.map((a) => JSON.stringify(a)).join(', ')}) }
  } catch (e) {
    return { ok: false, alasan: (e && e.message) ? e.message : String(e) }
  }
})()
`
      let kembalian: unknown
      try {
        if (!hasil.konteks) {
          return { lulus: false, pesan: 'Kode belum sempat dijalankan. Coba lagi.' }
        }
        kembalian = vm.runInContext(panggilan, hasil.konteks, { timeout: BATAS_MS })
      } catch (e) {
        return {
          lulus: false,
          pesan: `Fungsi "${pemeriksa.fungsi}" belum bisa dipanggil: ${
            e instanceof Error ? e.message : String(e)
          }`,
        }
      }

      /*
        FUNGSI YANG TIDAK ADA DISEBUT NAMANYA � dan diperiksa SEBELUM hasilnya.

        Kenapa di sini DAN di `periksaPanggil`: dua jalur ini berbeda.
        - Jalur peramban memakai `periksaPanggil` (menerima hasil per kasus).
        - Jalur Node (tes & pagar �8) memeriksa langsung di sini, karena ia
          yang memegang hasil panggilannya.
        Tanpa cabang ini, pesannya menjadi "Variabel __hasil seharusnya
        bertipe number, tetapi string" � menyuruh pemain memeriksa variabel
        yang tidak pernah ia tulis. Tes `periksa-panggil.test.ts` menangkapnya.
      */
      if (kembalian === '__bukan_fungsi__') {
        return {
          lulus: false,
          pesan: `Fungsi "${pemeriksa.fungsi}" belum ada di kodemu. Pastikan namanya sama persis, lalu pastikan ia dibuat dengan function atau =>.`,
        }
      }

      /*
        MEMBACA BENTUK BARU `panggilan`: `{ ok, nilai }` atau `{ ok, alasan }`.
        Sebelum ini `kembalian` adalah nilai mentah, dan pemeriksaan
        "bukan fungsi" dilakukan dengan membandingkan ke string ajaib
        `'__bukan_fungsi__'` � cara itu tidak bisa membedakan "fungsinya tidak
        ada" dari "fungsinya mengembalikan string '__bukan_fungsi__'".
      */
      const bungkus = kembalian as { ok?: boolean; nilai?: unknown; alasan?: string } | undefined
      if (!bungkus || bungkus.ok !== true) {
        const alasan = bungkus?.alasan ?? 'tidak diketahui'
        if (alasan === '__bukan_fungsi__') {
          return {
            lulus: false,
            pesan: `Fungsi "${pemeriksa.fungsi}" belum ada di kodemu. Pastikan namanya sama persis, lalu pastikan ia dibuat dengan function atau =>.`,
          }
        }
        return {
          lulus: false,
          pesan: `Fungsi "${pemeriksa.fungsi}" belum bisa dipanggil: ${alasan}`,
        }
      }

      const nilaiKembali = bungkus.nilai
      const wadah: HasilJalan = {
        log: hasil.log,
        nilai: {
          ...hasil.nilai,
          __hasil: nilaiKembali === undefined ? undefined : JSON.parse(JSON.stringify(nilaiKembali) ?? 'null'),
        },
      }

      const hasilDalam = periksaLangsung(satu.harap, wadah)
      if (!hasilDalam.lulus) {
        /*
          Pesan sudah ditangani `bandingkanNilai` di periksa.ts: `__hasil` di
          sana berbunyi "Nilai kembalian fungsinya". Aturan ini HARUS sama di
          kedua jalur (peramban & Node), jadi tidak ada penggantian teks di sini.
          Fungsi tanpa parameter juga tidak punya "bahan", jadi frasa pembukanya
          dibuang daripada menyisakan celah kosong.
        */
        const pesan = hasilDalam.pesan ?? 'hasilnya belum sesuai.'
        return {
          lulus: false,
          pesan: bahan ? `Kalau bahannya ${bahan} � ${pesan}` : pesan,
        }
      }
    }
    return { lulus: true }
  }

  const namaDiambil = namaVariabelDiperiksa(pemeriksa)
  /*
    `pakaiDokumenTiruan` HANYA BILA SOAL PUNYA HALAMAN.

    KENAPA DI SINI: ini satu-satunya titik yang tahu apakah level punya
    `panggung`. Pemasangan `document` tiruan pada level tanpa halaman akan
    membuka DOM di materi variabel/array � materi yang justru tidak
    mengajarkannya, dan pemain bisa mengakalinya dengan `document`.
  */
  const hasil = await jalankan(kode, namaDiambil, {}, undefined, Boolean(panggung), suntikanEfektif)

  if (hasil.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${hasil.galat}` }
  }

  /*
    PEMERIKSA DOM DIJALANKAN ULANG DI ATAS jsdom � BUKAN MEMAKAI `hasil`.

    Kode pemain di atas berjalan di konteks `vm` yang TIDAK punya `document`,
    jadi `hasil` tidak memuat HTML. DOM-nya dijalankan terpisah dengan
    `document` sungguhan dari jsdom, persis seperti sandbox peramban memasang
    `document` shim lalu mengirim `html` balik.
  */
  if (pemeriksa.tipe === 'dom') {
    return periksaDomDiNode(pemeriksa, kode, panggung, suntikanEfektif)
  }

  /*
    `banyak` YANG BERISI `dom` JUGA HARUS LEWAT JALUR DOM.

    ==================================================================
    CACAT YANG DICEGAH (terukur)
    ==================================================================

    Sebelum ini cabang di atas hanya menangkap `tipe === 'dom'`. `banyak`
    langsung diteruskan ke `periksaLangsung`, dan di sana anggota `dom` berakhir
    di `return { lulus: true }` � sehingga level M3 yang memeriksa "teks DAN
    kelas" meluluskan semua jawaban, termasuk kode yang tidak mengubah apa pun.

    Karena itu: bila SALAH SATU anggota `banyak` bertipe `dom`, seluruh `banyak`
    diperiksa lewat `periksaDomDiNode`, yang mengurai anggotanya satu per satu.

    Anggota `nilai`/`console` di dalam `banyak` campuran TETAP diperiksa:
    `periksaLangsung` sudah menjalankannya di bawah, tetapi `periksaDomDiNode`
    lebih dulu kembali � jadi campuran seperti `[nilai, dom]` akan melewatkan
    bagian `nilai`. Untuk mencegahnya, campuran diperiksa DUA kali dengan urutan
    yang tetap: dulu anggota non-dom lewat `periksaLangsung`, baru anggota dom.
  */
  if (pemeriksa.tipe === 'banyak' && pemeriksa.semua.some((s) => s.tipe === 'dom')) {
    for (const satu of pemeriksa.semua) {
      if (satu.tipe === 'dom') continue
      const hasilDalam = periksaLangsung(satu, hasil)
      if (!hasilDalam.lulus) return hasilDalam
    }
    return periksaDomDiNode(pemeriksa, kode, panggung, suntikanEfektif)
  }

  /*
    Pemeriksa DOM sudah ditangani di atas, jadi di sini hanya `console`,
    `nilai`, dan `banyak` tanpa `dom`. `periksaLangsung` yang menyelesaikannya.
  */
  return periksaLangsung(pemeriksa, hasil)
}

/**
 * Menjalankan kode di atas DOM jsdom, lalu memeriksanya dengan `periksaDom`.
 *
 * Dipisah sebagai fungsi `async` karena `jsdom` diimpor dinamis: menjadikan
 * `periksaLangsung` async akan mengubah banyak pemanggil dan membuatnya
 * mengembalikan janji yang mudah lupa di-`await` � kesalahan yang gejalanya
 * "selalu lulus".
 */
async function periksaDomDiNode(
  pemeriksa: Extract<Pemeriksa, { tipe: 'dom' }> | Extract<Pemeriksa, { tipe: 'banyak' }>,
  kode: string,
  panggung?: PanggungUji | null,
  /**
   * Nilai yang disuntikkan sebagai parameter `new Function` � dipakai oleh
   * `jalan` yang memeriksa DOM. Lihat catatan di `jalankanDomDiNode`.
   */
  suntikan?: Record<string, unknown>,
): Promise<{ lulus: boolean; pesan?: string }> {
  if (!panggung) {
    /*
      KENAPA MENOLAK, BUKAN MELULUSKAN:

      Level DOM tanpa `panggung` memang tidak bisa diperiksa. Itu kesalahan
      PENULISAN SOAL, bukan kesalahan pemain, jadi pesannya menyebut soal �
      bukan menyalahkan kode pemain yang sudah benar.
    */
    return {
      lulus: false,
      pesan:
        'Soal ini memeriksa DOM tetapi tidak punya halaman latihan (panggung). ' +
        'Itu kesalahan penulisan soal � laporkan, bukan diperbaiki dari kodemu.',
    }
  }

  const { jalankanDomDiNode } = await import('./panggung-node')
  const hasilDom = await jalankanDomDiNode(
    kode,
    panggung.html,
    panggung.picu ?? [],
    (panggung as { tunggu?: number }).tunggu ?? 0,
    suntikan,
  )
  if (hasilDom.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${hasilDom.galat}` }
  }
  const { periksaDom } = await import('./periksa-dom')

  /*
    `banyak` DIURAI DI SINI � setiap anggota `dom` dijalankan, berurutan.

    ==================================================================
    CACAT YANG DICEGAH (terukur di scripts/_bongkar-banyak-dom.ts)
    ==================================================================

    Sebelum ini `periksaDomDiNode` hanya menerima `dom` TINGKAT ATAS. Ketika
    pemeriksanya `banyak` yang berisi `dom`, argumennya sampai ke fungsi ini
    tetapi tidak punya `.selektor`, sehingga pemeriksaan berakhir di
    `periksaLangsung` ? `return { lulus: true }`. Terukur: level "ubah teks DAN
    kelas" meluluskan kode yang tidak mengubah apa pun, dan bahkan anggota yang
    mustahil lulus pun dilewati.

    Yang benar: SEMUA anggota diperiksa, dan yang PERTAMA gagal menentukan
    pesannya � sama seperti `banyak` untuk `nilai`/`console`, supaya pemain
    memperbaiki satu hal pada satu waktu, bukan menerima daftar sekaligus.
  */
  if (pemeriksa.tipe === 'banyak') {
    for (const satu of pemeriksa.semua) {
      /*
        ANGGOTA `nilai`/`console` DI DALAM `banyak` YANG BERISI `dom` DULU.

        ==================================================================
        CACAT YANG DICEGAH (terukur di M8: enam level M8 menolak jawaban BENAR)
        ==================================================================

        Dulu cabang ini hanya memeriksa anggota `dom`:

            if (satu.tipe !== 'dom') continue

        dengan alasan di komentarnya: "anggota nilai/console sudah diperiksa
        lewat periksaLangsung SEBELUM cabang DOM ini tercapai". Alasan itu
        BENAR untuk `jalankanKodeUntukUji` (yang memang memeriksa non-dom lebih
        dulu), tetapi `periksaDomDiNode` juga dipanggil dari jalur lain, dan
        anggota non-dom di sini tidak diperiksa siapa pun.

        Akibat terukurnya: level M8-13 yang meminta "total = 41500 DAN tulis ke
        #total" melaporkan

            Variabel "total" tidak ditemukan.

        padahal `total` ADA dan `#total` sudah benar. Penyebabnya bukan kode
        pemain: pemeriksa `banyak` menjalankan kode di jsdom, yang tidak
        menyimpan variabel pemain � jadi anggota `nilai` di sini tidak bisa
        dijawab dari `hasilDom` sama sekali.

        YANG BENAR: anggota non-dom di dalam `banyak` campuran diperiksa di
        jalur NILAI (bukan DOM), memakai `jalankan()` yang memang menangkap
        variabel. Karena itu kode dijalankan dua kali � sekali untuk nilai,
        sekali untuk DOM � dan itu memang perlu: variabel hanya terlihat di
        konteks `vm`, DOM hanya terlihat di jsdom.
      */
      if (satu.tipe !== 'dom') {
        const namaDiambil = namaVariabelDiperiksa(satu)
        const hasilNilai = await jalankan(kode, namaDiambil, {}, undefined, true)
        if (hasilNilai.galat) {
          return { lulus: false, pesan: `Kode berhenti karena galat: ${hasilNilai.galat}` }
        }
        const hasilDalam = periksaLangsung(satu, hasilNilai)
        if (!hasilDalam.lulus) return hasilDalam
        continue
      }
      const htmlAnggota = memakaiProperti(satu.harapan) ? hasilDom.htmlProperti : hasilDom.html
      const hasilAnggota = await periksaDom(satu.selektor, satu.harapan, htmlAnggota)
      if (!hasilAnggota.lulus) return hasilAnggota
    }
    return { lulus: true }
  }
  /*
    DUA SUMBER HTML, DAN KENAPA HARUS DUA:

      `html`           � apa yang benar-benar ditulis pemain (atribut apa adanya)
      `htmlProperti`   � html + `style`/`value` yang diubah lewat PROPER TI

    Pemeriksaan yang menyebut `gaya` atau `nilai` TIDAK akan pernah cocok pada
    `html`, karena `el.style.color = �` tidak menulis atribut `style` dan
    `el.value = �` tidak menulis atribut `value`. Tanpa `htmlProperti`, level
    "ubah warna judul" dan "isi kolom nama" SELALU menolak jawaban benar.
  */
  const html = memakaiProperti(pemeriksa.harapan) ? hasilDom.htmlProperti : hasilDom.html
  return await periksaDom(pemeriksa.selektor, pemeriksa.harapan, html)
}

/**
 * Apakah harapan ini hanya bisa dibuktikan lewat properti (bukan atribut)?
 *
 * Hanya `gaya` dan `nilai`. `kelas` dan `teks` sudah terlihat di `html` biasa,
 * dan memakai `htmlProperti` untuk keduanya tidak mengubah hasil � tetapi
 * membatasinya membuat sumber datanya jelas terbaca.
 */
function memakaiProperti(harapan: Record<string, string | number>): boolean {
  return 'gaya' in harapan || 'nilai' in harapan
}

/**
 * Apakah pemeriksa ini (termasuk yang BERSARANG) memerlukan DOM?
 *
 * Dipakai `jalan` untuk memutuskan jalur mana yang ditempuh: jalur DOM
 * (`periksaDomDiNode`) bila ada `dom` di mana pun di dalam `harap`, atau jalur
 * `vm` biasa bila tidak.
 *
 * KENAPA HARUS MENJELAJAH BERSARANG: bentuk yang dipakai M6 adalah
 *
 *     { tipe: 'jalan', jalan: [{ dengan: {�}, harap: { tipe: 'dom', � } }] }
 *
 * jadi `dom` berada satu tingkat di dalam `harap` � dan `banyak` bisa
 * membungkusnya lebih dalam lagi. Pemeriksaan `pemeriksa.tipe === 'dom'` saja
 * akan melewatkannya, dan level seperti itu akan gagal dengan pesan
 * "document is not defined" (terukur di scripts/_selidik-jalan-panggung.ts).
 */
function memakaiDom(pemeriksa: Pemeriksa): boolean {
  if (pemeriksa.tipe === 'dom') return true
  if (pemeriksa.tipe === 'banyak') return pemeriksa.semua.some((s) => s.tipe === 'dom')
  if (pemeriksa.tipe === 'jalan') return pemeriksa.jalan.some((s) => memakaiDom(s.harap))
  return false
}

/**
 * Memeriksa satu hasil jalan terhadap satu pemeriksa NON-`jalan`.
 *
 * Dipisah dari `jalankanKodeUntukUji` supaya pemeriksa `jalan` bisa memakai
 * hasil jalan yang SUDAH membawa nilai suntikan. Menjalankan ulang di sini akan
 * menghilangkan suntikan itu dan membuat pengujian cabang tidak bermakna.
 */
function periksaLangsung(
  pemeriksa: Pemeriksa,
  hasil: HasilJalan,
): { lulus: boolean; pesan?: string } {
  /*
    ==================================================================
    `dom` DI DALAM `banyak` � CACAT YANG DICEGAH DI SINI
    ==================================================================

    GEJALA TERUKUR (scripts/_bongkar-banyak-dom.ts):

        periksaDom('#judul', {teks:'Segar'}, htmlSalah)
          ? false  "Teks � seharusnya Segar, tetapi Toko Buah"     ? benar

        { tipe:'banyak', semua:[ dom(#judul teks Segar) ] }  dengan kode SALAH
          ? true                                                    ? salah

    Bahkan anggota yang MUSTAHIL lulus pun dilewati:
        semua:[ dom(#judul teks 'TIDAK-MUNGKIN'), � ]  ? lulus = true

    Sebabnya: `periksaLangsung` adalah fungsi SINKRON, dan `periksaDom`
    `async` (di Node ia memuat jsdom). Fungsi ini dulu berakhir dengan

        // Pemeriksa DOM ditangani `periksaDomDiNode` (async). � lihat di atas.
        return { lulus: true }

    Itu benar untuk `dom` TINGKAT ATAS (ditangani lebih dulu di
    `jalankanKodeUntukUji`). Tetapi `banyak` memanggil `periksaLangsung` untuk
    SETIAP anggotanya � termasuk anggota `dom` � dan anggota itu jatuh ke
    `return { lulus: true }`. Tanpa perbaikan ini, setiap level M3 yang
    memeriksa DUA hal ("ubah teks DAN tambah kelas") meluluskan SEMUA jawaban,
    termasuk kode kosong.

    ==================================================================
    MENGAPA `false`, BUKAN `throw` � DIUKUR, BUKAN DIDUGA
    ==================================================================

    Percobaan pertama MELEMPAR galat dari sini. Akibatnya bukan menjadi
    berisik seperti yang diharapkan, melainkan MERUSAK JALUR LAIN: 4 tes
    `nilai`/`panggil` yang tadinya lulus jadi merah.

    Penyebabnya: `periksaLangsung` dipanggil DARI DALAM `vm.runInContext`
    (`periksaLangsung` ? ... lihat `periksaDomDiNode`/`jalankanKodeUntukUji`
    yang dijalankan lewat konteks `vm`), sehingga `VMError` yang dilempar di
    sini merambat sebagai galat SKRIP PEMAIN. Skrip pemain dibungkus

        globalThis.__selesai = (async function () { � })().then(�)

    dan galat dari pembungkus itu berakhir sebagai "galat kode pemain" �
    menutupi hasil pemeriksaan yang sebenarnya. Terukur: `nama = "Budi"`
    (yang harus DITOLAK) malah LULUS.

    Karena itu bentuk yang benar adalah NILAI KEMBALIAN, bukan lemparan.
    `false` dipilih supaya tidak ada jawaban yang lolos diam-diam; pesannya
    menyebut ini kesalahan mesin, bukan kesalahan pemain, agar tidak
    menyesatkan. Jalur yang benar tetap ada: `periksaDomDiNode` memanggil
    `periksaDom` untuk tiap anggota `dom`, termasuk yang bersarang di `banyak`.
  */
  if (pemeriksa.tipe === 'dom') {
    return {
      lulus: false,
      pesan:
        'Pemeriksa DOM harus dijalankan lewat jalur DOM, bukan jalur biasa. ' +
        'Ini kesalahan mesin pada soal, bukan kesalahan kodemu � laporkan, jangan diperbaiki dari kodemu.',
    }
  }

  if (pemeriksa.tipe === 'console') {
    const harapan = pemeriksa.urutan
    const dapat = hasil.log
    const n = Math.max(harapan.length, dapat.length)
    for (let i = 0; i < n; i += 1) {
      if (harapan[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya tidak ada.` }
      }
      if (dapat[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}".` }
      }
      if (harapan[i] !== dapat[i]) {
        return {
          lulus: false,
          pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}", tetapi "${dapat[i]}".`,
        }
      }
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'banyak') {
    /*
      `banyak` boleh berisi pemeriksa `console` MAUPUN `nilai`. Sebelum ini,
      isinya selalu diperlakukan sebagai `nilai` (`satu.nama`, `satu.harapan`),
      sehingga anggota `console` dibaca sebagai variabel bernama "undefined" �
      solusi yang BENAR pun ditolak dengan pesan yang membingungkan.
      Rekursi ke `periksaLangsung` membuat tiap anggota ditangani sesuai tipenya.
    */
    for (const satu of pemeriksa.semua) {
      const hasilDalam = periksaLangsung(satu, hasil)
      if (!hasilDalam.lulus) return hasilDalam
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'nilai') {
    /*
      `__hasil` BUKAN VARIABEL PEMAIN � kalimatnya harus berbentuk lain.

      Sandbox menyimpan nilai kembalian fungsi ke `__hasil` supaya pemeriksa
      `nilai` bisa membacanya. Pemain tidak pernah menulis nama itu. Aturan ini
      SAMA dengan `bandingkanNilai` di periksa.ts; dua jalur (peramban & Node)
      harus berbunyi identik, karena pemain bisa melihat salah satunya
      tergantung ia bermain atau menjalankan tes.
    */
    const subjek =
      pemeriksa.nama === '__hasil' ? 'Nilai kembalian fungsinya' : `Variabel "${pemeriksa.nama}"`

    if (!(pemeriksa.nama in hasil.nilai)) {
      return {
        lulus: false,
        pesan:
          pemeriksa.nama === '__hasil'
            ? 'Fungsinya tidak mengembalikan nilai apa pun. Pastikan ada `return`.'
            : `Variabel "${pemeriksa.nama}" tidak ditemukan.`,
      }
    }
    const dapat = hasil.nilai[pemeriksa.nama]

    /*
      ==================================================================
      ARRAY DAN OBJECT DIBANDINGKAN ISI-NYA � SAMA PERSIS DENGAN periksa.ts
      ==================================================================
      Jalur ini (Node, untuk tes) dan `bandingkanNilai` di periksa.ts (peramban)
      WAJIB berperilaku identik: pemain bisa melihat pesan dari salah satunya
      tergantung ia bermain atau menjalankan tes.

      CACAT YANG DICEGAH � terukur:
          Variabel "buah" seharusnya ["apel","mangga","jeruk"],
          tetapi ["apel","mangga","jeruk"].
      Dua nilai yang tercetak sama dinyatakan berbeda, karena `!==` pada
      array/object membandingkan ALAMAT, bukan isi. Tanpa perbaikan di sini,
      `tests/konten.test.ts` �8-1 akan menolak setiap solusi acuan P6/P7 yang
      menghasilkan daftar � padahal jawabannya benar.
    */
    const harapan = pemeriksa.harapan as unknown
    const keduanyaWadah =
      harapan !== null &&
      dapat !== null &&
      typeof harapan === 'object' &&
      typeof dapat === 'object'

    if (keduanyaWadah) {
      if (Array.isArray(harapan) !== Array.isArray(dapat)) {
        const bentukHarap = Array.isArray(harapan) ? 'array' : 'object'
        const bentukDapat = Array.isArray(dapat) ? 'array' : 'object'
        return {
          lulus: false,
          pesan: `${subjek} seharusnya ${bentukHarap}, tetapi isinya ${bentukDapat}.`,
        }
      }
      const jsonHarap = ubahKeTeks(harapan)
      const jsonDapat = ubahKeTeks(dapat)
      if (jsonHarap !== jsonDapat) {
        return {
          lulus: false,
          pesan: `${subjek} seharusnya ${jsonHarap}, tetapi isinya ${jsonDapat}.`,
        }
      }
      return { lulus: true }
    }

    if (typeof dapat !== typeof harapan) {
      return {
        lulus: false,
        pesan: `${subjek} seharusnya bertipe ${typeof harapan}, tetapi ${typeof dapat}.`,
      }
    }
    if (dapat !== harapan) {
      return {
        lulus: false,
        pesan: `${subjek} seharusnya ${ubahKeTeks(harapan)}, tetapi ${ubahKeTeks(dapat)}.`,
      }
    }
    return { lulus: true }
  }

  /*
    TIDAK ADA `return { lulus: true }` SEBAGAI CADANGAN DI SINI.

    Cadangan itulah yang dulu meluluskan SEMUA jawaban untuk tipe yang tidak
    tertangani (`dom` di dalam `banyak`). Tipe yang tidak dikenal sekarang
    dilaporkan sebagai gagal dengan pesan jelas � aman, dan tetap terlihat.
  */
  return {
    lulus: false,
    pesan: `Jenis pemeriksa "${(pemeriksa as { tipe?: string }).tipe}" belum dikenal mesin. Ini kesalahan pada soalnya.`,
  }
}

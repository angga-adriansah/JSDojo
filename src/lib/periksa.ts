/**
 * Penilai jawaban — membaca `Pemeriksa` sebagai DATA.
 *
 * Acuan: docs/desain-v4.md §7.3, docs/SRS.md §7.
 *
 * TIGA HAL YANG HARUS SELALU BENAR DI BERKAS INI:
 *
 *   1. TIDAK ADA `eval`, `new Function`, atau `vm` terhadap kode pemain.
 *      Fungsi ini hanya MEMBACA hasil yang sudah dikumpulkan sandbox di
 *      browser (deretan `console.log`, nilai satu variabel, potongan DOM).
 *      Membandingkan teks tidak bisa menyelundupkan kode berbahaya, jadi
 *      inilah satu-satunya tempat pemeriksaan yang aman di server.
 *
 *   2. Pemeriksa `console` membandingkan URUTAN, bukan kumpulan. Kalau hanya
 *      dibandingkan sebagai himpunan, `1,2,3` akan dianggap benar untuk soal
 *      "tampilkan 3,2,1" — pemain belajar urutan yang keliru.
 *
 *   3. Pemeriksa `nilai` membandingkan TIPE juga. `"3"` dan `3` berbeda:
 *      membedakannya adalah inti materi tipe data P1.
 */

/**
 * Satu bahan yang boleh dikirim ke fungsi pemain lewat pemeriksa `panggil`.
 *
 * `string | number | boolean` saja TIDAK CUKUP: materi Fungsi menguji
 * `cariPertama([5, 12, 20])`, dan materi Array (P6) akan lebih sering lagi.
 * Array di sini aman karena ia hanya DATA yang di-JSON-kan, bukan kode.
 *
 * OBJECT BERSARANG DIPERBOLEHKAN — DAN ITU WAJIB.
 *
 * Versi sebelumnya hanya mengizinkan SATU tingkat object
 * (`Record<string, NilaiBahan>`), sehingga `{ nama: "Moli", rumah: { kota:
 * "Bandung" } }` DITOLAK TypeScript. Padahal "menelusuri object bersarang"
 * adalah separuh tujuan materi P7: kalau tipenya menolak bersarang, materi itu
 * tidak bisa diperiksa hasilnya sama sekali.
 *
 * Sekarang tipenya berulang ke dirinya sendiri, sama seperti `NilaiBahan[]`
 * sudah berulang sejak awal. Tetap hanya DATA — tidak ada fungsi atau kode di
 * dalamnya, jadi perbandingan JSON di `bandingkanNilai` tetap aman.
 *
 * Diekspor supaya `PanelJalankan` dan `HalamanLevel` memakai tipe yang SAMA —
 * kesalahan pertama fitur ini adalah tiga tempat mendefinisikan bentuk sendiri
 * lalu tidak cocok satu sama lain.
 */
export type NilaiBahan = string | number | boolean | NilaiBahan[] | { [kunci: string]: NilaiBahan }

export type Pemeriksa =
  | { tipe: 'console'; urutan: string[] }
  /*
    `harapan` MENERIMA ARRAY DAN OBJECT, bukan hanya nilai tunggal.

    Materi Array (P6) dan Object (P7) memang meminta pemain MENGHASILKAN
    daftar atau wadah berlabel. Tanpa bentuk ini, soal "buat array berisi tiga
    nama" tidak punya cara memeriksa hasilnya selain memecah jawaban menjadi
    banyak variabel bantu yang tidak ada hubungannya dengan pelajaran.

    Perbandingannya ISI, bukan alamat — lihat `bandingkanNilai`. Nilai yang
    diterima di sini hanya DATA (sudah di-JSON-kan sandbox), tidak pernah kode.
  */
  | { tipe: 'nilai'; nama: string; harapan: NilaiBahan | Record<string, NilaiBahan> }
  | { tipe: 'dom'; selektor: string; harapan: Record<string, string | number> }
  /**
   * Beberapa pemeriksaan sekaligus — `nilai`, `console`, DAN `dom`.
   *
   * KENAPA `console` DIIZINKAN JUGA (bukan hanya `nilai`):
   *   Materi percabangan sering perlu memeriksa DUA hal dalam satu kondisi:
   *   keluarannya (apa yang dicetak) DAN keadaan variabel yang menggerakkan
   *   adegan. Contoh nyata: fungsi yang lupa `return` di cabang `else`
   *   menghasilkan `undefined`, dan `undefined` juga falsy — sehingga keluaran
   *   console-nya tampak benar padahal fungsinya rusak. Hanya variabel adegan
   *   yang membongkarnya, jadi keduanya harus diperiksa bersama.
   *
   * KENAPA `dom` DIIZINKAN (ditambahkan untuk M3):
   *   Level DOM yang wajar sering menurutkan DUA perubahan pada satu halaman:
   *   "ubah teks judul DAN tambahkan kelas pada tombol". Tanpa `banyak` berisi
   *   `dom`, penulis konten harus memilih satu pemeriksaan saja — dan separuh
   *   soalnya tidak diperiksa.
   *
   *   Ini BUKAN sekadar pelonggaran tipe: sebelum `banyak` berisi `dom`
   *   diperbolehkan, jalur pemeriksa Node dulu meluluskan SEMUA anggotanya
   *   tanpa memeriksa apa pun (`periksaLangsung` berakhir `return { lulus:
   *   true }`). Itu sudah diperbaiki dan dikunci
   *   `scripts/_cek-pagar-dom.ts`.
   */
  | {
      tipe: 'banyak'
      semua: Extract<Pemeriksa, { tipe: 'nilai' | 'console' | 'dom' }>[]
    }
  /**
   * BEBERAPA JALAN untuk satu kode — KHUSUS MATERI PERCABANGAN.
   *
   * MASALAH YANG DIPECAHKAN:
   *   Pemeriksa `console`/`nilai` menjalankan kode pemain SEKALI. Untuk soal
   *   "kalau umur >= 17 tampilkan dewasa, kalau tidak tampilkan anak", pemain
   *   bisa lolos dengan `console.log("dewasa")` tanpa percabangan sama sekali —
   *   atau dengan `if (true)`. Cabang `else`-nya tidak pernah diuji, padahal
   *   itulah yang sedang diajarkan.
   *
   * CARA KERJANYA:
   *   Kode pemain dijalankan sekali untuk SETIAP `jalan`. Tiap jalan
   *   menyuntikkan nilai awal berbeda (`dengan`), lalu keluarannya diperiksa
   *   oleh `harap` — yang bentuknya pemeriksa biasa.
   *
   * KENAPA `dengan` DISUNTIKKAN, BUKAN DIMINTA DITULIS PEMAIN:
   *   Kalau pemain menulis sendiri `let umur = 20` di dalam kodenya, nilai
   *   suntikan akan tertimpa dan kedua jalan jadi sama. Karena itu variabel
   *   yang disebut di `dengan` DILARANG dideklarasikan pemain — sandbox
   *   melaporkannya sebagai kesalahan yang jelas, bukan diam-diam diabaikan.
   */
  | {
      tipe: 'jalan'
      /** Satu entri = satu kali jalan. Kuncinya nama variabel, nilainya nilai awal. */
      jalan: {
        dengan: Record<string, string | number | boolean>
        /**
         * Pemeriksa untuk kondisi ini. `dom` DIDUKUNG di sini — lihat catatan
         * di `jalankanKodeUntukUji` tentang `jalan` + `panggung`.
         */
        harap: Pemeriksa
      }[]
    }
  /**
   * MEMANGGIL FUNGSI PEMAIN — KHUSUS MATERI FUNGSI (P5).
   *
   * ==================================================================
   * KENAPA SEMUA PEMERIKSA LAIN GAGAL UNTUK MATERI FUNGSI
   * ==================================================================
   *
   * P5 adalah materi PERTAMA yang kodenya tidak melakukan apa pun saat
   * dijalankan. Yang diminta pemain hanya ini:
   *
   *     function luasPersegi(sisi) {
   *       return sisi * sisi
   *     }
   *
   * Dijalankan apa adanya, kode itu mencetak KOSONG dan tidak membuat variabel
   * apa pun. Akibatnya, untuk soal ini:
   *
   *   - `console` → pemain tidak diminta mencetak; solusi benar terlihat kosong
   *   - `nilai`   → fungsi bukan nilai yang bisa di-JSON-kan. Terukur:
   *                 `JSON.stringify(function(){})` menghasilkan `undefined`,
   *                 jadi sandbox selalu melaporkan "variabel tidak ditemukan"
   *   - `jalan`   → menjalankan kode, tetapi tidak pernah MEMANGGIL fungsinya
   *
   * Tanpa pemeriksa ini, pemain yang menulis fungsi BENAR ditolak, dan yang
   * menulis `console.log(25)` justru lulus — kebalikan dari yang diajarkan.
   *
   * ==================================================================
   * CARA KERJANYA
   * ==================================================================
   *
   * Sandbox MEMANGGIL fungsi pemain dengan `argumen` dari tiap kasus, lalu
   * menyuntikkan nilai KEMBALIANNYA ke variabel `__hasil`. Variabel itu yang
   * diperiksa `harap` seperti biasa. Pemain tidak perlu tahu `__hasil` ada.
   *
   * HASILNYA HARUS DIUJI DI BEBERAPA KASUS, karena satu kasus bisa diloloskan
   * dengan angka mati:
   *
   *     function luasPersegi(sisi) { return 25 }   // lolos kalau hanya sisi=5
   *
   * Dengan kasus 5, 3, dan 1, angka mati itu gagal di kasus kedua. Ini juga
   * yang membongkar kesalahan paling umum: parameter diabaikan lalu nilainya
   * ditulis langsung (`return 5 * 5`).
   *
   * NAMA `__hasil` dipilih dengan garis bawah ganda supaya tidak bertabrakan
   * dengan nama yang mungkin ditulis pemula. Bila pemain tetap membuatnya,
   * sandbox menolak dengan pesan jelas — sama seperti variabel suntikan `jalan`.
   */
  | {
      tipe: 'panggil'
      /** Nama fungsi yang harus ADA dan bisa dipanggil. */
      fungsi: string
      /**
       * Satu entri = satu kali panggil. Minimal 3 untuk soal biasa, karena satu
       * kasus bisa diloloskan dengan nilai mati.
       */
      kasus: {
        /**
         * Bahan yang dikirim ke fungsi pemain.
         *
         * `NilaiBahan[]` saja TIDAK CUKUP: materi Fungsi
         * memakai array sebagai bahan (`cariPertama([5, 12, 20])`), dan materi
         * Array (P6) akan lebih sering lagi. Array di sini aman karena ia hanya
         * DATA yang di-JSON-kan, bukan kode.
         */
        argumen: NilaiBahan[]
        harap: Pemeriksa
      }[]
    }

/** Hasil satu kali pemeriksaan. */
export type HasilPeriksa = {
  lulus: boolean
  /** Pesan untuk pemain — bahasa Indonesia, tanpa istilah teknis berlebihan. */
  pesan?: string
}

/** Keluaran sandbox: apa yang benar-benar terjadi saat kode pemain berjalan. */
export type KeluaranSandbox = {
  /** Deretan nilai `console.log`, sudah diubah jadi teks oleh sandbox. */
  log: string[]
  /** Isi variabel yang diminta pemeriksa `nilai`, sudah di-JSON-kan. */
  nilai?: Record<string, unknown>
  /** HTML hasil, untuk pemeriksa `dom`. */
  html?: string
  /**
   * HTML yang MENAMPILKAN gaya inline dan isi input (materi DOM).
   *
   * Terpisah dari `html` karena dua pemakai yang berbeda: pemeriksa `dom`
   * membandingkan atribut APA ADANYA, sedangkan panggung harus menunjukkan
   * hasil `style.color = 'merah'` dan `input.value = 'Budi'`. Tanpa pemisahan
   * ini, kode pemain lulus pemeriksa tetapi layar tidak berubah.
   */
  tampilan?: string
  /** Galat saat menjalankan kode, bila ada. */
  galat?: string
}

/**
 * Semua nama variabel yang harus diambil sandbox untuk satu pemeriksa.
 *
 * KENAPA DIPUSATKAN DI SINI: daftar ini tadinya ditulis ulang di
 * `HalamanLevel.tsx`, dan saat pemeriksa `jalan` ditambahkan, salinan itu tidak
 * ikut diperbarui — akibatnya variabel jalan tidak pernah diambil. Satu sumber
 * berarti pemeriksa baru otomatis ikut terbaca.
 */
export function namaVariabelDiperiksa(p: Pemeriksa): string[] {
  if (p.tipe === 'console' || p.tipe === 'dom') return []
  if (p.tipe === 'nilai') return [p.nama]
  if (p.tipe === 'banyak') return p.semua.flatMap((s) => namaVariabelDiperiksa(s))
  /*
    `panggil`: yang perlu diambil HANYA variabel pemain yang diperiksa di dalam
    kasusnya — dan `__hasil` TIDAK termasuk, karena itu artefak sandbox.

    CACAT YANG PERNAH TERJADI (hanya terlihat saat level dimainkan di peramban):
    fungsi ini dulu mengembalikan `[]` untuk `panggil`. Akibatnya level yang
    meminta pemain MENYIMPAN hasil fungsi ke variabel — misalnya P5-13, yang
    meminta `let menit = konversiMenit(3)` — selalu gagal dengan
    "Variabel menit tidak ditemukan", walaupun kodenya benar dan variabelnya
    ADA di kode pemain. Sandbox tidak pernah mengambilnya.

    Nama FUNGSINYA tetap tidak boleh masuk ke sini: sandbox mengambilnya lewat
    `panggil`, dan `JSON.stringify(fungsi)` menghasilkan `undefined` sehingga
    akan dilaporkan sebagai "variabel tidak ditemukan".
  */
  if (p.tipe === 'panggil') {
    return Array.from(
      new Set(
        p.kasus
          .flatMap((k) => namaVariabelDiperiksa(k.harap))
          .filter((nama) => nama !== '__hasil'),
      ),
    )
  }
  /*
    `jalan`: nama yang disuntikkan DAN nama yang diperiksa tiap jalan.
    DIURUTKAN TANPA DUPLIKAT: dua kondisi biasanya memakai nama yang sama
    (`umur` di kedua jalan), dan mengembalikannya dua kali membuat sandbox
    mengambil nilai yang sama berulang kali.
  */
  return Array.from(
    new Set([
      ...p.jalan.flatMap((j) => Object.keys(j.dengan)),
      ...p.jalan.flatMap((j) => namaVariabelDiperiksa(j.harap)),
    ]),
  )
}

/**
 * Nama fungsi yang harus DIPANGGIL sandbox untuk pemeriksa `panggil`.
 *
 * `null` bila pemeriksa ini bukan `panggil` — artinya sandbox berperilaku
 * seperti biasa dan tidak memanggil apa pun.
 *
 * KENAPA DIPISAH DARI `namaVariabelDiperiksa`: keduanya menjawab pertanyaan
 * berbeda. Yang satu "nilai apa yang harus diambil", yang lain "fungsi apa yang
 * harus dipanggil". Menyatukannya pernah membuat seluruh jalur salah.
 */
export function fungsiDipanggil(
  p: Pemeriksa,
): { fungsi: string; kasus: { argumen: NilaiBahan[]; harap: Pemeriksa }[] } | null {
  if (p.tipe === 'panggil') return { fungsi: p.fungsi, kasus: p.kasus }
  /*
    `banyak` boleh berisi `panggil` di dalamnya? TIDAK — dan itu disengaja.
    `banyak` menerima `nilai`/`console`, yang membaca satu keadaan hasil.
    `panggil` menghasilkan keadaan BERBEDA per kasus, sehingga menggabungkannya
    akan memaksa tiap anggota membaca kasus yang sama. Kalau nanti benar-benar
    dibutuhkan, bentuk yang benar adalah `panggil` yang berisi `banyak`, bukan
    sebaliknya — dan `harap` di dalam `kasus` sudah menerima `banyak`.
  */
  return null
}

/**
 * Semua nilai awal yang harus disuntikkan untuk satu pemeriksa.
 *
 * Dikembalikan sebagai deret `{ dengan }` supaya pemanggil bisa menjalankan
 * kode sekali per entri. Untuk pemeriksa selain `jalan`, hasilnya satu entri
 * kosong — artinya "jalankan sekali seperti biasa".
 */
export function daftarJalan(p: Pemeriksa): { dengan: Record<string, unknown> }[] {
  if (p.tipe !== 'jalan') return [{ dengan: {} }]
  return p.jalan.map((j) => ({ dengan: j.dengan as Record<string, unknown> }))
}

/**
 * Memeriksa satu pemeriksa `jalan` terhadap HASIL SEMUA JALAN yang sudah
 * dijalankan pemanggil.
 *
 * `dapat` adalah keluaran sandbox untuk tiap jalan, urutannya sama dengan
 * `pemeriksa.jalan`. Pesan kegagalan menyebut JALAN KE BERAPA dan dengan nilai
 * apa, karena pemain perlu tahu kondisi mana yang belum benar.
 */
export async function periksaJalan(
  pemeriksa: Extract<Pemeriksa, { tipe: 'jalan' }>,
  kode: string,
  dapat: (KeluaranSandbox | undefined)[],
): Promise<HasilPeriksa> {
  for (let i = 0; i < pemeriksa.jalan.length; i += 1) {
    const satu = pemeriksa.jalan[i]
    const keluaran = dapat[i]
    const syarat = Object.entries(satu.dengan)
      .map(([nama, nilai]) => `${nama} = ${keTeks(nilai)}`)
      .join(', ')

    if (!keluaran) {
      return {
        lulus: false,
        pesan: `Bagian dengan ${syarat} belum bisa dijalankan. Coba tekan JALANKAN & PERIKSA lagi.`,
      }
    }

    const hasil = await jalankanPemeriksa(satu.harap, kode, keluaran)
    if (!hasil.lulus) {
      /*
        Pesan pemeriksa dalam digabung dengan keterangan jalan. Tanpa
        keterangan ini, pemain melihat "Keluaran ke-1 seharusnya dewasa" tanpa
        tahu bahwa itu untuk umur 20, lalu memperbaiki cabang yang salah.
      */
      return {
        lulus: false,
        pesan: `Dengan ${syarat} — ${hasil.pesan ?? 'hasilnya belum sesuai.'}`,
      }
    }
  }
  return { lulus: true }
}

function keTeks(nilai: unknown): string {
  if (typeof nilai === 'string') return nilai
  if (nilai === null) return 'null'
  if (nilai === undefined) return 'undefined'
  if (typeof nilai === 'number' || typeof nilai === 'boolean') return String(nilai)
  // Object/array: JSON tanpa spasi supaya hasilnya sama di semua peramban.
  try {
    return JSON.stringify(nilai)
  } catch {
    return String(nilai)
  }
}

/**
 * Memeriksa satu pemeriksa `panggil` terhadap HASIL SEMUA PANGGILAN.
 *
 * `dapat` berisi keluaran sandbox untuk tiap kasus, urutannya sama dengan
 * `pemeriksa.kasus`.
 *
 * KENAPA PESANNYA MENYEBUT ARGUMENNYA: pemain yang melihat "seharusnya 25,
 * tetapi 9" tidak tahu itu untuk bahan yang mana. Dengan "kalau sisi = 5",
 * ia langsung tahu kasus mana yang belum benar — dan biasanya itu cukup untuk
 * menyadari bahwa parameternya tidak dipakai.
 */
export async function periksaPanggil(
  pemeriksa: Extract<Pemeriksa, { tipe: 'panggil' }>,
  kode: string,
  dapat: (KeluaranSandbox | undefined)[],
): Promise<HasilPeriksa> {
  for (let i = 0; i < pemeriksa.kasus.length; i += 1) {
    const satu = pemeriksa.kasus[i]
    const keluaran = dapat[i]
    const bahan = satu.argumen.map(keTeks).join(', ')
    if (!keluaran) {
      return {
        lulus: false,
        pesan: `Panggilan ke fungsi "${pemeriksa.fungsi}" dengan bahan ${bahan} belum bisa dijalankan. Coba tekan JALANKAN & PERIKSA lagi.`,
      }
    }

    /*
      Galat di sini HAMPIR SELALU berarti fungsinya tidak ada. Pesan bawaan
      sandbox ("x is not defined") tidak berguna untuk pemula, jadi diganti.
    */
    if (keluaran.galat) {
      return {
        lulus: false,
        pesan: `Fungsi "${pemeriksa.fungsi}" belum bisa dipanggil: ${keluaran.galat}`,
      }
    }

    /*
      FUNGSI YANG TIDAK ADA HARUS DISEBUT NAMANYA — dan diperiksa SEBELUM
      pemeriksa hasil.

      Tanpa cabang ini, pesannya menjadi "Kalau bahannya 5 — Variabel __hasil
      belum diisi", yang menyuruh pemain memeriksa variabel yang bahkan tidak
      pernah ia tulis. Jawaban sebenarnya biasanya salah satu dari dua:
      fungsinya belum dibuat, atau namanya salah ketik. Keduanya hanya bisa
      ditindaklanjuti kalau pesannya MENYEBUT fungsi yang dicari soal.

      URUTAN PENTING: cabang ini HARUS di atas `jalankanPemeriksa`, karena
      pemeriksa hasil akan lebih dulu gagal dengan pesan `__hasil` yang
      membingungkan. Versi pertama berkas ini menaruhnya sesudah, dan tes
      menangkapnya.

      Penandanya `__bukan_fungsi__`: dipakai KEDUA penjalan (sandbox peramban
      dan `jalankan-uji.ts` di Node) supaya pesannya sama di mana pun.
    */
    if ((keluaran.nilai ?? {}).__hasil === '__bukan_fungsi__') {
      return {
        lulus: false,
        pesan: `Fungsi "${pemeriksa.fungsi}" belum ada di kodemu. Pastikan namanya sama persis, lalu pastikan ia dibuat dengan function atau =>.`,
      }
    }

    const hasil = await jalankanPemeriksa(satu.harap, kode, keluaran)

    if (!hasil.lulus) {
      /*
        Pesan sudah ditangani `bandingkanNilai`: `__hasil` di sana berbunyi
        "Nilai kembalian fungsinya", bukan "Variabel __hasil".
      */
      return {
        lulus: false,
        pesan: bahan ? `Kalau bahannya ${bahan} — ${hasil.pesan ?? 'hasilnya belum sesuai.'}` : hasil.pesan ?? 'hasilnya belum sesuai.',
      }
    }
  }
  return { lulus: true }
}

/**
 * Membandingkan dua deret teks, secara urut.
 *
 * Pesan kegagalan menyebut POSISI yang pertama berbeda, bukan sekadar "salah".
 * Pemain yang tahu "keluaran ke-2 seharusnya 2, kamu menulis 3" bisa
 * memperbaiki sendiri; pemain yang hanya diberi tahu "salah" tidak bisa.
 */
function bandingkanUrutan(harapan: string[], dapat: string[]): HasilPeriksa {
  const n = Math.max(harapan.length, dapat.length)
  for (let i = 0; i < n; i += 1) {
    const h = harapan[i]
    const d = dapat[i]
    if (h === undefined) {
      return {
        lulus: false,
        pesan: `Keluaran ke-${i + 1} seharusnya tidak ada, tetapi kodemu menghasilkan "${d}".`,
      }
    }
    if (d === undefined) {
      return {
        lulus: false,
        pesan: `Keluaran ke-${i + 1} seharusnya "${h}", tetapi kodemu berhenti lebih awal.`,
      }
    }
    if (h !== d) {
      return {
        lulus: false,
        pesan: `Keluaran ke-${i + 1} seharusnya "${h}", tetapi kodemu menghasilkan "${d}".`,
      }
    }
  }
  return { lulus: true }
}

/** Membandingkan satu nilai, termasuk tipenya. */
function bandingkanNilai(nama: string, harapan: unknown, dapat: unknown): HasilPeriksa {
  /*
    `__hasil` BUKAN VARIABEL PEMAIN.

    Sandbox menyimpan nilai kembalian fungsi ke `__hasil` agar pemeriksa
    `nilai` bisa membacanya. Kalau nama itu dipakai apa adanya, kalimatnya
    menyuruh pemain memeriksa variabel yang tidak pernah ia tulis.

    Frasa penggantinya juga harus MENGUBAH BENTUK KALIMAT, bukan sekadar
    menukar kata: "Variabel "nilai kembalian fungsinya" seharusnya 0" terdengar
    rusak. Karena itu `__hasil` punya kalimatnya sendiri.
  */
  const hasil = nama === '__hasil'
  const subjek = hasil ? 'Nilai kembalian fungsinya' : `Variabel "${nama}"`

  /*
    ==================================================================
    ARRAY DAN OBJECT DIBANDINGKAN ISI-NYA, BUKAN ALAMATNYA
    ==================================================================
    CACAT YANG DICEGAH — TERUKUR, BUKAN DUGAAN:

        Variabel "buah" seharusnya ["apel","mangga","jeruk"],
        tetapi ["apel","mangga","jeruk"].

    Dua nilai yang tercetak IDENTIK dinyatakan tidak sama. Sebabnya `!==` di
    bawah: pada array dan object, `!==` membandingkan ALAMAT, bukan isi. Array
    di `harapan` (dari konten) dan array di `dapat` (hasil JSON dari sandbox)
    selalu dua wadah berbeda, jadi `!==` SELALU true.

    Akibatnya, sebelum perbaikan ini, SETIAP soal berbentuk "buat array berisi
    ..." menolak jawaban yang benar — dan itu tepat materi P6 (Array dasar).
    Materi P1–P5 tidak pernah terkena karena harapannya selalu angka, teks, atau
    boolean.

    KENAPA DIBANDINGKAN SEBAGAI JSON: isi array/object berasal dari sandbox yang
    sudah di-JSON-kan, dan pemeriksa ini juga yang memutuskan `console.log`.
    Membandingkan JSON membuat aturannya sama untuk semua bentuk: urutan elemen
    berpengaruh (penting untuk array), dan tipe di dalamnya ikut terbaca.
    */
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
    const jsonHarap = keTeks(harapan)
    const jsonDapat = keTeks(dapat)
    if (jsonHarap !== jsonDapat) {
      return {
        lulus: false,
        pesan: `${subjek} seharusnya ${jsonHarap}, tetapi isinya ${jsonDapat}.`,
      }
    }
    return { lulus: true }
  }

  if (typeof harapan !== typeof dapat) {
    return {
      lulus: false,
      pesan: `${subjek} seharusnya bertipe ${typeof harapan}, tetapi isinya ${typeof dapat}.`,
    }
  }
  if (harapan !== dapat) {
    return {
      lulus: false,
      pesan: `${subjek} seharusnya ${keTeks(harapan)}, tetapi isinya ${keTeks(dapat)}.`,
    }
  }
  return { lulus: true }
}

/**
 * Memeriksa kode pemain terhadap sebuah `Pemeriksa`.
 *
 * Menerima kode mentah atau keluaran sandbox yang sudah jadi. Bila yang
 * diberikan adalah teks kode, pemanggil WAJIB sudah menjalankannya di sandbox
 * browser dan menyerahkan hasilnya — fungsi ini tidak menjalankan apa pun.
 */
export async function jalankanPemeriksa(
  pemeriksa: Pemeriksa,
  kode: string,
  keluaran?: KeluaranSandbox,
  /**
   * Halaman latihan (materi DOM). Hanya dipakai saat pemeriksa `dom` dijalankan
   * dari KODE MENTAH — yaitu jalur tes, karena di peramban HTML-nya sudah
   * datang lewat `keluaran.html`.
   */
  panggung?: { html: string; picu?: { selektor: string; jenis: string }[] } | null,
  /**
   * Nilai yang disuntikkan ke kode pemain sebagai parameter `new Function`.
   *
   * HANYA dipakai jalur tes dan pemeriksa `jalan` — tidak dipakai di peramban.
   * Dipakai M7 untuk memasang `fetch` tiruan tanpa memberi sandbox akses
   * jaringan sungguhan (lihat docs/_keputusan-m7-fetch.md).
   */
  suntikan?: Record<string, unknown>,
): Promise<HasilPeriksa> {
  if (keluaran?.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${keluaran.galat}` }
  }

  // Mode "kode mentah": dipakai tes pagar kualitas, yang perlu menjalankan
  // solusi acuan dan jawaban keliru. Eksekusinya terjadi di modul terpisah
  // yang hanya hidup di lingkungan tes (lihat `jalankanKodeUntukUji`).
  if (!keluaran) {
    const { jalankanKodeUntukUji } = await import('./jalankan-uji')
    const hasil = await jalankanKodeUntukUji(pemeriksa, kode, panggung, suntikan)
    return hasil
  }

  if (pemeriksa.tipe === 'console') {
    return bandingkanUrutan(pemeriksa.urutan, keluaran.log.map(keTeks))
  }

  if (pemeriksa.tipe === 'nilai') {
    const wadah = keluaran.nilai ?? {}
    if (!(pemeriksa.nama in wadah)) {
      return {
        lulus: false,
        pesan: `Variabel "${pemeriksa.nama}" tidak ditemukan. Pastikan namanya tepat, termasuk huruf besar-kecilnya.`,
      }
    }
    return bandingkanNilai(pemeriksa.nama, pemeriksa.harapan, wadah[pemeriksa.nama])
  }

  if (pemeriksa.tipe === 'banyak') {
    const wadah = keluaran.nilai ?? {}
    for (const satu of pemeriksa.semua) {
      /*
        `panggung` IKUT DITERUSKAN.

        Tanpa ini, level DOM yang dibungkus `banyak` (mis. "ubah teks DAN
        warna") akan sampai ke pemeriksa `dom` tanpa halaman latihan — dan
        pemeriksa DOM menolaknya dengan "soal ini tidak punya panggung",
        padahal soalnya benar. Data halaman harus ikut menuruni seluruh
        pemeriksa bersarang, bukan hanya yang teratas.
      */
      const hasil = await jalankanPemeriksa(satu, kode, { ...keluaran, nilai: wadah }, panggung)
      if (!hasil.lulus) return hasil
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'jalan') {
    /*
      `keluaran` di sini hanya berlaku untuk SATU jalan. Kalau pemeriksa `jalan`
      dipanggil dengan keluaran yang sudah jadi, kita tidak punya data jalan
      lain — jadi kita minta pemanggil menjalankan ulang. Yang boleh memanggil
      jalur ini adalah `jalankanKodeUntukUji` (tes) dan `periksaDenganJalan`
      (browser); keduanya menyiapkan semua jalan lebih dulu.
    */
    const { jalankanKodeUntukUji } = await import('./jalankan-uji')
    return jalankanKodeUntukUji(pemeriksa, kode, panggung)
  }

  if (pemeriksa.tipe === 'panggil') {
    /*
      Sama seperti `jalan`: satu `keluaran` hanya mewakili SATU kasus. Data
      kasus lain hanya bisa didapat dengan memanggil fungsinya lagi, dan itu
      dilakukan penjalan (Node untuk tes, sandbox untuk peramban).
    */
    const { jalankanKodeUntukUji } = await import('./jalankan-uji')
    return jalankanKodeUntukUji(pemeriksa, kode, panggung)
  }

  // pemeriksa.tipe === 'dom'
  if (!keluaran.html) {
    return { lulus: false, pesan: 'Halaman hasil belum bisa dibaca. Pastikan kodemu mengubah DOM.' }
  }
  const { periksaDom } = await import('./periksa-dom')
  return await periksaDom(pemeriksa.selektor, pemeriksa.harapan, keluaran.html)
}

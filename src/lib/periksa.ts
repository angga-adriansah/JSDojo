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

export type Pemeriksa =
  | { tipe: 'console'; urutan: string[] }
  | { tipe: 'nilai'; nama: string; harapan: string | number | boolean }
  | { tipe: 'dom'; selektor: string; harapan: Record<string, string | number> }
  /**
   * Beberapa pemeriksaan sekaligus — `nilai` DAN `console`.
   *
   * KENAPA `console` DIIZINKAN JUGA (bukan hanya `nilai`):
   *   Materi percabangan sering perlu memeriksa DUA hal dalam satu kondisi:
   *   keluarannya (apa yang dicetak) DAN keadaan variabel yang menggerakkan
   *   adegan. Contoh nyata: fungsi yang lupa `return` di cabang `else`
   *   menghasilkan `undefined`, dan `undefined` juga falsy — sehingga keluaran
   *   console-nya tampak benar padahal fungsinya rusak. Hanya variabel adegan
   *   yang membongkarnya, jadi keduanya harus diperiksa bersama.
   */
  | { tipe: 'banyak'; semua: Extract<Pemeriksa, { tipe: 'nilai' | 'console' }>[] }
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
      jalan: { dengan: Record<string, string | number | boolean>; harap: Pemeriksa }[]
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
  if (typeof harapan !== typeof dapat) {
    return {
      lulus: false,
      pesan: `Variabel "${nama}" seharusnya bertipe ${typeof harapan}, tetapi isinya ${typeof dapat}.`,
    }
  }
  if (harapan !== dapat) {
    return {
      lulus: false,
      pesan: `Variabel "${nama}" seharusnya ${keTeks(harapan)}, tetapi isinya ${keTeks(dapat)}.`,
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
): Promise<HasilPeriksa> {
  if (keluaran?.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${keluaran.galat}` }
  }

  // Mode "kode mentah": dipakai tes pagar kualitas, yang perlu menjalankan
  // solusi acuan dan jawaban keliru. Eksekusinya terjadi di modul terpisah
  // yang hanya hidup di lingkungan tes (lihat `jalankanKodeUntukUji`).
  if (!keluaran) {
    const { jalankanKodeUntukUji } = await import('./jalankan-uji')
    const hasil = await jalankanKodeUntukUji(pemeriksa, kode)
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
      const hasil = await jalankanPemeriksa(satu, kode, { ...keluaran, nilai: wadah })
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
    return jalankanKodeUntukUji(pemeriksa, kode)
  }

  // pemeriksa.tipe === 'dom'
  if (!keluaran.html) {
    return { lulus: false, pesan: 'Halaman hasil belum bisa dibaca. Pastikan kodemu mengubah DOM.' }
  }
  const { periksaDom } = await import('./periksa-dom')
  return periksaDom(pemeriksa.selektor, pemeriksa.harapan, keluaran.html)
}

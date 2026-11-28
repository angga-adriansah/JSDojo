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
   * Beberapa pemeriksaan `nilai` sekaligus. DIPAKAI KETIKA SOAL MENGUJI NAMA
   * VARIABEL, karena pemeriksa `console` hanya melihat keluaran cetak:
   * `namasiswa` dan `namaSiswa` mencetak teks yang sama, jadi pemeriksa
   * console akan meloloskan nama yang salah — padahal nama itulah yang
   * sedang diajarkan (camelCase).
   */
  | { tipe: 'banyak'; semua: Extract<Pemeriksa, { tipe: 'nilai' }>[] }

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

/** Mengubah nilai apa pun jadi teks yang bisa dibandingkan dengan `urutan`. */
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

  // pemeriksa.tipe === 'dom'
  if (!keluaran.html) {
    return { lulus: false, pesan: 'Halaman hasil belum bisa dibaca. Pastikan kodemu mengubah DOM.' }
  }
  const { periksaDom } = await import('./periksa-dom')
  return periksaDom(pemeriksa.selektor, pemeriksa.harapan, keluaran.html)
}

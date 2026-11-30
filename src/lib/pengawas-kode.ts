/**
 * PENGAWAS KODE REALTIME — asisten yang membaca kode pemain sambil diketik.
 *
 * PERMINTAAN PEMILIK:
 *   "khusus untuk maskot/asisten tambahkan tugasnya untuk memeriksa kode
 *    realtime yang ditulis oleh user dan memberikan pesan sesuai kondisi."
 *
 * APA YANG DIPERIKSA, DAN KENAPA HANYA INI:
 *   Fungsi ini berjalan pada SETIAP ketikan. Kalau ia terlalu banyak memeriksa,
 *   ketikan pemain tersendat — dan asisten yang membuat mengetik jadi lambat
 *   adalah asisten yang buruk. Jadi yang diperiksa hanya kesalahan yang BISA
 *   DIKETAHUI DARI TEKS saja, tanpa menjalankan kode:
 *
 *     1. Kurung belum ditutup          → `console.log("halo"`
 *     2. Tanda kutip belum ditutup     → `let nama = "Budi`
 *     3. Salah ketik `cosole`/`consol` → pemula paling sering menulis ini
 *     4. Memakai variabel yang tidak dideklarasikan di level itu
 *     5. Menulis ulang `let` untuk variabel yang sudah ada
 *     6. Membandingkan dengan `==` padahal level mengajarkan `===`
 *     7. Kode kosong / hanya spasi
 *
 *   Yang TIDAK diperiksa di sini: benar-salah jawaban. Itu tugas `Pemeriksa`,
 *   yang berjalan setelah JALANKAN. Asisten yang membocorkan jawaban sebelum
 *   pemain mencoba akan merusak seluruh latihan.
 *
 * ATURAN PENTING — JANGAN MENEGUR SAAT PEMAIN SEDANG MENGETIK:
 *   Kode setengah jadi SELALU terlihat salah. Kalau asisten langsung berbunyi
 *   saat pemain baru mengetik `conso`, ia akan berbunyi terus dan pemain
 *   mematikannya. Karena itu tiap peringatan punya `tunda` (ms) — berapa lama
 *   kode harus diam sebelum peringatan itu pantas disampaikan.
 */
import type { LevelKonten } from './tipe'

/** Level yang dibutuhkan pengawas: tanpa `solusiAcuan`, karena tidak dipakai. */
type LevelPengawas = Omit<LevelKonten, 'solusiAcuan'>
import { daftarJalan } from './periksa'

/** Satu temuan pada kode pemain. */
export type Temuan = {
  /** Kunci stabil, dipakai untuk meredam pengulangan. */
  kunci: string
  /** Kalimat untuk pemain. Satu kalimat, menyebut tindakannya. */
  pesan: string
  /** Seberapa mendesak. `galat` = kode tidak akan jalan sama sekali. */
  tingkat: 'galat' | 'saran'
  /** Nomor baris (1-based) tempat temuan, bila bisa ditentukan. */
  baris?: number
  /**
   * Berapa lama (ms) kode harus diam sebelum temuan ini disampaikan.
   * Mencegah asisten berbunyi di tengah kata yang sedang diketik.
   */
  tunda: number
}

/**
 * Memeriksa kode pemain dan mengembalikan paling banyak SATU temuan.
 *
 * KENAPA HANYA SATU: asisten adalah teman yang menunjuk satu hal, bukan mesin
 * pemeriksa yang mengeluarkan daftar. Pemain yang menerima lima peringatan
 * sekaligus berhenti membaca. Satu temuan yang paling mendesak lebih berguna.
 */
export function periksaKodeRealtime(kode: string, level?: LevelPengawas): Temuan | null {
  const semua = cariSemuaTemuan(kode, level)
  if (semua.length === 0) return null

  // Yang paling mendesak dulu: galat menghentikan kode, saran tidak.
  const galat = semua.filter((t) => t.tingkat === 'galat')
  const pilihan = galat.length > 0 ? galat : semua
  // Dalam tingkat yang sama, yang paling awal di kode lebih mudah dicari.
  return pilihan.sort((a, b) => (a.baris ?? 999) - (b.baris ?? 999))[0]
}

/** Seluruh temuan, diekspor untuk tes. Pemanggil memakai `periksaKodeRealtime`. */
export function cariSemuaTemuan(kode: string, level?: LevelPengawas): Temuan[] {
  const temuan: Temuan[] = []

  // --- 1. Kode kosong -----------------------------------------------------
  if (kode.trim().length === 0) {
    return [
      {
        kunci: 'kosong',
        pesan: 'Kotak kode masih kosong. Mulai dari satu baris saja — tulis apa yang kamu ingin komputer lakukan.',
        tingkat: 'saran',
        tunda: 2200,
      },
    ]
  }

  const baris = kode.split('\n')

  for (let i = 0; i < baris.length; i += 1) {
    const isi = baris[i]
    const nomor = i + 1

    // Lewati komentar — teks di dalam komentar bukan kode.
    const tanpaKomentar = buangKomentar(isi)

    // --- 2. Salah ketik nama fungsi console ------------------------------
    const salahConsole = /\b(cosole|consol|consle|consoel|consolee)\b/.exec(tanpaKomentar)
    if (salahConsole) {
      temuan.push({
        kunci: `console-${salahConsole[1]}`,
        pesan: `"${salahConsole[1]}" bukan perintah yang dikenal JavaScript. Yang benar: console.log.`,
        tingkat: 'galat',
        baris: nomor,
        tunda: 1200,
      })
    }

    // --- 3. Tanda kutip belum ditutup -----------------------------------
    const kutip = hitungKutip(tanpaKomentar)
    if (kutip.ganjil) {
      temuan.push({
        kunci: 'kutip',
        pesan: 'Ada tanda kutip yang belum ditutup di baris ini. Teks harus diapit dua kutip: "seperti ini".',
        tingkat: 'galat',
        baris: nomor,
        tunda: 1400,
      })
    }

    // --- 4. Kurung belum ditutup ---------------------------------------
    const kurung = hitungKurung(tanpaKomentar)
    if (kurung > 0) {
      temuan.push({
        kunci: `kurung-${nomor}`,
        pesan: 'Kurung buka ( belum punya pasangan ). Setiap ( harus ditutup dengan ).',
        tingkat: 'galat',
        baris: nomor,
        tunda: 1400,
      })
    }

    // --- 5. `==` padahal level mengajarkan `===` ------------------------
    if (/\b[a-zA-Z_$][\w$]*\s*==\s*[^=]/.test(tanpaKomentar) && /===/.test(level?.instruksi ?? '')) {
      temuan.push({
        kunci: `samadengan-${nomor}`,
        pesan: 'Level ini memakai === (tiga sama dengan). Dua sama dengan (==) membandingkan dengan cara lain.',
        tingkat: 'saran',
        baris: nomor,
        tunda: 2000,
      })
    }
  }

  // --- 6. Memakai variabel yang belum pernah dibuat ----------------------
  const dipakai = variabelDipakai(kode)
  const dibuat = variabelDibuat(kode)
  if (level) {
    const dikenal = new Set([...dibuat, ...variabelDariLevel(level)])
    const asing = [...dipakai].filter((v) => !dikenal.has(v))
    if (asing.length > 0) {
      temuan.push({
        kunci: `asing-${asing[0]}`,
        pesan: `Variabel "${asing[0]}" belum pernah kamu buat. Buat dulu dengan let atau const sebelum dipakai.`,
        tingkat: 'galat',
        tunda: 1800,
      })
    }
  }

  // --- 7. `let` ditulis dua kali untuk nama yang sama -------------------
  const ganda = variabelGanda(kode)
  if (ganda) {
    temuan.push({
      kunci: `ganda-${ganda}`,
      pesan: `"${ganda}" sudah kamu buat di baris sebelumnya. Untuk mengubah isinya, tulis namanya saja tanpa let.`,
      tingkat: 'galat',
      tunda: 1800,
    })
  }

  return temuan
}

/** Membuang komentar `// ...` dari satu baris. Komentar bukan kode. */
function buangKomentar(baris: string): string {
  const i = baris.indexOf('//')
  return i >= 0 ? baris.slice(0, i) : baris
}

/**
 * Menghitung kutip: apakah jumlahnya ganjil (berarti ada yang belum ditutup).
 *
 * Kutip di dalam teks yang sudah dibuka diabaikan, karena `"dia bilang \"hai\""`
 * adalah teks yang sah. Kutip tunggal dan ganda dihitung terpisah.
 */
function hitungKutip(baris: string): { ganjil: boolean } {
  for (const jenis of ['"', "'", '`']) {
    let jumlah = 0
    for (let i = 0; i < baris.length; i += 1) {
      if (baris[i] === '\\') {
        i += 1
        continue
      }
      if (baris[i] === jenis) jumlah += 1
    }
    if (jumlah % 2 === 1) return { ganjil: true }
  }
  return { ganjil: false }
}

/**
 * Menghitung selisih kurung buka dan tutup. Positif = ada yang belum ditutup.
 *
 * Kurung di dalam teks diabaikan: `console.log("(halo")` adalah kode yang sah,
 * dan menegurnya akan membuat pemain bingung.
 */
function hitungKurung(baris: string): number {
  let selisih = 0
  let dalamKutip: string | null = null

  for (let i = 0; i < baris.length; i += 1) {
    const c = baris[i]
    if (c === '\\') {
      i += 1
      continue
    }
    if (dalamKutip) {
      if (c === dalamKutip) dalamKutip = null
      continue
    }
    if (c === '"' || c === "'" || c === '`') {
      dalamKutip = c
      continue
    }
    if (c === '(') selisih += 1
    if (c === ')') selisih -= 1
  }
  return selisih
}

/** Nama variabel yang DIBUAT di kode: `let x`, `const y`, `var z`. */
function variabelDibuat(kode: string): string[] {
  const hasil: string[] = []
  const pola = /\b(?:let|const|var)\s+([A-Za-z_$][\w$]*)/g
  let m: RegExpExecArray | null
  while ((m = pola.exec(kode)) !== null) hasil.push(m[1])
  return hasil
}

/**
 * Nama FUNGSI dan PARAMETER yang dideklarasikan kode pemain.
 *
 * ==================================================================
 * KENAPA INI WAJIB ADA — CACAT YANG DICEGAH
 * ==================================================================
 *
 * Materi P5 mengajarkan MEMBUAT fungsi. Kode yang benar bentuknya:
 *
 *     function luasPersegi(sisi) {
 *       return sisi * sisi
 *     }
 *
 * `variabelDipakai()` melihat setiap nama yang bukan kata kunci sebagai
 * "variabel yang dipakai". Tanpa fungsi ini, `luasPersegi` dan `sisi` dianggap
 * variabel asing, dan asisten menegur
 *
 *     "Variabel 'luasPersegi' belum pernah kamu buat."
 *
 * tepat ketika pemain menulis jawaban yang BENAR. Teguran itu muncul SEBELUM
 * sandbox berjalan, jadi pemain tidak punya cara melewatinya. Bentuk cacatnya
 * persis sama dengan P3 (asisten menegur `umur` yang justru disuntikkan soal).
 *
 * Yang dikenali:
 *   1. `function nama(a, b)` → `nama`, `a`, `b`
 *   2. `const nama = (a, b) =>` dan `const nama = a =>` → `nama`, `a`
 *   3. `const nama = function (a)` → `nama`, `a`
 *   4. `return` di dalam fungsi TIDAK diperiksa di sini; hasilnya diuji sandbox.
 */
function namaDideklarasikanFungsi(kode: string): string[] {
  const hasil: string[] = []

  // 1. function nama(a, b) { ... }
  const polaFungsi = /\bfunction\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/g
  let m: RegExpExecArray | null
  while ((m = polaFungsi.exec(kode)) !== null) {
    hasil.push(m[1])
    for (const p of m[2].split(',')) {
      const nama = p.trim().split(/[=\s]/)[0]
      if (nama) hasil.push(nama)
    }
  }

  // 2. const nama = (a, b) => ...   dan   const nama = a => ...
  const polaPanah = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g
  while ((m = polaPanah.exec(kode)) !== null) {
    hasil.push(m[1])
    const daftar = m[2] ?? m[3] ?? ''
    for (const p of daftar.split(',')) {
      const nama = p.trim().split(/[=\s]/)[0]
      if (nama) hasil.push(nama)
    }
  }

  // 3. const nama = function (a) { ... }
  const polaEkspresi = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*function\s*\(([^)]*)\)/g
  while ((m = polaEkspresi.exec(kode)) !== null) {
    hasil.push(m[1])
    for (const p of m[2].split(',')) {
      const nama = p.trim().split(/[=\s]/)[0]
      if (nama) hasil.push(nama)
    }
  }

  return hasil
}

/** Nama yang ditulis `let`/`const` LEBIH DARI SEKALI — itu galat JavaScript. */
function variabelGanda(kode: string): string | null {
  const dibuat = variabelDibuat(kode)
  const terlihat = new Set<string>()
  for (const nama of dibuat) {
    if (terlihat.has(nama)) return nama
    terlihat.add(nama)
  }
  return null
}

/**
 * Nama variabel yang DIPAKAI di kode (bukan yang dibuat).
 *
 * Kata kunci JavaScript dan nama bawaan peramban dibuang, karena bukan
 * variabel pemain. Tanpa pembuangan ini, `console.log` akan dianggap memakai
 * variabel bernama "console", dan asisten menegur hal yang benar.
 */
function variabelDipakai(kode: string): Set<string> {
  const CADANGAN = new Set([
    'let', 'const', 'var', 'function', 'return', 'if', 'else', 'for', 'while',
    'do', 'switch', 'case', 'break', 'continue', 'new', 'typeof', 'instanceof',
    'in', 'of', 'this', 'null', 'undefined', 'true', 'false', 'console', 'log',
    'String', 'Number', 'Boolean', 'Array', 'Object', 'Math', 'JSON', 'parseInt',
    'parseFloat', 'document', 'window', 'alert', 'prompt', 'length', 'NaN',
  ])

  const hasil = new Set<string>()
  // Buang isi teks dan komentar lebih dulu, lalu ambil semua nama.
  const bersih = kode
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/"(?:[^"\\]|\\.)*"/g, '""')
    .replace(/'(?:[^'\\]|\\.)*'/g, "''")
    .replace(/`(?:[^`\\]|\\.)*`/g, '``')
    // KUNCI OBJECT bukan variabel. Tanpa pembuangan ini, `{ nama: "Rina" }`
    // membuat asisten menegur "variabel nama belum pernah kamu buat" —
    // padahal `nama` di situ hanya nama properti. Sudah terukur di tes.
    .replace(/([A-Za-z_$][\w$]*)\s*:/g, ':')

  let m: RegExpExecArray | null
  // Nama yang muncul SETELAH titik adalah properti (`siswa.nama`), bukan
  // variabel. Melewatinya penting: kalau tidak, `.nama` dianggap variabel asing.
  const pola = /(\.?)\b([A-Za-z_$][\w$]*)\b/g
  while ((m = pola.exec(bersih)) !== null) {
    if (m[1] === '.') continue
    const nama = m[2]
    if (CADANGAN.has(nama)) continue
    // Angka dan kata setelah titik dua (kunci object) bukan variabel.
    if (/^\d/.test(nama)) continue
    hasil.add(nama)
  }
  // Buang nama yang justru DIBUAT oleh kode itu sendiri.
  for (const nama of variabelDibuat(kode)) hasil.delete(nama)
  // Buang nama fungsi dan parameternya — keduanya DIBUAT oleh kode, bukan
  // dipakai dari luar. Tanpa ini, materi P5 menegur jawaban yang benar.
  for (const nama of namaDideklarasikanFungsi(kode)) hasil.delete(nama)
  return hasil
}

/**
 * Variabel yang sudah tersedia untuk pemain tanpa perlu ditulis sendiri.
 *
 * DUA SUMBER, dan keduanya WAJIB:
 *
 *   1. `kodeAwal` — pola P1/P2: level memberi `let judul = "Belajar JS"`,
 *      jadi `judul` boleh dipakai walau pemain tidak menulis `let`-nya.
 *
 *   2. `pemeriksa.jalan[].dengan` — pola P3: level percabangan MENYUNTIKKAN
 *      nilainya lewat pemeriksa, dan pemain justru DILARANG membuatnya.
 *
 * KENAPA SUMBER KEDUA DITAMBAHKAN (cacat nyata yang pernah terjadi):
 *   Sebelum ini, hanya `kodeAwal` yang dibaca. Di P3 `kodeAwal` sengaja kosong
 *   (hanya komentar pengingat), jadi `umur`, `nilai`, `musim`, dan seterusnya
 *   tidak dikenal. Akibatnya asisten menegur
 *
 *     "Variabel 'umur' belum pernah kamu buat."
 *
 *   tepat ketika pemain menulis jawaban yang BENAR — dan galat itu muncul
 *   SEBELUM sandbox dijalankan, sehingga pemain tidak punya cara melewatinya.
 *   Terlihat di peramban, tidak terlihat di tes mana pun.
 */
function variabelDariLevel(level: LevelPengawas): string[] {
  const dariKodeAwal = variabelDibuat(level.kodeAwal ?? '')
  /*
    `daftarJalan` adalah sumber yang TEPAT untuk nilai suntikan: ia
    mengembalikan `dengan` milik tiap jalan, dan `[{ dengan: {} }]` untuk
    pemeriksa biasa (P1/P2) — sehingga materi lain tidak terpengaruh.

    TIDAK memakai `namaVariabelDiperiksa`: fungsi itu juga mengembalikan nama
    variabel yang DIMINTA dibuat pemeriksa `nilai`. Kalau dipakai di sini,
    variabel yang seharusnya ditulis pemain justru dianggap sudah tersedia, dan
    asisten berhenti menegur kesalahan yang nyata.
  */
  const dariSuntikan = daftarJalan(level.pemeriksa).flatMap((j) => Object.keys(j.dengan))
  return Array.from(new Set([...dariKodeAwal, ...dariSuntikan]))
}

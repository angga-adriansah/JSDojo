/**
 * Progres di peramban (localStorage) — sebelum dan sesudah login.
 *
 * KENAPA LOCALSTORAGE ADA SAMA SEKALI, padahal progres memakai akun:
 *   Pemilik memutuskan login ditawarkan SETELAH Level 5 materi pertama
 *   (keputusan D2). Artinya pemain bisa menyelesaikan 5 level tanpa akun.
 *   Kalau progres hanya disimpan di akun, lima level pertama itu hilang saat
 *   pemain menolak login, dan itu menghukum pemain karena mencoba.
 *
 *   Jadi: peramban mencatat lebih dulu, akun menggantikannya setelah login
 *   (lihat `src/lib/akun-progres.ts`). `unggahProgres` menggabungkan
 *   keduanya, bukan menimpa — kalau menimpa, progres perangkat ini hilang.
 *
 * ATURAN: fungsi di sini TIDAK BOLEH melempar. localStorage bisa dilarang
 * (mode penyamaran, pengaturan privasi) dan aplikasi harus tetap berjalan
 * tanpa progres tersimpan — bukan menampilkan galat ke pemain.
 */

import { jumlahXp } from '@/lib/nilai'

const KUNCI = 'jsdojo:progres:v1'

export type CatatanLevel = {
  materi: string
  nomor: number
  skor: number
  xp: number
  /** Waktu selesai dalam milidetik epoch. */
  pada: number
  /**
   * `userId` pemilik catatan ini, bila berasal dari sebuah akun.
   *
   * KENAPA PERLU: setelah perbaikan "progres akun masuk ke peramban",
   * `localStorage` kini MENYIMPAN progres milik akun. Di laptop yang dipakai
   * bergantian (mis. dua akun Google di satu keluarga), akun kedua bisa
   * mewarisi progres akun pertama — lalu mengunggahnya sebagai miliknya.
   *
   * Catatan TANPA `akun` adalah progres tamu: dibuat sebelum login, dan
   * memang milik perangkat ini. Catatan dengan `akun` berbeda dari pengguna
   * yang sedang login TIDAK diunggah.
   */
  akun?: string
}

export type ProgresBrowser = {
  level: Record<string, CatatanLevel>
}

function kunciLevel(materi: string, nomor: number): string {
  return `${materi}-${nomor}`
}

/** Membaca seluruh progres. Mengembalikan objek kosong bila tidak ada/rusak. */
export function bacaProgres(): ProgresBrowser {
  if (typeof window === 'undefined') return { level: {} }
  try {
    const mentah = window.localStorage.getItem(KUNCI)
    if (!mentah) return { level: {} }
    const terurai = JSON.parse(mentah) as ProgresBrowser
    if (!terurai || typeof terurai !== 'object' || typeof terurai.level !== 'object') {
      return { level: {} }
    }
    return { level: terurai.level ?? {} }
  } catch {
    // Data rusak atau localStorage dilarang: mulai dari kosong, jangan gagal.
    return { level: {} }
  }
}

/** Menyimpan satu level sebagai selesai. */
export function simpanSelesai(catatan: Omit<CatatanLevel, 'pada'>): void {
  if (typeof window === 'undefined') return
  try {
    const sekarang = bacaProgres()
    const kunci = kunciLevel(catatan.materi, catatan.nomor)
    const sebelumnya = sekarang.level[kunci]

    // Skor hanya boleh NAIK. Kalau pemain mengulang dan hasilnya lebih buruk,
    // yang disimpan tetap yang terbaik — mengulang tidak boleh merugikan.
    if (sebelumnya && sebelumnya.skor >= catatan.skor) return

    sekarang.level[kunci] = { ...catatan, pada: Date.now() }
    window.localStorage.setItem(KUNCI, JSON.stringify(sekarang))
  } catch {
    // Tidak bisa menyimpan bukan alasan menghentikan permainan.
  }
}

/** Apakah satu level sudah pernah diselesaikan. */
export function sudahSelesai(materi: string, nomor: number): boolean {
  return kunciLevel(materi, nomor) in bacaProgres().level
}

/** Jumlah level selesai dalam satu materi. */
export function jumlahSelesaiMateri(materi: string): number {
  const progres = bacaProgres()
  return Object.values(progres.level).filter((c) => c.materi === materi).length
}

/**
 * Level berikutnya yang boleh dimainkan dalam satu materi.
 *
 * ATURAN PEMILIK: tidak ada lompat level (keputusan D1). Jadi ini selalu
 * "level pertama yang belum selesai", bukan "level yang dipilih pemain".
 * Dibatasi sampai akhir materi.
 */
export function levelBerikutnya(materi: string, jumlahLevel: number): number {
  const progres = bacaProgres()
  for (let n = 1; n <= jumlahLevel; n += 1) {
    if (!(kunciLevel(materi, n) in progres.level)) return n
  }
  return jumlahLevel
}

/**
 * Total XP dari semua level yang selesai di peramban.
 *
 * Memakai `jumlahXp` dari `@/lib/nilai` — rumus yang SAMA dengan yang dipakai
 * server. Sebelumnya di sini tertulis `c.xp ?? 0`, sementara database memakai
 * `@default(10)`. Akibatnya pemain tanpa akun akan melihat XP lebih kecil
 * daripada setelah ia login, seolah login menambah XP secara ajaib.
 */
export function totalXpBrowser(): number {
  return jumlahXp(Object.values(bacaProgres().level))
}

/** Menghapus seluruh progres peramban — dipakai setelah berhasil digabung ke akun. */
export function hapusProgresBrowser(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(KUNCI)
  } catch {
    // Diabaikan.
  }
}

/**
 * NAMA EVENT: memberi tahu halaman yang sedang terbuka bahwa progres berubah.
 *
 * KENAPA PERLU: `PetaLevel` dan `HalamanLevel` membaca `localStorage` sekali
 * saat dipasang. Saat progres dari akun masuk belakangan (setelah login),
 * komponen itu sudah terlanjur membaca versi kosong — dan peta tetap
 * menampilkan "0 level selesai" sampai halaman dimuat ulang manual.
 *
 * `location.reload()` TIDAK dipakai: penggabungan berjalan tiap beberapa detik,
 * dan memuat ulang halaman bisa menghapus kode yang sedang diketik pemain.
 */
export const EVENT_PROGRES_BERUBAH = 'jsdojo:progres-berubah'

/**
 * MENGGABUNGKAN progres dari akun ke `localStorage` — ARAH YANG SELAMA INI
 * TIDAK ADA, dan itulah penyebab laporan "progres saya hilang".
 *
 * ==========================================================================
 * BUG YANG DIPERBAIKI
 * ==========================================================================
 *
 * Sebelum fungsi ini, hanya ada satu arah: peramban → akun
 * (`unggahProgresPeramban`). Setelah unggah berhasil, `PenggabungProgres`
 * MENGHAPUS `localStorage`. Sementara itu kunci level dan peta membaca
 * `localStorage` SAJA. Hasilnya, tepat setelah login:
 *
 *     database  : 8 level selesai        (benar, tampil di /profil)
 *     localStorage: kosong               (dihapus setelah unggah)
 *     peta/level : "0 dari 25 selesai", semua terkunci
 *
 * Pemain melihat profilnya berkata 8 level, lalu dipaksa mulai dari level 1.
 * Di perangkat lain atau setelah data peramban dibersihkan, gejalanya sama
 * bahkan tanpa pernah menyentuh tombol keluar.
 *
 * ==========================================================================
 * ATURAN PENGGABUNGAN: UNION, BUKAN TIMPA
 * ==========================================================================
 *
 * Data peramban TIDAK BOLEH hilang karena data akun lebih tua atau tidak
 * lengkap (mis. unggahan sebelumnya gagal separuh jalan). Karena itu:
 *
 *   - level yang belum ada di peramban → ditambahkan,
 *   - level yang sudah ada → skor TERTINGGI yang menang,
 *   - waktu selesai = yang TERAWAL (itu kapan pemain benar-benar lulus).
 *
 * @returns jumlah level yang BARU masuk ke peramban.
 */
export function gabungKePeramban(daftar: readonly CatatanLevel[], pemilik?: string): number {
  if (typeof window === 'undefined') return 0
  if (!Array.isArray(daftar) || daftar.length === 0) return 0

  try {
    const sekarang = bacaProgres()
    let baru = 0

    for (const c of daftar) {
      if (!c || typeof c.materi !== 'string' || !Number.isInteger(c.nomor) || c.nomor < 1) continue

      const kunci = kunciLevel(c.materi, c.nomor)
      const lama = sekarang.level[kunci]

      if (!lama) {
        sekarang.level[kunci] = {
          materi: c.materi,
          nomor: c.nomor,
          skor: Number.isFinite(c.skor) ? c.skor : 0,
          xp: Number.isFinite(c.xp) ? c.xp : 0,
          pada: Number.isFinite(c.pada) ? c.pada : Date.now(),
          /* Catatan dari database SELALU milik akun yang sedang login. */
          akun: c.akun ?? pemilik,
        }
        baru += 1
        continue
      }

      sekarang.level[kunci] = {
        materi: c.materi,
        nomor: c.nomor,
        skor: Math.max(lama.skor, Number.isFinite(c.skor) ? c.skor : 0),
        xp: lama.xp || (Number.isFinite(c.xp) ? c.xp : 0),
        pada: Math.min(lama.pada, Number.isFinite(c.pada) ? c.pada : lama.pada),
        /* Kepemilikan yang sudah tercatat tidak ditimpa. */
        akun: lama.akun ?? c.akun ?? pemilik,
      }
    }

    window.localStorage.setItem(KUNCI, JSON.stringify(sekarang))

    /*
      Diumumkan walau `baru === 0`: skor atau waktu bisa saja berubah, dan
      pendengar dipersilakan memutuskan sendiri. Biayanya satu peristiwa.
    */
    beritahuProgresBerubah()

    return baru
  } catch {
    return 0
  }
}

/**
 * Menandai SEMUA catatan yang belum punya pemilik sebagai milik `pemilik`.
 *
 * Dipakai setelah sinkronisasi berhasil: catatan tanpa `akun` adalah progres
 * tamu yang dibuat di perangkat ini sebelum login, dan pemain yang sedang
 * login-lah yang berhak atasnya. Tanpa penandaan, catatan itu akan ikut
 * terunggah ke akun BERIKUTNYA yang login di perangkat yang sama.
 */
export function tandaiPemilik(pemilik: string): void {
  if (typeof window === 'undefined' || !pemilik) return
  try {
    const sekarang = bacaProgres()
    let berubah = false
    for (const kunci of Object.keys(sekarang.level)) {
      const c = sekarang.level[kunci]
      if (c && !c.akun) {
        sekarang.level[kunci] = { ...c, akun: pemilik }
        berubah = true
      }
    }
    if (berubah) {
      window.localStorage.setItem(KUNCI, JSON.stringify(sekarang))
      beritahuProgresBerubah()
    }
  } catch {
    // Penandaan gagal bukan alasan menghentikan permainan.
  }
}

/** Mengumumkan perubahan progres ke komponen yang sedang terpasang. */
export function beritahuProgresBerubah(): void {
  if (typeof window === 'undefined') return
  try {
    window.dispatchEvent(new Event(EVENT_PROGRES_BERUBAH))
  } catch {
    // Lingkungan tanpa Event (mis. tes lama) — abaikan.
  }
}

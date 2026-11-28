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

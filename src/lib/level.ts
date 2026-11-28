/**
 * LEVEL PEMAIN & XP — satu rumus, dipakai server DAN peramban.
 *
 * KENAPA RUMUSNYA DI SINI, BUKAN DI KOMPONEN:
 *   Angka level muncul di tiga tempat: halaman profil, badge di navbar, dan
 *   pengumuman asisten saat naik level. Kalau masing-masing menghitung sendiri,
 *   pemain bisa melihat "Level 4" di satu tempat dan "Level 5" di tempat lain
 *   pada detik yang sama — dan langsung berhenti percaya pada seluruh angkanya.
 *
 * KENAPA TANGGA, BUKAN `xp / 100`:
 *   Pembagian rata membuat level pertama butuh 100 XP (10 level selesai) dan
 *   level ke-20 juga butuh 100 XP. Di awal permainan itu terasa sangat lambat
 *   (pemain menyelesaikan 10 level tanpa pernah naik level), di akhir terasa
 *   tanpa arti. Tangga yang menanjak memberi kemenangan cepat di awal lalu
 *   melambat — pola yang sama dengan permainan pada umumnya.
 */

/** XP yang dibutuhkan untuk naik DARI level `n` ke `n + 1`. */
export function xpUntukNaik(n: number): number {
  if (n < 1) return 0
  // 100, 140, 180, 220, … (naik 40 tiap level)
  return 100 + (n - 1) * 40
}

export type LevelPemain = {
  /** Level pemain sekarang, mulai dari 1. */
  level: number
  /** XP di dalam level ini (sudah dikurangi tangga sebelumnya). */
  xpDiLevel: number
  /** XP yang dibutuhkan untuk menyelesaikan level ini. */
  butuh: number
  /** 0..1 — bagian level yang sudah terisi, untuk lebar bar. */
  persen: number
  /** Total XP yang dimiliki. */
  totalXp: number
  /** XP yang kurang untuk naik level. */
  sisa: number
}

/**
 * Menghitung level pemain dari total XP.
 *
 * `xp` negatif atau bukan angka diperlakukan sebagai 0. Ini bukan kehati-hatian
 * berlebihan: nilai XP datang dari database dan dari localStorage, keduanya bisa
 * berisi sampah (data lama, suntingan manual). Fungsi ini tidak boleh
 * menghasilkan `NaN` yang lalu merambat ke lebar bar dan membuatnya menghilang.
 */
export function hitungLevel(xpMentah: number): LevelPemain {
  const totalXp = Number.isFinite(xpMentah) && xpMentah > 0 ? Math.floor(xpMentah) : 0

  let level = 1
  let sisaXp = totalXp
  /*
    Batas 999 murni pengaman: tanpa itu, XP yang sangat besar (atau `Infinity`
    yang lolos) akan membuat perulangan ini berjalan selamanya dan membekukan
    halaman. Dengan batas, hasilnya salah tapi halaman tetap hidup.
  */
  while (level < 999 && sisaXp >= xpUntukNaik(level)) {
    sisaXp -= xpUntukNaik(level)
    level += 1
  }

  const butuh = xpUntukNaik(level)
  return {
    level,
    xpDiLevel: sisaXp,
    butuh,
    persen: butuh > 0 ? Math.min(1, sisaXp / butuh) : 1,
    totalXp,
    sisa: Math.max(0, butuh - sisaXp),
  }
}

/**
 * Gelar singkat untuk sebuah level pemain.
 *
 * KENAPA ADA GELAR, BUKAN HANYA ANGKA: "Level 7" tidak memberi tahu pemain
 * seberapa jauh ia sudah berjalan. Gelar memberi nama pada kemajuan itu, dan
 * itulah yang membuat perjalanan terasa punya bab, bukan sekadar bilangan.
 */
export function gelarLevel(level: number): string {
  if (level >= 30) return 'Sang Naga'
  if (level >= 20) return 'Arsitek Kode'
  if (level >= 14) return 'Perancang'
  if (level >= 9) return 'Perakit'
  if (level >= 5) return 'Penjelajah'
  return 'Pemula'
}

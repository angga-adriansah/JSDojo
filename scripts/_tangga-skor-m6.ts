/*
 * MEMBUAT TANGGA SKOR M6 YANG NAIK MONOTON.
 *
 * ==================================================================
 * MENGAPA DIGENERATE, BUKAN DITULIS TANGAN
 * ==================================================================
 *
 * `tests/konten.test.ts` §8-3 menuntut total skor tidak pernah TURUN dari level
 * ke level berikutnya. Skor ditulis tangan 30 kali berarti 30 kesempatan salah,
 * dan kesalahannya tidak terlihat sebagai galat — hanya sebagai tes merah yang
 * membingungkan. Terukur: tulisan tangan pertama M6 melanggar §8-3 di 11 level
 * (L7 27→26, L9 27→25, L17 27→24, dan seterusnya).
 *
 * Tangga di sini menjaga DUA hal sekaligus:
 *
 *   1. Total naik monoton, dan selisihnya kecil (0 atau 1), supaya pemain tidak
 *      melihat lompatan aneh.
 *   2. Tiap komponen bergerak menurut MAKNA-nya:
 *        - `langkah`  (seberapa tepat langkahnya)  naik pelan di awal
 *        - `bantuan`  (seberapa mandiri)           TURUN di akhir materi, karena
 *                                                   level ujian memang lebih
 *                                                   sedikit dibantu
 *        - `konsep`   (pemahaman konsep)           naik sepanjang materi
 *        - `kebebasan`(ruang menulis sendiri)      naik sepanjang materi
 *
 * KENAPA `bantuan` TURUN: level terakhir materinya adalah ujian tanpa petunjuk
 * (`petunjuk: []`). Skor bantuan yang tinggi di sana akan berbohong soal
 * kemandirian yang dituntut.
 *
 * PAKAI: npx tsx scripts/_tangga-skor-m6.ts
 *   (mencetak baris `skor: skor(...)` per level, berurutan)
 */
import { cariModul } from '../content/index'

/**
 * Tangga total per level.
 *
 * ==================================================================
 * MENGAPA 23..30 DENGAN SELISIH 0 ATAU 1
 * ==================================================================
 *
 * `skor` punya empat komponen yang tiap-tiapnya 1..10, jadi totalnya maksimal
 * 40. Tetapi §8-3 hanya menuntut TIDAK TURUN, dan total yang langsung mentok di
 * batas atas sejak level ke-8 membuat 22 level sisanya tampak "tidak ada
 * kemajuan" bagi pemain.
 *
 * Tangga 23→30 memberi selisih +1 di 7 dari 30 level: cukup untuk naik monoton,
 * cukup pelan untuk terbaca sebagai kemajuan, dan menyisakan ruang bagi
 * komponen `bantuan` untuk TURUN di akhir materi (level ujian memang lebih
 * sedikit dibantu) tanpa membuat total ikut turun.
 */
function tanggaTotal(jumlah: number): number[] {
  const hasil: number[] = []
  const bawah = 23
  const atas = 30
  for (let i = 0; i < jumlah; i += 1) {
    // Sebar kenaikan merata; level terakhir pasti mencapai `atas`.
    const naik = Math.floor((i * (atas - bawah)) / Math.max(1, jumlah - 1))
    hasil.push(bawah + naik)
  }
  // Pastikan level terakhir tepat `atas`.
  hasil[jumlah - 1] = atas
  return hasil
}

/** Membagi total menjadi empat komponen menurut posisi level dalam materi. */
function pecah(total: number, posisi: number, jumlah: number) {
  // 0 di awal materi, 1 di akhir.
  const t = jumlah <= 1 ? 1 : posisi / (jumlah - 1)

  // `bantuan` turun dari 7 ke 1; `konsep` naik dari 7 ke 10.
  const bantuan = Math.max(1, Math.round(7 - 6 * t))
  const konsep = Math.min(10, Math.round(7 + 3 * t))
  // `kebebasan` naik dari 4 ke 6.
  const kebebasan = Math.min(6, Math.round(4 + 2 * t))
  // `langkah` adalah sisanya, dan tidak boleh kurang dari 3.
  const langkah = Math.max(3, total - bantuan - konsep - kebebasan)

  return { langkah, bantuan, konsep, kebebasan }
}

function main() {
  const modul = cariModul('M6')
  if (!modul) {
    console.log('M6 tidak ditemukan')
    return
  }

  const jumlah = modul.level.length
  const total = tanggaTotal(jumlah)

  let sebelumnya = -1
  console.log(`# ${jumlah} level, total ${total[0]}..${total[jumlah - 1]}`)
  for (let i = 0; i < jumlah; i += 1) {
    const p = pecah(total[i], i, jumlah)
    const j = p.langkah + p.bantuan + p.konsep + p.kebebasan
    if (j !== total[i]) {
      console.log(`  // PERINGATAN L${i + 1}: pecahan ${j} != total ${total[i]}`)
    }
    if (j < sebelumnya) {
      console.log(`  // PERINGATAN L${i + 1}: TURUN dari ${sebelumnya} ke ${j}`)
    }
    sebelumnya = j
    console.log(
      `  skor: skor(${p.langkah}, ${p.bantuan}, ${p.konsep}, ${p.kebebasan}), // L${i + 1} = ${j}`,
    )
  }
}

main()

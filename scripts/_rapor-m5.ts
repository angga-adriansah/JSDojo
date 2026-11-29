/*
 * RAPOR M5 — memeriksa 35 level lewat DUA jalur sekaligus.
 *
 * ==================================================================
 * KENAPA DUA JALUR
 * ==================================================================
 *
 * Tes resmi (`tests/konten.test.ts`) menjalankan kode pemain di jsdom. Pemain di
 * peramban menjalankan `SKRIP_SHIM_DOM`. Keduanya berbeda: jsdom punya `<form>`,
 * dan keduanya membangun selektor dengan cara yang tidak identik.
 *
 * Level yang lulus di jsdom tetapi gagal di shim adalah level yang MENYALAHKAN
 * PEMAIN di layar sungguhan. Karena itu setiap solusi M5 dijalankan di kedua
 * jalur.
 *
 * Untuk setiap level, yang diperiksa:
 *   1. solusiAcuan LULUS di jalur shim (peramban)
 *   2. setiap salahUmum GAGAL di jalur shim
 *   3. kelengkapan materi: penjelasan, jebakan, petunjuk, picu
 *
 * CATATAN TANDA TANGAN: `periksaDom(selektor, harapan, html)` — async, dan
 * argumennya BUKAN objek pemeriksa. Kesalahan pertama skrip ini memakai
 * `periksaDom(html, pemeriksa)`, yang menghasilkan `undefined` dan melaporkan
 * SEMUA level gagal. Kegagalan yang seragam seperti itu adalah tanda bug di
 * alat pemeriksa, bukan di materi.
 *
 * PAKAI: npx tsx scripts/_rapor-m5.ts
 */
import { M5 } from '../content/m5-event'
import { periksaDom } from '../src/lib/periksa-dom'
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'
import type { HarapanDom } from '../src/lib/periksa-dom'
import type { Pemeriksa } from '../src/lib/tipe'

/** Jalankan kode pemain + picu di SHIM, kembalikan HTML hasil atau teks galat. */
function jalankanDiShim(kode: string, html: string, picu: { selektor: string; jenis: string }[]): string {
  const pembungkus = `
${SKRIP_SHIM_DOM}
var dokumen = shimBuatDokumen(${JSON.stringify(html)});
try {
  (function (document) {
${kode}
  })(dokumen);
} catch (e) {
  return 'GALAT_JALAN: ' + (e && e.message ? e.message : String(e));
}
try {
  dokumen.__picu(${JSON.stringify(picu)});
} catch (e) {
  return 'GALAT_PICU: ' + (e && e.message ? e.message : String(e));
}
return dokumen.__htmlHasil();
`
  return String(new Function(pembungkus)())
}

/** Pecah pemeriksa 'banyak' menjadi satu per satu. */
function daftarPemeriksa(p: Pemeriksa): Pemeriksa[] {
  if (p && p.tipe === 'banyak') return p.semua as Pemeriksa[]
  return [p]
}

/** Periksa HTML memakai periksaDom dengan tanda tangan yang benar. */
async function lulusSemua(html: string, pemeriksa: Pemeriksa): Promise<boolean> {
  for (const satu of daftarPemeriksa(pemeriksa)) {
    const dom = satu as unknown as { selektor: string; harapan: HarapanDom }
    const hasil = await periksaDom(dom.selektor, dom.harapan, html)
    if (!hasil.lulus) return false
  }
  return true
}

async function main() {
  let jumlahMasalah = 0
  const masalah = (teks: string) => {
    jumlahMasalah += 1
    console.log(`  MASALAH ${teks}`)
  }

  for (const level of M5.level) {
    const p = level.panggung
    if (!p) {
      masalah(`L${level.nomor}: tidak punya panggung`)
      continue
    }
    const picu = p.picu ?? []

    // --- 1. solusi lulus di jalur shim
    const hasilSolusi = jalankanDiShim(level.solusiAcuan, p.html, picu)
    if (hasilSolusi.startsWith('GALAT_')) {
      masalah(`L${level.nomor}: solusi GAGAL di shim — ${hasilSolusi}`)
    } else if (!(await lulusSemua(hasilSolusi, level.pemeriksa))) {
      masalah(`L${level.nomor}: solusi lulus di jsdom tetapi GAGAL di shim`)
    }

    // --- 2. setiap salahUmum gagal di jalur shim
    for (const salah of level.salahUmum) {
      const hasilSalah = jalankanDiShim(salah, p.html, picu)
      // Galat jalan saat menjawab salah itu SAH: yang penting tidak diluluskan.
      if (hasilSalah.startsWith('GALAT_')) continue
      if (await lulusSemua(hasilSalah, level.pemeriksa)) {
        masalah(`L${level.nomor}: salahUmum DILULUSKAN — ${salah.split('\n')[0]}`)
      }
    }

    // --- 3. kelengkapan materi
    if (!level.penjelasan) {
      masalah(`L${level.nomor}: tanpa penjelasan`)
    } else {
      const pn = level.penjelasan
      if (!pn.konsep || !pn.fungsi || !pn.caraPakai) masalah(`L${level.nomor}: penjelasan tidak lengkap`)
      if (!pn.contoh || !pn.contoh.kode || !pn.contoh.hasil) masalah(`L${level.nomor}: contoh tidak lengkap`)
      if (!pn.jebakan || pn.jebakan.length < 3) masalah(`L${level.nomor}: jebakan kurang dari 3`)
    }

    const ujian = level.nomor === M5.level.length
    if (ujian) {
      if (level.petunjuk.length !== 0) masalah(`L${level.nomor}: ujian masih punya petunjuk`)
    } else if (level.petunjuk.length !== 3) {
      masalah(`L${level.nomor}: petunjuk ${level.petunjuk.length}, seharusnya 3`)
    }
    if (picu.length === 0) masalah(`L${level.nomor}: tidak memicu kejadian apa pun`)
    if (level.salahUmum.length < 3) masalah(`L${level.nomor}: salahUmum kurang dari 3`)
  }

  console.log('')
  console.log(
    jumlahMasalah === 0
      ? `BERSIH — ${M5.level.length} level lolos di jalur shim (peramban)`
      : `${jumlahMasalah} masalah ditemukan`,
  )
}

main()

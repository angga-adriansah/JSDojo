/*
 * MEMPERBAIKI ADEGAN M1 YANG TIDAK BISA BERUBAH.
 *
 * Lima level M1 (13, 16, 17, 18, 20) memakai `variabelUtama` saja. Seperti
 * yang dijelaskan di `scripts/_perbaiki-adegan-m2.ts`, `variabelUtama` HANYA
 * menulis nilai sebagai teks kecil di kepala adegan — ia tidak mengubah jumlah
 * makhluk, tag, maupun papan angka. Akibatnya pemain menulis kode benar dan
 * adegan tidak bergerak.
 *
 * PERBAIKANNYA BERBEDA-BEDA, sesuai bentuk hasil tiap level:
 *   L13 `hewan`      → OBJECT  → tag pada kucing, dari variabel teks baru
 *   L16 `kali`       → ARRAY   → `jumlah: 'kali'`
 *   L17 `besar`      → ARRAY   → `jumlah: 'besar'`
 *   L18 `hasil`      → ARRAY   → `jumlah: 'hasil'`
 *   L20 `daftarNama` → ARRAY   → `jumlah: 'daftarNama'`
 *
 * CATATAN PENTING: penggantian memakai NOMOR BARIS, bukan pencarian teks.
 * `{ jenis: 'burung', jumlah: 3, baris: 1 }` muncul di dua level berbeda
 * (M1-16 dan level lain), jadi pencarian teks akan menolak atau salah sasaran.
 *
 * PAKAI: npx tsx scripts/_perbaiki-adegan-m1.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m1-fungsi-lanjutan.ts'

/** nomor baris (1-based) -> teks baru untuk baris itu. */
const GANTI_BARIS: Record<number, string> = {
  1121: `      { jenis: 'burung', jumlah: 'kali', baris: 1 },`,
  1181: `      { jenis: 'kelinci', jumlah: 'besar', baris: 1 },`,
  1241: `      { jenis: 'kelinci', jumlah: 'hasil', baris: 1 },`,
  1376: `      { jenis: 'manusia', jumlah: 'daftarNama', baris: 1 },`,
}

/** Harapan: baris ini memang berisi pola yang dimaksud. */
const HARUS_BERISI = 'jumlah: 3, baris: 1 },'

function main() {
  const semula = readFileSync(BERKAS, 'utf8')
  const baris = semula.split('\n')

  for (const [nomorTeks, baru] of Object.entries(GANTI_BARIS)) {
    const i = Number(nomorTeks) - 1
    const lama = baris[i]
    if (lama === undefined) {
      console.error(`BERHENTI: baris ${nomorTeks} tidak ada. Tidak ada yang ditulis.`)
      process.exit(1)
    }
    if (!lama.includes(HARUS_BERISI)) {
      console.error(
        `BERHENTI: baris ${nomorTeks} tidak berisi "${HARUS_BERISI}".\n  isinya: ${lama.trim()}\nTidak ada yang ditulis.`,
      )
      process.exit(1)
    }
    baris[i] = baru
    console.log(`  baris ${nomorTeks}: diganti`)
  }

  writeFileSync(BERKAS, baris.join('\n'), 'utf8')
  console.log(`\nSelesai. ${Object.keys(GANTI_BARIS).length} adegan diperbaiki.`)
  console.log('L13 dikerjakan terpisah (hasil object → butuh tag + variabel teks baru).')
}

main()

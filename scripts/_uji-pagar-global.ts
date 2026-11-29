/*
 * MEMBUKTIKAN PAGAR GLOBAL-NODE BERGIGI.
 *
 * ==================================================================
 * MENGAPA PERLU DIBUKTIKAN, BUKAN DIASUMSIKAN
 * ==================================================================
 *
 * `tests/sandbox-global-tertutup.test.ts` lulus â€” tetapi tes yang lulus karena
 * kebetulan sama tidak gunanya dengan tes yang tidak ada. Yang harus dibuktikan:
 * kalau tambalannya DICABUT, tes itu menjadi MERAH.
 *
 * Caranya: salin `panggung-node.ts`, kosongkan `namaTerlarangDipakai` (persis
 * seperti sebelum diperbaiki), jalankan tesnya, lalu pulihkan berkasnya. Berkas
 * asli tidak ditinggalkan dalam keadaan berubah walau ada galat.
 *
 * PAKAI: npx tsx scripts/_uji-pagar-global.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

const BERKAS = 'src/lib/panggung-node.ts'
const TES = 'tests/sandbox-global-tertutup.test.ts'

/** Baris tambalan yang harus ADA. */
const TAMBALAN = 'const namaTerlarangDipakai = namaTerlarang.filter((n) => !namaSuntikan.includes(n))'

/** Pengganti saat tambalan dicabut. */
const DICABUT = 'const namaTerlarangDipakai: string[] = []'

function jalankanTes(): { merah: number; lulus: number } {
  let keluaran = ''
  try {
    keluaran = execFileSync('npx', ['vitest', 'run', TES], {
      encoding: 'utf8',
      shell: true,
      stdio: 'pipe',
    })
  } catch (e) {
    // vitest keluar dengan kode != 0 bila ada tes merah; keluarannya tetap dibaca.
    keluaran = String((e as { stdout?: string }).stdout ?? '')
  }
  const m = keluaran.match(/Tests\s+(\d+) failed \| (\d+) passed/)
  if (!m) {
    const semua = keluaran.match(/Tests\s+(\d+) passed/)
    return { merah: 0, lulus: semua ? Number(semua[1]) : 0 }
  }
  return { merah: Number(m[1]), lulus: Number(m[2]) }
}

function main() {
  const asli = readFileSync(BERKAS, 'utf8')
  if (!asli.includes(TAMBALAN)) {
    console.log('TIDAK_BERGIGI â€” tambalan tidak ditemukan di berkas')
    console.log('SELESAI_PAGAR_GLOBAL')
    return
  }

  let hasil: { merah: number; lulus: number }
  try {
    // 1. Cabut tambalan.
    writeFileSync(BERKAS, asli.replace(TAMBALAN, DICABUT), 'utf8')
    const tanpaTambalan = jalankanTes()
    console.log(`  tanpa tambalan : ${tanpaTambalan.merah} merah, ${tanpaTambalan.lulus} lulus`)
    if (tanpaTambalan.merah === 0) {
      console.log('TIDAK_BERGIGI â€” tes tetap hijau walau tambalan dicabut')
      console.log('SELESAI_PAGAR_GLOBAL')
      return
    }
    hasil = tanpaTambalan
  } finally {
    // 2. SELALU pulihkan, walau langkah di atas melempar.
    writeFileSync(BERKAS, asli, 'utf8')
  }

  const pulih = jalankanTes()
  console.log(`  sesudah pulih  : ${pulih.merah} merah, ${pulih.lulus} lulus`)

  if (pulih.merah !== 0) {
    console.log('GAGAL_PULIH â€” berkas tidak kembali ke keadaan benar')
  } else if (hasil.merah > 0) {
    console.log('PAGAR_BERGIGI')
  }
  console.log('SELESAI_PAGAR_GLOBAL')
}

main()

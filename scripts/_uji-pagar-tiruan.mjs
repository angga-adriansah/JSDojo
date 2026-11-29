/*
 * MEMBUKTIKAN PAGAR `dokumen-tiruan-sepadan.test.ts` BERGIGI.
 *
 * Pagar yang selalu lulus tidak menjaga apa pun. Percobaan pertama pagar itu
 * MEMANG selalu lulus, dan skrip inilah yang menangkapnya: ia menyuntikkan
 * cacat ke salinan berkas, menjalankan pagar terhadap salinan, dan memastikan
 * pagar GAGAL.
 *
 * Yang disuntikkan:
 *   1. `insertBefore` dihapus      -> pagar HARUS gagal
 *   2. `dispatchEvent` dihapus     -> pagar HARUS gagal
 *   3. tidak diubah                -> pagar HARUS lulus
 *
 * Berkas asli tidak diubah: semuanya dilakukan pada salinan.
 *
 * PAKAI: node scripts/_uji-pagar-tiruan.mjs
 */
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

const AKAR = process.cwd()

/** Menyalin yang perlu saja: cukup untuk menjalankan satu berkas tes. */
function siapkanSalinan() {
  const tmp = mkdtempSync(join(tmpdir(), 'pagar-tiruan-'))
  for (const rel of ['src', 'tests', 'vitest.config.mts', 'tsconfig.json']) {
    cpSync(join(AKAR, rel), join(tmp, rel), { recursive: true })
  }
  // `node_modules` tidak disalin; dipakai bersama lewat symlink direktori.
  try {
    mkdirSync(join(tmp, 'node_modules'), { recursive: true })
    cpSync(join(AKAR, 'node_modules'), join(tmp, 'node_modules'), {
      recursive: true,
      dereference: false,
    })
  } catch {
    // Kalau gagal, vitest tetap bisa jalan dengan resolusi dari AKAR.
  }
  return tmp
}

function jalankanPagar(tmp) {
  try {
    execFileSync(
      process.execPath,
      [join(AKAR, 'node_modules', 'vitest', 'vitest.mjs'), 'run', 'tests/dokumen-tiruan-sepadan.test.ts'],
      { cwd: tmp, stdio: 'pipe' },
    )
    return true
  } catch {
    return false
  }
}

let gagal = 0
const lapor = (ok, teks) => {
  if (!ok) gagal += 1
  console.log(`  ${ok ? 'OK   ' : 'GAGAL'}  ${teks}`)
}

let tmp
try {
  tmp = siapkanSalinan()
  const berkas = join(tmp, 'src/lib/jalankan-uji.ts')
  const asli = readFileSync(berkas, 'utf8')

  lapor(jalankanPagar(tmp), 'pagar LULUS pada kode yang benar')

  for (const metode of ['insertBefore', 'dispatchEvent', 'removeAttribute']) {
    /*
      Tiga bentuk yang dipakai dokumen tiruan:
        `nama() {},`                  -> removeAttribute, appendChild
        `nama: (…) => …,`             -> insertBefore
        `nama: () => …,`              -> dispatchEvent, getAttribute
    */
    const pola = new RegExp(
      `\\n[ \\t]*${metode}[ \\t]*(?:\\([^\\n]*\\{[ \\t]*\\}|:[^\\n]*)[ \\t]*,?[ \\t]*\\r?\\n`,
    )
    if (!pola.test(asli)) {
      lapor(false, `berkas tiruan tidak memuat \`${metode}\` — skrip ini perlu diperbarui`)
      continue
    }
    writeFileSync(berkas, asli.replace(pola, '\n'))
    lapor(!jalankanPagar(tmp), `pagar MENANGKAP \`${metode}\` yang dihapus`)
    writeFileSync(berkas, asli)
  }
} finally {
  if (tmp) rmSync(tmp, { recursive: true, force: true })
}

console.log('')
console.log(gagal === 0 ? 'PAGAR_BERGIGI' : `TOTAL_GAGAL ${gagal}`)

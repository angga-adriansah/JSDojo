/*
 * MENGAPA `sapa` MASIH "BELUM ADA" — DIUKUR, BUKAN DIDUGA.
 *
 * ==================================================================
 * FAKTA
 * ==================================================================
 *
 * `tests/konten.test.ts` §8-1 melaporkan
 *
 *     P5 level 1 "Membuat fungsi pertama": solusi acuan GAGAL —
 *     Fungsi "sapa" belum ada di kodemu.
 *
 * padahal `pengambil` sekarang menangani `typeof __nilai === 'function'`.
 *
 * Bentuk pemeriksa `panggil` yang BENAR memakai field `fungsi`, bukan `nama`
 * (percobaan pertama skrip ini salah memakai `nama` dan berakhir dengan
 * `Cannot read properties of undefined (reading 'tipe')`).
 *
 * Skrip ini memakai pemeriksa yang PERSIS sama dengan P5 level 1, lalu
 * mencetak isi `__kumpul` lewat `vm` langsung untuk melihat apa yang hilang:
 * fungsinya, variabelnya, atau keduanya.
 *
 * PAKAI: npx tsx scripts/_lacak-fungsi.ts
 */
import vm from 'node:vm'
import { jalankanPemeriksa } from '../src/lib/periksa'

/** Kode yang SAMA dengan solusi acuan P5 level 1. */
const KODE = `function sapa() {
  return "Halo, petualang!"
}

let sapaan = sapa()
`

async function main() {
  /*
    BENTUK PERSIS P5: `kasus` berisi `{ argumen, harap }`, dan `harap` adalah
    pemeriksa `banyak`. Percobaan pertama memakai `{ args, harapan, cek }` —
    bentuk karangan sendiri — sehingga pemeriksanya tidak sah dan skripnya
    berakhir dengan galat. Bentuk di bawah disalin dari content/p5-fungsi.ts.
  */
  const pemeriksa = {
    tipe: 'panggil',
    fungsi: 'sapa',
    kasus: [
      {
        argumen: [],
        harap: {
          tipe: 'banyak',
          semua: [
            { tipe: 'nilai', nama: '__hasil', harapan: 'Halo, petualang!' },
            { tipe: 'nilai', nama: 'sapaan', harapan: 'Halo, petualang!' },
          ],
        },
      },
    ],
  } as never

  const hasil = await jalankanPemeriksa(pemeriksa, KODE)
  console.log('panggil : lulus =', hasil.lulus, '|', hasil.pesan ?? '')

  /*
    MEMBONGKAR `__kumpul` DENGAN TANGAN.

    Program di bawah ini disalin dari `jalankan()` HANYA untuk pengambilan
    variabelnya — tujuannya melihat apakah `sapa` masuk ke `__kumpul` dan
    dalam bentuk apa.
  */
  const kotak: Record<string, unknown> = {
    console: { log: () => {}, error: () => {}, warn: () => {}, info: () => {} },
  }
  const konteks = vm.createContext(kotak)

  const pengambil = ['sapa', 'sapaan']
    .map(
      (nama) =>
        `try {
  if (typeof globalThis[${JSON.stringify(nama)}] !== 'undefined') {
    __tandai[${JSON.stringify(nama)}] = 'menempel di global'
  } else {
    const __nilai = ${nama}
    if (typeof __nilai === 'undefined') __kumpul[${JSON.stringify(nama)}] = 'undefined:nil'
    else if (typeof __nilai === 'function') __kumpul[${JSON.stringify(nama)}] = 'function:' + __nilai()
    else __kumpul[${JSON.stringify(nama)}] = 'lain:' + JSON.stringify(__nilai)
  }
} catch (e) {
  __tandai[${JSON.stringify(nama)}] = 'melempar: ' + e.message
}`,
    )
    .join('\n')

  const program = `globalThis.__kumpul = {};
globalThis.__tandai = {};
globalThis.__selesai = (async function () {
${KODE}
${pengambil}
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) });
`
  new vm.Script(program).runInContext(konteks)
  await (kotak.__selesai as Promise<unknown>).catch(() => {})
  // Beri satu putaran supaya janji selesai.
  await new Promise((r) => setImmediate(r))

  console.log('\n__kumpul :', JSON.stringify(kotak.__kumpul, null, 2))
  console.log('__tandai :', JSON.stringify(kotak.__tandai, null, 2))
}

main()

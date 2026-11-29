/*
 * APAKAH `.then` BERANTAI YANG TIDAK DI-AWAIT MEMANG TIDAK SELESAI?
 *
 * Setelah perbaikan `__tunggu`, semua `await` lulus tetapi `.then` berantai
 * masih gagal. Penting dipastikan APA ini: cacat mesin, atau perilaku
 * JavaScript yang benar.
 *
 * Jawabannya menentukan segalanya:
 *   - cacat mesin  -> mesin yang diperbaiki, dan level boleh memakai `.then`
 *   - perilaku benar -> SOAL yang harus berubah, dan materi harus mengajarkan
 *                       `await` (atau `return` dari dalam `.then`)
 *
 * Diukur dengan menjalankan kode yang SAMA di Node biasa (tanpa sandbox),
 * lalu membandingkannya dengan sandbox. Kalau Node biasa juga memberi 0,
 * sandbox kita sudah benar.
 *
 * PAKAI: npx tsx scripts/_selidik-then.ts
 */
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const KODE_BERANTAI = `let hasil = 0
Promise.resolve().then(() => {}).then(() => { hasil = 7 })
await Promise.resolve()
`
const KODE_BERANTAI_DIAWAIT = `let hasil = 0
await Promise.resolve().then(() => {}).then(() => { hasil = 7 })
`
const KODE_TUNGGAL_DIAWAIT = `let hasil = 0
await Promise.resolve().then(() => { hasil = 7 })
`

/** Jalankan langsung di Node, tanpa sandbox — pembanding kebenaran. */
async function diNodeBiasa(kode: string): Promise<number> {
  const fn = new Function(`return (async function () {\n${kode}\nreturn hasil\n})()`)
  return (await fn()) as number
}

async function diSandbox(kode: string): Promise<{ lulus: boolean; pesan?: string }> {
  const p: Pemeriksa = { tipe: 'nilai', nama: 'hasil', harapan: 7 } as Pemeriksa
  return jalankanPemeriksa(p, kode, undefined, null)
}

async function main() {
  const KASUS: { nama: string; kode: string }[] = [
    { nama: '.then BERANTAI, tidak diawait', kode: KODE_BERANTAI },
    { nama: '.then berantai, DIAWAIT', kode: KODE_BERANTAI_DIAWAIT },
    { nama: '.then tunggal, DIAWAIT', kode: KODE_TUNGGAL_DIAWAIT },
  ]

  for (const k of KASUS) {
    const node = await diNodeBiasa(k.kode)
    const sandbox = await diSandbox(k.kode)
    const sepakat = (node === 7) === sandbox.lulus
    console.log(`  ${sepakat ? 'SEPAKAT' : 'BEDA   '}  ${k.nama}`)
    console.log(`            Node biasa: hasil=${node}   Sandbox: ${sandbox.lulus ? 'LULUS' : 'GAGAL'}`)
  }

  console.log('')
  console.log('kalau semua SEPAKAT, sandbox sudah benar dan yang harus berubah adalah SOAL.')
}

main()

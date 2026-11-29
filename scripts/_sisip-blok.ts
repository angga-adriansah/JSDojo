/*
 * MENYISIPKAN BLOK LEVEL M7 SEBELUM PENUTUP `export const M7`.
 *
 * Dipisah dari berkas bloknya karena blok itu berisi kode program yang akan
 * DIPERIKSA, bukan kode yang dijalankan sekarang. Menyimpannya sebagai
 * `scripts/_blok-m7-a.ts.txt` membuat tsx tidak mencoba mengurainya sendiri.
 *
 * PAKAI: npx tsx scripts/_sisip-blok.ts scripts/_blok-m7-a.ts.txt
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'
const PENANDA = 'export const M7: MateriKonten = {'

function main() {
  const sumber = process.argv[2]
  if (!sumber) {
    console.log('PAKAI: npx tsx scripts/_sisip-blok.ts <berkas-blok>')
    return
  }

  const asli = readFileSync(BERKAS, 'utf8')
  const blok = readFileSync(sumber, 'utf8')

  if (!asli.includes(PENANDA)) {
    console.log('PENANDA_TIDAK_ADA — berhenti')
    return
  }

  /*
    Nomor level yang SUDAH ada dihitung, supaya penyisipan blok yang sama dua
    kali tidak menghasilkan level kembar. Level kembar tidak akan menggagalkan
    tsc, tetapi akan menggagalkan gate konten dengan pesan yang membingungkan.
  */
  const sudah = new Set<number>()
  for (const m of asli.matchAll(/nomor:\s*(\d+),/g)) sudah.add(Number(m[1]))
  const baru = new Set<number>()
  for (const m of blok.matchAll(/nomor:\s*(\d+),/g)) baru.add(Number(m[1]))

  const kembar = [...baru].filter((n) => sudah.has(n))
  if (kembar.length > 0) {
    console.log(`SUDAH_ADA: level ${kembar.join(', ')} — tidak disisipkan`)
    return
  }

  writeFileSync(BERKAS, asli.replace(PENANDA, blok + '\n' + PENANDA), 'utf8')
  console.log(`DISISIPKAN: level ${[...baru].sort((a, b) => a - b).join(', ')}`)
}

main()

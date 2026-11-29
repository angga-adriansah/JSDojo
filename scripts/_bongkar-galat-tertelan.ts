/*
 * MENGAPA `melempar` DI `periksaLangsung` MERUSAK JALUR NON-DOM.
 *
 * ==================================================================
 * GEJALA TERUKUR (4 tes lama yang tadinya lulus, jadi merah)
 * ==================================================================
 *
 *   konten.test.ts  §8-1  P5-1  "Fungsi sapa belum ada di kodemu"
 *   konten.test.ts  §8-2  P1-2  jawaban keliru DITERIMA
 *   periksa.test.ts       `nama = "Budi"` tanpa let malah LULUS
 *   periksa.test.ts       `let alamat` dilaporkan "tidak ditemukan"
 *
 * Keempatnya soal pemeriksa `nilai`/`panggil` — TIDAK ada hubungannya dengan
 * DOM. Jadi perubahan saya di jalur DOM ikut merusak jalur biasa, dan itu
 * harus dipahami, bukan ditambal.
 *
 * DUGAAN: galat yang saya LEMPAR dari `periksaLangsung` untuk tipe `dom`
 * tertangkap `try/catch` di suatu tempat DAN ditelan, sehingga hasil
 * pemeriksaan menjadi `{ lulus: true }`.
 *
 * Skrip ini menjalankan tiap kasus dan mencetak pesan galat aslinya.
 *
 * PAKAI: npx tsx scripts/_bongkar-galat-tertelan.ts
 */
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'

const KASUS: { nama: string; pemeriksa: Pemeriksa; kode: string }[] = [
  {
    nama: 'nilai: penetapan tanpa let (harus DITOLAK)',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Budi' },
    kode: 'nama = "Budi"\n',
  },
  {
    nama: 'nilai: let tanpa nilai (harus lulus "tipe", bukan "tidak ditemukan")',
    pemeriksa: { tipe: 'nilai', nama: 'alamat', harapan: 'x' },
    kode: 'let alamat\n',
  },
  {
    nama: 'nilai: let biasa (harus LULUS)',
    pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Budi' },
    kode: 'let nama = "Budi"\n',
  },
]

async function main() {
  for (const k of KASUS) {
    try {
      const h = await jalankanPemeriksa(k.pemeriksa, k.kode)
      console.log(`${k.nama}\n   lulus=${h.lulus} pesan=${JSON.stringify(h.pesan ?? '')}`)
    } catch (e) {
      console.log(`${k.nama}\n   MELEMPAR: ${e instanceof Error ? e.message : String(e)}`)
    }
  }
}

main()

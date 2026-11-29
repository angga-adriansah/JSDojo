/*
 * MELACAK SIAPA YANG MENELAN GALAT SAYA.
 *
 * Menguji dugaan yang paling mungkin: `VMError` dilempar dari dalam konteks
 * `vm` (tempat `periksaLangsung` DIPANGGIL) dan merambat keluar dari SANDBOX
 * SEBAGAI GALAT KODE PEMAIN, lalu `periksa.ts` mengubahnya menjadi
 *
 *     { lulus: false, pesan: "Kode berhenti karena galat: ……" }
 *
 * Itu menjelaskan P5-1 ("Fungsi sapa belum ada") dan P1-2. Tetapi TIDAK
 * menjelaskan `nama = "Budi"` yang malah LULUS.
 *
 * Skrip ini mencetak pesan LENGKAP untuk pemeriksa `nilai`, tanpa dipotong.
 *
 * PAKAI: npx tsx scripts/_lacak-galat.ts
 */
import { jalankanKodeUntukUji } from '../src/lib/jalankan-uji'

async function main() {
  const kasus: { nama: string; pemeriksa: never; kode: string }[] = [
    {
      nama: 'nilai/nama tanpa let',
      pemeriksa: { tipe: 'nilai', nama: 'nama', harapan: 'Budi' } as never,
      kode: 'nama = "Budi"\n',
    },
    {
      nama: 'nilai/alamat (let tanpa nilai)',
      pemeriksa: { tipe: 'nilai', nama: 'alamat', harapan: 'x' } as never,
      kode: 'let alamat\n',
    },
    {
      nama: 'console biasa',
      pemeriksa: { tipe: 'console', urutan: ['hi'] } as never,
      kode: 'console.log("hi")\n',
    },
  ]

  for (const k of kasus) {
    try {
      // PANGGIL LANGSUNG jalur Node — melewati periksa.ts, supaya galat aslinya terlihat.
      const h = await jalankanKodeUntukUji(k.pemeriksa, k.kode)
      console.log(`${k.nama}\n   lulus=${h.lulus} pesan=${JSON.stringify(h.pesan ?? '')}`)
    } catch (e) {
      const m = e instanceof Error ? `${e.name}: ${e.message}` : String(e)
      console.log(`${k.nama}\n   MELEMPAR: ${m}`)
    }
  }
}

main()

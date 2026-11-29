/*
 * MENGISOLASI PENYEBAB: SATU PERUBAHAN DALAM SATU WAKTU.
 *
 * ==================================================================
 * MENGAPA SKRIP INI ADA
 * ==================================================================
 *
 * Fakta yang saling bertentangan dan sudah terukur DUA KALI:
 *
 *   `git stash` src/lib/jalankan-uji.ts
 *     → npx tsx scripts/_banding-nilai.ts   : "nama" tanpa let = DITOLAK  ✅
 *     → npx vitest run tests/periksa.test.ts: 37/37 LULUS                 ✅
 *
 *   perubahan saya diterapkan
 *     → npx tsx scripts/_banding-nilai.ts   : "nama" tanpa let = LULUS     ❌
 *     → npx vitest ...                      : 4 GAGAL                     ❌
 *
 * Tetapi perubahan saya HANYA menyentuh `periksaLangsung` (ditambah cabang
 * `dom` + pesan) dan `periksaDomDiNode`. Keduanya TIDAK dipanggil untuk
 * pemeriksa `nilai` biasa. Jadi salah satu dari dua hal ini benar:
 *
 *   (a) ada jalur lain di berkas ini yang ikut berubah tanpa saya sadari
 *       (mis. `git stash` tidak benar-benar memulihkan berkas), atau
 *   (b) `periksaLangsung` MEMANG dipanggil untuk `nilai`, dan cabang `dom`
 *       yang saya tambahkan mengubah urutan/isi `hasil`.
 *
 * Cara memutuskannya TANPA membaca ulang kode: cetak `hasil.nilai` langsung
 * dari `jalankan()` — data mentahnya, bukan kesimpulan.
 *
 * PAKAI: npx tsx scripts/_isolasi-penyebab.ts
 */
import { jalankanKodeUntukUji } from '../src/lib/jalankan-uji'

async function main() {
  console.log('=== hasil MENTAH untuk `nama = "Budi"` tanpa let ===')
  const h = await jalankanKodeUntukUji({ tipe: 'nilai', nama: 'nama', harapan: 'Budi' } as never, 'nama = "Budi"\n')
  console.log('lulus :', h.lulus)
  console.log('pesan :', JSON.stringify(h.pesan ?? ''))

  console.log('\n=== hasil MENTAH untuk `let alamat` ===')
  const h2 = await jalankanKodeUntukUji({ tipe: 'nilai', nama: 'alamat', harapan: 'x' } as never, 'let alamat\n')
  console.log('lulus :', h2.lulus)
  console.log('pesan :', JSON.stringify(h2.pesan ?? ''))

  /*
    PEMBANDING LANGSUNG: `let nama = "Budi"` HARUS lulus.
    Kalau ini pun gagal, masalahnya bukan pada `let` vs tanpa `let`.
  */
  console.log('\n=== hasil MENTAH untuk `let nama = "Budi"` (harus LULUS) ===')
  const h3 = await jalankanKodeUntukUji({ tipe: 'nilai', nama: 'nama', harapan: 'Budi' } as never, 'let nama = "Budi"\n')
  console.log('lulus :', h3.lulus)
  console.log('pesan :', JSON.stringify(h3.pesan ?? ''))

  console.log('\n=== jarak waktu: apakah perubahannya pada BUILD, bukan kode? ===')
  console.log('waktu skrip selesai:', new Date().toISOString())
}

main()

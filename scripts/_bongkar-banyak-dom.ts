/*
 * MEMBONGKAR CACAT `banyak` YANG BERISI `dom`: KENAPA JAWABAN SALAH LULUS.
 *
 * ==================================================================
 * GEJALA (terukur di scripts/_cek-pagar-dom.ts)
 * ==================================================================
 *
 * Level dengan pemeriksa
 *
 *     { tipe: 'banyak', semua: [ dom(#judul teks), dom(#rak kelas) ] }
 *
 * meluluskan SEMUA jawaban keliru, termasuk yang tidak mengubah DOM sama
 * sekali. Tetapi `dom` TUNGGAL bekerja benar (menolak 3 dari 3).
 *
 * Artinya kesalahannya di rantai `banyak`, bukan di `periksaDom`.
 *
 * ==================================================================
 * DUGAAN YANG DIUJI DI SINI — SATU PER SATU, TIDAK SEKALIGUS
 * ==================================================================
 *
 *   A. Apakah `panggung` sampai ke anggota `banyak`?
 *   B. Apakah `periksaDom` menerima HTML yang benar?
 *   C. Apakah `jalankanPemeriksa` berhenti di anggota PERTAMA dan meluluskan
 *      sisanya?
 *   D. Apakah `jalankanKodeUntukUji` mengembalikan lulus karena `banyak`
 *      ditangani `periksaLangsung` SEBELUM cabang `dom` sempat jalan?
 *
 * Skrip ini mencetak jawaban dari mesinnya sendiri, bukan dari membaca kode.
 *
 * PAKAI: npx tsx scripts/_bongkar-banyak-dom.ts
 */
import { jalankanPemeriksa, type Pemeriksa } from '../src/lib/periksa'
import { periksaDom } from '../src/lib/periksa-dom'
import { jalankanDomDiNode } from '../src/lib/panggung-node'

const HALAMAN = `<h1 id="judul">Toko Buah</h1>
<ul id="rak"><li class="buah">Apel</li></ul>`

const BENAR = 'document.querySelector("#judul").textContent = "Segar"\n'
const SALAH = '// tidak mengubah apa pun\nlet x = 1\n'

async function main() {
  // ---- B. `periksaDom` langsung: apakah ia benar? ----
  const hasilNode = await jalankanDomDiNode(BENAR, HALAMAN, [])
  console.log('--- B. periksaDom langsung ---')
  console.log('html hasil :', hasilNode.html.replace(/\s+/g, ' ').trim())
  const domBenar = await periksaDom('#judul', { teks: 'Segar' }, hasilNode.html)
  const domSalah = await periksaDom('#judul', { teks: 'Segar' }, (await jalankanDomDiNode(SALAH, HALAMAN, [])).html)
  console.log('dom(#judul) untuk kode BENAR :', domBenar.lulus, domBenar.pesan ?? '')
  console.log('dom(#judul) untuk kode SALAH :', domSalah.lulus, domSalah.pesan ?? '')

  // ---- A & D. `banyak` berisi satu `dom` saja ----
  const satu: Pemeriksa = {
    tipe: 'banyak',
    semua: [{ tipe: 'dom', selektor: '#judul', harapan: { teks: 'Segar' } }],
  }

  console.log('\n--- A/D. banyak berisi SATU dom ---')
  for (const [nama, kode] of [
    ['BENAR', BENAR],
    ['SALAH', SALAH],
  ] as const) {
    const h = await jalankanPemeriksa(satu, kode, undefined, { html: HALAMAN, picu: [] })
    console.log(`  ${nama}: lulus=${h.lulus} ${h.pesan ?? ''}`)
  }

  // ---- C. `banyak` berisi DUA dom, yang pertama pasti gagal ----
  const dua: Pemeriksa = {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'TIDAK-MUNGKIN' } },
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Segar' } },
    ],
  }
  console.log('\n--- C. banyak dengan anggota PERTAMA yang pasti gagal ---')
  const hDua = await jalankanPemeriksa(dua, BENAR, undefined, { html: HALAMAN, picu: [] })
  console.log('  lulus=', hDua.lulus, hDua.pesan ?? '')
  console.log(
    hDua.lulus
      ? '  ⇒ anggota pertama DILEWATI: `banyak` tidak benar-benar menjalankan anggota `dom`.'
      : '  ⇒ anggota pertama BENAR-BENAR diperiksa.',
  )
}

main().catch((e) => {
  console.error('SKRIP GAGAL:', e)
  process.exit(1)
})

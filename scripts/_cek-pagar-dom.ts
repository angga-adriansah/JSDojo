/*
 * MEMBUKTIKAN PAGAR DOM BEKERJA SEBELUM 35 LEVEL M3 DITULIS.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA
 * ==================================================================
 *
 * `tests/konten.test.ts` dulu memanggil pemeriksa TANPA `level.panggung`.
 * Akibatnya setiap level DOM akan dilaporkan "solusi acuan GAGAL" — dan
 * pemeriksanya terlihat longgar padahal soalnya yang tidak lengkap.
 *
 * Skrip ini memakai SELURUH jalur yang sama dengan pagar kualitas
 * (`jalankanPemeriksa` → `jalankanKodeUntukUji` → jsdom → `periksaDom`), lalu
 * memastikan TIGA hal sekaligus:
 *
 *   1. solusi acuan LULUS
 *   2. tiga jawaban keliru GAGAL
 *   3. pemeriksa `banyak` yang berisi pemeriksa `dom` juga sampai ke DOM-nya
 *      (ini cabang yang paling mudah rusak, karena panggung harus ikut
 *      menuruni pemeriksa bersarang)
 *
 * Kalau bagian 3 gagal, level M3 yang memeriksa "teks DAN warna" akan menolak
 * jawaban benar, dan itu baru terlihat setelah 35 level ditulis.
 *
 * PAKAI: npx tsx scripts/_cek-pagar-dom.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { periksaHtmlPanggung, periksaSelektorPanggung } from '../src/lib/panggung-dom'
import type { LevelKonten } from '../src/lib/tipe'

const HALAMAN = `<header id="kepala"><h1 id="judul">Toko Buah</h1></header>
<ul id="rak"><li class="buah">Apel</li><li class="buah">Mangga</li><li class="buah">Jeruk</li></ul>
<p id="harga">0</p>
<button id="beli">Beli</button>`

/** Level percobaan — bentuknya PERSIS seperti level M3 sungguhan. */
const LEVEL: LevelKonten = {
  nomor: 0,
  judul: 'percobaan pagar DOM',
  instruksi: 'Ubah judul dan beri satu kelas, untuk membuktikan pagar bekerja.',
  kodeAwal: '',
  solusiAcuan: `document.querySelector("#judul").textContent = "Toko Buah Segar"\ndocument.querySelector("#rak").classList.add("penuh")\n`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Toko Buah Segar' } },
      { tipe: 'dom', selektor: '#rak', harapan: { kelas: 'penuh' } },
    ],
  },
  skor: { langkah: 1, bantuan: 1, konsep: 1, kebebasan: 1 },
  petunjuk: [],
  salahUmum: [
    // Salah 1: mengubah elemen yang salah.
    'document.querySelector("#harga").textContent = "Toko Buah Segar"\n',
    // Salah 2: teks benar tetapi kelasnya tidak dipasang.
    'document.querySelector("#judul").textContent = "Toko Buah Segar"\n',
    // Salah 3: kelas dipasang di elemen yang salah.
    'document.querySelector("#judul").textContent = "Toko Buah Segar"\ndocument.querySelector("#judul").classList.add("penuh")\n',
  ],
  xp: 15,
  panggung: {
    html: HALAMAN,
    elemen: [
      { selektor: '#judul', keterangan: 'judul toko' },
      { selektor: '#rak', keterangan: 'daftar buah' },
      { selektor: '.buah', keterangan: 'satu buah', jumlah: 3 },
      { selektor: '#harga', keterangan: 'harga total' },
      { selektor: '#beli', keterangan: 'tombol beli' },
    ],
  },
}

/** Pemeriksa `dom` tunggal, untuk memastikan cabang itu juga benar. */
const DOM_TUNGGAL: LevelKonten = {
  ...LEVEL,
  solusiAcuan: 'document.querySelector("#judul").textContent = "Halo"\n',
  pemeriksa: { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Halo' } },
  salahUmum: [
    'document.querySelector("#judul").textContent = "Bukan"\n',
    'document.querySelector("#harga").textContent = "Halo"\n',
    'document.querySelector("#judul").textContent = "Toko Buah"\n',
  ],
}

/** Level dengan `picu`: kode hanya mengubah halaman SETELAH tombol ditekan. */
const DENGAN_PICU: LevelKonten = {
  ...LEVEL,
  solusiAcuan: `document.querySelector("#beli").addEventListener("click", () => {\n  document.querySelector("#harga").textContent = "15000"\n})\n`,
  pemeriksa: { tipe: 'dom', selektor: '#harga', harapan: { teks: '15000' } },
  salahUmum: [
    /*
      CACAT PADA SOAL PERCOBAAN INI, BUKAN PADA MESIN — sengaja dicatat.

      Versi pertamanya berbunyi `document.querySelector("#harga").textContent =
      "15000"` TANPA pendengar klik, dan skrip melaporkannya sebagai
      "(diterima sebagai benar!)". Ternyata penilaian itu WAJAR: hasil akhirnya
      memang halaman yang sama, karena soal ini hanya memeriksa ISI AKHIR
      `#harga` — bukan "apakah kamu memakai addEventListener".

      Pelajarannya untuk M5 (Event) nanti: soal yang menguji EVENT tidak cukup
      diperiksa lewat HTML akhir saja; ia butuh `picu` sebagai pembeda, dan
      jawaban keliru yang dipakai harus benar-benar menghasilkan HTML berbeda
      (mis. mengubah elemen yang salah). Itu yang dipakai di bawah.
    */
    // Salah 1: pendengar dipasang, tetapi elemen yang diubah salah.
    'document.querySelector("#beli").addEventListener("click", () => {\n  document.querySelector("#judul").textContent = "15000"\n})\n',
    // Salah 2: nilainya salah.
    'document.querySelector("#beli").addEventListener("click", () => {\n  document.querySelector("#harga").textContent = "1500"\n})\n',
    // Salah 3: mengubah elemen yang salah tanpa pendengar sama sekali.
    'document.querySelector("#judul").addEventListener("click", () => {\n  document.querySelector("#harga").textContent = "15000"\n})\n',
  ],
  panggung: {
    html: HALAMAN,
    elemen: [{ selektor: '#harga', keterangan: 'harga' }],
    picu: [{ selektor: '#beli', jenis: 'click' }],
  },
}

/** Memakai jalur pagar kualitas yang SEBENARNYA (termasuk `panggung`). */
function jalankanLevel(level: LevelKonten, kode: string) {
  return jalankanPemeriksa(level.pemeriksa, kode, undefined, level.panggung ?? null)
}

async function main() {
  let lulus = 0
  const gagal: string[] = []

  function catat(nama: string, sesuai: boolean, ket = '') {
    if (sesuai) {
      lulus += 1
      console.log(`LULUS  ${nama}`)
    } else {
      gagal.push(`${nama}${ket ? ' :: ' + ket : ''}`)
      console.log(`GAGAL  ${nama}${ket ? ' :: ' + ket : ''}`)
    }
  }

  // --- 1. Tiga bentuk pemeriksa: dom tunggal, banyak berisi dom, dan picu ---
  const kasus: { nama: string; level: LevelKonten }[] = [
    { nama: 'dom tunggal', level: DOM_TUNGGAL },
    { nama: 'banyak berisi dua dom', level: LEVEL },
    { nama: 'dom dengan picu klik', level: DENGAN_PICU },
  ]

  for (const k of kasus) {
    const benar = await jalankanLevel(k.level, k.level.solusiAcuan)
    catat(`${k.nama}: solusi acuan LULUS`, benar.lulus, benar.pesan ?? '')

    for (let i = 0; i < k.level.salahUmum.length; i += 1) {
      const salah = await jalankanLevel(k.level, k.level.salahUmum[i])
      catat(`${k.nama}: salahUmum[${i}] DITOLAK`, !salah.lulus, salah.pesan ?? '(diterima sebagai benar!)')
    }
  }

  // --- 2. Kontrol: panggung yang TIDAK dikirim harus menolak, bukan meluluskan ---
  const tanpaPanggung = await jalankanPemeriksa(DOM_TUNGGAL.pemeriksa, DOM_TUNGGAL.solusiAcuan)
  catat('tanpa panggung DITOLAK (bukan diluluskan diam-diam)', !tanpaPanggung.lulus, tanpaPanggung.pesan ?? '')

  // --- 3. Validasi panggung konten ---
  const masalahHtml = periksaHtmlPanggung(HALAMAN)
  catat('HTML panggung sah', masalahHtml.length === 0, masalahHtml.join(' | '))

  const masalahSelektor = periksaSelektorPanggung(HALAMAN, LEVEL.panggung!.elemen)
  catat('semua selektor panel benar-benar ada', masalahSelektor.length === 0, masalahSelektor.join(' | '))

  const selektorHantu = periksaSelektorPanggung(HALAMAN, [{ selektor: '#tidak-ada' }])
  catat('selektor hantu DITOLAK', selektorHantu.length > 0, selektorHantu.join(' | '))

  console.log(`\nTOTAL_LULUS ${lulus}`)
  console.log(`TOTAL_GAGAL ${gagal.length}`)
  if (gagal.length > 0) {
    console.log('\nRINCIAN GAGAL:')
    for (const g of gagal) console.log('  - ' + g)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('SKRIP GAGAL:', e)
  process.exit(1)
})

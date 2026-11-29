/*
 * MENGUBAH TIGA LEVEL M7 MENJADI PEMERIKSA `jalan` DUA KONDISI.
 *
 * Terukur (scripts/_cek-modul.ts M7): tiga level menerima jawaban "tulis mati",
 * yaitu menulis hasilnya langsung tanpa pernah memakai `fetch`:
 *
 *     document.querySelector("#pesan").textContent = "3"
 *
 * Pemeriksa `dom` hanya melihat isi elemen, jadi hasil akhir yang cocok selalu
 * lulus. Satu-satunya cara membedakannya tanpa membaca sumber kode adalah
 * memberi MASUKAN BERBEDA dan menuntut KELUARAN BERBEDA — pola yang sama yang
 * dipakai M6 (lihat docs/_temuan-m6-tulis-mati.md).
 *
 * BENTUK YANG DIPAKAI DI M7: `dengan` membawa NAMA ALAMAT, dan `panggung.server`
 * menyediakan DUA alamat berisi data berbeda. Kode pemain harus memakai
 * `alamat` itu, sehingga jawaban yang menulis hasilnya mati akan gagal pada
 * kondisi kedua.
 *
 * KENAPA BUKAN MEMVARIASIKAN ISI: `fetch` tiruan menutup `panggung.server`
 * SEBELUM kode pemain berjalan, jadi mengubah `isi` lewat `dengan` tidak akan
 * terlihat olehnya. Alamat bisa, karena alamat dibaca saat `fetch` dipanggil.
 *
 * PAKAI: npx tsx scripts/_jalan-m7.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

/** Satu kondisi `jalan`: alamat yang dibuka, dan teks yang harus muncul. */
type Kondisi = { alamat: string; teks: string }

/** Membentuk blok `pemeriksa` untuk satu level. */
function jalan(selektor: string, kondisi: Kondisi[]): string {
  const isi = kondisi
    .map(
      (k) =>
        `      { dengan: { alamat: ${JSON.stringify(k.alamat)} }, harap: { tipe: 'dom', selektor: '${selektor}', harapan: { teks: ${JSON.stringify(k.teks)} } } },`,
    )
    .join('\n')
  return `  pemeriksa: {
    tipe: 'jalan',
    jalan: [
${isi}
    ],
  } as never,`
}

type Ubahan = {
  nomor: number
  /** Pengganti blok `pemeriksa` — dicari dari awal level sampai `skor:`. */
  pemeriksa: string
}

/** Ganti blok `pemeriksa: { ... } as never,` milik satu level. */
function gantiPemeriksa(potongan: string, baru: string): string | null {
  const awal = potongan.indexOf('  pemeriksa: {')
  const akhir = potongan.indexOf('  } as never,')
  if (awal < 0 || akhir < 0 || akhir < awal) return null
  return potongan.slice(0, awal) + baru + '\n' + potongan.slice(akhir + '  } as never,'.length)
}

function main() {
  let isi = readFileSync(BERKAS, 'utf8')

  const ubahan: Ubahan[] = [
    /*
      L3 — memeriksa `ok`. Kondisi 1: alamat sehat -> "berhasil". Kondisi 2:
      alamat rusak (500) -> "gagal". Jawaban yang menulis "gagal" mati akan
      gagal pada kondisi pertama.
    */
    {
      nomor: 3,
      pemeriksa: jalan('#pesan', [
        { alamat: '/api/burung', teks: 'berhasil' },
        { alamat: '/api/rusak', teks: 'gagal' },
      ]),
    },
    /*
      L6 — pesan yang menyebut status. Kondisi 1: 500 -> "server menolak 500".
      Kondisi 2: 404 -> "server menolak 404".
    */
    {
      nomor: 6,
      pemeriksa: jalan('#pesan', [
        { alamat: '/api/rusak', teks: 'server menolak 500' },
        { alamat: '/api/hilang', teks: 'server menolak 404' },
      ]),
    },
    /*
      L7 — `json()` yang bukan JSON. Kedua kondisi memakai alamat yang badannya
      rusak, jadi hasilnya sama; yang membedakan adalah bahwa kode HARUS
      memakai `alamat` untuk mendapatkannya. Bila hasilnya ditulis mati, kondisi
      kedua tetap lulus — karena itu kondisi kedua memakai alamat yang BADANNYA
      JSON, sehingga kode yang benar menulis "terbaca", bukan "badan rusak".
    */
    {
      nomor: 7,
      pemeriksa: jalan('#pesan', [
        { alamat: '/api/rusak', teks: 'badan rusak' },
        { alamat: '/api/burung', teks: 'terbaca' },
      ]),
    },
  ]

  let berhasil = 0
  for (const { nomor, pemeriksa } of ubahan) {
    const awal = isi.indexOf(`  nomor: ${nomor},`)
    if (awal < 0) {
      console.log(`  L${nomor}: TIDAK_DITEMUKAN`)
      continue
    }
    const akhirPush = isi.indexOf('level.push({', awal)
    const akhirMateri = isi.indexOf('export const M7: ', awal)
    const kandidat = [akhirPush, akhirMateri].filter((x) => x > 0)
    const akhir = kandidat.length > 0 ? Math.min(...kandidat) : isi.length
    const potongan = isi.slice(awal, akhir)

    const baru = gantiPemeriksa(potongan, pemeriksa)
    if (baru === null) {
      console.log(`  L${nomor}: BLOK_PEMERIKSA_TIDAK_DITEMUKAN`)
      continue
    }
    isi = isi.slice(0, awal) + baru + isi.slice(akhir)
    berhasil++
  }

  writeFileSync(BERKAS, isi, 'utf8')
  console.log(`SELESAI: ${berhasil} level memakai jalan dua kondisi`)
}

main()

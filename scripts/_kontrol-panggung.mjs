/*
 * KONTROL NEGATIF UNTUK tests/panggung-semua-materi.test.ts.
 *
 * Gerbang yang tidak pernah gagal bukan gerbang. Skrip ini menyuntikkan cacat
 * ke berkas M3 SEMENTARA, menjalankan tes, lalu mengembalikan berkasnya.
 *
 * Tiga cacat yang diuji:
 *   1. `<a>` — tag yang tidak dikenal shim DOM.
 *   2. selektor hantu di daftar `elemen`.
 *   3. pemeriksa menunjuk id yang tidak ada di halaman.
 *
 * PAKAI: node scripts/_kontrol-panggung.mjs
 */
import fs from 'node:fs'
import { execSync } from 'node:child_process'

const BERKAS = 'content/m3-dom.ts'
const asli = fs.readFileSync(BERKAS, 'utf8')

const CACAT = [
  {
    nama: 'tag <a> yang tidak didukung shim',
    sisip: () => asli.replace('<button id="beli">Beli sekarang</button>', '<a href="#">Beli sekarang</a>'),
    harap: 'periksaHtmlPanggung',
  },
  {
    nama: 'selektor hantu di daftar elemen',
    sisip: () =>
      asli.replace(
        "{ selektor: '#sapaan', keterangan: 'kalimat sapaan di bawah judul' }",
        "{ selektor: '#tidak-ada-ini', keterangan: 'kalimat sapaan di bawah judul' }",
      ),
    harap: 'tidak ditemukan di HTML panggung',
  },
  {
    nama: 'pemeriksa menunjuk id yang tidak ada di halaman',
    sisip: () =>
      asli.replace(
        "pemeriksa: { tipe: 'dom', selektor: '#judul', harapan: { teks: 'Kedai Buah Segar' } } as never,",
        "pemeriksa: { tipe: 'dom', selektor: '#id-hantu', harapan: { teks: 'Kedai Buah Segar' } } as never,",
      ),
    harap: 'tidak ada di halaman',
  },
]

let gagalSemua = 0

for (const c of CACAT) {
  const diubah = c.sisip()
  if (diubah === asli) {
    console.log(`LEWAT  ${c.nama}: pola tidak ditemukan, kontrol tidak bisa dijalankan`)
    gagalSemua += 1
    continue
  }
  fs.writeFileSync(BERKAS, diubah, 'utf8')
  let keluaran = ''
  try {
    keluaran = execSync('npx vitest run tests/panggung-semua-materi.test.ts', { encoding: 'utf8' })
  } catch (e) {
    keluaran = String(e.stdout ?? '') + String(e.stderr ?? '')
  } finally {
    fs.writeFileSync(BERKAS, asli, 'utf8')
  }

  const tertangkap = keluaran.includes(c.harap)
  console.log(`${tertangkap ? 'TERTANGKAP' : 'LOLOS     '}  ${c.nama}`)
  if (!tertangkap) {
    gagalSemua += 1
    const ringkas = keluaran.split('\n').filter((b) => b.includes('AssertionError') || b.includes('+   "')).slice(0, 4)
    for (const r of ringkas) console.log('    ' + r.trim())
  }
}

console.log(`\nKONTROL_SELESAI ${CACAT.length - gagalSemua}/${CACAT.length} cacat tertangkap`)
if (gagalSemua > 0) process.exit(1)

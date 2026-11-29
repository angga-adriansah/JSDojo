/*
 * MEMISAHKAN DUA JALUR: `suntikan` LANGSUNG vs `panggung.server`.
 *
 * scripts/_uji-fetch-panggung.ts memberi "fetch is not defined" padahal seluruh
 * rantai sudah tersambung menurut pembacaan kode. Sebelum menambal apa pun,
 * harus dipastikan LANGKAH MANA yang putus:
 *
 *   A. `suntikan` eksplisit -> apakah `fetch` sampai ke new Function?
 *   B. `panggung.server`    -> apakah dipasang otomatis?
 *   C. pemeriksa `jalan`    -> apakah gabungan `suntikanEfektif` dipakai?
 *
 * Kalau A berhasil dan B gagal, yang salah adalah pemasangan otomatis.
 * Kalau keduanya gagal, yang salah adalah penerusan parameter.
 *
 * PAKAI: npx tsx scripts/_uji-fetch-pisah.ts
 */
import { jalankanKodeUntukUji } from '../src/lib/jalankan-uji'
import { buatFetchTiruan } from '../src/lib/fetch-tiruan'

const HTML = '<p id="pesan">kosong</p>'
const SERVER = {
  '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
}

const KODE = `let r = await fetch("/api/burung")
let d = await r.json()
document.querySelector("#pesan").textContent = d.nama
`

async function coba(nama: string, pemeriksa: unknown, panggung: unknown, suntikan?: unknown) {
  const h = await jalankanKodeUntukUji(
    pemeriksa as never,
    KODE,
    panggung as never,
    suntikan as never,
  )
  const pesan = (h.pesan ?? '').replace(/\s+/g, ' ')
  console.log(`  ${nama.padEnd(46)} ${pesan.slice(0, 90) || 'LULUS'}`)
}

async function main() {
  const domHarap = { tipe: 'dom', selektor: '#pesan', harapan: { teks: 'Kenari' } }

  console.log('== A. suntikan EKSPLISIT, tanpa panggung.server ==')
  await coba(
    'suntikan: { fetch } langsung',
    domHarap,
    { html: HTML },
    { fetch: buatFetchTiruan(SERVER) },
  )

  console.log('')
  console.log('== B. panggung.server, tanpa suntikan ==')
  await coba('panggung: { html, server }', domHarap, { html: HTML, server: SERVER })

  console.log('')
  console.log('== C. pemeriksa `jalan` dengan panggung.server ==')
  await coba(
    'jalan + dom + server',
    {
      tipe: 'jalan',
      jalan: [
        { dengan: { penanda: 1 }, harap: domHarap },
        { dengan: { penanda: 2 }, harap: domHarap },
      ],
    },
    { html: HTML, server: SERVER },
  )

  console.log('')
  console.log('SELESAI_FETCH_PISAH')
}

main()

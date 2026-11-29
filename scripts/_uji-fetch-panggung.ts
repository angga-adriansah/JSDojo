/*
 * M7: APAKAH `fetch` TIRUAN SAMPAI KE KODE PEMAIN LEWAT `panggung.server`?
 *
 * ==================================================================
 * MENGAPA HARUS DIUJI SEBELUM 25 LEVEL DITULIS
 * ==================================================================
 *
 * Rancangan M7 bergantung pada satu hal: mengisi `panggung.server` membuat
 * `fetch` tersedia di kode pemain, di SEMUA jalur pemeriksa. Kalau tidak, maka
 * setiap level M7 menjadi mustahil lulus dan tidak ada tes yang menangkapnya —
 * `solusiAcuan` akan gagal dengan "fetch is not defined", dan itu terlihat
 * seperti kesalahan soal.
 *
 * Yang diperiksa di sini:
 *
 *   1. `panggung.server` benar-benar memasang `fetch`.
 *   2. Alamat yang disediakan bisa diambil dan diurai.
 *   3. Alamat yang TIDAK disediakan menolak (dasar tahap kegagalan).
 *   4. Tanpa `server`, `fetch` tetap TERTUTUP (penutupan keamanan tidak bocor).
 *
 * PAKAI: npx tsx scripts/_uji-fetch-panggung.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

const HTML = '<p id="pesan">kosong</p>'

async function uji(nama: string, kode: string, panggung: unknown) {
  const pemeriksa = {
    tipe: 'dom',
    selektor: '#pesan',
    harapan: { teks: '__SENGAJA_SALAH__' },
  }
  const h = await jalankanPemeriksa(pemeriksa as never, kode, undefined, panggung as never)
  // Pesan galat memuat teks akhir #pesan — itu yang dibaca di sini.
  const pesan = (h.pesan ?? '').replace(/\s+/g, ' ')
  console.log(`  ${nama.padEnd(44)} ${pesan.slice(0, 92) || 'LULUS (?)'}`)
}

async function main() {
  const panggung = {
    html: HTML,
    server: {
      '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
      '/api/rusak': { status: 500, isi: null, bukanJson: '<h1>galat</h1>' },
    },
  }

  console.log('== 1. fetch dari panggung.server ==')
  await uji(
    'ambil dan urai',
    `let r = await fetch("/api/burung")\nlet d = await r.json()\ndocument.querySelector("#pesan").textContent = d.nama\n`,
    panggung,
  )

  console.log('')
  console.log('== 2. status dan ok ==')
  await uji(
    'ok 200 -> "baik"',
    `let r = await fetch("/api/burung")\ndocument.querySelector("#pesan").textContent = r.ok ? "baik" : "buruk"\n`,
    panggung,
  )
  await uji(
    'ok 500 -> "buruk"',
    `let r = await fetch("/api/rusak")\ndocument.querySelector("#pesan").textContent = r.ok ? "baik" : "buruk"\n`,
    panggung,
  )

  console.log('')
  console.log('== 3. alamat asing MENOLAK dan bisa ditangkap ==')
  await uji(
    'alamat asing dengan catch',
    `try {\n  let r = await fetch("/api/hutan")\n  document.querySelector("#pesan").textContent = "tersambung"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "jaringan gagal"\n}\n`,
    panggung,
  )
  await uji(
    'json() bukan JSON -> catch',
    `let r = await fetch("/api/rusak")\ntry {\n  let d = await r.json()\n  document.querySelector("#pesan").textContent = "terbaca"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "badan rusak"\n}\n`,
    panggung,
  )

  console.log('')
  console.log('== 4. TANPA server, fetch harus TETAP tertutup ==')
  await uji(
    'tanpa server (harus "not a function")',
    `try { await fetch("/api/burung"); document.querySelector("#pesan").textContent = "TERHUBUNG" } catch (e) { document.querySelector("#pesan").textContent = e.message }\n`,
    { html: HTML },
  )

  console.log('')
  console.log('SELESAI_FETCH_PANGGUNG')
}

main()

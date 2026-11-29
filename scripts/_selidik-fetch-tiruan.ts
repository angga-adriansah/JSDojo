/*
 * APAKAH `fetch` TIRUAN BISA DIPASANG DI KEDUA JALUR, DAN APAKAH IA MENOLAK?
 *
 * ==================================================================
 * MENGAPA DIUKUR DULU, BUKAN LANGSUNG DIPAKAI
 * ==================================================================
 *
 * docs/_keputusan-m7-fetch.md memutuskan `fetch` TIDAK disediakan sungguhan,
 * melainkan tiruan seperti timer maya. Tetapi keputusan itu belum membuktikan
 * apa pun. Yang harus terbukti SEBELUM 25 level ditulis:
 *
 *   1. `await fetch(...)` bisa dijalankan di jalur DOM (jsdom) — jalur yang
 *      dipakai pemeriksa `dom`.
 *   2. `.json()` mengurai isi, dan hasilnya sampai ke kode pemain.
 *   3. `respons.ok` bisa membedakan berhasil dan gagal.
 *   4. Alamat yang TIDAK ada di daftar MENOLAK — bukan menggantung, bukan
 *      diam-diam berhasil.
 *   5. Penolakan itu bisa ditangkap `try/catch`.
 *
 * Kalau nomor 4 gagal, tahap "menangani kegagalan" tidak bisa diajarkan dan
 * seluruh rancangan M7 harus diubah. Lebih murah tahu sekarang.
 *
 * ==================================================================
 * CARA MENYUNTIK TANPA MENGUBAH MESIN
 * ==================================================================
 *
 * `jalan` yang `harap`-nya memuat `dom` sudah meneruskan nilai suntikan sampai
 * `new Function` (perbaikan M6). Jadi di sini `fetch` bisa diuji sebagai NILAI
 * SUNTIKAN — tidak perlu menambah apa pun ke mesin lebih dulu.
 *
 * Itu penting: kalau tiruannya bekerja lewat suntikan, M7 tidak memerlukan
 * perubahan mesin sama sekali, dan risikonya ke materi lain nol.
 *
 * PAKAI: npx tsx scripts/_selidik-fetch-tiruan.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

const HTML = '<p id="pesan">kosong</p><p id="nama">kosong</p><p id="status">kosong</p>'

/**
 * TIRUAN `fetch` — daftar alamat yang dikenal, sisanya menolak.
 *
 * DIBUAT DI SINI DULU (bukan di src/) supaya bisa diukur sebelum dipindahkan.
 * Kalau bentuk ini terbukti bekerja, isinya dipindah apa adanya.
 */
function buatFetchTiruan(buku: Record<string, { status: number; isi: unknown }>) {
  return async function fetchTiruan(alamat: string) {
    const catatan = buku[alamat]
    if (!catatan) {
      // MENOLAK, bukan menggantung: mengajarkan bahwa jaringan bisa gagal.
      throw new Error(`jaringan gagal: ${alamat}`)
    }
    const teks = JSON.stringify(catatan.isi)
    return {
      ok: catatan.status >= 200 && catatan.status < 300,
      status: catatan.status,
      async json() {
        return JSON.parse(teks)
      },
      async text() {
        return teks
      },
    }
  }
}

async function uji(nama: string, kode: string, panggung: unknown, suntikan: unknown) {
  const pemeriksa = {
    tipe: 'jalan',
    jalan: [
      {
        dengan: { penanda: 1 },
        harap: { tipe: 'dom', selektor: '#pesan', harapan: { teks: '__TIDAK_DIPERIKSA__' } },
      },
    ],
  }
  // Pemeriksaan sengaja dibuat mustahil: yang dibaca di sini HANYA pesan galat,
  // yang memuat teks akhir elemennya. Jadi `uji` ini menjalankan kode pemain
  // lalu melaporkan apa yang terjadi padanya.
  const h = await jalankanPemeriksa(
    pemeriksa as never,
    kode,
    undefined,
    { ...(panggung as object), tunggu: 0 } as never,
    suntikan as never,
  )
  const pesan = (h.pesan ?? '').replace(/\s+/g, ' ')
  console.log(`  ${nama.padEnd(44)} ${pesan.slice(0, 96) || 'LULUS (?)'}`)
}

async function main() {
  const fetchTiruan = buatFetchTiruan({
    '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
    '/api/rusak': { status: 500, isi: { pesan: 'server mati' } },
  })

  const suntikan = { fetch: fetchTiruan }
  const panggung = { html: HTML }

  console.log('== 1. fetch tiruan menjalankan dan .json() terbaca ==')
  await uji(
    'nama ditulis ke #pesan',
    `let respons = await fetch("/api/burung")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = data.nama\n`,
    panggung,
    suntikan,
  )

  console.log('')
  console.log('== 2. respons.ok membedakan berhasil dan gagal ==')
  await uji(
    'ok 200 -> "baik"',
    `let respons = await fetch("/api/burung")\ndocument.querySelector("#pesan").textContent = respons.ok ? "baik" : "buruk"\n`,
    panggung,
    suntikan,
  )
  await uji(
    'ok 500 -> "buruk"',
    `let respons = await fetch("/api/rusak")\ndocument.querySelector("#pesan").textContent = respons.ok ? "baik" : "buruk"\n`,
    panggung,
    suntikan,
  )

  console.log('')
  console.log('== 3. alamat yang TIDAK ada harus MENOLAK dan bisa ditangkap ==')
  await uji(
    'alamat asing tanpa catch',
    `let respons = await fetch("/api/tidak-ada")\ndocument.querySelector("#pesan").textContent = "berhasil"\n`,
    panggung,
    suntikan,
  )
  await uji(
    'alamat asing DENGAN catch',
    `try {\n  let respons = await fetch("/api/tidak-ada")\n  document.querySelector("#pesan").textContent = "berhasil"\n} catch (e) {\n  document.querySelector("#pesan").textContent = "gagal: " + e.message\n}\n`,
    panggung,
    suntikan,
  )

  console.log('')
  console.log('== 4. nilai bersarang dan panjang array ==')
  await uji(
    'data.jumlah dan Object.keys',
    `let respons = await fetch("/api/burung")\nlet data = await respons.json()\ndocument.querySelector("#pesan").textContent = data.nama + "/" + data.jumlah + "/" + Object.keys(data).length\n`,
    panggung,
    suntikan,
  )

  console.log('')
  console.log('== 5. pembanding: TANPA tiruan, fetch memang tidak ada ==')
  await uji(
    'fetch tanpa suntikan',
    `let respons = await fetch("/api/burung")\ndocument.querySelector("#pesan").textContent = "berhasil"\n`,
    panggung,
    undefined,
  )

  console.log('')
  console.log('SELESAI_FETCH_TIRUAN')
}

main()

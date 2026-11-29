/*
 * Membuktikan bahwa dokumen yang disimpan BENAR-BENAR tersimpan di bank memori.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA
 * ==================================================================
 *
 * `hindsight_ingest_document` menjawab `ok:true` beserta `doc_id` untuk tiga
 * dokumen, tetapi `GET /documents` tetap mengembalikan 9 dokumen — angkanya
 * TIDAK naik. Jadi `ok:true` saja tidak membuktikan apa-apa.
 *
 * Skrip ini menempuh dua jalur yang berbeda dan membandingkannya:
 *
 *   1. `/documents`        → apa yang dianggap sudah dimasukkan ke bank
 *   2. `/memories/...`     → apa yang benar-benar tersimpan sebagai memori
 *
 * Kalau dokumen ada di jalur 1 tetapi tidak di jalur 2, berarti dokumennya
 * masuk antrean tetapi ekstraksi fakta gagal — persis gejala daemon yang LLM-nya
 * tidak sanggup memanggil tool.
 *
 * Ditulis sebagai .mjs, bukan PowerShell: PS 5.1 tidak punya `??` dan tidak
 * punya heredoc, dua hal yang membuat perintah satu-baris di sini gagal urai.
 */

const BANK = 'coding-agent::Proyek Bawaan'
const DASAR = 'http://127.0.0.1:9077'
const bankUrl = encodeURIComponent(BANK)

/** Penanda unik supaya pencarian di memori hanya bisa cocok dengan dokumen uji ini. */
const PENANDA = 'NILAM-SENJA-6614'

async function panggil(jalur, opsi = {}) {
  const r = await fetch(`${DASAR}${jalur}`, {
    ...opsi,
    signal: AbortSignal.timeout(30000),
  })
  const teks = await r.text()
  let isi
  try {
    isi = JSON.parse(teks)
  } catch {
    isi = teks
  }
  return { status: r.status, ok: r.ok, isi }
}

/** Mencetak daftar item dari bentuk balasan yang berbeda-beda. */
function daftar(isi) {
  if (!isi) return []
  if (Array.isArray(isi)) return isi
  for (const kunci of ['items', 'documents', 'memories', 'results', 'data']) {
    if (Array.isArray(isi[kunci])) return isi[kunci]
  }
  return []
}

function idDari(item) {
  return item?.id ?? item?.doc_id ?? item?.memory_id ?? item?.document_id ?? JSON.stringify(item).slice(0, 60)
}

async function main() {
  // ---- langkah 0: sehat? ----
  const sehat = await panggil('/health')
  console.log(`health: ${sehat.status} ${JSON.stringify(sehat.isi)}`)

  // ---- langkah 1: hitung dokumen SEBELUM simpan ----
  const sebelum = await panggil(`/v1/default/banks/${bankUrl}/documents`)
  const dokSebelum = daftar(sebelum.isi)
  console.log(`\ndokumen sebelum: ${dokSebelum.length} (status ${sebelum.status})`)

  // ---- langkah 2: simpan dokumen berpenanda ----
  const badan = {
    items: [
      {
        content:
          `Dokumen uji penyimpanan memori. Penanda unik: ${PENANDA}. ` +
          'Isi: mesin DOM JSDojo sudah terbukti di dua jalur — shim peramban ' +
          '(`src/lib/sandbox/shim-dom.ts`) dan jalur Node (`src/lib/panggung-node.ts`) ' +
          'memberi jawaban yang sama untuk kode pemain yang sama. ' +
          '`scripts/_cek-shim-dom.ts` menjalankan 16 kasus tanpa `document` global. ' +
          '`tests/dua-jalur-dom.test.ts` menjalankan 11 kasus di kedua mesin.',
      },
    ],
  }

  /*
    JALUR SIMPAN YANG BENAR: `POST /v1/default/banks/{bank}/memories`.

    Percobaan pertama memakai `POST /documents` dan dibalas 405 — `/documents`
    hanya mendukung GET (daftar) dan DELETE/PATCH per id. Nama jalur diambil
    dari /openapi.json, bukan ditebak (scripts/_lihat-jalur-api.mjs).
  */
  const simpan = await panggil(`/v1/default/banks/${bankUrl}/memories`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(badan),
  })
  console.log(`simpan: ${simpan.status} ${JSON.stringify(simpan.isi).slice(0, 300)}`)

  // ---- langkah 3: hitung dokumen SESUDAH simpan ----
  /*
    Diberi jeda: penyimpanan berjalan di latar belakang (antrean), jadi
    menghitung terlalu cepat akan memberi kesan gagal padahal belum selesai.
    Yang dipakai adalah keadaan AKHIR, bukan yang pertama terbaca.
  */
  let dokSesudah = []
  for (let i = 1; i <= 10; i += 1) {
    await new Promise((r) => setTimeout(r, 3000))
    const ulang = await panggil(`/v1/default/banks/${bankUrl}/documents`)
    dokSesudah = daftar(ulang.isi)
    if (dokSesudah.length > dokSebelum.length) {
      console.log(`dokumen sesudah: ${dokSesudah.length} (naik pada percobaan ${i})`)
      break
    }
    if (i === 10) console.log(`dokumen sesudah: ${dokSesudah.length} (TIDAK naik setelah 30 dtk)`)
  }

  // ---- langkah 4: dokumen mana yang baru? ----
  const idSebelum = new Set(dokSebelum.map(idDari))
  const baru = dokSesudah.filter((d) => !idSebelum.has(idDari(d)))
  console.log(`\ndokumen BARU: ${baru.length}`)
  for (const d of baru) console.log('  + ' + idDari(d))

  // ---- langkah 5: apakah bisa DITEMUKAN lewat pencarian memori? ----
  /*
    Jalur pencariannya `memories/recall`, bukan `memories/search` (yang dibalas
    405). `recall` butuh `query`; `limit` menjaga keluaran tetap ringkas.
  */
  console.log('\n--- pencarian memori dengan penanda ---')
  const cari = await panggil(`/v1/default/banks/${bankUrl}/memories/recall`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: PENANDA, limit: 10 }),
  })
  console.log(`search: ${cari.status}`)
  const hasil = daftar(cari.isi)
  console.log(`hasil: ${hasil.length}`)
  const kena = hasil.filter((h) => JSON.stringify(h).includes(PENANDA))
  console.log(`memuat penanda: ${kena.length}`)
  if (hasil.length === 0) {
    console.log('  (mentah) ' + JSON.stringify(cari.isi).slice(0, 400))
  }

  // ---- kesimpulan ----
  console.log('\n=== KESIMPULAN ===')
  console.log(`dokumen tersimpan bertambah : ${baru.length > 0 ? 'YA' : 'TIDAK'}`)
  console.log(`bisa ditemukan sebagai memori: ${kena.length > 0 ? 'YA' : 'TIDAK'}`)
}

main().catch((e) => {
  console.log('gagal: ' + e.message)
  process.exitCode = 1
})

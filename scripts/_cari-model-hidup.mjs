/*
 * Mencari model mana pun di 9router yang masih bisa MENJAWAB, untuk ekstraksi
 * fakta Hindsight.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA
 * ==================================================================
 *
 * Simpanan memori gagal dengan galat yang sangat spesifik:
 *
 *     Fact extraction failed: 1/1 chunks failed.
 *     chunk 0: InternalServerError: 503 - [gemini/gemini-3.6-flash] [429]:
 *     "You exceeded your current quota"
 *
 * Jadi `ingest_document` yang menjawab `ok:true` hanya berarti "dokumen masuk
 * ANTREAN". Tanpa LLM yang hidup, antrean itu tidak pernah diolah, dan
 * dokumennya tidak pernah menjadi memori — itulah sebabnya jumlah dokumen
 * tetap 9.
 *
 * Skrip ini mencoba SEMUA model yang dilaporkan `/v1/models`, satu per satu,
 * dengan permintaan sekecil mungkin (8 token) supaya kuota tidak habis karena
 * uji ini sendiri. Yang menjawab dipakai sebagai HINDSIGHT_API_LLM_MODEL.
 */

import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const Database = require('C:/Users/angga/AppData/Roaming/9router/runtime/node_modules/better-sqlite3')

function kunci() {
  const db = new Database('C:/Users/angga/AppData/Roaming/9router/db/data.sqlite', {
    readonly: true,
  })
  const b = db.prepare('SELECT key FROM apiKeys WHERE isActive = 1 ORDER BY createdAt LIMIT 1').get()
  db.close()
  return b?.key
}

async function daftarModel(k) {
  const r = await fetch('http://127.0.0.1:20128/v1/models', {
    headers: { Authorization: `Bearer ${k}` },
    signal: AbortSignal.timeout(20000),
  })
  if (!r.ok) throw new Error(`/v1/models: ${r.status}`)
  const j = await r.json()
  return (j.data || []).map((m) => m.id)
}

/**
 * Mengurai balasan yang bisa berupa JSON biasa ATAU SSE (`data: {...}`).
 * 9router kadang mengirim SSE meski `stream:false` diminta — kalau hanya
 * `r.json()` yang dipakai, model yang hidup akan terlihat mati.
 */
function uraiTeks(teks) {
  const t = teks.trim()
  if (!t.startsWith('data:')) return t
  return t
    .split('\n')
    .map((b) => b.trim())
    .filter((b) => b.startsWith('data:'))
    .map((b) => b.slice(5).trim())
    .filter((b) => b && b !== '[DONE]')
    .join('\n')
}

async function coba(model, k) {
  const mulai = Date.now()
  try {
    const r = await fetch('http://127.0.0.1:20128/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${k}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'ok' }],
        max_tokens: 4,
        stream: false,
      }),
      signal: AbortSignal.timeout(20000),
    })
    const ms = Date.now() - mulai
    const mentah = await r.text()

    if (!r.ok) {
      const pendek = mentah.replace(/\s+/g, ' ')
      if (/\b429\b|quota/i.test(pendek)) return { model, status: 'KUOTA', ms, ket: '429 kuota habis' }
      return { model, status: 'MATI', ms, ket: `${r.status} ${pendek.slice(0, 70)}` }
    }

    const isi = uraiTeks(mentah)
    if (/malformed_function_call/.test(isi)) return { model, status: 'MATI', ms, ket: 'malformed' }
    return { model, status: 'HIDUP', ms, ket: '' }
  } catch (e) {
    const ms = Date.now() - mulai
    /* Timeout pada uji 4 token hampir pasti berarti modelnya menggantung. */
    return { model, status: 'MATI', ms, ket: e.name === 'TimeoutError' ? 'timeout' : e.message.slice(0, 60) }
  }
}

async function main() {
  const k = kunci()
  if (!k) {
    console.log('kunci 9router tidak ditemukan')
    process.exitCode = 1
    return
  }

  const semua = await daftarModel(k)
  console.log(`model di 9router: ${semua.length}\n`)

  /*
    DIPERIKSA BERURUTAN, bukan paralel: percobaan paralel bisa memicu 503
    "batas ukuran/ratelimit" dari 9router dan membuat model sehat terlihat mati.
  */
  const hidup = []
  for (const m of semua) {
    const h = await coba(m, k)
    if (h.status !== 'MATI') console.log(`${h.status.padEnd(5)} ${m} (${h.ms}ms) ${h.ket}`)
    if (h.status === 'HIDUP') hidup.push(m)
  }

  console.log(`\nMODEL_HIDUP ${hidup.length}`)
  for (const m of hidup) console.log('  ' + m)
  if (hidup.length === 0) {
    console.log('\nSemua model kehabisan kuota/mati. Hindsight tidak bisa mengekstrak fakta')
    console.log('sampai kuota 9router pulih atau kunci/akun lain ditambahkan.')
  }
}

main().catch((e) => {
  console.log('gagal: ' + e.message)
  process.exitCode = 1
})

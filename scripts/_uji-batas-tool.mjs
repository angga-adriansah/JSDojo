/*
 * MENGUJI HIPOTESIS: reflect gagal karena BANYAK tool, bukan karena bentuknya.
 *
 * ==================================================================
 * APA YANG SUDAH TERBUKTI
 * ==================================================================
 *
 * 1. Hindsight menolak balasan dengan `content` kosong dan tanpa `tool_calls`.
 *    Pesan galatnya sendiri berbunyi (openai_compatible_llm.py:501-519):
 *
 *        Provider returned empty message content (… finish_reason=malformed_function_call,
 *        has_tool_calls=False)
 *
 *    Jadi Hindsight TIDAK salah. Ia menerima balasan yang memang tidak bisa
 *    dipakai.
 *
 * 2. Satu tool sederhana SELALU berhasil (`_uji-tool-gemini.mjs`), termasuk
 *    dengan `strict: true` dan `tool_choice: 'required'`.
 *
 * Maka tersangka utamanya: JUMLAH dan UKURAN tool yang dikirim reflect. Gemini
 * membalas `malformed_function_call` ketika tidak sanggup menyusun panggilan
 * dari sekumpulan skema yang besar — perilaku yang sudah dikenal pada model
 * Gemini lewat gateway OpenAI-compatible.
 *
 * Skrip ini menaikkan jumlah tool sedikit demi sedikit sampai muncul
 * `malformed_function_call`, sehingga batasnya terlihat — bukan ditebak.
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

const MODEL = process.env.UJI_MODEL || 'gemini/gemini-3.6-flash'

/** Membuat N tool dengan skema yang mirip alat reflect Hindsight. */
function buatTool(n) {
  const daftar = []
  for (let i = 0; i < n; i += 1) {
    daftar.push({
      type: 'function',
      function: {
        name: i === 0 ? 'cari_observasi' : `alat_${i}`,
        description:
          'Mencari memori pada bank. Mengembalikan daftar hasil berperingkat ' +
          'beserta skor dan metadata. Gunakan sebelum menjawab.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'kata kunci' },
            limit: { type: 'integer', description: 'jumlah hasil maksimum' },
            tags: { type: 'array', items: { type: 'string' }, description: 'filter tag' },
          },
          required: ['query'],
        },
      },
    })
  }
  return daftar
}

async function uji(k, n) {
  const badan = {
    model: MODEL,
    messages: [
      { role: 'system', content: 'Kamu agen reflect. Pakai alat untuk mencari bukti.' },
      { role: 'user', content: 'Carilah observasi tentang pemeriksa DOM lalu jawab ringkas.' },
    ],
    tools: buatTool(n),
    tool_choice: 'auto',
    max_tokens: 400,
    stream: false,
  }

  const mulai = Date.now()
  const r = await fetch('http://127.0.0.1:20128/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      Authorization: `Bearer ${k}`,
    },
    body: JSON.stringify(badan),
    signal: AbortSignal.timeout(60000),
  })
  const ms = Date.now() - mulai
  const teks = await r.text()

  if (!r.ok) return { ok: false, ms, ket: `${r.status}` }

  let isi = teks
  if (teks.trim().startsWith('data:')) {
    isi = teks
      .split('\n')
      .map((b) => b.trim())
      .filter((b) => b.startsWith('data:'))
      .map((b) => b.slice(5).trim())
      .filter((b) => b && b !== '[DONE]')
      .join('\n')
  }

  if (/malformed_function_call/.test(isi)) return { ok: false, ms, ket: 'MALFORMED ← batasnya di sini' }
  if (/"tool_calls"/.test(isi)) return { ok: true, ms, ket: 'memanggil tool' }
  if (/"content"\s*:\s*""/.test(isi)) return { ok: false, ms, ket: 'konten kosong' }
  return { ok: true, ms, ket: 'menjawab teks' }
}

async function main() {
  const k = kunci()
  if (!k) {
    console.log('kunci tidak ditemukan')
    process.exitCode = 1
    return
  }
  console.log(`model: ${MODEL}\n`)
  let batas = 0
  for (const n of [1, 3, 5, 8, 12, 20, 30]) {
    let h
    try {
      h = await uji(k, n)
    } catch (e) {
      h = { ok: false, ms: 0, ket: e.message }
    }
    console.log(`${h.ok ? 'OK   ' : 'RUSAK'} ${String(n).padStart(2)} tool (${h.ms}ms) — ${h.ket}`)
    if (!h.ok && h.ket.includes('MALFORMED')) {
      batas = n
      break
    }
  }
  console.log(batas > 0 ? `\nBATAS_MALFORMED pada ${batas} tool` : '\nTIDAK ADA malformed sampai 30 tool')
}

main()

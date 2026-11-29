/*
 * Menguji apakah sebuah model Gemini sanggup memanggil TOOL (function calling).
 *
 * KENAPA: `hindsight_reflect` gagal dengan
 *   "Provider returned empty message content … finish_reason=malformed_function_call"
 * untuk `gemini-3.5-flash-lite`. Reflect memakai LLM sebagai agen yang memanggil
 * alat pencarian; model yang tidak sanggup memanggil tool akan SELALU gagal di
 * reflect, walau ia bisa menjawab chat biasa.
 *
 * Skrip ini mengirim satu permintaan dengan satu tool sederhana, lalu
 * melaporkan apakah model memanggilnya dengan benar.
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

const KANDIDAT = [
  'gemini/gemini-3.5-flash-lite',
  'gemini/gemini-3.1-flash-lite-preview',
  'gemini/gemini-3.6-flash',
  'gemini/gemini-4-hydrogen',
]

const ALAT = [
  {
    type: 'function',
    function: {
      name: 'cari_catatan',
      description: 'Mencari catatan proyek berdasarkan kata kunci.',
      parameters: {
        type: 'object',
        properties: { kata: { type: 'string', description: 'kata kunci pencarian' } },
        required: ['kata'],
      },
    },
  },
]

async function uji(model, k) {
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
        messages: [
          { role: 'user', content: 'Carilah catatan tentang DOM memakai alat yang tersedia.' },
        ],
        tools: ALAT,
        tool_choice: 'auto',
        max_tokens: 200,
        stream: false,
      }),
      signal: AbortSignal.timeout(60000),
    })
    const ms = Date.now() - mulai
    const teksMentah = await r.text()

    if (!r.ok) {
      return { model, ok: false, ms, teks: `${r.status} ${teksMentah.slice(0, 120).replace(/\s+/g, ' ')}` }
    }

    /* Sama seperti _cari-model-gemini.mjs: terima JSON maupun SSE. */
    let isi = teksMentah
    if (teksMentah.trim().startsWith('data:')) {
      const potongan = teksMentah
        .split('\n')
        .map((b) => b.trim())
        .filter((b) => b.startsWith('data:'))
        .map((b) => b.slice(5).trim())
        .filter((b) => b && b !== '[DONE]')
      isi = potongan.join('\n')
    }

    const adaToolCall = /"tool_calls"|"function_call"|cari_catatan/.test(isi)
    const malformed = /malformed_function_call/.test(isi)
    return {
      model,
      ok: adaToolCall && !malformed,
      ms,
      teks: malformed
        ? 'MALFORMED (tidak bisa memanggil tool)'
        : adaToolCall
          ? 'memanggil tool dengan benar'
          : 'menjawab tanpa tool: ' + isi.slice(0, 100).replace(/\s+/g, ' '),
    }
  } catch (e) {
    return { model, ok: false, ms: Date.now() - mulai, teks: e.message }
  }
}

async function main() {
  const k = kunci()
  if (!k) {
    console.log('kunci 9router tidak ditemukan')
    process.exitCode = 1
    return
  }
  const bisa = []
  for (const m of KANDIDAT) {
    const h = await uji(m, k)
    console.log(`${h.ok ? 'BISA_TOOL ' : 'tidak     '} ${h.model} (${h.ms}ms) ${h.teks}`)
    if (h.ok) bisa.push(m)
  }
  console.log(`\nMODEL_BISA_TOOL ${bisa.length}`)
  for (const m of bisa) console.log('  ' + m)
}

main()

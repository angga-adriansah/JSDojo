/*
 * Membandingkan permintaan yang GAGAL (dari Hindsight) dengan yang BERHASIL
 * (dari uji langsung kita) — untuk menemukan bedanya.
 *
 * ==================================================================
 * MASALAH YANG DISELIDIKI
 * ==================================================================
 *
 * `hindsight_reflect` gagal:
 *     finish_reason=malformed_function_call, has_tool_calls=False
 *
 * tetapi `_uji-tool-gemini.mjs` membuktikan model YANG SAMA memanggil tool
 * dengan benar lewat 9router. Jadi bedanya ada di bentuk permintaan, bukan di
 * model. Skrip ini menguji variasi-variasi yang paling mungkin:
 *
 *   1. `tools` dengan `strict: true`   (Gemini lewat 9router bisa menolak)
 *   2. `tool_choice: 'required'`       (bisa tidak didukung)
 *   3. `reasoning_effort` ikut dikirim (Hindsight mencatat "not sent", tapi
 *                                      patut dipastikan)
 *   4. skema tool dengan `$schema`/`additionalProperties` (ditolak Gemini)
 *   5. pesan sistem yang panjang + tools (kombinasi reflect)
 *
 * Apa pun yang GAGAL di sini adalah penyebab yang bisa dihindari.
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

const SKEMA_SEDERHANA = {
  type: 'function',
  function: {
    name: 'cari_observasi',
    description: 'Mencari observasi di bank memori.',
    parameters: {
      type: 'object',
      properties: { query: { type: 'string' } },
      required: ['query'],
    },
  },
}

/** Skema gaya Pydantic/zod: punya $schema & additionalProperties. */
const SKEMA_KAKU = {
  type: 'function',
  function: {
    name: 'cari_observasi',
    description: 'Mencari observasi di bank memori.',
    strict: true,
    parameters: {
      $schema: 'http://json-schema.org/draft-07/schema#',
      type: 'object',
      properties: { query: { type: 'string' } },
      required: ['query'],
      additionalProperties: false,
    },
  },
}

const KASUS = [
  { nama: 'dasar (skema sederhana, tool_choice auto)', alat: [SKEMA_SEDERHANA], tc: 'auto' },
  { nama: 'strict:true', alat: [SKEMA_KAKU], tc: 'auto' },
  { nama: 'tool_choice required', alat: [SKEMA_SEDERHANA], tc: 'required' },
  { nama: 'tanpa tools (chat biasa)', alat: null, tc: null },
  { nama: 'pesan sistem panjang + tools', alat: [SKEMA_SEDERHANA], tc: 'auto', sistem: true },
]

async function jalan(k, kasus) {
  const pesan = []
  if (kasus.sistem) {
    pesan.push({
      role: 'system',
      content:
        'Kamu adalah agen reflect. Gunakan alat yang tersedia untuk mencari bukti. ' +
        'Jawab ringkas dalam bahasa Indonesia. '.repeat(6),
    })
  }
  pesan.push({ role: 'user', content: 'Carilah observasi tentang pemeriksa DOM.' })

  const badan = { model: MODEL, messages: pesan, max_tokens: 300, stream: false }
  if (kasus.alat) {
    badan.tools = kasus.alat
    badan.tool_choice = kasus.tc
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

  if (!r.ok) {
    return { ok: false, ms, ket: `${r.status} ${teks.slice(0, 120).replace(/\s+/g, ' ')}` }
  }

  /* Terima JSON maupun SSE, seperti skrip sebelumnya. */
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

  const malformed = /malformed_function_call/.test(isi)
  const adaTool = /"tool_calls"|"function_call"/.test(isi)
  const kosong = /"content"\s*:\s*""/.test(isi) && !adaTool

  if (malformed) return { ok: false, ms, ket: 'MALFORMED_FUNCTION_CALL ← penyebab!' }
  if (adaTool) return { ok: true, ms, ket: 'memanggil tool' }
  if (kosong) return { ok: false, ms, ket: 'konten kosong tanpa tool' }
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
  const rusak = []
  for (const kasus of KASUS) {
    let h
    try {
      h = await jalan(k, kasus)
    } catch (e) {
      h = { ok: false, ms: 0, ket: e.message }
    }
    console.log(`${h.ok ? 'OK   ' : 'RUSAK'} ${kasus.nama} (${h.ms}ms) — ${h.ket}`)
    if (!h.ok) rusak.push(kasus.nama)
  }
  console.log(`\nKASUS_RUSAK ${rusak.length}`)
  for (const r of rusak) console.log('  - ' + r)
}

main()

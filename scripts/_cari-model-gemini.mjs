/*
 * Mencari model Gemini mana yang masih bisa dipakai di 9router.
 *
 * KENAPA PERLU DIPILIH, BUKAN DITEBAK: `gemini-3-flash-preview` sudah dibalas
 * 429 ("You exceeded your current quota"), tetapi 9router menyediakan beberapa
 * varian Gemini lain yang kuotanya terpisah. Menebak satu per satu berarti
 * menyalakan ulang daemon (±90 detik) untuk setiap percobaan.
 *
 * Skrip ini memanggil /v1/chat/completions LANGSUNG untuk beberapa model, lalu
 * melaporkan mana yang menjawab. Yang menang dipakai sebagai
 * HINDSIGHT_API_LLM_MODEL.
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
  'gemini/gemini-3.7-flash',
  'gemini/gemini-3.8-flash',
  'gemini/gemini-3.1-pro-preview',
  'gemini/gemini-4-hydrogen',
  'gemini/gemini-4-argon',
  'gemini/gemma-4-31b-it',
]

async function coba(model, k) {
  const mulai = Date.now()
  try {
    const r = await fetch('http://127.0.0.1:20128/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${k}`,
        // `stream: false` saja tidak cukup — 9router tetap bisa mengirim SSE.
        // Minta tegas supaya balasannya JSON utuh.
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'balas satu kata: ok' }],
        max_tokens: 8,
        stream: false,
      }),
      signal: AbortSignal.timeout(45000),
    })
    const ms = Date.now() - mulai
    const teksMentah = await r.text()

    if (!r.ok) {
      return { model, ok: false, ms, teks: `${r.status} ${teksMentah.slice(0, 140).replace(/\s+/g, ' ')}` }
    }

    /*
      MENERIMA DUA BENTUK BALASAN.

      9router kadang membalas JSON biasa, kadang SSE (`data: {...}` per baris)
      meski `stream: false` diminta. Versi pertama skrip ini memakai `r.json()`
      saja, sehingga balasan SSE dihitung sebagai GAGAL — padahal modelnya
      sehat. Model yang sebenarnya hidup jadi terlihat mati.
    */
    if (teksMentah.trim().startsWith('data:')) {
      const baris = teksMentah
        .split('\n')
        .map((b) => b.trim())
        .filter((b) => b.startsWith('data:'))
        .map((b) => b.slice(5).trim())
        .filter((b) => b && b !== '[DONE]')
      let isi = ''
      for (const b of baris) {
        try {
          const j = JSON.parse(b)
          isi += j?.choices?.[0]?.delta?.content ?? j?.choices?.[0]?.message?.content ?? ''
        } catch {
          /* potongan yang tidak bisa diurai dilewati */
        }
      }
      return { model, ok: true, ms, teks: (isi || '(SSE kosong)').slice(0, 40) }
    }

    const j = JSON.parse(teksMentah)
    const teks = j?.choices?.[0]?.message?.content ?? ''
    return { model, ok: true, ms, teks: String(teks).slice(0, 40) }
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

  /*
    DIJALANKAN BERURUTAN, bukan bersamaan: kalau satu model lambat, percobaan
    paralel hanya membuat semua ikut menunggu.
  */
  const hidup = []
  for (const m of KANDIDAT) {
    const h = await coba(m, k)
    console.log(`${h.ok ? 'HIDUP ' : 'mati  '} ${h.model} (${h.ms}ms) ${h.teks}`)
    if (h.ok) hidup.push(h.model)
  }

  console.log(`\nMODEL_HIDUP ${hidup.length}`)
  for (const m of hidup) console.log('  ' + m)
}

main()

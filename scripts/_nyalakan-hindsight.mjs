/*
 * Menyalakan daemon Hindsight dengan LLM yang benar-benar tersedia.
 *
 * ==================================================================
 * KENAPA SKRIP INI ADA
 * ==================================================================
 *
 * `daemon-start.js` diam saja (exit 0, tanpa pesan) ketika `detectLlm()` gagal.
 * Penyebabnya ada di dist/index.js:
 *
 *     if (!detectLlm()) {
 *       log.warn(harness, "daemon mode needs an LLM for fact extraction — set
 *                OPENAI_API_KEY … or HINDSIGHT_API_LLM_PROVIDER, …")
 *       return false
 *     }
 *
 * Peringatannya ditulis lewat logger yang, dalam mode diam, TIDAK muncul di
 * terminal. Akibatnya gejalanya menipu: perintah "berhasil" (exit 0) tetapi
 * port 9077 tidak pernah dibuka, dan setiap alat hindsight_* menjawab
 * ECONNREFUSED.
 *
 * Mesin ini punya 9router di 127.0.0.1:20128 (OpenAI-compatible), jadi
 * `HINDSIGHT_API_LLM_PROVIDER` diarahkan ke sana, bukan memakai API key bayar.
 *
 * PAKAI: node scripts/_nyalakan-hindsight.mjs
 */
import { spawn } from 'node:child_process'
import net from 'node:net'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const Database = require('C:/Users/angga/AppData/Roaming/9router/runtime/node_modules/better-sqlite3')

const AKAR = 'C:\\Users\\angga\\.hindsight\\coding-agents'
const PORT = 9077
const LLM_BASE = 'http://127.0.0.1:20128/v1'
/**
 * Model yang tersedia di 9router; dipakai untuk ekstraksi fakta.
 *
 * RIWAYAT, supaya tidak mencoba yang sudah gagal:
 *   - `tokenharbor/deepseek-v4.1-flash:free` → 429 kuota 7-harian habis
 *   - `oc/deepseek-v4.1-flash-free`          → 502 "wreq-js unavailable"
 *   - `gemini/gemini-3-flash-preview`        → 429 kuota Gemini habis
 *   - `gemini/gemini-3.1-pro-preview`        → 429
 *   - `gemini/gemini-4-argon`                → 429
 *   - `gemini/gemini-3.7-flash`, `3.8-flash`, `gemma-4-31b-it` → timeout 45 dtk
 *
 * TERBUKTI HIDUP (diuji lewat scripts/_cari-model-gemini.mjs):
 *   gemini/gemini-3.5-flash-lite          ← dipakai, tercepat
 *   gemini/gemini-3.1-flash-lite-preview
 *   gemini/gemini-3.6-flash
 *   gemini/gemini-4-hydrogen
 *
 * Daftar model yang hidup: `node scripts/_cari-model-gemini.mjs`.
 * Ganti lewat env `HINDSIGHT_LLM_MODEL` tanpa menyunting berkas ini.
 */
const MODEL = process.env.HINDSIGHT_LLM_MODEL || 'gemini/gemini-3.5-flash-lite'

/**
 * KUNCI 9ROUTER DIAMBIL DARI DATABASENYA, BUKAN DIKARANG.
 *
 * Percobaan pertama memakai kunci palsu ('lokal'). 9router menjawab
 * `401 Unauthorized`, dan akibatnya berantai: Hindsight tidak bisa
 * mengekstrak fakta → daemon tidak pernah membuka port 9077 → setiap alat
 * hindsight_* menjawab ECONNREFUSED.
 *
 * 9router membuat kuncinya sendiri (`sk-…`) dan menyimpannya di tabel
 * `apiKeys`. Kita hanya MEMBACA yang aktif pertama.
 */
function kunci9router() {
  if (process.env.HINDSIGHT_API_LLM_API_KEY) return process.env.HINDSIGHT_API_LLM_API_KEY
  try {
    const db = new Database('C:/Users/angga/AppData/Roaming/9router/db/data.sqlite', {
      readonly: true,
    })
    const baris = db
      .prepare('SELECT key FROM apiKeys WHERE isActive = 1 ORDER BY createdAt LIMIT 1')
      .get()
    db.close()
    return baris?.key
  } catch (e) {
    console.log('gagal membaca kunci 9router:', e.message)
    return undefined
  }
}

function cekPort(port) {
  return new Promise((selesai) => {
    const soket = net.connect({ port, host: '127.0.0.1' })
    soket.setTimeout(1500)
    soket.once('connect', () => {
      soket.destroy()
      selesai(true)
    })
    soket.once('timeout', () => {
      soket.destroy()
      selesai(false)
    })
    soket.once('error', () => selesai(false))
  })
}

async function main() {
  if (await cekPort(PORT)) {
    console.log(`port ${PORT} sudah HIDUP — tidak perlu menyalakan apa pun.`)
    return
  }

  /*
    `HINDSIGHT_API_LLM_PROVIDER` membuat `detectLlm()` menerima tanpa memeriksa
    kunci. Kuncinya tetap WAJIB: 9router menolak permintaan tanpa kunci sah.
  */
  const kunci = kunci9router()
  if (!kunci) {
    console.log('GAGAL: tidak menemukan kunci 9router yang aktif di data.sqlite')
    process.exitCode = 1
    return
  }

  const env = {
    ...process.env,
    HINDSIGHT_API_LLM_PROVIDER: 'openai',
    HINDSIGHT_API_LLM_BASE_URL: LLM_BASE,
    HINDSIGHT_API_LLM_MODEL: MODEL,
    HINDSIGHT_API_LLM_API_KEY: kunci,
  }

  console.log(`menjalankan daemon (LLM: ${MODEL} @ ${LLM_BASE}) ...`)
  const anak = spawn(process.execPath, ['dist/daemon-start.js'], {
    cwd: AKAR,
    env,
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  })
  anak.unref()

  /*
    Daemon perlu memuat model embedding lokal dan menjalankan migrasi database
    tertanam (pg0) pada start pertama — di mesin ini bisa lebih dari semenit.
  */
  for (let i = 1; i <= 90; i += 1) {
    await new Promise((r) => setTimeout(r, 2000))
    if (await cekPort(PORT)) {
      console.log(`port ${PORT} HIDUP setelah ${i * 2} detik`)
      return
    }
  }
  console.log(`port ${PORT} TETAP MATI setelah 180 detik`)
  process.exitCode = 1
}

main()

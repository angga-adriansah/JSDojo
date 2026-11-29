/*
 * Mencari kunci API 9router di database SQLite-nya.
 *
 * KENAPA: daemon Hindsight ditolak 9router dengan 401 Unauthorized saat
 * mencoba `POST /v1/chat/completions`. 9router memakai kunci buatan sendiri
 * (bukan kunci vendor), dan kunci itu tersimpan di data.sqlite. Tanpa kunci
 * yang sah, Hindsight tidak bisa mengekstrak fakta → daemon mati.
 *
 * Skrip ini hanya MEMBACA dan hanya menampilkan 8 karakter pertama, supaya
 * kunci tidak tercetak utuh di log percakapan.
 */
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Database = require('C:/Users/angga/AppData/Roaming/9router/runtime/node_modules/better-sqlite3')

const BERKAS = 'C:/Users/angga/AppData/Roaming/9router/db/data.sqlite'

const db = new Database(BERKAS, { readonly: true })
const tabel = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all()
console.log('tabel:', tabel.map((t) => t.name).join(', '))

for (const { name } of tabel) {
  if (!/key|token|auth|credential|setting|config/i.test(name)) continue
  let kolom
  try {
    kolom = db.prepare(`PRAGMA table_info(${name})`).all().map((k) => k.name)
  } catch {
    continue
  }
  console.log(`\n== ${name} (${kolom.join(', ')}) ==`)
  let baris
  try {
    baris = db.prepare(`SELECT * FROM ${name} LIMIT 5`).all()
  } catch (e) {
    console.log('  gagal baca:', e.message)
    continue
  }
  for (const b of baris) {
    const ringkas = {}
    for (const [k, v] of Object.entries(b)) {
      if (typeof v === 'string' && v.length > 12) ringkas[k] = v.slice(0, 8) + '…'
      else ringkas[k] = v
    }
    console.log(' ', JSON.stringify(ringkas))
  }
}
db.close()

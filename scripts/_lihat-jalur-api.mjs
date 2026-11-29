/*
 * Menampilkan jalur API Hindsight yang berkaitan dengan dokumen dan memori.
 *
 * KENAPA: dua percobaan sebelumnya menebak nama jalur (`/memories/list`,
 * `POST /documents`, `POST /memories/search`) dan semuanya dibalas 405/Method
 * Not Allowed. Menebak terus hanya membuang waktu; jalur yang benar bisa dibaca
 * langsung dari /openapi.json.
 */

const DASAR = 'http://127.0.0.1:9077'

async function main() {
  const r = await fetch(`${DASAR}/openapi.json`, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) {
    console.log(`openapi: ${r.status}`)
    return
  }
  const j = await r.json()
  const jalur = Object.keys(j.paths || {})

  console.log(`total jalur: ${jalur.length}\n`)
  for (const p of jalur) {
    if (!/memor|document|ingest|retain/i.test(p)) continue
    const metode = Object.keys(j.paths[p]).filter((m) => typeof j.paths[p][m] === 'object')
    console.log(`${metode.join(',').toUpperCase().padEnd(12)} ${p}`)
  }
}

main().catch((e) => console.log('gagal: ' + e.message))

import { describe, expect, it } from 'vitest'
import { JSDOM } from 'jsdom'
import { jalankanDomDiNode } from '../src/lib/panggung-node'

/*
 * ==================================================================
 * PAGAR: GLOBAL NODE TIDAK BOLEH TERJANGKAU DARI KODE PEMAIN
 * ==================================================================
 *
 * CACAT KEAMANAN YANG DICEGAH (terukur di scripts/_selidik-fetch-jsdom.ts dan
 * scripts/_selidik-fetch-parah.ts)
 *
 * `jalankanDomDiNode` menjalankan kode pemain lewat `new Function`, yang tidak
 * punya kotak sendiri — ia melihat global proses Node. Sebelum diperbaiki,
 * kode pemain bisa:
 *
 *     typeof fetch           -> function   fetch("http://127.0.0.1:1/x")
 *                                          menjawab "fetch failed", artinya
 *                                          permintaan BENAR-BENAR dikirim (SSRF)
 *     typeof process.exit    -> function   satu baris mematikan server
 *     typeof process.env     -> object     TERUKUR 82 kunci: kredensial deploy
 *     typeof process.binding -> function   bisa menembus ke native
 *
 * Kode pemain datang dari kolom editor dan aplikasi ini akan di-deploy, jadi
 * ini bukan risiko teoretis.
 *
 * KENAPA TES INI PENTING, BUKAN CUKUP KOMENTAR
 *   Kebocoran ini tidak menimbulkan galat dan tidak menggagalkan satu pun tes
 *   lama — ia hanya membuka kemampuan yang tidak seharusnya ada. Tanpa tes,
 *   tambalan bisa terhapus saat jalur ini diubah dan tidak ada yang tahu.
 */

const HTML = '<p id="pesan">kosong</p>'

/** Menjalankan kode pemain, lalu mengembalikan teks `#pesan`. */
async function teksDari(kode: string): Promise<string> {
  const h = await jalankanDomDiNode(kode, HTML, [], 0)
  const d = new JSDOM(`<!DOCTYPE html><html><body>${h.html}</body></html>`)
  return (d.window.document.querySelector('#pesan')?.textContent ?? '').trim()
}

describe('panggung-node — global Node tertutup', () => {
  it('`process` tidak terjangkau', async () => {
    expect(await teksDari(`document.querySelector("#pesan").textContent = typeof process`)).toBe(
      'undefined',
    )
  })

  it('`process.env` TIDAK bisa dibaca (rahasia deploy)', async () => {
    const hasil = await teksDari(
      `try { document.querySelector("#pesan").textContent = "ADA_" + Object.keys(process.env).length } catch (e) { document.querySelector("#pesan").textContent = "tertutup" }`,
    )
    expect(hasil).toBe('tertutup')
  })

  it('`fetch` sunngguhan tidak bisa dipanggil — tidak ada permintaan keluar', async () => {
    const hasil = await teksDari(
      `try { await fetch("http://127.0.0.1:1/x"); document.querySelector("#pesan").textContent = "TERHUBUNG" } catch (e) { document.querySelector("#pesan").textContent = "ditolak: " + e.message }`,
    )
    /*
      Pesannya harus "tidak ada fetch", BUKAN "fetch failed".

      "fetch failed" berarti permintaan benar-benar dikirim — itu yang terjadi
      sebelum diperbaiki. Membedakan keduanya penting: keduanya sama-sama galat,
      tetapi hanya yang kedua berarti jaringan sudah tersentuh.
    */
    expect(hasil).not.toContain('fetch failed')
    expect(hasil).not.toContain('TERHUBUNG')
  })

  it('`require`, `globalThis`, `Buffer` tertutup', async () => {
    const hasil = await teksDari(
      `document.querySelector("#pesan").textContent = [typeof require, typeof globalThis, typeof Buffer].join(",")`,
    )
    expect(hasil).toBe('undefined,undefined,undefined')
  })

  it('`setTimeout` dan `document` TETAP tersedia — penutupan tidak merusak soal', async () => {
    const hasil = await teksDari(
      `document.querySelector("#pesan").textContent = typeof document + "," + typeof setTimeout`,
    )
    expect(hasil).toBe('object,function')
  })

  it('`fetch` TIRUAN dari soal tetap bisa dipasang (dibutuhkan M7)', async () => {
    const h = await jalankanDomDiNode(
      `let r = await fetch("/api/x"); let d = await r.json(); document.querySelector("#pesan").textContent = d.nama`,
      HTML,
      [],
      0,
      {
        fetch: async () => ({
          ok: true,
          status: 200,
          json: async () => ({ nama: 'Kenari' }),
        }),
      },
    )
    const d = new JSDOM(`<!DOCTYPE html><html><body>${h.html}</body></html>`)
    expect(d.window.document.querySelector('#pesan')?.textContent).toBe('Kenari')
  })
})

/*
 * SEBERAPA PARAH KEBOCORAN `fetch` DI JALUR JSDOM?
 *
 * ==================================================================
 * YANG SUDAH TERUKUR (scripts/_selidik-fetch-jsdom.ts)
 * ==================================================================
 *
 * Kode pemain yang berjalan di jalur pemeriksa `dom` melihat:
 *
 *     fetch=function  require=undefined  process=object
 *
 * Padahal `jalankan-uji.ts:330` menyatakan "Tidak ada require, process, fetch,
 * fs". Jalur `vm` memang bersih (terukur), tetapi jalur jsdom memakai `new
 * Function` di dalam proses Node — jadi ia melihat global Node.
 *
 * ==================================================================
 * YANG HARUS DIJAWAB SEBELUM MENAMBAL
 * ==================================================================
 *
 * Menambal tanpa ukur bisa salah dua arah: menutup yang tidak berbahaya
 * (membuat soal sah gagal) atau membiarkan yang berbahaya. Jadi diukur:
 *
 *   1. Apakah `fetch` itu benar-benar bisa MENGHUBUNGI jaringan? (SSRF)
 *   2. Apakah `process` membuka hal berbahaya — `process.exit`,
 *      `process.env`, `process.binding`?
 *   3. Apakah `require` benar-benar tertutup?
 *   4. Apakah menimpa nama itu sebagai parameter `new Function` CUKUP?
 *
 * Nomor 4 menentukan bentuk tambalannya: kalau parameter `new Function` bisa
 * membayangi global Node, tambalannya cukup satu baris dan tidak menyentuh
 * apa pun yang lain.
 *
 * PAKAI: npx tsx scripts/_selidik-fetch-parah.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { JSDOM } from 'jsdom'

const HTML = '<p id="pesan">kosong</p>'

async function baca(nama: string, kode: string, suntikan?: Record<string, unknown>) {
  const h = await jalankanDomDiNode(kode, HTML, [], 0, suntikan)
  const d = new JSDOM(`<!DOCTYPE html><html><body>${h.html}</body></html>`)
  const teks = (d.window.document.querySelector('#pesan')?.textContent ?? '').trim()
  const galat = h.galat ? ` | galat: ${h.galat.slice(0, 70)}` : ''
  console.log(`  ${nama.padEnd(40)} ${teks.slice(0, 70)}${galat}`)
}

async function main() {
  console.log('== 1. apakah `fetch` membuka hal berbahaya? ==')
  await baca(
    'typeof process.exit / env / binding',
    `document.querySelector("#pesan").textContent = [
  typeof process.exit,
  typeof process.env,
  typeof process.binding,
  typeof process.mainModule,
].join(",")
`,
  )
  await baca(
    'process.env ada? (nama kunci saja)',
    `document.querySelector("#pesan").textContent = Object.keys(process.env).length > 0 ? "ADA_" + Object.keys(process.env).length : "kosong"
`,
  )
  await baca(
    'require benar-benar tertutup?',
    `try { document.querySelector("#pesan").textContent = "require=" + typeof require } catch (e) { document.querySelector("#pesan").textContent = "require MELEMPAR" }
`,
  )
  await baca(
    'globalThis === proses Node?',
    `document.querySelector("#pesan").textContent = (typeof globalThis.process === "object" && typeof globalThis.Buffer === "function") ? "NODE_TERJANGKAU" : "tertutup"
`,
  )

  console.log('')
  console.log('== 2. apakah `fetch` sungguhan bisa MENGHUBUNGI jaringan? ==')
  /*
    TIDAK benar-benar menghubungi internet: URL-nya sengaja tidak valid, jadi
    yang diukur adalah APAKAH fetch mencoba menyelesaikan URL (tanda bahwa ia
    fetch sungguhan) atau langsung menolak karena tidak ada.
  */
  await baca(
    'fetch("http://127.0.0.1:1/x") -> galat apa?',
    `try {
  await fetch("http://127.0.0.1:1/x")
  document.querySelector("#pesan").textContent = "BERHASIL (buruk)"
} catch (e) {
  document.querySelector("#pesan").textContent = "menolak: " + e.message
}
`,
  )

  console.log('')
  console.log('== 3. apakah menimpa lewat parameter `new Function` CUKUP? ==')
  const penutup = {
    fetch: () => {
      throw new Error('fetch tidak tersedia di soal ini')
    },
    process: undefined,
    require: undefined,
  }
  await baca(
    'typeof fetch setelah ditimpa',
    `document.querySelector("#pesan").textContent = "fetch=" + typeof fetch + ",process=" + typeof process
`,
    penutup,
  )
  await baca(
    'fetch setelah ditimpa -> melempar?',
    `try { await fetch("http://127.0.0.1:1/x"); document.querySelector("#pesan").textContent = "BERHASIL (buruk)" } catch (e) { document.querySelector("#pesan").textContent = "ditolak: " + e.message }
`,
    penutup,
  )

  console.log('')
  console.log('SELESAI_FETCH_PARAH')
}

main()

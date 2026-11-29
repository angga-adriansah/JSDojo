/*
 * MENUNJUKKAN MENGAPA SETIAP `salahUmum` YANG LOLOS ITU LOLOS.
 *
 * ==================================================================
 * MENGAPA PERLU
 * ==================================================================
 *
 * `_cek-modul.ts` hanya bilang "salahUmum[i] DITERIMA sebagai benar". Itu tidak
 * cukup untuk memperbaikinya tanpa menebak, dan menebak sudah dua kali salah:
 *
 *   - L13 `salahUmum[0]`: saya sangka `await setTimeout` tidak menunggu timer.
 *     Ternyata mesinnya benar; yang salah pilihan `salahUmum`-nya (soal memang
 *     menyediakan 100 ms, jadi timernya berjalan).
 *   - L13 `salahUmum[1]`: kode salah itu BENAR-BENAR mengisi `#pesan` seperti
 *     yang diminta. Jadi pemeriksaannya memang lolos, dan masalahnya ada di
 *     pemeriksa yang tidak bisa membedakan "dijadwalkan" dari "langsung".
 *
 * Untuk setiap `salahUmum` yang lolos, skrip ini mencetak:
 *   - pemeriksanya (apa yang dituntut)
 *   - teks akhir tiap selektor yang disebut di pemeriksa
 *   - galat, bila ada
 *   - apakah `salahUmum` itu MEMANG mengisi nilai yang diminta
 *
 * PAKAI: npx tsx scripts/_diagnosa-salah-m6.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'
import { cariModul } from '../content/index'
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { JSDOM } from 'jsdom'

/** Semua selektor `#id` yang disebut pemeriksa (termasuk yang bersarang). */
function selektorDiperiksa(pemeriksa: unknown): string[] {
  const hasil: string[] = []
  const jelajah = (v: unknown) => {
    if (v === null || typeof v !== 'object') return
    if (Array.isArray(v)) {
      v.forEach(jelajah)
      return
    }
    for (const [k, isi] of Object.entries(v as Record<string, unknown>)) {
      if (k === 'selektor' && typeof isi === 'string') hasil.push(isi)
      else jelajah(isi)
    }
  }
  jelajah(pemeriksa)
  return [...new Set(hasil)]
}

async function main() {
  const modul = cariModul(process.argv[2] ?? 'M6')!
  let total = 0

  for (const level of modul.level) {
    for (let i = 0; i < level.salahUmum.length; i += 1) {
      const kode = level.salahUmum[i]
      const h = await jalankanPemeriksa(
        level.pemeriksa,
        kode,
        undefined,
        level.panggung ?? null,
      )
      if (!h.lulus) continue
      total += 1

      console.log(`\n=== L${level.nomor} salahUmum[${i}] LOLOS ===`)
      console.log(`pemeriksa: ${JSON.stringify(level.pemeriksa)}`)
      console.log(`kode     : ${kode.replace(/\n/g, ' | ').slice(0, 200)}`)

      const panggung = level.panggung as
        | { html: string; picu?: { selektor: string; jenis: string }[]; tunggu?: number }
        | undefined
      if (panggung?.html) {
        const dom = await jalankanDomDiNode(
          kode,
          panggung.html,
          panggung.picu ?? [],
          panggung.tunggu ?? 0,
        )
        const d = new JSDOM(`<!DOCTYPE html><html><body>${dom.html}</body></html>`)
        for (const sel of selektorDiperiksa(level.pemeriksa)) {
          const el = d.window.document.querySelector(sel)
          const isi = el ? (el.textContent ?? '').trim() : '(ELEMEN TIDAK ADA)'
          console.log(`   ${sel} = "${isi.slice(0, 70)}"`)
        }
        if (dom.galat) console.log(`   galat = ${dom.galat.slice(0, 100)}`)
      }
    }
  }

  console.log('')
  console.log(`total_lolos ${total}`)
  console.log('SELESAI_DIAGNOSA')
}

main()

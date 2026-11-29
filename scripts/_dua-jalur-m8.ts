/*
 * M8 DI DUA JALUR — SHIM PERAMBAN vs JSDOM NODE.
 *
 * KENAPA WAJIB ADA SKRIP SENDIRI:
 * `tests/dua-jalur-dom.test.ts` hanya menguji potongan kode kecil pada satu
 * halaman tetap. Ia TIDAK membuktikan bahwa ke-25 level M8 — dengan halaman,
 * `picu`, dan pemeriksa masing-masing — memberi hasil yang sama di jalur
 * pemain (shim DOM di Web Worker) dan jalur tes (jsdom).
 *
 * Kalau keduanya menyimpang, seluruh tes M8 bisa hijau sementara pemain melihat
 * halaman yang berbeda. Itu persis yang dilarang proyek ini.
 *
 * Yang diukur untuk setiap level:
 *   1. solusi acuan di jalur SHIM  -> HTML hasil
 *   2. solusi acuan di jalur NODE  -> HTML hasil
 *   3. kedua HTML harus SAMA
 *   4. pemeriksa dijalankan pada HTML jalur SHIM -> harus LULUS
 *
 * Nomor 4 penting: kalau pemeriksa hanya lulus pada HTML jsdom, level itu
 * mustahil diselesaikan pemain sungguhan.
 *
 * PAKAI: npx tsx scripts/_dua-jalur-m8.ts
 */
import { M8 } from '../content/m8-ujian-mid'
import { SKRIP_SHIM_DOM } from '../src/lib/sandbox/shim-dom'
import { jalankanDomDiNode } from '../src/lib/panggung-node'
import { periksaDom, type HarapanDom } from '../src/lib/periksa-dom'

type DokumenShim = {
  __htmlHasil: () => string
  __picu: (p: { selektor: string; jenis: string }[]) => void
}

// eslint-disable-next-line @typescript-eslint/no-implied-eval
const buatDokumenShim = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)() as (
  html: string,
) => DokumenShim

async function lewatShim(
  kode: string,
  html: string,
  picu: { selektor: string; jenis: string }[],
): Promise<string> {
  const dokumen = buatDokumenShim(html)
  const consolePalsu = { log: () => {}, error: () => {}, warn: () => {}, info: () => {} }
  const fn = new Function('console', 'document', `return (async function () {\n${kode}\n})()`)
  await fn(consolePalsu, dokumen)
  if (picu.length > 0) dokumen.__picu(picu)
  return dokumen.__htmlHasil()
}

/** Anggota `dom` saja — anggota `nilai` tidak ada hubungannya dengan DOM. */
function anggotaDom(p: unknown): { selektor: string; harapan: HarapanDom }[] {
  const apa = p as { tipe?: string; selektor?: string; harapan?: HarapanDom; semua?: unknown[] }
  if (apa.tipe === 'dom') return [{ selektor: apa.selektor!, harapan: apa.harapan! }]
  if (apa.tipe === 'banyak') {
    return (apa.semua ?? []).flatMap((s) => anggotaDom(s))
  }
  return []
}

async function main() {
  let beda = 0
  let tolakShim = 0

  for (const level of M8.level) {
    const panggung = level.panggung
    if (!panggung) {
      console.log(`  M8-${level.nomor}  (tanpa panggung — dilewati)`)
      continue
    }
    const picu = (panggung.picu ?? []) as { selektor: string; jenis: string }[]

    const htmlNode = await jalankanDomDiNode(level.solusiAcuan, panggung.html, picu)
    if (htmlNode.galat) {
      console.log(`  M8-${level.nomor}  NODE GALAT: ${htmlNode.galat}`)
      tolakShim += 1
      continue
    }

    let htmlShim: string
    try {
      htmlShim = await lewatShim(level.solusiAcuan, panggung.html, picu)
    } catch (e) {
      console.log(`  M8-${level.nomor}  SHIM GALAT: ${String(e)}`)
      tolakShim += 1
      continue
    }

    /*
      PEMBANDINGAN HARUS MENGABAIKAN SPASI PUTIH DI LUAR TEKS.

      Shim (peramban) menghasilkan HTML tanpa keindahan; jsdom mempertahankan
      baris baru dan indentasi dari halaman asal. Keduanya benar — yang penting
      STRUKTUR dan TEKS-nya sama. Karena itu spasi dirapatkan, lalu spasi di
      sekitar tanda `>` dan `<` dibuang. Tanpa ini, 13 level dilaporkan
      "berbeda" hanya karena format, dan laporan yang penuh kebisingan membuat
      penyimpangan sungguhan tidak terlihat.
    */
    const rapat = (h: string) =>
      h
        .replace(/>\s+</g, '><')
        .replace(/\s+/g, ' ')
        .trim()
    const sama = rapat(htmlShim) === rapat(htmlNode.html)
    if (!sama) {
      beda += 1
      console.log(`  M8-${level.nomor}  HTML BERBEDA`)
      console.log(`         shim: ${htmlShim.slice(0, 130)}`)
      console.log(`         node: ${htmlNode.html.slice(0, 130)}`)
    }

    // Pemeriksa dijalankan pada HTML jalur SHIM — inilah jalur pemain.
    for (const a of anggotaDom(level.pemeriksa)) {
      const h = await periksaDom(a.selektor, a.harapan, htmlShim)
      if (!h.lulus) {
        tolakShim += 1
        console.log(`  M8-${level.nomor}  PEMERIKSA MENOLAK JALUR SHIM (${a.selektor}): ${h.pesan ?? ''}`)
      }
    }

    if (sama) console.log(`  M8-${level.nomor}  sepakat`)
  }

  console.log('')
  console.log(`html berbeda: ${beda}`)
  console.log(`pemeriksa menolak jalur shim: ${tolakShim}`)
  console.log(beda === 0 && tolakShim === 0 ? 'DUA_JALUR_SEPAKAT' : 'ADA_YANG_MENYIMPANG')
}

main()

/*
 * PAGAR: `jsdom` TIDAK BOLEH SAMPAI KE BUNDEL PERAMBAN.
 *
 * ==================================================================
 * KENAPA TES INI ADA
 * ==================================================================
 *
 * `jsdom` adalah paket Node. Ia menarik `fs`, `net`, `tls`, dan
 * `child_process`. Kalau jejaknya sampai ke bundel PERAMBAN, `npm run build`
 * GAGAL TOTAL dan SELURUH aplikasi tidak bisa di-deploy. Itu sudah terjadi:
 *
 *     Error: Turbopack build failed with 9 errors:
 *     Module not found: Can't resolve 'child_process' / 'fs' / 'net' / 'tls'
 *     Import traces:
 *       #2 [Client Component Browser]:
 *         ./node_modules/jsdom/lib/api.js
 *         -> ./src/lib/panggung-node.ts
 *         -> ./src/lib/jalankan-uji.ts -> ./src/lib/periksa.ts
 *         -> ./src/components/HalamanLevel.tsx
 *
 * CACAT INI TIDAK TERLIHAT OLEH `tsc` MAUPUN `vitest`, karena keduanya
 * berjalan di NODE, tempat `fs`/`net`/`tls` memang ada. Satu-satunya cara
 * menangkapnya cepat adalah menjalankan `npm run build` — lambat, dan mudah
 * dilupakan sebelum commit.
 *
 * Tes ini menjaga HAL YANG MEMBUAT BUILD HIJAU, dalam milidetik:
 *
 *   1. `next.config.ts` men-*alias* `jsdom` ke modul kosong untuk kondisi
 *      `browser` (cara yang dianjurkan dokumentasi Next.js 16).
 *   2. Berkas modul kosong itu ada dan tidak mengimpor apa pun.
 *   3. Tidak ada berkas di `src/components/` yang mengimpor jsdom langsung —
 *      itu akan lolos dari alias dan kembali merusak build.
 *
 * Yang DIPERIKSA adalah konfigurasi, bukan hasil build. Ia tidak menggantikan
 * `npm run build` sebelum deploy; ia mencegah cacat yang sama dikembalikan
 * tanpa sadar.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const AKAR = process.cwd()

function baca(relatif: string): string {
  return readFileSync(join(AKAR, relatif), 'utf8')
}

describe('pagar jsdom di bundel peramban', () => {
  it('next.config.ts men-alias jsdom ke modul kosong untuk browser', () => {
    const konfig = baca('next.config.ts')

    /*
      Bentuk yang WAJIB ada, sesuai dokumentasi Next.js 16:

          turbopack: {
            resolveAlias: {
              jsdom: { browser: './src/lib/modul-kosong.ts' },
            },
          },

      Diperiksa sebagai teks yang dinormalkan spasinya, karena begitulah
      konfigurasi ini memang ditulis — mencocokkan objek hasil impor akan
      menjalankan berkas konfigurasi Next di dalam tes, yang tidak perlu.
    */
    const rapat = konfig.replace(/\s+/g, ' ')

    expect(rapat).toContain('turbopack:')
    expect(rapat).toContain('resolveAlias:')
    // `jsdom` harus muncul sebagai KUNCI di dalam resolveAlias, dengan kondisi browser.
    expect(rapat).toMatch(/jsdom:\s*\{\s*browser:\s*'\.\/src\/lib\/modul-kosong\.ts'\s*\}/)
  })

  it('modul kosong penggantinya ada dan tidak mengimpor apa pun', () => {
    const jalur = 'src/lib/modul-kosong.ts'
    expect(existsSync(join(AKAR, jalur)), `${jalur} harus ada`).toBe(true)

    const isi = baca(jalur)
    /*
      Kalau modul "kosong" ini mengimpor sesuatu, ia bukan kosong lagi dan bisa
      menyeret paket Node kembali ke bundel peramban — persis cacat yang
      dicegah. Komentar boleh menyebut nama paket, jadi yang diperiksa adalah
      bentuk IMPOR, bukan kata "jsdom".
    */
    expect(isi).not.toMatch(/^\s*import\s/m)
    expect(isi).not.toMatch(/\brequire\s*\(/)
    expect(isi).not.toMatch(/^\s*export\s+\{[^}]*\}\s+from\s/m)
  })

  it('jsdom tetap dinyatakan sebagai paket eksternal server', () => {
    /*
      Sisi sebaliknya juga harus benar: di SERVER, jsdom tetap harus dipakai
      sungguhan. `serverExternalPackages` membuatnya tidak di-bundle sehingga
      dimuat apa adanya saat berjalan — dan `panggung-node.ts` membutuhkannya
      untuk menjalankan kode pemain di gate konten.
    */
    const konfig = baca('next.config.ts').replace(/\s+/g, ' ')
    expect(konfig).toMatch(/serverExternalPackages:\s*\[[^\]]*'jsdom'/)
  })

  it('tidak ada komponen klien yang mengimpor jsdom langsung', () => {
    /*
      Alias `browser` menangkap impor `jsdom`, tetapi impor LANGSUNG dari
      komponen klien adalah tanda masalah yang lebih besar: kode peramban tidak
      boleh butuh jsdom sama sekali. Diperiksa supaya pesannya menunjuk berkas
      yang salah, bukan hanya "build merah".
    */
    const folder = join(AKAR, 'src/components')
    const tersangka: string[] = []

    for (const nama of readdirSync(folder)) {
      if (!/\.(ts|tsx)$/.test(nama)) continue
      const isi = readFileSync(join(folder, nama), 'utf8')
      // Impor sungguhan, bukan penyebutan di komentar.
      if (/from\s+['"]jsdom['"]/.test(isi) || /require\(\s*['"]jsdom['"]\s*\)/.test(isi)) {
        tersangka.push(nama)
      }
    }

    expect(tersangka, `komponen ini mengimpor jsdom: ${tersangka.join(', ')}`).toEqual([])
  })
})

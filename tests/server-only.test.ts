/**
 * PAGAR: modul berkredensial TIDAK BOLEH masuk bundel peramban.
 *
 * =====================================================================
 * CELAH YANG DITUTUP TES INI
 * =====================================================================
 *
 * `src/lib/prisma.ts` dan `src/lib/auth.ts` memegang `DATABASE_URL`,
 * `AUTH_SECRET`, dan `AUTH_GOOGLE_SECRET`. Keduanya modul biasa — TIDAK
 * bertanda `'server-only'`.
 *
 * Selama ini aman karena tidak ada komponen klien yang mengimpornya
 * (dijaga `pagar-bundel-peramban.test.ts`, tapi pagar itu hanya menangkap
 * `jsdom`). Kalau suatu saat seseorang menambahkan satu baris impor yang
 * salah — misalnya karena ingin memakai `isDatabaseConfigured()` di
 * komponen — Next akan memasukkan modul itu ke bundel peramban, dan
 * `DATABASE_URL` terbaca siapa pun yang membuka DevTools.
 *
 * Bedanya dengan bug biasa: setelah ter-deploy, nilainya SUDAH pernah
 * dikirim ke peramban, dan itu tidak bisa ditarik kembali meski kodenya
 * diperbaiki detik berikutnya.
 *
 * `import 'server-only'` membuat Next MENOLAK build bila modul itu sampai
 * ke sisi klien. Itulah kuncinya: satu baris yang mengubah kebocoran
 * diam-diam menjadi build merah.
 *
 * TES INI MENJAGANYA DARI PENGHAPUSAN TAK SENGAJA. Tanpa tes, baris itu
 * bisa hilang saat refactor dan tidak ada yang tahu sampai terlambat.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const AKAR = path.resolve(import.meta.dirname, '..')

/** Berkas yang WAJIB berkunci `server-only`, beserta alasannya. */
const WAJIB_BERKUNCI: { berkas: string; rahasia: string }[] = [
  { berkas: 'src/lib/prisma.ts', rahasia: 'DATABASE_URL (kata sandi database)' },
  { berkas: 'src/lib/auth.ts', rahasia: 'AUTH_SECRET dan AUTH_GOOGLE_SECRET' },
]

/**
 * Berkas yang TIDAK BOLEH dikunci, walaupun terlihat "server".
 *
 * =====================================================================
 * `panggung-node.ts` — KESALAHAN YANG SUDAH TERJADI DAN TERUKUR
 * =====================================================================
 *
 * Audit T2 mula-mula menambahkan `import 'server-only'` di sini juga, dengan
 * alasan wajar: berkas itu memakai `jsdom`, paket Node. Hasilnya:
 *
 *     Error: 'server-only' cannot be imported from a Client Component module
 *     Import traces:
 *       ./src/lib/panggung-node.ts [Client Component Browser]
 *       ./src/lib/jalankan-uji.ts  [Client Component Browser]
 *       ./src/lib/periksa.ts       [Client Component Browser]
 *       ./src/components/HalamanLevel.tsx [Client Component Browser]
 *
 * `periksa.ts` MEMANG dipakai komponen klien. Ia mengimpor `jalankan-uji`
 * lewat `await import()` di cabang yang hanya dipakai tes pagar kualitas —
 * cabang yang tidak pernah dieksekusi di peramban — tetapi Turbopack tetap
 * menelusurinya. Jadi kunci di sini bukan "lebih aman": ia **menghentikan
 * build**, dan karenanya tidak bisa di-deploy sama sekali.
 *
 * Pagar yang benar untuk berkas itu adalah alias `jsdom` di `next.config.ts`.
 */
const HARUS_TETAP_TERBUKA = [
  'src/lib/akses.ts',
  'src/lib/nilai.ts',
  'src/lib/panggung-node.ts',
]

const baca = (relatif: string) => readFileSync(path.join(AKAR, relatif), 'utf8')

describe('pagar bundel peramban — kredensial tidak boleh ikut', () => {
  it('setiap modul berkredensial memakai import "server-only"', () => {
    const pelanggaran: string[] = []

    for (const { berkas, rahasia } of WAJIB_BERKUNCI) {
      const isi = baca(berkas)
      /*
       * Bentuk yang diterima: `import 'server-only'` atau
       * `import "server-only"`. Keduanya sama efeknya. Yang dicari adalah
       * BARIS IMPOR sungguhan, bukan penyebutan di dalam komentar — karena
       * dokumentasi di berkas itu sendiri menjelaskan aturan ini.
       */
      const adaImpor = /^\s*import\s+['"]server-only['"]/m.test(isi)
      if (!adaImpor) pelanggaran.push(`${berkas} (memegang ${rahasia})`)
    }

    expect(
      pelanggaran,
      'Modul ini memegang kredensial tetapi tidak berkunci `server-only`. ' +
        'Tanpa kunci, satu impor dari komponen klien membuat isinya ikut ke ' +
        'bundel peramban dan terbaca siapa pun lewat DevTools — dan itu tidak ' +
        'bisa ditarik kembali setelah ter-deploy:\n  ' +
        pelanggaran.join('\n  '),
    ).toEqual([])
  })

  it('modul yang memang dipakai peramban TIDAK diberi kunci', () => {
    /*
     * Pagar berlawanan arah. Tanpa tes ini, seseorang bisa "mengamankan"
     * semuanya dengan menambahkan `server-only` ke setiap modul — dan
     * seluruh aplikasi gagal build karena `levelTerbuka()` dipakai di
     * komponen klien.
     */
    const pelanggaran = HARUS_TETAP_TERBUKA.filter((berkas) =>
      /^\s*import\s+['"]server-only['"]/m.test(baca(berkas)),
    )

    expect(
      pelanggaran,
      `Modul ini dipakai komponen klien sehingga TIDAK boleh berkunci ` +
        `server-only: ${pelanggaran.join(', ')}`,
    ).toEqual([])
  })

  it('paket "server-only" tersedia sebagai dependensi', () => {
    /*
     * `import 'server-only'` dengan paket yang tidak terpasang akan gagal
     * saat build dengan pesan yang membingungkan ("Module not found"), bukan
     * dengan pesan keamanan. Diperiksa di sini supaya penyebabnya jelas.
     */
    const paket = JSON.parse(baca('package.json'))
    const ada =
      paket.dependencies?.['server-only'] ?? paket.devDependencies?.['server-only']
    expect(ada, 'paket "server-only" belum ada di package.json').toBeTruthy()
  })

  it('berkas "use server" adalah satu-satunya batas yang diterima', () => {
    /*
     * Pembuktian klaim di tes sebelumnya. Kalau tes itu melewati modul
     * `"use server"`, harus ada yang memastikan modul tersebut memang
     * bertanda `"use server"` — bukan sembarang berkas yang kebetulan
     * mengimpor kredensial.
     *
     * Berkas aksi TANPA tanda itu akan lolos ke bundel peramban bersama
     * seluruh isinya. Diperiksa di sini supaya pengecualian di atas tidak
     * berubah menjadi celah.
     */
    const dirAksi = path.join(AKAR, 'src', 'actions')
    const pelanggaran = readdirSync(dirAksi)
      .filter((f) => f.endsWith('.ts'))
      .filter((f) => !/^\s*['"]use server['"]/m.test(readFileSync(path.join(dirAksi, f), 'utf8')))

    expect(
      pelanggaran,
      `berkas di src/actions TANPA tanda "use server" akan ikut ke bundel ` +
        `peramban: ${pelanggaran.join(', ')}`,
    ).toEqual([])
  })

  it('setiap modul berkunci TIDAK dirujuk rantai komponen klien', () => {
    /*
     * =====================================================================
     * TES YANG ADA KARENA SATU BUILD GAGAL — DAN ITU MAHAL.
     * =====================================================================
     *
     * `import 'server-only'` di berkas yang dirujuk rantai komponen klien
     * BUKAN "lebih aman": ia MENGHENTIKAN `next build`, sehingga aplikasi
     * tidak bisa di-deploy sama sekali. Itu sudah terjadi di berkas ini
     * sendiri: `panggung-node.ts` dikunci, lalu build gagal dengan jejak
     *
     *     panggung-node.ts -> jalankan-uji.ts -> periksa.ts -> HalamanLevel.tsx
     *
     * Menemukannya lewat build memakan menit dan menghasilkan 8 galat
     * sekaligus. Tes ini menemukannya dalam hitungan milidetik, dengan
     * menyusuri sendiri jejak impor dari setiap komponen `"use client"`.
     *
     * Penyusuran mengikuti impor STATIS dan DINAMIS, karena Turbopack
     * menelusuri keduanya — itulah bagian yang paling mudah dilupakan.
     */
    const semuaBerkas: string[] = []
    const kumpulkan = (dir: string) => {
      for (const entri of readdirSync(dir, { withFileTypes: true })) {
        const jalur = path.join(dir, entri.name)
        if (entri.isDirectory()) kumpulkan(jalur)
        else if (/\.(tsx?|mts)$/.test(entri.name)) semuaBerkas.push(jalur)
      }
    }
    kumpulkan(path.join(AKAR, 'src'))

    /** Menerjemahkan spesifier impor relatif/alias menjadi jalur absolut. */
    const selesaikan = (dari: string, spesifier: string): string | null => {
      let dasar: string
      if (spesifier.startsWith('@/')) dasar = path.join(AKAR, 'src', spesifier.slice(2))
      else if (spesifier.startsWith('.')) dasar = path.resolve(path.dirname(dari), spesifier)
      else return null

      for (const akhiran of ['', '.ts', '.tsx', '/index.ts', '/index.tsx']) {
        const calon = dasar + akhiran
        try {
          if (statSync(calon).isFile()) return calon
        } catch {
          /* tidak ada — coba akhiran berikutnya */
        }
      }
      return null
    }

    /* Titik awal: semua berkas komponen/halaman klien. */
    const akarKlien = semuaBerkas.filter((berkas) =>
      /^\s*['"]use client['"]/m.test(readFileSync(berkas, 'utf8')),
    )

    /* Penelusuran graf impor (BFS) — menangkap jalur berantai panjang. */
    const terjangkau = new Set<string>(akarKlien)
    const antrean = [...akarKlien]

    while (antrean.length > 0) {
      const sekarang = antrean.shift() as string
      const isi = readFileSync(sekarang, 'utf8')
      /* Statis DAN dinamis (`await import('./x')`). */
      const spesifier = [...isi.matchAll(/(?:from\s+|import\s*\(\s*)['"]([^'"]+)['"]/g)].map(
        (m) => m[1],
      )
      for (const s of spesifier) {
        const tujuan = selesaikan(sekarang, s)
        if (!tujuan || terjangkau.has(tujuan)) continue
        /*
         * BERHENTI DI BERKAS `"use server"`.
         *
         * Ini BUKAN pelonggaran — ini aturan Next yang sesungguhnya. Modul
         * `"use server"` yang diimpor komponen klien TIDAK ikut ke bundel
         * peramban: Next menggantinya dengan rujukan (reference) ke fungsi
         * server, dan isi modulnya tetap di server. Itulah cara kerja Server
         * Action sejak awal.
         *
         * Terukur: `HalamanLevel.tsx` mengimpor `src/actions/progres.ts`,
         * yang mengimpor `prisma.ts` dan `auth.ts`. Tanpa aturan ini, tes
         * akan melaporkan keduanya sebagai "bocor" — padahal itu satu-satunya
         * pola yang MEMANG benar dipakai di sini, dan `next build` menerimanya
         * tanpa keluhan selama bertahun-tahun commit.
         *
         * Yang TETAP dijaga: kalau ada modul di luar batas `"use server"`
         * yang menarik kredensial ke sisi klien, tes ini menangkapnya.
         */
        if (/^\s*['"]use server['"]/m.test(readFileSync(tujuan, 'utf8'))) continue

        terjangkau.add(tujuan)
        antrean.push(tujuan)
      }
    }

    const pelanggaran = WAJIB_BERKUNCI.map((w) => path.join(AKAR, w.berkas))
      .filter((jalur) => terjangkau.has(jalur))
      .map((jalur) => path.relative(AKAR, jalur).replace(/\\/g, '/'))

    expect(
      pelanggaran,
      'Modul ini dikunci `server-only` TETAPI terjangkau dari komponen ' +
        'klien. `next build` akan GAGAL dengan "cannot be imported from a ' +
        'Client Component module", sehingga aplikasi tidak bisa di-deploy. ' +
        'Hapus kuncinya — pagar yang benar untuknya bukan `server-only`:\n  ' +
        pelanggaran.join('\n  '),
    ).toEqual([])
  })

  it('tidak ada modul di src/lib yang membaca process.env rahasia tanpa kunci', () => {
    /*
     * Pemeriksaan menyeluruh, bukan daftar. Kalau kelak ada modul baru yang
     * membaca `process.env.DATABASE_URL` atau `AUTH_SECRET`, tes ini yang
     * menangkapnya — bukan pemain yang melihatnya di DevTools.
     */
    const POLA_RAHASIA =
      /process\.env\.(DATABASE_URL|AUTH_SECRET|AUTH_GOOGLE_SECRET|AUTH_GOOGLE_ID)/

    const pelanggaran: string[] = []

    const jelajah = (dir: string) => {
      for (const entri of readdirSync(dir, { withFileTypes: true })) {
        const jalur = path.join(dir, entri.name)
        if (entri.isDirectory()) {
          jelajah(jalur)
          continue
        }
        if (!/\.tsx?$/.test(entri.name)) continue

        const isi = readFileSync(jalur, 'utf8')
        /* Komentar dibuang: dokumentasi sering menyebut nama variabelnya. */
        const kode = isi.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')
        if (!POLA_RAHASIA.test(kode)) continue

        const berkunci = /^\s*import\s+['"]server-only['"]/m.test(isi)
        if (!berkunci) pelanggaran.push(path.relative(AKAR, jalur).replace(/\\/g, '/'))
      }
    }

    jelajah(path.join(AKAR, 'src'))

    expect(
      pelanggaran,
      `Modul ini membaca env rahasia tanpa import 'server-only':\n  ${pelanggaran.join('\n  ')}`,
    ).toEqual([])
  })

  it('berkas statis tidak menyimpan kredensial', () => {
    /*
     * Pemeriksaan kasar tapi murah: berkas yang pasti terkirim apa adanya ke
     * peramban (di `public/`) tidak boleh memuat kata sandi atau token.
     * `public/` tidak ada di proyek ini hari ini; tes tetap berjalan dan
     * menjadi pagar bila kelak ditambahkan.
     */
    const dirPublik = path.join(AKAR, 'public')
    let adaDir = false
    try {
      adaDir = statSync(dirPublik).isDirectory()
    } catch {
      adaDir = false
    }
    if (!adaDir) return

    const mencurigakan: string[] = []
    const jelajah = (dir: string) => {
      for (const entri of readdirSync(dir, { withFileTypes: true })) {
        const jalur = path.join(dir, entri.name)
        if (entri.isDirectory()) {
          jelajah(jalur)
          continue
        }
        if (!/\.(js|json|txt|html|map)$/.test(entri.name)) continue
        const isi = readFileSync(jalur, 'utf8')
        if (/postgres(ql)?:\/\/[^\s"]+:[^\s"]+@/.test(isi) || /AUTH_SECRET\s*=/.test(isi)) {
          mencurigakan.push(path.relative(AKAR, jalur).replace(/\\/g, '/'))
        }
      }
    }
    jelajah(dirPublik)

    expect(mencurigakan, `berkas publik memuat kredensial: ${mencurigakan.join(', ')}`).toEqual([])
  })
})

/**
 * PAGAR: header keamanan HARUS ada, dan CSP situs TIDAK BOLEH longgar.
 *
 * =====================================================================
 * KENAPA TES INI ADA
 * =====================================================================
 *
 * `next.config.ts` memasang header keamanan hanya bila
 * `NODE_ENV === 'production'`. Keputusan itu benar (HSTS di localhost membuat
 * pengembangan terhenti), tetapi akibatnya:
 *
 *   - Developer tidak pernah melihat header ini saat `npm run dev`.
 *   - Sampai tes ini ditulis, TIDAK ADA satu pun tes yang memeriksanya.
 *   - Kalau blok `adalahProduksi` suatu saat salah ditulis — misalnya karena
 *     `process.env.NODE_ENV` dibaca di modul yang dievaluasi sebelum env
 *     disuntikkan — situs online akan berjalan TANPA CSP, TANPA HSTS, TANPA
 *     perlindungan clickjacking, dan tidak ada satu pun yang tahu.
 *
 * Kerusakan seperti itu tidak menimbulkan galat apa pun. Halaman tetap
 * tampak normal. Yang hilang hanya pagar yang tidak terlihat — sampai ada
 * yang menyalahgunakannya.
 *
 * =====================================================================
 * CARA TES INI BEKERJA
 * =====================================================================
 *
 * `nextConfig.headers()` dipanggil LANGSUNG dari konfigurasinya, dengan
 * `NODE_ENV` disetel `production`. Jadi yang diperiksa adalah keluaran
 * sungguhan dari konfigurasi, bukan salinan aturannya.
 */
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'

/*
 * `next.config.ts` dibaca sebagai TEKS dan dievaluasi ulang di dalam tes.
 *
 * KENAPA TIDAK MEMAKAI `import` SEPERTI VERSI PERTAMA:
 * Dua percobaan sudah gagal, keduanya terukur:
 *
 *   1. `import('../next.config.ts?v=' + Math.random())`
 *      -> "Unknown variable dynamic import" (Vite menolak spesifier dinamis)
 *   2. `import('../next.config.ts?v=1')` … `?v=10` dengan spesifier statis
 *      -> `adalahProduksi` dievaluasi saat Vite MENSTRANSFORMASI modul, yaitu
 *         SEKALI, sebelum `process.env.NODE_ENV` sempat diubah. Hasilnya
 *         `headers()` selalu memakai nilai dari run pertama, dan tes
 *         "HSTS tidak ada di pengembangan" hijau secara hampa.
 *
 * Membaca teks lalu mengevaluasinya memberi kendali penuh atas kapan
 * `adalahProduksi` dihitung — dan yang diuji tetap KELUARAN SUNGGUHAN dari
 * berkas konfigurasi, bukan salinan aturannya.
 */
const sumberKonfigurasi = readFileSync(path.resolve(import.meta.dirname, '..', 'next.config.ts'), 'utf8')
  /* Buang baris impor tipe: `import type { NextConfig } from 'next'`. */
  .replace(/^\s*import\s+type[^\n]*\n/gm, '')
  /* Buang anotasi tipe `: NextConfig` — tidak ada di JavaScript biasa. */
  .replace(/const nextConfig:\s*NextConfig\s*=/, 'const nextConfig =')
  .replace(/export default nextConfig\s*$/, 'return nextConfig')

type AturanHeader = { source: string; headers: { key: string; value: string }[] }

/**
 * Menjalankan konfigurasi dengan `NODE_ENV` tertentu dan mengembalikan
 * `headers()` yang dihasilkan.
 */
function muatKonfigurasi(
  nodeEnv: string,
): Promise<{ aturan: AturanHeader[]; konfigurasi: Record<string, unknown> }> {
  const asli = process.env.NODE_ENV
  try {
    setNodeEnv(nodeEnv)
    /* `new Function` di sini aman: isinya berkas konfigurasi kita sendiri. */
    const bangun = new Function(`return (async () => {${sumberKonfigurasi}})()`) as () => Promise<
      Record<string, unknown>
    >
    return bangun().then(async (konfigurasi) => {
      /* `headers()` di next.config.ts `async` — WAJIB di-await. */
      const aturan = await (konfigurasi.headers as () => Promise<AturanHeader[]>)()
      return { aturan, konfigurasi }
    })
  } finally {
    setNodeEnv(asli ?? 'test')
  }
}

/**
 * Menyetel `NODE_ENV` tanpa melanggar tipe `readonly`.
 *
 * `process.env` di `@types/node` menandai `NODE_ENV` sebagai `readonly`,
 * padahal Node sendiri mengizinkannya diubah saat berjalan — dan tes ini
 * memang HARUS mengubahnya untuk memeriksa kedua cabang konfigurasi.
 */
function setNodeEnv(nilai: string) {
  ;(process.env as unknown as Record<string, string>).NODE_ENV = nilai
}


/** Menggabungkan header yang cocok untuk sebuah path, seperti yang dilakukan Next. */
function headerUntuk(aturan: AturanHeader[], jalur: string): Record<string, string> {
  const hasil: Record<string, string> = {}
  for (const a of aturan) {
    /* Aturan yang dipakai adalah regex `(?!sandbox)` untuk path umum. */
    const cocok =
      a.source === jalur ||
      (a.source === '/((?!sandbox).*)' && !jalur.startsWith('/sandbox'))
    if (!cocok) continue
    for (const h of a.headers) hasil[h.key.toLowerCase()] = h.value
  }
  return hasil
}

describe('header keamanan produksi', () => {
  it('setiap header wajib terpasang di semua halaman situs', async () => {
    const { aturan } = await muatKonfigurasi('production')
    const h = headerUntuk(aturan, '/level/P1-1')

    /*
     * Daftar ini BUKAN pilihan gaya. Tiap baris menutup satu jenis serangan
     * yang nyata, dan komentar di next.config.ts menjelaskan yang mana.
     */
    const wajib = [
      'x-content-type-options',
      'x-frame-options',
      'referrer-policy',
      'permissions-policy',
      'content-security-policy',
      'strict-transport-security',
    ]

    const hilang = wajib.filter((k) => !h[k])
    expect(hilang, `header keamanan hilang di produksi: ${hilang.join(', ')}`).toEqual([])
  })

  it('CSP situs TIDAK memuat unsafe-eval', async () => {
    /*
     * `unsafe-eval` adalah satu-satunya izin yang membuat CSP nyaris tidak
     * berguna: dengan itu, kode sisipan bisa menjalankan `eval()` dan
     * `new Function()`.
     *
     * JSDojo MEMANG butuh `eval` — tetapi hanya di dalam sandbox, dan sandbox
     * punya CSP sendiri (`/sandbox`). Kalau izin itu bocor ke CSP situs,
     * seluruh pagar XSS runtuh tanpa satu pun gejala yang terlihat.
     */
    const { aturan } = await muatKonfigurasi('production')
    const csp = headerUntuk(aturan, '/level/P1-1')['content-security-policy'] ?? ''

    expect(csp).not.toMatch(/unsafe-eval/)
    expect(csp, 'CSP kosong — tidak ada pagar sama sekali').not.toBe('')
  })

  it('CSP situs mengunci frame-ancestors dan object-src', async () => {
    const { aturan } = await muatKonfigurasi('production')
    const csp = headerUntuk(aturan, '/materi/P1')['content-security-policy'] ?? ''

    /* Clickjacking: situs lain tidak boleh menanam halaman kita. */
    expect(csp).toMatch(/frame-ancestors\s+'none'/)
    /* Plugin lama (Flash/Java) bisa dieksekusi; dilarang total. */
    expect(csp).toMatch(/object-src\s+'none'/)
    /* `base-uri` mencegah tag <base> sisipan membajak URL relatif. */
    expect(csp).toMatch(/base-uri\s+'self'/)
  })

  it('rute /sandbox punya CSP SENDIRI, lebih ketat, dan boleh unsafe-eval', async () => {
    const { aturan } = await muatKonfigurasi('production')
    const h = headerUntuk(aturan, '/sandbox')
    const csp = h['content-security-policy'] ?? ''

    /* Sandbox butuh eval — itu inti produknya. */
    expect(csp).toMatch(/unsafe-eval/)
    /* Dan ia harus LEBIH ketat, bukan lebih longgar, dari CSP situs. */
    expect(csp).toMatch(/default-src\s+'none'/)
    expect(csp).toMatch(/connect-src\s+'none'/)
    expect(csp).toMatch(/worker-src\s+blob:/)
    /*
     * `X-Frame-Options: DENY` DI RUTE SANDbox akan memblokir iframe sandbox
     * itu sendiri. Ini pernah menjadi bug sungguhan: Next MENGGABUNGKAN
     * header dari semua aturan yang cocok (bukan memakai yang pertama),
     * sehingga /sandbox ikut menerima DENY dari aturan umum.
     */
    expect(h['x-frame-options'], '/sandbox tidak boleh kena X-Frame-Options: DENY').toBeUndefined()
  })

  it('HSTS tidak dipasang di pengembangan', async () => {
    /*
     * Kalau HSTS terpasang saat `npm run dev` (http://localhost), browser
     * MENGINGAT localhost sebagai https-only untuk berbulan-bulan dan
     * pengembangan terhenti total. Ini bukan kehati-hatian berlebihan:
     * pemulihannya harus lewat hapus data situs di pengaturan browser.
     */
    const { aturan } = await muatKonfigurasi('development')
    const h = headerUntuk(aturan, '/level/P1-1')

    expect(h['strict-transport-security'], 'HSTS tidak boleh ada di pengembangan').toBeUndefined()
  })
})

describe('konfigurasi umum', () => {
  it('X-Powered-By dimatikan', async () => {
    /*
     * Memberi tahu penyerang kerangka kerja dan versinya. Tidak ada manfaat
     * bagi pemain, dan setiap versi punya daftar kerentanannya sendiri.
     */
    const { aturan, konfigurasi } = await muatKonfigurasi('production')
    expect(aturan.length, 'tidak ada aturan header sama sekali').toBeGreaterThan(0)
    expect(konfigurasi.poweredByHeader).toBe(false)
  })
})

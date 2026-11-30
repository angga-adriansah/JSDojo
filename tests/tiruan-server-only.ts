/**
 * TIRUAN `server-only` UNTUK TES.
 *
 * =====================================================================
 * KENAPA TES BUTUH INI, PADAHAL DI APLIKASI PAKET INI PENTING
 * =====================================================================
 *
 * `server-only` adalah paket yang isinya SATU baris:
 *
 *     throw new Error('This module cannot be imported from a Client Component')
 *
 * Mekanismenya bukan dari baris itu, melainkan dari kondisi `exports` di
 * `package.json`-nya: Next.js memilih berkas `empty.js` (yang tidak melakukan
 * apa-apa) saat membundel untuk SERVER, dan berkas `index.js` (yang melempar)
 * saat membundel untuk PERAMBAN.
 *
 * Artinya:
 *   - di `next build` untuk peramban, impor salah = BUILD MERAH. Inilah gunanya.
 *   - di Vitest, TIDAK ADA pembundelan — Vitest memakai kondisi `browser`
 *     (karena `environment: 'jsdom'`), sehingga `index.js` yang melempar
 *     diambil apa adanya. Akibatnya SEMUA tes yang menyentuh modul server
 *     gagal dengan galat yang tidak ada hubungannya dengan yang diuji.
 *
 * Terukur sebelum tiruan ini ada: `dua-jalur-dom.test.ts`,
 * `sandbox-global-tertutup.test.ts`, dan 2 tes di `konten.test.ts` gagal
 * dengan "This module cannot be imported from a Client Component module" —
 * padahal kodenya benar.
 *
 * =====================================================================
 * APA YANG TIDAK HILANG KARENA TIRUAN INI
 * =====================================================================
 *
 * Tidak ada pagar yang berkurang. Yang menjaga kebocoran ke bundel peramban
 * adalah:
 *
 *   1. `next build` — di situlah kondisi `browser` benar-benar dipakai, dan
 *      di situlah kegagalan yang sesungguhnya muncul. Gerbang build tetap
 *      WAJIB hijau sebelum push.
 *   2. `tests/server-only.test.ts` — memeriksa langsung bahwa setiap modul
 *      berkredensial memuat baris `import 'server-only'`. Ini murni
 *      pemeriksaan teks, tidak butuh paketnya berperilaku.
 *
 * Jadi: tes menjalankan kodenya, `next build` menjaga peramban, dan
 * `server-only.test.ts` menjaga barisnya tidak terhapus. Ketiganya terpisah,
 * dan tidak satu pun bergantung pada tiruan ini.
 */
export {}

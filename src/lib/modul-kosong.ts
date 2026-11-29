/**
 * MODUL KOSONG — pengganti paket Node saat di-bundle untuk PERAMBAN.
 *
 * Dipasang lewat `turbopack.resolveAlias` di `next.config.ts`, dengan kondisi
 * `browser`. Terukur: tanpa ini, `npm run build` GAGAL TOTAL dengan 9 galat
 *
 *     Module not found: Can't resolve 'fs' / 'net' / 'tls' / 'child_process'
 *
 * karena `jsdom` (dipakai jalur tes/server di `panggung-node.ts` dan
 * `periksa-dom.ts`) ikut tertarik ke bundel peramban lewat komponen klien.
 *
 * KENAPA AMAN: di peramban `jsdom` memang TIDAK PERNAH dipakai. Kode pemain di
 * peramban berjalan di dalam Web Worker dengan `shim-dom.ts`; `jsdom` hanya
 * ada di Node, tempat gate konten (`tests/konten.test.ts`) menjalankan solusi
 * acuan. Bila suatu saat kode peramban benar-benar memakai modul ini, ia akan
 * mendapat objek kosong dan galatnya jelas — bukan diam-diam berperilaku salah.
 *
 * Ini cara yang dianjurkan dokumentasi Next.js 16 untuk kasus "modul Node
 * terbawa ke kode klien", setelah refactor impor diutamakan.
 */
export default {}

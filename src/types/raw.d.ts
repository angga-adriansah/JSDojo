/**
 * Deklarasi tipe untuk impor mentah (`?raw`).
 *
 * KENAPA ADA: `src/lib/sandbox/skrip-worker.ts` mengimpor `worker.js?raw`.
 * Next.js dan Vite mengubahnya menjadi STRING berisi isi berkas saat build,
 * tetapi TypeScript tidak tahu arti akhiran `?raw` tanpa deklarasi ini, dan
 * `tsc --noEmit` akan gagal dengan TS2307. Deklarasi ini bukan hiasan: tanpa
 * ia, gerbang tipe gagal dan seluruh pemeriksaan ikut berhenti.
 *
 * Padanan Vite ada di `src/types/env.d.ts`; keduanya diperlukan karena tes
 * (Vite) dan aplikasi (Next) memakai pemuat modul yang berbeda.
 */
declare module '*?raw' {
  const isi: string
  export default isi
}

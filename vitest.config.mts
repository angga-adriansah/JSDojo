import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    setupFiles: ['tests/persiapan.ts'],

    /*
      BATAS WAKTU GLOBAL 5000 ms BAWAAN TERLALU KETAT UNTUK SUITE INI.

      CACAT YANG PERNAH TERJADI: saat seluruh 28 berkas berjalan, vitest
      menyalakan banyak worker jsdom sekaligus dan mesin berebut CPU. Tes yang
      merender `PemandanganPixel` (SVG dengan banyak lapisan parallax) melewati
      5 detik, lalu gagal dengan:

          TestTimeoutError: Test timed out in 5000ms.

      Kegagalannya BERUBAH-UBAH tiap run — berkas dan tes yang merah tidak
      sama. Dijalankan sendirian, 44/44 lulus dalam 3,44 detik. Artinya bukan
      kode yang salah, melainkan batas waktu yang mengukur beban mesin,
      bukan kebenaran.

      KENAPA INI BERBAHAYA, BUKAN SEKADAR MENGANGGU: tes yang kadang merah
      membuat orang terbiasa mengabaikan merah. Saat regresi sungguhan muncul,
      ia akan dianggap "ah, timeout lagi" — dan lolos ke produksi.

      KENAPA 30 DETIK, BUKAN LEBIH: cukup lapang untuk beban penuh (terukur
      3,4 detik sendirian, ~19 detik untuk berkas terberat saat suite penuh),
      tetapi tetap menangkap tes yang benar-benar menggantung. `konten.test.ts`
      memakai batasnya sendiri yang lebih tinggi (120 000 ms) karena ia
      menjalankan ribuan eksekusi `node:vm` — lihat catatan di berkas itu.

      Kecepatan APLIKASI tetap diuji terpisah di peramban
      (`scripts/_uji-*.mjs`: JALANKAN < 200 ms, PERIKSA < 50 ms). Menaikkan
      batas di sini tidak melonggarkan target performa siapa pun.
    */
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@konten': path.resolve(__dirname, './content'),
      /*
        `server-only` DITIRUKAN DI TES — dan alasannya penting.

        Paket aslinya melempar `Error` bila dievaluasi di kondisi `browser`.
        Vitest dengan `environment: 'jsdom'` memakai kondisi itu, sehingga
        SETIAP tes yang menyentuh modul server gagal — termasuk
        `dua-jalur-dom.test.ts` dan `konten.test.ts` yang justru harus
        menjalankan kode server.

        Pagar sesungguhnya tetap utuh dan tidak berkurang:
          - `next build` memakai kondisi `browser` yang asli, dan di sanalah
            impor yang salah menjadi BUILD MERAH;
          - `tests/server-only.test.ts` memeriksa barisnya langsung di sumber.

        Lihat tests/tiruan-server-only.ts untuk penjelasan lengkap.
      */
      'server-only': path.resolve(__dirname, './tests/tiruan-server-only.ts'),
    },
  },
})

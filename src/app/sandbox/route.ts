import { buatDokumenSandbox } from '@/lib/sandbox/dokumen'
import { SKRIP_SHIM_DOM } from '@/lib/sandbox/shim-dom'
import { SKRIP_WORKER } from '@/lib/sandbox/skrip-worker'

/*
 * ============================================================================
 * RUTE /sandbox — DOKUMEN TEMPAT KODE PEMAIN BERJALAN
 * ============================================================================
 *
 * KENAPA RUTE INI ADA, DAN KENAPA BUKAN `srcdoc` ATAU `blob:`
 *
 * Aplikasi ini menjalankan kode pemain dengan `new Function(...)` di dalam Web
 * Worker. Content-Security-Policy menggolongkan `new Function` sebagai `eval`,
 * jadi sandbox WAJIB punya `'unsafe-eval'` di `script-src`-nya. Itu bukan
 * kelonggaran yang bisa dihindari: menjalankan kode pemain adalah inti
 * produknya.
 *
 * Masalahnya: CSP halaman induk TIDAK boleh memuat `'unsafe-eval'`. Itu pagar
 * utama terhadap skrip sisipan (XSS) di seluruh situs.
 *
 * Versi pertama menyimpan dokumen sandbox di `srcdoc`, lalu di `blob:` yang
 * dibuat halaman induk. KEDUANYA GAGAL, dan gagalnya hanya di produksi:
 *
 *   - `srcdoc` MEWARISI policy container halaman induk.
 *   - `blob:` yang dibuat induk JUGA mewarisi policy container induk.
 *
 * CSP hanya bisa DIPERKETAT oleh dokumen anak, tidak pernah DIPERLONGGAR.
 * Jadi `<meta>` CSP di dalam dokumen sandbox tidak berpengaruh: induk sudah
 * melarang `'unsafe-eval'`, dan larangan itu menang. Akibatnya SETIAP level
 * menjawab "Kodemu berhenti karena kesalahan: Evaluating a string as
 * JavaScript violates ... 'unsafe-eval' is not an allowed source".
 *
 * Di `npm run dev` semuanya tampak normal karena CSP hanya dipasang di
 * produksi. Cacat ini pertama kali muncul saat uji browser dijalankan
 * terhadap `next start` — tepat sebelum deploy.
 *
 * SOLUSINYA: dokumen sandbox disajikan sebagai halaman SUNGGUHAN dari origin
 * ini. Karena ia respons HTTP sendiri, ia punya policy container SENDIRI, dan
 * header CSP-nya (di `next.config.ts`, `source: '/sandbox'`) bisa memuat
 * `'unsafe-eval'` TANPA memberi izin itu kepada halaman situs mana pun.
 *
 * PAGAR YANG TETAP BERLAKU:
 *   - iframe pemanggil tetap `sandbox="allow-scripts"` TANPA
 *     `allow-same-origin`, jadi asal dokumen ini tetap OPAQUE bagi kode
 *     pemain: tidak bisa menyentuh cookie, localStorage, atau DOM induk.
 *   - CSP rute ini `default-src 'none'`; hanya skrip inline-nya sendiri dan
 *     worker blob yang boleh jalan. `connect-src 'none'` — kode pemain tidak
 *     bisa mengirim data ke mana pun.
 *
 * `force-dynamic` + `no-store`: dokumen ini tidak boleh di-cache peramban,
 * supaya perubahan `skrip-worker.ts` langsung terpakai dan tidak ada salinan
 * lama yang tertinggal di cache saat deploy berikutnya.
 */
export const dynamic = 'force-dynamic'

export async function GET() {
  const html = buatDokumenSandbox(SKRIP_WORKER, SKRIP_SHIM_DOM)

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, max-age=0',
    },
  })
}

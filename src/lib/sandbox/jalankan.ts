/**
 * Sisi induk: menjalankan kode pemain di dalam `<iframe sandbox>`.
 *
 * HANYA BERJALAN DI BROWSER. Berkas ini memakai `window`/`document`.
 *
 * ALASAN SETIAP ATURAN DI SINI:
 *
 *  - `sandbox="allow-scripts"` SAJA (tanpa `allow-same-origin`) membuat
 *    dokumen iframe berorigin opaque. Tanpa itu, kode pemain bisa membaca
 *    cookie/login pengguna. Ini janji keamanan utama aplikasi.
 *
 *  - Iframe dipakai ULANG (satu per halaman), bukan dibuat tiap percobaan.
 *    Membuat iframe butuh ±40–90 ms; dipakai berulang, itu membuat tombol
 *    JALANKAN terasa lambat — padahal target pemilik < 200 ms.
 *
 *  - Setiap perintah membawa `id` unik. Balasan dengan `id` berbeda diabaikan.
 *    Tanpa itu, jawaban dari percobaan sebelumnya bisa terbaca sebagai hasil
 *    percobaan sekarang ketika pemain menekan JALANKAN dua kali cepat.
 *
 *  - Hasil selalu berupa DATA. Tidak ada `innerHTML` dari kode pemain.
 */
import type { NilaiBahan } from '@/lib/periksa'

export type HasilJalan = {
  log: string[]
  nilai: Record<string, unknown>
  galat: string | null
  /**
   * HTML hasil perubahan DOM — hanya terisi bila soal punya `panggung`.
   *
   * Dipakai pemeriksa `dom` (`periksa-dom.ts`). `null` berarti level ini
   * bukan level DOM, dan pemeriksa `dom` akan melaporkannya dengan pesan
   * yang jelas — bukan "elemen tidak ada".
   */
  html?: string | null
  /**
   * HTML yang MENSIMULASIKAN gaya inline dan isi input, untuk panggung.
   *
   * Dipisah dari `html` karena pemeriksa memeriksa nilai yang DITULIS pemain,
   * sedangkan panggung harus MENAMPILKAN hasilnya. Menyatukan keduanya
   * membuat `judul.style.color = 'merah'` lulus tetapi layar tidak berubah.
   */
  tampilan?: string | null
}

/** Batas waktu di sisi induk, sedikit lebih longgar dari batas di sandbox. */
const BATAS_INDUK_MS = 5000

export type Penjalan = {
  jalankan: (
    kode: string,
    namaAmbil?: string[],
    dengan?: Record<string, unknown>,
    /**
     * Pemeriksa `panggil` (materi Fungsi): fungsi mana yang harus DIPANGGIL
     * sandbox, dan dengan bahan apa. Hanya DATA — tidak pernah berisi kode.
     */
    panggil?: { fungsi: string; argumen: NilaiBahan[] } | null,
    /**
     * PANGGUNG DOM (materi M3–M5): HTML awal yang dipasang sebagai `document`
     * di dalam worker, dan kejadian yang dipicu setelah kode pemain selesai.
     *
     * Kalau kosong, `document` TIDAK dipasang sama sekali — level non-DOM tidak
     * boleh tiba-tiba bisa memakai `document`.
     */
    panggung?: { html: string; picu?: { selektor: string; jenis: string }[] } | null,
  ) => Promise<HasilJalan>
  buang: () => void
}

/**
 * Membuat/memakai ulang satu iframe sandbox dan mengembalikan penjalan.
 *
 * `wadah` adalah elemen tempat iframe dipasang; iframe disembunyikan secara
 * visual tetapi tetap harus ada di dokumen agar skripnya berjalan.
 */
export function buatPenjalan(wadah: HTMLElement): Penjalan {
  let iframe: HTMLIFrameElement | null = null
  let siap = false
  let urutan = 0
  const tunggu = new Map<
    number,
    { selesai: (h: HasilJalan) => void; jam: ReturnType<typeof setTimeout> }
  >()

  /** Pendengar pesan global — satu saja, dipasang sekali. */
  const pendengarPesan = (e: MessageEvent) => {
    const data = e.data as { jenis?: string; id?: number; hasil?: HasilJalan } | null
    if (!data || typeof data !== 'object') return

    // Hanya percaya pesan yang datang dari iframe kita sendiri.
    if (iframe && e.source !== iframe.contentWindow) return

    if (data.jenis === 'siap') {
      siap = true
      return
    }

    if (data.jenis === 'hasil' && typeof data.id === 'number') {
      const catatan = tunggu.get(data.id)
      if (!catatan) return
      clearTimeout(catatan.jam)
      tunggu.delete(data.id)
      catatan.selesai(data.hasil ?? { log: [], nilai: {}, galat: 'Tidak ada hasil.' })
    }
  }

  window.addEventListener('message', pendengarPesan)

  const pastikanIframe = () => {
    if (iframe) return iframe
    const el = document.createElement('iframe')
    // TIDAK ADA allow-same-origin. Menambahkannya membatalkan seluruh sandbox.
    el.setAttribute('sandbox', 'allow-scripts')
    el.setAttribute('title', 'Ruang jalan kode')
    el.style.position = 'absolute'
    el.style.width = '0'
    el.style.height = '0'
    el.style.border = '0'
    el.style.visibility = 'hidden'
    /*
      DOKUMEN SANDBOX DIMUAT DARI RUTE `/sandbox`, BUKAN `srcdoc`/`blob:`.

      KENAPA: `srcdoc` dan `blob:` yang dibuat halaman ini SAMA-SAMA MEWARISI
      Content-Security-Policy halaman induk. CSP hanya bisa diperketat oleh
      dokumen anak, tidak pernah diperlonggar — jadi `<meta>` CSP di dalam
      dokumen sandbox tidak berdaya melawan `script-src` induk yang melarang
      `'unsafe-eval'`.

      Padahal sandbox WAJIB memakai `eval`: kode pemain dikompilasi dengan
      `new Function(...)` di dalam worker.

      Akibatnya, sebelum perbaikan ini, SELURUH materi rusak di build produksi:
      setiap level menjawab "Evaluating a string as JavaScript violates ...
      'unsafe-eval' is not an allowed source". Di `npm run dev` semuanya normal
      karena CSP hanya dipasang di produksi — itulah sebabnya cacat ini baru
      terlihat saat uji browser dijalankan terhadap `next start`.

      `/sandbox` adalah respons HTTP sungguhan, sehingga punya policy container
      sendiri dan boleh memuat `'unsafe-eval'` — TANPA memberi izin itu kepada
      halaman situs mana pun (lihat next.config.ts, `cspSandbox`).

      PAGAR TETAP UTUH: iframe di bawah memakai `sandbox="allow-scripts"` TANPA
      `allow-same-origin`, jadi bagi kode pemain dokumen ini berorigin OPAQUE:
      cookie, localStorage, dan DOM induk tetap tidak terjangkau.
    */
    el.src = '/sandbox'
    wadah.appendChild(el)
    iframe = el
    siap = false
    return el
  }

  const jalankan = (
    kode: string,
    namaAmbil: string[] = [],
    dengan: Record<string, unknown> = {},
    panggil: { fungsi: string; argumen: NilaiBahan[] } | null = null,
    panggung: { html: string; picu?: { selektor: string; jenis: string }[] } | null = null,
  ): Promise<HasilJalan> => {
    const el = pastikanIframe()

    return new Promise<HasilJalan>((selesai) => {
      const id = (urutan += 1)

      const kirim = () => {
        const jam = setTimeout(() => {
          tunggu.delete(id)
          selesai({
            log: [],
            nilai: {},
            galat:
              'Kode tidak selesai dalam 5 detik. Kemungkinan ada perulangan yang tidak pernah berhenti.',
          })
        }, BATAS_INDUK_MS)

        tunggu.set(id, { selesai, jam })
        el.contentWindow?.postMessage(
          {
            jenis: 'jalankan',
            id,
            kode,
            namaAmbil,
            dengan,
            panggil,
            /*
              PANGGUNG DOM — perbatasan postMessage PERTAMA (induk → iframe).

              Sama seperti `dengan` dan `panggil`: data yang lupa disebut di
              sini hilang tanpa galat. `panggungHtml` harus sampai ke worker,
              kalau tidak `document` tidak dipasang dan semua level DOM
              menolak jawaban benar dengan "document is not defined".
            */
            panggungHtml: panggung?.html ?? null,
            picu: panggung?.picu ?? [],
            /*
              `tunggu` HARUS IKUT TERKIRIM.

              Tanpa ini, timer maya di sandbox peramban tidak pernah dimajukan:
              level yang memakai `setTimeout` akan tampak "tidak mengubah apa
              pun" padahal kodenya benar. Nilai ini satu-satunya yang memberi
              tahu sandbox berapa lama waktu yang perlu dilewati.
            */
            tunggu: (panggung as { tunggu?: number } | null)?.tunggu ?? 0,
          },
          '*',
        )
      }

      if (siap) {
        kirim()
        return
      }

      // Iframe baru perlu waktu memuat dokumennya. Tunggu pesan 'siap'
      // dengan cara menunggu berulang, bukan menebak durasi.
      let percobaan = 0
      const tungguSiap = () => {
        if (siap) {
          kirim()
          return
        }
        percobaan += 1
        if (percobaan > 100) {
          selesai({ log: [], nilai: {}, galat: 'Ruang jalan kode gagal disiapkan.' })
          return
        }
        setTimeout(tungguSiap, 20)
      }
      tungguSiap()
    })
  }

  const buang = () => {
    window.removeEventListener('message', pendengarPesan)
    for (const [, catatan] of tunggu) clearTimeout(catatan.jam)
    tunggu.clear()
    iframe?.remove()
    iframe = null
    siap = false
  }

  return { jalankan, buang }
}

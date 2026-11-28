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
import { buatDokumenSandbox } from './dokumen'
import { SKRIP_WORKER } from './skrip-worker'
import type { NilaiBahan } from '@/lib/periksa'

export type HasilJalan = {
  log: string[]
  nilai: Record<string, unknown>
  galat: string | null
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
    el.srcdoc = buatDokumenSandbox(SKRIP_WORKER)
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
          { jenis: 'jalankan', id, kode, namaAmbil, dengan, panggil },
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

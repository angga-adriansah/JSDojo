/**
 * Empat tes serangan sandbox (docs/desain-v4.md §7.2).
 *
 * KENAPA TES INI MENDAHULUI FITUR LAIN:
 *   Sandbox adalah satu-satunya tempat kode asing berjalan. Kalau ia bocor,
 *   kebocoran itu TIDAK TERLIHAT oleh pemain maupun oleh tes fitur — semua
 *   tombol tetap bekerja, tetapi cookie/login bisa dicuri. Jadi kebocorannya
 *   harus dibuktikan TERTUTUP lebih dulu, bukan diasumsikan.
 *
 * KEEMPAT SERANGAN:
 *   1. Membaca cookie halaman induk.
 *   2. Menulis/membaca localStorage halaman induk.
 *   3. Mengambil alamat halaman induk (window.parent.location).
 *   4. Mengirim data ke internet (fetch/XHR) — harus diblokir CSP.
 *
 * YANG DIUJI DI SINI ADALAH KONFIGURASI, bukan mesin peramban. Uji nyata di
 * peramban ada di `scripts/_uji-sandbox-browser.mjs`; keduanya harus lulus.
 * Pemisahan ini disengaja: tes Vitest menjaga agar tidak ada yang menghapus
 * `sandbox`/CSP tanpa sadar, dan uji peramban membuktikan perilakunya.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { buatDokumenSandbox } from '@/lib/sandbox/dokumen'

/**
 * Mengambil isi template literal dari `skrip-worker.ts`.
 *
 * Membaca berkasnya langsung (bukan mengimpornya) supaya tes memeriksa TEKS
 * YANG SAMA dengan yang dikirim ke peramban, bukan salinan yang mungkin
 * berbeda.
 */
function ambilSkripWorker(isiBerkas: string): string {
  const mulai = isiBerkas.indexOf('export const SKRIP_WORKER: string = `')
  expect(mulai, 'SKRIP_WORKER tidak ditemukan di skrip-worker.ts').toBeGreaterThan(-1)
  const awal = isiBerkas.indexOf('`', mulai) + 1
  const akhir = isiBerkas.lastIndexOf('`')
  return isiBerkas.slice(awal, akhir)
}

const AKAR = path.resolve(__dirname, '..')
const isiJalankan = readFileSync(path.join(AKAR, 'src/lib/sandbox/jalankan.ts'), 'utf8')
// Sumber skrip worker ada sebagai string di `skrip-worker.ts`, bukan berkas
// `.js` terpisah — lihat catatan di berkas itu (next build gagal dengan `?raw`).
const isiWorker = readFileSync(path.join(AKAR, 'src/lib/sandbox/skrip-worker.ts'), 'utf8')
const dokumen = buatDokumenSandbox(ambilSkripWorker(isiWorker))

describe('serangan 1-3: isolasi dokumen', () => {
  it('iframe memakai sandbox="allow-scripts" TANPA allow-same-origin', () => {
    const cocok = isiJalankan.match(/setAttribute\('sandbox',\s*'([^']*)'\)/)
    expect(cocok, 'atribut sandbox tidak ditemukan').not.toBeNull()

    const nilai = cocok![1].split(/\s+/).filter(Boolean)
    expect(nilai).toContain('allow-scripts')
    // BARIS PALING PENTING DI SELURUH APLIKASI:
    // dengan allow-same-origin, kode pemain satu origin dengan halaman induk
    // sehingga bisa membaca cookie sesi lewat document.cookie.
    expect(nilai, 'allow-same-origin MEMBATALKAN seluruh sandbox').not.toContain('allow-same-origin')
  })

  it('tidak memakai allow-top-navigation / allow-popups / allow-forms', () => {
    for (const terlarang of [
      'allow-top-navigation',
      'allow-top-navigation-by-user-activation',
      'allow-popups',
      'allow-forms',
      'allow-modals',
    ]) {
      expect(isiJalankan, `${terlarang} tidak boleh ada`).not.toContain(terlarang)
    }
  })

  it('dokumen sandbox tidak memuat apa pun dari luar', () => {
    expect(dokumen).toContain("default-src 'none'")
    expect(dokumen).not.toMatch(/<script[^>]+src=/i)
    expect(dokumen).not.toMatch(/<link[^>]+href=/i)
    expect(dokumen).not.toMatch(/https?:\/\//i)
  })
})

describe('serangan 4: kode pemain tidak bisa menghubungi internet', () => {
  it('CSP memakai connect-src none', () => {
    expect(dokumen).toContain("connect-src 'none'")
  })

  it('CSP membatasi worker hanya dari blob', () => {
    expect(dokumen).toMatch(/worker-src blob:/)
  })

  it('form-action none — data tidak bisa dikirim lewat formulir', () => {
    expect(dokumen).toContain("form-action 'none'")
  })

  it('img-src none — tidak bisa memancing permintaan lewat gambar', () => {
    expect(dokumen).toContain("img-src 'none'")
  })
})

describe('batas waktu: kode yang tidak berhenti tidak membekukan halaman', () => {
  it('dokumen memakai Web Worker, bukan menjalankan kode di thread utama', () => {
    expect(dokumen).toContain('new Worker(')
    expect(dokumen).toContain('.terminate()')
  })

  it('batas waktu 3 detik dan pesannya bahasa Indonesia', () => {
    expect(dokumen).toContain('BATAS_MS = 3000')
    expect(dokumen).toContain('Waktu habis')
  })
})

describe('hasil dikirim sebagai DATA, bukan HTML', () => {
  it('dokumen sandbox hanya mengirim lewat postMessage dengan bentuk hasil', () => {
    expect(dokumen).toContain('postMessage')
    expect(dokumen).not.toContain('document.write')
    expect(dokumen).not.toContain('innerHTML')
  })
})

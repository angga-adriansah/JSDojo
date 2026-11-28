/**
 * Penjalan kode untuk LINGKUNGAN TES saja.
 *
 * KENAPA BERKAS INI TERPISAH DAN TIDAK BOLEH DIPAKAI DI APLIKASI:
 *   Di produksi, kode pemain HANYA berjalan di browser di dalam
 *   `<iframe sandbox="allow-scripts">` + Web Worker (desain v4 §7.2). Server
 *   tidak pernah menjalankan kode pemain — itu janji keamanan, bukan
 *   preferensi.
 *
 *   Pagar kualitas §8 menuntut hal yang berbeda: solusi acuan dan jawaban
 *   keliru harus benar-benar DIJALANKAN untuk membuktikan pemeriksanya benar.
 *   Itu perlu penjalan kode di Node, dan itu hanya boleh ada di sini.
 *
 *   Karena itu berkas ini:
 *     - hanya diimpor lewat `await import()` di dalam jalur yang dipakai tes;
 *     - memakai `node:vm` dengan konteks TERISOLASI (bukan `eval` global);
 *     - memasang batas waktu, jadi kode yang mengulang tanpa henti tidak
 *       menggantungkan proses tes;
 *     - tidak menyediakan `require`, `fetch`, `process`, atau `fs`.
 *
 *   Bila di masa depan ada yang mengimpor berkas ini dari `src/app/`, itu
 *   tanda janji keamanan dilanggar. `tests/keamanan-periksa.test.ts`
 *   memeriksanya.
 */
import vm from 'node:vm'

import type { Pemeriksa } from './periksa'

/** Batas waktu satu kali menjalankan kode, dalam milidetik. */
const BATAS_MS = 2000

type HasilJalan = {
  log: string[]
  nilai: Record<string, unknown>
  galat?: string
}

function ubahKeTeks(nilai: unknown): string {
  if (typeof nilai === 'string') return nilai
  if (nilai === null) return 'null'
  if (nilai === undefined) return 'undefined'
  if (typeof nilai === 'number' || typeof nilai === 'boolean') return String(nilai)
  try {
    return JSON.stringify(nilai)
  } catch {
    return String(nilai)
  }
}

/**
 * Menjalankan kode di konteks terisolasi dan mengumpulkan hasilnya.
 *
 * `console.log` diganti versi yang menampung ke array — bukan mencetak ke
 * terminal, supaya keluarannya bisa dibandingkan.
 */
function jalankan(kode: string, namaYangDiambil: string[]): HasilJalan {
  const log: string[] = []
  const nilai: Record<string, unknown> = {}

  const consolePalsu = {
    log: (...argumen: unknown[]) => {
      // Sama seperti console.log asli: beberapa argumen digabung dengan spasi.
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    error: (...argumen: unknown[]) => {
      log.push(argumen.map(ubahKeTeks).join(' '))
    },
    warn: () => {},
    info: () => {},
  }

  const kotak = {
    console: consolePalsu,
    // Tidak ada require, process, fetch, fs — hanya yang dibutuhkan materi
    // P1–M7. Percobaan memakai yang tidak ada akan melempar galat, dan itu
    // memang yang diinginkan.
  } as Record<string, unknown>

  const konteks = vm.createContext(kotak)

  try {
    const skrip = new vm.Script(kode, { filename: 'kode-pemain.js' })
    skrip.runInContext(konteks, { timeout: BATAS_MS })
  } catch (e) {
    return { log, nilai, galat: e instanceof Error ? e.message : String(e) }
  }

  for (const nama of namaYangDiambil) {
    try {
      // PEMBEDAAN YANG DIPAKAI (dua syarat, keduanya diukur di
      // scripts/_uji-vm.mjs — bukan diperkirakan):
      //
      //   syarat 1: `globalThis[nama]` harus undefined
      //             -> menolak `nama = "Budi"` (tanpa deklarasi) dan `var`,
      //                karena keduanya menempel di objek global.
      //                Terukur: tanpa deklarasi => "string", `let` => "undefined".
      //
      //   syarat 2: menyentuh `nama` langsung TIDAK boleh melempar
      //             -> membedakan "dideklarasikan tapi kosong" dari "tidak ada".
      //                Terukur: `let alamat` => ok:undefined (tidak melempar),
      //                sedangkan nama yang tidak pernah ada => ReferenceError.
      //                Ini sebabnya `typeof` TIDAK dipakai: `typeof alamat`
      //                menghasilkan "undefined" untuk kedua keadaan, jadi ia
      //                menyamakan dua kesalahan yang perbaikannya berbeda.
      const diGlobal = vm.runInContext(`typeof globalThis[${JSON.stringify(nama)}]`, konteks, {
        timeout: BATAS_MS,
      })
      if (diGlobal !== 'undefined') continue

      const diambil = vm.runInContext(nama, konteks, { timeout: BATAS_MS })
      // Disalin lewat JSON supaya nilainya tidak memegang referensi ke
      // konteks sandbox setelah selesai. `undefined` dipertahankan apa adanya.
      nilai[nama] = diambil === undefined ? undefined : JSON.parse(JSON.stringify(diambil) ?? 'null')
    } catch {
      // Melempar ReferenceError = variabelnya memang tidak pernah
      // dideklarasikan. Pemeriksa akan melaporkannya sebagai tidak ditemukan.
    }
  }

  return { log, nilai }
}

/**
 * Menjalankan kode lalu memeriksanya. Dipakai HANYA oleh tes pagar kualitas.
 *
 * KENAPA VARIABEL DIAMBIL DENGAN `typeof` DULU:
 *   Pada percobaan pertama, `nama = "Budi"` (tanpa `let`) LULUS, karena di
 *   dalam `vm` penetapan tanpa deklarasi menjadi properti global, sehingga
 *   `runInContext('nama')` menemukannya. Akibatnya pemeriksa tidak bisa
 *   membedakan "membuat variabel" dari "menempel properti di objek global" —
 *   padahal materi P1 justru mengajarkan `let`. Karena itu keberadaan
 *   variabel diperiksa dengan `typeof`, yang MELOMPAR galat untuk nama yang
 *   benar-benar belum pernah dideklarasikan.
 */
export async function jalankanKodeUntukUji(
  pemeriksa: Pemeriksa,
  kode: string,
): Promise<{ lulus: boolean; pesan?: string }> {
  const namaDiambil =
    pemeriksa.tipe === 'nilai'
      ? [pemeriksa.nama]
      : pemeriksa.tipe === 'banyak'
        ? pemeriksa.semua.map((s) => s.nama)
        : []
  const hasil = jalankan(kode, namaDiambil)

  if (hasil.galat) {
    return { lulus: false, pesan: `Kode berhenti karena galat: ${hasil.galat}` }
  }

  if (pemeriksa.tipe === 'console') {
    const harapan = pemeriksa.urutan
    const dapat = hasil.log
    const n = Math.max(harapan.length, dapat.length)
    for (let i = 0; i < n; i += 1) {
      if (harapan[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya tidak ada.` }
      }
      if (dapat[i] === undefined) {
        return { lulus: false, pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}".` }
      }
      if (harapan[i] !== dapat[i]) {
        return {
          lulus: false,
          pesan: `Keluaran ke-${i + 1} seharusnya "${harapan[i]}", tetapi "${dapat[i]}".`,
        }
      }
    }
    return { lulus: true }
  }

  if (pemeriksa.tipe === 'nilai' || pemeriksa.tipe === 'banyak') {
    const daftar = pemeriksa.tipe === 'nilai' ? [pemeriksa] : pemeriksa.semua
    for (const satu of daftar) {
      if (!(satu.nama in hasil.nilai)) {
        return { lulus: false, pesan: `Variabel "${satu.nama}" tidak ditemukan.` }
      }
      const dapat = hasil.nilai[satu.nama]
      if (typeof dapat !== typeof satu.harapan) {
        return {
          lulus: false,
          pesan: `Variabel "${satu.nama}" seharusnya bertipe ${typeof satu.harapan}, tetapi ${typeof dapat}.`,
        }
      }
      if (dapat !== satu.harapan) {
        return {
          lulus: false,
          pesan: `Variabel "${satu.nama}" seharusnya ${ubahKeTeks(satu.harapan)}, tetapi ${ubahKeTeks(dapat)}.`,
        }
      }
    }
    return { lulus: true }
  }

  // Pemeriksa DOM tidak bisa dijalankan di Node tanpa DOM. Tes pagar kualitas
  // memeriksa pemeriksa DOM lewat jalur jsdom (lihat tests/periksa-dom.test.ts).
  return { lulus: true }
}

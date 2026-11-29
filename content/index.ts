/**
 * Pendaftar modul konten.
 *
 * SETIAP MATERI YANG SUDAH DITULIS WAJIB DIDAFTARKAN DI SINI.
 * `tests/konten.test.ts` memeriksa bahwa ke-16 materi di
 * `content/daftar-materi.ts` punya modul terdaftar, jadi materi yang lupa
 * didaftarkan akan GAGAL, bukan diam-diam hilang dari aplikasi.
 *
 * URUTAN PENTING: `semuaModul` dipakai seed database, dan `Level.id` dibentuk
 * dari `kode` + `nomor`, jadi urutannya tidak memengaruhi id. Tetap dijaga
 * urut supaya keluaran seed bisa dibaca manusia.
 */
import type { MateriKonten } from '@/lib/tipe'

import { P1 } from './p1-variabel'
import { P2 } from './p2-operator'
import { P3 } from './p3-percabangan'
import { P4 } from './p4-perulangan'
import { p5 as P5 } from './p5-fungsi'
import { P6 } from './p6-array'
import { P7 } from './p7-object'
import { P8 } from './p8-ujian-pemula'

// TINGKATAN 2 — MID
import { M1 } from './m1-fungsi-lanjutan'
import { M2 } from './m2-array-lanjutan'
import { M3 } from './m3-dom'
import { M4 } from './m4-dom-buat-hapus'
import { M5 } from './m5-event'
import { M6 } from './m6-async'
import { M7 } from './m7-fetch'
import { M8 } from './m8-ujian-mid'

export const semuaModul: MateriKonten[] = [
  P1,
  P2,
  P3,
  P4,
  P5,
  P6,
  P7,
  P8,
  M1,
  M2,
  M3,
  M4,
  M5,
  M6,
  M7,
  M8,
]

/** Mencari modul berdasarkan kode materi. `undefined` bila belum ditulis. */
export function cariModul(kode: string): MateriKonten | undefined {
  return semuaModul.find((m) => m.kode === kode)
}

/** Jumlah level yang sudah benar-benar ditulis, untuk ditampilkan di beranda. */
export const JUMLAH_LEVEL_SIAP = semuaModul.reduce((n, m) => n + m.level.length, 0)

/*
 * PENJAGA: teks SKRIP_WORKER harus SAH sebagai JavaScript.
 *
 * ==================================================================
 * KENAPA TES INI ADA
 * ==================================================================
 *
 * `src/lib/sandbox/skrip-worker.ts` menyimpan skrip Worker sebagai TEMPLATE
 * LITERAL yang dikirim sebagai TEKS ke peramban. Akibatnya:
 *
 *   - `tsc` TIDAK BISA menangkap cacat sintaks di dalamnya: bagi pemeriksa tipe
 *     isinya hanya string.
 *   - Tes render JSDOM tidak menjalankannya.
 *   - Yang menangkapnya hanya pemain, saat level dimainkan.
 *
 * Itu yang terjadi: escape `\'` di dalam blok `pengambil` DIBUANG oleh template
 * literal, sehingga teks yang sampai ke peramban berisi
 *
 *     ' !== 'undefined') { __kumpul['
 *
 * dan SELURUH jawaban benar P5 ditolak dengan
 * "Unexpected identifier 'undefined'". 408 tes Node lulus semua.
 * Rinciannya: `docs/catatan/cacat-pengambil-p5.md`.
 *
 * Tes ini menutup celah itu: ia MENG-EVALUASI isi worker sebagai JavaScript,
 * lalu menjalankan satu kasus `panggil` sungguhan. Cacat sekelas itu akan
 * gagal di sini, bukan di tangan pemain.
 */
import { describe, expect, it } from 'vitest'

import { SKRIP_WORKER } from '@/lib/sandbox/skrip-worker'

/**
 * Menjalankan skrip worker dengan `self` palsu, lalu mengirim satu pesan dan
 * menunggu balasannya. Meniru `onmessage` milik Worker sungguhan.
 */
async function jalankanWorker(data: unknown): Promise<Record<string, unknown>> {
  const hasil: Record<string, unknown>[] = []
  const selfPalsu = {
    postMessage(pesan: Record<string, unknown>) {
      hasil.push(pesan)
    },
    onmessage: null as null | ((e: { data: unknown }) => void),
  }

  // Kalau isinya rusak sebagai teks, baris ini MELEMPAR — dan itu tujuannya.
  const daftar = new Function('self', SKRIP_WORKER) as (s: typeof selfPalsu) => void
  daftar(selfPalsu)

  expect(selfPalsu.onmessage, 'worker tidak memasang self.onmessage').toBeTypeOf('function')
  selfPalsu.onmessage?.({ data })

  // Balasan dikirim setelah janji selesai.
  for (let i = 0; i < 100; i += 1) {
    if (hasil.length > 0) break
    await new Promise((r) => setTimeout(r, 10))
  }

  expect(hasil.length, 'worker tidak mengirim balasan').toBeGreaterThan(0)
  return hasil[0]
}

describe('SKRIP_WORKER sah sebagai JavaScript', () => {
  it('bisa dievaluasi tanpa galat sintaks', () => {
    expect(() => new Function('self', SKRIP_WORKER)).not.toThrow()
  })

  /*
    ESCAPE YANG DIBUANG ADALAH SEBAB CACAT ASLINYA.

    Di dalam template literal, `\'` menjadi `'`. Kalau ada yang menulis escape
    itu lagi di dalam skrip, teksnya akan rusak tanpa satu pun galat kompilasi.
    Tes di atas sudah menangkapnya, tetapi tes ini menyebut SEBABNYA supaya
    orang yang membacanya langsung tahu apa yang harus diperbaiki.
  */
  it('tidak memakai escape kutip-tunggal yang dibuang template literal', () => {
    // `\\'` di sumber menjadi `\'` di runtime; `\\u0022` adalah bentuk yang benar.
    expect(
      SKRIP_WORKER.includes("\\'"),
      "skrip worker memakai escape \\' — di dalam template literal ia DIBUANG. Pakai \\u0022.",
    ).toBe(false)
  })

  /*
    DEKLARASI FUNGSI TIDAK ADA DI GLOBAL OBJECT — dan ini bukan teori.

    `function sapa() {}` di tingkat atas TIDAK menjadi properti global. Karena
    itu pemanggilan fungsi pemain HARUS terjadi di dalam lingkup yang sama
    dengan kodenya, bukan lewat `globalThis[nama]`. Versi pertama memakai
    `globalThis` dan hasilnya selalu "__bukan_fungsi__" walau fungsinya ada.
  */
  it('memanggil fungsi yang dideklarasikan dengan function (bukan hanya arrow)', async () => {
    const balasan = await jalankanWorker({
      kode: 'function sapa() {\n  return "halo"\n}',
      namaAmbil: [],
      dengan: {},
      panggil: { fungsi: 'sapa', argumen: [] },
    })

    expect(balasan.galat).toBeNull()
    expect(balasan.nilai).toMatchObject({ __hasil: 'halo' })
  })

  it('memakai hasil terbaru untuk setiap bahan yang berbeda', async () => {
    const kode = 'function kaliDua(angka) {\n  return angka * 2\n}'
    const satu = await jalankanWorker({ kode, namaAmbil: [], dengan: {}, panggil: { fungsi: 'kaliDua', argumen: [7] } })
    const dua = await jalankanWorker({ kode, namaAmbil: [], dengan: {}, panggil: { fungsi: 'kaliDua', argumen: [-3] } })

    expect(satu.nilai).toMatchObject({ __hasil: 14 })
    expect(dua.nilai).toMatchObject({ __hasil: -6 })
  })
})

describe('SKRIP_WORKER menjalankan pemeriksa panggil', () => {
  it('memanggil fungsi pemain dan menyimpan hasilnya di __hasil', async () => {
    const balasan = await jalankanWorker({
      kode: 'const kaliTiga = (angka) => angka * 3',
      namaAmbil: [],
      dengan: {},
      panggil: { fungsi: 'kaliTiga', argumen: [4] },
    })

    expect(balasan.galat).toBeNull()
    expect(balasan.nilai).toMatchObject({ __hasil: 12 })
  })

  it('menandai __bukan_fungsi__ bila fungsinya tidak ada', async () => {
    const balasan = await jalankanWorker({
      kode: 'let x = 5',
      namaAmbil: [],
      dengan: {},
      panggil: { fungsi: 'tidakAda', argumen: [1] },
    })

    expect(balasan.nilai).toMatchObject({ __hasil: '__bukan_fungsi__' })
  })

  /*
    VARIABEL SUNTIKAN HARUS SAMPAI — cacat lama yang juga hanya terlihat di
    peramban: `dengan` hilang di satu perbatasan postMessage, sehingga
    `if (umur >= 17)` tidak pernah benar dan jawaban yang BENAR ditolak.
  */
  it('meneruskan variabel suntikan sebagai parameter', async () => {
    const balasan = await jalankanWorker({
      kode: 'let hasil = jumlah * 2',
      namaAmbil: ['hasil'],
      dengan: { jumlah: 21 },
      panggil: null,
    })

    expect(balasan.galat).toBeNull()
    expect(balasan.nilai).toMatchObject({ hasil: 42 })
  })

  it('mengambil variabel yang ditulis pemain', async () => {
    const balasan = await jalankanWorker({
      kode: 'let nama = "Budi"',
      namaAmbil: ['nama'],
      dengan: {},
      panggil: null,
    })

    expect(balasan.galat).toBeNull()
    expect(balasan.nilai).toMatchObject({ nama: 'Budi' })
  })
})

/**
 * PAGAR UNTUK PERBATASAN postMessage — tempat lahirnya cacat "variabel soal
 * tidak pernah sampai ke kode pemain".
 *
 * ============================================================================
 * MENGAPA BERKAS INI ADA
 * ============================================================================
 *
 * Data untuk kode pemain harus melewati DUA perbatasan sebelum ia berguna:
 *
 *   1. halaman induk  →  iframe      (`jalankan.ts`, lewat `contentWindow`)
 *   2. iframe         →  worker      (`dokumen.ts`, lewat `pekerja.postMessage`)
 *
 * Cacat yang pernah terjadi: perbatasan (2) hanya meneruskan `kode` dan
 * `namaAmbil`, sedangkan `dengan` (nilai suntikan soal) TIDAK disebut. Halaman
 * mengirim 3 kondisi dengan benar, `buatPenjalan` meneruskan dengan benar, dan
 * skrip worker juga sudah benar — yang hilang hanya satu properti di
 * persimpangan. Akibatnya `umur` selalu `undefined`, cabang `if` tidak pernah
 * dijalankan, `console.log` di dalamnya tidak pernah tercetak, dan jawaban
 * BENAR ditolak dengan "variabel umur belum dibuat".
 *
 * Seluruh 360 tes saat itu LULUS, karena:
 *   - tes sandbox memanggil skrip worker LANGSUNG (tidak lewat perbatasan (2)),
 *   - tes render (jsdom) tidak menjalankan sandbox sama sekali.
 *
 * Karena itu berkas ini TIDAK menguji perilaku JavaScript; ia menguji BAHWA
 * TIDAK ADA DATA YANG HILANG DI PERSIMPANGAN. Itu jenis pemeriksaan yang tidak
 * bisa ditangkap oleh tes unit biasa.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { buatDokumenSandbox } from '@/lib/sandbox/dokumen'

const AKAR = path.resolve(__dirname, '..')
const isiDokumen = readFileSync(path.join(AKAR, 'src/lib/sandbox/dokumen.ts'), 'utf8')
const isiJalankan = readFileSync(path.join(AKAR, 'src/lib/sandbox/jalankan.ts'), 'utf8')
const isiWorker = readFileSync(path.join(AKAR, 'src/lib/sandbox/skrip-worker.ts'), 'utf8')

const dokumen = buatDokumenSandbox('/* skrip worker tiruan */')

/** Isi yang dikirim iframe ke worker, sebagai potongan kode sumber. */
function potonganPostMessageKeWorker(): string {
  const semua = dokumen.match(/pekerja\.postMessage\(\{([\s\S]*?)\}\)/g)
  expect(semua, 'tidak ada pekerja.postMessage({...}) di dokumen sandbox').not.toBeNull()
  /*
    PILIH YANG BENAR-BENAR BERISI `pekerja`, JANGAN YANG TERAKHIR.

    Versi pertama tes ini mengambil `cocok[cocok.length - 1]`, dan itu bekerja
    selama hanya ada satu blok `pekerja.postMessage`. Begitu pemeriksa
    `panggil` ditambahkan, regex menjadi rakus-lunak dan ikut menangkap
    `window.parent.postMessage({ jenis: 'siap' } — blok yang TIDAK berisi
    `pekerja`. Tes lalu memeriksa blok yang salah dan melaporkan "dengan tidak
    diteruskan" padahal diteruskan.

    Yang dipakai sekarang: blok yang memuat kata `kode`, karena pesan ke worker
    selalu membawa kode pemain.
  */
  const pekerja = semua!.filter((s) => /\bkode\s*:/.test(s))
  expect(pekerja.length, 'tidak ada pekerja.postMessage yang membawa kode').toBeGreaterThan(0)
  return pekerja[pekerja.length - 1]
}

describe('perbatasan iframe → worker: semua data kode pemain ikut terkirim', () => {
  it('`kode` diteruskan ke worker', () => {
    expect(potonganPostMessageKeWorker()).toMatch(/kode\s*:/)
  })

  it('`namaAmbil` diteruskan ke worker', () => {
    expect(potonganPostMessageKeWorker()).toMatch(/namaAmbil\s*:/)
  })

  it('`dengan` (nilai suntikan soal) diteruskan ke worker — cacat yang pernah terjadi', () => {
    /*
      INI TES INTI.

      Baris yang diperiksa dulu berbunyi:
        pekerja.postMessage({ kode: data.kode, namaAmbil: data.namaAmbil || [] })
      `dengan` tidak disebut, sehingga nilai suntikan hilang di perbatasan ini.
      Tes ini gagal pada versi itu, dan itulah tujuannya.
    */
    expect(potonganPostMessageKeWorker()).toMatch(/dengan\s*:/)
  })

  it('nilai `dengan` diambil dari pesan induk, bukan dari objek kosong', () => {
    const potongan = potonganPostMessageKeWorker()
    expect(potongan).toMatch(/dengan\s*:\s*data\.dengan/)
  })

  it('`panggil` (pemeriksa materi Fungsi) diteruskan ke worker', () => {
    /*
      Bentuk cacat yang SAMA dengan `dengan` di atas, dan alasannya sama:
      pemeriksa `panggil` hanya berguna kalau namanya sampai ke worker. Kalau
      properti ini hilang di persimpangan, worker menerima null, fungsi pemain
      tidak pernah dipanggil, dan jawaban BENAR terlihat seperti kode kosong —
      tanpa galat apa pun, sehingga tidak ada yang curiga.
    */
    expect(potonganPostMessageKeWorker()).toMatch(/panggil\s*:/)
  })

  it('nilai `panggil` diambil dari pesan induk', () => {
    expect(potonganPostMessageKeWorker()).toMatch(/panggil\s*:\s*data\.panggil/)
  })
})

describe('perbatasan induk → iframe: semua data kode pemain ikut terkirim', () => {
  it('`postMessage` di jalankan.ts membawa kode, namaAmbil, dan dengan', () => {
    /*
      POLA TIDAK BOLEH MENGUNCI FORMAT BARIS.

      Versi pertama: /postMessage\(\{([\s\S]*?)\}, '\*'\)/ — dan ia gagal saat
      pemanggilan ditulis beberapa baris (pemeriksa `panggil` menambah satu
      argumen, sehingga barisnya jadi panjang). Yang diuji adalah DATA yang
      dikirim, bukan letak baris barunya. Jadi `\s*` dipakai di sekitar objek.
    */
    const cocok = isiJalankan.match(/postMessage\(\s*\{([\s\S]*?)\}\s*,\s*'\*'/)
    expect(cocok, 'postMessage induk tidak ditemukan').not.toBeNull()
    const isi = cocok![1]

    expect(isi, 'kode tidak dikirim').toMatch(/\bkode\b/)
    expect(isi, 'namaAmbil tidak dikirim').toMatch(/\bnamaAmbil\b/)
    expect(isi, 'dengan tidak dikirim').toMatch(/\bdengan\b/)
    expect(isi, 'panggil tidak dikirim').toMatch(/\bpanggil\b/)
  })
})

describe('worker: membaca ketiga data itu dari pesan', () => {
  it('worker membaca e.data.dengan', () => {
    expect(isiWorker).toMatch(/e\.data\.dengan/)
  })

  it('worker membaca e.data.namaAmbil', () => {
    expect(isiWorker).toMatch(/e\.data\.namaAmbil/)
  })

  it('variabel suntikan menjadi PARAMETER fungsi, bukan variabel di luar', () => {
    // Kalau ia hanya variabel di luar, `let umur = ...` milik pemain akan
    // menutupinya dan kedua jalan jadi sama — pemeriksa jadi tidak bermakna.
    expect(isiWorker).toMatch(/async function \(' \+/)
  })
})

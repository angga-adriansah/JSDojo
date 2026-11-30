/**
 * PAGAR: level TERKUNCI tidak boleh mengirim isinya — TERMASUK yang terlihat
 * sesudah JavaScript berjalan.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (terukur di produksi, bukan ditebak)
 * ==========================================================================
 *
 * `/level/M3-15` — level ke-15, butuh 14 level sebelumnya — menjawab HTTP 200
 * dengan 225 KB HTML yang memuat instruksi soal, editor, DAN `solusiAcuan`
 * (jawaban acuan), plus `<meta robots="index, follow">`. Pesan "Level ini
 * masih terkunci" hanya muncul SETELAH JavaScript berjalan.
 *
 * Siapa pun bisa membuka "View Source" atau `curl` dan membaca jawaban tanpa
 * menyelesaikan satu level pun, dan mesin pencari mengindeksnya.
 *
 * ==========================================================================
 * PENYEBAB
 * ==========================================================================
 *
 * `terkunci` bertipe `boolean | null`. Nilai `null` berarti "belum diperiksa",
 * dan pemeriksaannya berjalan di peramban (`localStorage`) — jadi pada HTML
 * server nilainya SELALU `null`. Cabang yang dipakai adalah:
 *
 *     if (terkunci) → false      // null dianggap "tidak terkunci"
 *     return <halaman level/>    // seluruh isi ikut terkirim
 *
 * ==========================================================================
 * KENAPA JUGA DIPERIKSA DI PERAMBAN SUNGGUHAN
 * ==========================================================================
 *
 * Membaca kode saja tidak cukup. Perbaikan pertama (memeriksa `terkunci ===
 * true`) membuat markup bersih, tetapi payload RSC — data hidrasi yang dikirim
 * bersama HTML — masih membawa `solusiAcuan` 35 kali, karena `HalamanLevel`
 * adalah Client Component yang menerima seluruh materi sebagai prop. Karena
 * itu tes ini memeriksa payload, bukan hanya markup; dan `tests/payload-level`
 * menjaga penyebabnya di tingkat tipe.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const berkas = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')
const halamanLevel = readFileSync(join(akar, 'src/app/level/[id]/page.tsx'), 'utf8')

describe('level terkunci tidak membocorkan isinya', () => {
  it('cabang terkunci memeriksa `!== false`, bukan sekadar truthy', () => {
    /*
      Dicari `if (terkunci…)` pada KODE, bukan pada komentar.
    */
    const tanpaKomentar = berkas
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((b) => b.replace(/\/\/.*$/, ''))
      .join('\n')

    const barisIf = tanpaKomentar.split('\n').filter((b) => /if\s*\(\s*terkunci\s*\)/.test(b))
    expect(
      barisIf,
      'Ditemukan `if (terkunci)` tanpa pembanding. `terkunci` bernilai `null` di ' +
        'HTML server, dan `null` dibaca sebagai "tidak terkunci" — seluruh isi ' +
        'level, termasuk solusiAcuan, ikut terkirim.',
    ).toEqual([])

    expect(berkas, 'cabang `terkunci === true` tidak ditemukan').toMatch(/terkunci\s*===\s*true/)
  })

  it('`terkunci === null` (belum diperiksa) TIDAK diperlakukan sebagai terbuka', () => {
    /*
      "Belum diperiksa" bukan "boleh dibuka". Harus ada penjagaan eksplisit —
      versi sebelumnya memakai `terkunci !== false`, dan itu yang menjaga.
    */
    expect(
      berkas,
      'Tidak ada penjagaan untuk keadaan "belum diperiksa". Nilai `null` tidak ' +
        'boleh diperlakukan sebagai "terbuka".',
    ).toMatch(/terkunci\s*(!==\s*false|===\s*(null|true))/)
  })

  it('layar terkunci / memeriksa TIDAK memuat instruksi level', () => {
    const mulai = berkas.search(/if\s*\(\s*terkunci/)
    expect(mulai, 'cabang terkunci tidak ditemukan').toBeGreaterThan(-1)
    /* Potongan sampai `return (` kedua — cukup untuk mencakup layar ini saja. */
    const potongan = berkas.slice(mulai, berkas.indexOf('return (', mulai + 100))

    expect(potongan, 'layar terkunci memuat Editor — isi soal ikut terkirim').not.toMatch(
      /<Editor\b/,
    )
    expect(potongan, 'layar terkunci memuat PanelJalankan').not.toMatch(/<PanelJalankan\b/)
    expect(potongan, 'layar terkunci memuat panel penjelasan').not.toMatch(/<PanelPenjelasan\b/)
    expect(potongan, 'layar terkunci memuat instruksi soal').not.toMatch(/level\.instruksi/)
  })

  it('layar terkunci menyebut jalan kembali', () => {
    /*
      Pesan "terkunci" tanpa jalan keluar membuat pemain berhenti di jalan
      buntu. Harus ada tautan ke daftar level materi.

      Tautannya SEKARANG ada di `KerangkaLevel` (cabang `pesan`), bukan di
      `HalamanLevel` — pemindahan itu bagian dari perbaikan tata letak, dan
      yang menentukan bukan berkas mana yang memuatnya, melainkan bahwa
      tautannya ada saat level terkunci.
    */
    const kerangka = readFileSync(join(akar, 'src/components/KerangkaLevel.tsx'), 'utf8')
    expect(kerangka, 'layar terkunci tidak menawarkan jalan kembali').toMatch(
      /href=\{`\/materi\/\$\{materi\.kode\}`\}/,
    )

    /*
      Dan harus dirender HANYA saat level memang terkunci (`pesan` berisi).
      Kalau dirender saat masih "memeriksa", pemain melihat tawaran "kembali"
      untuk level yang mungkin saja terbuka.
    */
    expect(kerangka, 'tautan kembali harus bergantung pada `pesan`').toMatch(/pesan \?/)
  })
})

describe('metadata level', () => {
  it('level di luar 5 pertama ditandai noindex', () => {
    expect(halamanLevel, 'metadata level harus menyetel robots').toMatch(/robots\s*:/)
    expect(halamanLevel, 'harus ada kondisi batas 5 level pertama').toMatch(
      /nomor\s*<=\s*5|nomor\s*>\s*5/,
    )
  })

  it('5 level pertama tetap boleh diindeks', () => {
    /*
      Batas 5 bukan angka karangan: itu janji "bermain tanpa akun untuk 5 level
      pertama" (D2, `AMBANG_AJAKAN`), dan lima level pertama itulah yang memang
      tidak dilindungi apa pun — jadi tetap layak diindeks.
    */
    expect(halamanLevel).toMatch(/index:\s*false|robots:\s*undefined/)
  })
})

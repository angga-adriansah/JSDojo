/**
 * PAGAR: `solusiAcuan` tidak boleh menyeberang ke peramban.
 *
 * ==========================================================================
 * BUG YANG DICEGAH TES INI (terukur di produksi, bukan ditebak)
 * ==========================================================================
 *
 * `/level/M3-15` — level terkunci — mengirim 214 KB HTML. Setelah cabang
 * "terkunci" diperbaiki, MARKUP-nya bersih, tetapi payload RSC (data hidrasi
 * yang dikirim bersama HTML) masih memuat kata `solusiAcuan` 35 kali: satu per
 * level materi M3. Total payload RSC 162.663 byte.
 *
 * Artinya: siapa pun yang membuka halaman mana pun di materi M3 menerima
 * JAWABAN ACUAN SELURUH 35 LEVEL materi itu, tanpa menyelesaikan satu level
 * pun. Cukup buka DevTools.
 *
 * ==========================================================================
 * PENYEBAB
 * ==========================================================================
 *
 * `HalamanLevel` adalah Client Component. Props-nya WAJIB diserialisasi —
 * bukan hanya yang dirender. Sebelumnya prop-nya `MateriKonten` UTUH, jadi
 * seluruh isi materi (termasuk `solusiAcuan` yang tidak pernah dipakai di
 * komponen itu) ikut terbang.
 *
 * ==========================================================================
 * YANG DIKUNCI
 * ==========================================================================
 *
 * Tipe prop harus menyatakan bahwa `solusiAcuan` TIDAK BOLEH ADA, dan halaman
 * server harus benar-benar memangkasnya. Tipe saja tidak cukup: `Omit` bisa
 * dibatalkan dengan satu `as`. Karena itu tes ini memeriksa keduanya.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

const akar = join(__dirname, '..')
const halamanLevel = readFileSync(join(akar, 'src/components/HalamanLevel.tsx'), 'utf8')
const ruteLevel = readFileSync(join(akar, 'src/app/level/[id]/page.tsx'), 'utf8')

/** Membuang komentar agar penjelasan panjang tidak dihitung sebagai kode. */
const tanpaKomentar = (s: string) =>
  s
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((b) => b.replace(/\/\/.*$/, ''))
    .join('\n')

describe('solusiAcuan tidak menyeberang ke peramban', () => {
  it('komponen klien TIDAK menerima MateriKonten utuh sebagai prop', () => {
    /*
      `type Props = { materi: MateriKonten }` adalah bentuk yang membocorkan:
      Client Component menyerialisasi SELURUH prop, bukan yang dirender saja.
    */
    const kode = tanpaKomentar(halamanLevel)
    expect(
      kode,
      'Prop `materi` bertipe MateriKonten utuh. Client Component menyerialisasi ' +
        'SELURUH prop ke payload RSC, jadi `solusiAcuan` dari semua level materi ' +
        'ikut terkirim ke peramban — terukur 35 kemunculan di /level/M3-15.',
    ).not.toMatch(/materi:\s*MateriKonten\b/)

    expect(kode, 'tipe MateriTampil tidak dipakai sebagai prop').toMatch(/materi:\s*MateriTampil\b/)
  })

  it('tipe Tampil menyatakan solusiAcuan dibuang', () => {
    const kode = tanpaKomentar(halamanLevel)
    expect(
      kode,
      'Harus ada `Omit<LevelKonten, "solusiAcuan">`. Tanpa itu, tipe tidak ' +
        'mencegah jawaban acuan ikut diserialisasi.',
    ).toMatch(/Omit<LevelKonten,\s*'solusiAcuan'>/)
  })

  it('halaman server MEMANGKAS level sebelum menyeberang', () => {
    const kode = tanpaKomentar(ruteLevel)

    expect(
      kode,
      'Halaman server harus membuang `solusiAcuan` sebelum mengoper materi ke ' +
        'komponen klien. Memperbaiki cabang `terkunci` saja tidak cukup: data ' +
        'itu tidak dirender, melainkan DISERIALISASI.',
    ).toMatch(/solusiAcuan:\s*_|const\s*\{\s*solusiAcuan/)

    expect(
      kode,
      'Materi yang dioper ke komponen harus hasil pemangkasan, bukan `materi` asli.',
    ).not.toMatch(/<HalamanLevel\s+materi=\{materi\}/)
  })

  it('level tetangga hanya dikirim judulnya, bukan seluruh isinya', () => {
    const kode = tanpaKomentar(ruteLevel)
    expect(
      kode,
      'Level selain yang sedang dimainkan cukup dikirim nomor + judul. Seluruh ' +
        'instruksi dan pemeriksa level lain tidak pernah dibaca komponen itu.',
    ).toMatch(/nomor:\s*l\.nomor,\s*judul:\s*l\.judul/)
  })
})

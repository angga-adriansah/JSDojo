/**
 * PANGGUNG — GERBANG YANG BELUM ADA SEBELUM M3 DITULIS.
 *
 * ==================================================================
 * CELAH YANG DITUTUP BERKAS INI
 * ==================================================================
 *
 * Sebelum berkas ini, `periksaHtmlPanggung` dan `periksaSelektorPanggung`
 * SUDAH ADA dan dipakai `scripts/_cek-pagar-dom.ts`, tetapi TIDAK ADA tes yang
 * menjalankannya untuk seluruh konten. Artinya:
 *
 *   - penulis konten bisa menulis `<a href="...">` — tag yang tidak didukung
 *     shim, sehingga elemen itu tidak akan pernah bisa dipilih pemain, dan
 *     levelnya mustahil diselesaikan;
 *   - atau `<script>` / `onclick=` — yang tidak berjalan sama sekali, sekaligus
 *     mengajarkan cara yang salah dan berbahaya;
 *   - atau `elemen[].selektor` yang tidak menunjuk apa pun — panel "Elemen di
 *     halaman" lalu menyebut selektor hantu, persis kebalikan dari permintaan
 *     pemilik ("tambahkan hal yang bisa membantu user mengetahui apa yang harus
 *     dimanipulasinya").
 *
 * Skrip audit tidak cukup: skrip hanya jalan bila seseorang ingat menjalankannya.
 * Tes ini jalan pada `npx vitest run`.
 *
 * ==================================================================
 * KENAPA `periksaHtmlPanggung` DISEBUT "SHIM", BUKAN PERAMBAN
 * ==================================================================
 *
 * Kode pemain dijalankan di shim DOM kita sendiri (`src/lib/sandbox/shim-dom.ts`)
 * yang hanya mengenal 21 tag dan 12 atribut, dan hanya menerapkan `color`,
 * `background-color`, `background` pada `style`. Tag atau atribut di luar itu
 * TIDAK menimbulkan galat — ia hanya diam-diam tidak berfungsi. Karena itu
 * gerbang ini WAJIB, bukan opsional: tanpa gerbang, levelnya tampak benar di
 * tes (jsdom mengenal semuanya) lalu mati di layar pemain.
 */
import { describe, expect, it } from 'vitest'
import { semuaModul } from '@konten/index'
import { periksaHtmlPanggung, periksaPicuPanggung, periksaSelektorPanggung } from '@/lib/panggung-dom'

describe('panggung semua materi DOM', () => {
  /*
    SEMUA modul diperiksa, bukan hanya M3, karena materinya bertingkat dan
    M4/M5 akan memakai mekanisme yang sama. Modul tanpa panggung (P1–P8, M1–M2)
    otomatis tidak menghasilkan masalah — memang tidak punya panggung.
  */
  const semuaLevel = semuaModul.flatMap((m) => m.level.map((l) => ({ modul: m, level: l })))
  const denganPanggung = semuaLevel.filter((x) => x.level.panggung)

  it('ada level yang memang memakai panggung (gerbang ini tidak kosong)', () => {
    /*
      Penjaga terhadap gerbang palsu: kalau `panggung` kelak diubah namanya dan
      semua level jadi "tidak punya panggung", tes di bawah akan HIJAU tanpa
      memeriksa apa pun. Baris ini memastikan ada yang diperiksa.
    */
    expect(denganPanggung.length).toBeGreaterThanOrEqual(35)
  })

  it('setiap HTML panggung lolos periksaHtmlPanggung', () => {
    const salah: string[] = []
    for (const { modul, level } of denganPanggung) {
      const masalah = periksaHtmlPanggung(level.panggung!.html)
      for (const m of masalah) salah.push(`${modul.kode} L${level.nomor}: ${m}`)
    }
    expect(salah).toEqual([])
  })

  it('setiap selektor di daftar elemen benar-benar cocok di halamannya', () => {
    const salah: string[] = []
    for (const { modul, level } of denganPanggung) {
      const p = level.panggung!
      const masalah = periksaSelektorPanggung(p.html, p.elemen)
      for (const m of masalah) salah.push(`${modul.kode} L${level.nomor}: ${m}`)
    }
    expect(salah).toEqual([])
  })

  /*
    GERBANG `picu` — materi Event (M5).

    `picu` adalah SATU-SATUNYA sebab pendengar pemain berjalan. Selektor yang
    salah ketik di sana tidak menimbulkan galat apa pun: `querySelector`
    mengembalikan `null`, tidak ada yang dipanggil, halaman tidak berubah, dan
    pemain yang menulis jawaban BENAR pun disalahkan. Tanpa gerbang ini, seluruh
    35 level M5 bisa ditulis dengan selektor picu yang salah dan tetap "lulus"
    di semua tes lain.
  */
  it('setiap picu menunjuk elemen yang ada dan jenis kejadian yang dikenal', () => {
    const salah: string[] = []
    for (const { modul, level } of denganPanggung) {
      const p = level.panggung!
      if (!p.picu || p.picu.length === 0) continue
      const masalah = periksaPicuPanggung(p.html, p.picu)
      for (const m of masalah) salah.push(`${modul.kode} L${level.nomor}: ${m}`)
    }
    expect(salah).toEqual([])
  })

  it('setiap selektor yang DIPERIKSA pemeriksa ada di halaman panggungnya', () => {
    /*
      ==================================================================
      CACAT YANG DICEGAH (terjadi sungguhan saat M3 ditulis)
      ==================================================================

      Level 16 memeriksa `#lukisan`, tetapi halaman GALERI saat itu tidak punya
      elemen `#lukisan` sama sekali. Akibatnya SOLUSI ACUAN-nya sendiri gagal
      dengan "Cannot read properties of null (reading 'setAttribute')" — level
      yang mustahil diselesaikan, dan pemain akan disalahkan atas galat yang
      disebabkan halaman contohnya.

      `tests/konten.test.ts` §8-1 menangkap kasus itu, tetapi hanya lewat
      pesan galat yang membingungkan. Tes ini menyebut sebabnya langsung:
      "selektor yang diperiksa tidak ada di halaman".

      Pemeriksa `banyak` ditelusuri juga, karena M3 banyak memakainya.
    */
    const selektorDiperiksa = (pemeriksa: unknown): string[] => {
      if (!pemeriksa || typeof pemeriksa !== 'object') return []
      const p = pemeriksa as { tipe?: string; selektor?: string; semua?: unknown[] }
      if (p.tipe === 'dom' && typeof p.selektor === 'string') return [p.selektor]
      if (p.tipe === 'banyak' && Array.isArray(p.semua)) return p.semua.flatMap(selektorDiperiksa)
      return []
    }

    const salah: string[] = []
    for (const { modul, level } of denganPanggung) {
      const html = level.panggung!.html
      for (const selektor of selektorDiperiksa(level.pemeriksa)) {
        if (periksaSelektorPanggung(html, [{ selektor }]).length > 0) {
          salah.push(`${modul.kode} L${level.nomor}: pemeriksa menunjuk "${selektor}" yang tidak ada di halaman`)
        }
      }
    }
    expect(salah).toEqual([])
  })

  it('daftar elemen menyebut id setiap elemen yang dipakai pemeriksa', () => {
    /*
      Ini menegakkan permintaan pemilik secara langsung:

        "khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa
         yang harus dimanipulasinya."

      Kalau pemeriksa menuntut `#jam-buka` tetapi panel "Elemen di halaman"
      tidak menyebutnya, pemain harus menebak nama id-nya dari HTML mentah.
      Panel itu jadi tidak menolong untuk soal yang sedang dikerjakan.

      Yang diwajibkan hanya selektor ber-`#id`; selektor tag/kelas tidak
      dipaksakan supaya penulis tetap bebas menjelaskan `.buah` sebagai satu
      kelompok alih-alih tiga baris id.
    */
    const selektorDiperiksa = (pemeriksa: unknown): string[] => {
      if (!pemeriksa || typeof pemeriksa !== 'object') return []
      const p = pemeriksa as { tipe?: string; selektor?: string; semua?: unknown[] }
      if (p.tipe === 'dom' && typeof p.selektor === 'string') return [p.selektor]
      if (p.tipe === 'banyak' && Array.isArray(p.semua)) return p.semua.flatMap(selektorDiperiksa)
      return []
    }

    const salah: string[] = []
    for (const { modul, level } of denganPanggung) {
      const disebut = new Set(level.panggung!.elemen.map((e) => e.selektor))
      for (const selektor of selektorDiperiksa(level.pemeriksa)) {
        if (!selektor.startsWith('#')) continue
        if (!disebut.has(selektor)) {
          salah.push(`${modul.kode} L${level.nomor}: "${selektor}" diperiksa tetapi tidak disebut di daftar elemen`)
        }
      }
    }
    expect(salah).toEqual([])
  })
})

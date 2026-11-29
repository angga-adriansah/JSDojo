/**
 * Pemeriksa DOM — membandingkan HTML hasil dengan harapan.
 *
 * KENAPA TIDAK MEMAKAI `querySelector` DI DOKUMEN ASLI:
 *   Di produksi, HTML yang diperiksa berasal dari `<iframe sandbox>` di
 *   browser. Server menerimanya sebagai TEKS. Kalau server memasukkannya ke
 *   DOM sungguhan, skrip di dalamnya bisa berjalan. Karena itu HTML diurai di
 *   wadah yang tidak pernah disisipkan ke dokumen dan tidak menjalankan skrip.
 *
 * ATURAN YANG DIJAGA:
 *   - Selektor yang tidak ditemukan dilaporkan sebagai "elemen tidak ada",
 *     bukan "salah nilai" — dua kesalahan berbeda dengan perbaikan berbeda.
 *   - Nilai dibandingkan sebagai teks yang dirapikan, karena HTML hasil
 *     sandbox sering membawa spasi/baris baru yang tidak disengaja pemain.
 *
 * KUNCI HARAPAN YANG DIKENAL (bukan nama atribut mentah):
 *
 *   teks    isi teks elemen, spasi dirapikan
 *   jumlah  banyaknya elemen yang cocok dengan selektor
 *   kelas   daftar kelas; cocok bila SEMUA kelas yang disebut ada
 *   gaya    properti CSS tertentu ada isinya (mis. `gaya: 'color'`)
 *   nilai   properti `.value` (untuk <input>)
 *   ada     0 = selektor TIDAK BOLEH cocok dengan apa pun; 1 = HARUS cocok
 *
 *   selain itu -> dibaca sebagai ATRIBUT apa adanya (`src`, `alt`, `title`, …)
 *
 * KENAPA `ada` BUKAN `jumlah: 0` (terukur dua kali: M3 level 10, M4 "hapus semua")
 *   `jumlah: 0` MUSTAHIL LULUS. Kode di bawah menolak lebih dulu dengan
 *   "Elemen … tidak ada di halaman hasil" sebelum `jumlah` sempat dibaca —
 *   karena nol cocok berarti tidak ada elemen pertama untuk diperiksa.
 *   Akibatnya level yang memerintahkan "hapus semua" tidak akan pernah bisa
 *   diselesaikan pemain, sekalipun jawabannya benar. `ada: 0` memeriksa
 *   KETIADAAN tanpa melewati pemeriksaan "elemen tidak ada".
 *
 * KENAPA `kelas`/`gaya`/`nilai` PERLU NAMA KHUSUS: sebelumnya `kelas: 'aktif'`
 * dibaca sebagai atribut bernama `kelas`, yang tidak pernah ada di HTML
 * sungguhan (namanya `class`). Akibatnya level yang memeriksa kelas SELALU
 * menolak jawaban benar — kegagalan yang membingungkan karena pemain melihat
 * kelasnya sudah terpasang di layar.
 */
export type HarapanDom = Record<string, string | number>

type Hasil = { lulus: boolean; pesan?: string }

/** Antarmuka minimum yang diperlukan pemeriksa ini dari sebuah dokumen. */
type DokumenMirip = {
  querySelector: (selektor: string) => ElemenMirip | null
  querySelectorAll: (selektor: string) => { length: number; [i: number]: ElemenMirip }
}

type ElemenMirip = {
  textContent: string | null
  children: { length: number } | Element[]
  getAttribute: (nama: string) => string | null
  value?: string
}

/**
 * MENGURAI HTML — DI PERAMBAN DAN DI NODE.
 *
 * ==================================================================
 * CACAT YANG DICEGAH (terukur)
 * ==================================================================
 *
 * Versi pertama memakai `new DOMParser()` tanpa syarat. Di peramban itu benar.
 * Di Node, `DOMParser` TIDAK ADA — dan galatnya tidak menyebut nama fungsinya,
 * karena tertangkap `try/catch` lalu diubah menjadi
 *
 *     "Hasil halaman tidak bisa dibaca."
 *
 * Artinya SETIAP pemeriksaan DOM di tes Node akan gagal dengan pesan yang
 * menyalahkan kode pemain, padahal yang tidak tersedia adalah API-nya. Ini
 * tepat jenis kegagalan yang membuat dua jalur pemeriksa menyimpang.
 *
 * Di Node, `jsdom` sudah dipakai untuk MENJALANKAN kode pemain
 * (`panggung-node.ts`), jadi memakainya untuk MENGURAI juga tidak menambah
 * dependensi baru. `DOMParser` tetap didahulukan bila ada, supaya jalur
 * peramban tidak berubah sama sekali.
 */
async function urai(html: string): Promise<DokumenMirip> {
  if (typeof DOMParser !== 'undefined') {
    // `DOMParser` tidak menjalankan skrip dan tidak memuat gambar, berbeda
    // dengan `innerHTML` pada elemen yang menempel di dokumen.
    return new DOMParser().parseFromString(html, 'text/html') as unknown as DokumenMirip
  }
  const { JSDOM } = await import('jsdom')
  const dom = new JSDOM(`<!DOCTYPE html><html><body>${html}</body></html>`)
  return dom.window.document as unknown as DokumenMirip
}

export async function periksaDom(selektor: string, harapan: HarapanDom, html: string): Promise<Hasil> {
  let dokumen: DokumenMirip
  try {
    dokumen = await urai(html)
  } catch {
    return { lulus: false, pesan: 'Hasil halaman tidak bisa dibaca.' }
  }

  let elemen: ElemenMirip | null = null
  let selektorSah = true
  try {
    elemen = dokumen.querySelector(selektor)
  } catch {
    selektorSah = false
  }
  if (!selektorSah) {
    return { lulus: false, pesan: `Selektor "${selektor}" tidak valid.` }
  }

  /*
    ==================================================================
    KUNCI `ada` — MEMBUKTIKAN ELEMEN SUDAH TIDAK ADA / MASIH ADA
    ==================================================================

    KENAPA DIPERLUKAN (terukur saat menulis M3 level 10):

        Materi "menghapus kelas" harus membuktikan kelas itu HILANG. Tetapi
        tanpa kunci ini, satu-satunya cara adalah `jumlah: 0` — dan itu
        MUSTAHIL LULUS, karena kode di bawah mengembalikan lebih dulu
        "Elemen … tidak ada di halaman hasil" sebelum `jumlah` sempat dibaca.

        Akibatnya penulis konten mencari akal (mis. memeriksa elemen lain lalu
        berharap-harapan), dan jawaban keliru lolos. Itu sudah terjadi dua
        kali di §8-2 sebelum kunci ini ada.

    SEMANTIK:
        `ada: 0`   -> selektor TIDAK BOLEH cocok dengan apa pun
        `ada: 1`   -> selektor HARUS cocok dengan minimal satu elemen

    Sengaja hanya 0/1, bukan jumlah: untuk menghitung, pakai `jumlah`.
  */
  if ('ada' in harapan) {
    const mauAda = Number(harapan.ada) !== 0
    if (mauAda && !elemen) {
      return { lulus: false, pesan: `Elemen dengan selektor "${selektor}" seharusnya ada, tetapi tidak ditemukan.` }
    }
    if (!mauAda && elemen) {
      return {
        lulus: false,
        pesan: `Elemen dengan selektor "${selektor}" seharusnya sudah tidak ada, tetapi masih ada di halaman.`,
      }
    }
    // Bila `ada` satu-satunya kunci, selesai di sini.
    if (Object.keys(harapan).length === 1) return { lulus: true }
  }

  if (!elemen) {
    return {
      lulus: false,
      pesan: `Elemen dengan selektor "${selektor}" tidak ada di halaman hasil.`,
    }
  }

  for (const [kunci, nilaiHarapan] of Object.entries(harapan)) {
    // `ada` sudah ditangani di atas.
    if (kunci === 'ada') continue
    // Kunci khusus: "teks" berarti isi teks, "jumlah" berarti banyaknya elemen
    // yang cocok, selain itu berarti atribut.
    if (kunci === 'teks') {
      const teks = (elemen.textContent ?? '').replace(/\s+/g, ' ').trim()
      const mau = String(nilaiHarapan).replace(/\s+/g, ' ').trim()
      if (teks !== mau) {
        return { lulus: false, pesan: `Teks di dalam "${selektor}" seharusnya "${mau}", tetapi "${teks}".` }
      }
      continue
    }

    // `jumlah` = banyaknya elemen. Bila `selektor` menunjuk SATU elemen yang
    // berisi banyak anak, hitung anaknya — pemain menulis
    // `document.querySelectorAll('.item').length` untuk pemeriksaan yang sama,
    // jadi kedua bentuk harus diterima. Cara memutuskannya: kalau selektor itu
    // sendiri cocok lebih dari satu elemen, pakai hitungan itu; kalau tidak,
    // hitung anak elemen yang cocok.
    if (kunci === 'jumlah') {
      let jumlah = dokumen.querySelectorAll(selektor).length
      if (jumlah === 1) {
        const anak = elemen.children.length
        if (anak > 0) jumlah = anak
      }
      if (jumlah !== Number(nilaiHarapan)) {
        return {
          lulus: false,
          pesan: `Seharusnya ada ${nilaiHarapan} elemen "${selektor}", tetapi ada ${jumlah}.`,
        }
      }
      continue
    }

    // `kelas` = daftar kelas. Cocok bila SEMUA yang disebut ada, urutan bebas.
    // Kelas tambahan yang tidak disebut TIDAK menggagalkan pemeriksaan —
    // pemain sering menambah kelas bawaan seperti "kotak" atau "aktif".
    if (kunci === 'kelas') {
      const ada = (elemen.getAttribute('class') ?? '').split(/\s+/).filter(Boolean)
      const mau = String(nilaiHarapan).split(/\s+/).filter(Boolean)
      const kurang = mau.filter((k) => !ada.includes(k))
      if (kurang.length > 0) {
        return {
          lulus: false,
          pesan: `Elemen "${selektor}" belum punya kelas "${kurang.join(' ')}". Kelasnya sekarang: "${ada.join(' ') || '(kosong)'}".`,
        }
      }
      continue
    }

    // `gaya` = properti CSS yang harus punya nilai. Nilainya tidak
    // dibandingkan huruf per huruf karena peramban menormalkannya
    // (`merah` bisa menjadi `rgb(255, 0, 0)`); yang diperiksa adalah
    // "properti ini benar-benar diisi".
    if (kunci === 'gaya') {
      const atributGaya = elemen.getAttribute('style') ?? ''
      const properti = String(nilaiHarapan).toLowerCase()
      const pola = new RegExp(`(^|;)\\s*${properti.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:\\s*[^;]+`, 'i')
      if (!pola.test(atributGaya)) {
        return {
          lulus: false,
          pesan: `Elemen "${selektor}" belum diberi gaya "${nilaiHarapan}". Gaya yang terpasang: "${atributGaya || '(belum ada)'}".`,
        }
      }
      continue
    }

    /*
      `nilai` = isi kolom input. Dibaca dari ATRIBUT `value`, bukan properti
      `.value`.

      ==================================================================
      CACAT YANG DICEGAH — SUDAH TERUKUR DI scripts/_cek-m3-dom.ts
      ==================================================================

      Versi pertama membaca `(el as HTMLInputElement).value`. Itu benar di
      peramban, tetapi di lingkungan Node proyek ini jsdom memuat `cssstyle`
      yang rusak, dan `HTMLInputElement.value` ikut mati bersamanya. Akibatnya
      level "isi kolom nama" SELALU menolak jawaban benar di jalur tes.

      Memakai atribut membuat pemeriksa ini tidak bergantung pada bagian DOM
      yang bisa rusak. Supaya adil, SHIM (`shim-dom.ts`) dan JALUR NODE
      (`panggung-node.ts`) WAJIB menuliskan `.value` ke atribut `value` —
      keduanya sudah begitu. Kalau itu lupa, level input akan gagal dan
      kegagalannya terlihat, bukan tersembunyi.
    */
    if (kunci === 'nilai') {
      const dariProperti = (elemen as { value?: string }).value
      const dapat =
        (typeof dariProperti === 'string' && dariProperti !== '' ? dariProperti : null) ??
        elemen.getAttribute('value') ??
        ''
      if (String(dapat).trim() !== String(nilaiHarapan).trim()) {
        return {
          lulus: false,
          pesan: `Isi "${selektor}" seharusnya "${nilaiHarapan}", tetapi "${dapat}".`,
        }
      }
      continue
    }

    const dapat = elemen.getAttribute(kunci)
    if (dapat === null) {
      return { lulus: false, pesan: `Elemen "${selektor}" belum punya atribut "${kunci}".` }
    }
    if (dapat.trim() !== String(nilaiHarapan).trim()) {
      return {
        lulus: false,
        pesan: `Atribut "${kunci}" pada "${selektor}" seharusnya "${nilaiHarapan}", tetapi "${dapat}".`,
      }
    }
  }

  return { lulus: true }
}

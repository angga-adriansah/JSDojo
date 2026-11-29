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

/**
 * Nama warna -> RGB, untuk perbandingan nilai `gaya`.
 *
 * KENAPA ADA — DUA jalur menormalkan warna dengan cara berbeda, dan itu sudah
 * membuat pemeriksa menolak jawaban BENAR:
 *
 *   - jalur Node (jsdom) menyimpan `color: merah` apa adanya;
 *   - peramban menerjemahkan nama yang ia kenal menjadi `rgb(255, 0, 0)`,
 *     dan nama yang TIDAK ia kenal (seperti `merah`) dibiarkan.
 *
 * Materi memakai istilah Indonesia (`"merah"`, `"hijau"`), jadi ketiga bentuk
 * itu bisa muncul untuk satu jawaban yang sama. Membandingkan teksnya langsung
 * berarti level warna lulus di satu jalur dan gagal di jalur lain — tepat
 * penyimpangan dua jalur yang dilarang proyek ini.
 *
 * Karena itu yang dibandingkan adalah NILAI warnanya: nama Indonesia dipetakan
 * ke nama CSS, lalu nama CSS dipetakan ke RGB. Bentuk `#rgb`, `#rrggbb`, dan
 * `rgb(...)` juga diurai. Bila bentuknya tidak dikenali, teks yang dirapatkan
 * dipakai sebagai pembanding terakhir supaya perilakunya tidak mengejutkan.
 */
const WARNA_KE_RGB: Record<string, string> = {
  merah: '255,0,0',
  red: '255,0,0',
  hijau: '0,128,0',
  green: '0,128,0',
  lime: '0,255,0',
  biru: '0,0,255',
  blue: '0,0,255',
  kuning: '255,255,0',
  yellow: '255,255,0',
  hitam: '0,0,0',
  black: '0,0,0',
  putih: '255,255,255',
  white: '255,255,255',
  abu: '128,128,128',
  abuabu: '128,128,128',
  gray: '128,128,128',
  grey: '128,128,128',
  oranye: '255,165,0',
  orange: '255,165,0',
  ungu: '128,0,128',
  purple: '128,0,128',
}

function rapikanWarna(nilai: string): string {
  const rapat = nilai.replace(/\s+/g, ' ').trim().toLowerCase()

  // `#rrggbb` atau `#rgb`
  const heksa = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(rapat)
  if (heksa) {
    const kode =
      heksa[1].length === 3
        ? heksa[1]
            .split('')
            .map((c) => c + c)
            .join('')
        : heksa[1]
    const r = parseInt(kode.slice(0, 2), 16)
    const g = parseInt(kode.slice(2, 4), 16)
    const b = parseInt(kode.slice(4, 6), 16)
    return `${r},${g},${b}`
  }

  // `rgb(255, 0, 0)` / `rgba(255, 0, 0, 1)`
  const rgb = /^rgba?\(([^)]+)\)$/.exec(rapat)
  if (rgb) {
    const bagian = rgb[1]
      .split(',')
      .slice(0, 3)
      .map((n) => String(Math.round(Number(n.trim()))))
    if (bagian.every((n) => n !== 'NaN')) return bagian.join(',')
  }

  return WARNA_KE_RGB[rapat] ?? rapat
}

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
        /*
          ==================================================================
          CACAT YANG DICEGAH: `jumlah: 1` TIDAK BISA MEMBEDAKAN KOSONG DARI SATU
          ==================================================================

          TERUKUR (scripts/_selidik-periksa-jumlah.ts), sebelum perbaikan ini:

              #daftar kosong        + jumlah: 1  -> LULUS   (SALAH, harus gagal)
              #daftar berisi 1 <li> + jumlah: 1  -> LULUS   (benar)
              #daftar berisi 3 <li> + jumlah: 1  -> gagal   (benar)

          Sebabnya baris `if (anak > 0)`. Ketika wadahnya KOSONG, `anak` = 0,
          jadi `jumlah` TIDAK diganti dan tetap 1 — angka 1 yang sebenarnya
          adalah "ada satu elemen #daftar", bukan "ada satu baris di dalamnya".

          Akibat terukurnya di seluruh materi: 37 level memakai `harapan.jumlah`
          (M3 2, M4 19, M5 6, M6 5, M8 5), dan setiap level yang memakai
          `jumlah: 1` meluluskan kode yang TIDAK membuat apa pun. Pemain bisa
          lulus dengan mengosongkan halaman.

          `jumlah: 0` juga IKUT salah: pada `#daftar` kosong hasilnya "ada 1",
          sehingga "hapus semua" mustahil dinyatakan benar.

          ==================================================================
          CARA MEMUTUSKAN YANG BENAR
          ==================================================================

          Yang menentukan apakah `selektor` itu WADAH atau KUMPULAN BUKAN
          jumlah anaknya (yang bisa nol), melainkan bentuk selektornya:

            - selektor ber-ID (`#daftar`) menunjuk SATU wadah yang sudah pasti
              ada di halaman awal, jadi yang dimaksud pemeriksaan selalu
              ANAK-ANAKNYA — termasuk ketika kosong (0 anak).
            - selektor lain (`li`, `.item`) menunjuk kumpulan, jadi hitungan
              `querySelectorAll` itu sendiri yang dipakai.

          Ini juga yang membuat `jumlah: 0` bermakna, dan itu memang dituntut
          beberapa soal ("hapus semua baris").
        */
        const selektorBerId = /^\s*#[\w-]+\s*$/.test(selektor)
        if (selektorBerId) {
          jumlah = elemen.children.length
        } else {
          const anak = elemen.children.length
          if (anak > 0) jumlah = anak
        }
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

    /*
      `gaya` = properti CSS yang harus terisi. DUA BENTUK DITERIMA:

        gaya: 'color'         -> properti "color" harus terisi APA SAJA
        gaya: 'color: merah'  -> properti "color" harus terisi "merah"

      ==================================================================
      CACAT YANG DICEGAH (terukur di scripts/_selidik-gaya2.ts)
      ==================================================================

      Dulu hanya bentuk PERTAMA yang diterima: seluruh isi harapan dipakai
      sebagai NAMA properti. Akibatnya level yang menulis

          { gaya: 'color: merah' }

      mencari properti bernama `color: merah`, yang tidak pernah ada. Pesannya
      lalu bertentangan dengan dirinya sendiri:

          Elemen "#petunjuk" belum diberi gaya "color: merah".
          Gaya yang terpasang: "color: merah".

      Terukur: bentuk `gaya: 'color'` LULUS pada HTML yang sama, sedangkan
      `gaya: 'color: merah'` GAGAL — padahal atributnya berbunyi `color: merah`.
      Ini menolak jawaban BENAR, cacat paling berbahaya yang bisa dibuat
      pemeriksa. Level M8-19 gagal karenanya.

      KENAPA NILAINYA IKUT DIBANDINGKAN BILA DISEBUTKAN: kalau nilai diabaikan,
      `gaya: 'color: merah'` akan diluluskan oleh kode yang menulis
      `color: biru`. Pemeriksaan yang tidak membuktikan apa pun lebih buruk
      daripada tidak ada pemeriksaan.

      KENAPA TETAP DIPISAH MENJADI DUA KUNCI LEBIH DARI SATU: nama properti CSS
      boleh mengandung tanda hubung (`background-color`) tetapi tidak boleh
      mengandung titik dua, sehingga `:` adalah pemisah yang aman dan tidak
      ambigu.

      NILAI DINORMALKAN SEPERLUNYA: peramban mengubah `merah` menjadi `red`
      atau `rgb(255, 0, 0)`. Karena itu perbandingan nilai dilakukan pada teks
      yang dirapatkan spasinya (tidak peka huruf besar dan spasi), dan nama
      warna Indonesia yang dipakai materi (`merah`, `hijau`, `biru`) dipetakan
      ke nama CSS-nya lebih dulu. Tanpa pemetaan itu, level warna akan gagal di
      peramban tetapi lulus di Node — dua jalur yang menyimpang, persis yang
      dilarang proyek ini.
    */
    if (kunci === 'gaya') {
      const atributGaya = elemen.getAttribute('style') ?? ''
      const harapanTeks = String(nilaiHarapan).trim()
      const batas = harapanTeks.indexOf(':')
      const properti = (batas === -1 ? harapanTeks : harapanTeks.slice(0, batas)).trim().toLowerCase()
      const nilaiMau = batas === -1 ? null : harapanTeks.slice(batas + 1).trim().toLowerCase()

      // Ambil nilai properti itu dari atribut `style` (format `a: b; c: d`).
      let nilaiDapat: string | null = null
      for (const bagian of atributGaya.split(';')) {
        const titikDua = bagian.indexOf(':')
        if (titikDua === -1) continue
        const nama = bagian.slice(0, titikDua).trim().toLowerCase()
        if (nama === properti) {
          nilaiDapat = bagian.slice(titikDua + 1).trim().toLowerCase()
          break
        }
      }

      if (nilaiDapat === null || nilaiDapat === '') {
        return {
          lulus: false,
          pesan: `Elemen "${selektor}" belum diberi gaya "${harapanTeks}". Gaya yang terpasang: "${atributGaya || '(belum ada)'}".`,
        }
      }

      if (nilaiMau !== null && rapikanWarna(nilaiDapat) !== rapikanWarna(nilaiMau)) {
        return {
          lulus: false,
          pesan: `Gaya "${properti}" pada "${selektor}" seharusnya "${nilaiMau}", tetapi "${nilaiDapat}".`,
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

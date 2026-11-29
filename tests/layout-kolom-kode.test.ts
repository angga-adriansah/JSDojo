import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * MENGUNCI TIGA PERBAIKAN LAYOUT YANG DIMINTA PEMILIK.
 *
 * Tes ini MEMBACA BERKAS SUMBER, bukan me-render komponen. Alasannya bukan
 * kemalasan: ketiga cacat yang dikunci di sini adalah cacat TATA LETAK yang
 * hanya muncul setelah peramban menghitung tinggi sebenarnya — tinggi adegan,
 * tinggi `.cm-editor`, dan posisi `fixed`. JSDOM tidak menghitung tata letak
 * (semua `getBoundingClientRect()` bernilai 0), sehingga tes render akan LULUS
 * pada kode yang rusak. Yang bisa diperiksa dengan jujur di sini adalah bahwa
 * ATURANNYA masih tertulis di kode: kelas dan pengaturan yang membuat cacat itu
 * tidak bisa kembali.
 */

const akar = resolve(__dirname, '..')
const baca = (jalur: string) => readFileSync(resolve(akar, jalur), 'utf8')

describe('Kolom kode — tidak memanjang melewati batas adegan', () => {
  const halamanLevel = baca('src/components/HalamanLevel.tsx')

  it('kolom kanan dibatasi tingginya dan bisa digulir sendiri', () => {
    /*
      `data-kolom-kode` adalah penanda yang dipakai skrip ukur
      (`scripts/_uji-kolom-final.mjs`) untuk membuktikan tepi bawahnya sejajar
      dengan adegan. Kelas `overflow-y-auto` + `overscroll-contain` adalah yang
      membuat isinya digulir DI DALAM kotak, bukan memanjangkan halaman.
    */
    expect(halamanLevel).toContain('data-kolom-kode')
    expect(halamanLevel).toMatch(/overflow-y-auto/)
    expect(halamanLevel).toMatch(/overscroll-contain/)
  })

  it('tingginya diambil dari ukuran kolom adegan, bukan angka tebakan', () => {
    /*
      CACAT YANG PERNAH TERJADI: kolom kanan memakai tinggi alami isinya.
      Setelah 40 kali Enter, dokumen tumbuh 1801px → 2697px dan adegan ikut
      melar 607px → 1026px. Angka tebakan (`calc(100dvh - 300px)`) sudah
      terbukti salah untuk kepala halaman yang tingginya berubah-ubah.
    */
    expect(halamanLevel).toContain('wadahAdegan')
    expect(halamanLevel).toMatch(/ResizeObserver/)
    expect(halamanLevel).toContain('tinggiKolom')
    // Di HP batas ini TIDAK boleh dipakai: kolom ditumpuk, bukan bersebelahan.
    expect(halamanLevel).toMatch(/AMBANG_LG\s*=\s*1024/)
  })
})

describe('Editor — baris panjang turun ke bawah, bukan digulir ke samping', () => {
  const editor = baca('src/components/Editor.tsx')

  it('memakai EditorView.lineWrapping', () => {
    /*
      CATATAN PENTING: `@codemirror/view` TIDAK mengekspor `lineWrapping`
      sebagai nama mandiri — mengimpornya menghasilkan
      `TS2339: Property 'lineWrapping' does not exist`. Yang tersedia adalah
      properti statis pada kelas `EditorView`. Sudah diperiksa langsung pada
      paket terpasang (51 ekspor, tidak ada satu pun bernama `lineWrapping`).
    */
    expect(editor).toContain('EditorView.lineWrapping')
  })

  it('tidak mengizinkan gulir mendatar pada scroller CodeMirror', () => {
    expect(editor).toMatch(/overflowX:\s*'hidden'/)
    expect(editor).toMatch(/overflowY:\s*'auto'/)
  })

  it('textarea cadangan juga membungkus baris dan dibatasi tingginya', () => {
    /*
      Textarea tampil LEBIH DULU daripada CodeMirror. Kalau ia memakai
      `wrap="off"` dan tumbuh tanpa batas, layout rusak selama ±1 detik pada
      setiap pemuatan halaman — tepat saat pemain pertama kali melihatnya.
      `resize-y` juga harus tetap hilang: pemain bisa menyeretnya melewati batas
      kolom dan mengembalikan cacat yang sudah diperbaiki.
    */
    expect(editor).toContain('wrap="soft"')

    /*
      Yang diperiksa adalah KELAS YANG BENAR-BENAR DIPASANG pada textarea
      (`className="..."`), bukan seluruh isi berkas. `resize-y` dan `wrap="off"`
      keduanya memang disebut di komentar tepat di atasnya — saat menjelaskan
      bahwa keduanya DIBUANG. Tes yang membaca komentar akan menghukum
      dokumentasi, dan dokumentasi itulah yang menjaga alasan perbaikan ini
      tetap hidup.
    */
    const kelasTextarea = editor.match(/className="([^"]*min-h-\[14rem\][^"]*)"/)?.[1] ?? ''
    expect(kelasTextarea, 'textarea cadangan tidak ditemukan').toContain('resize-none')
    expect(kelasTextarea).toContain('overflow-auto')
    expect(kelasTextarea).toContain('max-h-[22rem]')
    expect(kelasTextarea).not.toMatch(/\bresize-y\b/)

    // Atribut `wrap` yang benar-benar dipasang (bukan yang disebut di komentar).
    expect(editor).toMatch(/^\s*wrap="soft"\s*$/m)

    // Tinggi textarea dan wadah CodeMirror harus sama, supaya tidak ada
    // lompatan tinggi saat CodeMirror menggantikan textarea.
    expect(editor.match(/max-h-\[22rem\]/g)?.length).toBeGreaterThanOrEqual(3)
  })
})

describe('Maskot asisten — kiri bawah, tidak menutupi kolom kode', () => {
  const asisten = baca('src/components/AsistenNaga.tsx')

  it('menempel di kiri, bukan di kanan', () => {
    /*
      PERMINTAAN PEMILIK: *"ubah posisi maskot di pojok kiri bawah bukan kanan
      karena itu manggagu penulisa dan penjelasan kode."*
      Kolom kanan adalah TEMPAT MENULIS — balon yang menempel ke tepi kanan
      menutupi kolom itu pada dashboard 1/3 layar.
    */
    const kelasAside = asisten.match(/className="fixed([^"]*)"/)?.[1] ?? ''
    expect(kelasAside).toMatch(/\bleft-(3|4)\b/)
    expect(kelasAside).not.toMatch(/\bright-(3|4)\b/)
    expect(kelasAside).toContain('items-start')
  })

  it('jaraknya 2rem dari bawah', () => {
    const kelasAside = asisten.match(/className="fixed([^"]*)"/)?.[1] ?? ''
    // `bottom-8` = 2rem = 32px. Diukur di peramban: jarak bawah 32px.
    expect(kelasAside).toMatch(/\bbottom-8\b/)
    expect(kelasAside).not.toMatch(/\bbottom-3\b/)
  })

  it('jaraknya 1rem dari sisi kiri, satu nilai untuk semua lebar layar', () => {
    /*
      PERMINTAAN PEMILIK: *"buat jarak 1rem ke sisi kiri"*. `left-4` = 1rem = 16px.

      KENAPA PEMBEDA `sm:` DILARANG DI SINI: sebelumnya tertulis
      `left-3 sm:left-4` — 12px lalu 16px. Dua nilai untuk hal yang sama membuat
      naga bergeser saat jendela dilebarkan, dan pemilik meminta satu jarak.
    */
    const kelasAside = asisten.match(/className="fixed([^"]*)"/)?.[1] ?? ''
    expect(kelasAside).toMatch(/\bleft-4\b/)
    expect(kelasAside).not.toMatch(/\bsm:left-/)
    expect(kelasAside).not.toMatch(/\bleft-3\b/)
  })

  it('tidak menempati sudut kiri-bawah tempat indikator Next dev', () => {
    /*
      CACAT YANG SUDAH TERJADI: kontrol di `bottom-3 left-3` TIDAK BISA DIKLIK
      sama sekali di keenam rute — `elementFromPoint` mengembalikan
      `nextjs-portal` yang berukuran 0×0. Karena itu jarak bawah dipertahankan.
    */
    const kelasAside = asisten.match(/className="fixed([^"]*)"/)?.[1] ?? ''
    const sudutMati = /\bleft-3\b/.test(kelasAside) && /\bbottom-3\b/.test(kelasAside)
    expect(sudutMati).toBe(false)
  })
})

describe('Kepala level — tombol panah tidak bertabrakan dengan tombol tema', () => {
  const halaman = baca('src/components/HalamanLevel.tsx')

  it('memberi ruang 56px di SEMUA lebar layar, bukan hanya lg', () => {
    /*
      CACAT YANG DIKUNCI (terukur lewat Chrome DevTools Protocol di 390px):

        tombol tema        x=342 y=68  36x36  -> kanan 378
        tombol BERIKUTNYA  x=212 y=103 143x46 -> kanan 355
        tumpang tindih     13px x 1px

      Tombol tema dipasang `fixed right-3 top-[68px]` oleh `layout.tsx`; ia
      MELAYANG di atas isi halaman. Dulu ruang 56px (`pr-14`) hanya diberikan
      di `lg`, dan komentarnya menyatakan "di layar sempit tombol tema sudah
      turun ke bawah panah dan tidak bertabrakan". Pengukuran membuktikan
      pernyataan itu SALAH.

      Sesudah `pr-14` berlaku di semua lebar: tumpang tindih 0px2 di 390px
      DAN di 1440px (diukur ulang).
    */
    expect(halaman).toContain('ml-auto flex items-center gap-2 pr-14')
    expect(halaman).not.toContain('ml-auto flex items-center gap-2 lg:pr-14')
  })
})

describe('Maskot — tanah selebar naganya', () => {
  const maskot = baca('src/components/Maskot.tsx')

  it('pijakan tanah memakai lebar yang SAMA dengan kanvas', () => {
    /*
      PERMINTAAN PEMILIK: *"buat ukuran lebar maskotnya sama dengan tanahnya"*.

      ANGKA LAMA YANG DIUKUR DI PERAMBAN: tanah `ukuran * 1.15` = 159px,
      kanvas naga 138px, dan tanah digeser -8px supaya meluber ke kiri-kanan.
      Yang terlihat bukan "naga di taman kecil", melainkan kaki 138px yang
      berdiri di atas tanah 159px — ada rumput kosong di kiri-kanan kaki, dan
      naganya terbaca mengambang.

      Sekarang: `<PijakanTanah lebar={ukuran} />` tanpa pengali, dan tanpa
      geseran. Terukur sesudahnya: kanvas 138px, pijakan 138px, keduanya mulai
      di x yang sama.
    */
    expect(maskot).toContain('<PijakanTanah lebar={ukuranEfektif} />')
    expect(maskot).not.toMatch(/PijakanTanah lebar=\{Math\.round\(ukuran \* 1\.15\)\}/)
  })

  it('tidak lagi digeser ke kiri', () => {
    // Geseran hanya masuk akal saat tanah LEBIH LEBAR dari kanvas. Sekarang
    // lebarnya sama, jadi geseran apa pun membuatnya keluar batas.
    expect(maskot).not.toMatch(/marginLeft: -Math\.round\(\(ukuran \* 0\.15\) \/ 2\)/)
    expect(maskot).toMatch(/data-pijakan style=\{\{ marginLeft: 0 \}\}/)
  })

  it('balon pesan selebar tanah, bukan lebar mati 16rem', () => {
    /*
      PERMINTAAN PEMILIK: *"lebar gelembungnya dibuat lebih kecil lagi hingga
      sama seperti lebar tanah, karena kalau gak jaraknya lumayan jauh"*.

      MASALAH YANG TERUKUR: balon memakai `max-w-[16rem]` = 256px, sementara naga
      dan tanah 138px. Karena naga berada di kiri, balon yang lebih lebar
      menjorok 118px ke kanan — terlihat seperti kotak terpisah yang mengambang,
      bukan ucapan naga.

      SEKARANG: `width`/`maxWidth` diikat ke `ukuran`, nilai yang SAMA dengan
      lebar kanvas dan lebar `<PijakanTanah lebar={ukuran} />`. Terukur: balon,
      naga, dan tanah sama-sama 138px dan mulai di x yang sama.
    */
    expect(maskot).toContain('style={{ width: ukuranEfektif, maxWidth: ukuranEfektif }}')
    expect(maskot).not.toContain('max-w-[16rem]')
  })

  it('kata yang lebih panjang dari balon tidak menembus tepinya', () => {
    /*
      Balon dipersempit, jadi kata panjang bisa didorong keluar. `overflow-wrap`
      saja akan memotongnya di tengah ("JALA-NKAN"); `pecahKataPanjang` menyisipkan
      titik potong tak terlihat di antara suku kata yang masih terbaca.
    */
    expect(maskot).toContain('pecahKataPanjang')
    expect(maskot).toContain('pecahKataPanjang(label, ukuranEfektif)')
  })

  it('kanvas, balon, dan tanah memakai SATU angka yang sama', () => {
    /*
      PENJAGA BARU — lahir dari perbaikan skala responsif.

      `ukuran` kini dikalikan `faktorUkuran` sebelum dipakai, sehingga ada
      risiko nyata: satu bagian diperbarui ke `ukuranEfektif`, bagian lain
      tertinggal memakai `ukuran` mentah. Kalau itu terjadi, naga dan tanahnya
      kembali berbeda lebar — persis cacat yang tes di atas cegah.

      Jadi dihitung: SETIAP tempat yang memakai ukuran render wajib memakai
      `ukuranEfektif`, dan TIDAK BOLEH ada satu pun yang masih memakai
      `ukuran` mentah di dalam render.
    */
    // ketiga bagian render wajib memakai angka yang sama
    expect(maskot).toContain('<PijakanTanah lebar={ukuranEfektif} />')
    expect(maskot).toContain('style={{ width: ukuranEfektif, maxWidth: ukuranEfektif }}')
    expect(maskot).toMatch(/style=\{\{ width: ukuranEfektif, height: ukuranEfektif \}\}/)

    // dan `ukuran` mentah tidak boleh lagi dipakai sebagai dimensi render
    expect(maskot).not.toMatch(/style=\{\{ width: ukuran[,\s]/)
    expect(maskot).not.toMatch(/lebar=\{ukuran\}/)
    expect(maskot).not.toMatch(/pecahKataPanjang\(label, ukuran\)/)
  })

  it('skala responsif tidak mengubah tampilan desktop', () => {
    /*
      Syarat pemilik: tampilan desktop yang sudah disetujui TIDAK BOLEH
      berubah. Karena itu faktor skala wajib 1 di layar >= 480px, dan wajib
      tidak pernah lebih besar dari 1 (supaya naga tidak membesar di layar
      lebar, dan tidak melewati batas layar di ponsel).
    */
    expect(maskot).toContain('Math.min(1, window.innerWidth / 480)')
    expect(maskot).toMatch(/max-width:\s*479px/)
  })
})

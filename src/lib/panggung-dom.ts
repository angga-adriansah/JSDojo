/**
 * PANGGUNG DOM — validasi HTML awal untuk materi DOM (M3–M5).
 *
 * ==================================================================
 * PERMINTAAN PEMILIK
 * ==================================================================
 *
 *   "jika dom USER pasti butuh html dan element yang mau di manipulasi kan,
 *    khusus itu kamu tambahkan hal yang bisa membantu user mengetahui apa
 *    yang harus dimanipulasinya."
 *
 * Materi DOM tidak bisa diajarkan sebagai soal teks. Pemain harus MELIHAT
 * halaman yang ada, tahu elemen apa saja isinya beserta `id`/`class`-nya, lalu
 * memilihnya dengan `document.querySelector`. Berkas ini menjaga agar HTML
 * yang ditulis penulis konten memang bisa dimainkan:
 *
 *   1. Valid — bisa diurai shim DOM kita (bukan peramban).
 *   2. Aman — tidak memuat `<script>`, `<style>`, atau `on…=`.
 *   3. Menyebut dirinya — setiap `elemen[].selektor` harus BENAR-BENAR cocok
 *      dengan sesuatu di `html`. Panel "Elemen di halaman" yang menyebut
 *      selektor hantu lebih buruk daripada tidak ada panel sama sekali.
 *
 * KENAPA VALIDASI DI SINI, BUKAN DI `tests/` SAJA:
 *   Fungsi yang sama dipakai tiga tempat: tes pagar, skrip audit, dan
 *   `scripts/_cek-m3-dom.ts`. Kalau aturannya ditulis ulang di tes, skrip
 *   audit bisa meloloskan HTML yang ditolak tes — dan penulis konten
 *   menemukan cacatnya baru saat level sudah 95.
 */

/** Hasil validasi: daftar masalah (kosong = sah). */
export type MasalahPanggung = string[]

/**
 * Tag yang didukung shim DOM (`src/lib/sandbox/shim-dom.ts`).
 *
 * DIBATASI DENGAN SENGAJA: daftar ini adalah janji "apa pun yang kamu tulis di
 * sini akan benar-benar berjalan". Menambah tag berarti menambah dukungan di
 * shim, bukan sekadar menambah nama di sini.
 */
export const TAG_DIDUKUNG = [
  'div',
  'span',
  'p',
  'h1',
  'h2',
  'h3',
  'ul',
  'ol',
  'li',
  'button',
  'input',
  /*
    `form` DITAMBAHKAN untuk materi Event (M5), dan DIBUKTIKAN lebih dulu
    lewat jalur shim yang sebenarnya — bukan jsdom.

    KENAPA PERLU DIBUKTIKAN: tes berjalan di jsdom (yang punya `form`), tetapi
    pemain menjalankan `SKRIP_SHIM_DOM`. Skrip `_cek-api-m5.ts` lulus 26/26 di
    jsdom padahal `<form>` belum ada di daftar ini — bukti bahwa "lulus di tes"
    TIDAK cukup. `scripts/_selidik-form-m5.ts` menjalankan shim apa adanya dan
    menunjukkan `<form>` + kejadian `submit` bekerja: halaman ter-serialkan
    utuh dan pendengar `submit` dipanggil.

    Tanpa `form`, materi Event kehilangan seluruh pokok bahasannya: formulir,
    validasi isian, dan `preventDefault`. Yang tersisa hanya klik.
  */
  'form',
  'img',
  'strong',
  'em',
  'section',
  'header',
  'footer',
  'label',
  'table',
  'tr',
  'td',
] as const

/**
 * Atribut yang boleh muncul di HTML panggung.
 *
 * `style` DIBATASI ke `color` saja (lihat `warnaDidukung`): shim tidak punya
 * mesin CSS, jadi `style="padding:4px"` akan terlihat "berhasil" di layar
 * tetapi tidak berefek apa pun — persis jenis kebohongan yang membuat pemain
 * menyerah.
 */
export const ATRIBUT_DIDUKUNG = [
  'id',
  'class',
  'src',
  'alt',
  'title',
  'type',
  'value',
  'placeholder',
  'disabled',
  'href',
  'data-nama',
  'style',
] as const

/** Properti CSS yang benar-benar diterapkan shim. */
export const WARNA_DIDUKUNG = ['color', 'background-color', 'background'] as const

const RE_TAG = /<\/?([a-zA-Z0-9]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/g
const RE_ATRIBUT = /([a-zA-Z0-9_:.-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g
const RE_KOMENTAR = /<!--[\s\S]*?-->/g

/**
 * Tag yang TIDAK punya penutup.
 *
 * `<img id="foto" src="…">` dan `<input id="nama">` sah tanpa `/>` dan tanpa
 * `</img>`. Tanpa daftar ini, pemeriksa keseimbangan tag akan melaporkan
 * "Tag <img> dibuka tetapi tidak pernah ditutup" pada HTML yang benar —
 * dan itu terjadi pada percobaan pertama: satu `<img>` membuat validasi
 * menolak halaman yang sebenarnya sah.
 */
const TAG_TANPA_PENUTUP = ['img', 'input', 'br', 'hr', 'meta', 'link']

/**
 * Memeriksa satu HTML panggung. Mengembalikan daftar masalah dalam bahasa
 * Indonesia yang bisa langsung ditindaklanjuti penulis konten.
 */
export function periksaHtmlPanggung(html: string): MasalahPanggung {
  const masalah: MasalahPanggung = []

  if (!html || html.trim() === '') {
    return ['HTML panggung kosong. Pemain tidak akan punya apa pun untuk dipilih.']
  }

  // --- 1. Tidak ada komentar (parser mini shim tidak mendukungnya) ---
  if (RE_KOMENTAR.test(html)) {
    masalah.push('HTML panggung tidak boleh memuat komentar <!-- --> — shim DOM tidak mengurainya.')
  }

  const tagDipakai = new Set<string>()
  const idDipakai = new Set<string>()
  const kelasDipakai = new Set<string>()

  // --- 2. Setiap tag dikenali, dan tidak ada skrip/gaya/handler inline ---
  let cocok: RegExpExecArray | null
  RE_TAG.lastIndex = 0
  while ((cocok = RE_TAG.exec(html)) !== null) {
    const tag = cocok[1].toLowerCase()
    const atributMentah = cocok[2] ?? ''

    if (tag === 'script') {
      masalah.push('HTML panggung tidak boleh memuat <script>. Materi DOM mengajarkan mengubah halaman, bukan menyisipkan skrip.')
    }
    if (tag === 'style') {
      masalah.push('HTML panggung tidak boleh memuat <style>. Gaya diberikan lewat properti .style pada kode pemain.')
    }
    if (!(TAG_DIDUKUNG as readonly string[]).includes(tag)) {
      masalah.push(`Tag <${tag}> tidak didukung shim DOM. Tag yang didukung: ${TAG_DIDUKUNG.join(', ')}.`)
    }
    tagDipakai.add(tag)

    // --- 3. Atribut dikenali, dan tidak ada handler inline ---
    let atr: RegExpExecArray | null
    RE_ATRIBUT.lastIndex = 0
    while ((atr = RE_ATRIBUT.exec(atributMentah)) !== null) {
      const nama = atr[1].toLowerCase()
      const nilai = atr[2] ?? atr[3] ?? atr[4] ?? ''

      if (/^on[a-z]+$/.test(nama)) {
        masalah.push(
          `<${tag} ${nama}="…"> tidak jalan: handler inline tidak dieksekusi sandbox dan tidak mengajarkan addEventListener. ` +
            'Materi event memakai kode pemain, bukan atribut ini.',
        )
      }
      if (!(ATRIBUT_DIDUKUNG as readonly string[]).includes(nama)) {
        masalah.push(`Atribut "${nama}" pada <${tag}> tidak didukung shim DOM. Yang didukung: ${ATRIBUT_DIDUKUNG.join(', ')}.`)
      }
      if (nama === 'id' && nilai) {
        if (idDipakai.has(nilai)) masalah.push(`id "${nilai}" dipakai dua kali — querySelector hanya akan menemukan yang pertama.`)
        idDipakai.add(nilai)
      }
      if (nama === 'class' && nilai) {
        for (const k of nilai.split(/\s+/).filter(Boolean)) kelasDipakai.add(k)
      }
      if (nama === 'style') {
        const properti = nilai
          .split(';')
          .map((s) => s.split(':')[0]?.trim().toLowerCase())
          .filter(Boolean)
        for (const p of properti) {
          if (!(WARNA_DIDUKUNG as readonly string[]).includes(p)) {
            masalah.push(
              `style "${p}" tidak diterapkan shim DOM. Properti yang berpengaruh hanya: ${WARNA_DIDUKUNG.join(', ')}.`,
            )
          }
        }
      }
    }
  }

  // --- 4. Tag harus seimbang, kalau tidak pohonnya bercabang salah ---
  const tumpukan: string[] = []
  RE_TAG.lastIndex = 0
  while ((cocok = RE_TAG.exec(html)) !== null) {
    const seluruh = cocok[0]
    const tag = cocok[1].toLowerCase()
    if (seluruh.startsWith('</')) {
      const terakhir = tumpukan.pop()
      if (terakhir !== tag) {
        masalah.push(`Tag penutup </${tag}> tidak cocok dengan <${terakhir ?? '(tidak ada)'}>. Periksa urutan tag.`)
      }
      continue
    }
    /*
      TAG TANPA PENUTUP — dicek dari NAMA tag, bukan dari adanya `/>`.

      CACAT YANG DICEGAH (terukur di percobaan pertama): dulu pemeriksa ini
      mencari `/>` di akhir tag. `<img id="foto" src="awal.png" alt="foto">`
      tidak punya `/>`, jadi ia didorong ke tumpukan dan tidak pernah ditutup —
      seluruh halaman yang sah ditolak dengan "Tag <img> dibuka tetapi tidak
      pernah ditutup".
    */
    if (TAG_TANPA_PENUTUP.includes(tag) || /\/\s*>$/.test(seluruh)) continue
    tumpukan.push(tag)
  }
  for (const sisa of tumpukan) {
    masalah.push(`Tag <${sisa}> dibuka tetapi tidak pernah ditutup.`)
  }

  return masalah
}

/**
 * Memeriksa bahwa SETIAP `elemen[].selektor` benar-benar cocok dengan HTML.
 *
 * KENAPA INI PENTING: panel "Elemen di halaman" adalah satu-satunya petunjuk
 * pemain tentang apa yang bisa dipilih. Selektor yang tidak ada di HTML akan
 * menuntun pemain menulis `querySelector('…')` yang mengembalikan `null`, lalu
 * galat "tidak bisa membaca properti dari null" — dan pemain tidak akan pernah
 * menyangka penyebabnya adalah keterangan soalnya sendiri.
 */
export function periksaSelektorPanggung(
  html: string,
  elemen: { selektor: string }[],
): MasalahPanggung {
  const masalah: MasalahPanggung = []
  if (elemen.length === 0) {
    return [
      'Daftar `elemen` kosong. Pemilik meminta pemain TAHU apa yang harus dimanipulasi — ' +
        'tanpa daftar ini level DOM hanya menebak nama elemen.',
    ]
  }
  for (const e of elemen) {
    const jumlah = hitungCocokSederhana(html, e.selektor)
    if (jumlah === 0) {
      masalah.push(`Selektor "${e.selektor}" di daftar elemen tidak ditemukan di HTML panggung.`)
    }
  }
  return masalah
}

/**
 * Memeriksa bahwa SETIAP `picu[]` benar-benar memicu sesuatu yang ada.
 *
 * KENAPA INI PENTING (materi Event): `picu` adalah SATU-SATUNYA sebab pendengar
 * pemain berjalan. Kalau selektornya salah ketik, `__picu` melakukan
 * `querySelector` → `null` → tidak ada yang dipanggil, halaman tidak berubah,
 * dan jawaban yang BENAR pun gagal. Gejalanya tidak terlihat seperti salah
 * tulis: pemain melihat "tidak ada yang berubah" dan menyalahkan kodenya.
 *
 * Juga menolak jenis kejadian yang tidak pernah didengar shim kita, supaya
 * level tidak pernah menunggu kejadian yang mustahil datang.
 */
export function periksaPicuPanggung(
  html: string,
  picu: { selektor: string; jenis: string }[],
): MasalahPanggung {
  const masalah: MasalahPanggung = []
  /* Jenis yang TERBUKTI dipanggil shim: `dispatchEvent({ jenis })` mencocokkan
     nama pendengar apa adanya, jadi daftar ini boleh luas. Yang ditolak hanya
     yang jelas bukan nama kejadian. */
  const JENIS_DIDUKUNG = [
    'click',
    'input',
    'change',
    'submit',
    'keyup',
    'keydown',
    'focus',
    'blur',
    'mouseover',
    'mouseout',
  ]
  for (const p of picu) {
    if (!p.selektor || !p.selektor.trim()) {
      masalah.push('`picu` punya selektor kosong.')
      continue
    }
    if (hitungCocokSederhana(html, p.selektor) === 0) {
      masalah.push(
        `Selektor "${p.selektor}" di \`picu\` tidak ditemukan di HTML panggung — ` +
          'kejadiannya tidak akan pernah dipicu, dan jawaban yang benar pun gagal.',
      )
    }
    if (!JENIS_DIDUKUNG.includes(p.jenis)) {
      masalah.push(
        `Jenis kejadian "${p.jenis}" di \`picu\` tidak dikenal. ` +
          `Yang terbukti bekerja: ${JENIS_DIDUKUNG.join(', ')}.`,
      )
    }
  }
  return masalah
}

/**
 * Menghitung berapa elemen yang cocok dengan selektor sederhana.
 *
 * HANYA untuk validasi. Pemakaian sungguhan memakai shim DOM di dalam worker,
 * yang memiliki mesin selektor sendiri. Di sini cukup untuk membuktikan
 * "selektor ini menunjuk sesuatu", bukan untuk meniru seluruh perilaku DOM.
 */
export function hitungCocokSederhana(html: string, selektor: string): number {
  const bagian = selektor.trim().split(/\s+/)
  const terakhir = bagian[bagian.length - 1]
  if (!terakhir) return 0

  const syarat = uraiBagianSelektor(terakhir)
  let jumlah = 0
  let cocok: RegExpExecArray | null
  RE_TAG.lastIndex = 0
  while ((cocok = RE_TAG.exec(html)) !== null) {
    if (cocok[0].startsWith('</')) continue
    const tag = cocok[1].toLowerCase()
    const atr = cocok[2] ?? ''
    if (syarat.tag && tag !== syarat.tag) continue
    if (syarat.id && !new RegExp(`\\bid\\s*=\\s*"${escapeRe(syarat.id)}"`).test(atr)) continue
    if (syarat.kelas.length > 0) {
      const kelasAtribut = atr.match(/class\s*=\s*"([^"]*)"/)
      const daftar = kelasAtribut ? kelasAtribut[1].split(/\s+/) : []
      if (!syarat.kelas.every((k) => daftar.includes(k))) continue
    }
    jumlah += 1
  }
  return jumlah
}

function uraiBagianSelektor(bagian: string): { tag: string | null; id: string | null; kelas: string[] } {
  let sisa = bagian
  const idCocok = /#([a-zA-Z0-9_-]+)/.exec(sisa)
  const id = idCocok ? idCocok[1] : null
  if (idCocok) sisa = sisa.replace(idCocok[0], '')
  const kelas: string[] = []
  sisa = sisa.replace(/\.([a-zA-Z0-9_-]+)/g, (_, k: string) => {
    kelas.push(k)
    return ''
  })
  const tag = sisa.trim() ? sisa.trim().toLowerCase() : null
  return { tag, id, kelas }
}

function escapeRe(teks: string): string {
  return teks.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

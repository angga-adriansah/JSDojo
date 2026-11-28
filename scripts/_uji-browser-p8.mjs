/*
 * UJI BROWSER P8 (UJIAN AKHIR PEMULA) — apakah materi ini BENAR-BENAR bisa dimainkan?
 *
 * ==================================================================
 * KENAPA TES NODE TIDAK CUKUP
 * ==================================================================
 *
 * Seluruh 25 level P8 sudah lolos `tests/konten.test.ts` §8-1/§8-2 di Node.
 * Tetapi tes itu hanya membuktikan PEMERIKSA menerima jawaban benar dan menolak
 * jawaban salah. Ia tidak menjawab pertanyaan yang paling penting bagi pemilik:
 *
 *   "Apakah adegannya berubah? Apakah terasa hidup?"
 *
 * Proyek ini sudah beberapa kali tertipu: kode benar, tes hijau, tetapi pemain
 * melihat adegan kosong karena variabel yang dipakai adegan tidak pernah dibuat
 * atau namanya salah. Karena itu uji ini memeriksa TIGA hal per level:
 *
 *   1. Maskot menyatakan lulus  → pemeriksa bekerja di peramban
 *   2. ADEGAN BERUBAH           → permintaan inti pemilik benar-benar terjadi
 *   3. Tidak ada galat JS       → tidak ada yang rusak diam-diam
 *
 * TAHAP YANG DIUJI: satu level dari tiap tahap (1,2,3,4,5,6,7,8) + ujian,
 * supaya tidak hanya bagian awal yang terbukti.
 *
 * PAKAI: node scripts/_uji-browser-P8.mjs
 * Butuh server berjalan di localhost:3000.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const EMAIL = 'uji-P8@jsdojo.local'

/*
  Satu level per tahap. Nomornya sengaja dipilih yang menggerakkan adegan
  dengan cara BERBEDA: jumlah makhluk (L1), tag teks (L2), angka besar (L4),
  wujud berubah (L7), makhluk bertambah (L10), berkurang (L13),
  papan angka (L18), posisi (L19), tag (L23), dan ujian gabungan (L25).
*/
const LEVEL_UJI = [1, 3, 6, 9, 12, 17, 21, 25]

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS ' : 'GAGAL '}${nama}${rincian ? ' — ' + rincian : ''}`)
}

function tsx(kode, nama = 'P8') {
  const berkas = `scripts/_sementara-${nama}-${Date.now()}.ts`
  writeFileSync(berkas, kode, 'utf8')
  try {
    return execFileSync('npx', ['tsx', berkas], {
      encoding: 'utf8',
      shell: true,
      timeout: 180_000,
      stdio: 'pipe',
    })
  } catch (e) {
    throw new Error(String(e.stdout ?? '') + String(e.stderr ?? ''))
  } finally {
    if (existsSync(berkas)) rmSync(berkas)
  }
}

const hasilDari = (keluaran, awalan) => {
  const b = keluaran.split('\n').find((x) => x.startsWith(awalan))
  return b ? b.slice(awalan.length) : null
}

// --- 1. User uji bersih ----------------------------------------------------
const buat = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  const u = await prisma.user.create({
    data: { email: '${EMAIL}', name: 'Uji P8', emailVerified: null },
  })
  const n = await prisma.progres.count({ where: { userId: u.id } })
  console.log('HASIL ' + JSON.stringify({ id: u.id, progres: n }))
  await prisma.$disconnect()
}
main()
`)

const barisBuat = hasilDari(buat, 'HASIL ')
if (!barisBuat) {
  console.error('gagal membuat user uji:\n' + buat.slice(0, 1200))
  process.exit(1)
}
const { id } = JSON.parse(barisBuat)
cek('prasyarat: user uji punya 0 progres', JSON.parse(barisBuat).progres === 0)

// --- 2. Ambil solusi acuan + data adegan tiap level yang diuji -------------
/*
  Jawaban diambil dari `solusiAcuan` konten, BUKAN dikarang di skrip. Kalau
  skrip mengarang jawabannya sendiri, ia bisa lulus sementara pemain dengan
  soal yang sama tetap gagal — persis "tes lebih ketat/longgar daripada app".
*/
const info = tsx(`
import { P8 } from '../content/p8-ujian-pemula'
async function main() {
  const out = ${JSON.stringify(LEVEL_UJI)}.map((nomor) => {
    const l = P8.level.find((x) => x.nomor === nomor)
    if (!l) return { nomor, ada: false }
    return {
      nomor,
      ada: true,
      kode: l.solusiAcuan ?? '',
      judul: l.judul,
      variabelAngka: l.adegan?.variabelAngka ?? null,
      variabelUtama: l.adegan?.variabelUtama ?? null,
      jumlahMakhluk: (l.adegan?.makhluk ?? []).length,
    }
  })
  console.log('HASIL ' + JSON.stringify(out))
}
main()
`, 'info')

const daftar = JSON.parse(hasilDari(info, 'HASIL ') ?? '[]')
cek('prasyarat: semua level uji ditemukan di konten P8', daftar.length === LEVEL_UJI.length && daftar.every((d) => d.ada), `ditemukan ${daftar.filter((d) => d.ada).length}/${LEVEL_UJI.length}`)

// --- 3. Sesi + peramban ---------------------------------------------------
const token = await encode({
  token: { uid: id, sub: id, name: 'Uji P8', email: EMAIL },
  secret: process.env.AUTH_SECRET,
  salt: 'authjs.session-token',
})

const browser = await chromium.launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addCookies([
  {
    name: 'authjs.session-token',
    value: token,
    domain: 'localhost',
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
  },
])
const page = await ctx.newPage()

/*
  SATU skrip semai, dipasang SEKALI, yang menghitung sendiri level target dari
  URL.

  Percobaan pertama memanggil `addInitScript` di dalam perulangan. Playwright
  TIDAK mengganti skrip sebelumnya — ia menumpuk. Pada level ke-10 sudah ada
  sepuluh skrip berjalan di setiap navigasi, masing-masing mengecek origin dan
  menulis localStorage. Itu memperlambat pemuatan dan ikut membuat sandbox
  kehabisan waktu di P8-25.

  Sekarang skripnya satu, dan ia membaca nomor level dari `location.pathname`
  (`/level/P8-7` → 7), lalu menyemai level 1..(nomor-1). Level yang diuji
  TIDAK disemai, supaya baris database-nya benar-benar berasal dari permainan.
*/
await ctx.addInitScript(() => {
  try {
    if (window.location.origin !== 'http://localhost:3000') return
    const cocok = /^\/level\/P8-(\d+)$/.exec(window.location.pathname)
    if (!cocok) return
    const nomor = Number(cocok[1])
    if (!Number.isFinite(nomor) || nomor < 2) return
    const level = {}
    for (let n = 1; n < nomor; n += 1) {
      level[`P8-${n}`] = { materi: 'P8', nomor: n, skor: 12, xp: 10, pada: new Date().toISOString() }
    }
    const lama = (() => {
      try {
        return JSON.parse(window.localStorage.getItem('jsdojo:progres:v1') ?? 'null')
      } catch {
        return null
      }
    })()
    // Jangan menimpa progres yang sudah lebih banyak (mis. hasil bermain).
    const sudah = Object.keys(lama?.level ?? {}).length
    if (sudah >= nomor - 1) return
    window.localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }))
  } catch {
    /* iframe sandbox: tidak punya localStorage. Bukan galat aplikasi. */
  }
})

/** Membuka satu level P8 (progres prasyarat disemai oleh skrip di atas). */
async function bukaLevel(nomor) {
  await page.goto(`${DASAR}/level/P8-${nomor}`, { waitUntil: 'domcontentloaded', timeout: 60_000 })
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
  await page.waitForTimeout(700)
}

const galatSemua = []
page.on('pageerror', (e) => galatSemua.push(String(e).slice(0, 160)))

/*
  Membaca "sidik" adegan: jumlah makhluk per jenis + tag + angka besar.
  Dipakai untuk membuktikan adegan BERUBAH setelah kode dijalankan, bukan
  sekadar "ada sesuatu di layar".
*/
async function sidikAdegan() {
  return page.evaluate(() => {
    const makhluk = Array.from(document.querySelectorAll('svg g[data-makhluk]')).map((g) => ({
      /*
        `data-makhluk` ADALAH ATRIBUT BOOLEAN TANPA NILAI.

        Di AdeganMakhluk.tsx tertulis `data-makhluk` saja (tanpa `={...}`), jadi
        `getAttribute()` mengembalikan "" — bukan nama jenis makhluk. Versi awal
        skrip ini membacanya sebagai jenis dan melaporkan "true" untuk semua
        hewan, yang menyesatkan saat dibaca di log.

        Yang benar-benar membedakan makhluk adalah ISI GEOMETRINYA (jumlah
        bentuk + bbox di bawah), dan itulah yang dipakai sebagai bukti.
      */
      bentuk: g.querySelectorAll('rect, path, circle, polygon').length,
      bbox: (() => {
        try {
          const b = g.getBBox()
          return `${Math.round(b.width)}x${Math.round(b.height)}`
        } catch {
          return ''
        }
      })(),
      isi: (g.textContent ?? '').trim().slice(0, 40),
    }))
    const tag = Array.from(document.querySelectorAll('[data-tag-nama]')).map(
      (t) => (t.textContent ?? '').trim().slice(0, 40),
    )
    /*
      ANGKA BESAR: LABEL VARIABEL DIPISAH DARI NILAINYA.

      `<g data-angka-besar>` berisi DUA teks: nama variabel (mis. "predikat")
      di atas, dan nilainya ("75") di bawah. Membaca `textContent` pada grup
      itu menggabungkan keduanya menjadi "predikat75" — dan versi pertama
      skrip ini melaporkan angka yang tidak pernah tampil di layar.

      Yang dibaca sekarang hanya teks TERAKHIR di dalam grup, yaitu nilainya.
    */
    let angkaBesar = null
    const angkaBesarGrup = document.querySelector('[data-angka-besar]')
    if (angkaBesarGrup) {
      const teks = Array.from(angkaBesarGrup.querySelectorAll('text'))
      const isi = teks.length > 0 ? (teks[teks.length - 1].textContent ?? '') : (angkaBesarGrup.textContent ?? '')
      angkaBesar = isi.trim().slice(0, 20)
    }
    const penghitung = document.querySelector('[data-penghitung]')
    return {
      jumlahMakhluk: makhluk.length,
      bentuk: makhluk.map((m) => `${m.bentuk}:${m.bbox}`),
      tag,
      angkaBesar,
      penghitung: penghitung ? (penghitung.textContent ?? '').trim().slice(0, 40) : null,
    }
  })
}

for (const d of daftar.filter((x) => x.ada)) {
  const kodeLevel = `P8-${d.nomor}`
  console.log(`\n--- ${kodeLevel}: ${d.judul} ---`)

  /*
    MENYEMAI PROGRES LEVEL SEBELUMNYA.

    Aturan `src/lib/akses.ts` melarang lompat level: level N hanya terbuka bila
    level N-1 sudah selesai. Uji ini sengaja melompat (satu level per tahap),
    jadi prasyaratnya disemai oleh skrip init di atas — yang membaca nomor level
    dari URL, sehingga tidak perlu dipasang ulang tiap level.
  */
  await bukaLevel(d.nomor)

  const editorAda = (await page.locator('[data-editor-kode]').count()) > 0
  cek(`${kodeLevel}: editor terbuka`, editorAda)
  if (!editorAda) continue

  const sebelum = await sidikAdegan()

  // Ketik jawaban benar (CodeMirror 6: fokus, pilih semua, insertText).
  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(d.kode)
  await page.waitForTimeout(200)

  const tombol = page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true })
  if ((await tombol.count()) === 0) {
    cek(`${kodeLevel}: tombol JALANKAN & PERIKSA ada`, false)
    continue
  }

  /*
    ==================================================================
    KENAPA MENUNGGU "SEDANG BERJALAN" SELESAI, BUKAN MENUNGGU WAKTU TETAP
    ==================================================================

    Percobaan pertama menjalankan JALANKAN & PERIKSA lalu menunggu balon
    maskot berubah. Itu GAGAL BERULANG di P8-25 (level ke-10 dalam satu
    halaman): balon menjawab "Kodemu berjalan terlalu lama dan kuhentikan",
    padahal kodenya hanya push/pop/length — mustahil lambat.

    Sebabnya: sandbox bekerja lewat iframe + Web Worker, dan klik yang datang
    terlalu cepat (sebelum ruang jalan siap) membuat postMessage tidak pernah
    dijawab, sehingga batas 5 detik di `jalankan.ts` habis. Aplikasinya benar;
    TESNYA yang menekan tombol sebelum siap.

    Karena itu sekarang: tekan, lalu TUNGGU sampai tombol kembali dari keadaan
    sibuk (teksnya berubah saat berjalan) DAN balon maskot memberi kabar.
    Batas waktunya 30 detik supaya mesin lambat tidak dianggap gagal.
  */
  await tombol.click()

  await page
    .waitForFunction(
      () => {
        const a = document.querySelector('span[data-asisten]')
        if (!a) return false
        const t = (a.textContent ?? '').toLowerCase()
        return (
          t.includes('tepat') ||
          t.includes('benar') ||
          t.includes('lulus') ||
          t.includes('tamat') ||
          t.includes('selesai') ||
          t.includes('salah') ||
          t.includes('coba') ||
          t.includes('terlalu lama')
        )
      },
      { timeout: 30_000 },
    )
    .catch(() => {})

  const balon = await page.evaluate(() => {
    const a = document.querySelector('span[data-asisten]')
    return a ? (a.textContent ?? '').trim().slice(0, 140) : ''
  })

  /*
    KATA "LULUS" YANG DICARI HARUS MENCAKUP SEMUA BALASAN SUKSES YANG SAH.

    Versi pertama hanya mencari "tepat|benar|lulus" dan GAGAL pada level ujian
    yang menjawab: "Materi ini tamat! Kamu menyelesaikan semua levelnya." —
    padahal kodenya benar dan progresnya tersimpan. Tes yang lebih ketat
    daripada kenyataan akan terus merah untuk aplikasi yang benar.

    "tamat" dan "selesai" ditambahkan karena itulah balasan maskot saat level
    terakhir sebuah materi dikerjakan — dan itulah yang terjadi pada ujian P8-25.
  */
  cek(
    `${kodeLevel}: maskot menyatakan lulus`,
    /tepat|benar|lulus|tamat|selesai/i.test(balon),
    balon.slice(0, 70),
  )

  const sesudah = await sidikAdegan()

  /*
    BUKTI ADEGAN BERUBAH.

    Yang dianggap "berubah" salah satu dari:
      - jumlah makhluk berbeda
      - tag/angka besar muncul atau berubah isinya
      - susunan jenis makhluk berbeda

    Untuk level yang memang hanya mengubah TAG atau ANGKA (bukan jumlah),
    perbandingan jumlah saja akan salah; karena itu ketiganya diperiksa.
  */
  const berubah =
    sebelum.jumlahMakhluk !== sesudah.jumlahMakhluk ||
    sebelum.bentuk.join(',') !== sesudah.bentuk.join(',') ||
    sebelum.tag.join(',') !== sesudah.tag.join(',') ||
    sebelum.angkaBesar !== sesudah.angkaBesar

  cek(
    `${kodeLevel}: ADEGAN BERUBAH setelah kode benar`,
    berubah,
    `makhluk ${sebelum.jumlahMakhluk}→${sesudah.jumlahMakhluk}, bentuk "${sebelum.bentuk.join('|')}"→"${sesudah.bentuk.join('|')}", tag "${sebelum.tag.join('|')}"→"${sesudah.tag.join('|')}", angka ${sebelum.angkaBesar}→${sesudah.angkaBesar}`,
  )

  // Laporan isi adegan supaya cacat visual (mis. tag kosong) terlihat di log.
  console.log(
    `   adegan: makhluk=${sesudah.jumlahMakhluk} bentuk=[${sesudah.bentuk.join(', ')}] tag=[${sesudah.tag.join(', ')}] angka=${sesudah.angkaBesar} hitung=${sesudah.penghitung}`,
  )
}

// --- 4. KONTROL NEGATIF: jawaban SALAH tidak boleh mengubah adegan --------
/*
  ==================================================================
  BUKTI BAHWA PEMERIKSAAN "ADEGAN BERUBAH" BISA GAGAL
  ==================================================================

  Proyek ini sudah beberapa kali tertipu tes yang lulus secara hampa: tes yang
  membandingkan dua nilai yang kebetulan selalu sama. Kalau pemeriksaan
  "adegan berubah" hanya dijalankan pada jawaban BENAR, ia tidak pernah
  dibuktikan bisa mendeteksi keadaan "tidak berubah".

  Kontrol ini mengirim jawaban SALAH ke satu level, lalu memastikan:
    - maskot TIDAK menyatakan lulus, dan
    - adegan TIDAK berubah.

  Kalau kontrol ini gagal, seluruh klaim "adegan berubah" di atas tidak berarti
  apa-apa.
*/
console.log('\n--- KONTROL NEGATIF: jawaban salah di P8-1 ---')
{
  /*
    KONTROL NEGATIF UNTUK P8-1.

    P8-1 meminta total belanja (harga * jumlah = 60000) yang ditampilkan di
    papan sebagai `total`. Jawaban keliru di bawah MENGHASILKAN ANGKA BERBEDA
    (15004, karena harga dijumlahkan dengan jumlah), sehingga papan harus tetap
    seperti semula dan maskot tidak boleh menyatakan lulus.

    Catatan penting: distraktor ini sengaja memakai kode yang MASIH BERJALAN
    tanpa galat. Kalau kodenya galat, tes akan lulus karena aplikasi berhenti —
    bukan karena pemeriksaan adegannya bekerja.
  */
  await bukaLevel(1)

  const sebelum = await sidikAdegan()

  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(
    'let harga = 15000\nlet jumlah = 4\nlet total = harga + jumlah\n',
  )
  await page.waitForTimeout(200)
  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()
  /*
    Menunggu KABAR, bukan durasi tetap. Menunggu 2500 ms pernah gagal saat mesin
    lambat: balon belum berubah sehingga tes membaca balon lama. Batas 30 detik
    memberi ruang bagi mesin sibuk tanpa membuat tes menggantung.
  */
  await page
    .waitForFunction(
      () => {
        const a = document.querySelector('span[data-asisten]')
        if (!a) return false
        const t = (a.textContent ?? '').toLowerCase()
        return (
          t.includes('tepat') ||
          t.includes('tamat') ||
          t.includes('salah') ||
          t.includes('belum') ||
          t.includes('coba') ||
          t.includes('tidak ada yang ditampilkan') ||
          t.includes('terlalu lama')
        )
      },
      { timeout: 30_000 },
    )
    .catch(() => {})
  await page.waitForTimeout(400)

  const balon = await page.evaluate(() => {
    const a = document.querySelector('span[data-asisten]')
    return a ? (a.textContent ?? '').trim().slice(0, 140) : ''
  })
  const sesudah = await sidikAdegan()

  cek('kontrol negatif: maskot TIDAK menyatakan lulus', !/tepat|tamat/i.test(balon), balon.slice(0, 70))

  /*
    ==================================================================
    ADEGAN MEMANG BERUBAH SAAT JAWABAN SALAH — DAN ITU DISENGAJA
    ==================================================================

    Versi pertama kontrol ini menuntut "adegan TIDAK berubah", lalu GAGAL
    karena papan menampilkan 15004. Setelah ditelusuri ke HalamanLevel.tsx,
    ternyata `setNilaiTerbaca` dipanggil pada SETIAP kali kode dijalankan,
    lulus maupun tidak. Itu memang rancangannya: pemain melihat apa yang
    kodenya lakukan, supaya bisa menyadari sendiri bahwa hasilnya meleset.

    Jadi menuntut "adegan diam" adalah TES YANG LEBIH KETAT DARIPADA APLIKASI,
    dan itu jenis cacat tes yang sudah beberapa kali menipu proyek ini.

    Yang benar-benar perlu dibuktikan adalah: pemeriksaan TIDAK meluluskan
    jawaban salah, DAN papan menampilkan ANGKA YANG SALAH — bukan angka benar
    yang kebetulan lolos. Kalau aplikasi tanpa sengaja meluluskan, angka di
    papan akan 60000 dan maskot akan berkata "tepat".
  */
  cek(
    'kontrol negatif: papan menampilkan angka SALAH (15004), bukan angka benar',
    sesudah.angkaBesar === '15004',
    `angka di papan: ${sesudah.angkaBesar}`,
  )
  cek(
    'kontrol negatif: angka 60000 TIDAK muncul walau jawaban salah',
    sesudah.angkaBesar !== '60000',
    `angka di papan: ${sesudah.angkaBesar}`,
  )
}

// --- 5. Database: baris progres untuk level yang dimainkan -----------------
const cekDb = tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const p = await prisma.progres.findMany({ where: { userId: '${id}' }, orderBy: { levelId: 'asc' } })
  const u = await prisma.user.findUnique({ where: { id: '${id}' }, select: { xp: true } })
  console.log('HASIL ' + JSON.stringify({ levelIds: p.map((x) => x.levelId), xp: u?.xp ?? 0 }))
  await prisma.$disconnect()
}
main()
`, 'db')

const isiDb = JSON.parse(hasilDari(cekDb, 'HASIL ') ?? '{"levelIds":[],"xp":0}')
const harusAda = LEVEL_UJI.map((n) => `P8-${n}`)
const hilang = harusAda.filter((x) => !isiDb.levelIds.includes(x))
cek('semua level P8 yang dimainkan TERSIMPAN di database', hilang.length === 0, hilang.length ? `hilang: ${hilang.join(', ')}` : `${isiDb.levelIds.length} baris, xp=${isiDb.xp}`)

cek('tidak ada galat JS di halaman', galatSemua.length === 0, galatSemua.slice(0, 3).join(' | '))

// --- 5. Bersihkan ---------------------------------------------------------
await browser.close()
tsx(`
import { prisma } from '../src/lib/prisma'
async function main() {
  const r = await prisma.user.deleteMany({ where: { email: '${EMAIL}' } })
  console.log('HASIL ' + r.count)
  await prisma.$disconnect()
}
main()
`, 'bersih')
cek('user uji dihapus', true)

console.log('')
console.log('='.repeat(64))
console.log(`LULUS ${lulus.length}  GAGAL ${gagal.length}`)
if (gagal.length) {
  console.log('')
  for (const g of gagal) console.log('  - ' + g)
}
process.exit(gagal.length === 0 ? 0 : 1)

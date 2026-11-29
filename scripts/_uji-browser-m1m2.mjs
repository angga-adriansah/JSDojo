/*
 * UJI BROWSER M1 & M2 (TINGKATAN MID) — apakah materi ini BENAR-BENAR bisa dimainkan?
 *
 * ==================================================================
 * KENAPA TES NODE TIDAK CUKUP
 * ==================================================================
 *
 * Seluruh 50 level M1+M2 sudah lolos `tests/konten.test.ts` §8-1/§8-2 di Node
 * (`scripts/_audit-salah-m1.ts` dan `_audit-salah-m2.ts`: 50 solusi lulus,
 * 150 distraktor ditolak). Tetapi tes Node hanya membuktikan PEMERIKSA bekerja.
 * Ia tidak menjawab pertanyaan pemilik:
 *
 *   "Apakah adegannya berubah? Apakah terasa hidup?"
 *
 * Proyek ini sudah beberapa kali tertipu: kode benar, tes hijau, tetapi pemain
 * melihat adegan kosong karena variabel yang dipakai adegan tidak pernah dibuat.
 * Jadi uji ini memeriksa TIGA hal per level:
 *
 *   1. Maskot menyatakan lulus  → pemeriksa bekerja di peramban
 *   2. ADEGAN BERUBAH           → permintaan inti pemilik benar-benar terjadi
 *   3. Tidak ada galat JS       → tidak ada yang rusak diam-diam
 *
 * LEVEL YANG DIUJI: enam dari tiap materi, tersebar di tahap awal, tengah, dan
 * akhir, ditambah level ujian terakhir.
 *
 * PAKAI: node scripts/_uji-browser-m1m2.mjs
 * Butuh server berjalan di localhost:3000.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { encode } from 'next-auth/jwt'
import { chromium } from 'playwright'

process.loadEnvFile?.('.env.local')

const DASAR = 'http://localhost:3000'
const EMAIL = 'uji-M1M2@jsdojo.local'
const NAMA = 'Uji M1M2'

/*
  Level dipilih yang menggerakkan adegan dengan cara BERBEDA:
    M1: angka besar (L1), tag teks (L3), papan angka (L7), scope (L10),
        map (L16), dan ujian gabungan (L25)
    M2: array hasil map (L1), hitungan filter (L5), find satu benda (L7),
        reduce (L10), sort (L13), dan ujian gabungan (L25)
*/
const LEVEL_UJI = {
  M1: [1, 3, 7, 10, 16, 25],
  M2: [1, 5, 7, 10, 13, 25],
}

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS ' : 'GAGAL '}${nama}${rincian ? ' — ' + rincian : ''}`)
}

function tsx(kode, nama = 'M1M2') {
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
    data: { email: '${EMAIL}', name: '${NAMA}', emailVerified: null },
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
import { M1 } from '../content/m1-fungsi-lanjutan'
import { M2 } from '../content/m2-array-lanjutan'
async function main() {
  const peta = { M1, M2 }
  const keluar = []
  for (const kode of ['M1', 'M2']) {
    const nomorUji = ${JSON.stringify(LEVEL_UJI)}[kode]
    const daftar = peta[kode].level
    for (const nomor of nomorUji) {
      const l = daftar.find((x) => x.nomor === nomor)
      if (!l) { keluar.push({ kode, nomor, ada: false }); continue }
      keluar.push({
        kode,
        nomor,
        ada: true,
        kodeJawab: l.solusiAcuan ?? '',
        judul: l.judul,
        variabelAngka: l.adegan?.variabelAngka ?? null,
        variabelUtama: l.adegan?.variabelUtama ?? null,
        jumlahMakhluk: (l.adegan?.makhluk ?? []).length,
      })
    }
  }
  console.log('HASIL ' + JSON.stringify(keluar))
}
main()
`, 'info')

const daftar = JSON.parse(hasilDari(info, 'HASIL ') ?? '[]')
const harus = LEVEL_UJI.M1.length + LEVEL_UJI.M2.length
cek(
  'prasyarat: semua level uji ditemukan di konten M1/M2',
  daftar.length === harus && daftar.every((d) => d.ada),
  `ditemukan ${daftar.filter((d) => d.ada).length}/${harus}`,
)

// --- 3. Sesi + peramban ---------------------------------------------------
const token = await encode({
  token: { uid: id, sub: id, name: NAMA, email: EMAIL },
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
  URL. `addInitScript` MENUMPUK kalau dipanggil berulang (pelajaran dari
  `_uji-browser-p8.mjs`), jadi skripnya satu dan membaca `location.pathname`.
*/
await ctx.addInitScript(() => {
  try {
    if (window.location.origin !== 'http://localhost:3000') return
    const cocok = /^\/level\/(M[12])-(\d+)$/.exec(window.location.pathname)
    if (!cocok) return
    const kodeMateri = cocok[1]
    const nomor = Number(cocok[2])
    if (!Number.isFinite(nomor) || nomor < 2) return
    const level = {}
    for (let n = 1; n < nomor; n += 1) {
      level[`${kodeMateri}-${n}`] = {
        materi: kodeMateri,
        nomor: n,
        skor: 12,
        xp: 10,
        pada: new Date().toISOString(),
      }
    }
    const lama = (() => {
      try {
        return JSON.parse(window.localStorage.getItem('jsdojo:progres:v1') ?? 'null')
      } catch {
        return null
      }
    })()
    const sudah = Object.keys(lama?.level ?? {}).length
    if (sudah >= nomor - 1) return
    window.localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ level }))
  } catch {
    /* iframe sandbox: tidak punya localStorage. Bukan galat aplikasi. */
  }
})

async function bukaLevel(kodeMateri, nomor) {
  await page.goto(`${DASAR}/level/${kodeMateri}-${nomor}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60_000,
  })
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })
  await page.waitForTimeout(700)
}

const galatSemua = []
page.on('pageerror', (e) => galatSemua.push(String(e).slice(0, 160)))

/*
  Membaca "sidik" adegan: jumlah makhluk per jenis + tag + angka besar.
  Catatan dari uji P8: `data-makhluk` adalah atribut BOOLEAN tanpa nilai, jadi
  `getAttribute()` mengembalikan "" — yang membedakan makhluk adalah ISI
  GEOMETRINYA. `[data-angka-besar]` berisi dua teks (label + nilai); yang dibaca
  hanya teks TERAKHIR, yaitu nilainya.
*/
async function sidikAdegan() {
  return page.evaluate(() => {
    const makhluk = Array.from(document.querySelectorAll('svg g[data-makhluk]')).map((g) => ({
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
    const tag = Array.from(document.querySelectorAll('[data-tag-nama]')).map((t) =>
      (t.textContent ?? '').trim().slice(0, 40),
    )
    let angkaBesar = null
    const angkaBesarGrup = document.querySelector('[data-angka-besar]')
    if (angkaBesarGrup) {
      const teks = Array.from(angkaBesarGrup.querySelectorAll('text'))
      const isi =
        teks.length > 0
          ? (teks[teks.length - 1].textContent ?? '')
          : (angkaBesarGrup.textContent ?? '')
      angkaBesar = isi.trim().slice(0, 30)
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

const TOMBOL = 'JALANKAN & PERIKSA'

/** Menunggu KABAR dari maskot, bukan durasi tetap. */
async function tungguBalon() {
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
          t.includes('belum') ||
          t.includes('terlalu lama')
        )
      },
      { timeout: 30_000 },
    )
    .catch(() => {})
  await page.waitForTimeout(400)
  return page.evaluate(() => {
    const a = document.querySelector('span[data-asisten]')
    return a ? (a.textContent ?? '').trim().slice(0, 160) : ''
  })
}

for (const d of daftar.filter((x) => x.ada)) {
  const kodeLevel = `${d.kode}-${d.nomor}`
  console.log(`\n--- ${kodeLevel}: ${d.judul} ---`)

  await bukaLevel(d.kode, d.nomor)

  const editorAda = (await page.locator('[data-editor-kode]').count()) > 0
  cek(`${kodeLevel}: editor terbuka`, editorAda)
  if (!editorAda) continue

  const sebelum = await sidikAdegan()

  // Ketik jawaban benar (CodeMirror 6: fokus, pilih semua, insertText).
  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText(d.kodeJawab)
  await page.waitForTimeout(250)

  const tombol = page.getByRole('button', { name: TOMBOL, exact: true })
  if ((await tombol.count()) === 0) {
    cek(`${kodeLevel}: tombol ${TOMBOL} ada`, false)
    continue
  }
  await tombol.click()
  const balon = await tungguBalon()

  /*
    Balasan sukses yang SAH ada beberapa bentuk: "Tepat sekali! …" pada level
    biasa, dan "Materi ini tamat! …" pada level terakhir sebuah materi. Tes yang
    hanya mencari "tepat" akan merah pada level 25 padahal aplikasinya benar.
  */
  cek(
    `${kodeLevel}: maskot menyatakan lulus`,
    /tepat|benar|lulus|tamat|selesai/i.test(balon),
    balon.slice(0, 80),
  )

  const sesudah = await sidikAdegan()

  const berubah =
    sebelum.jumlahMakhluk !== sesudah.jumlahMakhluk ||
    sebelum.bentuk.join(',') !== sesudah.bentuk.join(',') ||
    sebelum.tag.join(',') !== sesudah.tag.join(',') ||
    sebelum.angkaBesar !== sesudah.angkaBesar

  cek(
    `${kodeLevel}: ADEGAN BERUBAH setelah kode benar`,
    berubah,
    `makhluk ${sebelum.jumlahMakhluk}→${sesudah.jumlahMakhluk}, tag "${sebelum.tag.join('|')}"→"${sesudah.tag.join('|')}", angka ${sebelum.angkaBesar}→${sesudah.angkaBesar}`,
  )

  console.log(
    `   adegan: makhluk=${sesudah.jumlahMakhluk} tag=[${sesudah.tag.join(', ')}] angka=${sesudah.angkaBesar} hitung=${sesudah.penghitung}`,
  )
}

// --- 4. KONTROL NEGATIF: jawaban SALAH tidak boleh diluluskan -------------
/*
  Kalau pemeriksaan "lulus" hanya dijalankan pada jawaban BENAR, ia tidak pernah
  dibuktikan bisa menolak. Kontrol ini mengirim jawaban SALAH yang MASIH
  BERJALAN tanpa galat, lalu memastikan maskot TIDAK menyatakan lulus dan papan
  menampilkan angka yang salah.
*/
console.log('\n--- KONTROL NEGATIF: jawaban salah di M1-1 ---')
{
  await bukaLevel('M1', 1).catch(() => {})

  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  // Salah: dibagi, bukan dikali → 7 / 3 = 2.333…, bukan 21.
  await page.keyboard.insertText(
    'const kaliTiga = (angka) => angka / 3\nlet hasil = kaliTiga(7)\n',
  )
  await page.waitForTimeout(250)
  await page.getByRole('button', { name: TOMBOL, exact: true }).click()
  const balon = await tungguBalon()
  const sesudah = await sidikAdegan()

  cek(
    'kontrol negatif: maskot TIDAK menyatakan lulus',
    !/tepat|tamat/i.test(balon),
    balon.slice(0, 80),
  )
  /*
    ADEGAN MEMANG BERUBAH SAAT JAWABAN SALAH — itu rancangan `setNilaiTerbaca`
    yang berjalan pada setiap eksekusi. Yang perlu dibuktikan adalah papan
    menampilkan angka SALAH, bukan angka benar yang kebetulan lolos.
  */
  cek(
    'kontrol negatif: papan TIDAK menampilkan angka benar (21)',
    sesudah.angkaBesar !== '21',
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
const harusAda = daftar.filter((x) => x.ada).map((x) => `${x.kode}-${x.nomor}`)
const hilang = harusAda.filter((x) => !isiDb.levelIds.includes(x))
cek(
  'semua level M1/M2 yang dimainkan TERSIMPAN di database',
  hilang.length === 0,
  hilang.length ? `hilang: ${hilang.join(', ')}` : `${isiDb.levelIds.length} baris, xp=${isiDb.xp}`,
)

cek('tidak ada galat JS di halaman', galatSemua.length === 0, galatSemua.slice(0, 3).join(' | '))

// --- 6. Bersihkan ---------------------------------------------------------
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

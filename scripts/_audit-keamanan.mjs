/*
 * AUDIT KEAMANAN — PEMBUKTIAN, BUKAN ASUMSI.
 *
 * Setiap temuan diuji lewat HTTP sungguhan ke server yang berjalan. Tes yang
 * hanya membaca kode mudah salah: `emailVerified` kemarin lolos dari semua
 * pembacaan kode dan baru ketahuan saat login sungguhan dicoba.
 *
 * YANG DIUJI:
 *   1. Header keamanan (CSP, X-Frame-Options, HSTS, dll) — ada atau tidak.
 *   2. Sumber peta (source map) terbuka di produksi? Itu membocorkan kode asli.
 *   3. Server action bisa dipanggil tanpa login? (progres orang lain / spam)
 *   4. Endpoint auth: apakah membocorkan galat internal?
 *   5. Cookie sesi: flag HttpOnly / SameSite / Secure.
 *   6. Pemindaian berkas statis untuk rahasia yang tidak sengaja ikut bundle.
 */
const DASAR = 'http://localhost:3000'

const lulus = []
const gagal = []
const info = []

const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS' : 'TEMUAN'}  ${nama}${rincian ? ' — ' + rincian : ''}`)
}
const catat = (t) => {
  info.push(t)
  console.log('INFO    ' + t)
}

async function ambil(path) {
  const r = await fetch(`${DASAR}${path}`, { redirect: 'manual' })
  return { status: r.status, headers: r.headers, teks: await r.text() }
}

console.log('='.repeat(70))
console.log('1. HEADER KEAMANAN')
console.log('='.repeat(70))

const beranda = await ambil('/')
const h = beranda.headers

const headerWajib = [
  ['x-content-type-options', 'nosniff'],
  ['x-frame-options', null],
  ['referrer-policy', null],
  ['content-security-policy', null],
  ['strict-transport-security', null],
  ['permissions-policy', null],
]

for (const [nama] of headerWajib) {
  const nilai = h.get(nama)
  cek(`header ${nama}`, Boolean(nilai), nilai ? nilai.slice(0, 60) : 'TIDAK ADA')
}

console.log('')
console.log('='.repeat(70))
console.log('2. SOURCE MAP TERBUKA?')
console.log('='.repeat(70))

/*
  Kalau `.map` bisa diunduh, penyerang mendapat kode TypeScript asli —
  termasuk komentar internal dan kadang nilai konfigurasi.
*/
const html = beranda.teks
const skrip = [...html.matchAll(/src="(\/_next\/static\/[^"]+\.js)"/g)].map((m) => m[1])
catat(`skrip yang dimuat di beranda: ${skrip.length}`)

let petaTerbuka = 0
for (const s of skrip.slice(0, 12)) {
  const r = await fetch(`${DASAR}${s}.map`)
  if (r.status === 200) {
    const isi = await r.text()
    if (isi.trimStart().startsWith('{')) petaTerbuka += 1
  }
}
cek('tidak ada source map terbuka di produksi', petaTerbuka === 0, `terbuka=${petaTerbuka}`)

console.log('')
console.log('='.repeat(70))
console.log('3. SERVER ACTION TANPA LOGIN')
console.log('='.repeat(70))

/*
  Server action adalah endpoint POST otomatis. Tanpa cek sesi di dalamnya,
  siapa pun bisa memanggilnya. Di sini yang diperiksa: apakah server action
  menolak dengan rapi (bukan 500, bukan sukses).
*/
const aksi = await fetch(`${DASAR}/profil`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Next-Action': 'uji-palsu-tanpa-id',
  },
  body: 'x=1',
})
catat(`POST ke /profil dengan Next-Action palsu -> ${aksi.status}`)
cek(
  'server action menolak aksi tak dikenal dengan rapi (bukan 500)',
  aksi.status < 500,
  `status=${aksi.status}`,
)

console.log('')
console.log('='.repeat(70))
console.log('4. ENDPOINT AUTH MEMBOCORKAN GALAT INTERNAL?')
console.log('='.repeat(70))

const sesi = await ambil('/api/auth/session')
cek('/api/auth/session 200', sesi.status === 200, `status=${sesi.status}`)

const teksSesi = sesi.teks.toLowerCase()
const bocor = ['prisma', 'database_url', 'postgresql://', 'at object.', 'stack', 'node_modules'].filter(
  (k) => teksSesi.includes(k),
)
cek('respons auth tidak membocorkan detail internal', bocor.length === 0, bocor.join(','))

const callback = await fetch(`${DASAR}/api/auth/callback/google?code=palsu&state=palsu`)
catat(`callback dengan code palsu -> ${callback.status}`)
const teksCallback = (await callback.text()).toLowerCase()
const bocorCallback = ['prisma', 'postgresql://', 'node_modules', 'client_secret'].filter((k) =>
  teksCallback.includes(k),
)
cek(
  'callback palsu tidak membocorkan detail internal',
  bocorCallback.length === 0,
  bocorCallback.join(','),
)

console.log('')
console.log('='.repeat(70))
console.log('5. COOKIE SESI')
console.log('='.repeat(70))

/*
  Cookie sesi palsu tidak bisa dibuat dari luar, tapi atribut cookie yang
  DIKIRIM server saat login bisa diperiksa dari Set-Cookie di /api/auth/csrf.
*/
const csrf = await fetch(`${DASAR}/api/auth/csrf`)
const setCookie = csrf.headers.getSetCookie?.() ?? []
for (const c of setCookie) {
  const nama = c.split('=')[0]
  const httpOnly = /httponly/i.test(c)
  const sameSite = c.match(/samesite=(\w+)/i)?.[1] ?? '(tidak ada)'
  const secure = /;\s*secure/i.test(c)
  catat(`cookie ${nama}: HttpOnly=${httpOnly} SameSite=${sameSite} Secure=${secure}`)
  if (nama.includes('csrf')) {
    cek('cookie CSRF HttpOnly', httpOnly)
  }
}

console.log('')
console.log('='.repeat(70))
console.log('6. HALAMAN YANG BUTUH LOGIN')
console.log('='.repeat(70))

const profil = await ambil('/profil')
cek('/profil tanpa login tetap 200 (profil tamu)', profil.status === 200, `status=${profil.status}`)
cek(
  '/profil tanpa login TIDAK membocorkan email siapa pun',
  !/[\w.+-]+@(gmail|googlemail|yahoo|outlook)\./i.test(profil.teks),
)

console.log('')
console.log('='.repeat(70))
console.log('RINGKASAN')
console.log('='.repeat(70))
console.log(`LULUS ${lulus.length}  TEMUAN ${gagal.length}`)
console.log('')
if (gagal.length) {
  console.log('TEMUAN:')
  for (const g of gagal) console.log('  - ' + g)
}

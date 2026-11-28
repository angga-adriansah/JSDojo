/*
 * UJI: CSP rute /sandbox BERBEDA dari CSP halaman situs.
 *
 * Yang harus dibuktikan — dan ini inti perbaikannya:
 *
 *   1. /sandbox MENDAPAT 'unsafe-eval'          → sandbox bisa menjalankan kode
 *   2. halaman situs TIDAK mendapat 'unsafe-eval' → pagar XSS tetap utuh
 *   3. /sandbox TIDAK mendapat X-Frame-Options: DENY → iframe tidak diblokir
 *   4. halaman situs TETAP mendapat X-Frame-Options: DENY → anti-clickjacking
 *
 * Tanpa uji ini, "perbaikan" CSP bisa saja berhasil hanya karena izinnya
 * ditaruh di tempat yang salah (mis. ditambahkan ke seluruh situs) — sandbox
 * jalan, tetapi pagarnya jebol, dan tidak ada yang tahu.
 *
 * PAKAI: node scripts/_uji-csp-sandbox.mjs
 * Butuh server produksi berjalan di localhost:3000.
 */

process.loadEnvFile?.('.env.local')

const DASAR = process.env.DASAR_UJI ?? 'http://localhost:3000'

const lulus = []
const gagal = []
const cek = (nama, benar, rincian = '') => {
  ;(benar ? lulus : gagal).push(rincian ? `${nama} — ${rincian}` : nama)
  console.log(`${benar ? 'LULUS  ' : 'GAGAL  '}${nama}${rincian ? ' — ' + rincian : ''}`)
}

async function main() {
  const sandbox = await fetch(`${DASAR}/sandbox`)
  const situs = await fetch(`${DASAR}/`)

  const cspSandbox = sandbox.headers.get('content-security-policy') ?? ''
  const cspSitus = situs.headers.get('content-security-policy') ?? ''

  console.log('\n## Prasyarat')
  cek('/sandbox merespons 200', sandbox.status === 200, `status=${sandbox.status}`)
  cek(
    '/sandbox mengirim HTML',
    (sandbox.headers.get('content-type') ?? '').includes('text/html'),
    sandbox.headers.get('content-type') ?? 'tidak ada',
  )
  cek('beranda merespons 200', situs.status === 200, `status=${situs.status}`)

  /*
    PRASYARAT: kalau CSP tidak dikirim sama sekali, seluruh uji di bawah akan
    "lulus" secara hampa (string kosong tidak memuat 'unsafe-eval').
    Server pengembangan memang tidak memasang CSP — jadi skrip ini menyatakan
    terang-terangan bahwa hasilnya tidak sah, bukan diam-diam hijau.
  */
  if (!cspSandbox || !cspSitus) {
    console.log('\n   mode: PENGEMBANGAN — CSP tidak dipasang, uji ini TIDAK SAH.')
    console.log('   Jalankan terhadap `next start` (build produksi) untuk hasil sebenarnya.')
    console.log('\nLULUS ' + lulus.length + '  GAGAL ' + gagal.length)
    process.exit(1)
  }
  console.log('   mode: PRODUKSI (CSP terpasang di kedua rute)')

  console.log('\n## Sandbox HARUS punya unsafe-eval')
  cek("/sandbox CSP memuat 'unsafe-eval'", cspSandbox.includes("'unsafe-eval'"))
  cek('/sandbox CSP memuat default-src none', cspSandbox.includes("default-src 'none'"))
  cek('/sandbox CSP memuat connect-src none', cspSandbox.includes("connect-src 'none'"))
  cek('/sandbox CSP memuat worker-src blob:', cspSandbox.includes('worker-src blob:'))
  cek('/sandbox CSP memuat form-action none', cspSandbox.includes("form-action 'none'"))
  cek('/sandbox CSP memuat img-src none', cspSandbox.includes("img-src 'none'"))

  console.log('\n## Halaman situs TIDAK BOLEH punya unsafe-eval')
  cek("CSP situs TIDAK memuat 'unsafe-eval'", !cspSitus.includes("'unsafe-eval'"))
  cek("CSP situs memuat frame-ancestors 'none'", cspSitus.includes("frame-ancestors 'none'"))
  cek("CSP situs memuat object-src 'none'", cspSitus.includes("object-src 'none'"))
  cek("CSP situs memuat default-src 'self'", cspSitus.includes("default-src 'self'"))
  cek("CSP situs memuat frame-src 'self' (iframe sandbox)", cspSitus.includes("frame-src 'self'"))

  console.log('\n## Iframe sandbox tidak boleh diblokir X-Frame-Options')
  const xfoSandbox = sandbox.headers.get('x-frame-options')
  cek(
    '/sandbox TIDAK memakai X-Frame-Options: DENY',
    xfoSandbox !== 'DENY',
    xfoSandbox ?? 'tidak ada (benar)',
  )
  cek(
    'beranda TETAP memakai X-Frame-Options: DENY',
    situs.headers.get('x-frame-options') === 'DENY',
    situs.headers.get('x-frame-options') ?? 'TIDAK ADA',
  )

  console.log('\n## Isi dokumen sandbox')
  const html = await sandbox.text()
  cek('dokumen memuat skrip worker (new Worker)', html.includes('new Worker('))
  cek('dokumen tidak memuat sumber luar', !/https?:\/\//i.test(html))
  cek('dokumen tidak di-cache peramban', (sandbox.headers.get('cache-control') ?? '').includes('no-store'))

  console.log(`\nLULUS ${lulus.length}  GAGAL ${gagal.length}`)
  if (gagal.length > 0) {
    console.log('\nGAGAL:')
    for (const g of gagal) console.log('  - ' + g)
    process.exit(1)
  }
}

main().catch((e) => {
  console.error('UJI CSP GAGAL:', e)
  process.exit(1)
})

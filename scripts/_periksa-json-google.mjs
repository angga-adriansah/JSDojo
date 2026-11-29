/*
 * MEMBACA BERKAS client_secret*.json YANG DIUNDUH DARI GOOGLE.
 *
 * KENAPA: pemilik menyatakan alamat callback sudah ditempel sejak awal, tetapi
 * Google tetap menolak. Di folder Downloads ada TIGA berkas client berbeda.
 * Dugaan: alamat ditempel di client yang salah.
 *
 * Berkas ini MEMUAT CLIENT SECRET. Karena itu HANYA field non-rahasia yang
 * dicetak:
 *   - client_id (bukan rahasia; terkirim ke peramban pada setiap login)
 *   - project_id, auth_uri, token_uri, auth_provider_x509_cert_url
 *   - redirect_uris (inilah yang dicari)
 * `client_secret` TIDAK PERNAH dicetak — hanya dilaporkan ada/tidaknya, dan
 * apakah nilainya sama dengan yang ada di `.env.local` (itu sendiri informasi
 * yang berguna: memastikan aplikasi memakai berkas yang benar).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const folder = join(process.env.USERPROFILE ?? '', 'Downloads')

// Nilai yang sedang dipakai aplikasi — dibaca untuk DIBANDINGKAN, tidak dicetak.
process.loadEnvFile?.('.env.local')
const idDipakai = process.env.AUTH_GOOGLE_ID ?? ''
const secretDipakai = process.env.AUTH_GOOGLE_SECRET ?? ''

const berkas = readdirSync(folder).filter(
  (n) => n.startsWith('client_secret') && n.endsWith('.json'),
)

console.log(`Ditemukan ${berkas.length} berkas client OAuth di Downloads\n`)

const ringkas = []

for (const nama of berkas) {
  let isi
  try {
    isi = JSON.parse(readFileSync(join(folder, nama), 'utf8'))
  } catch (e) {
    console.log(`!! ${nama} — gagal dibaca: ${String(e).slice(0, 80)}\n`)
    continue
  }

  /*
    Google memakai dua bentuk: `installed` (Desktop app) atau `web` (Web
    application). HANYA `web` yang mendukung redirect_uri kustom — aplikasi
    desktop tidak bisa dipakai untuk login web, dan itu salah satu penyebab
    `redirect_uri_mismatch` yang paling membingungkan.
  */
  const jenis = isi.web ? 'web' : isi.installed ? 'installed (DESKTOP)' : '(tidak dikenal)'
  const data = isi.web ?? isi.installed ?? {}
  const cocokId = data.client_id === idDipakai
  const cocokSecret = data.client_secret === secretDipakai

  console.log('─'.repeat(70))
  console.log('berkas   :', nama)
  console.log('jenis    :', jenis)
  console.log('project  :', data.project_id ?? '(tidak ada)')
  console.log('client_id:', data.client_id ?? '(tidak ada)')
  console.log('DIPAKAI APLIKASI?', cocokId ? '>>> YA — INI CLIENT YANG DIPAKAI <<<' : 'tidak')
  if (cocokId) console.log('secret cocok dengan .env.local?', cocokSecret ? 'ya' : 'TIDAK (perlu diperiksa)')

  const uris = data.redirect_uris ?? []
  console.log('redirect_uris terdaftar:', uris.length === 0 ? '(KOSONG)' : '')
  for (const u of uris) console.log('   - ' + u)

  const adaCallback = uris.some((u) => u.includes('/api/auth/callback/google'))
  console.log('memuat /api/auth/callback/google?', adaCallback ? 'YA' : 'TIDAK')
  console.log('')

  ringkas.push({ nama, jenis, clientId: data.client_id ?? '', dipakai: cocokId, uris, adaCallback })
}

// --- Kesimpulan ------------------------------------------------------------
console.log('='.repeat(70))
console.log('KESIMPULAN')
console.log('='.repeat(70))

const dipakai = ringkas.find((r) => r.dipakai)
if (!dipakai) {
  console.log('Tidak ada berkas yang client_id-nya sama dengan AUTH_GOOGLE_ID.')
  console.log('Berarti berkas JSON yang diunduh BUKAN milik client yang dipakai.')
} else if (dipakai.jenis !== 'web') {
  console.log(`Client yang dipakai berjenis "${dipakai.jenis}".`)
  console.log('Login web HANYA bisa memakai client berjenis "web" (Web application).')
  console.log('Ini penyebab redirect_uri_mismatch yang tidak bisa diperbaiki dari UI.')
} else if (!dipakai.adaCallback) {
  console.log('Client yang DIPAKAI belum memuat /api/auth/callback/google.')
  console.log('Alamatnya kemungkinan ditempel di client LAIN. Berkas yang perlu diedit:')
  console.log('  ' + dipakai.nama)
} else {
  console.log('Client yang dipakai SUDAH memuat /api/auth/callback/google.')
  console.log('Kalau Google masih menolak, kemungkinan:')
  console.log('  1. Berkas JSON ini diunduh SEBELUM alamat ditambahkan (isi berkas =')
  console.log('     keadaan saat diunduh, bukan keadaan sekarang).')
  console.log('  2. Perubahan di Console belum tersebar (bisa sampai beberapa jam).')
  console.log('Untuk memastikan keadaan SEKARANG, pakai Console, bukan berkas ini.')
}

console.log('')
console.log('Catatan: berkas JSON = keadaan saat DIUNDUH. Menambah alamat di Console')
console.log('TIDAK mengubah berkas lama. Jadi berkas hanya bisa membuktikan bahwa')
console.log('alamat PERNAH belum ada; ia tidak bisa membuktikan alamat sekarang belum ada.')

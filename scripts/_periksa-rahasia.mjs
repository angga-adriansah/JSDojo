/*
 * PERIKSA RAHASIA YANG TIDAK SENGAJA TER-COMMIT.
 *
 * KENAPA: aplikasi ini akan di-deploy. Sekali sebuah kunci masuk riwayat git,
 * nilainya ada di sana SELAMANYA — menghapusnya di commit berikutnya tidak
 * menghilangkannya, dan siapa pun yang mengkloning repo bisa membacanya.
 *
 * Yang dicari adalah NILAI rahasia, bukan nama variabelnya. Menyebut
 * `process.env.AUTH_GOOGLE_SECRET` di kode itu normal; yang berbahaya adalah
 * nilainya tertulis.
 */
import { execFileSync } from 'node:child_process'

/** Pola nilai rahasia yang dikenal. */
const POLA = [
  { nama: 'Google OAuth client secret', re: /GOCSPX-[A-Za-z0-9_-]{10,}/ },
  { nama: 'Google API key', re: /AIza[0-9A-Za-z_-]{30,}/ },
  { nama: 'Stripe live key', re: /sk_live_[0-9A-Za-z]{20,}/ },
  { nama: 'URL Postgres dengan kata sandi', re: /postgres(?:ql)?:\/\/[^\s:@/"']+:[^\s:@/"']+@[^\s"']+/ },
  { nama: 'JWT panjang (kemungkinan AUTH_SECRET)', re: /eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{10,}/ },
]

/** Berkas yang memang berisi CONTOH, bukan nilai sungguhan. */
const DIKECUALIKAN = new Set(['.env.example'])

const berkas = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  .split('\n')
  .map((b) => b.trim())
  .filter(Boolean)
  .filter((b) => !DIKECUALIKAN.has(b))

const temuan = []

for (const berkas1 of berkas) {
  let isi
  try {
    isi = execFileSync('git', ['show', `HEAD:${berkas1}`], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
  } catch {
    continue // berkas baru yang belum di-commit
  }
  for (const { nama, re } of POLA) {
    const cocok = isi.match(re)
    if (!cocok) continue
    /*
      PLACEHOLDER BUKAN RAHASIA.

      `src/lib/prisma.ts` sengaja memuat
        postgresql://placeholder:placeholder@localhost:5432/placeholder
      sebagai URL pengganti supaya `next build` tidak crash saat DATABASE_URL
      belum diisi. Nilai itu tidak membuka apa pun.

      Tanpa pengecualian ini, pemeriksaan memberi ALARM PALSU setiap kali
      dijalankan — dan pemeriksaan yang menangis serigala akan diabaikan
      justru saat ada temuan sungguhan.
    */
    const sandi = /^postgres(?:ql)?:\/\/[^:]+:([^@]+)@/i.exec(cocok[0])?.[1] ?? ''
    if (/^(placeholder|user|pass|password|sandi|x+|\.\.\.)$/i.test(sandi)) continue

    // Jangan cetak nilainya — cukup bentuknya, supaya laporan ini sendiri
    // tidak membocorkan rahasia ke log atau terminal bersama.
    const tampak = cocok[0].slice(0, 12) + '…'
    temuan.push({ berkas: berkas1, nama, tampak })
  }
}

console.log(`berkas diperiksa: ${berkas.length}`)
if (temuan.length === 0) {
  console.log('TIDAK ADA nilai rahasia di berkas yang ter-commit.')
} else {
  for (const t of temuan) {
    console.log(`  TEMUAN: ${t.berkas} — ${t.nama} (${t.tampak})`)
  }
  process.exitCode = 1
}

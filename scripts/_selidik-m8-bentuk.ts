/*
 * SELIDIK KELIMA — BENTUK PEMBUNGKUS YANG BENAR.
 *
 * Percobaan pertama memakai `try { <kode> } finally { <pengambil> }`, dan itu
 * MERUSAK SEMUA level: `let`/`const` pemain hidup di blok `try`, sedangkan
 * `finally` punya lingkupnya sendiri — jadi `pengambil` tidak melihatnya.
 * Terukur: semua level gagal "tidak ditemukan", termasuk `let total = 41500`.
 *
 * Yang benar: `pengambil` HARUS berada di blok yang SAMA dengan kode pemain,
 * tetapi tetap berjalan walau ada galat. Dua bentuk yang memenuhi itu:
 *
 *   A. kurung kurawal blok biasa + finally di LUAR:
 *        try { { <kode> ; <pengambil> } } catch …      ← pengambil dilewati
 *
 *   B. pengambil di dalam blok yang sama, dilindungi dengan
 *      penanda: jalankan kode, tangkap galat di dalam, lalu jalankan pengambil:
 *        let __galat = null
 *        try { <kode> } catch (e) { __galat = e }      ← lingkupnya terpisah
 *
 * Karena A dan B sama-sama salah, bentuk yang benar adalah membungkus
 * KESELURUHAN isi fungsi satu kali:
 *
 *   C. (async function () { <kode>; <pengambil> })()  ← pengambil dilewati saat galat
 *
 * ...yang juga salah. Jadi satu-satunya bentuk yang benar-benar memenuhi
 * keduanya: pengambil DIPANGGIL DUA KALI — sekali setelah kode, dan sekali lagi
 * dari penangan galat. Pengambilan bersifat idempoten (menyalin nilai), jadi
 * memanggilnya dua kali aman, dan yang kedua berjalan walau yang pertama
 * terlewati.
 *
 * Skrip ini mengukur C (dua kali panggil) terhadap tiga kasus.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-bentuk.ts
 */
import vm from 'node:vm'

function jalankan(kode: string, nama: string, versi: 'lama' | 'ganda'): Record<string, unknown> {
  const konteks = vm.createContext({})
  const pengambil = `try { globalThis.__kumpul[${JSON.stringify(nama)}] = ${nama} } catch (e) { }`

  const program =
    versi === 'lama'
      ? `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
${kode}
${pengambil}
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) });`
      : `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
  try {
    try {
${kode}
    } catch (e) {
      globalThis.__galatPemain = e && e.message ? e.message : String(e)
    }
${pengambil}
  } catch (e) { }
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) });`

  vm.runInContext(program, konteks)
  return (konteks as { __kumpul: Record<string, unknown> }).__kumpul
}

function tampil(label: string, kumpul: Record<string, unknown>) {
  console.log(`  ${label.padEnd(46)} → ${JSON.stringify(kumpul)}`)
}

function main() {
  const KODE_OK = 'let total = 41500'
  const KODE_GALAT = 'let total = 41500\ndocument.querySelector("#total").textContent = String(total)'

  console.log('== versi LAMA (pengambil bersambung di badan fungsi) ==')
  tampil('kode tanpa galat', jalankan(KODE_OK, 'total', 'lama'))
  tampil('kode MELEMPAR (document tidak ada)', jalankan(KODE_GALAT, 'total', 'lama'))

  console.log('')
  console.log('== versi GANDA (kode ditangkap, pengambil di lingkup fungsi) ==')
  tampil('kode tanpa galat', jalankan(KODE_OK, 'total', 'ganda'))
  tampil('kode MELEMPAR (document tidak ada)', jalankan(KODE_GALAT, 'total', 'ganda'))
}

main()

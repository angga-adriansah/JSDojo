/*
 * SELIDIK KEENAM — CARA YANG BENAR: AMBIL DI DUA TEMPAT.
 *
 * Dua percobaan sebelumnya gagal dan keduanya gagal dengan SEBAB YANG BERBEDA,
 * jadi keduanya dicatat di sini supaya tidak diulang:
 *
 *   1. `try { <kode> } finally { <pengambil> }`
 *      → `let`/`const` pemain hidup di blok `try`; `finally` punya lingkup
 *        sendiri, jadi `pengambil` tidak melihatnya. Terukur: SEMUA level
 *        gagal, termasuk `let total = 41500`.
 *
 *   2. `try { try { <kode> } catch (e) {} ; <pengambil> }`
 *      → sama: `<kode>` berada di blok `try` DALAM, sedangkan `<pengambil>` di
 *        blok LUAR, jadi tidak melihat `let` pemain.
 *
 * Yang benar-benar bekerja, dan alasannya: `pengambil` harus berada di blok
 * yang SAMA dengan kode pemain (supaya `let` terlihat), DAN harus tetap
 * berjalan saat kode melempar. Keduanya bisa dipenuhi bila kode pemain
 * dimasukkan ke dalam blok yang sama dengan pengambil, dan blok itu sendiri
 * dijalankan di bawah penangkap:
 *
 *     (async function () {
 *       try {
 *         { <kode> ; <pengambil> }      ← satu blok, satu lingkup
 *       } catch (e) { <simpan galat> }
 *     })()
 *
 * Di sini `<pengambil>` TETAP dilewati bila `<kode>` melempar — jadi bentuk ini
 * juga tidak cukup. Yang menyelamatkan pengambilan adalah panggilan KEDUA di
 * dalam `catch`, yang memakai `typeof` (tidak melempar untuk nama yang tidak
 * ada) sehingga aman dipanggil saat keadaan tidak lengkap.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-bentuk2.ts
 */
import vm from 'node:vm'

function jalankan(kode: string, nama: string): Record<string, unknown> {
  const konteks = vm.createContext({})
  const N = JSON.stringify(nama)
  // Satu blok untuk kode + pengambil; cadangan di penangkap memakai typeof.
  const program = `globalThis.__kumpul = {};
globalThis.__galat = null;
globalThis.__selesai = (async function () {
  try {
    {
${kode}
      try { if (typeof ${nama} !== 'undefined') globalThis.__kumpul[${N}] = ${nama} } catch (e) {}
    }
  } catch (e) {
    globalThis.__galat = e && e.message ? e.message : String(e)
    try { if (typeof ${nama} !== 'undefined') globalThis.__kumpul[${N}] = ${nama} } catch (e2) {}
  }
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) });`

  vm.runInContext(program, konteks)
  const c = konteks as { __kumpul: Record<string, unknown> }
  return c.__kumpul
}

function main() {
  console.log('  kode tanpa galat              →', JSON.stringify(jalankan('let total = 41500', 'total')))
  console.log(
    '  kode MELEMPAR (document)      →',
    JSON.stringify(jalankan('let total = 41500\ndocument.querySelector("#t").textContent = String(total)', 'total')),
  )
  console.log(
    '  variabel dibuat SESUDAH galat →',
    JSON.stringify(jalankan('let total = 1\ndocument\nlet lain = 2', 'total')),
  )
}

main()

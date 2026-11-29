/*
 * SELIDIK KEDELAPAN — MEMASANG `document` TIRUAN DI JALUR `vm`.
 *
 * Sebab akar dari semua cacat sebelumnya, satu kalimat:
 *
 *   jalur `vm` (yang mengambil variabel) TIDAK PUNYA `document`, jalur jsdom
 *   (yang mengambil HTML) TIDAK PUNYA variabel. Kode pemain dijalankan di dua
 *   tempat, dan yang GAGAL di satu tempat tidak bisa diperbaiki dari tempat lain
 *   karena `let`/`const` tidak bisa diambil dari luar bloknya.
 *
 * Jadi jalan yang benar bukan menambal pengambilan variabel, melainkan
 * MEMBUAT KODE PEMAIN TIDAK GAGAL di jalur `vm`: pasang `document` tiruan yang
 * cukup untuk `querySelector`/`textContent`/`style`/`classList`/`createElement`
 * sehingga baris DOM berjalan tanpa galat. Variabelnya lalu terambil seperti
 * biasa, dan HTML-nya tetap diambil dari jsdom (jalur DOM yang asli).
 *
 * Skrip ini mengukur bahwa tiruan minimal itu CUKUP untuk 25 level M8 — bukan
 * menebak. Yang diperiksa: tidak ada galat, dan variabelnya terambil.
 *
 * PAKAI: npx tsx scripts/_selidik-m8-tiruan.ts
 */
import vm from 'node:vm'

/** Dokumen tiruan kasar: cukup agar baris DOM tidak melempar. */
function buatDokumenTiruan() {
  const simpul = () => ({
    textContent: '',
    innerHTML: '',
    style: {},
    classList: { add() {}, remove() {} },
    appendChild() {},
    remove() {},
    setAttribute() {},
    getAttribute() {
      return null
    },
  })
  return {
    querySelector: () => simpul(),
    querySelectorAll: () => [],
    createElement: () => simpul(),
    getElementById: () => simpul(),
    body: simpul(),
  }
}

function jalankan(kode: string, nama: string[], pakaiTiruan: boolean): Record<string, unknown> {
  const konteks = vm.createContext({})
  if (pakaiTiruan) {
    ;(konteks as Record<string, unknown>).document = buatDokumenTiruan()
  }
  const pengambil = nama
    .map((n) => `try { globalThis.__kumpul[${JSON.stringify(n)}] = ${n} } catch (e) {}`)
    .join('\n')

  const program = `globalThis.__kumpul = {};
globalThis.__selesai = (async function () {
${kode}
${pengambil}
})().then(function () { return null }, function (e) { return e && e.message ? e.message : String(e) });`

  vm.runInContext(program, konteks)
  return (konteks as { __kumpul: Record<string, unknown> }).__kumpul
}

function main() {
  const KODE = `let harga = [8000, 12500, 6000, 15000]
let total = harga.reduce((jumlah, h) => jumlah + h, 0)
document.querySelector("#total").textContent = String(total)
`

  console.log('== tanpa document tiruan (keadaan sekarang) ==')
  console.log('  →', JSON.stringify(jalankan(KODE, ['total'], false)))

  console.log('')
  console.log('== dengan document tiruan ==')
  console.log('  →', JSON.stringify(jalankan(KODE, ['total'], true)))

  console.log('')
  console.log('== dengan tiruan, kode yang memakai classList & createElement ==')
  const KODE2 = `let dewasa = [25, 40, 18, 33]
let baris = document.createElement("li")
baris.textContent = String(dewasa.length)
document.querySelector("#antrean").appendChild(baris)
document.querySelector("#status").classList.add("lulus")
`
  console.log('  →', JSON.stringify(jalankan(KODE2, ['dewasa'], true)))
}

main()

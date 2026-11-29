/*
 * APAKAH PERBAIKAN `maju` DI `jalankanDomDiNode` BEKERJA — DAN TIDAK MERUSAK?
 *
 * `docs/_temuan-m6-maju.md` mencatat cacatnya: waktu maya dimajukan SESUDAH
 * kode pemain ditunggu sampai selesai, sehingga `await` pada janji yang
 * ditepati `setTimeout` tidak pernah bisa selesai.
 *
 * Skrip ini memeriksa EMPAT hal sekaligus, karena perbaikan yang hanya
 * memperbaiki satu di antaranya masih salah:
 *
 *   1. `await` janji bertimer      -> harus BERHASIL (dulu menggantung)
 *   2. janji tidak pernah selesai  -> harus GAGAL dengan pesan, bukan menggantung
 *   3. janji tanpa timer           -> harus tetap BERHASIL (tidak boleh rusak)
 *   4. handler async + timer       -> harus tetap BERHASIL (jalur M5/M6 tahap 7)
 *
 * KENAPA nomor 3 dan 4 wajib diukur: perbaikan yang membuat segalanya "salah"
 * juga akan meluluskan nomor 2, dan itu tidak bisa dibedakan tanpa pembanding.
 *
 * PAKAI: npx tsx scripts/_uji-maju.ts
 */
import { jalankanDomDiNode } from '../src/lib/panggung-node'

const HTML = `<p id="pesan">kosong</p>
<ul id="daftar"></ul>
<button id="tetaskan">tetaskan</button>`

type Kasus = {
  nama: string
  kode: string
  tunggu: number
  harapGalat: boolean
  harapTeks?: string
}

const KASUS: Kasus[] = [
  {
    nama: '1. await janji bertimer',
    tunggu: 100,
    harapGalat: false,
    harapTeks: '5',
    kode: `let nilai = await new Promise(function (selesai) {
  setTimeout(function () { selesai(5) }, 10)
})
document.querySelector("#pesan").textContent = String(nilai)
`,
  },
  {
    nama: '2. janji tak pernah selesai',
    tunggu: 100,
    harapGalat: true,
    kode: `let nilai = await new Promise(function (selesai) {
})
document.querySelector("#pesan").textContent = String(nilai)
`,
  },
  {
    nama: '3. janji tanpa timer',
    tunggu: 100,
    harapGalat: false,
    harapTeks: '5',
    kode: `let nilai = await Promise.resolve(5)
document.querySelector("#pesan").textContent = String(nilai)
`,
  },
  {
    nama: '4. handler async + timer',
    tunggu: 100,
    harapGalat: false,
    harapTeks: '1 telur',
    kode: `document.querySelector("#tetaskan").addEventListener("click", async function () {
  let isi = await new Promise(function (selesai) {
    setTimeout(function () { selesai("Anak ayam") }, 20)
  })
  let baru = document.createElement("li")
  baru.textContent = isi
  document.querySelector("#daftar").appendChild(baru)
  document.querySelector("#pesan").textContent = "1 telur"
})
`,
  },
  {
    nama: '5. timer dua tahap bersarang',
    tunggu: 200,
    harapGalat: false,
    harapTeks: 'A lalu B',
    kode: `let a = await new Promise(function (selesai) {
  setTimeout(function () { selesai("A") }, 50)
})
let b = await new Promise(function (selesai) {
  setTimeout(function () { selesai("B") }, 50)
})
document.querySelector("#pesan").textContent = a + " lalu " + b
`,
  },
  {
    nama: '6. timer lebih panjang dari tunggu',
    tunggu: 50,
    harapGalat: true,
    kode: `let nilai = await new Promise(function (selesai) {
  setTimeout(function () { selesai(5) }, 500)
})
document.querySelector("#pesan").textContent = String(nilai)
`,
  },
]

/** Kejadian yang dipicu untuk kasus 4. */
const PICU = [{ selektor: '#tetaskan', jenis: 'click' }]

async function main() {
  let gagal = 0
  for (const k of KASUS) {
    const mulai = Date.now()
    const batas = 8000
    let hasil: string
    let olahan: Awaited<ReturnType<typeof jalankanDomDiNode>> | null = null

    try {
      olahan = await Promise.race([
        jalankanDomDiNode(k.kode, HTML, PICU, k.tunggu),
        new Promise<never>((_, tolak) =>
          setTimeout(() => tolak(new Error('MENGGANTUNG')), batas),
        ),
      ])
      hasil = 'selesai'
    } catch (e) {
      hasil = e instanceof Error ? e.message : String(e)
    }
    const lama = Date.now() - mulai

    if (hasil === 'MENGGANTUNG') {
      gagal += 1
      console.log(`  GAGAL  ${k.nama.padEnd(32)} MENGGANTUNG (>${batas} ms)`)
      continue
    }

    const galat = olahan?.galat ?? null
    /*
      MEMBACA TEKS DARI HTML — lewat DOM, bukan regex.

      Percobaan pertama memakai regex `#pesan">([^<]*)<`, dan SEMUA kasus
      menghasilkan "(tidak terbaca)" — termasuk kasus yang sebenarnya berhasil.
      Penyebabnya sederhana: jsdom menulis ulang atribut dan urutannya tidak
      dijamin seperti yang ditulis soal. Regex yang mengandalkan urutan atribut
      adalah cara yang rapuh untuk membaca hasil, dan ia menyalahkan mesin untuk
      kesalahan pembacanya sendiri.
    */
    let teks = '(tidak terbaca)'
    if (olahan) {
      try {
        const { JSDOM } = await import('jsdom')
        const d = new JSDOM(`<!DOCTYPE html><html><body>${olahan.html}</body></html>`)
        teks = d.window.document.querySelector('#pesan')?.textContent ?? '(kosong)'
      } catch {
        teks = '(tidak terbaca)'
      }
    }

    const masalah: string[] = []
    if (k.harapGalat && !galat) masalah.push('harusnya GAGAL, tetapi tidak ada galat')
    if (!k.harapGalat && galat) masalah.push(`harusnya BERHASIL, tetapi galat: ${galat}`)
    if (k.harapTeks !== undefined && teks !== k.harapTeks) {
      masalah.push(`#pesan = "${teks}", harusnya "${k.harapTeks}"`)
    }

    if (masalah.length === 0) {
      console.log(`  OK     ${k.nama.padEnd(32)} ${String(lama).padStart(4)} ms`)
      if (galat) console.log(`           galat (sesuai harapan): ${galat.slice(0, 90)}`)
    } else {
      gagal += 1
      console.log(`  GAGAL  ${k.nama.padEnd(32)} ${String(lama).padStart(4)} ms`)
      for (const m of masalah) console.log(`           ${m}`)
      if (galat) console.log(`           galat: ${galat.slice(0, 90)}`)
    }
  }

  console.log('')
  console.log(gagal === 0 ? 'SEMUA_MAJU_SESUAI' : `TOTAL_GAGAL ${gagal}`)
}

main()

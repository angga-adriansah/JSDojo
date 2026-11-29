/*
 * SELIDIK: bagaimana M5 bisa menguji ISIAN (input/form) bila `picu` tidak
 * membawa nilai ketikan?
 *
 * TERUKUR di _cek-api-m5.ts: `picu` hanya mengirim { jenis }, sehingga
 * `e.target.value` SELALU string kosong saat kejadian dipicu. Kalau soal
 * "validasi email" ditulis naif, jawaban yang BENAR pun gagal.
 *
 * Skrip ini menguji tiga jalan yang mungkin, lalu mencetak mana yang bekerja.
 * PAKAI: npx tsx scripts/_selidik-isian-m5.ts
 */
import { jalankanPemeriksa } from '../src/lib/periksa'

type Kasus = { nama: string; html: string; kode: string; selektor: string; harapan: Record<string, string | number> }

const KASUS: Kasus[] = [
  // JALAN 1: nilai SUDAH ada di atribut HTML sejak awal (pemain tidak mengetik).
  {
    nama: 'JALAN 1: value dari atribut HTML awal',
    html: '<input id="email" value="budi@contoh.id"><p id="pesan">kosong</p>',
    kode: `document.querySelector("#email").addEventListener("input", function (e) {
  let isi = e.target.value
  if (isi.includes("@")) {
    document.querySelector("#pesan").textContent = "sah"
  } else {
    document.querySelector("#pesan").textContent = "tidak sah"
  }
})
document.querySelector("#email").dispatchEvent({ jenis: "input" })
`,
    selektor: '#pesan',
    harapan: { teks: 'sah' },
  },

  // JALAN 2: pemain MENGISI .value lebih dulu, lalu memicu sendiri.
  {
    nama: 'JALAN 2: pemain mengisi .value lalu dispatchEvent sendiri',
    html: '<input id="email" value=""><p id="pesan">kosong</p>',
    kode: `document.querySelector("#email").value = "sari@contoh.id"
document.querySelector("#email").addEventListener("input", function (e) {
  let isi = e.target.value
  if (isi.includes("@")) {
    document.querySelector("#pesan").textContent = "sah"
  } else {
    document.querySelector("#pesan").textContent = "tidak sah"
  }
})
document.querySelector("#email").dispatchEvent({ jenis: "input" })
`,
    selektor: '#pesan',
    harapan: { teks: 'sah' },
  },

  // JALAN 3: memakai `picu` soal, tetapi nilai diisi di kode pemain SEBELUM dipicu.
  {
    nama: 'JALAN 3: isi .value lalu biarkan soal memicu',
    html: '<input id="email" value=""><p id="pesan">kosong</p>',
    kode: `document.querySelector("#email").addEventListener("input", function (e) {
  document.querySelector("#pesan").textContent = e.target.value
})
document.querySelector("#email").value = "nina@contoh.id"
`,
    selektor: '#pesan',
    harapan: { teks: 'nina@contoh.id' },
  },

  // JALAN 4: kejadian "change" pada select/value.
  {
    nama: 'JALAN 4: kejadian change pada input',
    html: '<input id="kota" value="Bandung"><p id="pesan">kosong</p>',
    kode: `document.querySelector("#kota").addEventListener("change", function (e) {
  document.querySelector("#pesan").textContent = "kota: " + e.target.value
})
`,
    selektor: '#pesan',
    harapan: { teks: 'kota: Bandung' },
  },
]

async function main() {
  for (const k of KASUS) {
    const panggung = {
      html: k.html,
      elemen: [{ selektor: k.selektor, keterangan: '-' }],
      picu: [{ selektor: k.html.includes('id="email"') ? '#email' : '#kota', jenis: k.html.includes('id="email"') ? 'input' : 'change' }],
    }
    let hasil: { lulus: boolean; pesan?: string }
    try {
      hasil = await jalankanPemeriksa(
        { tipe: 'dom', selektor: k.selektor, harapan: k.harapan } as never,
        k.kode,
        undefined,
        panggung as never,
      )
    } catch (e) {
      hasil = { lulus: false, pesan: `GALAT: ${String(e)}` }
    }
    console.log(`${hasil.lulus ? 'LULUS' : 'GAGAL'}  ${k.nama}`)
    if (!hasil.lulus && hasil.pesan) console.log(`       ${hasil.pesan}`)
  }
}

main()

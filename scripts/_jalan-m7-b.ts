/*
 * MENUTUP "TULIS MATI" DI LEVEL 11 DAN 13.
 *
 * Terukur (scripts/_cek-modul.ts M7): dua level menerima jawaban yang menulis
 * hasilnya langsung tanpa membaca dari `fetch`:
 *
 *     document.querySelector("#jumlah").textContent = "3"
 *
 * CARA MENUTUPNYA SAMA SEPERTI M6: pemeriksa `jalan` dengan DUA kondisi, yang
 * memberi `alamat` berbeda dan menuntut hasil berbeda. Kode pemain harus
 * memakai `alamat`, sehingga angka/panjang yang ditulis mati akan salah pada
 * kondisi kedua.
 *
 * Level 13 diperiksa lewat `#daftar li` dengan `jumlah`. Dua kondisi berbeda
 * tidak bisa memakai `harapan: { jumlah: n }` yang sama, jadi kondisinya
 * memakai alamat berbeda: satu berisi 3 buku, satu berisi 2 buku.
 *
 * PAKAI: npx tsx scripts/_jalan-m7-b.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

function main() {
  let isi = readFileSync(BERKAS, 'utf8')
  let n = 0

  /* ------------------------------------------------------------------ L11 */
  {
    const dariPemeriksa = `  pemeriksa: {
    tipe: 'dom',
    selektor: '#jumlah',
    harapan: { teks: '3' },
  } as never,`
    const kePemeriksa = `  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/dua-buku" }, harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: "2" } } },
      { dengan: { alamat: "/api/daftar-buku" }, harap: { tipe: 'dom', selektor: '#jumlah', harapan: { teks: "3" } } },
    ],
  } as never,`
    if (isi.includes(dariPemeriksa)) {
      isi = isi.replace(dariPemeriksa, kePemeriksa)
      n++
    }

    const dariSolusi = `  solusiAcuan: \`let respons = await fetch("/api/daftar-buku")
let data = await respons.json()
document.querySelector("#jumlah").textContent = String(data.buku.length)
\`,`
    const keSolusi = `  solusiAcuan: \`let respons = await fetch(alamat)
let data = await respons.json()
document.querySelector("#jumlah").textContent = String(data.buku.length)
\`,`
    if (isi.includes(dariSolusi)) {
      isi = isi.replace(dariSolusi, keSolusi)
      n++
    }

    const dariKode = `  kodeAwal: \`// Daftarnya ada di data.buku. Panjangnya dibaca dengan .length.\\n\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\ndocument.querySelector("#jumlah").textContent = // tulis panjangnya\\n\`,`
    const keKode = `  kodeAwal: \`// Daftarnya ada di data.buku. Panjangnya dibaca dengan .length.\\n// \\\`alamat\\\` disiapkan soal dan bisa menunjuk katalog yang berbeda-beda.\\n\\nlet respons = await fetch(alamat)\\nlet data = await respons.json()\\ndocument.querySelector("#jumlah").textContent = // tulis panjangnya\\n\`,`
    if (isi.includes(dariKode)) {
      isi = isi.replace(dariKode, keKode)
      n++
    }
  }

  /* ------------------------------------------------------------------ L13 */
  {
    const dariPemeriksa = `  pemeriksa: {
    tipe: 'dom',
    selektor: '#daftar li',
    harapan: { jumlah: 3 },
  } as never,`
    const kePemeriksa = `  pemeriksa: {
    tipe: 'jalan',
    jalan: [
      { dengan: { alamat: "/api/dua-buku" }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 2 } } },
      { dengan: { alamat: "/api/daftar-buku" }, harap: { tipe: 'dom', selektor: '#daftar li', harapan: { jumlah: 3 } } },
    ],
  } as never,`
    if (isi.includes(dariPemeriksa)) {
      isi = isi.replace(dariPemeriksa, kePemeriksa)
      n++
    }

    const dariSolusi = `  solusiAcuan: \`let respons = await fetch("/api/daftar-buku")
let data = await respons.json()
let daftar = document.querySelector("#daftar")
data.buku.forEach(function (buku) {`
    const keSolusi = `  solusiAcuan: \`let respons = await fetch(alamat)
let data = await respons.json()
let daftar = document.querySelector("#daftar")
data.buku.forEach(function (buku) {`
    if (isi.includes(dariSolusi)) {
      isi = isi.replace(dariSolusi, keSolusi)
      n++
    }

    const dariKode = `  kodeAwal: \`// Ulangi data.buku, buat satu <li> per buku, tambahkan ke #daftar.\\n\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\nlet daftar = document.querySelector("#daftar")\\ndata.buku.forEach(function (buku) {\\n  // buat <li>, isi judulnya, tambahkan ke daftar\\n})\\n\`,`
    const keKode = `  kodeAwal: \`// Ulangi data.buku, buat satu <li> per buku, tambahkan ke #daftar.\\n// \\\`alamat\\\` disiapkan soal dan bisa menunjuk katalog yang berbeda-beda.\\n\\nlet respons = await fetch(alamat)\\nlet data = await respons.json()\\nlet daftar = document.querySelector("#daftar")\\ndata.buku.forEach(function (buku) {\\n  // buat <li>, isi judulnya, tambahkan ke daftar\\n})\\n\`,`
    if (isi.includes(dariKode)) {
      isi = isi.replace(dariKode, keKode)
      n++
    }
  }

  writeFileSync(BERKAS, isi, 'utf8')
  console.log(`SELESAI: ${n} penggantian`)
}

main()

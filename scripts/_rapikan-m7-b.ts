/*
 * MELENGKAPI LEVEL 11 DAN 13: alamat kedua, petunjuk, dan jebakan.
 *
 * `_jalan-m7-b.ts` sudah mengubah pemeriksanya menjadi dua kondisi, tetapi
 * masih kurang tiga hal yang membuat levelnya bisa dikerjakan:
 *
 *   1. `/api/dua-buku` belum ada di `panggung.server`, jadi kondisi pertama
 *      MENOLAK sebagai kegagalan jaringan dan solusi acuan gagal.
 *   2. Instruksi dan petunjuk masih menyebut satu alamat tetap, padahal kode
 *      pemain sekarang harus memakai variabel `alamat`.
 *   3. `salahUmum` masih memakai alamat tetap — tidak salah, tetapi tidak lagi
 *      mengajarkan kesalahan yang paling mungkin terjadi (mengabaikan `alamat`).
 *
 * PAKAI: npx tsx scripts/_rapikan-m7-b.ts
 */
import { readFileSync, writeFileSync } from 'node:fs'

const BERKAS = 'content/m7-fetch.ts'

function main() {
  let isi = readFileSync(BERKAS, 'utf8')

  /* --- 1. server: tambahkan /api/dua-buku di level 11 dan 13 --------------- */
  const serverLama = `    server: {
      '/api/daftar-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Laskar Pelangi', tahun: 2005 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
    },`
  const serverBaru = `    server: {
      '/api/daftar-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Laskar Pelangi', tahun: 2005 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
      '/api/dua-buku': {
        status: 200,
        isi: {
          buku: [
            { judul: 'Bumi Manusia', tahun: 1980 },
            { judul: 'Hujan', tahun: 1998 },
          ],
        },
      },
    },`
  const jmlServer = isi.split(serverLama).length - 1
  isi = isi.split(serverLama).join(serverBaru)

  /* --- 2. instruksi level 11 ---------------------------------------------- */
  const insL11Lama = `    'Ambil \`/api/daftar-buku\` yang berisi \`{ buku: [...] }\`. Tulis JUMLAH bukunya ke \`#jumlah\` — pakai \`.length\`, bukan menghitung sendiri.',`
  const insL11Baru = `    'Soal menyiapkan \`alamat\` yang menunjuk katalog berbeda-beda. Ambil \`alamat\` itu, urai badannya, lalu tulis JUMLAH bukunya ke \`#jumlah\` — pakai \`.length\`, bukan menghitung sendiri.',`
  const adaIns11 = isi.includes(insL11Lama)
  isi = isi.replace(insL11Lama, insL11Baru)

  /* --- 3. instruksi level 13 ---------------------------------------------- */
  const insL13Lama = `    'Kali ini tampilkan SELURUH katalog: ambil \`/api/daftar-buku\`, lalu untuk setiap buku buat satu \`<li>\` berisi judulnya dan tambahkan ke \`#daftar\`. Hasilnya harus tiga baris.',`
  const insL13Baru = `    'Kali ini tampilkan SELURUH katalog: ambil \`alamat\` yang disiapkan soal, lalu untuk setiap buku buat satu \`<li>\` berisi judulnya dan tambahkan ke \`#daftar\`. Katalognya bisa berisi dua atau tiga buku.',`
  const adaIns13 = isi.includes(insL13Lama)
  isi = isi.replace(insL13Lama, insL13Baru)

  /* --- 4. petunjuk level 11 ----------------------------------------------- */
  const petL11Lama = `    '\`data.buku\` adalah daftar (array).',
    'Panjangnya dibaca dengan \`.length\`, tanpa tanda kurung.',
    'Bungkus dengan \`String(...)\` sebelum ditulis ke \`textContent\`.',`
  const petL11Baru = `    'Soal memberi \`alamat\`; jawabanmu harus memakainya.',
    'Panjangnya dibaca dengan \`data.buku.length\`, tanpa tanda kurung.',
    'Bungkus dengan \`String(...)\` sebelum ditulis ke \`textContent\`.',`
  const adaPet11 = isi.includes(petL11Lama)
  isi = isi.replace(petL11Lama, petL11Baru)

  /* --- 5. salahUmum level 11: ganti "tulis mati" ------------------------- */
  const salL11Lama = `    '// Salah: menulis angkanya mati, bukan membaca dari data.\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\ndocument.querySelector("#jumlah").textContent = "3"\\n',`
  const salL11Baru = `    '// Salah: mengabaikan alamat dari soal, jadi salah untuk katalog yang isinya berbeda.\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\ndocument.querySelector("#jumlah").textContent = String(data.buku.length)\\n',`
  const adaSal11 = isi.includes(salL11Lama)
  isi = isi.replace(salL11Lama, salL11Baru)

  /* --- 6. petunjuk level 13 ----------------------------------------------- */
  const petL13Lama = `    'Di dalam \`forEach\`, setiap \`buku\` adalah satu objek dari daftar.',`
  const petL13Baru = `    'Soal memberi \`alamat\`; jawabanmu harus memakainya, karena jumlah bukunya berubah-ubah.',
    'Di dalam \`forEach\`, setiap \`buku\` adalah satu objek dari daftar.',`
  const adaPet13 = isi.includes(petL13Lama)
  isi = isi.replace(petL13Lama, petL13Baru)

  /* --- 7. salahUmum level 13: ganti "objek, bukan judul" jadi abaikan alamat */
  const salL13Lama = `    '// Salah: mengambil objeknya, bukan judulnya, jadi tiap baris [object Object].\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\nlet daftar = document.querySelector("#daftar")\\ndata.buku.forEach(function (buku) {\\n  let li = document.createElement("li")\\n  li.textContent = buku\\n  daftar.appendChild(li)\\n})\\n',`
  const salL13Baru = `    '// Salah: mengabaikan alamat dari soal, jadi jumlah barisnya salah untuk katalog lain.\\nlet respons = await fetch("/api/daftar-buku")\\nlet data = await respons.json()\\nlet daftar = document.querySelector("#daftar")\\ndata.buku.forEach(function (buku) {\\n  let li = document.createElement("li")\\n  li.textContent = buku.judul\\n  daftar.appendChild(li)\\n})\\n',`
  const adaSal13 = isi.includes(salL13Lama)
  isi = isi.replace(salL13Lama, salL13Baru)

  writeFileSync(BERKAS, isi, 'utf8')
  console.log(
    `server:${jmlServer} ins11:${adaIns11} ins13:${adaIns13} pet11:${adaPet11} sal11:${adaSal11} pet13:${adaPet13} sal13:${adaSal13}`,
  )
}

main()

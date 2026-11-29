/*
 * MENGGANTI ISI LEVEL 18 dan `salahUmum`-nya.
 *
 * KENAPA PAKAI SKRIP, BUKAN EDIT TANGAN: blok yang diganti ~90 baris dan
 * berisi banyak tanda kutip serta karakter khusus. Menyalinnya utuh ke dalam
 * perintah shell berisiko mengubah isinya tanpa terlihat — persis kesalahan
 * yang pernah terjadi di skrip worker.
 *
 * PAKAI: node scripts/_ganti-l18.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'

const berkas = 'content/m8-ujian-mid.ts'
let isi = readFileSync(berkas, 'utf8')

const baru = `  nomor: 18,
  judul: 'Ujian: keterangan suhu dari teks yang dibaca',
  instruksi:
    'Suhu datang sebagai TEKS di variabel \`suhuTeks\` berisi "32". Ubah menjadi angka dengan \`Number\` dan simpan ke \`suhu\`. Tulis "PANAS" ke \`#keterangan\` bila suhu 30 atau lebih, selain itu "SEJUK".',
  penjelasan: {
    konsep:
      'Nilai yang datang dari luar program SELALU berupa teks. \`Number()\` mengubahnya menjadi angka yang bisa dibandingkan — tanpa itu, "32" >= 30 membandingkan teks dengan angka, dan hasilnya tidak seperti yang kamu duga.',
    fungsi:
      'Formulir, kolom isian, dan data dari internet selalu memberi teks. Setiap aplikasi yang mengolah isian pengguna harus mengubahnya dulu.',
    caraPakai:
      'Tulis \`let suhu = Number(suhuTeks)\`. Lalu pakai \`if (suhu >= 30)\` untuk menulis \`#keterangan\`.',
    contoh: {
      keterangan: 'Mengubah teks menjadi angka lalu membandingkannya:',
      kode: 'let beratTeks = "12"\\nlet berat = Number(beratTeks)\\nlet kelas = berat >= 10 ? "BERAT" : "RINGAN"\\nconsole.log(kelas)',
      hasil: 'BERAT',
    },
    jebakan: [
      'Membandingkan \`suhuTeks\` langsung tanpa \`Number\` sehingga nilainya tetap teks.',
      'Menulis keterangan ke elemen yang salah sehingga \`#keterangan\` tidak berubah.',
      'Memakai \`> 30\` sehingga suhu tepat 30 dianggap SEJUK.',
    ],
  },
  kodeAwal: \`let suhuTeks = "32"
// suhu = suhuTeks diubah menjadi angka.
// Tulis "PANAS" ke #keterangan bila suhu >= 30, selain itu "SEJUK".
let suhu = 

\`,
  solusiAcuan: \`let suhuTeks = "32"
let suhu = Number(suhuTeks)
if (suhu >= 30) {
  document.querySelector("#keterangan").textContent = "PANAS"
} else {
  document.querySelector("#keterangan").textContent = "SEJUK"
}
\`,
  pemeriksa: {
    tipe: 'banyak',
    semua: [
      { tipe: 'nilai', nama: 'suhu', harapan: 32 },
      { tipe: 'dom', selektor: '#keterangan', harapan: { teks: 'PANAS' } },
    ],
  } as never,
`

// Potong mulai dari "nomor: 18" sampai tepat sebelum "skor:" milik level 18.
const mulai = isi.indexOf('  nomor: 18,\n  judul:')
if (mulai === -1) throw new Error('level 18 tidak ditemukan')
const akhirPenanda = '  skor: skor('
const akhir = isi.indexOf(akhirPenanda, mulai)
if (akhir === -1) throw new Error('skor level 18 tidak ditemukan')

isi = isi.slice(0, mulai) + baru + isi.slice(akhir)

writeFileSync(berkas, isi, 'utf8')
console.log('level 18 diganti')

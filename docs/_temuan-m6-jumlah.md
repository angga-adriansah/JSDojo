# Temuan: `harapan.jumlah` tidak bisa membedakan "kosong" dari "satu"

Cacat mesin ke-8 yang ditemukan saat menulis M6. Ini yang paling luas
jangkauannya: **37 level di 6 materi** memakai `harapan.jumlah`, dan selama cacat
ini ada, level-level itu meluluskan kode yang tidak membuat apa pun.

## Gejala

`scripts/_uji-jalan-panggung-level.ts` dan `_selidik-jumlah-banyak.ts` mengukur
tiga keadaan pada pemeriksa:

```js
{ tipe: 'dom', selektor: '#daftar', harapan: { jumlah: 1 } }
```

| Isi `#daftar` | Hasil sebelum perbaikan | Seharusnya |
|---|---|---|
| kosong | **LULUS** | gagal |
| satu `<li>` | LULUS | LULUS |
| tiga `<li>` | gagal | gagal |

Jadi "kosong" dan "satu" **tidak bisa dibedakan**. Terukur sama di tingkat atas,
di dalam `banyak`, dan di dalam `jalan` — jadi ini bukan soal bersarang, melainkan
di `periksa-dom.ts` sendiri.

`jumlah: 0` juga salah dengan cara yang sama, dan itu membuat soal "hapus semua
baris" **mustahil** dinyatakan benar.

## Sebabnya

```js
let jumlah = dokumen.querySelectorAll(selektor).length   // #daftar -> 1
if (jumlah === 1) {
  const anak = elemen.children.length
  if (anak > 0) jumlah = anak        // <-- ketika kosong, anak = 0, syarat gagal
}
```

Untuk selektor ber-ID yang menunjuk satu wadah, `jumlah` selalu 1. Saat wadahnya
kosong, `anak > 0` tidak terpenuhi sehingga `jumlah` **tidak pernah diganti** —
angka 1 yang tersisa itu artinya "ada satu elemen `#daftar`", bukan "ada satu
baris di dalamnya".

Niat aslinya masuk akal: pemain boleh menulis pemeriksaan yang sama dengan
`document.querySelectorAll('.item').length`, dan kedua bentuk harus diterima.
Yang salah adalah cara memutuskannya — memakai **jumlah anak**, padahal jumlah
anak itulah yang sedang ditanyakan. Keadaan yang membuatnya nol justru keadaan
yang paling perlu dinilai.

## Perbaikan

Yang menentukan "wadah atau kumpulan" adalah **bentuk selektornya**, bukan
jumlah anaknya:

- selektor ber-ID (`#daftar`) → menunjuk satu wadah yang sudah ada di halaman
  awal, jadi yang diperiksa adalah **anak-anaknya**, termasuk ketika nol;
- selektor lain (`li`, `.item`) → menunjuk kumpulan, jadi hitungan
  `querySelectorAll` yang dipakai.

Terukur sesudah perbaikan (`scripts/_selidik-periksa-jumlah.ts`), 9 dari 9 benar:

```
jumlah: 1   kosong gagal · satu LULUS · tiga gagal
jumlah: 3   kosong gagal · satu gagal · tiga LULUS
jumlah: 0   kosong LULUS · satu gagal
```

## Dampak ke materi yang sudah ada

Diukur dengan menjalankan seluruh suite sesudah perbaikan: **tidak ada level lama
yang berubah hasilnya**. Yang tersisa merah hanya dua level M6 yang sedang ditulis,
dan keduanya karena kesalahan soal, bukan karena perbaikan ini:

- M6 L17 — `solusiAcuan` menaruh nilai suntikan di posisi yang salah, sehingga
  `hasil[1]` tidak berisi nilai yang diharapkan;
- M6 L13 — `salahUmum` menghasilkan hasil akhir yang identik dengan jawaban benar.

## Pagar

`tests/periksa-jumlah.test.ts` — 7 tes. Dibuktikan **bergigi**: dengan perbaikan
dicabut, 2 tes menjadi merah; dipulihkan, 7 hijau lagi.

Kenapa ditulis sebagai tes, bukan hanya skrip: cacat ini tidak pernah
menghasilkan galat. Gejalanya hanya kelulusan palsu, jadi tanpa tes ia akan
kembali tanpa ada yang menyadarinya. `scripts/` juga tidak dijalankan CI.

# Catatan: cacat `pengambil` — P5 tidak bisa dimainkan selama ±3 sesi

Ditulis 2026-01-XX setelah P5 dinyatakan lulus di peramban.

## Gejala

Semua jawaban **benar** di P5 ditolak. Balon naga berkata:

```
Kodemu berhenti karena kesalahan: Uncaught SyntaxError: Unexpected identifier 'undefined'
```

Yang menipu: **408 tes Node lulus semua.** `tsc` bersih. Tes render JSDOM lulus.
Cacat ini hanya muncul saat level **dimainkan**.

## Sebab sebenarnya

`src/lib/sandbox/skrip-worker.ts` adalah **template literal yang dikirim sebagai
TEKS** ke peramban. Di dalam blok `pengambil` ada:

```ts
' !== \'undefined\') { __kumpul[' +
```

Byte di berkas: `92 39` = `\'` — escape **ada** dan sah sebagai TypeScript.

Tetapi di dalam **template literal**, `\'` dievaluasi menjadi `'` (backslash
**dibuang**). Jadi teks yang sampai ke peramban:

```js
' !== 'undefined') { __kumpul[' +
```

String ditutup lebih awal → `undefined` menjadi identifier liar →
`SyntaxError: Unexpected identifier 'undefined'`.

## Mengapa lama tidak ketemu

Tiga sebab, dan ketiganya menipu:

1. **`tsc` tidak bisa melihatnya.** Isinya string; bagi pemeriksa tipe semuanya sah.
2. **`Get-Content -Raw` PowerShell menampilkan `\n` sungguhan sebagai `\n`.**
   Saya menyimpulkan berkasnya rusak, lalu menyimpulkan berkasnya benar, lalu
   rusak lagi — dua kesimpulan salah berturut-turut, masing-masing diikuti edit
   yang tidak menyentuh masalah.
3. **Penyelidik pertama saya membaca berkas `.ts` mentah dari Node** dan
   menyambung template literal secara manual. Itu **bukan** yang dilakukan Next.
   Hasilnya `__hasil: 12` (LULUS) di Node sementara peramban gagal — jawaban
   yang menyesatkan.

## Bukti yang akhirnya menentukan

- **Byte**: `39 32 33 61 61 32 92 39 117 110 100 ...` — escape ada di sumber.
- **Evaluasi template literal sungguhan** (`eval('`' + isi + '`')`) menunjukkan
  hasilnya `' !== 'undefined')` — backslash hilang.
- **Teks yang dikirim Next**: 6886 karakter, cocok persis dengan template
  literal setelah evaluasi. Next **tidak** merusak apa pun; berkasnya sendiri
  yang menghasilkan teks rusak.

## Perbaikan

Dikembalikan ke bentuk yang **terbukti bekerja di P4** (commit `59122a3`):

```ts
' !== \\u0022undefined\\u0022) { __kumpul[' +
```

`\u0022` adalah escape untuk tanda kutip ganda. Di dalam template literal ia
**tetap** menjadi `"`, tidak dibuang seperti `\'`.

Diambil langsung dari git (`git show 59122a3:...`) lewat skrip Node, bukan
diketik ulang — karena mengetik ulang adalah cara saya merusaknya sejak awal.

## Aturan yang lahir dari sini

1. **Jangan pernah memakai `\'` di dalam `skrip-worker.ts`.** Pakai `\u0022`.
2. **Jangan memakai blok komentar `/* */` di dalam template literal itu.**
   Komentar ikut terkirim ke peramban dan merusak program. Pakai `//`.
3. **Jangan memakai backtick atau `${` di dalamnya.**
4. **`NL` untuk baris baru**, jangan escape `\n` yang bisa ditulis ulang.
5. **Verifikasi dengan `scripts/_periksa-worker.mjs`**, yang mengevaluasi isi
   worker sebagai JavaScript. Ini menangkap cacat yang `tsc` lewatkan.
6. **Setiap perubahan pada berkas ini WAJIB diuji di peramban**
   (`scripts/_uji-p5.mjs`), bukan hanya dengan tes Node.

## Cacat susulan yang ikut ketemu

Setelah sandbox hidup, muncul dua cacat pesan yang sebelumnya tertutup:

1. **`tanpaKeluaran` salah arti untuk `panggil`.** Console kosong itu NORMAL
   pada materi Fungsi (soal meminta `return`, bukan `console.log`). Balon
   menyuruh pemain memakai `console.log` — memperbaiki hal yang tidak salah —
   dan **menutupi** pesan pemeriksa yang sebenarnya informatif.
   Diperbaiki di `HalamanLevel.tsx`: `tanpaKeluaran` tidak berlaku untuk `panggil`.

2. **`__hasil` bocor ke pemain.** Balon berkata "Variabel `__hasil` seharusnya
   0". Pemain tidak pernah menulis nama itu.

   Perbaikan pertama saya salah: mengganti teks `__hasil` menjadi frasa
   "nilai kembalian fungsinya" di pesan akhir. Hasilnya kalimat rusak:

   ```
   Variabel "nilai kembalian fungsinya" seharusnya 0, tetapi isinya 12.
   ```

   Perbaikan yang benar: **kalimatnya dibentuk berbeda di sumbernya**. Kini
   `bandingkanNilai` (`periksa.ts`) dan `periksaLangsung` (`jalankan-uji.ts`)
   memakai subjek `Nilai kembalian fungsinya` untuk `__hasil`, dan
   `Variabel "nama"` untuk variabel pemain sungguhan. Tidak ada lagi
   penggantian teks.

   CACAT AKAR: `periksaLangsung` di `jalankan-uji.ts` adalah SALINAN aturan
   pesan milik `bandingkanNilai`. Dua salinan = dua tempat yang bisa berbeda.
   Keduanya sekarang memakai aturan yang sama, dengan komentar silang.

3. **`namaVariabelDiperiksa` tidak mengambil variabel pemain untuk `panggil`.**
   Ini cacat yang paling sulit dilihat, karena **tesnya sendiri yang mengunci
   perilaku salahnya**.

   Kejadian: 24 dari 25 level P5 lulus di peramban. P5-13 gagal:

   ```
   Belum tepat. Kalau bahannya 3 — Variabel "menit" tidak ditemukan.
   ```

   Padahal solusi acuannya benar dan variabel `menit` ADA di kode pemain:
   `let menit = konversiMenit(3)`.

   Sebab: `namaVariabelDiperiksa` mengembalikan `[]` untuk `panggil`. Saya
   menulisnya dengan alasan yang benar — *jangan ambil nama FUNGSINYA, karena
   `JSON.stringify(fungsi)` menghasilkan `undefined`* — tetapi kesimpulannya
   salah: yang seharusnya dibuang hanya nama fungsi dan `__hasil`, bukan
   SEMUA variabel. Hanya P5-13 (dan level sejenis) yang memeriksa variabel
   pemain **selain** `__hasil`, sehingga tidak ada tes lain yang menyentuhnya.

   MENGAPA TES TIDAK MENANGKAPNYA — ini bagian yang penting:

   ```ts
   it('namaVariabelDiperiksa mengembalikan kosong untuk panggil', () => {
     expect(namaVariabelDiperiksa(luasPersegi)).toEqual([])
   })
   ```

   Tes itu **menuliskan cacatnya sebagai harapan**. Selama perilakunya salah,
   tesnya hijau. 418 tes lulus, `tsc` bersih, dan satu-satunya yang tahu
   adalah pemain.

   Pelajarannya: tes yang mengunci "keluaran fungsi saya" hanya berguna kalau
   keluarannya benar. Tes untuk aturan seperti ini harus menguji **akibatnya**
   (kode yang menyimpan hasil fungsi ke variabel harus LULUS), bukan bentuk
   kembaliannya. Tes pengganti sekarang melakukan keduanya.

## Batas waktu tes yang juga salah ukur

`§8-1` dan `§8-2` di `tests/konten.test.ts` gagal di suite penuh, tetapi bukan
karena konten. Terukur:

- §8-2 seluruhnya: **10 073 ms** untuk 394 pemeriksaan (sendirian, aman)
- §8-1 seluruh P5: **197 ms**; paling lambat P5-1 = 17 ms
- **P5-4: 13 ms sendirian, 1745 ms** saat suite penuh (27 worker jsdom)

Kegagalannya **berpindah-pindah level** tiap run — tanda pasti rebutan CPU.

Perbaikan yang dipilih: **bukan** menaikkan ambang level (itu mematikan
gunanya), melainkan **mengukur ulang sekali** sebelum melaporkan. Lonjakan
karena beban mesin hilang saat diulang; soal yang memang boros akan lambat lagi.
`BATAS_TES_BERAT` dinaikkan 30 → 120 detik dengan alasan terukur tertulis.

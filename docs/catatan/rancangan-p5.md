# P5 — Fungsi dasar: rancangan 25 level

Ditulis SEBELUM kode, sama seperti `rancangan-p2.md`, `rancangan-p3.md`, dan
`rancangan-p4.md`. Alasannya sudah terbukti tiga kali: kalau "objek apa yang
mewakili soal ini" diputuskan sambil menulis soal, hasilnya apel di semua level.

## Materi ini mengajarkan apa

`daftar-materi.ts`: **"Membuat fungsi, memberi parameter, dan mengembalikan nilai
dengan return."** 25 level, **9 tahap**.

Tiga kata kunci: **MEMBUAT**, **MEMBERI PARAMETER**, **MENGEMBALIKAN NILAI**.
Materi ini bukan tentang mengulang (P4) atau memilih (P3), melainkan tentang
**membungkus pekerjaan supaya bisa dipakai berkali-kali dengan bahan berbeda**.

## Kenapa P5 butuh mesin baru: pemeriksa `panggil`

Ini materi **pertama yang kodenya tidak melakukan apa pun saat dijalankan**.

Kode P1–P4 langsung bekerja: `let apel = 6`, `for (...)`, `if (...)`. Kode P5
hanya **mendefinisikan** sesuatu:

```js
function luasPersegi(sisi) {
  return sisi * sisi
}
```

Dijalankan apa adanya, kode itu mencetak **kosong** dan tidak membuat variabel
apa pun. Solusi yang BENAR akan terlihat persis seperti kode kosong.

Pemeriksa yang ada tidak bisa menanganinya:

| Pemeriksa | Untuk P5 | Kenapa gagal |
|---|---|---|
| `console` | ❌ | Pemain tidak diminta mencetak; ia diminta membuat fungsi |
| `nilai` | ❌ | Fungsi bukan nilai yang bisa di-JSON-kan (sandbox membuangnya) |
| `dom` | ❌ | Tidak ada DOM di materi ini |
| `jalan` | ⚠️ | Menjalankan kode, tetapi tetap tidak memanggil fungsinya |

Pemain yang menulis fungsi benar akan **ditolak**, dan yang menulis
`console.log(25)` akan **lulus**. Itu kebalikan dari yang diajarkan.

Jadi P5 menambah satu pemeriksa:

```ts
| {
    tipe: 'panggil'
    /** Nama fungsi yang harus ada di kode pemain. */
    fungsi: string
    /** Satu entri = satu kali panggil dengan bahan berbeda. */
    kasus: { argumen: (string | number | boolean)[]; harap: Pemeriksa }[]
  }
```

Cara kerjanya: sandbox **memanggil fungsi pemain** dengan argumen dari tiap
`kasus`, lalu **menyuntikkan hasil kembaliannya** ke dalam variabel khusus yang
bisa diperiksa `nilai`. Pemain tidak perlu tahu variabel itu ada.

### Kenapa `kasus` harus LEBIH DARI SATU

Satu kasus hanya membuktikan fungsinya bisa mengembalikan satu angka — dan angka
itu bisa ditulis mati:

```js
function luasPersegi(sisi) {
  return 25        // lolos kalau hanya diuji dengan sisi = 5
}
```

Dengan tiga kasus (5, 3, 1), angka mati gagal di kasus kedua. Ini pelajaran yang
sama dengan `jalan` di P4, tetapi objeknya berbeda: di sana **jumlah putaran**,
di sini **argumen fungsi**.

### Parameter tidak boleh ditulis sebagai nilai mati

Kasus yang paling sering ditulis pemula:

```js
function luasPersegi(sisi) {
  return 5 * 5      // mengabaikan parameter
}
```

Kasus kedua dan ketiga membongkarnya. Ini alasan keberadaan `kasus` sekaligus
alasan materi ini tidak bisa diajarkan tanpa mesin baru.

## Pola adegan P5 (dipilih dari sifat materinya)

Sifat fungsi: **satu alat, bahan masuk, hasil keluar**. Yang cocok digambarkan
bukan "banyak benda", melainkan **mesin/pengrajin** dan **hasil kerja yang bisa
diulang**.

| Sifat soal | Adegan yang dipakai | Kenapa |
|---|---|---|
| Fungsi mengembalikan angka | Satu makhluk "pengrajin" + papan angka besar berisi hasil | Hasilnya SATU angka yang harus dibaca apa adanya |
| Parameter mengubah hasil | Papan angka besar; argumen ditampilkan di label kondisi | Yang berubah karena argumen adalah ANGKA-nya |
| Fungsi memakai fungsi lain | Dua pengrajin berurutan | Rantai kerja terlihat |
| Fungsi mengembalikan teks | Tag nama di atas makhluk (`tag`) | Hasilnya teks, bukan angka |
| Fungsi tanpa parameter | Satu makhluk, hasil di papan | Tidak ada bahan, hanya hasil |

**Yang dipakai:** `variabelAngka` (paling sering — hasil fungsi adalah angka),
`tag` (untuk hasil teks), `variabelUtama`, `jalanTampil` (label "sisi = 5").

**Yang TIDAK dipakai:** `jumlah: 'namaVariabel'` untuk menggerakkan jumlah
makhluk. Hasil fungsi P5 jarang berupa jumlah benda; memaksakannya menghasilkan
adegan yang berbohong (persis teguran pemilik "jangan apel semua kamu buat").

## 9 tahap (25 level)

| Tahap | Level | Isi |
|---|---|---|
| 1. Fungsi pertama | 1–3 | Membuat fungsi, memanggilnya, `console.log(f())` |
| 2. Parameter | 4–6 | Satu parameter, dua parameter, argumen vs parameter |
| 3. Return | 7–9 | Mengembalikan nilai, beda `return` dan `console.log` di dalam fungsi |
| 4. Tanpa return | 10–11 | Fungsi tanpa `return` menghasilkan `undefined`; fungsi tanpa parameter |
| 5. Memakai hasilnya | 12–14 | Hasil fungsi disimpan di variabel, dipakai di hitungan |
| 6. Arrow function | 15–17 | `const f = (x) => x * 2`, bentuk singkat |
| 7. Fungsi memanggil fungsi | 18–20 | Satu fungsi memakai fungsi lain |
| 8. Return lebih awal | 21–23 | `return` sebagai jalan keluar, penjaga (guard) di awal |
| 9. Soal cerita | 24 | Aturan berlapis dalam satu fungsi |
| Ujian | 25 | Tanpa petunjuk |

Skor naik monoton dari 4 (level 1) sampai 12 (ujian).

## Aturan yang wajib dipatuhi setiap level

1. Tujuan soal → apa yang HARUS TERLIHAT → objek yang wajar. Tidak dibalik.
2. `solusiAcuan` WAJIB lulus pemerikanya sendiri (§8-1).
3. Minimal 3 `salahUmum` yang wajar, SEMUANYA harus gagal (§8-2). **Untuk P5 ini
   berarti: jawaban yang mengabaikan parameter HARUS gagal.**
4. Tepat 3 petunjuk per level; 0 untuk ujian (§8-4, §8-5).
5. `penjelasan.contoh.kode` memakai KASUS LAIN dari soal.
6. Nama variabel di adegan harus benar-benar dibuat `solusiAcuan`.
7. Komentar `kodeAwal` menyebut tugasnya dengan jelas.

## Risiko yang harus diperiksa lebih dulu

**Pengawas kode realtime menegur nama fungsi.** `variabelDipakai()` di
`pengawas-kode.ts` menganggap setiap nama yang bukan kata kunci sebagai
"variabel yang belum dibuat". Saat pemain menulis

```js
function luasPersegi(sisi) {
  return sisi * sisi
}
```

maka `luasPersegi` dan `sisi` akan ditegur sebagai variabel asing. Pesan itu
muncul SEBELUM sandbox berjalan, jadi pemain tidak punya cara melewatinya —
cacat yang sama bentuknya dengan P3 (pengawas menegur jawaban benar).

Perbaikannya: `variabelDipakai` harus membuang nama yang DIDEKLARASIKAN oleh
`function nama(...)` dan nama-nama di dalam daftar parameternya. Perlu tes
sendiri, karena ini kesalahan yang tidak terlihat di JSDOM.

## Kenapa hasil fungsi disuntikkan, bukan dikembalikan

Sandbox mengembalikan `nilai` lewat `JSON.parse(JSON.stringify(...))`. Fungsi
adalah objek, dan `JSON.stringify(fungsi)` menghasilkan `undefined` — jadi
meminta sandbox mengambil `luasPersegi` selalu kosong.

Karena itu sandbox yang MEMANGGIL fungsinya, dan yang dikirim balik hanyalah
hasilnya (angka/teks/boolean) — sesuatu yang aman di-JSON-kan. Pemain tidak
perlu tahu ini terjadi.

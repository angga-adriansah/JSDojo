# Temuan: "tulis mati" lolos karena pemeriksa hanya melihat hasil akhir

Cacat konten yang ditemukan oleh pagar §8-2 saat menulis M6, dan cara
memperbaikinya **tanpa membaca sumber kode pemain**.

## Gejala

`scripts/_diagnosa-salah-m6.ts M6` melaporkan **20 `salahUmum` yang DITERIMA
sebagai benar**. Polanya sama di banyak level:

```js
// salahUmum: teks mati, tanpa memakai janji
document.querySelector("#pesan").textContent = "siap"
```

Kode itu **memang salah** — ia tidak memakai janji sama sekali. Tetapi
pemeriksanya hanya bertanya "#pesan berisi apa?", jadi jawabannya cocok dan
pemain dinyatakan lulus. Inilah kebocoran yang paling merugikan: pemain bisa
lulus seluruh materi async dengan menghafal teks jawaban.

## Jalan yang salah lebih dulu

Sebelum menemukan bentuk yang benar, dua dugaan saya terukur SALAH:

| Dugaan | Hasil terukur | Kesimpulan |
|---|---|---|
| `tipe: 'dom'` bisa menyuntik nilai (`benih`) | `benih is not defined` | `dom` tidak menyuntik |
| `tipe: 'jalan'` bisa memakai DOM | `document is not defined` | `jalan` tidak punya DOM |

Jadi keduanya tidak bisa dipakai bersama apa adanya. Mencampur keduanya bukan
pilihan, dan menulis pemeriksa baru untuk 20 level adalah risiko yang tidak
perlu.

## Bentuk yang bekerja

`tipe: 'jalan'` menjalankan kode **sekali per kondisi**, dengan nilai suntikan
berbeda. Kalau level menyuntikkan `benih` = 6 dan = 9, sedangkan jawaban
mengharapkan 12 dan 18, maka kode "tulis mati 12" hanya cocok pada kondisi
pertama.

Terukur di `scripts/_selidik-jalan-nilai.ts`:

```
== A. jalan + periksa VARIABEL, SATU kondisi ==
  jawaban benar     LULUS
  tulis mati        LULUS          <-- SATU kondisi TIDAK cukup

== B. jalan + periksa VARIABEL, DUA kondisi ==
  jawaban benar     LULUS
  tulis mati        gagal — Dengan benih = 9 — Variabel "nilai" seharusnya 18, tetapi 12.

== C. jawaban benar tetapi memakai angka sendiri (6 * 2) ==
  nilai = 6 * 2     gagal — Dengan benih = 9 — Variabel "nilai" seharusnya 18, tetapi 12.
```

Kejadian C itu penting: **jawaban yang benar untuk satu kasus** juga gagal bila
angka asalnya ditulis sendiri. Itu memang yang diinginkan — level M6 meminta
memakai janji, bukan menghitung ulang.

## Aturan yang diambil

1. `salahUmum` yang hanya "tulis mati" harus diganti dengan salah paham yang
   **nyata** tentang materinya (mis. `await` terlewat, `.then` tanpa `return`,
   `String(promise)`), dan kesalahan itu menghasilkan nilai yang BERBEDA.
2. Kalau level memang menguji "nilai ini berasal dari janji", pemeriksaannya
   memakai `jalan` dengan **DUA kondisi** nilai suntikan yang berbeda.
3. Satu kondisi tidak boleh dipakai untuk membuktikan pemakaian nilai —
   terukur lolos untuk "tulis mati".

## Kenapa tidak memeriksa sumber kode

Mesin ini sengaja tidak membaca kode pemain (tidak ada `eval` atas teks,
tidak ada pencocokan pola). Memeriksa "apakah ada kata `await`" bisa dikelabui
dengan komentar, dan akan menolak jawaban benar yang ditulis berbeda. Yang
diperiksa adalah PERILAKU: dengan masukan berbeda, hasilnya harus berbeda pula.

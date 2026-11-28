# P2 — Operator: rancangan 25 level

Ditulis SEBELUM kode, supaya keputusan "objek apa yang mewakili soal ini" tidak
diputuskan sambil menulis (itu yang dulu menghasilkan apel di semua level).

## Aturan yang dipakai

1. Setiap level: tujuan soal → apa yang HARUS TERLIHAT → objek yang wajar.
2. Skor naik monoton (pagar §8-3): langkah 1→10.
3. Semua `solusiAcuan` WAJIB jalan; semua `salahUmum` WAJIB gagal.
4. Contoh di penjelasan memakai ANGKA LAIN dari soal.
5. Level 25 ujian tanpa petunjuk.

## Tabel rancangan

| # | Judul | Yang diperiksa | Adegan (alasan) |
|---|---|---|---|
| 1 | Tambah dua angka | `console` 12 | Angka besar 12 — hasil tambah harus TERBACA. Awal kosong, jadi naik = terlihat |
| 2 | Kurangi stok | `nilai` sisa=8 | `tumpukan` (barang di gudang) × sisa; pembeli = kelinci satu |
| 3 | Kali luas | `nilai` luas=48 | Angka besar 48 di `papan` — luas itu angka, bukan jumlah hewan |
| 4 | Bagi rata | `nilai` perAnak=4 | `kelinci` × perAnak: yang dibagi memang untuk kelinci |
| 5 | Sisa bagi | `nilai` sisa=1 | `apel` × sisa di keranjang — sisa 1 artinya 1 apel benar-benar tersisa |
| 6 | Pangkat | `nilai` hasil=64 | Angka besar 64 + `papan` — 64 terlalu banyak untuk digambar |
| 7 | Lebih besar dari | `nilai` lebihBanyak=true | DUA `keranjang` berisi 9 dan 5 — perbandingan butuh dua benda |
| 8 | Sama dengan | `nilai` sama=true | `lampuNyala`/`lampuMati` dari wujud: "sama?" = satu keadaan |
| 9 | Tidak sama | `nilai` beda=true | `kucing` dua + tag ⚠? → pakai `banyak` cek beda & dua benda |
| 10 | Lebih dari sama dengan | `nilai` cukupUmur=true | `manusia` + `papan` bertulis batas — keputusan izin |
| 11 | Dan (&&) | `nilai` bolehMasuk=true | `lampu` menyala hanya bila DUA syarat benar |
| 12 | Atau (\|\|) | `nilai` perluPayung=false | `hujan`? tidak ada. Pakai `lampu`+`kucing`: satu syarat benar |
| 13 | Tidak (!) | `nilai` tutup=false | `lampuNyala`/`lampuMati` dibalik `!` |
| 14 | Modulus genap/ganjil | `nilai` genap=true | `bunga` berpasangan + `papan` angka sisa |
| 15 | Operator gabung += | `nilai` skor=15 | Angka besar 15, `papan` papan skor |
| 16 | Teks + teks | `nilai` sapaan | `manusia` ×1 + tag sapaan (satu orang, namanya berubah) |
| 17 | Teks + angka (jebakan) | `console` "Total: 25" | Angka besar 25 di `papan` |
| 18 | Prioritas operator | `nilai` hasil=7 | Angka 7 + `papan` (urutan hitung) |
| 19 | Kurung mengubah hasil | `nilai` hasil=9 | Angka 9 + `papan` |
| 20 | Perbandingan teks | `nilai` sama=false | Dua `manusia` bertag "Budi" dan "budi" |
| 21 | Ganjil-genap bersyarat | `nilai` keterangan="ganjil" | `bunga`+`papan` — pakai ternary (babak 3) |
| 22 | Hitung diskon | `nilai` bayar=76500 | Angka besar 76500; `keranjang` sebagai belanja |
| 23 | Konversi + hitung | `nilai` total=3000 | Angka 3000; ketikan orang = `manusia`+tag |
| 24 | Bulat & sisa | `nilai` hari=8 sisa bg=2 | `papan` dua angka |
| 25 | UJIAN | `banyak` 3 nilai | Angka besar |

## Babak / tahap

1. Hitung dasar (1–6)
2. Bandingkan (7–10)
3. Logika (11–13)
4. Sisa & gabung (14–16)
5. Teks & angka (17–18)
6. Prioritas & kurung (19–20)
7. Gabung ke soal cerita (21–24)
(ujian level 25, tidak didaftarkan sebagai tahap)

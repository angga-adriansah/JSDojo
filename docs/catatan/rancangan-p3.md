# P3 — Percabangan: rancangan 25 level

Ditulis SEBELUM kode, sama seperti `rancangan-p2.md`. Alasannya masih sama: kalau
"objek apa yang mewakili soal ini" diputuskan sambil menulis soal, hasilnya
apel di semua level — kesalahan yang sudah ditegur pemilik.

## Kenapa P3 butuh mesin baru: pemeriksa `jalan`

Percabangan adalah materi pertama yang kodenya **berperilaku berbeda pada
keadaan berbeda**. Pemeriksa lama (`console`, `nilai`) menjalankan kode **sekali**,
jadi untuk soal "kalau umur ≥ 17 tampilkan dewasa, kalau tidak anak":

| Jawaban pemain | Pemeriksa lama | Pemeriksa `jalan` |
|---|---|---|
| `if (umur >= 17) … else …` | lulus | lulus |
| `console.log("dewasa")` (tanpa if) | **lulus** ← bohong | gagal |
| `if (true) console.log("dewasa")` | **lulus** ← bohong | gagal |
| `if (umur >= 17) …` tanpa `else` | **lulus** ← bohong | gagal |

Jadi pemeriksa `jalan` menjalankan kode **sekali per kondisi** dengan nilai awal
berbeda, dan **semua** kondisi harus benar. `dengan` diisi soal; pemain dilarang
membuat ulang variabel itu (`let umur = …` ditolak dengan pesan jelas), karena
kalau tidak, nilai suntikan tertimpa dan kedua jalan jadi sama.

Konsekuensi untuk penulisan konten: **variabel di `dengan` TIDAK dibuat di
`solusiAcuan`.** Ini berbeda dari P1/P2, dan sengaja — soalnya memang menyiapkan
datanya, seperti soal cerita.

## Aturan yang dipakai

1. Setiap level: tujuan soal → apa yang HARUS TERLIHAT → objek yang wajar.
2. Skor naik monoton, berakhir lebih tinggi dari awalnya (§8-3, §8-3b).
3. Semua `solusiAcuan` WAJIB lulus; semua `salahUmum` WAJIB gagal (§8-1, §8-2).
4. Tepat 3 petunjuk per level, 0 untuk ujian (§8-4, §8-5).
5. Contoh di `penjelasan` memakai KASUS LAIN dari soal.
6. Adegan: objek yang berubah wujud karena **keputusan** kode, bukan karena
   jumlah hitungan. Percabangan = memilih, jadi yang terlihat adalah **pintu
   terbuka/tertutup, lampu menyala/padam, penjaga yang bergeser** — bukan
   tumpukan barang yang bertambah.

## Pola adegan P3 (dipilih dari sifat materinya)

| Sifat soal | Adegan yang dipakai | Kenapa |
|---|---|---|
| Syarat membuka sesuatu | `lampuNyala`/`lampuMati` lewat `wujud` dari variabel hasil | Satu objek, dua keadaan — persis isi if |
| Dua kemungkinan (if/else) | Dua makhluk yang salah satunya muncul | Terlihat bahwa hanya SATU jalan yang dijalankan |
| Percabangan berlapis | `manusia` + `papan` bertulis tingkatan | Keputusan berjenjang: nilai → pangkat |
| Teks hasil cabang | `tag` di atas satu `manusia` | Wadah tetap satu, isinya berubah = pelajaran inti |
| switch | `pot`/`tumbuhan` yang berganti wujud per pilihan | Banyak pintu, satu yang terbuka |

**Tidak** dipakai: `variabelAngka` besar untuk P3, kecuali level yang memang
menghitung sesuatu di dalam cabang. Percabangan tidak menghasilkan angka besar;
memaksakan papan angka di sini justru mengaburkan intinya.

## Tabel rancangan

| # | Judul | Yang diperiksa | Adegan (alasan) |
|---|---|---|---|
| 1 | If yang pertama | `jalan` umur 20/15 → 1 keluaran | `lampu` mati → **menyala** saat kode benar. Pintu pertama. |
| 2 | Else: jalan kedua | `jalan` nilai 80/50 | Dua `bunga`: satu muncul hanya saat cabang lain jalan |
| 3 | Else if: tiga jalan | `jalan` 3 nilai | Tiga `pot` berjajar, satu bertunas |
| 4 | Perbandingan `>` vs `>=` | `jalan` 17/16 | `papan` bertulis "17" + `manusia` penjaga |
| 5 | Sama dengan `===` | `jalan` 2 kondisi teks | `manusia` bertag nama: satu orang, nama berubah |
| 6 | Tidak sama `!==` | `jalan` 2 kondisi | `kucing` yang hanya muncul saat nama beda |
| 7 | If bersarang | `jalan` 3 kondisi | `pohonApel` + `keranjang`: syarat di dalam syarat |
| 8 | Dan `&&` | `jalan` 4 kombinasi | `lampu` hanya menyala bila DUA syarat benar |
| 9 | Atau `\|\|` | `jalan` 4 kombinasi | `lampu` menyala bila SALAH SATU benar |
| 10 | Tidak `!` | `jalan` 2 kondisi | `lampuNyala` menjadi `lampuMati` karena `!` |
| 11 | Switch: pilihan nama | `jalan` 3 kondisi | `pot` berganti wujud per pilihan |
| 12 | Switch: angka hari | `jalan` 3 kondisi | `manusia`+tag nama hari |
| 13 | switch + default | `jalan` 3 kondisi | `papan` bertulis "TIDAK DIKENAL" |
| 14 | Ternary | `jalan` 2 kondisi | `burung` muncul/lenyap dari satu baris |
| 15 | If untuk tebak angka | `jalan` 3 kondisi | `kelinci` menebak, `bunga` hadiahnya |
| 16 | Kelipatan 3 | `jalan` 3 angka | `bunga` bertambah per kelipatan |
| 17 | Syarat teks kosong | `jalan` 2 kondisi | `papan` nama; tag kosong = tanpa tag |
| 18 | Huruf besar/kecil | `jalan` 2 kondisi | `manusia` bertag hasil `toLowerCase` |
| 19 | Bersarang + else if | `jalan` 4 kondisi | `papan` + `manusia`: pajak berjenjang |
| 20 | Gabung && dengan teks | `jalan` 3 kondisi | `ikan` yang hanya muncul saat dua syarat |
| 21 | Switch dengan `break` | `jalan` 3 kondisi | `papan` bertulis SEMUA label (uji break) |
| 22 | If di dalam fungsi | `jalan` 3 kondisi | `kuraKura` muncul sesuai nilai balik |
| 23 | Cabang menghitung | `jalan` 3 kondisi | `apel` bertambah sesuai cabang |
| 24 | Soal cerita: tiket | `jalan` 3 kondisi | `manusia`+tag harga; `papan` |
| 25 | UJIAN | `jalan` 4 kondisi | `lampu` + `papan` + `manusia` |

## Babak / tahap (7 tahap, sesuai `daftar-materi.ts`)

1. Pintu pertama (1–3)
2. Membandingkan (4–6)
3. Bersarang (7)
4. Logika dalam cabang (8–10)
5. Switch (11–13)
6. Bentuk singkat & teks (14–18)
7. Soal cerita (19–24)

Ujian level 25, tidak didaftarkan sebagai tahap — `kelompokkan()` di
`PetaLevel.tsx` memisahkannya sendiri.

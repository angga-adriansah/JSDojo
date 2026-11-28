# Rancangan P6 — Array dasar (25 level, 8 tahap)

Acuan materi (`content/daftar-materi.ts`):
"Menyimpan banyak nilai sekaligus dan mengubahnya dengan push, pop, shift, unshift."

Acuan desain: `docs/desain-v4.md`. Pola mengikuti P1–P5.

---

## 1. Pertanyaan pertama: soal ini minta pemain MENGHASILKAN apa?

Pemilik menegur: "itu soalnya tujuannya untuk menampilkan apa, baru kemudian
tentukan dan buat, jangan bilang apel, apel semua kamu buat". Jadi setiap level
dijawab dengan tiga pertanyaan yang sama seperti P2:

1. Soal meminta pemain menghasilkan **apa**?
2. Kalau kodenya benar, **apa yang harus terlihat** sehingga pemain yakin?
3. Objek apa yang **paling wajar** mewakili hal itu?

### Ciri khas materi Array

Berbeda dari P1–P5, nilai yang dihasilkan di sini adalah **daftar** — dan daftar
itu punya panjang. Panjang daftar adalah angka yang bisa dilihat: 3 nama berarti
3 benda, 5 angka berarti 5 benda. Itu satu-satunya materi PEMULA yang
"jumlah benda di adegan" benar-benar berarti jumlah.

Maka pola adegan P6:

| Jenis soal | Yang dihasilkan | Adegan |
|---|---|---|
| Membuat array | daftar dengan panjang tertentu | makhluk sebanyak `array.length` |
| push / unshift | daftar BERTAMBAH | makhluk bertambah → perubahan terlihat |
| pop / shift | daftar BERKURANG | makhluk berkurang |
| Membaca `array[i]` | satu nilai | tag di atas makhluk |
| `length` | satu angka | `variabelAngka` |
| `indexOf` / `includes` | posisi / boolean | `wujud` (ada / tidak ada) |
| join | teks gabungan | `tag` panjang teks → makhluk |

**BAHAYA yang harus dihindari (pelajaran P1):** panjang TEKS tidak boleh
menentukan jumlah makhluk. `nama = "Budi"` → 4 kelinci adalah bug yang sudah
ditegur. Jadi di P6, yang menentukan jumlah adalah **`.length` dari array**,
bukan panjang teks. `variabelTeks` hanya dipakai saat hasil akhirnya memang teks
yang panjangnya bermakna (mis. `join` dengan pemisah).

---

## 2. Delapan tahap

| Tahap | Level | Isi |
|---|---|---|
| 1 | 1–3 | Membuat array & membaca isinya |
| 2 | 4–6 | `length` dan indeks (termasuk indeks terakhir) |
| 3 | 7–9 | Mengubah isi: `array[i] = nilai` |
| 4 | 10–12 | `push` — menambah di belakang |
| 5 | 13–15 | `pop` — mengambil dari belakang |
| 6 | 16–18 | `unshift` & `shift` — bekerja di depan |
| 7 | 19–21 | Mencari: `indexOf`, `includes` |
| 8 | 22–24 | Menggabung: `join`, dan array di dalam array |
| ujian | 25 | tanpa petunjuk |

Skor naik monoton dari 3 (L1) sampai 12 (L25).

---

## 3. Pemeriksa yang dipakai

Materi ini hampir seluruhnya tentang **isi variabel**, jadi `nilai` adalah
pemeriksa utama. Tetapi `nilai` membandingkan dengan `!==` setelah JSON — array
dibandingkan sebagai nilai, bukan referensi: `bandingkanNilai` memakai
`harapan !== dapat` pada nilai yang sudah di-JSON-kan oleh sandbox. Untuk array,
`harapan` berbentuk array di konten, sedangkan `dapat` adalah hasil JSON
(`unknown[]`). **Keduanya array JavaScript**, jadi `!==` akan SELALU benar
untuk dua array berbeda — artinya pemeriksa `nilai` dengan harapan array
TIDAK PERNAH lulus, atau lebih buruk, selalu gagal.

Karena itu **konten P6 tidak boleh memakai `nilai` dengan `harapan` berupa
array.** Yang dipakai:

- `nilai` dengan harapan **angka** → `panjang` (`array.length`)
- `nilai` dengan harapan **teks** → `nama`, `gabungan`, `pertama`, `terakhir`
- `nilai` dengan harapan **boolean** → `ada`
- `banyak` untuk memeriksa dua hal sekaligus (isi + panjang)
- `console` untuk soal yang memang minta menampilkan

Ini BUKAN pelonggaran: soal "buat array berisi tiga nama" tetap diperiksa
dengan **panjang** array + **isi elemen yang dibaca satu per satu** ke variabel
terpisah. Dengan begitu jawaban salah tetap tertangkap.

---

## 4. Objek per level (dipilih dari tujuan, bukan dari contoh)

Setiap baris: level → apa yang dihasilkan → wujud di adegan.

1. **Membuat array 3 nama buah-buahan** → 3 pohon buah → `pohonApel × panjang`
2. **Membaca isi pertama** → 1 kucing yang ditunjuk → `tag: pertama`
3. **Menampilkan semua isi** → 3 burung bernyanyi → `console`
4. **`length`** → papan angka besar "3" → `variabelAngka: panjang`
5. **Indeks terakhir** → kupu-kupu terakhir diberi nama → `tag: terakhir`
6. **Indeks di tengah** → lebah di tengah → `tag: tengah`
7. **Mengubah satu isi** → ulat berganti wujud → `wujud`
8. **Mengubah isi terakhir** → kodok → `tag`
9. **Menghitung isi setelah diubah** → papan angka → `variabelAngka`
10. **`push` satu** → kelinci bertambah 3 → 4 → `kelinci × panjang`
11. **`push` beberapa** → rumput bertambah → `rumput × panjang`
12. **`push` lalu `length`** → papan angka → `variabelAngka`
13. **`pop`** → apel berkurang → `apel × panjang`
14. **`pop` lalu simpan yang terambil** → apel terakhir di tangan manusia → `tag: terambil`
15. **`pop` sampai habis** → tanah kosong → `apel × panjang` (0)
16. **`unshift`** → ikan di depan → `ikan × panjang`
17. **`shift`** → ikan pertama berenang pergi → `tag: keluar`
18. **`shift` lalu `length`** → papan angka → `variabelAngka`
19. **`indexOf`** → posisi bunga di kebun → `tagAngka`? tidak → `variabelAngka: posisi`
20. **`includes`** → lampu menyala bila ada → `wujud`
21. **`indexOf` yang tidak ada** → kaktus tidak ditemukan → `variabelAngka: posisi` (-1)
22. **`join`** → burung terbang berbaris, teks di tag → `tag: gabungan`
23. **`join` dengan pemisah** → `tag`
24. **Array di dalam array** → sarang: burung di dalam pohon → `pohonApel × panjang`
25. **UJIAN** — gabungan push, pop, length → papan angka + makhluk

---

## 5. Variabel yang WAJIB dibuat pemain

Setiap nama variabel yang dipakai `adegan` harus benar-benar dibuat di
`solusiAcuan` — kalau tidak, adegan membaca `undefined` dan tampil kosong tanpa
galat (cacat yang sudah terjadi di P1). Dijaga
`tests/adegan-semua-materi.test.ts`.

`variabelDipakai()` di `pengawas-kode.ts` juga menegur variabel yang dipakai
sebelum dibuat. Karena itu `kodeAwal` setiap level menyebutkan variabel apa yang
harus dibuat dan kegunaannya — permintaan pemilik untuk P3 yang berlaku di sini
juga.

---

## 6. Ujian (L25)

Tanpa petunjuk (`petunjuk: []`), skor 12. Soal menggabung tiga operasi:
membuat array, `push`, `pop`, lalu melaporkan `length` akhir.

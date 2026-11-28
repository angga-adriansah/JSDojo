# Rancangan P7 — Object dasar (25 level, 7 tahap)

Acuan materi (`content/daftar-materi.ts`):
"Menyimpan data berlabel dengan object, membaca properti, dan menelusuri object
bersarang."

---

## 1. Pertanyaan pertama: soal ini minta pemain MENGHASILKAN apa?

Sama seperti P1–P6, setiap level dijawab dengan tiga pertanyaan:

1. Soal meminta pemain menghasilkan **apa**?
2. Kalau kodenya benar, **apa yang harus terlihat** sehingga pemain yakin?
3. Objek apa yang **paling wajar** mewakili hal itu?

### Ciri khas materi Object

Berbeda dari Array: **array berurutan nomor, object berurutan LABEL.**

| | Array | Object |
|---|---|---|
| Cara akses | `daftar[0]` | `hewan.nama` |
| Yang diingat | posisi | nama properti |
| Cocok untuk | banyak hal sejenis | satu hal dengan banyak sifat |

Itu perbedaan yang paling penting untuk ditampilkan di layar: array menambah
**jumlah** benda, object mengubah **label** pada satu benda.

### Pola adegan P7

Object adalah SATU makhluk dengan BANYAK sifat. Jadi:

| Jenis soal | Yang dihasilkan | Adegan |
|---|---|---|
| Membuat object | satu benda berlabel | 1 makhluk + `tag` properti |
| Membaca properti | satu nilai | `tag` / `variabelAngka` |
| Mengubah properti | rupa berbeda | `wujud` |
| Menambah properti | sifat baru muncul | `tag` berubah |
| Object bersarang | benda di dalam benda | makhluk bertingkat |
| `Object.keys` | jumlah label | `variabelAngka` |
| Array of object | banyak benda berlabel | makhluk × panjang |

**BAHAYA yang dihindari (pelajaran P1, ditegaskan lagi di P6):**
panjang TEKS tidak boleh menentukan jumlah makhluk. Satu kucing bernama "Moli"
tetap SATU kucing, berapa pun huruf namanya.

---

## 2. Tujuh tahap

| Tahap | Level | Isi |
|---|---|---|
| 1 | 1–3 | Membuat object & membaca properti |
| 2 | 4–6 | Mengubah & menambah properti |
| 3 | 7–9 | Properti berisi angka & perhitungan |
| 4 | 10–13 | Object bersarang |
| 5 | 14–17 | Array di dalam object & object di dalam array |
| 6 | 18–21 | `Object.keys`, `Object.values`, menghitung properti |
| 7 | 22–24 | Menggabung: object sebagai data utuh |
| ujian | 25 | tanpa petunjuk |

Skor naik monoton dari 3 (L1) sampai 12 (L25).

---

## 3. Pemeriksa

Sama seperti P6: `nilai` sudah bisa membandingkan object (diperbaiki di
`periksa.ts` + `jalankan-uji.ts`, dijaga `tests/periksa-nilai-array.test.ts`).

Yang dipakai:

- `nilai` harapan **object** → memeriksa isi lengkap
- `nilai` harapan **angka/teks/boolean** → membaca satu properti
- `banyak` → isi object + nilai satu properti sekaligus
- `console` → soal yang memang minta menampilkan

---

## 4. Objek per level (dipilih dari tujuan, bukan dari contoh)

1. Object 3 sifat (kucing) → 1 kucing, tag nama
2. Membaca properti → tag
3. Menampilkan semua properti → console
4. Mengubah properti → wujud berubah
5. Menambah properti baru → tag bertambah
6. Menghapus properti (`delete`) → jumlah sifat berkurang, papan angka
7. Properti angka + hitung umur → papan angka
8. Harga × jumlah → papan angka
9. Total belanja dari dua object → papan angka
10. Object bersarang satu tingkat → 1 makhluk, tag
11. Bersarang dua tingkat → tag
12. Membaca properti bersarang ke variabel → tag
13. Mengubah properti bersarang → wujud
14. Array di dalam object (`hobi.length`) → makhluk sebanyak hobi
15. Object di dalam array → makhluk × panjang
16. Membaca satu object dari array → tag
17. Menjumlah properti semua object di array → papan angka
18. `Object.keys().length` → papan angka
19. `Object.values()` → console
20. `Object.keys()` → console
21. Memeriksa properti ada (`"umur" in hewan`) → lampu nyala/padam
22. Object berisi object berisi angka → hitung total → papan angka
23. Menggabung dua object → makhluk + tag
24. Object dengan array of object di dalamnya → hitung total → papan angka
25. UJIAN — gabungan object, properti bersarang, hitung

---

## 5. Variabel yang WAJIB dibuat pemain

Setiap nama di `adegan` (`tag`, `jumlah`, `variabelAngka`, `wujudDari`) harus
benar-benar dibuat di `solusiAcuan`. Dijaga `tests/adegan-semua-materi.test.ts`.

`kodeAwal` menyebutkan variabel yang harus dibuat beserta kegunaannya
(permintaan pemilik untuk P3, berlaku juga di sini).

---

## 6. PELAJARAN DARI P6 YANG DIPAKAI DI SINI

Di P6, **delapan** `salahUmum` ternyata DITERIMA sebagai benar, dan semuanya
satu pola: distraktor yang menghasilkan **keadaan akhir yang sama** dengan
jawaban benar (nilai di-hard-code, atau jawaban benar didaftarkan sebagai
salah).

Aturan yang dipakai menulis P7:

> Distraktor harus meninggalkan keadaan yang **bisa diamati berbeda**.

- ❌ `let nama = "Moli"` (menyalin nilai) → tidak bisa dibedakan
- ✅ `hewan.namaa` (salah ketik properti) → `undefined`, tertangkap
- ✅ `hewan["nama"]` lupa tanda kutip → galat, tertangkap
- ✅ indeks properti tertukar → nilai berbeda, tertangkap

Setelah P7 ditulis: jalankan audit yang sama seperti P6 (`scripts/_audit-salah-p6.ts`
disalin untuk P7) SEBELUM menyerahkannya ke `tests/konten.test.ts`, karena §8-2
berhenti pada kegagalan pertama.

---

## 7. Ujian (L25)

Tanpa petunjuk (`petunjuk: []`), skor 12. Menggabung pembuatan object, properti
bersarang, dan perhitungan dari beberapa properti.

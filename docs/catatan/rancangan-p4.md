# P4 — Perulangan: rancangan 25 level

Ditulis SEBELUM kode, sama seperti `rancangan-p2.md` dan `rancangan-p3.md`.
Alasannya masih sama dan sudah terbukti dua kali: kalau "objek apa yang mewakili
soal ini" diputuskan sambil menulis soal, hasilnya apel di semua level — kesalahan
yang sudah ditegur pemilik.

## Materi ini mengajarkan apa

`daftar-materi.ts`: **"Mengulang pekerjaan dengan for, while, do while, break, dan
continue."** 25 level, **6 tahap**.

Kata kuncinya **MENGULANG PEKERJAAN**. Ini bukan materi hitungan (P2) dan bukan
materi memilih (P3). Yang baru di sini: satu baris kode dikerjakan **berkali-kali**,
dan jumlah pengulangannya ditentukan **data**, bukan ditulis tangan.

## Pemeriksa yang dipakai — dan kenapa TIDAK perlu mesin baru

P3 butuh mesin baru (`jalan`) karena kodenya **berperilaku berbeda pada keadaan
berbeda**, dan pemeriksa lama hanya menjalankan kode sekali.

P4 **tidak** punya masalah itu. Kode perulangan selalu berjalan pada satu keadaan,
dan hasilnya adalah **deretan nilai**. Pemeriksa `console` sudah membandingkan
**urutan**, bukan kumpulan (lihat catatan di `periksa.ts` §2) — jadi ia justru
pemeriksa yang tepat:

| Jawaban pemain | Hasil | Kenapa |
|---|---|---|
| `for (let i = 1; i <= 5; i++) console.log(i)` | lulus | urutan 1..5 benar |
| `console.log(1)…console.log(5)` ditulis tangan | **lulus** | ⚠️ lihat di bawah |
| `for (let i = 5; i >= 1; i--) console.log(i)` | gagal | urutannya dibalik |

### Batas yang harus disadari: `console.log` lima kali TIDAK bisa dibedakan dari perulangan

Pemain bisa "menyelesaikan" soal `for` dengan menulis lima baris `console.log`.
Itu **tidak bisa ditolak pemeriksa mana pun yang bekerja dari keluaran**, dan
menolaknya butuh pemeriksa yang membaca kode sumber — yang justru rapuh dan mudah
diakali.

Keputusan: **tidak menambah mesin.** Gantinya, materi ini memakai tiga cara yang
membuat penulisan tangan menjadi **tidak wajar**, bukan sekadar tidak diperiksa:

1. **Jumlahnya dari variabel yang disiapkan soal** (`jalan` dengan `jumlah: 37`).
   Menulis 37 baris `console.log` bukan "jalan pintas cerdas" — itu jelas pekerjaan
   yang lebih besar dari menulis satu `for`. Pemain yang mencobanya belajar
   pelajarannya sendiri.
2. **Batasnya diuji di beberapa nilai** (`jumlah: 3`, `0`, `1`) sehingga perulangan
   yang salah batasnya GAGAL, sementara penulisan tangan harus ikut menyesuaikan
   tiga kali.
3. **`break`/`continue`/akumulasi** menghasilkan satu angka, bukan deretan — di situ
   pemeriksa `nilai` sudah ketat dan penulisan tangan benar-benar mustahil.

Yang tetap saya hindari: soal "tampilkan 1 sampai 5" dengan angka tertulis di soal.
Soal seperti itu memang hanya bisa diperiksa secara dangkal, jadi jumlah
pengulangannya **selalu** berasal dari variabel.

## Pola adegan P4 (dipilih dari sifat materinya)

Sifat perulangan: **satu pekerjaan, diulang, hasilnya bertambah**. Itu persis
gambaran benda yang **bertambah satu per satu** atau **bergerak maju per langkah**.

| Sifat soal | Adegan yang dipakai | Kenapa |
|---|---|---|
| Menampilkan deret | Makhluk yang jumlahnya = banyak putaran | Yang terlihat adalah "berapa kali aku mengulang" |
| Menjumlah | Satu wadah + banyak benda yang MASUK ke dalamnya | Akumulasi terlihat sebagai wadah yang terisi |
| Menghitung mundur | Makhluk yang jumlahnya menyusut | Arah putaran terbaca dari arah perubahan |
| `while` syarat berhenti | Makhluk yang berhenti di satu keadaan | Kapan berhentinya = inti `while` |
| `break` | Satu makhluk berhenti lebih awal dari yang lain | Berhenti SEBELUM waktunya adalah isi `break` |
| `continue` | Beberapa makhluk dilewati | Yang DILEWATI harus terlihat, bukan hanya yang jadi |

**Yang tidak dipakai: `variabelAngka`.** P4 memang sering menghasilkan angka besar
(total, faktorial), tetapi memakai papan angka besar di 25 level akan membuat P4
terlihat seperti P2. Papan angka besar hanya dipakai di level akumulasi, dan itulah
memang hasil yang harus dibaca pemain.

## 6 tahap (25 level)

| Tahap | Level | Isi |
|---|---|---|
| 1. `for` pertama | 1–4 | Menampilkan deret naik, jumlah dari variabel |
| 2. Batas & arah | 5–8 | `<=` vs `<`, mundur, langkah 2 |
| 3. Menjumlah | 9–12 | Akumulasi (`total += i`), rata-rata, faktorial |
| 4. `while` & `do while` | 13–16 | Syarat berhenti, beda `while` dan `do while` |
| 5. `break` & `continue` | 17–20 | Berhenti lebih awal, melewati satu nilai |
| 6. Perulangan dalam perulangan & soal cerita | 21–24 | Bersarang, pola bintang, cerita berlapis |
| Ujian | 25 | Tanpa petunjuk |

Skor naik monoton dari 4 (level 1) sampai 12 (ujian), berakhir lebih tinggi dari
awalnya (§8-3, §8-3b).

## Aturan yang wajib dipatuhi setiap level

1. Tujuan soal → apa yang HARUS TERLIHAT → objek yang wajar. Urutannya tidak
   dibalik.
2. `solusiAcuan` WAJIB lulus pemeriksanya sendiri (§8-1).
3. Minimal 3 `salahUmum` yang wajar, SEMUANYA harus gagal (§8-2).
4. Tepat 3 petunjuk per level; 0 untuk ujian (§8-4, §8-5).
5. `penjelasan.contoh.kode` memakai KASUS LAIN dari soal.
6. Nama variabel di adegan harus benar-benar dibuat `solusiAcuan`.
7. Variabel yang dipakai sebagai `jumlah` makhluk harus **angka**, bukan teks.
8. Jumlah tetap tidak melebihi `BATAS_MAKHLUK` (10).
9. Variabel yang disuntikkan lewat `jalan[].dengan` **tidak boleh** dibuat ulang di
   `solusiAcuan` — kalau dibuat, nilai suntikan tertimpa dan seluruh kondisi jadi
   sama.
10. Komentar `kodeAwal` menyebut **nama variabel dan nilainya**, bukan hanya
    "sudah disiapkan" (pelajaran dari P3).

## Kenapa banyak level memakai `jalan`, bukan `console` biasa

Supaya batas perulangan benar-benar teruji, jumlah putaran disuntikkan di beberapa
nilai. Contoh L1:

```ts
pemeriksa: {
  tipe: 'jalan',
  jalan: [
    { dengan: { jumlah: 5 }, harap: { tipe: 'console', urutan: ['1','2','3','4','5'] } },
    { dengan: { jumlah: 3 }, harap: { tipe: 'console', urutan: ['1','2','3'] } },
    { dengan: { jumlah: 1 }, harap: { tipe: 'console', urutan: ['1'] } },
  ],
}
```

Perulangan yang menulis `i <= 5` di dalam kode akan **gagal** pada kondisi kedua dan
ketiga. Ini yang membuat "hafal jawaban" tidak mungkin, tanpa perlu membaca kode
pemain.

Level yang hasilnya **satu angka** (akumulasi, `break`, faktorial) tetap memakai
`jalan` + `nilai` dengan alasan yang sama: satu kondisi tidak cukup untuk
membuktikan batasnya benar.

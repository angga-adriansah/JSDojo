# Tiga cacat mesin yang ditemukan sebelum M3 ditulis

Tarikh: sesi penulisan M3 (DOM). Ketiganya ditemukan **sebelum** satu pun level M3
ditulis, dan semuanya akan menghasilkan level yang "lulus" secara hampa.

## Cacat 1 — `tests/konten.test.ts` tidak mengirim `panggung`

**Gejala yang akan terjadi:** semua 35 level DOM dinyatakan "solusi acuan GAGAL"
dengan pesan *"Soal ini memeriksa DOM tetapi tidak punya halaman latihan"*.

**Sebab:** pagar §8 memanggil `jalankanPemeriksa(level.pemeriksa, level.solusiAcuan)`
tanpa argumen keempat. Pemeriksa `dom` menolak tanpa panggung — dan penolakan itu
BENAR; yang salah adalah pagarnya tidak mengirim data yang sudah ada di konten.

**Perbaikan:** helper `jalankanLevel(level, kode)` yang meneruskan
`level.panggung ?? null`, dipakai oleh §8-1 dan §8-2.

## Cacat 2 — `banyak` berisi `dom` meluluskan SEMUA jawaban

**Gejala terukur** (`scripts/_bongkar-banyak-dom.ts`):

| Kasus | Hasil |
|---|---|
| `periksaDom(...htmlSalah)` langsung | `false` ✅ |
| `{banyak, semua:[dom(...)]}` dengan kode salah | `true` ❌ |
| `{banyak, semua:[dom(harapan mustahil)]}` | `true` ❌ |

**Sebab:** `periksaLangsung` adalah fungsi SINKRON, sedangkan `periksaDom` async.
Fungsi itu berakhir dengan `return { lulus: true }` sebagai cadangan untuk
"tipe yang ditangani di tempat lain" — dan `banyak` memanggilnya untuk **setiap**
anggota, termasuk anggota `dom`.

**Akibat yang dicegah:** setiap level M3 yang memeriksa dua hal ("ubah teks DAN
tambah kelas") akan meluluskan kode kosong sekalipun.

**Perbaikan:**
1. `periksaDomDiNode` sekarang menerima `dom` **dan** `banyak`, lalu mengurai
   anggota `dom` satu per satu (yang pertama gagal menentukan pesannya).
2. `jalankanKodeUntukUji` mengarahkan `banyak` yang berisi `dom` ke jalur DOM,
   setelah lebih dulu memeriksa anggotanya yang bukan `dom`.
3. Cadangan `return { lulus: true }` di `periksaLangsung` **dihapus**; tipe yang
   tidak dikenal kini dilaporkan gagal dengan pesan jelas.

## Cacat 3 — pembungkus `async` menyembunyikan `let` dan fungsi pemain

Kode pemain dibungkus `(async function () { … })()` supaya `await` di tingkat atas
bekerja (M6/M7). Dua akibat samping yang masing-masing terukur:

### 3a. `nama = "Budi"` (tanpa `let`) malah LULUS
Di dalam fungsi, penetapan tanpa deklarasi **dan** `let` sama-sama terlihat, jadi
pemeriksaan "apakah ini properti global?" tidak bisa dilakukan dari luar.

**Perbaikan:** pemeriksaan itu dipindah **ke dalam** pembungkus, di `pengambil`:
`globalThis[nama]` harus `undefined` (menolak `var` dan tanpa deklarasi), dan
menyentuh `nama` tidak boleh melempar (membedakan "ada tapi kosong" dari "tidak ada").

### 3b. P5-1 "Membuat fungsi pertama" GAGAL
`JSON.parse(JSON.stringify(fungsi))` **melempar**, galat itu tertelan `catch`,
sehingga fungsi yang benar dilaporkan *"belum ada di kodemu"*. Setelah itu
diperbaiki, muncul lapisan kedua: `function sapa(){}` hidup di dalam pembungkus,
sedangkan `vm.runInContext('typeof sapa === "function"')` berjalan di tingkat atas.

**Perbaikan:**
- Fungsi disalin **apa adanya** (bukan lewat JSON) ke `__kumpul`, dan — bila itu
  fungsi yang sedang diperiksa — juga ke `globalThis.__fungsi`.
- `namaVariabelDiperiksa` tetap tidak mengembalikan nama fungsi (itu aturan lama
  yang masih benar), jadi pemanggil `panggil` menambahkannya sendiri:
  `new Set([...namaVariabelDiperiksa(harap), pemeriksa.fungsi])`.
- `panggilan` mengembalikan `{ ok, nilai }` / `{ ok, alasan }`, bukan string
  ajaib `'__bukan_fungsi__'` — cara lama tidak bisa membedakan "fungsi tidak ada"
  dari "fungsi mengembalikan string itu".

## Pelajaran yang berlaku untuk M4–M8

1. **Pagar yang hijau belum berarti memeriksa.** Cacat 2 hanya terlihat karena
   ada kontrol negatif (jawaban salah yang WAJIB ditolak) dan karena ada anggota
   `banyak` yang harapannya mustahil. Setiap pemeriksa baru butuh kontrol negatif.
2. **Jangan memakai `throw` di dalam jalur yang berjalan di konteks `vm`.** Percobaan
   pertama memakai `throw` untuk membuat cacat 2 "berisik"; yang terjadi justru
   `VMError` merambat sebagai galat kode pemain dan menutupi hasil sebenarnya.
   Pakai nilai kembalian.
3. **Setiap `catch {}` kosong adalah tempat bug bersembunyi.** Galat JSON atas
   fungsi tertelan diam-diam selama berbulan-bulan level P5.
4. **Menambah pembungkus mengubah apa yang "terlihat".** Setelah ada pembungkus
   `async`, semua pengambilan nilai harus terjadi di dalamnya.
5. **Ukur, jangan duga.** Ketiga cacat ditemukan lewat skrip yang mencetak data
   mentah (`_bongkar-banyak-dom.ts`, `_isolasi-penyebab.ts`, `_lacak-fungsi.ts`),
   bukan dengan membaca kode berulang kali.

# Daftar tugas tersisa — JSDojo

Diperiksa ulang dari KODE NYATA, bukan dari daftar lama. Beberapa item di
`docs/catatan/kerja.md` bagian "Belum ada" sudah selesai dan sudah dicoret di sini.

## Selesai (jangan dikerjakan lagi)

- [x] `prisma/seed.ts`
- [x] `src/actions/progres.ts` (simpan level + gabung progres peramban)
- [x] Rute `/masuk` (login Google) dan `/profil` (dashboard progres)
- [x] `src/lib/level.ts` (XP → level pemain)
- [x] Dashboard semua halaman kecuali beranda
- [x] Tombol pixel di seluruh aplikasi (tautan = `TautanTombol`)

## Tersisa — dikerjakan berurutan

- [x] **1. Repo git + commit pertama.** `74f2338` — 220 berkas, tanpa
      `node_modules`/`.next`/`.env.local`. `.gitignore` dan `.env.example` dibuat.
- [ ] **2. `.env.local` + migrasi Neon + seed.** TERTAHAN: butuh `DATABASE_URL`
      dan kunci Google dari pemilik. Tidak bisa dikerjakan dari sisi kode.
      `/profil` sudah menangani database yang belum dikonfigurasi dengan pesan
      jujur (`isDatabaseConfigured`), jadi aplikasi tidak crash.
- [x] **3. `src/lib/nilai.ts`** (+ `tests/nilai.test.ts`, 11 tes). Menutup
      ketidakcocokan nyata: peramban memakai `xp ?? 0`, database memakai
      `@default(10)` — pemain tanpa akun melihat XP lebih kecil daripada setelah
      login. Rumus yang tadinya ditulis di tiga tempat sekarang satu.
- [x] **4. `src/lib/akses.ts`** (+ `tests/akses.test.ts`, 13 tes). Aturan "tidak
      ada lompat level" yang tadinya hanya KOMENTAR sekarang ditegakkan:
      `PetaLevel` menandai level terkunci, dan `/level/[id]` menolak membukanya
      (terbukti di browser: 6 kasus).
- [x] **5. Tawarkan login setelah Level 5 P1.** `src/components/AjakanMasuk.tsx`
      (+ `tests/ajakan-masuk.test.tsx`, 8 tes). Terbukti di browser: 4 level →
      tidak muncul, 5 level → muncul, sudah menolak → tidak muncul lagi.
      Ditampilkan sebagai KARTU di kolom kode, bukan dialog modal — modal memutus
      alur bermain dan butuh tombol tutup yang harus diingat.
- [x] **6a. P2 (Operator) selesai.** `content/p2-operator.ts` (25 level) +
      `content/p2-adegan.ts` (25 resep adegan), terdaftar di `content/index.ts`.
      Lolos `tests/konten.test.ts` dan `tests/adegan-semua-materi.test.ts`.
      Terbukti di browser pada 1440px dan 390px, siang dan malam: P2-1 bisa
      dimainkan, angka 12 muncul di papan, asisten mengonfirmasi, tidak ada
      scroll samping. P2-5 terbuka, P2-6 terkunci (aturan akses berlaku).
- [x] **6b. P3 (Percabangan) selesai.** `content/p3-percabangan.ts` (25 level) +
      `content/p3-adegan.ts` (25 resep adegan), terdaftar di `content/index.ts`.
      Pemeriksa baru `jalan` (kode dijalankan sekali per kondisi, semuanya harus
      benar) di `src/lib/periksa.ts` + `tests/periksa-jalan.test.ts`.
      Terbukti di peramban pada 1440px dan 390px, siang dan malam: jawaban
      keliru ditolak dengan menyebut kondisinya, jawaban benar diterima, lampu
      di adegan benar-benar menyala, tidak ada scroll samping.
- [x] **6c. P4 (Perulangan) selesai.** `content/p4-perulangan.ts` (25 level) +
      `content/p4-adegan.ts` (25 resep adegan), terdaftar di `content/index.ts`.
      Rancangan tertulis lebih dulu di `docs/catatan/rancangan-p4.md`.
      TIDAK menambah mesin baru: pemeriksa `console` sudah membandingkan urutan,
      dan `jalan` dipakai untuk menyuntikkan JUMLAH PUTARAN di beberapa nilai
      (mis. 5, 3, 1) supaya perulangan yang batasnya ditulis mati GAGAL.
      Terbukti di peramban (`scripts/_uji-p4.mjs`, LULUS 30 GAGAL 0) pada
      1440px dan 390px, siang dan malam: batas mati ditolak, jawaban benar
      diterima, adegan bergerak mengikuti hasil perulangan, papan angka besar
      terisi 15, `continue` diterima dan `break` yang menggantikannya ditolak.
- [ ] **6d. P5–P8 dan M1–M8.** 325 level lain baru berupa daftar; peta materinya
      menampilkan "Segera ditulis".

### Cacat yang ditemukan saat mengerjakan P4 (sudah diperbaiki)

Empat hal yang tertangkap pagar kualitas, dan satu pelajaran pengujian:

1. **L16: soal tidak bisa membedakan jawaban benar dari yang keliru.**
   `while (total < batas) { total += i }` tanpa `i++` menghasilkan angka yang
   TEPAT SAMA dengan solusi acuan, karena menambah `i` yang tetap 1 sama dengan
   menambah 1. Bukan pemeriksa yang longgar — soalnya memang tidak menguji apa
   pun. Diganti menjadi penjumlahan **kuadrat** (`total += i * i`), sehingga
   lupa menaikkan `i` menghasilkan angka berbeda.
2. **L18: `salahUmum` yang secara hasil identik dengan solusi.** Tiga variasi
   ("periksa sebelum naikkan", `while (berhentiDi < target)`) SEMUA berakhir di
   angka yang sama. Ini batas jujur pemeriksa berbasis keluaran: urutan
   memeriksa dan menaikkan tidak terlihat dari hasil akhirnya. Yang benar-benar
   bisa diuji adalah LANGKAHNYA, jadi soal memakai target ganjil (3) agar
   `+= 2` lalu `>=` melompati target.
3. **L21: nama penghitung kembar ternyata tidak salah.** `for (let i…) { for
   (let i…) }` dengan `let` membuat variabel BARU di lingkup dalam, jadi hasilnya
   tetap benar. `salahUmum` diganti dengan perulangan dalam yang memakai
   penghitung luar sebagai batas (menghasilkan 6, bukan 6 — kebetulan sama untuk
   3×2, tetapi berbeda untuk 2×2 dan 4×1).
4. **Skor turun**: L17 berhenti di 10 padahal L16 sudah 11. Seluruh tangga
   dirapikan (4 → 15) dan tetap di bawah `SKOR_MAKS = 12` saat dihitung penuh.
5. **Adegan memakai variabel yang tidak pernah dibuat**: L7 memakai `jumlah`
   padahal solusinya memakai `batas`, L25 memakai `keranjang`. P4 sekarang
   membuat `banyakLebah` dan `petani` di solusinya, dan keduanya ikut diperiksa
   `nilai` sehingga adegan tidak bisa "benar" tanpa bergerak.

Pelajaran pengujian: **jangan menilai balon dengan `/tepat/`.** Balon penolakan
berbunyi "Belum tepat. Dengan jumlah = 3 …", sehingga regex itu cocok dan enam
penolakan yang BENAR dilaporkan sebagai "jawaban keliru diterima". Nilailah dari
AWALAN pesan (`diterima()` / `ditolak()` di `scripts/_uji-p4.mjs`). Ini kesalahan
kedua dari jenis yang sama setelah penanda `[data-lampu-nyala]` yang karangan.

### Cacat yang ditemukan saat mengerjakan P3 (sudah diperbaiki)

Tiga cacat nyata yang tidak terlihat oleh tes mana pun yang ada sebelumnya:

1. **Nilai suntikan soal hilang di perbatasan iframe → worker.** `dokumen.ts`
   mengirim `pekerja.postMessage({ kode, namaAmbil })` — `dengan` tidak
   disebut. Akibatnya `umur` selalu `undefined`, cabang `if` tidak pernah
   dijalankan, `console.log` di dalamnya tidak pernah tercetak, dan jawaban
   BENAR ditolak dengan "variabel umur belum dibuat". Halaman, `buatPenjalan`,
   dan skrip worker semuanya sudah benar; yang hilang satu properti di
   persimpangan. Sekarang dijaga `tests/sandbox-perbatasan-pesan.test.ts`
   (terbukti GAGAL kalau perbaikannya dikembalikan).
2. **Pengawas kode menegur jawaban yang benar.** `variabelDariLevel` hanya
   membaca `kodeAwal`, padahal P3 menyiapkan variabel lewat
   `pemeriksa.jalan[].dengan` dan `kodeAwal`-nya sengaja kosong. Pesan galat
   muncul SEBELUM sandbox berjalan, jadi pemain tidak punya cara melewatinya.
3. **`PanelJalankan` mengunci `kondisi` dari render pertama.** Daftar dependensi
   `useCallback` tidak memuat `kondisi`, sehingga sandbox dijalankan sekali
   tanpa nilai suntikan meski soal menampilkan "Kode dicoba pada 3 kondisi
   berbeda".

Ditambah satu cacat yang bukan milik aplikasi: skrip uji mencari
`[data-lampu-nyala]`, penanda yang tidak pernah ada. Penguji harus memakai
penanda nyata (`svg g[data-makhluk]` + warna `#FDE047`); penanda karangan
membuat aplikasi yang benar terlihat rusak.

Pelajaran tambahan: **komentar di `kodeAwal` harus menyebut NAMA dan NILAI
variabel yang disiapkan soal**, bukan hanya "jangan ditulis ulang". Pemain
melihat dua baris tanpa tahu apa yang tersedia, lalu menebak dengan menulis
`let umur = 20` — dan ditolak.


### Cacat yang ditemukan saat mengerjakan P2 (sudah diperbaiki, `198e7fb`)

Empat cacat nyata yang tidak terlihat oleh tes mana pun yang ada sebelumnya:

1. `HalamanLevel` tidak mengambil `variabelAngka` dari sandbox → papan angka
   besar KOSONG di semua level yang memakainya, termasuk P1.
2. P1 level 21, 23, 24 memakai variabel di adegan (`totalUpah`,
   `namaPembeli`, `pesan`) yang tidak pernah dibuat oleh solusi acuannya.
3. Tombol panah level bertumpuk dengan tombol siang/malam di 1440px (terukur:
   panah berakhir di x=1405, tombol tema mulai di x=1392 → bertumpuk 13px).
   Tombol tema menangkap kliknya, jadi pemain tidak bisa pindah level.
4. Level ber-`variabelAngka` menampilkan DUA papan: satu berisi jawaban, satu
   kosong dengan tulisan "=" — pemain wajar membaca yang kosong.

Pelajaran: **tes render tidak menjalankan sandbox dan tidak mengukur layout.**
Ketiga cacat pertama hanya terlihat dengan memainkan level di peramban.


## Catatan penting untuk tugas 6

Pola P1 sudah terbukti dan menjadi acuan. Satu materi = 25 level =
8 tahap × 3 level (24) + 1 ujian. Setiap level WAJIB punya:

1. `penjelasan` (apa / kenapa / contoh) — dan contohnya HARUS berbeda dari soal.
2. `adegan` yang mengikuti materi itu — bukan apel di semua materi. Tentukan
   dulu "materi ini menampilkan apa", baru pilih makhluknya.
3. `pemeriksa` berbasis DATA (`console`/`nilai`/`dom`/`banyak`), bukan fungsi.
4. `petunjuk` bertahap — kecuali level ujian, yang tidak punya petunjuk.

---

## Pelajaran dari M1 + M2 (commit `1d7c116`) — WAJIB dibaca sebelum menulis materi berikutnya

### Adegan yang "mati" adalah cacat yang paling sering lolos

Di M1/M2 ditemukan **35 level** yang adegannya tidak berubah sama sekali saat
pemain menulis kode benar. Semua tes Node saat itu HIJAU, karena yang diperiksa
adalah "variabelnya dibuat" dan "pemeriksanya benar" — bukan "adegannya
bergerak". Yang menemukannya adalah uji peramban (8 GAGAL).

Sumbernya selalu satu hal: **`variabelUtama` bukan penggerak.** Ia hanya
menuliskan nilai sebagai teks kecil di kepala adegan
(`AdeganMakhluk.tsx` ~443). Ia tidak menambah makhluk, tidak mengubah tag, dan
tidak mengubah papan angka.

### Lima jalur yang BENAR-BENAR menggerakkan adegan

| Jalur | Untuk hasil berupa | Contoh |
|---|---|---|
| `jumlah: '<nama>'` | angka ATAU **array** (dipakai `.length`) | `{ jenis: 'kelinci', jumlah: 'hasil' }` |
| `tag: '<nama>'` | teks / angka skalar | `{ jenis: 'manusia', tag: 'namaSiswa' }` |
| `wujud` + `wujudDari`/`tag` | boolean | `wujud: { true: 'lampuNyala', false: 'lampuMati' }` |
| `variabelAngka` | angka atau teks | papan angka besar di langit |
| `variabelTeks` | teks (jumlah = panjangnya) | butuh makhluk ber-`jumlah: '<nama>'` |
| `gerak: 'muncul'\|'bergerak'` | apa saja | animasi aktif setelah JALANKAN |

`gerak` sah karena `HalamanLevel.tsx` mengirim `belumJalan={pesan === null}`:
animasi benar-benar baru menyala setelah kode berjalan. Tapi `gerak: 'diam'`
TIDAK menghitung — pada level itu layar benar-benar beku.

Gerbangnya sekarang ada di `tests/adegan-semua-materi.test.ts`
("variabel adegan HARUS mengubah yang TERLIHAT di layar").

### Jebakan `jumlah` yang menunjuk array

`hitungAdegan` dulu memakai `Number(mentah)`. Untuk array hasilnya `NaN`, lalu
jatuh ke `bawaan` — jadi adegan menampilkan jumlah BAWAAN, bukan panjang hasil
olahan. Sudah diperbaiki: array memakai `.length`.

**Akibat untuk penulis konten:** `jumlah: '<namaArray>'` sekarang aman dipakai,
dan itulah cara membuat adegan M2 hidup (banyaknya makhluk mengikuti panjang
hasil `filter`/`map`, bukan panjang data asli).

### `bawaan` adalah ANGKA, bukan peta

`ResepAdegan.bawaan?: number`. `HalamanLevel.tsx` memetakannya ke setiap nama
variabel: `bawaan[m.jumlah] = level.adegan.bawaan ?? 1`. Jadi menulis
`bawaan: 1` berarti "keadaan awal 1 makhluk" — bukan `Record<string, number>`
seperti parameter kedua `hitungAdegan`.

### Level `console` tidak punya variabel untuk digerakkan

Level yang pemeriksanya hanya `console` tidak menghasilkan variabel apa pun,
jadi tidak ada yang bisa dibaca adegan. Dua pilihan yang dipakai:

1. `kodeAwal` menyiapkan variabel penampung (`let jenisnya = typeof 42`), lalu
   `pemeriksa` menjadi `banyak` berisi `nilai` + `console`. Tantangannya tetap.
2. Biarkan `gerak` bukan `'diam'` bila materi itu memang tentang keluaran.

Jangan memakai `tag` pada variabel yang berisi OBJECT — `tag` hanya menerima
skalar, object dilewati dan tag tidak muncul.

### Urutan kerja yang terbukti (pakai ini untuk M3–M8)

1. Tulis konten + adegan.
2. `npx tsc --noEmit` (tangkap `contoh` yang lupa ditulis → TS2741).
3. `npx tsx scripts/_audit-salah-materi.ts <KODE>` → `TOTAL_SOLUSI_GAGAL 0`,
   `TOTAL_DITERIMA 0`.
4. `npx vitest run` (semua gerbang, termasuk yang baru).
5. `npm run seed`.
6. **Build ulang `.next`, jalankan `next start` dengan `NODE_ENV=production`,
   lalu uji peramban.** Langkah ini yang menemukan cacat adegan mati; jangan
   dilewati.
7. `node scripts/_uji-keamanan.mjs` dan `node scripts/_uji-csp-sandbox.mjs`
   terhadap build produksi — keduanya mencetak "mode: PENGEMBANGAN" bila yang
   berjalan dev server, dan hasilnya tidak sah.

### Uji peramban harus dijalankan pada build produksi yang benar

Dua kali tertipu di sesi M1/M2:

- `next start` yang mewarisi `NODE_ENV=development` menjalankan `start-server.js`
  (dev server) — CSP tidak terpasang dan `X-Frame-Options: DENY` muncul. Cek
  `Content-Security-Policy` ada di respons sebelum percaya hasil uji keamanan.
- Prasyarat di `_uji-browser-m1m2.mjs` sempat salah menghitung (12 diharapkan,
  20 ditemukan) dan melaporkan GAGAL palsu. Periksa prasyarat uji lebih dulu
  bila ada GAGAL yang tidak masuk akal.



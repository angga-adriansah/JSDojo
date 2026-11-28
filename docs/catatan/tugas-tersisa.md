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
- [ ] **6c. P4–P8 dan M1–M8.** 350 level lain baru berupa daftar; peta materinya
      menampilkan "Segera ditulis".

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


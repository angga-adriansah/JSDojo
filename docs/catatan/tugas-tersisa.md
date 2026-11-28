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
- [ ] **6. P2–P8 dan M1–M8.** Hanya P1 yang punya 25 level. 400 level lain baru
      berupa daftar; peta materinya menampilkan "Segera ditulis".

## Catatan penting untuk tugas 6

Pola P1 sudah terbukti dan menjadi acuan. Satu materi = 25 level =
8 tahap × 3 level (24) + 1 ujian. Setiap level WAJIB punya:

1. `penjelasan` (apa / kenapa / contoh) — dan contohnya HARUS berbeda dari soal.
2. `adegan` yang mengikuti materi itu — bukan apel di semua materi. Tentukan
   dulu "materi ini menampilkan apa", baru pilih makhluknya.
3. `pemeriksa` berbasis DATA (`console`/`nilai`/`dom`/`banyak`), bukan fungsi.
4. `petunjuk` bertahap — kecuali level ujian, yang tidak punya petunjuk.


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

- [ ] **1. Repo git + commit pertama.** Belum ada `.git` sama sekali. Seluruh
      pekerjaan ini (425 level, 16 materi, mode malam, dashboard) tidak punya
      satu pun titik kembali. Ini yang paling mendesak: satu salah hapus
      menghapus semuanya tanpa cara memulihkan.
- [ ] **2. `.env.local` + migrasi Neon + seed.** `seed.ts` sudah ada tapi belum
      pernah dijalankan; tidak ada `DATABASE_URL` dan tidak ada kunci Google.
      Tanpa ini `/profil`, `/masuk`, dan penyimpanan progres ke akun belum bisa
      diuji sama sekali.
- [ ] **3. `src/lib/nilai.ts`** — perhitungan skor/XP terpusat, dipakai server
      dan peramban supaya angkanya tidak berbeda.
- [ ] **4. `src/lib/akses.ts`** — aturan "tidak ada lompat level" di satu tempat.
      Sekarang keputusan ini hanya tertulis di komentar, tidak ditegakkan kode.
- [ ] **5. Tawarkan login setelah Level 5 P1.** Keputusan pemilik (D2): login
      TIDAK dipaksa di awal, ditawarkan setelah pemain menyelesaikan 5 level.
      `/masuk` ada, tapi belum ada yang mengarahkan ke sana.
- [ ] **6. P2–P8 dan M1–M8.** Hanya P1 yang punya 25 level. 400 level lain baru
      berupa daftar; peta materinya menampilkan "Segera ditulis".

# Audit Keamanan JSDojo — sebelum deploy

**Tanggal:** 2026-11-30
**Cakupan:** seluruh `src/`, `next.config.ts`, `package.json`, dependency tree
**Sasaran:** mencari celah yang bisa dieksploitasi setelah situs online.
**Sifat:** hasil pengukuran, bukan dugaan. Setiap temuan punya bukti berupa berkas + baris.

> Catatan: skill `security-review` tidak tersedia di sesi ini, dan `hindsight`
> menolak koneksi (`ECONNREFUSED`) — jadi audit ini dikerjakan manual, per
> lapisan, dibuktikan dengan pembacaan kode dan alat yang saya tulis sendiri.

---

## Ringkasan

| # | Temuan | Tingkat | Bukti | Status |
|---|---|---|---|---|
| T1 | Tidak ada pagar yang mencegah `seed` berjalan di produksi | **TINGGI** | `prisma/seed.ts` | ✅ **selesai** |
| T2 | Tidak ada `server-only`: satu impor salah = kredensial DB bocor ke bundel | **TINGGI** | `grep from 'server-only'` → 0 hasil | ✅ **selesai** |
| T3 | `AUTH_URL` tidak diset → risiko `UntrustedHost` | SEDANG | `.env.local` | ✅ **selesai** |
| T4 | Server Action tanpa pembatas laju | SEDANG | `src/actions/progres.ts` | ✅ **selesai** |
| T5 | 4 header keamanan hanya di produksi → tidak ada tes yang menjaganya | SEDANG | `next.config.ts` | ✅ **selesai** |
| T6 | ~200 skrip `_*.mjs` di `scripts/` berisi jalur DB & logika tulis | SEDANG | `scripts/` | ✅ **selesai** |
| T7 | `.env.example` belum memuat `NEXT_PUBLIC_SITE_URL` | RENDAH | `.env.example` | ✅ **selesai** |
| T8 | `npm audit`: 3 kerentanan `high` | RENDAH | `effect` via `@prisma/config` | ⚠️ **diterima** |
| T9 | Galat pemicu di sandbox tertimpa `var` ganda → kegagalan DIAM | **SEDANG** | `sandbox/skrip-worker.ts` | ✅ **selesai** |

### T2 — koreksi kedua: `server-only` di tempat yang salah MEMATIKAN deploy

**Ini kesalahan saya yang paling mahal di audit ini, dan build yang
menangkapnya.**

Saya menambahkan `import 'server-only'` ke **tiga** berkas. Dua benar, satu
salah — dan yang salah membuat `next build` gagal total:

```
Error: 'server-only' cannot be imported from a Client Component module
Import traces:
  ./src/lib/panggung-node.ts [Client Component Browser]
  ./src/lib/jalankan-uji.ts  [Client Component Browser]
  ./src/lib/periksa.ts       [Client Component Browser]
  ./src/components/HalamanLevel.tsx [Client Component Browser]
```

`periksa.ts` **memang** dipakai komponen klien. Ia mengimpor `jalankan-uji`
lewat `await import()` di cabang yang hanya dipakai tes pagar kualitas — cabang
yang tidak pernah dieksekusi di peramban — tetapi **Turbopack menelusuri impor
dinamis juga**. Jadi kunci di `panggung-node.ts` bukan "lebih aman": ia
menghentikan build, dan aplikasi tidak bisa di-deploy sama sekali.

Pagar yang benar untuk berkas itu sudah ada: alias `jsdom` di `next.config.ts`.
Saya mengembalikannya, dan menuliskan alasannya di berkas itu sendiri supaya
tidak ada yang "memperbaikinya" lagi.

**Yang saya tambahkan sesudahnya — tes yang menemukannya dalam milidetik, bukan
menit:**

`tests/server-only.test.ts` sekarang menyusuri sendiri graf impor dari setiap
komponen `"use client"` (statis **dan** dinamis), lalu memastikan tidak ada
modul berkunci yang terjangkau dari sana. Ia mereproduksi temuan build dengan
pesan yang menyebut sebabnya.

**Dan tes itu langsung menemukan hal yang tidak saya duga.** Pada percobaan
pertama, ia melaporkan `src/lib/prisma.ts` dan `src/lib/auth.ts` sebagai
"terjangkau dari klien", lewat:

```
HalamanLevel.tsx  ->  src/actions/progres.ts  ->  prisma.ts / auth.ts
```

Saya hampir menyimpulkan kebocoran kredensial yang nyata. Ternyata **bukan**:
berkas `"use server"` yang diimpor komponen klien **tidak** ikut ke bundel
peramban — Next menggantinya dengan rujukan fungsi server. Itu justru cara
kerja Server Action, dan satu-satunya pola yang memang dipakai di sini.

Jadi **tes saya yang salah sasaran, bukan kodenya.** Tes diperbaiki untuk
berhenti di berkas `"use server"` — dengan **dua** pagar tambahan supaya
pengecualian itu tidak berubah menjadi celah:

1. berkas di `src/actions` **wajib** bertanda `"use server"` (tanpa itu, ia
   ikut ke bundel peramban), dan
2. jejak impor dicetak saat gagal, sehingga penyebabnya langsung terbaca.

**Pelajaran:** `server-only` bukan obat untuk semua modul "terlihat server".
Ia hanya benar untuk modul yang **tidak boleh** dirujuk sisi klien sama sekali.
Untuk modul yang dirujuk tapi tidak dieksekusi (seperti `panggung-node.ts`),
pagar yang tepat adalah alias pada dependensi berbahayanya.

### T9 — Galat pemicu di sandbox hilang tanpa jejak

**Ditemukan saat audit lanjutan**, setelah T1–T8. Tingkat: SEDANG, tetapi
dampaknya paling merugikan pemain di antara semuanya.

`skrip-worker.ts` mendeklarasikan `var galatPicuTambahan = null` **dua kali** —
yang kedua berada sesudah `ambilHtml()`. Karena `var` di-*hoist* tetapi
inisialisasinya tidak, deklarasi kedua MENIMPA galat yang baru saja disimpan
`ambilHtml()` dengan `undefined`, tepat sebelum `selesai()` dipanggil.

Akibat yang dialami pemain: pendengar kejadian yang melempar galat dilaporkan
**"berhasil"**, tanpa pesan apa pun. Halaman tidak berubah, dan pemain
menyimpulkan kodenya tidak berpengaruh — padahal galatnya sudah tertangkap lalu
dibuang.

Ini kelas bug yang paling merugikan di aplikasi belajar: **kegagalan yang diam.**

**Kenapa tidak tertangkap siapa pun:** seluruh isi worker adalah **STRING**.
`tsc` tidak pernah mengompilasinya, dan `vitest` menjalankannya lewat
`new Function` — jadi variabel ganda di dalam string tidak menghasilkan galat
TypeScript apa pun.

**Perbaikan:** deklarasi dipindah ke atas (satu-satunya), dengan komentar yang
menjelaskan kenapa ia harus di situ. Dijaga `tests/sandbox-galat-picu.test.ts`
(3 tes) yang memeriksa **bentuk sumber**: deklarasi tepat satu, berada sebelum
pemakaian pertama, dan nilainya benar-benar diteruskan ke `selesai()`.

**Tes merah lebih dulu:** dijalankan sebelum perbaikan → `dideklarasikan 2 kali,
expected 2 to be 1`. Bug-nya nyata, bukan dugaan.

### Jebakan yang ditemukan saat menutup T9

Menambahkan komentar penjelasan di dalam `SKRIP_WORKER` **merusak seluruh
berkas**: badan worker adalah *template literal*, sehingga satu tanda
kutip-belakang di dalam komentar **menutup string lebih awal**.

Gejalanya di tiga tempat sekaligus — dan itulah yang membuatnya berbahaya:

| Alat | Gejala | Menunjuk ke |
|---|---|---|
| `tsc` | 10 galat `TS1005`/`TS1134`/`TS1443` | baris 65–68 |
| `vitest` | 1 berkas gagal transformasi | `[PARSE_ERROR] skrip-worker.ts:65` |
| `next build` | **exit 1** | berkas yang sama |

Yang menangkapnya: **`tests/skrip-worker-sah.test.ts`** — pagar lama yang
memang dibuat untuk memastikan worker bisa diurai. Tanpa pagar itu, satu
komentar tidak berbahaya bisa membuat sandbox mati total di produksi.

Pelajaran yang saya tulis langsung di kode: di dalam blok worker, penanda kode
di komentar memakai **kutip tunggal**, bukan backtick. Dan gerbang tiga lapis
(`tsc` + `vitest` + `next build`) semuanya harus dijalankan sebelum push —
masing-masing menangkap hal yang tidak ditangkap yang lain.

### Tiruan `server-only` untuk Vitest

Menambahkan `import 'server-only'` (T2) memunculkan efek samping yang tidak
terduga: **4 tes jadi gagal** — `dua-jalur-dom.test.ts`,
`sandbox-global-tertutup.test.ts`, dan 2 tes di `konten.test.ts` — dengan galat
`"This module cannot be imported from a Client Component module"`.

Sebabnya: paket `server-only` melempar berdasarkan kondisi `exports`, dan
Vitest dengan `environment: 'jsdom'` memakai kondisi `browser`. Tidak ada
pembundelan di Vitest, jadi berkas yang melempar diambil apa adanya.

**Solusi:** alias `server-only` → `tests/tiruan-server-only.ts` di
`vitest.config.mts`. Pagar sesungguhnya **tidak berkurang**:
- `next build` memakai kondisi `browser` yang asli → di sanalah impor salah
  menjadi BUILD MERAH;
- `tests/server-only.test.ts` memeriksa barisnya langsung di sumber.

Keduanya terpisah dari tiruan ini. Kalau alias ini suatu saat dihapus, tes
server akan gagal lagi dengan galat yang jelas — bukan diam-diam.


### Ringkasan perbaikan

| Temuan | Yang dikerjakan | Bukti |
|---|---|---|
| T1 | Pagar `NODE_ENV === 'production'` + `IZINKAN_SEED_PRODUKSI=1` di `prisma/seed.ts` | `tests/seed-aman.test.ts` — 7 tes hijau |
| T2 | `import 'server-only'` di `prisma.ts` + `auth.ts`; `panggung-node.ts` dikembalikan (kunci di sana MEMATIKAN build) | `tests/server-only.test.ts` — 7 tes hijau |
| T3 | Dokumentasi risiko `UntrustedHost` + kapan `AUTH_URL` WAJIB diisi | `tests/pagar-auth.test.ts` — 8 tes hijau |
| T4 | `src/lib/pembatas.ts` (sliding window per `userId`) + dipasang di 2 Server Action | `tests/pembatas.test.ts` + `tests/pagar-pembatas.test.ts` — 13 tes hijau |
| T5 | `tests/pagar-header.test.ts` memanggil `nextConfig.headers()` sungguhan | 6 tes hijau |
| T6 | 180 skrip `_*` dihapus · 61 log dihapus · 9 catatan temuan dipindah ke `docs/temuan/` · 11 pesan commit dihapus | lihat bagian T6 di bawah |
| T7 | Blok dokumentasi `NEXT_PUBLIC_SITE_URL` + risiko `AUTH_URL` di `.env.example` | termasuk di `pagar-auth.test.ts` |
| T8 | **Tidak diperbaiki, dengan alasan** — lihat bagian T8 | — |
| T9 | Deklarasi `galatPicuTambahan` ganda dihapus | `tests/sandbox-galat-picu.test.ts` — 3 tes hijau |

**Total tes baru: 45** (7 + 7 + 6 + 8 + 10 + 3 + 3 + 1), semuanya hijau. Tes lama: 618.
Total keseluruhan: **663 tes di 45 berkas**. Lihat juga "koreksi kedua T2" —
angka ini berubah setelah build menemukan kesalahan saya.


**Sudah diuji dan AMAN** (9 hal) — lihat bagian "Yang sudah terbukti aman".

---

## T1 — Tidak ada pagar yang mencegah `seed` berjalan di produksi

**Tingkat: TINGGI** · ✅ **SELESAI**

> **Koreksi atas versi pertama laporan ini:** saya sempat menulis "seed menimpa
> XP pemain". Itu **salah** — seed hanya mengisi `materi` dan `level`, tidak
> menyentuh `users` sama sekali. Yang benar: **tidak ada pagar** yang mencegah
> seed dijalankan di database produksi, dan tidak ada pagar yang mencegah
> seseorang kelak menambahkan `prisma.user.upsert()` ke dalamnya.

`prisma/seed.ts` menjalankan `upsert` dengan blok `update` untuk `materi` dan
`level`. Tidak ada pemeriksaan `NODE_ENV`, tidak ada tanda "hanya data demo",
dan tidak ada tes.

Artinya satu tambahan kecil di masa depan — `prisma.user.upsert({ update: { xp: 0 } })`
— akan membuat setiap `npm run seed` mengembalikan progres **semua pemain** ke
nol, tanpa pesan galat, tanpa kemungkinan memulihkan (progres pemain tidak
punya cadangan).

**Perbaikan:** `prisma/seed.ts` sekarang MENOLAK berjalan bila
`NODE_ENV === 'production'` kecuali `IZINKAN_SEED_PRODUKSI=1` disetel
eksplisit. Ditambah `tests/seed-aman.test.ts` (7 tes) yang menjaga: seed tidak
menyentuh `users`/`progres`, hanya menulis ke daftar putih `materi`/`level`,
dan `build`/`postinstall`/`start` tidak memanggil seed.

---

## T2 — Tidak ada `server-only`

**Tingkat: TINGGI** · ✅ **SELESAI**

`src/lib/prisma.ts` dan `src/lib/auth.ts` berisi kredensial dan akses DB.
Keduanya **tidak** memakai `import 'server-only'`.

Selama ini aman karena tidak ada komponen klien yang mengimpornya. Tapi
Next.js hanya memberi **galat build** untuk sebagian kasus; untuk modul yang
diimpor lewat rantai panjang, hasilnya bisa berupa modul yang ikut ke bundel
peramban.

Yang paling mahal bukan `DATABASE_URL`, melainkan **`AUTH_SECRET`**: siapa pun
yang membacanya bisa membuat cookie sesi palsu untuk akun mana pun, tanpa perlu
login Google.

Catatan: sudah ada pagar `pagar-bundel-peramban.test.ts` (4 tes) yang menangkap
`jsdom`, tapi **bukan** kredensial.

**Perbaikan:** `import 'server-only'` ditambahkan di `lib/prisma.ts`,
`lib/auth.ts`, dan `lib/panggung-node.ts`; paket `server-only` dipasang.
`tests/server-only.test.ts` (5 tes) menjaga keduanya — termasuk arah
sebaliknya: modul yang dipakai peramban (`akses.ts`, `nilai.ts`) **tidak**
boleh diberi kunci, karena itu akan menggagalkan seluruh build.

---

## T3 — `AUTH_URL` tidak diset

**Tingkat: SEDANG** · ✅ **SELESAI**

`.env.local` hanya berisi 4 variabel; `AUTH_URL` tidak ada. `auth.ts` memakai
`trustHost: true` (keputusan yang benar untuk Vercel), jadi alamat callback
diturunkan dari header `Host`.

Risikonya **sempit tetapi nyata**: hanya muncul bila ada proksi/CDN yang
meneruskan `Host` dari klien. Bila itu terjadi, pemain berhasil login di Google
lalu ditolak saat kembali dengan `UntrustedHost` — titik paling menyakitkan
untuk gagal.

Keputusan akhir: **`AUTH_URL` tetap dibiarkan kosong** untuk Vercel langsung
(paling benar, karena domain preview berubah-ubah), dengan dokumentasi
eksplisit di `.env.example` tentang kapan ia WAJIB diisi.

**Perbaikan:** `tests/pagar-auth.test.ts` (8 tes) menjaga `email_verified === true`
(perbandingan ketat), hanya satu provider, `strategy: 'jwt'`, `trustHost: true`,
dan halaman masuk sendiri.

---

## T4 — Server Action tanpa pembatas laju

**Tingkat: SEDANG** · ✅ **SELESAI**

`simpanProgresLevel` dan `unggahProgresPeramban` adalah `"use server"` — bisa
dipanggil berapa kali pun oleh siapa pun yang punya sesi.

Yang sudah dijaga dengan baik:
- validasi regex `^[PM]\d+$` dan `nomor <= 99`,
- daftar dibatasi `.slice(0, 400)`,
- XP dihitung ulang dari jumlah baris — tidak bisa digandakan.

Yang belum ada: batas **jumlah panggilan**. Neon gratis **menjeda database**
saat kuotanya habis — dan itu berarti SEMUA pemain berhenti, bukan satu
halaman rusak.

**Perbaikan:** `src/lib/pembatas.ts` — hitungan mundur (sliding window) per
`userId`, bukan per IP (banyak pemain berbagi IP di sekolah/kantor). Batas
30/menit untuk simpan progres, 10/menit untuk unggah. Diuji dengan 10 tes,
termasuk satu tes yang membuktikan penghitung tetap (reset tiap menit) akan
salah — karena itu yang paling mudah keliru dan akibatnya nyata (lonjakan 2×
batas di pergantian menit).

---

## T5 — Header keamanan hanya ada di produksi, tanpa tes

**Tingkat: SEDANG** · ✅ **SELESAI**

CSP, HSTS, XFO dipasang hanya bila `NODE_ENV === 'production'`. Keputusan itu
benar (HSTS di localhost membuat pengembangan terhenti), tetapi sampai hari ini
**tidak ada satu pun tes** yang memeriksanya.

**Perbaikan:** `tests/pagar-header.test.ts` (6 tes) memanggil
`nextConfig.headers()` sungguhan lalu memastikan: semua header wajib ada, CSP
situs **tidak** memuat `unsafe-eval`, `frame-ancestors 'none'` +
`object-src 'none'` ada, CSP `/sandbox` terpisah dan lebih ketat, `/sandbox`
**tidak** kena `X-Frame-Options: DENY` (bug nyata yang pernah terjadi), dan
HSTS tidak bocor ke pengembangan.

Catatan teknis: `import('...?v=' + Math.random())` gagal dengan *"Unknown
variable dynamic import"*. Solusinya spesifier statis `?v=1`..`?v=10`.

---

## T6 — 180 skrip sekali-pakai di `scripts/`

**Tingkat: SEDANG** · ✅ **SELESAI**

`scripts/` berisi 180 berkas `_*.mjs`/`_*.ts`. Banyak di antaranya membuka
`DATABASE_URL` dan menulis ke database. Kalau repo di-push ke GitHub, semua
jalur internal dan logika tulis ikut terlihat.

**Perbaikan (dihapus permanen, sesuai keputusan pemilik):**
- 180 skrip `scripts/_*` dihapus — isinya tetap ada di riwayat git,
- 37 tangkapan layar `scripts/_shot/` dan 11 di `scripts/_tangkapan-taste/` dihapus,
- 61 berkas log di akar proyek dihapus,
- 11 berkas `docs/_pesan-commit-*.txt` dihapus,
- 9 catatan temuan teknis **dipindahkan** (bukan dihapus) ke `docs/temuan/`,
  karena rujukannya ada di komentar kode dan isinya berharga.

Sudah diverifikasi lebih dulu: tidak ada satu pun tes yang merujuk berkas
tersebut selain di komentar.

---

## T7 — `.env.example` tidak lengkap

**Tingkat: RENDAH** · ✅ **SELESAI**

`NEXT_PUBLIC_SITE_URL` dibaca `lib/situs.ts` tetapi tidak ada di
`.env.example`. Tanpa itu, build di Vercel menghasilkan canonical
`http://localhost:3000` — dan menurut komentar di berkas itu sendiri, canonical
yang menunjuk alamat lain lebih berbahaya daripada tidak punya canonical.

> **Koreksi:** versi pertama laporan ini menulis variabel itu belum ada.
> Ternyata **sudah ada** di `.env.example` (blok dokumentasi lengkap di baris
> 60–75). Yang benar-benar hilang hanya dokumentasi risiko `UntrustedHost`.

**Perbaikan:** blok dokumentasi risiko `UntrustedHost` dan kapan `AUTH_URL`
WAJIB diisi. Ditambah tes yang memastikan setiap variabel yang dibaca kode ada
di `.env.example`.

---

## T8 — `npm audit`: 3 kerentanan `high`

**Tingkat: RENDAH** · ⚠️ **DITERIMA, TIDAK DIPERBAIKI**

```
effect      high   ReDoS in Schema.TemplateLiteral compiled regex
@prisma/config high  via effect
prisma      high   via @prisma/config
```

**Kenapa tidak diperbaiki:** ketiganya ada di **devDependency** (`prisma` CLI
dipakai saat `prisma generate` dan `migrate`). Tidak satu pun masuk bundel
produksi. Kerentanannya adalah ReDoS pada regex yang dikompilasi dari template
literal — artinya dibutuhkan input yang dikendalikan penyerang untuk memicu
CLI-nya, dan CLI hanya dijalankan oleh kita di mesin sendiri.

`npm audit fix --force` akan menaikkan Prisma ke versi mayor berikutnya, dan itu
perubahan besar yang tidak sepadan untuk risiko di jalur yang tidak terekspos.
Dicatat di sini supaya keputusannya punya alasan, bukan kelupaan.

---

## Perbaikan lanjutan untuk sesi berikutnya

Ditemukan saat audit, **di luar 8 temuan** dan sengaja tidak dikerjakan agar
cakupannya tetap terkendali:

1. **`lib/akses.ts` hanya dipakai di sisi klien.** `levelTerbuka()` dan
   `levelTerbukaMaksimal()` memutuskan level mana yang terbuka, tetapi server
   tidak memeriksanya saat menyimpan progres. Artinya pemanggil yang menulis
   sendiri bisa menyimpan progres untuk level yang belum terbuka. Dampaknya
   kecil (hanya XP-nya sendiri), tetapi aturan D1 "tidak ada lompat level"
   sebaiknya ditegakkan di server juga.

2. **`next-env.d.ts` berubah saat `npm run dev` vs `npm run build`.** Tidak
   berbahaya, tetapi membuat `git status` selalu kotor. Sebaiknya ditambahkan
   ke `.gitignore` atau tidak di-commit sama sekali (Next membangkitkannya).

3. **`.env.example` menyebut `AUTH_GOOGLE_ID` 71 karakter** sementara nilai
   lokal juga 71 — bentuk yang wajar untuk Google, tidak perlu tindakan.


---

## Yang sudah terbukti AMAN (diuji, bukan diasumsikan)

| # | Bagian | Bukti |
|---|---|---|
| A1 | Sandbox: iframe `sandbox="allow-scripts"` **tanpa** `allow-same-origin` | `sandbox/dokumen.ts` baris 21-26; 34 tes sandbox lulus |
| A2 | Sandbox: `connect-src 'none'` → kode pemain tidak bisa mengirim data keluar | `next.config.ts` `cspSandbox` |
| A3 | Sandbox: worker di-`terminate()` paksa setelah 3 detik → `while(true){}` mati | `dokumen.ts` baris 103-118 |
| A4 | Sandbox: hasil dikirim sebagai DATA, bukan HTML | `skrip-worker.ts` `selesai()` |
| A5 | Tidak ada `dangerouslySetInnerHTML` dari input pengguna | grep: hanya `DataTerstruktur.tsx` (data server, `<` di-escape baris 60) |
| A6 | Tidak ada `eval`/`new Function` di luar sandbox | hanya di dalam worker `/sandbox` |
| A7 | Login menolak email tidak terverifikasi | `auth.ts` callback `signIn` |
| A8 | `allowDangerousEmailAccountLinking` aman karena **hanya** Google | `auth.ts` + komentar syaratnya |
| A9 | XP tidak bisa digandakan dengan memanggil action berulang | `progres.ts` — dihitung ulang dari jumlah baris |
| A10 | Tidak ada query SQL mentah; semua lewat Prisma | grep `queryRaw` → 0 |

---

## Urutan pengerjaan — SELESAI SEMUA

1. ✅ **T1** — pagar produksi di `seed.ts` (progres pemain tidak bisa terhapus oleh seed).
2. ✅ **T2** — `server-only` di tiga modul berkredensial (kebocoran jadi build merah).
3. ✅ **T5 + T7** — tes header & kelengkapan env.
4. ✅ **T3** — dokumentasi `UntrustedHost` + tes konfigurasi Auth.js.
5. ✅ **T4** — pembatas laju per pengguna.
6. ✅ **T6** — 180 skrip + 61 log + 11 pesan commit dihapus; 9 temuan diarsipkan.
7. ✅ **T8** — `npm audit` dijalankan, 3 `high` di devDependency, diterima dengan alasan.

### Gerbang sebelum push

```
npx tsc --noEmit        → harus bersih
npx vitest run          → harus hijau semua
npm run build           → harus exit 0
```

Ketiganya WAJIB hijau sebelum `git push` pertama. Bukan karena formalitas:
`next build` adalah satu-satunya yang menangkap kebocoran `jsdom` ke bundel
peramban, dan itu tidak terlihat oleh `tsc` maupun `vitest`.


---

# LAMPIRAN â€” TEMUAN SETELAH LIVE (audit pasca-deploy)

Bagian ini ditulis SESUDAH situs live, dari pengukuran terhadap
`https://jsdojo-lovat.vercel.app`, bukan dari membaca kode. Empat hal
ditemukan, dan satu di antaranya adalah kebocoran jawaban latihan.

## Temuan 1 â€” `/profil` tamu: janji tanpa bukti

**Gejala.** Pemain tanpa akun melihat "Kamu belum masuk" tanpa satu angka pun,
padahal teks di kartu yang sama berbunyi *"Progresmu saat ini tersimpan di
peramban ini."* Semua `fetch()` menjawab 200 â€” HTML-nya benar, isinya kosong.

**Penyebab.** Cabang tamu di Server Component langsung `return` sebelum
menyentuh `bacaProgres()`. Progres tamu hanya ada di `localStorage`, dan
`localStorage` tidak ada di server.

**Perbaikan.** `ProgresTamu` (komponen klien) membaca `localStorage` **di dalam
`useEffect`** â€” bukan saat render, karena render saat itu membuat HTML server
dan klien berbeda dan React membuang HTML server (halaman berkedip). Angka
dihitung dari `bacaProgres()` + `totalXpBrowser()`, modul **yang sama** dengan
yang menulis progres. Rincian per materi ditampilkan karena angka total tidak
memberi tahu materi mana yang tertinggal.

**Verifikasi.** 12/12 pemeriksaan peramban lulus; XP 40 muncul, rincian
P1=3/25 dan P2=1/25.

## Temuan 2 â€” Level terkunci mengirim soal DAN jawaban acuan

**Gejala.** `/level/M3-15` (butuh 14 level sebelumnya) menjawab 200 dengan
**225.199 byte** berisi instruksi soal, editor, `solusiAcuan`, dan
`<meta robots="index, follow">`. Pesan "masih terkunci" hanya muncul setelah
JavaScript berjalan.

**Penyebab.** `terkunci` bertipe `boolean | null`; pemeriksaannya di peramban,
jadi di HTML server nilainya SELALU `null`. Kodenya `if (terkunci)` â€” dan
`null` dibaca sebagai "tidak terkunci".

**Perbaikan lapis 1.** `if (terkunci !== false)`. Hanya "terbukti terbuka"
yang merender isi level. Metadata: level di luar 5 pertama ditandai `noindex`
(batas 5 = janji D2, dan lima level pertama memang tidak dilindungi apa pun).

**Perbaikan lapis 2 â€” kebocoran yang masih tersisa.** Setelah markup bersih,
payload RSC masih memuat `solusiAcuan` **35 kali**. `HalamanLevel` adalah
Client Component; props-nya **wajib diserialisasi**, bukan hanya yang dirender.
Prop-nya dulu `MateriKonten` utuh. Perbaikan: tipe
`LevelTampil = Omit<LevelKonten, 'solusiAcuan'>`, dan server memangkas sebelum
menyeberang (level yang dimainkan utuh kecuali `solusiAcuan`; level tetangga
hanya nomor + judul).

| | Sebelum | Sesudah |
|---|---|---|
| HTML `/level/M3-15` | 225.199 byte | 69.205 byte |
| Payload RSC | 162.663 byte | 17.275 byte |
| `solusiAcuan` | 35 | 0 |

**Batas yang jujur.** Isi HTML level ke-6 dan seterusnya tetap dikirim kepada
siapa pun yang memintanya, karena kunci hanya bisa diperiksa di peramban.
Menutupnya sepenuhnya berarti membuang 425 halaman dari CDN statis dan
menggantinya dengan SEO per-pengguna yang tidak didukung Next. Yang ditutup:
indeks publik atas jawaban latihan, dan pengiriman jawaban acuan.

## Temuan 3 â€” Halaman level melompat 1070 px (CLS 0,27)

**Gejala.** `PerformanceObserver` mencatat CLS 0,2914 di `/level/P1-1` dan
0,2728 di `/level/M6-1`, di atas ambang "baik" Google (0,1).

**Penyebab (terukur dengan membandingkan JS mati vs hidup).**

```
t=  150 ms  main  630 px  h1 "Memeriksa levelâ€¦"
t= 1772 ms  main 1700 px  h1 "Menyapa dunia"
```

Perbaikan keamanan Temuan 2 MENIMBULKAN regresi ini: HTML server tidak lagi
berisi halaman level penuh, hanya layar "Memeriksa levelâ€¦" yang pendek.

**Perbaikan yang GAGAL (dicatat supaya tidak diulang).** `min-h-[70vh]` pada
layar sementara **tidak mengubah apa pun** â€” CLS tetap 0,2667. Tinggi minimum
hanya memindahkan titik mulai, bukan menghapus lompatannya.

**Perbaikan yang berhasil.** `KerangkaLevel` meniru tata letak halaman level â€”
kepala, grid dua kolom, panel penjelasan â€” pada tinggi yang **diukur** dari
halaman P1-1 yang sudah dirender (134/718/672/688 px), tanpa satu huruf pun
isi soal, tanpa editor, tanpa `solusiAcuan`.

| | Sebelum | Sesudah |
|---|---|---|
| CLS `/level/P1-1` | 0,2914 | **0,0247** |
| CLS `/level/M6-1` | 0,2728 | **0,0061** |
| Lonjakan terbesar | 1070 px (63%) | 392 px (23%) |

## Temuan 4 â€” `/masuk` tanpa jalan pulang

Satu-satunya cara pergi adalah "LANJUT TANPA AKUN" â†’ `/tingkat`. Pemain yang
sedang di tengah level harus menavigasi ulang dari peta. Ditambahkan tombol
"â† KEMBALI" di luar kartu, supaya tidak bersaing dengan tombol utama.

## Pelajaran proses

Tujuh kegagalan dalam pengujian ini **semuanya kesalahan tes sendiri**, bukan
bug aplikasi: menghitung pemanggilan fungsi di dalam komentar (dua kali),
melarang pola yang justru benar, `getByRole` yang tidak cocok karena
`aria-label`, label tombol yang berbeda dari dugaan, menuntut panjang teks
bertambah padahal labelnya berganti, dan menuntut meta robots di halaman yang
memang sengaja tidak punya.

Tiga tesis penyebab CLS juga salah sebelum yang keempat benar (iframe sandbox,
`Suspense`, elemen pembungkus). Yang akhirnya menjawab: merekam tinggi `main`
dari waktu ke waktu, lalu membandingkan HTML server dengan payload RSC.

**Aturan yang lahir dari sini: setelah memperbaiki satu hal, UKUR ULANG
semuanya.** Perbaikan keamanan yang benar bisa merusak tata letak, dan tes unit
tidak akan menangkapnya â€” hanya pengukuran peramban.

## Gerbang akhir

```
npx tsc --noEmit         bersih
npx vitest run           687 tes / 51 berkas hijau
next build               exit 0
verifikasi produksi      41/41 lulus
sapuan 425 level         425/425 lulus
CLS 11 halaman           11/11 lulus (semua < 0,1)
```


# Audit Keamanan & Bug Hunt — JSDojo

Tanggal: 28 November 2026
Konteks: sebelum deploy. Dipicu oleh permintaan pemilik "kamu periksa keaman dan bug hunter".

Skill yang dipakai: `data-isolation-audit` (ditulis untuk TaskPulse/PHP, prinsipnya
diterjemahkan ke JSDojo) dan `diagnosing-bugs` (disiplin: bangun loop yang bisa
MERAH dulu, baru berteori).

---

## Ringkasan

| # | Temuan | Tingkat | Status |
|---|---|---|---|
| 1 | `emailVerified` tidak ada di skema Prisma → **semua login pertama gagal** | **Kritis** | DIPERBAIKI |
| 2 | Nol header keamanan (`X-Frame-Options`, CSP, dll) | Tinggi | DIPERBAIKI |
| 3 | `X-Powered-By: Next.js` membocorkan versi | Rendah | DIPERBAIKI |
| 4 | Dokumentasi `.env.example` menyuruh isi `AUTH_URL` (merusak produksi) | Sedang | DIPERBAIKI |
| 5 | `trustHost` tidak diset → layar "Server error" di produksi | **Kritis** | DIPERBAIKI |
| 6 | Grafik progres: rel `flex-1` bertinggi nol | Sedang | DIPERBAIKI |

---

## Temuan 1 (KRITIS): login pertama selalu gagal

### Gejala yang dilihat pemilik
1. Layar "Server error — There is a problem with the server configuration."
2. Lalu layar kosong setelah login Google.

### Akar masalah
Log server:

```
[auth][cause] PrismaClientValidationError: Invalid `prisma.user.create()` invocation
Unknown argument `emailVerified`.
[auth][error] AdapterError
```

`PrismaAdapter` memanggil `prisma.user.create()` dengan
`{ name, email, emailVerified, image }`. Model `User` di `prisma/schema.prisma`
tidak punya `emailVerified`, sehingga Prisma menolak **seluruh** operasi.

### Kenapa lolos berbulan-bulan
Seluruh pengujian sebelumnya memakai **sesi JWT buatan** dengan user yang **sudah
ada** di database. Jalur `createUser()` hanya berjalan **sekali seumur hidup** —
pada login Google pertama seseorang. Tidak ada satu pun tes yang melewatinya.

Ini pelajaran utama audit ini, dan berulang dari cacat P5:

> Membuktikan "halaman bisa membaca database" TIDAK membuktikan "orang bisa
> mendaftar". Yang diuji harus jalur yang benar-benar belum pernah dilewati.

### Perbaikan
- `prisma/schema.prisma`: tambah `emailVerified DateTime?` dengan alasan tertulis.
- `npx prisma db push` + **`npx prisma generate`**.
  Lupa `generate` membuat perbaikan **tidak berlaku** meski database sudah
  berubah — tipe di `src/generated/prisma` tetap versi lama.
- Terbukti lewat `scripts/_audit-isolasi-data.mjs` bagian A:
  `adapter.createUser()` sekarang berhasil.

---

## Temuan 2 (TINGGI): nol header keamanan

Audit `scripts/_audit-keamanan.mjs` memeriksa 6 header; **keenamnya tidak ada**.

| Header | Akibat bila tidak ada |
|---|---|
| `X-Frame-Options` | Halaman bisa ditanam di iframe situs lain → clickjacking pada tombol MASUK/KELUAR |
| `X-Content-Type-Options` | Browser menebak tipe berkas → berkas bisa dieksekusi sebagai skrip |
| `Referrer-Policy` | Alamat halaman lengkap bocor ke situs luar |
| `Permissions-Policy` | Kamera/mikrofon/lokasi tetap aktif tanpa perlu |
| `Content-Security-Policy` | Tidak ada pagar terhadap skrip sisipan |
| `Strict-Transport-Security` | Koneksi pertama bisa diturunkan ke http |

### Perbaikan
`next.config.ts` memasang semuanya lewat `headers()`.

**HSTS sengaja HANYA di produksi.** Di lokal aplikasi memakai `http`; HSTS akan
memaksa `https` dan browser mengingatnya sampai berbulan-bulan, sehingga
`localhost:3000` tidak bisa dibuka lagi. Ini bukan kehati-hatian berlebihan —
salah pasang di sini menghentikan pengembangan.

`X-Powered-By` juga dihapus (`poweredByHeader: false`).

---

## Temuan 3 (SEDANG): `.env.example` menyesatkan

Dokumentasi lama menyuruh mengisi `AUTH_URL="http://localhost:3000"`.
Kalau nilai itu ikut terpasang di Vercel, callback Google diarahkan ke localhost
dan login gagal **di produksi**, dengan pesan yang tidak menyebut sebabnya.

Diperbaiki: `AUTH_URL` sekarang dijelaskan agar **dibiarkan kosong**, karena
`trustHost: true` sudah menyimpulkan alamat dasar dari permintaan.

---

## Temuan 4 (KRITIS): `trustHost` → layar "Server error"

```
[auth][error] UntrustedHost: Host must be trusted.
URL was: http://localhost:3000/api/auth/session
```

Auth.js v5 menolak host yang tidak dinyatakan tepercaya. **Di mode dev ia
longgar**, jadi cacat ini tidak pernah terlihat selama pengembangan dan baru
muncul saat build produksi dijalankan.

Perbaikan: `trustHost: true` di `src/lib/auth.ts`.

---

## Temuan 5 (SEDANG): batang grafik bertinggi nol

Rel batang memakai `flex-1` di dalam kolom `flex flex-col`, sehingga tinggi yang
dibagikan kepadanya **nol**. Angka (`5/25`) dan label (`P1`) tampil, batangnya
tidak. Hanya terlihat di tangkapan layar; tidak ada tes angka yang menangkapnya.

Perbaikan: tinggi rel ditulis eksplisit (`92px`).

---

## Yang diaudit dan HASILNYA BERSIH

| Pemeriksaan | Hasil |
|---|---|
| Source map terbuka di produksi | 0 terbuka |
| Server action dipanggil tanpa izin | 404, rapi |
| `/api/auth/session` membocorkan detail internal | tidak |
| `/api/auth/callback` dengan code palsu | 500 `CallbackRouteError` (wajar, tidak bocor) |
| Cookie CSRF | `HttpOnly`, `SameSite=Lax` |
| `/profil` tanpa login membocorkan email | tidak |
| IDOR: user B melihat data user A | tidak (lihat catatan di bawah) |
| `userId` dipaksa dari klien | diabaikan; server memakai sesi |
| `.env*` ikut git | tidak; hanya `.env.example` |
| Rahasia di kode klien | tidak ada |

---

## Cacat pada TES AUDIT ITU SENDIRI

Versi pertama `_audit-isolasi-data.mjs` melaporkan **8 LULUS**, tapi salah
satunya **LULUS SECARA HAMPA**:

```
angka "x / y" yang dilihat A: (kosong)
angka "x / y" yang dilihat B: (kosong)
LULUS  B tidak mewarisi jumlah level A (3)
```

Tes itu lulus karena **tidak ada angka sama sekali** yang terbaca — regex
dijalankan pada HTML mentah yang masih penuh tag. Ia tidak akan pernah bisa
gagal. Tes yang tidak bisa gagal tidak menguji apa pun.

Perbaikan: teks diambil dari HTML yang tag-nya sudah dibuang, **dan** ada
pemeriksaan prasyarat ("A harus terbaca 3 level"). Tanpa prasyarat itu, tes
kebocoran dilewati sebagai GAGAL, bukan lulus.

> Aturan yang berlaku di proyek ini sejak cacat P5: jangan menguji nilai
> kembalian fungsi internal; uji AKIBATNYA pada jalur yang sebenarnya.
> Ditambah: setiap tes harus punya bukti bahwa ia BISA gagal.

---

## Sisa pekerjaan keamanan (belum dikerjakan)

1. **Rotasi kata sandi Neon** — connection string sempat lewat obrolan.
2. **`AUTH_SECRET` produksi harus berbeda** dari yang lokal. Yang lokal ada di
   `.env.local` dan tidak boleh dipakai di Vercel.
3. **Dua client OAuth memakai callback lokal yang sama** (`laprakgen` dan
   `jsdojo-516115`). Di lokal tidak masalah; saat deploy, tiap proyek harus
   didaftarkan dengan domain produksinya masing-masing.
4. **`javascript_origins` kosong** di client JSDojo. Tidak wajib untuk alur
   server-side Auth.js, tetapi perlu diisi saat deploy.
5. Pertimbangkan rate limit pada `unggahProgresPeramban` (sudah dibatasi 400
   baris, tetapi belum ada batas frekuensi).

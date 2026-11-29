# Temuan audit SEO — JSDojo

Dicatat: sesi validasi memakai skill `seo-schema`, `seo-page`, ditambah skrip
Python dari `AgriciDaniel/claude-seo` yang dijalankan lewat `.venv` (Python
3.12.16 dari `uv`, karena Python sistem 3.10 di bawah syarat minimum 3.11).

Semua angka di bawah **diukur**, bukan diperkirakan. Caranya tertulis di tiap
bagian supaya bisa diulang.

---

## 1. Kondisi SEBELUM perbaikan

### 1.1 Pemindaian berkas (`src/`)

| Yang dicari | Hasil |
|---|---|
| `src/app/sitemap.ts` | tidak ada |
| `src/app/robots.ts` | tidak ada |
| `public/sitemap.xml` | tidak ada |
| `public/robots.txt` | tidak ada |
| `application/ld+json` / `schema.org` | **0 kemunculan** di seluruh `src/` |
| `openGraph` di 8 `layout.tsx`/`page.tsx` | 0 halaman |
| `alternates` (canonical) | 0 halaman |
| `src/app/page.tsx` (beranda) ber-metadata | tidak |

### 1.2 Uji HTTP ke `next start` (`localhost:3000`)

```
GET /                -> 200
GET /robots.txt      -> 404
GET /sitemap.xml     -> 404
```

---

## 2. Yang diperbaiki

| Berkas | Isi |
|---|---|
| `src/lib/situs.ts` | `ALAMAT_DASAR` dari `NEXT_PUBLIC_SITE_URL`, `urlAbsolut()` |
| `src/app/sitemap.ts` | 444 URL: 425 level + 16 materi + 2 tingkatan + 1 beranda |
| `src/app/robots.ts` | izin crawl, blokir `/profil` `/masuk` `/sandbox` `/api/`, deklarasi sitemap |
| `src/components/DataTerstruktur.tsx` | `EducationalOrganization`, `Course`, `ItemList`, `LearningResource`, `BreadcrumbList` |
| `src/components/DataKursusBeranda.tsx` | `ItemList` yang hanya muncul di beranda |
| `src/app/opengraph-image.tsx` | kartu 1200x630 digambar `ImageResponse` |
| `src/app/layout.tsx` | `metadataBase`, `title.template`, Open Graph, Twitter, JSON-LD organisasi |
| `src/app/level/[id]/page.tsx` | canonical, OG, Twitter, `LearningResource`, `BreadcrumbList` |
| `src/app/materi/[kode]/page.tsx` | canonical, OG, Twitter, `Course`, `BreadcrumbList` |
| `src/app/tingkat/[n]/page.tsx` | canonical, OG, Twitter |
| `src/app/profil/page.tsx` | `noindex, nofollow`, canonical sendiri |
| `src/app/masuk/page.tsx` | `noindex, follow`, canonical sendiri |
| `.env.example` | variabel `NEXT_PUBLIC_SITE_URL` |

### Tipe yang SENGAJA tidak dipakai

- `CourseInfo` — dihentikan Google Juni 2025; dokumentasi dihapus Sept 2025.
  Yang masih hidup: `Course` dan `Course` + `ItemList` (carousel).
- `FAQPage` — rich result dihentikan penuh 7 Mei 2026.
- `aggregateRating`, `reviewCount`, `offers` — tidak diisi karena JSDojo tidak
  punya rating atau harga. Mengarangnya = struktur data spam.

---

## 3. Kondisi SESUDAH perbaikan (terukur)

```
GET /              -> 200
GET /robots.txt    -> 200   166 bytes
GET /sitemap.xml   -> 200   51.402 bytes
GET /level/P1-1    -> 200
```

### 3.1 `sitemap.xml`

```
<url>        = 444
/level/...   = 425
/materi/...  = 16
/tingkat/... = 2
beranda      = 1
```

### 3.2 `parse_html.py` pada tiga halaman

| | beranda | `/level/P1-1` | `/materi/P1` |
|---|---|---|---|
| `title` | JSDojo — belajar... | Menyapa dunia — P1 — JSDojo | P1 Variabel & tipe data — JSDojo |
| `canonical` | `/` | `/level/P1-1` | `/materi/P1` |
| `meta_robots` | index, follow | index, follow | index, follow |
| blok `schema` | 2 | 3 | 3 |
| `schema_invalid` | **0** | **0** | **0** |
| `og:title` | judul situs | Menyapa dunia — P1 | P1 Variabel & tipe data |
| `og:url` | `/` | `/level/P1-1` | `/materi/P1` |

---

## 4. Cacat yang SAYA BUAT SENDIRI, lalu ditemukan lewat pengukuran

Bagian ini penting: tiga cacat di bawah lahir dari perbaikan saya, dan tidak
satu pun terlihat tanpa mengukur ulang HTML yang benar-benar terkirim.

### 4.1 Judul dobel `— JSDojo — JSDojo`

Penyebab: `title.template: '%s — JSDojo'` di root layout, sementara
`generateMetadata` sudah menulis `— JSDojo` sendiri.

```
SEBELUM: Menyapa dunia — P1 — JSDojo — JSDojo      (salah)
SESUDAH: Menyapa dunia — P1 — JSDojo               (benar)
```

Terdampak: level, materi, tingkat, tingkat (daftar), not-found, profil, masuk.

### 4.2 `ItemList` kursus bocor ke `/profil` dan `/masuk`

Percobaan pertama menaruh `ItemList` di `<body>` `layout.tsx`. Karena layout
membungkus SEMUA rute, `/profil` (yang `noindex`) ikut mengirim daftar 16
kursus — sinyal "ini halaman daftar kursus" dari halaman yang bukan apa-apa.

```
SEBELUM: /profil  -> ld+json 2 blok, termasuk Course + ItemList   (bocor)
SESUDAH: /profil  -> ld+json 1 blok, hanya EducationalOrganization (benar)
```

Perbaikan: dipindah ke `src/components/DataKursusBeranda.tsx` yang hanya
dirender beranda. Berkas itu Server Component karena beranda `'use client'` —
JSON-LD dari komponen klien tidak sampai ke HTML awal yang dibaca crawler.

### 4.3 Canonical `/profil` dan `/masuk` menunjuk beranda

```
SEBELUM: /profil -> canonical http://localhost:3000        (menunjuk beranda)
SESUDAH: /profil -> canonical http://localhost:3000/profil  (dirinya sendiri)
```

### 4.4 `twitter:title` memakai judul situs, bukan judul halaman

Ditemukan `parse_html.py`; tidak terlihat oleh periksa manual saya.

```
SEBELUM /level/P1-1:
  og:title      = "Menyapa dunia — P1"                          benar
  twitter:title = "JSDojo — belajar JavaScript sambil bermain"  SALAH

SESUDAH:
  twitter:title = "Menyapa dunia — P1"                          benar
```

Penyebab: Next TIDAK menurunkan `twitter:*` dari `og:*` — ia hanya mewarisi
dari metadata induk. Dampak: kartu tautan di X menampilkan judul generik untuk
425 halaman berbeda.

### 4.5 `og:image` tidak ada

Kartu tautan tampil sebagai kotak kosong berisi teks. Diperbaiki dengan
`src/app/opengraph-image.tsx` (1200x630, `ImageResponse`, tanpa dependensi
baru), bergaya pixel art gelap agar kartunya jujur menggambarkan aplikasinya.

---

## 5. Catatan: `/level/P1-1` sempat 404

Selama audit, `GET /level/P1-1` menjawab **404** sementara `/level/P1-2` … `/level/P1-25`
menjawab 200, dan `/level/P1-1.html` (152.550 bytes, judul benar) ADA di `.next`.

Saya sempat menyimpulkan "Next.js menghapus berkas prerender" — **itu salah**,
dan kesalahan itu lahir dari galat alat saya sendiri: satu perintah memakai
path relatif `.next\...` dari direktori kerja yang berbeda, sehingga
`Get-Content` gagal dan saya salah membacanya sebagai "berkas hilang".

Penyebab sebenarnya: **proses `next start` yang lama masih memegang `.next`
dari build sebelumnya.** Setelah prosesnya dimatikan dan server dinyalakan
ulang di atas build yang baru, `/level/P1-1` menjawab **200**.

Pelajaran: `next start` tidak otomatis memuat ulang build yang diganti di
bawahnya. Setiap `npm run build` harus diikuti restart server sebelum mengukur.

---

## 6. Yang BELUM dikerjakan (batas kejujuran)

- **Deploy belum ada.** `seo-audit`, `seo-technical`, dan `sitemap_discovery`
  menuntut URL publik; yang tersedia hanya `localhost:3000`. Skrip plugin juga
  MENOLAK `localhost` secara sengaja (pagar SSRF) — karena itu HTML disimpan ke
  berkas dulu lalu di-parse dengan `parse_html.py`.
- **`NEXT_PUBLIC_SITE_URL` masih kosong.** Selama kosong, canonical menunjuk
  `http://localhost:3000`. Itu BENAR untuk pengembangan dan SALAH untuk
  produksi. Wajib diisi saat deploy.
- **`hreflang` kosong** — wajar, situs hanya satu bahasa (`id`).
- **Core Web Vitals belum diukur** dengan Lighthouse/Chrome DevTools MCP.
  MCP `chrome-devtools` belum didaftarkan di `opencode.json`, dan
  `chrome-devtools-cli` bisa dipakai tanpa MCP bila diinginkan.
- **`word_count` beranda 116 kata.** Untuk halaman penjualan ini tipis, tetapi
  beranda sengaja dirancang pemilik sebagai layar pembuka bergambar — menambah
  paragraf akan merusak desain yang sudah disetujui. Halaman materi dan level
  yang menanggung isi teks.

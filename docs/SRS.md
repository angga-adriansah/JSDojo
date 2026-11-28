# SRS — JSDojo

**Software Requirements Specification**
Belajar JavaScript lewat game bertingkat, UI pixel art

| | |
|---|---|
| Versi | 1.1 |
| Status | **Arsitektur DISETUJUI** — siap dikerjakan |
| Acuan desain | `docs/desain-v4.md` |
| Acuan tampilan | **`docs/sistem-desain-ui.md`** (mengikat, menang atas desain untuk urusan UI) |
| Acuan rencana | `docs/superpowers/plans/2026-11-28-jsdojo-mvp.md` |
| Bahasa antarmuka | Indonesia; istilah kode tetap Inggris |
| Budget | $0 — hanya free tier |

> **Arsitektur terkunci** (disetujui pemilik):
> Next.js **16.4.6** · React **19.3.0** · Prisma **7.10.1** + `@prisma/adapter-pg`
> **7.10.1** · Auth.js **v5 beta.32** · Tailwind **4.3.3** · Vitest **5.1.2** ·
> CodeMirror 6 · cache halaman materi `revalidate = 3600` · editor **tanpa** garis
> merah (galat muncul setelah JALANKAN).

---

## Daftar Isi

1. [Ruang Lingkup](#1-ruang-lingkup)
2. [Definisi & Akronim](#2-definisi--akronim)
3. [Aktor](#3-aktor)
4. [Kebutuhan Fungsional (FR)](#4-kebutuhan-fungsional-fr)
5. [Kebutuhan Non-Fungsional (NFR)](#5-kebutuhan-non-fungsional-nfr)
6. [Use Case Diagram](#6-use-case-diagram)
7. [Activity Diagram](#7-activity-diagram)
8. [Sequence Diagram](#8-sequence-diagram)
9. [Class Diagram](#9-class-diagram)
10. [Entity Relationship Diagram (ERD)](#10-entity-relationship-diagram-erd)
11. [Matriks Keterlacakan](#11-matriks-keterlacakan)
12. [Batasan & Asumsi](#12-batasan--asumsi)

---

## 1. Ruang Lingkup

### 1.1 Yang dibangun

Aplikasi web tempat pemain belajar JavaScript dengan **mengerjakan tantangan kode**.
Pemain menulis kode di editor, menekan JALANKAN, melihat hasilnya langsung, lalu
menekan PERIKSA. Sistem menilai hasil secara otomatis. Pemain naik ke tantangan
berikutnya bila lulus.

### 1.2 Jumlah konten

| Hal | Nilai |
|---|---|
| Tingkatan | **2** — PEMULA, MID |
| Materi | **16** — 8 per tingkatan |
| Level | **425** |
| Level per materi | 25, kecuali M3 (35), M5 (35), M6 (30) |

### 1.3 Yang TIDAK dibangun

- Bahasa HTML dan CSS (menyusul setelah JavaScript utuh)
- `class`, closure, `Map`/`Set`, modul `import`/`export`, rekursi, `localStorage`
- Level buatan pengguna
- Menjalankan kode pengguna lain
- AI sebagai penilai
- Papan peringkat, lencana, pembayaran
- Aplikasi seluler native
- Panel admin

---

## 2. Definisi & Akronim

| Istilah | Arti |
|---|---|
| **Tingkatan** | Kemahiran pemain. 1 = PEMULA, 2 = MID |
| **Materi** | Topik, mis. "Variabel & tipe data" (kode `P1`) |
| **Level** | Satu tantangan yang harus diselesaikan |
| **Pemeriksa** | Data yang menyatakan hasil seperti apa dianggap lulus |
| **Solusi acuan** | Kode yang pasti lulus, dipakai untuk menguji pemeriksa |
| **Sandbox** | `<iframe>` terisolasi tempat kode pemain dijalankan |
| **FR** | Functional Requirement — kebutuhan fungsional |
| **NFR** | Non-Functional Requirement — kebutuhan non-fungsional |

---

## 3. Aktor

| Aktor | Deskripsi | Bisa apa |
|---|---|---|
| **Pemain tamu** | Belum login | Memainkan 5 level pertama; progres di browser |
| **Pemain terdaftar** | Login lewat Google | Semua hal pemain tamu + progres tersimpan di akun, lintas perangkat |
| **Google** | Penyedia identitas | Memberi identitas email terverifikasi |
| **Sistem** | JSDojo sendiri | Menilai jawaban, membuka level, menyimpan progres |
| **Pengembang** | Pemilik proyek | Menambah level lewat file seed — **bukan lewat UI** |

Catatan: **tidak ada peran admin di dalam aplikasi.** Pengembang bekerja di luar
aplikasi (file konten + perintah seed).

---

## 4. Kebutuhan Fungsional (FR)

Prioritas: **W** = Wajib (MVP), **S** = Sebaiknya, **B** = Boleh nanti.

### FR-01 — Halaman pembuka

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu |
| Deskripsi | Sistem menampilkan layar pembuka bergaya pixel art berisi judul, maskot yang bisa diklik, dan tombol MULAI |
| Masukan | Membuka `/` |
| Keluaran | Halaman pembuka; tombol MULAI menuju `/tingkat` |
| Aturan | Maskot bereaksi saat diklik (animasi 400 ms). Tidak ada teks bahasa Inggris kecuali istilah kode |

### FR-02 — Melihat daftar tingkatan

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menampilkan 2 tingkatan beserta statusnya (terkunci/terbuka/selesai) |
| Masukan | Membuka `/tingkat` |
| Keluaran | Dua kartu: PEMULA, MID |
| Aturan | MID terkunci sampai seluruh materi PEMULA (P1–P8) selesai |

### FR-03 — Melihat daftar materi

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menampilkan 8 materi pada satu tingkatan beserta bilah progres |
| Masukan | Membuka `/tingkat/[n]` |
| Keluaran | 8 kartu materi dengan `x/25` level selesai |
| Aturan | Materi ke-`n+1` terkunci sampai materi ke-`n` selesai seluruhnya |

### FR-04 — Melihat peta level

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menampilkan semua level dalam satu materi sebagai kotak bernomor dengan tiga keadaan |
| Masukan | Membuka `/materi/[kode]` |
| Keluaran | Kotak level: **terkunci** (redup), **terbuka** (terang), **selesai** (hijau + centang) |
| Aturan | Level 1 selalu terbuka. Level `n+1` terbuka setelah level `n` selesai. Tidak ada cara melompat |

### FR-05 — Menampilkan soal level

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menampilkan instruksi soal, kode awal, editor, dan panel target |
| Masukan | Membuka `/level/[id]` |
| Keluaran | Tata letak dua kolom: kiri instruksi + editor + tombol; kanan TARGET + HASILMU |
| Aturan | Bila level masih terkunci bagi pemain ini, sistem **menolak** dan menampilkan "Level ini masih terkunci" — bukan membuka level |

### FR-06 — Menulis kode

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menyediakan editor kode dengan sorot sintaks JavaScript dan nomor baris |
| Masukan | Ketikan pemain |
| Keluaran | Isi kode tersimpan di memori halaman |
| Aturan | Kode awal level sudah terisi. Editor tidak punya terminal, tidak bisa menjalankan perintah shell |

### FR-07 — Menjalankan kode (JALANKAN)

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menjalankan kode pemain di sandbox dan menampilkan hasilnya |
| Masukan | Menekan tombol JALANKAN |
| Keluaran | Keluaran `console.log` dan/atau DOM hasil kode tampil di panel HASILMU |
| Aturan | (a) Kode **tidak pernah** dikirim ke server. (b) Sandbox memakai iframe tanpa `allow-same-origin`. (c) Jaringan diblokir. (d) Batas waktu 3 detik. (e) Iframe dipakai ulang, tidak dibuat ulang. (f) Respons < 200 ms |

### FR-08 — Memeriksa jawaban (PERIKSA)

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem menilai hasil kode terhadap pemeriksa level dan memutuskan lulus/gagal |
| Masukan | Menekan tombol PERIKSA |
| Keluaran | Status LULUS atau GAGAL beserta pesan |
| Aturan | (a) Penilaian membaca **hasil**, bukan kode — cara penulisan berbeda tetap lulus. (b) Penilaian di browser, < 50 ms. (c) Pesan gagal **wajib menyebut** nilai harapan dan nilai sebenarnya, dilarang berbunyi "belum tepat" |

### FR-09 — Melihat pesan gagal yang spesifik

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Saat gagal, sistem menjelaskan apa yang salah |
| Keluaran | Contoh: "Hasilmu 12000, seharusnya 15000. Cek lagi perkaliannya." |
| Aturan | Pesan menyebut angka/nilai konkret. Bila kode menghasilkan galat, pesan menyebut jenis galatnya |

### FR-10 — Meminta petunjuk

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Sistem memberi petunjuk bertahap, satu per satu, maksimal 3 |
| Masukan | Menekan tombol PETUNJUK |
| Keluaran | Petunjuk ke-1, lalu ke-2, lalu ke-3 pada penekanan berikutnya |
| Aturan | Petunjuk **tidak mengurangi XP**. Pada level ujian (level terakhir materi), tombol PETUNJUK tidak ditampilkan |

### FR-11 — Menandai level selesai dan membuka level berikutnya

| | |
|---|---|
| Prioritas | W |
| Aktor | Sistem |
| Deskripsi | Saat PERIKSA lulus, sistem menandai level selesai, menambah XP, dan membuka level berikutnya |
| Keluaran | Tombol LANJUT aktif segera (< 100 ms) |
| Aturan | (a) Level yang sudah selesai tidak menambah XP dua kali. (b) Bila belum login, ditulis ke `localStorage`. (c) Bila sudah login, dikirim ke server di latar belakang — layar **tidak menunggu** |

### FR-12 — Melanjutkan ke level berikutnya

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Tombol LANJUT membawa pemain ke level `n+1` pada materi yang sama |
| Aturan | Bila level terakhir materi selesai, tampil layar "MATERI SELESAI" yang menuju peta materi |

### FR-13 — Login dengan Google

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain tamu, Google |
| Deskripsi | Sistem menyediakan login lewat akun Google |
| Masukan | Menekan MASUK |
| Keluaran | Sesi terbentuk; pemain menjadi Pemain terdaftar |
| Aturan | (a) Hanya Google — tidak ada email/sandi. (b) Hanya email terverifikasi yang diterima. (c) Login **ditawarkan setelah Level 5** materi pertama selesai, tidak dipaksakan di awal |

### FR-14 — Menggabungkan progres browser ke akun

| | |
|---|---|
| Prioritas | W |
| Aktor | Sistem |
| Deskripsi | Saat pemain tamu berhasil login, level yang sudah diselesaikannya di browser dipindahkan ke akun |
| Keluaran | Level yang sama tetap selesai setelah login |
| Aturan | (a) Menggabungkan, **tidak pernah** menghapus progres yang sudah ada di akun. (b) Setelah berhasil, `localStorage` dibersihkan. (c) Operasi aman diulang (idempoten) |

### FR-15 — Melihat profil

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain terdaftar |
| Deskripsi | Sistem menampilkan XP, tingkatan sekarang, dan jumlah level selesai |
| Masukan | Membuka `/profil` |
| Aturan | Pemain tamu yang membuka `/profil` melihat ajakan masuk |

### FR-16 — Keluar (logout)

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain terdaftar |
| Deskripsi | Sistem mengakhiri sesi |
| Aturan | Setelah keluar, halaman menampilkan keadaan pemain tamu |

### FR-17 — Melanjutkan di perangkat lain

| | |
|---|---|
| Prioritas | W |
| Aktor | Pemain terdaftar |
| Deskripsi | Progres yang sama tampil di perangkat berbeda setelah login |
| Aturan | Sumber kebenaran adalah database bila pemain login |

### FR-18 — Layar materi selesai dan tingkatan selesai

| | |
|---|---|
| Prioritas | W |
| Aktor | Sistem |
| Deskripsi | Saat semua level satu materi selesai, atau seluruh materi satu tingkatan selesai, sistem menampilkan layar perayaan |
| Aturan | Materi selesai → menuju peta materi berikutnya. Tingkatan selesai → membuka tingkatan berikutnya |

### FR-19 — Menolak akses level terkunci

| | |
|---|---|
| Prioritas | W |
| Aktor | Sistem |
| Deskripsi | Sistem menolak menampilkan level yang belum terbuka, termasuk bila URL dibuka langsung |
| Aturan | Pemeriksaan dilakukan **di server** sebelum halaman dirender |

### FR-20 — Menambah level lewat seed

| | |
|---|---|
| Prioritas | W |
| Aktor | Pengembang |
| Deskripsi | Pengembang menambah level dengan mengubah file di `content/` lalu menjalankan seed |
| Aturan | Seed idempoten: menjalankan ulang tidak menggandakan level. Setiap level baru wajib lulus 6 pagar kualitas sebelum masuk |

### FR-21 — Menampilkan maskot interaktif

| | |
|---|---|
| Prioritas | S |
| Aktor | Pemain tamu, terdaftar |
| Deskripsi | Maskot tampil di setiap layar dan bereaksi saat diklik, saat level lulus, saat gagal |
| Aturan | Tidak menghalangi tombol utama; tidak ada animasi lebih dari 1 detik |

### FR-22 — Bahasa Indonesia di seluruh antarmuka

| | |
|---|---|
| Prioritas | W |
| Aktor | Sistem |
| Aturan | Semua label, pesan, dan petunjuk berbahasa Indonesia. Istilah kode (`let`, `return`, `console.log`) tetap bahasa Inggris |

### FR-23 — HTML dan CSS (menyusul)

| | |
|---|---|
| Prioritas | B |
| Deskripsi | Menambah dua bahasa lain dengan pemeriksa berbasis DOM dan gaya terhitung |
| Aturan | **Tidak** di MVP. Struktur pemeriksa sudah menyediakan `tipe: 'dom'` agar mudah ditambah |

---

## 5. Kebutuhan Non-Fungsional (NFR)

### 5.1 Kecepatan respons — angka wajib

| Kode | Kebutuhan | Batas | Cara mencapainya |
|---|---|---|---|
| NFR-01 | Respons klik tombol | **< 100 ms** | Tidak ada permintaan jaringan di jalur klik |
| NFR-02 | Pindah ke peta materi/level | **< 300 ms** | Halaman di-cache `revalidate = 3600` |
| NFR-03 | JALANKAN | **< 200 ms** | Iframe dipakai ulang, bukan dibuat ulang |
| NFR-04 | PERIKSA | **< 50 ms** | Perbandingan nilai di browser |
| NFR-05 | Muat pertama | **< 2 detik** | Bundel kecil; font pixel di-subset |
| NFR-06 | LANJUT aktif setelah lulus | **< 100 ms** | Penyimpanan server berjalan di latar |

Bila salah satu angka tidak tercapai, itu **cacat**, bukan hal yang diterima.

### 5.2 Keamanan

| Kode | Kebutuhan | Bukti |
|---|---|---|
| NFR-07 | Kode pemain tidak bisa membaca cookie sesi | Iframe tanpa `allow-same-origin`; tes serangan `document.cookie` |
| NFR-08 | Kode pemain tidak bisa mengirim data keluar | CSP `connect-src 'none'`; tes `fetch("https://luar.com")` |
| NFR-09 | Kode pemain tidak bisa menyentuh halaman induk | Tes `parent.document` |
| NFR-10 | Kode yang tidak pernah berhenti tidak membekukan aplikasi | Worker + batas 3 detik; tes `while(true){}` |
| NFR-11 | Server tidak pernah menjalankan kode pemain | Tidak ada `eval`/`new Function` di kode server |
| NFR-12 | Rahasia tidak bocor ke klien | `AUTH_SECRET` hanya di server; tidak ada di bundel klien |
| NFR-13 | Level terkunci tidak bisa dibuka lewat URL | Pemeriksaan di server (FR-19) |
| NFR-14 | Semua koneksi HTTPS | Vercel menyediakan TLS otomatis |

### 5.3 Keandalan

| Kode | Kebutuhan |
|---|---|
| NFR-15 | Menyimpan progres aman diulang tanpa menggandakan data (idempoten) |
| NFR-16 | Bila penyimpanan server gagal, pemain tidak kehilangan progres — nilai tetap di perangkat dan dicoba ulang |
| NFR-17 | Seed aman dijalankan berulang tanpa menggandakan level |

### 5.4 Pemeliharaan & kualitas

| Kode | Kebutuhan |
|---|---|
| NFR-18 | Setiap level wajib lulus 6 pagar kualitas: solusi acuan lulus, 3 jawaban salah gagal, skor naik monoton, petunjuk tepat 3, MID tidak mengulang materi PEMULA, level ujian tanpa petunjuk |
| NFR-19 | Seluruh kode TypeScript lolos `tsc --noEmit` |
| NFR-20 | Semua tes otomatis lulus sebelum deploy |
| NFR-21 | Nama tabel database huruf kecil jamak |

### 5.5 Batasan platform

| Kode | Kebutuhan |
|---|---|
| NFR-22 | Berjalan di Vercel Hobby: body maksimum 4,5 MB, timeout bawaan 10 detik |
| NFR-23 | Budget $0 — tidak ada layanan berbayar |
| NFR-24 | Hanya berjalan di peramban modern yang mendukung `<iframe sandbox>`, Web Worker, dan `postMessage` (Chrome, Edge, Firefox, Safari versi terkini) |

### 5.6 Daya pakai & tampilan

Acuan mengikat: **`docs/sistem-desain-ui.md`** (sistem desain Neo-Pixel, dari
`prd_panduan_sistem_desain_ui_pixel_art_tailwind_css.html`).

| Kode | Kebutuhan |
|---|---|
| NFR-25 | Seluruh layar mengikuti proporsi **70% UI modern : 30% titik pixel** — paragraf & tombol memakai `font-sans` + sudut membulat; judul, logo, maskot, ikon memakai pixel |
| NFR-25a | Palet terang wajib: canvas `#F8F8FA` + grid 20px, brand `#EC268F`, ink `#141115`. Palet gelap dilarang |
| NFR-25b | `font-pixel` dilarang untuk paragraf lebih dari 15 kata, teks form, atau teks legal |
| NFR-25c | Semua SVG pixel memakai `[shape-rendering:crispEdges]` dan hanya elemen `<rect>`; gambar raster memakai `[image-rendering:pixelated]` |
| NFR-25d | Semua bayangan kartu wajib keras (`shadow-pixel-ink` / `shadow-pixel-sm`); bayangan buram dilarang |
| NFR-26 | Setiap tombol memberi umpan balik visual < 100 ms |
| NFR-27 | Setiap layar punya jalan kembali yang jelas |
| NFR-28 | Pesan gagal selalu spesifik (lihat FR-09) |
| NFR-29 | Animasi memakai `steps(...)`; pemandangan pixel wajib `pointer-events-none` |
| NFR-30 | Parallax wajib `Math.round()` pada setiap nilai translasi (anti-blur sub-pixel), bleed `w-[108%] -ml-[4%]`, dan mati saat `prefers-reduced-motion` |

---

## 6. Use Case Diagram

### 6.1 Diagram

```mermaid
graph LR
    Tamu([Pemain Tamu])
    Terdaftar([Pemain Terdaftar])
    Google([Google])
    Pengembang([Pengembang])

    subgraph JSDojo
        UC01((UC-01<br/>Buka aplikasi))
        UC02((UC-02<br/>Lihat tingkatan))
        UC03((UC-03<br/>Lihat materi))
        UC04((UC-04<br/>Lihat peta level))
        UC05((UC-05<br/>Buka level))
        UC06((UC-06<br/>Tulis kode))
        UC07((UC-07<br/>Jalankan kode))
        UC08((UC-08<br/>Periksa jawaban))
        UC09((UC-09<br/>Minta petunjuk))
        UC10((UC-10<br/>Lanjut level berikut))
        UC11((UC-11<br/>Masuk dengan Google))
        UC12((UC-12<br/>Gabung progres ke akun))
        UC13((UC-13<br/>Lihat profil))
        UC14((UC-14<br/>Keluar))
        UC15((UC-15<br/>Lihat perayaan materi))
        UC16((UC-16<br/>Tambah level lewat seed))
    end

    Tamu --> UC01
    Tamu --> UC02
    Tamu --> UC03
    Tamu --> UC04
    Tamu --> UC05
    Tamu --> UC06
    Tamu --> UC07
    Tamu --> UC08
    Tamu --> UC09
    Tamu --> UC10
    Tamu --> UC11

    Terdaftar --> UC02
    Terdaftar --> UC03
    Terdaftar --> UC04
    Terdaftar --> UC05
    Terdaftar --> UC06
    Terdaftar --> UC07
    Terdaftar --> UC08
    Terdaftar --> UC09
    Terdaftar --> UC10
    Terdaftar --> UC13
    Terdaftar --> UC14
    Terdaftar --> UC15

    UC11 --> Google
    UC11 -.->|include| UC12
    UC08 -.->|extend| UC09
    UC10 -.->|extend| UC15
    Pengembang --> UC16

    UC07 -.->|include| UC07A((Jalan di sandbox))
    UC08 -.->|include| UC08A((Nilai di browser))
```

### 6.2 Keterangan relasi

| Relasi | Arti |
|---|---|
| `UC-11 --> UC-12` (include) | Setiap kali pemain tamu berhasil login, sistem **selalu** menggabungkan progres browser ke akun |
| `UC-08 extend UC-09` | Petunjuk bisa diminta saat pemain gagal |
| `UC-10 extend UC-15` | Bila level terakhir materi selesai, layar perayaan muncul |
| `UC-07 include Sandbox` | Menjalankan kode selalu lewat sandbox |
| `UC-08 include Nilai di browser` | Memeriksa selalu tanpa server |

### 6.3 Daftar use case

| Kode | Nama | Aktor | FR |
|---|---|---|---|
| UC-01 | Buka aplikasi | Tamu | FR-01 |
| UC-02 | Lihat tingkatan | Tamu, Terdaftar | FR-02 |
| UC-03 | Lihat materi | Tamu, Terdaftar | FR-03 |
| UC-04 | Lihat peta level | Tamu, Terdaftar | FR-04 |
| UC-05 | Buka level | Tamu, Terdaftar | FR-05, FR-19 |
| UC-06 | Tulis kode | Tamu, Terdaftar | FR-06 |
| UC-07 | Jalankan kode | Tamu, Terdaftar | FR-07 |
| UC-08 | Periksa jawaban | Tamu, Terdaftar | FR-08, FR-09, FR-11 |
| UC-09 | Minta petunjuk | Tamu, Terdaftar | FR-10 |
| UC-10 | Lanjut level berikut | Tamu, Terdaftar | FR-12 |
| UC-11 | Masuk dengan Google | Tamu, Google | FR-13 |
| UC-12 | Gabung progres ke akun | Sistem | FR-14 |
| UC-13 | Lihat profil | Terdaftar | FR-15 |
| UC-14 | Keluar | Terdaftar | FR-16 |
| UC-15 | Lihat perayaan materi | Terdaftar | FR-18 |
| UC-16 | Tambah level lewat seed | Pengembang | FR-20 |

---

## 7. Activity Diagram

### 7.1 Alur utama: memainkan satu level

```mermaid
flowchart TD
    A([Mulai]) --> B[Buka /tingkat]
    B --> C[Pilih tingkatan]
    C --> D[Pilih materi]
    D --> E[Pilih level dari peta]
    E --> F{Level terbuka<br/>bagi pemain ini?}
    F -->|Tidak| G[Tampilkan<br/>'Level masih terkunci']
    G --> E
    F -->|Ya| H[Tampilkan soal +<br/>kode awal + editor]
    H --> I[Pemain menulis kode]
    I --> J{Kode valid<br/>secara sintaks?}
    J -->|Tidak| K[Tampilkan pesan galat<br/>menyebut baris]
    K --> I
    J -->|Ya| L[Kirim kode ke sandbox<br/>lewat postMessage]
    L --> M[Batas waktu 3 detik]
    M --> N{Selesai dalam<br/>batas waktu?}
    N -->|Tidak| O[Hentikan kode<br/>'kode terlalu lama']
    O --> I
    N -->|Ya| P[Tampilkan hasil di<br/>panel HASILMU]
    P --> Q{Pemain tekan<br/>PERIKSA?}
    Q -->|Belum| I
    Q -->|Ya| R[Bandingkan hasil<br/>dengan pemeriksa]
    R --> S{Lulus?}
    S -->|Tidak| T[Tampilkan pesan spesifik:<br/>harapan vs sebenarnya]
    T --> U{Minta<br/>petunjuk?}
    U -->|Ya| V[Tampilkan petunjuk<br/>berikutnya]
    V --> I
    U -->|Tidak| I
    S -->|Ya| W[Tandai level selesai<br/>+ XP]
    W --> X{Sudah login?}
    X -->|Tidak| Y[Tulis ke localStorage]
    X -->|Ya| Z[Kirim simpanSelesai<br/>di latar belakang]
    Y --> AA[Tombol LANJUT aktif<br/>segera]
    Z --> AA
    AA --> AB{Level terakhir<br/>materi?}
    AB -->|Ya| AC[Layar MATERI SELESAI]
    AB -->|Tidak| AD[Buka level berikutnya]
    AC --> AE([Selesai])
    AD --> AE
```

### 7.2 Alur: login dan menggabungkan progres

```mermaid
flowchart TD
    A([Mulai]) --> B[Pemain menekan MASUK]
    B --> C[Dialihkan ke Google]
    C --> D{Email<br/>terverifikasi?}
    D -->|Tidak| E[Tolak: akun belum<br/>terverifikasi]
    E --> F([Gagal masuk])
    D -->|Ya| G[Server membuat<br/>sesi]
    G --> H[Klien membaca<br/>localStorage]
    H --> I{Ada progres<br/>browser?}
    I -->|Tidak| J[Selesai: sesi aktif]
    I -->|Ya| K[Kirim unggahProgres<br/>daftar level]
    K --> L[Server menggabungkan:<br/>tidak menghapus yang ada]
    L --> M[Klien menghapus<br/>localStorage]
    M --> J
    J --> N([Selesai])
```

### 7.3 Alur: pengembang menambah level

```mermaid
flowchart TD
    A([Mulai]) --> B[Tulis level di<br/>content/*.ts]
    B --> C{Jalankan pagar<br/>kualitas}
    C -->|Gagal tes 1:<br/>solusi acuan tidak lulus| D[Perbaiki pemeriksa]
    C -->|Gagal tes 2:<br/>jawaban salah ikut lulus| E[Perketat pemeriksa]
    C -->|Gagal tes 3:<br/>skor tidak naik| F[Ubah bentuk soal]
    C -->|Gagal tes 4/6:<br/>petunjuk salah| G[Perbaiki petunjuk]
    C -->|Gagal tes 5:<br/>MID mengulang PEMULA| H[Ganti soal]
    D --> B
    E --> B
    F --> B
    G --> B
    H --> B
    C -->|Semua lulus| I[Jalankan seed]
    I --> J[Periksa di aplikasi]
    J --> K([Selesai])
```

---

## 8. Sequence Diagram

### 8.1 SQ-01 — Membuka level

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant B as Peramban
    participant N as Next.js (server)
    participant D as Neon (PostgreSQL)
    participant C as Cache Vercel

    P->>B: Buka /level/abc
    B->>N: GET /level/abc
    N->>C: Ada di cache?
    alt Cache kosong
        N->>D: SELECT level + materi
        D-->>N: Data level
        N->>C: Simpan
    else Cache ada
        C-->>N: Data level
    end
    N->>D: SELECT progres pemain
    D-->>N: Daftar level selesai
    N->>N: Periksa akses (FR-19)
    alt Level terkunci
        N-->>B: Halaman "masih terkunci"
    else Level terbuka
        N-->>B: HTML + instruksi + kode awal
        B-->>P: Soal tampil (< 300 ms)
    end
```

### 8.2 SQ-02 — JALANKAN kode di sandbox

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant E as Editor (CodeMirror)
    participant J as jalankan.ts
    participant I as iframe sandbox
    participant W as Web Worker

    Note over I: Iframe sudah dibuat sekali<br/>saat halaman dimuat
    P->>E: Menulis kode
    P->>J: Tekan JALANKAN
    J->>I: Reset srcdoc (CSP connect-src 'none')
    I-->>J: load
    J->>W: Mulai timer 3 detik
    J->>I: postMessage(kode)
    I->>I: new Function(kode) + tangkap console.log
    alt Selesai dalam 3 detik
        I-->>J: postMessage(console, galat, dom)
        J->>W: Hentikan timer
        J-->>P: Hasil tampil (< 200 ms)
    else Lewat 3 detik
        W-->>J: waktuHabis
        J->>I: Reset paksa
        J-->>P: "Kodenya terlalu lama, cek perulangannya"
    end
    Note over J,I: Tidak ada permintaan jaringan<br/>ke server pada alur ini
```

### 8.3 SQ-03 — PERIKSA jawaban

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant L as Halaman level
    participant N as nilai.ts
    participant S as simpanSelesai<br/>(Server Action)
    participant D as Neon

    P->>L: Tekan PERIKSA
    L->>N: nilaiJawaban(level, hasil)
    N->>N: Bandingkan hasil dengan pemeriksa
    alt Lulus
        N-->>L: { lulus: true }
        L-->>P: LULUS + tombol LANJUT aktif (< 100 ms)
        L-)S: simpanSelesai(levelId) — di latar
        S->>D: UPSERT progres
        S->>D: Tambah XP (sekali saja)
        D-->>S: ok
        S-->>L: ok (tidak ditunggu)
    else Gagal
        N-->>L: { lulus: false, pesan }
        L-->>P: "Hasilmu 12000, seharusnya 15000"
    end
```

### 8.4 SQ-04 — Login Google dan gabung progres

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant B as Peramban
    participant N as Next.js
    participant A as Auth.js
    participant G as Google
    participant D as Neon

    P->>B: Tekan MASUK
    B->>A: signIn('google')
    A-->>B: Redirect ke Google
    B->>G: Halaman izin Google
    P->>G: Pilih akun
    G-->>B: Kode otorisasi
    B->>A: /api/auth/callback/google
    A->>G: Tukar kode dengan token
    G-->>A: Identitas + email_verified
    alt Email belum terverifikasi
        A-->>B: Tolak
    else Terverifikasi
        A->>D: UPSERT user + akun
        D-->>A: ok
        A-->>B: Cookie sesi
        B->>B: Baca localStorage
        B-)N: unggahProgres(levelIds)
        N->>D: createMany(skipDuplicates)
        D-->>N: ok
        N-->>B: { ok, jumlah }
        B->>B: Hapus localStorage
    end
```

### 8.5 SQ-05 — Melihat peta materi (dengan cache)

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant B as Peramban
    participant C as Cache Vercel
    participant N as Next.js
    participant D as Neon

    P->>B: Buka /materi/P1
    B->>C: GET /materi/P1
    alt Cache valid (revalidate 3600)
        C-->>B: HTML tersimpan
        B-->>P: Peta level (< 300 ms)
        B->>N: Ambil progres pemain (klien)
        N->>D: SELECT progres
        D-->>N: Daftar selesai
        N-->>B: Keadaan terkunci/terbuka
    else Cache kedaluwarsa
        C->>N: Minta render
        N->>D: SELECT materi + level
        D-->>N: Data
        N-->>C: HTML + simpan
        C-->>B: HTML
        B-->>P: Peta level
    end
```

### 8.6 SQ-06 — Menolak level terkunci lewat URL

```mermaid
sequenceDiagram
    autonumber
    participant P as Pemain
    participant B as Peramban
    participant N as Next.js
    participant D as Neon

    P->>B: Buka /level/level-terakhir langsung
    B->>N: GET /level/level-terakhir
    N->>D: SELECT progres pemain
    D-->>N: Hanya level 1–3 selesai
    N->>N: akses.ts: level ini belum terbuka
    N-->>B: 200 + layar "Level ini masih terkunci"
    B-->>P: Tidak bisa bermain
    Note over N: Pemeriksaan di server,<br/>bukan hanya di klien
```

---

## 9. Class Diagram

### 9.1 Diagram kelas domain (data)

```mermaid
classDiagram
    class User {
        +String id
        +String email
        +String name
        +String image
        +Int tingkatan
        +Int xp
        +Progres[] progres
    }

    class Materi {
        +String id
        +Int tingkatan
        +Int urutan
        +String kode
        +String nama
        +String tujuan
        +Level[] levels
        +jumlahLevel() Int
        +isUjian() Boolean
    }

    class Level {
        +String id
        +String materiId
        +Int nomor
        +String judul
        +String instruksi
        +String kodeAwal
        +String solusiAcuan
        +Json pemeriksa
        +Json skor
        +String[] petunjuk
        +Int xp
        +isUjian() Boolean
        +totalSkor() Int
    }

    class Progres {
        +String id
        +String userId
        +String levelId
        +DateTime selesaiPada
    }

    class MateriKonten {
        <<interface>>
        +String kode
        +Int tingkatan
        +Int urutan
        +String nama
        +String tujuan
        +LevelKonten[] level
    }

    class LevelKonten {
        <<interface>>
        +Int nomor
        +String judul
        +String instruksi
        +String kodeAwal
        +String solusiAcuan
        +Pemeriksa pemeriksa
        +Skor skor
        +String[3] petunjuk
        +String[] salahUmum
    }

    class Pemeriksa {
        <<union>>
        +String tipe
    }

    class Skor {
        +Int langkah
        +Int bantuan
        +Int konsep
        +Int kebebasan
    }

    User "1" --> "0..*" Progres : memiliki
    Progres "0..*" --> "1" Level : menandai selesai
    Materi "1" --> "1..*" Level : berisi
    MateriKonten "1" ..> "1..*" LevelKonten : ditulis sebagai
    LevelKonten "1" *-- "1" Pemeriksa : punya
    LevelKonten "1" *-- "1" Skor : punya
    LevelKonten ..> Level : di-seed menjadi
    MateriKonten ..> Materi : di-seed menjadi
```

### 9.2 Diagram kelas perilaku (mesin penilaian & sandbox)

```mermaid
classDiagram
    class Sandbox {
        -HTMLIFrameElement iframe
        -Number batasMs
        +siapkan(wadah HTMLElement) void
        +jalankan(kode String) Promise~HasilJalan~
        +lepas() void
    }

    class JalankanKode {
        <<module>>
        +siapkanSandbox(wadah HTMLElement) void
        +jalankanKode(kode String, opsi Opsi) Promise~HasilJalan~
        +lepasSandbox() void
    }

    class HasilJalan {
        +String[] console
        +String dom
        +String galat
        +Boolean waktuHabis
    }

    class Penilai {
        <<module>>
        +nilaiJawaban(level LevelKonten, hasil HasilJalan) HasilPenilaian
        +pesanGagal(level LevelKonten, hasil HasilJalan) String
    }

    class HasilPenilaian {
        +Boolean lulus
        +String pesan
    }

    class PemeriksaConsole {
        +String[] urutan
        +periksa(hasil HasilJalan) Boolean
    }
    class PemeriksaNilai {
        +String nama
        +harapan
        +periksa(hasil HasilJalan) Boolean
    }
    class PemeriksaDom {
        +String selektor
        +Record harapan
        +periksa(hasil HasilJalan) Boolean
    }

    class Akses {
        <<module>>
        +levelTerbuka(selesai Set, levels LevelKonten) Int
        +materiTerbuka(selesai Set, materi Materi) Boolean
        +tingkatanTerbuka(selesai Set, tingkatan Int) Boolean
    }

    class ProgresBrowser {
        <<module>>
        +simpanLokal(levelId String) void
        +bacaLokal() String[]
        +hapusLokal() void
    }

    JalankanKode --> Sandbox : memakai
    JalankanKode --> HasilJalan : menghasilkan
    Sandbox --> HasilJalan : menghasilkan
    Penilai --> HasilJalan : membaca
    Penilai --> HasilPenilaian : menghasilkan
    Penilai --> Pemeriksa : memakai
    Pemeriksa <|-- PemeriksaConsole
    Pemeriksa <|-- PemeriksaNilai
    Pemeriksa <|-- PemeriksaDom
    Akses --> ProgresBrowser : membaca progres
```

### 9.3 Tanggung jawab tiap kelas

| Kelas | Tanggung jawab | Tidak boleh |
|---|---|---|
| `User` | Identitas + XP + tingkatan | Menyimpan daftar level selesai (itu tugas `Progres`) |
| `Materi` | Topik, urutan, tingkatan | Menyimpan konten level |
| `Level` | Satu tantangan + pemeriksa + skor | Menjalankan kode |
| `Progres` | Satu baris = satu level selesai oleh satu user | Menyimpan XP (XP di `User`) |
| `Sandbox` | Mengelola satu iframe yang dipakai ulang | Menilai jawaban |
| `JalankanKode` | Antarmuka ke `Sandbox`, batas waktu | Tahu apa pun tentang level |
| `Penilai` | Membandingkan hasil dengan pemeriksa | Menjalankan kode |
| `Akses` | Menentukan level/materi/tingkatan terbuka | Menulis progres |
| `ProgresBrowser` | Baca/tulis `localStorage` | Menentukan aturan akses |

**Aturan penting:** `Penilai` **tidak** tahu cara menjalankan kode, dan `JalankanKode`
**tidak** tahu apa arti lulus. Pemisahan ini yang membuat keduanya bisa diuji sendiri.

---

## 10. Entity Relationship Diagram (ERD)

### 10.1 Diagram

```mermaid
erDiagram
    USERS ||--o{ PROGRES : "memiliki"
    MATERI ||--o{ LEVELS : "berisi"
    LEVELS ||--o{ PROGRES : "diselesaikan lewat"

    USERS {
        string id PK "cuid()"
        string email UK "unik"
        string name "boleh null"
        string image "boleh null"
        int tingkatan "1=PEMULA, 2=MID, default 1"
        int xp "default 0"
    }

    MATERI {
        string id PK "cuid()"
        int tingkatan "1 atau 2"
        int urutan "1..8"
        string kode UK "'P1', 'M3'"
        string nama
        string tujuan
    }

    LEVELS {
        string id PK "cuid()"
        string materiId FK "ke MATERI.id"
        int nomor "1..25 atau 1..35"
        string judul
        string instruksi
        string kodeAwal
        string solusiAcuan "wajib, untuk tes"
        json pemeriksa "data, bukan kode"
        json skor "4 sumbu"
        string_array petunjuk "tepat 3"
        int xp "default 10"
    }

    PROGRES {
        string id PK "cuid()"
        string userId FK "ke USERS.id, cascade"
        string levelId FK "ke LEVELS.id"
        datetime selesaiPada "default now()"
    }
```

### 10.2 Kardinalitas dan aturan integritas

| Relasi | Kardinalitas | Aturan |
|---|---|---|
| `USERS` → `PROGRES` | 1 : 0..* | Hapus user → hapus progresnya (`onDelete: Cascade`) |
| `MATERI` → `LEVELS` | 1 : 1..* | Materi wajib punya minimal 1 level |
| `LEVELS` → `PROGRES` | 1 : 0..* | Hapus level → tolak bila sudah ada progres |
| `USERS` × `LEVELS` | **unik** | Satu user hanya bisa menyelesaikan satu level sekali |

### 10.3 Kunci unik (mencegah data ganda)

| Tabel | Kunci unik | Mencegah |
|---|---|---|
| `USERS` | `email` | Dua akun dengan email sama |
| `MATERI` | `kode` | Dua materi `P1` |
| `LEVELS` | `(materiId, nomor)` | Dua level nomor 3 di materi yang sama |
| `PROGRES` | `(userId, levelId)` | XP bertambah dua kali untuk level yang sama |

### 10.4 Nama tabel fisik

Prisma memakai nama model, database memakai **huruf kecil jamak**:

| Model Prisma | Tabel fisik |
|---|---|
| `User` | `users` |
| `Materi` | `materi` |
| `Level` | `levels` |
| `Progres` | `progres` |

Ditegakkan lewat `@@map("...")` pada tiap model. Kesalahan klasik: memeriksa tabel
`"User"` lalu menyimpulkan database kosong padahal isinya ada di `users`.

### 10.5 Catatan: tabel Auth.js

Auth.js v5 dengan adapter Prisma memerlukan tabel tambahan: `accounts`,
`sessions`, `verification_tokens`. Karena sesi memakai strategi `jwt`, tabel
`sessions` tidak dipakai tapi tetap dibuat oleh adapter. Tabel ini **tidak**
dirancang manual — dibuat dari skema bawaan Auth.js.

### 10.6 Perkiraan ukuran

| Tabel | Baris | Ukuran baris | Total |
|---|---|---|---|
| `users` | ratusan | ~200 B | < 100 KB |
| `materi` | 16 | ~200 B | ~3 KB |
| `levels` | 425 | ~2 KB | ~850 KB |
| `progres` | user × level selesai | ~100 B | < 50 MB |

Total jauh di bawah batas Neon free (0,5 GB).

---

## 11. Matriks Keterlacakan

| FR | Use Case | Activity | Sequence | NFR terkait |
|---|---|---|---|---|
| FR-01 | UC-01 | §7.1 awal | — | NFR-05, NFR-25 |
| FR-02 | UC-02 | §7.1 | — | NFR-02 |
| FR-03 | UC-03 | §7.1 | SQ-05 | NFR-02 |
| FR-04 | UC-04 | §7.1 | SQ-05 | NFR-02 |
| FR-05 | UC-05 | §7.1 | SQ-01 | NFR-02 |
| FR-06 | UC-06 | §7.1 | SQ-02 | NFR-01 |
| FR-07 | UC-07 | §7.1 | SQ-02 | NFR-03, NFR-07–10 |
| FR-08 | UC-08 | §7.1 | SQ-03 | NFR-04, NFR-11 |
| FR-09 | UC-08 | §7.1 | SQ-03 | NFR-28 |
| FR-10 | UC-09 | §7.1 | — | — |
| FR-11 | UC-08, UC-10 | §7.1 | SQ-03 | NFR-06, NFR-15, NFR-16 |
| FR-12 | UC-10 | §7.1 | — | NFR-01 |
| FR-13 | UC-11 | §7.2 | SQ-04 | NFR-12, NFR-14 |
| FR-14 | UC-12 | §7.2 | SQ-04 | NFR-15 |
| FR-15 | UC-13 | — | — | — |
| FR-16 | UC-14 | — | — | — |
| FR-17 | UC-13 | — | SQ-04 | NFR-15 |
| FR-18 | UC-15 | §7.1 akhir | — | NFR-25 |
| FR-19 | UC-05 | §7.1 | SQ-06 | NFR-13 |
| FR-20 | UC-16 | §7.3 | — | NFR-17, NFR-18 |
| FR-21 | — | — | — | NFR-25, NFR-26 |
| FR-22 | semua | — | — | — |
| FR-23 | — | — | — | — (di luar MVP) |

---

## 12. Batasan & Asumsi

### 12.1 Batasan

1. **Budget $0.** Hanya Vercel Hobby, Neon free, Google OAuth gratis.
2. **Vercel Hobby:** body maksimum 4,5 MB; timeout bawaan 10 detik.
3. **Penilaian harus di browser.** Tidak ada layanan penjalan kode berbayar.
4. **Sandbox satu dokumen.** `import`/`export` tidak bisa dijalankan — karena itu
   modul dikeluarkan dari kurikulum.
5. **Hanya Google OAuth.** Tidak ada pendaftaran email/sandi.

### 12.2 Asumsi

1. Pemain memakai peramban modern yang mendukung `<iframe sandbox>`, Web Worker,
   `postMessage`, dan `localStorage`.
2. Pemain punya koneksi internet saat membuka level pertama kali; setelah dimuat,
   menulis dan menjalankan kode tidak butuh jaringan.
3. Pemilik proyek menulis konten level sendiri lewat file `content/`.
4. Google OAuth tetap gratis untuk jumlah pemain ini.
5. Neon free tier (0,5 GB) cukup: 425 level × ~2 KB ≈ 1 MB teks, ditambah progres.

### 12.3 Ketergantungan luar

| Ketergantungan | Risiko bila berubah |
|---|---|
| Vercel Hobby | Batas gratis berubah → mungkin perlu pindah host |
| Neon free | Batas 0,5 GB → perlu arsip bila konten membesar |
| Google OAuth | Kebijakan berubah → login perlu disesuaikan |
| Next.js / Auth.js v5 beta | API berubah antar versi → versi dikunci |

### 12.4 Pertanyaan terbuka

| # | Pertanyaan | Dampak |
|---|---|---|
| 1 | Nama maskot | Kosmetik |
| 2 | Apakah `class` benar-benar keluar dari cakupan? | Bila masuk, perlu 1 materi (25 level) |

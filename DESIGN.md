# DESIGN.md — JSDojo

Kontrak visual untuk seluruh halaman. Kalau sebuah halaman menyimpang dari
berkas ini, halaman itu yang salah, bukan berkas ini.

Acuan bentuk: sistem `pixel-art-parallax` (16-bit, parallax, bevel).
Yang **tidak** disalin darinya: palet biome. Alasannya ada di bagian 3.

---

## 1. Identitas

JSDojo adalah tempat latihan kode JavaScript dalam potongan kecil: satu level
beberapa menit, langsung dijalankan di peramban. Suasananya bukan ruang kelas,
juga bukan terminal hacker. Suasananya **game 8-bit yang dipakai untuk belajar**:
dunia pixel yang bergerak pelan di latar, sementara teks dan tombol tegas.

Yang membuat halaman ini dikenali JSDojo, bukan produk lain:

1. **Pemandangan pixel berlapis** (langit, gunung, sungai, makhluk) sebagai
   latar hero, dengan parallax kursor, gulir, dan kemiringan.
2. **Naga Jojo** sebagai maskot 360 derajat, satu-satunya gambar besar di beranda.
3. **Bentuk 16-bit**: border 3px, bevel dalam, bayangan keras tanpa blur,
   dan tombol yang turun 4px saat ditekan.

## 2. Dial

```
ENERGY 2 / RHYTHM 2 / MOTION 2
```

- **ENERGY 2** — ramah dan tegas, bukan arogan. Judul besar, tetapi kalimatnya
  pendek dan tidak berteriak.
- **RHYTHM 2** — sebagian besar seragam (grid 8px, kartu sejajar), dengan satu
  atau dua bagian yang sengaja berbeda bentuk (plakat lebar, pita warna).
- **MOTION 2** — gerak hanya untuk memberi tahu ada perubahan: parallax latar,
  tombol yang turun saat ditekan, umpan balik saat diperiksa. Tidak ada animasi
  berulang yang tidak bisa dihentikan.

## 3. Palet

Palet berasal dari token yang sudah ada di `src/app/globals.css`, **bukan** dari
palet biome template. Sebabnya teknis dan mengikat: aplikasi punya mode malam
yang bekerja dengan menimpa nilai token. Hex mati dari template akan tetap
terang di tengah halaman gelap.

| Peran | Token | Siang | Malam |
|---|---|---|---|
| Kanvas | `--color-canvas` | `#f8f8fa` | `#17131d` |
| Tinta utama | `--color-ink-primary` | `#141115` | `#f3eff5` |
| Tinta kedua | `--color-ink-secondary` | `#5a5560` | `#c4bacd` |
| Aksen tunggal | `--color-brand` | `#ec268f` | sama |
| Bayangan | `--color-bayangan` | `#141115` | `#f3eff5` |
| Garis tepi huruf | `--color-outline-teks` | `#140c1c` | `#140c1c` |
| Teks di atas brand | `--color-di-atas-brand` | `#141115` | `#141115` |
| Teks di atas langit senja | `--color-di-atas-senja` | `#fff3e8` | `#fff3e8` |
| Subjudul di atas senja | `--color-di-atas-senja-lembut` | `#f0cfd8` | `#f0cfd8` |

Aturan pakai:

- **Satu aksen saja**: pink. Tombol utama, badge aktif, isi meteran. Tidak
  dipakai untuk garis dekoratif, ikon hiasan, atau latar section penuh.
- **Garis tepi huruf selalu gelap** di kedua mode. Ia menambah kontras terhadap
  latar, jadi tidak boleh ikut berubah bersama warna teks.
- **Teks di atas bidang pink selalu gelap** (`--color-di-atas-brand`), karena
  pink tidak berubah di mode malam sementara `--color-ink-primary` berubah.
  Angka yang diukur ada di bawah tabel ini.
- **Langit hero mode siang adalah senja.** Keputusan pemilik: latar siang
  terlalu terang. Nilai `--pemandangan-*` mode siang kini ungu tua → plum →
  jingga bara, dan gunung/tanah/air/awan/pohon ikut diturunkan supaya tidak ada
  bidang yang tetap menyala. Kanvas halaman di luar hero tetap terang.
- **Teks di atas senja memakai `--color-di-atas-senja`** (judul, wordmark,
  menu desktop) dan `-lembut` (subjudul). Keduanya tetap terang di kedua mode,
  sama seperti `di-atas-brand`, karena langit hero gelap di kedua mode. Tinta
  gelap di atas plum senja hanya 1,70:1.
- **Bayangan mengikuti `--color-bayangan`**, yang memang terang di mode malam.
  Jangan menulis hex bayangan langsung di kelas.

Kontras yang sudah diukur (WCAG AA teks kecil = 4,5:1):

| Pasangan | Rasio | Putusan |
|---|---|---|
| putih di atas `#ec268f` | 4,01:1 | gagal, jangan dipakai |
| putih 80% di atas `#ec268f` | 3,00:1 | gagal, jangan dipakai |
| tinta malam di atas `#ec268f` | 3,53:1 | gagal, jangan dipakai |
| `#141115` di atas `#ec268f` | 4,68:1 | lulus, dipakai |
| `#141115` di atas `#d41c7d` | 3,80:1 | gagal, jadi hover tidak menggelapkan latar |
| `#fff3e8` di atas `#5c2a52` (plum senja) | 10,08:1 | lulus, judul hero |
| `#f0cfd8` di atas `#5c2a52` | 7,66:1 | lulus, subjudul hero |
| `#141115` di atas `#5c2a52` | 1,70:1 | gagal, sebab teks hero tidak lagi gelap |

Konsekuensinya: varian tombol di atas pink tidak memakai `hover:bg-brand-hover`
(umpan baliknya lewat kecerahan), dan label di zona pink tidak memakai
`text-white` dengan opasitas apa pun.

## 4. Tipografi

| Peran | Kelas | Alasan |
|---|---|---|
| Judul layar | `font-pixel` (Pixelify Sans) | Satu-satunya tempat bentuk huruf pixel dipakai besar. |
| Label pendek, badge, meteran | `font-badge` (Silkscreen) | Terbaca pada 10–11px, terasa seperti HUD game. |
| Paragraf, instruksi, tombol | `font-sans` (Plus Jakarta Sans) | Pixel font untuk kalimat panjang melelahkan. Ini aturan, bukan selera. |

Aturan:

- Judul di atas pemandangan **wajib** memakai `.px-text-outline` (garis tepi
  gelap). Latar bergerak, jadi kontras tidak boleh bergantung pada satu posisi.
- Paragraf minimal 14px, tinggi baris 1,6.
- Angka yang dibandingkan (skor, XP, jumlah level) memakai `tabular-nums`.

## 5. Bentuk

| Elemen | Kelas | Ciri |
|---|---|---|
| Kartu, plakat, dialog | `.px-frame` | Border 3px, kilau dalam atas-kiri, shade dalam bawah-kanan, bayangan luar keras 6px. |
| Permukaan gelap | `.px-frame-dark` | Sama, kilau lebih tipis. |
| Trek progres, blok kode | `.px-well` | Cekung ke dalam. |
| Tombol utama | `.px-btn-physics` | Turun 4px saat ditekan, bayangan bawah menyusut 5px ke 1px. |
| Plakat bertangga | `.px-notch` | Sudut dipotong 6px. Dipakai hemat. |
| Kartu lama | `.pixel-kartu` | Dipertahankan agar halaman yang belum digilir tidak berubah. |

Larangan yang berlaku di semua halaman:

- `rounded-full`, `rounded-lg`, `rounded-xl` untuk tombol, kartu, input, badge.
- Bayangan blur (`shadow-md` ke atas). Elevasi hanya lewat bayangan keras.
- Gradien sebagai latar section.

## 6. Jarak

Grid 8px. Skala yang dipakai: 4, 8, 12, 16, 24, 32, 48, 64.

Lebar konten maksimum: `max-w-5xl` untuk beranda dan peta, `max-w-[1500px]`
untuk dashboard profil. Konten tidak boleh menyentuh tepi layar: minimal 16px
padding di bawah 640px.

## 7. Gerak

- Hanya gerak yang memberi tahu sesuatu: parallax latar, tombol turun, umpan
  balik periksa jawaban.
- Durasi 80–120ms untuk umpan balik sentuh, memakai `steps()` untuk kesan pixel.
- `prefers-reduced-motion` mematikan gerak spasial, bukan warna.
- Pemandangan yang bergerak terus **wajib** punya tombol Jeda (WCAG 2.2.2).

## 8. Suara tulisan

- Kalimat pendek. Kata kerja di depan: "Tulis kodemu", "Tekan PERIKSA".
- Tanpa kata pemasaran: seamless, powerful, revolusioner, AI-powered.
- Tanpa em dash. Pakai koma, titik, atau tanda kurung.
- Angka hanya kalau benar: 200 level pemula dan 225 level menengah berasal dari
  isi materi yang benar-benar ada, bukan karangan.
- Bahasa Indonesia, sapaan "kamu", bukan "Anda".

## 9. Urutan penggiliran halaman

Satu halaman per perubahan, diverifikasi sebelum lanjut:

1. Beranda (`/`) — selesai, live (`acf8a2a`).
2. Tingkat (`/tingkat`, `/tingkat/[n]`) — selesai.
3. Peta materi (`/materi/[kode]`) — selesai.
4. Halaman level (`/level/[id]`) — selesai (menyentuh editor, adegan, dan CLS).
5. Profil (`/profil`) — selesai (tamu & dashboard; dashboard tak bisa ditangkap layar tanpa login).
6. Masuk (`/masuk`) — selesai. `/sandbox` adalah route API (tanpa UI).
7. Halaman 404 (`not-found.tsx`) — selesai.
8. Komponen bersama — selesai untuk **Navbar dan `Tombol`**.
   **Footer belum ada**: beranda berakhir di section `#cara-kerja`, tidak ada
   elemen `<footer>` di seluruh `src/`. Tidak dibuatkan, karena mengarang
   tautan dan isi footer lebih buruk daripada tidak punya footer.
9. Suasana senja — selesai. Langit dan seluruh isi pemandangan mode siang
   diturunkan; teks hero, wordmark, dan menu desktop berpindah ke token terang
   `di-atas-senja`.

Komponen bersama (Navbar, Footer, Tombol) diubah **setelah** halaman pertama
dan terakhirnya sudah setuju bentuknya, supaya satu perubahan tidak menggeser
semua halaman sekaligus.

### Catatan temuan selama penggiliran

- **Kelas `tinta` tidak punya token.** `globals.css` hanya mendefinisikan
  `--color-ink-*`. Akibatnya `text-tinta/70` dan `border-tinta` tidak
  menghasilkan apa pun: teks mewarisi warna induk, border memakai
  `currentColor`. Halaman terlihat "berfungsi", jadi cacat ini tidak terlihat
  sampai diperiksa. Saat satu halaman digilir, kelas itu diganti token nyata.
- **`not-found.tsx` dulu memakai `tinta` dan teks tanpa bidang.** Komponen ini
  ikut terkirim di payload setiap halaman, jadi penggantiannya ditunda sampai
  giliran 404 — dan sekarang sudah selesai: seluruh isi masuk satu
  `px-frame bg-canvas`, sehingga bintang/bulan tidak lagi menembus teks di mode
  malam.
- **Badge diperbaiki lebih awal** karena dipakai di `/tingkat`. Tiga nadanya
  sebelumnya gagal kontras (putih/pink 4,01:1, putih/tinta-malam 1,1:1,
  pink/pink-muda 3,43:1). Perubahannya hanya warna, bukan tata letak.
- **Varian `halus` pada `Tombol`** ikut diperbaiki (3,43:1 menjadi di atas
  15:1). Sama seperti Badge: hanya warna.
- **Angka tunggal jangan memakai Silkscreen.** Digambar pada 3x, angka `8`
  di Silkscreen 18px tampil sebagai gumpalan yang nyaris terbaca `¤`.
  Nilai besar memakai `font-pixel`, keterangan angka memakai `font-sans`.
- **Tombol "PROFIL & PROGRES" di peta materi menaut ke halaman itu sendiri.**
  `href={`/materi/${modul.kode}`}` membuat pemain yang menekan tombol profil
  tetap di tempat. Sekarang menunjuk `/profil`, dan ada tes yang mengunci
  tujuannya.
- **Putih di atas hijau `--color-sukses` hanya 3,15:1.** Kotak level yang
  selesai dulu memakainya. Sekarang tinta gelap tetap (5,69:1 siang,
  10,75:1 malam). Varian `sukses` pada `Tombol` masih memakai putih dan baru
  diperbaiki saat giliran halaman level, tempat ia dipakai.
- **Persentase kemajuan dulu `text-brand` di atas putih (4,01:1).** Diganti
  tinta; angka memakai `font-pixel`, bukan Silkscreen.
- **Kotak level adalah tombol fisik.** Sepuluh kotak dalam satu kisi memakai
  `px-btn-physics`; keadaan terkunci dibedakan lewat latar kanvas dan tinta
  sekunder, bukan opasitas — `opacity-80` menurunkan kontras di bawah ambang.
- **Kelas `kertas` juga token hantu.** `bg-kertas` tidak menghasilkan apa pun,
  jadi panel INSTRUKSI dan panel PETUNJUK di halaman level sebenarnya
  transparan — latar pemandangan menembus ke tengah teks. Diganti
  `bg-penjelasan` (token asli, ikut berubah di mode malam).
- **Halaman level memakai `tinta` 17 kali dan `bg-kertas` 2 kali.** Semuanya
  diganti token nyata; panel `border-[3px] border-tinta` menjadi `px-frame`
  (bevel + bayangan keras), `text-tinta` menjadi `text-ink-primary`, dan
  `tinta/…` yang memudar menjadi `text-ink-secondary`.
- **Varian `sukses` pada `Tombol` (dan `TautanTombol`) diperbaiki di sini** —
  tempat ia benar-benar dipakai. Putih di atas `--color-sukses` hanya 3,15:1;
  sekarang tinta gelap `text-di-atas-brand` (5,69:1), `hover:bg-sukses-tekan`
  diganti `hover:brightness-105` karena tinta di atas hijau tekan pun cuma
  3,74:1.
- **`text-brand` di atas latar berwarna gagal kontras.** Judul "Yang harus kamu
  lakukan" (di atas `bg-penjelasan`) dan label "Adegan" (di atas
  `bg-brand-soft`) memakai pink 4,0:1. Keduanya jadi `text-ink-primary`.
- **Tombol "Buka petunjuk"** memakai `text-brand` di atas `bg-penjelasan`
  (4,0:1); diganti `text-ink-primary` bergaris bawah.
- **Semua tautan halaman level memakai `fisika`.** Termasuk tombol
  "JALANKAN & PERIKSA" dan tombol lanjut antar-level.
- Terukur setelah perubahan (Chrome, 1440px & 390px): kontras terendah
  **7,23:1 siang / 9,46:1 malam**, luber horizontal **0 px** di kedua lebar.
- **`shadow-pixel` (tanpa akhiran) adalah kelas hantu.** Yang terdefinisi hanya
  `--shadow-pixel-ink` dan `--shadow-pixel-sm`. Kartu tamu di `/profil`
  menulis `shadow-pixel`, jadi ia tidak pernah punya bayangan. Kartu itu juga
  memakai `pixel-kartu`; diganti `px-frame` agar seragam dengan halaman lain.
- **Halaman profil memakai `tinta` di seluruh komponennya** (Avatar, Grafik,
  KartuStatistik, LevelPemain, ProgresTamu, TombolKeluar). Dampaknya paling
  terasa pada ANGKA: XP, level, dan label grafik semuanya tanpa warna.
  Semuanya diganti token nyata; trek progres jadi `px-well`, kartu angka dan
  kartu tamu jadi `px-frame`.
- **Tombol pink di `/profil` semula memakai varian `utama`** (putih di atas
  #EC268F = 4,01:1, gagal AA). Diganti `utama-gelap` (tinta gelap = 4,68:1)
  pada `TombolMasuk`, `TombolKeluar`, dan CTA dashboard. Varian `utama` tetap
  dibiarkan sampai giliran komponen bersama terakhir.
- Kontras `/profil` keadaan tamu (Chrome): terendah **4,68:1** (tombol pink),
  sisanya 6,82–18,74:1 siang dan 9,46–16,1:1 malam; luber **0 px** di 1440px
  dan 390px. Keadaan dashboard tidak bisa ditangkap layar tanpa login Google;
  komponennya diuji langsung (render) dan sumbernya dipindai tes.
- **`/masuk` mewarisi tiga cacat yang sama** dengan kartu tamu profil:
  `pixel-kartu`, `shadow-pixel` (hantu), dan `tinta` di seluruh panel. Ketiganya
  dibersihkan; panel jadi `px-frame`, teks jadi tinta nyata, tautan memakai
  `fisika`, dan tombol Google tetap `utama-gelap` (4,68:1).
- **`/sandbox` bukan halaman**, melainkan route API (`src/app/sandbox/route.ts`)
  untuk menjalankan kode di server. Tidak ada UI untuk digilir.
- Kontras `/masuk` (Chrome): terendah **4,68:1**, luber **0 px** di 1440px dan
  390px, siang maupun malam.
- **404 dulu menaruh teks langsung di atas pemandangan.** Kicker "Galat 404"
  memakai `text-brand` tanpa bidang dan paragrafnya memakai `border-tinta` yang
  tidak punya token; di mode malam bintang dan bulan menembus sela huruf.
  Seluruh isi sekarang masuk satu `px-frame bg-canvas`.
- **404 dulu membungkus `<Tombol>` di dalam `<Link>`** — `<button>` di dalam
  `<a>`, dua kontrol interaktif bersarang. Diganti `TautanTombol` (satu `<a>`
  bergaya tombol), dan tombol pink-nya memakai varian `utama` yang sekarang
  bertinta gelap (4,68:1).
- Kontras 404 (Chrome): terendah **4,68:1**, luber **0 px** di 1440px dan 390px,
  siang maupun malam; status HTTP tetap 404.
- **Varian `utama` adalah bom waktu kontras.** Ia bawaan `Tombol` (dipakai
  setiap tombol yang tidak menyebut `jenis`) dan memakai teks putih di atas
  pink = 4,01:1, gagal AA. Varian `utama-gelap` dibuat sebagai tambalan selama
  penggiliran halaman, lalu **dihapus** pada giliran komponen bersama: sekarang
  `utama` sendiri bertinta gelap (`text-di-atas-brand`, 4,68:1) dan tidak ada
  lagi dua nama untuk satu rupa.
- **Navbar tidak punya menu ponsel.** `hidden md:flex` membuat tautan section
  hilang total di bawah 768px tanpa pengganti. Sekarang ada tombol menu 44x44
  dengan `aria-expanded` + `aria-controls`, panel yang memakai atribut `hidden`,
  Escape menutup dan mengembalikan fokus, dan tautannya sama dengan menu
  desktop.
- **Navbar menautkan `#tentang`** yang tidak pernah ada di beranda. Tautan mati
  itu dibuang; menu berisi `#materi` dan `#cara-kerja` saja.
- **Tombol aksi Navbar ditulis tangan** (putih di atas pink plus panah "→"
  dekoratif). Sekarang memakai `TautanTombol` + gaya bersama, tanpa panah.
  Hover tautan juga tidak lagi mengubah warna jadi pink (3,77:1 di atas kanvas);
  ia memakai garis bawah, sehingga keadaannya tidak dibedakan warna saja.
- **Tombol tema mengambang menimpa navbar.** Karena tombol aksi kini 44px,
  navbar setinggi 78px, sedangkan tombol tema dipasang `top-[68px]`; ia
  menembus sudut bawah tombol Masuk. Digeser ke `top-[86px]`.
- **Panel menu ponsel tidak bisa menutupi tombol tema**, karena `layout.tsx`
  membungkus seluruh halaman dalam `div.relative.z-10` dan tombol tema
  mengambang di `z-40` sebagai saudaranya. Menaikkan `z-index` panel maupun
  `header` sudah dicoba dan terukur gagal. Solusinya: `<body>` ditandai
  `data-menu-ponsel="buka"`, dan `globals.css` menyembunyikan tombol tema
  selama menu terbuka.
- **Kursor tangan dipasang sekali di `globals.css`** untuk `button`,
  `[role="button"]`, dan `summary`; sebelumnya tombol aktif memakai kursor
  bawaan peramban.
- Kontras komponen bersama (Chrome): terendah **4,68:1** (semua tombol pink, di
  beranda, `/tingkat`, `/materi`, `/level`), luber **0 px** di 1440px dan
  390px; tombol menu terukur 44x44.
- **Latar siang terlalu terang** (keputusan pemilik, setelah komponen bersama).
  Langit hero diganti senja: `#2a1036 → #5c2a52 → #b85446`, dan token
  pemandangan (gunung, tanah, air, awan, pohon) ikut diturunkan. Teks hero
  berpindah dari `text-ink-primary` (1,70:1 di atas plum) ke
  `text-di-atas-senja` (10,08:1).
- **Bidang langit SVG hanya setinggi 200 dari kanvas 320.** Sisanya transparan
  dan selama ini tertutup kanvas terang; di senja celah itu terbaca sebagai
  pita putih di kiri-kanan bawah. Hero sekarang memakai `.px-hero-senja`
  (`background: var(--pemandangan-langit-bawah)`).
- Kontras senja (Chrome, nilai terhitung dari token): judul **10,08:1**,
  subjudul **7,66:1**, wordmark/menu **15,69:1**; luber **0 px** di 1440px dan
  390px, siang maupun malam. Mode malam tetap lebih gelap (`#0d0a15`) daripada
  senja (`#2a1036`).

## 10. Pagar yang tidak boleh dilanggar

- Mode malam harus tetap berfungsi di setiap halaman yang diubah.
- CLS halaman level dijaga di bawah 0,1 (terakhir 0,006–0,025).
- Solusi level tidak boleh ikut terkirim ke peramban.
- Tombol Jeda pemandangan tetap ada dan terjangkau keyboard.
- Setiap tautan navigasi menuju halaman yang benar-benar ada.
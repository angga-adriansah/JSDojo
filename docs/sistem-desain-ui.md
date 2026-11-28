# Sistem Desain UI — JSDojo

**Neo-Pixel Art (Modern Neo-Pixel SaaS)** — Tailwind CSS edition

| | |
|---|---|
| Versi | 1.0 |
| Status | **Mengikat** — menggantikan semua aturan UI sebelumnya |
| Sumber | `prd_panduan_sistem_desain_ui_pixel_art_tailwind_css.html` (root proyek) |
| Berlaku untuk | JSDojo **saja**. LaprakGen **tidak** memakai sistem ini |

> **Kenapa dokumen ini ada.** Desain v1–v4 menulis "semua layar pixel art", dan
> implementasi pertama memakai palet gelap, font pixel di seluruh teks, serta
> melarang sudut membulat. Itu **bertentangan** dengan sistem desain pemilik.
> Dokumen ini menggantikannya. Bila ada pertentangan antara dokumen ini dan
> `docs/desain-v4.md`, **dokumen ini menang** untuk urusan tampilan.

---

## 1. Aturan utama: proporsi 70/30

Kegagalan paling umum pada situs bertema pixel art adalah memaksa font bitmap
dan sudut tajam di seluruh elemen, sehingga mata lelah membaca. Karena itu:

| Porsi | Isi | Wajib memakai |
|---|---|---|
| **70% UI modern** | Navigasi, deskripsi, paragraf, form, kartu fitur, tabel | `font-sans` + sudut membulat (`rounded-[18px]`, `rounded-full`) |
| **30% titik pixel** | Judul H1, logo, maskot, ikon fitur, pembatas zona | font pixel + SVG `<rect>` |

**Ini bukan saran.** Setiap layar diperiksa terhadap aturan ini.

---

## 2. Design tokens (WAJIB — salin persis)

### 2.1 Warna

| Token | Hex | Kelas Tailwind | Dipakai untuk |
|---|---|---|---|
| Canvas | `#F8F8FA` | `bg-canvas` | Latar utama (dengan grid 20px) |
| Gridline | `#EAEAEF` | — | Warna garis grid |
| Brand | `#EC268F` | `bg-brand`, `text-brand`, `border-brand` | Tombol utama, border input, zona fitur |
| Brand hover | `#D41C7D` | `bg-brand-hover` | Keadaan hover tombol |
| Brand soft | `#FCE8F3` | `bg-brand-soft` | Latar badge, ikon |
| Surface card | `#FFF6FA` | `bg-surface-card` | Kartu di atas zona pink |
| Surface white | `#FFFFFF` | `bg-surface-white` | Kartu utama |
| Ink primary | `#141115` | `text-ink-primary` | Judul, teks utama, outline sprite |
| Ink secondary | `#5A5560` | `text-ink-secondary` | Subjudul, deskripsi |
| Ink muted | `#8C8594` | `text-ink-muted` | Teks bantuan |
| Subtle | `#E4DFEA` | `border-subtle` | Garis pemisah |

**Siang adalah bawaan; malam adalah PILIHAN pemain.** Palet di atas adalah palet siang. Sejak
permintaan pemilik *"buat toggle mode dark, jika dark maka akan menjadi malam"*, aplikasi punya
mode malam yang **bukan sekadar latar hitam** — ia mengubah adegan menjadi malam sungguhan.

Cara mewujudkannya, dan kenapa bukan `dark:`:

| Pendekatan | Kenapa dipilih / ditolak |
|---|---|
| **Token CSS + `[data-tema='malam']`** ✅ | Semua warna sudah berupa custom property. Mode malam hanya menimpa nilainya. Tidak ada satu pun kelas `dark:` yang perlu ditulis, dan satu elemen yang terlewat tidak mungkin jadi kotak putih menyala di halaman gelap. Pemandangan ikut berganti (matahari → bulan) tanpa file gambar kedua. |
| Kelas `dark:` di Tailwind | Ditolak. Ratusan elemen butuh kelas tambahan; satu yang terlewat = kotak putih menyala. |

Aturan yang mengikat:

- **Merek pink `#EC268F` TIDAK berubah di mode malam.** Itu identitas JSDojo.
- **Bayangan menjadi TERANG di malam** (`--color-bayangan`). Bayangan hitam tidak terlihat di atas
  latar gelap, dan pixel art tidak punya blur untuk menolongnya.
- Teks malam `#F3EFF5`, bukan putih murni — mengurangi silau. Latar `#17131D`, bukan hitam murni.
- **Lapisan khusus malam** (bintang, kunang-kunang, pantulan bulan) disembunyikan lewat CSS
  `[data-tema='siang'] .lapisan-malam { display: none }` — **bukan** `{malam && …}` di React.
  Tema hidup di localStorage, jadi kondisi React akan menyebabkan hydration mismatch.
- Tema ditulis ke `localStorage` kunci `jsdojo:tema`. `prefers-color-scheme` hanya dipakai bila
  pemain **belum pernah** memilih.
- Skrip tema dipasang lewat **`next/script strategy="beforeInteractive"`**. Tag `<script>` mentah di
  dalam komponen **tidak pernah dieksekusi** React; percobaan itu membuat halaman memuat ulang
  berulang-ulang (terukur 21 kali dalam 6 detik) tanpa pesan galat apa pun.

Token malam tambahan:

| Kelompok | Token | Dipakai oleh |
|---|---|---|
| Pemandangan | `--pemandangan-langit-atas/tengah/bawah`, `-matahari`, `-pohon`, `-pohon-terang`, `-tanah`, `-air-*`, `-awan` | `PemandanganPixel` |
| Adegan soal | `--adegan-langit*`, `--adegan-tanah*`, `--adegan-*` | `AdeganMakhluk` |
| Sintaks editor | `--sintaks-kunci`, `--sintaks-nilai`, `--sintaks-komentar` | `Editor` (CodeMirror menulis gaya inline, jadi `dark:` tidak menjangkaunya) |
| Bayangan | `--color-bayangan` | semua `shadow-pixel*` |

**Kanopi pohon punya token sendiri** (`--pemandangan-pohon`, `-terang`). Sebelumnya ia meminjam
token matahari; ketika matahari menjadi bulan pucat, keempat pohon ikut memutih menyala.

### 2.2 Tipografi

| Peran | Font | Kelas Tailwind wajib | Batasan |
|---|---|---|---|
| Hero H1 & logo | **Pixelify Sans** | `font-pixel text-4xl md:text-[54px] font-bold leading-[1.05]` | **Maksimal 2 baris pendek**, rata tengah |
| Badge / tag | **Silkscreen** | `font-badge text-[11px] uppercase` | Untuk label versi, kode level, status |
| Body & subjudul | **Plus Jakarta Sans** | `font-sans text-sm sm:text-base text-ink-secondary` | **Wajib** untuk semua paragraf, menu, input |
| Label kecil | Plus Jakarta Sans | `font-sans text-[11px] font-bold uppercase tracking-[0.1em]` | Pengantar di atas grup kartu |

**DILARANG:** memakai `font-pixel` untuk paragraf lebih dari 15 kata, teks form,
atau teks legal.

### 2.3 Bayangan (hard shadow, bukan blur)

| Token | Nilai | Dipakai |
|---|---|---|
| `shadow-pixel-ink` | `6px 6px 0px #141115` | Kartu utama, bingkai sandbox |
| `shadow-pixel-pink` | `6px 6px 0px #EC268F` | Bingkai pratinjau |
| `shadow-pixel-sm` | `3px 3px 0px #141115` | Kartu kecil |
| `shadow-prompt-glow` | `0 8px 24px rgba(236,38,143,0.14)` | Kolom input utama |

**DILARANG:** `shadow-2xl`, `shadow-lg`, atau bayangan buram apa pun pada kartu.

### 2.4 Grid kertas 20px

Latar utama memakai pola grid kotak:

```
bg-canvas bg-graph-grid bg-grid-20
```

`backgroundImage: 'graph-grid': 'linear-gradient(to right, #EAEAEF 1px, transparent 1px), linear-gradient(to bottom, #EAEAEF 1px, transparent 1px)'`
`backgroundSize: 'grid-20': '20px 20px'`

### 2.5 Animasi (bertahap, bukan halus)

| Token | Nilai |
|---|---|
| `animate-pixel-float` | `pixelFloat 2.2s steps(3, end) infinite` |
| `animate-pixel-blink` | `pixelBlink 3.5s steps(1, end) infinite` |
| `animate-water-flow` | `waterFlow 1.2s steps(4, end) infinite` |
| `animate-waterfall-drop` | `waterfallDrop 0.8s steps(4, end) infinite` |
| `animate-petal-fall` | `petalFall 2.8s steps(6, end) infinite` |

**Wajib `steps(...)`** — animasi halus melanggar gaya pixel. Kecuali untuk
transisi ukuran/opasitas UI yang boleh `transition-colors`.

---

## 3. Rendering aset

| Aturan | Kelas |
|---|---|
| Gambar raster pixel | `[image-rendering:pixelated]` |
| SVG pixel | `[shape-rendering:crispEdges]` |
| Ukuran aset | kelipatan **4px** (mis. `w-16 h-16` = 64px) |
| Grid ikon | 8×8, 12×12, atau 16×16 |
| Bentuk SVG | **hanya `<rect>`** |

**DILARANG:** `<circle>`, kurva bezier, atau gradien blur di dalam SVG pixel.

**DILARANG:** ilustrasi 3D halus, foto realistis, gradien blur di atas kanvas.

---

## 4. Pembatas zona: Stepped Wave Divider

Transisi dari latar grid terang ke zona pink memakai SVG tangga:

```html
<svg class="block w-full h-7 sm:h-9 -mb-px [shape-rendering:crispEdges]"
     viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0,12 L0,8 L8,8 L8,4 L20,4 L20,0 L36,0 L36,4 L48,4 L48,8 L68,8 L68,4 L80,4 L80,0 L96,0 L96,4 L108,4 L108,8 L120,8 L120,12 Z"
        fill="#EC268F"/>
</svg>
```

---

## 5. Pemandangan pixel (layar pembuka)

Susunan z-index wajib berurutan:

| Layer | Isi | Warna | Kedalaman parallax |
|---|---|---|---|
| 0 | Awan | `#FFFFFF`, bayangan `#E4DFEA` | **0.4×** |
| 1 | Gunung jauh | `#E6D4E3` / `#D5B8D0` | **0.8×** |
| 1 | Gunung utama | `#E87DB4` / bayangan `#C2528C`, puncak salju `#FFFFFF` / `#FCE8F3` | **0.8×** |
| 2 | Daratan | `#FCE8F3` → `#F7C6E0` → `#F2ACD2` → `#EA90C0`, garis tepi `#141115` | **1.3×** |
| 2 | Air | `#38BDF8`, tepi `#0284C7`, buih `#FFFFFF` | **1.3×** |
| 3 | Pohon sakura | 4 nada: `#B8146A`, `#EC268F`, `#FF7AC2`, `#FCE8F3`, batang `#141115` / `#592E42` | **2.0×** |

Kanvas `viewBox="0 0 240 112"` dengan `preserveAspectRatio="xMidYMax slice"`.
**Wajib** `pointer-events-none` agar tidak menghalangi klik.

### 5.1 Cursor Parallax 2.5D (WAJIB)

Aturan baru §6 file sumber — **bukan opsional** untuk layar pembuka.

| Aturan | Nilai |
|---|---|
| Trigger | `pointermove` / `mousemove` / `touchmove` |
| Normalisasi | `normX = ((clientX − left) / width − 0.5) × 2` → rentang −1..+1 |
| Translasi X | `Math.round(−normX × 5 × depthX)` |
| Translasi Y | `Math.round(−normY × 2.5 × depthY)` |
| Kedalaman | Awan 0.4 · Gunung 0.8 · Sungai 1.3 · Pohon 2.0 |
| Overflow bleed | SVG `w-[108%] -ml-[4%]`, wadah `overflow-hidden` |
| Saat kursor keluar | Kembalikan ke `translate3d(0,0,0)` |
| Transisi | `duration-75`, dan **mati** bila `prefers-reduced-motion` |

**`Math.round()` wajib.** Tanpa itu nilai pecahan membuat tepi pixel kabur di
layar Retina — melanggar aturan crisp-edges §1.3.

---

## 6. Terapan pada layar JSDojo

| Layar | 70% modern | 30% pixel |
|---|---|---|
| Pembuka | Tombol, paragraf penjelasan | Judul "JSDOJO" (font-pixel), maskot, pemandangan |
| Daftar tingkatan | Kartu, badge status, deskripsi | Judul kartu tingkatan, ikon |
| Peta materi | Kartu materi, bilah progres | Kode materi (`P1`) sebagai badge Silkscreen |
| Peta level | Kotak level bernomor, label | Nomor level memakai `font-badge`, tanda selesai |
| Level | Instruksi, tombol JALANKAN/PERIKSA, pesan | Judul level, maskot, ikon status |
| Berhasil / gagal | Pesan, tombol LANJUT | Ikon hasil, maskot bereaksi |
| Profil | Tabel XP, tombol keluar | Judul, maskot |

**Catatan penting untuk editor kode:** CodeMirror memakai font monospace, **bukan**
`font-pixel` — kode yang dibaca panjang harus memakai font yang mudah dibaca.
Ini sejalan dengan aturan "jangan pakai font pixel untuk teks panjang".

---

## 7. Checklist sebelum deploy

- [ ] Proporsi 70/30 dapat ditunjukkan: paragraf `font-sans` + sudut membulat,
      judul/maskot/ikon pixel
- [ ] Tidak ada font pixel pada paragraf > 15 kata
- [ ] Semua SVG pixel punya `[shape-rendering:crispEdges]` dan hanya `<rect>`
- [ ] Semua bayangan kartu keras (`shadow-pixel-*`), tidak ada `shadow-2xl`
- [ ] Latar memakai grid 20px `bg-canvas bg-graph-grid bg-grid-20`
- [ ] Pemandangan pixel memakai `pointer-events-none` dan animasi `steps(...)`
- [ ] Parallax memakai `Math.round()` pada **setiap** nilai translasi (integer snapping)
- [ ] Wadah parallax memakai `overflow-hidden` dan SVG `w-[108%] -ml-[4%]`
- [ ] Parallax kembali ke posisi netral saat kursor keluar & mati saat `prefers-reduced-motion`
- [ ] Animasi memakai `steps(...)`
- [ ] Responsif di bawah 640px tanpa gulir horizontal
- [ ] Tidak ada warna di luar token §2.1 (mode malam hanya MENIMPA token, tidak menambah warna liar)
- [ ] Mode malam: merek pink tidak berubah, bayangan menjadi terang, lapisan malam disembunyikan lewat CSS
- [ ] Pemandangan + tombol siang/malam ada di SEMUA halaman, dan tombolnya benar-benar bisa diklik

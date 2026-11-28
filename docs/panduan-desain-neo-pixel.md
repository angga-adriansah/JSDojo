# Panduan Desain Neo-Pixel Art — Rujukan WAJIB JSDojo

Berkas sumber **otoritatif** (jangan pernah ditafsir ulang):

```
F:\project_apkWEB_ke-2\prd_panduan_sistem_desain_ui_pixel_art_tailwind_css.html
```

Panduan ini **mengikat untuk JSDojo saja**, TIDAK untuk LaprakGen AI.
Bila kode dan panduan berbeda, **panduan menang**.

> Catatan: `docs/sistem-desain-ui.md` adalah rangkuman keputusan proyek.
> Berkas ini adalah salinan **spesifikasi panduan** apa adanya, supaya aturan
> aslinya tidak hilang saat dirangkum.

---

## 1. Token warna (§1)

| Peran | Hex | Kelas Tailwind |
|---|---|---|
| Canvas | `#F8F8FA` + grid 20px | `bg-canvas bg-graph-grid bg-grid-20` |
| Brand accent | `#EC268F` | `bg-brand border-brand text-brand` |
| Brand hover | `#D41C7D` | `bg-brand-hover` |
| Brand soft | `#FCE8F3` | `bg-brand-soft` |
| Card surface | `#FFF6FA` | `bg-surface-card` |
| Surface white | `#FFFFFF` | `bg-surface-white` |
| Ink primary | `#141115` | `text-ink-primary shadow-pixel-ink` |
| Ink secondary | `#5A5560` | `text-ink-secondary` |
| Ink muted | `#8C8594` | `text-ink-muted` |
| Subtle | `#E4DFEA` | `border-subtle` |
| Gridline | `#EAEAEF` | `border-gridline` |

**Pemandangan** (gunung/sakura): `#E6D4E3`, `#D5B8D0`, `#E87DB4`, `#C2528C`,
`#F7C6E0`, `#F2ACD2`, `#EA90C0`, `#B8146A`, `#FF7AC2`, `#592E42`.
**Air**: `#38BDF8`, `#0284C7`, `#E0F2FE`. **Hijau status**: `#16A34A`, `#15803D`.

### ATURAN KERAS
Dilarang mengarang hex baru. Pengawal: `tests/desain.test.tsx`
("tidak ada warna di luar token"). Pengawal ini pernah menolak 108 hex langit
hasil interpolasi dan 3 warna karangan. Perbaikan yang benar: **pakai ulang
token** atau `opacity` untuk kedalaman — jangan menambah hex.

---

## 2. Proporsi 70/30 (§2)

- **70% UI modern** — `Plus Jakarta Sans` (`font-sans`): navbar, paragraf,
  form, tombol.
- **30% titik pixel** — `Pixelify Sans` (`font-pixel`) HANYA untuk H1 hero,
  logo, dan judul section. `Silkscreen` (`font-badge`) untuk badge/eyebrow.
- Font pixel **dilarang** untuk paragraf > 15 kata.
- `body` wajib `font-sans`.

---

## 3. Bentuk = PIXEL ART (keputusan pemilik)

- **Tidak boleh ada `rounded-*` di markup.**
- Utilitas di `globals.css`: `.pixel-tegas`, `.pixel-tangga`, `.pixel-kartu`,
  `.pixel-kartu-terang`.
- Garis `[3px]`; umpan-balik tekan `translate-x/y-[3px]` + `shadow-none`.
- `* { border-radius: 0 }` global **dilarang**; override per-utilitas boleh.

---

## 4. Rendering aset pixel (§3)

- Setiap SVG/gambar pixel wajib `[shape-rendering:crispEdges]` atau
  `[image-rendering:pixelated]`. Di proyek ini lewat atribut `data-piksel`.
- Bentuk **hanya `<rect>`**. Tanpa `circle`, `ellipse`, `polygon`, atau `path`
  berkurva. Pengecualian: `g`, `defs`/`linearGradient`/`stop`, dan
  `PembatasZona` yang memakai `path` **tangga** (tanpa huruf kurva `CcSsQqTtAa`).

---

## 5. Pembatas zona (§4)

SVG *Stepped Pixel Wave* sebagai transisi dari latar grid terang `#F8F8FA` ke
zona fitur pink `#EC268F`. Di proyek ini: `PembatasZona`, diletakkan
`absolute inset-x-0 bottom-0 z-10` **di dalam hero**, supaya pemandangan
menyentuh section kedua dengan celah **0 px**.

---

## 6. Latar alam pixel + parallax (§5)

- Susunan z-index: Gunung (`#E6D4E3`/`#E87DB4`) → Air mengalir
  (`#38BDF8`, `steps(4,end)`) → Pohon pink sakura
  (`#B8146A`/`#EC268F`/`#FF7AC2`/`#FCE8F3`).
- **Wajib `Math.round()`** pada setiap translasi parallax.
- Kedalaman acuan: **Awan 0.4 · Gunung 0.8 · Sungai 1.3 · Pohon 2.0**.
  Implementasi JSDojo kini memakai 0.15, 0.2, 0.25, 0.8, 1.3, 2.0, 2.6 —
  lapisan 0.4 dibuang karena awan garis-tipis terbaca sebagai "coretan".
- **Tiga sumber gerak**: kursor 2.5D (`--px`/`--py`), CSS scroll-driven
  (`view-timeline` + `animation-timeline`), tilt perangkat (`--tx`/`--ty`,
  hanya pointer kasar). Semua di dalam
  `@media (prefers-reduced-motion: no-preference)`.
- Pemandangan **selebar & setinggi penuh**: `width/height: 100%` +
  `preserveAspectRatio="none"`; kanvas `240×320` (3:4). Dilarang mengatur lebar
  pakai persen di wrapper (`w-[116%]`, `w-[200%]`).
- Blok reduced-motion: `animation: none` bertarget + `transform: none` pada
  `[data-piksel]`. Pola `0.01ms` **dilarang**.

---

## 7. MASKOT NAGA PIXEL 360° (§07) — WAJIB

Judul panduan: *"PRD Maskot Naga Pixel 360° High-Detail (80×80 Voxel
Turntable)"*.

### Spesifikasi anatomi

1. **Kepala chibi** — moncong bulat, ujung hidung peach `#FDA4AF`, lubang hidung
   1px, senyum tipis `#1A0F24`. Mata besar 5×6 px dengan **pantulan cahaya
   ganda** (2×2 + 1×1). Jambul kepala `#0F766E`, tanduk lengkung `#D97706`,
   **3 tingkat sirip pipi**.
2. **Shading & dithering** — perut segmen *sunset* dengan garis pemisah
   `#991B1B` dan highlight cream-gold `#FEF08A` + coral `#FB923C`.
   Paha: kilau mint-lime `#A7F3D0` di atas, pola **papan catur**
   `#10B981` / `#064E3B` di bawah.
3. **Sayap, ekor & api** — tulang sayap `#064E3B` dengan 3 lekukan membran merah
   `#DC2626` / `#991B1B`. Ekor **huruf-S** menjulang setinggi kepala dengan ujung
   daun limau `#BEF264`, plus hati-api coral berekor asap.
4. **Proyeksi 360°** — rotasi sumbu-Y 0°–360° dengan `Math.round`, kelas
   `[image-rendering:pixelated]`. **Double-rim border**: garis luar `#1A0F24`
   + bingkai stiker `#FFFFFF` di seluruh sudut putar.

### Interaksi yang ditetapkan panduan

Drag kiri-kanan untuk memutar · slider 0–360° · preset sudut
(0 / 45 / 90 / 135 / 180 / 270) · Auto-Putar 360° · Ikuti Kursor · toggle
"Sayap & Api" (animasi idle). **Sudut awal 90° (Samping Kiri)**.

Label arah: `Depan` · `3/4 Depan-Kiri` · `Samping Kiri` · `3/4 Belakang-Kiri` ·
`Belakang` · `3/4 Belakang-Kanan` · `Samping Kanan` · `3/4 Depan-Kanan`.

### Rumus proyeksi resmi panduan

```js
function projectVoxel80(x, y, z, theta, cx = 40) {
  const rx = x * Math.cos(theta) - z * Math.sin(theta)
  const rz = x * Math.sin(theta) + z * Math.cos(theta)
  return { sx: Math.round(cx + rx), sy: Math.round(y), depth: rz }
}
```

---

## 8. Master ruleset (§08) — ringkas

1. 100% Tailwind + token warna di atas.
2. Proporsi 70/30 modern vs pixel.
3. Semua aset pixel pakai `crispEdges`/`pixelated`.
4. Pembatas zona = *Stepped Pixel Wave*.
5. Pemandangan: `Math.round` pada parallax (Awan 0.4, Gunung 0.8, Sungai 1.3,
   Pohon 2.0).
6. Maskot naga 80×80 dengan *double-rim sticker outline*.

---

## 9. Riwayat penerapan di JSDojo

- Maskot lama = hantu **"Jojo"** (`Maskot.tsx`, SVG 32×32). Dipensiunkan karena
  pemilik meminta maskot naga dari §07.
- Mesin render naga dipindah ke berkas TS murni **`src/lib/naga-pixel.ts`**
  (voxel + z-buffer + outline + bingkai putih) supaya bisa diuji tanpa DOM dan
  warnanya bisa dijaga pengawal token.
- **Hewan darat** di pemandangan diganti versi "naga mini" dengan palet
  **berbeda per hewan** (permintaan pemilik: *"pakai contoh maskot itu tapi
  bedakan warnanya"*), di **`src/lib/hewan-naga.ts`**. Siluet mengikuti anatomi
  naga, menghadap kanan, dan memakai proyeksi samping (90°) karena ukurannya
  hanya ±14 unit di kanvas 240×320 — render voxel 80×80 akan kehilangan bentuk
  saat diperkecil.

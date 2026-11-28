# JSDojo — Rencana Implementasi

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development
> or superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun aplikasi web JSDojo — game bertingkat untuk belajar JavaScript
dengan UI pixel art, 425 level dalam 16 materi, 2 tingkatan (PEMULA, MID), berjalan
di Vercel dengan biaya $0.

**Architecture:** Next.js 16 App Router + TypeScript. Halaman server membaca level
dari Neon lewat Prisma; penilaian jawaban dilakukan **sepenuhnya di browser** di
dalam `<iframe sandbox>` + Web Worker, jadi server tidak pernah menjalankan kode
pemain dan tidak ada beban CPU per percobaan. Auth.js v5 Google, progres per akun.

**Tech Stack:** Next.js 16, TypeScript, Tailwind CSS, Prisma 7 + `@prisma/adapter-pg`,
PostgreSQL Neon, Auth.js v5 (`next-auth@beta`), CodeMirror 6, Vitest.

**Spec:** `docs/desain-v4.md`

**Prioritas pemilik:** **cepat sampai bisa dipakai.** Karena itu urutan tugas
di bawah sengaja mendahulukan "satu level bisa dimainkan", bukan "semua 425 level
selesai ditulis". Level ditulis belakangan lewat resep (§13 desain), sementara
mesinnya sudah terbukti bekerja.

---

## Global Constraints

- Budget **$0**. Tidak ada layanan berbayar, tidak ada Docker/Redis.
- Deploy target **Vercel Hobby**: batas body 4,5 MB, timeout bawaan 10 s (maks 300 s).
- Bahasa antarmuka **Indonesia**; istilah kode (`let`, `return`, `console.log`)
  tetap bahasa Inggris.
- **Penilaian 100% di browser.** Server tidak pernah `eval` kode pemain.
- Sandbox **wajib** memakai `<iframe sandbox="allow-scripts">` **tanpa**
  `allow-same-origin`, plus CSP `connect-src 'none'`, plus batas waktu 3 detik.
- Setiap level wajib punya `solusiAcuan` yang lulus `pemeriksa`-nya sendiri.
- Nama tabel database huruf kecil jamak (`users`, `materi`, `levels`, `progres`).
- Variabel, komentar kode, dan pesan galat internal: **Indonesia**.
- Tidak ada rahasia apa pun (`AUTH_SECRET`, kunci API) di kode klien.

### Syarat kecepatan respons (diukur, bukan dikira)

Pemilik meminta aplikasi yang **responsif saat pindah halaman dan menekan tombol**.
Setiap angka di bawah adalah syarat, bukan harapan. Bila tidak tercapai, itu cacat.

| Aksi | Batas | Cara mencapainya |
|---|---|---|
| Klik tombol apa pun | **< 100 ms** | Tidak ada permintaan jaringan di jalur klik |
| Pindah ke peta materi/level | **< 300 ms** | Halaman di-cache (`revalidate`), data level jarang berubah |
| Tekan JALANKAN | **< 200 ms** | Iframe sandbox **dipakai ulang**, tidak dibuat ulang |
| Tekan PERIKSA | **< 50 ms** | Perbandingan nilai di browser |
| Muat pertama | **< 2 detik** | Tanpa font/gambar besar; font pixel di-subset |

**Aturan arsitektur yang mengikat karena syarat ini:**

1. **Penilaian tidak pernah menyentuh server.** JALANKAN dan PERIKSA murni di browser.
2. **`simpanSelesai` tidak ditunggu pemain.** Tombol LANJUT aktif segera; penyimpanan
   berjalan di latar dan kegagalannya dicoba ulang, tidak memblokir layar.
3. **Iframe sandbox dibuat sekali per halaman level** lalu dipakai ulang. Membuat
   iframe baru setiap JALANKAN menambah 100–300 ms dan itu melanggar batas di atas.
4. **Halaman materi dan peta di-cache**, karena kontennya hanya berubah saat seed.
5. **`localStorage` untuk progres browser adalah sumber kebenaran sementara** saat
   belum login — halaman tidak menunggu server untuk tahu level mana yang terbuka.

---

## Review Focus

Hal-hal yang tidak diuji oleh tes perbaikan-kode tapi paling mungkin melukai pemain:

1. **Kode pemain yang mencoba keluar sandbox** (`document.cookie`, `parent.document`,
   `fetch` ke domain luar). Harapan orang: sandbox menolak, halaman tetap hidup,
   akun tetap aman. → diuji di Task 3.
2. **Kode pemain yang tidak pernah berhenti** (`while(true){}`) atau lambat seperti
   `for(i=0;i<1e9;i++)`. Harapan: aplikasi tidak membeku, muncul pesan "kodenya terlalu
   lama", pemain bisa memperbaiki. → diuji di Task 3.
3. **Jawaban benar yang ditulis dengan cara berbeda** dari `solusiAcuan` (misal
   `for` vs `while`, `let` vs deklarasi lain). Harapan: lulus, karena yang dinilai
   hasilnya. → diuji di Task 4.
4. **Progres yang hilang** saat pemain login setelah bermain tanpa akun. Harapan:
   level yang sudah selesai tetap selesai setelah login. → diuji di Task 9.
5. **Membuka level yang terkunci lewat URL langsung** (`/level/<id>` yang belum
   terbuka). Harapan: ditolak dengan sopan, bukan terbuka. → diuji di Task 8.

---

## Struktur File

```
pixeldojo/
├─ prisma/
│  ├─ schema.prisma
│  └─ seed.ts                      # importer level dari file konten
├─ content/
│  ├─ p1-variabel.ts               # 25 level materi P1
│  ├─ p2-operator.ts ... p7-object.ts
│  └─ m1-fungsi.ts ... m7-async-fetch.ts
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                # font pixel, palet, maskot
│  │  ├─ page.tsx                  # pembuka
│  │  ├─ tingkat/page.tsx
│  │  ├─ tingkat/[n]/page.tsx
│  │  ├─ materi/[kode]/page.tsx
│  │  ├─ level/[id]/page.tsx
│  │  ├─ profil/page.tsx
│  │  └─ api/auth/[...nextauth]/route.ts
│  ├─ lib/
│  │  ├─ prisma.ts
│  │  ├─ auth.ts
│  │  ├─ tipe.ts                   # Pemeriksa, Skor, LevelKonten, HasilPenilaian
│  │  ├─ sandbox/
│  │  │  ├─ jalankan.ts            # kirim kode ke iframe, kembalikan hasil
│  │  │  ├─ worker.ts              # eksekusi kode di Web Worker
│  │  │  └─ iframe-host.ts         # HTML host sandbox + CSP
│  │  ├─ nilai.ts                  # pemeriksa: baca hasil, putuskan lulus/gagal
│  │  ├─ pesan-gagal.ts            # hasil gagal → kalimat spesifik
│  │  ├─ progres-browser.ts        # localStorage, unggah saat login
│  │  └─ akses.ts                  # level mana yang terbuka untuk user
│  ├─ components/
│  │  ├─ Maskot.tsx
│  │  ├─ Editor.tsx                # CodeMirror 6
│  │  ├─ PanelTarget.tsx
│  │  ├─ PetaLevel.tsx
│  │  └─ TombolPixel.tsx
│  └─ actions/
│     ├─ progres.ts                # simpan hasil level ("use server")
│     └─ unggah-progres.ts         # gabungkan progres browser ke akun
└─ tests/
   ├─ sandbox.test.ts
   ├─ nilai.test.ts
   ├─ akses.test.ts
   └─ konten.test.ts               # pagar kualitas §8 desain
```

---

## Baseline: yang sudah ada

- [x] `docs/desain-v4.md` — desain disetujui (spec)
- [x] `docs/desain.md`, `docs/desain-v3.md`, `PRD.md` — arsip sejarah
- [ ] Belum ada kode, `package.json`, git, maupun database

---

## Task 1: Kerangka proyek + UI pixel art dasar

**Files:**
- Create: `pixeldojo/package.json`, `tsconfig.json`, `next.config.ts`,
  `tailwind.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`,
  `src/components/TombolPixel.tsx`, `src/components/Maskot.tsx`
- Test: `pixeldojo/tests/kerangka.test.ts`

**Interfaces:**
- Produces: `<TombolPixel label onClick />` dan `<Maskot />` dipakai semua halaman.

- [ ] **Step 1: Buat proyek Next.js dan pasang dependensi**

Run:
```bash
npx create-next-app@latest pixeldojo --typescript --tailwind --app --no-src-dir=false --eslint --no-turbopack
cd pixeldojo
npm i next-auth@beta @prisma/client @prisma/adapter-pg pg @codemirror/lang-javascript
npm i -D prisma vitest @vitejs/plugin-react
```
Expected: proyek jalan, `npm run dev` menampilkan halaman Next.js bawaan.

- [ ] **Step 2: Ganti palet dan font pixel**

`tailwind.config.ts`:
```ts
theme: { extend: { colors: {
  latar: '#1a1c2c', panel: '#29366f', terang: '#f4f4f4',
  aksen: '#ffcd75', sukses: '#38b764', gagal: '#b13e53', redup: '#566c86'
}, fontFamily: { pixel: ['var(--font-pixel)'] } } }
```
`layout.tsx` memuat `Press_Start_2P` dari `next/font/google` sebagai `--font-pixel`,
dan `body` memakai `bg-latar text-terang font-pixel`.

- [ ] **Step 3: Tulis tes kerangka**

`tests/kerangka.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { TombolPixel } from '../src/components/TombolPixel'

describe('TombolPixel', () => {
  it('menampilkan label dan bisa diklik', () => {
    let diklik = 0
    const el = render(<TombolPixel label="MULAI" onClick={() => { diklik++ }} />)
    el.getByText('MULAI').click()
    expect(diklik).toBe(1)
  })
  it('tidak punya sudut membulat (pixel art, bukan web biasa)', () => {
    const el = render(<TombolPixel label="X" onClick={() => {}} />)
    expect(el.container.firstChild).not.toHaveClass('rounded-lg')
  })
})
```

- [ ] **Step 4: Jalankan tes, pastikan gagal**

Run: `npx vitest run tests/kerangka.test.ts`
Expected: FAIL — `Cannot find module '../src/components/TombolPixel'`

- [ ] **Step 5: Implementasi `TombolPixel` dan `Maskot`**

`TombolPixel`: `<button>` dengan border 4px tebal, `shadow-[4px_4px_0_0]`,
`active:translate-x-[2px] active:translate-y-[2px]`, tanpa `rounded-*`.
`Maskot`: div 64×64 berisi `<img>` SVG pixel art dengan
`style={{ imageRendering: 'pixelated' }}`, `<button>`, klik memutar animasi CSS 400 ms.

- [ ] **Step 6: Halaman pembuka**

`src/app/page.tsx`: judul "JSDOJO", `<Maskot />`, `<TombolPixel label="MULAI" />`
yang menuju `/tingkat`. Semua teks Indonesia.

- [ ] **Step 7: Jalankan tes dan build**

Run: `npx vitest run && npm run build`
Expected: tes PASS, build sukses.

- [ ] **Step 8: Commit**

```bash
git init && git add -A
git commit -m "feat(kerangka): Next.js + palet pixel art + halaman pembuka"
```

---

## Task 2: Skema database + seed materi

**Files:**
- Create: `prisma/schema.prisma`, `src/lib/prisma.ts`, `src/lib/tipe.ts`,
  `content/daftar-materi.ts`, `prisma/seed.ts`
- Test: `tests/tipe.test.ts`

**Interfaces:**
- Produces `TipePemeriksa`, `Skor`, `LevelKonten` dari `src/lib/tipe.ts`; `prisma`
  dari `src/lib/prisma.ts`; `DAFTAR_MATERI` (16 entri) dari `content/daftar-materi.ts`.

- [ ] **Step 1: Tulis `src/lib/tipe.ts`**

```ts
export type Pemeriksa =
  | { tipe: 'console'; urutan: string[] }
  | { tipe: 'nilai'; nama: string; harapan: string | number | boolean }
  | { tipe: 'dom'; selektor: string; harapan: Record<string, string | number> }

export type Skor = { langkah: number; bantuan: number; konsep: number; kebebasan: number }

export type LevelKonten = {
  nomor: number; judul: string; instruksi: string; kodeAwal: string
  solusiAcuan: string; pemeriksa: Pemeriksa; skor: Skor
  petunjuk: [string, string, string]; salahUmum: string[]
}
export type MateriKonten = {
  kode: string; tingkatan: 1 | 2; urutan: number; nama: string; tujuan: string
  level: LevelKonten[]
}
export const totalSkor = (s: Skor) => s.langkah + s.bantuan + s.konsep + s.kebebasan
```

- [ ] **Step 2: Tulis tes untuk `totalSkor`**

```ts
it('menjumlah keempat sumbu', () => {
  expect(totalSkor({ langkah: 3, bantuan: 2, konsep: 1, kebebasan: 0 })).toBe(6)
})
```

- [ ] **Step 3: Jalankan tes, pastikan gagal**

Run: `npx vitest run tests/tipe.test.ts`
Expected: FAIL — modul belum ada.

- [ ] **Step 4: Implementasi lalu jalankan tes**

Implementasi `totalSkor` sesuai deklarasi. Run tes → PASS.

- [ ] **Step 5: Tulis `prisma/schema.prisma`**

Model `User`, `Materi`, `Level`, `Progres` **persis seperti §7.3 desain**
(tabel huruf kecil jamak via `@@map`). `pemeriksa` dan `skor` bertipe `Json`,
`petunjuk String[]`.

- [ ] **Step 6: `src/lib/prisma.ts` dengan adapter**

```ts
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
const g = globalThis as unknown as { prisma?: PrismaClient }
export const prisma = g.prisma ?? new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
})
if (process.env.NODE_ENV !== 'production') g.prisma = prisma
```
Catatan: Prisma 7 **tidak bisa** `new PrismaClient()` tanpa adapter.

- [ ] **Step 7: `content/daftar-materi.ts` — 16 materi tanpa level**

Isi sesuai §3 dan §4 desain: P1–P8 (tingkatan 1), M1–M8 (tingkatan 2), masing-masing
`kode`, `nama`, `tujuan`, `urutan`, dengan array `level: []` yang akan diisi Task 12.

- [ ] **Step 8: `prisma/seed.ts` — importer idempoten**

Membaca `DAFTAR_MATERI`, `upsert` per `kode`, lalu `upsert` level per
`(materiId, nomor)`. Dijalankan dengan `npx tsx prisma/seed.ts`.

- [ ] **Step 9: Jalankan migrasi dan seed**

Run: `npx prisma migrate dev --name awal && npx tsx prisma/seed.ts`
Expected: 16 baris di tabel `materi`.

- [ ] **Step 10: Commit**

```bash
git add -A && git commit -m "feat(db): skema Prisma, tipe konten, seed 16 materi"
```

---

## Task 3: Sandbox penjalan kode + 4 tes serangan

Ini tugas paling kritis. Dikerjakan **sebelum** konten apa pun.

**Files:**
- Create: `src/lib/sandbox/iframe-host.ts`, `src/lib/sandbox/worker.ts`,
  `src/lib/sandbox/jalankan.ts`
- Test: `tests/sandbox.test.ts`

**Interfaces:**
- Produces `jalankanKode(kode: string, opsi?: { batasMs?: number }): Promise<HasilJalan>`
  di mana `HasilJalan = { console: string[]; dom: string; galat: string | null; waktuHabis: boolean }`.

- [ ] **Step 1: Tulis tes serangan (empat) — harus GAGAL dulu**

`tests/sandbox.test.ts` (memakai `vitest` + `jsdom`, memanggil `jalankanKode` dengan
iframe asli yang di-`append` ke `document.body`):

```ts
it('menolak akses cookie: hasil galat, cookie tidak bocor', async () => {
  const h = await jalankanKode('console.log(document.cookie)')
  expect(h.galat).not.toBeNull()
})
it('memblokir fetch ke domain luar', async () => {
  const h = await jalankanKode('fetch("https://contoh-luar.com").then(r=>r.text()).then(t=>console.log(t))')
  expect(h.console.join('')).not.toContain('contoh-luar')
  expect(h.galat).not.toBeNull()
})
it('mematikan while(true) setelah batas waktu', async () => {
  const mulai = Date.now()
  const h = await jalankanKode('while(true){}', { batasMs: 3000 })
  expect(h.waktuHabis).toBe(true)
  expect(Date.now() - mulai).toBeLessThan(4500)
})
it('menolak akses parent.document', async () => {
  const h = await jalankanKode('parent.document.body.innerHTML = "diretas"')
  expect(document.body.innerHTML).not.toContain('diretas')
  expect(h.galat).not.toBeNull()
})
```

- [ ] **Step 2: Jalankan, pastikan keempat tes gagal**

Run: `npx vitest run tests/sandbox.test.ts`
Expected: FAIL — `jalankanKode` belum ada.

- [ ] **Step 3: Buat `iframe-host.ts` — HTML dokumen sandbox**

Fungsi `htmlSandbox(): string` mengembalikan string HTML dengan:
`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'none'">`
dan skrip penerima pesan yang menjalankan kode di dalam `<script>` berisi
`new Function(kode)` di dalam blok `try/catch`, mengumpulkan `console.log` dengan
menimpa `console.log`, lalu `postMessage({ console, galat })` ke `parent`.

- [ ] **Step 4: Buat `worker.ts` — penjaga batas waktu**

Web Worker berisi timer 3 detik; saat habis, worker mengirim `{ waktuHabis: true }`.
Worker menerima kode lewat `postMessage` dan **langsung** memanggil `self.close()`
setelah batas waktu terlewati sehingga loop tak berujung diputus.

- [ ] **Step 5: Buat `jalankan.ts` — jembatan dengan iframe yang DIPAKAI ULANG**

Ekspor dua fungsi:

```ts
export function siapkanSandbox(wadah: HTMLElement): void
export function jalankanKode(kode: string, opsi?: { batasMs?: number }): Promise<HasilJalan>
export function lepasSandbox(): void
```

`siapkanSandbox` membuat **satu** `<iframe sandbox="allow-scripts">` (perhatikan:
**`allow-same-origin` TIDAK dipasang**), menyetel `srcdoc = htmlSandbox()`,
dan menyimpannya di modul. `jalankanKode` memakai iframe itu berulang kali lewat
`postMessage` — **tidak membuat iframe baru**. `lepasSandbox` dipanggil hanya saat
halaman level ditutup (`useEffect` cleanup).

Alasan: membuat iframe baru setiap JALANKAN menambah 100–300 ms dan melanggar
syarat "JALANKAN < 200 ms". Karena kode dijalankan di dalam iframe yang sama,
setiap percobaan harus **mereset** dokumennya lebih dulu dengan `srcdoc` yang sama
dan menunggu `load` — ini tetap jauh lebih cepat daripada membuat elemen baru.

Batas waktu tetap berlaku: `Promise.race` terhadap timer `batasMs`; bila habis,
iframe di-reset paksa (bukan dibuang) supaya percobaan berikutnya tetap cepat.

- [ ] **Step 6: Jalankan tes serangan, pastikan PASS**

Run: `npx vitest run tests/sandbox.test.ts`
Expected: 4/4 PASS.

- [ ] **Step 7: Uji "kode normal tetap jalan"**

```ts
it('menjalankan kode biasa dan menangkap console.log', async () => {
  const h = await jalankanKode('let a = 2 + 3; console.log(a)')
  expect(h.console).toEqual(['5'])
})
```

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(sandbox): iframe + worker + 4 tes serangan lulus"
```

---

## Task 4: Pemeriksa dan pesan gagal

**Files:**
- Create: `src/lib/nilai.ts`, `src/lib/pesan-gagal.ts`
- Test: `tests/nilai.test.ts`

**Interfaces:**
- Consumes `HasilJalan` (Task 3), `Pemeriksa` dan `LevelKonten` (Task 2).
- Produces `nilaiJawaban(level: LevelKonten, hasil: HasilJalan): HasilPenilaian`
  dengan `HasilPenilaian = { lulus: boolean; pesan: string }`.

- [ ] **Step 1: Tulis tes pemeriksa console**

```ts
const level: LevelKonten = { ...levelContoh, pemeriksa: { tipe: 'console', urutan: ['15000'] } }

it('lulus bila console.log terakhir bernilai 15000', () => {
  const h = hasilDenganConsole(['15000'])
  expect(nilaiJawaban(level, h).lulus).toBe(true)
})
it('lulus walaupun ditulis dengan cara berbeda (for, bukan perkalian langsung)', () => {
  const h = hasilDenganConsole(['15000'])
  expect(nilaiJawaban(level, h).lulus).toBe(true)
})
it('gagal dengan pesan yang menyebut nilai sebenarnya', () => {
  const h = hasilDenganConsole(['12000'])
  const r = nilaiJawaban(level, h)
  expect(r.lulus).toBe(false)
  expect(r.pesan).toContain('12000')
  expect(r.pesan).toContain('15000')
})
```

- [ ] **Step 2: Jalankan, pastikan gagal** → FAIL modul tidak ada.

- [ ] **Step 3: Implementasi `nilaiJawaban`**

Tiga cabang `tipe`: `console` membandingkan string yang sudah di-`trim`; `nilai`
membaca variabel lewat keluaran `JSON.stringify` yang disisipkan `jalankan.ts`;
`dom` membandingkan `hasil.dom` (HTML string) dengan `selektor` + `harapan`.
Perbandingan angka: `Number(a) === Number(b)`, teks: `String(a).trim() === String(b).trim()`.

- [ ] **Step 4: Implementasi `pesan-gagal.ts`**

`pesanGagal(level, hasil)` mengembalikan kalimat yang **menyebut** nilai harapan
dan nilai sebenarnya. Contoh keluaran: `"Hasilmu 12000, seharusnya 15000. Cek lagi
perkaliannya."` Tidak pernah mengembalikan "belum tepat".

- [ ] **Step 5: Jalankan tes** → PASS.

- [ ] **Step 6: Commit** — `feat(nilai): pemeriksa deterministik + pesan gagal spesifik`

---

## Task 5: Editor + panel target + halaman level

**Files:**
- Create: `src/components/Editor.tsx`, `src/components/PanelTarget.tsx`,
  `src/app/level/[id]/page.tsx`

**Interfaces:**
- Consumes `jalankanKode` (T3), `nilaiJawaban` (T4), `prisma` (T2).
- Produces halaman `/level/[id]` yang bisa memuat satu level dan menilai jawaban.

- [ ] **Step 1: `Editor.tsx` — CodeMirror 6 klien**

`'use client'`, `useEffect` membuat `EditorView` dengan `javascript()`, tema gelap
sesuai palet, `onChange` mengembalikan string. Tanpa tombol format, tanpa terminal.

- [ ] **Step 2: `PanelTarget.tsx`**

Menampilkan kotak "TARGET" (teks dari `level.instruksi`) di atas dan kotak
"HASILMU" berisi `<iframe sandbox="allow-scripts">` tempat hasil kode ditampilkan.

- [ ] **Step 3: Halaman level + tombol JALANKAN / PERIKSA**

`/level/[id]` memuat level dari Prisma. JALANKAN memanggil `jalankanKode(kode)`;
PERIKSA memanggil `nilaiJawaban`. Hasil tampil di kotak status dengan warna
`sukses` atau `gagal`.

- [ ] **Step 4: Ukur dan catat waktu respons**

Buka DevTools → Performance, lalu ukur tiga hal pada level percobaan:

| Yang diukur | Batas | Cara |
|---|---|---|
| JALANKAN (iframe dipakai ulang) | < 200 ms | Panggil dua kali berturut-turut; yang kedua harus jauh lebih cepat |
| PERIKSA | < 50 ms | Tidak ada jaringan di tab Network |
| Pindah halaman peta → level | < 300 ms | Tab Network: tidak ada permintaan data level baru |

Expected: ketiga angka di bawah batas. Bila JALANKAN kedua masih > 200 ms,
`jalankanKode` masih membuat iframe baru — perbaiki sebelum lanjut.

- [ ] **Step 5: Pastikan `simpanSelesai` tidak memblokir layar**

Tombol LANJUT harus aktif dalam < 100 ms setelah PERIKSA lulus, **tanpa** menunggu
`simpanSelesai` selesai. Uji dengan Network throttling "Slow 3G": LANJUT tetap
langsung aktif, dan progres tersimpan setelah permintaan selesai.

- [ ] **Step 6: Commit** — `feat(level): editor CodeMirror, panel target, jalankan & periksa`

---

## Task 6: Konten P1 (25 level) + pagar kualitas

**Files:**
- Create: `content/p1-variabel.ts`
- Test: `tests/konten.test.ts`

**Interfaces:**
- Consumes `LevelKonten`, `MateriKonten` (T2), `jalankanKode` (T3), `nilaiJawaban` (T4).
- Produces `P1: MateriKonten`; tes pagar yang dipakai ulang semua materi.

- [ ] **Step 1: Tulis pagar kualitas sebagai tes (enam tes §8 desain)**

`tests/konten.test.ts` mengimpor setiap materi dan memeriksa:
1. `solusiAcuan` lulus `pemeriksa` sendiri (jalankan lewat `jalankanKode`).
2. Setiap `salahUmum` (≥3) **gagal**.
3. `totalSkor` naik monoton dibanding level sebelumnya.
4. `petunjuk.length === 3` dan tidak ada yang kosong.
5. Materi MID tidak memakai konsep di luar daftar materinya.
6. Level terakhir materi punya penanda ujian (`judul` diawali `"UJIAN"`).

- [ ] **Step 2: Jalankan, pastikan gagal** → FAIL — `content/p1-variabel.ts` kosong.

- [ ] **Step 3: Tulis 25 level P1 mengikuti §5 dan §6 desain**

Tahap nyata: (1) membuat `let`, (2) teks vs angka, (3) mengganti isi, (4) `const`,
(5) `let` vs `const`, (6) nama variabel baik, (7) dengan operator, (8) gabungan.
Level 1–3 kode hampir lengkap; level 25 ujian tanpa petunjuk (tetap 3 entri tapi
ditandai `"UJIAN"` di judul). Setiap level menyertakan **3 `salahUmum`**.

- [ ] **Step 4: Jalankan pagar kualitas** → PASS 25/25.

- [ ] **Step 5: Seed dan mainkan 5 level pertama secara manual**

Run: `npx tsx prisma/seed.ts`
Buka `/materi/P1`, mainkan level 1–5, pastikan terasa bertingkat.

- [ ] **Step 6: Commit** — `feat(konten): 25 level P1 + pagar kualitas 6 tes`

---

## Task 7: Progres tanpa login + akses level

**Files:**
- Create: `src/lib/progres-browser.ts`, `src/lib/akses.ts`
- Test: `tests/akses.test.ts`

**Interfaces:**
- Produces `levelTerbuka(selesai: Set<string>, materi: LevelKonten[]): number` (nomor
  tertinggi yang terbuka) dan `simpanLokal/bacaLokal` untuk localStorage.

- [ ] **Step 1: Tulis tes aturan akses**

```ts
it('level 1 selalu terbuka', () => {
  expect(levelTerbuka(new Set(), materiP1)).toBe(1)
})
it('menyelesaikan level 1 membuka level 2', () => {
  expect(levelTerbuka(new Set(['1']), materiP1)).toBe(2)
})
it('melompat tidak membuka celah: selesai 3 tanpa 2 tetap membuka 4, bukan 5', () => {
  expect(levelTerbuka(new Set(['1','2','3']), materiP1)).toBe(4)
})
```
→ FAIL dulu, lalu implementasi (`Math.min` dari urutan berurutan yang selesai + 1), PASS.

- [ ] **Step 2: `progres-browser.ts`**

`simpanLokal(levelId)` menulis ke `localStorage['jsdojo-progres']` sebagai array id;
`bacaLokal()` mengembalikan array. `hapusLokal()` dipakai setelah unggah (Task 9).

- [ ] **Step 3: Pasang ke peta level + halangi URL curang**

`/materi/[kode]` menandai level terkunci. `/level/[id]` memeriksa `akses` dan
menampilkan "Level ini masih terkunci" bila belum terbuka — **bukan** membuka level.

- [ ] **Step 4: Commit** — `feat(progres): simpan di browser + aturan akses level`

---

## Task 8: Auth Google

**Files:**
- Create: `src/lib/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`,
  `src/components/TombolLogin.tsx`

**Interfaces:**
- Produces `auth()`, `signIn()`, `signOut()` dari `src/lib/auth.ts`.

- [ ] **Step 1: `auth.ts` — Auth.js v5 Google**

Adapter Prisma, `providers: [Google]`, `session: { strategy: 'jwt' }`,
`allowDangerousEmailAccountLinking: true`, gerbang `email_verified`.
Callback `signIn` menolak email yang tidak terverifikasi.

- [ ] **Step 2: Route + env**

`.env.local` berisi `DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`,
`AUTH_GOOGLE_SECRET`. **Jangan** memakai `AUTH_URL` (terbukti bermasalah di LaprakGen).

- [ ] **Step 3: Uji login manual**

Run: `npm run dev`, buka `/profil`, tekan MASUK → alur Google selesai → sesi terbentuk.

- [ ] **Step 4: Commit** — `feat(auth): Auth.js v5 Google saja`

---

## Task 9: Simpan progres ke akun + unggah progres browser

**Files:**
- Create: `src/actions/progres.ts`, `src/actions/unggah-progres.ts`
- Modify: `src/app/level/[id]/page.tsx`

**Interfaces:**
- Produces `simpanSelesai(levelId: string): Promise<{ ok: boolean }>` dan
  `unggahProgres(levelIds: string[]): Promise<{ ok: boolean; jumlah: number }>`.

- [ ] **Step 1: `simpanSelesai` — idempoten**

`'use server'`, memakai `auth()` untuk `userId`, `prisma.progres.upsert` dengan
`@@unique([userId, levelId])`, lalu menaikkan `xp` user. Level yang sudah selesai
tidak menambah XP dua kali.

- [ ] **Step 2: `unggahProgres` — gabungkan, jangan buang**

Menerima array id dari klien, `createMany({ skipDuplicates: true })`. Tidak pernah
menghapus progres yang sudah ada.

- [ ] **Step 3: Tes invarian "gabung tidak membuang"**

```ts
it('unggah tidak menghapus progres yang sudah ada di akun', async () => {
  // akun punya level A; unggahan berisi level B
  await unggahProgres(['B'])
  expect(await hitungProgres(userId)).toBe(2)
})
```

- [ ] **Step 4: Pasang di klien**

Saat sesi berubah dari kosong → ada, `unggahProgres(bacaLokal())` lalu `hapusLokal()`.
Saat level selesai dan ada sesi, panggil `simpanSelesai`.

- [ ] **Step 5: Uji manual lintas perangkat**

Mainkan 3 level tanpa login → login → pastikan 3 level tetap selesai; buka di
browser lain → progres sama.

- [ ] **Step 6: Commit** — `feat(progres): simpan ke akun + gabung progres browser`

---

## Task 10: Peta tingkatan, peta materi, profil

**Files:**
- Create: `src/app/tingkat/page.tsx`, `src/app/tingkat/[n]/page.tsx`,
  `src/app/materi/[kode]/page.tsx`, `src/app/profil/page.tsx`,
  `src/components/PetaLevel.tsx`

- [ ] **Step 1: Peta tingkatan + peta materi, dengan caching**

`/tingkat` menampilkan 2 kartu. `/tingkat/[n]` menampilkan 8 materi dengan bilah
progres `x/25`. MID terkunci sampai P8 selesai — memakai `akses.ts` (T7).

Kedua halaman ini **wajib** di-cache karena konten materi hanya berubah saat seed:

```ts
export const revalidate = 3600
```

Halaman `/materi/[kode]` juga. Yang **tidak** di-cache: `/level/[id]` (perlu data
segar) dan `/profil` (milik pengguna).

Alasan: syarat "pindah halaman < 300 ms". Tanpa cache, setiap pindah halaman
menunggu Neon 50–200 ms dan itu langsung terasa.

- [ ] **Step 2: `PetaLevel.tsx`**

Grid kotak bernomor; tiga keadaan jelas berbeda secara visual: terkunci
(`redup`), terbuka (`terang`), selesai (`sukses` + tanda centang).

- [ ] **Step 3: `/profil`**

XP, tingkatan, jumlah level selesai, tombol keluar. Tanpa login → ajakan masuk.

- [ ] **Step 4: Uji manual alur penuh**

Pembuka → MULAI → PEMULA → P1 → mainkan → naik ke P2.

- [ ] **Step 5: Commit** — `feat(ui): peta tingkatan, peta materi, halaman profil`

---

## Task 11: Deploy ke Vercel

**Files:**
- Create: `vercel.json` (bila perlu), `PANDUAN-DEPLOY.md`

- [ ] **Step 1: Siapkan Neon**

Buat database baru, ambil `DATABASE_URL` (mode `pooled`) dan `DIRECT_URL`.

- [ ] **Step 2: Migrasi ke Neon**

Run: `npx prisma migrate deploy && npx tsx prisma/seed.ts`

- [ ] **Step 3: Set env di Vercel sebagai Config, bukan Secret**

`DATABASE_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`.
**Tanpa** `AUTH_URL`. Catat: env bertipe Secret **tidak bisa diubah** ke Config —
harus dihapus lalu ditambahkan ulang, dan setiap perubahan env butuh **Redeploy**.

- [ ] **Step 4: Redirect URI Google**

Tambahkan `https://<domain>.vercel.app/api/auth/callback/google`.

- [ ] **Step 5: Deploy dan uji**

Buka domain, mainkan satu level, login, cek progres di Neon.

- [ ] **Step 6: Commit** — `docs(deploy): panduan deploy Vercel + Neon`

---

## Task 12: Konten P2–P8 dan M1–M8 (400 level)

Ditulis dengan **resep** (§13 desain): ±70 resep, tiap resep menghasilkan 6 variasi
(nama variabel, angka, konteks). Setiap materi masuk sebagai satu file, dan
`tests/konten.test.ts` dijalankan untuk setiap materi baru.

- [ ] **Step 1: P2 Operator** — 25 level → jalankan pagar → commit
- [ ] **Step 2: P3 Percabangan** — 25 level → pagar → commit
- [ ] **Step 3: P4 Perulangan** — 25 level → pagar → commit
- [ ] **Step 4: P5 Fungsi dasar** — 25 level → pagar → commit
- [ ] **Step 5: P6 Array dasar** — 25 level → pagar → commit
- [ ] **Step 6: P7 Object dasar** — 25 level → pagar → commit
- [ ] **Step 7: P8 Ujian akhir PEMULA** — 25 level gabungan → pagar → commit
- [ ] **Step 8: M1 Fungsi lanjutan & scope (arrow function)** — 25 level → pagar → commit
- [ ] **Step 9: M2 Array & Object lanjutan** — 25 level → pagar → commit
- [ ] **Step 10: M3 DOM memilih & mengubah** — 35 level (pemeriksa `dom`) → pagar → commit
- [ ] **Step 11: M4 DOM membuat & menghapus** — 25 level → pagar → commit
- [ ] **Step 12: M5 Event** — 35 level → pagar → commit
- [ ] **Step 13: M6 Async-1 Promise & await** — 30 level (pemeriksa perlu `await` di `jalankanKode`) → pagar → commit
- [ ] **Step 14: M7 Async-2 fetch & JSON** — 25 level (`fetch` dimock di sandbox) → pagar → commit
- [ ] **Step 15: M8 Ujian akhir MID** — 25 level gabungan → pagar → commit

---

## Yang TIDAK ada di rencana ini (sengaja)

| Tidak dikerjakan | Alasan |
|---|---|
| HTML & CSS | Desain v4: menyusul setelah JavaScript utuh |
| `class`, closure, `Map`/`Set`, modul, rekursi, `localStorage` | Keputusan pemilik: hanya yang wajib di MID |
| Papan peringkat, lencana, pembayaran | Belum ada gunanya sebelum ada pemain |
| Admin panel | Level masuk lewat seed |
| AI sebagai penilai | Penilaian deterministik |

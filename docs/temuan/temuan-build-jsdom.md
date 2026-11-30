# Temuan: `npm run build` GAGAL TOTAL karena `jsdom` bocor ke bundel peramban

## Ringkasan

`npm run build` **gagal** dengan 9 galat `Module not found` sebelum
diperbaiki. Bukan satu level yang salah, bukan satu halaman rusak: **seluruh
aplikasi tidak bisa di-deploy**. `tsc --noEmit` DAN `npx vitest run` (36 berkas,
589 tes) sama-sama HIJAU saat build itu merah — karena keduanya berjalan di
Node, tempat `fs`/`net`/`tls` memang ada.

Cacat ini hanya bisa ditemukan dengan **menjalankan build**. Ia sudah ada
sebelum sesi ini dan tidak pernah tertangkap karena gerbang yang dipakai
selama ini hanya `tsc` + `vitest`.

## Gejala terukur

```
$ npm run build
> prisma generate && next build

✓ Running next.config.ts took 50ms
  Creating an optimized production build ...

> Build error occurred
Error: Turbopack build failed with 9 errors:
./node_modules/jsdom/lib/jsdom/living/xhr/XMLHttpRequest-impl.js:4:23
Error: Module not found: Can't resolve 'child_process'
Error: Module not found: Can't resolve 'fs'        (x3)
Error: Module not found: Can't resolve 'net'       (x3)
Error: Module not found: Can't resolve 'tls'       (x2)

Import traces:
  #1 [externals-tracing]:
    ./node_modules/jsdom/lib/api.js [externals-tracing]
    [externals]/jsdom [external]
    ./src/lib/periksa-dom.ts [Client Component SSR]
    ./src/lib/periksa.ts [Client Component SSR]
    ./src/components/HalamanLevel.tsx [Client Component SSR]

  #2 [Client Component Browser]:
    ./node_modules/jsdom/lib/api.js [Client Component Browser]
    ./src/lib/periksa-dom.ts [Client Component Browser]
    ./src/lib/periksa.ts [Client Component Browser]
    ./src/components/HalamanLevel.tsx [Client Component Browser]
```

## Sebab

`src/lib/periksa.ts` dipakai komponen KLIEN (`HalamanLevel.tsx`), dan di
dalamnya ada `await import('./jalankan-uji')`. `jalankan-uji.ts` memuat
`panggung-node.ts`, yang memuat **`jsdom`**. Impor dinamis **tetap** ditelusuri
Turbopack, jadi jsdom ikut ke bundel peramban.

`periksa-dom.ts` punya masalah yang sama: `await import('jsdom')` langsung di
fungsi `urai`.

## Perbaikan yang DIPAKAI

Alias paket untuk kondisi `browser`, sesuai dokumentasi Next.js 16:

```ts
// next.config.ts
turbopack: {
  resolveAlias: {
    jsdom: { browser: './src/lib/modul-kosong.ts' },
  },
},
serverExternalPackages: ['jsdom'],
```

`src/lib/modul-kosong.ts` adalah modul kosong (`export default {}`) tanpa impor
apa pun. Untuk bundel peramban, `jsdom` diganti modul itu; di server, jsdom
tetap dipakai sungguhan lewat `serverExternalPackages`.

**Aman** karena di peramban jsdom memang tidak pernah dipakai: kode pemain di
peramban berjalan di Web Worker dengan `shim-dom.ts`.

## Tiga jalan buntu yang sudah DICOBA dan TERUKUR GAGAL

Dicatat supaya tidak diulang.

### 1. `serverExternalPackages` saja

Tidak cukup. Ia hanya membuat jsdom `[external]` di server; jejaknya tetap
sampai ke bundel peramban lewat komponen klien (lihat trace #2 di atas).

### 2. Men-*alias* berkas kita sendiri

```ts
resolveAlias: {
  'periksa-server': 'periksa-server-kosong',
  './periksa-server': './periksa-server-kosong',
  '@/lib/periksa-server': '@/lib/periksa-server-kosong',
}
```

Build **tetap gagal** dengan 9 galat yang sama. Alias pada berkas kita tidak
mengenai semua bentuk specifier impor dinamis.

### 3. `require` / `createRequire` dengan nama variabel

Tiga variasi dicoba; semuanya gagal:

| Bentuk | Hasil |
|---|---|
| `require(namaVariabel)` | Turbopack tetap menelusuri; build gagal |
| `new Function('n','return require(n)')` | `ReferenceError: require is not defined` — **23 tes merah** |
| `createRequire(import.meta.url)(nama)` | `Cannot find module` — perlu path, bukan URL |
| `createRequire(pathBerkas)(nama + '.ts')` | `Cannot find module './periksa-nama' imported from periksa.ts` — siklus impor |

Pelajarannya: **`require` tidak bisa dipakai di modul ESM yang ditransformasi
Vitest**, dan memaksakannya merusak tes yang tadinya hijau.

### Catatan samping: siklus impor yang nyata

Percobaan #3 sempat memunculkan siklus `periksa.ts` -> `jalankan-uji.ts` ->
`periksa.ts`. Siklus itu **sudah ada sebelum sesi ini** tetapi tidak terlihat
karena Vitest meng-*hoist* impor dengan cara yang menutupinya. Ia bukan
penyebab build gagal, jadi TIDAK diubah di sini — mengubahnya berisiko
menggeser perilaku 589 tes yang hijau tanpa manfaat langsung. Dicatat sebagai
calon pekerjaan terpisah.

## Pagar permanen

`tests/pagar-bundel-peramban.test.ts` (4 tes, < 1 detik) menjaga hal yang
membuat build hijau:

1. `next.config.ts` men-*alias* `jsdom` ke modul kosong untuk `browser`.
2. `src/lib/modul-kosong.ts` ada dan TIDAK mengimpor apa pun.
3. `jsdom` tetap ada di `serverExternalPackages`.
4. Tidak ada berkas di `src/components/` yang mengimpor jsdom langsung.

**Terbukti bergigi**: alias dicabut -> 1 dari 4 merah; dipulihkan -> 4 hijau.

## Perubahan pada gerbang rilis

Gerbang untuk proyek ini **harus** mencakup build:

```
npx tsc --noEmit        tipe
npx vitest run          perilaku + konten
npm run build           SATU-SATUNYA yang menangkap modul Node bocor ke peramban
```

Tanpa baris ketiga, cacat ini bisa kembali dan baru ketahuan saat deploy.

## Hasil sesudah perbaikan

```
npx tsc --noEmit    bersih
npx vitest run      37 berkas, 593 tes, semua lulus
npm run build       ✓ Compiled successfully, 448/448 halaman statis
```

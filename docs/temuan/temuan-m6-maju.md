# Temuan: `await` pada janji yang ditepati timer SELALU menggantung

Cacat keenam di mesin async, ditemukan saat menulis konten M6 (bukan oleh tes).

## Gejala yang terlihat lebih dulu

`scripts/_cari-gantung-salah.ts M6` melaporkan tiga `salahUmum` **menggantung**
(level 2, 3, 3) dan `scripts/_cek-modul.ts M6` **berhenti setelah level 1**
tanpa galat dan tanpa penutup. Yang paling mencurigakan: `_cek-modul.ts` keluar
dengan kode 0, seolah selesai, padahal baru memeriksa satu level.

## Cara saya hampir salah menyimpulkan

Urutan penyelidikan ini penting dicatat, karena tiga kesimpulan pertama SALAH:

| Dugaan | Cara diukur | Hasil | Kesimpulan |
|---|---|---|---|
| Batas waktu `__tunggu` tidak terpasang | `_selidik-batas-tunggu.ts` | `__tunggu` berhenti **303 ms** untuk BATAS=300 | dugaan SALAH, batasnya bekerja |
| `__batasSetTimeout` tidak terlihat di vm | `_selidik-batas-tunggu.ts` uji A | `typeof` = `function` | dugaan SALAH |
| Timer maya yang tidak dimajukan dipakai sebagai batas | `_selidik-penunggu-vm.ts` | timer maya → MENGGANTUNG 1520 ms; timer Node → SELESAI 420 ms | dugaan BENAR **untuk percobaan itu saja** |
| "Tidak ada jalur yang punya batas" | `_selidik-jalur-menggantung.ts` | ketiga jalur "menghabiskan 8 detik" | **SALAH BACA** |

### Mengapa "8 detik" menyesatkan

`Promise.race` di skrip ukur memakai `setTimeout` **Node**. Selama pemeriksaan
menggantung, timer itu memang menyala — jadi angka "8 detik" hanya berarti
"masih menggantung saat diukur", BUKAN "tidak ada batas di dalam". Kesimpulan
yang benar butuh pengukuran yang membedakan *selesai-tetapi-lambat* dari
*tidak-pernah-selesai*. Itu sebabnya `_selidik-jalur-terpisah.ts` mengukur satu
jalur per proses.

## Cacat sebenarnya

`src/lib/panggung-node.ts`, `jalankanDomDiNode`:

```
baris 409:  await fn(...)            // menunggu janji pemain SELESAI
baris 418:  ...picu...
baris 449:  if (tunggu > 0) maju()   // waktu maya BARU dimajukan di sini
```

Pemain menulis:

```js
let nilai = await new Promise(function (selesai) {
  setTimeout(function () { selesai(5) }, 10)
})
```

`selsai` hanya dipanggil oleh tugas timer; tugas timer hanya berjalan bila
`maju()` dipanggil; `maju()` dipanggil sesudah `await fn(...)` selesai. Kedua
arah saling menunggu. **Bukan kasus pinggiran**: `await` pada janji yang
ditepati `setTimeout` adalah bentuk async paling wajar bagi pemula, dan M6
mengajarkannya.

## Bukti terukur

`scripts/_selidik-maju-terlambat.ts` meniru urutan itu persis:

```
== janji ditepati lewat setTimeout (tunggu=100) ==
  maju SESUDAH   3011 ms  MENGGANTUNG
  maju DULU        20 ms  SELESAI: #pesan = "5"

== pembanding: janji TANPA timer ==
  maju SESUDAH      1 ms  SELESAI: #pesan = "5"
  maju DULU         7 ms  SELESAI: #pesan = "5"
```

Dua hal penting dari tabel itu:

1. `maju DULU` memperbaiki kasus timer (3011 ms → 20 ms).
2. Janji **tanpa** timer berhasil di kedua urutan. Jadi perbaikan ini tidak
   boleh mengubah perilaku yang sudah benar — kalau tes lama menjadi merah,
   perbaikannya terlalu jauh.

`scripts/_selidik-jalur-terpisah.ts jsdom` menunjukkan hal yang sama pada
`jalankanDomDiNode` yang sesungguhnya: `janji tidak pernah selesai` dan
`janji ditepati lewat timer` **dua-duanya** menggantung. Artinya pemeriksa tidak
bisa membedakan "pemain lupa menepati janji" dari "pemain benar tetapi timer
tidak pernah dimajukan" — dan dua-duanya berakhir sebagai pemeriksaan yang tidak
pernah menjawab.

## Dampak ke pemain

1. Level M6 yang meng-`await` janji bertimer mustahil diselesaikan, padahal
   kodenya benar di peramban.
2. `salahUmum` yang mengandung janji tak pernah selesai membuat
   `tests/konten.test.ts` **menggantung** (di vitest terlihat sebagai timeout),
   bukan gagal — jauh lebih membingungkan.
3. Laporan galat ke pemain hilang: tidak ada pesan "kode berhenti", hanya layar
   yang tidak pernah memberi jawaban.

## Syarat perbaikan

- Waktu maya harus dimajukan **selagi** kode pemain masih berjalan, bukan
  sesudahnya. Urutan yang benar: jalankan kode (jangan ditunggu) → beri
  kesempatan mencapai `await` pertama → `picu` → `maju(tunggu)` → tunggu janji.
- Harus ada **batas waktu** supaya janji yang benar-benar tidak pernah selesai
  (pemain lupa `selesai()`) menghasilkan "gagal", bukan menggantung.
- Perilaku janji tanpa timer tidak boleh berubah (terukur: 1 ms / 7 ms).
- `tunggu = 0` tidak boleh memajukan waktu (level M5 yang tidak memakai timer).

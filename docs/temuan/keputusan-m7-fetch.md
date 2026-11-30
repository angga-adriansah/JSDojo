# Keputusan: bagaimana M7 mengajarkan `fetch` tanpa internet

`fetch` sengaja TIDAK ada di sandbox (`src/lib/jalankan-uji.ts:330`). Alasannya
benar dan harus dipertahankan: PERIKSA harus di bawah 50 ms, hasilnya harus
sama setiap kali, dan deploy harus aman. Mengizinkan `fetch` sungguhan berarti
sandbox bisa dipakai menghubungi alamat sembarang — itu risiko keamanan dan
sumber hasil yang tidak deterministik.

Tetapi M7 bernama "Async-2: fetch, JSON, error". Jadi pertanyaannya bukan
"boleh atau tidak", melainkan **apa yang sebenarnya diajarkan `fetch`**.

## Yang sebenarnya sulit dari `fetch` — dan tidak butuh internet

| Bagian | Butuh internet? | Bisa diajarkan? |
|---|---|---|
| `await fetch(url)` mengembalikan objek respons | bentuknya saja | ya, dengan tiruan |
| `respons.ok` untuk memeriksa status | tidak | ya |
| `await respons.json()` mengurai teks JSON | tidak | ya |
| `JSON.parse` / `JSON.stringify` | tidak | ya |
| `try/catch` menangani jaringan gagal | tidak | ya |
| Objek bersarang: `data.items[0].nama` | tidak | ya |
| Menampilkan hasil ke DOM | tidak | ya |

Seluruh materi M7 ada di kolom "tidak". Yang benar-benar butuh internet hanyalah
**pengiriman paketnya**, dan itu bukan yang diuji soal mana pun.

## Keputusan

**Tiruan `fetch` diperlakukan seperti timer maya.** Alasannya sama persis:

- timer maya sudah dipakai (`__setTimeoutMaya`, `__majuWaktu`) justru supaya
  urutan bisa diuji tanpa bergantung waktu dinding;
- `fetch` tiruan memberi respons yang SAMA setiap kali, dengan status dan isi
  yang ditentukan soal — jadi pemeriksaannya bisa tepat;
- tidak ada jalur keluar jaringan sama sekali, sehingga tetap aman di-deploy.

Bentuk yang dipakai:

```js
let respons = await fetch("/api/burung")
if (!respons.ok) { ... }
let data = await respons.json()
document.querySelector("#nama").textContent = data.nama
```

`fetch` tiruan menerima path yang HANYA ada di daftar soal. Path lain menolak
dengan galat jaringan — itu justru dipakai tahap "menangani kegagalan", dan
mengajarkan bahwa `await fetch` bisa gagal.

## Yang TIDAK boleh dilakukan

1. **Memakai `fetch` sungguhan** — melanggar syarat PERIKSA < 50 ms, hasil tidak
   deterministik, dan membuka jalur keluar jaringan dari sandbox.
2. **Mengajarkan `fetch` sebagai "hanya bentuk"** tanpa pernah dijalankan —
   pemain akan menghafal tanpa melihat akibatnya. Setiap level harus
   MENJALANKAN kodenya, dan hasilnya harus terlihat di adegan.
3. **Menyembunyikan batasnya.** Sama seperti M6 mengajarkan "`await` pada timer
   menggantung" apa adanya, M7 harus menyebut bahwa ini `fetch` tiruan dengan
   daftar alamat yang disediakan soal.

## Pagar yang akan dipasang

1. Setiap alamat yang disebut `solusiAcuan` M7 harus ada di daftar tiruan level
   itu — kalau tidak, ia menolak dan levelnya tidak bisa lulus.
2. Alamat yang TIDAK ada harus benar-benar menolak (dipakai menguji `catch`).
3. Pemeriksa memakai dua kondisi nilai suntikan seperti M6, supaya jawaban
   "tulis mati" gagal.

## Urutan kerja

Mesin dulu (tiruan `fetch` + pagarnya), baru 25 level. Membalik urutannya sudah
dua kali berakhir dengan 20 `salahUmum` dan 11 skor yang salah — konten yang
ditulis sebelum mesinnya terukur akan menguji sesuatu yang tidak ada.

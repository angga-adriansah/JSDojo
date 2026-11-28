/*
 * TES: ADEGAN HARUS MENGGAMBARKAN TUJUAN SOALNYA.
 *
 * ==================================================================
 * KENAPA TES INI ADA — DAN KENAPA IA TIDAK BOLEH DIHAPUS
 * ==================================================================
 *
 * Pemilik menegur:
 *   "harus sesuai materi adegannya, kamu reset dulu, itu soalnya tujuannya
 *    untuk menampilkan apa, baru kemudian tentukan dan buat, jangan gunakan apa
 *    yang saya bilang, bilang apel, apel semua kamu buat"
 *
 * Teguran itu benar, dan bentuk kesalahannya sangat mudah terulang karena
 * dulu TERLIHAT benar. Pola lamanya: pakai panjang teks/angka sebagai JUMLAH
 * hewan. Akibatnya:
 *
 *   `nama = "Budi"`   → 4 kelinci   (kelinci tak ada di soal)
 *   `sudahLogin=false`→ 0 bunga     (adegan KOSONG padahal kode benar)
 *   `total = 45000`   → 10 ulat     (angka salah, hanya sisa 10)
 *
 * Semua itu lolos `tsc` dan lolos tes lama, karena tes lama hanya memeriksa
 * "jumlah makhluk == nilai variabel". Yang tidak pernah diperiksa adalah
 * pertanyaan yang sebenarnya: APAKAH GAMBAR INI MENGAJARKAN SOAL INI?
 *
 * Tes ini mengunci tiga kemampuan yang menggantikannya:
 *   1. `tag`   — teks ditampilkan sebagai LABEL, bukan sebagai jumlah makhluk.
 *   2. `wujud` — dua keadaan (boolean) mengubah RUPA, bukan jumlah, sehingga
 *               `false` TIDAK menghasilkan adegan kosong.
 *   3. `variabelAngka` — hasil hitungan ditulis APA ADANYA, tidak dipotong
 *               `BATAS_MAKHLUK`, karena 45000 bukan berarti "45 ribu hewan".
 */
import { describe, expect, it } from 'vitest'

import { BATAS_MAKHLUK, BATAS_TAG, hitungAdegan, type ResepAdegan } from '@/lib/adegan'

const dasar: ResepAdegan = {
  pesan: 'Orang ini belum punya nama.',
  makhluk: [{ jenis: 'manusia', jumlah: 1, baris: 2, tag: 'nama' }],
  variabelUtama: 'nama',
  gerak: 'muncul',
}

describe('tag — teks ditampilkan sebagai label, bukan jumlah', () => {
  it('menuliskan isi variabel sebagai tag di atas makhluk', () => {
    const hasil = hitungAdegan(dasar, { nama: 'Budi' })
    expect(hasil.makhluk[0].tag).toBe('Budi')
  })

  it('TIDAK mengubah jumlah makhluk, berapa pun panjang teksnya', () => {
    // Inilah inti koreksinya: "Budi" (4 huruf) dulu menjadi 4 kelinci.
    for (const nama of ['A', 'Budi', 'Siti Rahmawati', 'x'.repeat(40)]) {
      const hasil = hitungAdegan(dasar, { nama })
      expect(hasil.makhluk[0].jumlah).toBe(1)
    }
  })

  it('memotong teks yang terlalu panjang supaya tidak menutupi adegan', () => {
    const hasil = hitungAdegan(dasar, { nama: 'x'.repeat(40) })
    expect(hasil.makhluk[0].tag).toHaveLength(BATAS_TAG + 1) // +1 untuk "…"
    expect(hasil.makhluk[0].tag?.endsWith('…')).toBe(true)
  })

  it('tidak memberi tag bila variabelnya belum terbaca', () => {
    // Keadaan awal: pemain belum menulis kode. Tag kosong itu BENAR —
    // yang salah adalah menampilkan makhluk dengan nama karangan.
    expect(hitungAdegan(dasar, {}).makhluk[0].tag).toBeUndefined()
  })

  it('hanya memberi tag pada SATU makhluk, bukan semua', () => {
    // Tiga orang bertag "BUDI" terbaca sebagai kesalahan gambar. Tapi satu
    // entri dengan jumlah 3 memang menghasilkan SATU tag — jadi yang diuji di
    // sini adalah: bila ada BEBERAPA entri bertag, hanya entri pertama yang
    // dapat tag.
    const hasil = hitungAdegan(
      {
        ...dasar,
        makhluk: [
          { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'nama' },
          { jenis: 'manusia', jumlah: 1, baris: 2, tag: 'nama' },
        ],
      },
      { nama: 'Budi' },
    )
    const bertag = hasil.makhluk.filter((m) => m.tag !== undefined)
    expect(bertag).toHaveLength(1)
    expect(bertag[0].tag).toBe('Budi')
  })
})

describe('wujud — boolean mengubah RUPA, bukan jumlah', () => {
  const lampu: ResepAdegan = {
    pesan: 'Boolean hanya punya dua nilai.',
    makhluk: [
      {
        jenis: 'lampu',
        jumlah: 1,
        baris: 2,
        tag: 'sudahLogin',
        wujud: { false: 'lampuMati', true: 'lampuNyala' },
      },
    ],
    variabelUtama: 'sudahLogin',
  }

  it('false menghasilkan lampu mati, BUKAN adegan kosong', () => {
    // Kesalahan lama: `jumlah: 'sudahLogin'` → Number(false) = 0 → nol bunga,
    // sehingga pemain menulis kode BENAR dan melihat adegan kosong.
    const hasil = hitungAdegan(lampu, { sudahLogin: false })
    expect(hasil.makhluk).toHaveLength(1)
    expect(hasil.makhluk[0].jumlah).toBe(1)
    expect(hasil.makhluk[0].wujud).toBe('lampuMati')
  })

  it('true menyalakan lampu yang sama', () => {
    expect(hitungAdegan(lampu, { sudahLogin: true }).makhluk[0].wujud).toBe('lampuNyala')
  })

  it('tanpa nilai, wujud dibiarkan kosong sehingga penggambar memakai bentuk dasar', () => {
    expect(hitungAdegan(lampu, {}).makhluk[0].wujud).toBeUndefined()
  })
})

describe('variabelAngka — hasil hitungan ditulis apa adanya', () => {
  const hitung: ResepAdegan = {
    pesan: 'Total harganya muncul di papan.',
    makhluk: [{ jenis: 'keranjang', jumlah: 1, baris: 2 }],
    variabelUtama: 'total',
    variabelAngka: 'total',
  }

  it('menampilkan 45000 utuh, tidak dipotong BATAS_MAKHLUK', () => {
    expect(hitungAdegan(hitung, { total: 45000 }).tagAngka).toBe('45000')
  })

  it('angka jauh di atas batas makhluk tetap utuh', () => {
    const besar = BATAS_MAKHLUK * 100000
    expect(hitungAdegan(hitung, { total: besar }).tagAngka).toBe(String(besar))
  })

  it('menangani nol sebagai nilai yang sah, bukan "kosong"', () => {
    // Soal L14 mengajarkan justru ini: 0 adalah angka, bukan undefined.
    expect(hitungAdegan(hitung, { stok: 0, total: 0 }).tagAngka).toBe('0')
  })

  it('kosong bila variabelnya belum terbaca', () => {
    expect(hitungAdegan(hitung, {}).tagAngka).toBeNull()
  })

  it('tidak ikut memotong jumlah makhluk menjadi angka besar', () => {
    const hasil = hitungAdegan(hitung, { total: 45000 })
    expect(hasil.makhluk[0].jumlah).toBe(1)
  })
})

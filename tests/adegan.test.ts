/*
 * TES LAPISAN ADEGAN — objek makhluk hidup yang dikendalikan kode pemain.
 *
 * Kenapa tes ini ada: `hitungAdegan` adalah satu-satunya tempat yang
 * menerjemahkan nilai variabel pemain menjadi gambar. Kalau ia salah, seluruh
 * pengalaman "game" rusak — dan rusaknya halus, bukan meledak:
 *
 *   - Nilai negatif sempat akan menggambar "minus tiga apel".
 *   - Nilai 999999 sempat akan membekukan peramban.
 *   - Variabel yang tidak terbaca sempat membuat kanvas kosong tanpa penjelasan,
 *     sehingga pemain mengira aplikasinya rusak.
 *
 * Tes ini mengunci ketiga hal itu, plus kejujuran penghitung: kanvas hanya
 * memuat BATAS_MAKHLUK bentuk, tetapi angka yang DITAMPILKAN harus angka asli.
 */
import { describe, expect, it } from 'vitest'

import { BATAS_MAKHLUK, hitungAdegan, type ResepAdegan } from '@/lib/adegan'

const resep = (lebih: Partial<ResepAdegan> = {}): ResepAdegan => ({
  pesan: 'Setiap apel muncul dari nilai variabel apel.',
  variabelUtama: 'apel',
  makhluk: [{ jenis: 'apel', jumlah: 'apel', baris: 2 }],
  gerak: 'muncul',
  ...lebih,
})

describe('hitungAdegan', () => {
  it('menerjemahkan nilai variabel menjadi jumlah makhluk', () => {
    const hasil = hitungAdegan(resep(), { apel: 6 })
    expect(hasil.makhluk).toHaveLength(1)
    expect(hasil.makhluk[0].jenis).toBe('apel')
    expect(hasil.makhluk[0].jumlah).toBe(6)
    expect(hasil.makhluk[0].jumlahSebenar).toBe(6)
  })

  it('menampilkan nilai variabel sebagai teks untuk dibaca pemain', () => {
    expect(hitungAdegan(resep(), { apel: 6 }).nilaiUtama).toBe('6')
    expect(hitungAdegan(resep(), { apel: 'enam' }).nilaiUtama).toBe('enam')
  })

  it('mengosongkan nilaiUtama bila variabel belum ada', () => {
    // `null`, BUKAN string "undefined": panel menampilkannya sebagai "?" dan
    // pemain langsung paham variabelnya belum diisi.
    expect(hitungAdegan(resep(), {}).nilaiUtama).toBeNull()
  })

  it('tidak menggambar makhluk untuk nilai nol', () => {
    // Lima level P1 mengajarkan "nol itu bukan kosong". Adegan nol makhluk
    // adalah jawaban yang benar di sana — bukan adegan rusak.
    expect(hitungAdegan(resep(), { apel: 0 }).makhluk).toHaveLength(0)
  })

  it('tidak menggambar makhluk untuk nilai negatif', () => {
    expect(hitungAdegan(resep(), { apel: -3 }).makhluk).toHaveLength(0)
  })

  it('memotong jumlah gambar tetapi MELAPORKAN angka sebenarnya', () => {
    const hasil = hitungAdegan(resep(), { apel: 17 })
    expect(hasil.makhluk[0].jumlah).toBe(BATAS_MAKHLUK)
    // Ini bagian yang menjaga kejujuran: pemain menulis 17, penghitung harus
    // tetap berkata 17 walau kanvas hanya memuat 10.
    expect(hasil.makhluk[0].jumlahSebenar).toBe(17)
  })

  it('memakai jumlah bawaan saat variabel belum terbaca', () => {
    const hasil = hitungAdegan(resep(), {}, { apel: 3 })
    expect(hasil.makhluk[0].jumlah).toBe(3)
  })

  it('mengabaikan makhluk bila variabel tidak terbaca dan tidak ada bawaan', () => {
    expect(hitungAdegan(resep(), {}).makhluk).toHaveLength(0)
  })

  it('menjaga makhluk berjumlah TETAP tetap muncul', () => {
    // Hiasan latar (pohon, rumput) tidak bergantung pada variabel apa pun.
    const hasil = hitungAdegan(
      resep({ makhluk: [{ jenis: 'pohonApel', jumlah: 2, baris: 0 }] }),
      {},
    )
    expect(hasil.makhluk[0].jumlah).toBe(2)
  })

  it('membulatkan ke bawah angka pecahan', () => {
    // Pembagian (mis. rata-rata) menghasilkan pecahan. Setengah apel tidak ada.
    expect(hitungAdegan(resep(), { apel: 6.9 }).makhluk[0].jumlah).toBe(6)
  })

  it('menerima teks angka sebagai jumlah', () => {
    // `let apel = "6"` tetap harus tampil enam apel, supaya pemain melihat
    // akibatnya sendiri ketika tipe datanya salah.
    expect(hitungAdegan(resep(), { apel: '6' }).makhluk[0].jumlah).toBe(6)
  })

  it('menghitung jumlah dari PANJANG TEKS bila variabelTeks diisi', () => {
    // Level P1 yang memeriksa variabel teks (`judul = "Belajar JS"`) tetap
    // harus menggerakkan adegan. Tanpa ini, adegan di level seperti itu hanya
    // hiasan: kode benar tetapi tidak ada yang berubah.
    const hasil = hitungAdegan(
      resep({
        variabelTeks: 'nama',
        makhluk: [{ jenis: 'kupuKupu', jumlah: 'nama', baris: 1 }],
      }),
      { nama: 'Siti Rahma' },
    )
    // "Siti Rahma" = 10 huruf (spasi dihitung, karena spasi juga diketik).
    expect(hasil.makhluk[0].jumlahSebenar).toBe(10)
  })

  it('memakai bawaan bila teks kosong', () => {
    const hasil = hitungAdegan(
      resep({
        variabelTeks: 'nama',
        makhluk: [{ jenis: 'kupuKupu', jumlah: 'nama', baris: 1 }],
      }),
      { nama: '' },
      { nama: 3 },
    )
    expect(hasil.makhluk[0].jumlah).toBe(3)
  })

  it('menandai makhluk yang jumlahnya berasal dari variabel', () => {
    // Bug yang terukur: penghitung panel menjumlahkan SEMUA makhluk, jadi
    // `umur = 17` dengan 2 pohon + 3 bunga tampil "22 makhluk" — pemain
    // mengira kodenya salah. Penanda ini yang membedakan hasil kode dari latar.
    const hasil = hitungAdegan(
      resep({
        makhluk: [
          { jenis: 'pohonApel', jumlah: 2, baris: 0 },
          { jenis: 'apel', jumlah: 'apel', baris: 2 },
          { jenis: 'bunga', jumlah: 3, baris: 2 },
        ],
      }),
      { apel: 17 },
    )
    const apel = hasil.makhluk.find((m) => m.jenis === 'apel')
    const pohon = hasil.makhluk.find((m) => m.jenis === 'pohonApel')
    expect(apel?.dariVariabel).toBe(true)
    expect(apel?.jumlahSebenar).toBe(17)
    expect(pohon?.dariVariabel).toBe(false)
  })

  it('memakai baris default 2 (depan) bila tidak disebutkan', () => {
    const hasil = hitungAdegan(
      resep({ makhluk: [{ jenis: 'rumput', jumlah: 1 }] }),
      {},
    )
    expect(hasil.makhluk[0].baris).toBe(2)
  })

  it('mempertahankan pesan dan gerak dari resep', () => {
    const hasil = hitungAdegan(resep({ gerak: 'tumbuh' }), { apel: 1 })
    expect(hasil.pesan).toContain('variabel apel')
    expect(hasil.gerak).toBe('tumbuh')
  })

  it('memakai gerak "muncul" bila resep tidak menentukan', () => {
    const r = resep()
    delete (r as { gerak?: string }).gerak
    expect(hitungAdegan(r, { apel: 1 }).gerak).toBe('muncul')
  })
})

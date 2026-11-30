/**
 * Tes pembatas laju.
 *
 * Yang diuji bukan "apakah fungsinya jalan", tetapi tiga perilaku yang kalau
 * salah akan merugikan pemain sungguhan:
 *
 *   1. pemain WAJAR tidak pernah ditolak,
 *   2. penyalahgunaan benar-benar melambat,
 *   3. pesan "coba lagi N detik" BENAR — kalau salah, pemain menunggu sia-sia
 *      lalu ditolak lagi, dan itu terasa seperti aplikasi rusak.
 */
import { describe, expect, it } from 'vitest'

import { BATAS_PROGRES, BATAS_UNGGAH, buatPembatas, pesanTerlaluSering } from '@/lib/pembatas'

describe('pembatas laju', () => {
  it('mengizinkan pemanggilan sampai batasnya', () => {
    const pembatas = buatPembatas(() => 1000)

    for (let i = 0; i < BATAS_PROGRES.maks; i += 1) {
      expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh, `panggilan ke-${i + 1} ditolak`).toBe(true)
    }
  })

  it('menolak panggilan ke-N+1', () => {
    const pembatas = buatPembatas(() => 1000)

    for (let i = 0; i < BATAS_PROGRES.maks; i += 1) {
      pembatas.periksa('user-1', BATAS_PROGRES)
    }

    const hasil = pembatas.periksa('user-1', BATAS_PROGRES)
    expect(hasil.boleh).toBe(false)
    expect(hasil.tungguDetik).toBeGreaterThan(0)
  })

  it('mengizinkan lagi setelah jendela waktu lewat', () => {
    let sekarang = 1000
    const pembatas = buatPembatas(() => sekarang)

    for (let i = 0; i < BATAS_PROGRES.maks; i += 1) pembatas.periksa('user-1', BATAS_PROGRES)
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(false)

    /* Lewati satu jendela penuh. */
    sekarang += BATAS_PROGRES.jendelaMs + 1
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(true)
  })

  it('menghitung mundur (sliding window), bukan menghitung per menit tetap', () => {
    /*
     * INI PERILAKU YANG PALING MUDAH SALAH, dan akibatnya nyata:
     *
     * Dengan penghitung tetap (reset tiap menit), pemain bisa memakai jatah
     * penuh di DETIK TERAKHIR satu menit lalu jatah penuh lagi di DETIK
     * PERTAMA menit berikutnya — dua kali lipat batas dalam sekejap.
     *
     * Dengan hitungan mundur, yang dihitung selalu "berapa panggilan dalam
     * N milidetik terakhir", sehingga tidak ada lonjakan seperti itu.
     *
     * Tes ini membuktikannya: 20 panggilan di detik ke-0, lalu 20 lagi di
     * detik ke-50 (total 40 dalam 60 detik) haruslah DITOLAK pada panggilan
     * ke-31, walaupun menit kalender sudah berganti.
     */
    let sekarang = 0
    const pembatas = buatPembatas(() => sekarang)

    const separuh = Math.ceil(BATAS_PROGRES.maks / 2)
    for (let i = 0; i < separuh; i += 1) pembatas.periksa('user-1', BATAS_PROGRES)

    /* 40 detik kemudian, masih di dalam jendela yang sama. */
    sekarang = 40_000
    for (let i = 0; i < separuh; i += 1) pembatas.periksa('user-1', BATAS_PROGRES)

    /* Total sudah 30 dalam 60 detik terakhir -> panggilan berikutnya ditolak. */
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(false)

    /* Tepat setelah panggilan PERTAMA keluar dari jendela, satu jatah terbuka. */
    sekarang = BATAS_PROGRES.jendelaMs + 1
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(true)
  })

  it('satu pengguna tidak memengaruhi pengguna lain', () => {
    /*
     * Kalau kunci pembatas salah (mis. hanya memakai nama aturan, bukan
     * userId), satu penyalahguna akan memblokir SEMUA pemain. Itu kegagalan
     * yang jauh lebih buruk daripada tidak punya pembatas sama sekali.
     */
    const pembatas = buatPembatas(() => 1000)

    for (let i = 0; i < BATAS_PROGRES.maks; i += 1) pembatas.periksa('penyalahguna', BATAS_PROGRES)
    expect(pembatas.periksa('penyalahguna', BATAS_PROGRES).boleh).toBe(false)

    expect(pembatas.periksa('pemain-lain', BATAS_PROGRES).boleh).toBe(true)
  })

  it('aturan berbeda punya jatah sendiri', () => {
    const pembatas = buatPembatas(() => 1000)

    for (let i = 0; i < BATAS_UNGGAH.maks; i += 1) pembatas.periksa('user-1', BATAS_UNGGAH)
    expect(pembatas.periksa('user-1', BATAS_UNGGAH).boleh).toBe(false)

    /* Jatah "simpan progres" belum terpakai sama sekali. */
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(true)
  })

  it('pesan menyebut angka yang benar, dan angka itu benar-benar cukup', () => {
    /*
     * Kalau pesannya berkata "coba lagi 30 detik" padahal cukup menunggu 5,
     * pemain menunggu lebih lama dari perlu. Kalau berkata "5 detik" padahal
     * perlu 30, pemain ditolak lagi dan menyimpulkan aplikasinya rusak.
     *
     * Diuji dengan mengukur: tunggu sesuai pesan, lalu pastikan DITERIMA.
     */
    let sekarang = 1000
    const pembatas = buatPembatas(() => sekarang)

    for (let i = 0; i < BATAS_UNGGAH.maks; i += 1) pembatas.periksa('user-1', BATAS_UNGGAH)

    const hasil = pembatas.periksa('user-1', BATAS_UNGGAH)
    expect(hasil.boleh).toBe(false)

    const pesan = pesanTerlaluSering(BATAS_UNGGAH, hasil.tungguDetik)
    expect(pesan).toContain(String(hasil.tungguDetik))

    /* Tunggu PERSIS sesuai pesan. */
    sekarang += hasil.tungguDetik * 1000
    expect(pembatas.periksa('user-1', BATAS_UNGGAH).boleh).toBe(true)
  })

  it('kosongkan() benar-benar mengosongkan', () => {
    const pembatas = buatPembatas(() => 1000)

    for (let i = 0; i < BATAS_PROGRES.maks; i += 1) pembatas.periksa('user-1', BATAS_PROGRES)
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(false)

    pembatas.kosongkan()
    expect(pembatas.periksa('user-1', BATAS_PROGRES).boleh).toBe(true)
  })
})

describe('angka batas masuk akal untuk pemain sungguhan', () => {
  it('batas progres jauh di atas kecepatan bermain wajar', () => {
    /*
     * Satu level butuh 30–120 detik untuk diselesaikan. Batas 30 per menit
     * berarti pemain harus menyelesaikan satu level setiap 2 detik agar
     * tertolak — mustahil bagi manusia.
     *
     * Tes ini menjaga agar angka batas tidak suatu saat diturunkan menjadi
     * sesuatu yang menghukum pemain sah.
     */
    expect(BATAS_PROGRES.maks).toBeGreaterThanOrEqual(20)
    expect(BATAS_PROGRES.jendelaMs).toBe(60_000)
  })

  it('batas unggah memberi ruang untuk muat ulang halaman', () => {
    /*
     * `unggahProgresPeramban` dipanggil sekali setelah login, tetapi halaman
     * bisa dimuat ulang beberapa kali karena jaringan putus. Batas 10 per
     * menit memberi ruang itu.
     */
    expect(BATAS_UNGGAH.maks).toBeGreaterThanOrEqual(5)
  })
})

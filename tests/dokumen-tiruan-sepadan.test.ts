/*
 * PAGAR: DOKUMEN TIRUAN (jalur vm) HARUS PUNYA METODE YANG SAMA DENGAN SHIM.
 *
 * ==================================================================
 * CACAT YANG DICEGAH — TERJADI EMPAT KALI DALAM SATU HARI
 * ==================================================================
 *
 * `jalankan-uji.ts` punya `buatDokumenTiruan()` yang dipakai jalur `vm` supaya
 * baris DOM pemain tidak melempar sebelum pengambil variabel berjalan. Berkas
 * itu TIDAK BISA mengimpor `shim-dom.ts` (bentuknya string JS untuk Web
 * Worker), jadi daftar metodenya ditulis ulang — dan daftar yang ditulis ulang
 * menyimpang. Terukur, semuanya muncul sebagai "kode pemain salah" padahal
 * jawabannya BENAR:
 *
 *   M3 L11  classList.toggle is not a function
 *   M3 L20  Cannot set properties of undefined (setting 'textContent')
 *   M4 L7   menu.insertBefore is not a function
 *   M5 L24  #kotak berubah "Merah" (removeEventListener tidak mencabut)
 *
 * KENAPA MEMBANDINGKAN OBJEK, BUKAN TEKS BERKAS: percobaan pertama membaca
 * sumber dengan regex, dan hasilnya SELALU lulus — termasuk ketika sebuah
 * metode sengaja dihapus. Pagar yang tidak bisa gagal tidak menjaga apa pun.
 * Buktinya ada di `scripts/_uji-pagar-tiruan.mjs`, yang menyuntikkan cacat ke
 * salinan berkas dan memastikan tes ini GAGAL.
 */
import { describe, expect, it } from 'vitest'
import { buatDokumenTiruan } from '@/lib/jalankan-uji'
import { SKRIP_SHIM_DOM } from '@/lib/sandbox/shim-dom'

/**
 * Nama metode pada elemen shim, diambil dari objek sungguhan.
 *
 * `SKRIP_SHIM_DOM` adalah program yang memasang timer maya di lingkup global
 * saat dijalankan. Tes ini tidak memakai timer, dan shim hanya dipakai di sini
 * untuk membaca daftar metode.
 */
function metodeShim(): Set<string> {
  const fn = new Function(`${SKRIP_SHIM_DOM}\nreturn shimBuatDokumen;`)
  const buat = fn() as (html: string) => Record<string, unknown>
  const dokumen = buat('<p id="satu">satu</p><p class="dua">dua</p>')
  const el = (dokumen.querySelector as (s: string) => Record<string, unknown>)('#satu')

  const hasil = new Set<string>()
  for (const kunci of Object.keys(el)) {
    if (typeof el[kunci] === 'function') hasil.add(kunci)
  }
  return hasil
}

/** Nama metode pada simpul dokumen tiruan, juga dari objek sungguhan. */
function metodeTiruan(): Set<string> {
  const dokumen = buatDokumenTiruan()
  const el = (dokumen.querySelector as (s: string) => Record<string, unknown>)('#satu')

  const hasil = new Set<string>()
  for (const kunci of Object.keys(el)) {
    if (typeof el[kunci] === 'function') hasil.add(kunci)
  }
  /*
    `getElementsByClassName` sengaja dilewati dari PERBANDINGAN arah sebaliknya
    (dokumen tiruan -> shim), bukan dari arah ini: shim tidak menyediakannya
    sebagai metode elemen, jadi ia tidak akan muncul di `metodeShim()`.
  */
  return hasil
}

describe('dokumen tiruan sepadan dengan shim peramban', () => {
  it('shim dan dokumen tiruan sama-sama menghasilkan metode yang bisa diukur', () => {
    /*
      Penjaga bagi TES INI SENDIRI. Kalau salah satu sisi tidak menghasilkan
      apa pun, perbandingan di bawah akan lulus secara palsu — persis cacat yang
      membuat percobaan pertama tidak berguna.
    */
    expect(metodeShim().size, 'shim tidak menghasilkan metode — tes tidak mengukur apa-apa').toBeGreaterThan(5)
    expect(metodeTiruan().size, 'dokumen tiruan tidak menghasilkan metode').toBeGreaterThan(5)
  })

  it('setiap metode elemen di shim ADA di dokumen tiruan', () => {
    const shim = metodeShim()
    const tiruan = metodeTiruan()

    const hilang = [...shim].filter((m) => !tiruan.has(m))
    expect(
      hilang,
      `Metode ini ada di shim peramban tetapi TIDAK ada di buatDokumenTiruan ` +
        `(jalankan-uji.ts): ${hilang.join(', ')}. Pemain menulis untuk shim, ` +
        `jadi metode yang hilang di sini membuat solusi acuan gagal di rapor ` +
        `padahal benar di layar.`,
    ).toEqual([])
  })
})

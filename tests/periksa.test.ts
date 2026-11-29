/**
 * Tes penilai jawaban.
 *
 * YANG DIJAGA DI SINI BUKAN SEKADAR "FUNGSINYA JALAN", TETAPI TIGA SIFAT YANG
 * PERNAH SALAH DI PROYEK SEJENIS:
 *
 *   1. Urutan keluaran console diperiksa sebagai URUTAN. Kalau hanya
 *      dibandingkan sebagai himpunan, soal "cetak 3,2,1" akan meloloskan
 *      "1,2,3" dan pemain belajar hal yang keliru.
 *   2. Tipe data diperiksa. `"3"` bukan `3` — itu inti materi P1.
 *   3. Produksi tidak pernah mengeksekusi kode pemain. Berkas `periksa.ts`
 *      tidak boleh memuat `new Function`/`eval`, dan `jalankan-uji.ts` tidak
 *      boleh diimpor dari `src/app/`.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { jalankanPemeriksa } from '@/lib/periksa'
import { periksaDom } from '@/lib/periksa-dom'

const AKAR = path.resolve(__dirname, '..')

describe('pemeriksa console', () => {
  it('lulus bila keluaran sama persis dan berurutan', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'console', urutan: ['1', '2', '3'] }, '', {
      log: ['1', '2', '3'],
    })
    expect(hasil.lulus).toBe(true)
  })

  it('GAGAL bila hanya urutannya tertukar — bukan dibandingkan sebagai himpunan', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'console', urutan: ['3', '2', '1'] }, '', {
      log: ['1', '2', '3'],
    })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('ke-1')
  })

  it('GAGAL bila keluaran kurang', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'console', urutan: ['1', '2'] }, '', { log: ['1'] })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('berhenti lebih awal')
  })

  it('GAGAL bila keluaran berlebih', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'console', urutan: ['1'] }, '', { log: ['1', '2'] })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('tidak ada')
  })

  it('GAGAL bila kode melempar galat, dengan pesan galatnya', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'console', urutan: ['1'] }, '', {
      log: [],
      galat: 'x is not defined',
    })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('x is not defined')
  })
})

describe('pemeriksa nilai', () => {
  it('lulus bila nilai dan tipe sama', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'umur', harapan: 17 }, '', {
      log: [],
      nilai: { umur: 17 },
    })
    expect(hasil.lulus).toBe(true)
  })

  it('GAGAL bila nilainya sama tapi tipenya beda ("17" vs 17)', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'umur', harapan: 17 }, '', {
      log: [],
      nilai: { umur: '17' },
    })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('tipe')
  })

  it('GAGAL bila variabelnya tidak ada, dan menyebut nama variabelnya', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'total', harapan: 5 }, '', {
      log: [],
      nilai: {},
    })
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('total')
    expect(hasil.pesan).toContain('tidak ditemukan')
  })

  it('membedakan false dari "false"', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'b', harapan: false }, '', {
      log: [],
      nilai: { b: 'false' },
    })
    expect(hasil.lulus).toBe(false)
  })
})

describe('pemain tidak bisa menjawab dengan cara yang tidak diajarkan', () => {
  // Bug yang pernah terjadi: `nama = "Budi"` (tanpa `let`) LULUS pemeriksa
  // `nilai`, karena kode dijalankan di `vm` sehingga penetapan tanpa
  // deklarasi menjadi global dan tetap "ditemukan". Materi P1 mengajarkan
  // `let`, jadi jawaban seperti itu tidak boleh diterima.
  it('penetapan TANPA let/const dianggap variabel tidak ada', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'nama', harapan: 'Budi' }, 'nama = "Budi"\n')
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('tidak ditemukan')
  })

  it('deklarasi dengan let LULUS', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'nama', harapan: 'Budi' }, 'let nama = "Budi"\n')
    expect(hasil.lulus).toBe(true)
  })

  it('let dengan nilai undefined TIDAK dilaporkan sebagai "tidak ditemukan"', async () => {
    const hasil = await jalankanPemeriksa({ tipe: 'nilai', nama: 'alamat', harapan: 'x' }, 'let alamat\n')
    // `let alamat` mendeklarasikan variabelnya, jadi pesannya harus "tipe",
    // bukan "tidak ditemukan". Dua kesalahan ini punya perbaikan berbeda.
    expect(hasil.pesan ?? '').not.toContain('tidak ditemukan')
  })
})

describe('periksaDom', () => {
  it('lulus bila teks elemen sesuai', async () => {
    const hasil = await periksaDom('h1', { teks: 'Halo' }, '<h1>Halo</h1>')
    expect(hasil.lulus).toBe(true)
  })

  it('mengabaikan spasi dan baris baru yang tidak disengaja', async () => {
    const hasil = await periksaDom('h1', { teks: 'Halo Dunia' }, '<h1>\n  Halo   Dunia\n</h1>')
    expect(hasil.lulus).toBe(true)
  })

  it('GAGAL dengan pesan berbeda bila elemennya tidak ada (bukan salah nilai)', async () => {
    const hasil = await periksaDom('h1', { teks: 'Halo' }, '<p>Halo</p>')
    expect(hasil.lulus).toBe(false)
    expect(hasil.pesan).toContain('tidak ada')
  })

  it('memeriksa atribut', async () => {
    expect((await periksaDom('a', { href: '/x' }, '<a href="/x">x</a>')).lulus).toBe(true)
    const salah = await periksaDom('a', { href: '/y' }, '<a href="/x">x</a>')
    expect(salah.lulus).toBe(false)
    expect(salah.pesan).toContain('href')
  })

  it('memeriksa jumlah elemen', async () => {
    expect((await periksaDom('li', { jumlah: 3 }, '<ul><li>1</li><li>2</li><li>3</li></ul>')).lulus).toBe(true)
    expect((await periksaDom('li', { jumlah: 2 }, '<ul><li>1</li><li>2</li><li>3</li></ul>')).lulus).toBe(false)
  })

  it('TIDAK menjalankan skrip di dalam HTML hasil', async () => {
    // Kalau skrip dijalankan, ia akan menulis ke document dan tes ini
    // menangkapnya lewat ketiadaan efek samping.
    const html = '<div id="a"><script>document.title="dibajak"</script>halo</div>'
    await periksaDom('#a', { teks: 'halo' }, html)
    expect(document.title).not.toBe('dibajak')
  })

  /*
    KUNCI HARAPAN KHUSUS — ditambahkan bersama mesin DOM (M3–M5).

    Sebelum ini hanya `teks` dan `jumlah` yang dikenali. `kelas`, `gaya`, dan
    `nilai` dibaca sebagai nama ATRIBUT, sehingga `kelas: 'aktif'` mencari
    atribut bernama "kelas" yang tidak pernah ada (namanya "class"). Akibatnya
    level yang memeriksa kelas SELALU menolak jawaban benar.
  */
  it('memeriksa kelas tanpa peduli urutan dan kelas tambahan', async () => {
    expect((await periksaDom('#a', { kelas: 'aktif' }, '<div id="a" class="kotak aktif">x</div>')).lulus).toBe(true)
    expect((await periksaDom('#a', { kelas: 'aktif besar' }, '<div id="a" class="besar kotak aktif">x</div>')).lulus).toBe(true)
    const kurang = await periksaDom('#a', { kelas: 'aktif' }, '<div id="a" class="kotak">x</div>')
    expect(kurang.lulus).toBe(false)
    expect(kurang.pesan).toContain('aktif')
  })

  it('memeriksa gaya hanya mensyaratkan propertinya terisi', async () => {
    expect((await periksaDom('#a', { gaya: 'color' }, '<div id="a" style="color: merah">x</div>')).lulus).toBe(true)
    // Peramban menormalkan nama warna; nilainya TIDAK dibandingkan huruf per huruf.
    expect((await periksaDom('#a', { gaya: 'color' }, '<div id="a" style="color: rgb(255, 0, 0)">x</div>')).lulus).toBe(true)
    const kosong = await periksaDom('#a', { gaya: 'color' }, '<div id="a">x</div>')
    expect(kosong.lulus).toBe(false)
  })

  it('memeriksa nilai input', async () => {
    expect((await periksaDom('#n', { nilai: 'Budi' }, '<input id="n" value="Budi">')).lulus).toBe(true)
    expect((await periksaDom('#n', { nilai: 'Budi' }, '<input id="n" value="">')).lulus).toBe(false)
  })

  it('jumlah menerima satu wadah yang berisi banyak anak', async () => {
    // Pemain menulis `querySelectorAll('#daftar li').length`; soal bisa memakai
    // selektor `#daftar li` ATAU `#daftar` — keduanya harus setuju.
    expect((await periksaDom('#daftar li', { jumlah: 2 }, '<ul id="daftar"><li>1</li><li>2</li></ul>')).lulus).toBe(true)
    expect((await periksaDom('#daftar', { jumlah: 2 }, '<ul id="daftar"><li>1</li><li>2</li></ul>')).lulus).toBe(true)
  })
})

describe('keamanan: server tidak pernah mengeksekusi kode pemain', () => {
  const berkasProduksi = [
    'src/lib/periksa.ts',
    'src/lib/periksa-dom.ts',
    'src/lib/tipe.ts',
    'src/lib/nilai.ts',
  ]

  it('berkas penilai produksi tidak memuat eval / new Function / node:vm', () => {
    for (const rel of berkasProduksi) {
      let isi: string
      try {
        isi = readFileSync(path.join(AKAR, rel), 'utf8')
      } catch {
        continue // berkas opsional belum ada
      }
      expect(isi, `${rel} memakai eval`).not.toMatch(/\beval\s*\(/)
      expect(isi, `${rel} memakai new Function`).not.toMatch(/new\s+Function\s*\(/)
      expect(isi, `${rel} memakai node:vm`).not.toMatch(/node:vm/)
    }
  })

  it('jalankan-uji.ts TIDAK diimpor dari src/app/ mana pun', () => {
    const appDir = path.join(AKAR, 'src', 'app')
    const temuan: string[] = []

    const jelajah = (dir: string) => {
      for (const nama of readdirSync(dir)) {
        const penuh = path.join(dir, nama)
        if (statSync(penuh).isDirectory()) {
          jelajah(penuh)
          continue
        }
        if (!/\.(ts|tsx)$/.test(nama)) continue
        const isi = readFileSync(penuh, 'utf8')
        if (/jalankan-uji/.test(isi)) temuan.push(path.relative(AKAR, penuh))
      }
    }

    jelajah(appDir)
    expect(temuan, `jalankan-uji diimpor di route: ${temuan.join(', ')}`).toEqual([])
  })
})

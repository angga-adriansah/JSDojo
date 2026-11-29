import { describe, expect, it } from 'vitest'
import { alamatYangDipakai, buatFetchTiruan } from '../src/lib/fetch-tiruan'

/*
 * ==================================================================
 * `fetch` TIRUAN HARUS BERPERILAKU SEPERTI `fetch` SUNGGUHAN
 * ==================================================================
 *
 * Materi M7 mengajarkan `fetch`, jadi tiruannya harus salah di tempat yang SAMA
 * dengan aslinya — kalau tidak, pemain belajar perilaku yang tidak ada di
 * peramban, dan kodenya gagal saat dipakai sungguhan.
 *
 * Tiga hal yang paling sering disalahpahami, dan ketiganya diuji di sini:
 *
 *   1. `fetch` HANYA menolak bila gagal MENGHUBUNGI. Jawaban 404/500 tetap
 *      berupa respons dengan `ok === false` — bukan penolakan.
 *   2. `response.json()` melempar bila isinya bukan JSON sah.
 *   3. `response.ok` benar untuk 2xx saja, bukan "tidak ada galat".
 */

const buku = {
  '/api/burung': { status: 200, isi: { nama: 'Kenari', jumlah: 3 } },
  '/api/rusak': { status: 500, isi: { pesan: 'server mati' } },
  '/api/hilang': { status: 404, isi: { pesan: 'tidak ada' } },
  '/api/bukan-json': { status: 200, isi: null, bukanJson: '<h1>Halaman galat</h1>' },
}

describe('buatFetchTiruan — bentuk respons', () => {
  it('alamat yang dikenal mengembalikan respons dengan ok dan status', async () => {
    const fetch = buatFetchTiruan(buku)
    const r = await fetch('/api/burung')
    expect(r.ok).toBe(true)
    expect(r.status).toBe(200)
  })

  it('status 500 TIDAK menolak — hanya ok menjadi false', async () => {
    const fetch = buatFetchTiruan(buku)
    // Ini inti pelajarannya: `fetch` tidak melempar pada 500.
    const r = await fetch('/api/rusak')
    expect(r.ok).toBe(false)
    expect(r.status).toBe(500)
  })

  it('status 404 juga tidak menolak', async () => {
    const fetch = buatFetchTiruan(buku)
    const r = await fetch('/api/hilang')
    expect(r.ok).toBe(false)
    expect(r.status).toBe(404)
  })

  it('json() mengurai isi menjadi objek', async () => {
    const fetch = buatFetchTiruan(buku)
    const r = await fetch('/api/burung')
    expect(await r.json()).toEqual({ nama: 'Kenari', jumlah: 3 })
  })

  it('text() mengembalikan teks JSON apa adanya', async () => {
    const fetch = buatFetchTiruan(buku)
    const r = await fetch('/api/burung')
    expect(JSON.parse(await r.text())).toEqual({ nama: 'Kenari', jumlah: 3 })
  })

  it('json() melempar bila isinya bukan JSON sah', async () => {
    const fetch = buatFetchTiruan(buku)
    const r = await fetch('/api/bukan-json')
    await expect(r.json()).rejects.toThrow()
  })
})

describe('buatFetchTiruan — alamat asing MENOLAK', () => {
  it('alamat di luar daftar melempar, bukan menggantung', async () => {
    const fetch = buatFetchTiruan(buku)
    await expect(fetch('/api/tidak-ada')).rejects.toThrow(/jaringan gagal/)
  })

  it('penolakan itu bisa ditangkap try/catch — dasar tahap kegagalan', async () => {
    const fetch = buatFetchTiruan(buku)
    let tertangkap = ''
    try {
      await fetch('/api/tidak-ada')
    } catch (e) {
      tertangkap = (e as Error).message
    }
    expect(tertangkap).toContain('jaringan gagal')
  })
})

describe('alamatYangDipakai — pagar soal', () => {
  it('menemukan alamat dalam tanda kutip ganda, tunggal, dan backtick', () => {
    const kode = `await fetch("/api/a")\nawait fetch('/api/b')\nawait fetch(\`/api/c\`)`
    expect(alamatYangDipakai(kode)).toEqual(['/api/a', '/api/b', '/api/c'])
  })

  it('tidak mengulang alamat yang sama', () => {
    expect(alamatYangDipakai(`fetch("/x")\nfetch("/x")`)).toEqual(['/x'])
  })

  it('mengabaikan alamat yang lewat variabel (bukan urusan pagar soal)', () => {
    expect(alamatYangDipakai('fetch(alamat)')).toEqual([])
  })
})

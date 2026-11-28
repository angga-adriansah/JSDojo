import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { SessionProvider } from 'next-auth/react'

import { AjakanMasuk, AMBANG_AJAKAN } from '@/components/AjakanMasuk'

/**
 * MENGUNCI AJAKAN MASUK (keputusan pemilik D2).
 *
 * Aturannya: login TIDAK dipaksa di awal. Pemain boleh bermain tanpa akun, dan
 * baru ditawari setelah menyelesaikan beberapa level — pada titik itu ia sudah
 * punya sesuatu yang berharga untuk disimpan.
 *
 * Yang dijaga di sini bukan tampilannya, melainkan KAPAN ia muncul:
 *   - belum cukup level  → tidak muncul
 *   - sudah cukup level  → muncul
 *   - sudah menolak      → tidak muncul lagi (kalau diulang, ia jadi gangguan)
 *   - sesi belum dibaca  → tidak muncul (kalau muncul lalu hilang, terlihat
 *                          seperti aplikasi berkedip)
 *
 * CATATAN: proyek ini tidak memakai `@testing-library/jest-dom`, jadi tidak ada
 * `toBeInTheDocument`. Pemeriksaan memakai `toBeNull()` / `toBeTruthy()` dan
 * `textContent`, sama seperti tes lain di repo ini.
 */

/** Menyiapkan localStorage tiruan berisi N level selesai. */
function siapkanProgres(jumlahLevel: number, sudahMenolak = false) {
  const level: Record<string, unknown> = {}
  for (let i = 1; i <= jumlahLevel; i += 1) {
    level[`P1-${i}`] = { materi: 'P1', nomor: i, skor: 12, xp: 10, pada: Date.now() }
  }
  window.localStorage.setItem('jsdojo:progres:v1', JSON.stringify({ versi: 1, level }))
  if (sudahMenolak) window.localStorage.setItem('jsdojo:tolak-ajakan-masuk:v1', '1')
}

function renderAjakan(sesi: { user?: { name?: string } } | null = null, nonaktif = false) {
  return render(
    <SessionProvider session={sesi as never}>
      <AjakanMasuk nonaktif={nonaktif} />
    </SessionProvider>,
  )
}

/** Menunggu efek pembacaan `localStorage` selesai berjalan. */
async function tungguEfek() {
  await waitFor(() => expect(window.localStorage.getItem('jsdojo:progres:v1')).toBeTruthy())
  // Satu putaran lagi supaya `setState` dari efek sempat diterapkan.
  await waitFor(() => expect(document.body.textContent).toBeDefined())
}

describe('AjakanMasuk — kapan ajakan boleh muncul', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('ambangnya 5 level, sesuai keputusan D2', () => {
    expect(AMBANG_AJAKAN).toBe(5)
  })

  it('BELUM muncul sebelum ambang tercapai', async () => {
    siapkanProgres(4)
    renderAjakan()
    await tungguEfek()
    expect(screen.queryByText(/Simpan progresmu/i)).toBeNull()
  })

  it('muncul setelah ambang tercapai', async () => {
    siapkanProgres(5)
    renderAjakan()
    expect(await screen.findByText(/Simpan progresmu/i)).toBeTruthy()
  })

  it('menyebut berapa level yang sudah diselesaikan', async () => {
    siapkanProgres(7)
    renderAjakan()
    const teks = await screen.findByText(/Kamu sudah menyelesaikan/i)
    expect(teks.textContent).toContain('7')
  })

  it('TIDAK muncul lagi setelah pemain menolak', async () => {
    /*
      Kalau diulang di setiap level, ajakan berubah menjadi gangguan. Tombol
      "Masuk" di navbar tetap ada kalau ia berubah pikiran.
    */
    siapkanProgres(9, true)
    renderAjakan()
    await tungguEfek()
    expect(screen.queryByText(/Simpan progresmu/i)).toBeNull()
  })

  it('menekan "Nanti saja" menyembunyikannya dan mengingat penolakan', async () => {
    siapkanProgres(6)
    renderAjakan()
    const tombol = await screen.findByRole('button', { name: /Nanti saja/i })
    tombol.click()
    await waitFor(() => expect(screen.queryByText(/Simpan progresmu/i)).toBeNull())
    expect(window.localStorage.getItem('jsdojo:tolak-ajakan-masuk:v1')).toBe('1')
  })

  it('TIDAK muncul untuk pemain yang sudah masuk', async () => {
    // Progresnya sudah tersimpan di akun; menawarkan login akan membingungkan.
    siapkanProgres(20)
    renderAjakan({ user: { name: 'Pemain' } })
    await tungguEfek()
    expect(screen.queryByText(/Simpan progresmu/i)).toBeNull()
  })

  it('TIDAK muncul saat prop nonaktif (mis. baru saja lulus ujian)', async () => {
    siapkanProgres(20)
    renderAjakan(null, true)
    await tungguEfek()
    expect(screen.queryByText(/Simpan progresmu/i)).toBeNull()
  })
})

/*
 * DIAGNOSTIK: kenapa sandbox gagal di build PRODUKSI?
 *
 * Skrip ini sengaja TIDAK menyimpulkan apa pun. Ia hanya menangkap pesan galat
 * UTUH (tanpa dipotong seperti di balon maskot) dan header CSP yang benar-benar
 * diterima dokumen sandbox.
 */
process.loadEnvFile?.('.env.local')

import { chromium } from 'playwright'

const DASAR = process.env.DASAR_UJI ?? 'http://localhost:3000'

async function main() {
  const peramban = await chromium.launch()
  const page = await peramban.newPage()

  const galatKonsol = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') galatKonsol.push(m.text())
  })
  page.on('pageerror', (e) => galatKonsol.push('PAGEERROR: ' + e.message))

  // Tangkap balasan mentah dari sandbox sebelum HalamanLevel mempersingkatnya.
  await page.addInitScript(() => {
    window.__hasilMentah = []
    window.addEventListener('message', (ev) => {
      if (ev.data && ev.data.jenis === 'hasil') {
        window.__hasilMentah.push({
          galat: ev.data.hasil?.galat ?? null,
          log: ev.data.hasil?.log ?? null,
        })
      }
    })
  })

  await page.goto(`${DASAR}/level/P8-1`, { waitUntil: 'load' })
  await page.waitForTimeout(2500)
  await page.addStyleTag({ content: 'nextjs-portal{display:none!important}' })

  await page.click('[data-editor-kode] .cm-content')
  await page.keyboard.press('Control+A')
  await page.keyboard.insertText('let harga = 15000\nlet jumlah = 4\nlet total = harga * jumlah\n')

  await page.getByRole('button', { name: 'JALANKAN & PERIKSA', exact: true }).click()

  // Tunggu balon berisi kabar sungguhan (bukan sapaan awal).
  await page
    .waitForFunction(
      () => {
        const a = document.querySelector('span[data-asisten]')
        if (!a) return false
        const t = (a.textContent ?? '').toLowerCase()
        return (
          t.includes('tepat') ||
          t.includes('benar') ||
          t.includes('lulus') ||
          t.includes('tamat') ||
          t.includes('selesai') ||
          t.includes('salah') ||
          t.includes('coba') ||
          t.includes('terlalu lama') ||
          t.includes('kesalahan')
        )
      },
      { timeout: 30_000 },
    )
    .catch(() => {})

  const balon = await page.evaluate(() => {
    const a = document.querySelector('span[data-asisten]')
    return a ? (a.textContent ?? '').trim() : ''
  })

  const mentah = await page.evaluate(() => window.__hasilMentah ?? [])

  console.log('\n=== BALON MASKOT ===')
  console.log(balon)

  console.log('\n=== HASIL MENTAH DARI SANDBOX ===')
  console.log(JSON.stringify(mentah, null, 2))

  console.log('\n=== GALAT KONSOL PERAMBAN ===')
  for (const g of galatKonsol.slice(0, 20)) console.log('  ' + g)

  await peramban.close()
}

main().catch((e) => {
  console.error('DIAGNOSTIK GAGAL:', e)
  process.exit(1)
})

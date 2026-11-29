/*
 * Menghentikan HANYA proses Hindsight, lalu menyalakannya kembali.
 *
 * ==================================================================
 * KENAPA TIDAK "matikan semua python/node"
 * ==================================================================
 *
 * Mesin ini dipakai untuk banyak hal sekaligus: 9router (port 20128), server
 * Next.js proyek, dan Hindsight sendiri. Mematikan semua proses python/node
 * akan memutus 9router — dan 9router-lah LLM yang dibutuhkan Hindsight,
 * jadi hasilnya daemon tidak akan pernah bisa menyala.
 *
 * Karena itu penyaringan dilakukan DUA kali:
 *   1. proses yang CommandLine-nya menyebut folder hindsight, ATAU
 *   2. proses yang memegang port 9077 (port daemon Hindsight).
 *
 * Proses yang tidak memenuhi keduanya tidak disentuh.
 */
import { execFileSync, spawn } from 'node:child_process'

const PORT = 9077

function daftarProses() {
  const keluaran = execFileSync(
    'powershell',
    [
      '-NoProfile',
      '-Command',
      // JSON supaya tidak perlu mengurai teks berkolom.
      'Get-CimInstance Win32_Process | Where-Object { $_.Name -match "python|node" } | Select-Object ProcessId, ParentProcessId, CommandLine | ConvertTo-Json -Compress',
    ],
    { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 },
  )
  const mentah = JSON.parse(keluaran || '[]')
  return Array.isArray(mentah) ? mentah : [mentah]
}

function pembawaPort(port) {
  try {
    const keluaran = execFileSync(
      'powershell',
      [
        '-NoProfile',
        '-Command',
        `Get-NetTCPConnection -LocalPort ${port} -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ConvertTo-Json -Compress`,
      ],
      { encoding: 'utf8' },
    )
    const mentah = JSON.parse(keluaran || '[]')
    return Array.isArray(mentah) ? mentah : [mentah]
  } catch {
    return []
  }
}

async function main() {
  const bawaan = new Set(pembawaPort(PORT))
  const sasaran = daftarProses().filter(
    (p) => (p.CommandLine && /hindsight/i.test(p.CommandLine)) || bawaan.has(p.ProcessId),
  )

  if (sasaran.length === 0) {
    console.log('tidak ada proses Hindsight yang berjalan.')
  }

  for (const p of sasaran) {
    try {
      process.kill(p.ProcessId)
      console.log(`dihentikan: PID ${p.ProcessId}`)
    } catch (e) {
      console.log(`gagal menghentikan PID ${p.ProcessId}: ${e.message}`)
    }
  }

  // Beri waktu sistem melepas port sebelum daemon baru mengikatnya.
  for (let i = 0; i < 15; i += 1) {
    await new Promise((r) => setTimeout(r, 1000))
    if (pembawaPort(PORT).length === 0) break
  }

  console.log('menyalakan ulang ...')
  spawn(process.execPath, ['scripts/_nyalakan-hindsight.mjs'], {
    stdio: 'inherit',
    windowsHide: true,
  }).on('exit', (kode) => {
    process.exitCode = kode ?? 0
  })
}

main()

import { writeFileSync, rmSync, existsSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
process.loadEnvFile?.('.env.local')
const berkas = 'scripts/_sementara-arr-' + Date.now() + '.ts'
writeFileSync(berkas, [
  "import { jalankanPemeriksa } from '../src/lib/periksa'",
  "async function main() {",
  "  const kode = 'let buah = [\"apel\", \"mangga\", \"jeruk\"]'",
  "  const kasus = [",
  "    { label: 'harapan array', p: { tipe: 'nilai', nama: 'buah', harapan: ['apel', 'mangga', 'jeruk'] } },",
  "    { label: 'harapan angka (length)', p: { tipe: 'nilai', nama: 'panjang', harapan: 3 } },",
  "  ]",
  "  for (const k of kasus) {",
  "    const kodeUji = k.label.indexOf('length') >= 0 ? kode + '\\nlet panjang = buah.length' : kode",
  "    const h = await jalankanPemeriksa(k.p as any, kodeUji)",
  "    console.log('HASIL ' + JSON.stringify({ kasus: k.label, lulus: h.lulus, pesan: h.pesan ?? '' }))",
  "  }",
  "}",
  "main()",
].join('\n'), 'utf8')
try {
  const out = execFileSync('npx', ['tsx', berkas], { encoding: 'utf8', shell: true, timeout: 180000, stdio: 'pipe' })
  for (const l of out.split('\n')) if (l.startsWith('HASIL ')) console.log(l)
} catch (e) {
  console.log('STDOUT:', String(e.stdout ?? '').slice(0, 1200))
  console.log('STDERR:', String(e.stderr ?? '').slice(0, 1200))
} finally { if (existsSync(berkas)) rmSync(berkas) }

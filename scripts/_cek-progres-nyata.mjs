import { execFileSync } from "node:child_process"
import { writeFileSync, rmSync, existsSync } from "node:fs"
process.loadEnvFile?.('.env.local')
const berkas = 'scripts/_sementara-cek-' + Date.now() + '.ts'
writeFileSync(berkas, [
  "import { prisma } from '../src/lib/prisma'",
  "async function main() {",
  "  const users = await prisma.user.findMany({ select: { id: true, name: true, email: true, xp: true } })",
  "  if (users.length === 0) console.log('USER tidak ada user sama sekali')",
  "  for (const u of users) {",
  "    const p = await prisma.progres.findMany({ where: { userId: u.id }, orderBy: { levelId: 'asc' } })",
  "    const perMateri = {}",
  "    for (const x of p) {",
  "      const m = String(x.levelId).replace(/-\d+$/, '')",
  "      perMateri[m] = (perMateri[m] ?? 0) + 1",
  "    }",
  "    console.log('USER ' + JSON.stringify({ nama: u.name, email: u.email, xp: u.xp, jumlahProgres: p.length, perMateri, levelIds: p.map(function (x) { return String(x.levelId) }) }))",
  "  }",
  "  await prisma.$disconnect()",
  "}",
  "main()",
].join('\n'), 'utf8')
try {
  const out = execFileSync('npx', ['tsx', berkas], { encoding: 'utf8', shell: true, timeout: 180000, stdio: 'pipe' })
  for (const l of out.split('\n')) if (l.indexOf('USER ') === 0) console.log(l)
} catch (e) {
  console.log('--- STDOUT ---'); console.log(String(e.stdout ?? '').slice(0, 1500))
  console.log('--- STDERR ---'); console.log(String(e.stderr ?? '').slice(0, 1500))
} finally { if (existsSync(berkas)) rmSync(berkas) }

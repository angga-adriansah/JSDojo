// Menyuntikkan mojibake ke satu berkas untuk membuktikan pagar tes menangkapnya.
// Pakai: node scripts/_uji-mojibake.mjs  (lalu pulihkan dengan git/backup)
import { readFileSync, writeFileSync } from 'node:fs'

const f = 'src/components/Badge.tsx'
const s = readFileSync(f, 'utf8')
writeFileSync(f, s.replace('bagian 30%', 'bagian ' + '\u00e2\u20ac\u201d' + ' 30%'), 'utf8')
console.log('mojibake disuntikkan ke', f)

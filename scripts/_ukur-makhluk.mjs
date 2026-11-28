import { gambarMakhluk, garisLuarMakhluk } from '../src/lib/makhluk.ts'
const jenis = ['apel','pohonApel','bunga','rumput','kaktus','kupuKupu','lebah','burung','kelinci','kucing','kuraKura','kodok','ikan','ulat']
for (const j of jenis) {
  const k = gambarMakhluk(j, 0, 0, 1)
  const semua = [...garisLuarMakhluk(k), ...k]
  const minX = Math.min(...semua.map(b => b.x))
  const maxX = Math.max(...semua.map(b => b.x + b.w))
  const minY = Math.min(...semua.map(b => b.y))
  const maxY = Math.max(...semua.map(b => b.y + b.h))
  console.log(j.padEnd(11), 'lebar', String(maxX - minX).padStart(3), '  x', String(minX).padStart(4), '..', String(maxX).padStart(3), '  tinggi', String(maxY - minY).padStart(3))
}

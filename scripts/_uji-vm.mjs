import vm from 'node:vm'

// Pertanyaan: bagaimana cara TEPAT membedakan "variabel dideklarasikan tapi
// bernilai undefined" dari "variabel tidak ada sama sekali", di dalam vm?
//
// Kandidat: eval tidak melempar untuk nama yang dideklarasikan, tetapi
// melempar ReferenceError untuk nama yang tidak pernah ada — ASALKAN kita
// menyentuh nilainya, bukan typeof-nya.

const kasus = ['let alamat', 'let nama = "Budi"', 'nama = "Budi"', 'var nama = "Budi"', '']

for (const kode of kasus) {
  const kotak = {}
  const k = vm.createContext(kotak)
  if (kode) new vm.Script(kode).runInContext(k)

  let sentuh
  try {
    sentuh = `ok:${String(vm.runInContext('alamat', k))}`
  } catch (e) {
    sentuh = `lempar:${e.constructor.name}`
  }

  let sentuhNama
  try {
    sentuhNama = `ok:${String(vm.runInContext('nama', k))}`
  } catch (e) {
    sentuhNama = `lempar:${e.constructor.name}`
  }

  console.log(
    JSON.stringify(kode).padEnd(20),
    '| alamat ->', sentuh.padEnd(22),
    '| nama ->', sentuhNama.padEnd(22),
    '| keys =', Object.keys(kotak).join(','),
  )
}

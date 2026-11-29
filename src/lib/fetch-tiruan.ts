/**
 * `fetch` TIRUAN UNTUK MATERI M7 — TANPA AKSES JARINGAN SAMA SEKALI.
 *
 * ==================================================================
 * MENGAPA TIRUAN, BUKAN `fetch` SUNGGUHAN
 * ==================================================================
 *
 * Keputusan lengkapnya di `docs/_keputusan-m7-fetch.md`. Ringkasnya:
 *
 * 1. `fetch` sungguhan TIDAK boleh terjangkau — sudah terukur sebagai cacat
 *    keamanan (SSRF, `process.exit`, `process.env`), lihat
 *    `docs/_temuan-sandbox-global.md`. Penutupnya ada di `panggung-node.ts`.
 *
 * 2. PERIKSA harus di bawah 50 ms dan hasilnya harus SAMA setiap kali. Jaringan
 *    sungguhan tidak bisa menjanjikan keduanya.
 *
 * 3. Tetapi seluruh isi materi M7 — `respons.ok`, `await respons.json()`,
 *    `JSON.parse`, `try/catch`, objek bersarang, menampilkan ke DOM — TIDAK
 *    butuh internet. Yang butuh internet hanyalah pengiriman paketnya, dan itu
 *    bukan yang diuji soal mana pun.
 *
 * Jadi yang ditirukan HANYA bentuknya, dan bentuknya harus sama persis dengan
 * `fetch` yang dilihat pemain di peramban: `ok`, `status`, `json()`, `text()`.
 *
 * ==================================================================
 * ATURAN YANG DIPEGANG MODUL INI
 * ==================================================================
 *
 * 1. ALAMAT DI LUAR DAFTAR MENOLAK. Bukan menggantung, bukan mengembalikan
 *    kosong. Itu yang membuat tahap "menangani kegagalan jaringan" bisa
 *    diajarkan dengan jujur — dan itu memang yang terjadi di dunia nyata.
 *
 * 2. STATUS >= 400 TIDAK MENOLAK. Ini perilaku `fetch` yang sering
 *    disalahpahami: `fetch` HANYA menolak bila gagal menghubungi (jaringan),
 *    bukan bila servernya menjawab 404/500. Jawaban 500 tetap berupa respons
 *    yang `ok === false`. Materi M7 harus mengajarkan perbedaan itu, jadi
 *    tiruan pun harus memisahkannya dengan benar.
 *
 * 3. `json()` MELEMPAR bila isinya bukan JSON sah. Di `fetch` sungguhan itu
 *    `SyntaxError`, dan itu jebakan nyata yang layak diajarkan.
 *
 * 4. TIDAK ADA keadaan yang tersembunyi atau acak. Daftar alamat datang dari
 *    soal, jadi pemeriksaannya bisa tepat.
 */

/** Satu jawaban server yang disediakan soal. */
export type JawabanTiruan = {
  /** Kode status HTTP. `200` berarti berhasil, `>= 400` berarti server menolak. */
  status: number
  /** Isi badan jawaban — akan diubah ke JSON, persis seperti jaringan. */
  isi: unknown
  /**
   * Bila diisi, `json()` akan MENOLAK dengan pesan ini.
   *
   * ==================================================================
   * MENGAPA INI PERLU, PADAHAL `isi` SUDAH CUKUP UNTUK JSON SAH
   * ==================================================================
   *
   * TERUKUR (tests/fetch-tiruan.test.ts, percobaan pertama saya gagal):
   * `JSON.stringify("ini teks biasa")` menghasilkan `"ini teks biasa"` — itu
   * JSON YANG SAH (sebuah string), jadi `JSON.parse` berhasil dan `json()`
   * TIDAK melempar. Artinya tidak ada cara membuat server yang menjawab bukan
   * JSON hanya dengan mengisi `isi`.
   *
   * Di jaringan sungguhan, server bisa menjawab HTML, teks biasa, atau halaman
   * galat — dan `response.json()` melempar `SyntaxError`. Itu jebakan nyata
   * yang layak diajarkan di M7, jadi tiruannya harus bisa menghasilkannya.
   */
  bukanJson?: string
}

/** Daftar alamat yang dikenal, memetakan alamat ke jawabannya. */
export type BukuAlamat = Record<string, JawabanTiruan>

/**
 * Membuat `fetch` tiruan dari daftar alamat.
 *
 * Hasilnya bisa dipakai sebagai nilai suntikan (`suntikan.fetch`) sehingga
 * sampai ke kode pemain sebagai parameter `new Function`.
 */
export function buatFetchTiruan(buku: BukuAlamat) {
  return async function fetchTiruan(alamat: string) {
    const catatan = buku[alamat]

    if (!catatan) {
      /*
        MENOLAK, dan sengaja BUKAN "mengembalikan respons 404".

        404 berarti "server menjawab, tetapi tidak ada di sana" — dan pada
        `fetch` sungguhan itu BUKAN penolakan. Alamat yang tidak dikenal di sini
        berarti "tidak ada server seperti itu", jadi bentuknya harus penolakan
        jaringan: `await fetch(...)` MELEMPAR.
      */
      throw new Error(`jaringan gagal: tidak bisa menghubungi ${alamat}`)
    }

    const teks = catatan.bukanJson ?? JSON.stringify(catatan.isi)

    return {
      ok: catatan.status >= 200 && catatan.status < 300,
      status: catatan.status,
      async json() {
        /*
          `JSON.parse` melempar `SyntaxError` bila isinya tidak sah — dan itu
          memang perilaku `response.json()` sungguhan. Tidak ditangkap di sini
          supaya pemain melihat galat yang sama seperti di peramban.
        */
        return JSON.parse(teks)
      },
      async text() {
        return teks
      },
    }
  }
}

/**
 * Mengambil semua nama alamat yang dipakai sebuah kode pemain.
 *
 * Dipakai pagar konten: setiap alamat yang disebut `solusiAcuan` HARUS ada di
 * buku alamat level itu. Tanpa pagar ini, soal bisa menulis alamat yang tidak
 * pernah tersedia, dan levelnya mustahil lulus tanpa ada yang menyadarinya.
 *
 * Sengaja sederhana (hanya bentuk `fetch("<teks>")`) karena itu satu-satunya
 * bentuk yang diajarkan. Bentuk lain tidak ditebak — kalau pemain menulis
 * alamat lewat variabel, pagar tidak melihatnya, dan itu tidak apa-apa:
 * pagar ini menjaga SOAL, bukan jawaban pemain.
 */
export function alamatYangDipakai(kode: string): string[] {
  const hasil: string[] = []
  const pola = /fetch\(\s*["'`]([^"'`]+)["'`]\s*\)/g
  let cocok: RegExpExecArray | null
  while ((cocok = pola.exec(kode)) !== null) {
    if (!hasil.includes(cocok[1])) hasil.push(cocok[1])
  }
  return hasil
}

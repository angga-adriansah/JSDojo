/**
 * SHIM DOM UNTUK SANDBOX — dijalankan DI DALAM WORKER, bukan di peramban.
 *
 * ==================================================================
 * KENAPA SHIM, BUKAN `document` SUNGGUHAN
 * ==================================================================
 *
 * M3–M5 mengajarkan `document.querySelector`, `element.textContent = …`,
 * `createElement`, `appendChild`, `addEventListener`. Kode pemain berjalan di
 * Web Worker (`skrip-worker.ts`), dan worker TIDAK punya `document`.
 *
 * Tiga cara dipertimbangkan:
 *
 *   A. Kode pemain dijalankan di iframe (bukan worker), HTML-nya diambil.
 *      DITOLAK: batas waktu hilang. `while(true){}` MEMBEKUKAN iframe dan
 *      pesan "waktu habis" tidak pernah terkirim. Keamanan sandbox bergantung
 *      pada worker yang bisa di-terminate.
 *
 *   B. Memberi `document` sungguhan (jsdom) ke worker.
 *      DITOLAK: jsdom tidak berjalan di peramban tanpa polyfill besar, dan
 *      menambahkannya ke iframe sandbox memperbesar permukaan serangan.
 *
 *   C. SHIM KECIL INI (dipilih).
 *      Worker mendapat `document` tiruan yang mencatat struktur, lalu
 *      MENYERIALKANNYA menjadi HTML. `periksa-dom.ts` mengurai HTML itu dengan
 *      DOMParser seperti biasa — pemeriksa tidak berubah sama sekali. Batas
 *      waktu dan terminate TETAP BERLAKU.
 *
 * ==================================================================
 * HASILNYA DIKIRIM SEBAGAI DUA HAL
 * ==================================================================
 *
 *   `html`      — HTML akhir (dipakai `periksaDom`).
 *   `tampilan`  — HTML yang MENSIMULASIKAN gaya inline dan isi input, supaya
 *                 pemain MELIHAT perubahan `style.color`/`value` di panggung.
 *                 Tanpa ini, `judul.style.color = 'merah'` lulus pemeriksa
 *                 tetapi layar tidak berubah — persis keluhan "terasa mati".
 *
 * ==================================================================
 * ATURAN PENULISAN
 * ==================================================================
 *
 * Teks di bawah di-`new Function(...)` di dalam worker, jadi:
 *   - TIDAK BOLEH memakai backtick (ia menutup template literal pemanggil).
 *   - TIDAK BOLEH memakai `${` (ditafsirkan sebagai interpolasi).
 *   - TIDAK BOLEH sintaks TypeScript.
 *   - HANYA `var`/`function` dan fitur ES5. Tidak boleh ada `await`.
 *
 * SETIAP PENAMBAHAN KEMAMPUAN HARUS DIIKUTI KASUS UJI di
 * `scripts/_cek-m3-dom.ts` DAN di `tests/panggung-dom.test.ts`.
 */

/**
 * Program yang harus dijalankan LEBIH DULU di dalam worker.
 *
 * Mengembalikan fungsi pembuat dokumen. Dipisah dari kode pemain supaya
 * `document` sudah ada sebelum baris pertama pemain dijalankan.
 */
export const SKRIP_SHIM_DOM = `
var TAG_KOSONG = { br: 1, img: 1, input: 1, hr: 1 };
var ATRIBUT_BOOLEAN = { disabled: 1, checked: 1, hidden: 1 };

/*
  ==========================================================================
  TIMER MAYA — pengganti setTimeout/clearTimeout untuk materi async (M6)
  ==========================================================================

  KENAPA ADA: shim ini tidak pernah menyediakan setTimeout, sehingga setiap
  kalimat pembuka materi "pekerjaan yang butuh waktu" melempar
  "setTimeout is not defined" di PERAMBAN — sementara di Node (jsdom) fungsi
  itu ADA, jadi tes tetap hijau. Itu persis kelas cacat "lulus di tes, gagal
  di peramban".

  KENAPA MAYA, BUKAN NYATA: timer nyata butuh waktu dinding. PERIKSA harus di
  bawah 50 ms dan hasilnya harus sama setiap kali. Timer nyata membuat
  keduanya mustahil: kode dengan "tunggu 200 ms" akan memakan 200 ms dan bisa
  berlomba dengan pengambilan HTML.

  CARA KERJA: setiap setTimeout hanya MENCATAT tugas pada waktu maya
  (sekarang + jeda). Tidak ada yang berjalan sendiri. Saat soal memajukan
  waktu (__majuWaktu), tugas yang jatuh tempo dijalankan berurutan menurut
  waktu, lalu urutan pendaftaran — FIFO yang dijamin, bukan perlombaan.

  AKIBAT YANG HARUS DIKATAKAN TERBUKA DI MATERI: tidak ada waktu sungguhan
  yang berjalan. Yang diajarkan adalah URUTAN, bukan durasi. Contoh di materi
  tidak boleh mengklaim "tunggu 2 detik" seolah waktu nyata berlalu.
*/
var __waktuMaya = 0;
var __antreanTimer = [];
var __urutanTimer = 0;

function __setTimeoutMaya(fungsi, jeda) {
  var tugas = {
    waktu: __waktuMaya + (typeof jeda === 'number' && jeda > 0 ? jeda : 0),
    urutan: __urutanTimer++,
    fungsi: fungsi,
    batal: false
  };
  __antreanTimer.push(tugas);
  return tugas;
}

function __clearTimeoutMaya(tugas) {
  if (tugas && typeof tugas === 'object') tugas.batal = true;
  return undefined;
}

/*
  Memajukan waktu maya sampai batas, menjalankan tugas yang jatuh tempo.
  Tugas yang MENDAFTARKAN tugas baru ikut diproses bila waktunya tercapai —
  itulah yang membuat setTimeout bersarang bekerja.

  Batas putaran melindungi dari timer yang saling menjadwalkan tanpa henti
  (mis. setTimeout 0 yang memanggil dirinya sendiri): tanpa itu PERIKSA
  menggantung, dan pemain melihat layar yang tidak pernah selesai.
*/
function __majuWaktu(batas) {
  var tujuan = __waktuMaya + (typeof batas === 'number' && batas > 0 ? batas : 0);
  var putaran = 0;
  while (putaran < 1000) {
    putaran += 1;
    var berikut = null;
    for (var i = 0; i < __antreanTimer.length; i += 1) {
      var t = __antreanTimer[i];
      if (t.batal) continue;
      if (t.waktu > tujuan) continue;
      if (
        berikut === null ||
        t.waktu < berikut.waktu ||
        (t.waktu === berikut.waktu && t.urutan < berikut.urutan)
      ) {
        berikut = t;
      }
    }
    if (berikut === null) break;
    berikut.batal = true;
    if (berikut.waktu > __waktuMaya) __waktuMaya = berikut.waktu;
    try {
      berikut.fungsi();
    } catch (e) {
      // Galat di dalam timer dilaporkan lewat jalur galat pemain yang sudah ada.
      throw e;
    }
  }
  if (tujuan > __waktuMaya) __waktuMaya = tujuan;
}

function shimEsc(teks) {
  return String(teks)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shimSimpul(tag, atribut) {
  return {
    tag: String(tag).toLowerCase(),
    atribut: atribut || {},
    anak: [],
    teks: '',
    induk: null,
    gaya: {},
    pendengar: {},
    nilaiInput: null
  };
}

/*
  PARSER HTML MINI — hanya untuk HTML AWAL yang kita tulis sendiri (bukan
  masukan pemain), jadi tidak perlu tahan terhadap HTML rusak.
*/
function shimUrai(html) {
  var akar = shimSimpul('div', {});
  var tumpukan = [akar];
  var pola = /<([a-zA-Z0-9]+)((?:\\s+[^>]*?)?)\\/?>|<\\/([a-zA-Z0-9]+)\\s*>|([^<]+)/g;
  var cocok;
  while ((cocok = pola.exec(html)) !== null) {
    if (cocok[1]) {
      var nama = cocok[1].toLowerCase();
      var simpul = shimSimpul(nama, {});
      var mentah = cocok[2] || '';
      var polaAtr = /([a-zA-Z0-9_:.-]+)(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?/g;
      var a;
      while ((a = polaAtr.exec(mentah)) !== null) {
        var namaAtr = a[1].toLowerCase();
        var nilaiAtr = a[2] !== undefined ? a[2] : (a[3] !== undefined ? a[3] : (a[4] !== undefined ? a[4] : ''));
        simpul.atribut[namaAtr] = nilaiAtr;
      }
      if (simpul.atribut.style) {
        shimTerapkanGaya(simpul, simpul.atribut.style);
      }
      var induk = tumpukan[tumpukan.length - 1];
      simpul.induk = induk;
      induk.anak.push(simpul);
      var tutupSendiri = /\\/\\s*>$/.test(cocok[0]) || TAG_KOSONG[nama] === 1;
      if (!tutupSendiri) tumpukan.push(simpul);
      continue;
    }
    if (cocok[3]) {
      if (tumpukan.length > 1) tumpukan.pop();
      continue;
    }
    if (cocok[4]) {
      if (cocok[4].trim()) {
        tumpukan[tumpukan.length - 1].teks += cocok[4];
      }
    }
  }
  return akar;
}

function shimTerapkanGaya(simpul, teksGaya) {
  var bagian = String(teksGaya).split(';');
  for (var i = 0; i < bagian.length; i += 1) {
    var pisah = bagian[i].indexOf(':');
    if (pisah === -1) continue;
    var nama = bagian[i].slice(0, pisah).trim().toLowerCase();
    var nilai = bagian[i].slice(pisah + 1).trim();
    if (nama) simpul.gaya[nama] = nilai;
  }
}

function shimTeks(simpul) {
  if (!simpul) return '';
  var hasil = simpul.teks || '';
  for (var i = 0; i < simpul.anak.length; i += 1) hasil += shimTeks(simpul.anak[i]);
  return hasil;
}

function shimSerialkan(simpul, denganGaya) {
  if (!simpul) return '';
  var bagian = [];
  for (var i = 0; i < simpul.anak.length; i += 1) bagian.push(shimSerialkan(simpul.anak[i], denganGaya));
  if (simpul.teks) bagian.unshift(shimEsc(simpul.teks));

  var atr = '';
  var nama = Object.keys(simpul.atribut);
  for (var j = 0; j < nama.length; j += 1) {
    var k = nama[j];
    if (k === 'style') continue;
    if (ATRIBUT_BOOLEAN[k] === 1) {
      atr += ' ' + k;
      continue;
    }
    if (simpul.tag === 'input' && k === 'value' && simpul.nilaiInput !== null) {
      atr += ' value="' + shimEsc(simpul.nilaiInput) + '"';
      continue;
    }
    atr += ' ' + k + '="' + shimEsc(simpul.atribut[k]) + '"';
  }

  /*
    GAYA SELALU DISERIALKAN — untuk 'html' MAUPUN 'tampilan'.

    ==================================================================
    CACAT YANG DICEGAH — TERUKUR DI scripts/_cek-shim-dom.ts
    ==================================================================

    Rancangan pertama menulis gaya HANYA bila 'denganGaya' (yakni hanya untuk
    'tampilan'), dengan alasan: 'html' harus memuat apa yang DITULIS pemain,
    sedangkan 'tampilan' memuat gaya yang benar-benar diterapkan.

    Alasan itu benar untuk ATRIBUT, tetapi SALAH untuk .style. Menulis

        document.querySelector('#judul').style.color = 'merah'

    TIDAK PERNAH menulis atribut style — ia mengisi objek gaya. Jadi 'html'
    yang membuang gaya berarti pemeriksa 'gaya' ('periksa-dom.ts') selalu
    melihat elemen tanpa gaya, dan level "ubah warna judul" MENOLAK SETIAP
    jawaban benar.

    Gejalanya menipu: panggung di layar berubah (karena memakai 'tampilan'),
    sementara asisten bilang belum tepat. Pemain kehilangan kepercayaan pada
    pemeriksanya, bukan pada kodenya.

    KENAPA TIDAK MEMISAHKAN LAGI: satu-satunya perbedaan antara 'html' dan
    'tampilan' sekarang adalah nilai input yang diketik pemain — dan itu
    memang perlu dipisah, karena 'value' bisa berasal dari atribut HTML awal
    atau dari properti. Gaya tidak punya ambiguitas seperti itu: apa yang
    pemain setel, itulah yang ditulis.
  */
  var namaGaya = Object.keys(simpul.gaya);
  if (namaGaya.length > 0) {
    var isi = [];
    for (var g = 0; g < namaGaya.length; g += 1) isi.push(namaGaya[g] + ': ' + simpul.gaya[namaGaya[g]]);
    atr += ' style="' + shimEsc(isi.join('; ')) + '"';
  } else if (denganGaya && simpul.atribut['style']) {
    /* Gaya yang SUDAH ADA di HTML awal tetap ditampilkan apa adanya. */
    atr += ' style="' + shimEsc(simpul.atribut['style']) + '"';
  }

  if (TAG_KOSONG[simpul.tag] === 1) return '<' + simpul.tag + atr + '>';
  return '<' + simpul.tag + atr + '>' + bagian.join('') + '</' + simpul.tag + '>';
}

function shimSyarat(bagian) {
  var sisa = bagian;
  var syarat = { tag: null, id: null, kelas: [] };
  var idCocok = /#([a-zA-Z0-9_-]+)/.exec(sisa);
  if (idCocok) {
    syarat.id = idCocok[1];
    sisa = sisa.replace(idCocok[0], '');
  }
  sisa = sisa.replace(/\\.([a-zA-Z0-9_-]+)/g, function (utuh, kelas) {
    syarat.kelas.push(kelas);
    return '';
  });
  sisa = sisa.trim();
  if (sisa) syarat.tag = sisa.toLowerCase();
  return syarat;
}

function shimCocok(simpul, bagian) {
  if (!simpul || simpul.tag === '#teks') return false;
  var syarat = shimSyarat(bagian);
  if (syarat.tag && simpul.tag !== syarat.tag) return false;
  if (syarat.id && simpul.atribut.id !== syarat.id) return false;
  for (var i = 0; i < syarat.kelas.length; i += 1) {
    var daftar = String(simpul.atribut['class'] || '').split(/\\s+/);
    if (daftar.indexOf(syarat.kelas[i]) === -1) return false;
  }
  return true;
}

function shimSemuaSimpul(simpul, hasil) {
  if (!simpul || simpul.tag === '#teks') return hasil;
  hasil.push(simpul);
  for (var i = 0; i < simpul.anak.length; i += 1) shimSemuaSimpul(simpul.anak[i], hasil);
  return hasil;
}

function shimCariDalam(simpul, bagian) {
  var semua = shimSemuaSimpul(simpul, []);
  var hasil = [];
  for (var i = 0; i < semua.length; i += 1) {
    if (shimCocok(semua[i], bagian)) hasil.push(semua[i]);
  }
  return hasil;
}

function shimPilih(simpul, selektor) {
  var bagian = String(selektor).trim().split(/\\s+/);
  var sekarang = [simpul];
  for (var i = 0; i < bagian.length; i += 1) {
    var berikut = [];
    for (var j = 0; j < sekarang.length; j += 1) {
      var dapat = shimCariDalam(sekarang[j], bagian[i]);
      for (var k = 0; k < dapat.length; k += 1) {
        if (berikut.indexOf(dapat[k]) === -1) berikut.push(dapat[k]);
      }
    }
    sekarang = berikut;
  }
  return sekarang;
}

function shimDaftar(simpulList) {
  var hasil = [];
  for (var i = 0; i < simpulList.length; i += 1) hasil.push(shimBuatElemen(simpulList[i]));
  hasil.forEach = function (fn) {
    for (var i = 0; i < hasil.length; i += 1) fn(hasil[i], i);
  };
  hasil.map = function (fn, ini) {
    var keluar = [];
    for (var i = 0; i < hasil.length; i += 1) keluar.push(fn.call(ini, hasil[i], i));
    return keluar;
  };
  hasil.filter = function (fn, ini) {
    var keluar = [];
    for (var i = 0; i < hasil.length; i += 1) if (fn.call(ini, hasil[i], i)) keluar.push(hasil[i]);
    return keluar;
  };
  hasil.item = function (i) { return hasil[i] || null; };
  return hasil;
}

/*
  OBJEK ELEMEN yang dilihat kode pemain.

  SETIAP properti dibaca dari SIMPUL saat dipanggil, bukan disalin: kalau
  disalin, dua elemen yang menunjuk simpul sama akan saling menutupi nilai.
*/
function shimBuatElemen(simpul) {
  var el = {};
  el.__simpul = simpul;
  el.nodeType = simpul.tag === '#teks' ? 3 : 1;
  el.tagName = String(simpul.tag).toUpperCase();

  Object.defineProperty(el, 'id', {
    get: function () { return simpul.atribut.id || ''; },
    set: function (v) { simpul.atribut.id = String(v); }
  });
  Object.defineProperty(el, 'className', {
    get: function () { return simpul.atribut['class'] || ''; },
    set: function (v) { simpul.atribut['class'] = String(v); }
  });
  Object.defineProperty(el, 'textContent', {
    get: function () { return shimTeks(simpul); },
    set: function (v) {
      simpul.anak = [];
      simpul.teks = v === null || v === undefined ? '' : String(v);
      simpul.gaya = simpul.gaya;
    }
  });
  Object.defineProperty(el, 'innerHTML', {
    get: function () {
      var bagian = [];
      for (var i = 0; i < simpul.anak.length; i += 1) bagian.push(shimSerialkan(simpul.anak[i], false));
      return simpul.teks + bagian.join('');
    },
    set: function (v) {
      var pohon = shimUrai(String(v));
      simpul.teks = '';
      simpul.anak = [];
      for (var i = 0; i < pohon.anak.length; i += 1) {
        pohon.anak[i].induk = simpul;
        if (pohon.anak[i].tag === '#teks') {
          simpul.teks += pohon.anak[i].teks;
        } else {
          simpul.anak.push(pohon.anak[i]);
        }
      }
      if (pohon.teks) simpul.teks = pohon.teks + simpul.teks;
    }
  });

  /*
    .style — HANYA properti warna yang berpengaruh (lihat WARNA_DIDUKUNG).
    Properti lain tetap disimpan supaya kode pemain tidak error, tetapi
    sengaja TIDAK diterapkan agar layar tidak berbohong.

    MENGAPA JUGA MENULIS KE ATRIBUT style:
    pemeriksa "gaya" (periksa-dom.ts) membaca ATRIBUT style, dan itu
    disengaja — atribut adalah satu-satunya bentuk yang sama di peramban,
    di jsdom, dan di shim. Kalau el.style.color = 'merah' hanya mengisi
    objek di dalam shim, pemeriksa melihat elemen tanpa atribut style dan
    menolak jawaban yang di layar sudah berubah. Yang terjadi lalu adalah
    kegagalan yang paling membingungkan: panggung hijau, asisten bilang salah.
  */
  function simpanGaya(namaCss, nilai) {
    simpul.gaya[namaCss] = String(nilai);
    var bagian = [];
    for (var k in simpul.gaya) {
      if (Object.prototype.hasOwnProperty.call(simpul.gaya, k)) {
        bagian.push(k + ': ' + simpul.gaya[k]);
      }
    }
    simpul.atribut['style'] = bagian.join('; ');
  }
  el.style = {};
  el.style.setProperty = function (nama, nilai) {
    simpanGaya(String(nama).toLowerCase(), nilai);
  };
  el.style.getPropertyValue = function (nama) {
    return simpul.gaya[String(nama).toLowerCase()] || '';
  };
  var propertiGaya = ['color', 'backgroundColor', 'background'];
  for (var gi = 0; gi < propertiGaya.length; gi += 1) {
    (function (namaJs, namaCss) {
      Object.defineProperty(el.style, namaJs, {
        get: function () { return simpul.gaya[namaCss] || ''; },
        set: function (v) { simpanGaya(namaCss, v); }
      });
    })(propertiGaya[gi], propertiGaya[gi].replace(/[A-Z]/g, function (h) { return '-' + h.toLowerCase(); }));
  }
  /* Properti gaya lain: diterima, tidak diterapkan. */
  el.style.fontSize = '';
  el.style.margin = '';
  el.style.padding = '';

  el.classList = {
    add: function () {
      var sekarang = String(simpul.atribut['class'] || '').split(/\\s+/).filter(function (x) { return x; });
      for (var i = 0; i < arguments.length; i += 1) {
        var daftar = String(arguments[i]).split(/\\s+/);
        for (var j = 0; j < daftar.length; j += 1) {
          if (daftar[j] && sekarang.indexOf(daftar[j]) === -1) sekarang.push(daftar[j]);
        }
      }
      simpul.atribut['class'] = sekarang.join(' ');
    },
    remove: function () {
      var sekarang = String(simpul.atribut['class'] || '').split(/\\s+/).filter(function (x) { return x; });
      for (var i = 0; i < arguments.length; i += 1) {
        var posisi = sekarang.indexOf(String(arguments[i]));
        if (posisi !== -1) sekarang.splice(posisi, 1);
      }
      simpul.atribut['class'] = sekarang.join(' ');
    },
    contains: function (kelas) {
      var sekarang = String(simpul.atribut['class'] || '').split(/\\s+/);
      return sekarang.indexOf(String(kelas)) !== -1;
    },
    toggle: function (kelas) {
      if (el.classList.contains(kelas)) {
        el.classList.remove(kelas);
        return false;
      }
      el.classList.add(kelas);
      return true;
    }
  };

  el.getAttribute = function (nama) {
    if (!Object.prototype.hasOwnProperty.call(simpul.atribut, nama)) return null;
    return simpul.atribut[nama];
  };
  el.setAttribute = function (nama, nilai) {
    simpul.atribut[String(nama).toLowerCase()] = String(nilai);
  };
  el.removeAttribute = function (nama) {
    delete simpul.atribut[String(nama).toLowerCase()];
  };

  el.querySelector = function (selektor) {
    var dapat = shimPilih(simpul, selektor);
    for (var i = 0; i < dapat.length; i += 1) {
      if (dapat[i] !== simpul) return shimBuatElemen(dapat[i]);
    }
    return null;
  };
  el.querySelectorAll = function (selektor) {
    var dapat = shimPilih(simpul, selektor);
    var buang = [];
    for (var i = 0; i < dapat.length; i += 1) if (dapat[i] !== simpul) buang.push(dapat[i]);
    return shimDaftar(buang);
  };
  el.getElementsByTagName = function (tag) {
    return el.querySelectorAll(String(tag));
  };

  el.appendChild = function (anakEl) {
    if (!anakEl || !anakEl.__simpul) return anakEl;
    anakEl.__simpul.induk = simpul;
    simpul.anak.push(anakEl.__simpul);
    return anakEl;
  };
  el.insertBefore = function (baru, acuan) {
    if (!baru || !baru.__simpul) return baru;
    var posisi = acuan ? simpul.anak.indexOf(acuan.__simpul) : -1;
    baru.__simpul.induk = simpul;
    if (posisi === -1) simpul.anak.push(baru.__simpul);
    else simpul.anak.splice(posisi, 0, baru.__simpul);
    return baru;
  };
  el.removeChild = function (anakEl) {
    if (!anakEl || !anakEl.__simpul) return anakEl;
    var posisi = simpul.anak.indexOf(anakEl.__simpul);
    if (posisi !== -1) simpul.anak.splice(posisi, 1);
    anakEl.__simpul.induk = null;
    return anakEl;
  };
  el.remove = function () {
    if (!simpul.induk) return;
    var posisi = simpul.induk.anak.indexOf(simpul);
    if (posisi !== -1) simpul.induk.anak.splice(posisi, 1);
    simpul.induk = null;
  };
  el.replaceChildren = function () {
    simpul.anak = [];
    simpul.teks = '';
    for (var i = 0; i < arguments.length; i += 1) el.appendChild(arguments[i]);
  };

  Object.defineProperty(el, 'children', {
    get: function () {
      var hasil = [];
      for (var i = 0; i < simpul.anak.length; i += 1) {
        if (simpul.anak[i].tag !== '#teks') hasil.push(simpul.anak[i]);
      }
      return shimDaftar(hasil);
    }
  });
  Object.defineProperty(el, 'childElementCount', {
    get: function () { return el.children.length; }
  });
  Object.defineProperty(el, 'parentElement', {
    get: function () { return simpul.induk ? shimBuatElemen(simpul.induk) : null; }
  });
  Object.defineProperty(el, 'firstChild', {
    get: function () { return simpul.anak.length > 0 ? shimBuatElemen(simpul.anak[0]) : null; }
  });

  /*
    .value untuk <input>: dibaca dari 'nilaiInput', yang jatuh ke atribut
    'value' bila belum pernah diisi pemain. Ini yang membuat
    'document.querySelector('#nama').value = 'Budi'' bisa diperiksa.
  */
  Object.defineProperty(el, 'value', {
    get: function () {
      if (simpul.nilaiInput !== null) return simpul.nilaiInput;
      return simpul.atribut.value || '';
    },
    set: function (v) {
      simpul.nilaiInput = v === null || v === undefined ? '' : String(v);
    }
  });

  el.addEventListener = function (jenis, fungsi) {
    if (!simpul.pendengar[jenis]) simpul.pendengar[jenis] = [];
    simpul.pendengar[jenis].push(fungsi);
  };
  el.removeEventListener = function (jenis, fungsi) {
    var daftar = simpul.pendengar[jenis];
    if (!daftar) return;
    var posisi = daftar.indexOf(fungsi);
    if (posisi !== -1) daftar.splice(posisi, 1);
  };
  el.dispatchEvent = function (kejadian) {
    var jenis = kejadian && kejadian.jenis ? kejadian.jenis : kejadian;
    var daftar = simpul.pendengar[jenis];
    if (!daftar) return;
    var salinan = daftar.slice();
    for (var i = 0; i < salinan.length; i += 1) {
      /*
        NILAI KEMBALIAN PENDENGAR DIKUMPULKAN, BUKAN DIBUANG.

        ==================================================================
        CACAT YANG DICEGAH (terukur: cacat 2 di docs/_temuan-m6.md)
        ==================================================================

        Dulu baris ini hanya memanggil pendengarnya. Pendengar async
        mengembalikan Promise, dan Promise itu dibuang — jadi handler async
        baru berjalan SETELAH __htmlHasil() diambil, dan level "handler async
        mengubah halaman" menolak jawaban BENAR.

        Janji dikumpulkan ke dokumen.__janjiPendengar, lalu ditunggu oleh
        __picu (lihat di bawah). Simpul tidak menyimpan daftar sendiri:
        dokumennya satu, dan __picu milik dokumen juga.
      */
      var hasil = salinan[i].call(el, { jenis: jenis, type: jenis, target: el });
      if (hasil && typeof hasil.then === 'function') {
        if (!dokumen.__janjiPendengar) dokumen.__janjiPendengar = [];
        dokumen.__janjiPendengar.push(hasil);
      }
    }
  };

  return el;
}

/*
  DOKUMEN — dipasang sebagai variabel global di program pemain.
*/
function shimBuatDokumen(htmlAwal) {
  var akar = shimUrai(htmlAwal);
  var semua = shimSemuaSimpul(akar, []);
  var bodySimpul = null;
  for (var i = 0; i < semua.length; i += 1) {
    if (semua[i].tag === 'body') bodySimpul = semua[i];
  }
  var wadah = bodySimpul || akar;

  var dokumen = {
    __akar: akar,
    __wadah: wadah,
    body: shimBuatElemen(wadah),
    documentElement: shimBuatElemen(wadah),
    querySelector: function (selektor) {
      var dapat = shimPilih(wadah, selektor);
      for (var i = 0; i < dapat.length; i += 1) return shimBuatElemen(dapat[i]);
      return null;
    },
    querySelectorAll: function (selektor) {
      return shimDaftar(shimPilih(wadah, selektor));
    },
    getElementById: function (id) {
      return dokumen.querySelector('#' + id);
    },
    getElementsByTagName: function (tag) {
      return dokumen.querySelectorAll(String(tag));
    },
    createElement: function (tag) {
      return shimBuatElemen(shimSimpul(String(tag), {}));
    },
    createTextNode: function (teks) {
      var s = shimSimpul('#teks', {});
      s.teks = String(teks);
      return shimBuatElemen(s);
    }
  };

  dokumen.__htmlHasil = function () {
    var bagian = [];
    for (var i = 0; i < wadah.anak.length; i += 1) bagian.push(shimSerialkan(wadah.anak[i], false));
    return wadah.teks + bagian.join('');
  };

  dokumen.__htmlTampilan = function () {
    var bagian = [];
    for (var i = 0; i < wadah.anak.length; i += 1) bagian.push(shimSerialkan(wadah.anak[i], true));
    return bagian.join('');
  };

  /*
    MEMICU KEJADIAN — dipanggil SETELAH kode pemain selesai, mengikuti
    'level.panggung.picu'. Pemain melihat kejadian apa yang dipicu di
    instruksi, jadi tidak ada yang disembunyikan.
  */
  dokumen.__picu = function (daftar) {
    var galat = null;
    for (var i = 0; i < daftar.length; i += 1) {
      try {
        var el = dokumen.querySelector(daftar[i].selektor);
        if (el) el.dispatchEvent({ jenis: daftar[i].jenis });
      } catch (e) {
        galat = e && e.message ? e.message : String(e);
      }
    }
    /*
      MENUNGGU PENDENGAR async SELESAI.

      __picu MENGEMBALIKAN JANJI, bukan galat. Pemanggilnya (skrip worker)
      harus meng-await, kalau tidak HTML diambil sebelum handler async selesai
      dan jawaban BENAR ditolak — persis cacat yang sama dengan jalur Node.

      Promise.all cukup di sini (bukan allSettled): satu penolakan sudah
      membuat pemeriksaan gagal, dan galatnya dilaporkan sebagai galat pemain.
      Penolakan ditangkap supaya tidak menjadi "unhandled rejection" di worker.
    */
    var janji = dokumen.__janjiPendengar || [];
    if (janji.length === 0) return galat;
    return Promise.all(janji).then(
      function () { return galat; },
      function (e) {
        return galat || (e && e.message ? e.message : String(e));
      }
    );
  };

  /*
    MEMBERI JALAN KE TIMER MAYA DARI LUAR.

    __picu dan __htmlHasil sudah menjadi kanal soal-ke-sandbox; __majuWaktu
    melengkapinya: soal menentukan berapa lama waktu maya dimajukan, sandbox
    yang menjalankannya. Tanpa ini, tugas setTimeout tidak pernah berjalan.
  */
  dokumen.__majuWaktu = __majuWaktu;

  return dokumen;
}

/*
  MEMASANG TIMER MAYA SEBAGAI GLOBAL PEMAIN.

  Dipisah dari shimBuatDokumen karena timer bukan milik dokumen: kode pemain
  memanggil setTimeout(...) sebagai fungsi bebas, bukan document.setTimeout.
  Dipasang di lingkup fungsi pembuat ini, yang dieksekusi di lingkup GLOBAL
  worker, sehingga setTimeout terlihat oleh kode pemain — sama seperti di
  peramban.

  Date.now TIDAK diganti: yang diajarkan materi adalah urutan timer, bukan
  membaca jam. Mengganti jam akan membuat Date.now() pemain melompat tanpa
  sebab yang terlihat, dan itu kebohongan yang lebih besar daripada manfaatnya.
*/
function shimPasangTimer() {
  try {
    globalThis.setTimeout = __setTimeoutMaya;
    globalThis.clearTimeout = __clearTimeoutMaya;
  } catch (e) {
    // Lingkup yang tidak bisa ditulisi: biarkan, dan materi tetap jalan tanpa timer.
  }
}
shimPasangTimer();
`

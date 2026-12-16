/* Mode demo: backend tiruan di peramban. Dibuat otomatis dari buat/inti.js. Data disimpan di localStorage. */
(function(G){
/* ===================================================================
 *  INTI — logika bisnis murni JavaScript. Tidak memanggil layanan Google.
 *  Dipakai dua kali dari satu sumber: Kode.gs (Sheets) dan js/mock.js (peramban, mode demo).
 *  Semua permintaan masuk lewat INTI.tangani({aksi, token, ...}) dan keluar {ok, data|pesan}.
 * =================================================================== */
function buatInti(P) {
  'use strict';
  // ---------- SHA-256 dan HMAC (tanpa ketergantungan) ----------
  var K256 = [], _p = [], _n = 2;
  while (_p.length < 64) { var _ok = true; for (var _i = 0; _i < _p.length; _i++) if (_n % _p[_i] === 0) { _ok = false; break; } if (_ok) { _p.push(_n); K256.push((Math.pow(_n, 1 / 3) % 1) * 4294967296 | 0); } _n++; }
  function utf8(s) { var o = [], i, c; s = unescape(encodeURIComponent(String(s))); for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); o.push(c); } return o; }
  function sha256b(b) {
    var h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19], m = b.slice(), l = m.length * 8, i, j;
    m.push(0x80); while (m.length % 64 !== 56) m.push(0);
    for (i = 7; i >= 0; i--) m.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
    for (var o = 0; o < m.length; o += 64) {
      var w = [], a = h.slice();
      for (j = 0; j < 16; j++) w[j] = (m[o + j * 4] << 24) | (m[o + j * 4 + 1] << 16) | (m[o + j * 4 + 2] << 8) | m[o + j * 4 + 3];
      for (j = 16; j < 64; j++) { var s0 = ((w[j - 15] >>> 7) | (w[j - 15] << 25)) ^ ((w[j - 15] >>> 18) | (w[j - 15] << 14)) ^ (w[j - 15] >>> 3), s1 = ((w[j - 2] >>> 17) | (w[j - 2] << 15)) ^ ((w[j - 2] >>> 19) | (w[j - 2] << 13)) ^ (w[j - 2] >>> 10); w[j] = (w[j - 16] + s0 + w[j - 7] + s1) | 0; }
      for (j = 0; j < 64; j++) { var S1 = ((a[4] >>> 6) | (a[4] << 26)) ^ ((a[4] >>> 11) | (a[4] << 21)) ^ ((a[4] >>> 25) | (a[4] << 7)), ch = (a[4] & a[5]) ^ (~a[4] & a[6]), t1 = (a[7] + S1 + ch + K256[j] + w[j]) | 0, S0 = ((a[0] >>> 2) | (a[0] << 30)) ^ ((a[0] >>> 13) | (a[0] << 19)) ^ ((a[0] >>> 22) | (a[0] << 10)), mj = (a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]), t2 = (S0 + mj) | 0; a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]]; }
      for (j = 0; j < 8; j++) h[j] = (h[j] + a[j]) | 0;
    }
    var r = []; for (i = 0; i < 8; i++) for (j = 3; j >= 0; j--) r.push((h[i] >>> (j * 8)) & 255); return r;
  }
  function hex(b) { return b.map(function (x) { return (x < 16 ? '0' : '') + x.toString(16); }).join(''); }
  function sha(s) { return hex(sha256b(utf8(s))); }
  function hmac(kunci, s) { var k = utf8(kunci), i; if (k.length > 64) k = sha256b(k); while (k.length < 64) k.push(0); var ip = [], op = []; for (i = 0; i < 64; i++) { ip.push(k[i] ^ 0x36); op.push(k[i] ^ 0x5c); } return hex(sha256b(op.concat(sha256b(ip.concat(utf8(s)))))); }
  function samaWaktu(a, b) { a = String(a); b = String(b); var r = a.length ^ b.length; for (var i = 0; i < Math.max(a.length, b.length); i++) r |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return r === 0; }
  function fromHex(h) { var o = []; for (var i = 0; i < h.length; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return decodeURIComponent(escape(String.fromCharCode.apply(null, o))); }

  // ---------- Skema tabel ----------
  var SKEMA = {
    Pesanan: ['kode', 'pin_hash', 'pin_salt', 'nama', 'wa', 'tema', 'paket', 'addon', 'harga', 'status', 'slug', 'nama_a', 'nama_b', 'tanggal', 'dibuat', 'dibayar', 'kedaluwarsa', 'catatan', 'dibuka', 'terakhir', 'sumber', 'media_kb'],
    Tamu: ['id', 'kode', 'nama', 'wa', 'dibuat', 'dibuka'],
    Rsvp: ['id', 'kode', 'nama', 'hadir', 'jumlah', 'ucapan', 'tamu', 'waktu'],
    Pengaturan: ['kunci', 'nilai']
  };
  var ANGKA = { harga: 1, dibuat: 1, dibayar: 1, kedaluwarsa: 1, dibuka: 1, terakhir: 1, media_kb: 1, jumlah: 1, waktu: 1 };
  var STATUS = ['menunggu', 'aktif', 'selesai', 'batal'];
  var DEF = {
    nama_usaha: 'DNCK INVITATION', wa: '6281234567890', kota: 'Ngantang, Malang', email: 'halo@contoh.id', instagram: 'dnckinvitation',
    promo: 'Promo akhir tahun: diskon Rp25.000 untuk 20 pemesan pertama',
    diskon: 0, tema_nonaktif: [], tema_label: {}, tema_harga: {},
    paket: [{ id: 'premium', nama: 'Premium', harga: 99000, bulan: 6, ket: 'Aktif 6 bulan setelah acara. Isi undangan diubah lewat editor.' }, { id: 'custom', nama: 'Custom', harga: 350000, bulan: 12, ket: 'Aktif 12 bulan. Warna, hiasan, huruf, dan urutan bagian bisa diubah sendiri.' }],
    addon: [{ id: 'express', nama: 'Paket Express 1 Hari Selesai', harga: 50000 }, { id: 'font', nama: 'Custom Font', harga: 50000 }, { id: 'foto5', nama: 'Tambah Foto 1 sampai 5 berkas', harga: 25000 }, { id: 'foto10', nama: 'Tambah Foto 5 sampai 10 berkas', harga: 40000 }, { id: 'rsvp', nama: 'RSVP lewat Spreadsheet', harga: 50000 }],
    rekening: [{ bank: 'Bank Contoh', nomor: '0000 0000 00', nama: 'a.n. DNCK INVITATION' }],
    faq: [{ t: 'Bagaimana cara order?', j: 'Pilih tema di katalog, tekan Pesan Sekarang, isi data, lalu transfer sesuai petunjuk. Kode pesanan dan PIN langsung Anda terima.' }, { t: 'Apakah foto bisa menyusul?', j: 'Bisa. Undangan dapat dibuka dan diubah kapan saja lewat editor memakai PIN Anda.' }, { t: 'Apakah bagian yang tidak dipakai bisa dihilangkan?', j: 'Bisa. Setiap bagian bisa dimatikan, digandakan, atau dipindah urutannya.' }, { t: 'Apakah kata-kata di undangan bisa diganti?', j: 'Bisa. Semua teks, foto, video, dan musik bisa diubah sendiri di editor.' }, { t: 'Apakah bisa dibatalkan?', j: 'Bisa selama undangan belum diterbitkan. Hubungi admin lewat WhatsApp.' }],
    pembukaan_tamu: true
  };
  var BATAS = { dok: 270000, foto: 6 * 1048576, audio: 12 * 1048576, video: 32 * 1048576, total_kb: 80 * 1024 };
  var TIPE = { 'image/jpeg': 'foto', 'image/png': 'foto', 'image/webp': 'foto', 'image/gif': 'foto', 'video/mp4': 'video', 'video/webm': 'video', 'audio/mpeg': 'audio', 'audio/mp4': 'audio', 'audio/wav': 'audio', 'audio/ogg': 'audio', 'audio/webm': 'audio' };

  // ---------- Pembantu ----------
  function ralat(pesan, kode) { var e = new Error(pesan); e.kode = kode || 'salah'; return e; }
  function teks(v, maks, wajib, nama) { v = v == null ? '' : String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim(); if (wajib && !v) throw ralat((nama || 'Isian') + ' wajib diisi.'); if (v.length > maks) throw ralat((nama || 'Isian') + ' terlalu panjang (maksimal ' + maks + ' huruf).'); return v; }
  function angka(v, a, b, nama) { v = Number(v); if (!isFinite(v) || v < a || v > b) throw ralat((nama || 'Angka') + ' harus antara ' + a + ' dan ' + b + '.'); return Math.round(v); }
  function wa(v) { var d = String(v || '').replace(/[^0-9]/g, ''); if (d.indexOf('0') === 0) d = '62' + d.slice(1); if (d.length < 9 || d.length > 15) throw ralat('Nomor WhatsApp tidak valid.'); return d; }
  function tgl(v) { v = String(v || ''); if (!v) return ''; if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(Date.parse(v))) throw ralat('Tanggal harus berbentuk TTTT-BB-HH.'); return v; }
  function slugkan(s) { return String(s || '').toLowerCase().normalize ? String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30) : String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'); }
  function acak(n, abjad) { abjad = abjad || 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; var s = ''; for (var i = 0; i < n; i++) s += abjad.charAt(Math.floor(P.acak() * abjad.length)); return s; }
  function norm(nama, o) { var s = SKEMA[nama], r = {}; s.forEach(function (k) { var v = o[k]; r[k] = ANGKA[k] ? Number(v || 0) : (v == null ? '' : String(v)); }); return r; }
  function T(n) { return P.tabel(n, SKEMA[n]); }
  function bersih(p) { var c = {}; for (var k in p) if (k !== 'pin_hash' && k !== 'pin_salt') c[k] = p[k]; c.addon = jsonAman(p.addon, []); return c; }
  function jsonAman(s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } }
  function atur() { var r = {}, b = T('Pengaturan').baris(); for (var k in DEF) r[k] = DEF[k]; b.forEach(function (x) { if (x.kunci in DEF) r[x.kunci] = jsonAman(x.nilai, DEF[x.kunci]); }); return r; }
  function aturSimpan(k, v) { var t = T('Pengaturan'), j = JSON.stringify(v); if (!t.ubah('kunci', k, { nilai: j })) t.tambah({ kunci: k, nilai: j }); }
  function rahasia() { var r = P.prop('RAHASIA'); if (!r) { r = acak(40, 'abcdefghijklmnopqrstuvwxyz0123456789'); P.prop('RAHASIA', r); } return r; }
  function karcis(peran, kode, jam) { var m = JSON.stringify({ r: peran, k: kode, e: P.waktu() + jam * 3600000 }), h = hex(utf8(m)); return h + '.' + hmac(rahasia(), h); }
  function buka(token) { var b = String(token || '').split('.'); if (b.length !== 2) return null; if (!samaWaktu(hmac(rahasia(), b[0]), b[1])) return null; var m = jsonAman(fromHex(b[0]), null); if (!m || m.e < P.waktu()) return null; return m; }
  function batasi(kunci, maks, detik) { var n = Number(P.cache.ambil('b:' + kunci) || 0); if (n >= maks) throw ralat('Terlalu banyak percobaan. Coba lagi beberapa menit lagi.', 'batas'); P.cache.simpan('b:' + kunci, String(n + 1), detik); }
  function pesananDari(kode) { var p = T('Pesanan').baris().filter(function (x) { return x.kode === kode; })[0]; return p ? norm('Pesanan', p) : null; }
  function wajibPesanan(kode) { var p = pesananDari(kode); if (!p) throw ralat('Pesanan tidak ditemukan.', 'tidakada'); return p; }
  function masaAktif(p, st) { var bulan = (st.paket.filter(function (x) { return x.id === p.paket; })[0] || { bulan: 6 }).bulan, d = p.tanggal ? Date.parse(p.tanggal) : P.waktu(); if (isNaN(d)) d = P.waktu(); var t = new Date(d); t.setMonth(t.getMonth() + bulan); return t.getTime(); }
  function slugBaru(a, b) { var dasar = slugkan(a) + (b ? '-' + slugkan(b) : ''); if (!dasar) dasar = 'undangan'; var ada = {}; T('Pesanan').baris().forEach(function (x) { ada[x.slug] = 1; }); var s = dasar; while (ada[s]) s = dasar + '-' + acak(3, 'abcdefghjkmnpqrstuvwxyz23456789'); return s; }
  function hargaHitung(st, paketId, addonIds, tema) {
    var pk = st.paket.filter(function (x) { return x.id === paketId; })[0]; if (!pk) throw ralat('Paket tidak dikenal.');
    var total = (st.tema_harga && st.tema_harga[tema] != null ? Number(st.tema_harga[tema]) : pk.harga), ad = [];
    (addonIds || []).forEach(function (id) { var a = st.addon.filter(function (x) { return x.id === id; })[0]; if (a && ad.indexOf(id) < 0) { ad.push(id); total += a.harga; } });
    total = Math.max(0, total - Number(st.diskon || 0)); return { total: total, addon: ad, paket: pk };
  }

  // ---------- Aksi publik ----------
  var A = {};
  A.publik = function () { var st = atur(); return { nama_usaha: st.nama_usaha, wa: st.wa, kota: st.kota, email: st.email, instagram: st.instagram, promo: st.promo, diskon: st.diskon, tema_nonaktif: st.tema_nonaktif, tema_label: st.tema_label, tema_harga: st.tema_harga, paket: st.paket, addon: st.addon, rekening: st.rekening, faq: st.faq, versi: P.versi || '2.0.0' }; };
  function buatPesanan(r, sumber) {
    var st = atur(), nama = teks(r.nama, 60, true, 'Nama'), nomor = wa(r.wa), tema = teks(r.tema, 40, true, 'Tema'), na = teks(r.nama_a, 30, false), nb = teks(r.nama_b, 30, false), tanggal = tgl(r.tanggal);
    if (st.tema_nonaktif.indexOf(tema) >= 0) throw ralat('Tema ini sedang tidak tersedia.');
    var h = hargaHitung(st, teks(r.paket || 'premium', 20), r.addon, tema), pin = acak(6, '0123456789'), salt = acak(12, 'abcdefghijklmnopqrstuvwxyz0123456789'), p;
    P.kunci(function () {
      var kode; do { kode = 'DNCK-' + acak(5); } while (pesananDari(kode));
      p = { kode: kode, pin_hash: sha(salt + pin), pin_salt: salt, nama: nama, wa: nomor, tema: tema, paket: h.paket.id, addon: JSON.stringify(h.addon), harga: h.total, status: 'menunggu', slug: slugBaru(na, nb), nama_a: na, nama_b: nb, tanggal: tanggal, dibuat: P.waktu(), dibayar: 0, kedaluwarsa: 0, catatan: teks(r.catatan, 300, false), dibuka: 0, terakhir: 0, sumber: sumber, media_kb: 0 };
      T('Pesanan').tambah(p);
    });
    return { pesanan: bersih(p), pin: pin, rekening: st.rekening, wa_admin: st.wa };
  }
  A.pesan = function (r) { batasi('pesan:' + wa(r.wa), 5, 3600); return buatPesanan(r, 'klien'); };
  A.masukKlien = function (r) {
    var kode = teks(r.kode, 20, true, 'Kode').toUpperCase(), pin = teks(r.pin, 10, true, 'PIN'); batasi('m:' + kode, 6, 900);
    var p = pesananDari(kode); if (!p || !samaWaktu(sha(p.pin_salt + pin), p.pin_hash)) throw ralat('Kode atau PIN salah.', 'masuk');
    if (p.status === 'batal') throw ralat('Pesanan ini sudah dibatalkan.', 'batal');
    P.cache.hapus('b:m:' + kode); return { token: karcis('klien', kode, 24 * 14), pesanan: bersih(p) };
  };
  A.masukAdmin = function (r) {
    batasi('a:' + teks(r.user, 30, true, 'Nama pengguna').toLowerCase(), 6, 900); var st = atur(), u = P.prop('ADMIN_USER'), h = P.prop('ADMIN_HASH'), s = P.prop('ADMIN_SALT');
    if (!u || !h || String(r.user).toLowerCase() !== u.toLowerCase() || !samaWaktu(sha(s + String(r.sandi || '')), h)) throw ralat('Nama pengguna atau kata sandi salah.', 'masuk');
    return { token: karcis('admin', 'admin', 12), nama: st.nama_usaha };
  };
  function cariSlug(slug) { var p = T('Pesanan').baris().filter(function (x) { return x.slug === slug; })[0]; return p ? norm('Pesanan', p) : null; }
  A.tamuAmbil = function (r) {
    var p = cariSlug(teks(r.slug, 60, true, 'Alamat')); if (!p) throw ralat('Undangan tidak ditemukan.', 'tidakada');
    var st = atur(); if (p.status !== 'aktif' && !(r.pratinjau && buka(r.token))) return { terbit: false, nama_a: p.nama_a, nama_b: p.nama_b };
    if (p.kedaluwarsa && p.kedaluwarsa < P.waktu()) return { terbit: false, kedaluwarsa: true, nama_a: p.nama_a, nama_b: p.nama_b };
    var d = P.dok.ambil(p.kode), tamu = '', vid = teks(r.vid, 40, false);
    if (r.to) { var t = T('Tamu').baris().filter(function (x) { return x.id === String(r.to) && x.kode === p.kode; })[0]; if (t) tamu = t.nama; }
    if (vid && !P.cache.ambil('v:' + p.slug + vid)) { P.cache.simpan('v:' + p.slug + vid, '1', 1800); P.kunci(function () { T('Pesanan').ubah('kode', p.kode, { dibuka: p.dibuka + 1, terakhir: P.waktu() }); if (r.to) { var t2 = T('Tamu').baris().filter(function (x) { return x.id === String(r.to); })[0]; if (t2) T('Tamu').ubah('id', t2.id, { dibuka: Number(t2.dibuka || 0) + 1 }); } }); }
    return { terbit: true, doc: d ? jsonAman(d.json, null) : null, tamu: tamu, nama_a: p.nama_a, nama_b: p.nama_b, tema: p.tema };
  };
  A.tamuUcapan = function (r) { var p = cariSlug(teks(r.slug, 60, true, 'Alamat')); if (!p) throw ralat('Undangan tidak ditemukan.', 'tidakada'); return T('Rsvp').baris().filter(function (x) { return x.kode === p.kode && String(x.ucapan || '').length; }).map(function (x) { return norm('Rsvp', x); }).sort(function (a, b) { return b.waktu - a.waktu; }).slice(0, 60).map(function (x) { return { nama: x.nama, hadir: x.hadir, ucapan: x.ucapan, waktu: x.waktu }; }); };
  A.tamuRsvp = function (r) {
    var p = cariSlug(teks(r.slug, 60, true, 'Alamat')); if (!p || p.status !== 'aktif') throw ralat('Undangan belum terbit.', 'tidakada'); batasi('r:' + p.slug + teks(r.vid, 40, false), 4, 600);
    var hadir = String(r.hadir); if (['ya', 'tidak', 'ragu'].indexOf(hadir) < 0) throw ralat('Pilih kehadiran.');
    var baris = { id: acak(8, 'abcdefghjkmnpqrstuvwxyz23456789'), kode: p.kode, nama: teks(r.nama, 60, true, 'Nama'), hadir: hadir, jumlah: hadir === 'tidak' ? 0 : angka(r.jumlah || 1, 1, 20, 'Jumlah orang'), ucapan: teks(r.ucapan, 500, false), tamu: teks(r.tamu, 20, false), waktu: P.waktu() };
    T('Rsvp').tambah(baris); return { ok: true };
  };

  // ---------- Aksi klien ----------
  function dokDari(kode) { var d = P.dok.ambil(kode); return d ? { doc: jsonAman(d.json, null), rev: d.rev, diubah: d.diubah } : { doc: null, rev: 0, diubah: 0 }; }
  function simpanDok(kode, r) {
    var doc = r.doc; if (!doc || doc.v !== 2 || !Array.isArray(doc.bagian) || typeof doc.tema !== 'string') throw ralat('Isi undangan tidak valid.');
    var j = JSON.stringify(doc); if (j.length > BATAS.dok) throw ralat('Isi undangan terlalu besar. Kurangi teks atau bagian.');
    var x = P.dok.ambil(kode), rev = (x ? x.rev : 0) + 1; P.dok.simpan(kode, rev, P.waktu(), j);
    var m = doc.inti || {}, a = m.a && m.a.panggil ? teks(m.a.panggil, 30) : '', b = m.b && m.b.panggil ? teks(m.b.panggil, 30) : '', patch = { tema: teks(doc.tema, 40) };
    if (a) patch.nama_a = a; if (b) patch.nama_b = b; if (/^\d{4}-\d{2}-\d{2}$/.test(m.tanggal || '')) patch.tanggal = m.tanggal; T('Pesanan').ubah('kode', kode, patch);
    return { rev: rev, diubah: P.waktu() };
  }
  function unggah(kode, r) {
    var tipe = String(r.tipe || ''), jenis = TIPE[tipe]; if (!jenis) throw ralat('Jenis berkas tidak didukung.');
    var b64 = String(r.data || ''), byte = Math.floor(b64.length * 3 / 4); if (byte > BATAS[jenis]) throw ralat('Berkas terlalu besar (maksimal ' + Math.round(BATAS[jenis] / 1048576) + ' MB).');
    var p = wajibPesanan(kode); if (p.media_kb + byte / 1024 > BATAS.total_kb) throw ralat('Kuota berkas pesanan ini sudah penuh.');
    var out = P.simpanMedia(kode + '-' + teks(r.nama, 60, false).replace(/[^\w.\-]+/g, '_'), tipe, b64);
    T('Pesanan').ubah('kode', kode, { media_kb: Math.round(p.media_kb + byte / 1024) }); return { url: out.url, id: out.id, jenis: jenis, ukuran: byte };
  }
  function tamuOps(kode, r) {
    var t = T('Tamu'), op = String(r.op || 'daftar');
    if (op === 'tambah') { var d = Array.isArray(r.daftar) ? r.daftar : [r.nama]; d = d.slice(0, 500); var ada = t.baris().filter(function (x) { return x.kode === kode; }).length; if (ada + d.length > 1000) throw ralat('Daftar tamu maksimal 1000 orang.'); d.forEach(function (n) { var nm = teks(typeof n === 'string' ? n : n && n.nama, 60, false); if (!nm) return; t.tambah({ id: acak(6, 'abcdefghjkmnpqrstuvwxyz23456789'), kode: kode, nama: nm, wa: n && n.wa ? wa(n.wa) : '', dibuat: P.waktu(), dibuka: 0 }); }); }
    else if (op === 'hapus') { t.hapus('id', teks(r.id, 20, true)); }
    else if (op === 'ubah') { t.ubah('id', teks(r.id, 20, true), { nama: teks(r.nama, 60, true, 'Nama'), wa: r.wa ? wa(r.wa) : '' }); }
    return t.baris().filter(function (x) { return x.kode === kode; }).map(function (x) { return norm('Tamu', x); });
  }
  function rsvpDaftar(kode) {
    var b = T('Rsvp').baris().filter(function (x) { return x.kode === kode; }).map(function (x) { return norm('Rsvp', x); }).sort(function (a, b) { return b.waktu - a.waktu; }), s = { ya: 0, tidak: 0, ragu: 0, orang: 0 };
    b.forEach(function (x) { s[x.hadir] = (s[x.hadir] || 0) + 1; if (x.hadir === 'ya') s.orang += x.jumlah; }); return { daftar: b, ringkas: s };
  }
  var AK = { // aksi klien dan admin yang berlaku pada satu pesanan (kode dari token atau dari permintaan admin)
    dok: function (k) { var p = wajibPesanan(k); var d = dokDari(k); d.pesanan = bersih(p); return d; },
    simpan: function (k, r) { return simpanDok(k, r); },
    unggah: unggah,
    tamu: tamuOps,
    rsvp: function (k) { return rsvpDaftar(k); }
  };
  Object.keys(AK).forEach(function (n) {
    A['klien' + n[0].toUpperCase() + n.slice(1)] = function (r, ctx) { if (ctx.peran !== 'klien') throw ralat('Perlu masuk dulu.', 'izin'); var p = wajibPesanan(ctx.kode); if (p.status === 'batal') throw ralat('Pesanan dibatalkan.', 'batal'); return AK[n](ctx.kode, r); };
    A['admin' + n[0].toUpperCase() + n.slice(1)] = function (r, ctx) { if (ctx.peran !== 'admin') throw ralat('Perlu masuk sebagai admin.', 'izin'); return AK[n](teks(r.kode, 20, true, 'Kode').toUpperCase(), r); };
  });
  A.klienPesanan = function (r, ctx) { if (ctx.peran !== 'klien') throw ralat('Perlu masuk dulu.', 'izin'); var p = wajibPesanan(ctx.kode), st = atur(); return { pesanan: bersih(p), rekening: st.rekening, wa_admin: st.wa, paket: st.paket }; };
  // ---------- Aksi admin ----------
  function wajibAdmin(ctx) { if (ctx.peran !== 'admin') throw ralat('Perlu masuk sebagai admin.', 'izin'); }
  A.adminRingkas = function (r, ctx) {
    wajibAdmin(ctx); var b = T('Pesanan').baris().map(function (x) { return norm('Pesanan', x); }), tm = {}, seri = {}, kpi = { pesanan: b.length, menunggu: 0, aktif: 0, selesai: 0, batal: 0, pendapatan: 0, dibuka: 0, bulan_ini: 0 }, now = new Date(P.waktu()), bl = now.getFullYear() * 12 + now.getMonth();
    b.forEach(function (x) { kpi[x.status] = (kpi[x.status] || 0) + 1; kpi.dibuka += x.dibuka; tm[x.tema] = (tm[x.tema] || 0) + 1; var d = new Date(x.dibuat), key = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); seri[key] = seri[key] || { bulan: key, pesanan: 0, pendapatan: 0 }; seri[key].pesanan++; if (x.status === 'aktif' || x.status === 'selesai') { var dp = new Date(x.dibayar || x.dibuat), k2 = dp.getFullYear() + '-' + ('0' + (dp.getMonth() + 1)).slice(-2); seri[k2] = seri[k2] || { bulan: k2, pesanan: 0, pendapatan: 0 }; seri[k2].pendapatan += x.harga; kpi.pendapatan += x.harga; if (dp.getFullYear() * 12 + dp.getMonth() === bl) kpi.bulan_ini += x.harga; } });
    return { kpi: kpi, seri: Object.keys(seri).sort().map(function (k) { return seri[k]; }).slice(-12), tema: Object.keys(tm).map(function (k) { return { tema: k, jumlah: tm[k] }; }).sort(function (a, b) { return b.jumlah - a.jumlah; }) };
  };
  A.adminPesanan = function (r, ctx) { wajibAdmin(ctx); return T('Pesanan').baris().map(function (x) { return bersih(norm('Pesanan', x)); }).sort(function (a, b) { return b.dibuat - a.dibuat; }); };
  A.adminBuat = function (r, ctx) { wajibAdmin(ctx); var o = buatPesanan(r, 'admin'); if (r.langsung) { A.adminUbah({ kode: o.pesanan.kode, status: 'aktif' }, ctx); o.pesanan.status = 'aktif'; } return o; };
  A.adminUbah = function (r, ctx) {
    wajibAdmin(ctx); var kode = teks(r.kode, 20, true).toUpperCase(), p = wajibPesanan(kode), st = atur(), patch = {};
    if (r.status !== undefined) { if (STATUS.indexOf(r.status) < 0) throw ralat('Status tidak dikenal.'); patch.status = r.status; if (r.status === 'aktif' && p.status !== 'aktif') { patch.dibayar = P.waktu(); patch.kedaluwarsa = masaAktif(p, st); } if (r.status === 'menunggu') { patch.dibayar = 0; } }
    if (r.nama !== undefined) patch.nama = teks(r.nama, 60, true, 'Nama'); if (r.wa !== undefined) patch.wa = wa(r.wa); if (r.catatan !== undefined) patch.catatan = teks(r.catatan, 300, false); if (r.harga !== undefined) patch.harga = angka(r.harga, 0, 100000000, 'Harga'); if (r.slug !== undefined) { var s = slugkan(r.slug); if (!s) throw ralat('Alamat tidak valid.'); if (T('Pesanan').baris().some(function (x) { return x.slug === s && x.kode !== kode; })) throw ralat('Alamat sudah dipakai.'); patch.slug = s; }
    if (r.kedaluwarsa !== undefined) patch.kedaluwarsa = Number(r.kedaluwarsa) || 0; if (r.tanggal !== undefined) patch.tanggal = tgl(r.tanggal);
    T('Pesanan').ubah('kode', kode, patch); return bersih(pesananDari(kode));
  };
  A.adminHapus = function (r, ctx) { wajibAdmin(ctx); var kode = teks(r.kode, 20, true).toUpperCase(); wajibPesanan(kode); P.kunci(function () { T('Pesanan').hapus('kode', kode); T('Tamu').hapus('kode', kode); T('Rsvp').hapus('kode', kode); P.dok.hapus(kode); }); return { ok: true }; };
  A.adminResetPin = function (r, ctx) { wajibAdmin(ctx); var kode = teks(r.kode, 20, true).toUpperCase(); wajibPesanan(kode); var pin = acak(6, '0123456789'), salt = acak(12, 'abcdefghijklmnopqrstuvwxyz0123456789'); T('Pesanan').ubah('kode', kode, { pin_hash: sha(salt + pin), pin_salt: salt }); return { pin: pin }; };
  A.adminPengaturan = function (r, ctx) {
    wajibAdmin(ctx); if (r.nilai) { var n = r.nilai, ok = {}; ['nama_usaha', 'kota', 'email', 'instagram', 'promo'].forEach(function (k) { if (n[k] !== undefined) ok[k] = teks(n[k], 160, false); }); if (n.wa !== undefined) ok.wa = wa(n.wa); if (n.diskon !== undefined) ok.diskon = angka(n.diskon, 0, 10000000, 'Diskon');
      ['paket', 'addon', 'rekening', 'faq'].forEach(function (k) { if (n[k] !== undefined) { if (!Array.isArray(n[k]) || n[k].length > 30) throw ralat('Data ' + k + ' tidak valid.'); ok[k] = n[k].map(function (x) { var o = {}; for (var f in x) o[f] = typeof x[f] === 'number' ? x[f] : teks(x[f], 400, false); if (k === 'paket' || k === 'addon') { o.id = slugkan(o.id || o.nama) || acak(4, 'abcdefghjk'); o.harga = angka(o.harga, 0, 100000000, 'Harga'); } if (k === 'paket') o.bulan = angka(o.bulan || 6, 1, 60, 'Masa aktif'); return o; }); } });
      if (n.tema_nonaktif !== undefined) ok.tema_nonaktif = (n.tema_nonaktif || []).map(function (x) { return teks(x, 40); }).slice(0, 200); if (n.tema_label !== undefined) { ok.tema_label = {}; for (var t in n.tema_label) ok.tema_label[teks(t, 40)] = teks(n.tema_label[t], 20); } if (n.tema_harga !== undefined) { ok.tema_harga = {}; for (var h in n.tema_harga) if (n.tema_harga[h] !== '' && n.tema_harga[h] != null) ok.tema_harga[teks(h, 40)] = angka(n.tema_harga[h], 0, 100000000, 'Harga tema'); }
      for (var k in ok) aturSimpan(k, ok[k]); }
    return atur();
  };
  A.adminGantiSandi = function (r, ctx) { wajibAdmin(ctx); var b = String(r.baru || ''); if (b.length < 8) throw ralat('Kata sandi baru minimal 8 karakter.'); var s = acak(12, 'abcdefghijklmnopqrstuvwxyz0123456789'); P.prop('ADMIN_SALT', s); P.prop('ADMIN_HASH', sha(s + b)); return { ok: true }; };
  A.adminRsvpSemua = function (r, ctx) { wajibAdmin(ctx); var s = { ya: 0, tidak: 0, ragu: 0, orang: 0 }; T('Rsvp').baris().forEach(function (x) { s[x.hadir] = (s[x.hadir] || 0) + 1; if (x.hadir === 'ya') s.orang += Number(x.jumlah || 0); }); return s; };

  var PUBLIK = { publik: 1, pesan: 1, masukKlien: 1, masukAdmin: 1, tamuAmbil: 1, tamuUcapan: 1, tamuRsvp: 1 };
  function tangani(r) {
    try {
      r = r || {}; var a = String(r.aksi || ''); if (!Object.prototype.hasOwnProperty.call(A, a)) throw ralat('Aksi tidak dikenal.', 'aksi');
      var ctx = { peran: '', kode: '' }; if (!PUBLIK[a] || r.token) { var t = buka(r.token); if (t) { ctx.peran = t.r; ctx.kode = t.k; } else if (!PUBLIK[a]) throw ralat('Sesi berakhir. Silakan masuk lagi.', 'sesi'); }
      return { ok: true, data: A[a](r, ctx) };
    } catch (e) { return { ok: false, pesan: e.kode ? e.message : 'Terjadi kesalahan di server. Coba lagi.', kode: e.kode || 'galat', rinci: e.kode ? undefined : String(e && e.message) }; }
  }
  function sediakanAdmin(user, sandi) { var s = acak(12, 'abcdefghijklmnopqrstuvwxyz0123456789'); P.prop('ADMIN_USER', user); P.prop('ADMIN_SALT', s); P.prop('ADMIN_HASH', sha(s + sandi)); rahasia(); }
  return { tangani: tangani, sediakanAdmin: sediakanAdmin, acak: acak, atur: atur, sha: sha, DEF: DEF, SKEMA: SKEMA };
}

/* ===================================================================
 *  LAPISAN MEMORI: dipakai mode demo di peramban dan uji otomatis. Data disimpan di localStorage bila ada.
 * =================================================================== */
function buatPlatMem(simpan) {
  var S = (simpan && simpan.muat()) || { t: { Pesanan: [], Tamu: [], Rsvp: [], Pengaturan: [] }, d: {}, p: {} }, cache = {}, kunci = 0;
  var ulang = function () { if (simpan) simpan.tulis(S); };
  return {
    versi: '2.0.0-demo', waktu: function () { return Date.now(); }, acak: function () { return Math.random(); },
    prop: function (k, v) { if (v === undefined) return S.p[k]; S.p[k] = String(v); ulang(); },
    kunci: function (f) { return f(); },
    cache: { ambil: function (k) { var c = cache[k]; return c && c.e > Date.now() ? c.v : null; }, simpan: function (k, v, d) { cache[k] = { v: v, e: Date.now() + (d || 600) * 1000 }; }, hapus: function (k) { delete cache[k]; } },
    tabel: function (nama) { var t = S.t[nama] = S.t[nama] || []; return {
      baris: function () { return t.map(function (x) { return Object.assign({}, x); }); },
      tambah: function (o) { t.push(Object.assign({}, o)); ulang(); },
      ubah: function (kol, val, patch) { for (var i = 0; i < t.length; i++) if (String(t[i][kol]) === String(val)) { Object.assign(t[i], patch); ulang(); return true; } return false; },
      hapus: function (kol, val) { var n = t.length; S.t[nama] = t = t.filter(function (x) { return String(x[kol]) !== String(val); }); ulang(); return n - t.length; } }; },
    dok: { ambil: function (k) { return S.d[k] ? Object.assign({}, S.d[k]) : null; }, simpan: function (k, rev, diubah, json) { S.d[k] = { rev: rev, diubah: diubah, json: json }; ulang(); }, hapus: function (k) { delete S.d[k]; ulang(); } },
    simpanMedia: function (nama, tipe, b64) { return { id: nama, url: 'data:' + tipe + ';base64,' + b64 }; },
    _S: S
  };
}

var LS={muat:function(){try{return JSON.parse(localStorage.getItem('dnck.demo.v2'))}catch(e){return null}},tulis:function(s){try{localStorage.setItem('dnck.demo.v2',JSON.stringify(s))}catch(e){}}};
var P=buatPlatMem(LS),I=buatInti(P);
if(!P.prop('ADMIN_USER')){I.sediakanAdmin('admin','admin1234')}
G.DNCK_DEMO={tangani:function(r){return new Promise(function(ok){setTimeout(function(){ok(I.tangani(JSON.parse(JSON.stringify(r))))},60)})},reset:function(){localStorage.removeItem('dnck.demo.v2');location.reload()}};
})(window);

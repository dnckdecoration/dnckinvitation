/**
 * Lapisan data. Satu pintu: API.kirim(aksi, data). Bila GAS_URL kosong, memakai backend tiruan di peramban (mode demo).
 * Prinsip kecepatan (gas-instant-ux): baca dari cache lokal dulu lalu segarkan diam-diam (SWR), tulis dengan
 * tampilan optimistis, simpan dokumen lewat antrean yang digabung dan diulang sendiri saat sinyal putus.
 */
(function (G) {
  'use strict';
  const CFG = G.DNCK || {}, DEMO = !CFG.GAS_URL, LS = (() => { try { return localStorage; } catch (e) { return { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 }; } })();
  const sesi = { token: '', peran: '', kode: '', nama: '' }, dengar = {};
  const emit = (n, d) => (dengar[n] || []).forEach((f) => f(d));
  const vid = () => { let v = LS.getItem('dnck.vid'); if (!v) { v = Math.random().toString(36).slice(2, 12); LS.setItem('dnck.vid', v); } return v; };
  const ralat = (r) => { const e = new Error(r.pesan || 'Gagal.'); e.kode = r.kode || 'galat'; return e; };
  async function kirimMentah(badan) {
    if (DEMO) return G.DNCK_DEMO.tangani(badan);
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 40000);
    try { const r = await fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(badan), signal: ctl.signal, redirect: 'follow' }); return await r.json(); } finally { clearTimeout(t); }
  }
  /** Kirim satu permintaan. Galat jaringan pada bacaan diulang 2 kali. */
  async function kirim(aksi, data, o = {}) {
    const badan = Object.assign({}, data, { aksi, token: o.token === undefined ? sesi.token : o.token }); let sisa = o.ulang === undefined ? 2 : o.ulang, r;
    for (;;) {
      try { r = await kirimMentah(badan); break; } catch (e) { if (sisa-- <= 0) { const g = new Error(navigator.onLine === false ? 'Tidak ada sambungan internet.' : 'Server belum bisa dihubungi. Coba lagi sebentar.'); g.kode = 'jaringan'; throw g; } await new Promise((k) => setTimeout(k, 700 * (3 - sisa))); }
    }
    if (!r || !r.ok) { const e = ralat(r || {}); if (e.kode === 'sesi' && badan.token) { keluar(); emit('sesi', e); } throw e; }
    return r.data;
  }
  // ---------- Cache bacaan (stale-while-revalidate) ----------
  const kc = (aksi, data, tok) => 'dnck.c.' + aksi + '.' + (tok || '').slice(-8) + '.' + JSON.stringify(data || {});
  function baca(aksi, data, onData, o = {}) {
    const k = kc(aksi, data, sesi.token); let ada = false;
    try { const c = JSON.parse(LS.getItem(k)); if (c) { ada = true; onData(c.v, true); if (o.segar && Date.now() - c.t < o.segar) return Promise.resolve(c.v); } } catch (e) { /* abaikan */ }
    return kirim(aksi, data).then((v) => { try { LS.setItem(k, JSON.stringify({ t: Date.now(), v })); } catch (e) { /* penuh */ } onData(v, false); return v; }, (e) => { if (!ada) throw e; emit('luring', e); });
  }
  function basi(awalan) { for (let i = LS.length - 1; i >= 0; i--) { const k = LS.key(i); if (k && k.indexOf('dnck.c.' + (awalan || '')) === 0) LS.removeItem(k); } }
  // ---------- Sesi ----------
  function simpanSesi() { try { sessionStorage.setItem('dnck.sesi', JSON.stringify(sesi)); LS.setItem('dnck.sesi.' + sesi.peran, JSON.stringify(sesi)); } catch (e) { /* abaikan */ } }
  function pulihSesi(peran) { try { const s = JSON.parse(LS.getItem('dnck.sesi.' + peran) || 'null'); if (s && s.token) { Object.assign(sesi, s); return true; } } catch (e) { /* abaikan */ } return false; }
  function keluar() { try { LS.removeItem('dnck.sesi.' + sesi.peran); sessionStorage.removeItem('dnck.sesi'); } catch (e) { /* abaikan */ } basi(''); Object.assign(sesi, { token: '', peran: '', kode: '', nama: '' }); }
  async function masukKlien(kode, pin) { const r = await kirim('masukKlien', { kode, pin }, { token: '', ulang: 0 }); Object.assign(sesi, { token: r.token, peran: 'klien', kode: r.pesanan.kode, nama: r.pesanan.nama }); simpanSesi(); return r; }
  async function masukAdmin(user, sandi) { const r = await kirim('masukAdmin', { user, sandi }, { token: '', ulang: 0 }); Object.assign(sesi, { token: r.token, peran: 'admin', kode: 'admin', nama: r.nama }); simpanSesi(); return r; }
  // ---------- Simpan dokumen: antrean digabung, diulang otomatis ----------
  const antre = { dok: null, jalan: false, gagal: 0, jam: 0, tujuan: null };
  function simpanDok(doc, tujuan) {
    antre.dok = doc; antre.tujuan = tujuan || null; clearTimeout(antre.jam);
    if (antre.jalan) return; antre.jam = setTimeout(kirimDok, 250);
  }
  async function kirimDok() {
    if (!antre.dok || antre.jalan) return; antre.jalan = true; const d = antre.dok, tj = antre.tujuan; antre.dok = null; emit('simpan', { s: 'jalan' });
    try {
      const r = tj ? await kirim('adminSimpan', { kode: tj, doc: d }, { ulang: 1 }) : await kirim('klienSimpan', { doc: d }, { ulang: 1 }); antre.gagal = 0; basi('klienDok'); basi('adminDok'); emit('simpan', { s: 'ok', rev: r.rev });
    } catch (e) {
      if (e.kode === 'jaringan' || e.kode === 'galat') { if (!antre.dok) antre.dok = d; antre.gagal++; emit('simpan', { s: 'tunda', n: antre.gagal, pesan: e.message }); antre.jalan = false; clearTimeout(antre.jam); antre.jam = setTimeout(kirimDok, Math.min(30000, 2000 * Math.pow(2, antre.gagal - 1))); return; }
      emit('simpan', { s: 'salah', pesan: e.message });
    }
    antre.jalan = false; if (antre.dok) { clearTimeout(antre.jam); antre.jam = setTimeout(kirimDok, 200); }
  }
  G.addEventListener('online', () => { if (antre.dok) { antre.gagal = 0; clearTimeout(antre.jam); kirimDok(); } });
  // ---------- Unggah berkas ----------
  const b64 = (blob) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(String(f.result).split(',')[1] || ''); f.onerror = () => no(f.error); f.readAsDataURL(blob); });
  async function unggah(blob, jenis, nama, tujuan) {
    const data = await b64(blob), aksi = tujuan ? 'adminUnggah' : 'klienUnggah'; let salah;
    for (let i = 0; i < 3; i++) { try { const r = await kirim(aksi, { nama, tipe: blob.type || (jenis === 'foto' ? 'image/jpeg' : ''), data, kode: tujuan }, { ulang: 0 }); return { u: r.url, j: r.jenis, n: nama, s: r.ukuran }; } catch (e) { salah = e; if (e.kode !== 'jaringan' && e.kode !== 'galat') break; await new Promise((k) => setTimeout(k, 1500 * (i + 1))); } }
    emit('unggahGagal', salah); throw salah;
  }
  /** Membangunkan skrip Google yang tidur supaya aksi pertama pengguna tidak lambat. */
  function hangatkan() { if (!DEMO) { try { fetch(CFG.GAS_URL, { mode: 'no-cors' }).catch(() => 0); } catch (e) { /* abaikan */ } } }
  G.API = { DEMO, sesi, kirim, baca, basi, masukKlien, masukAdmin, keluar, pulihSesi, simpanDok, unggah, vid, hangatkan, di: (n, f) => { (dengar[n] = dengar[n] || []).push(f); } };
})(window);

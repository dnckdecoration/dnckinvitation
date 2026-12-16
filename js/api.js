/**
 * Jembatan ke backend Apps Script.
 * - Api.panggil : menunggu jawaban server (masuk, terbitkan, dan sejenisnya).
 * - Api.Antrean : perubahan tampil saat itu juga, lalu dikirim di belakang layar.
 *                 Antrean tersimpan di perangkat, jadi aman walau sinyal putus atau halaman ditutup.
 * - Foto        : foto disimpan di IndexedDB perangkat supaya tampil tanpa menunggu server.
 */
(function (G) {
  'use strict';
  const LS = {
    baca(k, c = null) { try { const v = localStorage.getItem(k); return v === null ? c : JSON.parse(v); } catch (e) { return c; } },
    tulis(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    buang(k) { try { localStorage.removeItem(k); } catch (e) { /* penyimpanan diblokir */ } },
    kunci() { try { return Object.keys(localStorage); } catch (e) { return []; } }
  };
  const salah = (m, kode, data) => Object.assign(new Error(m), { kode, data });
  const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
  const diGas = () => !!(G.google && G.google.script && G.google.script.run);
  const acak = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'[b % 56]).join('');

  async function mentah(isi, o = {}) {
    if (G.DNCK.demo) { await jeda(G.DNCK.jeda === undefined ? 350 : G.DNCK.jeda); return JSON.parse(G.DNCK.demo(JSON.parse(JSON.stringify(isi)))); }
    if (diGas()) return new Promise((ya, tidak) => G.google.script.run.withSuccessHandler((x) => ya(JSON.parse(x))).withFailureHandler(tidak).api(isi));
    if (!G.DNCK.GAS_URL) throw salah('Backend belum dihubungkan. Isi GAS_URL di js/config.js.', 'URL');
    const c = new AbortController(), w = setTimeout(() => c.abort(), o.batas || 60000);
    // text/plain supaya browser tidak mengirim permintaan pendahuluan CORS yang tidak dilayani Apps Script.
    try { const r = await fetch(G.DNCK.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi), redirect: 'follow', signal: c.signal }); return await r.json(); } finally { clearTimeout(w); }
  }
  async function panggil(aksi, data = {}, o = {}) {
    let h; try { h = await mentah(Object.assign({}, data, { aksi, sesi: o.sesi }), o); } catch (e) { if (e && e.kode) throw e; throw salah('Sinyal terputus. Coba lagi sebentar.', 'JARINGAN'); }
    if (!h || !h.success) throw salah((h && h.message) || 'Server tidak menjawab.', (h && h.kode) || 'SERVER', h && h.data); return h.data;
  }

  class Antrean {
    constructor(nama, o) { this.k = 'dnck:antre:' + nama; this.o = o; this.isi = LS.baca(this.k, []); this.isi.forEach((x) => delete x.jalan); this.sibuk = false; this.putus = false; this.coba = 0; this.tunggu = []; G.addEventListener('online', () => this.segera()); document.addEventListener('visibilitychange', () => { if (document.hidden && this.isi.length) this.segera(); }); if (this.isi.length) this.segera(); }
    simpan() { LS.tulis(this.k, this.isi); this.o.ubah && this.o.ubah(this.status()); }
    status() { return !this.isi.length ? 'ok' : this.putus || navigator.onLine === false ? 'sinyal' : 'simpan'; }
    /** Perubahan sejenis yang belum berangkat digabung, jadi mengetik panjang tetap satu kiriman. */
    tambah(aksi, data, tunda = 0) {
      const bebas = this.isi.filter((x) => !x.jalan), akhir = this.isi[this.isi.length - 1]; let masuk = false;
      if (aksi === 'undangan.simpan') { const x = bebas.find((y) => y.aksi === aksi && y.data.id_pesanan === data.id_pesanan); if (x) { const a = x.data.perubahan, b = data.perubahan; x.data.perubahan = Object.assign({}, a, b, a.isi || b.isi ? { isi: Object.assign({}, a.isi, b.isi) } : {}, a.aktif || b.aktif ? { aktif: Object.assign({}, a.aktif, b.aktif) } : {}); masuk = true; } }
      else if (akhir && !akhir.jalan && akhir.aksi === aksi && akhir.data.id_pesanan === data.id_pesanan) {
        if (aksi === 'tamu.simpan') { const m = new Map(akhir.data.tamu.map((t) => [t.id_tamu, t])); data.tamu.forEach((t) => m.set(t.id_tamu, t)); akhir.data.tamu = [...m.values()]; masuk = true; }
        if (aksi === 'tamu.dikirim' || aksi === 'tamu.hapus') { akhir.data.id_tamu = [...new Set(akhir.data.id_tamu.concat(data.id_tamu))]; masuk = true; }
        if (aksi === 'rsvp.tampil' && akhir.data.id_rsvp === data.id_rsvp) { akhir.data.tampil = data.tampil; masuk = true; }
      }
      if (!masuk) this.isi.push({ aksi, data }); this.simpan(); clearTimeout(this.jam); this.jam = setTimeout(() => this.jalan(), tunda);
    }
    segera() { clearTimeout(this.jam); return this.jalan(); }
    /** Menunggu sampai semua perubahan sampai di server. Dipakai sebelum menyetujui atau menerbitkan. */
    habis() { if (!this.isi.length) return Promise.resolve(); this.segera(); return new Promise((ya, tidak) => this.tunggu.push([ya, tidak])); }
    lepasTunggu(e) { const t = this.tunggu; this.tunggu = []; t.forEach(([ya, tidak]) => (e ? tidak(e) : ya())); }
    async jalan() {
      if (this.sibuk || !this.isi.length) return; this.sibuk = true;
      try {
        while (this.isi.length) {
          const foto = this.isi[0].aksi === 'foto.unggah' || this.isi[0].aksi === 'tema.ornamen', n = foto ? 1 : Math.max(1, Math.min(15, (this.isi.findIndex((x) => x.aksi === 'foto.unggah' || x.aksi === 'tema.ornamen') + 1 || this.isi.length + 1) - 1)), kirim = this.isi.slice(0, n); kirim.forEach((x) => { x.jalan = 1; });
          let hasil; try {
            const sesi = this.o.sesi(); if (!sesi) throw salah('Silakan masuk lagi.', 'SESI');
            if (kirim.length === 1) { const d = Object.assign({}, kirim[0].data); if (foto) { d.data = await Foto.ambil(d.id_foto); if (!d.data) { this.isi.shift(); this.simpan(); continue; } } const h = await mentah(Object.assign(d, { aksi: kirim[0].aksi, sesi })); hasil = [h]; } else { const h = await mentah({ aksi: 'kumpulan', sesi, daftar: kirim.map((x) => Object.assign({}, x.data, { aksi: x.aksi })) }); if (!h.success) throw salah(h.message, h.kode); hasil = h.data; }
          } catch (e) { kirim.forEach((x) => delete x.jalan); if (e.kode === 'SESI') { this.simpan(); this.lepasTunggu(e); this.o.sesiHabis && this.o.sesiHabis(); return; } if (e.kode === 'URL') { this.simpan(); this.lepasTunggu(e); return; } this.putus = true; this.coba++; this.simpan(); this.lepasTunggu(salah('Sinyal terputus. Perubahan tersimpan di perangkat dan dikirim otomatis nanti.', 'JARINGAN')); clearTimeout(this.jam); this.jam = setTimeout(() => this.jalan(), Math.min(60000, 2000 * Math.pow(2, Math.min(5, this.coba)))); return; }
          this.putus = false; let ulang = false;
          kirim.forEach((x, i) => { const h = hasil[i] || { success: false, kode: 'SERVER', message: 'Server tidak menjawab.' }; delete x.jalan; if (h.success) { this.isi.splice(this.isi.indexOf(x), 1); this.o.berhasil && this.o.berhasil(x, h.data); } else if (h.kode === 'SESI') { ulang = 'SESI'; } else if ((h.kode === 'SIBUK' || h.kode === 'SERVER') && (x.n = (x.n || 0) + 1) < 5) ulang = ulang || true; else { this.isi.splice(this.isi.indexOf(x), 1); this.o.tolak && this.o.tolak(x, salah(h.message, h.kode, h.data)); } });
          this.coba = 0; this.simpan(); if (ulang === 'SESI') { this.lepasTunggu(salah('Silakan masuk lagi.', 'SESI')); this.o.sesiHabis && this.o.sesiHabis(); return; } if (ulang) await jeda(1500);
        }
        this.lepasTunggu();
      } finally { this.sibuk = false; this.o.ubah && this.o.ubah(this.status()); }
    }
  }

  // ---------- Foto di IndexedDB ----------
  const ingat = new Map(), proses = new Map(); let _db = null;
  const db = () => _db || (_db = new Promise((ya) => { try { const r = indexedDB.open('dnck', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ya(r.result); r.onerror = () => ya(null); } catch (e) { ya(null); } }));
  const toko = async (cara, f) => { const d = await db(); if (!d) return null; return new Promise((ya) => { try { const q = f(d.transaction('foto', cara).objectStore('foto')); q.onsuccess = () => ya(q.result || null); q.onerror = () => ya(null); } catch (e) { ya(null); } }); };
  const Foto = {
    simpan(id, data) { ingat.set(id, data); return toko('readwrite', (t) => t.put(data, id)); },
    buang(id) { ingat.delete(id); return toko('readwrite', (t) => t.delete(id)); },
    async ambil(id, dariServer) {
      if (!id) return ''; if (ingat.has(id)) return ingat.get(id); if (proses.has(id)) return proses.get(id);
      const p = (async () => { let v = await toko('readonly', (t) => t.get(id)); if (!v && dariServer) { try { v = (await dariServer(id)).data; if (v) toko('readwrite', (t) => t.put(v, id)); } catch (e) { v = ''; } } if (v) ingat.set(id, v); proses.delete(id); return v || ''; })(); proses.set(id, p); return p;
    },
    /** Versi langsung untuk saat menggambar: kosong dulu, lalu layar digambar ulang begitu fotonya siap. */
    url(id, dariServer, siap) { if (!id) return ''; if (ingat.has(id)) return ingat.get(id); if (!proses.has(id)) this.ambil(id, dariServer).then((v) => v && siap && siap()); return ''; },
    /** Dikecilkan di ponsel sampai sekitar 150 KB, jadi hemat kuota. */
    async kecilkan(file, maks = 1400, kb = 150, png = false) {
      if (!/^image\/(jpeg|png|webp|heic|heif)$/i.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name || '')) throw salah('Pakai foto JPG, PNG, atau WebP.', 'FOTO'); if (file.size > 40e6) throw salah('Foto terlalu besar, maksimal 40 MB.', 'FOTO');
      let g; try { g = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { g = await new Promise((ya, tidak) => { const i = new Image(), u = URL.createObjectURL(file); i.onload = () => { ya(i); setTimeout(() => URL.revokeObjectURL(u), 2000); }; i.onerror = () => tidak(salah('Foto ini tidak bisa dibuka. Coba simpan sebagai JPG dulu.', 'FOTO')); i.src = u; }); }
      const k = document.createElement('canvas'), x = k.getContext('2d'); let sisi = maks;
      for (let c = 0; c < 8; c++) { const s = Math.min(1, sisi / Math.max(g.width, g.height)); k.width = Math.max(1, Math.round(g.width * s)); k.height = Math.max(1, Math.round(g.height * s)); if (!png) { x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, k.width, k.height); } x.drawImage(g, 0, 0, k.width, k.height); if (png) { const d = k.toDataURL('image/png'); if (d.length * .75 < kb * 1024) return d; } else for (const q of [.86, .78, .7, .6]) { const d = k.toDataURL('image/jpeg', q); if (d.length * .75 < kb * 1024) return d; } sisi = Math.round(Math.max(k.width, k.height) * .8); }
      throw salah('Foto ini tidak bisa dikecilkan.', 'FOTO');
    }
  };
  G.LS = LS; G.Foto = Foto; G.Api = { panggil, Antrean, acak, jeda, diGas, salah };
})(window);

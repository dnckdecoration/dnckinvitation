/** Kerangka aplikasi: alamat halaman, penggambaran ulang, jendela, mode gelap, dan semua kejadian ketukan atau ketikan. */
(function (G) {
  'use strict';
  const U = G.UI, { es, ik, btn } = U, LS = G.LS; const AWAL = G.DNCK_AWAL || null; // diisi kalau dibuka dari Apps Script
  const memori = !!AWAL || !!G.DNCK.memori; // di dalam bingkai (iframe) alamat browser tidak disentuh sama sekali
  let alamat = '', riwayat = [], lapisan = [], jadwal = 0, fokusLama = null; const gulirLama = {};
  const App = G.App = {
    lebar: innerWidth, lapis: null, katalog: LS.baca('dnck:katalog') || { tema: G.Tema.BAWAAN, umum: {} },
    /** Alamat dasar situs untuk membuat link. */
    situs() { const s = (G.Admin && G.Admin.d && G.Admin.d.pengaturan && G.Admin.d.pengaturan.situs_url) || (G.Klien && G.Klien.ctx && G.Klien.ctx.d && G.Klien.ctx.d.umum.situs_url) || ''; if (s && !G.DNCK.demo) return s; return /^https?:/.test(location.protocol) && !AWAL ? location.href.split(/[?#]/)[0].replace(/[^/]*$/, '') : s; },
    link(jenis, kode, q = {}) {
      const s = new URLSearchParams(q).toString(); if (AWAL && AWAL.url && !App.situs()) return AWAL.url + '?' + { klien: 'k', pratinjau: 'p', undangan: 'u', katalog: 'tema' }[jenis] + '=' + encodeURIComponent(kode) + (s ? '&' + s : '');
      const d = App.situs(); if (jenis === 'undangan' && App.github() && !G.DNCK.demo) return d + 'u/' + kode + '/' + (s ? '?' + s : ''); if (jenis === 'katalog' && App.github() && !G.DNCK.demo) return d + 'katalog/' + kode + '/'; return d + '#/' + { klien: 'k/', pratinjau: 'p/', undangan: 'u/', katalog: 'katalog/' }[jenis] + kode + (s ? '?' + s : '');
    },
    github() { const a = G.Admin && G.Admin.d, k = G.Klien && G.Klien.ctx && G.Klien.ctx.d; return !!((a && a.github && a.github.aktif) || (k && k.umum.github)); },
    waAdmin() { return App.katalog.umum.wa_admin || (G.Klien && G.Klien.ctx && G.Klien.ctx.d && G.Klien.ctx.d.umum.wa_admin) || ''; },
    tema(id) { const d = [G.Admin && G.Admin.d && G.Admin.d.tema, G.Klien && G.Klien.ctx && G.Klien.ctx.d && G.Klien.ctx.d.tema, App.katalog.tema, G.Tema.BAWAAN]; for (const x of d) { const t = x && x.find((y) => y.id_tema === id); if (t) return t; } return G.Tema.BAWAAN[0]; },
    ornamen(id, t) { const u = t && t.ornamen_url; if (u) for (const k in t.ornamen) if (t.ornamen[k] === id && u[k]) return u[k]; return G.Foto.url(id, () => G.Api.panggil('publik.foto', { tema: id }), () => { U.sapu && U.sapu(); App.gambar(true); }); },

    ke(a, o = {}) { if (!a) return; a = a.replace(/^#?\/?/, ''); gulirLama[alamat] = scrollY; if (memori) { if (!o.ganti && alamat !== a) riwayat.push(alamat); alamat = a; App.pindah(); } else if (o.ganti) { history.replaceState(null, '', '#/' + a); App.pindah(); } else if (location.hash === '#/' + a) App.pindah(); else location.hash = '#/' + a; },
    mundur(cadangan) { if (memori) { if (riwayat.length) { alamat = riwayat.pop(); App.pindah(true); } else App.ke(cadangan); } else if (App.langkah > 1) { App.langkah -= 2; history.back(); } else App.ke(cadangan, { ganti: true }); },
    langkah: 0, rute: [], q: {},
    pindah(kembali) {
      if (!memori) alamat = decodeURI(location.hash.replace(/^#\/?/, '')); App.langkah++; const [j, q] = alamat.split('?'); const lama = App.rute.join('/'); App.rute = j.split('/').filter(Boolean); App.q = Object.fromEntries(new URLSearchParams(q || '')); if (lama !== App.rute.join('/')) { lapisan = []; App.lapis = null; }
      App.gambar(); if (lama !== App.rute.join('/')) { const g = kembali === true || App.balik ? gulirLama[alamat] || 0 : 0; App.balik = false; scrollTo(0, g); const m = document.querySelector('#app main'); if (m && lama) { m.setAttribute('tabindex', '-1'); m.focus({ preventScroll: true }); } }
    },
    halaman() {
      const [a, b] = App.rute; if (a === 'admin') { G.Katalog.lepas(); return G.Admin.halaman(); } if (a === 'k') { G.Katalog.lepas(); return G.Klien.halaman(b); } if (a === 'p') return G.Katalog.pratinjau(b); if (a === 'u') return G.Katalog.terbit(b); if (a === 'contoh') return G.Katalog.contoh(b); return G.Katalog.halaman(b);
    },
    gambar(nanti) { if (nanti || App.sedang) { if (!jadwal) jadwal = requestAnimationFrame(() => { jadwal = 0; App.gambar(); }); return; } if (jadwal) { cancelAnimationFrame(jadwal); jadwal = 0; }
      App.sedang = true; try { App._gambar(); } finally { App.sedang = false; }
    },
    _gambar() {
      const h = App.halaman(); document.title = h.judul ? h.judul + ' | DNCK INVITATION' : 'DNCK INVITATION'; U.gambar(document.getElementById('app'), h.html); h.pasang && h.pasang();
      const L = App.lapis && App.lapis.isi && App.lapis.isi(App.lapis), kotak = document.getElementById('lapis'), latar = document.getElementById('app'); U.gambar(kotak, L ? `<div class="tirai ${App.lapis.jenis || 'bwh'}" data-key="${App.lapis.n}" data-k="${App.lapis.kunci ? '' : 'tutupTirai'}"><div class="panel ${App.lapis.kelas || ''}" role="dialog" aria-modal="true" aria-label="${es(App.lapis.judul || 'Jendela')}" tabindex="-1">${L}</div></div>` : '');
      latar.inert = !!L; document.body.classList.toggle('terkunci', !!L || document.body.dataset.penuh === '1'); App.sedang = false; if (L && App.lapis.baru) { App.lapis.baru = false; const f = kotak.querySelector('[data-fokus], .masukan, .panel'); (App.lapis.jenis === 'sam' || App.lapis.ketik ? f : kotak.querySelector('.panel')).focus({ preventScroll: true }); App.lapis.pasang && App.lapis.pasang(kotak); } },
    /** buka({jenis:'bwh|sam|tgh', judul, isi:(s)=>html, ...}) */
    buka(o) { if (!App.lapis) fokusLama = document.activeElement; else lapisan.push(App.lapis); App.lapis = Object.assign({ n: ++App._n, baru: true }, o); App.gambar(); return App.lapis; }, _n: 0,
    tutup(semua) { const x = App.lapis; App.lapis = semua ? null : lapisan.pop() || null; if (semua) lapisan = []; App.gambar(); if (!App.lapis && fokusLama && document.contains(fokusLama)) fokusLama.focus({ preventScroll: true }); if (x && x.saatTutup) x.saatTutup(); },
    /** Jendela konfirmasi. Mengembalikan true atau false. */
    tanya(o) { return new Promise((ya) => { let h = false; App.buka({ jenis: innerWidth < 761 ? 'bwh' : 'tgh', judul: o.judul, saatTutup: () => ya(h), isi: () => `<div class="kol g12 tengah" style="align-items:center">${o.gambar || ''}<h2 class="h24">${o.judul}</h2><p class="redup">${o.teks || ''}</p>${o.isi ? o.isi() : ''}</div><div class="brs g10">${btn(o.batal || 'Batal', { j: 's', a: 'tutup', lebar: 1 })}${btn(o.ya || 'Ya', { j: o.j || 'p', a: '_ya', lebar: 1 })}</div>` }); U.aksi._ya = () => { h = true; App.tutup(); }; }); },
    tema2() { const g = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = g; LS.tulis('dnck:mode', g); App.gambar(); },
    gelap: () => document.documentElement.dataset.theme === 'dark',
    async muatKatalog() {
      let baru = null; if (!G.DNCK.demo && !G.Api.diGas() && /^https?:/.test(location.protocol)) { try { const r = await fetch('data/katalog.json', { cache: 'no-cache' }); if (r.ok) baru = await r.json(); } catch (e) { /* belum pernah diperbarui */ } } const pasang = (k) => { if (!k || !k.tema || !k.tema.length) return; App.katalog = k; LS.tulis('dnck:katalog', k); App.gambar(true); }; if (baru && baru.dibuat) return pasang(baru); try { pasang(await G.Api.panggil('publik.katalog')); } catch (e) { pasang(baru); }
    }
  };

  // ---------- Kejadian ----------
  const A = U.aksi; Object.assign(A, { tutup: () => App.tutup(), tutupTirai: (v, el, e) => { if (e.target === el) App.tutup(); }, mode: () => App.tema2(), salin: (v) => U.salin(v), kembali: (v) => App.mundur(v) });
  document.addEventListener('click', (e) => {
    const l = e.target.closest('a[href^="#/"]'); if (l && !e.ctrlKey && !e.metaKey) { e.preventDefault(); App.ke(l.getAttribute('href')); return; } const el = e.target.closest('[data-k]'); if (!el || el.disabled || (el.classList.contains('tirai') && e.target !== el)) return; const f = A[el.dataset.k]; if (f) { if (el.tagName !== 'A') e.preventDefault(); f(el.dataset.v, el, e); }
  });
  document.addEventListener('input', (e) => { const el = e.target, n = el.dataset && el.dataset.i; if (App.sedang || !n || !U.isian[n] || el.type === 'file') return; U.isian[n](el.value, el.dataset.v, el, false); });
  document.addEventListener('change', (e) => { const el = e.target; if (App.sedang || !el.dataset) return; if (el.dataset.c && U.centang[el.dataset.c]) { U.centang[el.dataset.c](el.checked, el.dataset.v, el); return; } const n = el.dataset.i; if (!n || !U.isian[n]) return; if (el.type === 'file') { const f = [...el.files]; el.value = ''; if (f.length) U.isian[n](f, el.dataset.v, el, true); } else U.isian[n](el.value, el.dataset.v, el, true); });
  document.addEventListener('submit', (e) => { e.preventDefault(); const n = e.target.dataset.f; if (n && A[n]) A[n](e.target.dataset.v, e.target, e); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && App.lapis) { e.preventDefault(); App.tutup(); } if (e.key === 'Enter' && e.target.matches && e.target.matches('tr.klik')) e.target.click(); });
  // Keterangan grafik saat disorot atau disentuh
  let tip = null; const lihatTip = (e) => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el) { if (tip) { tip.remove(); tip = null; } return; } if (!tip) { tip = document.createElement('div'); tip.className = 'tip'; document.body.append(tip); } tip.innerHTML = el.dataset.tip.split('|').map(es).join('<br>'); tip.style.left = Math.max(90, Math.min(innerWidth - 90, e.clientX)) + 'px'; tip.style.top = Math.max(60, e.clientY) + 'px'; }; document.addEventListener('pointermove', lihatTip); document.addEventListener('pointerdown', lihatTip);
  let uk = 0; addEventListener('resize', () => { clearTimeout(uk); uk = setTimeout(() => { const s = [1024, 900, 760].findIndex((x) => App.lebar >= x) !== [1024, 900, 760].findIndex((x) => innerWidth >= x); App.lebar = innerWidth; if (s) App.gambar(); }, 120); });
  addEventListener('unhandledrejection', (e) => { console.error(e.reason); });

  App.mulai = () => {
    const kini = LS.baca('dnck:mode'); if (kini) document.documentElement.dataset.theme = kini;
    if (AWAL) { alamat = AWAL.k ? 'k/' + AWAL.k : AWAL.p ? 'p/' + AWAL.p : AWAL.u ? 'u/' + AWAL.u + '?' + new URLSearchParams({ t: AWAL.t || '', n: AWAL.n || '' }) : AWAL.tema ? 'katalog/' + AWAL.tema : AWAL.h || 'katalog'; } else if (memori) alamat = G.DNCK.memori === true ? 'katalog' : G.DNCK.memori;
    if (!memori) { addEventListener('popstate', () => { App.balik = true; }); addEventListener('hashchange', () => App.pindah()); } App.pindah(); App.muatKatalog(); document.documentElement.classList.add('siap');
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !AWAL && !G.DNCK.demo && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {});
  };
})(window);

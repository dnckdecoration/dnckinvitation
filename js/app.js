/**
 * Cangkang aplikasi DNCK INVITATION: pengarah halaman (hash, tanpa muat ulang, aman di iframe), beranda katalog bergaya Kalief,
 * pemesanan, masuk, pratinjau tema, tampilan tamu, dan penyambung ke editor. Panel klien dan admin ada di panel.js.
 */
(function (G) {
  'use strict';
  const U = G.Und, T = G.TEMA, API = G.API, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const es = U.es, ik = U.ik;
  const rp = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tgl = (t) => { if (!t) return '-'; const d = typeof t === 'number' ? new Date(t) : new Date(t + 'T00:00:00'); return isNaN(d) ? '-' : d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear(); };
  const tglJam = (t) => { if (!t) return '-'; const d = new Date(t); return tgl(t) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); };
  const ADA_FRAME = (() => { try { return G.self !== G.top; } catch (e) { return true; } })();
  let pub = null, tutupFokus = null, lepasDemo = null, lepasTamu = null, ruteIni = '', jamBar = 0;
  try { pub = JSON.parse(localStorage.getItem('dnck.pub') || 'null'); } catch (e) { /* abaikan */ }

  // ---------- Pembantu tampilan ----------
  function roti(t, jenis) { let r = $('#roti-app'); if (!r) { r = document.createElement('div'); r.id = 'roti-app'; r.setAttribute('role', 'status'); r.style.cssText = 'position:fixed;left:50%;bottom:84px;transform:translateX(-50%);z-index:99;max-width:min(92vw,460px);padding:12px 18px;border-radius:10px;color:#fff;font-weight:600;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);transition:opacity .2s'; document.body.append(r); } r.textContent = t; r.style.background = jenis === 'salah' ? '#B3261E' : '#0B0B0B'; r.style.opacity = 1; r.hidden = false; clearTimeout(roti.j); roti.j = setTimeout(() => { r.style.opacity = 0; setTimeout(() => { r.hidden = true; }, 200); }, 3200); }
  function bar(mulai) { let b = $('#pemuat'); if (!b) { b = document.createElement('div'); b.id = 'pemuat'; b.className = 'pemuat'; document.body.append(b); } clearTimeout(jamBar); if (mulai) { b.style.opacity = 1; b.style.width = '70%'; } else { b.style.width = '100%'; jamBar = setTimeout(() => { b.style.opacity = 0; b.style.width = '0'; }, 250); } }
  async function kerja(fn) { bar(true); try { return await fn(); } finally { bar(false); } }
  function salin(t) { const ok = () => roti('Disalin'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, () => salinLama(t, ok)); else salinLama(t, ok); }
  function salinLama(t, ok) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { roti('Salin manual: ' + t, 'salah'); } a.remove(); }
  function unduh(nama, isi, tipe) { const b = new Blob([isi], { type: tipe }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
  function bukaLuar(url) { const a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; document.body.append(a); a.click(); a.remove(); }
  const waLink = (no, teks) => 'https://wa.me/' + String(no || '').replace(/[^0-9]/g, '') + (teks ? '?text=' + encodeURIComponent(teks) : '');
  const urlDasar = () => { try { return location.href.split('#')[0]; } catch (e) { return ''; } };
  const linkTamu = (slug, to) => urlDasar() + '#/u/' + slug + (to ? '?to=' + to : '');
  function modal(html, o = {}) {
    tutupModal(true); tutupFokus = document.activeElement; const l = document.createElement('div'); l.className = 'lapis'; l.id = 'modal'; l.innerHTML = `<div class="mdl ${o.lbr ? 'lbr' : ''}" role="dialog" aria-modal="true" aria-labelledby="mj"><button type="button" class="xt" data-a="tutupModal" aria-label="Tutup">${ik('x', 22)}</button>${html}</div>`;
    document.body.append(l); document.body.style.overflow = 'hidden'; const f = $('input,select,textarea,button:not(.xt)', l); setTimeout(() => (f || $('.xt', l)).focus(), 30);
    l.addEventListener('mousedown', (e) => { if (e.target === l && !o.kunci) tutupModal(); }); return l;
  }
  function tutupModal(diam) { const l = $('#modal'); if (!l) return; l.remove(); document.body.style.overflow = ''; if (tutupFokus && tutupFokus.focus) try { tutupFokus.focus(); } catch (e) { /* abaikan */ } if (!diam && /^\/(pesan|masuk|admin\/masuk|demo)/.test(ruteIni)) pergi('/'); }
  G.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modal') && !$('#penuh:not([hidden])')) tutupModal(); });
  const tema = (id) => T[id] || T.pematang;
  const namaTema = (id) => (tema(id).nama || id);
  const aktifTema = () => Object.keys(T).filter((k) => !(pub && pub.tema_nonaktif || []).includes(k));

  // ---------- Pengarah ----------
  function baca() { let h = ADA_FRAME ? (pergi.dalam || '') : (location.hash || ''); h = h.replace(/^#/, ''); const [p, q] = h.split('?'); const par = {}; (q || '').split('&').forEach((x) => { if (x) { const [k, v] = x.split('='); par[k] = decodeURIComponent(v || ''); } }); return { p: p || '/', par }; }
  function pergi(r) { if (ADA_FRAME) { pergi.dalam = r; arahkan(); } else if (('#' + r) === location.hash) arahkan(); else location.hash = r; }
  G.addEventListener('hashchange', () => { if (!ADA_FRAME) arahkan(); });
  const tampil = { home: 'v-home', panel: 'v-panel', tamu: 'v-tamu', editor: 'v-editor' };
  function lihatSaja(n) { Object.keys(tampil).forEach((k) => { const e = document.getElementById(tampil[k]); if (e) e.hidden = k !== n; }); document.body.dataset.tampil = n; }
  function bersihkan() { if (lepasDemo) { lepasDemo(); lepasDemo = null; } const d = $('#demo'); if (d) d.remove(); if (G.Musik) G.Musik.henti(); }
  async function arahkan() {
    const { p, par } = baca(), bagian = p.split('/').filter(Boolean), a = bagian[0] || ''; ruteIni = p; G.scrollTo(0, 0); const rt = $('#roti-app'); if (rt) rt.hidden = true;
    if (!/^(pesan|masuk|demo)$/.test(a) && !(a === 'admin' && bagian[1] === 'masuk')) tutupModal(true);
    if (a !== 'demo') bersihkan();
    if (lepasTamu && a !== 'u') { lepasTamu(); lepasTamu = null; }
    if (a === 'u') return tampilTamu(bagian[1], par);
    if (a === 'edit') { if (!API.sesi.token || API.sesi.peran !== 'klien') return pergi('/masuk'); return bukaEditor(); }
    if (a === 'klien') { if (!API.sesi.token || API.sesi.peran !== 'klien') return pergi('/masuk'); lihatSaja('panel'); return G.Panel.klien(bagian[1] || 'beranda'); }
    if (a === 'admin') {
      if (bagian[1] === 'masuk') { if (!$('#v-home').dataset.siap) berandaRender(); lihatSaja('home'); return modalAdmin(); }
      if (!API.sesi.token || API.sesi.peran !== 'admin') return pergi('/admin/masuk');
      if (bagian[1] === 'edit' && bagian[2]) return bukaEditor(bagian[2]); lihatSaja('panel'); return G.Panel.admin(bagian[1] || 'ringkas');
    }
    lihatSaja('home'); if (!$('#v-home').dataset.siap) berandaRender();
    if (a === 'demo') return demo(bagian[1]); if (a === 'pesan') return modalPesan(bagian[1]); if (a === 'masuk') return modalMasuk();
    if (a === 'katalog') { const k = $('#katalog'); if (k) k.scrollIntoView(); }
  }
  API.di('sesi', () => { roti('Sesi berakhir. Silakan masuk lagi.', 'salah'); pergi(API.sesi.peran === 'admin' ? '/admin/masuk' : '/masuk'); });

  // ---------- Pratinjau mini bergaya ponsel ----------
  function ponselMini(id, warna) {
    const w = document.createElement('div'); w.className = 'hp'; w.innerHTML = '<div class="lyr"><div class="in"></div></div>'; w.dataset.tema = id; if (warna != null) w.dataset.w = warna; return w;
  }
  const io = 'IntersectionObserver' in G ? new IntersectionObserver((E) => E.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); isiMini(e.target); } }), { rootMargin: '300px' }) : null;
  function isiMini(w) {
    const lyr = $('.lyr', w), dlm = $('.in', w); if (!lyr || !dlm || dlm.dataset.ok) return; const lb = lyr.clientWidth || 100, sk = lb / 390; w.style.setProperty('--sk', sk); dlm.dataset.ok = 1;
    try {
      const d = U.contoh(w.dataset.tema); d.warna = Number(w.dataset.w || 0); d.bagian = d.bagian.filter((b) => b.jenis === 'sampul'); d.musik = ''; d.kelopak = false; U.pasang(dlm, d, { tamu: 'Nama Tamu', statis: true });
      $$('[data-u],button,a,input', dlm).forEach((x) => { const s = document.createElement('span'); s.className = x.className; s.innerHTML = x.innerHTML; s.setAttribute('style', x.getAttribute('style') || ''); x.replaceWith(s); }); dlm.setAttribute('aria-hidden', 'true'); dlm.inert = true; const tt = $('.tutup', dlm); if (tt) { tt.style.animation = 'none'; tt.classList.remove('pergi'); }
    } catch (e) { dlm.textContent = ''; }
  }
  function pasangMini(root) { $$('.hp[data-tema]', root).forEach((w) => { if (io) io.observe(w); else isiMini(w); }); }

  // ---------- Beranda ----------
  const FITUR = [['smartphone', 'Responsive Mobile Friendly', 'Tampil rapi di semua ukuran layar ponsel.'], ['palette', 'Elegant & Colorful Styles', 'Puluhan tema dengan warna dan huruf pilihan.'], ['users', 'Custom Nama Tamu', 'Tautan khusus dengan nama tamu di sampul.'], ['music', 'Autoplay Backsound', 'Musik mengalun begitu undangan dibuka.'], ['image', 'Galeri Foto & Video', 'Foto, video, dan slide sebanyak yang Anda mau.'], ['message-circle', 'RSVP & Ucapan', 'Tamu konfirmasi hadir dan menulis ucapan.'], ['map-pin', 'Navigasi Lokasi', 'Tombol peta langsung ke lokasi acara.'], ['gift', 'Love Gift', 'Nomor rekening dan alamat kado dengan tombol salin.'], ['book-open', 'Kutipan Ayat/Quote', 'Tempatkan ayat atau kutipan favorit.'], ['clock', 'Countdown', 'Hitung mundur menuju hari bahagia.'], ['heart', 'Story Love Timeline', 'Ceritakan kisah perjalanan cinta.'], ['send', 'Sender Tools', 'Bagikan tautan tamu dan kirim lewat WhatsApp.']];
  function berandaRender() {
    const p = pub || { paket: [], addon: [], faq: [], tema_label: {}, nama_usaha: 'DNCK INVITATION', wa: '', promo: '' }, v = $('#v-home'); v.dataset.siap = 1;
    const wa = waLink(p.wa, 'Halo, saya ingin bertanya tentang undangan digital.');
    v.innerHTML = `${p.promo ? `<div class="promo" id="promo">${es(p.promo)}</div>` : ''}
<header class="kp"><div class="wrap"><a class="lg" href="#/" data-a="beranda">${logoSvg()}<span>${es(p.nama_usaha || 'DNCK INVITATION')}</span></a><button type="button" class="hamb" data-a="menu" aria-label="Buka menu" aria-expanded="false">${ik('menu', 24)}</button>
<nav class="menu" id="menu" aria-label="Menu utama"><a href="#/" data-a="ke" data-k="atas">HOME</a><a href="#katalog" data-a="ke" data-k="katalog">Produk</a><a href="#harga" data-a="ke" data-k="harga">Harga</a><a href="#kontak" data-a="ke" data-k="kontak">Kontak Kami</a><a href="#/masuk" class="btn-masuk" data-a="masuk">${ik('log-in', 18)}Masuk</a></nav></div></header>
<section class="hero" id="atas"><div class="wrap"><h1>Undangan Digital Pernikahan Online</h1><p>Buat undangan pernikahan digital yang elegan, lengkap dengan galeri, musik, RSVP, dan tautan nama tamu. Semua isinya bisa Anda ubah sendiri lewat editor.</p><div class="aksi"><a class="bn putih" href="#katalog" data-a="ke" data-k="katalog">Katalog</a><a class="bn putih" href="#harga" data-a="ke" data-k="harga">${p.diskon ? 'Diskon ' + rp(p.diskon) : 'Lihat Harga'}</a></div>
<div class="pgg" aria-hidden="true">${['pematang', 'majalah', 'layar'].map((t, i) => `<div class="hp" data-tema="${t}" data-w="${i}"><div class="lyr"><div class="in"></div></div></div>`).join('')}</div></div></section>
<section class="sek"><div class="wrap"><h2>FITUR UNDANGAN DIGITAL TERBAIK</h2><p class="sub">Semua yang dibutuhkan undangan pernikahan modern sudah termasuk.</p><div class="fitur">${FITUR.map((f) => `<div>${ik(f[0], 30)}<b>${es(f[1])}</b><span>${es(f[2])}</span></div>`).join('')}</div></div></section>
<section class="sek abu" id="katalog"><div class="wrap"><h2 class="kat-judul">KATALOG TEMA PILIHAN</h2><p class="sub">Ketuk Lihat Demo untuk mencoba undangan sungguhan, lalu pesan tema yang Anda suka.</p><div class="tabs" role="group" aria-label="Jenis tema"><button type="button" data-a="kat" data-k="foto" aria-pressed="true">Tema Foto</button><button type="button" data-a="kat" data-k="non" aria-pressed="false">Tema Non Foto</button><button type="button" data-a="kat" data-k="game" aria-pressed="false">Tema Game</button></div><div class="gaya" id="gayaBar" role="group" aria-label="Gaya tema"></div><div class="grid" id="grid"></div></div></section>
<section class="sek"><div class="wrap"><h2>CARA PESAN</h2><p class="sub">Empat langkah, tanpa ribet.</p><div class="cara"><div><b>Pilih tema</b><span>Lihat demo lalu pilih yang paling cocok.</span></div><div><b>Isi data & bayar</b><span>Isi formulir, lalu transfer sesuai petunjuk.</span></div><div><b>Edit sendiri</b><span>Masuk dengan kode dan PIN 6 angka.</span></div><div><b>Bagikan</b><span>Kirim tautan ke tamu lewat WhatsApp.</span></div></div></div></section>
<section class="sek abu" id="harga"><div class="wrap"><h2>HARGA</h2><p class="sub">Harga jelas, tanpa biaya tersembunyi.</p><div class="harga">${p.paket.map((k, i) => `<div class="paket ${i === 0 ? 'terpilih' : ''}"><b>${es(k.nama)}</b><div class="rp">${rp(k.harga)}</div><div class="rd">${es(k.ket || '')}</div><a class="bn ${i === 0 ? 'putih' : ''}" href="#katalog" data-a="ke" data-k="katalog">Pilih Tema</a></div>`).join('')}</div><ul class="addon">${p.addon.map((a) => `<li><span>${es(a.nama)}</span><b>${rp(a.harga)}</b></li>`).join('')}</ul></div></section>
<section class="sek"><div class="wrap"><h2>PERTANYAAN UMUM</h2><p class="sub">&nbsp;</p><div class="faq">${p.faq.map((f) => `<details><summary>${es(f.t)}</summary><p>${es(f.j)}</p></details>`).join('')}</div></div></section>
<section class="cta" id="kontak"><h2>Siap membuat undangan Anda?</h2><p>Hubungi kami lewat WhatsApp, kami bantu sampai undangan terbit.</p><a class="bn wa" href="${es(wa)}" target="_blank" rel="noopener noreferrer">${ik('message-circle', 20)}Chat WhatsApp</a></section>
<footer class="kaki"><div class="wrap"><div><b style="color:#fff">${es(p.nama_usaha || '')}</b><small>${es(p.kota || '')}</small></div><div>${p.email ? `<a href="mailto:${es(p.email)}">${es(p.email)}</a><br>` : ''}${p.instagram ? `Instagram @${es(p.instagram)}` : ''}</div><div><a href="#/admin/masuk" data-a="admin">Masuk admin</a></div></div></footer>
<a class="wa-melayang" href="${es(wa)}" target="_blank" rel="noopener noreferrer">${ik('message-circle', 20)}AMBIL PROMO</a>${API.DEMO ? '<div class="mode" role="note">Mode demo: data tersimpan di peramban ini</div>' : ''}`;
    pasangMini($('.pgg', v)); gridRender('foto');
  }
  function logoSvg() { return '<svg width="30" height="26" viewBox="0 0 30 26" aria-hidden="true"><rect x="1" y="5" width="28" height="20" rx="5" fill="#fff"/><path d="M2 8l13 9 13-9" fill="none" stroke="#000" stroke-width="2.6" stroke-linejoin="round"/><path d="M15 1.5c1.7-2 5 0 3.600 2.600-.8 1.400-2.400 2-3.600 3-1.200-1-2.800-1.600-3.600-3C10 1.500 13.300-.5 15 1.500z" fill="#fff"/></svg>'; }
  let katAktif = 'foto', gayaAktif = '';
  function gridRender(kat) {
    katAktif = kat || katAktif; const g = $('#grid'); if (!g) return; const ids = aktifTema().filter((k) => (tema(k).kat || 'foto') === katAktif), lab = (pub && pub.tema_label) || {}, gs = Array.from(new Set(ids.map((k) => tema(k).gaya).filter(Boolean)));
    const game = katAktif === 'game', F = (G.GAME && G.GAME.FAMILI) || {};
    $('#gayaBar').innerHTML = game ? [['', 'Semua (' + ids.length + ')'], ['terbaik', 'Tema terbaik'], ...Object.keys(F).map((k) => ['f:' + k, F[k]])].map(([k, n]) => `<button type="button" data-a="gaya" data-k="${es(k)}" aria-pressed="${gayaAktif === k}">${es(n)}</button>`).join('') : gs.length > 1 ? `<button type="button" data-a="gaya" data-k="" aria-pressed="${!gayaAktif}">Semua</button>` + gs.map((x) => `<button type="button" data-a="gaya" data-k="${es(x)}" aria-pressed="${gayaAktif === x}">${es(x)}</button>`).join('') : '';
    const L = ids.filter((k) => !gayaAktif || (game ? (gayaAktif === 'terbaik' ? tema(k).terbaik : 'f:' + tema(k).keluarga === gayaAktif) : tema(k).gaya === gayaAktif)).sort((x, y) => (game ? (tema(y).terbaik ? 1 : 0) - (tema(x).terbaik ? 1 : 0) || (tema(x).urutan || 0) - (tema(y).urutan || 0) : 0)); $$('.tabs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.k === katAktif));
    g.innerHTML = L.length ? L.map((k) => { const t = tema(k), h = pub && pub.tema_harga && pub.tema_harga[k] != null ? pub.tema_harga[k] : (pub && pub.paket[0] ? pub.paket[0].harga : 0); return `<article class="kd"><div class="foto"><span class="lab">${es(lab[k] || t.label || 'TEMA')}</span>${t.terbaik ? '<span class="lab tb2">TERBAIK</span>' : ''}<div class="hp" data-tema="${k}"><div class="lyr"><div class="in"></div></div></div></div><h3>${es(t.nama)}</h3><div class="ny">${es(t.ket || '')}</div>${t.dunia ? `<div class="sw3" aria-label="Palet warna">${t.palet.map((p) => `<span title="${es(p.nama)}">${p.contoh.map((w) => `<i style="background:${w}"></i>`).join('')}</span>`).join('')}</div>` : ''}<div class="hg">Mulai ${rp(h)}</div><a class="bn" href="#/demo/${k}" data-a="demo" data-k="${k}">LIHAT DEMO</a><a class="bn garis" href="#/pesan/${k}" data-a="pesan" data-k="${k}">PESAN SEKARANG</a></article>`; }).join('') : '<p class="ks">Belum ada tema di kategori ini.</p>';
    pasangMini(g);
  }

  // ---------- Pratinjau demo ----------
  function demo(id) {
    if (!T[id]) return pergi('/'); bersihkan(); const t = T[id], d = document.createElement('div'); d.className = 'demo'; d.id = 'demo'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Demo tema ' + t.nama);
    const doc = U.contoh(id); let ayo = null; const pal = (t.palet || []).map((p, i) => `<button type="button" data-a="warnaDemo" data-i="${i}" aria-pressed="${i === 0}"><i style="background:${(p.contoh || ['#999'])[0]};border:1px solid #888"></i><i style="background:${(p.contoh || ['', '#999'])[2] || '#999'}"></i>${es(p.nama)}</button>`).join('');
    d.innerHTML = `<button type="button" class="bn putih kecil tutup2" data-a="tutupDemo">${ik('x', 18)}Tutup</button><div class="hp"><div class="lyr"><div class="isd" id="isiDemo"></div></div></div><div class="sisi"><h2>${es(t.nama)}</h2><p>${es(t.ket || '')}</p>${pal ? `<b style="font-size:13px;letter-spacing:.1em">PILIHAN WARNA</b><div class="warna">${pal}</div>` : ''}<a class="bn putih pnh" href="#/pesan/${id}" data-a="pesan" data-k="${id}">PESAN TEMA INI</a></div><div class="bawah"><a class="bn putih" href="#/pesan/${id}" data-a="pesan" data-k="${id}">PESAN TEMA INI</a></div>`;
    document.body.append(d); const pasangLagi = () => { if (ayo) ayo.lepas(); if (G.Musik) G.Musik.henti(); ayo = U.pasang($('#isiDemo'), JSON.parse(JSON.stringify(doc)), { tamu: 'Nama Tamu' }); }; pasangLagi();
    d.addEventListener('click', (e) => { const b = e.target.closest('[data-a=warnaDemo]'); if (b) { doc.warna = +b.dataset.i; $$('[data-a=warnaDemo]', d).forEach((x) => x.setAttribute('aria-pressed', x === b)); pasangLagi(); } });
    lepasDemo = () => { if (ayo) ayo.lepas(); ayo = null; }; setTimeout(() => $('.tutup2', d).focus(), 30);
  }

  // ---------- Pemesanan ----------
  function modalPesan(id) {
    if (!pub) return kerja(() => muatPub()).then(() => modalPesan(id)); if (!T[id] || (pub.tema_nonaktif || []).includes(id)) return pergi('/'); const t = T[id];
    const p = pub, hargaTema = (pk) => (p.tema_harga && p.tema_harga[id] != null ? Number(p.tema_harga[id]) : pk.harga);
    modal(`<h2 id="mj">Pesan tema ${es(t.nama)}</h2><p class="sub">Isi data singkat. Kode pesanan dan PIN langsung Anda terima, foto dan teks bisa diisi nanti lewat editor.</p>
<form class="f" id="fPesan" novalidate><label>Nama pemesan<input name="nama" autocomplete="name" required maxlength="60"><span class="err" data-e="nama" hidden></span></label>
<label>Nomor WhatsApp<input name="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="08xxxxxxxxxx" required><span class="err" data-e="wa" hidden></span></label>
<div class="d2"><label>Nama mempelai pria<input name="nama_a" maxlength="30"></label><label>Nama mempelai wanita<input name="nama_b" maxlength="30"></label></div>
<label>Tanggal acara <small>(boleh dikosongkan dulu)</small><input name="tanggal" type="date"></label>
<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">Paket</legend><div class="pilihan">${p.paket.map((k, i) => `<label class="opsi"><input type="radio" name="paket" value="${es(k.id)}" ${i === 0 ? 'checked' : ''}><span>${es(k.nama)}<br><small style="font-weight:400;color:var(--redup)">${es(k.ket || '')}</small></span><b>${rp(hargaTema(k))}</b></label>`).join('')}</div></fieldset>
${p.addon.length ? `<fieldset style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:14px;margin-bottom:6px">Tambahan</legend><div class="pilihan">${p.addon.map((a) => `<label class="opsi"><input type="checkbox" name="addon" value="${es(a.id)}"><span>${es(a.nama)}</span><b>${rp(a.harga)}</b></label>`).join('')}</div></fieldset>` : ''}
<label>Catatan <small>(opsional)</small><textarea name="catatan" maxlength="300"></textarea></label>
<div class="total"><span>Total</span><b id="total">${rp(0)}</b></div><p class="err" id="eForm" role="alert" hidden></p><button class="bn pnh" type="submit">${ik('shopping-cart', 18)}Buat Pesanan</button></form>`);
    const f = $('#fPesan'), hitung = () => { const pk = p.paket.find((k) => k.id === f.paket.value) || p.paket[0]; let tot = hargaTema(pk); $$('[name=addon]:checked', f).forEach((c) => { const a = p.addon.find((x) => x.id === c.value); if (a) tot += a.harga; }); tot = Math.max(0, tot - Number(p.diskon || 0)); $('#total').textContent = rp(tot); }; f.addEventListener('change', hitung); hitung();
    f.addEventListener('submit', async (e) => {
      e.preventDefault(); const ge = (n, m) => { const x = $(`[data-e=${n}]`, f); x.textContent = m || ''; x.hidden = !m; return !m; }; let ok = true; const nm = f.nama.value.trim(), no = f.wa.value.replace(/\D/g, '');
      ok = ge('nama', nm ? '' : 'Nama wajib diisi.') && ok; ok = ge('wa', no.length >= 9 && no.length <= 15 ? '' : 'Nomor WhatsApp belum benar.') && ok; if (!ok) { (f.querySelector('.err:not([hidden])') || {}).previousElementSibling && f.querySelector('.err:not([hidden])').previousElementSibling.focus(); return; }
      const bt = $('button[type=submit]', f); bt.disabled = true; bt.textContent = 'Memproses...';
      try { const r = await kerja(() => API.kirim('pesan', { nama: nm, wa: f.wa.value, tema: id, paket: f.paket.value, addon: $$('[name=addon]:checked', f).map((c) => c.value), nama_a: f.nama_a.value, nama_b: f.nama_b.value, tanggal: f.tanggal.value, catatan: f.catatan.value }, { token: '', ulang: 0 })); sukses(r); } catch (er) { const x = $('#eForm'); x.textContent = er.message; x.hidden = false; bt.disabled = false; bt.innerHTML = ik('shopping-cart', 18) + 'Buat Pesanan'; }
    });
  }
  function sukses(r) {
    const k = r.pesanan, rek = r.rekening || [], pesanWa = `Halo, saya ${k.nama}. Pesanan ${k.kode} (tema ${namaTema(k.tema)}) sebesar ${rp(k.harga)}. Mohon dicek ya.`;
    modal(`<div class="sukses"><h2 id="mj" style="text-align:center;margin:0 0 4px">Pesanan dibuat</h2><p class="sub" style="text-align:center">Simpan kode dan PIN ini. PIN hanya tampil sekali.</p><div class="kode" id="kd">${es(k.kode)}</div><div class="pin" id="pn">${es(r.pin)}</div><div style="display:flex;gap:8px;justify-content:center;margin:12px 0"><button class="bn kecil garis" data-a="salin" data-t="${es(k.kode)}">Salin kode</button><button class="bn kecil garis" data-a="salin" data-t="${es(r.pin)}">Salin PIN</button></div>
<div class="kartuinfo"><b>Total ${rp(k.harga)}</b>${rek.map((x) => `<span>${es(x.bank)} ${es(x.nomor)}<br>${es(x.nama)}</span>`).join('')}<span>Setelah transfer, kirim bukti lewat WhatsApp agar undangan segera diaktifkan.</span></div>
<div style="display:grid;gap:10px;margin-top:14px"><a class="bn wa pnh" target="_blank" rel="noopener noreferrer" href="${es(waLink(r.wa_admin, pesanWa))}">${ik('message-circle', 18)}Kirim bukti lewat WhatsApp</a><button class="bn pnh" data-a="langsungMasuk" data-kode="${es(k.kode)}" data-pin="${es(r.pin)}">${ik('log-in', 18)}Masuk ke panel saya</button></div></div>`, { kunci: true });
  }
  async function muatPub() { const r = await API.kirim('publik', {}, { token: '' }); pub = r; try { localStorage.setItem('dnck.pub', JSON.stringify(r)); } catch (e) { /* abaikan */ } return r; }

  // ---------- Masuk ----------
  function modalMasuk() {
    modal(`<h2 id="mj">Masuk klien</h2><p class="sub">Gunakan kode pesanan dan PIN 6 angka yang Anda terima saat memesan.</p><form class="f" id="fMasuk" novalidate><label>Kode pesanan<input name="kode" autocomplete="username" placeholder="DNCK-XXXXX" autocapitalize="characters" required></label><label>PIN 6 angka<input name="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="6" required></label><p class="err" id="eMasuk" role="alert" hidden></p><button class="bn pnh" type="submit">${ik('log-in', 18)}Masuk</button></form><p class="sub" style="margin:14px 0 0;font-size:13px">Lupa PIN? Hubungi admin lewat WhatsApp.</p>`);
    $('#fMasuk').addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target, bt = $('button', f), er = $('#eMasuk'); er.hidden = true; if (!f.kode.value.trim() || !f.pin.value.trim()) { er.textContent = 'Isi kode dan PIN.'; er.hidden = false; return; } bt.disabled = true; try { await kerja(() => API.masukKlien(f.kode.value.trim().toUpperCase(), f.pin.value.trim())); tutupModal(true); pergi('/klien'); } catch (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; } });
  }
  function modalAdmin() {
    modal(`<h2 id="mj">Masuk admin</h2><p class="sub">Khusus pengelola usaha.</p><form class="f" id="fAdm" novalidate><label>Nama pengguna<input name="user" autocomplete="username" required></label><label>Kata sandi<input name="sandi" type="password" autocomplete="current-password" required></label><p class="err" id="eAdm" role="alert" hidden></p><button class="bn pnh" type="submit">${ik('shield-check', 18)}Masuk</button></form>${API.DEMO ? '<p class="sub" style="margin:14px 0 0;font-size:13px">Mode demo: pengguna admin, kata sandi admin1234.</p>' : ''}`);
    $('#fAdm').addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target, er = $('#eAdm'), bt = $('button', f); er.hidden = true; bt.disabled = true; try { await kerja(() => API.masukAdmin(f.user.value.trim(), f.sandi.value)); tutupModal(true); pergi('/admin'); } catch (x) { er.textContent = x.message; er.hidden = false; bt.disabled = false; } });
  }

  // ---------- Tampilan tamu ----------
  async function tampilTamu(slug, par) {
    lihatSaja('tamu'); const v = $('#v-tamu'); v.innerHTML = '<div style="min-height:100dvh;display:grid;place-items:center;background:#111;color:#fff"><div class="rangka" style="width:min(320px,70vw);height:12px"></div></div>';
    try {
      const r = await API.kirim('tamuAmbil', { slug, to: par.to || '', vid: API.vid(), pratinjau: API.sesi.token ? 1 : 0 }, { token: API.sesi.token || '' });
      if (!r.terbit || !r.doc) { v.innerHTML = `<div style="min-height:100dvh;display:grid;place-items:center;padding:24px;text-align:center;background:#111;color:#fff"><div><h1 style="font-size:24px">${r.kedaluwarsa ? 'Undangan sudah berakhir' : 'Undangan belum terbit'}</h1><p style="color:#bbb">${es([r.nama_a, r.nama_b].filter(Boolean).join(' & '))}</p></div></div>`; return; }
      const ucap = await API.kirim('tamuUcapan', { slug }, { token: '' }).catch(() => null); const doc = r.doc; U.lengkapi(doc); U.siapMedia(doc); v.innerHTML = '<div id="tamuIsi" style="position:fixed;inset:0;background:#000"></div>'; document.title = 'Undangan ' + [r.nama_a, r.nama_b].filter(Boolean).join(' & ');
      const o = { tamu: r.tamu || par.nama || '', kirim: (x) => { API.kirim('tamuRsvp', { slug, nama: x.nama, ucapan: x.ucapan, hadir: x.hadir, jumlah: x.jumlah, tamu: par.to || '', vid: API.vid() }, { token: '', ulang: 1 }).catch((e) => roti(e.message, 'salah')); } }; if (ucap && ucap.length) o.ucapan = ucap;
      const a = U.pasang($('#tamuIsi'), doc, o); lepasTamu = () => { a.lepas(); if (G.Musik) G.Musik.henti(); document.title = 'DNCK INVITATION'; };
    } catch (e) { v.innerHTML = `<div style="min-height:100dvh;display:grid;place-items:center;padding:24px;text-align:center;background:#111;color:#fff"><div><h1 style="font-size:22px">Undangan tidak dapat dibuka</h1><p style="color:#bbb">${es(e.message)}</p></div></div>`; }
  }

  // ---------- Editor ----------
  let editKode = null;
  async function bukaEditor(kodeAdmin) {
    lihatSaja('editor'); const adm = !!kodeAdmin, tujuan = adm ? kodeAdmin : null; editKode = kodeAdmin || API.sesi.kode;
    const r = await kerja(() => API.kirim(adm ? 'adminDok' : 'klienDok', adm ? { kode: kodeAdmin } : {}, { ulang: 1 })).catch((e) => { roti(e.message, 'salah'); pergi(adm ? '/admin' : '/klien'); return null; }); if (!r) return;
    const p = r.pesanan; let doc = r.doc; if (!doc) { doc = U.contoh(p.tema); doc.inti = doc.inti || {}; doc.inti.a = Object.assign({}, doc.inti.a, p.nama_a ? { panggil: p.nama_a } : {}); doc.inti.b = Object.assign({}, doc.inti.b, p.nama_b ? { panggil: p.nama_b } : {}); if (p.tanggal) doc.inti.tanggal = p.tanggal; }
    const dr = await G.Editor.draf(editKode), dariDraf = !!(dr && dr.doc && dr.t > (r.diubah || 0) + 1000); if (dariDraf) doc = dr.doc;
    G.Editor.buka({ id: editKode, doc, tema: p.tema, status: dariDraf ? 'Mengirim perubahan tersimpan...' : 'Tersimpan di server', hook: { simpan: (d) => API.simpanDok(d, tujuan), unggah: (b, j, n) => API.unggah(b, j, n, tujuan), keluar: () => pergi(adm ? '/admin/pesanan' : '/klien') } });
    if (dariDraf) { API.simpanDok(doc, tujuan); roti('Perubahan yang belum terkirim dipulihkan dan dikirim ke server.'); }
  }
  API.di('simpan', (e) => { if (!G.Editor || document.body.dataset.tampil !== 'editor') return; G.Editor.status(e.s === 'ok' ? 'Tersimpan di server' : e.s === 'jalan' ? 'Menyimpan ke server...' : e.s === 'tunda' ? 'Tidak ada sinyal. Mencoba lagi otomatis...' : 'Gagal menyimpan: ' + (e.pesan || '')); if (e.s === 'salah') roti(e.pesan || 'Gagal menyimpan', 'salah'); });
  API.di('unggahGagal', (e) => roti('Berkas belum terunggah: ' + (e && e.message), 'salah'));

  // ---------- Aksi klik (delegasi) ----------
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    switch (a) {
      case 'beranda': e.preventDefault(); pergi('/'); break;
      case 'menu': { const m = $('#menu'), o = m.classList.toggle('terbuka'); b.setAttribute('aria-expanded', o); b.innerHTML = ik(o ? 'x' : 'menu', 24); break; }
      case 'ke': { e.preventDefault(); const m = $('#menu'); if (m) { m.classList.remove('terbuka'); const hb = $('.hamb'); if (hb) { hb.setAttribute('aria-expanded', 'false'); hb.innerHTML = ik('menu', 24); } } if (ruteIni !== '/' && ruteIni !== '') pergi('/'); const t = document.getElementById(b.dataset.k); if (t) t.scrollIntoView(); else G.scrollTo(0, 0); break; }
      case 'masuk': e.preventDefault(); pergi('/masuk'); break; case 'admin': e.preventDefault(); pergi('/admin/masuk'); break;
      case 'kat': gayaAktif = ''; gridRender(b.dataset.k); break; case 'gaya': gayaAktif = b.dataset.k; gridRender(); break;
      case 'demo': e.preventDefault(); pergi('/demo/' + b.dataset.k); break; case 'pesan': e.preventDefault(); bersihkan(); pergi('/pesan/' + b.dataset.k); break;
      case 'tutupDemo': pergi('/'); break; case 'tutupModal': tutupModal(); break;
      case 'salin': salin(b.dataset.t); break;
      case 'langsungMasuk': try { await kerja(() => API.masukKlien(b.dataset.kode, b.dataset.pin)); tutupModal(true); pergi('/klien'); } catch (x) { roti(x.message, 'salah'); } break;
    }
  });

  G.App = { U, T, API, $, $$, es, ik, rp, tgl, tglJam, roti, bar, kerja, salin, unduh, bukaLuar, waLink, linkTamu, modal, tutupModal, pergi, tema, namaTema, aktifTema, get pub() { return pub; }, muatPub, BULAN };
  function mulai() {
    document.documentElement.dataset.tema = (() => { try { return localStorage.getItem('dnck.gelap') === '1' ? 'gelap' : 'terang'; } catch (e) { return 'terang'; } })();
    API.pulihSesi('klien'); if (/^#?\/admin/.test(location.hash || '')) API.pulihSesi('admin');
    API.hangatkan(); arahkan(); const awal = JSON.stringify(pub); muatPub().then(() => { if (JSON.stringify(pub) !== awal && $('#v-home').dataset.siap && !$('#modal') && !$('#demo') && ruteIni.length < 2) berandaRender(); }).catch(() => 0);
  }
  G.addEventListener('DOMContentLoaded', mulai); if (document.readyState !== 'loading') mulai();
})(window);

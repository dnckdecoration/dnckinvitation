/** Panel klien dan admin. Setiap menu dirender dari cache lokal dulu (0 ms), lalu disegarkan diam-diam dari server. */
(function (G) {
  'use strict';
  const A = G.App, { $, $$, es, ik, rp, tgl, tglJam, roti, kerja, salin, unduh, waLink, linkTamu, modal, tutupModal, pergi, API, U } = A;
  const root = () => $('#v-panel');
  const STAT = { menunggu: 'Menunggu bayar', aktif: 'Aktif', selesai: 'Selesai', batal: 'Batal' };
  const lenc = (s) => `<span class="lencana ${s}">${s === 'aktif' ? ik('circle-check', 14) : s === 'menunggu' ? ik('hourglass', 14) : s === 'batal' ? ik('circle-x', 14) : ik('badge-check', 14)}${STAT[s] || s}</span>`;
  let tab = '', data = {}, saring = { q: '', st: '' };

  function kerangka(peran, menus, aktif, judul, isi, aksiAtas) {
    const gelap = document.documentElement.dataset.tema === 'gelap';
    root().innerHTML = `<div class="pn"><nav class="sisi-nav" aria-label="Menu panel"><a class="lg" href="#/" data-a="beranda">${ik('mail', 22)}<span>DNCK</span></a>${menus.map((m) => `<button type="button" data-a="tab" data-k="${m[0]}" ${aktif === m[0] ? 'aria-current="page"' : ''}>${ik(m[2], 20)}${m[1]}</button>`).join('')}<div class="bawah"><button type="button" data-a="gelap">${ik(gelap ? 'sun' : 'moon', 20)}${gelap ? 'Mode terang' : 'Mode gelap'}</button><button type="button" data-a="keluar">${ik('log-out', 20)}Keluar</button></div></nav>
<main class="ut" id="utama"><div class="at"><h1>${judul}</h1>${aksiAtas || ''}<button type="button" class="bn kecil garis" data-a="gelap" aria-label="Ganti mode gelap">${ik(gelap ? 'sun' : 'moon', 18)}</button></div><div id="isiTab">${isi}</div></main>
<nav class="nav-bawah" style="--n:${menus.length + 1}" aria-label="Menu panel">${menus.map((m) => `<button type="button" data-a="tab" data-k="${m[0]}" aria-label="${m[1]}" ${aktif === m[0] ? 'aria-current="page"' : ''}>${ik(m[2], 22)}${m[3] || m[1]}</button>`).join('')}<button type="button" data-a="keluar">${ik('log-out', 22)}Keluar</button></nav></div>`;
  }
  const rangka = (n = 3) => Array.from({ length: n }, () => '<div class="rangka" style="height:84px;margin-bottom:12px"></div>').join('');
  const isiTab = (h) => { const e = $('#isiTab'); if (e) e.innerHTML = h; };
  const gagal = (e) => { roti(e.message || 'Gagal.', 'salah'); };
  /** Muat data dengan cache dulu lalu segarkan. onData dipanggil dua kali bila cache ada. */
  const muat = (aksi, d, fn) => API.baca(aksi, d, (v, dariCache) => { fn(v, dariCache); }).catch((e) => { if (e.kode !== 'sesi') gagal(e); });

  // ================= KLIEN =================
  const MK = [['beranda', 'Beranda', 'layout-dashboard'], ['tamu', 'Tamu', 'users'], ['rsvp', 'RSVP', 'message-circle']];
  function klien(t) {
    tab = t; const j = { beranda: 'Beranda', tamu: 'Daftar Tamu', rsvp: 'Rekap RSVP' }[t] || 'Beranda'; kerangka('klien', MK, t, j, rangka(3));
    if (t === 'tamu') { muat('klienPesanan', {}, (v) => { data.kp = v; if (tab === 'tamu' && data.tamu) isiTab(htmlTamu()); }); return muat('klienTamu', { op: 'daftar' }, (v) => { data.tamu = v; if (tab === 'tamu') isiTab(htmlTamu()); }); }
    if (t === 'rsvp') return muat('klienRsvp', {}, (v) => { data.rsvp = v; if (tab === 'rsvp') isiTab(htmlRsvp(v)); });
    muat('klienPesanan', {}, (v) => { data.kp = v; if (tab === 'beranda') isiTab(htmlBeranda(v)); else if (tab === 'tamu' && data.tamu) isiTab(htmlTamu()); });
  }
  function htmlBeranda(v) {
    const p = v.pesanan, link = linkTamu(p.slug), butuh = p.status === 'menunggu', rek = v.rekening || [];
    return `<div class="status-bar"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${lenc(p.status)}<b>${es(p.kode)}</b><span class="kecil" style="color:var(--redup)">Tema ${es(A.namaTema(p.tema))}</span></div><div>${es([p.nama_a, p.nama_b].filter(Boolean).join(' & ') || 'Belum ada nama mempelai')}</div><small style="color:var(--redup)">Acara ${tgl(p.tanggal)} · Dipesan ${tgl(p.dibuat)}${p.kedaluwarsa ? ' · Aktif sampai ' + tgl(p.kedaluwarsa) : ''}</small></div>
${butuh ? `<div class="kartu" style="margin-top:14px"><h3>Selesaikan pembayaran</h3><p style="margin:0 0 8px">Total <b>${rp(p.harga)}</b>. Undangan bisa diedit sekarang, tetapi baru bisa dibuka tamu setelah admin mengaktifkan.</p>${rek.map((x) => `<div class="kartuinfo" style="margin-bottom:8px"><b>${es(x.bank)} ${es(x.nomor)}</b><span>${es(x.nama)}</span></div>`).join('')}<a class="bn wa" target="_blank" rel="noopener noreferrer" href="${es(waLink(v.wa_admin, 'Halo, saya sudah transfer untuk pesanan ' + p.kode + '. Mohon dicek ya.'))}">${ik('message-circle', 18)}Kirim bukti lewat WhatsApp</a></div>` : ''}
<div class="kpi" style="margin-top:14px"><div class="kartu">${ik('eye', 22)}<b>${p.dibuka}</b><span>Kali undangan dibuka</span></div><div class="kartu">${ik('clock', 22)}<b style="font-size:18px">${p.terakhir ? tglJam(p.terakhir) : '-'}</b><span>Terakhir dibuka</span></div><div class="kartu">${ik('package', 22)}<b style="font-size:18px">${Math.round(p.media_kb / 1024 * 10) / 10} MB</b><span>Berkas terunggah</span></div></div>
<div class="kartu"><h3>Undangan Anda</h3><div class="link-kotak"><span>${es(link)}</span><button class="bn kecil" data-a="salin" data-t="${es(link)}">${ik('link', 16)}Salin</button></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="bn" data-a="editor">${ik('square-pen', 18)}Buka Editor</button><button class="bn garis" data-a="lihatUndangan" data-s="${es(p.slug)}">${ik('eye', 18)}Lihat Undangan</button><a class="bn wa" target="_blank" rel="noopener noreferrer" href="${es(waLink('', 'Kepada Yth. Bapak/Ibu/Saudara/i, kami mengundang Anda ke acara pernikahan kami. Buka undangan: ' + link))}">${ik('share-2', 18)}Bagikan</a></div>${p.status !== 'aktif' ? `<p style="color:var(--redup);font-size:14px;margin:12px 0 0">Tautan akan bisa dibuka tamu setelah status Aktif.</p>` : ''}</div>`;
  }
  const tamuUrut = (t) => (t || []).slice().sort((a, b) => b.dibuat - a.dibuat);
  function htmlTamu() {
    const t = tamuUrut(data.tamu), p = data.kp && data.kp.pesanan, slug = p ? p.slug : '';
    return `<div class="kartu" style="margin-bottom:14px"><h3>Tambah tamu</h3><form class="f" id="fTamu" novalidate><div class="d2"><label>Nama tamu<input name="nama" maxlength="60" required></label><label>WhatsApp <small>(opsional)</small><input name="wa" type="tel" inputmode="tel"></label></div><button class="bn" type="submit">${ik('user-plus', 18)}Tambah</button></form><details style="margin-top:12px"><summary style="min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:600">Tambah banyak sekaligus</summary><form class="f" id="fTamuBanyak" style="margin-top:8px"><label>Satu nama per baris<textarea name="daftar" rows="5" placeholder="Bapak Andi&#10;Ibu Sari"></textarea></label><button class="bn garis" type="submit">Tambahkan semua</button></form></details></div>
<div class="kartu"><h3>${t.length} tamu</h3>${t.length ? `<div class="gulir"><table class="tbl"><thead><tr><th>Nama</th><th>Dibuka</th><th>Tautan</th></tr></thead><tbody>${t.map((x) => { const l = linkTamu(slug, x.id); return `<tr><td>${es(x.nama)}${x.wa ? `<br><small style="color:var(--redup)">${es(x.wa)}</small>` : ''}</td><td>${x.dibuka}x</td><td><div class="aksi-sel"><button data-a="salin" data-t="${es(l)}" aria-label="Salin tautan ${es(x.nama)}">${ik('link', 16)}Salin</button><a target="_blank" rel="noopener noreferrer" href="${es(waLink(x.wa, 'Kepada Yth. ' + x.nama + ', kami mengundang Anda ke pernikahan kami. Buka undangan: ' + l))}" aria-label="Kirim WhatsApp ke ${es(x.nama)}">${ik('message-circle', 16)}WA</a><button data-a="hapusTamu" data-id="${x.id}" aria-label="Hapus ${es(x.nama)}">${ik('trash', 16)}</button></div></td></tr>`; }).join('')}</tbody></table></div>` : `<div class="ks">${ik('users', 36)}<p>Belum ada tamu. Tambahkan nama untuk membuat tautan pribadi.</p></div>`}</div>`;
  }
  function htmlRsvp(v) {
    const s = v.ringkas, d = v.daftar;
    return `<div class="rsvp-ringkas"><div class="kartu kpi-k"><b style="font:700 26px Montserrat">${s.ya}</b><br><span>Hadir</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.ragu}</b><br><span>Masih ragu</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.tidak}</b><br><span>Tidak hadir</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.orang}</b><br><span>Total orang hadir</span></div></div>
<div class="kartu"><div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px"><button class="bn kecil" data-a="rsvpXls">${ik('file-spreadsheet', 16)}Unduh Excel</button><button class="bn kecil garis" data-a="rsvpPdf">${ik('printer', 16)}Cetak / PDF</button></div>${d.length ? `<div class="gulir"><table class="tbl"><thead><tr><th>Nama</th><th>Kehadiran</th><th>Orang</th><th>Ucapan</th><th>Waktu</th></tr></thead><tbody>${d.map((x) => `<tr><td>${es(x.nama)}</td><td>${{ ya: 'Hadir', tidak: 'Tidak hadir', ragu: 'Ragu' }[x.hadir]}</td><td>${x.jumlah}</td><td>${es(x.ucapan)}</td><td>${tglJam(x.waktu)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="ks">${ik('message-circle', 36)}<p>Belum ada konfirmasi tamu.</p></div>`}</div>`;
  }
  const tabelRsvp = (d) => [['Nama', 'Kehadiran', 'Jumlah orang', 'Ucapan', 'Waktu']].concat(d.map((x) => [x.nama, { ya: 'Hadir', tidak: 'Tidak hadir', ragu: 'Ragu' }[x.hadir], x.jumlah, x.ucapan, tglJam(x.waktu)]));

  // ---- ekspor (Excel .xls berbasis HTML dan cetak PDF lewat dialog cetak peramban) ----
  function xls(nama, baris) { const h = '<html><head><meta charset="utf-8"></head><body><table border="1">' + baris.map((r, i) => '<tr>' + r.map((c) => `<${i ? 'td' : 'th'} ${typeof c === 'string' && /^[0-9+]/.test(c) ? 'style="mso-number-format:\\@"' : ''}>${es(c)}</${i ? 'td' : 'th'}>`).join('') + '</tr>').join('') + '</table></body></html>'; unduh(nama + '.xls', '﻿' + h, 'application/vnd.ms-excel'); }
  function cetak(judul, baris) { let c = $('#cetak'); if (!c) { c = document.createElement('div'); c.id = 'cetak'; document.body.append(c); } c.innerHTML = `<h2 style="font:700 18px Montserrat">${es(judul)}</h2><table>${baris.map((r, i) => '<tr>' + r.map((x) => `<${i ? 'td' : 'th'}>${es(x)}</${i ? 'td' : 'th'}>`).join('') + '</tr>').join('')}</table>`; setTimeout(() => G.print(), 60); }

  // ================= ADMIN =================
  const MA = [['ringkas', 'Ringkasan', 'layout-dashboard'], ['pesanan', 'Pesanan', 'receipt'], ['tema', 'Tema', 'layout-grid'], ['rsvp', 'RSVP', 'message-circle'], ['atur', 'Pengaturan', 'settings', 'Atur']];
  function admin(t) {
    tab = t; if (!MA.some((m) => m[0] === t)) t = tab = 'ringkas'; const j = MA.find((m) => m[0] === t)[1]; kerangka('admin', MA, t, j, rangka(4), t === 'pesanan' ? `<button class="bn kecil" data-a="pesananBaru">${ik('user-plus', 16)}Buat pesanan</button>` : '');
    if (t === 'ringkas') return muat('adminRingkas', {}, (v) => { data.ringkas = v; if (tab === 'ringkas') isiTab(htmlRingkas(v)); });
    if (t === 'pesanan') return muat('adminPesanan', {}, (v) => { data.pesanan = v; if (tab === 'pesanan') isiTab(htmlPesanan()); });
    if (t === 'tema') return (A.pub ? Promise.resolve() : A.muatPub()).then(() => { if (tab === 'tema') { data.pengaturan = JSON.parse(JSON.stringify(A.pub)); isiTab(htmlTema()); A.$$('.hp[data-tema]', root()).forEach((w) => miniAdmin(w)); } });
    if (t === 'rsvp') return muat('adminRsvpSemua', {}, (v) => { data.rsvpAll = v; if (tab === 'rsvp') isiTab(htmlRsvpAdmin()); }), muat('adminPesanan', {}, (v) => { data.pesanan = v; if (tab === 'rsvp') isiTab(htmlRsvpAdmin()); });
    if (t === 'atur') return muat('adminPengaturan', {}, (v) => { data.atur = JSON.parse(JSON.stringify(v)); if (tab === 'atur') isiTab(htmlAtur()); });
  }
  function miniAdmin(w) { const lyr = $('.lyr', w), din = $('.in', w); w.style.setProperty('--sk', (lyr.clientWidth || 80) / 390); try { const d = U.contoh(w.dataset.tema); d.bagian = d.bagian.filter((b) => b.jenis === 'sampul'); d.musik = ''; U.pasang(din, d, { statis: true }); din.inert = true; $$('[data-u],button,a', din).forEach((x) => { const s = document.createElement('span'); s.className = x.className; s.innerHTML = x.innerHTML; x.replaceWith(s); }); } catch (e) { /* abaikan */ } }
  function insight(v) {
    const k = v.kpi, o = []; const s = v.seri, akhir = s[s.length - 1], awal = s[s.length - 2];
    o.push(k.pesanan ? `Total ${k.pesanan} pesanan: ${k.aktif} aktif, ${k.selesai} selesai, ${k.menunggu} menunggu pembayaran.` : 'Belum ada pesanan. Bagikan tautan katalog untuk mulai menerima pesanan.');
    if (k.menunggu) o.push(`${k.menunggu} pesanan menunggu konfirmasi bayar. Tindak lanjuti lewat WhatsApp agar tidak terlewat.`);
    if (akhir && awal) { const d = akhir.pendapatan - awal.pendapatan; o.push(d >= 0 ? `Pendapatan bulan terakhir naik ${rp(d)} dibanding bulan sebelumnya.` : `Pendapatan bulan terakhir turun ${rp(-d)} dibanding bulan sebelumnya.`); }
    if (v.tema[0]) o.push(`Tema terlaris: ${A.namaTema(v.tema[0].tema)} (${v.tema[0].jumlah} pesanan).`);
    if (k.aktif + k.selesai) o.push(`Rata-rata undangan dibuka ${Math.round(k.dibuka / (k.aktif + k.selesai) * 10) / 10} kali per undangan.`);
    return o;
  }
  function grafik(seri) {
    if (!seri.length || !seri.some((x) => x.pendapatan > 0)) return '<div class="ks">' + ik('chart-column', 36) + '<p>Belum ada pendapatan. Grafik muncul setelah ada pesanan berstatus Aktif.</p></div>';
    const W = 560, H = 220, L = 52, B = 28, T = 14, n = seri.length, mx = Math.max(1, ...seri.map((s) => s.pendapatan)), bw = Math.min(46, (W - L - 10) / n - 10), nice = (x) => { const e = Math.pow(10, Math.floor(Math.log10(x))); return Math.ceil(x / e) * e; }, top = nice(mx), sk = (v) => H - B - (v / top) * (H - B - T);
    const f = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace('.0', '') + ' jt' : v >= 1e3 ? Math.round(v / 1e3) + ' rb' : v);
    let s = `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik pendapatan per bulan">`; [0, .5, 1].forEach((g) => { const y = sk(top * g); s += `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="currentColor" stroke-opacity=".15"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${f(top * g)}</text>`; });
    seri.forEach((d, i) => { const x = L + 6 + i * ((W - L - 10) / n) + ((W - L - 10) / n - bw) / 2, y = sk(d.pendapatan), m = d.bulan.split('-'); s += `<rect x="${x}" y="${y}" width="${bw}" height="${H - B - y}" rx="4" fill="var(--aksen)"><title>${A.BULAN[+m[1] - 1]} ${m[0]}: ${rp(d.pendapatan)}, ${d.pesanan} pesanan</title></rect><text x="${x + bw / 2}" y="${H - 10}" text-anchor="middle">${A.BULAN[+m[1] - 1].slice(0, 3)}</text>${d.pendapatan ? `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" style="fill:var(--teks);font-weight:600">${f(d.pendapatan)}</text>` : ''}`; });
    return s + '</svg>';
  }
  function htmlRingkas(v) {
    const k = v.kpi, mx = Math.max(1, ...v.tema.map((x) => x.jumlah));
    return `<div class="kpi"><div class="kartu">${ik('receipt', 22)}<b>${k.pesanan}</b><span>Total pesanan</span></div><div class="kartu">${ik('wallet', 22)}<b>${rp(k.pendapatan)}</b><span>Pendapatan (aktif dan selesai)</span></div><div class="kartu">${ik('hourglass', 22)}<b>${k.menunggu}</b><span>Menunggu pembayaran</span></div><div class="kartu">${ik('circle-check', 22)}<b>${k.aktif}</b><span>Undangan aktif</span></div><div class="kartu">${ik('badge-check', 22)}<b>${k.selesai}</b><span>Selesai</span></div><div class="kartu">${ik('eye', 22)}<b>${k.dibuka}</b><span>Total undangan dibuka</span></div></div>
<div class="dua-kol"><div class="kartu"><h3>Pendapatan per bulan</h3>${grafik(v.seri)}</div><div class="wawasan"><h3>${ik('sparkles', 18)}Wawasan otomatis</h3>${insight(v).map((t) => `<p>• ${es(t)}</p>`).join('')}</div></div>
<div class="kartu"><h3>Tema paling banyak dipesan</h3>${v.tema.length ? `<div class="batang">${v.tema.slice(0, 8).map((x) => `<div><span>${es(A.namaTema(x.tema))}</span><i style="width:${Math.max(4, x.jumlah / mx * 100)}%"></i><b>${x.jumlah}</b></div>`).join('')}</div>` : '<div class="ks"><p>Belum ada data.</p></div>'}</div>`;
  }
  function filtered() { const q = saring.q.toLowerCase(); return (data.pesanan || []).filter((p) => (!saring.st || p.status === saring.st) && (!q || [p.kode, p.nama, p.wa, p.slug, p.nama_a, p.nama_b].join(' ').toLowerCase().includes(q))); }
  function htmlPesanan() {
    return `<div class="alat-baris"><input type="search" id="cari" placeholder="Cari kode, nama, nomor..." value="${es(saring.q)}" aria-label="Cari pesanan"><select id="stSel" aria-label="Filter status"><option value="">Semua status</option>${Object.keys(STAT).map((s) => `<option value="${s}" ${saring.st === s ? 'selected' : ''}>${STAT[s]}</option>`).join('')}</select><button class="bn kecil garis" data-a="pesXls">${ik('file-spreadsheet', 16)}Unduh Excel</button></div><div class="kartu" style="padding:0"><div class="gulir" id="tbPes">${tabelPesanan()}</div></div>`;
  }
  function tabelPesanan() {
    const L = filtered(); if (!L.length) return `<div class="ks">${ik('receipt', 36)}<p>Tidak ada pesanan yang cocok.</p></div>`;
    return `<table class="tbl tbl-kartu"><thead><tr><th>Pesanan</th><th>Tema</th><th>Total</th><th>Status</th><th>Dibuka</th><th>Aksi</th></tr></thead><tbody>${L.map((p) => `<tr><td data-l="Pesanan"><b>${es(p.kode)}</b><br>${es(p.nama)}<br><small style="color:var(--redup)">${es([p.nama_a, p.nama_b].filter(Boolean).join(' & '))} · ${tgl(p.dibuat)}</small></td><td data-l="Tema">${es(A.namaTema(p.tema))}<br><small style="color:var(--redup)">${es(p.paket)}</small></td><td data-l="Total">${rp(p.harga)}</td><td data-l="Status">${lenc(p.status)}</td><td data-l="Dibuka">${p.dibuka}x<br><small style="color:var(--redup)">${p.terakhir ? tglJam(p.terakhir) : ''}</small></td><td data-l=""><div class="aksi-sel">${p.status === 'menunggu' ? `<button data-a="setuju" data-k="${p.kode}">${ik('circle-check', 16)}Aktifkan</button>` : ''}${p.status === 'aktif' ? `<button data-a="status" data-k="${p.kode}" data-s="selesai">${ik('badge-check', 16)}Selesai</button>` : ''}${p.status !== 'batal' && p.status !== 'selesai' ? `<button data-a="status" data-k="${p.kode}" data-s="batal">${ik('circle-x', 16)}Batal</button>` : ''}<button data-a="adminEdit" data-k="${p.kode}">${ik('square-pen', 16)}Isi</button><button data-a="lihatUndangan" data-s="${es(p.slug)}">${ik('eye', 16)}Lihat</button><button data-a="salin" data-t="${es(linkTamu(p.slug))}">${ik('link', 16)}Tautan</button><a target="_blank" rel="noopener noreferrer" href="${es(waLink(p.wa, 'Halo ' + p.nama + ', terkait pesanan ' + p.kode))}">${ik('message-circle', 16)}WA</a><button data-a="resetPin" data-k="${p.kode}">${ik('key-round', 16)}PIN</button><button data-a="hapusPes" data-k="${p.kode}" aria-label="Hapus ${p.kode}">${ik('trash', 16)}</button></div></td></tr>`).join('')}</tbody></table>`;
  }
  function htmlTema() {
    const s = data.pengaturan, off = s.tema_nonaktif || [], lab = s.tema_label || {}, hg = s.tema_harga || {};
    return `<p style="color:var(--redup);margin-top:0">${Object.keys(A.T).length} tema. Matikan tema agar tidak tampil di katalog, beri label, atau atur harga khusus.</p><div class="tema-master">${Object.keys(A.T).map((k) => `<div class="kartu ${off.includes(k) ? 'mt' : ''}"><div class="foto"><div class="hp" data-tema="${k}"><div class="lyr"><div class="in"></div></div></div></div><b>${es(A.namaTema(k))}</b><label><input type="checkbox" data-t="aktif" data-k="${k}" ${off.includes(k) ? '' : 'checked'}> Tampil di katalog</label><label>Label<input type="text" data-t="label" data-k="${k}" maxlength="12" value="${es(lab[k] || '')}" placeholder="BARU" style="min-height:40px;width:100%;border:1.5px solid var(--garis);border-radius:8px;padding:0 8px;background:var(--latar)"></label><label>Harga khusus<input type="number" min="0" step="1000" data-t="harga" data-k="${k}" value="${hg[k] != null ? hg[k] : ''}" placeholder="Ikut paket"></label></div>`).join('')}</div><div style="position:sticky;bottom:70px;margin-top:16px"><button class="bn" data-a="simpanTema">${ik('circle-check', 18)}Simpan perubahan tema</button></div>`;
  }
  function htmlRsvpAdmin() {
    const s = data.rsvpAll || { ya: 0, ragu: 0, tidak: 0, orang: 0 }, L = (data.pesanan || []).filter((p) => p.status === 'aktif' || p.status === 'selesai');
    return `<div class="rsvp-ringkas"><div class="kartu"><b style="font:700 26px Montserrat">${s.ya}</b><br><span>Konfirmasi hadir</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.ragu}</b><br><span>Ragu</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.tidak}</b><br><span>Tidak hadir</span></div><div class="kartu"><b style="font:700 26px Montserrat">${s.orang}</b><br><span>Total orang hadir</span></div></div><div class="kartu"><h3>Statistik undangan dibuka</h3><div style="margin-bottom:12px"><button class="bn kecil" data-a="statXls">${ik('file-spreadsheet', 16)}Unduh Excel</button> <button class="bn kecil garis" data-a="statPdf">${ik('printer', 16)}Cetak / PDF</button></div>${L.length ? `<div class="gulir"><table class="tbl tbl-kartu"><thead><tr><th>Pesanan</th><th>Tema</th><th>Dibuka</th><th>Terakhir</th><th>RSVP</th></tr></thead><tbody>${L.map((p) => `<tr><td><b>${es(p.kode)}</b><br>${es([p.nama_a, p.nama_b].filter(Boolean).join(' & '))}</td><td>${es(A.namaTema(p.tema))}</td><td>${p.dibuka}x</td><td>${p.terakhir ? tglJam(p.terakhir) : '-'}</td><td><button class="bn kecil garis" data-a="rsvpPes" data-k="${p.kode}">${ik('list', 16)}Lihat</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="ks">${ik('eye', 36)}<p>Belum ada undangan aktif.</p></div>`}</div>`;
  }
  const baris = (nama, rows, fields) => `<div class="daftar-edit" data-list="${nama}">${rows.map((r, i) => `<div class="br" style="--k:${fields.length}">${fields.map((f) => `<label style="font-size:12px;font-weight:600">${f[1]}<input data-f="${f[0]}" ${f[2] === 'n' ? 'type="number" min="0"' : 'type="text"'} value="${es(r[f[0]] != null ? r[f[0]] : '')}" style="width:100%;min-height:44px;border:1.5px solid var(--garis);border-radius:8px;padding:0 10px;background:var(--latar)"></label>`).join('')}<button type="button" class="bn kecil garis" data-a="hapusBaris" data-n="${nama}" data-i="${i}" aria-label="Hapus baris" style="align-self:end;padding:0">${ik('trash', 16)}</button></div>`).join('')}<button type="button" class="bn kecil garis" data-a="tambahBaris" data-n="${nama}" style="justify-self:start">${ik('user-plus', 16)}Tambah baris</button></div>`;
  function htmlAtur() {
    const a = data.atur, f = (n, l, t) => `<label>${l}<input name="${n}" type="${t || 'text'}" value="${es(a[n] != null ? a[n] : '')}"></label>`;
    return `<form class="f" id="fAtur" novalidate><div class="kartu"><h3>Identitas usaha</h3><div class="f">${f('nama_usaha', 'Nama usaha')}<div class="d2">${f('wa', 'WhatsApp admin', 'tel')}${f('kota', 'Kota')}</div><div class="d2">${f('email', 'Email', 'email')}${f('instagram', 'Instagram (tanpa @)')}</div>${f('promo', 'Kalimat promo (kosongkan bila tidak ada)')}${f('diskon', 'Potongan harga (Rp)', 'number')}</div></div>
<div class="kartu"><h3>Paket</h3>${baris('paket', a.paket, [['nama', 'Nama'], ['harga', 'Harga', 'n'], ['bulan', 'Masa aktif (bulan)', 'n']])}</div><div class="kartu"><h3>Tambahan</h3>${baris('addon', a.addon, [['nama', 'Nama'], ['harga', 'Harga', 'n']])}</div><div class="kartu"><h3>Rekening pembayaran</h3>${baris('rekening', a.rekening, [['bank', 'Bank'], ['nomor', 'Nomor'], ['nama', 'Atas nama']])}</div><div class="kartu"><h3>Pertanyaan umum</h3>${baris('faq', a.faq, [['t', 'Pertanyaan'], ['j', 'Jawaban']])}</div>
<button class="bn" type="submit">${ik('circle-check', 18)}Simpan pengaturan</button></form>
<form class="f kartu" id="fSandi" style="margin-top:16px" novalidate><h3>Ganti kata sandi admin</h3><label>Kata sandi baru (minimal 8 karakter)<input name="baru" type="password" autocomplete="new-password"></label><button class="bn garis" type="submit">${ik('key-round', 18)}Ganti kata sandi</button></form>`;
  }
  const bacaList = (nama) => $$(`[data-list=${nama}] .br`).map((r) => { const o = {}; $$('input', r).forEach((i) => { o[i.dataset.f] = i.type === 'number' ? Number(i.value || 0) : i.value; }); return o; });
  function bacaAtur() { const f = $('#fAtur'), n = {}; ['nama_usaha', 'wa', 'kota', 'email', 'instagram', 'promo'].forEach((k) => { n[k] = f[k].value; }); n.diskon = Number(f.diskon.value || 0); ['paket', 'addon', 'rekening', 'faq'].forEach((k) => { n[k] = bacaList(k).filter((x) => Object.values(x).some((v) => String(v).trim())); }); return n; }

  // ================= Aksi =================
  document.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]'); if (!b || !root().contains(b) && !b.closest('#modal')) return; const a = b.dataset.a, adm = API.sesi.peran === 'admin';
    try {
      switch (a) {
        case 'tab': pergi((adm ? '/admin/' : '/klien/') + b.dataset.k); break;
        case 'gelap': { const g = document.documentElement.dataset.tema !== 'gelap'; document.documentElement.dataset.tema = g ? 'gelap' : 'terang'; try { localStorage.setItem('dnck.gelap', g ? '1' : '0'); } catch (x) { /* abaikan */ } adm ? admin(tab) : klien(tab); break; }
        case 'keluar': API.keluar(); pergi('/'); break;
        case 'editor': pergi('/edit'); break;
        case 'lihatUndangan': pergi('/u/' + b.dataset.s); break;
        case 'hapusTamu': { const r = await kerja(() => API.kirim('klienTamu', { op: 'hapus', id: b.dataset.id })); data.tamu = r; isiTab(htmlTamu()); API.basi('klienTamu'); break; }
        case 'rsvpXls': xls('rsvp-' + API.sesi.kode, tabelRsvp(data.rsvp.daftar)); break; case 'rsvpPdf': cetak('Rekap RSVP ' + API.sesi.kode, tabelRsvp(data.rsvp.daftar)); break;
        // admin
        case 'setuju': if (confirm('Aktifkan pesanan ' + b.dataset.k + '? Pastikan pembayaran sudah diterima.')) { await ubah(b.dataset.k, { status: 'aktif' }); roti('Pesanan diaktifkan'); } break;
        case 'status': if (b.dataset.s !== 'batal' || confirm('Batalkan pesanan ' + b.dataset.k + '?')) { await ubah(b.dataset.k, { status: b.dataset.s }); roti('Status diperbarui'); } break;
        case 'adminEdit': pergi('/admin/edit/' + b.dataset.k); break;
        case 'resetPin': if (confirm('Buat PIN baru untuk ' + b.dataset.k + '? PIN lama tidak berlaku lagi.')) { const r = await kerja(() => API.kirim('adminResetPin', { kode: b.dataset.k })); modal(`<div class="sukses"><h2 id="mj" style="text-align:center;margin:0 0 4px">PIN baru</h2><p class="sub" style="text-align:center">${es(b.dataset.k)}</p><div class="pin">${es(r.pin)}</div><button class="bn pnh" data-a="salin" data-t="${es(r.pin)}">Salin PIN</button></div>`); } break;
        case 'hapusPes': if (confirm('Hapus pesanan ' + b.dataset.k + ' beserta tamu, RSVP, dan isi undangannya? Ini tidak bisa dibatalkan.')) { await kerja(() => API.kirim('adminHapus', { kode: b.dataset.k })); data.pesanan = data.pesanan.filter((p) => p.kode !== b.dataset.k); API.basi('admin'); $('#tbPes').innerHTML = tabelPesanan(); roti('Pesanan dihapus'); } break;
        case 'pesXls': xls('pesanan', [['Kode', 'Nama', 'WhatsApp', 'Tema', 'Paket', 'Total', 'Status', 'Mempelai', 'Tanggal acara', 'Dibuat', 'Dibuka']].concat(filtered().map((p) => [p.kode, p.nama, p.wa, A.namaTema(p.tema), p.paket, p.harga, STAT[p.status], [p.nama_a, p.nama_b].filter(Boolean).join(' & '), p.tanggal, tglJam(p.dibuat), p.dibuka]))); break;
        case 'pesananBaru': pesananBaru(); break;
        case 'simpanTema': await simpanTema(); break;
        case 'statXls': xls('statistik-undangan', statTabel()); break; case 'statPdf': cetak('Statistik undangan dibuka', statTabel()); break;
        case 'rsvpPes': { const r = await kerja(() => API.kirim('adminRsvp', { kode: b.dataset.k })); modal(`<h2 id="mj">RSVP ${es(b.dataset.k)}</h2><p class="sub">${r.ringkas.ya} hadir (${r.ringkas.orang} orang), ${r.ringkas.ragu} ragu, ${r.ringkas.tidak} tidak hadir.</p><div class="gulir">${r.daftar.length ? `<table class="tbl"><tbody>${r.daftar.map((x) => `<tr><td>${es(x.nama)}</td><td>${{ ya: 'Hadir', tidak: 'Tidak', ragu: 'Ragu' }[x.hadir]}</td><td>${es(x.ucapan)}</td></tr>`).join('')}</tbody></table>` : '<p class="ks">Belum ada RSVP.</p>'}</div>`, { lebar: true }); break; }
        case 'tambahBaris': { const n = b.dataset.n; data.atur = Object.assign(data.atur, bacaAturAman()); data.atur[n].push({}); isiTab(htmlAtur()); break; }
        case 'hapusBaris': { const n = b.dataset.n; data.atur = Object.assign(data.atur, bacaAturAman()); data.atur[n].splice(+b.dataset.i, 1); isiTab(htmlAtur()); break; }
      }
    } catch (x) { gagal(x); }
  });
  const bacaAturAman = () => { try { return bacaAtur(); } catch (e) { return {}; } };
  async function ubah(kode, patch) { const r = await kerja(() => API.kirim('adminUbah', Object.assign({ kode }, patch))); const i = data.pesanan.findIndex((p) => p.kode === kode); if (i >= 0) data.pesanan[i] = r; API.basi('adminRingkas'); API.basi('adminPesanan'); if (tab === 'pesanan') $('#tbPes').innerHTML = tabelPesanan(); }
  const statTabel = () => [['Kode', 'Mempelai', 'Tema', 'Dibuka', 'Terakhir dibuka']].concat((data.pesanan || []).filter((p) => p.status === 'aktif' || p.status === 'selesai').map((p) => [p.kode, [p.nama_a, p.nama_b].filter(Boolean).join(' & '), A.namaTema(p.tema), p.dibuka, p.terakhir ? tglJam(p.terakhir) : '-']));
  async function simpanTema() {
    const off = [], lab = {}, hg = {}; $$('#isiTab [data-t=aktif]').forEach((c) => { if (!c.checked) off.push(c.dataset.k); }); $$('#isiTab [data-t=label]').forEach((c) => { if (c.value.trim()) lab[c.dataset.k] = c.value.trim(); }); $$('#isiTab [data-t=harga]').forEach((c) => { if (c.value !== '') hg[c.dataset.k] = Number(c.value); });
    const r = await kerja(() => API.kirim('adminPengaturan', { nilai: { tema_nonaktif: off, tema_label: lab, tema_harga: hg } })); await A.muatPub(); API.basi(''); roti('Pengaturan tema tersimpan'); const v = $('#v-home'); if (v) delete v.dataset.siap; return r;
  }
  function pesananBaru() {
    const pub = A.pub; modal(`<h2 id="mj">Buat pesanan untuk klien</h2><form class="f" id="fBaru" novalidate><label>Nama klien<input name="nama" required></label><label>WhatsApp<input name="wa" type="tel" required></label><div class="d2"><label>Mempelai pria<input name="nama_a"></label><label>Mempelai wanita<input name="nama_b"></label></div><label>Tema<select name="tema">${A.aktifTema().map((k) => `<option value="${k}">${es(A.namaTema(k))}</option>`).join('')}</select></label><label>Paket<select name="paket">${pub.paket.map((k) => `<option value="${es(k.id)}">${es(k.nama)} (${rp(k.harga)})</option>`).join('')}</select></label><label class="opsi"><input type="checkbox" name="langsung"><span>Langsung aktifkan (sudah dibayar)</span></label><p class="err" id="eBaru" role="alert" hidden></p><button class="bn" type="submit">Buat</button></form>`);
    $('#fBaru').addEventListener('submit', async (e) => { e.preventDefault(); const f = e.target; try { const r = await kerja(() => API.kirim('adminBuat', { nama: f.nama.value, wa: f.wa.value, nama_a: f.nama_a.value, nama_b: f.nama_b.value, tema: f.tema.value, paket: f.paket.value, langsung: f.langsung.checked })); API.basi('admin'); tutupModal(true); modal(`<div class="sukses"><h2 id="mj" style="text-align:center">Pesanan dibuat</h2><div class="kode">${es(r.pesanan.kode)}</div><div class="pin">${es(r.pin)}</div><p class="sub" style="text-align:center">Berikan kode dan PIN ini ke klien.</p><button class="bn pnh" data-a="salin" data-t="Kode: ${es(r.pesanan.kode)}  PIN: ${es(r.pin)}">Salin keduanya</button></div>`); admin('pesanan'); } catch (x) { const m = $('#eBaru'); m.textContent = x.message; m.hidden = false; } });
  }
  // input dan kirim formulir di panel
  document.addEventListener('input', (e) => { if (e.target.id === 'cari') { saring.q = e.target.value; clearTimeout(cari.j); cari.j = setTimeout(cari, 200); } });
  function cari() { const t = $('#tbPes'); if (t) t.innerHTML = tabelPesanan(); }
  document.addEventListener('change', (e) => { if (e.target.id === 'stSel') { saring.st = e.target.value; cari(); } });
  document.addEventListener('submit', async (e) => {
    const f = e.target; try {
      if (f.id === 'fTamu') { e.preventDefault(); if (!f.nama.value.trim()) { roti('Nama tamu wajib diisi.', 'salah'); f.nama.focus(); return; } const r = await kerja(() => API.kirim('klienTamu', { op: 'tambah', daftar: [{ nama: f.nama.value, wa: f.wa.value }] })); data.tamu = r; isiTab(htmlTamu()); roti('Tamu ditambahkan'); }
      else if (f.id === 'fTamuBanyak') { e.preventDefault(); const L = f.daftar.value.split('\n').map((x) => x.trim()).filter(Boolean); if (!L.length) return; const r = await kerja(() => API.kirim('klienTamu', { op: 'tambah', daftar: L })); data.tamu = r; isiTab(htmlTamu()); roti(L.length + ' tamu ditambahkan'); }
      else if (f.id === 'fAtur') { e.preventDefault(); const r = await kerja(() => API.kirim('adminPengaturan', { nilai: bacaAtur() })); data.atur = JSON.parse(JSON.stringify(r)); await A.muatPub(); const v = $('#v-home'); if (v) delete v.dataset.siap; roti('Pengaturan tersimpan'); }
      else if (f.id === 'fSandi') { e.preventDefault(); await kerja(() => API.kirim('adminGantiSandi', { baru: f.baru.value })); f.reset(); roti('Kata sandi diganti'); }
    } catch (x) { gagal(x); }
  });
  // tamu: pesananan pada klien diperlukan untuk tautan; muat sekali bila belum ada
  G.Panel = { klien, admin };
})(window);

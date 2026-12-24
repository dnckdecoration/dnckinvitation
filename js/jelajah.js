/**
 * Dunia Jelajah untuk Tema Game: tamu memilih karakter, lalu berjalan di satu peta (joystick, ketuk jalan, WASD)
 * dan mendekati papan untuk membuka isi undangan. Semua gambar dibuat sendiri dengan kode.
 * Isi tiap papan memakai bagian undangan yang sudah ada (bagian dipindah sementara ke panel).
 * doc.dunia.mode = 'jelajah' (bawaan) | 'ringkas'; doc.dunia.papan = { mempelai:'..', ... }; doc.dunia.npc, doc.dunia.photobox
 */
(function (G) {
  'use strict';
  const W = 400, H = 780, YMIN = 350, YMAX = 754, NAV = 124, ZOOM = 1.55;
  const es = (s) => G.Und.es(s), ik = (n, s) => G.Und.ik(n, s);
  const ST = {
    mempelai: { ik: 'heart', nama: 'Mempelai', judul: 'Dua hati, satu cerita', bx: 200, by: 322, px: 200, py: 376, jenis: ['pembuka', 'ayat', 'mempelai', 'keluarga', 'cerita'] },
    acara: { ik: 'calendar-days', nama: 'Acara', judul: 'Kapan & di mana', bx: 82, by: 410, px: 114, py: 466, jenis: ['mundur', 'acara', 'busana', 'siaran', 'bebas'] },
    galeri: { ik: 'images', nama: 'Galeri', judul: 'Potret kenangan', bx: 322, by: 450, px: 292, py: 506, jenis: ['galeri', 'video'] },
    photobox: { ik: 'camera', nama: 'Photobox', judul: 'Foto bersama', bx: 200, by: 536, px: 200, py: 590, jenis: [] },
    ucapan: { ik: 'message-circle-heart', nama: 'Ucapan & RSVP', judul: 'Doa & kehadiran', bx: 100, by: 586, px: 126, py: 640, jenis: ['rsvp', 'suara'] },
    hadiah: { ik: 'gift', nama: 'Hadiah', judul: 'Tanda kasih', bx: 322, by: 616, px: 290, py: 668, jenis: ['amplop', 'penutup'] }
  };
  const URUT = ['mempelai', 'acara', 'galeri', 'photobox', 'ucapan', 'hadiah'];
  const BAJU = [['#F6E7D0', 'Putih gading'], ['#D9A441', 'Emas'], ['#B23A3A', 'Merah'], ['#7A1F3D', 'Marun'], ['#2A7F78', 'Hijau toska'], ['#2F5DA8', 'Biru'], ['#6B3FA0', 'Ungu'], ['#2A2A2E', 'Hitam']];
  const KULIT = [['#FBD9BE', 'Kuning langsat'], ['#F1C09A', 'Sawo terang'], ['#C98B5E', 'Sawo matang'], ['#A56B45', 'Cokelat'], ['#7A4A2D', 'Cokelat gelap']];
  const RAMBUT = [['#2B1B14', 'Hitam'], ['#4A2C1C', 'Cokelat tua'], ['#7A4A26', 'Cokelat'], ['#B5793A', 'Cokelat muda'], ['#8C8C96', 'Uban'], ['#B23A5A', 'Merah tembaga']];
  const BENTUK = [['p', 'Pria'], ['w', 'Wanita'], ['h', 'Berhijab']];
  const SAPA = ['Semoga samawa, langgeng terus ya!', 'Bahagia selalu untuk kalian berdua.', 'Barakallah, selamat menempuh hidup baru.', 'Ikut senang, semoga lancar sampai hari H.'];
  const NAMA = ['Rina', 'KDM', 'Bimo', 'Sari', 'Dewi', 'Agus'];

  const tokohP = (c) => { const DN = G.Dunia, ter = DN.mix(c.baju, '#FFFFFF', .5); return c.jk === 'p' ? { jk: 'p', gaya: 'beskap', rm: 'peci', kulit: c.kulit, rambut: c.rambut, baju: c.baju, baju2: '#8A5A2B' } : c.jk === 'w' ? { jk: 'w', gaya: 'kebaya', rm: 'sanggul', kulit: c.kulit, rambut: c.rambut, baju: c.baju, baju2: '#8A5A2B' } : { jk: 'w', gaya: 'kebaya', rm: 'jilbab', kulit: c.kulit, rambut: c.rambut, baju: c.baju, baju2: ter }; };
  const svgP = (c, k) => G.Dunia.svgT(tokohP(c), k);

  // ---------- Peta ----------
  function peta(doc, d, st) {
    const DN = G.Dunia, p = DN.palet(doc), r = DN.adeganIsi(d.adegan, p, { malam: d.malam }), c = r.c, mm = r.mm, M = DN.mix, Hh = DN.H, rn = Hh.rnd(11);
    const gr = mm ? M(c.h3, c.tn, .45) : M(c.h2, c.tn, .45), gr2 = mm ? M(gr, '#000000', .22) : M(gr, '#FFFFFF', .16), batu = mm ? M(c.mt, c.h3, .72) : M(c.b, '#FFFFFF', .32), batuT = M(batu, '#000000', .2), kayu = M('#6B4423', c.h3, .22), kayuT = M(kayu, '#000000', .3);
    const by = (x, y, rx, ry, o) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="${o || .22}"/>`;
    const jln = 'M200 774C150 704 262 644 212 566S160 436 200 340';
    const MX = [[340, 200], [430, 193], [470, 188], [510, 190], [560, 211], [620, 238], [670, 232], [760, 198]];
    const xm = (y) => { for (let i = 1; i < MX.length; i++) if (y <= MX[i][0]) { const a = MX[i - 1], b = MX[i]; return a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); } return 198; };
    let cab = ''; Object.keys(st).forEach((k) => { if (k === 'mempelai' || k === 'photobox') return; const s = st[k]; cab += `<path d="M${xm(s.py).toFixed(0)} ${s.py}L${s.px} ${s.py}" stroke="${batuT}" stroke-width="40" stroke-linecap="round"/><path d="M${xm(s.py).toFixed(0)} ${s.py}L${s.px} ${s.py}" stroke="${batu}" stroke-width="33" stroke-linecap="round"/>`; });
    const TR = { joglo: 'palem', taman: 'pohon', lentera: 'cemara', gunung: 'cemara', pantai: 'palem', kota: 'lampu', kastil: 'pohon', hutan: 'cemara', angkasa: 'kristal', pagoda: 'sakura', sakura: 'sakura', gurun: 'palem', salju: 'cemara', lavender: 'pohon' }[d.adegan] || 'pohon';
    const pohonN = (x, y, s, i) => { const f1 = i % 2 ? c.h2 : c.h3; if (TR === 'palem') return Hh.palem(x, y, s * 1.1, c.tn, c.tn); if (TR === 'cemara') return Hh.cemara(x, y, s * 1.1, f1); if (TR === 'sakura') return Hh.sakura(x, y, s * .7, i % 2 ? c.e : c.a, c.h3, i + 3); if (TR === 'lampu') return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-2" y="-70" width="4" height="72" fill="${c.h3}"/><rect x="-9" y="-76" width="18" height="8" rx="3" fill="${c.mt}"/><ellipse cy="-72" rx="26" ry="20" fill="${c.mt}" opacity=".22"/></g>`; if (TR === 'kristal') return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L-12-30L0-64L12-30Z" fill="${c.a}" opacity=".85"/><path d="M0 0L0-64L12-30Z" fill="${c.e}" opacity=".6"/><ellipse cy="-34" rx="28" ry="30" fill="${c.mt}" opacity=".14"/></g>`; return Hh.pohon(x, y, s * 1.05, f1, c.h3); };
    let pohon = '', semak = '', bunga = '';
    for (let i = 0; i < 9; i++) { const y = 372 + i * 46 + rn() * 14; pohon += by(14, y + 6, 22, 6, .2) + pohonN(10 + rn() * 14, y, 1.1 + rn() * .5, i) + by(388, y + 6, 22, 6, .2) + pohonN(390 - rn() * 14, y + 14, 1.1 + rn() * .5, i + 1); }
    for (let i = 0; i < 14; i++) { const x = rn() * 400, y = 360 + rn() * 400, s = 8 + rn() * 9; if (Math.abs(x - xm(y)) < 46) continue; semak += `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${(s * 1.5).toFixed(0)}" ry="${s.toFixed(0)}" fill="${i % 2 ? c.h2 : c.h3}" opacity=".85"/>`; }
    for (let i = 0; i < 34; i++) { const x = rn() * 392 + 4, y = 345 + rn() * 420; if (Math.abs(x - xm(y)) < 40) continue; bunga += Hh.bunga(x.toFixed(0), y.toFixed(0), .9 + rn() * .5, [c.a, c.e, '#FFFFFF', c.mt][i % 4], c.h3); }
    const lampu = [[154, 420], [246, 430], [160, 540], [262, 570], [158, 700], [246, 704]].map(([x, y]) => `<g transform="translate(${x} ${y})">${by(0, 2, 8, 3, .25)}<rect x="-1.600" y="-34" width="3.200" height="36" fill="${kayuT}"/><rect x="-6" y="-44" width="12" height="11" rx="3" fill="${c.mt}"/><circle cy="-38" r="${mm ? 30 : 18}" fill="${c.mt}" opacity="${mm ? .26 : .14}"/></g>`).join('');
    const pelam = `<g transform="translate(200 332)">${by(0, 6, 112, 16, .28)}<ellipse cx="0" cy="2" rx="104" ry="17" fill="${batuT}"/><ellipse cx="0" cy="-2" rx="100" ry="15" fill="${batu}"/><ellipse cx="0" cy="-3" rx="74" ry="10" fill="${c.a}" opacity=".85"/><rect x="-78" y="-96" width="7" height="94" rx="3" fill="${kayu}"/><rect x="71" y="-96" width="7" height="94" rx="3" fill="${kayu}"/><path d="M-92 -92Q0 -134 92 -92L92 -82Q0 -122 -92 -82Z" fill="${c.a}"/><path d="M-92 -82Q0 -122 92 -82" stroke="${c.e}" stroke-width="3" fill="none"/>${Array.from({ length: 11 }, (_, i) => `<circle cx="${-80 + i * 16}" cy="${(-84 - 30 * Math.sin((i / 10) * Math.PI) + 6).toFixed(0)}" r="5" fill="${i % 2 ? c.e : c.gl}"/>`).join('')}<rect x="-62" y="-84" width="124" height="80" rx="10" fill="${M(c.b, c.a, .22)}" opacity=".92"/><path d="M0-44C-14-60-26-48-16-38L0-24L16-38C26-48 14-60 0-44Z" fill="${c.a}" opacity=".7"/><g fill="${c.e}">${[-72, 72].map((x) => `<circle cx="${x}" cy="-30" r="9"/><circle cx="${x - 7}" cy="-40" r="6"/><circle cx="${x + 7}" cy="-40" r="6"/>`).join('')}</g></g>`;
    const prop = {
      acara: (x, y) => `${by(x, y + 4, 32, 7)}<path d="M${x - 20} ${y}L${x - 8} ${y - 62}M${x + 20} ${y}L${x + 8} ${y - 62}M${x} ${y}V${y - 40}" stroke="${kayuT}" stroke-width="4" stroke-linecap="round"/><rect x="${x - 30}" y="${y - 108}" width="60" height="64" rx="4" fill="${c.b}" stroke="${kayu}" stroke-width="4"/><rect x="${x - 30}" y="${y - 108}" width="60" height="14" fill="${c.a}"/><g stroke="${M(c.a, c.b, .5)}" stroke-width="1.500">${[0, 1, 2].map((i) => `<path d="M${x - 24} ${y - 78 + i * 12}H${x + 24}"/>`).join('')}${[0, 1, 2, 3].map((i) => `<path d="M${x - 18 + i * 12} ${y - 90}V${y - 52}"/>`).join('')}</g><circle cx="${x + 6}" cy="${y - 66}" r="6" fill="${c.e}"/>`,
      galeri: (x, y) => `${by(x, y + 4, 40, 7)}<rect x="${x - 34}" y="${y - 22}" width="68" height="22" rx="3" fill="${kayu}"/>${[[-26, -62, -6], [4, -70, 5]].map(([dx, dy, rot], i) => `<g transform="translate(${x + dx + 12} ${y + dy + 24}) rotate(${rot})"><rect x="-17" y="-24" width="34" height="46" fill="${kayu}"/><rect x="-13" y="-20" width="26" height="38" fill="${M(c.b, c.l2, .4)}"/><circle cx="0" cy="-6" r="6" fill="${i ? c.a : c.e}"/><path d="M-13 18C-6 4 6 10 13 4V18Z" fill="${c.h2}"/></g>`).join('')}`,
      photobox: (x, y) => `${by(x, y + 4, 40, 8)}<rect x="${x - 32}" y="${y - 84}" width="64" height="84" rx="8" fill="${kayu}"/><rect x="${x - 26}" y="${y - 78}" width="52" height="72" rx="5" fill="${M(c.b, c.a, .25)}"/><path d="M${x - 26} ${y - 78}H${x + 26}V${y - 56}Q${x} ${y - 46} ${x - 26} ${y - 56}Z" fill="${c.a}"/><circle cx="${x}" cy="${y - 34}" r="14" fill="${kayuT}"/><circle cx="${x}" cy="${y - 34}" r="9" fill="${c.l2}"/><circle cx="${x - 3}" cy="${y - 37}" r="3" fill="#fff" opacity=".8"/><rect x="${x - 40}" y="${y - 96}" width="80" height="14" rx="5" fill="${c.a}"/><circle cx="${x + 20}" cy="${y - 62}" r="2.600" fill="${c.e}"/>`,
      ucapan: (x, y) => `${by(x, y + 4, 40, 7)}<path d="M${x - 24} ${y}L${x - 14} ${y - 40}M${x + 24} ${y}L${x + 14} ${y - 40}" stroke="${kayuT}" stroke-width="4" stroke-linecap="round"/><rect x="${x - 36}" y="${y - 84}" width="72" height="50" rx="4" fill="#27342F" stroke="${kayu}" stroke-width="4"/><path d="M${x - 24} ${y - 70}Q${x - 14} ${y - 78} ${x - 4} ${y - 70}T${x + 20} ${y - 70}M${x - 24} ${y - 56}H${x + 22}M${x - 24} ${y - 46}H${x + 8}" stroke="#F3EFE4" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="${x - 26}" y="${y - 30}" width="52" height="6" fill="${kayu}"/><path d="M${x - 14} ${y - 36}L${x} ${y - 32}L${x + 14} ${y - 36}V${y - 30}H${x - 14}Z" fill="${c.b}"/>`,
      hadiah: (x, y) => `${by(x, y + 4, 44, 8)}<rect x="${x - 40}" y="${y - 36}" width="80" height="8" rx="2" fill="${kayu}"/><rect x="${x - 36}" y="${y - 28}" width="6" height="28" fill="${kayuT}"/><rect x="${x + 30}" y="${y - 28}" width="6" height="28" fill="${kayuT}"/>${[[-26, 26, c.a, c.e], [-2, 32, c.e, c.a], [24, 22, c.b, c.a]].map(([dx, s, f, rb]) => `<g transform="translate(${x + dx} ${y - 36})"><rect x="${-s / 2}" y="${-s * .8}" width="${s}" height="${s * .8}" fill="${f}"/><rect x="-2.500" y="${-s * .8}" width="5" height="${s * .8}" fill="${rb}"/><path d="M0 ${-s * .8}q-9-9-12-2t12 2q9-9 12-2t-12 2" fill="${rb}"/></g>`).join('')}`
    };
    const props = Object.keys(st).filter((k) => prop[k]).map((k) => prop[k](st[k].bx, st[k].by)).join('');
    const gerbang = `<g transform="translate(200 776)">${by(0, 4, 74, 10, .25)}<rect x="-62" y="-66" width="12" height="70" rx="3" fill="${kayu}"/><rect x="50" y="-66" width="12" height="70" rx="3" fill="${kayu}"/><path d="M-80 -62Q0 -100 80 -62L80 -52Q0 -90 -80 -52Z" fill="${kayuT}"/><path d="M-66 -64Q0 -94 66 -64" stroke="${c.e}" stroke-width="3" fill="none"/></g>`;
    const langit = mm ? `${Hh.bintang(36, 3, c.tk, 190)}${Hh.bulan(318, 74, 20, c.mt, c.l1)}` : `${Hh.bulan(318, 76, 22, c.mt)}${Hh.awan(76, 80, 1, c.gl)}${Hh.awan(250, 120, .8, c.gl)}`;
    const kunang = mm ? Hh.kunang(18, 9, c.mt, 360, 750) : '';
    return `<svg class="jl-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><linearGradient id="jlg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${gr}"/><stop offset="1" stop-color="${gr2}"/></linearGradient></defs><g transform="translate(0 -300)">${r.svg}</g>${langit}<path d="M0 332C50 312 112 338 172 324S300 314 400 330V${H}H0Z" fill="url(#jlg)"/>${Hh.rumput(360, c.tn, 5)}${pohon}${semak}<path d="${jln}" stroke="${batuT}" stroke-width="72" fill="none" stroke-linecap="round"/><path d="${jln}" stroke="${batu}" stroke-width="64" fill="none" stroke-linecap="round"/><path d="${jln}" stroke="${batuT}" stroke-width="58" fill="none" stroke-dasharray="3 15" opacity=".5"/><path d="${jln}" stroke="${batuT}" stroke-width="38" fill="none" stroke-dasharray="3 19" stroke-dashoffset="9" opacity=".45"/>${cab}${bunga}${lampu}${pelam}${props}${gerbang}${kunang}</svg>`;
  }

  // ---------- Dunia ----------
  function pasang(K) {
    const { u, gul, doc, pesan, o, mulai } = K, DN = G.Dunia, d = DN.data(doc), p = DN.palet(doc), T = p.terang;
    const diam = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const aktif = new Set(DN.aktifB(doc).map((b) => b.jenis)), st = {};
    URUT.forEach((k) => { const s = Object.assign({}, ST[k]); if (k === 'photobox' ? d.photobox !== false : s.jenis.some((j) => aktif.has(j))) { s.nama = (d.papan && d.papan[k]) || s.nama; st[k] = s; } });
    if (doc.tanpaFoto) delete st.galeri;
    const ada = Object.keys(st), tamuAwal = (o.tamu || '').trim() || 'Tamu Undangan', inti = doc.inti || { a: {}, b: {} };
    const jud = `${es(inti.a.panggil || 'A')} <i>&amp;</i> ${es(inti.b.panggil || 'B')}`;
    const tgl = G.Und.tgl(inti.tanggal || '') || '';
    let pl = { jk: 'p', baju: BAJU[0][0], kulit: KULIT[1][0], rambut: RAMBUT[0][0], nama: tamuAwal.slice(0, 24) };
    const root = document.createElement('div'); root.className = 'jl'; root.dataset.fase = 'muat';
    root.style.cssText = `--jl-lt:${T[0]};--jl-tk:${T[1]};--jl-jd:${T[2]};--jl-ak:${T[3]};--jl-tb:${T[6]};--jl-tt:${T[7]};--jl-nav:${NAV}px`;
    const kep = (k, n) => `<button type="button" class="jl-kp" data-jl="bentuk" data-v="${k}" role="radio" aria-checked="false"><span class="jl-kv"></span><b>${n}</b></button>`;
    const sw = (g, arr) => arr.map(([c, n]) => `<button type="button" class="jl-sw" data-jl="${g}" data-v="${c}" role="radio" aria-checked="false" aria-label="${n}"><i style="background:${c}"></i></button>`).join('');
    root.innerHTML = `<div class="jl-kw">
      <div class="jl-vp" aria-hidden="false"><div class="jl-dn"></div></div>
      <div class="jl-ui">
        <div class="jl-atas" role="status"><span class="jl-lg">${ik('heart', 22)}</span><span class="jl-tt">Dekati papan untuk membuka</span></div>
        <div class="jl-aksi"><button type="button" class="jl-bt jl-ms" data-u="musik" aria-label="Musik">${ik('music', 21)}</button><button type="button" class="jl-bt" data-jl="zoom" aria-label="Perbesar peta" aria-pressed="false">${ik('zoom-in', 21)}</button><button type="button" class="jl-bt" data-jl="menu" aria-label="Menu" aria-expanded="false">${ik('menu', 21)}</button></div>
        <div class="jl-menu" hidden><button type="button" data-jl="ganti">${ik('footprints', 18)}Ganti karakter</button><button type="button" data-jl="ringkas">${ik('book-open', 18)}Lewati permainan</button></div>
        <div class="jl-sapa" role="status"></div>
        <div class="jl-kontrol"><div class="jl-joy" aria-label="Joystick"><i class="jl-kn"></i></div><button type="button" class="jl-ent" data-jl="enter" aria-label="Buka papan di dekatmu">${ik('corner-down-left', 24)}<span>Enter</span></button></div>
        <nav class="jl-nav" aria-label="Menu dunia"><ul>${ada.map((k) => `<li><button type="button" data-jl="ke" data-v="${k}" aria-label="${es(st[k].nama)}"><span class="jl-ni">${ik(st[k].ik, 26)}</span><span class="jl-nt">${es(st[k].nama)}</span><em class="jl-nd" hidden></em></button></li>`).join('')}</ul></nav>
      </div>
      <div class="jl-muat"><p class="jl-eb">Dunia pernikahan</p><h2>${jud}</h2><div class="jl-mt"></div><div class="jl-bar" role="progressbar" aria-label="Memuat dunia" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><p class="jl-pr">Menyiapkan dunia… 0%</p><button type="button" class="jl-lw" data-jl="ringkas">Lewati permainan</button></div>
      <div class="jl-pilih" role="dialog" aria-modal="true" aria-label="Pilih karakter" hidden><div class="jl-kartu"><p class="jl-eb">Dunia pernikahan</p><h2>${jud}</h2>${tgl ? `<p class="jl-tg">${es(tgl)}</p>` : ''}<p>Kepada Yth., <b class="jl-yth">${es(tamuAwal)}</b></p><p class="jl-ket">Jelajahi dunia pernikahan kami dan temukan cerita di setiap sudutnya.</p>
        <fieldset><legend>Pilih karakter</legend><div class="jl-kar" role="radiogroup" aria-label="Bentuk karakter">${BENTUK.map(([k, n]) => kep(k, n)).join('')}</div>
        <div class="jl-wr bs"><span>Warna busana</span><div role="radiogroup" aria-label="Warna busana">${sw('baju', BAJU)}</div></div><div class="jl-wr"><span>Warna kulit</span><div role="radiogroup" aria-label="Warna kulit">${sw('kulit', KULIT)}</div></div><div class="jl-wr"><span>Warna rambut</span><div role="radiogroup" aria-label="Warna rambut">${sw('rambut', RAMBUT)}</div></div></fieldset>
        <label class="jl-nm">Nama yang tampil<input type="text" maxlength="24" autocomplete="off" value="${es(pl.nama)}"></label>
        <button type="button" class="jl-mulai" data-jl="mulai">${ik('play', 20)}Mulai jelajahi</button><small class="jl-pet">Joystick · ketuk jalan · W A S D · tombol panah</small><button type="button" class="jl-lw" data-jl="ringkas">Lewati permainan</button></div></div>
      <div class="jl-panel" role="dialog" aria-modal="true" hidden><div class="jl-ph"><span class="jl-pi"></span><h2></h2><button type="button" class="jl-esc" data-jl="tutup">ESC<small>(tutup)</small></button></div><div class="jl-pb"></div></div>
    </div>`;
    u.append(root); u.classList.add('jl-on');
    const $ = (s) => root.querySelector(s), dn = $('.jl-dn'), vp = $('.jl-vp'), ui = $('.jl-ui'); root.style.setProperty('--jl-gr', '#17130f');
    // ----- isi dunia
    const tkP = (x, k) => `<div class="jl-tk ${k}">${x}</div>`;
    const lbl = ada.map((k) => `<button type="button" class="jl-bd" data-jl="ke" data-v="${k}" style="left:${st[k].bx}px;top:${st[k].by + 14}px"><span>${ik(st[k].ik, 16)}${es(st[k].nama)}${ik('chevron-right', 15)}</span></button>`).join('');
    const couple = `<div class="jl-pas" style="left:200px;top:324px">${G.Dunia.svgT(Object.assign({}, d.a, { buket: d.a.buket !== false }), 'k1')}${G.Dunia.svgT(d.b, 'k2')}</div>`;
    const wishes = (o.ucapan || []).filter((w) => w && w.ucapan).map((w) => ({ t: w.ucapan, n: w.nama })); if (!wishes.length) SAPA.forEach((t, i) => wishes.push({ t, n: NAMA[i] }));
    const nm = (o.ucapan || []).map((w) => String(w.nama || '').split(' ')[0]).filter(Boolean);
    const NN = (nm.length ? nm : NAMA).slice(0, 4), rg = (() => { let h = 7; return () => { h = (h * 1664525 + 1013904223) % 4294967296; return h / 4294967296; }; })();
    const npc = d.npc === false ? [] : NN.map((n, i) => { const jk = i % 2 ? 'w' : 'p', c = { jk: i === 2 ? 'h' : jk, baju: BAJU[(i * 3 + 1) % 8][0], kulit: KULIT[(i + 1) % 5][0], rambut: RAMBUT[(i * 2) % 6][0] }; const el = document.createElement('div'); el.className = 'jl-pj jl-np'; el.innerHTML = `<span class="jl-ny">${es(n)}</span><div class="jl-tk">${svgP(c, 'np')}</div>`; return { el, x: 60 + rg() * 280, y: 400 + rg() * 300, tx: 0, ty: 0, w: rg() * 3 }; });
    dn.innerHTML = peta(doc, d, st) + `<div class="jl-gb" aria-live="off"><b></b><span></span></div>${couple}${lbl}`;
    const pe = document.createElement('div'); pe.className = 'jl-pj jl-me'; pe.innerHTML = `<span class="jl-ny jl-sa"></span><div class="jl-tk"></div>`; dn.append(pe); npc.forEach((n) => dn.append(n.el));
    const ping = document.createElement('i'); ping.className = 'jl-ping'; dn.append(ping);
    const gb = $('.jl-gb'); let wi = 0; const putarW = () => { const w = wishes[wi++ % wishes.length]; gb.classList.remove('on'); setTimeout(() => { gb.querySelector('span').textContent = w.t; gb.querySelector('b').textContent = w.n; gb.classList.add('on'); }, diam ? 0 : 400); }; putarW(); const wj = setInterval(putarW, 7000);
    const gambarP = () => { const mt = $('.jl-mt'); if (mt) mt.innerHTML = svgP(pl, ''); pe.querySelector('.jl-tk').innerHTML = svgP(pl, 'pl'); pe.querySelector('.jl-ny').textContent = pl.nama || tamuAwal; };
    // ----- pilih karakter
    const segar = () => { root.querySelectorAll('.jl-kp').forEach((b) => { const k = b.dataset.v, on = pl.jk === k; b.setAttribute('aria-checked', on); b.querySelector('.jl-kv').innerHTML = svgP(Object.assign({}, pl, { jk: k }), ''); }); [['baju', 'baju'], ['kulit', 'kulit'], ['rambut', 'rambut']].forEach(([g, f]) => root.querySelectorAll(`[data-jl="${g}"]`).forEach((b) => b.setAttribute('aria-checked', b.dataset.v.toUpperCase() === pl[f].toUpperCase()))); gambarP(); };
    segar();
    // ----- gerak
    const pos = { x: 200, y: 748 }; let tgt = null, naik = null, dekat = null, zum = 1, cam = { x: 0, y: 0 }, vw = 400, vh = 800, sk = 1, joy = { x: 0, y: 0 }, jalan = false, arah = 1, kunci = false, fase = 'muat', mati = false, rafId = 0, last = 0, bukaId = null; const keys = {}, sudah = new Set(), pindah = [];
    const ukur = () => { vw = Math.min(vp.clientWidth, 560) || 400; vh = vp.clientHeight || 800; sk = (vw / W) * zum; };
    const ro = new ResizeObserver(() => { ukur(); }); ro.observe(vp);
    const kamera = (cepat) => { const mx = Math.max(0, W * sk - vw), my = Math.max(0, H * sk + NAV - vh), tx = Math.max(0, Math.min(mx, pos.x * sk - vw / 2)), ty = Math.max(0, Math.min(my, pos.y * sk - vh * .58)), k = cepat || diam ? 1 : .14; cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; dn.style.transform = `translate(${(-cam.x).toFixed(1)}px,${(-cam.y).toFixed(1)}px) scale(${sk.toFixed(4)})`; };
    const taruh = (el, x, y) => { const s = .8 + .32 * Math.max(0, Math.min(1, (y - YMIN) / (YMAX - YMIN))); el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(3)})`; el.style.zIndex = String(Math.round(y)); };
    const tmb = (k, sel) => { const e = root.querySelector(`.jl-bd[data-v="${k}"]`); if (e) e.classList.toggle('dekat', sel); };
    const teks = (t) => { $('.jl-tt').textContent = t; };
    const hitung = () => { let b = null, m = 1e9; ada.forEach((k) => { const s = st[k], dd = Math.hypot(pos.x - s.px, (pos.y - s.py) * 1.25); if (dd < 54 && dd < m) { m = dd; b = k; } }); if (b !== dekat) { if (dekat) tmb(dekat, false); dekat = b; if (b) tmb(b, true); $('.jl-ent').classList.toggle('siap', !!b); teks(b ? 'Enter: buka ' + st[b].nama : 'Dekati papan untuk membuka'); } };
    const tick = (t) => {
      rafId = requestAnimationFrame(tick); const dt = Math.min(.05, (t - (last || t)) / 1000); last = t; if (mati || document.hidden) return;
      if (fase === 'main' && !kunci) {
        let vx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0), vy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
        if (vx || vy) { tgt = null; naik = null; } else if (Math.hypot(joy.x, joy.y) > .12) { vx = joy.x; vy = joy.y; tgt = null; naik = null; } else if (tgt) { const dx = tgt.x - pos.x, dy = tgt.y - pos.y, dd = Math.hypot(dx, dy); if (dd < 5) { tgt = null; ping.classList.remove('on'); if (naik) { const k = naik; naik = null; buka(k); } } else { vx = dx / dd; vy = dy / dd; } }
        const m = Math.hypot(vx, vy); if (m > 0) { const f = Math.min(1, m) / m, sp = 118; pos.x = Math.max(30, Math.min(370, pos.x + vx * f * sp * dt)); pos.y = Math.max(YMIN, Math.min(YMAX, pos.y + vy * f * sp * dt * .8)); if (Math.abs(vx) > .2) arah = vx > 0 ? 1 : -1; jalan = true; } else jalan = false;
        pe.classList.toggle('jalan', jalan); pe.querySelector('.jl-tk').style.setProperty('--ar', arah); hitung();
      }
      taruh(pe, pos.x, pos.y);
      if (!diam) npc.forEach((n) => { n.w -= dt; if (n.w <= 0) { n.tx = 50 + rg() * 300; n.ty = 380 + rg() * 340; n.w = 2 + rg() * 5; } const dx = n.tx - n.x, dy = n.ty - n.y, dd = Math.hypot(dx, dy); if (dd > 3 && n.w > 0) { n.x += dx / dd * 26 * dt; n.y += dy / dd * 20 * dt; n.el.classList.add('jalan'); n.el.querySelector('.jl-tk').style.setProperty('--ar', dx > 0 ? 1 : -1); } else n.el.classList.remove('jalan'); taruh(n.el, n.x, n.y); }); else npc.forEach((n) => taruh(n.el, n.x, n.y));
      kamera(false);
    };
    ukur(); gambarP(); taruh(pe, pos.x, pos.y); npc.forEach((n) => taruh(n.el, n.x, n.y)); kamera(true); rafId = requestAnimationFrame(tick);
    // ----- panel
    const panel = $('.jl-panel'), pb = $('.jl-pb');
    const aktifUI = (on) => { ui.inert = !on; vp.inert = !on; };
    function photobox() {
      pb.innerHTML = `<div class="jl-pbx"><p>Ambil foto atau pilih dari galeri, lalu pasang bingkai undangan dan unduh.</p><label class="jl-fl"><input type="file" accept="image/*" capture="user" hidden>${ik('camera', 22)}<span>Ambil atau pilih foto</span></label><div class="jl-cv" hidden><canvas width="720" height="960" aria-label="Hasil foto dengan bingkai"></canvas></div><button type="button" class="jl-unduh" hidden data-jl="unduh">${ik('download', 20)}Unduh foto</button></div>`;
      const inp = pb.querySelector('input'), cv = pb.querySelector('canvas'), ctx = cv.getContext('2d');
      inp.onchange = () => { const f = inp.files && inp.files[0]; if (!f) return; const url = URL.createObjectURL(f), im = new Image(); im.onload = () => { const cw = 720, ch = 960, m = 40, bw = cw - m * 2, bh = ch - m * 2 - 120, r = Math.max(bw / im.width, bh / im.height), sw = bw / r, sh = bh / r; ctx.fillStyle = T[0]; ctx.fillRect(0, 0, cw, ch); ctx.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, m, m, bw, bh); ctx.lineWidth = 6; ctx.strokeStyle = T[3]; ctx.strokeRect(m - 3, m - 3, bw + 6, bh + 6); ctx.lineWidth = 2; ctx.strokeRect(m - 16, m - 16, bw + 32, bh + 32); ctx.fillStyle = T[2]; ctx.textAlign = 'center'; const fj = getComputedStyle(u).getPropertyValue('--fj') || 'serif'; ctx.font = `700 54px ${fj}, serif`; ctx.fillText(`${inti.a.panggil || ''} & ${inti.b.panggil || ''}`, cw / 2, ch - 78); ctx.fillStyle = T[1]; ctx.font = `500 26px ${getComputedStyle(u).getPropertyValue('--fi') || 'sans-serif'}, sans-serif`; ctx.fillText(`${tgl}${pl.nama ? ' · ' + pl.nama : ''}`, cw / 2, ch - 36); pb.querySelector('.jl-cv').hidden = false; pb.querySelector('.jl-unduh').hidden = false; URL.revokeObjectURL(url); }; im.onerror = () => { pesan('Foto tidak bisa dibuka'); URL.revokeObjectURL(url); }; im.src = url; };
    }
    function buka(k) {
      if (bukaId || !st[k]) return; bukaId = k; kunci = true; jalan = false; pe.classList.remove('jalan'); tgt = null; naik = null; joy = { x: 0, y: 0 }; Object.keys(keys).forEach((x) => { keys[x] = false; });
      const s = st[k]; panel.querySelector('h2').textContent = (d.papan && d.papan[k + '_j']) || s.judul; panel.querySelector('.jl-pi').innerHTML = ik(s.ik, 24); pb.innerHTML = ''; pindah.length = 0;
      if (k === 'photobox') photobox(); else { let js = s.jenis.slice(); if (k === 'mempelai' && !st.acara) js = js.concat(ST.acara.jenis); const sec = [...gul.querySelectorAll('[data-b]')].filter((e) => js.includes(e.dataset.j)); js.forEach((j) => sec.filter((e) => e.dataset.j === j).forEach((e) => { const ph = document.createComment('jl'); e.replaceWith(ph); pindah.push([ph, e]); pb.append(e); })); if (!pindah.length) pb.innerHTML = '<p class="jl-kos">Belum ada isi di papan ini.</p>'; }
      panel.hidden = false; panel.classList.remove('tutup'); aktifUI(false); fase = 'panel'; pb.scrollTop = 0; sudah.add(k); const nd = root.querySelector(`.jl-nav [data-v="${k}"] .jl-nd`); if (nd) nd.hidden = false; const tb = panel.querySelector('.jl-esc'); tb.focus({ preventScroll: true });
    }
    function tutup() { if (!bukaId) return; pindah.forEach(([ph, e]) => ph.replaceWith(e)); pindah.length = 0; pb.innerHTML = ''; panel.hidden = true; aktifUI(true); fase = 'main'; kunci = false; const k = bukaId; bukaId = null; const b = root.querySelector(`.jl-bd[data-v="${k}"]`); if (b) b.focus({ preventScroll: true }); }
    const ke = (k) => { if (fase !== 'main' || !st[k]) return; const s = st[k]; tgt = { x: s.px, y: s.py }; naik = k; ping.style.transform = `translate(${s.px}px,${s.py}px) translate(-50%,-50%)`; ping.classList.add('on'); if (Math.hypot(pos.x - s.px, pos.y - s.py) < 6) { tgt = null; naik = null; buka(k); } };
    // ----- fase
    const setFase = (f) => { fase = f; root.dataset.fase = f; };
    const mulaiMain = () => { pl.nama = ($('.jl-nm input').value || '').trim() || tamuAwal; gambarP(); setFase('main'); $('.jl-pilih').hidden = true; vp.inert = false; mulai(); $('.jl-sapa').textContent = `Selamat datang, ${pl.nama}! Geser joystick atau ketuk jalan, lalu dekati papan.`; $('.jl-sapa').classList.add('on'); setTimeout(() => $('.jl-sapa').classList.remove('on'), 5200); const mm = $('.jl-ms'); if (mm) mm.classList.toggle('main', !!(G.Musik && G.Musik.main())); };
    const keRingkas = () => { if (mati) return; tutup(); K.ringkas(); };
    let pg = 0; const prog = (v) => { $('.jl-bar i').style.width = v + '%'; $('.jl-bar').setAttribute('aria-valuenow', v); $('.jl-pr').textContent = `Menyiapkan dunia… ${v}%`; };
    const selesaiMuat = () => { if (fase !== 'muat') return; prog(100); setTimeout(() => { if (mati || fase !== 'muat') return; setFase('pilih'); const pi = $('.jl-pilih'); pi.hidden = false; vp.inert = true; const b = pi.querySelector('.jl-mulai'); b.focus({ preventScroll: true }); }, diam ? 0 : 350); };
    const tunggu = Promise.race([document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1800))]);
    const muatJ = setInterval(() => { pg = Math.min(92, pg + 6 + Math.random() * 10); prog(Math.round(pg)); }, 110); tunggu.then(() => { clearInterval(muatJ); setTimeout(selesaiMuat, diam ? 0 : 450); });
    // ----- masukan
    const klik = (e) => {
      const b = e.target.closest('[data-jl]'); if (!b) return; const a = b.dataset.jl, v = b.dataset.v;
      if (a === 'bentuk') { pl.jk = v; segar(); } else if (a === 'baju' || a === 'kulit' || a === 'rambut') { pl[a] = v; segar(); }
      else if (a === 'mulai') mulaiMain(); else if (a === 'ringkas') keRingkas(); else if (a === 'tutup') tutup();
      else if (a === 'ke') { if (fase === 'panel') { const lama = bukaId; tutup(); if (lama !== v) ke(v); } else ke(v); $('.jl-menu').hidden = true; }
      else if (a === 'enter') { if (dekat) buka(dekat); else pesan('Dekati papan dulu, ya'); }
      else if (a === 'zoom') { zum = zum > 1 ? 1 : ZOOM; b.setAttribute('aria-pressed', zum > 1); b.innerHTML = ik(zum > 1 ? 'zoom-out' : 'zoom-in', 21); b.setAttribute('aria-label', zum > 1 ? 'Perkecil peta' : 'Perbesar peta'); ukur(); }
      else if (a === 'menu') { const m = $('.jl-menu'); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); }
      else if (a === 'ganti') { $('.jl-menu').hidden = true; setFase('pilih'); const pi = $('.jl-pilih'); pi.hidden = false; vp.inert = true; pi.querySelector('.jl-mulai').focus({ preventScroll: true }); }
      else if (a === 'unduh') { const cv = pb.querySelector('canvas'); cv.toBlob((bl) => { if (!bl) return; const a2 = document.createElement('a'); a2.href = URL.createObjectURL(bl); a2.download = 'foto-undangan.png'; document.body.append(a2); a2.click(); a2.remove(); setTimeout(() => URL.revokeObjectURL(a2.href), 4000); }, 'image/png'); }
    };
    root.addEventListener('click', klik);
    $('.jl-nm input').addEventListener('input', (e) => { pl.nama = e.target.value.slice(0, 24); $('.jl-yth').textContent = pl.nama.trim() || tamuAwal; gambarP(); });
    // ketuk untuk berjalan
    vp.addEventListener('pointerdown', (e) => { if (fase !== 'main' || kunci || e.target.closest('.jl-bd')) return; const r = vp.getBoundingClientRect(), x = (e.clientX - r.left + cam.x) / sk, y = (e.clientY - r.top + cam.y) / sk; tgt = { x: Math.max(30, Math.min(370, x)), y: Math.max(YMIN, Math.min(YMAX, y)) }; naik = null; ping.style.transform = `translate(${tgt.x}px,${tgt.y}px) translate(-50%,-50%)`; ping.classList.remove('on'); void ping.offsetWidth; ping.classList.add('on'); });
    // joystick
    const jy = $('.jl-joy'), kn = $('.jl-kn'); let jid = null;
    const jg = (e) => { const r = jy.getBoundingClientRect(), R = r.width / 2, dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R), m = Math.hypot(dx, dy), k = m > R * .62 ? R * .62 / m : 1; joy = { x: Math.max(-1, Math.min(1, dx / (R * .62))), y: Math.max(-1, Math.min(1, dy / (R * .62))) }; kn.style.transform = `translate(${(dx * k).toFixed(1)}px,${(dy * k).toFixed(1)}px)`; };
    jy.addEventListener('pointerdown', (e) => { if (fase !== 'main') return; jid = e.pointerId; jy.setPointerCapture(jid); jg(e); e.preventDefault(); });
    jy.addEventListener('pointermove', (e) => { if (e.pointerId === jid) jg(e); });
    const jlepas = (e) => { if (e.pointerId !== jid) return; jid = null; joy = { x: 0, y: 0 }; kn.style.transform = ''; };
    jy.addEventListener('pointerup', jlepas); jy.addEventListener('pointercancel', jlepas);
    const kd = (e) => { if (mati) return; const k = e.key.toLowerCase(); if (k === 'escape') { if (fase === 'panel') { e.preventDefault(); tutup(); } else $('.jl-menu').hidden = true; return; } if (/^(input|textarea|select)$/i.test((e.target.tagName || ''))) return; if (fase === 'main' && !kunci) { if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { keys[k] = true; e.preventDefault(); } else if ((k === 'enter' || k === ' ') && dekat && !e.target.closest('button')) { e.preventDefault(); buka(dekat); } } };
    const ku = (e) => { keys[e.key.toLowerCase()] = false; };
    document.addEventListener('keydown', kd); document.addEventListener('keyup', ku);
    const gm = (m) => { const b = $('.jl-ms'); if (b) { b.classList.toggle('main', m); b.innerHTML = ik(m ? 'music' : 'volume-x', 21); b.setAttribute('aria-label', m ? 'Matikan musik' : 'Nyalakan musik'); } };
    const lm = G.Musik && G.Musik.dengar ? G.Musik.dengar(gm) : null; gm(false);
    return {
      st, buka, tutup, ke, pos, get fase() { return fase; },
      lepas() { if (mati) return; mati = true; cancelAnimationFrame(rafId); clearInterval(wj); clearInterval(muatJ); ro.disconnect(); document.removeEventListener('keydown', kd); document.removeEventListener('keyup', ku); if (lm) lm(); tutup(); root.remove(); u.classList.remove('jl-on'); }
    };
  }
  G.Jelajah = { pasang, peta, ST, URUT };
})(window);

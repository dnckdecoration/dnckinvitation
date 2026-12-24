/**
 * Mesin "Dunia" untuk Tema Game: pemandangan SVG, karakter pengantin, properti, HUD level, dan peta dunia.
 * Semua gambar dibuat sendiri dengan kode (bukan salinan karya pihak lain) dan warnanya mengikuti palet tema.
 * doc.dunia = { adegan, a:{...tokoh wanita}, b:{...tokoh pria}, pos:{x,y,s,j}, prop:[{k,x,y,s}], hud, peta, bintang, misi:{jenis:'nama level'} }
 */
(function (G) {
  'use strict';
  const h2r = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const r2h = (a) => '#' + a.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const mix = (a, b, t) => { const x = h2r(a), y = h2r(b); return r2h(x.map((v, i) => v + (y[i] - v) * t)); };
  const es = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let uid = 0;
  const rnd = (s) => { let h = s * 2654435761 % 4294967296; return () => { h = (h * 1664525 + 1013904223) % 4294967296; return h / 4294967296; }; };

  // ---------- Warna adegan dari palet ----------
  /** p: palet tema (hasil pal()), malam: adegan malam. Menghasilkan warna langit, bukit, dan hiasan. */
  function warna(p, malam) {
    const [g, a, e] = p.contoh, b = p.terang[0], ink = p.terang[1];
    if (malam) { const dk = mix(g, '#000000', .45); return { malam, l1: dk, l2: mix(g, a, .42), mt: mix(e, '#FFFFFF', .6), h1: mix(g, a, .3), h2: mix(g, '#000000', .28), h3: mix(g, '#000000', .55), tn: mix(g, '#000000', .62), a, e, b: mix(e, '#FFFFFF', .35), tk: mix(e, '#FFFFFF', .4), gl: mix(e, '#FFFFFF', .2), g, ink }; }
    return { malam, l1: mix(b, a, .38), l2: mix(b, e, .38), mt: mix(e, '#FFFFFF', .25), h1: mix(a, b, .62), h2: mix(a, g, .12), h3: mix(a, g, .42), tn: mix(g, a, .35), a, e, b, tk: g, gl: '#FFFFFF', g, ink };
  }

  // ---------- Bahan adegan ----------
  const bukit = (y, amp, seed, f, op) => { const r = rnd(seed); let d = `M0 ${y}`, x = 0; const n = 6; for (let i = 0; i < n; i++) { const nx = (i + 1) * 400 / n, cy = y - amp * (.3 + r() * .9), ny = y - amp * (r() - .3) * .6; d += `Q${(x + nx) / 2} ${cy.toFixed(1)} ${nx} ${ny.toFixed(1)}`; x = nx; } return `<path d="${d}V720H0Z" fill="${f}"${op ? ` opacity="${op}"` : ''}/>`; };
  const bintang = (n, seed, c, ymax) => { const r = rnd(seed); return `<g fill="${c}">${Array.from({ length: n }, (_, i) => { const s = .5 + r() * 1.3; return `<circle class="dn-kl" style="animation-delay:${(r() * 4).toFixed(1)}s" cx="${(r() * 400).toFixed(0)}" cy="${(r() * ymax).toFixed(0)}" r="${s.toFixed(1)}"/>`; }).join('')}</g>`; };
  const awan = (x, y, s, f, o = .85) => `<g class="dn-aw" transform="translate(${x} ${y}) scale(${s})" fill="${f}" opacity="${o}"><ellipse cx="0" cy="0" rx="34" ry="11"/><ellipse cx="-16" cy="-8" rx="17" ry="12"/><ellipse cx="9" cy="-12" rx="20" ry="15"/></g>`;
  const bulan = (x, y, r, f, ke) => `<circle cx="${x}" cy="${y}" r="${r * 1.9}" fill="${f}" opacity=".16"/><circle cx="${x}" cy="${y}" r="${r * 1.4}" fill="${f}" opacity=".22"/><circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>${ke ? `<circle cx="${x + r * .45}" cy="${y - r * .2}" r="${r * .92}" fill="${ke}"/>` : ''}`;
  const pohon = (x, y, s, f1, f2) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-3" y="-8" width="6" height="22" rx="2" fill="${f2}"/><circle cx="0" cy="-22" r="17" fill="${f1}"/><circle cx="-12" cy="-12" r="12" fill="${f1}"/><circle cx="12" cy="-12" r="12" fill="${f1}"/></g>`;
  const cemara = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M0-62L16-30H-16Z"/><path d="M0-48L20-14H-20Z"/><path d="M0-32L24 4H-24Z"/><rect x="-3" y="4" width="6" height="9"/></g>`;
  const palem = (x, y, s, f, g) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40C4 20 2 0-4-24" stroke="${g}" stroke-width="5" fill="none" stroke-linecap="round"/><g fill="${f}"><path d="M-4-24C-26-34-40-22-46-10 -30-22-18-24-4-24Z"/><path d="M-4-24C-14-46-32-48-42-44-26-40-14-34-4-24Z"/><path d="M-4-24C8-46 26-46 38-40 22-38 10-32-4-24Z"/><path d="M-4-24C20-30 38-20 44-8 28-20 14-22-4-24Z"/></g></g>`;
  const joglo = (x, y, s, f, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-62 0H62L50-14H-50Z" fill="${f}"/><path d="M-44-14H44L32-30H-32Z" fill="${f}"/><path d="M-26-30H26L12-52H-12Z" fill="${f}"/><path d="M-3-52H3V-62H-3Z" fill="${f}"/><g fill="${k}" opacity=".55"><rect x="-40" y="0" width="80" height="26"/></g><g fill="${f}"><rect x="-40" y="0" width="5" height="26"/><rect x="-18" y="0" width="5" height="26"/><rect x="13" y="0" width="5" height="26"/><rect x="35" y="0" width="5" height="26"/></g></g>`;
  const pagoda = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}">${[0, 1, 2, 3].map((i) => `<path d="M${-34 + i * 6} ${-i * 26}Q0 ${-i * 26 - 16} ${34 - i * 6} ${-i * 26}L${28 - i * 6} ${-i * 26 + 10}H${-28 + i * 6}Z"/><rect x="${-18 + i * 3}" y="${-i * 26 + 10}" width="${36 - i * 6}" height="16"/>`).join('')}<rect x="-1.5" y="-110" width="3" height="18"/></g>`;
  const kastil = (x, y, s, f, k) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><rect x="-30" y="-50" width="60" height="50"/><rect x="-46" y="-80" width="22" height="80"/><rect x="24" y="-90" width="22" height="90"/><path d="M-50-80L-35-110L-20-80Z"/><path d="M20-90L35-124L50-90Z"/><path d="M-30-50L0-84L30-50Z"/><path d="M-6 0V-18Q0-28 6-18V0Z" fill="${k}"/><rect x="-38" y="-62" width="6" height="12" fill="${k}"/><rect x="33" y="-70" width="6" height="12" fill="${k}"/></g>`;
  const lentera = (x, y, s, f, g) => `<g class="dn-ay" transform="translate(${x} ${y}) scale(${s})"><circle r="26" fill="${g}" opacity=".18"/><line y1="-40" y2="-14" stroke="${f}" stroke-width="1.5"/><rect x="-10" y="-14" width="20" height="3" rx="1.5" fill="${f}"/><path d="M-10-11H10Q14 3 7 15H-7Q-14 3-10-11Z" fill="${g}"/><path d="M-5 15H5V19H-5Z" fill="${f}"/></g>`;
  const gedung = (x, w, h, f, jendela, seed) => { const r = rnd(seed); let j = ''; for (let yy = 10; yy < h - 8; yy += 14) for (let xx = 6; xx < w - 6; xx += 12) if (r() > .45) j += `<rect x="${x + xx}" y="${720 - h + yy - 130}" width="5" height="7" fill="${jendela}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; return `<rect x="${x}" y="${720 - h - 130}" width="${w}" height="${h + 130}" fill="${f}"/>${j}`; };
  const gunungP = (x, y, w, h, f, salju) => `<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z" fill="${f}"/>${salju ? `<path d="M${x} ${y - h}L${x - w * .22} ${y - h * .72}L${x - w * .08} ${y - h * .78}L${x} ${y - h * .68}L${x + w * .1} ${y - h * .78}L${x + w * .2} ${y - h * .72}Z" fill="${salju}"/>` : ''}`;
  const sakura = (x, y, s, f, g, seed) => { const r = rnd(seed); return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40C-2 20 4 4-6-20M-2 18C14 8 22-4 30-18M-4 4C-18-4-28-14-34-28" stroke="${g}" stroke-width="6" fill="none" stroke-linecap="round"/>${Array.from({ length: 14 }, () => `<circle cx="${(r() * 90 - 55).toFixed(0)}" cy="${(r() * 60 - 52).toFixed(0)}" r="${(8 + r() * 9).toFixed(0)}" fill="${f}" opacity=".9"/>`).join('')}</g>`; };
  const piramida = (x, y, w, h, f, k) => `<path d="M${x - w} ${y}L${x} ${y - h}L${x + w} ${y}Z" fill="${f}"/><path d="M${x} ${y - h}L${x + w} ${y}H${x + w * .1}Z" fill="${k}" opacity=".35"/>`;
  const rumput = (y, f, seed) => { const r = rnd(seed); return `<g fill="${f}">${Array.from({ length: 26 }, () => { const x = r() * 400, h = 8 + r() * 12; return `<path d="M${x.toFixed(0)} ${y}l-3 ${h.toFixed(0)}l6 0z" transform="translate(0 ${(r() * 20).toFixed(0)})"/>`; }).join('')}</g>`; };
  const kunang = (n, seed, c, y0, y1) => { const r = rnd(seed); return `<g fill="${c}">${Array.from({ length: n }, () => `<circle class="dn-ay" style="animation-delay:${(r() * 5).toFixed(1)}s" cx="${(r() * 400).toFixed(0)}" cy="${(y0 + r() * (y1 - y0)).toFixed(0)}" r="${(1.5 + r() * 2).toFixed(1)}" opacity=".85"/>`).join('')}</g>`; };
  const bunga = (x, y, s, f, t) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0V14" stroke="${t}" stroke-width="2"/><g fill="${f}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5" rx="3.2" ry="5.5" transform="rotate(${a})"/>`).join('')}</g><circle r="2.6" fill="#FFE08A"/></g>`;
  const ombak = (y, f, o) => `<path class="dn-om" d="M-40 ${y}q20-10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0V720H-40Z" fill="${f}" opacity="${o}"/>`;

  // ---------- Adegan ----------
  const ADEGAN = {
    joglo: { nama: 'Joglo Sawah', malam: false, f: (c) => `${bulan(310, 120, 24, c.mt)}${awan(70, 130, 1, c.gl)}${awan(300, 190, .8, c.gl)}${bukit(470, 70, 3, c.h1)}${gunungP(310, 470, 120, 110, mix(c.h1, c.h2, .5))}${bukit(520, 40, 7, c.h2)}${joglo(130, 548, 1.25, c.h3, c.l2)}${palem(340, 560, .9, c.h3, c.h3)}${palem(40, 572, .7, c.h3, c.h3)}${bukit(590, 30, 11, c.h3)}${rumput(600, c.tn, 4)}` },
    taman: { nama: 'Taman Senja', malam: false, f: (c) => `${bulan(310, 120, 24, c.mt)}${awan(90, 150, 1, c.gl)}${awan(280, 120, .7, c.gl)}${bukit(480, 60, 5, c.h1)}${pohon(70, 500, 1.3, c.h2, c.h3)}${pohon(340, 510, 1.5, c.h2, c.h3)}${bukit(540, 36, 9, c.h2)}${[60, 140, 230, 310, 370].map((x, i) => bunga(x, 560 + (i % 2) * 14, 1.3, i % 2 ? c.e : c.a, c.h3)).join('')}${bukit(600, 26, 13, c.h3)}<g stroke="${c.h3}" stroke-width="4" fill="none"><path d="M120 620V540Q200 470 280 540V620"/></g>${rumput(610, c.tn, 6)}` },
    lentera: { nama: 'Sunda Lentera', malam: true, f: (c) => `${bintang(46, 3, c.tk, 330)}${bulan(300, 110, 22, c.mt)}${bukit(480, 70, 8, c.h1)}${cemara(60, 520, 1.5, c.h2)}${cemara(350, 530, 1.7, c.h2)}${bukit(560, 36, 4, c.h2)}${[[80, 190, .9], [180, 140, 1.1], [290, 230, .8], [350, 170, 1], [30, 300, .7]].map(([x, y, s]) => lentera(x, y, s, c.e, c.mt)).join('')}${kunang(14, 5, c.mt, 380, 620)}${bukit(610, 24, 12, c.h3)}` },
    gunung: { nama: 'Pegunungan', malam: false, f: (c) => `${bulan(90, 120, 24, c.mt)}${awan(250, 150, 1.1, c.gl)}${gunungP(110, 520, 190, 300, mix(c.h1, c.gl, .2), c.gl)}${gunungP(300, 520, 170, 250, c.h1, c.gl)}${gunungP(210, 540, 150, 180, c.h2)}${cemara(50, 590, 1.3, c.h3)}${cemara(110, 596, 1, c.h3)}${cemara(350, 590, 1.4, c.h3)}${bukit(610, 30, 2, c.h3)}${rumput(612, c.tn, 8)}` },
    pantai: { nama: 'Pantai Senja', malam: false, f: (c) => `${bulan(200, 400, 40, c.mt)}${awan(70, 170, 1, c.gl, .7)}${awan(310, 230, .9, c.gl, .7)}<rect y="440" width="400" height="280" fill="${c.h1}"/>${ombak(470, c.h2, .6)}${ombak(510, c.h2, .8)}${ombak(550, c.h3, .95)}<path d="M0 620Q200 580 400 625V720H0Z" fill="${c.tn}"/>${palem(340, 640, 1.6, c.tn, c.tn)}${palem(60, 660, 1.2, c.tn, c.tn)}` },
    kota: { nama: 'Kota Neon', malam: true, f: (c) => `${bintang(30, 9, c.tk, 260)}${bulan(310, 110, 18, c.mt, c.l1)}${gedung(0, 60, 190, c.h1, c.e, 1)}${gedung(55, 50, 260, c.h2, c.mt, 2)}${gedung(105, 70, 200, c.h1, c.e, 3)}${gedung(175, 55, 300, c.h2, c.mt, 4)}${gedung(230, 65, 230, c.h1, c.e, 5)}${gedung(295, 50, 280, c.h2, c.mt, 6)}${gedung(345, 60, 210, c.h1, c.e, 7)}<rect y="610" width="400" height="110" fill="${c.h3}"/><rect y="640" width="400" height="3" fill="${c.e}" opacity=".6"/>` },
    kastil: { nama: 'Istana Dongeng', malam: false, f: (c) => `${bulan(310, 120, 24, c.mt)}${bintang(18, 4, c.gl, 200)}${awan(80, 160, 1, c.gl)}${awan(320, 120, .8, c.gl)}${bukit(500, 60, 6, c.h1)}${kastil(200, 560, 1.25, c.h2, c.l2)}${bukit(570, 30, 10, c.h3)}${pohon(60, 590, 1.2, c.h3, c.h3)}${pohon(350, 596, 1.1, c.h3, c.h3)}${rumput(612, c.tn, 3)}` },
    hutan: { nama: 'Hutan Kunang-kunang', malam: true, f: (c) => `${bintang(24, 7, c.tk, 240)}${bulan(100, 120, 20, c.mt)}${bukit(470, 50, 2, c.h1)}${[20, 90, 160, 250, 330, 390].map((x, i) => cemara(x, 520 + (i % 3) * 14, 1.5 + (i % 2) * .5, c.h2)).join('')}${[50, 130, 210, 300, 370].map((x, i) => cemara(x, 600 + (i % 2) * 8, 1.7, c.h3)).join('')}${kunang(26, 11, c.mt, 300, 640)}` },
    angkasa: { nama: 'Angkasa Raya', malam: true, f: (c) => `${bintang(90, 5, c.tk, 640)}${bulan(300, 140, 34, c.mt, c.l1)}<ellipse cx="90" cy="250" rx="46" ry="46" fill="${c.a}" opacity=".85"/><ellipse cx="90" cy="250" rx="74" ry="14" fill="none" stroke="${c.e}" stroke-width="5" opacity=".85" transform="rotate(-18 90 250)"/>${bukit(600, 36, 3, c.h2)}${bukit(640, 24, 9, c.h3)}` },
    pagoda: { nama: 'Negeri Pagoda', malam: false, f: (c) => `${bulan(300, 130, 26, c.mt)}${awan(80, 180, 1, c.gl)}${gunungP(90, 520, 150, 190, c.h1)}${gunungP(320, 520, 140, 160, c.h1)}${pagoda(210, 560, 1.15, c.h2)}${sakura(60, 560, .9, c.e, c.h3, 1)}${bukit(590, 28, 5, c.h3)}${rumput(606, c.tn, 2)}` },
    sakura: { nama: 'Taman Sakura', malam: false, f: (c) => `${bulan(310, 120, 24, c.mt)}${awan(90, 140, 1, c.gl)}${awan(300, 190, .8, c.gl)}${bukit(480, 50, 7, c.h1)}${sakura(80, 540, 1.7, c.e, c.h3, 3)}${sakura(330, 550, 1.5, c.a, c.h3, 8)}${bukit(590, 28, 3, c.h2)}${Array.from({ length: 16 }, (_, i) => `<ellipse class="dn-ay" style="animation-delay:${(i * .6).toFixed(1)}s" cx="${(i * 53 + 20) % 400}" cy="${160 + (i * 97) % 380}" rx="4" ry="2.4" fill="${c.e}" opacity=".85"/>`).join('')}${bukit(620, 22, 14, c.h3)}` },
    gurun: { nama: 'Gurun Emas', malam: false, f: (c) => `${bulan(300, 170, 38, c.mt)}${piramida(110, 540, 110, 120, c.h2, c.h3)}${piramida(250, 550, 70, 80, c.h2, c.h3)}<path d="M0 560Q120 520 240 560T400 540V720H0Z" fill="${c.h1}"/><path d="M0 620Q140 580 260 620T400 600V720H0Z" fill="${c.h3}"/>${palem(60, 640, 1.2, c.tn, c.tn)}${palem(350, 630, 1, c.tn, c.tn)}` },
    salju: { nama: 'Negeri Salju', malam: true, f: (c) => `${bintang(40, 12, c.tk, 280)}${bulan(300, 120, 20, c.mt)}${bukit(480, 60, 4, c.h1)}${cemara(60, 540, 1.6, c.h2)}${cemara(340, 550, 1.8, c.h2)}${cemara(250, 560, 1.2, c.h2)}${bukit(580, 34, 6, c.gl)}${Array.from({ length: 34 }, (_, i) => `<circle class="dn-jt" style="animation-delay:${(i * .37).toFixed(1)}s" cx="${(i * 71 + 10) % 400}" cy="${(i * 53) % 560}" r="${1.2 + (i % 3) * .7}" fill="#fff" opacity=".85"/>`).join('')}<path d="M0 640Q200 600 400 640V720H0Z" fill="${c.gl}"/>` },
    lavender: { nama: 'Ladang Lavender', malam: false, f: (c) => `${awan(90, 140, 1, c.gl)}${awan(300, 170, .8, c.gl)}${bulan(320, 100, 22, c.mt)}${bukit(470, 60, 9, c.h1)}${bukit(520, 34, 2, c.h2)}${Array.from({ length: 6 }, (_, k) => `<path d="M0 ${560 + k * 26}Q200 ${535 + k * 26} 400 ${560 + k * 26}" stroke="${k % 2 ? c.a : c.h3}" stroke-width="${10 + k * 2}" fill="none" stroke-dasharray="3 3" opacity=".9"/>`).join('')}${pohon(330, 540, 1, c.h3, c.h3)}` }
  };
  const KUNCI = Object.keys(ADEGAN);
  /** Satu adegan penuh sebagai SVG. */
  function adeganIsi(kind, p, o = {}) {
    const A = ADEGAN[kind] || ADEGAN.taman, mm = A.malam || !!o.malam, c = warna(p, mm), id = 'dg' + (++uid);
    return { c, mm, A, svg: `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.l1}"/><stop offset=".62" stop-color="${c.l2}"/></linearGradient></defs><rect width="400" height="720" fill="url(#${id})"/>${!A.malam && o.malam ? `${bintang(44, 21, c.tk, 340)}${bulan(310, 120, 22, c.mt)}` : ''}${A.f(c)}` };
  }
  function adegan(kind, p, o = {}) {
    return `<svg class="dn-svg" viewBox="0 0 400 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${adeganIsi(kind, p, o).svg}</svg>`;
  }
  /** Potongan tanah kecil di tepi bawah tiap bagian. Warna pakai variabel bagian supaya cocok dengan latar apa pun. */
  function tanah(kind, n) {
    const r = rnd(n * 7 + 3); let d = 'M0 60', x = 0; for (let i = 0; i < 6; i++) { const nx = (i + 1) * 400 / 6; d += `Q${(x + nx) / 2} ${(10 + r() * 28).toFixed(0)} ${nx} ${(26 + r() * 20).toFixed(0)}`; x = nx; }
    const ikon = { joglo: joglo(330, 40, .38, 'currentColor', 'none'), pagoda: pagoda(340, 40, .22, 'currentColor'), kastil: kastil(340, 40, .34, 'currentColor', 'none'), lentera: lentera(330, 14, .55, 'currentColor', 'currentColor'), taman: pohon(340, 40, .8, 'currentColor', 'currentColor'), pantai: palem(340, 40, .6, 'currentColor', 'currentColor'), sakura: sakura(345, 40, .7, 'currentColor', 'currentColor', n), hutan: cemara(340, 40, .6, 'currentColor'), salju: cemara(340, 40, .6, 'currentColor'), gunung: gunungP(340, 40, 40, 36, 'currentColor') }[kind] || bunga(340, 30, 1.6, 'currentColor', 'currentColor');
    return `<svg class="dn-tanah" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true"><g style="color:var(--ak)" opacity=".4">${ikon}</g><path d="${d}V60H0Z" style="fill:var(--ak)" opacity=".2"/><path d="M0 60V46Q100 30 200 44T400 40V60Z" style="fill:var(--ak)" opacity=".34"/></svg>`;
  }

  // ---------- Karakter ----------
  const GAYA_W = { gaun: 'Gaun pengantin', kebaya: 'Kebaya dan jarik', hanbok: 'Busana lipit lebar', kimono: 'Kimono', putri: 'Gaun putri' };
  const GAYA_P = { jas: 'Jas', beskap: 'Beskap dan blangkon', hanbok: 'Jubah lebar', kimono: 'Kimono', raja: 'Jubah raja', ksatria: 'Kesatria' };
  const RAMBUT_W = { panjang: 'Panjang', sanggul: 'Sanggul', kepang: 'Kepang', pendek: 'Pendek', jilbab: 'Hijab' };
  const RAMBUT_P = { pendek: 'Pendek', rapi: 'Rapi', ikal: 'Ikal', peci: 'Peci', blangkon: 'Blangkon', topi: 'Topi tinggi' };
  const AKS = { '': 'Tanpa', mahkota: 'Mahkota', bunga: 'Bunga', tiara: 'Tiara', kacamata: 'Kacamata' };
  const KULIT = ['#FBD9BE', '#F1C09A', '#E0A47A', '#C98B5E', '#A56B45', '#7A4A2D'];
  const RAMBUTW = ['#2B1B14', '#4A2C1C', '#7A4A26', '#B5793A', '#D9B26A', '#8C8C96', '#B23A5A', '#3E5CA8'];
  const BAJU = ['#FFFFFF', '#F6E7D0', '#E86A8D', '#B23A3A', '#2E7D5B', '#2F5DA8', '#6B3FA0', '#222222', '#D9A441', '#E8803A'];
  const dk = (c, t = .22) => mix(c, '#000000', t);
  /** Satu tokoh. o = { jk:'w'|'p', kulit, rambut, gaya, baju, baju2, aks, buket, gaya_r, mirip }. Kotak gambar 100 x 210. */
  function tokoh(o) {
    const w = o.jk === 'w', k = o.kulit || '#F1C09A', r = o.rambut || '#2B1B14', gy = o.gaya || (w ? 'gaun' : 'jas'), b = o.baju || (w ? '#FFFFFF' : '#222222'), b2 = o.baju2 || (w ? '#E8C27A' : '#D9A441'), rm = o.rm || (w ? 'panjang' : 'rapi'), ln = dk(b, .2), kt = dk(k, .12);
    let bel = '', bad = '', dpn = '', kpl = '';
    // rambut belakang
    if (w) { if (rm === 'panjang') bel = `<path d="M26 44C20 80 22 112 30 124H70C78 112 80 80 74 44Z" fill="${r}"/>`; if (rm === 'sanggul') bel = `<circle cx="50" cy="16" r="11" fill="${r}"/>`; if (rm === 'kepang') bel = `<path d="M30 52C22 78 26 108 34 130" stroke="${r}" stroke-width="9" fill="none" stroke-linecap="round" stroke-dasharray="7 2"/>`; if (rm === 'jilbab') bel = `<path d="M24 40C18 80 22 116 30 136H70C78 116 82 80 76 40Z" fill="${b2}"/>`; }
    if (!w && gy === 'raja') bel = `<path d="M30 72L12 190H88L70 72Z" fill="${b2}" opacity=".95"/>`;
    // badan
    const lengan = (warna, y2 = 118) => `<path d="M33 76C26 90 25 106 27 ${y2}" stroke="${warna}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M67 76C74 90 75 106 73 ${y2}" stroke="${warna}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="27" cy="${y2 + 4}" r="5.2" fill="${k}"/><circle cx="73" cy="${y2 + 4}" r="5.2" fill="${k}"/>`;
    if (w) {
      if (gy === 'gaun' || gy === 'putri') { const L = gy === 'putri' ? 4 : 18; bad = `<path d="M${L} 206C${L + 6} 170 34 140 38 112H62C66 140 ${100 - L - 6} 170 ${100 - L} 206Z" fill="${b}"/><path d="M${L + 10} 200C${L + 14} 172 38 146 40 118M${100 - L - 10} 200C${100 - L - 14} 172 62 146 60 118" stroke="${ln}" stroke-width="1.2" fill="none" opacity=".5"/>${lengan(gy === 'putri' ? b : k)}${gy === 'putri' ? `<circle cx="33" cy="78" r="9" fill="${b}"/><circle cx="67" cy="78" r="9" fill="${b}"/>` : ''}<path d="M36 70Q50 82 64 70L62 112H38Z" fill="${b}"/><rect x="37" y="108" width="26" height="6" rx="3" fill="${b2}"/><path d="M38 70Q50 90 62 70" fill="none" stroke="${ln}" stroke-width="1.2" opacity=".5"/>`; }
      else if (gy === 'kebaya') bad = `<path d="M36 112H64L68 206H32Z" fill="${b2}"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${33 + i * 0} ${124 + i * 18}H${67}" stroke="${dk(b2, .3)}" stroke-width="2" opacity=".6"/>`).join('')}${lengan(b)}<path d="M34 70Q50 80 66 70L68 128Q50 134 32 128Z" fill="${b}"/><path d="M50 74V128" stroke="${ln}" stroke-width="1.4" opacity=".6"/><circle cx="50" cy="96" r="2" fill="${b2}"/>`;
      else if (gy === 'hanbok') bad = `<path d="M10 206C14 170 34 140 38 98H62C66 140 86 170 90 206Z" fill="${b2}"/><path d="M34 70Q50 82 66 70L66 98H34Z" fill="${b}"/>${lengan(b, 112)}<path d="M50 74L42 96" stroke="${b2}" stroke-width="3"/><path d="M50 74L58 96" stroke="${b2}" stroke-width="3"/><path d="M42 96Q50 106 56 94L54 112Q46 108 44 112Z" fill="${dk(b2, .2)}"/>`;
      else bad = `<path d="M30 70H70L72 206H28Z" fill="${b}"/><path d="M22 76Q8 120 14 150L30 150L32 82Z" fill="${b}"/><path d="M78 76Q92 120 86 150L70 150L68 82Z" fill="${b}"/><circle cx="18" cy="154" r="5" fill="${k}"/><circle cx="82" cy="154" r="5" fill="${k}"/><rect x="28" y="100" width="44" height="20" fill="${b2}"/><path d="M50 74L42 96M50 74L58 96" stroke="${ln}" stroke-width="2"/>`;
    } else {
      const celana = `<path d="M33 130H67L69 206H52V160H48V206H31Z" fill="${dk(b, .1)}"/><rect x="29" y="202" width="22" height="7" rx="3" fill="#1A1412"/><rect x="49" y="202" width="22" height="7" rx="3" fill="#1A1412"/>`;
      if (gy === 'jas') bad = `${celana}${lengan(b)}<path d="M31 72H69L72 140H28Z" fill="${b}"/><path d="M42 72L50 104L58 72Z" fill="#FFFFFF"/><path d="M50 78L46 86L50 118L54 86Z" fill="${b2}"/><path d="M34 74L50 112L44 74Z M66 74L50 112L56 74Z" fill="${dk(b, .12)}"/><circle cx="50" cy="124" r="1.8" fill="${b2}"/>`;
      else if (gy === 'beskap') bad = `<path d="M30 122H70L74 206H26Z" fill="${b2}"/>${[0, 1, 2, 3].map((i) => `<path d="M${27 + i * 0} ${140 + i * 17}H${73}" stroke="${dk(b2, .3)}" stroke-width="2" opacity=".5"/>`).join('')}${lengan(b)}<path d="M31 72H69L72 130H28Z" fill="${b}"/><rect x="42" y="68" width="16" height="8" rx="3" fill="${dk(b, .1)}"/>${[84, 96, 108, 120].map((y) => `<circle cx="50" cy="${y}" r="1.7" fill="${b2}"/>`).join('')}<path d="M50 76V130" stroke="${ln}" stroke-width="1.2" opacity=".6"/>`;
      else if (gy === 'hanbok') bad = `<path d="M26 72H74L82 196H18Z" fill="${b}"/>${lengan(b, 124)}<path d="M50 74L36 112" stroke="${b2}" stroke-width="4"/><path d="M50 74L64 112" stroke="${b2}" stroke-width="4"/><rect x="26" y="108" width="48" height="6" fill="${b2}"/><rect x="28" y="194" width="20" height="8" rx="3" fill="#1A1412"/><rect x="52" y="194" width="20" height="8" rx="3" fill="#1A1412"/>`;
      else if (gy === 'kimono') bad = `<path d="M32 70H68L78 206H22Z" fill="${dk(b, .1)}"/><path d="M22 74Q4 118 10 152L28 152L32 80Z" fill="${b}"/><path d="M78 74Q96 118 90 152L72 152L68 80Z" fill="${b}"/><circle cx="16" cy="156" r="5" fill="${k}"/><circle cx="84" cy="156" r="5" fill="${k}"/><path d="M32 72H68V134H32Z" fill="${b}"/><path d="M50 74L40 104M50 74L60 104" stroke="${ln}" stroke-width="2"/><rect x="30" y="112" width="40" height="12" fill="${b2}"/>`;
      else if (gy === 'raja') bad = `${celana}${lengan(b)}<path d="M29 72H71L76 190H24Z" fill="${b}"/><path d="M40 72L50 130L60 72Z" fill="#FFFFFF" opacity=".92"/><rect x="29" y="112" width="42" height="6" fill="${b2}"/><path d="M29 72L40 92L29 100M71 72L60 92L71 100" fill="${b2}"/>`;
      else bad = `${celana}${lengan(dk(b, .1))}<path d="M30 72H70L72 134H28Z" fill="${b}"/><path d="M22 70Q34 66 40 76L34 90Q24 86 22 70ZM78 70Q66 66 60 76L66 90Q76 86 78 70Z" fill="${b2}"/><path d="M50 74V134" stroke="${ln}" stroke-width="1.3" opacity=".7"/><rect x="30" y="118" width="40" height="7" fill="${b2}"/><path d="M36 86H64" stroke="${ln}" stroke-width="1" opacity=".5"/>`;
    }
    // leher dan kepala
    const kepala = `<rect x="43" y="62" width="14" height="14" rx="5" fill="${kt}"/><ellipse cx="50" cy="46" rx="21" ry="22" fill="${k}"/><ellipse cx="29" cy="48" rx="3.4" ry="5" fill="${k}"/><ellipse cx="71" cy="48" rx="3.4" ry="5" fill="${k}"/>`;
    const muka = `<g class="dn-mt"><ellipse cx="41" cy="49" rx="2.6" ry="3.6" fill="#2A1A14"/><ellipse cx="59" cy="49" rx="2.6" ry="3.6" fill="#2A1A14"/><circle cx="42" cy="47.6" r=".9" fill="#fff"/><circle cx="60" cy="47.6" r=".9" fill="#fff"/></g><ellipse cx="35" cy="56" rx="4" ry="2.4" fill="#F28A94" opacity=".55"/><ellipse cx="65" cy="56" rx="4" ry="2.4" fill="#F28A94" opacity=".55"/><path d="M45 58Q50 63 55 58" stroke="#8B3A3A" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M37 42Q41 40 45 42M55 42Q59 40 63 42" stroke="${dk(r, .1)}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    // rambut depan dan penutup kepala
    if (w) { if (rm === 'jilbab') kpl = `<path d="M26 46C24 22 40 18 50 18C62 18 76 24 74 46C70 40 62 34 50 34C38 34 30 40 26 46Z" fill="${b2}"/><path d="M26 46C24 62 28 72 36 78M74 46C76 62 72 72 64 78" stroke="${b2}" stroke-width="7" fill="none"/>`; else kpl = `<path d="M28 46C26 24 38 16 50 16C62 16 74 24 72 46C68 36 60 30 50 28C42 30 32 36 28 46Z" fill="${r}"/>${rm === 'pendek' ? `<path d="M27 44C25 62 31 66 36 62L34 46Z M73 44C75 62 69 66 64 62L66 46Z" fill="${r}"/>` : ''}`; }
    else { const peci = rm === 'peci'; kpl = `<path d="M28 44C26 24 38 16 50 16C62 16 74 24 72 44C68 34 62 30 50 30C40 30 32 34 28 44Z" fill="${r}"/>`; if (rm === 'ikal') kpl += `<g fill="${r}"><circle cx="34" cy="26" r="7"/><circle cx="46" cy="20" r="8"/><circle cx="58" cy="21" r="8"/><circle cx="68" cy="29" r="6"/></g>`; if (peci) kpl += `<path d="M28 34C28 20 72 20 72 34V32H28Z" fill="#161412"/><rect x="28" y="28" width="44" height="8" rx="3" fill="#161412"/>`; if (rm === 'blangkon') kpl += `<path d="M27 38C26 20 74 20 73 38C70 32 30 32 27 38Z" fill="#5B3A22"/><path d="M30 34Q50 28 70 34" stroke="${b2}" stroke-width="2" fill="none"/><path d="M70 34Q80 40 76 48" fill="#5B3A22"/>`; if (rm === 'topi') kpl += `<ellipse cx="50" cy="30" rx="30" ry="6" fill="#161412" opacity=".9"/><rect x="36" y="2" width="28" height="28" rx="5" fill="#161412" opacity=".92"/>`; }
    // aksesori
    const A = o.aks;
    if (A === 'mahkota') dpn += `<path d="M32 22L36 8L44 18L50 4L56 18L64 8L68 22Z" fill="${b2}" stroke="${dk(b2, .3)}" stroke-width="1"/><circle cx="50" cy="7" r="2.4" fill="#E86A8D"/>`;
    if (A === 'tiara') dpn += `<path d="M34 24Q50 8 66 24" stroke="${b2}" stroke-width="3" fill="none"/><circle cx="50" cy="13" r="3" fill="#8EC9F0"/>`;
    if (A === 'bunga') dpn += `<g transform="translate(66 22)"><g fill="${b2}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4" ry="6.5" transform="rotate(${a})"/>`).join('')}</g><circle r="3" fill="#FFE08A"/></g><g transform="translate(36 20) scale(.7)"><g fill="${b}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4" ry="6.5" transform="rotate(${a})"/>`).join('')}</g><circle r="3" fill="#FFE08A"/></g>`;
    if (A === 'kacamata') dpn += `<g fill="none" stroke="#2A2A33" stroke-width="1.6"><circle cx="41" cy="49" r="6.5"/><circle cx="59" cy="49" r="6.5"/><path d="M47.500 49H52.500"/></g>`;
    if (gy === 'raja' && !w || gy === 'putri') dpn += `<path d="M34 20L38 6L45 15L50 2L55 15L62 6L66 20Z" fill="${b2}" stroke="${dk(b2, .3)}" stroke-width="1"/>`;
    if (gy === 'ksatria' && !w) dpn += `<path d="M22 72Q22 62 36 66L34 80Z M78 72Q78 62 64 66L66 80Z" fill="#B9BEC7"/>`;
    const buket = o.buket ? `<g transform="translate(40 108)"><path d="M10 20L2 40M10 20L18 40" stroke="#4E8F4E" stroke-width="2.4"/>${[[4, 8, '#E86A8D'], [14, 8, '#FFFFFF'], [9, 2, '#F6B8C8'], [-1, 14, '#F6B8C8'], [19, 14, '#E86A8D']].map(([x, y, f]) => `<circle cx="${x + 2}" cy="${y + 8}" r="6" fill="${f}"/>`).join('')}</g>` : '';
    return `<g stroke="rgba(0,0,0,.16)" stroke-width=".8" stroke-linejoin="round">${bel}${bad}${kepala}${kpl}${muka}${dpn}${buket}</g>`;
  }
  const svgT = (o, kls = '') => `<svg class="dn-tk ${kls}" viewBox="0 0 100 210" aria-hidden="true">${tokoh(o)}</svg>`;

  // ---------- Properti (stiker yang bisa diletakkan di sampul) ----------
  const PROP = {
    lampion: ['Lampion', (c) => `<path d="M30 4V12" stroke="${c.a}" stroke-width="2"/><rect x="22" y="10" width="16" height="4" rx="2" fill="${c.e}"/><ellipse cx="30" cy="30" rx="16" ry="17" fill="${c.a}"/><path d="M30 13V47M20 16Q15 30 20 44M40 16Q45 30 40 44" stroke="${c.e}" stroke-width="1.4" fill="none" opacity=".7"/><rect x="24" y="46" width="12" height="4" rx="2" fill="${c.e}"/><path d="M30 50V58" stroke="${c.e}" stroke-width="2"/>`],
    balon: ['Balon', (c) => `<path d="M30 50C30 54 28 56 30 58" stroke="${c.g}" stroke-width="1.5" fill="none"/><path d="M30 8C44 8 50 20 46 32C43 40 36 44 30 46C24 44 17 40 14 32C10 20 16 8 30 8Z" fill="${c.a}"/><path d="M26 46H34L32 50H28Z" fill="${c.a}"/><ellipse cx="23" cy="20" rx="4" ry="7" fill="#fff" opacity=".35" transform="rotate(20 23 20)"/>`],
    merpati: ['Merpati', (c) => `<path d="M8 34C16 26 24 28 30 32C34 24 42 18 52 18C46 24 44 30 46 36C38 40 28 42 20 40C16 40 10 38 8 34Z" fill="#fff" stroke="${c.g}" stroke-width="1.4" stroke-linejoin="round"/><path d="M30 32C32 22 38 14 46 10C44 18 42 26 42 32Z" fill="#F1EEF4" stroke="${c.g}" stroke-width="1.2"/><circle cx="15" cy="32" r="1.3" fill="${c.g}"/><path d="M8 34L4 36L8 37" fill="${c.e}"/>`],
    bunga: ['Bunga', (c) => `<path d="M30 30V56" stroke="#4E8F4E" stroke-width="3"/><path d="M30 46Q40 40 44 44Q38 50 30 48" fill="#5FA05F"/><g fill="${c.a}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="30" cy="16" rx="7" ry="11" transform="rotate(${a} 30 28)"/>`).join('')}</g><circle cx="30" cy="28" r="6" fill="${c.e}"/>`],
    bintang: ['Bintang', (c) => `<path d="M30 6L36 22L53 23L40 34L45 51L30 41L15 51L20 34L7 23L24 22Z" fill="${c.e}" stroke="${dk(c.e, .25)}" stroke-width="1.5" stroke-linejoin="round"/>`],
    hati: ['Hati', (c) => `<path d="M30 52C8 36 6 18 18 12C25 9 30 14 30 18C30 14 35 9 42 12C54 18 52 36 30 52Z" fill="${c.a}" stroke="${dk(c.a, .25)}" stroke-width="1.5"/><ellipse cx="20" cy="20" rx="4" ry="3" fill="#fff" opacity=".4"/>`],
    pohon: ['Pohon', (c) => `<rect x="27" y="34" width="6" height="22" rx="2" fill="${dk(c.h3, .1)}"/><circle cx="30" cy="22" r="16" fill="${c.h2}"/><circle cx="19" cy="31" r="11" fill="${c.h2}"/><circle cx="41" cy="31" r="11" fill="${c.h2}"/><circle cx="30" cy="20" r="3" fill="${c.a}"/><circle cx="22" cy="30" r="2.4" fill="${c.e}"/><circle cx="38" cy="28" r="2.4" fill="${c.a}"/>`],
    awan: ['Awan', (c) => `<g fill="#fff" opacity=".95"><ellipse cx="30" cy="38" rx="24" ry="10"/><ellipse cx="20" cy="30" rx="12" ry="10"/><ellipse cx="36" cy="26" rx="14" ry="12"/></g>`],
    kupu: ['Kupu-kupu', (c) => `<g class="dn-kp"><path d="M30 30C22 10 6 10 8 26C10 34 22 36 30 32Z" fill="${c.a}"/><path d="M30 30C38 10 54 10 52 26C50 34 38 36 30 32Z" fill="${c.a}"/><path d="M30 32C24 44 14 50 14 42C14 36 22 34 30 32Z" fill="${c.e}"/><path d="M30 32C36 44 46 50 46 42C46 36 38 34 30 32Z" fill="${c.e}"/></g><rect x="28.500" y="20" width="3" height="26" rx="1.500" fill="${c.g}"/><path d="M29 20Q24 12 21 12M31 20Q36 12 39 12" stroke="${c.g}" stroke-width="1.2" fill="none"/>`],
    cincin: ['Cincin', (c) => `<circle cx="22" cy="38" r="14" fill="none" stroke="${c.e}" stroke-width="5"/><circle cx="38" cy="34" r="14" fill="none" stroke="${c.e}" stroke-width="5" opacity=".9"/><path d="M30 8L35 14L30 20L25 14Z" fill="#9AD6F2" stroke="#fff" stroke-width="1"/>`],
    kucing: ['Kucing', (c) => `<path d="M14 30L16 12L26 20H34L44 12L46 30C50 36 46 52 30 52C14 52 10 36 14 30Z" fill="${c.b}" stroke="${c.g}" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="23" cy="34" rx="2" ry="3" fill="${c.g}"/><ellipse cx="37" cy="34" rx="2" ry="3" fill="${c.g}"/><path d="M28 40L30 42L32 40" stroke="${c.g}" stroke-width="1.6" fill="none"/><path d="M12 38L2 36M12 42L2 44M48 38L58 36M48 42L58 44" stroke="${c.g}" stroke-width="1"/>`],
    lilin: ['Lilin', (c) => `<path class="dn-ay" d="M30 4C36 12 38 16 30 22C22 16 24 12 30 4Z" fill="${c.e}"/><rect x="22" y="22" width="16" height="30" rx="3" fill="${c.b}" stroke="${c.g}" stroke-width="1.4"/><path d="M22 32Q26 36 30 32T38 32" fill="${c.a}" opacity=".6"/>`]
  };
  const dunPROP = (k, p) => { const c = warna(p, false); c.g = p.contoh[0]; return `<svg viewBox="0 0 60 60" aria-hidden="true">${(PROP[k] || PROP.bintang)[1](c)}</svg>`; };

  // ---------- Bawaan dan ambil ----------
  const dasarD = (T) => JSON.parse(JSON.stringify(T.dunia || {}));
  /** Data dunia sebuah undangan, dilengkapi dari tema. */
  function data(doc) {
    const T = G.TEMA[doc.tema]; if (!T || !T.dunia) return null; const d = doc.dunia = doc.dunia || {}, b = T.dunia;
    d.adegan = d.adegan || b.adegan; d.a = Object.assign({ jk: 'w' }, b.a, d.a); d.b = Object.assign({ jk: 'p' }, b.b, d.b); d.pos = Object.assign({ x: 0, y: 0, s: 1, j: 0 }, b.pos, d.pos); if (d.malam == null) d.malam = !!b.malam; d.prop = d.prop || JSON.parse(JSON.stringify(b.prop || [])); if (d.hud == null) d.hud = true; if (d.peta == null) d.peta = true; if (d.bintang == null) d.bintang = true; d.misi = d.misi || {}; return d;
  }
  const MISI = { sampul: 'Gerbang Dunia', pembuka: 'Awal Perjalanan', ayat: 'Doa Restu', mempelai: 'Dua Tokoh Utama', mundur: 'Menuju Hari H', acara: 'Medan Acara', galeri: 'Galeri Kenangan', cerita: 'Kisah Petualangan', video: 'Layar Dunia', siaran: 'Siaran Langsung', busana: 'Lemari Busana', keluarga: 'Keluarga Besar', suara: 'Pesan Rahasia', amplop: 'Peti Harta', rsvp: 'Konfirmasi Pasukan', penutup: 'Garis Finis', bebas: 'Papan Info' };
  const malamD = (doc) => { const d = data(doc); return !!(d && ((ADEGAN[d.adegan] || {}).malam || d.malam)); };
  const aktifB = (doc) => doc.bagian.filter((b) => b.aktif !== false && b.jenis !== 'sampul');
  const nmMisi = (doc, d, b) => d.misi[b.jenis] != null && d.misi[b.jenis] !== '' ? d.misi[b.jenis] : MISI[b.jenis] || 'Level';
  const palet = (doc) => { const T = G.TEMA[doc.tema]; return T.palet[doc.warna] || T.palet[0]; };

  /** Sampul: adegan penuh + tokoh + properti. */
  function sampul(doc, o) {
    const d = data(doc), p = palet(doc), pos = d.pos, edit = o && o.edit;
    const ps = d.prop.map((x, i) => `<div class="dn-prop${edit ? ' ed' : ''}" data-i="${i}" style="left:${x.x}%;top:${x.y}%;--s:${x.s || 1}">${dunPROP(x.k, p)}</div>`).join('');
    return `<div class="dn-sampul" data-adegan="${es(d.adegan)}">${adegan(d.adegan, p, { malam: d.malam })}${ps}<div class="dn-tokoh" style="--tx:${pos.x}%;--ty:${pos.y}px;--ts:${pos.s};--tj:${pos.j}px"><div class="dn-a">${svgT(Object.assign({}, d.a, { buket: d.a.buket !== false }), 'k1')}</div><div class="dn-b">${svgT(Object.assign({}, d.b), 'k2')}</div></div></div>`;
  }
  /** Tambahan untuk tiap bagian: lencana level dan potongan tanah. */
  function hiasB(doc, b, n, o) {
    const d = data(doc); if (!d) return '';
    if (b.jenis === 'sampul') return sampul(doc, o);
    const idx = aktifB(doc).indexOf(b) + 1, tot = aktifB(doc).length;
    return `<div class="dn-lencana" aria-hidden="true"><b>LV ${idx}</b><span>${es(nmMisi(doc, d, b))}</span><small>${idx}/${tot}</small></div>${tanah(d.adegan, idx)}`;
  }

  // ---------- Peta dunia ----------
  const IKM = { sampul: 'mail-open', pembuka: 'house', ayat: 'quote', mempelai: 'heart', mundur: 'hourglass', acara: 'calendar-days', galeri: 'images', cerita: 'book-heart', video: 'clapperboard', siaran: 'radio', busana: 'shirt', keluarga: 'users', suara: 'mic', amplop: 'gift', rsvp: 'message-circle-heart', penutup: 'heart-handshake', bebas: 'text' };
  function petaHtml(doc, aktif, dikunjungi) {
    const d = data(doc), p = palet(doc), L = aktifB(doc), n = L.length, ik = G.Und.ik, pts = L.map((b, i) => { const t = n > 1 ? i / (n - 1) : .5; return [50 + 26 * Math.sin(i * 1.25 + .4), 91 - t * 82]; });
    let dd = ''; pts.forEach((q, i) => { dd += i ? `L${q[0].toFixed(1)} ${q[1].toFixed(1)}` : `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`; });
    const sm = pts.map((q, i) => { if (!i) return `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`; const a = pts[i - 1], mx = (a[0] + q[0]) / 2, my = (a[1] + q[1]) / 2; return `Q${a[0].toFixed(1)} ${my.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}T${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }).join('');
    const cur = Math.max(0, L.findIndex((b) => b.id === aktif));
    return `<div class="dn-peta" role="dialog" aria-modal="true" aria-label="Peta dunia"><div class="dn-pbg">${adegan(d.adegan, p, { malam: d.malam })}</div><div class="dn-pkaca"></div><button type="button" class="dn-tutupp" data-u="petaTutup" aria-label="Tutup peta">${ik('x', 24)}</button><h3 class="dn-pjd">PETA DUNIA</h3><svg class="dn-pjl" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${sm}" fill="none" stroke="rgba(255,255,255,.9)" stroke-width="2.4" stroke-dasharray="3 2.4" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${L.map((b, i) => `<button type="button" class="dn-nd ${pts[i][0] < 50 ? 'ki' : 'ka'}${i === cur ? ' skr' : ''}${dikunjungi.has(b.id) ? ' sdh' : ''}" data-u="petaKe" data-v="${es(b.id)}" style="left:${pts[i][0].toFixed(1)}%;top:${pts[i][1].toFixed(1)}%"><i>${ik(IKM[b.jenis] || 'star', 20)}</i><span>${i + 1}. ${es(nmMisi(doc, d, b))}</span></button>`).join('')}<div class="dn-pdua" style="left:${pts[cur] ? pts[cur][0].toFixed(1) : 50}%;top:${pts[cur] ? (pts[cur][1] - 7).toFixed(1) : 80}%">${svgT(d.a, 'k1')}${svgT(d.b, 'k2')}</div></div>`;
  }

  /** Dijalankan di layar tamu: HUD, bintang, dan peta. Mengembalikan fungsi pembersih. */
  function pasang(u, gul, doc, pesan, o) {
    if (o && o.statis) return () => {}; const d = data(doc); if (!d) return () => {}; const ik = G.Und.ik, bs = [...gul.querySelectorAll('.bg')], L = aktifB(doc), dikunjungi = new Set(), lepas = []; let aktif = L[0] ? L[0].id : '', bintangN = 0;
    u.classList.add('dn-u'); if (u.querySelector('.tutup')) u.classList.add('dn-tutup');
    if (d.hud !== false) {
      const h = document.createElement('div'); h.className = 'dn-hud'; h.innerHTML = `<span class="dn-lv" aria-live="polite">LV 1</span><span class="dn-xp" role="progressbar" aria-label="Kemajuan membaca" aria-valuemin="0" aria-valuemax="100"><i></i></span>${d.bintang !== false ? `<span class="dn-bt" aria-label="Bintang terkumpul">${ik('star', 16)}<b>0</b>/${L.length}</span>` : ''}${d.peta !== false ? `<button type="button" class="dn-pb" data-u="peta" aria-label="Buka peta dunia">${ik('map', 20)}</button>` : ''}`; u.append(h);
    }
    const lv = u.querySelector('.dn-lv'), xp = u.querySelector('.dn-xp i'), xpb = u.querySelector('.dn-xp'), bt = u.querySelector('.dn-bt b');
    const gulir = () => { const m = gul.scrollHeight - gul.clientHeight, t = m > 0 ? Math.min(1, gul.scrollTop / m) : 0; if (xp) { xp.style.width = (t * 100).toFixed(1) + '%'; xpb.setAttribute('aria-valuenow', Math.round(t * 100)); } };
    gul.addEventListener('scroll', gulir, { passive: true }); gulir(); lepas.push(() => gul.removeEventListener('scroll', gulir));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((E) => E.forEach((e) => { if (!e.isIntersecting) return; const id = e.target.dataset.b, i = L.findIndex((b) => b.id === id); if (i < 0) return; aktif = id; if (lv) lv.textContent = 'LV ' + (i + 1); if (!dikunjungi.has(id)) { dikunjungi.add(id); bintangN++; if (bt) { bt.textContent = bintangN; bt.parentNode.classList.remove('pop'); void bt.offsetWidth; bt.parentNode.classList.add('pop'); } if (bintangN === L.length && d.bintang !== false && !o.statis) pesan('Semua bintang terkumpul! Terima kasih sudah menjelajah.'); } }), { root: gul, threshold: .35 });
      bs.forEach((s) => io.observe(s)); lepas.push(() => io.disconnect());
    }
    const klik = (e) => {
      const b = e.target.closest('[data-u]'); if (!b) return; const v = b.dataset.u;
      if (v === 'peta') { if (u.querySelector('.dn-peta')) return; u.insertAdjacentHTML('beforeend', petaHtml(doc, aktif, dikunjungi)); const t = u.querySelector('.dn-tutupp'); if (t) t.focus(); gul.inert = true; }
      else if (v === 'petaTutup') { const p = u.querySelector('.dn-peta'); if (p) p.remove(); gul.inert = false; }
      else if (v === 'petaKe') { const p = u.querySelector('.dn-peta'); if (p) p.remove(); gul.inert = false; const s = gul.querySelector(`[data-b="${CSS.escape(b.dataset.v)}"]`); if (s) gul.scrollTo({ top: s.offsetTop, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    };
    u.addEventListener('click', klik); lepas.push(() => u.removeEventListener('click', klik));
    return () => lepas.forEach((f) => f());
  }

  G.Dunia = { ADEGAN, KUNCI, PROP, GAYA_W, GAYA_P, RAMBUT_W, RAMBUT_P, AKS, KULIT, RAMBUTW, BAJU, MISI, adegan, adeganIsi, tokoh, svgT, warna, data, hiasB, malamD, pasang, petaHtml, dunPROP, palet, aktifB, nmMisi, mix, H: { bukit, bintang, awan, bulan, pohon, cemara, palem, lentera, bunga, rumput, kunang, sakura, rnd } };
})(window);

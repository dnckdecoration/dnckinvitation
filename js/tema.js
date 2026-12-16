/**
 * DNCK INVITATION: mesin tema undangan.
 * Semua sampul digambar sebagai SVG dari data klien, jadi ringan dan langsung berubah saat diketik.
 * Tema = tata letak + gaya + motif + 4 pilihan warna (sheet TEMA).
 */
(function (G) {
  'use strict';

  // ---------- Warna ----------
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const heks = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
  const campur = (a, b, t) => { const x = rgb(a), y = rgb(b); return heks(x.map((v, i) => v + (y[i] - v) * t)); };
  const terang = (h) => { const v = rgb(h).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const kontras = (a, b) => { const x = terang(a), y = terang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /** Menggeser warna ke arah gelap atau terang sampai kontrasnya cukup. */
  const sampai = (w, latar, min) => { const ke = terang(latar) > 0.35 ? '#000000' : '#FFFFFF'; let h = w; for (let i = 0; i < 20 && kontras(h, latar) < min; i++) h = campur(h, ke, 0.08); return h; };

  // ---------- Alat gambar ----------
  const n = (v) => { const s = (Math.round(v * 10) / 10).toString(); return s === '-0' ? '0' : s; };
  const es = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const F = { c: "'Cormorant Garamond', Georgia, serif", b: "'Baloo 2', 'Trebuchet MS', sans-serif", n: "Nunito, 'Segoe UI', sans-serif" };
  let _kanvas = null;
  function ukur(teks, uk, f, w, ls) {
    try {
      if (!_kanvas) _kanvas = document.createElement('canvas').getContext('2d');
      _kanvas.font = `${w || 600} 100px ${F[f || 'c']}`;
      return _kanvas.measureText(teks).width * uk / 100 + (ls || 0) * teks.length;
    } catch (e) { return teks.length * uk * 0.5; }
  }
  const muat = (teks, uk, maks, f, w, ls) => { const l = ukur(teks, uk, f, w, ls); return l > maks ? uk * maks / l : uk; };
  const tx = (x, y, uk, s, c, o = {}) => `<text x="${n(x)}" y="${n(y)}" font-family="${F[o.f || 'c']}" font-size="${n(o.maks ? muat(String(s), uk, o.maks, o.f, o.w, o.ls) : uk)}" font-weight="${o.w || 600}"${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.it ? ' font-style="italic"' : ''} text-anchor="${o.an || 'middle'}" fill="${c}"${o.op ? ` fill-opacity="${o.op}"` : ''}>${es(s)}</text>`;
  const gr = (t, s) => `<g transform="${t}">${s}</g>`;
  const ulang = (j, fn) => Array.from({ length: j }, (_, i) => fn(i)).join('');
  const daun = (x, y, l, a, c, w = 0.32) => `<path transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})" d="M0 0C${n(l * .25)} ${n(-l * w)} ${n(l * .75)} ${n(-l * w)} ${n(l)} 0C${n(l * .75)} ${n(l * w)} ${n(l * .25)} ${n(l * w)} 0 0Z" fill="${c}"/>`;
  const mawar = (x, y, r, p, rot = 0) => gr(`translate(${n(x)} ${n(y)}) rotate(${rot})`,
    ulang(5, (i) => { const a = i * 72 * Math.PI / 180; return `<circle cx="${n(Math.cos(a) * r * .5)}" cy="${n(Math.sin(a) * r * .5)}" r="${n(r * .56)}" fill="${p[0]}"/>`; }) +
    ulang(5, (i) => { const a = (i * 72 + 36) * Math.PI / 180; return `<circle cx="${n(Math.cos(a) * r * .3)}" cy="${n(Math.sin(a) * r * .3)}" r="${n(r * .4)}" fill="${p[1]}"/>`; }) +
    `<circle r="${n(r * .34)}" fill="${p[2]}"/><path d="M${n(-r * .16)} ${n(r * .04)}a${n(r * .16)} ${n(r * .16)} 0 1 1 ${n(r * .2)} ${n(r * .14)}M${n(-r * .3)} ${n(-r * .08)}a${n(r * .32)} ${n(r * .32)} 0 0 1 ${n(r * .5)} ${n(-r * .16)}" stroke="${p[0]}" stroke-width="${n(r * .07)}" fill="none" stroke-linecap="round"/>`);
  const dahlia = (x, y, r, p, j = 12) => gr(`translate(${n(x)} ${n(y)})`, [[1, p[0], 0], [.72, p[1], 180 / j], [.46, p[0], 0]].map(([m, c, o]) => ulang(j, (i) => `<ellipse cx="${n(r * m * .58)}" rx="${n(r * m * .42)}" ry="${n(r * m * .17)}" fill="${c}" transform="rotate(${n(i * 360 / j + o)})"/>`)).join('') + `<circle r="${n(r * .16)}" fill="${p[2]}"/>`);
  const melati = (x, y, r, rot = 0, c = '#FFFFFF', m = '#F2C84B') => gr(`translate(${n(x)} ${n(y)}) rotate(${rot})`, ulang(5, (i) => `<ellipse cx="${n(r * .56)}" rx="${n(r * .46)}" ry="${n(r * .27)}" fill="${c}" transform="rotate(${i * 72})"/>`) + `<circle r="${n(r * .18)}" fill="${m}"/>`);
  const peony = (x, y, r, p, rot = 0) => gr(`translate(${n(x)} ${n(y)}) rotate(${rot})`, [[9, .62, .42, p[0]], [8, .4, .36, p[1]], [6, .2, .28, p[0]], [4, .08, .18, p[2]]].map(([j, d, u, c], k) => ulang(j, (i) => { const a = (i * 360 / j + k * 17) * Math.PI / 180; return `<circle cx="${n(Math.cos(a) * r * d)}" cy="${n(Math.sin(a) * r * d)}" r="${n(r * u)}" fill="${c}"/>`; })).join(''));
  const anyelir = (x, y, r, p, rot = 0) => gr(`translate(${n(x)} ${n(y)}) rotate(${rot})`, [1, .74, .48].map((m, k) => { let d = ''; const j = 18 - k * 4; for (let i = 0; i <= j * 2; i++) { const a = i * Math.PI / j, q = r * m * (i % 2 ? .86 : 1.04); d += (i ? 'L' : 'M') + n(Math.cos(a) * q) + ' ' + n(Math.sin(a) * q); } return `<path d="${d}Z" fill="${p[k % 3]}"/>`; }).join('') + `<path d="M${n(-r * .2)} 0q${n(r * .2)} ${n(-r * .3)} ${n(r * .4)} 0" stroke="${p[1]}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
  const lavender = (x, y, t, rot, p, g) => gr(`translate(${n(x)} ${n(y)}) rotate(${rot})`, `<path d="M0 0V${-t}" stroke="${g}" stroke-width="1.6"/>` + daun(0, -t * .16, t * .24, -50, g, .16) + daun(0, -t * .1, t * .22, -130, g, .16) + ulang(8, (i) => { const y2 = -t * .42 - i * t * .074, l = 4.6 - i * .3; return `<ellipse cx="${n(-l * .8)}" cy="${n(y2)}" rx="${n(l)}" ry="${n(l * .72)}" fill="${p[i % 2]}"/><ellipse cx="${n(l * .8)}" cy="${n(y2 - 2)}" rx="${n(l)}" ry="${n(l * .72)}" fill="${p[(i + 1) % 2]}"/>`; }) + `<circle cy="${n(-t * 1.02)}" r="2.4" fill="${p[0]}"/>`);
  const bintang = (x, y, r, c, p = 4, k = .32, rot = 0) => { let d = ''; for (let i = 0; i < p * 2; i++) { const a = Math.PI * i / p - Math.PI / 2 + rot, q = i % 2 ? r * k : r; d += `${n(x + Math.cos(a) * q)},${n(y + Math.sin(a) * q)} `; } return `<polygon points="${d.trim()}" fill="${c}"/>`; };
  const balon = (x, y, r, c, l = 64) => `<path d="M${n(x)} ${n(y + r * 1.2)}q${n(r * .4)} ${n(l * .4)} 0 ${n(l)}" stroke="#3D2B3D" stroke-opacity=".35" stroke-width="1.2" fill="none"/><ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r)}" ry="${n(r * 1.18)}" fill="${c}"/><path d="M${n(x - 4)} ${n(y + r * 1.28)}l4 -6l4 6z" fill="${c}"/><ellipse cx="${n(x - r * .35)}" cy="${n(y - r * .45)}" rx="${n(r * .16)}" ry="${n(r * .28)}" fill="#fff" fill-opacity=".55" transform="rotate(24 ${n(x - r * .35)} ${n(y - r * .45)})"/>`;
  const hati = (x, y, s, c) => `<path transform="translate(${n(x)} ${n(y)}) scale(${n(s)})" d="M0 9C-9 2 -11 -2 -10 -6C-8 -11 -2 -10 0 -5C2 -10 8 -11 10 -6C11 -2 9 2 0 9Z" fill="${c}"/>`;
  const kawung = (x, y, s, c, op = 1) => gr(`translate(${n(x)} ${n(y)}) scale(${n(s)})`, [45, 135, 225, 315].map((a) => `<ellipse cy="-10" rx="7.5" ry="10" transform="rotate(${a})" fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="1.2"/>`).join('') + `<circle r="1.6" fill="${c}"/>`);
  const tebar = (j, w, h, cs, benih = 3) => ulang(j, (i) => { const x = (i * benih * 61 + 17) % w, y = (i * benih * 37 + 11) % h, c = cs[i % cs.length]; return [`<rect x="${x}" y="${y}" width="8" height="4.5" rx="1.5" fill="${c}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`, `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}"/>`, `<path d="M${x} ${y}q3 -5 6 0t6 0" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`][i % 3]; });
  const CERIA = ['#E8556D', '#F7B32B', '#3FA796', '#6C63C7', '#F58A5B'];
  /** Rangkaian bunga di sudut. */
  const rangkai = (x, y, k, fx, fy, bunga, g, titik) => gr(`translate(${n(x)} ${n(y)}) scale(${n(k * fx)} ${n(k * fy)})`,
    [[8, 70, 0], [30, 62, 1], [62, 66, 0], [84, 74, 1], [-8, 52, 1], [100, 50, 0]].map(([a, l, c]) => daun(18, 18, l, a, g[c], .2)).join('') + bunga +
    `<circle cx="84" cy="14" r="4" fill="${titik[0]}"/><circle cx="12" cy="96" r="4.5" fill="${titik[0]}"/><circle cx="50" cy="56" r="4" fill="${titik[1]}"/><circle cx="58" cy="50" r="3" fill="${titik[1]}"/>`);
  const HIJAU = ['#8FA58A', '#6F8A6C'];
  const bMawar = () => mawar(64, 22, 15, ['#F6D3D0', '#EDB7B9', '#D9808C'], 20) + mawar(20, 66, 17, ['#F6D3D0', '#EDB7B9', '#D9808C'], 50) + mawar(28, 26, 29, ['#E9A9AE', '#D9808C', '#B5536B'], 10);
  const sMawar = (x, y, k, fx, fy) => rangkai(x, y, k, fx, fy, bMawar(), HIJAU, ['#E9A9AE', '#F3DFA8']);
  const keluargaWarna = (a) => [campur(a, '#FFFFFF', .56), campur(a, '#FFFFFF', .3), a];

  // ---------- Ilustrasi pengganti foto ----------
  const pasangan = (a, b = '#4A2F38', kerudung = '#F6DDD8', kulit = '#E8B690') => `<path d="M8 90V62C8 40 18 33 30 33S52 40 52 62V90Z" fill="${b}"/><path d="M26 34L30 44L34 34Z" fill="#fff"/><rect x="26" y="26" width="8" height="10" rx="4" fill="${kulit}"/><circle cx="30" cy="19" r="11" fill="${kulit}"/><path d="M18.5 16C18 6 42 6 41.5 16Z" fill="#2A1D22"/><path d="M42 90V62C42 42 52 35 63 35S84 42 84 62V90Z" fill="${a}"/><path d="M50 24C50 6 76 6 76 24C76 36 80 42 80 46C70 52 56 52 46 46C46 42 50 36 50 24Z" fill="${kerudung}"/><circle cx="63" cy="23" r="9.5" fill="${kulit}"/><circle cx="54" cy="13" r="3" fill="#fff"/><circle cx="60" cy="9.5" r="3.2" fill="#fff"/><circle cx="66" cy="10" r="3" fill="#fff"/>`;
  const anak = (a, kulit = '#E8B690') => `<path d="M16 90V66C16 46 30 42 46 42S76 46 76 66V90Z" fill="${a}"/><circle cx="46" cy="28" r="17" fill="${kulit}"/><path d="M29 26C28 8 64 8 63 26C56 18 38 18 29 26Z" fill="#2A1D22"/><path d="M34 12L46 -14L58 12Z" fill="#F7B32B"/><circle cx="46" cy="-15" r="4" fill="#fff"/><circle cx="43" cy="2" r="2.4" fill="#E8556D"/><circle cx="50" cy="6" r="2.4" fill="#3FA796"/><path d="M39 33q7 6 14 0" stroke="#7A3B2E" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const ramai = (a) => gr('translate(-6 10) scale(.7)', pasangan('#3FA796', '#6C63C7', '#F7D9A8')) + gr('translate(44 10) scale(.7)', pasangan('#F58A5B', a, '#CFE6DF'));

  /** Bingkai foto: elips, lingkaran, lengkung, atau kotak. Tanpa foto memakai ilustrasi. */
  function foto(x, bentuk, cx, cy, w, h, o = {}) {
    const id = 'k' + x.uid + (x.urut++); const x0 = cx - w / 2, y0 = cy - h / 2;
    const jalur = (p) => bentuk === 'elips' ? `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(w / 2 + p)}" ry="${n(h / 2 + p)}"` : bentuk === 'lengkung' ? `<path d="M${n(x0 - p)} ${n(y0 + h + p)}V${n(y0 + w / 2)}a${n(w / 2 + p)} ${n(w / 2 + p)} 0 0 1 ${n(w + p * 2)} 0V${n(y0 + h + p)}Z"` : `<rect x="${n(x0 - p)}" y="${n(y0 - p)}" width="${n(w + p * 2)}" height="${n(h + p * 2)}" rx="${n((o.r || 0) + (o.r ? p : 0))}"`;
    const isi = x.foto ? `<image href="${es(x.foto)}" x="${n(x0)}" y="${n(y0)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="xMidYMid slice"/>`
      : (() => { const s = Math.min(w / 92, h / 78) * (o.zum || 1.06), g = x.jenis === 'Ulang Tahun' ? anak(o.baju || x.c.aksen) : x.jenis === 'Umum' ? ramai(x.c.aksen) : pasangan(o.baju || x.c.aksen, o.jas || '#4A2F38', o.kerudung || '#F6DDD8'); return gr(`translate(${n(cx - 46 * s)} ${n(y0 + h - 78 * s)}) scale(${n(s)})`, g); })();
    return (o.tepi === 0 ? '' : jalur(o.tepi || 5) + ` fill="${o.warnaTepi || '#FFFFFF'}"/>`) + jalur(0) + ` fill="${o.alas || campur(x.c.latar, x.c.aksen, .16)}"/><clipPath id="${id}">${jalur(0)}/></clipPath><g clip-path="url(#${id})">${isi}</g>`;
  }

  // ---------- Teks sampul ----------
  function baris(x) {
    const d = x.d;
    if (d.n2) return [[d.n1, 1], [x.sambung || '&', .6, 1], [d.n2, 1]];
    if (d.dua) return [[d.n1, 1], [d.dua, 1]];
    const s = String(d.n1 || ''); if (s.length > 14 && s.indexOf(' ') > 0) { const k = s.split(' '); let i = 1; while (i < k.length - 1 && k.slice(0, i).join(' ').length < s.length / 2) i++; return [[k.slice(0, i).join(' '), 1], [k.slice(i).join(' '), 1]]; } return [[s, 1]];
  }
  /** Nama bersusun, terpusat di cy. Ukurannya menyesuaikan panjang nama. */
  function susun(x, cx, cy, maks, uk, c, o = {}) {
    const b = baris(x), f = o.f || x.f, w = o.w || (f === 'b' ? 700 : 700); const u = Math.min(...b.filter((q) => !q[2]).map((q) => muat(q[0], uk, maks, f, w)));
    const tinggi = b.map((q) => (q[2] ? u * .68 : u * (f === 'b' ? 1.02 : .96))); const tot = tinggi.reduce((a, z) => a + z, 0); let y = cy - tot / 2, s = '';
    b.forEach((q, i) => { s += tx(cx, y + tinggi[i] * (q[2] ? .76 : .78), q[2] ? u * .58 : u, q[0], q[2] ? (o.c2 || c) : c, { f: q[2] && f !== 'b' ? 'c' : f, w: q[2] ? 500 : w, it: q[2] && x.sambung, an: o.an }); y += tinggi[i]; });
    return { s, atas: cy - tot / 2, bawah: cy + tot / 2, u };
  }
  function sebaris(x, cx, y, maks, uk, c, o = {}) {
    const t = x.d.n2 ? x.d.n1 + ' & ' + x.d.n2 : x.d.dua ? x.d.dua : x.d.n1, f = o.f || x.f, u = muat(t, uk, maks, f, 700);
    if (u < uk * .62 && x.d.n2) return tx(cx, y - u * 1.1, muat(x.d.n1 + ' &', uk * .86, maks, f, 700), x.d.n1 + ' &', c, { f, w: 700, an: o.an }) + tx(cx, y + uk * .2, muat(x.d.n2, uk * .86, maks, f, 700), x.d.n2, c, { f, w: 700, an: o.an });
    return tx(cx, y, u, t, c, { f, w: 700, an: o.an });
  }
  /** Judul kecil, nama bersusun, lalu tanggal. */
  function blok(x, cx, cy, maks, uk, o = {}) {
    const c = o.c || x.c.teks, s = susun(x, cx, cy, maks, uk * x.k, c, o); const j = o.judul === 0 ? '' : tx(cx, s.atas - 12 * x.k, (o.uj || 11) * x.k, o.besar === 0 ? x.d.atas : x.d.atas.toUpperCase(), o.cj || c, { f: o.fj || 'n', w: 700, ls: o.lj === undefined ? 2 : o.lj, maks });
    let b = s.bawah + 18 * x.k, l = '';
    if (x.d.lencana) { const lw = ukur(x.d.lencana, 13 * x.k, 'b', 700) + 22; l = `<rect x="${n(cx - lw / 2)}" y="${n(b - 12 * x.k)}" width="${n(lw)}" height="${n(22 * x.k)}" rx="${n(11 * x.k)}" fill="${o.cl || x.c.tombol}"/>` + tx(cx, b + 4 * x.k, 13 * x.k, x.d.lencana, o.tl || x.c.teksTombol, { f: 'b', w: 700 }); b += 26 * x.k; }
    return s.s + j + l + (o.tgl === 0 ? '' : tx(cx, b + 2, (o.ut || 11.5) * x.k, x.d.tgl, o.ct || c, { f: o.ft || 'n', w: 700, ls: .6, maks }));
  }

  // ---------- 30 motif ----------
  const M = {
    // Klasik tengah
    mawar(x) {
      const { c, Y, H, k } = x, a = c.tombol; let s = sMawar(0, 0, 1, 1, 1) + sMawar(240, 0, .82, -1, 1) + sMawar(240, H, 1, -1, -1) + sMawar(0, H, .82, 1, -1) + `<rect x="14" y="14" width="212" height="${H - 28}" rx="10" fill="none" stroke="${a}" stroke-opacity=".35"/>`;
      if (x.pakaiFoto) return s + tx(120, Y(62), 13 * k, x.d.atas, c.teks, { w: 500, ls: 1.2, maks: 150 }) + foto(x, 'elips', 120, Y(140), 90 * k, 114 * k, { alas: '#F3D9D2', baju: a }) + sebaris(x, 120, Y(234), 190, 31 * k, c.teks) + tx(120, Y(254), 11.5 * k, x.d.tgt, c.teks, { ls: 2 });
      const b = susun(x, 120, Y(184), 190, 40 * k, c.teks, { c2: c.aksen }); return s + tx(120, b.atas - 12, 14 * k, x.d.atas, c.teks, { w: 500, ls: 1.2, maks: 190 }) + b.s + tx(120, b.bawah + 20, 12 * k, x.d.tgt, c.teks, { ls: 2 });
    },
    cincin(x) {
      const { c, Y, H, k } = x, g = c.teks; x.sambung = 'dan'; let s = `<rect x="16" y="16" width="208" height="${H - 32}" fill="none" stroke="${g}" stroke-width=".8"/>`;
      const ranting = '<path d="M60 178C80 150 70 130 58 104M66 154q-18 -3 -20 -20q18 2 20 20M69 138q14 -8 12 -24q-15 7 -12 24M62 116q-14 -6 -13 -20q14 5 13 20"/><path d="M180 178C160 150 170 130 182 104M174 154q18 -3 20 -20q-18 2 -20 20M171 138q-14 -8 -12 -24q15 7 12 24M178 116q14 -6 13 -20q-14 5 -13 20"/>';
      s += gr(`translate(0 ${n(Y(112) - 112)})`, `<g fill="none" stroke="${g}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${x.pakaiFoto ? '' : '<circle cx="106" cy="106" r="25"/><circle cx="136" cy="106" r="25"/><path d="M106 81l-6 -9h12zM100 72h12"/>'}${ranting}</g>` + (x.pakaiFoto ? foto(x, 'elips', 120, 112, 76, 76, { warnaTepi: g, tepi: 1.5 }) : ''));
      const b = susun(x, 120, Y(240), 176, 34 * k, g, { w: 500 }); return s + tx(120, Y(50), 11 * k, x.d.atas.toUpperCase(), g, { f: 'n', ls: 2, maks: 186 }) + b.s + `<path d="M96 ${n(b.bawah + 12)}h48" stroke="${g}" stroke-width=".8"/>` + tx(120, b.bawah + 32, 11.5 * k, x.d.tgl, g, { f: 'n', ls: 1 });
    },
    kawung(x) {
      const { c, H, k } = x, g = '#D8A657', d = c.teks, t = H - (x.hero ? 76 : 0), a = 38, z = t - 38; x.sambung = 'lan';
      let s = ulang(7, (i) => ulang(Math.ceil(H / 40) + 1, (j) => kawung(i * 40, j * 40, 1, g, .55) + `<circle cx="${i * 40 + 20}" cy="${j * 40 + 20}" r="2" fill="${g}" fill-opacity=".7"/>`));
      s += `<path d="M40 ${a + 58}Q40 ${a + 22} 76 ${a + 22}Q100 ${a + 22} 120 ${a}Q140 ${a + 22} 164 ${a + 22}Q200 ${a + 22} 200 ${a + 58}V${z - 58}Q200 ${z - 22} 164 ${z - 22}Q140 ${z - 22} 120 ${z}Q100 ${z - 22} 76 ${z - 22}Q40 ${z - 22} 40 ${z - 58}Z" fill="${c.panel}" stroke="${g}" stroke-width="3"/><path d="M48 ${a + 62}Q48 ${a + 30} 78 ${a + 30}Q102 ${a + 30} 120 ${a + 12}Q138 ${a + 30} 162 ${a + 30}Q192 ${a + 30} 192 ${a + 62}V${z - 62}Q192 ${z - 30} 162 ${z - 30}Q138 ${z - 30} 120 ${z - 12}Q102 ${z - 30} 78 ${z - 30}Q48 ${z - 30} 48 ${z - 62}Z" fill="none" stroke="${d}" stroke-width=".9"/>`;
      const m = (a + z) / 2; s += x.pakaiFoto ? foto(x, 'elips', 120, m - 52 * k, 70 * k, 70 * k, { warnaTepi: g, tepi: 2.5 }) : gr(`translate(120 ${n(m - 78)})`, [[-90, c.aksen], [-130, '#B8742F'], [-50, '#B8742F'], [-165, c.aksen], [-15, c.aksen]].map(([q, w]) => daun(0, 0, 24, q, w, .3)).join('') + `<circle r="5" fill="${g}"/>`);
      const b = susun(x, 120, m + (x.pakaiFoto ? 32 : 2) * k, 128, (x.pakaiFoto ? 26 : 34) * k, d, {}); return s + (x.pakaiFoto ? '' : tx(120, b.atas - 8, 12 * k, x.d.atas, d, { ls: 1, maks: 130 })) + b.s + `<path d="M88 ${n(b.bawah + 8)}h64" stroke="${g}" stroke-width="1.5"/>` + tx(120, b.bawah + 26, 12 * k, x.d.tgl, d, { ls: 1, maks: 130 });
    },
    balon(x) {
      const { c, Y, H, k } = x; let s = `<path d="M0 ${H - 60}Q60 ${H - 90} 120 ${H - 64}T240 ${H - 74}V${H}H0Z" fill="#FFFFFF" fill-opacity=".8"/><path d="M0 ${H - 34}Q60 ${H - 60} 120 ${H - 38}T240 ${H - 46}V${H}H0Z" fill="${campur(c.latar, '#FFE08A', .9)}"/>`;
      s += [[38, 70, 24, 0], [84, 42, 20, 1], [204, 58, 25, 2], [160, 36, 19, 3], [122, 78, 22, 4]].map(([a, b, r, i]) => balon(a, b, r, CERIA[i])).join('') + [[20, 160], [48, 140], [216, 150], [192, 168], [30, 250], [212, 244], [58, 276], [180, 272], [104, 150], [140, 146]].map(([a, b], i) => `<rect x="${a}" y="${n(Y(b))}" width="8" height="4.5" rx="1.5" fill="${CERIA[i % 5]}" transform="rotate(${i * 37} ${a} ${n(Y(b))})"/>`).join('');
      if (x.pakaiFoto) s += foto(x, 'elips', 120, Y(136), 92 * k, 92 * k, {}); const y = Y(x.pakaiFoto ? 228 : 212);
      const b = susun(x, 120, y, 186, (x.pakaiFoto ? 34 : 42) * k, c.aksen, { f: 'b' }); s += (x.pakaiFoto ? '' : tx(120, b.atas - 8, 12.5 * k, x.d.atas, c.teks, { f: 'n', w: 800, maks: 190 })) + b.s;
      if (x.d.lencana) s += `<rect x="${n(120 - 44 * k)}" y="${n(b.bawah + 5)}" width="${n(88 * k)}" height="${n(26 * k)}" rx="${n(13 * k)}" fill="#5B52B5"/>` + tx(120, b.bawah + 5 + 18 * k, 14 * k, x.d.lencana, '#fff', { f: 'b', w: 700 });
      return s + tx(120, x.hero ? b.bawah + 52 * k : H - 16, 12 * k, x.d.tgl, c.teks, { f: 'n', w: 800 });
    },
    kencana(x) {
      const { c, Y, H, k } = x, g = c.aksen, dlm = campur(c.latar, '#FFFFFF', .07), z = H - (x.hero ? 70 : 42), a = Y(136);
      let s = ulang(40, (i) => `<circle cx="${(i * 53) % 236 + 2}" cy="${(i * 97) % (H - 8) + 4}" r="${n(.7 + (i % 3) * .5)}" fill="${g}" fill-opacity="${n(.45 + (i % 3) * .2)}"/>`) + [[40, 46, 9], [204, 74, 7], [24, 214, 6], [216, 236, 8], [190, 30, 5]].map(([p, q, r]) => bintang(p, Y(q), r, g)).join('');
      s += `<path d="M52 ${z}V${a}a68 68 0 0 1 136 0V${z}Z" fill="${dlm}" stroke="${g}" stroke-width="2"/><path d="M60 ${z - 8}V${a + 1}a60 60 0 0 1 120 0V${z - 8}Z" fill="none" stroke="${g}" stroke-width=".8"/>`;
      s += x.pakaiFoto ? foto(x, 'elips', 120, a - 4, 78, 78, { warnaTepi: g, tepi: 2, alas: campur(c.latar, g, .3) }) : gr(`translate(120 ${n(a - 24)})`, `<path d="M10 -24a22 22 0 1 0 8 34a18 18 0 1 1 -8 -34z" fill="${g}"/>`);
      const b = susun(x, 120, (a + (x.pakaiFoto ? 40 : 24) + z - 26) / 2, 108, (x.pakaiFoto ? 27 : 33) * k, c.teks, { c2: g }); s += (x.pakaiFoto ? '' : tx(120, b.atas - 8, 10.5 * k, x.d.atas.toUpperCase(), c.teks, { f: 'n', ls: 2, maks: 104 })) + b.s + tx(120, b.bawah + 18, 11 * k, x.d.tgt, c.teks, { ls: 1.6, maks: 104 });
      return s + [1, -1].map((f) => gr(`translate(${f === 1 ? 52 : 188} ${z}) scale(${f} 1)`, [[-100, 44], [-74, 50], [-50, 40], [-125, 34]].map(([q, l]) => daun(0, 0, l, q, g, .16)).join(''))).join('');
    },
    // Foto penuh
    dahlia(x) {
      const { c, H, k } = x, m = H * (x.hero ? .47 : .49), p = c.aksen, tt = c.teksAksen; let s = x.foto && x.pakaiFoto ? foto(x, 'kotak', 120, m / 2 + 10, 240, m + 24, { tepi: 0 }) : `<circle cx="120" cy="${n(m - 48)}" r="74" fill="${campur(c.latar, '#F58A5B', .28)}"/>` + (x.pakaiFoto ? gr(`translate(57 ${n(m - 108)}) scale(1.38)`, pasangan(campur(p, '#E4572E', .5), '#3A2A2C', '#FCEEDF')) : dahlia(120, m - 48, 62, ['#E4572E', '#F58A5B', '#FFD27A'], 16));
      s += `<rect y="${n(m)}" width="240" height="${n(H - m)}" fill="${p}"/>`; const W = [['#E4572E', '#F58A5B', '#FFD27A'], ['#F3B23E', '#FBD27A', '#8A3B12'], ['#F7C5B5', '#FBE3DA', '#B4472E']];
      s += [[18, 10, 34, 0], [74, 0, 27, 1], [128, 10, 30, 2], [184, 0, 30, 0], [232, 14, 32, 1]].map(([a, b, r, i]) => daun(a, m + b, r * 1.6, 200, '#5B7047', .2) + daun(a, m + b, r * 1.6, -20, '#5B7047', .2) + dahlia(a, m + b, r, W[i])).join('');
      const y = m + (H - (x.hero ? 78 : 0) - m) * .64; return s + tx(120, y - 34 * k, 12 * k, x.d.atas, tt, { f: 'n', ls: 1, maks: 200 }) + sebaris(x, 120, y + 4, 206, 36 * k, tt) + tx(120, y + 28 * k, 12 * k, x.d.tgt, tt, { ls: 2 });
    },
    hening(x) {
      const { c, H, k } = x, m = H * .54, a = c.aksen; let s = x.foto && x.pakaiFoto ? foto(x, 'kotak', 120, m / 2, 240, m, { tepi: 0 }) : `<rect width="240" height="${n(m)}" fill="${campur(c.latar, a, .14)}"/><circle cx="120" cy="${n(m - 34)}" r="58" fill="${campur(c.latar, a, .38)}"/>` + (x.pakaiFoto ? gr(`translate(63 ${n(m - 96)}) scale(1.24)`, pasangan(a, c.teks, '#FFFFFF')) : '') + (x.pakaiFoto ? '' : `<rect y="${n(m - 30)}" width="240" height="30" fill="${campur(c.latar, a, .26)}"/>` + ulang(5, (i) => `<path d="M${62 + i * 9} ${n(m - 24 + i * 5)}h${116 - i * 18}" stroke="${c.latar}" stroke-width="1.6" stroke-linecap="round"/>`));
      s += `<rect y="${n(m)}" width="240" height="${n(H - m)}" fill="${c.latar}"/>`; const z = H - (x.hero ? 80 : 0), y = m + (z - m) * .58;
      return s + `<path d="M120 ${n(m - 14)}v28" stroke="${c.teks}" stroke-width="1"/>` + tx(120, y - 32 * k, 10.5 * k, x.d.atas.toUpperCase(), c.teks, { f: 'n', ls: 2.6, maks: 200 }) + sebaris(x, 120, y + 6, 204, 35 * k, c.teks, {}) + tx(120, y + 32 * k, 11.5 * k, x.d.tgl, c.teks, { f: 'n', ls: 1 });
    },
    kawi(x) {
      const { c, H, k } = x, m = H * .55, a = c.aksen, L = c.latar; const gunung = (y, t, w, s) => `<path d="M-10 ${n(y)}${s}V${n(m + 4)}H-10Z" fill="${w}"/>`;
      let s = x.foto && x.pakaiFoto ? foto(x, 'kotak', 120, m / 2, 240, m, { tepi: 0 }) : `<rect width="240" height="${n(m)}" fill="${campur(L, '#F3B23E', .34)}"/><circle cx="168" cy="${n(m * .3)}" r="24" fill="#E9803A"/>` + gunung(m * .7, 0, campur(a, L, .62), `L40 ${n(m * .5)}L72 ${n(m * .58)}L118 ${n(m * .24)}L160 ${n(m * .54)}L196 ${n(m * .42)}L250 ${n(m * .72)}`) + gunung(m * .86, 0, campur(a, L, .34), `L52 ${n(m * .62)}L96 ${n(m * .78)}L150 ${n(m * .6)}L250 ${n(m * .84)}`) + (x.pakaiFoto ? gr(`translate(66 ${n(m - 92)}) scale(1.16)`, pasangan('#B4472E', '#3B1F16', '#FBF1DE')) : '');
      const mega = (cx, cy, z) => gr(`translate(${cx} ${n(cy)}) scale(${z})`, ulang(3, (i) => `<path d="M${-34 + i * 6} 0a${12 - i * 2} ${12 - i * 2} 0 0 1 ${20 - i * 2} ${-8 + i * 2}a${14 - i * 3} ${14 - i * 3} 0 0 1 ${26 - i * 4} 0a${12 - i * 2} ${12 - i * 2} 0 0 1 ${20 - i * 2} ${8 - i * 2}" fill="none" stroke="${['#FFFFFF', '#F7E2B0', '#E7B45A'][i]}" stroke-width="3" stroke-linecap="round"/>`));
      if (!x.foto || !x.pakaiFoto) s += mega(50, m * .34, .8) + mega(206, m * .64, .7); s += `<rect y="${n(m)}" width="240" height="${n(H - m)}" fill="${a}"/>` + ulang(13, (i) => `<path d="M${i * 20 - 10} ${n(m)}l10 16l10 -16z" fill="#E7B45A"/><path d="M${i * 20 - 4} ${n(m)}l4 7l4 -7z" fill="${a}"/>`);
      const z = H - (x.hero ? 80 : 0), y = m + (z - m) * .62, t = c.teksAksen; return s + tx(120, y - 30 * k, 12 * k, x.d.atas, '#F3D9A0', { ls: 1, maks: 200 }) + sebaris(x, 120, y + 6, 206, 36 * k, t) + tx(120, y + 30 * k, 12 * k, x.d.tgl, t, { ls: 1 });
    },
    kebun(x) {
      const { c, H, k } = x, m = H * .56; let s = x.foto && x.pakaiFoto ? foto(x, 'kotak', 120, m / 2, 240, m, { tepi: 0 }) : `<circle cx="52" cy="58" r="22" fill="#FFD45E"/><path d="M0 ${n(m - 46)}Q70 ${n(m - 92)} 140 ${n(m - 52)}T240 ${n(m - 64)}V${n(m + 10)}H0Z" fill="#A7D58A"/><path d="M0 ${n(m - 16)}Q80 ${n(m - 48)} 160 ${n(m - 18)}T240 ${n(m - 28)}V${n(m + 10)}H0Z" fill="#7DBB62"/>` + [[26, 0], [214, 6]].map(([a, b]) => `<rect x="${a - 4}" y="${n(m - 70 + b)}" width="8" height="44" fill="#9A6B45"/><circle cx="${a}" cy="${n(m - 84 + b)}" r="25" fill="#4E9A58"/><circle cx="${a - 14}" cy="${n(m - 70 + b)}" r="15" fill="#5FAE66"/><circle cx="${a + 14}" cy="${n(m - 72 + b)}" r="16" fill="#5FAE66"/>` + [[-8, -92], [8, -84], [0, -70], [14, -68]].map(([p, q]) => `<circle cx="${a + p}" cy="${n(m + q + b)}" r="3.4" fill="#E8556D"/>`).join('')).join('') + (x.pakaiFoto ? gr(`translate(74 ${n(m - 92)}) scale(1)`, anak(c.aksen)) : `<rect x="86" y="${n(m - 48)}" width="68" height="30" rx="5" fill="#FFF4E6"/><path d="M86 ${n(m - 40)}q8.500 12 17 0t17 0t17 0t17 0v-8h-68z" fill="#E8556D"/><rect x="96" y="${n(m - 72)}" width="48" height="25" rx="5" fill="#FFD9E1"/>` + ulang(3, (i) => `<rect x="${104 + i * 14}" y="${n(m - 88)}" width="4" height="16" rx="1.500" fill="${CERIA[i + 1]}"/><path d="M${106 + i * 14} ${n(m - 96)}q4 5 0 8q-4 -3 0 -8z" fill="#F7B32B"/>`));
      s += `<path d="M0 14Q60 46 120 22T240 18" fill="none" stroke="#7A5A45" stroke-width="1.5"/>` + ulang(9, (i) => { const a = 12 + i * 27, y = 18 + Math.sin(i * .85) * 9 + (i < 4 ? i * 2.2 : 7 - (i - 4) * 1.2); return `<path d="M${a - 9} ${n(y)}h18l-9 17z" fill="${CERIA[i % 5]}"/>`; });
      s += `<path d="M0 ${n(m)}q10 -9 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0V${H}H0Z" fill="${c.kertas}"/>`; const z = H - (x.hero ? 74 : 0); return s + blok(x, 120, m + (z - m) * .47, 200, 38, { f: 'b', c: sampai(c.aksen, c.kertas, 4.5), cj: c.teks, ct: c.teks, besar: 0, lj: 0, uj: 12.5 });
    },
    lentera(x) {
      const { c, H, k } = x, g = c.aksen, m = H * .54; let s = x.foto && x.pakaiFoto ? foto(x, 'kotak', 120, m / 2, 240, m, { tepi: 0 }) + `<rect width="240" height="${n(m)}" fill="${c.latar}" fill-opacity=".25"/>` : ulang(30, (i) => `<circle cx="${(i * 71) % 238}" cy="${(i * 43) % Math.round(m)}" r="${n(.6 + i % 3 * .4)}" fill="${g}" fill-opacity=".7"/>`);
      const lampion = (a, b, z) => `<path d="M${a} 0V${n(b)}" stroke="${g}" stroke-width="1"/>` + gr(`translate(${a} ${n(b)}) scale(${z})`, `<path d="M0 4V58" stroke="${g}"/><ellipse cy="26" rx="34" ry="34" fill="${g}" fill-opacity=".14"/><path d="M-13 4h26l6 12v20l-6 12h-26l-6 -12v-20z" fill="${campur(g, '#FFF2C9', .62)}" stroke="${g}" stroke-width="2.200"/><path d="M-6 4v44M6 4v44M-19 16h38M-19 36h38" stroke="${g}" stroke-width="1.400"/><path d="M0 16q8 10 0 20q-8 -10 0 -20z" fill="#E9803A"/><path d="M-8 0h16v5h-16zM-6 48h12l-6 10z" fill="${g}"/>`);
      s += (x.pakaiFoto ? lampion(30, m * .1, .8) + lampion(212, m * .2, .86) : lampion(44, m * .16, .95) + lampion(120, m * .34, 1.25) + lampion(198, m * .1, 1.05) + lampion(82, m * .02, .6) + lampion(164, m * .5, .62)); if (!x.foto && x.pakaiFoto) s += `<circle cx="120" cy="${n(m - 50)}" r="56" fill="${campur(c.latar, g, .3)}"/>` + gr(`translate(62 ${n(m - 98)}) scale(1.26)`, pasangan(campur(g, '#8A3B22', .5), '#2A1D22', '#FBF1DE'));
      s += `<path d="M0 ${n(m)}Q120 ${n(m - 26)} 240 ${n(m)}V${H}H0Z" fill="${campur(c.latar, '#FFFFFF', .06)}"/><path d="M0 ${n(m)}Q120 ${n(m - 26)} 240 ${n(m)}" fill="none" stroke="${g}" stroke-width="2"/>`; const z = H - (x.hero ? 80 : 0), y = m + (z - m) * .56;
      return s + tx(120, y - 32 * k, 10.5 * k, x.d.atas.toUpperCase(), g, { f: 'n', ls: 2.4, maks: 200 }) + sebaris(x, 120, y + 6, 206, 36 * k, c.teks) + tx(120, y + 32 * k, 12 * k, x.d.tgl, c.teks, { ls: 1 });
    },
    // Majalah
    peony(x) {
      const { c, Y, H, k } = x, p = keluargaWarna(c.aksen), z = H - (x.hero ? 72 : 0); let s = `<rect x="84" y="${n(Y(120))}" width="156" height="${n(z - Y(120) - 56)}" fill="${campur(c.latar, c.aksen, .2)}"/>`;
      const h1 = (z - Y(120) - 56); s += x.pakaiFoto ? foto(x, 'kotak', 162, Y(120) + h1 / 2, 156, h1, { tepi: 0, alas: campur(c.latar, c.aksen, .2), zum: 1 }) : peony(168, Y(120) + h1 / 2, Math.min(68, h1 * .42), p, 12);
      s += daun(40, z - 92, 74, -40, HIJAU[1], .24) + daun(40, z - 92, 66, -108, HIJAU[0], .24) + daun(40, z - 92, 60, 30, HIJAU[0], .24) + peony(38, z - 92, 38, p) + peony(88, z - 58, 22, [campur(c.aksen, '#FFFFFF', .78), campur(c.aksen, '#FFFFFF', .56), p[1]], 30) + daun(94, z - 50, 40, 14, HIJAU[1], .24);
      return s + majalah(x, Y, k, z, c.teks, c.tombol);
    },
    lembar(x) {
      const { c, Y, H, k } = x, z = H - (x.hero ? 72 : 0), a = c.aksen, [h, b, t] = x.d.angka; let s = `<rect x="18" y="${n(Y(118))}" width="138" height="${n(z - Y(118) - 64)}" fill="${campur(c.latar, a, .2)}"/>`; const h1 = z - Y(118) - 64;
      s += x.pakaiFoto ? foto(x, 'kotak', 87, Y(118) + h1 / 2, 138, h1, { tepi: 0, alas: campur(c.latar, a, .2), jas: c.teks, zum: 1 }) : `<circle cx="87" cy="${n(Y(118) + h1 / 2)}" r="${n(h1 * .3)}" fill="none" stroke="${c.teks}" stroke-width="1.5"/><circle cx="${n(87 + h1 * .16)}" cy="${n(Y(118) + h1 / 2)}" r="${n(h1 * .3)}" fill="none" stroke="${c.teks}" stroke-width="1.5"/>`;
      s += [h, b, t].map((v, i) => tx(222, Y(118) + h1 * (.27 + i * .31), 44 * k, v, i === 1 ? c.tombol : c.teks, { an: 'end', w: 500, maks: 58 })).join('') + `<path d="M170 ${n(Y(118) + h1 * .345)}h52M170 ${n(Y(118) + h1 * .655)}h52" stroke="${c.teks}" stroke-width=".8"/>`;
      return s + majalah(x, Y, k, z, c.teks, c.tombol, 1);
    },
    parijoto(x) {
      const { c, Y, H, k } = x, a = c.aksen, z = H - (x.hero ? 72 : 0), h1 = z - Y(122) - 58; const buah = (p, q, s, f) => gr(`translate(${p} ${n(q)}) scale(${n(s * f)} ${n(s)})`, '<path d="M0 0C20 10 34 34 36 66" fill="none" stroke="#5B7047" stroke-width="2.200"/>' + daun(4, 2, 46, 8, '#6F8A4C', .24) + daun(16, 14, 44, 40, '#5B7047', .22) + [[36, 62], [28, 70], [44, 70], [34, 78], [24, 80], [46, 80], [38, 88], [30, 90]].map(([u, v], i) => `<circle cx="${u}" cy="${v}" r="5.200" fill="${[a, campur(a, '#FFFFFF', .35), campur(a, '#000000', .12)][i % 3]}"/>`).join(''));
      let s = `<rect width="240" height="10" fill="${a}"/>` + ulang(16, (i) => `<path d="M${i * 15} 10l7.500 8l7.500 -8z" fill="${a}"/>`) + (x.pakaiFoto ? foto(x, 'kotak', 120, Y(122) + h1 / 2, 148, h1, { tepi: 4, warnaTepi: a, jas: '#3B1F16' }) : `<rect x="46" y="${n(Y(122))}" width="148" height="${n(h1)}" fill="${campur(c.latar, a, .12)}" stroke="${a}" stroke-width="2"/>` + ulang(3, (i) => ulang(4, (j) => kawung(64 + i * 37 + 18, Y(122) + 22 + j * (h1 - 30) / 3.2, 1, a, .6))));
      s += buah(0, Y(122) - 10, 1.05, 1) + buah(240, Y(122) - 10, 1.05, -1) + buah(8, z - 138, .8, 1) + buah(232, z - 138, .8, -1); return s + majalah(x, Y, k, z, c.teks, c.tombol, 0, 1);
    },
    koran(x) {
      const { c, Y, H, k } = x, t = c.teks, z = H - (x.hero ? 70 : 0); const garis = (a, b, w, j) => ulang(j, (i) => `<path d="M${a} ${n(b + i * 6.5)}h${i === j - 1 ? w * .6 : w}" stroke="${t}" stroke-opacity=".34" stroke-width="2" stroke-linecap="round"/>`);
      let s = `<path d="M14 30h212M14 33h212M14 76h212" stroke="${t}" stroke-width="1.400"/>` + tx(16, 24, 9, 'EDISI PESTA', t, { f: 'n', w: 800, an: 'start', ls: 1 }) + tx(224, 24, 9, x.d.tgl.toUpperCase(), t, { f: 'n', w: 800, an: 'end', ls: .4 }) + tx(120, 67, 33, 'KABAR GEMBIRA', t, { f: 'b', w: 800, maks: 208 });
      const y1 = 88, h1 = Y(118); s += x.pakaiFoto ? foto(x, 'kotak', 92, y1 + h1 / 2, 148, h1, { tepi: 2, warnaTepi: t, alas: '#FFD45E' }) : `<rect x="18" y="${y1}" width="148" height="${n(h1)}" fill="#FFD45E" stroke="${t}" stroke-width="2"/>` + balon(62, y1 + h1 * .36, 20, CERIA[0], 40) + balon(118, y1 + h1 * .32, 22, CERIA[2], 46) + balon(90, y1 + h1 * .5, 18, CERIA[3], 30);
      s += garis(178, y1 + 6, 46, Math.floor((h1 - 4) / 6.5)); const b = susun(x, 120, y1 + h1 + (z - y1 - h1) * .45, 208, 44 * k, sampai(c.aksen, c.latar, 4.5), { f: 'b', w: 800 }); s += tx(120, b.atas - 4, 12 * k, x.d.lencana ? 'Genap berusia ' + x.d.lencana.toLowerCase() : x.d.atas, t, { f: 'n', w: 800, maks: 208 }) + b.s;
      return s + (z - b.bawah > 34 ? garis(18, b.bawah + 14, 96, Math.min(6, Math.floor((z - b.bawah - 22) / 6.5))) + garis(126, b.bawah + 14, 96, Math.min(6, Math.floor((z - b.bawah - 22) / 6.5))) : '');
    },
    satin(x) {
      const { c, Y, H, k } = x, g = c.aksen, z = H - (x.hero ? 72 : 0), h1 = z - Y(122) - 60; let s = ulang(7, (i) => `<path d="M-20 ${n(H * (.1 + i * .15))}C60 ${n(H * (.02 + i * .15))} 120 ${n(H * (.26 + i * .15))} 260 ${n(H * (.08 + i * .15))}V${n(H * (.17 + i * .15))}C130 ${n(H * (.35 + i * .15))} 60 ${n(H * (.1 + i * .15))} -20 ${n(H * (.2 + i * .15))}Z" fill="${campur(c.latar, '#FFFFFF', i % 2 ? .09 : .045)}"/>`);
      s += x.pakaiFoto ? foto(x, 'kotak', 132, Y(122) + h1 / 2, 172, h1, { tepi: 1.5, warnaTepi: g, alas: campur(c.latar, g, .26), jas: '#15100C', zum: 1 }) : `<rect x="46" y="${n(Y(122))}" width="172" height="${n(h1)}" fill="none" stroke="${g}" stroke-width="1.2"/>` + gr(`translate(132 ${n(Y(122) + h1 / 2)})`, ulang(12, (i) => daun(0, 0, Math.min(58, h1 * .4), i * 30, i % 2 ? g : campur(g, c.latar, .4), .14)) + `<circle r="8" fill="${c.latar}" stroke="${g}" stroke-width="2"/>`);
      return s + majalah(x, Y, k, z, c.teks, g);
    },
    // Kartu bertumpuk
    anyelir(x) {
      const { c, Y, H, k } = x, p = keluargaWarna(c.aksen), z = H - (x.hero ? 72 : 0), y1 = Y(52), t = z - y1 - 34; let s = gr(`rotate(-7 120 ${n(y1 + t / 2)})`, `<rect x="40" y="${n(y1)}" width="160" height="${n(t)}" rx="6" fill="${p[0]}"/>`) + gr(`rotate(5 120 ${n(y1 + t / 2)})`, `<rect x="40" y="${n(y1)}" width="160" height="${n(t)}" rx="6" fill="${p[1]}"/>`) + `<rect x="38" y="${n(y1)}" width="164" height="${n(t)}" rx="6" fill="${c.kertas}"/><rect x="45" y="${n(y1 + 7)}" width="150" height="${n(t - 14)}" rx="3" fill="none" stroke="${c.aksen}" stroke-opacity=".5"/>`;
      if (x.pakaiFoto) s += foto(x, 'kotak', 120, y1 + t * .33, 112, t * .46, { tepi: 0, r: 4 }); s += x.pakaiFoto ? sebaris(x, 120, y1 + t * .74, 138, 28 * k, c.teksKertas) + tx(120, y1 + t * .86, 11 * k, x.d.tgl, c.teksKertas, { f: 'n', w: 700 }) : blok(x, 120, y1 + t * .47, 132, 34, { c: c.teksKertas, besar: 0, fj: 'c', lj: .6, uj: 13, c2: c.tombol });
      const tk = (a, b, r, q) => `<path d="M${a} ${n(b)}q${q * 10} 30 ${q * 2} 62" stroke="#6F8A6C" stroke-width="2.400" fill="none"/>` + daun(a + q * 6, b + 30, 30, q > 0 ? 30 : 150, '#8FA58A', .16) + anyelir(a, b, r, [p[1], p[2], p[0]], a);
      return s + tk(30, z - 64, 23, 1) + tk(66, z - 40, 17, 1) + tk(212, z - 72, 24, -1) + tk(184, z - 38, 16, -1) + anyelir(206, y1 + 2, 19, [p[1], p[2], p[0]], 20) + anyelir(36, y1 + 6, 15, [p[0], p[1], p[2]], 50);
    },
    janji(x) {
      const { c, Y, H, k } = x, a = c.aksen, z = H - (x.hero ? 72 : 0), y1 = Y(64), t = z - y1 - 30; let s = `<path d="M120 0V${n(y1 + 18)}" stroke="${c.teks}" stroke-width="1.200"/>` + gr(`rotate(-6 120 ${n(y1)})`, `<rect x="46" y="${n(y1)}" width="148" height="${n(t)}" rx="12" fill="${campur(c.latar, a, .34)}"/>`) + gr(`rotate(4 120 ${n(y1)})`, `<rect x="46" y="${n(y1)}" width="148" height="${n(t)}" rx="12" fill="${campur(c.latar, a, .6)}"/>`) + `<rect x="44" y="${n(y1)}" width="152" height="${n(t)}" rx="12" fill="${c.kertas}"/><circle cx="120" cy="${n(y1 + 18)}" r="6" fill="${c.latar}" stroke="${a}" stroke-width="2"/>`;
      const atas = y1 + 34; if (x.pakaiFoto) s += foto(x, 'elips', 120, atas + t * .2, 78 * k, 78 * k, { tepi: 0 }); else s += gr(`translate(120 ${n(atas + t * .14)})`, `<circle cx="-8" r="17" fill="none" stroke="${a}" stroke-width="2.400"/><circle cx="10" r="17" fill="none" stroke="${c.teksKertas}" stroke-width="2.400"/>` + bintang(10, -22, 5, a));
      return s + blok(x, 120, y1 + t * (x.pakaiFoto ? .66 : .6), 126, x.pakaiFoto ? 27 : 33, { c: c.teksKertas, c2: c.tombol, uj: 10, judul: x.pakaiFoto ? 0 : 1 });
    },
    janur(x) {
      const { c, Y, H, k } = x, g = ['#8DB04C', '#B7CF63', '#6F9740']; const y = Y(98); let s = [1, -1].map((f) => gr(`translate(120 ${n(y)}) scale(${f} 1)`, [[-82, 86, 0], [-64, 96, 1], [-46, 100, 2], [-28, 102, 1], [-10, 98, 0], [8, 88, 2], [26, 72, 1]].map(([a, l, i]) => daun(0, 0, l, a, g[i], .1)).join(''))).join('');
      s += x.pakaiFoto ? foto(x, 'elips', 120, y, 84 * k, 84 * k, { warnaTepi: '#C98A1B', tepi: 3, alas: '#FFF9E2' }) : `<circle cx="120" cy="${n(y)}" r="30" fill="#FFF9E2" stroke="#C98A1B" stroke-width="2.500"/>` + dahlia(120, y, 21, ['#E58A2B', '#F3B23E', '#8A3B12']); s += `<path d="M0 ${H - 30}q15 -14 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V${H}H0Z" fill="${g[2]}"/>`;
      const b = susun(x, 120, Y(x.pakaiFoto ? 244 : 234), 204, 32 * k, c.teks, {}); return s + tx(120, b.atas - 10, 12 * k, x.d.atas.toUpperCase(), c.teks, { f: 'n', w: 800, ls: 1.5, maks: 200 }) + b.s + tx(120, b.bawah + 20, 12.5 * k, x.d.tgl, c.teks, { f: 'n', w: 700 });
    },
    stiker(x) {
      const { c, Y, H, k } = x, z = H - (x.hero ? 68 : 0), a = c.aksen; const st = (p, q, r, isi) => gr(`translate(${p} ${n(q)}) rotate(${r})`, isi); const pt = 'stroke="#FFFFFF" stroke-width="5" stroke-linejoin="round" paint-order="stroke"';
      let s = ulang(12, (i) => ulang(Math.ceil(H / 24), (j) => `<circle cx="${i * 22 + (j % 2) * 11}" cy="${j * 24}" r="2" fill="${campur(c.latar, '#FFFFFF', .5)}"/>`)); const y1 = Y(96), t = z - y1 - 62; s += gr(`rotate(-5 120 ${n(y1 + t / 2)})`, `<rect x="30" y="${n(y1)}" width="180" height="${n(t)}" rx="22" fill="#FFD45E"/>`) + gr(`rotate(3 120 ${n(y1 + t / 2)})`, `<rect x="30" y="${n(y1)}" width="180" height="${n(t)}" rx="22" fill="#FFFFFF"/>`);
      if (x.pakaiFoto) s += foto(x, 'elips', 120, y1 - 8, 92 * k, 92 * k, { alas: '#CFEBFA' }); else s += st(120, y1 - 18, -4, `<g ${pt}><path d="M-30 6L0 -44L30 6Z" fill="${CERIA[2]}"/><path d="M-19 -12l38 0l6 10l-50 0z" fill="#F7B32B"/><circle cy="-46" r="9" fill="${CERIA[0]}"/></g>`);
      s += st(34, 46, -14, `<g ${pt}>${bintang(0, 0, 25, '#F7B32B', 5, .5)}</g>`) + st(206, 44, 12, `<g ${pt}>${hati(0, 0, 2.1, CERIA[0])}</g>`) + st(30, z - 44, 10, `<g ${pt}><circle r="20" fill="${CERIA[3]}"/><path d="M-9 4q9 10 18 0" fill="none"/></g><circle cx="-7" cy="-5" r="3" fill="#fff"/><circle cx="7" cy="-5" r="3" fill="#fff"/><path d="M-9 4q9 9 18 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`) + st(208, z - 46, -10, `<g ${pt}><path d="M-19 4h38l-5 20h-28z" fill="#F58A5B"/><path d="M-21 4c0 -16 12 -14 12 -19c4 -8 18 -6 18 2c8 0 12 8 12 17z" fill="#FFD9E1"/></g><circle cy="-20" r="5" fill="${CERIA[0]}"/>`);
      return s + blok(x, 120, y1 + t * (x.pakaiFoto ? .62 : .5), 160, x.pakaiFoto ? 36 : 44, { f: 'b', c: sampai(a, '#FFFFFF', 4.5), cj: '#3D2B3D', ct: '#3D2B3D', besar: 0, lj: 0, uj: 12.5, judul: x.pakaiFoto ? 0 : 1, cl: '#5B52B5', tl: '#FFFFFF' });
    },
    amplop(x) {
      const { c, H, Y, k } = x, g = c.aksen, z = H - (x.hero ? 74 : 8), y = z - Y(126); let s = ulang(26, (i) => `<path d="M${i * 24 - 180} 0L${i * 24 + 60} ${H}" stroke="${campur(c.latar, g, .13)}" stroke-width="1"/>`) + `<path d="M22 ${n(y)}L120 ${n(y - 78)}L218 ${n(y)}Z" fill="${campur(g, '#000000', .2)}"/>`;
      const a = Y(26), t = y + 46 - a; s += `<rect x="42" y="${n(a)}" width="156" height="${n(t)}" rx="6" fill="${c.kertas}"/><rect x="49" y="${n(a + 7)}" width="142" height="${n(t - 14)}" rx="3" fill="none" stroke="${g}"/>`; const bw = y - a;
      if (x.pakaiFoto) s += foto(x, 'elips', 120, a + bw * .34, 80 * k, 80 * k, { warnaTepi: g, tepi: 2 }) + sebaris(x, 120, a + bw * .8, 130, 25 * k, c.teksKertas) + tx(120, a + bw * .94, 11 * k, x.d.tgl, c.teksKertas, { ls: .6 }); else s += blok(x, 120, a + bw * .55, 128, 33, { c: c.teksKertas, c2: sampai(g, c.kertas, 3), uj: 10, ft: 'c' });
      s += `<path d="M22 ${n(y)}L120 ${n(y + 62)}L218 ${n(y)}V${n(z - 12)}a8 8 0 0 1 -8 8H30a8 8 0 0 1 -8 -8Z" fill="${g}"/><path d="M26 ${n(z - 7)}L104 ${n(y + 52)}M214 ${n(z - 7)}L136 ${n(y + 52)}" stroke="${campur(g, '#000000', .22)}" stroke-width="1.500"/><path d="M22 ${n(y)}L120 ${n(y + 62)}L218 ${n(y)}" fill="none" stroke="${campur(g, '#FFFFFF', .5)}" stroke-width="1.500"/>`;
      return s + gr(`translate(120 ${n(y + 62)})`, ulang(12, (i) => `<circle cx="${n(Math.cos(i * .5236) * 17)}" cy="${n(Math.sin(i * .5236) * 17)}" r="5" fill="#8E2F3C"/>`) + '<circle r="18" fill="#8E2F3C"/><circle r="13" fill="none" stroke="#C0606B" stroke-width="1.500"/>' + hati(0, 0, .72, '#E7A9AF'));
    },
    // Bingkai lengkung
    melati(x) {
      const { c, Y, H, k } = x, y = Y(150); let s = `<path d="M44 ${H}V${n(y)}a76 76 0 0 1 152 0V${H}Z" fill="${c.kertas}"/>`; const p = []; for (let i = 0; i < 27; i++) { const a = Math.PI * (1 + i / 26); p.push([120 + Math.cos(a) * 76, y + Math.sin(a) * 76]); } for (let i = 1; y + i * 19 < H + 10; i++) p.push([44, y + i * 19], [196, y + i * 19]);
      s += p.map(([a, b], i) => daun(a, b, 17, (i * 67) % 360, ['#4F7350', '#7C9C6C', '#5F8660'][i % 3], .28)).join('') + p.map(([a, b], i) => (i % 2 === 0 || i > 26 ? melati(a + ((i * 7) % 7 - 3), b + ((i * 5) % 7 - 3), 8.5 + (i % 3) * 1.6, i * 31) : '')).join('');
      if (x.pakaiFoto) return s + foto(x, 'elips', 120, Y(146), 92, 92, { warnaTepi: c.aksen, tepi: 1.5 }) + blok(x, 120, Y(x.hero ? 236 : 244), 122, 27, { c: c.teksKertas, c2: c.aksen, judul: 0, ft: 'c' }); return s + blok(x, 120, Y(206), 126, 34, { c: c.teksKertas, c2: c.aksen, ft: 'c', lj: 3 });
    },
    pasir(x) {
      const { c, Y, H, k } = x, a = c.aksen, y = Y(150); let s = [.16, .32, .5].map((t, i) => `<path d="M${28 + i * 14} ${H}V${n(y)}a${92 - i * 14} ${92 - i * 14} 0 0 1 ${184 - i * 28} 0V${H}Z" fill="${campur(c.latar, a, t)}"/>`).join('') + `<path d="M70 ${H}V${n(y)}a50 50 0 0 1 100 0V${H}Z" fill="${c.kertas}"/><circle cx="202" cy="42" r="17" fill="#C9694A"/>` + daun(26, H, 96, -80, campur(a, '#5B6B4A', .55), .1) + daun(26, H, 82, -60, campur(a, c.latar, .3), .1) + daun(26, H, 72, -102, campur(a, c.latar, .3), .1);
      if (x.pakaiFoto) return s + foto(x, 'lengkung', 120, y + 8, 84, 100, { tepi: 0 }) + susunTgl(x, 120, Y(x.hero ? 244 : 254), 90, 23, c.teksKertas, '#A0522D'); return s + blok(x, 120, Y(222), 88, 28, { c: c.teksKertas, c2: '#A0522D', uj: 10, ut: 10.5 });
    },
    setaman(x) {
      const { c, Y, H, k } = x, a = c.aksen, y = Y(150); let s = ulang(17, (i) => `<path d="M${i * 15 - 7.5} ${H}l7.500 -26l7.500 26z" fill="${a}"/><path d="M${i * 15 - 3.5} ${H}l3.500 -13l3.500 13z" fill="#E7B45A"/>`) + `<path d="M46 ${H - 22}V${n(y)}a74 74 0 0 1 148 0V${H - 22}Z" fill="${c.kertas}" stroke="${a}" stroke-width="2"/><path d="M53 ${H - 22}V${n(y)}a67 67 0 0 1 134 0V${H - 22}" fill="none" stroke="#E7B45A" stroke-width="1"/>`;
      const t = [-178, -156, -134, -112, -90, -68, -46, -24, -2].map((q) => [120 + Math.cos(q * Math.PI / 180) * 76, y + Math.sin(q * Math.PI / 180) * 76, q]); s += t.map(([p, q, r]) => daun(p, q, 30, r + 60, '#6F8A4C', .24) + daun(p, q, 30, r - 60, '#8DB04C', .24)).join('') + t.map(([p, q], i) => (i % 3 === 0 ? dahlia(p, q, 15, ['#E58A2B', '#F3B23E', '#8A3B12'], 10) : i % 3 === 1 ? melati(p, q, 13, i * 40) : mawar(p, q, 12, ['#F0A8B4', '#D9687F', '#A83250'], i * 20))).join('') + [[46, H - 54], [194, H - 54]].map(([p, q]) => daun(p, q, 28, -60, '#6F8A4C', .24) + daun(p, q, 28, -120, '#8DB04C', .24) + mawar(p, q, 13, ['#F0A8B4', '#D9687F', '#A83250']) + melati(p + (p < 120 ? 17 : -17), q + 14, 10, 20)).join('');
      if (x.pakaiFoto) return s + foto(x, 'elips', 120, Y(146), 88, 88, { warnaTepi: '#E7B45A', tepi: 2 }) + susunTgl(x, 120, Y(x.hero ? 234 : 240), 118, 26, c.teksKertas, a); return s + blok(x, 120, Y(206), 118, 31, { c: c.teksKertas, c2: a, uj: 10, lj: 1.4, ft: 'c' });
    },
    kastel(x) {
      const { c, Y, H, k } = x, b = campur(c.latar, '#FFFFFF', .62), a = c.aksen, y = Y(150), z = H; const menara = (p, w, t, w2) => `<rect x="${p}" y="${n(t)}" width="${w}" height="${n(z - t)}" fill="${campur(b, a, .1)}"/><path d="M${p - 6} ${n(t)}L${p + w / 2} ${n(t - w * 1.35)}L${p + w + 6} ${n(t)}Z" fill="${w2}"/><path d="M${p + w / 2} ${n(t - w * 1.35)}v-16l13 5l-13 5" fill="${CERIA[1]}" stroke="${CERIA[1]}"/>` + ulang(3, (i) => `<rect x="${p + w / 2 - 5}" y="${n(t + 18 + i * 40)}" width="10" height="16" rx="5" fill="${campur(a, '#FFFFFF', .3)}"/>`) + ulang(5, (i) => `<circle cx="${n(p - 4 + i * (w + 8) / 4)}" cy="${n(t + 2)}" r="5" fill="#FFFFFF"/>`);
      let s = tebar(22, 240, Math.round(Y(90)), ['#FFFFFF', '#FFF1B8', campur(a, '#FFFFFF', .5)], 5) + menara(8, 34, Y(118), '#8FD0E8') + menara(198, 34, Y(118), '#F7B32B') + `<path d="M44 ${z}V${n(y)}a76 76 0 0 1 152 0V${z}Z" fill="${campur(a, '#FFFFFF', .42)}"/>` + ulang(15, (i) => { const q = Math.PI * (1 + i / 14); return `<circle cx="${n(120 + Math.cos(q) * 76)}" cy="${n(y + Math.sin(q) * 76)}" r="9" fill="${i % 2 ? '#FFFFFF' : CERIA[i % 5]}"/>`; }) + ulang(Math.ceil((z - y) / 18), (i) => [44, 196].map((p) => `<circle cx="${p}" cy="${n(y + 18 + i * 18)}" r="9" fill="${i % 2 ? CERIA[(i + 2) % 5] : '#FFFFFF'}"/>`).join('')) + `<path d="M56 ${z}V${n(y)}a64 64 0 0 1 128 0V${z}Z" fill="#FFFFFF"/>`;
      if (x.pakaiFoto) return s + foto(x, 'elips', 120, Y(148), 90, 90, { tepi: 3, warnaTepi: a, alas: '#CFEBFA' }) + blok(x, 120, Y(x.hero ? 232 : 240), 112, 30, { f: 'b', c: sampai(a, '#FFFFFF', 4.5), ct: '#3D2B3D', judul: 0, cl: '#5B52B5', tl: '#FFFFFF' }); return s + blok(x, 120, Y(212), 112, 38, { f: 'b', c: sampai(a, '#FFFFFF', 4.5), cj: '#3D2B3D', ct: '#3D2B3D', besar: 0, lj: 0, uj: 11, cl: '#5B52B5', tl: '#FFFFFF' });
    },
    kubah(x) {
      const { c, Y, H, k } = x, g = c.aksen, y = Y(156), z = H - 26, d = campur(c.latar, '#FFFFFF', .07); let s = ulang(8, (i) => ulang(Math.ceil(H / 34) + 1, (j) => bintang(i * 34 + (j % 2) * 17, j * 34, 10, campur(c.latar, g, .16), 8, .55)));
      s += `<path d="M40 ${z}V${n(y)}C40 ${n(y - 58)} 104 ${n(y - 66)} 120 ${n(y - 112)}C136 ${n(y - 66)} 200 ${n(y - 58)} 200 ${n(y)}V${z}Z" fill="${d}" stroke="${g}" stroke-width="2.200"/><path d="M48 ${z - 8}V${n(y + 2)}C48 ${n(y - 48)} 106 ${n(y - 58)} 120 ${n(y - 94)}C134 ${n(y - 58)} 192 ${n(y - 48)} 192 ${n(y + 2)}V${z - 8}Z" fill="none" stroke="${g}" stroke-width=".8"/>` + `<path d="M120 ${n(y - 128)}v14" stroke="${g}" stroke-width="2"/>` + gr(`translate(120 ${n(y - 136)}) scale(.5)`, `<path d="M8 -14a16 16 0 1 0 6 24a13 13 0 1 1 -6 -24z" fill="${g}"/>`);
      s += [[74, 22], [96, 6], [144, 6], [166, 22]].map(([p, q], i) => (x.pakaiFoto ? '' : `<path d="M${p} ${n(y - (q > 9 ? 47 : 60))}V${n(y - 40 + q * .5)}" stroke="${g}" stroke-width=".8"/>` + bintang(p, y - 35 + q * .5, 6, g, 5, .45))).join('');
      if (x.pakaiFoto) return s + foto(x, 'elips', 120, y - 6, 84, 84, { tepi: 2, warnaTepi: g, alas: campur(c.latar, g, .3) }) + susunTgl(x, 120, Y(x.hero ? 252 : 260), 124, 28, c.teks, g); return s + blok(x, 120, Y(224), 124, 34, { c: c.teks, c2: g, cj: g, uj: 10.5, ft: 'c' });
    },
    // Buku cerita
    lavender(x) {
      const { c, Y, H, k } = x, a = c.aksen, p = [a, campur(a, '#FFFFFF', .35)], z = H - (x.hero ? 70 : 0), t = z - 44; let s = `<rect x="30" y="28" width="184" height="${n(t)}" rx="8" fill="${campur(c.latar, a, .4)}"/><rect x="26" y="22" width="184" height="${n(t)}" rx="8" fill="${c.kertas}"/>` + ulang(Math.floor((t - 30) / 17), (i) => `<path d="M50 ${46 + i * 17}h148" stroke="${campur(c.kertas, a, .22)}" stroke-width="1"/>`) + `<path d="M46 22V${n(22 + t)}" stroke="#E3A0AE" stroke-width="1.200"/>` + ulang(Math.floor(t / 26), (i) => `<circle cx="36" cy="${n(40 + i * 26)}" r="4" fill="${c.latar}"/><path d="M22 ${n(40 + i * 26)}h14" stroke="${campur(a, '#000000', .2)}" stroke-width="2.500" stroke-linecap="round"/>`) + `<path d="M176 14h18v52l-9 -9l-9 9z" fill="${a}"/>`;
      if (x.pakaiFoto) s += foto(x, 'kotak', 122, 22 + t * .33, 108, t * .38, { tepi: 5, r: 2 }); const b = blok(x, 124, 22 + t * (x.pakaiFoto ? .68 : .44), 136, x.pakaiFoto ? 27 : 34, { c: c.teksKertas, c2: c.tombol, judul: x.pakaiFoto ? 0 : 1, besar: 0, fj: 'c', lj: .5, uj: 13 });
      return s + b + [[26, 6, 104], [44, -10, 88], [62, 14, 76], [212, -8, 96], [194, 9, 80], [226, 8, 70]].map(([q, r, l]) => lavender(q, z + 8, l, r, p, '#7C9C6C')).join('') + gr(`translate(44 ${n(z - 22)})`, `<path d="M-16 0q16 8 32 0v7q-16 8 -32 0z" fill="#FFFFFF"/>`);
    },
    halaman(x) {
      const { c, Y, H, k } = x, a = c.aksen, z = H - (x.hero ? 70 : 0), t = z - 48; let s = `<path d="M30 24H168L212 68V${n(24 + t)}H30Z" fill="${c.kertas}"/><path d="M168 24V60a8 8 0 0 0 8 8H212Z" fill="${campur(c.latar, a, .45)}"/><path d="M30 ${n(24 + t)}H212" stroke="${campur(c.latar, a, .5)}" stroke-width="4"/>` + `<path d="M50 ${n(24 + t * .3)}C80 ${n(24 + t * .12)} 70 ${n(24 + t * .36)} 104 ${n(24 + t * .24)}S146 ${n(24 + t * .18)} 152 ${n(24 + t * .16)}" fill="none" stroke="${c.teksKertas}" stroke-width="1.400" stroke-dasharray="4 5" stroke-linecap="round"/>` + gr(`translate(154 ${n(24 + t * .15)}) rotate(-18)`, `<path d="M0 0L36 -12L14 16L10 6Z" fill="${a}"/><path d="M10 6L36 -12L14 16Z" fill="${campur(a, '#000000', .2)}"/>`);
      if (x.pakaiFoto) s += foto(x, 'kotak', 121, 24 + t * .46, 130, t * .3, { tepi: 0, r: 8 }); else s += `<path d="M50 ${n(24 + t * .4)}h40" stroke="${a}" stroke-width="4" stroke-linecap="round"/>`; const y = 24 + t * (x.pakaiFoto ? .78 : .64), b = susun(x, 50, y, 144, (x.pakaiFoto ? 28 : 37) * k, c.teksKertas, { an: 'start' }); return s + tx(50, b.atas - 8, 11.5 * k, x.d.atas, c.teksKertas, { f: 'n', w: 700, an: 'start', maks: 140 }) + b.s + tx(50, b.bawah + 18, 12 * k, x.d.tgl, c.teksKertas, { f: 'n', w: 700, an: 'start' });
    },
    lakon(x) {
      const { c, Y, H, k } = x, a = c.aksen, g = '#E7B45A', z = H - (x.hero ? 72 : 0); let s = `<path d="M30 ${n(z - 24)}V34Q120 62 210 34V${n(z - 24)}Q120 ${n(z + 4)} 30 ${n(z - 24)}Z" fill="${c.kertas}" stroke="${g}" stroke-width="2"/>` + [[0, 1], [240, -1]].map(([p, f]) => gr(`translate(${p} 0) scale(${f} 1)`, `<path d="M0 0H62C56 70 34 110 22 ${n(H * .55)}C16 ${n(H * .7)} 18 ${n(H * .9)} 24 ${H}H0Z" fill="${a}"/><path d="M14 0C16 80 10 150 8 ${H}M34 0C32 70 22 130 14 ${n(H * .6)}" stroke="${campur(a, '#000000', .25)}" stroke-width="2" fill="none"/><path d="M62 0C56 70 34 110 22 ${n(H * .55)}" stroke="${g}" stroke-width="2.400" fill="none"/>`)).join('') + `<path d="M0 0H240V16Q225 34 210 16Q195 34 180 16Q165 34 150 16Q135 34 120 16Q105 34 90 16Q75 34 60 16Q45 34 30 16Q15 34 0 16Z" fill="${campur(a, '#000000', .16)}" stroke="${g}" stroke-width="1.500"/>`;
      const y = Y(134), gn = `<path d="M0 -62C10 -42 34 -30 36 2C38 24 24 30 24 44H-24C-24 30 -38 24 -36 2C-34 -30 -10 -42 0 -62Z" fill="${a}" stroke="${g}" stroke-width="2.400"/><path d="M0 -46V40M0 -20C14 -24 20 -14 18 -4M0 -20C-14 -24 -20 -14 -18 -4M0 4C18 0 26 8 24 18M0 4C-18 0 -26 8 -24 18" stroke="${g}" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M-12 44V26a12 12 0 0 1 24 0V44Z" fill="${c.kertas}" stroke="${g}" stroke-width="1.500"/>` + [[18, -4], [-18, -4], [24, 18], [-24, 18], [0, -30]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="3.600" fill="#F3D9A0"/>`).join('');
      s += x.pakaiFoto ? foto(x, 'elips', 120, y - 4, 96 * k, 96 * k, { warnaTepi: g, tepi: 3 }) : gr(`translate(120 ${n(y)}) scale(${n(k)})`, gn); return s + blok(x, 120, Y(x.hero ? 244 : 250), 140, 29, { c: c.teksKertas, c2: a, uj: 10.5, lj: 1, ft: 'c' });
    },
    kelas(x) {
      const { c, Y, H, k } = x, t = c.teks, z = H - (x.hero ? 62 : 0); let s = `<rect x="14" y="14" width="212" height="${n(z - 28)}" rx="8" fill="none" stroke="#C99A5B" stroke-width="10"/><g fill="none" stroke="${t}" stroke-width="1.8" stroke-linecap="round" stroke-opacity=".85"><path d="M40 60l10 -18l10 18zM180 46h22v16h-22zM191 46v16"/><path d="M44 ${n(z - 92)}q12 -16 24 0t24 0M176 ${n(z - 98)}a12 12 0 1 0 1 0M176 ${n(z - 86)}v16M60 ${n(z - 54)}h120"/></g>` + bintang(206, Y(120), 10, '#FFE08A', 5, .45) + bintang(38, Y(134), 8, '#F7B6C2', 5, .45);
      const topi = '<path d="M0 -24L46 -6L0 12L-46 -6Z" fill="#FFE08A"/><path d="M-26 4V22Q0 36 26 22V4L0 14Z" fill="#F2C84B"/><path d="M46 -6V20" stroke="#FFE08A" stroke-width="2"/><circle cx="46" cy="23" r="4" fill="#F7B6C2"/>'; s += x.pakaiFoto ? foto(x, 'kotak', 120, Y(112), 124, 84 * k, { tepi: 4, alas: '#CFEBFA' }) : gr(`translate(120 ${n(Y(106))})`, topi);
      const b = susun(x, 120, Y(x.pakaiFoto ? 214 : 206), 176, 36 * k, t, { f: 'b' }); return s + tx(120, b.atas - 4, 13 * k, x.d.atas, t, { f: 'n', w: 700, maks: 176 }) + b.s + tx(120, b.bawah + 18, 13 * k, x.d.sub || '', '#FFE08A', { f: 'n', w: 800, maks: 170 }) + tx(120, z - 32, 12 * k, x.d.tgl, t, { f: 'n', w: 700 });
    },
    gala(x) {
      const { c, Y, H, k } = x, g = c.aksen, z = H; let s = `<path d="M120 -10L214 ${n(z - 30)}H26Z" fill="${g}" fill-opacity=".13"/><path d="M120 -10L180 ${n(z - 30)}H60Z" fill="${g}" fill-opacity=".12"/>` + ulang(26, (i) => bintang((i * 67) % 236 + 2, (i * 41) % Math.round(z * .7) + 6, 1.6 + i % 3, g, 4, .3)) + `<path d="M0 ${n(z - 26)}Q120 ${n(z - 46)} 240 ${n(z - 26)}V${H}H0Z" fill="${campur(c.latar, g, .3)}"/>`; const tirai = campur(c.latar, '#A3264F', .55);
      s += [[0, 1], [240, -1]].map(([p, f]) => gr(`translate(${p} 0) scale(${f} 1)`, `<path d="M0 0H58C54 ${n(H * .3)} 40 ${n(H * .46)} 26 ${n(H * .56)}C34 ${n(H * .7)} 36 ${n(H * .86)} 38 ${H}H0Z" fill="${tirai}"/><path d="M14 0C14 ${n(H * .3)} 10 ${n(H * .5)} 12 ${H}M34 0C32 ${n(H * .3)} 22 ${n(H * .44)} 18 ${n(H * .56)}" stroke="${campur(tirai, '#000000', .3)}" stroke-width="2.400" fill="none"/><rect x="0" y="${n(H * .55)}" width="30" height="7" rx="3" fill="${g}"/>`)).join('') + `<path d="M0 0H240V18Q220 40 200 18Q180 40 160 18Q140 40 120 18Q100 40 80 18Q60 40 40 18Q20 40 0 18Z" fill="${campur(tirai, '#000000', .18)}" stroke="${g}" stroke-width="1.500"/>`;
      s += x.pakaiFoto ? foto(x, 'elips', 120, Y(122), 92 * k, 92 * k, { warnaTepi: g, tepi: 2.5, alas: campur(c.latar, g, .3) }) : gr(`translate(120 ${n(Y(112))})`, bintang(0, 0, 34, g, 5, .46) + bintang(0, 0, 20, campur(g, '#FFFFFF', .5), 5, .46)); return s + blok(x, 120, Y(x.hero ? 226 : 232), 146, 34, { c: c.teks, c2: g, cj: g, ft: 'c', ut: 12.5 });
    }
  };
  function susunTgl(x, cx, cy, maks, uk, c, c2) { const b = susun(x, cx, cy, maks, uk * x.k, c, { c2 }); return b.s + tx(cx, b.bawah + 17 * x.k, 11 * x.k, x.d.tgl, c, { w: 600, maks, ls: .4 }); }
  /** Judul besar ala sampul majalah untuk lima tema. */
  function majalah(x, Y, k, z, c, a, kanan, tengah) {
    const d = x.d, an = tengah ? 'middle' : 'start', p = tengah ? 120 : 18; const b1 = d.n2 ? d.n1 : (d.dua || d.n1), b2 = d.n2 ? '& ' + d.n2 : '';
    let s = tx(p, Y(26) + (tengah ? 6 : 0), 10 * k, d.atas.toUpperCase(), c, { f: 'n', w: 700, ls: 2, an, maks: 204 });
    if (b2) { const u = Math.min(muat(b1, 52 * k, 204, 'c', 700), muat(b2, 44 * k, 204, 'c', 700) * 1.1); s += tx(p, Y(68) + 2, u, b1, c, { w: 700, an }) + tx(tengah ? 120 : 222, Y(106), u * .84, b2, a, { w: 600, an: tengah ? 'middle' : 'end' }); } else s += tx(p, Y(84), muat(b1, 56 * k, 204, 'c', 700), b1, c, { w: 700, an });
    return s + `<path d="M18 ${n(z - 40)}h204" stroke="${c}" stroke-width=".9"/>` + tx(tengah ? 120 : 18, z - 20, 13 * k, d.tgl, c, { w: 600, an, ls: .6 }) + (tengah ? '' : tx(222, z - 20, 10 * k, 'EDISI ISTIMEWA', c, { f: 'n', w: 700, an: 'end', ls: 1.4 }));
  }

  // ---------- Turunan warna ----------
  function warnaTema(t, i) {
    const w = (t.warna && (t.warna[i] || t.warna[0])) || {}; const c = { latar: w.latar || '#FFF9F3', teks: w.teks || '#4A2F38', aksen: w.aksen || '#B5536B' };
    c.gelap = terang(c.latar) < .2 && terang(c.teks) > .4; c.panel = t.panel || (t.motif === 'kawung' ? '#FBF1DE' : '');
    c.tombol = w.tombol || (c.gelap ? c.aksen : sampai(c.aksen, '#FFFFFF', 4.6)); c.teksTombol = kontras('#FFFFFF', c.tombol) >= 4.5 ? '#FFFFFF' : '#241A14'; c.teksAksen = kontras('#FFFFFF', c.aksen) >= 4.5 ? '#FFF6EA' : '#2A1D22';
    c.kertas = c.gelap ? campur(c.latar, '#FFFFFF', .93) : campur(c.latar, '#FFFFFF', .78); c.teksKertas = c.gelap ? sampai(c.latar, c.kertas, 7) : sampai(c.teks, c.kertas, 7);
    // Warna untuk isi undangan
    const d = c.panel || c.latar;
    if (c.gelap && !c.panel) Object.assign(c, { isi1: c.latar, isi2: campur(c.latar, '#FFFFFF', .055), kartu: campur(c.latar, '#FFFFFF', .11), isiTeks: c.teks, judul: sampai(c.aksen, campur(c.latar, '#FFFFFF', .11), 4.6), tepi: campur(c.latar, c.aksen, .4), slot: campur(c.latar, c.aksen, .22) });
    else { const tm = t.motif === 'mawar' && i === 0; Object.assign(c, { isi1: tm ? '#FFF9F3' : campur(d, '#FFFFFF', .7), isi2: campur(d, '#FFFFFF', c.panel ? 0 : .12), kartu: '#FFFFFF', isiTeks: tm ? '#4A2F38' : sampai(c.teks, d, 7), judul: sampai(c.tombol, d, 4.6), tepi: campur(d, c.aksen, .24), slot: campur(d, c.aksen, .16) }); }
    return c;
  }

  // ---------- Data sampul dari isi undangan ----------
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const ATAS = { Wedding: 'The Wedding of', Lamaran: 'Lamaran', 'Ulang Tahun': 'Yuk, rayakan bersama!', Pitonan: 'Syukuran Pitonan', Umum: 'Undangan' };
  function dataSampul(jenis, isi, tanggal) {
    isi = isi || {}; const p = isi.profil || {}, t = tanggal ? tanggal.split('-') : null;
    const d = { atas: (isi.sampul && isi.sampul.judul) || ATAS[jenis] || 'Undangan', n2: '', dua: '', lencana: '', sub: '', tgl: t ? `${+t[2]} ${BLN[+t[1] - 1]} ${t[0]}` : 'Tanggal acara', tgt: t ? `${t[2]} \u00b7 ${t[1]} \u00b7 ${t[0]}` : '00 \u00b7 00 \u00b7 0000', angka: t ? [t[2], t[1], t[0].slice(2)] : ['00', '00', '00'] };
    if (jenis === 'Wedding' || jenis === 'Lamaran') { d.n1 = (p.a && p.a.panggilan) || 'Nama'; d.n2 = (p.b && p.b.panggilan) || 'Pasangan'; }
    else if (jenis === 'Ulang Tahun') { d.n1 = p.panggilan || 'Nama'; d.lencana = p.usia ? p.usia + ' Tahun' : ''; }
    else if (jenis === 'Pitonan') { const o = [p.ayah, p.ibu].filter(Boolean).join(' & '); if (p.bayi) { d.n1 = p.bayi; d.sub = o; } else { d.n1 = 'Keluarga'; d.dua = o || 'Nama Orang Tua'; } }
    else { d.n1 = p.judul || 'Judul Acara'; d.sub = p.penyelenggara || ''; }
    return d;
  }
  const CONTOH = {
    Wedding: { profil: { a: { panggilan: 'Rina' }, b: { panggilan: 'Dimas' } } }, Lamaran: { profil: { a: { panggilan: 'Rina' }, b: { panggilan: 'Dimas' } } },
    'Ulang Tahun': { profil: { panggilan: 'Nara', usia: '5' } }, Pitonan: { profil: { ayah: 'Dimas', ibu: 'Rina' } }, Umum: { sampul: { judul: 'Pesta Perpisahan' }, profil: { judul: 'Kelas 6A', penyelenggara: 'Sampai jumpa lagi!' } }
  };

  const KISI = { 'Klasik tengah': ['mawar', 'cincin', 'kawung', 'balon', 'kencana'], 'Foto penuh': ['dahlia', 'hening', 'kawi', 'kebun', 'lentera'], Majalah: ['peony', 'lembar', 'parijoto', 'koran', 'satin'], 'Kartu bertumpuk': ['anyelir', 'janji', 'janur', 'stiker', 'amplop'], 'Bingkai lengkung': ['melati', 'pasir', 'setaman', 'kastel', 'kubah'], 'Buku cerita': ['lavender', 'halaman', 'lakon', 'kelas', 'gala'] };
  const GAYA = ['Bunga', 'Minimalis', 'Jawa', 'Ceria', 'Emas'];
  const motifDari = (tl, g) => (KISI[tl] || KISI['Klasik tengah'])[Math.max(0, GAYA.indexOf(g))];
  /** Tema yang sampul katalognya memakai foto. Sisanya tampil tanpa foto. */
  const BERFOTO = { mawar: 1, dahlia: 1, hening: 1, kawi: 1, kebun: 1, lentera: 1, peony: 1, lembar: 1, parijoto: 1, koran: 1, satin: 1 };

  /** Tanggal untuk undangan contoh: 12 Juni berikutnya, minimal dua bulan lagi. */
  function tanggalContoh() { const d = new Date(Date.now() + 60 * 864e5), y = d.getFullYear(); return (d > new Date(y, 5, 12) ? y + 1 : y) + '-06-12'; }

  let _uid = 0;
  /**
   * Menggambar sampul. o = { warna, tinggi, hero, foto, modeFoto, jenis, isi, tanggal, ornamen(id) }
   */
  function sampul(t, o = {}) {
    const H = Math.round(o.tinggi || 360), c = warnaTema(t, o.warna || 0), jenis = o.jenis || t.jenis_acara, f = (H - (o.hero ? 74 : 0)) / 360;
    const motif = M[t.motif] ? t.motif : motifDari(t.tata_letak, t.gaya); const fj = /Baloo/.test(t.font) ? 'b' : /^Nunito/.test(t.font) ? 'n' : 'c';
    const x = { H, c, jenis, f: fj, hero: !!o.hero, foto: o.foto || '', pakaiFoto: o.modeFoto === undefined ? !!BERFOTO[motif] : !!o.modeFoto, d: dataSampul(jenis, o.isi || CONTOH[jenis], o.tanggal || (o.isi ? '' : tanggalContoh())), Y: (v) => v * f, k: Math.max(1, Math.min(1.24, f)), uid: (++_uid).toString(36), urut: 0 };
    if (t.urutan > 30 || !t.bawaan) x.f = fj; const g = M[motif](x); const orn = t.ornamen || {}, u = (id) => (o.ornamen ? o.ornamen(id) : '');
    let lap = ''; const gbr = (id, a, b, s, fx, fy) => (u(id) ? `<g transform="translate(${a} ${b}) scale(${fx} ${fy})"><image href="${es(u(id))}" width="${s}" height="${s}" preserveAspectRatio="xMinYMin meet"/></g>` : '');
    if (orn.sudut_atas) lap += gbr(orn.sudut_atas, 0, 0, 84, 1, 1) + gbr(orn.sudut_atas, 240, 0, 84, -1, 1); if (orn.sudut_bawah) lap += gbr(orn.sudut_bawah, 0, H, 84, 1, -1) + gbr(orn.sudut_bawah, 240, H, 84, -1, -1);
    const alas = orn.latar && u(orn.latar) ? `<image href="${es(u(orn.latar))}" width="240" height="${H}" preserveAspectRatio="xMidYMid slice"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 ${H}" role="img" aria-label="${es((o.isi ? 'Sampul undangan ' : 'Sampul tema ' + t.nama + ' ') + (o.isi ? judul(jenis, o.isi) : ''))}" class="sampul"><rect width="240" height="${H}" fill="${c.latar}"/>${alas}${g}${lap}</svg>`;
  }
  function judul(jenis, isi) { const d = dataSampul(jenis, isi); return d.n2 ? d.n1 + ' & ' + d.n2 : [d.n1, d.dua].filter(Boolean).join(' ') + (d.lencana ? ' ' + d.lencana : ''); }

  // ---------- Hiasan di isi undangan ----------
  const bungaKecil = (t, c, x, y, r) => { const p = keluargaWarna(c.aksen); switch (t.motif) { case 'mawar': return mawar(x, y, r, ['#E9A9AE', '#D9808C', '#B5536B']); case 'dahlia': return dahlia(x, y, r * 1.15, ['#E4572E', '#F58A5B', '#FFD27A'], 10); case 'peony': return peony(x, y, r, p); case 'anyelir': return anyelir(x, y, r, [p[1], p[2], p[0]]); case 'melati': return melati(x, y, r * 1.15, 0, '#FFFFFF', '#F2C84B') + `<circle cx="${x}" cy="${y}" r="${n(r * 1.1)}" fill="none" stroke="${campur(c.aksen, '#FFFFFF', .5)}"/>`; case 'setaman': case 'janur': return dahlia(x, y, r * 1.1, ['#E58A2B', '#F3B23E', '#8A3B12'], 10); default: return mawar(x, y, r, p); } };
  function tanda(t, c, x, y, r) {
    if (t.motif === 'lavender') return lavender(x, y + r, r * 2.2, 0, [c.aksen, campur(c.aksen, '#FFFFFF', .35)], '#7C9C6C');
    if (t.gaya === 'Bunga' || t.motif === 'setaman' || t.motif === 'janur') return bungaKecil(t, c, x, y, r); if (t.gaya === 'Jawa') return kawung(x, y, r / 15, c.judul); if (t.gaya === 'Ceria') return bintang(x, y, r * 1.05, CERIA[1], 5, .5) + hati(x, y - 1, r * .035, '#FFFFFF');
    if (t.gaya === 'Emas') return bintang(x, y, r * 1.05, c.judul, 8, .5) + `<circle cx="${x}" cy="${y}" r="${n(r * .2)}" fill="${c.isi1}"/>`; return `<circle cx="${n(x - r * .26)}" cy="${y}" r="${n(r * .52)}" fill="none" stroke="${c.judul}" stroke-width="1.5"/><circle cx="${n(x + r * .26)}" cy="${y}" r="${n(r * .52)}" fill="none" stroke="${c.judul}" stroke-width="1.5"/>`;
  }
  /** Pembatas kecil di atas judul bagian. */
  function pembatas(t, i, ornamen) {
    const c = warnaTema(t, i), id = t.ornamen && t.ornamen.pembatas, u = id && ornamen ? ornamen(id) : ''; if (u) return `<img src="${es(u)}" alt="" class="upembatas" width="150">`;
    const daunan = t.gaya === 'Bunga' || t.motif === 'setaman' || t.motif === 'janur', h = t.motif === 'mawar' ? ['#8FA58A', '#B4C4AC'] : ['#7C9C6C', '#A9C19F'];
    const sisi = daunan ? daun(60, 17, 40, 180, h[0], .18) + daun(60, 17, 28, 205, h[1], .18) + daun(90, 17, 40, 0, h[0], .18) + daun(90, 17, 28, -25, h[1], .18) : t.gaya === 'Ceria' ? ulang(4, (k) => `<circle cx="${14 + k * 12}" cy="${17 + (k % 2 ? -4 : 4)}" r="3.500" fill="${CERIA[(k + 2) % 5]}"/><circle cx="${136 - k * 12}" cy="${17 + (k % 2 ? 4 : -4)}" r="3.500" fill="${CERIA[k % 5]}"/>`) : `<path d="M8 17H54M96 17H142" stroke="${c.judul}" stroke-width="1.200"/><circle cx="8" cy="17" r="2" fill="${c.judul}"/><circle cx="142" cy="17" r="2" fill="${c.judul}"/>`;
    return `<svg aria-hidden="true" class="upembatas" width="150" height="34" viewBox="0 0 150 34">${sisi}${tanda(t, c, 75, 17, 14)}</svg>`;
  }
  const penanda = (t, i) => `<svg aria-hidden="true" width="34" height="34" viewBox="-17 -17 34 34">${tanda(t, warnaTema(t, i), 0, 0, 14)}</svg>`;
  /** Rangkaian di sudut bagian penutup. */
  function sudut(t, i) {
    const c = warnaTema(t, i), p = keluargaWarna(c.aksen); let s;
    if (t.motif === 'mawar') s = sMawar(0, 0, 1, 1, 1);
    else if (t.gaya === 'Bunga' || t.motif === 'setaman' || t.motif === 'janur') s = rangkai(0, 0, 1, 1, 1, bungaKecil(t, c, 66, 22, 14) + bungaKecil(t, c, 22, 68, 15) + bungaKecil(t, c, 30, 28, 25), ['#8FA58A', '#6F8A6C'], [p[0], '#F3DFA8']);
    else if (t.gaya === 'Jawa') s = `<path d="M0 0H92Q60 18 46 46Q18 60 0 92Z" fill="${c.aksen}"/><path d="M0 0H76Q50 14 38 38Q14 50 0 76Z" fill="none" stroke="#E7B45A" stroke-width="2"/>` + kawung(22, 22, .8, '#F3D9A0');
    else if (t.gaya === 'Ceria') s = tebar(14, 100, 90, CERIA, 5) + bintang(28, 28, 18, CERIA[1], 5, .5) + `<circle cx="64" cy="20" r="9" fill="${CERIA[0]}"/><circle cx="18" cy="66" r="8" fill="${CERIA[2]}"/>`;
    else if (t.gaya === 'Emas') s = [8, 30, 56, 82].map((a, k) => daun(4, 4, 84 - k * 5, a, k % 2 ? c.judul : campur(c.judul, c.isi1, .35), .13)).join('') + bintang(70, 70, 8, c.judul);
    else s = `<g fill="none" stroke="${c.judul}" stroke-width="1.500" stroke-linecap="round"><path d="M6 6C40 20 70 50 84 92M30 20q18 -10 32 2q-18 10 -32 -2M50 40q22 -6 32 8q-22 6 -32 -8M30 20q-10 16 2 30q10 -14 -2 -30M50 40q-12 14 -2 30q12 -14 2 -30"/></g>`;
    return `<svg aria-hidden="true" viewBox="0 0 120 120">${s}</svg>`;
  }

  // ---------- 30 tema bawaan ----------
  const w4 = (s) => s.split('|').map((q) => { const [nama, latar, teks, aksen, tombol] = q.split(','); const o = { nama, latar: '#' + latar, teks: '#' + teks, aksen: '#' + aksen }; if (tombol) o.tombol = '#' + tombol; return o; });
  const CG = 'Cormorant Garamond, Nunito', BN = 'Baloo 2, Nunito';
  const BAWAAN = [
    ['mawar-pagi', 'Mawar Pagi', 'Wedding', 'mawar', CG, 'Mawar,FBEDE9,6A2E3C,B5536B,9A3F56|Daun,EAF0E6,34452F,5E7A57,4B6645|Langit,E9EEF6,2C3C58,4E6C9A,3F5A86|Madu,FBF2DC,5A4320,9A6B1F,80560F'],
    ['garis-putih', 'Garis Putih', 'Wedding', 'cincin', CG, 'Putih,FDFDFB,3B3A38,8A8378|Gading,F6F0E6,4A3B2C,A07A4E|Sage,EDF1EA,2F3B2E,6B8265|Kabut,EEF0F6,2C3242,64708F'],
    ['sekar-jagad', 'Sekar Jagad', 'Wedding', 'kawung', CG, 'Sogan,4A2A1C,3B1F16,8A3B22|Hijau,1E3A34,1F332E,2F6B57|Marun,5A1F2E,45182A,8E2F45|Wedel,22305A,1C2748,35518C'],
    ['balon-pelangi', 'Balon Pelangi', 'Ulang Tahun', 'balon', BN, 'Langit,CFEBFA,3D2B3D,E8556D,C23A52|Mentari,FFF1C2,4A3420,E06A2B,B54A12|Permen,FBDCE6,4A2A3D,C8326B,B02A5E|Anggur,E2DAF8,35295A,6C63C7,574EB0'],
    ['malam-kencana', 'Malam Kencana', 'Wedding', 'kencana', CG, 'Malam,12203E,FBF3DF,E3BE74|Anggur,35162C,FBEFE6,E6B97E|Zamrud,12302A,F3F5E4,DDBE76|Arang,262626,F7F2E8,D9B66F'],
    ['padang-dahlia', 'Padang Dahlia', 'Wedding', 'dahlia', CG, 'Terakota,F3E6D6,5A2A1E,7E2A22|Zaitun,EEF0E0,2F3A24,4A5B2E|Senja,F6E3E8,4F2338,7A2B4F|Laut,E3EEF2,1F3A4A,1F5267'],
    ['ruang-hening', 'Ruang Hening', 'Wedding', 'hening', CG, 'Batu,F5F2EC,3B372F,8C7B62|Kabut,EEF1F4,2B3642,5D7893|Sage,EFF2EA,2F3A2C,6E8560|Tanah,F7EEE8,4A2F25,A4674B'],
    ['lereng-kawi', 'Lereng Kawi', 'Wedding', 'kawi', CG, 'Hutan,F2EFDD,27392C,2F5A45|Senja,F8E9DA,4A2518,8A3B22|Nila,E9EDF3,1E2B45,2B4370|Manggis,F3E6EC,3E1B33,6B2C55'],
    ['pesta-kebun', 'Pesta Kebun', 'Ulang Tahun', 'kebun', BN, 'Langit,D6EFF7,2F3B33,D9472B|Pagi,FFF0CC,4A3420,C2501F|Semi,E2F3D6,2C3B26,B8336A|Ungu,E8E1FA,33275A,6A54C4'],
    ['cahaya-lentera', 'Cahaya Lentera', 'Wedding', 'lentera', CG, 'Malam,1B1D33,FBF1DE,E7B45A|Bata,3A1A18,FCEFE2,EBB565|Hutan,16302A,F4F3E2,E2BC66|Plum,2E1A35,F8EDF4,E6B873'],
    ['surat-peony', 'Surat Peony', 'Wedding', 'peony', CG, 'Merah Muda,FDF1F3,5B2740,C05A80|Persik,FEF2EA,5A3022,CC6B48|Ungu,F6F0FA,3F2A5C,8A63B5|Anggur,F9EEF0,4D1A2C,9C3350'],
    ['lembar-utama', 'Lembar Utama', 'Wedding', 'lembar', CG, 'Kertas,FAF8F4,26231F,B4472E|Biru,F4F7FA,1F2A3A,2F6690|Hijau,F5F8F2,24301F,4C7A43|Abu,F3F3F2,232323,6A6A6A'],
    ['kidung-parijoto', 'Kidung Parijoto', 'Wedding', 'parijoto', CG, 'Parijoto,FBF0EE,43202E,A83A5C|Sogan,FAF1E2,3B2416,8A4B22|Lumut,F3F3E4,2C3520,5F6F2E|Nila,EFF1F7,1F2A4A,3A4F8A'],
    ['koran-pesta', 'Koran Pesta', 'Ulang Tahun', 'koran', BN, 'Kertas,F8F1E1,2E2A26,D9472B|Mint,E6F5EE,22332D,C2336B|Biru,E5F1FA,20304A,D0501F|Muda,FCE9EE,40222F,5B52B5'],
    ['satin-hitam', 'Satin Hitam', 'Wedding', 'satin', CG, 'Hitam,17130F,F8F0E1,D9B36C|Navy,111A2B,F3F0E6,D6B877|Burgundi,2B0F17,FBEDEA,E0B07A|Hijau,0F231D,EFF3E6,CFB76F'],
    ['kotak-anyelir', 'Kotak Anyelir', 'Wedding', 'anyelir', CG, 'Merah Muda,FBE6EA,54243A,C04A73|Koral,FDE8DF,5A2A1E,D0593C|Lilac,ECE4F6,3A2A57,7F5CB0|Mentega,FBF1D6,4C3A16,B7801F'],
    ['kartu-janji', 'Kartu Janji', 'Lamaran', 'janji', CG, 'Krem,F4EDE3,42352A,B08558|Biru,E7EDF3,24344A,5B82AA|Mawar,F8E8EA,4C2733,BE6A80|Sage,E9EFE5,2C3B2A,71906A'],
    ['janur-ayu', 'Janur Ayu', 'Pitonan', 'janur', CG, 'Janur,FBE7A6,4B3208,8A5A10|Pandan,E4EFC4,2F3F14,5E7A22|Kunyit,FBD9A0,4E2A0A,A34E12|Melati,FBF7E6,3E3A1E,7A6A22'],
    ['stiker-riang', 'Stiker Riang', 'Ulang Tahun', 'stiker', BN, 'Ungu,B9A6F0,2E2356,6A3FC0|Toska,9EDDD2,17403A,0F766A|Koral,FFB9A3,55231A,C8412B|Biru,A9D3F5,1B3656,2563A8'],
    ['amplop-emas', 'Amplop Emas', 'Lamaran', 'amplop', CG, 'Malam,1F2438,F8F0DE,D4A853|Marun,3F1522,FBEDE4,DDB061|Hijau,17332B,F3F4E3,D2AE5C|Kopi,33241B,F9EFE2,D8AC62'],
    ['gerbang-melati', 'Gerbang Melati', 'Lamaran', 'melati', CG, 'Daun,C9D9BE,2F4A33,5F8660|Embun,CFE0E6,24414C,4C7C8C|Muda,F0D6D8,4F2A34,A8586B|Gading,EBE0C4,4A3B1E,8F7434'],
    ['lengkung-pasir', 'Lengkung Pasir', 'Lamaran', 'pasir', CG, 'Pasir,F0E1CF,5A3F2C,B5825A|Tanah Liat,F3DDD2,57301F,B8654A|Zaitun,E8E8D2,3C4226,87895A|Debu,E6E1E6,3E3445,8A7594'],
    ['kembang-setaman', 'Kembang Setaman', 'Pitonan', 'setaman', CG, 'Krem,F7E9CF,4A2414,9A3B22|Hijau,DFEBD0,28391C,44672C|Muda,F9DFE0,4C2030,A83A5C|Biru,D8E6EE,1C3347,2F5E86'],
    ['kastel-gula', 'Kastel Gula', 'Ulang Tahun', 'kastel', BN, 'Merah Muda,FBD3E1,4A2340,D6337C|Biru,CBE7F8,1F3A57,2B73B8|Mint,CDEFE2,1B4238,16806A|Lilac,DDD2F7,33255A,6B4CC4'],
    ['kubah-bintang', 'Kubah Bintang', 'Wedding', 'kubah', CG, 'Malam,16233F,F7F0DF,DDB86A|Zamrud,0F3530,F1F5E6,D9BB6C|Ungu,2A1E45,F5EFFA,E0BC78|Bata,44201B,FCF0E4,E6B466'],
    ['catatan-lavender', 'Catatan Lavender', 'Lamaran', 'lavender', CG, 'Lavender,E5DDF4,3A2A5A,7C5FB5|Merah Muda,F6DCE4,4F2438,B5577E|Biru,D9E4F3,22355A,5276B0|Hijau,DCE9DA,27402C,5B8560'],
    ['halaman-baru', 'Halaman Baru', 'Umum', 'halaman', CG, 'Krem,F1E7D8,3B3127,C0703C|Biru,DCE8F1,1F3347,2F78AE|Hijau,DFEADB,26382A,4E8A56|Abu,E6E6E8,2B2B30,6A6F85'],
    ['lakon-pitonan', 'Lakon Pitonan', 'Pitonan', 'lakon', CG, 'Merah,F6E7CC,45190F,9A2F22|Hijau,ECEBD0,24361F,2F5E3C|Nila,E6E8EF,1E2747,2E4480|Ungu,EFE3EE,3B1B3F,6C2F74'],
    ['album-kelas', 'Album Kelas', 'Umum', 'kelas', BN, 'Papan,2F5D50,F1F7F1,FFE08A|Biru,2C3C58,F0F4FB,FFD98A|Cokelat,5A3B2C,FBF1E8,FFDD95|Ungu,4B3A6B,F5F0FB,FFE08A'],
    ['gala-malam', 'Gala Malam', 'Umum', 'gala', CG, 'Malam,1A1428,FAF1E4,E5BC6B|Navy,101C33,F3F2EA,DDBB72|Anggur,2C0F1F,FCEEF0,E8B877|Arang,1E1E1E,F6F2EA,DDB868']
  ].map(([id_tema, nama, jenis_acara, motif, font, w], i) => { let tl, g; for (const k in KISI) { const j = KISI[k].indexOf(motif); if (j >= 0) { tl = k; g = GAYA[j]; } } return { id_tema, nama, jenis_acara, tata_letak: tl, gaya: g, motif, warna: w4(w), font, ornamen: {}, sampul_url: '', urutan: i + 1, aktif: true, bawaan: true }; });

  /** Warna nama tamu dan tombol di kaki sampul, menyesuaikan latar tiap motif. */
  function kaki(t, i) {
    const c = warnaTema(t, i), m = M[t.motif] ? t.motif : motifDari(t.tata_letak, t.gaya); const k = { teks: c.teks, alas: '', tombol: c.tombol, teksTombol: c.teksTombol };
    if (m === 'kawung') k.alas = c.panel; if (m === 'balon') k.alas = 'rgba(255,255,255,.82)'; if (m === 'janur') k.alas = 'rgba(255,255,255,.7)';
    if (m === 'dahlia' || m === 'kawi') Object.assign(k, { teks: c.teksAksen, tombol: '#FFF6EA', teksTombol: sampai(c.aksen, '#FFF6EA', 4.6) });
    if (['mawar', 'setaman', 'lavender', 'anyelir', 'kastel', 'janji'].includes(m)) k.alas = 'rgba(' + rgb(['setaman', 'kastel'].includes(m) ? c.kertas : c.latar).join(',') + ',.82)';
    if (['melati', 'pasir', 'setaman', 'kastel', 'kebun'].includes(m)) k.teks = c.teksKertas; return k;
  }
  /** Gambar pengganti foto di undangan contoh. */
  function ilustrasi(t, i, n, jenis, w = 200, h = 250) {
    const c = warnaTema(t, i), x = { c, jenis: jenis || t.jenis_acara, foto: '', uid: 'i' + (++_uid).toString(36), urut: 0 }; const alas = c.slot; let s = `<rect width="${w}" height="${h}" fill="${alas}"/>`;
    if (n === 'berdua' || n % 3 === 0) { const z = Math.min(w / 92, h / 78) * .94; s += gr(`translate(${n === 'berdua' ? 0 : 0} 0)`, `<circle cx="${w / 2}" cy="${n2(h * .56)}" r="${n2(Math.min(w, h) * .42)}" fill="${campur(alas, c.gelap ? '#FFFFFF' : c.aksen, .16)}"/>`) + gr(`translate(${n2(w / 2 - 46 * z)} ${n2(h - 78 * z)}) scale(${n2(z)})`, x.jenis === 'Ulang Tahun' ? anak(c.aksen) : x.jenis === 'Umum' ? ramai(c.aksen) : pasangan(c.aksen)); }
    else if (n === 'a' || n === 'b') { const z = Math.min(w / 60, h / 78) * .98; const d = n === 'a' ? pasangan(c.aksen).slice(pasangan(c.aksen).indexOf('<path d="M42 90')) : pasangan(c.aksen).slice(0, pasangan(c.aksen).indexOf('<path d="M42 90')); s += gr(`translate(${n2(w / 2 - (n === 'a' ? 63 : 30) * z)} ${n2(h - 80 * z)}) scale(${n2(z)})`, d); }
    else s += gr(`translate(${n2(w / 2)} ${n2(h / 2)})`, tanda(t, c, 0, 0, Math.min(w, h) * .26)) + gr(`translate(${n2(w * .2)} ${n2(h * .22)})`, tanda(t, c, 0, 0, Math.min(w, h) * .09)) + gr(`translate(${n2(w * .82)} ${n2(h * .8)})`, tanda(t, c, 0, 0, Math.min(w, h) * .1));
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
  }
  const n2 = n;
  /** Gambar 1200 x 630 untuk pratinjau link di WhatsApp. */
  function kartuOG(t, o = {}) {
    const c = warnaTema(t, o.warna || 0), jenis = o.jenis || t.jenis_acara, d = dataSampul(jenis, o.isi || CONTOH[jenis], o.tanggal || (o.isi ? '' : tanggalContoh())), f = /Baloo/.test(t.font) ? 'b' : 'c'; const g = c.gelap && !c.panel, alas = g ? campur(c.latar, '#FFFFFF', .05) : campur(c.panel || c.latar, '#FFFFFF', .35), tk = g ? c.teks : sampai(c.teks, alas, 7), jd = sampai(c.tombol, alas, 4.6);
    const s = sampul(t, Object.assign({}, o, { tinggi: 360, hero: false })).replace('<svg ', '<svg x="92" y="45" width="360" height="540" '); const b = o.katalog ? [t.nama] : d.n2 ? [d.n1, '& ' + d.n2] : d.dua ? [d.n1, d.dua] : [d.n1]; const atas = o.katalog ? 'TEMA UNDANGAN ' + t.jenis_acara.toUpperCase() : 'UNDANGAN ' + (jenis === 'Wedding' ? 'PERNIKAHAN' : jenis.toUpperCase()); const u = Math.min(...b.map((z) => muat(z, 104, 600, f, 700))), y0 = 300 - (b.length - 1) * u * .5;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630"><rect width="1200" height="630" fill="${alas}"/><circle cx="1130" cy="80" r="190" fill="${campur(alas, c.aksen, .12)}"/><circle cx="1010" cy="640" r="130" fill="${campur(alas, c.aksen, .08)}"/><rect x="80" y="33" width="384" height="564" rx="26" fill="#FFFFFF"/><clipPath id="og"><rect x="92" y="45" width="360" height="540" rx="18"/></clipPath><g clip-path="url(#og)">${s}</g>` +
      tx(530, y0 - u * .85, 26, atas, jd, { f: 'n', w: 800, an: 'start', ls: 3, maks: 600 }) + b.map((z, i) => tx(526, y0 + u * .2 + i * u * .98, u, z, tk, { f, w: 700, an: 'start' })).join('') + tx(530, y0 + (b.length - 1) * u * .98 + u * .2 + 62, 34, o.katalog ? '4 pilihan warna. Lihat contohnya di sini.' : d.lencana ? d.lencana + (o.tanggal ? ' \u00b7 ' + d.tgl : '') : d.tgl, tk, { f: 'n', w: 700, an: 'start', maks: 600 }) + tx(530, 566, 22, 'DNCK INVITATION', jd, { f: 'b', w: 800, an: 'start', ls: 1 }) + '</svg>';
  }

  G.Tema = { tanggalContoh, kaki, ilustrasi, kartuOG, BAWAAN, KISI, GAYA, TATA_LETAK: Object.keys(KISI), BERFOTO, CONTOH, ATAS, BLN, sampul, judul, dataSampul, warnaTema, pembatas, penanda, sudut, motifDari, kontras, campur, sampai, terang, es };
})(typeof window !== 'undefined' ? window : globalThis);

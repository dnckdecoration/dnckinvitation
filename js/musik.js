/**
 * Musik undangan. Tiga lagu bawaan dimainkan langsung oleh browser (bukan rekaman),
 * jadi bebas lisensi dan tidak menambah kuota. Lagu lain memakai alamat berkas MP3.
 */
(function (G) {
  'use strict';
  const LAGU = {
    'kotak-musik': { ketuk: 0.36, jenis: 'kotak', nada: [76, 0, 79, 0, 84, 0, 83, 79, 81, 0, 77, 0, 72, 0, 74, 0, 76, 0, 79, 0, 88, 0, 86, 83, 84, 0, 79, 0, 76, 0, 0, 0, 77, 0, 81, 0, 84, 0, 86, 84, 83, 0, 79, 0, 74, 0, 79, 0, 81, 0, 84, 0, 83, 0, 79, 77, 76, 0, 74, 0, 72, 0, 0, 0], bas: [60, 57, 65, 67, 60, 67, 57, 60, 65, 62, 67, 59, 65, 67, 60, 60] },
    petikan: { ketuk: 0.3, jenis: 'petik', nada: [64, 67, 71, 76, 71, 67, 64, 67, 60, 64, 67, 72, 67, 64, 60, 64, 62, 66, 69, 74, 69, 66, 62, 66, 59, 62, 67, 71, 67, 62, 59, 62, 64, 67, 72, 79, 76, 72, 67, 64, 65, 69, 72, 77, 72, 69, 65, 69, 62, 67, 71, 74, 79, 74, 71, 67, 60, 64, 67, 72, 76, 72, 67, 64], bas: [52, 52, 48, 48, 50, 50, 55, 55, 48, 48, 53, 53, 55, 55, 48, 48] },
    gamelan: { ketuk: 0.42, jenis: 'logam', nada: [62, 0, 64, 67, 69, 0, 67, 64, 62, 0, 69, 0, 72, 69, 67, 0, 64, 0, 67, 69, 72, 0, 74, 72, 69, 0, 67, 0, 64, 67, 62, 0, 74, 0, 72, 69, 67, 0, 69, 72, 74, 0, 76, 0, 74, 72, 69, 0, 67, 0, 69, 67, 64, 0, 62, 64, 67, 0, 64, 0, 62, 0, 0, 0], bas: [50, 55, 57, 50, 52, 57, 55, 50, 50, 57, 50, 57, 55, 52, 55, 50] }
  };
  let audio = null, sumber = '', main = false, pendengar = [], cache = {};
  const SR = 22050, hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  /** Merender satu lagu menjadi WAV 16-bit mono (berulang mulus). Murni hitungan, tanpa WebAudio. */
  function render(nama) {
    if (cache[nama]) return cache[nama]; const L = LAGU[nama], ekor = 2.8, dur = L.nada.length * L.ketuk, n = Math.floor((dur + ekor) * SR), buf = new Float32Array(n);
    const denting = (m, t0, jenis, kuat, lama) => {
      const P = jenis === 'kotak' ? [[1, 1], [2, .35], [4, .12]] : jenis === 'logam' ? [[1, 1], [2.76, .28], [5.4, .1], [1.005, .5]] : [[1, 1], [2, .25], [3, .08]], f0 = hz(m), a = Math.floor(t0 * SR);
      P.forEach(([k, g]) => { const w = 2 * Math.PI * f0 * k / SR, tau = lama / Math.sqrt(k) / 4.6, len = Math.min(n - a, Math.floor(tau * 5 * SR)); for (let x = 0; x < len; x++) { const e = Math.exp(-x / (tau * SR)) * Math.min(1, x / (SR * .012)); buf[a + x] += Math.sin(w * x) * kuat * g * e; } });
    };
    for (let i = 0; i < L.nada.length; i++) { const t = i * L.ketuk, nt = L.nada[i]; if (nt) denting(nt, t, L.jenis, .2, L.jenis === 'logam' ? 2.6 : 1.9); if (i % 4 === 0) denting(L.bas[(i / 4) % L.bas.length], t, L.jenis === 'kotak' ? 'petik' : L.jenis, .1, 2.6); }
    const gm = Math.floor(.31 * SR); for (let x = gm; x < n; x++) buf[x] += buf[x - gm] * .26; // gema
    const lp = Math.floor(dur * SR); for (let x = lp; x < n; x++) buf[x - lp] += buf[x]; // ekor dilipat ke awal agar ulangan tanpa jeda
    const out = new Int16Array(lp); let mx = 0.001; for (let x = 0; x < lp; x++) mx = Math.max(mx, Math.abs(buf[x]));
    for (let x = 0; x < lp; x++) out[x] = Math.max(-32767, Math.min(32767, buf[x] / mx * 0.82 * 32767));
    const h = new DataView(new ArrayBuffer(44)), w4 = (o, t) => { for (let i = 0; i < 4; i++) h.setUint8(o + i, t.charCodeAt(i)); };
    w4(0, 'RIFF'); h.setUint32(4, 36 + lp * 2, true); w4(8, 'WAVE'); w4(12, 'fmt '); h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true); h.setUint32(24, SR, true); h.setUint32(28, SR * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true); w4(36, 'data'); h.setUint32(40, lp * 2, true);
    return (cache[nama] = URL.createObjectURL(new Blob([h, out], { type: 'audio/wav' })));
  }
  const kabari = () => pendengar.forEach((f) => f(main));
  const unsur = () => { if (!audio) { audio = new Audio(); audio.loop = true; audio.preload = 'auto'; audio.setAttribute('playsinline', ''); audio.addEventListener('ended', () => { if (main) { audio.currentTime = 0; audio.play().catch(() => {}); } }); } return audio; };
  G.Musik = {
    LAGU: Object.keys(LAGU),
    /** berkas: 'bawaan:kotak-musik' atau alamat MP3. Panggil langsung di dalam ketukan pengguna (HP mewajibkan). */
    putar(berkas) {
      this.henti(); const b = String(berkas || ''); if (!b) return; const a = unsur(); let src = b;
      if (b.indexOf('bawaan:') === 0) { sumber = b.slice(7); if (!LAGU[sumber]) return; try { src = render(sumber); } catch (e) { return; } }
      main = true; a.loop = true; a.volume = .7; a.muted = false; if (a.src !== src) a.src = src; a.currentTime = 0;
      const p = a.play(); if (p && p.catch) p.catch(() => { main = false; kabari(); }); kabari();
    },
    henti() { if (audio) audio.pause(); main = false; kabari(); },
    main: () => main,
    dengar(f) { pendengar.push(f); return () => { pendengar = pendengar.filter((x) => x !== f); }; },
    /** Menyiapkan lagu lebih awal agar ketukan pertama langsung bunyi. */
    siap(berkas) { const b = String(berkas || ''); if (b.indexOf('bawaan:') === 0 && LAGU[b.slice(7)]) setTimeout(() => { try { render(b.slice(7)); } catch (e) { /* abaikan */ } }, 50); }
  };
  document.addEventListener('visibilitychange', () => { if (!main || !audio) return; if (document.hidden) audio.pause(); else audio.play().catch(() => {}); });
})(window);

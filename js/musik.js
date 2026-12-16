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
  let ctx = null, keluar = null, jam = null, audio = null, sumber = '', i = 0, t = 0, main = false, pendengar = [];
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function denting(m, kapan, jenis, kuat, lama) {
    const bagian = jenis === 'kotak' ? [[1, 1, 'sine'], [2, .35, 'sine'], [4, .12, 'sine']] : jenis === 'logam' ? [[1, 1, 'sine'], [2.76, .28, 'sine'], [5.4, .1, 'sine'], [1.005, .5, 'sine']] : [[1, 1, 'triangle'], [2, .25, 'sine'], [3, .08, 'sine']];
    bagian.forEach(([k, g, b]) => { const o = ctx.createOscillator(), v = ctx.createGain(); o.type = b; o.frequency.value = hz(m) * k; v.gain.setValueAtTime(0.0001, kapan); v.gain.exponentialRampToValueAtTime(kuat * g, kapan + .012); v.gain.exponentialRampToValueAtTime(0.0001, kapan + lama / Math.sqrt(k)); o.connect(v).connect(keluar); o.start(kapan); o.stop(kapan + lama + .05); });
  }
  function jadwal() {
    const L = LAGU[sumber]; if (!L || !ctx) return;
    while (t < ctx.currentTime + 1.2) { const n = L.nada[i % L.nada.length]; if (n) denting(n, t, L.jenis, .16, L.jenis === 'logam' ? 2.6 : 1.9); if (i % 4 === 0) denting(L.bas[(i / 4) % L.bas.length], t, L.jenis === 'kotak' ? 'petik' : L.jenis, .085, 2.6); i++; t += L.ketuk; }
  }
  const kabari = () => pendengar.forEach((f) => f(main));
  G.Musik = {
    LAGU: Object.keys(LAGU),
    /** berkas: 'bawaan:kotak-musik' atau alamat MP3. Harus dipanggil dari ketukan pengguna. */
    putar(berkas) {
      this.henti(); const b = String(berkas || ''); if (!b) return; main = true;
      if (b.indexOf('bawaan:') === 0) {
        sumber = b.slice(7); if (!LAGU[sumber]) { main = false; return; } const A = G.AudioContext || G.webkitAudioContext; if (!A) { main = false; return; }
        if (!ctx) { ctx = new A(); keluar = ctx.createGain(); const gema = ctx.createDelay(1), g = ctx.createGain(); gema.delayTime.value = .31; g.gain.value = .26; keluar.connect(ctx.destination); keluar.connect(gema); gema.connect(g); g.connect(gema); g.connect(ctx.destination); }
        ctx.resume(); keluar.gain.cancelScheduledValues(ctx.currentTime); keluar.gain.setValueAtTime(.9, ctx.currentTime); i = 0; t = ctx.currentTime + .08; jadwal(); jam = setInterval(jadwal, 400);
      } else { audio = audio || new Audio(); audio.loop = true; audio.src = b; audio.volume = .7; audio.play().catch(() => { main = false; kabari(); }); }
      kabari();
    },
    henti() { clearInterval(jam); jam = null; if (keluar && ctx) keluar.gain.setTargetAtTime(0, ctx.currentTime, .08); if (audio) audio.pause(); main = false; kabari(); },
    main: () => main,
    dengar(f) { pendengar.push(f); return () => { pendengar = pendengar.filter((x) => x !== f); }; }
  };
  document.addEventListener('visibilitychange', () => { if (!main) return; if (document.hidden) { if (ctx) ctx.suspend(); if (audio) audio.pause(); } else { if (ctx) ctx.resume(); if (audio && audio.src && !jam) audio.play().catch(() => {}); } });
})(window);

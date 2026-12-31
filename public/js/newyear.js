// New Year popup: shows on every visit, with fireworks, and "Auld Lang Syne" when opened
(() => {
  const box = document.getElementById('newyear');
  if (!box || !box.showModal) return;
  // Every visit and every refresh shows it. Only clicking from page to page inside the site does not.
  const nav = performance.getEntriesByType('navigation')[0]?.type, bare = (h) => h.replace(/^www\./, '');
  let inside = false; try { inside = bare(new URL(document.referrer).host) === bare(location.host); } catch {}
  if (nav === 'back_forward' || (inside && nav !== 'reload')) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, page = document.documentElement;
  const letter = document.getElementById('nyLetter'), sound = document.getElementById('nySound');

  // ── Music, made in the browser so there is no file to download ──
  let ctx, out;
  const NOTES = { C4: 261.63, D4: 293.66, F4: 349.23, G4: 392, A4: 440, C5: 523.25, D5: 587.33 };
  const TUNE = 'C4 1,F4 1.5,F4 .5,F4 1,A4 1,G4 1.5,F4 .5,G4 1,A4 1,F4 1.5,F4 .5,A4 1,C5 1,D5 3,D5 1,C5 1.5,A4 .5,A4 1,F4 1,G4 1.5,F4 .5,G4 1,A4 1,F4 1.5,D4 .5,D4 1,C4 1,F4 3';
  const CHORDS = [[87.31, 174.61, 220], [130.81, 164.81, 196], [87.31, 174.61, 220], [116.54, 174.61, 233.08], [87.31, 174.61, 220], [130.81, 164.81, 196], [116.54, 174.61, 233.08], [87.31, 174.61, 220]];
  const tone = (f, t, len, vol, type) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.05);
  };
  const boom = (t) => { // a rocket whistles up, then bursts
    const o = ctx.createOscillator(), w = ctx.createGain(); o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(1700, t + 0.6);
    w.gain.setValueAtTime(0.0001, t); w.gain.linearRampToValueAtTime(0.05, t + 0.3); w.gain.linearRampToValueAtTime(0.0001, t + 0.62); o.connect(w).connect(out); o.start(t); o.stop(t + 0.65);
    const len = 1.3, b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const x = i / d.length; d[i] = (Math.random() * 2 - 1) * (Math.exp(-x * 9) + (Math.random() > 0.996 ? 1.2 * (1 - x) : 0)); }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 1100; g.gain.value = 0.55; s.connect(f).connect(g).connect(out); s.start(t + 0.62);
  };
  const stop = () => {
    if (!ctx) return; const c = ctx; ctx = null;
    out.gain.setTargetAtTime(0, c.currentTime, 0.12); setTimeout(() => c.close(), 700);
    sound.textContent = 'Play music';
  };
  const play = () => {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) { sound.hidden = true; return; }
    ctx = new AC(); ctx.resume(); const mine = ctx;
    out = ctx.createGain(); out.gain.value = 0.75; const lim = ctx.createDynamicsCompressor(); out.connect(lim).connect(ctx.destination);
    const beat = 0.5, t0 = ctx.currentTime + 1.1; let at = t0;
    boom(ctx.currentTime + 0.02);
    TUNE.split(',').forEach((x) => { const [n, l] = x.split(' '), f = NOTES[n]; tone(f, at, l * beat + 1.1, 0.3, 'triangle'); tone(f * 2, at, l * beat + 0.8, 0.1, 'sine'); tone(f * 4, at, 0.35, 0.035, 'sine'); at += l * beat; });
    CHORDS.forEach((c, i) => c.forEach((f, j) => { const t = t0 + beat * (1 + i * 4); tone(f, t + j * 0.03, 1.9, 0.13, 'triangle'); if (j) tone(f, t + beat * 2, 1, 0.08, 'triangle'); }));
    [at - 0.9, at - 0.1, at + 0.5].forEach(boom);
    sound.textContent = 'Turn music off';
    setTimeout(() => { if (ctx === mine) stop(); }, (at - ctx.currentTime + 3) * 1000);
  };

  // ── Fireworks ──
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'), COLORS = ['#FFC65C', '#F08A24', '#FFFFFF', '#5BD98A', '#FF7A59'];
  let bits = [], raf, next = 0;
  const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
  const burst = (x = Math.random() * cv.width, y = cv.height * (cv.width < 760 && Math.random() < 0.45 ? 0.84 + Math.random() * 0.1 : 0.04 + Math.random() * (cv.width < 760 ? 0.13 : 0.45))) => {
    const c = COLORS[Math.floor(Math.random() * COLORS.length)], n = 46, v = 2.4 + Math.random() * 2;
    if (bits.length < 420) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283, s = v * (0.65 + Math.random() * 0.4); bits.push({ x, y, dx: Math.cos(a) * s, dy: Math.sin(a) * s, life: 1, c }); }
  };
  const draw = (t) => {
    raf = requestAnimationFrame(draw);
    if (t > next) { burst(); next = t + 750 + Math.random() * 700; }
    g.clearRect(0, 0, cv.width, cv.height); g.lineWidth = 2.4; g.lineCap = 'round';
    bits = bits.filter((p) => (p.life -= 0.014) > 0);
    for (const p of bits) { p.x += p.dx; p.y += p.dy; p.dx *= 0.98; p.dy = p.dy * 0.98 + 0.035; g.globalAlpha = p.life; g.strokeStyle = p.c; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.dx * 4, p.y - p.dy * 4); g.stroke(); }
    g.globalAlpha = 1;
  };

  // ── Open, read, close ──
  document.getElementById('nyOpen').addEventListener('click', () => {
    box.querySelector('.ny-front').hidden = true; letter.hidden = false; box.classList.add('read'); box.setAttribute('aria-labelledby', 'nyLetter'); box.scrollTop = 0; letter.focus({ preventScroll: true });
    play();
    if (!calm) for (let i = 0; i < 5; i++) setTimeout(burst, 600 + i * 170);
  });
  sound.addEventListener('click', () => (ctx ? stop() : play()));
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-ny-close]')) box.close(); });
  box.addEventListener('close', () => { stop(); cancelAnimationFrame(raf); removeEventListener('resize', fit); page.style.overflow = ''; });

  page.style.overflow = 'hidden'; box.showModal();
  if (!calm) { fit(); addEventListener('resize', fit); raf = requestAnimationFrame(draw); }
})();

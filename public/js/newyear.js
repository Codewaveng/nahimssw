// New Year popup: shows on every visit, with fireworks, and the song when opened
(() => {
  const box = document.getElementById('newyear');
  if (!box || !box.showModal) return;
  // Every visit and every refresh shows it. Only clicking from page to page inside the site does not.
  const nav = performance.getEntriesByType('navigation')[0]?.type, bare = (h) => h.replace(/^www\./, '');
  let inside = false; try { inside = bare(new URL(document.referrer).host) === bare(location.host); } catch {}
  if (nav === 'back_forward' || (inside && nav !== 'reload')) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, page = document.documentElement;
  const letter = document.getElementById('nyLetter'), sound = document.getElementById('nySound');

  // ── The song: downloads only when the message is opened, plays in the background ──
  const song = new Audio(); song.preload = 'none'; song.src = '/audio/man-of-the-year.mp3';
  const label = () => { sound.textContent = song.paused ? 'Play music' : 'Turn music off'; };
  ['play', 'pause', 'ended'].forEach((e) => song.addEventListener(e, label));
  const play = () => song.play().catch(label), stop = () => song.pause();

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
  sound.addEventListener('click', () => (song.paused ? play() : stop()));
  box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-ny-close]')) box.close(); });
  box.addEventListener('close', () => { stop(); cancelAnimationFrame(raf); removeEventListener('resize', fit); page.style.overflow = ''; });

  page.style.overflow = 'hidden'; box.showModal();
  if (!calm) { fit(); addEventListener('resize', fit); raf = requestAnimationFrame(draw); }
})();

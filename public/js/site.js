// NAHIMS SW public site
(() => {
  const burger = document.querySelector('.burger'), nav = document.querySelector('.nav');
  const setNav = (open) => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  document.addEventListener('click', (e) => { if (!e.target.closest('.top')) setNav(false); });

  // Find a chapter: search box and state buttons
  const box = document.getElementById('find');
  if (box) {
    let state = '';
    const picks = [...document.querySelectorAll('.picks button')], none = document.querySelector('.none');
    const run = () => {
      const q = box.value.trim().toLowerCase(); let shown = 0;
      document.querySelectorAll('.group').forEach((g) => {
        let n = 0;
        g.querySelectorAll('[data-find]').forEach((c) => { const ok = (!state || g.dataset.state === state) && c.dataset.find.includes(q); c.hidden = !ok; c.style.display = ok ? '' : 'none'; n += ok; });
        g.hidden = !n; shown += n;
      });
      none.hidden = shown > 0;
    };
    box.addEventListener('input', run);
    picks.forEach((b) => b.addEventListener('click', () => { state = b.dataset.state; picks.forEach((x) => x.setAttribute('aria-pressed', x === b)); run(); }));
  }

  // Anthem
  const play = document.getElementById('anthem');
  if (play) {
    let audio;
    const label = play.querySelector('span'), icon = play.querySelector('path');
    const show = (on) => { label.textContent = on ? 'Pause the anthem' : 'Play the HIM anthem'; icon.setAttribute('d', on ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5v14l11-7z'); };
    play.addEventListener('click', () => {
      if (!audio) { audio = new Audio('/audio/him.mp3'); audio.addEventListener('play', () => show(true)); ['pause', 'ended'].forEach((e) => audio.addEventListener(e, () => show(false))); }
      audio.paused ? audio.play().catch(() => { label.textContent = 'Could not play the anthem'; }) : audio.pause();
    });
  }

  // The convention pot: food for the party jumps out, faster when stirred
  const kitchen = document.querySelector('.kitchen'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (kitchen) {
    const BITS = ['🎤', '🎶', '🎓', '🏆', '🔥', '🎉', '📚', '🕺', '💃', '🌶️', '🍗', '⚽', '👑', '🥁'];
    let seen = false;
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(kitchen);
    const toss = () => {
      const el = document.createElement('span'), side = Math.random() * 2 - 1, w = kitchen.clientWidth, up = w * (0.55 + Math.random() * 0.5), spin = side * 420;
      el.className = 'bit'; el.textContent = BITS[Math.floor(Math.random() * BITS.length)]; kitchen.append(el);
      const at = (x, y, r, s) => `translate(calc(-50% + ${x}px), ${y}px) rotate(${r}deg) scale(${s})`;
      el.animate([
        { transform: at(side * w * 0.2, 10, 0, 0.2), opacity: 0 },
        { transform: at(side * w * 0.36, -up * 0.8, spin * 0.35, 1), opacity: 1, offset: 0.3, easing: 'ease-out' },
        { transform: at(side * w * 0.5, -up, spin * 0.55, 1.1), opacity: 1, offset: 0.5, easing: 'ease-in' },
        { transform: at(side * w * 0.95, w * 0.5, spin, 0.9), opacity: 0 }
      ], { duration: 2100, easing: 'ease-out' }).onfinish = () => el.remove();
    };
    if (!calm) setInterval(() => { if (seen && !document.hidden) toss(); }, 650);

    const status = document.getElementById('status'), stir = document.getElementById('stir');
    if (status) {
      const LINES = ['Chopping the onions', 'Adding pepper', 'Tasting it. Needs more pepper', 'Asking all the chapters to bring plates', 'Turning up the fire', 'Do not open the pot yet', 'It smells like 2027'];
      let n = 0, timer, cool;
      const next = (t) => { status.textContent = t || LINES[n++ % LINES.length]; clearInterval(timer); timer = setInterval(() => next(), 2800); };
      next('Lighting the fire');
      const HOT = ['Easy! It is hot', 'Who gave you the spoon?', 'Okay chef', 'It is almost boiling over']; let h = 0;
      stir.addEventListener('click', () => {
        next(HOT[h++ % HOT.length]);
        if (calm) return;
        kitchen.classList.add('boil'); clearTimeout(cool); cool = setTimeout(() => kitchen.classList.remove('boil'), 1800);
        for (let i = 0; i < 12; i++) setTimeout(toss, i * 55);
      });
    }
    const cv = document.getElementById('embers');
    if (cv && !calm) {
      const g = cv.getContext('2d'); let W, H;
      const fit = () => { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }; fit(); addEventListener('resize', fit);
      const E = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 0.0012 + Math.random() * 0.003, p: Math.random() * 6 }));
      const draw = (t) => {
        if (!document.hidden && seen) {
          g.clearRect(0, 0, W, H);
          for (const e of E) {
            e.y -= e.v; if (e.y < -0.02) { e.y = 1.02; e.x = Math.random(); }
            g.globalAlpha = Math.min(1, e.y * 1.3) * (0.6 + 0.4 * Math.sin(t / 160 + e.p));
            g.fillStyle = e.r > 2.2 ? '#FFD15C' : '#FF7A2B'; g.beginPath(); g.arc(e.x * W + Math.sin(t / 900 + e.p) * 16, e.y * H, e.r, 0, 7); g.fill();
          }
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  }

  document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    const was = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; } catch { prompt('Copy this:', b.dataset.copy); }
    setTimeout(() => { b.textContent = was; }, 1800);
  }));
})();

/* RE: — extra effects: straw scroll meter, decoding labels, hero bubble trail, bead playground. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- 1. Straw scroll meter: a straw at the side fills as you scroll; beads are the sections ---------- */
const SECTIONS = [['home', 'Top'], ['campaign', 'Film'], ['collection', 'Collection'], ['inside', 'Inside RE:'], ['how', 'How it works'], ['story', 'Our story'], ['faq', 'FAQ'], ['feedback', 'Feedback']]
  .map(([id, label]) => ({ id, label, el: document.getElementById(id) })).filter(s => s.el);
const nav = document.createElement('nav');
nav.className = 'straw-nav'; nav.setAttribute('aria-label', 'Page sections');
nav.innerHTML = '<div class="sn-tube"><div class="sn-fill"></div></div>' + SECTIONS.map(s => `<a class="sn-bead" href="#${s.id}"><span>${s.label}</span></a>`).join('');
document.body.appendChild(nav);
const fill = $('.sn-fill', nav), beads = $$('.sn-bead', nav);
let marks = [];
const measure = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  marks = SECTIONS.map(s => clamp((s.el.getBoundingClientRect().top + scrollY - 80) / max));
  beads.forEach((b, i) => b.style.top = (marks[i] * 100) + '%');
};
const meter = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = clamp(scrollY / max);
  fill.style.height = (p * 100) + '%';
  let active = 0;
  beads.forEach((b, i) => { const on = p >= marks[i] - .004; b.classList.toggle('on', on); if (on) active = i; });
  beads.forEach((b, i) => b.classList.toggle('now', i === active));
  nav.classList.toggle('show', scrollY > innerHeight * .5);
};
measure(); meter();
addEventListener('scroll', meter, { passive: true });
addEventListener('resize', () => { measure(); meter(); });
addEventListener('load', () => { measure(); meter(); });
setTimeout(() => { measure(); meter(); }, 1500);

/* ---------- 2. Section labels "decode" like a classified file when they scroll in ---------- */
if (!reduced) {
  const GLYPHS = 'RE:/#<>01▚▞░▒';
  const labels = $$('main .eyebrow').filter(el => !el.id && !el.children.length && !el.closest('.lab, .rs, .film, form'));
  const decode = el => {
    const text = el.textContent, t0 = performance.now(), dur = 650 + text.length * 14;
    const step = now => {
      const k = (now - t0) / dur, shown = Math.floor(k * text.length);
      if (k >= 1) { el.textContent = text; return; }
      let out = text.slice(0, shown);
      for (let i = shown; i < text.length; i++) out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = out; requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); decode(e.target); } }), { threshold: .9 });
  labels.forEach(l => io.observe(l));
}

/* ---------- 3. Hero: the cursor leaves a trail of rising bubbles ---------- */
const hero = $('.rs');
if (hero && fine && !reduced) {
  let last = 0;
  hero.addEventListener('pointermove', e => {
    const now = performance.now(); if (now - last < 55 || e.target.closest('button, a')) return; last = now;
    const r = hero.getBoundingClientRect(), b = document.createElement('span'), size = 6 + Math.random() * 12;
    b.className = 'rs-trail';
    b.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${size}px;height:${size}px;--tx:${(Math.random() * 40 - 20).toFixed(0)}px`;
    hero.appendChild(b); setTimeout(() => b.remove(), 1100);
  });
}

/* ---------- 4. Bead playground behind the RE: words: beads drift, bump and run from the cursor ---------- */
const canvas = $('#nbCanvas'), band = canvas && canvas.parentElement;
if (canvas) {
  const ctx = canvas.getContext('2d'), COLS = ['#526C32', '#9AAD78', '#4F8CA8', '#C97998', '#D3BC97'];
  let W = 0, H = 0, dpr = 1, items = [], mx = -999, my = -999, raf = 0, visible = false;
  const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = v => Math.round(clamp(v * f, 0, 255)); return `rgb(${c(n >> 16 & 255)},${c(n >> 8 & 255)},${c(n & 255)})`; };
  const size = () => {
    const r = band.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const n = W < 700 ? 12 : 24;
    if (items.length !== n) items = Array.from({ length: n }, (_, i) => { const rad = (W < 700 ? 10 : 14) + Math.random() * (W < 700 ? 16 : 30);
      return { x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .8, vy: (Math.random() - .5) * .8, r: rad, c: COLS[i % COLS.length] }; });
    draw();
  };
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    for (const b of items) {
      const g = ctx.createRadialGradient(b.x - b.r * .35, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r);
      g.addColorStop(0, shade(b.c, 1.55)); g.addColorStop(.5, b.c); g.addColorStop(1, shade(b.c, .62));
      ctx.globalAlpha = .9; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = .7; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(b.x - b.r * .34, b.y - b.r * .4, b.r * .2, b.r * .13, -.5, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const tick = () => {
    for (const b of items) {
      const dx = b.x - mx, dy = b.y - my, d = Math.hypot(dx, dy);
      if (d < 150 && d > 0) { const f = (150 - d) / 150 * .9; b.vx += dx / d * f; b.vy += dy / d * f; }
      b.vx *= .985; b.vy *= .985;
      const sp = Math.hypot(b.vx, b.vy); if (sp < .25) { b.vx += (Math.random() - .5) * .06; b.vy += (Math.random() - .5) * .06; }
      b.x += b.vx; b.y += b.vy;
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); } if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy); }
    }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = a.r + b.r;
      if (d < min && d > 0) { const nx = dx / d, ny = dy / d, push = (min - d) / 2;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel < 0) { a.vx += rel * nx; a.vy += rel * ny; b.vx -= rel * nx; b.vy -= rel * ny; } }
    }
    draw(); raf = visible ? requestAnimationFrame(tick) : 0;
  };
  band.addEventListener('pointermove', e => { const r = band.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  band.addEventListener('pointerleave', () => { mx = my = -999; });
  new ResizeObserver(size).observe(band);
  if (!reduced) new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !raf) raf = requestAnimationFrame(tick); }, { threshold: 0 }).observe(band);
  size();
}
})();

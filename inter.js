/* RE: — small interactions: spring magnetic buttons, rolling button labels, the sliding nav indicator,
   the straw-shaped scroll meter, headline reveal and organic mask reveals. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- 1. Rolling labels: each letter rolls up to a copy of itself, one after another ---------- */
$$('.roll').forEach(el => {
  const text = el.textContent; el.setAttribute('aria-label', text); el.textContent = '';
  [...text].forEach((ch, i) => { const s = document.createElement('span'); s.className = 'rc'; s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); s.textContent = ch === ' ' ? ' ' : ch; el.appendChild(s); });
});

/* ---------- 2. Magnetic buttons on a spring (attract gently, overshoot a little, settle) ---------- */
if (fine && !reduced) {
  $$('.magnetic, .rs-cta, .dz-btn, .rs-arrow, .hx-nav button').forEach(el => {
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
    const strength = el.classList.contains('rs-arrow') ? .35 : .28;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      vx += ((tx - x) * 170 - vx * 13) * dt; vy += ((ty - y) * 170 - vy * 13) * dt; x += vx * dt; y += vy * dt;
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > .05 ? requestAnimationFrame(step) : 0;
      if (!raf) el.style.translate = tx || ty ? el.style.translate : '';
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * strength; ty = (e.clientY - r.top - r.height / 2) * strength * 1.2; kick(); });
    el.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  });
}

/* ---------- 3. Navigation indicator: a soft pill that glides to the hovered / current link ---------- */
const navLinks = $('#navLinks'), ind = $('.nav-ind');
if (navLinks && ind) {
  const links = $$('a', navLinks);
  let hover = null;
  const place = () => {
    const t = hover || $('a.active', navLinks);
    if (!t || getComputedStyle(navLinks).flexDirection === 'column') { ind.style.opacity = 0; return; }
    ind.style.opacity = 1; ind.style.width = t.offsetWidth + 'px'; ind.style.transform = `translateX(${t.offsetLeft}px)`;
  };
  links.forEach(a => { a.addEventListener('pointerenter', () => { hover = a; place(); }); a.addEventListener('focus', () => { hover = a; place(); }); a.addEventListener('blur', () => { hover = null; place(); }); });
  navLinks.addEventListener('pointerleave', () => { hover = null; place(); });
  new MutationObserver(place).observe(navLinks, { subtree: true, attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', place); (document.fonts ? document.fonts.ready : Promise.resolve()).then(place);
}

/* ---------- 4. Straw scroll meter: the straw fills as you scroll; beads are the sections ---------- */
const SECTIONS = [['home', 'Top'], ['campaign', 'Film'], ['collection', 'Collection'], ['inside', 'Inside RE:'], ['story', 'Our story'], ['team', 'Team'], ['faq', 'FAQ'], ['feedback', 'Feedback']]
  .map(([id, label]) => ({ id, label, el: document.getElementById(id) })).filter(s => s.el);
const meter = document.createElement('nav');
meter.className = 'straw-nav'; meter.setAttribute('aria-label', 'Page sections');
meter.innerHTML = '<div class="sn-tube"><div class="sn-fill"></div></div>' + SECTIONS.map(s => `<a class="sn-bead" href="#${s.id}"><span>${s.label}</span></a>`).join('');
document.body.appendChild(meter);
const mFill = $('.sn-fill', meter), beads = $$('.sn-bead', meter);
let marks = [];
const measure = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  marks = SECTIONS.map(s => clamp((s.el.getBoundingClientRect().top + scrollY - 80) / max));
  beads.forEach((b, i) => b.style.top = (marks[i] * 100) + '%');
};
const runMeter = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight), p = clamp(scrollY / max);
  mFill.style.transform = `scaleY(${p.toFixed(4)})`;
  let act = 0; beads.forEach((b, i) => { const ok = p >= marks[i] - .004; b.classList.toggle('on', ok); if (ok) act = i; });
  beads.forEach((b, i) => b.classList.toggle('now', i === act));
  meter.classList.toggle('show', scrollY > innerHeight * .5);
};
measure(); runMeter();
addEventListener('scroll', runMeter, { passive: true });
addEventListener('resize', () => { measure(); runMeter(); });
addEventListener('load', () => { measure(); runMeter(); });
setTimeout(() => { measure(); runMeter(); }, 1500); setTimeout(() => { measure(); runMeter(); }, 4000);

/* ---------- 5. Headline: words rise out of a mask one after another ---------- */
const rest = $('.h1-rest');
if (rest) {
  const words = rest.innerHTML.split(/(<span class="serif">.*?<\/span>|\s+)/).filter(Boolean);
  let i = 0;
  rest.innerHTML = words.map(w => /^\s+$/.test(w) ? ' ' : `<span class="hw"><span style="--i:${i++}">${w}</span></span>`).join('');
}

/* ---------- 6. Organic reveal masks for product shots and the dossier ---------- */
const blobs = $$('.hx-shot, .dz-photo, .journey');
blobs.forEach(b => b.classList.add('reveal-blob'));
if (!reduced && 'IntersectionObserver' in window) {
  // observe the parent: a fully clipped element has no visible area, so it would never count as "in view"
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target._blob.classList.add('blob-in'); io.unobserve(e.target); } }), { threshold: .15 });
  blobs.forEach(b => { const p = b.parentElement; p._blob = b; io.observe(p); });
} else blobs.forEach(b => b.classList.add('blob-in'));
})();

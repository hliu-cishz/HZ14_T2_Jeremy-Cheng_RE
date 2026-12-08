/* RE: — hero straw slider.
   One 1440 × 900 design frame per concept, scaled with --u. Changing concept plays a panel wipe:
   the current slide is covered from one edge while its layers drift away, and the next slide's
   layers arrive with parallax (pieces travel further than the word). All artwork is original SVG. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = $('.rs'); if (!root) return;
const stage = $('#rsStage'), tabs = $$('#rsTabs [role=tab]'), line = $('#rsLine'), fill = $('#rsFill');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const W = 1440, H = 900;

// ---------- data ----------
// piece: [symbol, x, y, w, rotation, colour, layer('f' sharp | 'c' blurred corner), depth]
const SLIDES = [
  { key: 'vita', word: 'VITA', bg: '#93a96f', accent: '#55692c', tag: 'Vitamin concept · Everyday routine',
    pieces: [
      ['p-bead', 395, 190, 92, 0, '#55692c', 'f', 1.2], ['p-leaf', 990, 215, 96, 28, '#6f8a3a', 'f', .9],
      ['p-beads', 290, 470, 140, -8, '#55692c', 'f', 1.4], ['p-leaf', 1225, 430, 110, -24, '#c9dba6', 'f', 1.1],
      ['p-bead', 985, 600, 96, 0, '#3f5020', 'f', 1.6], ['p-leaf', -20, 560, 240, 18, '#55692c', 'c', 2.2], ['p-bead', 1270, 40, 190, 0, '#c9dba6', 'c', 2.4]
    ] },
  { key: 'hydrate', word: 'HYDRATE', bg: '#7fafc5', accent: '#2f6680', tag: 'Electrolyte concept · Active lifestyle',
    pieces: [
      ['p-drop', 395, 170, 88, -10, '#e6f4fa', 'f', 1.2], ['p-bead', 985, 225, 104, 0, '#2f6680', 'f', .9],
      ['p-ice', 280, 470, 150, -12, '#4f8ca8', 'f', 1.4], ['p-drop', 1240, 440, 104, 18, '#d9edf3', 'f', 1.1],
      ['p-beads', 975, 590, 132, 10, '#4f8ca8', 'f', 1.6], ['p-ice', -20, 560, 250, 14, '#2f6680', 'c', 2.2], ['p-drop', 1280, 30, 180, 20, '#e6f4fa', 'c', 2.4]
    ] },
  { key: 'glow', word: 'GLOW', bg: '#d69ab1', accent: '#9e4f70', tag: 'Collagen concept · Adult wellness',
    pieces: [
      ['p-petal', 390, 170, 96, -20, '#f6e0e7', 'f', 1.2], ['p-bead', 990, 225, 100, 0, '#9e4f70', 'f', .9],
      ['p-beads', 290, 470, 140, 6, '#c97998', 'f', 1.4], ['p-petal', 1235, 430, 112, 26, '#fbeff3', 'f', 1.1],
      ['p-petal', 980, 595, 110, -36, '#b2557d', 'f', 1.6], ['p-petal', -20, 550, 240, 30, '#f6e0e7', 'c', 2.2], ['p-bead', 1280, 40, 190, 0, '#9e4f70', 'c', 2.4]
    ] }
];
const FACT = { word: .40, shadow: .30, fruit: .55, corner: .75 };
const LAYERS = Object.keys(FACT);

// ---------- build ----------
const slides = SLIDES.map((d, i) => {
  const s = document.createElement('div');
  s.className = 'rs-slide'; s.style.background = d.bg; s.setAttribute('role', 'group');
  s.setAttribute('aria-roledescription', 'slide'); s.setAttribute('aria-label', `RE:${d.word}, ${i + 1} of 3`);
  const pieceHTML = layer => d.pieces.filter(p => p[6] === layer).map(([sym, x, y, w, rot, col, , depth]) => {
    const dur = (3.2 + Math.random() * 1.8).toFixed(2), del = (-Math.random() * 4).toFixed(2);
    return `<div class="rs-piece" style="left:calc(${x} * var(--u));top:calc(${y} * var(--u));width:calc(${w} * var(--u));--d:${depth}"><svg class="rs-bob" viewBox="${vb(sym)}" style="color:${col};--r:${rot}deg;animation-duration:${dur}s;animation-delay:${del}s"><use href="#${sym}"/></svg></div>`;
  }).join('');
  const bubbles = Array.from({ length: 16 }, () => {
    const size = 6 + Math.random() * 22;
    return `<i style="left:${(Math.random() * 100).toFixed(1)}%;width:${size.toFixed(0)}px;height:${size.toFixed(0)}px;animation-duration:${(7 + Math.random() * 9).toFixed(1)}s;animation-delay:${(-Math.random() * 14).toFixed(1)}s;--sway:${(Math.random() * 60 - 30).toFixed(0)}px"></i>`;
  }).join('');
  const letters = [...d.word].map((ch, j) => `<span class="ch" style="--j:${j}">${ch}</span>`).join('');
  s.innerHTML = `<div class="rs-bubbles" aria-hidden="true">${bubbles}</div><div class="rs-light" aria-hidden="true"></div><div class="rs-frame">
    <div class="rs-layer" data-l="word"><span class="rs-word" aria-label="${d.word}">${letters}</span></div>
    <div class="rs-layer" data-l="shadow"><i class="rs-shadow" style="left:calc(300*var(--u));top:calc(640*var(--u));width:calc(150*var(--u));height:calc(20*var(--u))"></i><i class="rs-shadow" style="left:calc(980*var(--u));top:calc(735*var(--u));width:calc(130*var(--u));height:calc(18*var(--u))"></i></div>
    <div class="rs-layer" data-l="fruit">${pieceHTML('f')}</div>
    <div class="rs-layer" data-l="corner">${pieceHTML('c')}</div>
  </div>`;
  stage.appendChild(s);
  return s;
});
// The product itself never leaves: it stays anchored while the world around it changes.
const prod = $('#rsProduct'), pin = prod && $('.rs-prod-in', prod), pimgs = prod ? $$('img', prod) : [];
if (prod) { const w = $('.rs-water'); if (w) stage.append(w); stage.append(prod); }
function fillClip(e, time) {
  const level = 104 - e * 116, amp = 2.6 * Math.sin(Math.PI * e), pts = [];
  for (let i = 0; i <= 24; i++) pts.push(`${(i / 24 * 100).toFixed(2)}% ${(level + amp * Math.sin(i * .8 + time * 7)).toFixed(2)}%`);
  return `polygon(${pts.join(',')},100% 100%,0% 100%)`;
}
let morphRaf = 0;
function morphProduct(i, dir) {
  if (!prod) return;
  const next = pimgs.find(im => im.dataset.k === SLIDES[i].key), prev = pimgs.find(im => im.classList.contains('on') && !im.classList.contains('in')) || pimgs[0];
  if (!next || next === prev) return;
  next.loading = 'eager';
  cancelAnimationFrame(morphRaf);
  pimgs.forEach(im => { if (im !== next && im !== prev) { im.classList.remove('on', 'in'); im.style.clipPath = ''; im.style.opacity = ''; } });
  if (reduced) { prev.classList.remove('on'); next.classList.add('on'); return; }
  next.classList.add('on', 'in'); next.style.clipPath = fillClip(0, 0);
  const t0 = performance.now(), D = 1000;
  const step = now => {
    const k = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - k, 3);
    next.style.clipPath = fillClip(e, now / 1000);
    prev.style.opacity = 1 - Math.max(0, (k - .55) / .45);
    if (k < 1) morphRaf = requestAnimationFrame(step);
    else { next.style.clipPath = ''; next.classList.remove('in'); prev.classList.remove('on'); prev.style.opacity = ''; }
  };
  morphRaf = requestAnimationFrame(step);
  pin.animate([{ transform: 'none' }, { transform: `translateY(-1.6%) rotate(${-dir * 2.2}deg) scale(1.025)`, offset: .45 }, { transform: 'none' }], { duration: D, easing: 'cubic-bezier(.3,.7,.3,1)' });
}
function vb(sym) { return { 'p-bead': '0 0 100 100', 'p-beads': '0 0 120 110', 'p-leaf': '0 0 100 140', 'p-drop': '0 0 100 130', 'p-ice': '0 0 120 120', 'p-petal': '0 0 100 130' }[sym]; }

// ---------- sizing ----------
let u = 1, mobile = false;
const measure = document.createElement('canvas').getContext('2d');
function layout() {
  const vw = stage.clientWidth, vh = stage.clientHeight;
  mobile = vw <= 820 || vh > vw;
  u = mobile ? Math.min(vw / 560, (vh - Math.max(230, vh * .34)) / 560) : Math.min(vw / W, vh / H);
  root.style.setProperty('--u', u + 'px');
  root.style.setProperty('--fy', (mobile ? 18 : 10) + 'px');
  const visible = Math.min(W, vw / u);
  slides.forEach(s => {
    const el = $('.rs-word', s), word = el.textContent;
    measure.font = '800 100px Manrope, Arial, sans-serif';
    const m = measure.measureText(word);
    const ink = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) || m.width;
    const limit = mobile ? visible * .84 : 1330, n = word.length - 1;
    // ink width at size F with letter-spacing ls (em) ≈ F * (ink/100 + ls * n)
    let ls = -.02, F = Math.min(430, limit / (ink / 100 + ls * n));
    if (F < 430) { ls = -.05; F = Math.min(430, limit / (ink / 100 + ls * n)); }
    const base = 420 + .72 * F / 2;
    el.style.fontSize = `calc(${F.toFixed(1)} * var(--u))`;
    el.style.letterSpacing = ls + 'em';
    el.style.top = `calc(${(base - .86 * F).toFixed(1)} * var(--u))`;
  });
  moveLine(busy ? target : cur, true);
}

// ---------- tabs underline ----------
function moveLine(i, instant) {
  const t = tabs[i]; if (!t) return;
  if (instant) line.style.transition = 'none';
  line.style.width = t.offsetWidth + 'px';
  line.style.transform = `translateX(${t.offsetLeft}px)`;
  if (instant) { void line.offsetWidth; line.style.transition = ''; }
  tabs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
}

// ---------- transition ----------
const COVER = [[0, 0], [.031, .006], [.134, .012], [.206, .023], [.278, .047], [.34, .07], [.412, .105], [.485, .158], [.546, .246], [.583, .55], [.62, .825], [.69, .9], [.79, .94], [.85, .956], [.93, .975], [1, 1]];
const smooth = k => 3 * k * k - 2 * k * k * k;
function cover(t) {
  if (t <= 0) return 0; if (t >= 1) return 1;
  for (let i = 1; i < COVER.length; i++) if (t <= COVER[i][0]) { const [t0, c0] = COVER[i - 1], [t1, c1] = COVER[i]; return c0 + (c1 - c0) * smooth((t - t0) / (t1 - t0)); }
  return 1;
}
const easeOutQuad = k => 1 - (1 - k) * (1 - k);
const DUR = 970;
let cur = 0, busy = false, target = 0;
const layersOf = s => Object.fromEntries(LAYERS.map(l => [l, $(`[data-l="${l}"]`, s)]));

function show(i) {
  slides.forEach((s, j) => { s.classList.toggle('on', j === i); s.style.zIndex = j === i ? 2 : 0; s.style.visibility = j === i ? 'visible' : 'hidden'; s.style.clipPath = ''; s.setAttribute('aria-hidden', j !== i); LAYERS.forEach(l => $(`[data-l="${l}"]`, s).style.transform = ''); });
  setUI(i);
  moveLine(i);
}
function setUI(i) {
  const d = SLIDES[i];
  root.style.setProperty('--rs-bg', d.bg);
  $('#rsTag').textContent = d.tag;
  const cta = $('#rsCta'); cta.dataset.goto = d.key; cta.setAttribute('aria-label', `Look inside RE:${d.word}`);
  $('#rsNum').textContent = '0' + (i + 1);
  $('#rsLive').textContent = `RE:${d.word}, ${i + 1} of 3`;
}

function go(to, dir) {
  if (busy || to === cur) return;
  to = (to + SLIDES.length) % SLIDES.length;
  if (reduced) { cur = to; show(cur); moveLine(cur); morphProduct(to, dir); return; }
  busy = true; target = to;
  const A = slides[cur], B = slides[to], la = layersOf(A), lb = layersOf(B);
  B.style.visibility = 'visible'; B.style.zIndex = 1; A.style.zIndex = 2;
  const fw = $('.rs-frame', A).offsetWidth;
  moveLine(to);
  setUI(to);
  morphProduct(to, dir);
  const t0 = performance.now(), sw = A.offsetWidth, sh = A.offsetHeight, phase = Math.random() * 6;
  let lettersIn = false;
  const step = now => {
    const t = (now - t0) / DUR, c = cover(t);
    if (t < 1) {
      A.style.clipPath = waveClip(c, dir, sw, sh, now / 1000 + phase);
      LAYERS.forEach(l => la[l].style.transform = `translateX(${-dir * c * .14 * fw}px)`);
    } else { A.style.visibility = 'hidden'; }
    if (!lettersIn && t > .48) { lettersIn = true; popLetters(B); }
    const k = easeOutQuad(Math.max(0, Math.min(1, (t - .5) / .42)));
    LAYERS.forEach(l => lb[l].style.transform = `translateX(${dir * (1 - k) * FACT[l] * fw}px)`);
    if (t < 1 || k < 1) requestAnimationFrame(step);
    else { cur = to; show(cur); busy = false; }
  };
  requestAnimationFrame(step);
}

// Liquid edge: the covering front is a travelling wave, strongest mid-sweep and flat at both ends.
function waveClip(c, dir, w, h, time) {
  const amp = Math.sin(Math.PI * c) * Math.min(70, w * .06);
  const N = 28, pts = [];
  const edge = y => {
    const v = y / h;
    const wave = Math.sin(v * 7.5 + time * 6) * .65 + Math.sin(v * 15 - time * 9) * .35;
    return (dir > 0 ? (1 - c) * w : c * w) + amp * wave;
  };
  if (dir > 0) { pts.push('0 0'); for (let i = 0; i <= N; i++) { const y = h * i / N; pts.push(`${edge(y).toFixed(1)}px ${y.toFixed(1)}px`); } pts.push(`0 ${h}px`); }
  else { pts.push(`${w}px 0`); for (let i = 0; i <= N; i++) { const y = h * i / N; pts.push(`${edge(y).toFixed(1)}px ${y.toFixed(1)}px`); } pts.push(`${w}px ${h}px`); }
  return `polygon(${pts.join(',')})`;
}
// Letters of the giant word pop up one after another.
function popLetters(slide) {
  if (reduced) return;
  $$('.ch', slide).forEach((ch, j) => ch.animate([
    { transform: 'translateY(55%) rotate(8deg) scale(.85)', opacity: 0 },
    { transform: 'translateY(-6%) rotate(-2deg) scale(1.02)', opacity: 1, offset: .65 },
    { transform: 'none', opacity: 1 }
  ], { duration: 700, delay: j * 55, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' }));
}

// ---------- intro reveal of first slide ----------
function opening() {
  if (reduced) return;
  const la = layersOf(slides[0]), fw = $('.rs-frame', slides[0]).offsetWidth;
  LAYERS.forEach(l => la[l].animate([{ transform: `translateX(${FACT[l] * fw}px)` }, { transform: 'none' }], { duration: 1000, easing: 'cubic-bezier(.22,.8,.3,1)' }));
  popLetters(slides[0]);
  $$('.rs-top > *, .rs-bottom > *', root).forEach((el, i) => el.animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 1000, delay: 250 + i * 80, easing: 'cubic-bezier(.22,.8,.3,1)', fill: 'backwards' }));
}

// ---------- controls ----------
let paused = reduced, inView = true, acc = 0, holdUntil = 0, prevT = performance.now();
const AUTO = 3400;
const user = () => { acc = 0; holdUntil = performance.now() + 6000; };
$('#rsNext').addEventListener('click', () => { user(); go(cur + 1, 1); });
$('#rsPrev').addEventListener('click', () => { user(); go(cur - 1, -1); });
tabs.forEach((b, i) => b.addEventListener('click', () => { user(); go(i, i > cur ? 1 : -1); }));
$('#rsTabs').addEventListener('keydown', e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  e.preventDefault(); const d = e.key === 'ArrowRight' ? 1 : -1; user(); go(cur + d, d); setTimeout(() => tabs[cur].focus(), DUR + 950);
});
const pauseBtn = $('#rsPause');
const setPaused = v => { paused = v; pauseBtn.textContent = v ? '▶' : '❚❚'; pauseBtn.setAttribute('aria-label', v ? 'Play slideshow' : 'Pause slideshow'); acc = 0; };
pauseBtn.addEventListener('click', () => setPaused(!paused));
setPaused(reduced);
// swipe / drag
let sx = null, sy = 0;
stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
addEventListener('pointerup', e => {
  if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { user(); dx < 0 ? go(cur + 1, 1) : go(cur - 1, -1); }
});
// Soft light that follows the cursor across the slide.
root.addEventListener('pointermove', e => {
  const r = root.getBoundingClientRect();
  root.style.setProperty('--lx', (e.clientX - r.left) + 'px'); root.style.setProperty('--ly', (e.clientY - r.top) + 'px');
});
// keyboard (only while hero is on screen and focus isn't in a field)
addEventListener('keydown', e => {
  if (!inView || e.target.closest('input,textarea,select,#rsTabs,#labStage,#film')) return;
  if (e.key === 'ArrowRight') { user(); go(cur + 1, 1); } else if (e.key === 'ArrowLeft') { user(); go(cur - 1, -1); }
});
root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') root.classList.add('hover'); });
root.addEventListener('pointerleave', () => root.classList.remove('hover'));
new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { threshold: .35 }).observe(root);

// autoplay progress drawn in the active tab underline
const tick = now => {
  const dt = Math.min(100, now - prevT); prevT = now;
  const hold = paused || !inView || document.hidden || busy || root.classList.contains('hover') || now < holdUntil;
  if (!hold) acc += dt;
  fill.style.transform = `scaleX(${Math.min(1, acc / AUTO)})`;
  if (acc >= AUTO) { acc = 0; go(cur + 1, 1); }
  requestAnimationFrame(tick);
};

// cursor parallax on pieces (uses `translate`, separate from the slide transforms)
if (matchMedia('(pointer: fine)').matches && !reduced) {
  let tx = 0, ty = 0, ax = 0, ay = 0, rx = 0, ry = 0, vrx = 0, vry = 0, last = performance.now();
  root.addEventListener('pointermove', e => { const r = root.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; });
  root.addEventListener('pointerleave', () => { tx = ty = 0; });
  const par = () => {
    ax += (tx - ax) * .07; ay += (ty - ay) * .07;
    const s = slides[cur];
    $$('.rs-piece', s).forEach(p => { const d = +p.style.getPropertyValue('--d'); p.style.translate = `${-ax * d * 34}px ${-ay * d * 24}px`; });
    $('.rs-word', s).style.translate = `${ax * 18}px ${ay * 10}px`;
    // spring-based tilt of the pack + straw towards the cursor
    const now = performance.now(), dt = Math.min(.05, (now - last) / 1000); last = now;
    vrx += ((tx * 14 - rx) * 70 - vrx * 11) * dt; vry += ((-ty * 9 - ry) * 70 - vry * 11) * dt; rx += vrx * dt; ry += vry * dt;
    if (prod) prod.style.transform = `perspective(1600px) rotateY(${rx.toFixed(2)}deg) rotateX(${ry.toFixed(2)}deg)`;
    requestAnimationFrame(par);
  };
  par();
}

// ---------- start ----------
show(0); layout();
addEventListener('resize', layout);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { layout(); opening(); });
requestAnimationFrame(tick);
})();

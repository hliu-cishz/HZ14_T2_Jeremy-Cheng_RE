/* RE: — scroll-linked effects. Everything here is driven by scroll position,
   so it plays forwards and backwards as the visitor scrolls. */
(() => {
'use strict';
if (matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('no-scrollfx'); return; }
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = t => 1 - Math.pow(1 - t, 3);
let vh = innerHeight;

// progress of an element through the viewport: 0 = just entering at bottom, 1 = just left at top
const prog = el => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh + r.height)); };
// progress of the element's top from bottom of viewport (0) to `end` fraction of viewport (1)
const enter = (el, end = .35) => { const r = el.getBoundingClientRect(); return clamp((vh - r.top) / (vh * (1 - end))); };

/* --- split the mission line into words for scroll "ink" fill --- */
const mission = $('.mission-line');
if (mission) {
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(part));
          else { const w = document.createElement('span'); w.className = 'w'; w.textContent = part; frag.appendChild(w); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(mission);
}
const words = $$('.mission-line .w');

const hero = $('.rs'), heroStage = $('#rsStage'), heroUI = $('.rs-ui');
const bandRows = $$('.nb-row'), band = $('.name-band');
const liq = $('.rs-h1 .liq'), hws = $$('.rs-h1 .hw');
const dossier = $('#dossier'), timeline = $('#timeline'), journey = $('.journey');
const footerLogo = $('.footer .logo.big');

function update() {
  vh = innerHeight;
  // HERO: the slider sinks back like a card as you scroll away, and its controls fade
  if (hero) {
    const r = hero.getBoundingClientRect();
    const p = clamp(-r.top / (r.height * .9)), e = ease(p);
    heroStage.style.translate = `0 ${p * r.height * .35}px`;
    heroStage.style.scale = 1 - e * .12;
    heroStage.style.borderRadius = `${e * 48}px`;
    heroStage.style.overflow = 'hidden';
    heroUI.style.opacity = 1 - p * 1.6;
    // headline: the liquid inside RE:THINK drains and the words drift apart as you scroll away
    if (liq) liq.style.setProperty('--lvl', (1 - clamp(p * 1.5)).toFixed(3));
    hws.forEach((w, i) => { w.style.translate = `${(e * (i + 1) * 14).toFixed(1)}px ${(-e * 10).toFixed(1)}px`; });
  }
  // NAME BAND: rows slide in opposite directions
  if (band) {
    const p = prog(band);
    bandRows.forEach(row => { const d = +row.dataset.dir; row.style.translate = `${(p - .5) * d * 45}vw 0`; });
  }
  // MISSION: words ink in as you read
  if (words.length) {
    const top = mission.getBoundingClientRect().top;
    const p = clamp((vh * .85 - top) / (vh * .6));
    const n = p * words.length;
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  // TIMELINE: line fills with scroll
  if (timeline && journey) { const p = clamp(enter(journey, .3)); timeline.style.setProperty('--tl', p); }
  // FILM: opens up like a cinema screen
  if (dossier) { const p = ease(enter(dossier, .45)); dossier.style.scale = .9 + p * .1; dossier.style.rotate = `${((1 - p) * -2.5).toFixed(2)}deg`; }
  // FOOTER: big logo rises
  if (footerLogo) { const p = ease(enter(footerLogo.closest('footer'), .6)); footerLogo.style.translate = `0 ${(1 - p) * 60}px`; footerLogo.style.opacity = .2 + p * .8; }
}

let queued = false;
const req = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; update(); }); } };
addEventListener('scroll', req, { passive: true });
addEventListener('resize', req);
update();
})();

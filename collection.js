/* RE: — the collection. Three colour cards stand side by side so all three concepts are visible at once.
   The card you point at, tap or tab to opens up to show its story; the others stay as slim colour columns.
   On phones the cards simply stack and are all open. */
(() => {
'use strict';
const sec = document.querySelector('.lx'); if (!sec) return;
const cards = [...sec.querySelectorAll('.lx-card')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let active = -1, hoverT = 0;

function setActive(i, theme) {
  if (i !== active) { active = i; cards.forEach((c, j) => c.classList.toggle('on', j === i)); }
  // a deliberate click or key press also switches the whole site to that concept's colour
  if (theme && window.RE) window.RE.setVariant(cards[i].dataset.variant, true);
}
cards.forEach((c, i) => {
  c.addEventListener('click', e => { if (!e.target.closest('[data-goto]')) setActive(i, true); });
  c.addEventListener('focusin', () => setActive(i, false));
  c.addEventListener('keydown', e => { if (e.target === c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setActive(i, true); } });
  if (fine) {
    // a short delay so cards do not flap open while the pointer just passes over them
    c.addEventListener('pointerenter', () => { clearTimeout(hoverT); hoverT = setTimeout(() => setActive(i, false), 110); });
    c.addEventListener('pointerleave', () => clearTimeout(hoverT));
  }
});
setActive(Math.max(0, cards.findIndex(c => c.dataset.variant === (window.RE && window.RE.variant))), false);

// the open card's pack tilts towards the cursor on a spring
if (fine && !reduced) {
  cards.forEach(card => {
    const el = card.querySelector('.lx-tilt'); let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
    const step = now => {
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      vx += ((tx - x) * 90 - vx * 12) * dt; vy += ((ty - y) * 90 - vy * 12) * dt; x += vx * dt; y += vy * dt;
      el.style.transform = `perspective(1200px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 9).toFixed(2)}deg) translateZ(0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy) > .002 ? requestAnimationFrame(step) : 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    card.addEventListener('pointermove', e => {
      if (!card.classList.contains('on')) { tx = ty = 0; return kick(); }
      const r = card.getBoundingClientRect(); tx = clamp((e.clientX - r.left) / r.width - .5, -.6, .6); ty = clamp((e.clientY - r.top) / r.height - .5, -.6, .6); kick();
    });
    card.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  });
}
})();

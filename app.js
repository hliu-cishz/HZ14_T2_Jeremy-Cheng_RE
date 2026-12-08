/* RE: — site interactions. HAWKS 26/27 student concept site. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const VARIANTS = {
  vita:    { name: 'RE:VITA', n: '01', cat: '01 / Everyday concept', accent: '#55692c', dark: '#3f5020', tint: '#dce8c7', light: '#eef4e2',
    desc: 'The vitamin concept. Olive-green beads and the closest colours to the parent brand, designed for an ordinary everyday routine.',
    bead: 'Green model beads stand for the proposed vitamin concept. No ingredient, formula or dose has been confirmed.' },
  hydrate: { name: 'RE:HYDRATE', n: '02', cat: '02 / Active concept', accent: '#4f8ca8', dark: '#2f6680', tint: '#d9edf3', light: '#ecf6f9',
    desc: 'The electrolyte concept. Blue beads connect the design with water and movement for adults with active routines.',
    bead: 'Blue model beads stand for the proposed electrolyte concept. Composition and performance have not been confirmed.' },
  glow:    { name: 'RE:GLOW', n: '03', cat: '03 / Wellness concept', accent: '#c97998', dark: '#9e4f70', tint: '#f6e0e7', light: '#fbeff3',
    desc: 'The collagen concept. Soft rose beads give it a calm, refined identity within the RE: family. No skin or appearance claims are made.',
    bead: 'Rose model beads stand for the proposed collagen concept. This is not a verified formula and makes no appearance claim.' }
};
let variant = 'vita';
/* Global concept switch: one call changes the colours of the whole site, the 3D story and the forms. */
window.RE = {
  variant,
  setVariant(key, quiet) {
    const v = VARIANTS[key]; if (!v) return;
    const changed = key !== this.variant; this.variant = variant = key;
    const root = document.documentElement;
    root.style.setProperty('--accent', v.accent); root.style.setProperty('--tint', v.tint); root.dataset.variant = key;
    document.querySelectorAll('.s3-bead-text').forEach(p => p.textContent = v.bead);
    if (changed || !quiet) dispatchEvent(new CustomEvent('re:variant', { detail: { key } }));
  }
};

/* ---------- Intro ---------- */
const intro = $('#intro');
const finishIntro = () => {
  if (!intro || intro.classList.contains('done')) return;
  intro.classList.add('done');
  document.body.classList.remove('intro-on');
  document.documentElement.classList.add('ready');
  try { sessionStorage.setItem('re-intro', '1'); } catch (e) {}
};
let seen = false; try { seen = sessionStorage.getItem('re-intro') === '1'; } catch (e) {}
if (reduced || seen || location.hash && location.hash !== '#home') {
  document.documentElement.classList.add('no-intro', 'ready');
} else {
  document.body.classList.add('intro-on');
  setTimeout(finishIntro, 2600);
  intro.addEventListener('click', finishIntro);
  addEventListener('keydown', finishIntro, { once: true });
}

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }), { threshold: .14, rootMargin: '0px 0px -40px 0px' });
$$('.reveal').forEach(el => io.observe(el));

/* ---------- Nav ---------- */
const nav = $('.nav'), menu = $('.menu-toggle'), links = $('#navLinks');
const setMenu = open => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
$$('#navLinks a').forEach(a => a.addEventListener('click', () => setMenu(false)));
const sections = $$('main section[id]');
const navIo = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$('#navLinks a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
}), { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => navIo.observe(s));

/* ---------- Scroll: progress, back-to-top, hide nav, ticker velocity ---------- */
const progress = $('.progress'), back = $('.back');
let lastY = scrollY, vel = 0;
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max ? scrollY / max : 0})`;
  back.classList.toggle('show', scrollY > 700);
  const dy = scrollY - lastY; vel += dy;
  if (!links.classList.contains('open')) nav.classList.toggle('hidden', dy > 4 && scrollY > 400);
  if (dy < -4) nav.classList.remove('hidden');
  lastY = scrollY;
}, { passive: true });
back.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

const track = $('#tickerTrack');
let tx = 0, lastT = performance.now();
const tick = now => {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  vel *= .9;
  if (!reduced) {
    tx -= (40 + Math.min(900, Math.abs(vel) * 18)) * dt;
    const half = track.scrollWidth / 2;
    if (half && -tx > half) tx += half;
    track.style.transform = `translate3d(${tx}px,0,0)`;
  }
  requestAnimationFrame(tick);
};
requestAnimationFrame(tick);

/* ---------- Custom cursor (small: a dot that becomes a thin ring over anything clickable) ---------- */
if (finePointer && !reduced) {
  document.documentElement.classList.add('has-cursor');
  const cur = $('.cursor');
  let cx = -100, cy = -100, tx2 = -100, ty2 = -100, running = false;
  const loop = () => { cx = lerp(cx, tx2, .25); cy = lerp(cy, ty2, .25); cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    running = Math.abs(cx - tx2) + Math.abs(cy - ty2) > .3; if (running) requestAnimationFrame(loop); };
  addEventListener('pointermove', e => { tx2 = e.clientX; ty2 = e.clientY; if (!running) { running = true; requestAnimationFrame(loop); } }, { passive: true });
  document.addEventListener('pointerover', e => {
    cur.classList.toggle('hover', !!e.target.closest('a,button,summary,label,[data-cursor]'));
    cur.classList.toggle('hide', !!e.target.closest('textarea,input[type=text],.player'));
  });
  document.addEventListener('pointerleave', () => cur.classList.add('hide'));
  document.addEventListener('pointerenter', () => cur.classList.remove('hide'));
}

/* ---------- Concept buttons ---------- */
$$('[data-goto]').forEach(b => b.addEventListener('click', e => {
  e.preventDefault(); window.RE.setVariant(b.dataset.goto);
  $('#inside').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  try { history.replaceState(null, '', '#inside'); } catch (err) {}
}));
window.RE.setVariant('vita', true);

/* ---------- INSIDE RE: — load the 3D story only when it is close (keeps the first load light) ---------- */
const s3 = $('#inside');
const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } })();
if (s3) {
  if (reduced || !webgl) s3.classList.add('s3-static');
  else {
    s3.classList.add('s3-live');
    s3.addEventListener('s3-ready', () => s3.classList.add('s3-ready'));
    let loaded = false;
    const load = () => { if (loaded) return; loaded = true; const sc = document.createElement('script'); sc.src = 'js/story.js?v=9'; sc.onerror = () => { s3.classList.remove('s3-live'); s3.classList.add('s3-static'); }; document.body.appendChild(sc); };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { load(); o.disconnect(); } }, { rootMargin: '150% 0px' }).observe(s3);
    if ('requestIdleCallback' in window) requestIdleCallback(load, { timeout: 5000 }); else setTimeout(load, 3000);
  }
}

/* ---------- Generated sound for the animated briefing (Web Audio). Only starts after a click. ---------- */
const Sound = (() => {
  let ctx = null, master = null, isPlaying = false;
  const api = { on: false };
  const ensure = () => {
    if (ctx) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = .8; lp.connect(master);
    [55, 82.4, 110.2].forEach((f, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = f; o.detune.value = (i - 1) * 7; g.gain.value = i ? .05 : .035; o.connect(g); g.connect(lp); o.start(); });
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = .09; lg.gain.value = 180; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  };
  const level = () => { if (ctx) master.gain.setTargetAtTime(api.on && isPlaying ? .55 : 0, ctx.currentTime, .25); };
  api.set = v => { ensure(); if (!ctx) return; api.on = v; ctx.resume(); level(); };
  api.playing = v => { isPlaying = v; level(); };
  api.hit = type => {
    if (!api.on || !ctx) return; const t = ctx.currentTime, g = ctx.createGain(); g.connect(master);
    if (type === 'chime') { [660, 990].forEach((f, i) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(t + i * .12); o.stop(t + 1.6); }); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + 1.5); return; }
    if (type === 'stamp') { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(38, t + .25); o.connect(g); o.start(t); o.stop(t + .4); g.gain.setValueAtTime(.5, t); g.gain.exponentialRampToValueAtTime(.0001, t + .35); return; }
    const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * .08, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; n.buffer = b; n.connect(bp); bp.connect(g); g.gain.value = .25; n.start(t);
  };
  return api;
})();

/* ======================================================================
   CAMPAIGN — two films in one player: the filmed advert and the animated briefing
   ====================================================================== */
const film = $('#film'), screen = $('.film-screen'), vid = $('#adVideo'), fToggle = $('#filmToggle'), fBar = $('#filmProgress'), fSeek = $('#filmSeek'), clock = $('#filmClock'), chapWrap = $('#chapters'), fMute = $('#filmMute'), reelTabs = $$('.reel-tab');
const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let fRaf = 0, primed = false, muted = false, chapBtns = [];

/* ---- film A: the advert (a video file) ---- */
const AD = {
  key: 'ad', chapters: [['The rush', 0], ['The idea', 10], ['How it works', 12], ['The range', 18], ['In real life', 21], ['RE:', 27]],
  dur: () => (isFinite(vid.duration) && vid.duration) || 33, time: () => vid.currentTime || 0,
  playing: () => !vid.paused, ended: () => vid.ended,
  play() { vid.volume = 1; vid.muted = muted; const p = vid.play(); if (p && p.catch) p.catch(() => {}); },
  pause() { vid.pause(); }, stop() { vid.pause(); }, mute(m) { vid.muted = m; },
  seek(t) { if (vid.readyState < 1) vid.addEventListener('loadedmetadata', () => { vid.currentTime = t; }, { once: true }); else vid.currentTime = t; }
};
/* ---- film B: the animated briefing (CSS scenes on a clock) ---- */
const SCENES = [['Briefing', 2.8], ['Case file', 3.6], ['Flashlight', 3.6], ['Reveal', 3.4], ['Twist', 2.8], ['RE:', 3.4]];
const starts = []; let total = 0; SCENES.forEach(s => { starts.push(total); total += s[1]; });
let at = 0, aPlaying = false, aEnded = false, aScene = -1, aPrev = 0, userSpot = false, spotT = 0;
const sceneAt = t => { for (let i = SCENES.length - 1; i >= 0; i--) if (t >= starts[i]) return i; return 0; };
function setScene(i) {
  if (i === aScene) return; aScene = i;
  film.dataset.scene = 'x'; void film.offsetWidth; film.dataset.scene = String(i); // restart the CSS animations
  if (!reduced) { screen.classList.remove('cut'); void screen.offsetWidth; screen.classList.add('cut'); }
  Sound.hit(i === 1 ? 'stamp' : i === 5 ? 'chime' : 'cut');
}
const AN = {
  key: 'anim', chapters: SCENES.map((s, i) => [s[0], starts[i]]),
  dur: () => total, time: () => at, playing: () => aPlaying, ended: () => aEnded,
  play() { if (at >= total - .02) at = 0; aEnded = false; aPlaying = true; aPrev = performance.now(); Sound.playing(true); setScene(sceneAt(at)); onPlay(); },
  pause() { if (!aPlaying) return; aPlaying = false; Sound.playing(false); onPause(); },
  stop() { aPlaying = false; Sound.playing(false); }, mute(m) { Sound.set(!m); },
  seek(t) { at = clamp(t, 0, total - .02); aEnded = false; aScene = -1; setScene(sceneAt(at)); }
};
let src = AD;

/* ---- shared controls ---- */
function buildChapters() {
  chapWrap.textContent = '';
  src.chapters.forEach(([name, t], i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.dataset.n = i + 1; b.addEventListener('click', () => seek(t + .001)); chapWrap.appendChild(b); });
  chapBtns = $$('button', chapWrap);
}
function fRender() {
  const t = src.time(), d = src.dur(); let k = 0;
  fBar.style.width = (t / d * 100) + '%'; clock.textContent = fmt(t); fSeek.setAttribute('aria-valuenow', Math.round(t)); fSeek.setAttribute('aria-valuemax', Math.round(d));
  src.chapters.forEach(([, s], i) => { if (t >= s - .05) k = i; });
  chapBtns.forEach((b, j) => b.classList.toggle('on', j === k && film.classList.contains('started')));
  if (src === AN && aScene === 2 && !userSpot) { spotT += .016; screen.style.setProperty('--mx', (50 + Math.sin(spotT * 1.7) * 28) + '%'); screen.style.setProperty('--my', (45 + Math.sin(spotT * 2.3) * 18) + '%'); }
}
function fLoop(now) {
  if (src === AN && aPlaying) {
    at += Math.min(.1, (now - aPrev) / 1000); aPrev = now;
    if (at >= total) { at = total; aPlaying = false; aEnded = true; Sound.playing(false); onEnded(); } else setScene(sceneAt(at));
  }
  fRender();
  fRaf = src.playing() ? requestAnimationFrame(fLoop) : 0;
}
function onPlay() { film.classList.add('started'); film.classList.remove('paused', 'ended'); fToggle.textContent = '❚❚'; fToggle.setAttribute('aria-label', 'Pause'); if (!fRaf) fRaf = requestAnimationFrame(fLoop); }
function onPause() { film.classList.add('paused'); if (!src.ended()) { fToggle.textContent = '▶'; fToggle.setAttribute('aria-label', 'Play'); } fRender(); }
function onEnded() { film.classList.add('ended', 'paused'); fToggle.textContent = '↻'; fToggle.setAttribute('aria-label', 'Replay'); fRender(); }
function fPlay() { film.classList.add('started'); src.play(); }
function fPause() { src.pause(); }
function seek(t) { film.classList.add('started'); film.classList.remove('ended'); src.seek(t); src.play(); }
const fToggleIt = () => src.playing() ? fPause() : (src.ended() ? seek(0) : fPlay());
/* switch between the two films */
function setReel(key, autoplay) {
  const next = key === 'anim' ? AN : AD;
  if (next !== src) {
    src.stop(); src = next; aScene = -1; at = 0; aEnded = false;
    film.dataset.mode = key; film.dataset.scene = key === 'anim' ? 'x' : 'off';
    film.classList.remove('ended', 'paused', 'started');
    reelTabs.forEach(b => { const on = b.dataset.reel === key; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    buildChapters(); src.mute(muted);
  }
  if (autoplay) seek(0); else fRender();
}
reelTabs.forEach(b => b.addEventListener('click', () => setReel(b.dataset.reel, true)));
$('#feReplay').addEventListener('click', () => seek(0));
$('#feNext').addEventListener('click', () => setReel(src === AD ? 'anim' : 'ad', true));
/* Start loading the advert inside the click itself (some browsers only allow sound if play() starts in the tap), silently, until the file opens. */
function prime() {
  if (primed || src !== AD || !vid.paused) return; primed = true; vid.volume = 0;
  const p = vid.play();
  if (p && p.then) p.then(() => { if (dossier.dataset.state !== 'open') { vid.pause(); vid.currentTime = 0; } }).catch(() => {});
}
vid.addEventListener('play', () => { if (src === AD) onPlay(); });
vid.addEventListener('pause', () => { if (src === AD) onPause(); });
vid.addEventListener('ended', () => { if (src === AD) onEnded(); });
vid.addEventListener('timeupdate', () => { if (src === AD) fRender(); }); vid.addEventListener('seeked', () => { if (src === AD) fRender(); });
vid.addEventListener('error', () => { $('#adError').hidden = false; }, true);
vid.addEventListener('click', fToggleIt);
$('#filmStart').addEventListener('click', fToggleIt);
fToggle.addEventListener('click', fToggleIt);
$('#filmReplay').addEventListener('click', () => seek(0));
fMute.addEventListener('click', () => { muted = !muted; src.mute(muted); fMute.textContent = muted ? '🔇' : '🔊'; fMute.setAttribute('aria-pressed', muted); fMute.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off'); });
film.addEventListener('keydown', e => {
  if (e.target.closest('button')) return;
  if (e.key === ' ') { e.preventDefault(); fToggleIt(); }
  else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); seek(clamp(src.time() + (e.key === 'ArrowRight' ? 5 : -5), 0, src.dur() - .1)); }
});
// the flashlight scene follows the cursor
screen.addEventListener('pointermove', e => {
  if (src !== AN) return; const r = screen.getBoundingClientRect();
  screen.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); screen.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); userSpot = true;
});
screen.addEventListener('pointerleave', () => userSpot = false);
// click or drag on the progress line to jump
const seekTo = e => { const r = fSeek.getBoundingClientRect(); const t = clamp((e.clientX - r.left) / r.width, 0, 1) * src.dur(); film.classList.add('started'); film.classList.remove('ended'); if (src === AD && vid.readyState < 1) seek(t); else src.seek(Math.min(t, src.dur() - .05)); fRender(); };
fSeek.addEventListener('pointerdown', e => { fSeek.setPointerCapture(e.pointerId); seekTo(e); const mv = ev => seekTo(ev); fSeek.addEventListener('pointermove', mv); fSeek.addEventListener('pointerup', () => fSeek.removeEventListener('pointermove', mv), { once: true }); });
// pause when scrolled away (not while it is in the fullscreen player)
new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio < .2 && src.playing() && !player.contains(film)) fPause(); }), { threshold: [.2] }).observe(film);
buildChapters();

/* ---------- Dossier: DECLASSIFY opens the case file and plays the advert ---------- */
const dossier = $('#dossier'), cover = $('#dzCover');
function declassify() {
  if (dossier.dataset.state !== 'closed') { seek(0); return; }
  dossier.dataset.state = 'opening'; Sound.hit('stamp'); prime();
  setTimeout(() => { dossier.dataset.state = 'open'; cover.setAttribute('aria-hidden', 'true'); seek(0); film.focus({ preventScroll: true }); }, reduced ? 0 : 1650);
}
$('#declassify').addEventListener('click', declassify);
// hero "Watch the film" button: jump to the dossier and open it
$('#rsFilm').addEventListener('click', () => { prime(); setTimeout(declassify, reduced ? 0 : 750); });
dossier.addEventListener('pointermove', e => { const r = dossier.getBoundingClientRect(); dossier.style.setProperty('--lx', (e.clientX - r.left) + 'px'); dossier.style.setProperty('--ly', (e.clientY - r.top) + 'px'); });

/* ---------- Fullscreen player ---------- */
const player = $('#player'), pStage = $('#playerStage'), slot = $('#filmSlot');
let lastFocus = null;
function openPlayer() {
  if (dossier.dataset.state !== 'open') { dossier.dataset.state = 'open'; cover.setAttribute('aria-hidden', 'true'); }
  // phones without element fullscreen: hand over to the system video player
  if (!player.requestFullscreen && vid.webkitEnterFullscreen && src === AD) { fPlay(); try { vid.webkitEnterFullscreen(); } catch (e) {} return; }
  lastFocus = document.activeElement; film.style.transform = '';
  const wasPlaying = src.playing(), was = src.time();
  player.hidden = false; pStage.appendChild(film); document.body.classList.add('player-on');
  requestAnimationFrame(() => player.classList.add('on'));
  if (player.requestFullscreen) player.requestFullscreen().catch(() => {});
  $('#filmClose').focus();
  if (src.ended()) seek(0); else { if (src === AD && Math.abs(vid.currentTime - was) > .3) vid.currentTime = was; if (wasPlaying || !film.classList.contains('started')) fPlay(); }
}
function closePlayer() {
  if (player.hidden) return;
  const wasPlaying = src.playing();
  player.classList.remove('on'); slot.appendChild(film); player.hidden = true; document.body.classList.remove('player-on');
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  if (wasPlaying) fPlay();
  (lastFocus && lastFocus.isConnected && lastFocus !== document.body ? lastFocus : $('#filmFull')).focus({ preventScroll: true });
}
$('#filmFull').addEventListener('click', openPlayer);
$('#filmClose').addEventListener('click', closePlayer);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && !player.hidden) closePlayer(); });
player.addEventListener('keydown', e => {
  if (e.key === 'Escape') { e.preventDefault(); closePlayer(); }
  else if (e.key === 'm' || e.key === 'M') fMute.click();
  else if (e.key === 'k' || e.key === 'K') { e.preventDefault(); fToggleIt(); }
  else if (e.key === 'Tab') { const f = $$('button', player).filter(b => b.offsetParent); const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
});

// the screen tilts slightly towards the cursor
if (finePointer && !reduced) {
  screen.addEventListener('pointermove', e => {
    if (player.contains(film)) return;
    const r = screen.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    film.style.transform = `perspective(1400px) rotateY(${x * 5}deg) rotateX(${-y * 4}deg)`;
  });
  screen.addEventListener('pointerleave', () => { film.style.transform = ''; });
}

/* ======================================================================
   FEEDBACK (demo only — nothing is sent)
   ====================================================================== */
const form = $('#fbForm'), rateText = $('#rateText'), txt = $('#fbText');
const rateWords = ['', 'Not for me', 'Slightly', 'Somewhat', 'Very', 'Extremely'];
const rateLabels = $$('#rating label');
const paintRate = n => rateLabels.forEach((l, i) => l.classList.toggle('on', i < n));
$$('#rating input').forEach(inp => inp.addEventListener('change', () => { paintRate(+inp.value); rateText.textContent = '· ' + rateWords[inp.value]; }));
rateLabels.forEach((l, i) => { l.addEventListener('pointerenter', () => paintRate(i + 1)); l.addEventListener('pointerleave', () => paintRate(+(form.rate.value || 0))); });
$$('input[name="concept"]').forEach(inp => inp.addEventListener('change', () => { const k = { 'RE:VITA': 'vita', 'RE:HYDRATE': 'hydrate', 'RE:GLOW': 'glow' }[inp.value]; if (k) window.RE.setVariant(k); }));
txt.addEventListener('input', () => $('#fbCount').textContent = `${txt.value.length} / 240`);
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* "The brand" option: general brand feedback or a collaboration enquiry (teacher feedback) */
const brandBox = $('#brandBox'), productOnly = [$('#rating').closest('fieldset'), $('input[name="fit"]').closest('fieldset'), txt.closest('label')];
const isBrand = () => form.concept.value === 'The brand itself';
const syncBrand = () => {
  const b = isBrand(); brandBox.hidden = !b; productOnly.forEach(el => el.hidden = b);
  const collab = form.brandType.value === 'Collaboration enquiry';
  $('#contactLabel').hidden = !collab;
  $('#brandMsgLabel').firstChild.textContent = collab ? 'Tell us about your idea' : 'Your thoughts on the RE: brand';
  $('#brandMsg').placeholder = collab ? 'Who are you, and how would you like to work with RE:? (e.g. a café, a club, a school event)' : 'The name, the logo, the colours, the campaign… what works and what doesn’t?';
};
$$('input[name="concept"], input[name="brandType"]').forEach(i => i.addEventListener('change', syncBrand));

/* Live sending (optional). Paste a free Web3Forms access key here to receive submissions by email.
   Leave it empty and the form stays an honest demo that sends nothing. */
const WEB3FORMS_KEY = '';
const LIVE = WEB3FORMS_KEY.length > 10;
if (LIVE) {
  $('#fbFlag').innerHTML = '<b>Live form</b> Your answers are emailed to the RE: student team. Please don’t include personal information unless you want us to reply.';
  $('#fbSubmit').firstChild.textContent = 'Send my feedback ';
}
const collect = () => {
  const brand = isBrand();
  return brand
    ? { Topic: form.brandType.value, Message: $('#brandMsg').value.trim(), Contact: form.brandType.value === 'Collaboration enquiry' ? $('#brandContact').value.trim() : '' }
    : { Concept: form.concept.value, Interest: form.rate.value ? form.rate.value + ' / 5 · ' + rateWords[form.rate.value] : '', 'Routine fit': form.fit.value, Comment: txt.value.trim() };
};
form.addEventListener('submit', async e => {
  e.preventDefault();
  const err = $('#fbError'), out = $('#fbPreview'), btn = $('#fbSubmit');
  if (!form.concept.value) { err.textContent = 'Please choose an option first.'; out.hidden = true; return; }
  if (isBrand() && !$('#brandMsg').value.trim()) { err.textContent = 'Please write a short message first.'; out.hidden = true; return; }
  err.textContent = '';
  const data = collect();
  const rows = Object.entries(data).filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  if (!LIVE) {
    out.innerHTML = `<h4>Preview · not sent</h4><dl>${rows}</dl><p>This is a demonstration. Your feedback has not been sent or saved anywhere. Please share it with the RE: team in person.</p>`;
    out.hidden = false; return;
  }
  if ($('#botcheck').checked) return; // spam bot
  btn.disabled = true; out.hidden = false; out.innerHTML = '<h4>Sending…</h4>';
  try {
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: WEB3FORMS_KEY, subject: 'RE: website — ' + (data.Topic || data.Concept), from_name: 'RE: website', ...data }) });
    const json = await res.json();
    if (!json.success) throw new Error(json.message || 'Not sent');
    out.innerHTML = `<h4>Sent · thank you!</h4><dl>${rows}</dl><p>The RE: team will read every message.</p>`;
    form.reset(); paintRate(0); rateText.textContent = ''; syncBrand();
  } catch (x) {
    out.innerHTML = `<h4>Not sent</h4><p>Something went wrong (${esc(String(x.message || x))}). Please try again later or tell the RE: team in person.</p>`;
  } finally { btn.disabled = false; }
});

/* retry an image once if its first load fails (slow or flaky connection) */
document.querySelectorAll('img').forEach(function (im) {
  im.addEventListener('error', function () {
    if (im.dataset.retry) return;
    im.dataset.retry = '1';
    var u = im.getAttribute('src');
    setTimeout(function () { im.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=1'; }, 900);
  });
});

/* ---------- Pitch mode: open index.html#films, click once, and both films play back to back in fullscreen ---------- */
const otherReel = () => setReel(src === AD ? 'anim' : 'ad', true);
document.addEventListener('keydown', e => { if ((e.key === 'n' || e.key === 'N') && !e.target.closest('input,textarea') && (!player.hidden || film.contains(e.target)) && film.classList.contains('started')) { e.preventDefault(); otherReel(); } });
if (/[#?&]films\b/.test(location.hash + location.search)) {
  let queued = true;
  const hint = document.createElement('button');
  hint.type = 'button'; hint.className = 'pitch-hint'; hint.textContent = 'Click to play both films';
  document.body.appendChild(hint);
  const jump = () => $('#campaign').scrollIntoView({ behavior: 'instant', block: 'start' });
  addEventListener('load', () => setTimeout(jump, 60)); jump();
  const start = () => {
    hint.remove(); removeEventListener('keydown', onKey);
    setReel('ad', false); openPlayer(); seek(0);
  };
  const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(); } };
  hint.addEventListener('click', start); addEventListener('keydown', onKey);
  // when the advert ends, carry straight on to the animated briefing (once)
  vid.addEventListener('ended', () => { if (queued && src === AD) { queued = false; setTimeout(() => { if (src === AD && src.ended()) setReel('anim', true); }, 1300); } });
}
})();

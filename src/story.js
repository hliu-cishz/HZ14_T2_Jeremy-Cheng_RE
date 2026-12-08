/* RE: — "Inside RE:" signature scroll story.
   A pinned Three.js scene whose every parameter is a function of scroll progress, so it plays forwards
   and backwards with the visitor's scroll. Conceptual demonstration: not to scale, nothing measured. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStraw, studioLights, VARIANTS } from './model.js';

const sec = document.getElementById('inside');
if (sec && !sec.dataset.s3) { sec.dataset.s3 = '1'; try { init(); } catch (e) { console.warn('RE: 3D story unavailable', e); sec.classList.remove('s3-live'); sec.classList.add('s3-static'); } }

function init() {
  const $ = (s, r = sec) => r.querySelector(s), $$ = (s, r = sec) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const canvas = $('.s3-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  sec.classList.add('s3-live'); sec.classList.remove('s3-static');
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.transmissionResolutionScale = .6;
  let dpr = Math.min(devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .9; pm.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 400); scene.add(camera);

  /* ---------- backdrop: gradient + oversized word + caustics + cursor ripples (refracted by the straw) ---------- */
  const wordTex = word => {
    const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    let fs = 760; x.font = `800 ${fs}px Manrope, Arial, sans-serif`; x.letterSpacing = '-30px';
    while (x.measureText(word).width > 1900 && fs > 200) { fs -= 20; x.font = `800 ${fs}px Manrope, Arial, sans-serif`; }
    x.fillText(word, 1024, 560);
    const t = new THREE.CanvasTexture(c); t.minFilter = THREE.LinearMipmapLinearFilter; return t;
  };
  const RIPS = 6;
  const bgMat = new THREE.ShaderMaterial({
    toneMapped: false, depthWrite: false,
    uniforms: {
      uC0: { value: new THREE.Color() }, uC1: { value: new THREE.Color() }, uTexA: { value: null }, uTexB: { value: null }, uMix: { value: 0 },
      uTime: { value: 0 }, uCaustic: { value: 0 }, uShift: { value: 0 }, uAspect: { value: 1 }, uWord: { value: 1 },
      uRip: { value: Array.from({ length: RIPS }, () => new THREE.Vector4(0, 0, -99, 0)) }
    },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `
      varying vec2 vUv;
      uniform vec3 uC0, uC1; uniform sampler2D uTexA, uTexB; uniform float uMix, uTime, uCaustic, uShift, uAspect, uWord;
      uniform vec4 uRip[${RIPS}];
      float caustic(vec2 p, float t){
        vec2 q = p + vec2(sin(p.y * .9 + t), cos(p.x * .8 - t * .8)) * .9;
        float a = sin(q.x + sin(q.y * 1.7 + t * .6) * .8);
        float b = sin(q.y * 1.2 + sin(q.x * 1.3 - t * .5) * .8);
        return pow(clamp(1. - abs(a + b) * .5, 0., 1.), 9.);
      }
      void main(){
        vec2 uv = vUv; vec2 p = (uv - .5) * vec2(uAspect, 1.);
        vec2 off = vec2(0.); float shade = 0.;
        for (int k = 0; k < ${RIPS}; k++) {
          vec4 r = uRip[k]; float age = uTime - r.z;
          if (age < 0. || age > 3.) continue;
          vec2 d = p - (r.xy - .5) * vec2(uAspect, 1.); float dist = length(d) + 1e-4;
          float front = dist - age * .32;
          float env = exp(-front * front / .006) * exp(-age * 1.5) * r.w;
          float w = sin(front * 70.) * env;
          off += d / dist * w * .006; shade += w;
        }
        vec2 q = uv + off;
        vec3 col = mix(uC0, uC1, smoothstep(.05, 1.0, length((q - vec2(.5, .48)) * vec2(uAspect * .75, 1.1))));
        vec2 tu = vec2((q.x - .5) * uAspect * .62 + .5 + uShift, q.y);
        float ta = texture2D(uTexA, tu).a, tb = texture2D(uTexB, tu).a;
        float txt = mix(ta, tb, uMix) * step(0., tu.x) * step(tu.x, 1.);
        col = mix(col, mix(uC1, vec3(1.), .25), txt * .45 * uWord);
        float c = clamp(caustic(q * vec2(uAspect, 1.) * 20. + 20., uTime * .55), 0., 1.);
        col += c * .12 * uCaustic * vec3(1., 1., .97);
        col += shade * .09;
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`
  });
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
  backdrop.position.z = -120; backdrop.renderOrder = -1; camera.add(backdrop);

  /* ---------- product ---------- */
  let vKey = (window.RE && window.RE.variant) || 'vita';
  const straw = buildStraw({ variant: vKey });
  const rig = new THREE.Group(), tiltG = new THREE.Group();
  rig.add(tiltG); tiltG.add(straw.group); scene.add(rig);
  const L = studioLights(scene, VARIANTS[vKey].rim);

  /* colours (morph) */
  const col = { bead: new THREE.Color(VARIANTS[vKey].bead), bg0: new THREE.Color(VARIANTS[vKey].bg0), bg1: new THREE.Color(VARIANTS[vKey].bg1), rim: new THREE.Color(VARIANTS[vKey].rim) };
  const from = {}, to = {};
  let morphT = 1;
  bgMat.uniforms.uTexA.value = wordTex(VARIANTS[vKey].word); bgMat.uniforms.uTexB.value = bgMat.uniforms.uTexA.value;
  const morphTo = key => {
    if (!VARIANTS[key] || key === vKey && morphT >= 1) return;
    vKey = key; const v = VARIANTS[key];
    for (const k of Object.keys(col)) { from[k] = col[k].clone(); to[k] = new THREE.Color(v[k]); }
    bgMat.uniforms.uTexB.value = wordTex(v.word); bgMat.uniforms.uMix.value = 0;
    morphT = 0; syncButtons(); wake();
  };
  const syncButtons = () => $$('.s3-variants button').forEach(b => b.setAttribute('aria-pressed', b.dataset.variant === vKey));
  $$('.s3-variants button').forEach(b => b.addEventListener('click', () => window.RE ? window.RE.setVariant(b.dataset.variant) : morphTo(b.dataset.variant)));
  addEventListener('re:variant', e => morphTo(e.detail.key));
  syncButtons();

  /* ---------- scroll keyframes ----------
     px/py: position · tilt: lean · yaw/pitch: turntable · spin: about its own axis · dist: camera distance
     clarity: frosted → see-through · explode: parts separate · lab1/lab2: callouts · level/flow/diss: concept liquid */
  const K = [
    { p: 0,    px: 9,  py: -2, tilt: -1.0,  yaw: .55,  pitch: .18, spin: 0,   dist: 50, clarity: 0, explode: 0,   lab1: 0, lab2: 0, level: 0, flow: 0, diss: 0, caus: 0,  shift: .32, word: 1 },
    { p: .12,  px: 0,  py: 0,  tilt: -.62,  yaw: .08,  pitch: .1,  spin: .4,  dist: 36, clarity: 0, explode: 0,   lab1: 0, lab2: 0, level: 0, flow: 0, diss: 0, caus: 0,  shift: .12, word: 1 },
    { p: .27,  px: 0,  py: 0,  tilt: -.36,  yaw: -1.2, pitch: .38, spin: 1.7, dist: 28, clarity: 0, explode: 0,   lab1: 0, lab2: 0, level: 0, flow: 0, diss: 0, caus: 0,  shift: 0,   word: .8 },
    { p: .36,  px: 0,  py: 0,  tilt: -.16,  yaw: -.5,  pitch: .16, spin: 2.3, dist: 34, clarity: 1, explode: .9,  lab1: 1, lab2: 0, level: 0, flow: 0, diss: 0, caus: 0,  shift: -.06, word: .6 },
    { p: .44,  px: 0,  py: 0,  tilt: -.12,  yaw: -.25, pitch: .12, spin: 2.5, dist: 33, clarity: 1, explode: 1,   lab1: 1, lab2: 0, level: 0, flow: 0, diss: 0, caus: 0,  shift: -.1, word: .5 },
    { p: .56,  px: 0,  py: 0,  tilt: -.06,  yaw: .3,   pitch: .22, spin: 2.9, dist: 10, clarity: 1, explode: .3,  lab1: 0, lab2: 1, level: 0, flow: 0, diss: 0, caus: .2, shift: -.16, word: .25 },
    { p: .64,  px: 0,  py: 0,  tilt: -.1,   yaw: .45,  pitch: .16, spin: 3.0, dist: 14, clarity: 1, explode: 0,   lab1: 0, lab2: 0, level: .45, flow: 1, diss: 0, caus: 1, shift: -.2, word: .25 },
    { p: .74,  px: 0,  py: 0,  tilt: -.14,  yaw: .55,  pitch: .14, spin: 3.2, dist: 17, clarity: 1, explode: 0,   lab1: 0, lab2: 0, level: 1,  flow: 1, diss: .25, caus: 1, shift: -.24, word: .3 },
    { p: .86,  px: 0,  py: 0,  tilt: -.2,   yaw: .3,   pitch: .14, spin: 3.6, dist: 19, clarity: .9, explode: 0,  lab1: 0, lab2: 0, level: 1,  flow: 1, diss: 1, caus: .7, shift: -.28, word: .5 },
    { p: 1,    px: 0,  py: 0,  tilt: -.62,  yaw: .06,  pitch: .1,  spin: 6.68, dist: 36, clarity: 0, explode: 0,  lab1: 0, lab2: 0, level: 0,  flow: 0, diss: 0, caus: 0, shift: -.36, word: 1 }
  ];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const at = p => {
    let i = 1; while (i < K.length - 1 && p > K[i].p) i++;
    const a = K[i - 1], b = K[i], t = ease(clamp((p - a.p) / (b.p - a.p)));
    const o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o;
  };

  /* ---------- chapters, callouts, rail ---------- */
  const chapters = $$('.s3-ch'), ticks = $$('.s3-rail i'), callouts = $$('.s3-callout');
  const fill = $('.s3-rail b');
  let curCh = -1;
  const setChapter = p => {
    let n = 0; chapters.forEach((c, i) => { if (p >= +c.dataset.a - .001) n = i; });
    if (n === curCh) return; curCh = n;
    chapters.forEach((c, i) => c.classList.toggle('on', i === n));
    ticks.forEach((t, i) => t.classList.toggle('on', i <= n));
  };
  const v3 = new THREE.Vector3();

  /* ---------- sizing ---------- */
  let W = 1, H = 1, desktop = true;
  const resize = () => {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    desktop = W >= 900;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    if (desktop) camera.setViewOffset(W, H, -W * .13, 0, W, H); else camera.setViewOffset(W, H, 0, H * .17, W, H);
    camera.updateProjectionMatrix();
    const vh = 2 * 120 * Math.tan(THREE.MathUtils.degToRad(15)) * 1.5;
    backdrop.scale.set(vh * camera.aspect, vh, 1);
    bgMat.uniforms.uAspect.value = camera.aspect;
    wake();
  };
  new ResizeObserver(resize).observe(canvas);

  /* ---------- input: gentle parallax + water ripples ---------- */
  let mx = 0, my = 0, sx = 0, sy = 0, vx = 0, vy = 0, ri = 0, lastRip = { x: -1, y: -1 };
  const ripple = (u, v, s) => { bgMat.uniforms.uRip.value[ri].set(u, v, bgMat.uniforms.uTime.value, s); ri = (ri + 1) % RIPS; wake(); };
  canvas.parentElement.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect(); const u = (e.clientX - r.left) / r.width, v = 1 - (e.clientY - r.top) / r.height;
    mx = u * 2 - 1; my = v * 2 - 1;
    if (Math.hypot((u - lastRip.x) * W, (v - lastRip.y) * H) > 70) { ripple(u, v, .55); lastRip = { x: u, y: v }; }
    wake();
  });
  canvas.parentElement.addEventListener('pointerdown', e => { const r = canvas.getBoundingClientRect(); ripple((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height, 1.4); });
  canvas.parentElement.addEventListener('pointerleave', () => { mx = my = 0; });

  /* ---------- loop ---------- */
  const progress = () => { const r = sec.getBoundingClientRect(), total = sec.offsetHeight - innerHeight; return total > 0 ? clamp(-r.top / total) : 0; };
  let P = progress(), raf = 0, visible = false, last = performance.now(), t = 0, slow = 0, frames = 0;
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    const target = progress();
    P += (target - P) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - P) < 1e-4) P = target;
    const s = at(P);
    // springs for the cursor parallax
    vx += ((mx - sx) * 40 - vx * 9) * dt; vy += ((my - sy) * 40 - vy * 9) * dt; sx += vx * dt; sy += vy * dt;
    rig.position.set(s.px, s.py, 0);
    rig.rotation.set(s.pitch - sy * .05, s.yaw + sx * .12, 0);
    tiltG.rotation.z = s.tilt;
    straw.group.rotation.y = s.spin;
    camera.position.set(0, 0, s.dist); camera.lookAt(0, 0, 0);
    // morph between concepts: beads, backdrop, light and word all change together
    if (morphT < 1) {
      morphT = Math.min(1, morphT + dt / .9); const k = ease(morphT);
      for (const c of Object.keys(col)) col[c].copy(from[c]).lerp(to[c], k);
      bgMat.uniforms.uMix.value = k;
      if (morphT >= 1) { bgMat.uniforms.uTexA.value = bgMat.uniforms.uTexB.value; bgMat.uniforms.uMix.value = 0; }
    }
    straw.setBeadColor(col.bead);
    bgMat.uniforms.uC0.value.copy(col.bg0); bgMat.uniforms.uC1.value.copy(col.bg1); L.rim.color.copy(col.rim);
    bgMat.uniforms.uTime.value = t;
    bgMat.uniforms.uCaustic.value = Math.min(1, s.caus + (vKey === 'hydrate' ? .35 : 0));
    bgMat.uniforms.uShift.value = s.shift; bgMat.uniforms.uWord.value = s.word;
    straw.apply({ clarity: s.clarity, explode: s.explode, level: s.level, flow: s.flow, dissolve: s.diss }, dt, t);
    renderer.render(scene, camera);
    // UI follows the same progress
    setChapter(P); fill.style.transform = `scaleY(${P})`;
    rig.updateMatrixWorld(true);
    const A = straw.anchors();
    callouts.forEach(el => {
      const k = el.dataset.k, a = A[k]; if (!a) return;
      const op = k === 'beads' ? s.lab2 : s.lab1;
      el.style.opacity = op.toFixed(3); el.style.visibility = op < .02 ? 'hidden' : 'visible';
      if (op < .02) return;
      v3.copy(a); straw.group.localToWorld(v3); v3.project(camera);
      const X = (v3.x + 1) / 2 * W, Y = (1 - v3.y) / 2 * H, safe = X > 20 && X < W - 200 && Y > (desktop ? 150 : 200) && Y < H - 70;
      el.style.visibility = safe ? 'visible' : 'hidden';
      el.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px)`;
    });
    // keep it smooth on slower machines: lower the resolution if frames are slow
    frames++; slow += dt > .026 ? 1 : 0;
    if (frames === 50) { if (slow > 25 && dpr > .8) { dpr = Math.max(.75, dpr - .35); renderer.setPixelRatio(dpr); resize(); } frames = slow = 0; }
    raf = visible && !document.hidden ? requestAnimationFrame(frame) : 0;
  }
  function wake() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) wake(); }, { rootMargin: '120px 0px' }).observe(sec);
  document.addEventListener('visibilitychange', wake);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { bgMat.uniforms.uTexA.value = bgMat.uniforms.uTexB.value = wordTex(VARIANTS[vKey].word); });
  resize();
  // first frame immediately so there is never an empty box
  visible = true; frame(performance.now()); visible = false;
  sec.dispatchEvent(new CustomEvent('s3-ready'));
}

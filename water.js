/* RE: — hero water surface. A tiny WebGL shader draws soft caustic light and ripples that spread from the cursor
   (and from taps). It only lights and shades the backdrop layer: the headline and buttons sit above it and are never distorted.
   Runs at reduced resolution, only while the hero is on screen, and not at all with reduced motion. */
(() => {
'use strict';
const hero = document.querySelector('.rs'), cv = document.querySelector('.rs-water');
if (!hero || !cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
if (!gl) return;
const N = 10, SCALE = .5;
const vs = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }';
const fs = `precision mediump float;
uniform vec2 uRes; uniform float uT; uniform vec4 uR[${N}];
float height(vec2 p){
  float s = 0.;
  for (int i = 0; i < ${N}; i++) {
    vec4 r = uR[i]; float age = uT - r.z;
    if (age < 0. || age > 4.) continue;
    float f = length(p - r.xy) - age * 210.;
    s += sin(f * .075) * exp(-f * f / 5200.) * exp(-age * 1.25) * r.w;
  }
  return s;
}
float caustic(vec2 p, float t){
        vec2 q = p + vec2(sin(p.y * .9 + t), cos(p.x * .8 - t * .8)) * .9;
        float a = sin(q.x + sin(q.y * 1.7 + t * .6) * .8);
        float b = sin(q.y * 1.2 + sin(q.x * 1.3 - t * .5) * .8);
        return pow(clamp(1. - abs(a + b) * .5, 0., 1.), 9.);
      }
void main(){
  vec2 p = gl_FragCoord.xy / ${SCALE.toFixed(2)};
  float e = 3.;
  float hx = height(p + vec2(e, 0.)) - height(p - vec2(e, 0.));
  float hy = height(p + vec2(0., e)) - height(p - vec2(0., e));
  vec3 n = normalize(vec3(-hx, -hy, 1.2));
  vec3 L = normalize(vec3(-.45, .6, .65));
  float spec = pow(max(dot(reflect(-L, n), vec3(0., 0., 1.)), 0.), 60.) * 1.4;
  float slope = dot(n.xy, vec2(.6, .5));
  vec2 q = (p + n.xy * 40.) * ${SCALE.toFixed(2)} / uRes.y;
  float c = clamp(caustic(q * 24. + 30., uT * .5), 0., 1.);
  float light = clamp(spec + max(slope, 0.) * .9 + c * .07, 0., .8);
  float dark = clamp(max(-slope, 0.) * .5, 0., .35);
  gl_FragColor = vec4(vec3(light), light + dark);
}`;
const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
let prog;
try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); }
catch (e) { console.warn('RE: water effect off', e); return; }
gl.useProgram(prog);
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const uRes = gl.getUniformLocation(prog, 'uRes'), uT = gl.getUniformLocation(prog, 'uT'), uR = gl.getUniformLocation(prog, 'uR');
const rips = new Float32Array(N * 4).fill(0); for (let i = 0; i < N; i++) rips[i * 4 + 2] = -99;
let ri = 0, t = 0, W = 1, H = 1;
document.documentElement.classList.add('has-water');

const size = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = Math.max(1, Math.round(W * SCALE)); cv.height = Math.max(1, Math.round(H * SCALE)); gl.viewport(0, 0, cv.width, cv.height); };
new ResizeObserver(size).observe(cv); size();

const add = (x, y, s) => { const r = cv.getBoundingClientRect(); rips.set([x - r.left, r.bottom - y, t, s], ri * 4); ri = (ri + 1) % N; };
let lx = -999, ly = -999, lt = 0;
hero.addEventListener('pointermove', e => {
  const d = Math.hypot(e.clientX - lx, e.clientY - ly), now = performance.now();
  if (d > 46) { add(e.clientX, e.clientY, Math.min(1.1, .35 + d / (now - lt + 16) * .25)); lx = e.clientX; ly = e.clientY; lt = now; }
});
hero.addEventListener('pointerdown', e => { if (!e.target.closest('button,a')) add(e.clientX, e.clientY, 2.2); });

let raf = 0, visible = true, prev = performance.now(), skip = false;
const frame = now => {
  raf = 0; if (!visible || document.hidden) return;
  const dt = Math.min(.05, (now - prev) / 1000); prev = now; t += dt;
  skip = !skip;   // ~30 fps is plenty for a soft light layer and halves the GPU cost
  if (!skip) { gl.uniform2f(uRes, cv.width, cv.height); gl.uniform1f(uT, t); gl.uniform4fv(uR, rips); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  raf = requestAnimationFrame(frame);
};
const wake = () => { if (!raf && visible && !document.hidden) { prev = performance.now(); raf = requestAnimationFrame(frame); } };
new IntersectionObserver(es => { visible = es[0].isIntersecting; wake(); }, { threshold: 0 }).observe(hero);
document.addEventListener('visibilitychange', wake);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; visible = false; cv.style.display = 'none'; });
wake();
})();

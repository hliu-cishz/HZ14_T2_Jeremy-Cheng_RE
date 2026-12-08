/* RE: — procedural 3D models (Three.js). Units are roughly centimetres.
   A single-use cornstarch-based straw (20 cm × 1 cm) with a filtered middle chamber of model beads,
   and the cardboard pack. Everything is generated in code: no downloaded models or photos. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const VARIANTS = {
  vita:    { key: 'vita',    word: 'VITA',    concept: 'VITAMIN CONCEPT',     bead: '#566B2F', dark: '#3f5020', tint: '#DCE8C7', bg0: '#eef2e1', bg1: '#9fb47d', rim: '#e8f2c9' },
  hydrate: { key: 'hydrate', word: 'HYDRATE', concept: 'ELECTROLYTE CONCEPT', bead: '#4F8CA8', dark: '#2f6680', tint: '#D9EDF3', bg0: '#e8f3f7', bg1: '#7fb0c7', rim: '#cfeeff' },
  glow:    { key: 'glow',    word: 'GLOW',    concept: 'COLLAGEN CONCEPT',    bead: '#C97998', dark: '#9e4f70', tint: '#F6E0E7', bg0: '#f9eef1', bg1: '#d79ab3', rim: '#ffe0ec' }
};

export const DIM = { R: .5, r: .44, HALF: 10, CH: 3.4 };   // outer/inner radius, half length, chamber half length

const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ---------- textures ---------- */
function shellRoughnessTex() {
  // faint extrusion streaks running along the straw + tiny speckles: a little imperfect, like a moulded part
  const c = canvas(512, 64), x = c.getContext('2d'), img = x.createImageData(512, 64);
  const band = Array.from({ length: 512 }, (_, i) => 200 + 30 * Math.sin(i * .21) * Math.sin(i * .037 + 1) + (rand() - .5) * 40);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 512; i++) {
    const v = Math.max(120, Math.min(255, band[i] + (rand() - .5) * 26)), k = (j * 512 + i) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function speckleTex(size = 256, amount = 70) {
  const c = canvas(size, size), x = c.getContext('2d'), img = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = 128 + (rand() - .5) * amount + (rand() > .985 ? 60 : 0); img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function filterAlphaTex() {
  // perforated disc: a food-safe mesh concept
  const c = canvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#000';
  for (let j = 0; j < 15; j++) for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(14 + i * 16.5 + (j % 2) * 8, 14 + j * 16.5, 5.2, 0, 7); x.fill(); }
  return new THREE.CanvasTexture(c);
}

/* the RE: wordmark drawn on a 2D canvas (same geometry as the site's SVG logo) */
export function drawWordmark(x, ox, oy, s, cols) {
  x.save(); x.translate(ox, oy); x.scale(s, s);
  x.fillStyle = cols.text; x.font = '800 118px Manrope, Arial, sans-serif'; x.letterSpacing = '-12px'; x.textBaseline = 'alphabetic';
  x.fillText('RE', 0, 98); x.letterSpacing = '0px';
  x.strokeStyle = cols.straw; x.lineWidth = 8; x.lineCap = 'round'; x.stroke(new Path2D('M164 40V26C164 14 171 8 183 8H206'));
  x.fillStyle = cols.b1; x.beginPath(); x.arc(164, 60, 11.5, 0, 7); x.fill();
  x.fillStyle = cols.b2; x.beginPath(); x.arc(164, 88, 11.5, 0, 7); x.fill();
  x.restore();
}

/* printed band on the straw: text runs along the length, white so the material colour tints it */
function strawPrintTex() {
  const c = canvas(512, 2048), x = c.getContext('2d');
  x.clearRect(0, 0, 512, 2048);
  x.save(); x.translate(256, 1024); x.rotate(-Math.PI / 2);
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '800 150px Manrope, Arial, sans-serif'; x.letterSpacing = '-8px'; x.fillText('RE:', -560, 6);
  x.letterSpacing = '10px'; x.font = '700 46px Manrope, Arial, sans-serif'; x.fillText('THINK THE WAY YOU DRINK', 230, 8);
  x.restore();
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
}

/* ---------- straw ---------- */
function tubeProfile(y0, y1, R, r) {
  const pts = [], k = (R - r) / 2, m = (R + r) / 2, N = 8;
  pts.push(new THREE.Vector2(r, y1)); pts.push(new THREE.Vector2(r, y0));
  for (let i = 1; i < N; i++) { const a = Math.PI - Math.PI * i / N; pts.push(new THREE.Vector2(m + Math.cos(a) * k, y0 - Math.sin(a) * k)); }
  pts.push(new THREE.Vector2(R, y0)); pts.push(new THREE.Vector2(R, y1));
  for (let i = 1; i < N; i++) { const a = Math.PI * i / N; pts.push(new THREE.Vector2(m + Math.cos(a) * k, y1 + Math.sin(a) * k)); }
  pts.push(new THREE.Vector2(r, y1));
  return pts;
}

export function buildStraw(opts = {}) {
  const { R, r, HALF, CH } = DIM;
  const v = VARIANTS[opts.variant || 'vita'];
  const group = new THREE.Group(); group.name = 'straw';
  const rough = shellRoughnessTex();

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: '#f5efdf', roughness: .42, roughnessMap: rough, metalness: 0, transmission: .94, thickness: .16, ior: 1.48,
    attenuationColor: '#efe2bf', attenuationDistance: 2.2, clearcoat: .55, clearcoatRoughness: .32, specularIntensity: .9,
    side: THREE.DoubleSide, transparent: true, depthWrite: true
  });
  const shot = opts.mode === 'shot';
  if (shot) Object.assign(shellMat, { transmission: 0, opacity: .34, roughness: .3, depthWrite: false });
  const segs = {};
  // one seamless tube while assembled; three separate parts appear only when it is pulled apart
  const whole = new THREE.Mesh(new THREE.LatheGeometry(tubeProfile(-HALF, HALF, R, r), 72), shellMat);
  whole.renderOrder = 3; group.add(whole);
  const seg = (name, y0, y1) => {
    const g = new THREE.LatheGeometry(tubeProfile(y0, y1, R, r), 72);
    const m = new THREE.Mesh(g, shellMat); m.name = name; m.renderOrder = 3; group.add(m); segs[name] = m; return m;
  };
  seg('mouth', CH + .06, HALF); seg('chamber', -CH + .06, CH - .06); seg('inlet', -HALF, -CH - .06);

  // printed band (lower section)
  const printMat = new THREE.MeshStandardMaterial({ color: v.bead, map: strawPrintTex(), transparent: true, roughness: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  const print = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.004, R * 1.004, 6.4, 72, 1, true, -Math.PI * .3, Math.PI * .6), printMat);
  print.position.y = -6.2; print.renderOrder = 4; group.add(print);

  // retaining filters
  const fAlpha = filterAlphaTex();
  const capMat = new THREE.MeshStandardMaterial({ color: '#ece4cc', roughness: .75, alphaMap: fAlpha, alphaTest: .5, side: THREE.DoubleSide });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#dcd2b4', roughness: .6 });
  const filters = [CH, -CH].map(y => {
    const f = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r - .005, r - .005, .05, 48), [rimMat, capMat, capMat]);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r - .02, .028, 10, 56), rimMat); rim.rotation.x = Math.PI / 2;
    f.add(disc, rim); f.position.y = y; group.add(f); return f;
  });

  // beads: packed in the chamber with a simple relaxation so they don't overlap
  const beads = [], N = 64;
  for (let i = 0; i < N; i++) { const a = rand() * Math.PI * 2, d = Math.sqrt(rand()) * (r - .2); beads.push({ p: new THREE.Vector3(Math.cos(a) * d, -CH + .25 + rand() * (CH * 2 - .5), Math.sin(a) * d), s: .16 + rand() * .035 }); }
  for (let it = 0; it < 60; it++) {
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = beads[i], b = beads[j], d = a.p.distanceTo(b.p), min = a.s + b.s;
      if (d < min && d > 1e-4) { const push = b.p.clone().sub(a.p).multiplyScalar((min - d) / d / 2); a.p.sub(push); b.p.add(push); }
    }
    beads.forEach(b => { const rr = Math.hypot(b.p.x, b.p.z), lim = r - b.s - .01; if (rr > lim) { b.p.x *= lim / rr; b.p.z *= lim / rr; } b.p.y = Math.max(-CH + b.s + .04, Math.min(CH - b.s - .04, b.p.y)); });
  }
  const beadMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .4, bumpMap: speckleTex(), bumpScale: .8, clearcoat: .8, clearcoatRoughness: .18, sheen: .25, sheenColor: '#ffffff', sheenRoughness: .5 });
  const beadMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 28, 20), beadMat, N);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), jitter = beads.map(() => .86 + rand() * .22);
  beads.forEach((b, i) => { q.setFromEuler(new THREE.Euler(rand() * 6, rand() * 6, 0)); mtx.compose(b.p, q, new THREE.Vector3(b.s, b.s * (.94 + rand() * .08), b.s)); beadMesh.setMatrixAt(i, mtx); });
  beadMesh.renderOrder = 1; group.add(beadMesh);

  // liquid (conceptual) — clear below the beads, tinted above them
  const liqMatLow = new THREE.MeshPhysicalMaterial({ color: '#bfe1ee', roughness: .08, transparent: true, opacity: .5, depthWrite: false, clearcoat: 1 });
  const liqMatHigh = liqMatLow.clone();
  const liqGeo = new THREE.CylinderGeometry(r - .015, r - .015, 1, 40, 1, false);
  liqGeo.translate(0, .5, 0);
  const liqLow = new THREE.Mesh(liqGeo, liqMatLow), liqHigh = new THREE.Mesh(liqGeo, liqMatHigh);
  liqLow.renderOrder = liqHigh.renderOrder = 2; liqLow.visible = liqHigh.visible = false;
  group.add(liqLow, liqHigh);

  // flow particles
  const PN = 140;
  const pMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .2, emissive: '#ffffff', emissiveIntensity: .25, transparent: true, opacity: .95 });
  const parts = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), pMat, PN);
  parts.renderOrder = 2; parts.visible = false; parts.frustumCulled = false; group.add(parts);
  const pData = Array.from({ length: PN }, () => ({ u: rand(), a: rand() * 6.283, rr: rand() * (r - .08), sp: .7 + rand() * .6, s: .034 + rand() * .03 }));

  const state = { explode: 0, clarity: 0, level: 0, flow: 0, dissolve: 0, color: new THREE.Color(v.bead) };
  const tmpC = new THREE.Color(), white = new THREE.Color('#5fa9cc'), water = new THREE.Color('#bfe1ee');

  function setBeadColor(col) {
    state.color.copy(col);
    for (let i = 0; i < N; i++) { tmpC.copy(col).multiplyScalar(jitter[i]); beadMesh.setColorAt(i, tmpC); }
    beadMesh.instanceColor.needsUpdate = true;
    printMat.color.copy(col);
  }
  setBeadColor(new THREE.Color(v.bead));

  // apply animated state
  function apply(s, dt = 0, time = 0) {
    Object.assign(state, s);
    const e = state.explode;
    const split = e > .004; whole.visible = !split; Object.values(segs).forEach(m => m.visible = split);
    print.position.y = -6.2 - e * 2.6;
    segs.mouth.position.y = e * 2.6; filters[0].position.y = CH + e * 1.3;
    segs.inlet.position.y = -e * 2.6; filters[1].position.y = -CH - e * 1.3;
    // shell: frosted (transmission) → clear see-through glass-like view
    const c = state.clarity;
    if (!shot) {
      shellMat.roughness = .42 * (1 - c) + .05 * c;
      shellMat.transmission = .94 * (1 - c);
      shellMat.opacity = 1 - .8 * c;
      shellMat.depthWrite = c < .5;
    } else { shellMat.opacity = .34 * (1 - c) + .14 * c; shellMat.roughness = .3 * (1 - c) + .06 * c; }
    shellMat.clearcoat = .55 + .4 * c;
    printMat.opacity = 1 - c * .85;
    // liquid
    const bottom = -HALF + .05 - e * 2.6, top = HALF - .1 + e * 2.6, full = top - bottom;
    const lvl = bottom + full * state.level;
    liqLow.visible = state.level > .002; liqLow.position.y = bottom;
    const lowTop = Math.min(lvl, CH + e * 1.3);
    liqLow.scale.y = Math.max(.001, lowTop - bottom);
    liqHigh.visible = lvl > CH + e * 1.3 + .01; liqHigh.position.y = CH + e * 1.3;
    liqHigh.scale.y = Math.max(.001, lvl - (CH + e * 1.3));
    liqMatLow.opacity = .42 * Math.min(1, state.level * 6);
    liqMatHigh.color.copy(water).lerp(state.color, .55 * state.dissolve);
    liqMatHigh.opacity = .42 + .18 * state.dissolve;
    // particles
    parts.visible = state.flow > .01 && state.level > .05;
    if (parts.visible) {
      for (let i = 0; i < PN; i++) {
        const d = pData[i];
        const y = bottom + full * d.u;
        const inCh = Math.abs(y) < CH + e * 1.3;
        d.u += dt * .07 * d.sp * state.flow * (inCh ? .55 : 1);
        if (d.u > 1) { d.u -= 1; d.a = rand() * 6.283; }
        const a = d.a + (inCh ? Math.sin(time * 2 + d.u * 30) * .9 : 0);
        const rr = inCh ? Math.min(r - .06, d.rr * .5 + .22) : d.rr;
        const vis = y < lvl ? Math.min(1, d.u * 10, (1 - d.u) * 10) : 0;
        mtx.compose(tmpV.set(Math.cos(a) * rr, y, Math.sin(a) * rr), q.identity(), tmpS.setScalar(d.s * vis));
        parts.setMatrixAt(i, mtx);
        tmpC.copy(white); if (y > CH) tmpC.lerp(state.color, Math.min(1, (y - CH) / 3) * .8 * state.dissolve);
        parts.setColorAt(i, tmpC);
      }
      parts.instanceMatrix.needsUpdate = true; if (parts.instanceColor) parts.instanceColor.needsUpdate = true;
    }
  }
  const tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();
  apply({});

  // anchors for labels (local coordinates, follow the explode)
  const anchors = () => ({
    mouth: new THREE.Vector3(R, 7.5 + state.explode * 2.6, 0),
    ftop: new THREE.Vector3(R, CH + state.explode * 1.3, 0),
    beads: new THREE.Vector3(R * .6, .6, R * .5),
    fbot: new THREE.Vector3(R, -CH - state.explode * 1.3, 0),
    inlet: new THREE.Vector3(0, -HALF - state.explode * 2.6, 0),
    shell: new THREE.Vector3(R, -6.5 - state.explode * 2.6, 0)
  });

  return { group, apply, setBeadColor, anchors, state, shellMat };
}

/* ---------- pack ---------- */
export function packFrontCanvas(v) {
  const W = 900, H = 2580, c = canvas(W, H), x = c.getContext('2d');
  x.fillStyle = '#F7F1E3'; x.fillRect(0, 0, W, H);
  // paper fibres
  for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${rand() > .5 ? '120,100,60' : '255,255,255'},${.035 + rand() * .05})`; x.fillRect(rand() * W, rand() * H, 1 + rand() * 7, 1 + rand() * 1.5); }
  drawWordmark(x, 92, 150, 2.85, { text: v.dark, straw: '#9BAF79', b1: v.key === 'vita' ? '#9BAF79' : v.tint, b2: v.bead });
  x.fillStyle = v.dark; x.font = '700 44px Manrope, Arial, sans-serif'; x.letterSpacing = '5px';
  x.fillText('RE:THINK THE WAY', 98, 560); x.fillText('YOU DRINK.', 98, 618); x.letterSpacing = '0px';
  x.fillRect(98, 680, W - 196, 3);
  // printed window with straws
  const wx = 98, wy = 760, ww = 330, wh = 980;
  x.save(); x.beginPath(); x.roundRect(wx, wy, ww, wh, 165); x.clip();
  const g = x.createLinearGradient(wx, 0, wx + ww, 0); g.addColorStop(0, v.tint); g.addColorStop(.5, '#fffdf3'); g.addColorStop(1, v.tint);
  x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
  [wx + 95, wx + 235].forEach((sx, k) => {
    x.fillStyle = 'rgba(255,255,255,.75)'; x.fillRect(sx - 42, wy - 10, 84, wh + 20);
    x.strokeStyle = 'rgba(39,63,43,.18)'; x.lineWidth = 3; x.strokeRect(sx - 42, wy - 10, 84, wh + 20);
    for (let j = 0; j < 13; j++) {
      const by = wy + 210 + j * 44 + k * 18, bx = sx + (j % 2 ? 16 : -16), rg = x.createRadialGradient(bx - 9, by - 10, 3, bx, by, 26);
      rg.addColorStop(0, '#ffffffcc'); rg.addColorStop(.35, v.bead); rg.addColorStop(1, v.dark);
      x.fillStyle = rg; x.beginPath(); x.arc(bx, by, 23, 0, 7); x.fill();
    }
    x.fillStyle = 'rgba(39,63,43,.35)'; x.fillRect(sx - 40, wy + 180, 80, 6); x.fillRect(sx - 40, wy + 820, 80, 6);
  });
  x.restore();
  x.strokeStyle = v.dark; x.lineWidth = 4; x.beginPath(); x.roundRect(wx, wy, ww, wh, 165); x.stroke();
  // side copy
  x.fillStyle = v.dark; x.font = '800 40px Manrope, Arial, sans-serif'; x.letterSpacing = '3px';
  ['BEAD', 'CHAMBER', 'STRAW'].forEach((t, i) => x.fillText(t, 500, 860 + i * 56));
  x.font = '600 30px Manrope, Arial, sans-serif'; x.letterSpacing = '1px'; x.globalAlpha = .8;
  ['A design concept by', 'a HAWKS 26/27 student', 'team in Hangzhou.'].forEach((t, i) => x.fillText(t, 500, 1060 + i * 44));
  x.globalAlpha = 1; x.letterSpacing = '0px';
  // colour wave band
  x.fillStyle = v.bead; x.beginPath(); x.moveTo(0, 1880);
  x.bezierCurveTo(W * .3, 1780, W * .62, 1960, W, 1840); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fill();
  x.fillStyle = v.dark; x.globalAlpha = .28; x.beginPath(); x.moveTo(0, 1940); x.bezierCurveTo(W * .35, 1860, W * .6, 2010, W, 1900); x.lineTo(W, 1915); x.bezierCurveTo(W * .6, 2030, W * .35, 1880, 0, 1960); x.fill(); x.globalAlpha = 1;
  x.fillStyle = '#F7F1E3';
  const fs = v.word.length > 5 ? 170 : 250; x.font = `800 ${fs}px Manrope, Arial, sans-serif`; x.letterSpacing = '-6px';
  x.fillText(v.word, 86, 2230); x.letterSpacing = '4px';
  x.font = '700 40px Manrope, Arial, sans-serif'; x.fillText(v.concept, 94, 2310);
  x.font = '600 26px Manrope, Arial, sans-serif'; x.globalAlpha = .85;
  x.fillText('PROTOTYPE MOCK-UP · NOT FOR SALE', 94, 2470); x.fillText('HAWKS 26/27', 94, 2512); x.globalAlpha = 1;
  return c;
}

export function buildPack(variantKey) {
  const v = VARIANTS[variantKey];
  const front = new THREE.CanvasTexture(packFrontCanvas(v)); front.anisotropy = 8; front.colorSpace = THREE.SRGBColorSpace;
  const paperBump = speckleTex(256, 40);
  const paper = { roughness: .72, bumpMap: paperBump, bumpScale: .35 };
  const side = new THREE.MeshStandardMaterial({ color: v.bead, ...paper });
  const cream = new THREE.MeshStandardMaterial({ color: '#efe6d0', ...paper });
  const frontMat = new THREE.MeshStandardMaterial({ map: front, ...paper });
  const geo = new RoundedBoxGeometry(7.5, 21.5, 2.4, 4, .12);
  // BoxGeometry groups: +x, -x, +y, -y, +z, -z
  const mesh = new THREE.Mesh(geo, [side, side, cream, cream, frontMat, cream]);
  mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function studioLights(scene, rimColor = '#ffffff') {
  const key = new THREE.DirectionalLight('#fff6e6', 2.2); key.position.set(-10, 18, 14);
  const rim = new THREE.DirectionalLight(rimColor, 2.4); rim.position.set(12, 6, -10);
  const fill = new THREE.DirectionalLight('#ffffff', .5); fill.position.set(6, -6, 12);
  scene.add(key, rim, fill);
  return { key, rim, fill };
}

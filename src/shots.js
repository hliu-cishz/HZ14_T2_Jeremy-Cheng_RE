/* Build tool (not loaded by the website): renders the studio "product shots" used in the hero and
   collection from the same procedural 3D model, so every straw image on the site is a labelled 3D concept render. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildStraw, buildPack, studioLights, VARIANTS } from './model.js';

async function render(name, w, h, setup) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(w, h);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.setClearColor(0x000000, 0);
  document.body.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .85;
  const camera = setup(scene, renderer);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  await fetch('/save?name=' + name, { method: 'POST', body: url });
  document.getElementById('log').textContent += 'saved ' + name + '\n';
  renderer.dispose();
}

function shadowFloor(scene) {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: .22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // soft contact shade under the objects
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(20,30,20,.55)'); g.addColorStop(1, 'rgba(20,30,20,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.set(-.6, .02, .5); scene.add(blob);
}

const shadowKey = L => { L.key.castShadow = true; L.key.shadow.mapSize.set(2048, 2048); L.key.shadow.radius = 9; L.key.shadow.blurSamples = 16;
  Object.assign(L.key.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, near: 1, far: 100 }); L.key.shadow.bias = -.0005; L.key.position.set(-12, 30, 16); };
const casts = g => g.traverse(o => { if (o.isMesh) o.castShadow = true; });
async function runPhotos() {
  // macro: the bead chamber through a clear shell
  await render('photo_macro', 1600, 1000, scene => {
    studioLights(scene, '#e8f2c9');
    const s = buildStraw({ variant: 'vita', mode: 'shot' }); s.apply({ clarity: .9, explode: 0 });
    s.group.rotation.set(.25, .5, -1.35); scene.add(s.group);
    const cam = new THREE.PerspectiveCamera(22, 1.6, .5, 200); cam.position.set(0, .6, 11); cam.lookAt(0, 0, 0); return cam;
  });
  // three straws fanned out, standing on a surface
  await render('photo_trio', 1400, 1400, scene => {
    const L = studioLights(scene, '#ffffff'); shadowKey(L); shadowFloor(scene);
    ['vita', 'hydrate', 'glow'].forEach((k, i) => { const s = buildStraw({ variant: k, mode: 'shot' }); s.group.position.set(-3.2 + i * 3.2, 10.1, i === 1 ? 1 : 0); s.group.rotation.set(0, .5 + i * .4, (1 - i) * .16); casts(s.group); scene.add(s.group); });
    const cam = new THREE.PerspectiveCamera(26, 1, 1, 300); cam.position.set(0, 14, 56); cam.lookAt(0, 10, 0); return cam;
  });
  // flat lay from above: pack lying down with a straw beside it
  await render('photo_flatlay', 1600, 1100, scene => {
    const L = studioLights(scene, '#ffffff'); shadowKey(L); L.key.position.set(-10, 40, 12); shadowFloor(scene);
    const pack = buildPack('vita'); pack.rotation.set(-Math.PI / 2, 0, -.18); pack.position.set(-3.5, 1.2, 0); scene.add(pack);
    const s = buildStraw({ variant: 'vita', mode: 'shot' }); s.group.rotation.set(Math.PI / 2, 0, .3); s.group.position.set(5.2, .55, 0); casts(s.group); scene.add(s.group);
    const s2 = buildStraw({ variant: 'vita', mode: 'shot' }); s2.group.rotation.set(Math.PI / 2, 0, .42); s2.group.position.set(7.4, .55, .5); casts(s2.group); scene.add(s2.group);
    const cam = new THREE.PerspectiveCamera(30, 1600 / 1100, 1, 300); cam.position.set(.8, 52, .01); cam.lookAt(.8, 0, 0); return cam;
  });
  // the three packs together
  await render('photo_packs', 1800, 1200, scene => {
    const L = studioLights(scene, '#ffffff'); shadowKey(L); shadowFloor(scene);
    [['hydrate', -6.2, -2.5, .5], ['glow', 6.2, -2.5, -.5], ['vita', 0, 1.5, .12]].forEach(([k, x, z, ry]) => { const p = buildPack(k); p.position.set(x, 10.75, z); p.rotation.y = ry; scene.add(p); });
    const s = buildStraw({ variant: 'vita', mode: 'shot' }); s.group.position.set(4.2, 10.1, 4.5); s.group.rotation.set(0, .6, .22); casts(s.group); scene.add(s.group);
    const cam = new THREE.PerspectiveCamera(26, 1.5, 1, 300); cam.position.set(0, 15, 64); cam.lookAt(0, 10, 0); return cam;
  });
  document.getElementById('log').textContent += 'DONE\n';
}

async function run() {
  await document.fonts.load('800 100px Manrope'); await document.fonts.ready;
  if (location.search.includes('photos')) return runPhotos();
  for (const key of Object.keys(VARIANTS)) {
    const v = VARIANTS[key];
    await render('shot-' + key, 1200, 1400, scene => {
      const L = studioLights(scene, v.rim);
      L.key.castShadow = true; L.key.shadow.mapSize.set(2048, 2048); L.key.shadow.radius = 9; L.key.shadow.blurSamples = 16;
      Object.assign(L.key.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 80 }); L.key.shadow.bias = -.0005;
      L.key.position.set(-12, 30, 16);
      shadowFloor(scene);
      const pack = buildPack(key); pack.position.set(-3.2, 10.75, -1); pack.rotation.y = .38; scene.add(pack);
      const s = buildStraw({ variant: key, mode: 'shot' }); s.group.position.set(4.1, 10.1, 2.6); s.group.rotation.set(0, .6, .2);
      s.group.traverse(o => { if (o.isMesh) o.castShadow = true; });
      scene.add(s.group);
      const cam = new THREE.PerspectiveCamera(26, 1200 / 1400, 1, 300); cam.position.set(2, 17, 62); cam.lookAt(.4, 10.2, 0);
      return cam;
    });
  }
  // cutaway fallback for the scroll story (no WebGL / reduced motion)
  await render('cutaway', 1600, 1000, scene => {
    studioLights(scene, '#e8f2c9');
    const s = buildStraw({ variant: 'vita', mode: 'shot' }); s.apply({ clarity: .85, explode: .55, level: 0 });
    s.group.rotation.set(.12, .3, -1.2); scene.add(s.group);
    const cam = new THREE.PerspectiveCamera(24, 1.6, 1, 300); cam.position.set(0, 0, 27); cam.lookAt(0, 0, 0);
    return cam;
  });
  // caustic light texture for the HYDRATE environment (tileable: sampled on a torus)
  await render('caustic', 512, 512, (scene, renderer) => {
    renderer.toneMapping = THREE.NoToneMapping;
    const m = new THREE.ShaderMaterial({ transparent: true, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy * 2., 0., 1.); }',
      fragmentShader: `varying vec2 vUv;
        float c1(vec2 p){ float t = 1.3;          vec2 q = p + vec2(sin(p.y * .9 + t), cos(p.x * .8 - t * .8)) * .9;         float a = sin(q.x + sin(q.y * 1.7 + t * .6) * .8);         float b = sin(q.y * 1.2 + sin(q.x * 1.3 - t * .5) * .8);         return pow(clamp(1. - abs(a + b) * .5, 0., 1.), 9.);        }
        void main(){ vec2 a = vUv * 6.2831853; vec2 p = vec2(cos(a.x) * 2. + sin(a.y) * 1.1, sin(a.x) * 1.4 + cos(a.y) * 2.2) * 2.6;
          float c = clamp(c1(p), 0., 1.); gl_FragColor = vec4(vec3(1.), c * .95); }` });
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m));
    return new THREE.Camera();
  });
  document.getElementById('log').textContent += 'DONE\n';
}
run().catch(e => { document.getElementById('log').textContent += 'ERR ' + e.message + '\n' + e.stack; });

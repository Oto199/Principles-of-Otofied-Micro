// Home page: a small solar system where every planet is a chapter.
// Open chapters fly you into their 3D site; "coming soon" planets sit in scaffolding.
import * as THREE from 'three';
import { OrbitControls } from '../ch9/vendor/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from '../ch9/vendor/CSS2DRenderer.js';

const gsap = window.gsap;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const CHAPTERS = [
  { ch: 8, title: 'Externalities', url: 'ch8/', c1: 0x22d3ee, c2: 0xf472b6, kind: 'smoke', r: 7.5, a0: 2.3, size: 1.25,
    topics: ['Negative externalities & Pigouvian taxes', 'Positive externalities & subsidies', 'The Coase theorem', 'Tradable pollution permits', 'Live phone quiz'] },
  { ch: 9, title: 'International Trade', url: 'ch9/', c1: 0x818cf8, c2: 0xd946ef, kind: 'trade', r: 11, a0: 0.55, size: 1.4,
    topics: ['World price & gains from trade', 'Tariffs & deadweight loss', 'Tariffs vs. import quotas', 'Arguments against trade', 'Live trade calculator'] },
  { ch: 12, title: 'Price Discrimination', url: 'ch12/', c1: 0xf472b6, c2: 0x2dd4bf, kind: 'prism', r: 14.5, a0: 3.85, size: 1.35,
    topics: ['Two markets, two prices', 'Why arbitrage gets in the way', 'Perfect price discrimination', 'Tying & bundling', 'All 38 practice problems, solved'] },
  // shares the orbit of 12
  { ch: 13, title: 'Game Theory', url: 'ch13/', c1: 0xff7f5c, c2: 0xffffff, kind: 'paper', r: 14.5, a0: 1.3, size: 1.25,
    topics: ['A hand-drawn notepad, not 3D', 'Payoff matrices & best responses', 'Game trees, from the end', 'The whole problem set, step by step', 'Short phone quiz'] },
  // 10 and 11 share the outer orbit, on opposite sides
  { ch: 10, kind: 'soon', r: 18, a0: 5.4, size: 1.15, c1: 0x64748b, c2: 0xfbbf24 },
  { ch: 11, title: 'Monopoly', url: 'ch11/', c1: 0xfbbf24, c2: 0x38bdf8, kind: 'crown', r: 18, a0: 5.4 - Math.PI, size: 1.25,
    topics: ['Theory in nine short slides', 'MR = MC and the monopoly price', 'Surplus and deadweight loss', 'Elasticity and the markup', 'All 44 questions of Problem set 11'] },
];
const hex = (c) => '#' + c.toString(16).padStart(6, '0');

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch { canvas.remove(); throw new Error('WebGL unavailable: chapter list still works'); }
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const labels = new CSS2DRenderer({ element: document.getElementById('labels') });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060913);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 800);
const HOME = { base: new THREE.Vector3(0, 17, 33), pos: new THREE.Vector3(0, 17, 33), tgt: new THREE.Vector3(0, -1.5, 0) };
camera.position.copy(HOME.pos);

const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.tgt);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.enablePan = false;
controls.minDistance = 16; controls.maxDistance = 120;
controls.minPolarAngle = 0.35; controls.maxPolarAngle = 1.38;
controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.25;

scene.add(new THREE.AmbientLight(0x8090b0, 0.55));
const sunLight = new THREE.PointLight(0xffd8a0, 900, 0, 1.6);
scene.add(sunLight);
const fill = new THREE.DirectionalLight(0x9db4ff, 0.6); fill.position.set(-20, 25, 30); scene.add(fill);
scene.add(starfield());

// ---------- the sun: "micro" core ----------
function glowTex(inner, outer) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256;
  const g = cv.getContext('2d'), grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner); grd.addColorStop(0.25, outer); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// The sun: a stylized, softly shaded 3D ball (gentle slow swirl, soft rim) in the site's amber palette.
const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;
vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
i=mod289(i);vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;
const SUN_R = 1.45;
const sunMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uHeat: { value: 0 } },
  vertexShader: `varying vec3 vPos; varying vec3 vN; varying vec3 vView;
    void main(){ vPos = position; vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position,1.); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
  fragmentShader: NOISE + `
    uniform float uTime; uniform float uHeat; varying vec3 vPos; varying vec3 vN; varying vec3 vView;
    void main(){
      vec3 p = normalize(vPos) * 1.4;
      float n = snoise(p + vec3(0., uTime*.06, 0.)) * .6 + snoise(p*2.2 - vec3(uTime*.05)) * .4;
      float mu = clamp(dot(vN, vView), 0., 1.);
      // soft two-tone shading: warm orange at the edge, light amber in the middle
      vec3 edge = vec3(.93,.45,.12), core = vec3(.99,.80,.36);
      vec3 col = mix(edge, core, smoothstep(.05, .95, mu));
      col += n * .035;                                           // a barely-there swirl
      col += vec3(.98,.62,.25) * pow(1. - mu, 4.) * .25;           // gentle rim
      // overheating (easter egg): redder, then white-hot flicker
      col = mix(col, vec3(1., .3, .12), uHeat * .6);
      col += vec3(1., .85, .6) * uHeat * uHeat * (.25 + .2 * sin(uTime * 40.));
      gl_FragColor = vec4(col * .92, 1.);
    }`,
});
const sun = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 96, 64), sunMat);
scene.add(sun);
const corona = new THREE.Mesh(new THREE.SphereGeometry(SUN_R * 1.22, 64, 48), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vView; void main(){ vN = normalize(normalMatrix*normal);
    vec4 mv = modelViewMatrix*vec4(position,1.); vView = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vView; void main(){
    float f = pow(clamp(1. - abs(dot(vN, vView)), 0., 1.), 2.2);
    gl_FragColor = vec4(vec3(1.,.6,.25) * f * .45, f * .4); }`,
}));
scene.add(corona);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,190,110,.22)', 'rgba(251,146,60,.07)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
halo.scale.set(7, 7, 1); scene.add(halo);

// Saturn-style rings: Demand (blue, sloping down) and Supply (pink, sloping up) cross at the sun,
// the equilibrium of micro. The ring system turns to face the camera so the X always reads.
const ringsRoot = new THREE.Group(); scene.add(ringsRoot);
const ringDots = [];
for (const [name, tilt, c1, c2, side] of [['Demand', -0.52, '#38bdf8', '#e0f2fe', -1], ['Supply', 0.52, '#f472b6', '#fce7f3', 1]]) {
  const R = SUN_R * 1.9;
  // one clean line per curve
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.045, 10, 200), new THREE.MeshBasicMaterial({ color: c1, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2;
  const tiltG = new THREE.Group(); tiltG.rotation.z = tilt; tiltG.rotation.x = 0.18; tiltG.add(ring); ringsRoot.add(tiltG);
  // a glowing "price" bead running round each ring
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: c2, toneMapped: false }));
  tiltG.add(dot); ringDots.push({ dot, r: R, ph: side > 0 ? 0 : Math.PI });
  // label at the high end of the curve
  const el = document.createElement('div'); el.className = 'rlabel'; el.style.color = c1; el.textContent = name;
  const lab = new CSS2DObject(el); lab.position.set(side * (R + 0.45), 0.15, 0); tiltG.add(lab);
}

// ---------- planets ----------
function planetTex(base, spots, seed) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256;
  const g = cv.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, 512, 256);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    g.fillStyle = spots[i % spots.length]; g.globalAlpha = 0.35 + rnd() * 0.5;
    g.beginPath(); g.ellipse(rnd() * 512, 30 + rnd() * 196, 10 + rnd() * 46, 6 + rnd() * 22, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// a ball of squared paper with noughts and crosses drawn on it
function paperTex() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
  const g = cv.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1024, 512); g.strokeStyle = '#a9bdf0'; g.lineWidth = 2;
  for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.moveTo(0, x); g.lineTo(1024, x); g.stroke(); }
  g.lineWidth = 11; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const x = 64 + i * 128, y = 170 + (i % 3) * 85; g.beginPath(); if (i % 2) { g.strokeStyle = '#d42c22'; g.moveTo(x - 26, y - 26); g.lineTo(x + 26, y + 26); g.moveTo(x + 26, y - 26); g.lineTo(x - 26, y + 26); } else { g.strokeStyle = '#2440b8'; g.arc(x, y, 30, 0, 7); } g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const pickables = [];
const planets = CHAPTERS.map((c, i) => {
  const holder = new THREE.Group();        // moves along the orbit
  const body = new THREE.Group();          // scaled on hover / wobbled
  holder.add(body); scene.add(holder);
  const open = c.kind !== 'soon';
  const tex = c.kind === 'smoke' ? planetTex('#0e7490', ['#22c55e', '#14b8a6', '#86efac', '#f472b6'], 11)
    : c.kind === 'trade' ? planetTex('#1e3a8a', ['#4f46e5', '#22c55e', '#a78bfa', '#38bdf8'], 29)
    : c.kind === 'prism' ? planetTex('#6d28d9', ['#f472b6', '#2dd4bf', '#c084fc', '#fbbf24'], 17)
    : c.kind === 'crown' ? planetTex('#92400e', ['#fbbf24', '#f59e0b', '#38bdf8', '#fde68a'], 23)
    : c.kind === 'paper' ? paperTex()
    : planetTex('#334155', ['#475569', '#1e293b', '#64748b'], 47 + i);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(c.size, 48, 32), new THREE.MeshStandardMaterial({
    map: tex, roughness: 0.75, metalness: 0.05, emissive: open ? c.c1 : 0x000000, emissiveIntensity: open ? 0.12 : 0,
  }));
  body.add(globe);
  const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(hex(c.c1) + 'aa', hex(c.c1) + '33'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: open ? 0.55 : 0.15 }));
  atm.scale.setScalar(c.size * 4.2); body.add(atm);

  // orbit ring
  const ring = new THREE.Mesh(new THREE.RingGeometry(c.r - 0.03, c.r + 0.03, 160), new THREE.MeshBasicMaterial({
    color: open ? c.c1 : 0x475569, transparent: true, opacity: open ? 0.35 : 0.18, side: THREE.DoubleSide, depthWrite: false,
  }));
  ring.rotation.x = -Math.PI / 2; scene.add(ring);

  const fx = { update() {} };
  if (c.kind === 'smoke') Object.assign(fx, smokeFx(body, c));
  if (c.kind === 'trade') Object.assign(fx, shipFx(body, c));
  if (c.kind === 'prism') Object.assign(fx, prismFx(body, c));
  if (c.kind === 'crown') Object.assign(fx, crownFx(body, c));
  if (c.kind === 'paper') Object.assign(fx, planeFx(body, c));
  if (c.kind === 'soon') Object.assign(fx, scaffoldFx(body, c));

  // hit target slightly larger than the planet, easier to click
  const hit = new THREE.Mesh(new THREE.SphereGeometry(c.size * 1.7, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.i = i; body.add(hit); pickables.push(hit);

  // label under the planet
  const el = document.createElement('div');
  el.className = 'plabel' + (open ? '' : ' soon');
  el.innerHTML = open ? `<div class="n">Chapter ${c.ch}</div><div class="t">${c.title}</div>`
    : `<div class="n">Chapter ${c.ch}</div><a class="req" href="feedback/?about=ch${c.ch}">+ Request<span> this chapter</span></a>`;
  const label = new CSS2DObject(el); label.position.set(0, open ? -c.size - 1.25 : -c.size * 1.25 - 0.9, 0); holder.add(label);

  return { c, i, open, holder, body, globe, ring, fx, angle: c.a0, speed: 0.9 / Math.pow(c.r, 1.2), hover: 0 };
});

function smokeFx(body, c) {
  // a little factory on the north pole, puffing pink-grey smoke
  const f = new THREE.Group(); f.position.y = c.size * 0.92; body.add(f);
  const mat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.6 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.3, 0.4), mat); base.position.y = 0.12; f.add(base);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.55, 10), mat); stack.position.set(0.15, 0.45, 0); f.add(stack);
  const puffs = [];
  for (let k = 0; k < 9; k++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshStandardMaterial({ color: k % 3 ? 0xcbd5e1 : 0xf9a8d4, transparent: true, roughness: 1, depthWrite: false }));
    p.userData.ph = k / 9; f.add(p); puffs.push(p);
  }
  return { update(dt, t) {
    for (const p of puffs) {
      const u = (t * 0.35 + p.userData.ph) % 1;
      p.position.set(0.15 + u * 0.9 + Math.sin(u * 9 + p.userData.ph * 6) * 0.08, 0.75 + u * 1.5, Math.cos(u * 7) * 0.1);
      p.scale.setScalar(0.6 + u * 2.2); p.material.opacity = 0.85 * (1 - u);
    }
  } };
}

function shipFx(body, c) {
  // cargo ship circling the globe on a dotted trade route
  const route = new THREE.Group(); route.rotation.x = 0.45; route.rotation.z = 0.25; body.add(route);
  const R = c.size + 0.45;
  const dots = new THREE.Points(new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 64 }, (_, k) => new THREE.Vector3(Math.cos(k / 64 * Math.PI * 2) * R, 0, Math.sin(k / 64 * Math.PI * 2) * R))),
    new THREE.PointsMaterial({ color: 0xc4b5fd, size: 0.06 }));
  route.add(dots);
  const ship = new THREE.Group(); route.add(ship);
  const hull = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.14, 0.24), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 })); ship.add(hull);
  const cols = [0xf472b6, 0x22d3ee, 0xfbbf24, 0xa78bfa];
  cols.forEach((col, k) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.12, 0.18), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 }));
    box.position.set(-0.22 + k * 0.15, 0.13, 0); ship.add(box);
  });
  return { update(dt, t) {
    const a = t * 0.6;
    ship.position.set(Math.cos(a) * R, 0, Math.sin(a) * R);
    ship.lookAt(route.localToWorld(new THREE.Vector3(Math.cos(a + 0.1) * R, 0, Math.sin(a + 0.1) * R)));
  } };
}

function prismFx(body, c) {
  // a glass prism above the planet: one white beam goes in, a fan of prices comes out
  const g = new THREE.Group(); g.position.y = c.size + 0.95; body.add(g);
  const geo = new THREE.CylinderGeometry(0.62, 0.62, 0.6, 3); geo.rotateX(Math.PI / 2); geo.rotateZ(Math.PI); if (geo.attributes.position.getY(0) < 0) geo.rotateZ(Math.PI);
  const prism = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xdbeafe, emissive: 0x93c5fd, emissiveIntensity: 0.35, transparent: true, opacity: 0.45, roughness: 0.1, metalness: 0.2 }));
  prism.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 40), new THREE.LineBasicMaterial({ color: 0xffffff }))); g.add(prism);
  const ray = (col, a, L) => { const geo2 = new THREE.BoxGeometry(L, 0.055, 0.055); geo2.translate(L / 2, 0, 0); const m = new THREE.Mesh(geo2, new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.z = a; g.add(m); return m; };
  const white = ray(0xffffff, Math.PI + 0.15, 1.9);
  const fan = [0xf472b6, 0xc084fc, 0x818cf8, 0x38bdf8, 0x2dd4bf].map((col, k) => ray(col, 0.42 - k * 0.21, 1.9));
  return { update(dt, t) {
    const u = (t * 0.4) % 1; white.scale.x = Math.min(1, u * 5); white.material.opacity = 0.9;
    fan.forEach((m, k) => { m.scale.x = Math.max(0.001, Math.min(1, u * 4 - 0.8 - k * 0.12)); m.material.opacity = 0.95 * Math.min(1, (1 - u) * 5); });
    g.position.y = c.size + 0.95 + Math.sin(t * 1.3) * 0.08;
  } };
}

function crownFx(body, c) {
  // a gold crown for the only seller in the market
  const g = new THREE.Group(); body.add(g);
  const gold = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.4, metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide });
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.64, 0.34, 40, 1, true), gold));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 0.72, z = Math.sin(a) * 0.72;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 4), gold); tip.position.set(x, 0.42, z); tip.rotation.y = -a; g.add(tip);
    const gem = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x7dd3fc : 0xf9a8d4 })); gem.position.set(x, 0.78, z); g.add(gem);
  }
  return { update(dt, t) { g.rotation.y = t * 0.6; g.position.y = c.size + 0.35 + Math.sin(t * 1.3) * 0.08; } };
}

function planeFx(body, c) {
  // a paper plane flying round the planet
  const g = new THREE.Group(); body.add(g);
  const v = [[0, 0, 0.75], [-0.5, 0.1, -0.5], [0, 0, -0.35], [0, 0, 0.75], [0, 0, -0.35], [0.5, 0.1, -0.5], [0, 0, 0.75], [0, 0, -0.35], [0, -0.28, -0.45]];
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3)); geo.computeVertexNormals();
  const plane = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.35, side: THREE.DoubleSide }));
  plane.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x2440b8 }))); g.add(plane);
  const R = c.size + 0.85;
  return { update(dt, t) { const a = t * 0.9; plane.position.set(Math.sin(a) * R, 0.75 + Math.sin(t * 1.7) * 0.3, Math.cos(a) * R); plane.rotation.set(0, a + Math.PI / 2, -0.35); } };
}

function scaffoldFx(body, c) {
  // a cage of amber scaffolding plus a tiny crane: "under construction"
  const s = c.size * 2.25;
  const cage = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(s, s, s)), new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.8 }));
  body.add(cage);
  const bars = new THREE.Group();
  const barMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.45 });
  for (const y of [-s / 6, s / 6]) {
    const g = new THREE.EdgesGeometry(new THREE.PlaneGeometry(s, s)); const l = new THREE.LineSegments(g, barMat);
    l.rotation.x = Math.PI / 2; l.position.y = y; bars.add(l);
  }
  body.add(bars);
  const crane = new THREE.Group(); crane.position.y = s / 2; body.add(crane);
  const m = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.3 });
  const mast = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), m); mast.position.y = 0.45; crane.add(mast);
  const jib = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.06), m); jib.position.set(0.35, 0.88, 0); crane.add(jib);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshStandardMaterial({ color: 0xf472b6 })); crane.add(hook);
  return { update(dt, t) {
    crane.rotation.y = Math.sin(t * 0.5 + c.ch) * 1.2;
    const L = 0.35 + (Math.sin(t * 1.3 + c.ch) * 0.5 + 0.5) * 0.4;
    hook.position.set(0.8, 0.88 - L, 0);
  } };
}

// ---------- hover / click ----------
let moved = false;
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9);
const card = document.getElementById('card');
const chips = [...document.querySelectorAll('.chip[data-ch]')];
let hovered = null, flying = false, down = null, chipHover = null, overCanvas = false;

function setHover(p) {
  if (hovered === p) return;
  hovered = p;
  document.body.classList.toggle('picking', !!p);
  chips.forEach((ch) => ch.classList.toggle('hot', !!p && +ch.dataset.ch === p.c.ch));
  if (!p) { card.hidden = true; return; }
  const c = p.c;
  card.className = 'glass card' + (p.open ? '' : ' soon');
  card.style.setProperty('--c', hex(c.c1)); card.style.setProperty('--c2', hex(c.c2));
  card.innerHTML = p.open
    ? `<div class="n">Chapter ${c.ch}</div><h3>${c.title}</h3><ul>${c.topics.map((t) => `<li>${t}</li>`).join('')}</ul><span class="go">Click to fly in →</span>`
    : `<div class="n">Chapter ${c.ch}</div><h3>Coming soon</h3><p>This planet is still under construction. Do you want it sooner?</p><span class="go">Click to request it →</span>`;
  card.hidden = false;
}

function placeCard() {
  if (!hovered || card.hidden) return;
  const v = hovered.holder.getWorldPosition(new THREE.Vector3()).project(camera);
  const x = (v.x * 0.5 + 0.5) * innerWidth, y = (-v.y * 0.5 + 0.5) * innerHeight;
  const w = card.offsetWidth, h = card.offsetHeight;
  // open the card on the outer side of the planet, away from the sun
  let left = x > innerWidth / 2 ? x + 70 : x - 70 - w;
  if (left + w > innerWidth - 12) left = x - 70 - w;
  if (left < 12) left = x + 70;
  card.style.left = Math.max(12, left) + 'px';
  card.style.top = Math.min(innerHeight - h - 90, Math.max(110, y - h / 2)) + 'px';
}

canvas.addEventListener('pointermove', (e) => {
  overCanvas = true;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
});
canvas.addEventListener('pointerleave', () => { overCanvas = false; mouse.set(-9, -9); });
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return;
  mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const p = pick();
  if (p) choose(p);
  else if (overSun()) pokeSun();
});

function pick() {
  ray.setFromCamera(mouse, camera);
  const hit = ray.intersectObjects(pickables, false)[0];
  return hit ? planets[hit.object.userData.i] : null;
}

chips.forEach((chip) => {
  const p = planets.find((q) => q.c.ch === +chip.dataset.ch);
  chip.addEventListener('mouseenter', () => { chipHover = p; });
  chip.addEventListener('mouseleave', () => { chipHover = null; });
  chip.addEventListener('click', (e) => { e.preventDefault(); choose(p); });
});

const toast = document.getElementById('toast');
let toastTimer;
function choose(p) {
  if (flying) return;
  if (!p.open) {
    gsap.fromTo(p.body.rotation, { z: 0 }, { keyframes: [{ z: 0.35 }, { z: -0.3 }, { z: 0.2 }, { z: -0.1 }, { z: 0 }], duration: 0.6, ease: 'power1.out' });
    toast.textContent = `Opening the request form for Chapter ${p.c.ch}…`;
    toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { toast.classList.remove('show'); location.href = `feedback/?about=ch${p.c.ch}`; }, reduced ? 0 : 700);
    return;
  }
  flying = true; setHover(null);
  controls.enabled = false; controls.autoRotate = false;
  if (reduced) { location.href = p.c.url; return; }
  const target = p.holder.getWorldPosition(new THREE.Vector3());
  const dir = camera.position.clone().sub(target).normalize();
  const end = target.clone().add(dir.multiplyScalar(p.c.size * 1.6));
  const tl = gsap.timeline({ onComplete: () => { location.href = p.c.url; } });
  tl.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: 0.7, ease: 'power2.inOut' }, 0);
  tl.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: 1.3, ease: 'power3.in' }, 0.15);
  tl.to(p.body.scale, { x: 1.6, y: 1.6, z: 1.6, duration: 1.2, ease: 'power2.in' }, 0.2);
  tl.to('#labels, .hero, .chapters, .contact, .switch, .evalnote', { opacity: 0, duration: 0.5 }, 0.1);
  tl.to('#fade', { opacity: 1, duration: 0.35 }, 1.15);
}

// coming back with the browser's back button: undo the fly-in
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  flying = false; moved = false; controls.enabled = true; controls.autoRotate = !reduced;
  camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt);
  planets.forEach((p) => p.body.scale.setScalar(1));
  gsap.set('#labels, .hero, .chapters, .contact, .switch, .evalnote', { opacity: 1 }); gsap.set('#fade', { opacity: 0 });
});

if (matchMedia('(pointer: coarse)').matches) document.querySelector('.sub').textContent = 'Every planet is a chapter. Tap one to fly in.';

import('../feedback/evaluation.js?v=3').then((m) => m.remind());

// ---------- layout + loop ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); labels.setSize(w, h);
  camera.aspect = w / h;
  // narrow screens: wider lens and pull back so the orbits still fit
  const a = w / h;
  camera.fov = a < 1 ? 55 : 42;
  const k = a < 1.25 ? Math.min(2, 0.62 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a)) : 1;
  HOME.pos.copy(HOME.base).multiplyScalar(Math.max(1, k));
  if (!flying && !moved) camera.position.copy(HOME.pos);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();


// ---------- easter egg: spam-click the sun, the market overheats and explodes ----------
const sunHit = new THREE.Mesh(new THREE.SphereGeometry(SUN_R * 1.25, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
sun.add(sunHit);
function overSun() {
  ray.setFromCamera(mouse, camera);
  return ray.intersectObject(sunHit, false).length > 0;
}
const ringParts = ringsRoot.children.map((g) => ({ g, rx: g.rotation.x, rz: g.rotation.z }));
const ringMats = [], ringLabelEls = [];
ringsRoot.traverse((o) => {
  if (o.isMesh) { o.material.transparent = true; ringMats.push(o.material); }
  if (o.isCSS2DObject) ringLabelEls.push(o.element);
});
function showToast(msg, ms = 2200) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), ms);
}

const HEAT_MAX = 7;
const QUIPS = ['☀️ Hey, careful!', '📈 Demand is rising…', '⚠️ Excess demand!', '🔥 Prices are overheating!', '🫧 A bubble is forming…', '😬 The market can\'t take much more!'];
const boom = { heat: 0, quip: 0, state: 'idle', shake: 0, spin: 1, count: 0, grow: 1, squash: 0 };

// debris: chunks of sun (and a few bits of the D/S rings)
const N = 240;
const debris = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), N);
debris.visible = false; debris.frustumCulled = false; scene.add(debris);
const palette = ['#fbbf24', '#f59e0b', '#fb923c', '#ef4444', '#fde68a', '#fbbf24', '#38bdf8', '#f472b6'].map((c) => new THREE.Color(c));
const dPos = Array.from({ length: N }, () => new THREE.Vector3()), dVel = dPos.map(() => new THREE.Vector3()), dFrom = dPos.map(() => new THREE.Vector3());
const dRot = dPos.map(() => new THREE.Euler()), dScale = new Float32Array(N);
for (let i = 0; i < N; i++) debris.setColorAt(i, palette[i % palette.length]);
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3();
function writeDebris() {
  for (let i = 0; i < N; i++) {
    q4.setFromEuler(dRot[i]); s4.setScalar(dScale[i]);
    debris.setMatrixAt(i, m4.compose(dPos[i], q4, s4));
  }
  debris.instanceMatrix.needsUpdate = true;
}

// money flying out: $, €, ₾, ¥, %
const symTex = {};
function symbolSprite(ch, color) {
  if (!symTex[ch]) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 128;
    const g = cv.getContext('2d'); g.font = '800 96px ui-sans-serif, system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 18;
    g.fillStyle = color; g.fillText(ch, 64, 70);
    symTex[ch] = new THREE.CanvasTexture(cv); symTex[ch].colorSpace = THREE.SRGBColorSpace;
  }
  return new THREE.Sprite(new THREE.SpriteMaterial({ map: symTex[ch], transparent: true, depthWrite: false }));
}
const money = [['$', '#86efac'], ['€', '#93c5fd'], ['₾', '#fde68a'], ['¥', '#f9a8d4'], ['%', '#fdba74']].flatMap(([ch, col]) =>
  Array.from({ length: 6 }, () => { const sp = symbolSprite(ch, col); sp.visible = false; scene.add(sp); return { sp, vel: new THREE.Vector3(), spin: 0 }; }));

// shockwaves: one flat across the orbits, one facing the camera
const waveMat = () => new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
const waveFlat = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 128), waveMat()); waveFlat.rotation.x = -Math.PI / 2; scene.add(waveFlat);
const waveFace = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 128), waveMat()); scene.add(waveFace);
const flash = document.createElement('div');
flash.style.cssText = 'position:fixed;inset:0;z-index:15;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 46%,#fff 0%,#fde68a 22%,rgba(251,146,60,.5) 45%,rgba(6,9,19,0) 75%)';
document.body.appendChild(flash);

function pokeSun() {
  if (boom.state !== 'idle') return;
  boom.heat += 1;
  gsap.fromTo(boom, { squash: 0.22 }, { squash: 0, duration: 0.6, ease: 'elastic.out(1, 0.35)' });
  const lvl = Math.floor(boom.heat);
  if (boom.heat >= HEAT_MAX) return explode();
  if (lvl > boom.quip) { boom.quip = lvl; showToast(QUIPS[Math.min(lvl, QUIPS.length) - 1], 1400); }
}

function explode() {
  boom.state = 'exploding'; boom.count += 1; boom.heat = 0; boom.quip = 0;
  sun.visible = corona.visible = halo.visible = false;
  sunMat.uniforms.uHeat.value = 0;
  const dir = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    dir.randomDirection();
    dPos[i].copy(dir).multiplyScalar(Math.random() * SUN_R);
    dVel[i].copy(dir).multiplyScalar(5 + Math.random() * 14);
    dRot[i].set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    dScale[i] = 0.6 + Math.random() * 1.6;
  }
  writeDebris(); debris.visible = true;
  money.forEach((m) => {
    m.sp.position.copy(dir.randomDirection()).multiplyScalar(0.5);
    m.vel.copy(dir).multiplyScalar(4 + Math.random() * 7); m.vel.y += 3;
    m.spin = (Math.random() - 0.5) * 6; m.sp.material.opacity = 1; m.sp.scale.setScalar(1.5 + Math.random() * 0.9); m.sp.visible = true;
  });
  for (const w of [waveFlat, waveFace]) {
    w.scale.setScalar(1); w.material.opacity = 1;
    gsap.to(w.scale, { x: 26, y: 26, z: 26, duration: 1.5, ease: 'power2.out' });
    gsap.to(w.material, { opacity: 0, duration: 1.5, ease: 'power1.in' });
  }
  gsap.fromTo(flash, { opacity: 0 }, { keyframes: [{ opacity: reduced ? 0.4 : 0.95, duration: 0.08 }, { opacity: 0, duration: 0.7 }] });
  boom.shake = reduced ? 0 : 1; boom.spin = 16;
  ringParts.forEach(({ g }, k) => {
    gsap.to(g.scale, { x: 3.2, y: 3.2, z: 3.2, duration: 1.2, ease: 'power3.out' });
    gsap.to(g.rotation, { x: g.rotation.x + (k ? 2.4 : -2.1), z: g.rotation.z + (k ? -1.7 : 1.9), duration: 1.4, ease: 'power2.out' });
  });
  ringMats.forEach((m) => gsap.to(m, { opacity: 0, duration: 1.1 }));
  ringLabelEls.forEach((el) => { el.style.opacity = 0; });
  showToast(boom.count === 1 ? '💥 MARKET CRASH! The equilibrium collapsed.'
    : boom.count === 2 ? '💥 Again?! Economists did warn you.'
    : `💥 Crash #${boom.count}. Maybe try some regulation?`, 2600);
  setTimeout(reform, 2900);
}

function reform() {
  boom.state = 'reforming';
  for (let i = 0; i < N; i++) dFrom[i].copy(dPos[i]);
  const k = { t: 0 };
  gsap.to(k, { t: 1, duration: 1.3, ease: 'power3.in', onUpdate: () => {
    for (let i = 0; i < N; i++) { dPos[i].lerpVectors(dFrom[i], new THREE.Vector3(), k.t); dRot[i].x += 0.1; }
    writeDebris();
  }, onComplete: () => {
    debris.visible = false;
    money.forEach((m) => { m.sp.visible = false; });
    sun.visible = corona.visible = halo.visible = true;
    gsap.fromTo(boom, { grow: 0.05 }, { grow: 1, duration: 1.4, ease: 'elastic.out(1, 0.45)' });
    gsap.fromTo(flash, { opacity: 0 }, { keyframes: [{ opacity: 0.35, duration: 0.06 }, { opacity: 0, duration: 0.5 }] });
    ringParts.forEach(({ g, rx, rz }) => {
      gsap.to(g.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'back.out(1.6)' });
      gsap.to(g.rotation, { x: rx, z: rz, duration: 1.2, ease: 'power3.out' });
    });
    ringMats.forEach((m) => gsap.to(m, { opacity: 1, duration: 0.8 }));
    ringLabelEls.forEach((el) => { el.style.opacity = ''; });
    showToast('✅ Equilibrium restored. The invisible hand fixed it.', 2600);
    setTimeout(() => { boom.state = 'idle'; }, 900);
  } });
  money.forEach((m) => gsap.to(m.sp.material, { opacity: 0, duration: 0.9 }));
}

function updateBoom(dt) {
  if (boom.state === 'idle') boom.heat = Math.max(0, boom.heat - dt * 0.75);
  if (Math.floor(boom.heat) < boom.quip) boom.quip = Math.floor(boom.heat);
  const h = boom.heat / HEAT_MAX;
  sunMat.uniforms.uHeat.value = h;
  const k = boom.grow * (1 + h * 0.12);
  sun.scale.set(k * (1 + boom.squash), k * (1 - boom.squash), k * (1 + boom.squash));
  const j = reduced ? 0 : h * h * 0.18;
  sun.position.set((Math.random() - 0.5) * j, (Math.random() - 0.5) * j, (Math.random() - 0.5) * j);
  corona.position.copy(sun.position); corona.scale.setScalar(k);
  halo.material.opacity = 1 + h * 2;
  if (boom.state === 'exploding') {
    for (let i = 0; i < N; i++) {
      dPos[i].addScaledVector(dVel[i], dt); dVel[i].multiplyScalar(1 - Math.min(1, dt * 1.4));
      dRot[i].x += dt * 3; dRot[i].y += dt * 2;
    }
    writeDebris();
  }
  if (boom.state !== 'idle') money.forEach((m) => {
    m.sp.position.addScaledVector(m.vel, dt); m.vel.multiplyScalar(1 - Math.min(1, dt * 0.9)); m.sp.material.rotation += m.spin * dt;
  });
  waveFace.quaternion.copy(camera.quaternion);
  boom.shake *= Math.exp(-dt * 2.5);
  boom.spin = 1 + (boom.spin - 1) * Math.exp(-dt * 1.2);
}

const clock = new THREE.Clock();
controls.addEventListener('start', () => { moved = true; });
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (!flying) setHover(chipHover || (overCanvas ? pick() : null));
  const sunHover = !flying && !hovered && overCanvas && boom.state === 'idle' && overSun();
  document.body.classList.toggle('picking', !!hovered || sunHover);
  const paused = !!hovered || flying || reduced;
  planets.forEach((p) => {
    if (!paused || boom.spin > 1.05) p.angle += p.speed * dt * 0.35 * boom.spin;
    p.holder.position.set(Math.cos(p.angle) * p.c.r, 0, Math.sin(p.angle) * p.c.r);
    p.globe.rotation.y += dt * 0.25;
    const k = p === hovered ? 1 : 0;
    p.hover += (k - p.hover) * Math.min(1, dt * 8);
    if (!flying) p.body.scale.setScalar(1 + p.hover * 0.28);
    p.ring.material.opacity = (p.open ? 0.35 : 0.18) + p.hover * 0.4;
    p.fx.update(dt, t);
  });
  sun.rotation.y += dt * 0.05;
  sunMat.uniforms.uTime.value = t;
  halo.material.rotation += dt * 0.03;
  halo.scale.setScalar(7 + Math.sin(t * 1.5) * 0.25);
  ringsRoot.rotation.y = Math.atan2(camera.position.x, camera.position.z);   // keep the D/S cross facing you
  ringDots.forEach((d) => { const a = t * 0.5 + d.ph; d.dot.position.set(Math.cos(a) * d.r, 0, Math.sin(a) * d.r); });
  updateBoom(dt);
  controls.update();
  placeCard();
  const shake = new THREE.Vector3().randomDirection().multiplyScalar(boom.shake * 0.7);
  camera.position.add(shake);
  renderer.render(scene, camera);
  camera.position.sub(shake);
  labels.render(scene, camera);
  requestAnimationFrame(frame);
}
frame();

function starfield() {
  const n = 2200, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 160 + Math.random() * 200, th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 2 - 1);
    pos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th)], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.8, transparent: true, opacity: 0.75 }));
}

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
  { ch: 10, kind: 'soon', r: 14.5, a0: 4.1, size: 1.15, c1: 0x64748b, c2: 0xfbbf24 },
  { ch: 11, kind: 'soon', r: 18, a0: 5.6, size: 1.1, c1: 0x64748b, c2: 0xfbbf24 },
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
const sun = new THREE.Mesh(new THREE.SphereGeometry(2.1, 48, 32), new THREE.MeshBasicMaterial({ color: 0xffb347, toneMapped: false }));
scene.add(sun);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,230,170,1)', 'rgba(251,146,60,.45)'), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
halo.scale.set(13, 13, 1); scene.add(halo);
// supply & demand crossing on the sun: the X of micro
const sd = new THREE.Group();
for (const [s, col] of [[1, 0xf472b6], [-1, 0x38bdf8]]) {
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 5.6, 12), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
  tube.rotation.z = s * 0.62; sd.add(tube);
}
sd.position.z = 0; scene.add(sd);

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

const pickables = [];
const planets = CHAPTERS.map((c, i) => {
  const holder = new THREE.Group();        // moves along the orbit
  const body = new THREE.Group();          // scaled on hover / wobbled
  holder.add(body); scene.add(holder);
  const open = c.kind !== 'soon';
  const tex = c.kind === 'smoke' ? planetTex('#0e7490', ['#22c55e', '#14b8a6', '#86efac', '#f472b6'], 11)
    : c.kind === 'trade' ? planetTex('#1e3a8a', ['#4f46e5', '#22c55e', '#a78bfa', '#38bdf8'], 29)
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
  if (c.kind === 'soon') Object.assign(fx, scaffoldFx(body, c));

  // hit target slightly larger than the planet, easier to click
  const hit = new THREE.Mesh(new THREE.SphereGeometry(c.size * 1.7, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
  hit.userData.i = i; body.add(hit); pickables.push(hit);

  // label under the planet
  const el = document.createElement('div');
  el.className = 'plabel' + (open ? '' : ' soon');
  el.innerHTML = open ? `<div class="n">Chapter ${c.ch}</div><div class="t">${c.title}</div>`
    : `<div class="n">Chapter ${c.ch}</div><div class="t">🚧 Coming soon</div>`;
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
    : `<div class="n">Chapter ${c.ch}</div><h3>Coming soon</h3><p>This planet is still under construction.</p><span class="go">🚧 Under construction</span>`;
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
    toast.textContent = `🚧 Chapter ${p.c.ch} is still under construction. Coming soon!`;
    toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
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
  tl.to('#labels, .hero, .chapters, .contact', { opacity: 0, duration: 0.5 }, 0.1);
  tl.to('#fade', { opacity: 1, duration: 0.35 }, 1.15);
}

// coming back with the browser's back button: undo the fly-in
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  flying = false; moved = false; controls.enabled = true; controls.autoRotate = !reduced;
  camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt);
  planets.forEach((p) => p.body.scale.setScalar(1));
  gsap.set('#labels, .hero, .chapters, .contact', { opacity: 1 }); gsap.set('#fade', { opacity: 0 });
});

if (matchMedia('(pointer: coarse)').matches) document.querySelector('.sub').textContent = 'Every planet is a chapter. Tap one to fly in.';

// contact email, assembled at runtime
const mail = document.getElementById('mail');
const addr = ['otar.kantidze', 'iset.ge'].join('@');
mail.textContent = addr; mail.href = 'mailto:' + addr;

// ---------- layout + loop ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); labels.setSize(w, h);
  camera.aspect = w / h;
  // narrow screens: wider lens and pull back so the orbits still fit
  const a = w / h;
  camera.fov = a < 1 ? 55 : 42;
  const k = a < 1.25 ? Math.min(1.75, 0.62 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * a)) : 1;
  HOME.pos.copy(HOME.base).multiplyScalar(Math.max(1, k));
  if (!flying && !moved) camera.position.copy(HOME.pos);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock();
controls.addEventListener('start', () => { moved = true; });
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  if (!flying) setHover(chipHover || (overCanvas ? pick() : null));
  const paused = !!hovered || flying || reduced;
  planets.forEach((p) => {
    if (!paused) p.angle += p.speed * dt * 0.35;
    p.holder.position.set(Math.cos(p.angle) * p.c.r, 0, Math.sin(p.angle) * p.c.r);
    p.globe.rotation.y += dt * 0.25;
    const k = p === hovered ? 1 : 0;
    p.hover += (k - p.hover) * Math.min(1, dt * 8);
    if (!flying) p.body.scale.setScalar(1 + p.hover * 0.28);
    p.ring.material.opacity = (p.open ? 0.35 : 0.18) + p.hover * 0.4;
    p.fx.update(dt, t);
  });
  sun.rotation.y += dt * 0.1;
  halo.material.rotation += dt * 0.05;
  sd.quaternion.copy(camera.quaternion);   // the S&D cross always faces you, just in front of the sun
  sd.position.copy(camera.position).normalize().multiplyScalar(2.3);
  halo.scale.setScalar(13 + Math.sin(t * 1.5) * 0.6);
  controls.update();
  placeCard();
  renderer.render(scene, camera);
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

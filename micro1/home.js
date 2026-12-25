// Micro 1 home: the utility mountain. Contours are indifference curves of u = √(xy);
// chapters are camps on the trail to the summit.
import * as THREE from 'three';
import { OrbitControls } from '../ch9/vendor/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from '../ch9/vendor/CSS2DRenderer.js';
import { makeMountain } from './shared/mountain.js';

const gsap = window.gsap;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const CHAPTERS = [
  { ch: 8, t: 0.13, open: true, url: 'ch8/', title: 'The Slutsky Equation', short: 'Slutsky',
    pts: ['Pivot and shift: substitution vs. income effect', 'Normal, inferior and Giffen goods', 'Slutsky vs. Hicks, real-time pricing', 'Every Problem set 7 question'] },
  { ch: 9, t: 0.28, open: true, url: 'ch9/', title: 'Buying and Selling', short: 'Buying & Selling',
    pts: ['Endowments: gross and net demand', 'Three effects: substitution, ordinary and endowment income', 'Who wins: net buyers vs net sellers', 'Labor supply, overtime and welfare kinks', 'Every Problem set 8 question'] },
  { ch: 10, t: 0.42, open: true, url: 'ch10/', title: 'Intertemporal Choice', short: 'Intertemporal',
    pts: ['Present and future value', 'Borrowers, lenders and the interest rate', 'Inflation and the real interest rate', 'What capital markets are worth', 'Every Problem set 9 question'] },
  ...[[12, 0.55]].map(([ch, t]) => ({ ch, t, open: false })),
  { ch: 14, t: 0.67, open: true, url: 'ch14/', title: "Consumer's Surplus", short: 'Surplus',
    pts: ['Problem set 11, Problems 1–6 in order', 'Every part (a, b, c…) worked step by step', 'CS, CV and EV; taxes, floors and ceilings'] },
  { ch: 15, t: 0.79, open: true, url: 'ch15/', title: 'Market Demand', short: 'Market Demand',
    pts: ['Theory in 10 short slides: elasticity, revenue, Laffer curve', 'Every Problem set 12 question, step by step', 'A “?” on each part opens its theory'] },
  ...[[16, 0.9]].map(([ch, t]) => ({ ch, t, open: false })),
];

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const labels = new CSS2DRenderer({ element: document.getElementById('labels') });
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
const HOME = { pos: new THREE.Vector3(0, 19, 44), tgt: new THREE.Vector3(0, 6.8, -3) };
camera.position.copy(HOME.pos);
const controls = new OrbitControls(camera, canvas);
controls.target.copy(HOME.tgt);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.06, enablePan: false, minDistance: 18, maxDistance: 60,
  maxPolarAngle: 1.35, autoRotate: !reduced, autoRotateSpeed: 0.35 });

scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x1f2937, 1.1));
const sun = new THREE.DirectionalLight(0xffd7a8, 1.6); sun.position.set(-20, 25, 10); scene.add(sun);

// ---------- the mountain ----------
const world = new THREE.Group(); world.rotation.y = Math.PI / 4; scene.add(world);   // peak (1,1) faces away from the camera
const M = makeMountain(THREE, { size: 34, seg: 220, H: 9.5, a: 0.5, extend: 0.22, rugged: 0.35, contourStep: 0.1 });
world.add(M.mesh);
const at = (x, y, up = 0) => M.toWorld(x, y, M.heightAt(x, y) + up);

// trail from the foot of the mountain to the summit
const trailPt = (t) => [t + 0.05 * Math.sin(t * 11), t - 0.05 * Math.sin(t * 11)];
let peak = [1, 1], best = -1;
for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) {
  const x = 0.8 + 0.3 * i / 60, y = 0.8 + 0.3 * j / 60, h = M.heightAt(x, y);
  if (h > best) { best = h; peak = [x, y]; }
}
const pts = [], T_END = 0.92;
for (let i = 0; i <= 240; i++) { const t = -0.16 + (T_END + 0.16) * i / 240; const [x, y] = trailPt(t); pts.push(at(x, y, 0.22)); }
const [ex, ey] = trailPt(T_END);
for (let i = 1; i <= 40; i++) { const k = i / 40, x = ex + (peak[0] - ex) * k, y = ey + (peak[1] - ey) * k; pts.push(at(x, y, 0.22)); }
const trail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.09, 6), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 }));
world.add(trail);
// little dashes of light walking up the trail
const walkers = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 6);
world.add(walkers);

// ---------- camps ----------
function label(html, cls) { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; return new CSS2DObject(d); }
function flagMesh(color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 6), new THREE.MeshStandardMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1.1; g.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55, 8, 2), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, emissive: color, emissiveIntensity: 0.35 }));
  cloth.geometry.translate(0.45, 0, 0); cloth.position.y = 1.9; g.add(cloth);
  g.userData.cloth = cloth;
  return g;
}
const camps = CHAPTERS.map((c) => {
  const [x, y] = trailPt(c.t);
  const p = at(x, y, 0);
  const g = new THREE.Group(); g.position.copy(p); world.add(g);
  const col = c.open ? 0x34d399 : 0x64748b;
  const tent = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.15, 4), new THREE.MeshStandardMaterial({ color: col, flatShading: true, emissive: col, emissiveIntensity: c.open ? 0.25 : 0.05 }));
  tent.position.y = 0.55; tent.rotation.y = Math.PI / 4; g.add(tent);
  const flag = flagMesh(c.open ? 0x34d399 : 0xfbbf24); flag.position.set(0.9, 0, 0.2); g.add(flag);
  if (c.open) {
    const glow = new THREE.PointLight(0x6ee7b7, 6, 6); glow.position.y = 1.2; g.add(glow);
  }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.6, 8, 6), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = 0.9; g.add(hit);
  const lab = label(c.open ? `<div class="t">Ch. ${c.ch} · ${c.short}</div>` : `<div class="t">🔒 ${c.ch}</div>`, 'clabel' + (c.open ? '' : ' soon'));
  lab.position.y = c.open ? 2.3 : 1.9; g.add(lab);
  const camp = { c, g, tent, flag, hit };
  hit.userData.camp = camp;
  return camp;
});
// the summit: the highest indifference curve you can reach
const summit = flagMesh(0xe0f2fe); summit.position.copy(at(peak[0], peak[1], 0)); summit.scale.setScalar(1.15); world.add(summit);
const sl = label('<div class="t">summit · max utility</div>', 'clabel peak'); sl.position.y = 3.2; summit.add(sl);

// ---------- sky: stars + gentle snow ----------
function points(n, spread, fn, size, color, opacity) {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) fn(a, i * 3);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(a, 3));
  return new THREE.Points(geo, new THREE.PointsMaterial({ size, color, transparent: true, opacity, sizeAttenuation: true, depthWrite: false }));
}
const stars = points(900, 0, (a, i) => {
  const th = Math.random() * Math.PI * 2, ph = Math.random() * 0.45 * Math.PI, r = 160;
  a[i] = r * Math.cos(th) * Math.cos(ph); a[i + 1] = 10 + r * Math.sin(ph); a[i + 2] = r * Math.sin(th) * Math.cos(ph);
}, 0.7, 0xffffff, 0.8);
scene.add(stars);
const snow = points(700, 0, (a, i) => { a[i] = (Math.random() - 0.5) * 60; a[i + 1] = Math.random() * 30; a[i + 2] = (Math.random() - 0.5) * 60; }, 0.12, 0xffffff, 0.7);
scene.add(snow);

// ---------- hover / click ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
const card = document.getElementById('card');
const chips = [...document.querySelectorAll('.chip[data-ch]')];
let hover = null, chipHover = null, flying = false, moved = false, downAt = null;

function setHover(camp, ev) {
  if (camp !== hover) {
    hover = camp;
    chips.forEach((ch) => ch.classList.toggle('hot', !!camp && +ch.dataset.ch === camp.c.ch));
    more.classList.toggle('hot', !!camp && !camp.c.open);
    document.body.classList.toggle('picking', !!camp);
    if (camp) {
      const c = camp.c;
      card.className = 'card' + (c.open ? '' : ' soon');
      card.innerHTML = c.open
        ? `<div class="n">Chapter ${c.ch} · open</div><h3>${c.title}</h3><ul>${c.pts.map((p) => `<li>${p}</li>`).join('')}</ul><span class="go">Click to climb →</span>`
        : `<div class="n">Chapter ${c.ch}</div><h3>🔒 Locked</h3><p>This camp opens later in the semester.</p>`;
    }
    card.hidden = !camp;
  }
  if (camp && ev) {
    const x = Math.min(ev.clientX + 18, innerWidth - 300), y = Math.min(ev.clientY + 18, innerHeight - card.offsetHeight - 12);
    card.style.left = x + 'px'; card.style.top = y + 'px';
  }
}
function pick(ev) {
  mouse.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(mouse, camera);
  const h = ray.intersectObjects(camps.map((c) => c.hit))[0];
  return h ? h.object.userData.camp : null;
}
canvas.addEventListener('pointermove', (ev) => {
  if (downAt && Math.hypot(ev.clientX - downAt[0], ev.clientY - downAt[1]) > 6) moved = true;
  if (!flying && ev.pointerType !== 'touch') setHover(pick(ev), ev);
});
canvas.addEventListener('pointerdown', (ev) => { downAt = [ev.clientX, ev.clientY]; moved = false; });
canvas.addEventListener('pointerup', (ev) => {
  const wasDrag = moved; downAt = null; moved = false;
  if (wasDrag || flying) return;
  const c = pick(ev); if (c) { choose(c); return; }
  pokeMountain(ev);
});
chips.forEach((chip) => {
  const camp = camps.find((q) => q.c.ch === +chip.dataset.ch);
  chip.addEventListener('mouseenter', () => { chipHover = camp; });
  chip.addEventListener('mouseleave', () => { chipHover = null; });
  chip.addEventListener('click', (e) => { e.preventDefault(); choose(camp); });
});

const toast = document.getElementById('toast');
let toastTimer;
function say(msg) { toast.textContent = msg; toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2600); }
const locked = camps.filter((q) => !q.c.open);
const more = document.getElementById('more');
more.addEventListener('mouseenter', () => { chipHover = locked; });
more.addEventListener('mouseleave', () => { chipHover = null; });
more.addEventListener('click', () => {
  locked.forEach((q, i) => gsap.fromTo(q.tent.rotation, { z: 0 }, { keyframes: [{ z: 0.3 }, { z: -0.25 }, { z: 0.12 }, { z: 0 }], duration: 0.5, delay: i * 0.08 }));
  say(`🔒 Ch. ${locked.map((q) => q.c.ch).join(", ")}: locked for now`);
});
function choose(camp) {
  if (flying) return;
  const c = camp.c;
  if (!c.open) {
    gsap.fromTo(camp.tent.rotation, { z: 0 }, { keyframes: [{ z: 0.3 }, { z: -0.25 }, { z: 0.15 }, { z: -0.08 }, { z: 0 }], duration: 0.6, ease: 'power1.out' });
    say(`🔒 Ch. ${c.ch}: locked for now`);
    return;
  }
  flying = true; setHover(null);
  controls.enabled = false; controls.autoRotate = false;
  if (reduced) { location.href = c.url; return; }
  const target = camp.g.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.8, 0));
  const dir = camera.position.clone().sub(target).setY(0).normalize();
  const end = target.clone().add(dir.multiplyScalar(4)).add(new THREE.Vector3(0, 1.6, 0));
  const tl = gsap.timeline({ onComplete: () => { location.href = c.url; } });
  tl.to(controls.target, { x: target.x, y: target.y, z: target.z, duration: 0.8, ease: 'power2.inOut' }, 0);
  tl.to(camera.position, { x: end.x, y: end.y, z: end.z, duration: 1.5, ease: 'power3.inOut' }, 0.1);
  tl.to('#labels, .hero, .chapters, .contact, .switch', { opacity: 0, duration: 0.5 }, 0.1);
  tl.to('#fade', { opacity: 1, duration: 0.4 }, 1.25);
}
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  flying = false; controls.enabled = true; controls.autoRotate = !reduced;
  camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt);
  gsap.set('#labels, .hero, .chapters, .contact, .switch', { opacity: 1 }); gsap.set('#fade', { opacity: 0 });
});
if (matchMedia('(pointer: coarse)').matches) document.querySelector('.sub').textContent = 'Every contour is an indifference curve. Tap a camp to start climbing.';

// ---------- easter egg: poke the mountain and it turns to jelly ----------
// Squashing or stretching utility is a monotonic transformation: the indifference curves don't move.
let pokes = [], show = false;
const HEAT_MAX = 6, glow = M.material.uniforms.uGlow;
function squash(y, d, ease, at) {
  const w = y < 1 ? 1 + (1 - y) * 0.15 : 1 / Math.pow(y, 0.3);   // cartoon squash-and-stretch
  return [world.scale, { y, x: w, z: w, duration: d, ease }, at];
}
function pokeMountain(ev) {
  if (show || flying) return;
  ray.setFromCamera(mouse.set((ev.clientX / innerWidth) * 2 - 1, -(ev.clientY / innerHeight) * 2 + 1), camera);
  if (!ray.intersectObject(M.mesh)[0]) return;
  const now = performance.now();
  pokes = pokes.filter((t) => now - t < 2500); pokes.push(now);
  const heat = pokes.length;
  if (heat >= HEAT_MAX) { jellyShow(); return; }
  const k = 0.9 - heat * 0.03;                                  // each poke squishes a little deeper
  gsap.killTweensOf(world.scale);
  gsap.timeline().to(...squash(k, 0.09, 'power2.out')).to(...squash(1, 0.9, 'elastic.out(1.1, 0.28)'));
  if (heat === 3) say('🍮 Hey! The mountain is wobbly…');
}
// --- eye candy for the show ---
const U = M.material.uniforms, LAV = new THREE.Color(0xc4b5fd);
const peakLocal = M.toWorld(peak[0], peak[1], 0);
U.uWaveC.value.set(peakLocal.x, peakLocal.z);
const dotTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.35, 'rgba(255,255,255,.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
// sparkles bursting from the summit
const NS = 420, spPos = new Float32Array(NS * 3), spCol = new Float32Array(NS * 3), spVel = [];
const spGeo = new THREE.BufferGeometry();
spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spCol, 3));
const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 1.4, map: dotTex, vertexColors: true, transparent: true, opacity: 0,
  blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
sparks.frustumCulled = false; scene.add(sparks);
let sparkT = -1;
function burst() {
  const o = summit.getWorldPosition(new THREE.Vector3()), col = new THREE.Color();
  for (let i = 0; i < NS; i++) {
    spPos.set([o.x, o.y + 1, o.z], i * 3);
    const th = Math.random() * Math.PI * 2, up = 0.15 + Math.random() * 0.6, sp = 7 + Math.random() * 9;
    spVel[i] = new THREE.Vector3(Math.cos(th) * Math.sqrt(1 - up * up * 0.5), up, Math.sin(th) * Math.sqrt(1 - up * up * 0.5)).multiplyScalar(sp);
    col.setHSL(Math.random(), 0.9, 0.65); spCol.set([col.r, col.g, col.b], i * 3);
  }
  spGeo.attributes.color.needsUpdate = true; sparkT = 0;
}
function updateSparks(dt) {
  if (sparkT < 0) return;
  sparkT += dt;
  for (let i = 0; i < NS; i++) {
    const v = spVel[i]; v.y -= 9 * dt; v.multiplyScalar(1 - 0.6 * dt);
    spPos[i * 3] += v.x * dt; spPos[i * 3 + 1] += v.y * dt; spPos[i * 3 + 2] += v.z * dt;
  }
  spGeo.attributes.position.needsUpdate = true;
  sparks.material.opacity = Math.max(0, 1 - Math.max(0, sparkT - 1.2) / 1.3);
  if (sparkT > 2.6) { sparkT = -1; sparks.material.opacity = 0; }
}
// shockwave ring on the ground
const shock = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 96), new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0,
  side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }));
shock.rotation.x = -Math.PI / 2; shock.position.y = 0.3; scene.add(shock);
function slam() {
  gsap.fromTo(shock.scale, { x: 1, y: 1 }, { x: 34, y: 34, duration: 1.3, ease: 'power2.out' });
  gsap.fromTo(shock.material, { opacity: 0.9 }, { opacity: 0, duration: 1.3, ease: 'power1.in' });
  gsap.fromTo(U.uWave, { value: 0 }, { value: 40, duration: 1.8, ease: 'power1.out' });
  shake(0.9, 0.5);
}
let shakeAmt = 0;
function shake(a, d) { gsap.fromTo({ v: a }, { v: a }, { v: 0, duration: d, onUpdate() { shakeAmt = this.targets()[0].v; } }); }
// rainbow indifference curves
const hue = { h: 0, k: 0 };
function paintLines() { U.uLine.value.setHSL(hue.h % 1, 0.85, 0.7).lerp(LAV, 1 - hue.k); }

function jellyShow() {
  pokes = []; show = true;
  gsap.killTweensOf(world.scale);
  const prevAuto = controls.autoRotate; controls.autoRotate = false;
  const tl = gsap.timeline({ onComplete: () => { show = false; controls.autoRotate = prevAuto; U.uLine.value.copy(LAV); } });
  tl.add(() => say('🫓 Squashed flat: now it is just the indifference map.'))
    .to(...squash(0.04, 0.4, 'power4.in'))
    .add(slam)
    .to(U.uGlow, { value: 1, duration: 0.3 }, '<')
    .to({}, { duration: 0.8 })
    .add(() => { say('🗼 Stretched tall: u → u³. Same curves!'); gsap.delayedCall(0.3, burst); shake(0.5, 0.4); })
    .to(...squash(1.65, 0.55, 'back.out(2)'))
    .to(hue, { k: 1, duration: 0.3 }, '<')
    .to(hue, { h: 2, duration: 3.2, ease: 'none', onUpdate: paintLines }, '<')
    .to({}, { duration: 0.5 }, '<0.55')
    .add(() => say('🤷 Utility is ordinal: squash it or stretch it, the indifference curves never move.'))
    .to(...squash(1, 1.8, 'elastic.out(1, 0.25)'))
    .to(hue, { k: 0, duration: 1.2, onUpdate: paintLines }, '<0.8')
    .to(U.uGlow, { value: 0, duration: 0.8 }, '<0.3');
}


// ---------- layout + loop ----------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); labels.setSize(w, h);
  camera.aspect = w / h;
  camera.fov = w < 700 ? 60 : 42;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const clock = new THREE.Clock(), m4 = new THREE.Matrix4(), curve = trail.geometry.parameters.path;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  controls.update();
  updateSparks(dt);
  for (let i = 0; i < 6; i++) walkers.setMatrixAt(i, m4.makeTranslation(curve.getPointAt(((t * 0.03) + i / 6) % 1)));
  walkers.instanceMatrix.needsUpdate = true;
  [...camps.map((c) => c.flag), summit].forEach((f, i) => { f.userData.cloth.rotation.y = Math.sin(t * 2.2 + i) * 0.35; });
  const active = hover || chipHover;
  camps.forEach((c) => { const s = c === active || (Array.isArray(active) && active.includes(c)) ? 1.25 : 1; c.g.scale.lerp(new THREE.Vector3(s, s, s), 0.15); });
  if (!reduced) {
    const a = snow.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 1.2; if (y < 0) y += 30; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * dt * 0.2); }
    a.needsUpdate = true;
  }
  if (shakeAmt) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * shakeAmt, (Math.random() - 0.5) * shakeAmt, 0));
  renderer.render(scene, camera); labels.render(scene, camera);
});

import('../feedback/evaluation.js?v=2').then((m) => m.remind());

import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import { CSS2DRenderer } from '../vendor/CSS2DRenderer.js';
import { icon } from './ui.js';
import slide1 from './slides/s1-worldprice.js';
import slide2 from './slides/s2-tariff.js';
import slide3 from './slides/s3-quota.js';
import slide4 from './slides/s4-matrix.js';
import slide5 from './slides/s5-calculator.js';
import slide6 from './slides/s6-finale.js';

const gsap = window.gsap;
const SPACING = 70;

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const labelRenderer = new CSS2DRenderer({ element: document.getElementById('labels') });

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060913);
scene.fog = new THREE.FogExp2(0x060913, 0.012);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 6;
controls.maxDistance = 60;
controls.maxPolarAngle = Math.PI * 0.495;

scene.add(new THREE.HemisphereLight(0xbfdbfe, 0x0b1020, 1.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.8);
sun.position.set(30, 40, 30);
scene.add(sun);
const rim = new THREE.DirectionalLight(0x818cf8, 0.9);
rim.position.set(-30, 10, -30);
scene.add(rim);
scene.add(starfield());

// ---------- slides ----------
const ctx = { THREE, scene, gsap, camera, controls, renderer, canvas };
const slides = [slide1, slide2, slide3, slide4, slide5, slide6].map((make, i) => {
  const s = make({ ...ctx, index: i + 1 });
  s.group.position.x += i * SPACING;
  scene.add(s.group);
  s.origin = new THREE.Vector3(i * SPACING, 0, 0);
  return s;
});

let current = -1;
const panel = document.getElementById('panel-body');
const nav = document.getElementById('thumbs');

nav.innerHTML = slides.map((s, i) => `
  <button data-go="${i}" class="thumb group" aria-label="Slide ${i + 1}: ${s.title}">
    <div class="thumb-img"><img alt="" data-thumb="${i}"><span class="thumb-num">${i + 1}</span></div>
    <div class="text-left min-w-0">
      <div class="text-[11px] uppercase tracking-widest text-slate-400 flex items-center gap-1">${icon(s.icon, 12)} ${s.kicker}</div>
      <div class="text-[13px] font-semibold text-slate-100 leading-snug">${s.title}</div>
    </div>
  </button>`).join('');
nav.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });

document.getElementById('prev').onclick = () => go(current - 1);
document.getElementById('next').onclick = () => go(current + 1);
document.getElementById('play').onclick = () => slides[current]?.space?.();
document.getElementById('reset').onclick = () => flyTo(current, 1.2);
document.getElementById('full').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.();
};
document.getElementById('menu').onclick = () => document.body.classList.toggle('nav-open');

function flyTo(i, dur = 1.8) {
  const s = slides[i];
  const pos = s.origin.clone().add(new THREE.Vector3(...s.view.pos));
  const tgt = s.origin.clone().add(new THREE.Vector3(...s.view.target));
  gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target);
  controls.enabled = false;
  const tl = gsap.timeline({ onComplete: () => { controls.enabled = true; } });
  // swoop up a little when travelling between slides
  const mid = camera.position.clone().lerp(pos, 0.5); mid.y += dur > 1.5 ? 8 : 0;
  tl.to(camera.position, { keyframes: [{ x: mid.x, y: mid.y, z: mid.z }, { x: pos.x, y: pos.y, z: pos.z }], duration: dur, ease: 'power2.inOut' }, 0);
  tl.to(controls.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: dur, ease: 'power2.inOut' }, 0);
}

function go(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (i === current) return;
  const prev = slides[current];
  window.trackStep?.(i + 1, slides[i].title);
  prev?.leave?.();
  current = i;
  document.body.dataset.slide = String(i + 1);
  document.body.classList.remove('nav-open');
  nav.querySelectorAll('[data-go]').forEach((b) => b.classList.toggle('active', +b.dataset.go === i));
  document.getElementById('counter').textContent = `${i + 1} / ${slides.length}`;
  document.getElementById('progress').style.width = `${((i + 1) / slides.length) * 100}%`;
  document.getElementById('prev').disabled = i === 0;
  document.getElementById('next').disabled = i === slides.length - 1;
  document.getElementById('play-label').textContent = slides[i].spaceLabel || 'Animate';

  const s = slides[i];
  gsap.to(panel, {
    opacity: 0, x: 24, duration: prev ? 0.2 : 0, onComplete: () => {
      panel.innerHTML = `
        <div class="text-[11px] uppercase tracking-[0.2em] text-cyan-300/80 flex items-center gap-2 mb-1">${icon(s.icon, 14)} Slide ${i + 1} · ${s.kicker}</div>
        <h2 class="text-xl font-bold text-white leading-tight mb-3">${s.title}</h2>
        ${s.html}`;
      panel.scrollTop = 0;
      s.mount(panel);
      s.enter?.();
      gsap.fromTo(panel, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.35, ease: 'power2.out' });
    },
  });
  if (location.hash !== `#${i + 1}`) history.replaceState(null, '', `#${i + 1}`);
  flyTo(i, prev ? 1.8 : 0.01);
}

// ---------- keyboard ----------
window.addEventListener('keydown', (e) => {
  const tag = e.target.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable;
  if (typing && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(current + 1); }
  else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(current - 1); }
  else if (e.key === ' ' || e.code === 'Space') { e.preventDefault(); slides[current]?.space?.(); flash(); }
  else if (e.key === 'r' || e.key === 'R') flyTo(current, 1.2);
  else if (e.key === 'f' || e.key === 'F') document.getElementById('full').click();
  else if (/^[1-6]$/.test(e.key)) go(+e.key - 1);
});
// Keep arrow keys for slide navigation even when a range slider has focus.
document.addEventListener('keydown', (e) => {
  if (e.target.type === 'range' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) e.target.blur();
}, true);

function flash() {
  const b = document.getElementById('play');
  b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
}

// ---------- layout ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  labelRenderer.setSize(w, h);
  camera.aspect = w / h;
  // Centre the 3D view in the space between the sidebar and the content panel.
  const left = document.getElementById('sidebar').getBoundingClientRect();
  const right = document.getElementById('panel').getBoundingClientRect();
  const wide = w >= 1024;
  const L = wide ? left.right : 0;
  const R = wide ? w - right.left : 0;
  const shift = (R - L) / 2;
  camera.setViewOffset(w, h, shift, 0, w, h);
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
new ResizeObserver(resize).observe(document.getElementById('panel'));
resize();

// ---------- loop ----------
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  controls.update();
  slides.forEach((s, i) => s.update?.(dt, t, i === current));
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(frame);
}

// ---------- thumbnails: snapshot each slide's 3D view ----------
function snapshots() {
  const keep = { pos: camera.position.clone(), tgt: controls.target.clone() };
  slides.forEach((s, i) => {
    camera.position.copy(s.origin).add(new THREE.Vector3(...s.view.pos));
    camera.lookAt(s.origin.clone().add(new THREE.Vector3(...s.view.target)));
    camera.clearViewOffset();
    camera.aspect = 16 / 10; camera.updateProjectionMatrix();
    renderer.setSize(320, 200, false);
    renderer.render(scene, camera);
    const img = nav.querySelector(`[data-thumb="${i}"]`);
    if (img) img.src = renderer.domElement.toDataURL('image/jpeg', 0.82);
  });
  camera.position.copy(keep.pos); controls.target.copy(keep.tgt);
  resize();
}

const start = Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1));
slides.forEach((s) => s.update?.(0, 0, true));
snapshots();
go(start);
frame();
document.getElementById('loading')?.remove();

function starfield() {
  const n = 1800, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 180 + Math.random() * 120, th = Math.random() * Math.PI * 2, ph = Math.acos(Math.random() * 1.6 - 0.6);
    pos[i * 3] = 140 + r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.7, sizeAttenuation: true, fog: false, transparent: true, opacity: 0.7 }));
}

window.__app = { go, slides, camera, controls, get current() { return current; } };

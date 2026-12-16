// The slide-deck runner shared by every Micro 1 chapter: lays the slides out along x,
// flies the camera between them, builds the step trail and handles keys and the hash.
import * as THREE from 'three';
import { OrbitControls } from '../../ch9/vendor/OrbitControls.js';
import { CSS2DRenderer } from '../../ch9/vendor/CSS2DRenderer.js';

export function startDeck(makers) {
  const gsap = window.gsap;
  const SPACING = 80;

  const canvas = document.getElementById('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  const labels = new CSS2DRenderer({ element: document.getElementById('labels') });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 500);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.minDistance = 8; controls.maxDistance = innerWidth < 700 ? 120 : 70; controls.maxPolarAngle = Math.PI * 0.49;
  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b1512, 1.4));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.6); sun.position.set(-20, 30, 20); scene.add(sun);

  let current = -1;
  const ctx = { THREE, scene, gsap, camera, controls, go: (i) => go(i) };
  const slides = makers.map((make, i) => {
    const s = make({ ...ctx, index: i + 1 });
    s.origin = new THREE.Vector3(i * SPACING, 0, 0);
    s.group.position.add(s.origin);
    s.group.visible = false;
    scene.add(s.group);
    return s;
  });

  const trail = document.getElementById('trail');
  trail.innerHTML = slides.map((s, i) => `<button class="mk" data-go="${i}" title="${i + 1}. ${s.title}"><i>${i + 1}</i><span>${s.kicker}</span></button>`).join('');
  trail.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
  const body = document.getElementById('card-body');
  document.getElementById('prev').onclick = () => go(current - 1);
  document.getElementById('next').onclick = () => go(current + 1);
  document.getElementById('play').onclick = () => slides[current]?.space?.();
  document.getElementById('reset').onclick = () => flyTo(current, 1.1);
  document.getElementById('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());

  function flyTo(i, dur = 1.6) {
    const s = slides[i];
    const v = (innerWidth < 700 && s.view.phone) || s.view; // optional wider shot for phones
    const pos = s.origin.clone().add(new THREE.Vector3(...v.pos));
    const tgt = s.origin.clone().add(new THREE.Vector3(...v.target));
    gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target);
    controls.enabled = false;
    const mid = camera.position.clone().lerp(pos, 0.5); mid.y += dur > 1.2 ? 10 : 0;
    gsap.timeline({ onComplete: () => { controls.enabled = true; slides.forEach((q, k) => (q.group.visible = k === current)); } })
      .to(camera.position, { keyframes: [{ x: mid.x, y: mid.y, z: mid.z }, { x: pos.x, y: pos.y, z: pos.z }], duration: dur, ease: 'power2.inOut' }, 0)
      .to(controls.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: dur, ease: 'power2.inOut' }, 0);
  }

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === current) return;
    const prev = slides[current];
    prev?.leave?.();
    current = i;
    const s = slides[i];
    window.trackStep?.(i + 1, s.title);
    s.group.visible = true;
    document.body.dataset.s = String(i + 1);
    trail.querySelectorAll('.mk').forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
    document.getElementById('count').textContent = `${i + 1} / ${slides.length}`;
    document.getElementById('prev').disabled = i === 0;
    document.getElementById('next').disabled = i === slides.length - 1;
    document.getElementById('play-l').textContent = s.spaceLabel || 'Animate';
    document.getElementById('play').style.visibility = s.space ? '' : 'hidden';
    gsap.to(body, { opacity: 0, y: 10, duration: prev ? 0.18 : 0, onComplete: () => {
      body.innerHTML = `<div class="kick">Step ${i + 1} · ${s.kicker}</div><h2>${s.title}</h2>${s.html}`;
      body.parentElement.scrollTop = 0;
      s.mount?.(body);
      s.enter?.();
      gsap.fromTo(body, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
    } });
    if (location.hash !== `#${i + 1}`) history.replaceState(null, '', `#${i + 1}`);
    flyTo(i, prev ? 1.6 : 0.01);
  }

  addEventListener('keydown', (e) => {
    const t = e.target;
    if ((t.tagName === 'INPUT' && t.type !== 'range' && t.type !== 'checkbox') || t.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(current + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(current - 1); }
    else if (e.key === ' ') { e.preventDefault(); slides[current]?.space?.(); }
    else if (e.key === 'r' || e.key === 'R') flyTo(current, 1.1);
    else if (e.key === 'f' || e.key === 'F') document.getElementById('full').click();
    else if (/^[1-9]$/.test(e.key) && +e.key <= slides.length) go(+e.key - 1);
  });
  // arrows on a focused slider still change the step, buttons never keep Space
  document.addEventListener('keydown', (e) => { if (e.target.type === 'range' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) e.target.blur(); }, true);
  document.addEventListener('click', (e) => { if (e.target.closest('button')) e.target.closest('button').blur(); });

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false); labels.setSize(w, h);
    camera.aspect = w / h;
    const card = document.getElementById('card').getBoundingClientRect();
    const wide = w >= 980;
    const shift = wide ? -card.right / 2 + 8 : 0;
    camera.setViewOffset(w, h, shift, wide ? 0 : h * 0.2, w, h);
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  new ResizeObserver(resize).observe(document.getElementById('card'));
  resize();

  const clock = new THREE.Clock();
  (function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    controls.update();
    slides.forEach((s, i) => { if (s.group.visible) s.update?.(dt, t, i === current); });
    renderer.render(scene, camera);
    labels.render(scene, camera);
    requestAnimationFrame(frame);
  })();

  go(Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1), 10) || 1) - 1)));
  document.getElementById('loading')?.remove();
  window.__app = { go, slides, get current() { return current; } };
}

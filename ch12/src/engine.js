// Ch. 12 deck engine: one scene, slides built on first visit and laid out along x, bloom, camera flights,
// "beats" (Space plays a slide's next animation stage), quick questions, and a jump list for every problem.
import * as THREE from 'three';
import { OrbitControls } from '../../ch9/vendor/OrbitControls.js';
import { CSS2DRenderer } from '../../ch9/vendor/CSS2DRenderer.js';
import { EffectComposer } from '../vendor/EffectComposer.js';
import { RenderPass } from '../vendor/RenderPass.js';
import { UnrealBloomPass } from '../vendor/UnrealBloomPass.js';
import { OutputPass } from '../vendor/OutputPass.js';
import { RoomEnvironment } from '../vendor/RoomEnvironment.js';
import { gsap, lerp, clamp, smooth, solid } from './kit.js';

const $ = (id) => document.getElementById(id);
const SPACING = 90;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function startDeck(defs, sections) {
  gsap.ticker.lagSmoothing(0);
  const small = () => innerWidth < 900;
  // ---------- renderer ----------
  const canvas = $('scene');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, small() ? 1.75 : 2);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  const labels = new CSS2DRenderer({ element: $('labels') });
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#050814');
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 900);
  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, minDistance: 8, maxDistance: 140, maxPolarAngle: Math.PI * 0.56, enablePan: false });
  const key = new THREE.DirectionalLight('#ffffff', 1.7), rim = new THREE.DirectionalLight('#818cf8', 1.3), fill = new THREE.DirectionalLight('#f0abfc', 0.5);
  const rig = new THREE.Group(); key.position.set(8, 16, 14); rim.position.set(-14, 8, -12); fill.position.set(-12, 2, 14);
  rig.add(key, rim, fill, key.target, rim.target, fill.target); scene.add(rig);
  const sky = makeSky(); scene.add(sky.g);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());
  // off by default: on some graphics cards bloom spreads one invalid pixel into a large black box. Add ?glow to the address to test it.
  let useBloom = !small() && new URLSearchParams(location.search).has('glow');

  // ---------- shared effects ----------
  const fx = makeFx(scene);
  const ctx = { gsap, fx, reduced, go: (i) => go(i), get slide() { return slides[current]; } };

  // ---------- slides ----------
  const slides = defs.map((d, i) => ({ ...d, i, origin: new THREE.Vector3(i * SPACING, 0, 0), built: false }));
  function build(s) {
    if (s.built) return; s.built = true;
    Object.assign(s, s.create(ctx)); s.group.position.x += s.origin.x; s.group.visible = false; scene.add(s.group); s.beat = 0;
    if (s.beats) { const b = s.beats[0]; if (b.to) Object.assign(s.S, b.to); s.render?.(); }
  }
  let current = -1;
  const body = $('card-body'), foot = $('foot');

  // ---------- trail + jump list ----------
  $('trail').innerHTML = sections.map((sec, k) => `<div class="sec"><span>${sec}</span><div>${slides.filter((s) => s.sec === k)
    .map((s) => `<button data-go="${s.i}" title="${s.title}"><i>${s.mark ?? s.i + 1}</i></button>`).join('')}</div></div>`).join('');
  $('index').innerHTML = `<div class="ix"><header><b>Go to…</b><button data-close aria-label="Close">✕</button></header>
    ${sections.map((sec, k) => `<h4>${sec}</h4><div class="ixl">${slides.filter((s) => s.sec === k)
    .map((s) => `<button data-go="${s.i}"><i>${s.i + 1}</i>${s.title}</button>`).join('')}</div>
      ${slides.some((s) => s.sec === k && s.nums) ? `<div class="nums">${slides.filter((s) => s.sec === k && s.nums).flatMap((s) => s.nums).map((n) => `<button data-q="${n}">${n}</button>`).join('')}</div>` : ''}`).join('')}</div>`;
  const findQ = (n) => slides.findIndex((s) => s.nums?.includes(n));
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]'), q = e.target.closest('[data-q]');
    if (g) { closeIndex(); go(+g.dataset.go); } else if (q) { closeIndex(); goQ(+q.dataset.q); }
    else if (e.target.closest('[data-close]') || e.target.id === 'index') closeIndex();
    const o = e.target.closest('.qq [data-o]');
    if (o) {
      const box = o.closest('.qq'), ok = +box.dataset.a; if (box.classList.contains('done')) return; box.classList.add('done');
      box.querySelectorAll('[data-o]').forEach((b) => b.classList.add(+b.dataset.o === ok ? 'ok' : b === o ? 'no' : 'off'));
      if (+o.dataset.o === ok) cheer();
    }
  });
  const closeIndex = () => $('index').classList.remove('on');
  $('open-index').onclick = () => $('index').classList.toggle('on');
  function goQ(n) { const i = findQ(n); if (i < 0) return; if (i !== current) { pendingQ = n; go(i); } else slides[i].open?.(n); }
  let pendingQ = null;
  function cheer() {
    const p = controls.target.clone(); p.y += 2; fx.sparks(p, 70);
  }
  ctx.cheer = cheer;

  // ---------- beats ----------
  function setBeat(k, quick) {
    const s = slides[current]; if (!s?.beats) return;
    const from = s.beat; s.beat = k; const b = s.beats[k];
    gsap.killTweensOf(s.S);
    if (b.to) gsap.to(s.S, { ...b.to, duration: quick || reduced ? 0.01 : b.dur ?? 1.5, ease: b.ease ?? 'power2.inOut', onUpdate: () => s.render() });
    b.run?.(from, quick); paint();
  }
  ctx.setBeat = setBeat;
  // a slider took over: stop the animation and let the slide draw from its state
  ctx.manual = (s, vals) => { gsap.killTweensOf(s.S); Object.assign(s.S, vals); s.render(); };
  function paint() {
    const s = slides[current]; let f;
    if (s.beats) {
      const n = s.beats.length, k = s.beat, b = s.beats[k], say = body.querySelector('.say');
      if (say) { say.innerHTML = b.say; if (!reduced) gsap.fromTo(say, { opacity: 0.2, y: 6 }, { opacity: 1, y: 0, duration: 0.4 }); }
      f = { n, k, label: k < n - 1 ? s.beats[k + 1].label : null, jump: setBeat };
    } else f = s.foot?.() ?? { n: 0, k: 0, label: null };
    const last = current === slides.length - 1, lab = f.label ?? (last ? null : 'Next slide');
    foot.innerHTML = `<div class="pips">${f.n > 1 ? Array.from({ length: f.n }, (_, i) => `<button data-b="${i}" class="${i === f.k ? 'on' : i < f.k ? 'was' : ''}" aria-label="Stage ${i + 1}"></button>`).join('') : ''}</div>
      ${lab ? `<button class="next ${f.label ? '' : 'ghost'}" id="play">${lab}<kbd>Space</kbd></button>` : ''}`;
    foot.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => f.jump(+b.dataset.b)));
    const p = $('play'); if (p) p.onclick = space;
  }
  ctx.paint = paint;
  function space() {
    const s = slides[current];
    if (s.beats) { if (s.beat < s.beats.length - 1) setBeat(s.beat + 1); else go(current + 1); } else if (!s.next?.()) go(current + 1);
  }

  // ---------- navigation ----------
  // view = { dir, target, w, h }: the camera distance is worked out so that a w × h box fits next to the card on any screen
  const T = 2 * Math.tan((20 * Math.PI) / 180);
  function viewOf(s) {
    const v = s.view, c = $('card').getBoundingClientRect(), W = innerWidth, H = innerHeight;
    const aw = small() ? W - 12 : W - c.right - 70, ah = small() ? c.top - 66 : H - 82 - 46;
    const D = Math.max((v.w * H) / (aw * T), (v.h * H) / (ah * T)), d = new THREE.Vector3(...v.dir).normalize().multiplyScalar(D);
    const t = new THREE.Vector3(...v.target); return { t, p: t.clone().add(d) };
  }
  function flyTo(i, dur = 1.7) {
    const s = slides[i], v = viewOf(s), pos = s.origin.clone().add(v.p), tgt = s.origin.clone().add(v.t);
    if (reduced) dur = 0.01;
    gsap.killTweensOf([camera.position, controls.target]); controls.enabled = false;
    gsap.to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: dur, ease: 'power3.inOut' });
    gsap.to(controls.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: dur, ease: 'power3.inOut', onComplete: () => { controls.enabled = true; } });
    if (dur > 1.4) gsap.fromTo(sky, { warp: 0 }, { keyframes: [{ warp: 1, duration: dur * 0.5, ease: 'power2.in' }, { warp: 0, duration: dur * 0.5, ease: 'power2.out' }] });
  }
  function go(i) {
    i = clamp(i, 0, slides.length - 1); if (i === current) return;
    const prev = slides[current], s = slides[i]; build(s);
    window.trackStep?.(i + 1, s.title);
    prev?.leave?.(); if (prev?.S) gsap.killTweensOf(prev.S);
    current = i; s.group.visible = true; if (s.beats) { s.beat = 0; Object.assign(s.S, s.beats[0].to); s.beats[0].run?.(0, true); s.render(); }
    if (prev) gsap.delayedCall(reduced ? 0 : 1.25, () => { if (slides[current] !== prev) prev.group.visible = false; });
    document.querySelectorAll('#trail [data-go]').forEach((b) => { b.classList.toggle('on', +b.dataset.go === i); b.classList.toggle('was', +b.dataset.go < i); });
    document.querySelectorAll('#trail .sec').forEach((b, k) => b.classList.toggle('on', k === s.sec));
    $('count').textContent = `${i + 1} / ${slides.length}`; $('prev').disabled = i === 0; $('next').disabled = i === slides.length - 1;
    history.replaceState(null, '', `#${i + 1}`);
    flyTo(i, prev ? 1.7 : 0.01);
    const swap = () => {
      if (slides[current] !== s) return;
      body.innerHTML = `<div class="kick">${sections[s.sec]} · ${s.kicker}</div><h2>${s.title}</h2>${s.html ?? ''}`; body.scrollTop = 0;
      s.mount?.(body); s.enter?.(); if (pendingQ != null) { s.open?.(pendingQ); pendingQ = null; } paint();
      if (!reduced) gsap.fromTo([body, foot], { opacity: 0, x: 18 }, { opacity: 1, x: 0, duration: 0.35, clearProps: 'transform' });
    };
    if (prev && !reduced) gsap.to([body, foot], { opacity: 0, duration: 0.18, onComplete: swap }); else swap();
  }
  $('prev').onclick = () => go(current - 1); $('next').onclick = () => go(current + 1);
  $('reset').onclick = () => flyTo(current, 1);
  $('full').onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); e.target.blur?.(); go(current + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); e.target.blur?.(); go(current - 1); }
    else if (k === ' ') { e.preventDefault(); space(); }
    else if (k === 'Escape') closeIndex(); else if (/^g$/i.test(k)) $('open-index').click();
    else if (/^r$/i.test(k)) flyTo(current, 1); else if (/^f$/i.test(k)) $('full').click();
    else if (/^[a-d]$/i.test(k)) body.querySelectorAll('.opts [data-o]')[k.toLowerCase().charCodeAt(0) - 97]?.click();
  }, true);
  addEventListener('keyup', (e) => { if (e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); }, true);
  addEventListener('hashchange', () => fromHash());
  function fromHash() {
    const h = location.hash.slice(1), q = /^[qp](\d+)$/.exec(h);
    if (q && findQ(+q[1]) >= 0) return goQ(+q[1]);
    go(clamp((parseInt(h, 10) || 1) - 1, 0, slides.length - 1));
  }

  // ---------- layout ----------
  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); labels.setSize(w, h);
    composer.setPixelRatio(ratio); composer.setSize(w, h);
    camera.aspect = w / h; camera.fov = 40;
    const c = $('card').getBoundingClientRect();
    if (w >= 900) camera.setViewOffset(w, h, -c.right / 2, -26, w, h);
    else camera.setViewOffset(w, h, 0, (h - c.top) / 2 - 34, w, h);
    camera.updateProjectionMatrix();
  }
  let wasSmall = small();
  addEventListener('resize', () => { resize(); if (small() !== wasSmall) { wasSmall = small(); flyTo(current, 0.4); } }); resize();

  // ---------- loop, with automatic quality steps on slow machines ----------
  const clock = new THREE.Clock(); let slow = 0, frames = 0;
  function frame() {
    const raw = clock.getDelta(), dt = Math.min(raw, 0.05), t = clock.elapsedTime;
    if (document.visibilityState === 'visible' && ++frames > 40 && !window.__still) {
      slow = raw > 0.045 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 45) { slow = 0; if (useBloom) useBloom = false; else if (ratio > 1) { ratio = Math.max(1, ratio * 0.7); resize(); } }
    }
    controls.update(); rig.position.set(controls.target.x, 0, 0); sky.update(t, camera);
    slides.forEach((s) => { if (s.built && s.group.visible) s.update?.(dt, t, s.i === current); });
    fx.update(dt, t);
    if (useBloom) composer.render(); else renderer.render(scene, camera);
    labels.render(scene, camera); requestAnimationFrame(frame);
  }
  window.__app = { go, goQ, space, setBeat, slides, camera, controls, get current() { return current; }, set bloom(v) { useBloom = v; } };
  fromHash(); frame(); $('loading')?.remove();
}

// ---------- deep-space backdrop: gradient nebula and stars that stretch during flights ----------
function makeSky() {
  const g = new THREE.Group();
  const neb = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 p;
      float h(vec3 q){ return fract(sin(dot(q, vec3(12.9,78.2,37.7))) * 43758.5); }
      float n(vec3 q){ vec3 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fb(vec3 q){ return n(q)*.5+n(q*2.1)*.27+n(q*4.3)*.15+n(q*8.7)*.08; }
      void main(){ float a = fb(p*2.4+3.), b = fb(p*3.1-7.);
        vec3 c = mix(vec3(.004,.007,.02), vec3(.012,.02,.055), smoothstep(-.4,.9,p.y));
        c += vec3(.03,.014,.066)*smoothstep(.4,.95,a) + vec3(.0,.03,.05)*smoothstep(.45,.95,b);
        gl_FragColor = vec4(c + (h(p*900.)-.5)*.0012, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  neb.renderOrder = -3; g.add(neb);
  const N = 1500, pos = new Float32Array(N * 6), al = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * 6.283, r = 170 + Math.random() * 150, s = Math.sqrt(1 - u * u);
    for (let k = 0; k < 2; k++) { pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 6 + k * 3); al[i * 2 + k] = k; }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('e', new THREE.BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { w: { value: 0 } },
    vertexShader: 'attribute float e; uniform float w; varying float a; void main(){ vec3 q = position; q.x += (e-.5)*(.42 + w*70.); a = 1.-w*.45; gl_Position = projectionMatrix*modelViewMatrix*vec4(q,1.); }',
    fragmentShader: 'varying float a; void main(){ gl_FragColor = vec4(vec3(.62,.72,.95)*a*.75, 1.);\n#include <colorspace_fragment>\n}' });
  const stars = new THREE.LineSegments(geo, m); stars.frustumCulled = false; stars.renderOrder = -2; g.add(stars);
  return { g, warp: 0, update(t, cam) { g.position.copy(cam.position); m.uniforms.w.value = this.warp; stars.rotation.y = t * 0.003; } };
}

// ---------- coins and sparks in world space ----------
function makeFx(scene) {
  const N = 220, geo = new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), mat = new THREE.MeshStandardMaterial({ color: '#fbbf24', emissive: '#f59e0b', emissiveIntensity: 0.5, metalness: 0.85, roughness: 0.25 });
  const mesh = new THREE.InstancedMesh(geo, mat, N); mesh.frustumCulled = false; scene.add(mesh);
  const P = Array.from({ length: N }, () => ({ on: 0 })), o = new THREE.Object3D(); let head = 0;
  const M = 260, sp = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.13), new THREE.MeshBasicMaterial(), M); sp.frustumCulled = false; scene.add(sp);
  const Q = Array.from({ length: M }, () => ({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3() })); let qh = 0;
  const cols = ['#fbbf24', '#f472b6', '#2dd4bf', '#38bdf8', '#a78bfa'].map((c) => new THREE.Color(c)); for (let i = 0; i < M; i++) sp.setColorAt(i, cols[i % 5]);
  const world = (g, v) => (g ? g.localToWorld(v.clone()) : v.clone());
  return {
    // coins fly from a to b (points in group g's space) along an arc
    coins(g, a, b, n = 12, { dur = 0.9, arc = 2.2, spread = 0.7, gap = 0.05 } = {}) {
      if (reduced) return; g?.updateWorldMatrix(true, false); const A = world(g, a), B = world(g, b);
      for (let i = 0; i < n; i++) {
        const c = P[head++ % N]; const j = () => (Math.random() - 0.5) * spread;
        Object.assign(c, { on: 1, t: -i * gap, d: dur * (0.85 + Math.random() * 0.3), a: A.clone().add(new THREE.Vector3(j(), j(), j())), b: B.clone().add(new THREE.Vector3(j() * 0.5, 0, j() * 0.5)), h: arc * (0.7 + Math.random() * 0.6), s: Math.random() * 6 });
      }
    },
    sparks(p, n = 60) { if (reduced) return; for (let i = 0; i < n; i++) { const q = Q[qh++ % M]; q.l = 1; q.p.copy(p); q.v.set(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).normalize().multiplyScalar(5 + Math.random() * 7); } },
    update(dt, t) {
      let any = false;
      for (let i = 0; i < N; i++) {
        const c = P[i]; o.scale.setScalar(0.0001);
        if (c.on) { any = true; c.t += dt; const u = c.t / c.d; if (u >= 1) c.on = 0; else if (u > 0) { const e = smooth(u); o.position.lerpVectors(c.a, c.b, e); o.position.y += Math.sin(u * Math.PI) * c.h; o.rotation.set(t * 5 + c.s, c.s, t * 3 + c.s); o.scale.setScalar(Math.min(1, u * 6, (1 - u) * 6)); } }
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      }
      mesh.visible = any; mesh.instanceMatrix.needsUpdate = true; any = false;
      for (let i = 0; i < M; i++) {
        const q = Q[i]; o.scale.setScalar(0.0001);
        if (q.l > 0) { any = true; q.l -= dt * 0.75; q.v.y -= 9 * dt; q.v.multiplyScalar(1 - dt); q.p.addScaledVector(q.v, dt); o.position.copy(q.p); o.rotation.set(t * 7 + i, t * 5, i); o.scale.setScalar(Math.max(q.l, 0.0001) * 1.3); }
        o.updateMatrix(); sp.setMatrixAt(i, o.matrix);
      }
      sp.visible = any; sp.instanceMatrix.needsUpdate = true;
    },
  };
}

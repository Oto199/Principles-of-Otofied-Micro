
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { gsap } from 'gsap';
import qrcode from 'qrcode-generator';
import { createFinale, CONTACT } from './finale.js';
import { QUIZ, QUIZ_URL, QUIZ_SHORT, FIG4, fig4SVG } from './quiz-data.js';
{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);
const fmt = n => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
const fq = n => (Math.round(n * 100) / 100).toLocaleString('en-US');
const C = {blue:0x5aa9ff, sup:0xcfd8e6, orange:0xff8a3d, green:0x3ddc97, gold:0xffcc4d, red:0xff4d6d, purple:0xb57cff};
const hex = c => '#' + c.toString(16).padStart(6, '0');

/* ---------- renderer, scene, camera ---------- */
const canvas = $('gl');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.Fog(0x070b14, 60, 150);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.minDistance = 12; controls.maxDistance = 140; controls.maxPolarAngle = Math.PI * 0.49;
controls.enablePan = false;

scene.add(new THREE.HemisphereLight(0xb8d2ff, 0x2a2010, 1.7), new THREE.AmbientLight(0x6c7ea8, .6));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.2);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {left:-40, right:40, top:40, bottom:-40, near:1, far:120});
scene.add(sun, sun.target);

const SP = 100; // spacing between slide worlds
const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 200), new THREE.MeshStandardMaterial({color:0x111a2e, roughness:.95}));
ground.rotation.x = -Math.PI / 2; ground.position.set(250, 0, 0); ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(800, 200, 0x1b2740, 0x121a2c); grid.position.set(250, 0.01, 0); scene.add(grid);
{ // stars
 const n = 1500, p = new Float32Array(n * 3);
 for (let i = 0; i < n; i++) { const r = 180 + Math.random() * 60, th = Math.random() * Math.PI * 2, ph = Math.random() * Math.PI * 0.45;
  p[i*3] = 250 + r * Math.cos(th) * Math.sin(ph) * 1.6; p[i*3+1] = r * Math.cos(ph) * 0.7 + 10; p[i*3+2] = r * Math.sin(th) * Math.sin(ph); }
 const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
 scene.add(new THREE.Points(g, new THREE.PointsMaterial({color:0x8fb4ff, size:0.7, fog:false, transparent:true, opacity:.7})));
}

/* ---------- helpers ---------- */
const std = (color, o = {}) => new THREE.MeshStandardMaterial({color, roughness:.6, metalness:.1, ...o});
function box(w, h, d, mat, x=0, y=0, z=0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
function cyl(rt, rb, h, mat, x=0, y=0, z=0, seg=24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }

function label(text, {color='#e8edf7', h=1.1, bg='rgba(8,12,22,.78)'} = {}) {
 h *= 1.45;
 const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
 const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
 const mat = new THREE.SpriteMaterial({map:tex, depthTest:false, transparent:true, fog:false});
 const s = new THREE.Sprite(mat); s.renderOrder = 20;
 s.setText = (t, col = color) => {
  if (t === s._t && col === s._c) return; s._t = t; s._c = col;
  const lines = String(t).split('\n'), fs = 56, font = `600 ${fs}px Sora, Inter, sans-serif`;
  ctx.font = font; const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 44, hh = lines.length * fs * 1.2 + 28;
  cv.width = Math.ceil(w); cv.height = Math.ceil(hh);
  ctx.font = font; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  if (bg) { ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(0, 0, cv.width, cv.height, 22); ctx.fill(); }
  ctx.fillStyle = col; lines.forEach((l, i) => ctx.fillText(l, cv.width / 2, 14 + fs * 0.6 + i * fs * 1.2));
  tex.dispose(); tex.needsUpdate = true;
  s.scale.set(h * lines.length * cv.width / cv.height, h * lines.length, 1);
 };
 s.setText(text); return s;
}

/* soft particle system */
class Particles {
 constructor(n, {additive=false, grow=1.6} = {}) {
  Object.assign(this, {n, grow, i:0});
  this.pos = new Float32Array(n*3); this.vel = new Float32Array(n*3); this.col = new Float32Array(n*3).fill(1);
  this.age = new Float32Array(n).fill(1e9); this.life = new Float32Array(n).fill(1);
  this.s0 = new Float32Array(n); this.a0 = new Float32Array(n); this.alpha = new Float32Array(n); this.size = new Float32Array(n);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
  g.setAttribute('alpha', new THREE.BufferAttribute(this.alpha, 1));
  g.setAttribute('psize', new THREE.BufferAttribute(this.size, 1));
  g.setAttribute('tint', new THREE.BufferAttribute(this.col, 3));
  this.mat = new THREE.ShaderMaterial({
   uniforms:{pr:{value:renderer.getPixelRatio()}}, transparent:true, depthWrite:false,
   blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
   vertexShader:`attribute float alpha;attribute float psize;attribute vec3 tint;uniform float pr;varying float vA;varying vec3 vC;
    void main(){vA=alpha;vC=tint;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=psize*pr*(520./-mv.z);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d);if(a*vA<.003)discard;gl_FragColor=vec4(vC,a*vA);}`
  });
  this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.geo = g;
 }
 emit(p, v, life, size, alpha, col) {
  const i = this.i = (this.i + 1) % this.n;
  this.pos.set([p.x, p.y, p.z], i*3); this.vel.set([v.x, v.y, v.z], i*3); this.col.set([col.r, col.g, col.b], i*3);
  this.age[i] = 0; this.life[i] = life; this.s0[i] = size; this.a0[i] = alpha;
 }
 update(dt, drift = 0) {
  for (let i = 0; i < this.n; i++) {
   if (this.age[i] > this.life[i]) { this.alpha[i] = 0; continue; }
   this.age[i] += dt; const t = this.age[i] / this.life[i];
   this.pos[i*3] += (this.vel[i*3] + drift * t) * dt; this.pos[i*3+1] += this.vel[i*3+1] * dt; this.pos[i*3+2] += this.vel[i*3+2] * dt;
   this.alpha[i] = this.a0[i] * Math.min(1, t * 6) * (1 - t); this.size[i] = this.s0[i] * (1 + this.grow * t);
  }
  for (const k of ['position', 'alpha', 'psize', 'tint']) this.geo.attributes[k].needsUpdate = true;
 }
}

/* ---------- market math (shared by 2D and 3D charts) ---------- */
const niceCeil = x => { const s = Math.pow(10, Math.floor(Math.log10(Math.max(x, 1e-6)))) / 2; return Math.ceil(x / s - 1e-9) * s; };
function clipLine(f, qMax, pMax) {
 const f0 = f(0), m = (f(qMax) - f0) / qMax; let lo = 0, hi = qMax;
 if (Math.abs(m) < 1e-12) { if (f0 < 0 || f0 > pMax) return null; }
 else { const a = (0 - f0) / m, b = (pMax - f0) / m; lo = Math.max(0, Math.min(a, b)); hi = Math.min(qMax, Math.max(a, b)); }
 return hi - lo > 1e-6 ? [[lo, f(lo)], [hi, f(hi)]] : null;
}
/* type 'neg': external cost E, policy = tax.  type 'pos': external benefit E, policy = subsidy. */
function market({a, b, c, d, E, type}, policy = 0, range) {
 const D = q => a - b*q, S = q => c + d*q, k = b + d;
 const Qm = Math.max(0, (a - c) / k);
 const Qe = Math.max(0, type === 'neg' ? (a - c - E) / k : (a - c + E) / k);
 const Q = Math.max(0, type === 'neg' ? (a - c - policy) / k : (a - c + policy) / k);
 const qMax = range?.qMax ?? niceCeil(Math.max(Qm, Qe, 1) * 1.6);
 const pMax = range?.pMax ?? niceCeil(Math.max(a + (type === 'pos' ? E : 0), c + d*Qm + (type === 'neg' ? E : 0), 1) * 1.1);
 const lines = [{key:'D', f:D, color:C.blue, label: type === 'neg' ? 'Demand' : 'Private benefit'}, {key:'S', f:S, color:C.sup, label: type === 'neg' ? 'Private cost' : 'Supply'}];
 let Pe, dwlPts;
 if (type === 'neg') {
  const MSC = q => S(q) + E; Pe = D(Qe);
  lines.push({key:'X', f:MSC, color:C.orange, label:'Social cost', dash:true});
  if (policy > 0) lines.push({key:'P', f:q => S(q) + policy, color:C.gold, label:'Supply + tax'});
  dwlPts = [[Qe, Pe], [Q, MSC(Q)], [Q, D(Q)]];
 } else {
  const MSB = q => D(q) + E; Pe = S(Qe);
  lines.push({key:'X', f:MSB, color:C.green, label:'Social value', dash:true});
  if (policy > 0) lines.push({key:'P', f:q => D(q) + policy, color:C.gold, label:'Demand + subsidy'});
  dwlPts = [[Q, MSB(Q)], [Q, S(Q)], [Qe, Pe]];
 }
 const dwl = 0.5 * k * (Q - Qe) ** 2;
 const marks = [{q:Qm, p: type === 'neg' ? D(Qm) : S(Qm), label:'Q mkt ' + fq(Qm), color:'#93a0b8'}, {q:Qe, p:Pe, label:'Q* ' + fq(Qe), color:'#ffcc4d'}];
 if (Math.abs(Q - Qm) > .05 && Math.abs(Q - Qe) > .05) marks.push({q:Q, p: type === 'neg' ? D(Q) : S(Q), label:'Q ' + fq(Q), color:'#e8edf7'});
 return {a, b, c, d, E, type, policy, D, S, Qm, Qe, Q, Pm: D(Qm), Pe, Pb: type === 'neg' ? D(Q) : S(Q) - policy, Ps: type === 'neg' ? D(Q) - policy : S(Q),
  dwl, qMax, pMax, lines, dwlPts: dwl > 0.01 ? dwlPts : null, marks};
}

/* 2D SVG chart for the panel */
function chart2D(svg) {
 let cfg = null;
 const draw = () => {
  if (!cfg) return; const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return;
  const m = {l:40, r:14, t:12, b:30}, x = q => m.l + q / cfg.qMax * (W - m.l - m.r), y = p => H - m.b - p / cfg.pMax * (H - m.t - m.b);
  let s = '';
  for (let i = 0; i <= 4; i++) { const q = cfg.qMax * i / 4, p = cfg.pMax * i / 4;
   s += `<line x1="${x(0)}" x2="${x(cfg.qMax)}" y1="${y(p)}" y2="${y(p)}" stroke="rgba(255,255,255,.06)"/>`;
   s += `<text x="${m.l - 6}" y="${y(p) + 4}" fill="#93a0b8" font-size="11" text-anchor="end">${fq(p)}</text>`;
   s += `<text x="${x(q)}" y="${H - m.b + 16}" fill="#93a0b8" font-size="11" text-anchor="middle">${fq(q)}</text>`; }
  s += `<text x="${W - m.r}" y="${H - 4}" fill="#93a0b8" font-size="11" text-anchor="end">Q</text><text x="6" y="${m.t + 4}" fill="#93a0b8" font-size="11">P</text>`;
  if (cfg.dwlPts) s += `<polygon points="${cfg.dwlPts.map(([q, p]) => x(q) + ',' + y(p)).join(' ')}" fill="rgba(255,77,109,.45)" stroke="#ff4d6d"/>`;
  for (const mk of cfg.marks) s += `<line x1="${x(mk.q)}" x2="${x(mk.q)}" y1="${y(0)}" y2="${y(mk.p)}" stroke="${mk.color}" stroke-dasharray="3 3"/><circle cx="${x(mk.q)}" cy="${y(mk.p)}" r="3.5" fill="${mk.color}"/>`;
  const used = [];
  for (const L of cfg.lines) { const seg = clipLine(L.f, cfg.qMax, cfg.pMax); if (!seg) continue;
   s += `<line x1="${x(seg[0][0])}" y1="${y(seg[0][1])}" x2="${x(seg[1][0])}" y2="${y(seg[1][1])}" stroke="${hex(L.color)}" stroke-width="2.5" ${L.dash ? 'stroke-dasharray="7 5"' : ''}/>`;
   const end = seg[0][1] > seg[1][1] ? seg[0] : seg[1]; let ly = Math.max(m.t + 10, y(end[1]) - 6), lx = Math.min(x(end[0]) + 6, W - m.r - 4);
   while (used.some(u => Math.abs(u[1] - ly) < 13 && Math.abs(u[0] - lx) < 90)) ly += 13; used.push([lx, ly]);
   const anchor = lx > W * .6 ? 'end' : 'start';
   s += `<text x="${anchor === 'end' ? lx - 8 : lx}" y="${ly}" fill="${hex(L.color)}" font-size="11.5" font-weight="600" text-anchor="${anchor}">${L.label}</text>`; }
  svg.innerHTML = s;
 };
 const ro = new ResizeObserver(draw); ro.observe(svg);
 return c => { cfg = c; draw(); };
}

/* 3D chart board */
class Chart3D {
 constructor(w = 22, h = 15) {
  this.w = w; this.h = h; this.g = new THREE.Group(); this.lines = {}; this.marks = []; this.ticks = [];
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(w + 4, h + 4), std(0x0f1626, {transparent:true, opacity:.82, roughness:.3, metalness:.4}));
  panel.position.set(w/2 - .5, h/2 - .2, -.3); this.g.add(panel);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 4.3, h + 4.3, .2), std(0x26324d, {metalness:.6}));
  frame.position.set(w/2 - .5, h/2 - .2, -.45); this.g.add(frame);
  const ax = std(0x93a0b8, {emissive:0x30394d});
  this.g.add(box(w + .4, .14, .3, ax, w/2, 0, 0), box(.14, h + .4, .3, ax, 0, h/2, 0));
  const lq = label('Q', {color:'#93a0b8', h:.8}); lq.position.set(w + 1, -.2, .4);
  const lp = label('P', {color:'#93a0b8', h:.8}); lp.position.set(-.2, h + .9, .4); this.g.add(lq, lp);
  const gm = new THREE.LineBasicMaterial({color:0x2a3550, transparent:true, opacity:.6}), pts = [];
  for (let i = 1; i <= 4; i++) { pts.push(new THREE.Vector3(0, h*i/4, -.1), new THREE.Vector3(w, h*i/4, -.1), new THREE.Vector3(w*i/4, 0, -.1), new THREE.Vector3(w*i/4, h, -.1)); }
  this.g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), gm));
  this.dwl = new THREE.Mesh(new THREE.BufferGeometry(), std(C.red, {emissive:C.red, emissiveIntensity:.7, transparent:true, opacity:.8}));
  this.g.add(this.dwl); this.dwlLabel = label('', {color:'#ff4d6d', h:.85}); this.g.add(this.dwlLabel);
 }
 v(q, p) { return [q / this.cfg.qMax * this.w, p / this.cfg.pMax * this.h]; }
 update(cfg) {
  this.cfg = cfg; const key = cfg.qMax + '|' + cfg.pMax;
  if (key !== this.tkey) { this.tkey = key; this.ticks.forEach(t => { this.g.remove(t); t.material.map.dispose(); t.material.dispose(); }); this.ticks = [];
   for (let i = 1; i <= 4; i++) { const tq = label(fq(cfg.qMax*i/4), {color:'#93a0b8', h:.6, bg:null}); tq.position.set(this.w*i/4, -.7, .3);
    const tp = label(fq(cfg.pMax*i/4), {color:'#93a0b8', h:.6, bg:null}); tp.position.set(-1.1, this.h*i/4, .3); this.ticks.push(tq, tp); this.g.add(tq, tp); } }
  const seen = new Set();
  cfg.lines.forEach((L, idx) => {
   seen.add(L.key); let o = this.lines[L.key];
   if (!o) { o = this.lines[L.key] = {m: new THREE.Mesh(new THREE.BoxGeometry(1, .22, 1), std(L.color, {emissive:L.color, emissiveIntensity:.55, transparent:true, opacity: L.dash ? .85 : 1})), l: label(L.label, {color:hex(L.color), h:.75})};
    o.m.castShadow = true; this.g.add(o.m, o.l); }
   const seg = clipLine(L.f, cfg.qMax, cfg.pMax); o.m.visible = o.l.visible = !!seg; if (!seg) return;
   const [x0, y0] = this.v(...seg[0]), [x1, y1] = this.v(...seg[1]), len = Math.hypot(x1 - x0, y1 - y0);
   o.m.position.set((x0 + x1)/2, (y0 + y1)/2, .5 + idx * .02); o.m.rotation.z = Math.atan2(y1 - y0, x1 - x0); o.m.scale.set(len, 1, L.key === 'P' ? 1.6 : 1.1);
   const top = y0 > y1 ? [x0, y0] : [x1, y1]; o.l.position.set(top[0] + (top[0] > this.w * .7 ? -1.6 : 1.6), Math.min(top[1] + .7, this.h + .6) + (L.key === 'X' ? .9 : 0), 1.2);
  });
  for (const k in this.lines) if (!seen.has(k)) { this.lines[k].m.visible = this.lines[k].l.visible = false; }
  this.dwl.geometry.dispose();
  if (cfg.dwlPts) { const sh = new THREE.Shape(cfg.dwlPts.map(p => new THREE.Vector2(...this.v(...p))));
   this.dwl.geometry = new THREE.ExtrudeGeometry(sh, {depth:.9, bevelEnabled:false}); this.dwl.position.z = .05; this.dwl.visible = true;
   const cx = cfg.dwlPts.reduce((s, p) => s + this.v(...p)[0], 0) / 3, cy = cfg.dwlPts.reduce((s, p) => s + this.v(...p)[1], 0) / 3;
   this.dwlLabel.setText(cfg.dwlText ?? 'DWL ' + fmt(cfg.dwl)); this.dwlLabel.position.set(cx + 2.6, cy - 1.2, 1.6); this.dwlLabel.visible = true;
  } else { this.dwl.visible = false; this.dwlLabel.visible = false; }
  this.marks.forEach(m => { this.g.remove(m); m.geometry?.dispose(); m.material.map?.dispose(); m.material.dispose(); }); this.marks = [];
  for (const mk of cfg.marks) { const [x, y] = this.v(mk.q, mk.p); if (x > this.w || y > this.h) continue;
   const col = new THREE.Color(mk.color).getHex();
   const post = box(.08, Math.max(y, .01), .08, new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:.7}), x, y/2, .5);
   const dot = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), new THREE.MeshBasicMaterial({color:col})); dot.position.set(x, y, .6);
   const lb = label(mk.label, {color:mk.color, h:.6}); lb.position.set(x, -2 - (this.marks.length / 3 % 2) * 1.1, .6);
   this.marks.push(post, dot, lb); this.g.add(post, dot, lb); }
 }
}

/* factory model used on slides 2 and 5 */
function factory({wall = 0x3a4152, accent = C.orange, stacks = 2, sign = 'Paper Mill'} = {}) {
 const g = new THREE.Group();
 g.add(box(10, 4, 7, std(wall), 0, 2, 0));
 const roofM = std(0x56607a, {metalness:.3});
 for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 7, 3), roofM); r.rotation.x = Math.PI/2; r.rotation.y = Math.PI/2; r.position.set(-3.75 + i * 2.5, 4.6, 0); r.castShadow = true; g.add(r); }
 const win = std(0xffd38a, {emissive:0xffb347, emissiveIntensity:.9});
 for (let i = 0; i < 5; i++) g.add(box(1.1, .8, .05, win, -4 + i * 2, 2.4, 3.53));
 g.add(box(2, 2.6, .1, std(0x1c2233), 3.6, 1.3, 3.55));
 const tops = [];
 for (let i = 0; i < stacks; i++) { const x = -2.5 + i * 3.5, z = -1.5;
  g.add(cyl(.55, .75, 9, std(0x6b7289), x, 4.5, z));
  [7.2, 8.4].forEach(y => g.add(cyl(.62, .62, .4, std(i % 2 ? 0xe8edf7 : accent, {emissive: accent, emissiveIntensity: .25}), x, y, z)));
  tops.push(new THREE.Vector3(x, 9.1, z)); }
 const lb = label(sign, {h:.9}); lb.position.set(0, 6.6, 3.6); g.add(lb);
 return {g, tops, lb};
}

const scenes = [];
const ease = 'power2.inOut';
const tw = (target, vars) => gsap.to(target, {ease, ...vars, duration: (vars.duration ?? 1) * (RM ? .3 : 1)});

/* ===== Slide 1: balance scale ===== */
{
 const g = new THREE.Group(), st = {drop:0, tilt:0};
 const metal = std(0x9aa6c0, {metalness:.8, roughness:.25}), gold = std(0xd9b35b, {metalness:.85, roughness:.25});
 const root = new THREE.Group(); g.add(root);
 root.add(cyl(2.4, 2.8, .6, metal, 0, .3, 0, 48), cyl(.28, .38, 7.2, metal, 0, 3.9, 0), new THREE.Mesh(new THREE.SphereGeometry(.55, 24, 16), gold));
 root.children[2].position.set(0, 7.6, 0);
 const beam = new THREE.Group(); beam.position.set(0, 7.6, 0); root.add(beam);
 beam.add(box(13, .32, .5, gold)); beam.add(box(.3, 1.4, .3, gold, 0, .7, 0));
 const pans = [-1, 1].map(sx => {
  const p = new THREE.Group(); p.add(cyl(2.3, 1.9, .25, metal, 0, 0, 0, 48));
  const hang = cyl(.04, .04, 3.6, gold, 0, 1.8, 0, 8); p.add(hang); root.add(p); p.sx = sx; return p; });
 const cube = (col, s) => box(s, s, s, std(col, {emissive:col, emissiveIntensity:.25, roughness:.4}));
 const pL = cube(C.blue, 2); pL.position.set(0, 1.12, 0); pans[0].add(pL);
 const pR = cube(C.blue, 2); pR.position.set(0, 1.12, 0); pans[1].add(pR);
 const ext = cube(C.orange, 2); root.add(ext);
 const lL = label('Private cost', {color:'#5aa9ff', h:.85}); lL.position.set(0, 3.1, 0); pans[0].add(lL);
 const lR = label('Social cost', {color:'#ff8a3d', h:.85}); lR.position.set(0, 5.4, 0); pans[1].add(lR); lR.material.opacity = 0;
 const lE = label('External cost\n(ignored by the market)', {color:'#ff8a3d', h:.75}); root.add(lE);
 const glow = new Particles(240, {additive:true, grow:.5}); g.add(glow.points);
 const tmp = new THREE.Vector3(), gc = new THREE.Color(C.orange); let acc = 0;
 const sc = {g, view:{pos:[0, 7, 25], tgt:[0, 4.6, 0], span:[17, 15]},
  update(dt, t) {
   root.position.y = Math.sin(t * 1.1) * .25 + .6; root.rotation.y = Math.sin(t * .3) * .12;
   beam.rotation.z = st.tilt;
   pans.forEach(p => { const L = 6.2; p.position.set(p.sx * L * Math.cos(st.tilt), 7.6 + p.sx * L * Math.sin(st.tilt) - 3.6, 0); });
   const hover = new THREE.Vector3(6.2, 9.4 + Math.sin(t * 2) * .3, 0), seat = pans[1].position.clone().add(new THREE.Vector3(0, 3.12, 0));
   ext.position.lerpVectors(hover, seat, st.drop); ext.rotation.y = (1 - st.drop) * t * .8;
   lE.position.copy(ext.position).add(new THREE.Vector3(0, 2.1, 0)); lE.material.opacity = 1 - st.drop;
   acc += dt * (st.drop > .9 ? 10 : 30);
   while (acc > 1) { acc--; tmp.copy(ext.position).add(new THREE.Vector3((Math.random() - .5) * 2, (Math.random() - .5) * 2, (Math.random() - .5) * 2)); root.localToWorld(tmp); g.worldToLocal(tmp);
    glow.emit(tmp, {x:(Math.random() - .5) * .6, y:.6 + Math.random(), z:(Math.random() - .5) * .6}, 1.6, .5, .6, gc); }
   glow.update(dt);
  },
  action() { const on = st.drop < .5;
   tw(st, {drop: on ? 1 : 0, duration: on ? 1.1 : .8, ease: on ? 'bounce.out' : ease});
   tw(st, {tilt: on ? -.2 : 0, duration:1.4, delay: on ? .5 : 0, ease:'elastic.out(1,0.5)'});
   tw(lR.material, {opacity: on ? 1 : 0, duration:.6, delay: on ? .8 : 0});
   $('s1drop').firstChild.textContent = on ? 'Take the external cost off ' : 'Add the external cost '; }
 };
 $('s1drop').onclick = () => sc.action();
 scenes.push(sc);
}

/* ===== Slide 2: paper mill + Pigouvian tax ===== */
{
 const g = new THREE.Group(), base = {a:120, b:2, c:0, d:2, E:24, type:'neg'}, range = {qMax:60, pMax:150};
 const f = factory(); f.g.position.set(-11, 0, 2); f.g.rotation.y = .35; g.add(f.g);
 const river = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), std(0x123a5c, {metalness:.6, roughness:.2, emissive:0x0a2238}));
 river.rotation.x = -Math.PI/2; river.position.set(-6, .03, 9); g.add(river);
 for (let i = 0; i < 6; i++) { const l = cyl(.35, .35, 3, std(0x7a5636), -19 + (i % 3) * .75, .35 + Math.floor(i / 3) * .62, 6.5, 12); l.rotation.z = Math.PI/2; g.add(l); }
 const smoke = new Particles(1400, {grow:2.4}); g.add(smoke.points);
 const chart = new Chart3D(); chart.g.position.set(1, .6, -2); chart.g.rotation.y = -.12; g.add(chart.g);
 const dmgL = label('', {color:'#ff8a3d', h:.85}); g.add(dmgL);
 const draw2 = chart2D($('f2')); const st = {t:0}; let acc = 0, cur;
 const cA = new THREE.Color(0x8d8a84), cB = new THREE.Color(0x7a4a2a), tmp = new THREE.Color(), wp = new THREE.Vector3();
 function apply() {
  cur = market(base, st.t, range); const m = cur;
  $('tax').value = Math.round(st.t); $('taxv').textContent = fmt(st.t);
  $('k2q').textContent = fq(m.Q); $('k2pb').textContent = fmt(m.Pb); $('k2ps').textContent = fmt(m.Ps);
  $('k2rev').textContent = fmt(st.t * m.Q); $('k2dmg').textContent = fmt(24 * m.Q); $('k2dwl').textContent = fmt(m.dwl);
  chart.update(m); draw2(m); dmgL.setText(`Damage $24 × ${fq(m.Q)} t = ${fmt(24 * m.Q)}`);
 }
 const sc = {g, view:{pos:[-1, 13, 40], tgt:[1.5, 7, 0], span:[50, 21]},
  update(dt, t) {
   const r = cur.Q / 30, excess = Math.max(0, Math.min(1, (cur.Q - 24) / 6));
   acc += dt * 70 * r * r;
   while (acc > 1) { acc--; const top = f.tops[Math.random() * f.tops.length | 0]; wp.copy(top); f.g.localToWorld(wp); g.worldToLocal(wp);
    tmp.copy(cA).lerp(cB, excess * Math.random());
    smoke.emit(wp, {x:(Math.random() - .3) * .8 * r, y:2 + Math.random() * 1.2, z:(Math.random() - .5) * .8 * r}, 3 + 2.5 * r, .9 + .9 * r, .55, tmp); }
   smoke.update(dt, 1.6 * r); dmgL.position.set(-9, 16 + 3 * r, 2);
  },
  action() { tw(st, {t: st.t > 20 ? 0 : 24, duration:2.2, onUpdate:apply}); }
 };
 $('tax').oninput = e => { gsap.killTweensOf(st); st.t = +e.target.value; apply(); };
 $('taxgo').onclick = () => { gsap.killTweensOf(st); tw(st, {t:24, duration:2, onUpdate:apply}); };
 $('tax0').onclick = () => { gsap.killTweensOf(st); tw(st, {t:0, duration:1.2, onUpdate:apply}); };
 apply(); scenes.push(sc);
}

/* ===== Slide 3: trees + subsidy ===== */
{
 const g = new THREE.Group(), base = {a:60, b:1, c:0, d:1, E:30, type:'pos'}, range = {qMax:80, pMax:100};
 const city = new THREE.Group(); city.position.set(-12, 0, 3); city.rotation.y = .3; g.add(city);
 const lawn = new THREE.Mesh(new THREE.PlaneGeometry(22, 18), std(0x14301f)); lawn.rotation.x = -Math.PI/2; lawn.position.y = .02; lawn.receiveShadow = true; city.add(lawn);
 const road = new THREE.Mesh(new THREE.PlaneGeometry(22, 1.8), std(0x1f2433)); road.rotation.x = -Math.PI/2; road.position.set(0, .04, 0); city.add(road);
 const houses = [], spheres = [], hcols = [0xd9cbb0, 0xb7c7d9, 0xe2b8a8, 0xc9d6b5, 0xd6c3e0, 0xe6d7a8];
 [[-7, -4], [0, -4.5], [7, -4], [-6, 4.5], [1, 4.5], [7.5, 4.2]].forEach(([x, z], i) => {
  const h = new THREE.Group(); h.position.set(x, 0, z);
  h.add(box(3, 2.4, 2.6, std(hcols[i]), 0, 1.2, 0));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.6, 4), std(0x8a3b3b)); roof.rotation.y = Math.PI/4; roof.position.y = 3.2; roof.castShadow = true; h.add(roof);
  h.add(box(.8, .7, .05, std(0xffe1a0, {emissive:0xffc860, emissiveIntensity:.8}), -.6, 1.4, 1.31));
  const sp = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 20), new THREE.MeshBasicMaterial({color:C.green, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false}));
  sp.position.y = 1.6; h.add(sp); spheres.push(sp); houses.push(h); city.add(h); });
 const tree = (s) => { const t = new THREE.Group(); t.add(cyl(.12, .18, 1, std(0x6b4a2b), 0, .5, 0, 8));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(.75, 2, 10), std(0x2fa36b, {emissive:0x0d4026})); cone.position.y = 1.9; cone.castShadow = true; t.add(cone);
  t.scale.setScalar(0); t.userData.s = 0; t.userData.k = s; return t; };
 const trees = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
 while (trees.length < 70) { const x = (rnd() - .5) * 21, z = (rnd() - .5) * 17;
  if (Math.abs(z) < 1.4 || houses.some(h => Math.abs(h.position.x - x) < 2 && Math.abs(h.position.z - z) < 1.9)) continue;
  const t = tree(.8 + rnd() * .5); t.position.set(x, 0, z); trees.push(t); city.add(t); }
 const spark = new Particles(500, {additive:true, grow:.3}); g.add(spark.points);
 const chart = new Chart3D(); chart.g.position.set(1, .6, -2); chart.g.rotation.y = -.12; g.add(chart.g);
 const benL = label('', {color:'#3ddc97', h:.85}); benL.position.set(-12, 9.5, 4); g.add(benL);
 const draw3 = chart2D($('f3')); const st = {s:0}; let cur, acc = 0; const gc = new THREE.Color(C.green), wp = new THREE.Vector3();
 function apply() {
  cur = market(base, st.s, range); const m = cur;
  $('sub').value = Math.round(st.s); $('subv').textContent = fmt(st.s);
  $('k3q').textContent = fq(m.Q); $('k3pb').textContent = fmt(m.Pb); $('k3ps').textContent = fmt(m.Ps);
  $('k3cost').textContent = fmt(st.s * m.Q); $('k3ben').textContent = fmt(30 * m.Q); $('k3dwl').textContent = fmt(m.dwl);
  chart.update(m); draw3(m); benL.setText(`${Math.round(m.Q)} trees · neighbours gain ${fmt(30 * m.Q)}`);
 }
 const sc = {g, view:{pos:[-1, 14, 40], tgt:[1, 7, 0], span:[52, 20]},
  update(dt, t) {
   const n = Math.round(cur.Q * 70 / 60);
   trees.forEach((tr, i) => { const want = i < n ? tr.userData.k : 0; tr.userData.s += (want - tr.userData.s) * Math.min(1, dt * 4); tr.scale.setScalar(tr.userData.s); tr.visible = tr.userData.s > .01; });
   const k = Math.max(0, (cur.Q - 15) / 35);
   spheres.forEach((s, i) => { s.material.opacity = .05 + .22 * k * (.8 + .2 * Math.sin(t * 2 + i)); s.scale.setScalar(.55 + .5 * k + .03 * Math.sin(t * 3 + i)); });
   acc += dt * cur.Q * .9;
   while (acc > 1) { acc--; const tr = trees[Math.random() * Math.min(n, trees.length) | 0]; if (!tr) break;
    wp.set(tr.position.x, 2.6, tr.position.z); city.localToWorld(wp); g.worldToLocal(wp);
    spark.emit(wp, {x:(Math.random() - .5) * .4, y:1 + Math.random(), z:(Math.random() - .5) * .4}, 2, .35, .9, gc); }
   spark.update(dt);
  },
  action() { tw(st, {s: st.s > 25 ? 0 : 30, duration:2.2, onUpdate:apply}); }
 };
 $('sub').oninput = e => { gsap.killTweensOf(st); st.s = +e.target.value; apply(); };
 $('subgo').onclick = () => { gsap.killTweensOf(st); tw(st, {s:30, duration:2, onUpdate:apply}); };
 $('sub0').onclick = () => { gsap.killTweensOf(st); tw(st, {s:0, duration:1.2, onUpdate:apply}); };
 apply(); scenes.push(sc);
}

/* money / permit flights */
function fly(parent, from, to, n, make, dur = 1.2) {
 for (let i = 0; i < n; i++) { const o = make(); parent.add(o); const p = {t:0};
  gsap.to(p, {t:1, duration:dur * (RM ? .4 : 1), delay:i * .12, ease:'power1.inOut', onUpdate() {
   const t = p.t; o.position.set(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + Math.sin(Math.PI * t) * 5, from.z + (to.z - from.z) * t);
   o.rotation.y = t * 8; o.rotation.x = t * 3; }, onComplete() { parent.remove(o); }}); }
}
const coin = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, .12, 24), std(C.gold, {metalness:.9, roughness:.2, emissive:0x6a4b00})); return m; };
const permit = () => box(1, .06, .7, std(C.green, {emissive:C.green, emissiveIntensity:.6}));

/* ===== Slide 4: Coase ===== */
{
 const g = new THREE.Group(), st = {right:'hotel', choice:null, D:6000, dome:0, glass:0};
 const club = new THREE.Group(); club.position.set(-8, 0, 0); g.add(club);
 club.add(box(8, 4, 6, std(0x1d1630, {roughness:.4})));
 club.children[0].position.y = 2;
 const neon = std(C.purple, {emissive:C.purple, emissiveIntensity:1.4});
 club.add(box(8.1, .18, 6.1, neon, 0, 3.9, 0), box(.1, 1.2, 3, neon, 4.05, 2.4, 0));
 [-1.3, 1.3].forEach(z => { const s = cyl(.7, .7, .3, std(0x111111), 4.2, 1.6, z); s.rotation.z = Math.PI/2; club.add(s); const c = cyl(.35, .35, .32, std(0x444a5a, {metalness:.8}), 4.25, 1.6, z); c.rotation.z = Math.PI/2; club.add(c); });
 const clubL = label('Music Club', {color:'#b57cff', h:.9}); clubL.position.set(0, 5.4, 0); club.add(clubL);
 const dome = new THREE.Mesh(new THREE.SphereGeometry(6.2, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({color:0x7fd8ff, transparent:true, opacity:.22, roughness:.1, metalness:.2, side:THREE.DoubleSide, emissive:0x1d5a7a}));
 dome.scale.setScalar(.001); club.add(dome);
 const hotel = new THREE.Group(); hotel.position.set(9, 0, 0); g.add(hotel);
 hotel.add(box(7, 13, 7, std(0x2d3a52)));
 hotel.children[0].position.y = 6.5;
 const winM = std(0xffd38a, {emissive:0xffb347, emissiveIntensity:.9});
 const wins = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1.1, .05), winM, 40); let wi = 0;
 const mtx = new THREE.Matrix4();
 for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { mtx.makeRotationY(-Math.PI/2); mtx.setPosition(-3.53, 1.4 + r * 1.45, -2.4 + c * 1.2); wins.setMatrixAt(wi++, mtx); }
 hotel.add(wins);
 const wins2 = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1.1, .05), winM, 40); wi = 0;
 for (let r = 0; r < 8; r++) for (let c = 0; c < 5; c++) { mtx.identity(); mtx.setPosition(-2.4 + c * 1.2, 1.4 + r * 1.45, 3.53); wins2.setMatrixAt(wi++, mtx); }
 hotel.add(wins2);
 const glassP = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 12.4), new THREE.MeshStandardMaterial({color:0x7fd8ff, transparent:true, opacity:0, emissive:0x2a8ab0, side:THREE.DoubleSide}));
 glassP.rotation.y = -Math.PI/2; glassP.position.set(-3.62, 6.5, 0); hotel.add(glassP);
 const hotelL = label('Hotel', {h:.9}); hotelL.position.set(0, 14.4, 0); hotel.add(hotelL);
 const rings = Array.from({length:10}, () => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, .07, 8, 48), new THREE.MeshBasicMaterial({color:C.purple, transparent:true, opacity:0, blending:THREE.AdditiveBlending, depthWrite:false}));
  r.rotation.y = Math.PI/2; r.userData.t = 1; g.add(r); return r; });
 const banner = label('', {h:.9}); banner.position.set(0, 17, 0); g.add(banner);
 let acc = 0; const wc = new THREE.Color(0xffd38a), hit = new THREE.Color(0xff4d6d), cold = new THREE.Color(0x9fe3ff);
 const opts = () => [{id:'none', name:'Live with the noise', cost:st.D}, {id:'sound', name:'Soundproof the club', cost:3000}, {id:'windows', name:'Special hotel windows', cost:4500}];
 const best = () => opts().reduce((a, b) => b.cost < a.cost ? b : a);
 function render() {
  $('dmgv').textContent = fmt(st.D);
  $('rH').setAttribute('aria-pressed', st.right === 'hotel'); $('rC').setAttribute('aria-pressed', st.right === 'club');
  $('oS').setAttribute('aria-pressed', st.choice === 'sound'); $('oW').setAttribute('aria-pressed', st.choice === 'windows');
  const B = best();
  $('ctab').innerHTML = opts().map(o => `<tr class="${o.id === B.id ? 'best' : ''}"><td>${o.name}${o.id === B.id ? ' · cheapest' : ''}</td><td class="n">${fmt(o.cost)}</td></tr>`).join('');
  let h = '';
  const hi = Math.min(st.D, 4500), mid = (3000 + hi) / 2;
  if (st.right === 'hotel') {
   h += `<h3>Hotel has the right to quiet</h3><p>The club is liable, so it compares paying ${fmt(st.D)} in damages, paying for the hotel's windows (${fmt(4500)}) or soundproofing (${fmt(3000)}).</p>`;
   h += B.id === 'sound' ? `<p><b class="c-gr">Club soundproofs and pays $3,000.</b> Hotel pays $0.</p>` : `<p><b class="c-gr">Club keeps the music and pays the hotel ${fmt(st.D)}</b> in compensation: cheaper than any fix.</p>`;
  } else {
   h += `<h3>Club has the right to make noise</h3><p>The hotel bears the damage, so it compares living with ${fmt(st.D)} of noise, its own windows (${fmt(4500)}) or paying the club to soundproof.</p>`;
   h += B.id === 'sound' ? `<p><b class="c-gr">Hotel pays the club between $3,000 and ${fmt(hi)}</b> (say ${fmt(mid)}), and the club soundproofs for $3,000.</p>` : `<p><b class="c-gr">Hotel tolerates the noise</b> (cost ${fmt(st.D)}): every fix costs more than the damage.</p>`;
  }
  if (st.choice) { const ch = opts().find(o => o.id === st.choice), gap = ch.cost - B.cost;
   h += gap > 0 ? `<p class="c-red">You picked ${ch.name.toLowerCase()} at ${fmt(ch.cost)}: ${fmt(gap)} more than needed. Whoever is paying gains by offering the other side a deal, so bargaining moves to the cheapest option. Press Space.</p>`
                : `<p class="c-gr">${ch.name} is the efficient choice: total cost ${fmt(ch.cost)}, the same under either right.</p>`; }
  $('cout').innerHTML = h;
  banner.setText(st.right === 'hotel' ? 'Right: Hotel  ·  Club pays' : 'Right: Club  ·  Hotel pays', st.right === 'hotel' ? '#e8edf7' : '#b57cff');
  tw(dome.scale, {x: st.choice === 'sound' ? 1 : .001, y: st.choice === 'sound' ? 1 : .001, z: st.choice === 'sound' ? 1 : .001, duration:.9, ease:'back.out(1.6)'});
  tw(glassP.material, {opacity: st.choice === 'windows' ? .45 : 0, duration:.6});
 }
 const sc = {g, view:{pos:[0, 10, 34], tgt:[0, 7, 0], span:[30, 20]},
  update(dt, t) {
   acc += dt * 1.6; if (acc > 1) { acc = 0; const r = rings.find(r => r.userData.t >= 1); if (r) r.userData.t = 0; }
   const stopX = st.choice === 'sound' ? -2.2 : st.choice === 'windows' ? 5.3 : 5.6; let hitting = 0;
   rings.forEach(r => { if (r.userData.t >= 1) { r.material.opacity = 0; return; }
    r.userData.t += dt * .45; const x = -3.6 + r.userData.t * 10;
    r.position.set(Math.min(x, stopX), 2.2 + r.userData.t * 2.5, 0); r.scale.setScalar(.6 + r.userData.t * 3.4);
    const past = x > stopX; r.material.opacity = past ? Math.max(0, r.material.opacity - dt * 3) : .85 * (1 - r.userData.t * .5);
    if (past && st.choice === null && r.material.opacity > .1) hitting = 1; });
   winM.color.lerpColors(st.choice === 'windows' ? cold : wc, hit, hitting * (.5 + .5 * Math.sin(t * 20)));
   winM.emissive.copy(winM.color).multiplyScalar(.7);
   neon.emissiveIntensity = 1 + .6 * Math.sin(t * 8);
  },
  action() {
   const B = best(); if (B.id === 'none') { st.choice = null; render(); return; }
   st.choice = B.id; render();
   const site = new THREE.Vector3(-8, 7, 0);
   if (st.right === 'club') fly(g, new THREE.Vector3(5.5, 8, 0), site, 6, coin, 1.4);
   else fly(g, new THREE.Vector3(-8, 4, 3.5), site, 6, coin, 1);
  }
 };
 $('dmg').oninput = e => { st.D = +e.target.value; render(); };
 $('rH').onclick = () => { st.right = 'hotel'; render(); }; $('rC').onclick = () => { st.right = 'club'; render(); };
 $('oS').onclick = () => { st.choice = st.choice === 'sound' ? null : 'sound'; render(); };
 $('oW').onclick = () => { st.choice = st.choice === 'windows' ? null : 'windows'; render(); };
 $('bargain').onclick = () => sc.action(); $('creset').onclick = () => { st.choice = null; render(); };
 render(); scenes.push(sc);
}

/* ===== Slide 5: cap-and-trade ===== */
{
 const g = new THREE.Group(), st = {mode:'cac', traded:0, price:35};
 const A = factory({wall:0x2f4a44, accent:C.green, sign:'Plant A · $20/ton'}); A.g.position.set(-11, 0, 0); A.g.rotation.y = .25; g.add(A.g);
 const B = factory({wall:0x4a3530, accent:C.orange, sign:'Plant B · $50/ton'}); B.g.position.set(11, 0, 0); B.g.rotation.y = -.25; g.add(B.g);
 const ex = new THREE.Group(); g.add(ex);
 ex.add(cyl(2.2, 2.6, .5, std(0x26324d, {metalness:.5}), 0, .25, 4, 32));
 const exL = label('Permit market', {color:'#ffcc4d', h:.75}); exL.position.set(0, 2, 4); ex.add(exL);
 const colM = (c) => new THREE.MeshStandardMaterial({color:c, transparent:true, opacity:.35, emissive:c, emissiveIntensity:.5, depthWrite:false});
 const colA = box(2.4, 1, 2.4, colM(0x9a8f86), -11, 0, -6), colB = box(2.4, 1, 2.4, colM(0x9a8f86), 11, 0, -6); g.add(colA, colB);
 const lA = label('', {h:.75}), lB = label('', {h:.75}); g.add(lA, lB);
 const smoke = new Particles(1400, {grow:2.2}); g.add(smoke.points);
 const sc0 = new THREE.Color(0x8d8a84); let acc = [0, 0]; const wp = new THREE.Vector3();
 const calc = () => { const tr = st.traded, abA = 50 + tr, abB = 50 - tr;
  return {abA, abB, emA:100 - abA, emB:100 - abB, cA:20 * abA - st.price * tr, cB:50 * abB + st.price * tr, total:20 * abA + 50 * abB}; };
 function render() {
  const r = calc();
  $('mC').setAttribute('aria-pressed', st.mode === 'cac'); $('mT').setAttribute('aria-pressed', st.mode === 'trade');
  $('ppv').textContent = fmt(st.price);
  $('ptab').innerHTML = `<tr><td class="c-gr">Plant A</td><td class="n">${fq(r.abA)} t</td><td class="n">${fq(r.emA)} t</td><td class="n">${fmt(r.cA)}</td></tr>
   <tr><td class="c-or">Plant B</td><td class="n">${fq(r.abB)} t</td><td class="n">${fq(r.emB)} t</td><td class="n">${fmt(r.cB)}</td></tr>
   <tr><td><b>Total</b></td><td class="n">100 t</td><td class="n">100 t</td><td class="n"><b>${fmt(r.total)}</b></td></tr>`;
  $('pbar').style.width = (r.total / 3500 * 100) + '%'; $('pbar').textContent = (st.traded > 49.5 ? 'Tradable permits: ' : 'Current: ') + fmt(r.total);
  $('psave').textContent = st.traded > 49.5 ? `Saving ${fmt(3500 - r.total)}. At ${fmt(st.price)} per permit, A gains ${fmt((st.price - 20) * 50)} and B gains ${fmt((50 - st.price) * 50)}.` : 'Each plant abates 50 tons, whatever its cost.';
  colA.scale.y = Math.max(.01, r.emA / 10); colA.position.y = colA.scale.y / 2; colB.scale.y = Math.max(.01, r.emB / 10); colB.position.y = colB.scale.y / 2;
  lA.setText(`A emits ${fq(r.emA)} t · abates ${fq(r.abA)} t`); lA.position.set(-11, Math.max(colA.scale.y, 9) + 2.2, -6);
  lB.setText(`B emits ${fq(r.emB)} t · abates ${fq(r.abB)} t`); lB.position.set(11, Math.max(colB.scale.y, 9) + 2.2, -6);
 }
 function runTrade() {
  st.mode = 'trade'; st.traded = 0; render();
  const pA = new THREE.Vector3(-9, 5, 3), pB = new THREE.Vector3(9, 5, 3), mid = new THREE.Vector3(0, 2.5, 4);
  fly(g, pA, mid, 5, permit, .9); setTimeout(() => fly(g, mid, pB, 5, permit, .9), RM ? 300 : 900);
  fly(g, pB, mid, 5, coin, .9); setTimeout(() => fly(g, mid, pA, 5, coin, .9), RM ? 300 : 900);
  tw(st, {traded:50, duration:2.4, delay:.6, onUpdate:render});
 }
 function toCAC() { st.mode = 'cac'; gsap.killTweensOf(st); tw(st, {traded:0, duration:1, onUpdate:render}); render(); }
 const sc = {g, view:{pos:[0, 15, 38], tgt:[0, 5, 0], span:[40, 18]},
  update(dt) {
   const r = calc();
   [[A, r.emA], [B, r.emB]].forEach(([F, em], k) => { acc[k] += dt * em * .7;
    while (acc[k] > 1) { acc[k]--; wp.copy(F.tops[Math.random() * 2 | 0]); F.g.localToWorld(wp); g.worldToLocal(wp);
     smoke.emit(wp, {x:(Math.random() - .5) * .6, y:2 + Math.random(), z:(Math.random() - .5) * .6}, 3.5, 1.1, .5, sc0); } });
   smoke.update(dt, .8);
  },
  action() { st.traded > 25 ? toCAC() : runTrade(); }
 };
 $('mC').onclick = toCAC; $('mT').onclick = () => { if (st.traded < 49.5) runTrade(); };
 $('trade').onclick = () => sc.action();
 $('pp').oninput = e => { st.price = +e.target.value; render(); };
 render(); scenes.push(sc);
}

/* ===== Slide 6: live quiz (questions in quiz-data.js, students answer on quiz.html) ===== */
{
 const g = new THREE.Group(), st = {i:0, rev:false};
 // QR code for the students' quiz page, drawn on a canvas (used both in 3D and in the panel)
 const qr = qrcode(0, 'M'); qr.addData(QUIZ_URL); qr.make(); const n = qr.getModuleCount();
 const drawQR = cv => { const ctx = cv.getContext('2d'), W = cv.width, cell = Math.floor(W / (n + 6)), o = Math.floor((W - cell * n) / 2);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, W); ctx.fillStyle = '#0b0f18';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) ctx.fillRect(o + c * cell, o + r * cell, cell, cell); };
 drawQR($('qrc')); $('qurl').href = QUIZ_URL; $('qurl').textContent = QUIZ_SHORT;
 const qcv = document.createElement('canvas'); qcv.width = qcv.height = 1024; drawQR(qcv);
 const qtex = new THREE.CanvasTexture(qcv); qtex.colorSpace = THREE.SRGBColorSpace; qtex.magFilter = THREE.NearestFilter; qtex.generateMipmaps = false; qtex.minFilter = THREE.LinearFilter;
 const board = new THREE.Group(); board.position.set(-18, 0, 3); board.rotation.y = .32; g.add(board);
 board.add(cyl(.25, .35, 4, std(0x6b7289, {metalness:.7}), 0, 2, 0), cyl(1.6, 1.9, .3, std(0x26324d, {metalness:.6}), 0, .15, 0, 32));
 board.add(box(9.4, 9.4, .4, std(0x26324d, {metalness:.6, emissive:C.gold, emissiveIntensity:.08}), 0, 8.6, -.25));
 const qrPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), new THREE.MeshBasicMaterial({map:qtex, toneMapped:false}));
 qrPlane.position.set(0, 8.6, -.03); board.add(qrPlane);
 const scanL = label('Scan for the quiz', {color:'#ffcc4d', h:.95}); scanL.position.set(0, 14.4, 0); board.add(scanL);
 const qnum = label('', {h:.8}); qnum.position.set(0, 2.9, .6); board.add(qnum);
 // chart for Figure 4 and the cigarette market
 const chart = new Chart3D(22, 15); chart.g.position.set(-3.5, .6, -2); chart.g.rotation.y = -.1; g.add(chart.g);
 const regions = Object.keys(FIG4.labels).map(k => { const s = label(k, {color:'#e8edf7', h:.9, bg:'rgba(8,12,22,.55)'}); s.userData.k = k; chart.g.add(s); return s; });
 // Coase: joint profit bars
 const bars = new THREE.Group(); bars.position.set(7.5, 0, -1); g.add(bars);
 const colBox = (x, y0, hgt, col) => { const b = box(3.4, hgt, 3.4, std(col, {emissive:col, emissiveIntensity:.25})); b.position.set(x, y0 + hgt / 2, 0); bars.add(b); return b; };
 const k = .1; // 0.1 units per $1k
 colBox(-5, 0, 100 * k, C.blue); colBox(-5, 100 * k, 20 * k, C.green);
 colBox(5, 0, 80 * k, C.blue); const hB = colBox(5, 80 * k, 50 * k, C.green);
 const bl = (t, x, y, col, h = .8) => { const s = label(t, {color:col, h}); s.position.set(x, y, 2.2); bars.add(s); return s; };
 bl('Plant $100k', -5, 5, '#5aa9ff', .6); bl('Hatchery $20k', -5, 11, '#3ddc97', .6); bl('Plant $80k', 5, 4, '#5aa9ff', .6); bl('Hatchery $50k', 5, 10.5, '#3ddc97', .6);
 bl('No filter', -5, -.9, '#93a0b8', .75); bl('Filter', 5, -.9, '#93a0b8', .75);
 bl('Total $120k', -5, 13.4, '#e8edf7'); const totB = bl('Total $130k', 5, 14.4, '#e8edf7');
 const F = FIG4;
 function cfgFor(i, rev) {
  if (i < 2) {
   const lines = [{key:'D', f:F.D, color:C.blue, label:'Demand'}, {key:'S', f:F.S, color:C.sup, label:'Private cost'}, {key:'X', f:F.X, color:C.orange, label:'Social cost', dash:true}];
   const marks = [{q:F.Qs, p:F.Ps, label:'Q soc', color:'#ffcc4d'}, {q:F.Qm, p:F.Pm, label:'Q mkt', color:'#93a0b8'}];
   if (i === 1 && rev) { lines.push({key:'P', f:() => 60, color:C.gold, label:'$60 floor'}); marks.push({q:42.5, p:60, label:'Q floor', color:'#e8edf7'}); }
   return {qMax:F.qMax, pMax:F.pMax, lines, marks, dwl:0, dwlPts: i === 0 && rev ? F.regions.C : null, dwlText:'C = DWL'};
  }
  const tax = i === 6 && rev ? 2 : 0, m = market({a:12, b:1, c:2, d:1, E:2, type:'neg'}, tax, {qMax:8, pMax:12});
  const showX = i > 4 || (i === 4 && rev), showDWL = (i === 5 && rev) || (i === 6 && !rev);
  m.lines = m.lines.filter(L => L.key !== 'X' || showX);
  m.marks = m.marks.filter(mk => mk.label.startsWith('Q*') ? (i > 5 || (i === 5 && rev)) : (i > 3 || rev));
  if (!showDWL) m.dwlPts = null; m.dwlText = 'DWL = 1M GEL';
  return m;
 }
 function show() {
  const q = QUIZ[st.i], fig = st.i < 2, coase = st.i === 2;
  chart.g.visible = !coase; bars.visible = coase;
  if (!coase) chart.update(cfgFor(st.i, st.rev));
  regions.forEach(s => { s.visible = fig; if (fig) { const [x, y] = chart.v(...F.labels[s.userData.k]); s.position.set(x, y, 1.4); } });
  totB.setText(coase && st.rev ? 'Efficient: $130k' : 'Total $130k', coase && st.rev ? '#ffcc4d' : '#e8edf7');
  hB.material.emissiveIntensity = coase && st.rev ? .8 : .25;
  qnum.setText(`Question ${st.i + 1} / ${QUIZ.length}`);
  let h = `<div class="qhead"><span>Question ${st.i + 1} / ${QUIZ.length}</span><span>${q.src}</span></div>`;
  if (q.context) h += `<p class="note">${q.context}</p>`;
  h += `<div class="qtext">${q.text}</div>`;
  if (q.fig) h += `<div class="qfig">${fig4SVG({dwl: st.rev && st.i === 0, floor: st.rev && st.i === 1})}</div>`;
  if (q.type === 'mc') h += q.options.map((o, k) => `<div class="qopt ${st.rev && k === q.answer ? 'right' : ''}"><b>${'ABCD'[k]}</b><span>${o}</span></div>`).join('');
  if (st.rev) h += `<div class="qans"><b class="c-gr">Answer: ${q.type === 'mc' ? 'ABCD'[q.answer] + '. ' + q.options[q.answer] : q.fields.map(f => `${f.label} = ${f.v}`).join(', ')}</b><p>${q.explain}</p></div>`;
  $('qcard').innerHTML = h;
  $('qrev').firstChild.textContent = !st.rev ? 'Reveal answer ' : st.i < QUIZ.length - 1 ? 'Next question ' : 'Back to question 1 ';
 }
 const setQ = i => { st.i = (i + QUIZ.length) % QUIZ.length; st.rev = false; show(); };
 const sc = {g, view:{pos:[-1, 12, 40], tgt:[-1, 7.5, 0], span:[46, 20]},
  update(dt, t) { qrPlane.parent.position.y = Math.sin(t * 1.2) * .15; bars.children.forEach((b, j) => { if (b === hB && st.rev && st.i === 2) b.material.emissiveIntensity = .55 + .3 * Math.sin(t * 4); }); },
  action() { if (!st.rev) { st.rev = true; show(); } else setQ(st.i + 1); }
 };
 $('qrev').onclick = () => sc.action(); $('qprev').onclick = () => setQ(st.i - 1); $('qnext').onclick = () => setQ(st.i + 1);
 show(); scenes.push(sc);
}

/* ===== Slide 7: calculator ===== */
{
 const g = new THREE.Group(); const chart = new Chart3D(26, 17); chart.g.position.set(-12, .6, 0); g.add(chart.g);
 const draw6 = chart2D($('f6')); const pedestal = cyl(16, 17, .6, std(0x141c2e, {metalness:.5}), 0, .3, 2, 64); g.add(pedestal);
 const pre = {mill:[120, 2, 0, 2, 'neg', 24], trees:[60, 1, 0, 1, 'pos', 30], custom:[200, 4, 20, 2, 'neg', 30]};
 const ids = ['ia', 'ib', 'ic', 'id', 'it', 'ie'];
 function calc() {
  const [a, b, c, d, type, E] = ids.map(i => i === 'it' ? $(i).value : parseFloat($(i).value));
  const err = [a, b, c, d, E].some(v => !isFinite(v)) ? 'Fill in every number.' : b + d <= 0 ? 'Slopes b + d must be positive.' : a <= c ? 'Demand intercept a must exceed supply intercept c.' : E < 0 ? 'Use a non-negative $ per unit; pick harm or benefit in the menu.' : '';
  $('cerr').textContent = err; if (err) return;
  const m = market({a, b, c, d, E, type}, 0), neg = type === 'neg';
  $('k6qm').textContent = fq(m.Qm); $('k6qe').textContent = fq(m.Qe); $('k6pm').textContent = fmt(m.Pm);
  $('k6pl').textContent = neg ? 'Pigouvian tax' : 'Pigouvian subsidy'; $('k6t').textContent = fmt(E);
  $('k6rl').textContent = neg ? 'Tax revenue' : 'Subsidy cost'; $('k6rev').textContent = fmt(E * m.Qe); $('k6dwl').textContent = fmt(m.dwl);
  const sgn = v => v < 0 ? `− ${fq(-v)}` : `+ ${fq(v)}`;
  $('steps').innerHTML = `<h3>Steps</h3><ol>
   <li>Market: ${fq(a)} − ${fq(b)}Q = ${fq(c)} + ${fq(d)}Q → Q = (${fq(a)} − ${fq(c)}) / ${fq(b + d)} = <b>${fq(m.Qm)}</b>, P = ${fmt(m.Pm)}</li>
   <li>${neg ? `Social cost: P = ${fq(c + E)} + ${fq(d)}Q` : `Social value: P = ${fq(a + E)} − ${fq(b)}Q`} → Q* = (${fq(a)} − ${fq(c)} ${neg ? '−' : '+'} ${fq(E)}) / ${fq(b + d)} = <b>${fq(m.Qe)}</b>, P* = ${fmt(m.Pe)}</li>
   <li>DWL = ½ × ${fq(E)} × |${fq(m.Qm)} − ${fq(m.Qe)}| = <b class="c-red">${fmt(m.dwl)}</b></li>
   <li>${neg ? 'Tax' : 'Subsidy'} = ${fmt(E)} per unit; ${neg ? 'revenue' : 'cost'} = ${fq(E)} × ${fq(m.Qe)} = <b class="c-gold">${fmt(E * m.Qe)}</b></li></ol>`;
  chart.update(m); draw6(m);
 }
 ids.forEach(i => $(i).addEventListener('input', calc));
 document.querySelectorAll('[data-pre]').forEach(bt => bt.onclick = () => { pre[bt.dataset.pre].forEach((v, k) => $(ids[k]).value = v); calc(); });
 let k = 0;
 const sc = {g, view:{pos:[1, 9, 31], tgt:[1, 8.4, 0], span:[32, 22]}, update(dt, t) { chart.g.rotation.y = Math.sin(t * .4) * .06; },
  action() { const keys = Object.keys(pre); k = (k + 1) % keys.length; document.querySelector(`[data-pre=${keys[k]}]`).click(); } };
 calc(); scenes.push(sc);
}

/* ===== Slide 8: keep exploring (shared with the International Trade site, see finale.js) ===== */
{
 const f = createFinale({THREE, gsap, qrcode, current:'externalities'});
 let timer = null;
 const sync = () => { $('fgo').firstChild.textContent = f.assembled ? 'Scatter ' : 'Assemble '; $('fscan').setAttribute('aria-pressed', f.scanOn); };
 const mail = $('fmail'); mail.textContent = CONTACT.email; mail.href = 'mailto:' + CONTACT.email;
 const sc = {g:f.group, view:{pos:[0, 13.5, 38], tgt:[0, 12.4, 0], span:[26, 27]},
  update(dt, t) { f.update(dt, t); },
  action() { clearTimeout(timer); f.toggle(); sync(); },
  scan() { f.toggleScan(); sync(); },
  enter() { clearTimeout(timer); if (!f.assembled) timer = setTimeout(() => { f.assemble(); sync(); }, 1700); },
  leave() { clearTimeout(timer); }
 };
 $('fgo').onclick = () => sc.action(); $('fscan').onclick = () => sc.scan();
 sync(); scenes.push(sc);
}

scenes.forEach((s, i) => { s.g.position.x = i * SP; scene.add(s.g); });

/* ---------- navigation ---------- */
const icons = ['<path d="M12 3v18M5 21h14M3 7h18M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z"/>',
 '<path d="M2 20V9l6 4V9l6 4V4h4v16zM2 20h20"/>',
 '<path d="M12 22v-6M12 3l6 9H6zM12 8l5 8H7z"/>',
 '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
 '<path d="M4 8h14l-4-4M20 16H6l4 4"/>',
 '<circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>',
 '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h8"/>',
 '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/>'];
const sections = [...document.querySelectorAll('.slide')];
$('side').innerHTML = sections.map((s, i) => `<button class="th" data-i="${i}" aria-label="Slide ${i + 1}: ${s.dataset.title}"><svg viewBox="0 0 24 24">${icons[i]}</svg><span><b>${i + 1}</b>${s.dataset.title}</span></button>`).join('');
const thumbs = [...document.querySelectorAll('.th')];
thumbs.forEach(t => t.onclick = () => go(+t.dataset.i));
let cur = -1;
let free = [1, 1];
function fit(i) { // pull the camera back until the model's span fits the uncovered part of the screen
 const v = scenes[i].view, off = i * SP, tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
 const tg = new THREE.Vector3(v.tgt[0] + off, v.tgt[1], v.tgt[2]), d = new THREE.Vector3(...v.pos).sub(new THREE.Vector3(...v.tgt));
 const need = Math.max(d.length(), v.span[0] / (2 * tan * camera.aspect * free[0]) * 1.05, v.span[1] / (2 * tan * free[1]) * 1.05);
 return {pos: tg.clone().add(d.setLength(need)), tgt: tg};
}
function camTo(i, dur) {
 const f = fit(i);
 gsap.killTweensOf(camera.position); gsap.killTweensOf(controls.target);
 if (!dur) { camera.position.copy(f.pos); controls.target.copy(f.tgt); return; }
 tw(camera.position, {x:f.pos.x, y:f.pos.y, z:f.pos.z, duration:dur});
 tw(controls.target, {x:f.tgt.x, y:f.tgt.y, z:f.tgt.z, duration:dur});
}
let hideT;
function go(i, instant) {
 i = Math.max(0, Math.min(scenes.length - 1, i)); if (i === cur) return;
 const prev = cur; cur = i;
 window.trackStep?.(i + 1, sections[i]?.dataset.title);
 scenes[prev]?.leave?.(); scenes[i].enter?.();
 sections.forEach((s, k) => s.classList.toggle('on', k === i));
 thumbs.forEach((t, k) => t.setAttribute('aria-current', k === i));
 thumbs[i].scrollIntoView({block:'nearest', inline:'nearest'});
 $('count').textContent = `${i + 1} / ${scenes.length}`; $('panel').scrollTop = 0;
 scenes.forEach((s, k) => s.g.visible = k === i || k === prev);
 camTo(i, instant ? 0 : 1.6);
 clearTimeout(hideT); hideT = setTimeout(() => scenes.forEach((s, k) => s.g.visible = k === cur), instant ? 0 : 1700);
 if (location.hash !== '#slide-' + (i + 1)) history.replaceState(null, '', '#slide-' + (i + 1));
}
$('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1); $('recenter').onclick = () => camTo(cur, 1);
addEventListener('keydown', e => {
 const t = e.target, typing = t.matches?.('input[type=number],input[type=text],select,textarea');
 if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
 if (t.matches?.('input[type=range]') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) return;
 if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); go(cur + 1); }
 else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); go(cur - 1); }
 else if (e.key === ' ') { e.preventDefault(); if (t.matches?.('button')) t.blur(); scenes[cur].action(); }
 else if ((e.key === 'q' || e.key === 'Q') && scenes[cur].scan) scenes[cur].scan();
 else if (e.key === 'Home') go(0); else if (e.key === 'End') go(scenes.length - 1);
});
addEventListener('hashchange', () => { const m = /^#slide-(\d)$/.exec(location.hash); if (m) go(+m[1] - 1); });

/* ---------- resize with view offset so the model sits in the free space ---------- */
function resize() {
 const W = innerWidth, H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H;
 const side = $('side').getBoundingClientRect(), pan = $('panel').getBoundingClientRect();
 let ox = 0, oy = 0;
 if (W > 900) { const L = side.right, R = pan.left; ox = -((L + R) / 2 - W / 2); free = [Math.max(.3, (R - L - 20) / W), .92]; }
 else { const T = side.bottom, B = pan.top; oy = -((T + B) / 2 - H / 2); free = [.95, Math.max(.25, (B - T - 10) / H)]; }
 camera.setViewOffset(W, H, ox, oy, W, H); camera.updateProjectionMatrix();
 if (cur >= 0) camTo(cur, .5);
}
new ResizeObserver(resize).observe(document.body); resize();

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function loop() {
 const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
 controls.update();
 sun.position.copy(controls.target).add(new THREE.Vector3(18, 34, 22)); sun.target.position.copy(controls.target);
 scenes.forEach(s => { if (s.g.visible) s.update(dt, t); });
 renderer.render(scene, camera); requestAnimationFrame(loop);
}
const start = /^#slide-(\d)$/.exec(location.hash);
go(start ? +start[1] - 1 : 0, true);
window.__ready = true; loop();
gsap.to($('load'), {opacity:0, duration:.6, delay:.2, onComplete() { $('load').remove(); }});
}

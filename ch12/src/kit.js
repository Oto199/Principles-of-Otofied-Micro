// Ch. 12 toolkit: colours, number formatting, labels, upright 3D charts, customers, tokens, light beams.
import * as THREE from 'three';
import { CSS2DObject } from '../../ch9/vendor/CSS2DRenderer.js';

export const gsap = window.gsap;

// One meaning per colour on every step: hi = less elastic group (pays more), lo = more elastic group (pays less).
export const C = {
  hi: '#f472b6', lo: '#2dd4bf', cs: '#38bdf8', profit: '#fbbf24', loss: '#f43f5e', gain: '#4ade80',
  mr: '#a78bfa', mc: '#e2e8f0', ink: '#e2e8f0', mut: '#64748b', sheet: '#fde68a',
};
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export function fmt(v, d = 2) {
  const r = Math.round(v * 10 ** d) / 10 ** d;
  return (r < 0 ? '−' : '') + Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: d });
}
export const usd = (v, d = 0) => (v < -1e-9 ? '−$' : '$') + (d === 2 && Math.abs(v - Math.round(v)) > 0.004 ? Math.abs(v).toFixed(2) : fmt(Math.abs(v), d));

// ---------- labels ----------
export function label(html = '', cls = '', color) {
  const el = document.createElement('div'); el.className = 'lb ' + cls;
  const inner = document.createElement('div'); inner.className = 'in'; inner.innerHTML = html; el.appendChild(inner);
  if (color) el.style.setProperty('--c', color);
  const o = new CSS2DObject(el); let last = html, lo = -1;
  o.set = (h) => { if (h !== last) { last = h; inner.innerHTML = h; } return o; };
  o.op = (a) => { a = clamp(a); if (Math.abs(a - lo) > 0.01 || a === 0 || a === 1) { lo = a; o.visible = a > 0.03 && last !== ''; inner.style.opacity = a; } return o; };
  o.col = (c) => { el.style.setProperty('--c', c); return o; };
  return o;
}

// ---------- materials ----------
export const glow = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
export const solid = (color, o = {}) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.18, roughness: 0.38, metalness: 0.15, ...o });
export const glass = (color, opacity = 0.35, o = {}) => new THREE.MeshPhysicalMaterial({
  color, emissive: color, emissiveIntensity: 0.12, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15,
  transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, ...o });

const UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 12, 1);
export function rod(color, r = 0.05, opacity = 1) {
  const m = new THREE.Mesh(unitCyl, glow(color, opacity)); m.userData.r = r;
  m.between = (a, b) => {
    v1.subVectors(b, a); const L = v1.length();
    m.visible = L > 1e-3; if (!m.visible) return m;
    m.position.copy(a).addScaledVector(v1, 0.5); m.scale.set(m.userData.r, L, m.userData.r);
    m.quaternion.setFromUnitVectors(UP, v1.divideScalar(L)); return m;
  };
  return m;
}
let dashSrc;
function dashTex() {
  if (!dashSrc) { const c = document.createElement('canvas'); c.width = 4; c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 18); dashSrc = c; }
  const t = new THREE.CanvasTexture(dashSrc); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function dash(color, r = 0.035, opacity = 0.8) {
  const m = rod(color, r, 1); m.material = new THREE.MeshBasicMaterial({ color, map: dashTex(), transparent: true, opacity, alphaTest: 0.3 });
  const b = m.between; m.between = (a, c) => { b(a, c); m.material.map.repeat.set(1, a.distanceTo(c) / 0.42); return m; };
  return m;
}
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);

// extruded translucent region with bright edges; pts are world-ish [x, y] in the parent's space
export class Region {
  constructor(parent, color) {
    this.g = new THREE.Group(); parent.add(this.g); this.key = '';
    this.mat = glass(color, 0.4); this.emat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
    this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.edge = new THREE.LineSegments(new THREE.BufferGeometry(), this.emat);
    this.g.add(this.mesh, this.edge); this.lab = label('', 'area', color); this.g.add(this.lab);
  }
  set(pts, { o = 1, depth = 0.7, z = 0.05, text = '', at, alpha = 0.42, min = 0.25, color } = {}) {
    if (color) { this.mat.color.set(color); this.mat.emissive.set(color); this.emat.color.set(color); this.lab.col(color); }
    let A = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length], k = a * d - c * b; A += k; cx += (a + c) * k; cy += (b + d) * k; }
    const on = o > 0.01 && Math.abs(A) > 1e-3; this.g.visible = on;
    if (!on) { this.lab.op(0); return this; }
    const key = pts.map((p) => p[0].toFixed(3) + ',' + p[1].toFixed(3)).join(';') + '|' + depth.toFixed(2);
    if (key !== this.key) {
      this.key = key; this.mesh.geometry.dispose(); this.edge.geometry.dispose();
      const sh = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])));
      this.mesh.geometry = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false, curveSegments: 1 });
      this.edge.geometry = new THREE.EdgesGeometry(this.mesh.geometry, 25);
    }
    this.g.position.z = z; this.mat.opacity = alpha * o; this.emat.opacity = 0.9 * o;
    const c = at || [cx / (3 * A), cy / (3 * A)];
    this.lab.position.set(c[0], c[1], depth + 0.05); this.lab.set(text).op(text && Math.abs(A / 2) > min ? o : 0);
    return this;
  }
}

// ---------- upright chart ----------
// Data (x, y) map to the group's local plane: x to the right, y up, extrusions towards the viewer.
export class Chart {
  constructor({ w = 9.5, h = 9, xMax = 100, yMax = 100, title = '', sub = '', color = C.ink, xLabel = 'Quantity', yLabel = 'Price', xt = [], yt = [], prefix = '$', depth = 2.2 } = {}) {
    Object.assign(this, { w, h, xMax, yMax, prefix, depth, color }); this.items = {};
    const g = this.group = new THREE.Group();
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.5, h + 0.5), new THREE.MeshBasicMaterial({ color: '#0a1229', transparent: true, opacity: 0.93 }));
    back.renderOrder = -1; back.position.set(0.15, h / 2 + 0.15, -0.12); g.add(back);
    const grid = [];
    for (const [v] of yt) if (v > 0) grid.push(this.P(0, v, -0.05), this.P(xMax, v, -0.05));
    for (const [v] of xt) if (v > 0) grid.push(this.P(v, 0, -0.05), this.P(v, yMax, -0.05));
    g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grid), new THREE.LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.1 })));
    // glossy floor strip the areas stand on
    const floor = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.1, depth), new THREE.MeshStandardMaterial({ color: '#13203f', roughness: 0.25, metalness: 0.6 }));
    floor.position.set(0.15, -0.1, depth / 2 - 0.15); g.add(floor);
    const ax = '#94a3b8';
    g.add(rod(ax, 0.045).between(V(-w / 2, 0), V(w / 2 + 0.45, 0)), rod(ax, 0.045).between(V(-w / 2, 0), V(-w / 2, h + 0.45)));
    const cone = (x, y, r) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 14), glow(ax)); c.position.set(x, y, 0); c.rotation.z = r; g.add(c); };
    cone(w / 2 + 0.55, 0, -Math.PI / 2); cone(-w / 2, h + 0.55, 0);
    for (const [v, t] of yt) { const l = label(t ?? prefix + fmt(v), 'tick ty'); l.position.copy(this.P(0, v)); l.position.x -= 0.2; l.center.set(1, 0.5); g.add(l); }
    for (const [v, t] of xt) { const l = label(t ?? fmt(v), 'tick'); l.position.copy(this.P(v, 0)); l.position.y -= 0.55; g.add(l); }
    const yl = label(yLabel, 'axis'); yl.position.set(-w / 2, h + 1, 0); g.add(yl);
    const xl = label(xLabel, 'axis'); xl.position.set(w / 2 + 0.2, -1.15, 0); xl.center.set(1, 0.5); g.add(xl);
    if (title) { this.titleL = label(`<b>${title}</b>${sub ? `<span>${sub}</span>` : ''}`, 'ctitle', color); this.titleL.position.set(w * 0.12, h + 0.5, 0); this.titleL.center.set(0.5, 1); g.add(this.titleL); }
  }
  X(x) { return -this.w / 2 + (x / this.xMax) * this.w; }
  Y(y) { return (y / this.yMax) * this.h; }
  P(x, y, z = 0) { return V(this.X(x), this.Y(y), z); }
  add(o) { this.group.add(o); return o; }
  _(id, make) { return this.items[id] || (this.items[id] = make()); }

  // straight line between data points, optional name at the end
  line(id, a, b, { color = this.color, r = 0.07, o = 1, dashed = false, text = '', tx = 0.35, ty = 0.35, z = 0.02, grow = 1 } = {}) {
    const it = this._(id, () => { const m = this.add(dashed ? dash(color, r, 0.9) : rod(color, r, 0.999)); const l = this.add(label(text, 'curve', color)); return { m, l }; });
    const A = this.P(a[0], a[1], z), B = this.P(lerp(a[0], b[0], grow), lerp(a[1], b[1], grow), z);
    it.m.between(A, B); it.m.visible = it.m.visible && o > 0.01; it.m.material.opacity = o;
    it.l.position.copy(B).add(V(tx, ty, 0.1)); it.l.set(text).op(text ? o * smooth(grow * 3 - 2) : 0); return it;
  }
  // smooth curve through pts (static shape), revealed from the left
  curve(id, pts, { color = this.color, r = 0.07, o = 1, reveal = 1, z = 0.02 } = {}) {
    const it = this._(id, () => {
      const path = new THREE.CatmullRomCurve3(pts.map(([x, y]) => this.P(x, y, z)));
      const n = Math.min(400, pts.length * 3), geo = new THREE.TubeGeometry(path, n, r, 10);
      return { m: this.add(new THREE.Mesh(geo, glow(color, 0.999))), n: geo.index.count };
    });
    it.m.visible = o > 0.01 && reveal > 0.005; it.m.material.opacity = o; it.m.geometry.setDrawRange(0, Math.floor(it.n * clamp(reveal) / 60) * 60); return it;
  }
  area(id, pts, opt = {}) {
    const it = this._(id, () => new Region(this.group, opt.color || C.profit));
    return it.set(pts.map(([x, y]) => [this.X(x), this.Y(y)]), opt.at ? { ...opt, at: [this.X(opt.at[0]), this.Y(opt.at[1])] } : opt);
  }
  // a point with dashed guides and value pills on both axes
  point(id, x, y, { color = this.color, o = 1, xt, yt, text = '', side = 1, z = 0.12, dy = 0.75 } = {}) {
    const it = this._(id, () => {
      const dot = this.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), glow(color, 0.999)));
      const dx = this.add(dash(color, 0.028)), dyy = this.add(dash(color, 0.028));
      const lx = this.add(label('', 'pill', color)), ly = this.add(label('', 'pill', color)), l = this.add(label('', 'tag', color));
      return { dot, dx, dyy, lx, ly, l };
    });
    const p = this.P(x, y, z), on = o > 0.01;
    it.dot.visible = on; it.dot.position.copy(p); it.dot.material.opacity = o; it.dot.scale.setScalar(0.6 + 0.4 * o);
    it.dx.between(this.P(0, y, z), p); it.dyy.between(this.P(x, 0, z), p);
    for (const m of [it.dx, it.dyy]) { m.visible = m.visible && on; m.material.opacity = 0.8 * o; }
    it.ly.position.set(-this.w / 2 - 0.15, this.Y(y), 0.1); it.ly.center.set(1, 0.5); it.ly.set(yt ?? '').op(yt ? o : 0);
    it.lx.position.set(this.X(x), -0.55, 0.1); it.lx.set(xt ?? '').op(xt ? o : 0);
    it.l.position.set(p.x + 0.3 * side, p.y + dy, p.z); it.l.center.set(side > 0 ? 0 : 1, 0.5); it.l.set(text).op(text ? o : 0);
    return it;
  }
  // a glass sheet at price y: "everyone in this market pays this"
  sheet(id, y, { color = C.sheet, o = 1, text = '', alpha = 0.16 } = {}) {
    const it = this._(id, () => {
      const m = this.add(new THREE.Mesh(new THREE.BoxGeometry(this.w, 0.05, this.depth), glass(color, alpha)));
      const e = this.add(rod(color, 0.035, 0.95)), l = this.add(label('', 'tag', color)); return { m, e, l };
    });
    const yy = this.Y(y), z = this.depth - 0.15, on = o > 0.01;
    it.m.visible = on; it.m.position.set(0, yy, this.depth / 2 - 0.15); it.m.material.opacity = alpha * o;
    it.e.between(V(-this.w / 2, yy, z), V(this.w / 2, yy, z)); it.e.visible = on; it.e.material.opacity = 0.95 * o;
    it.l.position.set(this.w / 2 - 0.1, yy + 0.5, z); it.l.center.set(1, 0.5); it.l.set(text).op(text ? o : 0); return it;
  }
  text(id, x, y, html, { color = C.ink, o = 1, cls = 'tag', z = 0.9 } = {}) {
    const l = this._(id, () => this.add(label(html, cls, color))); l.position.copy(this.P(x, y, z)); l.set(html).op(o); return l;
  }
}

// ---------- customers: glossy pawns ----------
let pawnGeo;
export function pawn(color = C.cs, s = 1) {
  if (!pawnGeo) {
    const pr = [[0, 0], [0.42, 0], [0.44, 0.07], [0.36, 0.14], [0.24, 0.32], [0.17, 0.62], [0.2, 0.76], [0.25, 0.8], [0.2, 0.86], [0, 0.88]].map(([x, y]) => new THREE.Vector2(x, y));
    pawnGeo = new THREE.LatheGeometry(pr, 32);
  }
  const g = new THREE.Group(), mat = solid(color, { roughness: 0.22, metalness: 0.25, emissiveIntensity: 0.3 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 28, 20), mat); head.position.y = 1.08; g.add(new THREE.Mesh(pawnGeo, mat), head);
  g.scale.setScalar(s); const base = new THREE.Color(color), grey = new THREE.Color('#334155'), k = new THREE.Color();
  g.tint = (c) => { base.set(c); return g; };
  g.lit = (a) => { k.copy(grey).lerp(base, clamp(a)); mat.color.copy(k); mat.emissive.copy(k); mat.emissiveIntensity = 0.06 + 0.38 * clamp(a); return g; };
  g.mat = mat; return g;
}

// ---------- many identical tokens (tickets, units) ----------
export class Tokens {
  constructor(n, { geo = new THREE.SphereGeometry(0.16, 16, 12), color = C.profit, rough = 0.3 } = {}) {
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: rough, metalness: 0.2, emissive: '#ffffff', emissiveIntensity: 0.06 }), n);
    this.mesh.frustumCulled = false; this.o = new THREE.Object3D(); this.c = new THREE.Color(); this.n = n;
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, this.c.set(color));
  }
  put(i, x, y, z, s = 1, color, ry = 0) {
    this.o.position.set(x, y, z); this.o.scale.setScalar(Math.max(s, 1e-4)); this.o.rotation.set(0, ry, 0); this.o.updateMatrix(); this.mesh.setMatrixAt(i, this.o.matrix);
    if (color) this.mesh.setColorAt(i, this.c.set(color));
  }
  done() { this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
}

// ---------- light beam: a soft additive strip with pulses running along it ----------
const beamGeo = new THREE.PlaneGeometry(1, 1);
export function beam(color, width = 0.5) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uC: { value: new THREE.Color(color) }, uT: { value: 0 }, uA: { value: 1 }, uL: { value: 1 }, uG: { value: 1 } },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 uC; uniform float uT, uA, uL, uG; varying vec2 vU;
      void main(){ float y = abs(vU.y - .5) * 2.; float core = exp(-y*y*38.), halo = exp(-y*y*5.) * .34;
        float s = fract(vU.x * uL * .28 - uT * .7); float q = (s - .5) * 7.; float pulse = exp(-q * q);
        float head = 1. - smoothstep(uG - .02, uG + .001, vU.x);
        float a = (core * (.75 + pulse * .9) + halo * (.7 + pulse * .5)) * uA * head * smoothstep(0., .02, vU.x);
        gl_FragColor = vec4(mix(uC, vec3(1.), core * .35) * a, a);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(beamGeo, mat); m.userData.w = width;
  m.ends = (a, b, w = m.userData.w) => {
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    m.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); m.rotation.z = Math.atan2(dy, dx); m.scale.set(L, w, 1); mat.uniforms.uL.value = L; return m;
  };
  m.set = (o, g = 1) => { mat.uniforms.uA.value = o; mat.uniforms.uG.value = g; m.visible = o > 0.01; return m; };
  m.tick = (t) => { mat.uniforms.uT.value = t; }; m.color = (c) => { mat.uniforms.uC.value.set(c); return m; };
  return m;
}

// a round stage platform with a glowing rim
export function platform(r = 5, color = '#38bdf8') {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 0.35, 72), new THREE.MeshStandardMaterial({ color: '#101b38', roughness: 0.5, metalness: 0.5 })); top.position.y = -0.18; g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 10, 120), glow(color)); rim.rotation.x = Math.PI / 2; g.add(rim); g.rim = rim;
  return g;
}
export function box(w, h, d, color, o = {}) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), solid(color, o)); }

// a bar that grows from the floor; .set(height, text)
export function bar(color, w = 1.6, d = 1.6, o = {}) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), o.glass ? glass(color, o.glass) : solid(color, { emissiveIntensity: 0.3 }));
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 })); m.add(e); g.add(m);
  const l = label('', 'val', color); g.add(l);
  g.set = (h, text = '', y0 = 0) => {
    const H = Math.max(Math.abs(h), 0.001); m.scale.y = H; m.position.y = y0 + h / 2; m.visible = H > 0.004;
    l.position.y = y0 + Math.max(h, 0) + 0.5; if (h < 0) l.position.y = y0 + h - 0.5; l.set(text).op(text ? 1 : 0); return g;
  };
  g.color = (c) => { m.material.color.set(c); m.material.emissive.set(c); e.material.color.set(c); l.col(c); return g; };
  g.mesh = m; g.lab = l; return g;
}

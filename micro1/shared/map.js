// A 3D "trail map" diagram: goods x and y on the floor, budget lines and indifference
// curves as glowing lines, bundles as flags pinned into the map, and the effects as
// arrows under the x-axis.
import * as THREE from 'three';
import { CSS2DObject } from '../../ch9/vendor/CSS2DRenderer.js';

export const COL = {
  ink: '#e2e8f0', old: '#e2e8f0', new: '#fbbf24', comp: '#34d399', hicks: '#f472b6',
  ic: '#c4b5fd', icNew: '#fda4af', se: '#34d399', ie: '#60a5fa', te: '#fbbf24', mute: '#64748b',
};

export function fmt(v, d = 2) {
  if (!isFinite(v)) return '–';
  const r = Math.round(v * 10 ** d) / 10 ** d;
  const s = Math.abs(r).toLocaleString('en-US', { maximumFractionDigits: d });
  return (r < 0 ? '−' : '') + s;
}
export const sgn = (v, d = 2) => (v > 0 ? '+' : '') + fmt(v, d);

export function label(html, cls = '', color) {
  const el = document.createElement('div');
  el.className = 'lbl ' + cls;
  el.innerHTML = html;
  if (color) el.style.color = color;
  return new CSS2DObject(el);
}

function basic(color, opacity = 1) {
  return new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, toneMapped: false, depthWrite: opacity >= 1 });
}
function rod(a, b, r, material) {
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10), material);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}
function niceStep(max, n) {
  const raw = max / n, p = 10 ** Math.floor(Math.log10(raw)), f = raw / p;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * p;
}
function dashPieces(P, dash, gap) {
  const out = []; let cur = [P[0].clone()], on = true, left = dash;
  for (let i = 1; i < P.length; i++) {
    let a = P[i - 1].clone(); const b = P[i];
    let seg = a.distanceTo(b);
    while (seg > 1e-6) {
      const step = Math.min(left, seg);
      const p = a.clone().lerp(b, step / seg);
      if (on) cur.push(p);
      seg -= step; left -= step; a = p;
      if (left <= 1e-6) {
        if (on && cur.length > 1) out.push(cur);
        on = !on; left = on ? dash : gap; cur = [p.clone()];
      }
    }
  }
  if (on && cur.length > 1) out.push(cur);
  return out;
}

export class Diagram {
  // yMin < 0 lets the diagram show negative values (the x-axis then runs through the middle)
  constructor({ w = 20, d = 20, xMax = 100, yMax = 100, yMin = 0, xLabel = 'x', yLabel = 'y', ticks = 5 } = {}) {
    Object.assign(this, { w, d, xMax, yMax, yMin, xLabel, yLabel, ticks });
    this.group = new THREE.Group();
    this.layers = {};
    this.drawAxes();
  }
  toW(x, y, h = 0) { return new THREE.Vector3(-this.w / 2 + (x / this.xMax) * this.w, h, this.d / 2 - ((y - this.yMin) / (this.yMax - this.yMin)) * this.d); }
  layer(id) {
    if (!this.layers[id]) { const g = new THREE.Group(); this.layers[id] = g; this.group.add(g); }
    return this.layers[id];
  }
  clear(id) {
    const g = this.layers[id]; if (!g) return;
    while (g.children.length) {
      const c = g.children[0]; g.remove(c);
      c.traverse((o) => { o.geometry?.dispose(); if (o.material && !o.material.shared) o.material.dispose(); if (o.isCSS2DObject) o.element.remove(); });
    }
  }
  show(id, on) { this.layer(id).visible = on; }
  setRange(xMax, yMax, xLabel = this.xLabel, yLabel = this.yLabel) {
    Object.assign(this, { xMax, yMax, xLabel, yLabel });
    this.drawAxes();
  }

  drawAxes() {
    this.clear('axes');
    const g = this.layer('axes');
    const axis = basic('#cbd5e1');
    const O = this.toW(0, 0, 0.02);
    const X = this.toW(this.xMax * 1.06, 0, 0.02), Y = this.toW(0, this.yMax + (this.yMax - this.yMin) * 0.06, 0.02);
    g.add(rod(O, X, 0.05, axis), rod(this.toW(0, this.yMin, 0.02), Y, 0.05, axis));
    const cone = (p, dir) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 14), axis);
      c.position.copy(p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); g.add(c);
    };
    cone(X, new THREE.Vector3(1, 0, 0)); cone(Y, new THREE.Vector3(0, 0, -1));
    // floor + grid
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(this.w, this.d), basic('#0f2a24', 0.55));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.01, 0); g.add(floor);
    const grid = [], sx = niceStep(this.xMax, this.ticks), sy = niceStep(this.yMax, this.ticks);
    for (let v = sx; v <= this.xMax + 1e-9; v += sx) {
      grid.push(this.toW(v, this.yMin, 0.005), this.toW(v, this.yMax, 0.005));
      const l = label(fmt(v, 2), 'tick'); l.position.copy(this.toW(v, this.yMin, 0)).add(new THREE.Vector3(0, 0, 0.75)); g.add(l);
    }
    const sy0 = niceStep(this.yMax - this.yMin, this.ticks);
    for (let v = this.yMin < 0 ? -Math.floor(-this.yMin / sy0) * sy0 : sy; v <= this.yMax + 1e-9; v += (this.yMin < 0 ? sy0 : sy)) {
      if (Math.abs(v) < 1e-9) continue;
      grid.push(this.toW(0, v, 0.005), this.toW(this.xMax, v, 0.005));
      const l = label(fmt(v, 2), 'tick'); l.position.copy(this.toW(0, v, 0)).add(new THREE.Vector3(-0.8, 0, 0)); g.add(l);
    }
    const gl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(grid), new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.1 }));
    g.add(gl);
    const lx = label(this.xLabel, 'axis'); lx.position.copy(X).add(new THREE.Vector3(0.9, 0, 0.2)); g.add(lx);
    const ly = label(this.yLabel, 'axis'); ly.position.copy(Y).add(new THREE.Vector3(0, 0, -0.8)); g.add(ly);
  }

  // a polyline in data coordinates (clipped to the box), as a tube
  polyline(id, pts, { color = COL.ink, r = 0.07, h = 0.06, dashed = false, opacity = 1, keep = false } = {}) {
    if (!keep) this.clear(id);
    const g = this.layer(id);
    const P = pts.filter(([x, y]) => x >= -1e-9 && y >= this.yMin - 1e-9 && x <= this.xMax * 1.0001 && y <= this.yMax * 1.0001)
      .map(([x, y]) => this.toW(x, y, h));
    if (P.length < 2) return g;
    const pieces = dashed ? dashPieces(P, 0.42, 0.28) : [P];
    const material = basic(color, opacity);
    for (const pc of pieces) {
      if (pc.length < 2) continue;
      const path = new THREE.CurvePath();
      for (let i = 1; i < pc.length; i++) path.add(new THREE.LineCurve3(pc[i - 1], pc[i]));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(path, Math.min(400, (pc.length - 1) * 2), r, 8, false), material));
    }
    return g;
  }

  // budget line px*x + py*y = m, clipped to the box
  budget(id, px, py, m, opts = {}) {
    let a = [0, m / py], b = [m / px, 0];
    if (a[1] > this.yMax) a = [(m - py * this.yMax) / px, this.yMax];
    if (b[0] > this.xMax) b = [this.xMax, (m - px * this.xMax) / py];
    if (a[0] > b[0]) { this.clear(id); return this.layer(id); }
    const g = this.polyline(id, [a, b], { r: 0.08, ...opts });
    if (opts.text) {
      const l = label(opts.text, 'line', opts.color);
      const t = opts.at ?? 0.5;
      l.position.copy(this.toW(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, 0.6));
      g.add(l);
    }
    return g;
  }

  // a bundle: a flag pinned into the map, with a dashed drop line to the x-axis
  flag(id, x, y, { color = COL.ink, text = '', h = 1.7, drop = true, side = 1 } = {}) {
    this.clear(id);
    const g = this.layer(id);
    const base = this.toW(x, y, 0);
    const pin = new THREE.Group(); pin.position.copy(base); g.add(pin);
    const m = basic(color);
    pin.add(rod(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, h, 0), 0.045, basic('#e5e7eb')));
    const tri = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, h, 0), new THREE.Vector3(0, h - 0.6, 0), new THREE.Vector3(0.8 * side, h - 0.3, 0)]);
    pin.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, toneMapped: false })));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), m); dot.position.y = 0.06; pin.add(dot);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.22, 0.34, 32), basic(color, 0.6));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; pin.add(ring);
    if (text) { const l = label(text, 'flag', color); l.position.set(0.35 * side, h + 0.45, 0); pin.add(l); }
    if (drop && y > 0) this.polyline(id, [[x, 0], [x, y]], { color, r: 0.025, dashed: true, opacity: 0.55, keep: true, h: 0.03 });
    pin.userData.pin = true;
    return pin;
  }

  // an effect arrow along the x-axis, in row `row` under the diagram
  arrow(id, x0, x1, row, { color = COL.se, text = '' } = {}) {
    this.clear(id);
    const g = this.layer(id);
    const z = this.d / 2 + 1.5 + row * 1.05;
    const a = this.toW(x0, 0, 0.1), b = this.toW(x1, 0, 0.1);
    a.z = b.z = z;
    const m = basic(color);
    const len = Math.abs(b.x - a.x);
    if (len < 0.12) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), m); dot.position.copy(a); g.add(dot);
    } else {
      const dir = Math.sign(b.x - a.x), tip = Math.min(0.5, len * 0.45);
      const end = b.clone(); end.x -= dir * tip;
      g.add(rod(a, end, 0.07, m));
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.2, tip, 14), m);
      c.position.copy(end).add(new THREE.Vector3(dir * tip / 2, 0, 0));
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dir, 0, 0)); g.add(c);
    }
    if (text) {
      const l = label(text, 'arrow', color);
      l.position.set(Math.max(a.x, b.x) + 0.5, 0.1, z); l.center.set(0, 0.5); g.add(l);
    }
    return g;
  }
}

// ---------- economics ----------
// Cobb-Douglas u = x^a y^(1-a): demands, the Slutsky and the Hicksian decomposition
export function cd({ a, m, px, py, px2 }) {
  const dem = (pX, M) => [a * M / pX, (1 - a) * M / py];
  const u = (x, y) => x ** a * y ** (1 - a);
  const A = dem(px, m);
  const m2 = px2 * A[0] + py * A[1];
  const B = dem(px2, m2);
  const C = dem(px2, m);
  const uA = u(...A);
  const mh = uA / ((a / px2) ** a * ((1 - a) / py) ** (1 - a));
  const H = dem(px2, mh);
  return { a, m, px, py, px2, A, B, C, H, m2, mh, uA, uB: u(...B), uC: u(...C),
    SE: B[0] - A[0], IE: C[0] - B[0], TE: C[0] - A[0], hSE: H[0] - A[0], hIE: C[0] - H[0] };
}
// points of the indifference curve x^a y^(1-a) = u inside the box
export function icPoints(a, u, xMax, yMax, n = 140) {
  const x0 = Math.max((u / yMax ** (1 - a)) ** (1 / a), 1e-6);
  if (x0 >= xMax) return [];
  const out = [];
  for (let i = 0; i <= n; i++) {
    const x = x0 * (xMax / x0) ** (i / n);
    out.push([x, (u / x ** a) ** (1 / (1 - a))]);
  }
  return out;
}

// draws a full Slutsky (and optionally Hicksian) decomposition on a Diagram
export class Decomp {
  constructor(diagram, { xName = 'x' } = {}) { this.D = diagram; this.xName = xName; }
  draw(r, vis = {}) {
    const D = this.D, a = r.a, X = this.xName;
    const v = { newB: true, pivot: true, shift: true, hicks: false, ...vis };
    D.budget('b0', r.px, r.py, r.m, { color: COL.old, text: 'original', at: 0.18 });
    D.polyline('icA', icPoints(a, r.uA, D.xMax, D.yMax), { color: COL.ic, r: 0.05 });
    D.flag('fA', ...r.A, { color: COL.old, text: `A (${fmt(r.A[0])}, ${fmt(r.A[1])})` });
    const show = (ids, on) => ids.forEach((id) => D.show(id, on));
    if (v.newB) {
      D.budget('b1', r.px2, r.py, r.m, { color: COL.new, text: 'new price', at: 0.82 });
      D.polyline('icC', icPoints(a, r.uC, D.xMax, D.yMax), { color: COL.icNew, r: 0.04, opacity: 0.7 });
      D.flag('fC', ...r.C, { color: COL.new, text: `C (${fmt(r.C[0])}, ${fmt(r.C[1])})`, side: -1 });
    }
    show(['b1', 'icC', 'fC'], v.newB);
    if (v.pivot) {
      D.budget('bc', r.px2, r.py, r.m2, { color: COL.comp, dashed: true, text: `pivoted, m′ = ${fmt(r.m2)}`, at: 0.35 });
      D.polyline('icB', icPoints(a, r.uB, D.xMax, D.yMax), { color: COL.comp, r: 0.035, opacity: 0.45 });
      D.flag('fB', ...r.B, { color: COL.comp, text: `B (${fmt(r.B[0])}, ${fmt(r.B[1])})` });
      D.arrow('aSE', r.A[0], r.B[0], 0, { color: COL.se, text: `Δ${X}<sup>s</sup> = ${sgn(r.SE)}` });
    }
    show(['bc', 'icB', 'fB', 'aSE'], v.pivot);
    if (v.pivot && v.shift) D.arrow('aIE', r.B[0], r.C[0], 1, { color: COL.ie, text: `Δ${X}<sup>n</sup> = ${sgn(r.IE)}` });
    show(['aIE'], v.pivot && v.shift);
    if (v.newB) D.arrow('aTE', r.A[0], r.C[0], 2, { color: COL.te, text: `Δ${X} = ${sgn(r.TE)}` });
    show(['aTE'], v.newB);
    if (v.hicks) {
      D.budget('bh', r.px2, r.py, r.mh, { color: COL.hicks, dashed: true, text: `Hicks, m<sub>h</sub> = ${fmt(r.mh)}`, at: 0.62 });
      D.flag('fH', ...r.H, { color: COL.hicks, text: `H (${fmt(r.H[0])}, ${fmt(r.H[1])})`, side: -1, h: 2.5 });
      D.arrow('ahSE', r.A[0], r.H[0], 3, { color: COL.hicks, text: `Hicks SE = ${sgn(r.hSE)}` });
      D.arrow('ahIE', r.H[0], r.C[0], 4, { color: '#f9a8d4', text: `Hicks IE = ${sgn(r.hIE)}` });
    }
    show(['bh', 'fH', 'ahSE', 'ahIE'], v.hicks);
  }
}

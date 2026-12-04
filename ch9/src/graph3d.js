import * as THREE from 'three';
import { CSS2DObject } from '../vendor/CSS2DRenderer.js';

export const COLORS = {
  demand: 0x60a5fa,
  supply: 0xf472b6,
  world: 0x22d3ee,
  tariff: 0xfbbf24,
  autarky: 0xa78bfa,
  cs: 0x38bdf8,
  ps: 0xf472b6,
  gain: 0x34d399,
  A: 0xf472b6,
  B: 0xfb7185,
  C: 0x34d399,
  D: 0xf59e0b,
  axis: 0x94a3b8,
};

export function label(text, cls = '', slide = 0) {
  const el = document.createElement('div');
  el.className = `lbl s${slide} ${cls}`;
  el.innerHTML = text;
  const obj = new CSS2DObject(el);
  obj.center.set(0.5, 0.5);
  return obj;
}

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

// A 3D price/quantity diagram. The front face (z = +depth/2) carries the
// textbook 2D picture; curves are vertical "sheets" and prices horizontal
// "planes" running back through the depth, so the geometry reads as 3D.
export class EconGraph3D {
  constructor({ slide, qMax, pMax, width = 10, height = 7, depth = 4, qStep, pStep, qLabel = 'Quantity (millions)', pLabel = 'Price ($)' }) {
    this.slide = slide;
    this.qMax = qMax; this.pMax = pMax;
    this.W = width; this.H = height; this.Dp = depth;
    this.group = new THREE.Group();
    this.planes = {}; this.areas = {}; this.curves = {}; this.markers = {};
    this.zf = depth / 2;
    this._axes(qStep ?? niceStep(qMax), pStep ?? niceStep(pMax), qLabel, pLabel);
  }

  x(q) { return (q / this.qMax) * this.W; }
  y(p) { return (p / this.pMax) * this.H; }

  _axes(qStep, pStep, qLabel, pLabel) {
    const g = new THREE.Group();
    const { W, H, Dp } = this;
    // floor + back wall grids
    const gridMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.45 });
    const pts = [];
    for (let q = 0; q <= this.qMax + 1e-9; q += qStep) {
      const x = this.x(q);
      pts.push(x, 0, -Dp / 2, x, 0, Dp / 2, x, 0, -Dp / 2, x, H, -Dp / 2);
    }
    for (let p = 0; p <= this.pMax + 1e-9; p += pStep) {
      const y = this.y(p);
      pts.push(0, y, -Dp / 2, W, y, -Dp / 2);
    }
    for (let z = -Dp / 2; z <= Dp / 2 + 1e-9; z += Dp / 4) pts.push(0, 0, z, W, 0, z);
    const gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    g.add(new THREE.LineSegments(gg, gridMat));

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 0.6, Dp + 0.6),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, transparent: true, opacity: 0.55, roughness: 0.9 })
    );
    floor.rotation.x = -Math.PI / 2; floor.position.set(W / 2, -0.01, 0);
    g.add(floor);

    // axes on the front face
    const axMat = new THREE.MeshStandardMaterial({ color: COLORS.axis, emissive: 0x334155 });
    const ax1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, W + 0.5), axMat);
    ax1.rotation.z = Math.PI / 2; ax1.position.set((W + 0.5) / 2, 0, this.zf);
    const ax2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, H + 0.5), axMat);
    ax2.position.set(0, (H + 0.5) / 2, this.zf);
    const tip = new THREE.ConeGeometry(0.09, 0.25, 12);
    const t1 = new THREE.Mesh(tip, axMat); t1.rotation.z = -Math.PI / 2; t1.position.set(W + 0.6, 0, this.zf);
    const t2 = new THREE.Mesh(tip, axMat); t2.position.set(0, H + 0.6, this.zf);
    g.add(ax1, ax2, t1, t2);

    for (let q = qStep; q <= this.qMax + 1e-9; q += qStep) {
      const l = label(fmtTick(q), 'tick', this.slide); l.position.set(this.x(q), -0.35, this.zf); g.add(l);
    }
    for (let p = pStep; p <= this.pMax + 1e-9; p += pStep) {
      const l = label(fmtTick(p), 'tick', this.slide); l.position.set(-0.4, this.y(p), this.zf); g.add(l);
    }
    const ql = label(qLabel, 'axis', this.slide); ql.position.set(W / 2, -1.2, this.zf); g.add(ql);
    const pl = label(pLabel, 'axis', this.slide); pl.position.set(-0.4, H + 0.95, this.zf); g.add(pl);
    this.group.add(g);
  }

  // Curve drawn as a vertical translucent sheet through the depth + glowing front tube.
  curve(name, fn, pFrom, pTo, color, text) {
    if (this.curves[name]) this._dispose(this.curves[name]);
    const g = new THREE.Group();
    const N = 40, pts = [];
    for (let i = 0; i <= N; i++) {
      const p = pFrom + ((pTo - pFrom) * i) / N;
      const q = fn(p);
      if (q < 0 || q > this.qMax * 1.02 || p > this.pMax * 1.02) continue;
      pts.push(new THREE.Vector3(this.x(q), this.y(p), 0));
    }
    if (pts.length < 2) { this.curves[name] = g; this.group.add(g); return g; }
    const pos = [], idx = [];
    pts.forEach((v, i) => {
      pos.push(v.x, v.y, -this.Dp / 2, v.x, v.y, this.Dp / 2);
      if (i) { const k = 2 * i; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    sg.setIndex(idx); sg.computeVertexNormals();
    const sheet = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({
      color, emissive: color, emissiveIntensity: 0.25, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false,
    }));
    g.add(sheet);
    const front = pts.map((v) => new THREE.Vector3(v.x, v.y, this.zf));
    const back = pts.map((v) => new THREE.Vector3(v.x, v.y, -this.Dp / 2));
    const tube = (arr, r, op) => new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arr), 64, r, 8, false),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.7, transparent: op < 1, opacity: op })
    );
    g.add(tube(front, 0.05, 1), tube(back, 0.025, 0.5));
    if (text) {
      const end = front[front.length - 1];
      const l = label(text, 'curve', this.slide);
      l.element.style.color = hex(color);
      l.position.copy(end).add(new THREE.Vector3(0.35, 0.15, 0));
      g.add(l);
    }
    this.curves[name] = g; this.group.add(g);
    return g;
  }

  // Horizontal price plane spanning the diagram (optionally wider, e.g. to reach a globe).
  plane(name, color, text, { x0 = -0.2, x1 = null, opacity = 0.16 } = {}) {
    x1 = x1 ?? this.W + 0.4;
    const g = new THREE.Group();
    const w = x1 - x0;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, this.Dp + 0.4),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2; m.position.x = x0 + w / 2;
    g.add(m);
    const eg = new THREE.EdgesGeometry(new THREE.PlaneGeometry(w, this.Dp + 0.4));
    const e = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.7 }));
    e.rotation.x = -Math.PI / 2; e.position.x = x0 + w / 2;
    g.add(e);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, w), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 }));
    line.rotation.z = Math.PI / 2; line.position.set(x0 + w / 2, 0, this.zf);
    g.add(line);
    const l = label(text, 'plane', this.slide);
    l.element.style.color = hex(color); l.element.style.borderColor = hex(color) + '88';
    l.position.set(x1 + 0.2, 0, this.zf);
    l.center.set(0, 0.5);
    g.add(l);
    g.userData = { mesh: m, edge: e, line, label: l, text };
    this.group.add(g);
    this.planes[name] = g;
    return g;
  }

  setPlane(name, p) {
    const g = this.planes[name]; if (!g) return;
    g.position.y = this.y(p);
  }
  setPlaneText(name, html) { const g = this.planes[name]; if (g) g.userData.label.element.innerHTML = html; }

  // Extruded polygon on the front face of the diagram.
  area(name, poly, color, text, { depth = 0.5, z = null, opacity = 0.62 } = {}) {
    const old = this.areas[name];
    let g = old;
    if (!g) {
      g = new THREE.Group();
      g.userData.mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, transparent: true, opacity, roughness: 0.4, metalness: 0.1, depthWrite: false });
      g.userData.edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 });
      g.userData.baseOpacity = opacity;
      if (text) { g.userData.label = label(text, 'area', this.slide); g.userData.label.element.style.background = hex(color) + 'cc'; g.add(g.userData.label); }
      this.group.add(g); this.areas[name] = g;
    }
    for (const k of ['mesh', 'edge']) if (g.userData[k]) { g.remove(g.userData[k]); g.userData[k].geometry.dispose(); g.userData[k] = null; }
    if (!poly || poly.length < 3 || polyArea(poly) < 1e-6 * this.qMax * this.pMax) {
      g.visible = false; if (g.userData.label) g.userData.label.visible = false; return g;
    }
    g.visible = true; if (g.userData.label) g.userData.label.visible = true;
    const shape = new THREE.Shape(poly.map(([q, p]) => new THREE.Vector2(this.x(q), this.y(p))));
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    const mesh = new THREE.Mesh(geo, g.userData.mat);
    const zz = z ?? this.zf - depth;
    mesh.position.z = zz;
    mesh.renderOrder = 2;
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), g.userData.edgeMat);
    edge.position.z = zz;
    g.add(mesh, edge);
    g.userData.mesh = mesh; g.userData.edge = edge;
    if (g.userData.label) {
      const c = centroid(poly);
      g.userData.label.position.set(this.x(c[0]), this.y(c[1]), this.zf + 0.15);
    }
    return g;
  }

  setAreaText(name, html) { const g = this.areas[name]; if (g?.userData.label) g.userData.label.element.innerHTML = html; }

  emphasize(name) {
    for (const [k, g] of Object.entries(this.areas)) {
      const on = !name || k === name;
      g.userData.mat.opacity = on ? g.userData.baseOpacity + (name ? 0.25 : 0) : 0.12;
      g.userData.mat.emissiveIntensity = name && on ? 0.8 : 0.35;
      g.userData.edgeMat.opacity = on ? 0.95 : 0.2;
      if (g.userData.label) g.userData.label.element.style.opacity = on ? '' : '0.25';
    }
  }

  // Dot on the front face + dashed drop lines to both axes.
  marker(name, color, text) {
    const g = new THREE.Group();
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1 }));
    g.add(dot);
    const lm = new THREE.LineDashedMaterial({ color, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0.8 });
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(lg, lm);
    g.add(line);
    const l = text ? label(text, 'marker', this.slide) : null;
    if (l) { l.element.style.color = hex(color); g.add(l); }
    g.userData = { dot, line, label: l };
    this.group.add(g);
    this.markers[name] = g;
    return g;
  }

  setMarker(name, q, p, { text, drop = 'x' } = {}) {
    const g = this.markers[name]; if (!g) return;
    const X = this.x(q), Y = this.y(p), z = this.zf + 0.02;
    g.visible = q >= -1e-9;
    g.userData.dot.position.set(X, Y, z);
    const arr = g.userData.line.geometry.attributes.position.array;
    if (drop === 'x') arr.set([X, Y, z, X, 0, z]); else arr.set([X, Y, z, 0, Y, z]);
    g.userData.line.geometry.attributes.position.needsUpdate = true;
    g.userData.line.computeLineDistances();
    g.userData.line.geometry.computeBoundingSphere();
    if (g.userData.label) {
      if (text != null) g.userData.label.element.innerHTML = text;
      if (drop === 'x') g.userData.label.position.set(X, -0.72 - (g.userData.offset ?? 0), z);
      else g.userData.label.position.set(-0.95, Y, z);
    }
  }

  // Dimension bracket (e.g. "Imports") between two quantities at price p.
  bracket(name, color) {
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 });
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1), mat);
    bar.rotation.z = Math.PI / 2;
    const capGeo = new THREE.ConeGeometry(0.1, 0.22, 12);
    const c1 = new THREE.Mesh(capGeo, mat), c2 = new THREE.Mesh(capGeo, mat);
    c1.rotation.z = Math.PI / 2; c2.rotation.z = -Math.PI / 2;
    const l = label('', 'bracket', this.slide); l.element.style.borderColor = hex(color); l.element.style.color = hex(color);
    g.add(bar, c1, c2, l);
    g.userData = { bar, c1, c2, label: l };
    this.group.add(g);
    this.markers[name] = g;
    return g;
  }

  setBracket(name, q0, q1, p, text, dy = 0.45) {
    const g = this.markers[name]; if (!g) return;
    const x0 = this.x(Math.min(q0, q1)), x1 = this.x(Math.max(q0, q1));
    const w = x1 - x0;
    g.visible = w > 0.25;
    if (!g.visible) { g.userData.label.visible = false; return; }
    g.userData.label.visible = true;
    const y = this.y(p) + dy, z = this.zf + 0.3;
    g.userData.bar.scale.y = Math.max(0.01, w - 0.4);
    g.userData.bar.position.set(x0 + w / 2, y, z);
    g.userData.c1.position.set(x0 + 0.11, y, z);
    g.userData.c2.position.set(x1 - 0.11, y, z);
    g.userData.label.position.set(x0 + w / 2, y + 0.32, z);
    g.userData.label.element.innerHTML = text;
  }

  dispose() { this._dispose(this.group); }
  _dispose(obj) {
    obj.parent?.remove(obj);
    obj.traverse((o) => {
      o.geometry?.dispose?.();
      if (o.material) [].concat(o.material).forEach((m) => m.dispose());
      if (o.isCSS2DObject) o.element.remove();
    });
  }
}

export function niceStep(max) {
  const raw = max / 6;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const n = raw / pow;
  return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * pow;
}
function fmtTick(v) { return Number.isInteger(v) ? v.toLocaleString() : (+v.toFixed(2)).toString(); }
function polyArea(p) { let s = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s / 2); }
function centroid(p) {
  let a = 0, cx = 0, cy = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length];
    const f = x1 * y2 - x2 * y1; a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f;
  }
  if (Math.abs(a) < 1e-12) return p[0];
  return [cx / (3 * a), cy / (3 * a)];
}

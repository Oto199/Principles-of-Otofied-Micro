// Ch. 14 helpers: surplus colours, filled areas raised as slabs on a Diagram, and welfare maths.
import * as THREE from 'three';
import { label, fmt } from '../shared/map.js';

export const C14 = {
  cs: '#34d399', ps: '#60a5fa', R: '#fbbf24', T: '#f472b6', tax: '#fbbf24', dwl: '#fb7185', rent: '#a78bfa',
  cv: '#34d399', ev: '#60a5fa', dcs: '#fbbf24', paid: '#93c5fd', demand: '#e2e8f0', supply: '#93c5fd', ghost: '#64748b',
};

// a region of the diagram (polygon in data coordinates) as a translucent slab of height h
export function slab(D, id, pts, { color, h = 0.3, y0 = 0.03, opacity = 0.62, text = '', keep = false, lh = 0.7 } = {}) {
  if (!keep) D.clear(id);
  const g = D.layer(id);
  const P = [];
  for (const [x, y] of pts) {
    const w = D.toW(Math.max(0, Math.min(D.xMax, x)), Math.max(D.yMin, Math.min(D.yMax, y)), 0);
    if (!P.length || w.distanceTo(P[P.length - 1]) > 1e-4) P.push(w);
  }
  while (P.length > 2 && P[0].distanceTo(P[P.length - 1]) < 1e-4) P.pop();
  if (P.length < 3) return g;
  let A = 0, cx = 0, cz = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], c = a.x * b.z - b.x * a.z;
    A += c; cx += (a.x + b.x) * c; cz += (a.z + b.z) * c;
  }
  if (Math.abs(A) < 1e-3) return g;
  const shape = new THREE.Shape(P.map((p) => new THREE.Vector2(p.x, -p.z)));
  const geo = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 1 });
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, roughness: 0.55, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; m.position.y = y0; g.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.95 }));
  e.rotation.x = -Math.PI / 2; e.position.y = y0; g.add(e);
  if (text) {
    const l = label(text, 'area', color);
    l.position.set(cx / (3 * A), y0 + h + lh, cz / (3 * A)); g.add(l);
  }
  return g;
}

// integral of f over [a, b] (Simpson)
export function integ(f, a, b, n = 400) {
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
  return (s * h) / 3;
}

// the area between the demand curve q(p) and the price axis for prices between lo and hi
export function bandPts(q, lo, hi, n = 60) {
  const pts = [[0, lo]];
  for (let i = 0; i <= n; i++) { const p = lo + (hi - lo) * i / n; pts.push([Math.max(0, q(p)), p]); }
  pts.push([0, hi]);
  return pts;
}
// R (rectangle) and T (triangle-like) parts of the change in CS when the price moves between lo and hi
export function rtPts(q, lo, hi, n = 60) {
  const qlo = Math.max(0, q(hi)), qhi = Math.max(0, q(lo));
  const R = [[0, lo], [qlo, lo], [qlo, hi], [0, hi]];
  const T = [[qlo, lo], [qhi, lo]];
  for (let i = 0; i <= n; i++) { const p = lo + (hi - lo) * i / n; T.push([Math.max(0, q(p)), p]); }
  return { R, T, Rv: qlo * (hi - lo), Tv: integ(q, lo, hi) - qlo * (hi - lo) };
}
export const money = (v, d = 2) => `$${fmt(v, d)}`;
// the same camera shot pulled back for phones (deck.js uses view.phone below 700 px)
export const phoneView = (v, k = 2.3) => ({ ...v, phone: { pos: v.pos.map((p, i) => v.target[i] + (p - v.target[i]) * k), target: v.target } });

// One problem per step: the statement, then every part (a, b, c…) with its working and answer.
// The open part drives the 3D scene through onPart(i). Space (or "Next part") moves to the next part.
export function partsUI(P, onPart) {
  let i = 0, all = false, root = null;
  const n = P.parts.length;
  const html = `
    <p class="head">${P.text}</p>
    <ol class="pp">${P.parts.map((p, k) => `
      <li data-pi="${k}"><button class="pp-q"><b>(${p.l})</b><span>${p.q}</span></button>
        <div class="pp-w"><ol>${p.w.map((x) => `<li>${x}</li>`).join('')}</ol><p class="pp-a">${p.a}</p></div></li>`).join('')}</ol>
    <div class="btns"><button class="btn" data-pp-next><span></span><kbd>Space</kbd></button><button class="btn ghost" data-pp-all></button></div>`;
  function paint(scroll) {
    if (!root) return;
    root.querySelectorAll('[data-pi]').forEach((li, k) => {
      li.classList.toggle('on', k === i); li.classList.toggle('done', k < i); li.classList.toggle('open', all || k === i);
    });
    root.querySelector('[data-pp-next] span').textContent = i < n - 1 ? `Next: part (${P.parts[i + 1].l})` : 'Back to part (a)';
    root.querySelector('[data-pp-all]').textContent = all ? 'Show one part at a time' : 'Show all parts';
    if (scroll) root.querySelector(`[data-pi="${i}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  const go = (k, scroll = true) => { i = k; onPart(i); paint(scroll); };
  return {
    html,
    get i() { return i; },
    go,
    next() { go((i + 1) % n); },
    mount(el) {
      root = el;
      el.querySelectorAll('[data-pi] .pp-q').forEach((b, k) => (b.onclick = () => go(k)));
      el.querySelector('[data-pp-next]').onclick = () => go((i + 1) % n);
      el.querySelector('[data-pp-all]').onclick = () => { all = !all; paint(false); };
      paint(false);
    },
    leave() { root = null; },
  };
}

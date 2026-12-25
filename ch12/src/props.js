// Small procedural models that stand on a hologram pedestal (concept questions) or inside a theory scene.
import * as THREE from 'three';
import { C, V, beam, box, glass, glow, label, pawn, platform, rod, solid } from './kit.js';

const G = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
const at = (m, x, y, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
const cyl = (r1, r2, h, c, o) => new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 36), solid(c, o));
const ball = (r, c, o) => new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), solid(c, o));
const tag = (t, c, x, y, z = 0) => { const l = label(t, 'val', c); l.position.set(x, y, z); return l; };

export function prismMesh(s = 2.4, d = 2.2) {
  const sh = new THREE.Shape([new THREE.Vector2(0, s), new THREE.Vector2(-s * 0.95, -s * 0.72), new THREE.Vector2(s * 0.95, -s * 0.72)]);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 3 }); geo.translate(0, 0, -d / 2);
  const m = new THREE.Mesh(geo, glass('#a5c8ff', 0.2, { roughness: 0.03, iridescence: 1, iridescenceIOR: 1.6, envMapIntensity: 2.2, emissiveIntensity: 0.05 }));
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 40), new THREE.LineBasicMaterial({ color: '#dbeafe', transparent: true, opacity: 0.75 }))); return m;
}
export function pill(s = 1) {
  const g = new THREE.Group(), r = 0.62, h = 0.85;
  for (const [k, c] of [[1, '#f8fafc'], [-1, '#60a5fa']]) { const m = solid(c, { roughness: 0.12, emissiveIntensity: 0.12 }); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40, 1), m), 0, k * h / 2), at(new THREE.Mesh(new THREE.SphereGeometry(r, 40, 24), m), 0, k * h)); }
  g.scale.setScalar(s); return g;
}
export function ticket(c = '#f8fafc', text = '') {
  const sh = new THREE.Shape(); const w = 1.6, h = 0.85, r = 0.22;
  sh.moveTo(-w, -h); sh.lineTo(w, -h); sh.lineTo(w, -r); sh.absarc(w, 0, r, -Math.PI / 2, Math.PI / 2, true); sh.lineTo(w, h); sh.lineTo(-w, h); sh.lineTo(-w, r); sh.absarc(-w, 0, r, Math.PI / 2, -Math.PI / 2, true); sh.lineTo(-w, -h);
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 }), solid(c, { emissiveIntensity: 0.25 }));
  const g = G(m); for (let i = 0; i < 6; i++) g.add(at(box(0.05, 0.13, 0.04, '#0b1228'), 0.75, -0.65 + i * 0.26, 0.17)); if (text) g.add(tag(text, '#fff', -0.35, 0, 0.4)); return g;
}
export const crate = (s = 1, c = '#b98a4e') => { const g = G(box(1, 1, 1, c, { roughness: 0.7, metalness: 0, emissiveIntensity: 0.12 })); for (const y of [-0.42, 0, 0.42]) g.add(at(box(1.04, 0.1, 1.04, '#8a6434', { roughness: 0.7, metalness: 0 }), 0, y)); g.scale.setScalar(s); return g; };
export function tooth(s = 1) {
  const m = solid('#f8fafc', { roughness: 0.15, emissiveIntensity: 0.1 }), g = new THREE.Group(), b = (r, x, y, z, sy) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), m); q.position.set(x, y, z); q.scale.y = sy; g.add(q); };
  b(0.85, 0, 0.55, 0, 0.85); b(0.5, -0.42, 0.95, 0, 0.8); b(0.5, 0.42, 0.95, 0, 0.8); b(0.38, -0.42, -0.35, 0, 2.1); b(0.38, 0.42, -0.35, 0, 2.1); g.scale.setScalar(s); return g;
}
export function plane(s = 1) {
  const w = '#e8eef9', b = '#38bdf8', body = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 3.2, 12, 28), solid(w, { roughness: 0.2, emissiveIntensity: 0.1 })); body.rotation.z = Math.PI / 2;
  const wing = (z) => { const m = box(0.95, 0.07, 2.3, w); m.position.set(-0.1 - 0.35, -0.08, z * 1.35); m.rotation.y = z * 0.42; return m; };
  const g = G(body, wing(1), wing(-1), at(box(0.7, 0.95, 0.08, b), -1.85, 0.62, 0, 0, 0, 0.35), at(box(0.5, 0.06, 1.5, w), -1.85, 0.12));
  for (const z of [1, -1]) g.add(at(cyl(0.17, 0.17, 0.6, b), -0.1, -0.32, z * 1.05, 0, 0, Math.PI / 2));
  for (let i = 0; i < 9; i++) for (const z of [1, -1]) g.add(at(ball(0.06, '#7dd3fc', { emissiveIntensity: 1 }), 1.35 - i * 0.32, 0.12, z * 0.41)); g.scale.setScalar(s); return g;
}
export function city(x = 0) { const g = new THREE.Group(); [[0, 2.4], [0.75, 1.6], [-0.75, 1.9], [0.35, 1.1, 0.75], [-0.4, 1.4, 0.75]].forEach(([a, h, z = 0]) => { const b = box(0.62, h, 0.62, '#4f6db0', { emissiveIntensity: 0.12 }); at(b, a, h / 2, z); g.add(b); for (let y = 0.25; y < h - 0.15; y += 0.32) for (const k of [-0.15, 0.15]) g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.02), glow('#fde68a')), a + k, y, z + 0.32)); }); g.position.x = x; return g; }
export const laptop = () => { const s = G(at(box(3, 1.95, 0.1, '#1e293b'), 0, 0.98, 0), at(new THREE.Mesh(new THREE.PlaneGeometry(2.75, 1.7), glow('#1d4ed8')), 0, 0.98, 0.06)); for (let i = 0; i < 5; i++) s.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.25 + i * 0.22), glow('#67e8f9')), -0.9 + i * 0.45, 0.3 + (0.25 + i * 0.22) / 2, 0.08)); at(s, 0, 0.1, -0.95, -0.22); return G(box(3, 0.12, 2, '#94a3b8'), at(box(2.6, 0.03, 1, '#334155'), 0, 0.08, -0.25), s); };
export const cap = () => { const g = G(at(cyl(0.78, 0.9, 0.7, '#312e81'), 0, 0, 0), at(box(2.7, 0.12, 2.7, '#4338ca'), 0, 0.42, 0, 0, Math.PI / 4), at(ball(0.11, C.profit), 0, 0.52)); const r = rod(C.profit, 0.035).between(V(0, 0.52, 0), V(1.55, 0.5, 0.4)); g.add(r, rod(C.profit, 0.035).between(V(1.55, 0.5, 0.4), V(1.6, -0.5, 0.45)), at(cyl(0.05, 0.14, 0.45, C.profit), 1.6, -0.7, 0.45)); return g; };
export function flask() { const p = [[0, 0], [1.15, 0], [1.2, 0.12], [0.38, 1.7], [0.34, 2.6], [0.46, 2.68]].map(([x, y]) => new THREE.Vector2(x, y)), q = [[0, 0.06], [1.08, 0.06], [0.72, 0.92], [0, 0.92]].map(([x, y]) => new THREE.Vector2(x, y)); const g = G(new THREE.Mesh(new THREE.LatheGeometry(p, 48), glass('#bae6fd', 0.25, { envMapIntensity: 2 })), new THREE.Mesh(new THREE.LatheGeometry(q, 48), solid(C.lo, { emissiveIntensity: 0.7 }))); const bs = Array.from({ length: 7 }, (_, i) => { const b = ball(0.07 + (i % 3) * 0.03, '#99f6e4', { emissiveIntensity: 1 }); g.add(b); return b; }); g.tick = (t) => bs.forEach((b, i) => { const u = (t * 0.35 + i / 7) % 1; b.position.set(Math.sin(i * 2.4 + t) * 0.35 * (1 - u * 0.6), 0.3 + u * 2.1, Math.cos(i * 1.7) * 0.25); }); return g; }
export function capsule(c = '#a16207') { return G(cyl(0.3, 0.2, 0.34, c, { metalness: 0.7, roughness: 0.25, emissiveIntensity: 0.3 }), at(cyl(0.34, 0.34, 0.04, '#fde68a', { metalness: 0.7 }), 0, 0.18)); }
export function coffee() { const d = '#1f2a44'; const g = G(at(box(1.7, 0.25, 2, d), 0, 0.12, 0.2), at(box(1.7, 2.3, 0.9, '#dc2626', { roughness: 0.2 }), 0, 1.3, -0.4), at(box(1.7, 0.75, 1.7, '#dc2626', { roughness: 0.2 }), 0, 2.2, 0.1), at(cyl(0.13, 0.1, 0.3, '#cbd5e1', { metalness: 0.9 }), 0, 1.7, 0.55), at(cyl(0.34, 0.26, 0.5, '#f8fafc'), 0, 0.5, 0.55), at(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.05, 10, 24), solid('#f8fafc')), 0.4, 0.5, 0.55)); const j = at(cyl(0.04, 0.04, 0.85, '#7c2d12', { emissiveIntensity: 0.6 }), 0, 1.15, 0.55); g.add(j); const cs = [0, 1, 2, 3, 4].map((i) => { const c = capsule(['#a16207', '#7c3aed', '#0e7490', '#be185d', '#15803d'][i]); g.add(at(c, 1.55 + (i % 2) * 0.72, 0.2 + Math.floor(i / 2) * 0.42, 0.5 - (i % 2) * 0.2)); return c; }); g.tick = (t) => { j.scale.x = j.scale.z = 0.8 + Math.sin(t * 9) * 0.2; cs[4].position.y = 1.35 + Math.sin(t * 2) * 0.12; }; return g; }
export function coupon() { const g = G(at(box(3.2, 1.8, 0.06, '#fef3c7', { roughness: 0.8, metalness: 0 }), 0, 0)); for (let i = 0; i < 11; i++) { g.add(at(box(0.16, 0.04, 0.08, '#dc2626'), -1.45 + i * 0.29, 0.78), at(box(0.16, 0.04, 0.08, '#dc2626'), -1.45 + i * 0.29, -0.78)); } const l = label('% OFF', 'big', '#dc2626'); l.position.set(0, 0, 0.2); g.add(l); const h = '#ef4444', s = G(at(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 28), solid(h)), -0.5, 0.28), at(new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.07, 10, 28), solid(h)), -0.5, -0.28)); const a = at(box(1.3, 0.1, 0.05, '#cbd5e1', { metalness: 0.9 }), 0.35, 0, 0, 0, 0, -0.25), b = at(box(1.3, 0.1, 0.05, '#cbd5e1', { metalness: 0.9 }), 0.35, 0, 0.05, 0, 0, 0.25); s.add(a, b); g.add(s); g.tick = (t) => { const o = 0.2 + Math.abs(Math.sin(t * 3)) * 0.2; a.rotation.z = -o; b.rotation.z = o; s.position.set(-2.4 + ((t * 0.5) % 4), 0.78, 0.25); }; return g; }
export function crowd() { const g = new THREE.Group(); [C.hi, C.lo, C.hi, C.lo, C.lo].forEach((c, i) => g.add(at(pawn(c, 1.35), (i - 2) * 1.15, 0, Math.abs(i - 2) * -0.4))); return g; }
export function balance() { const g = G(at(cyl(0.9, 1.1, 0.2, '#334155'), 0, 0.1), at(cyl(0.08, 0.08, 3, '#cbd5e1', { metalness: 0.9 }), 0, 1.6)), arm = G(box(4.2, 0.1, 0.1, '#cbd5e1', { metalness: 0.9 })); arm.position.y = 3.05; g.add(arm); const pans = [-1, 1].map((k) => { const p = G(at(cyl(0.8, 0.6, 0.12, k < 0 ? C.gain : C.loss), 0, -1.3), rod('#cbd5e1', 0.02).between(V(0, 0, 0), V(-0.7, -1.25, 0)), rod('#cbd5e1', 0.02).between(V(0, 0, 0), V(0.7, -1.25, 0))); const l = label(k < 0 ? 'new sales' : 'units moved', 'name'); l.position.y = -1.85; p.add(l); g.add(p); return [k, p]; }); g.tick = (t) => { const a = Math.sin(t * 0.8) * 0.22; arm.rotation.z = a; pans.forEach(([k, p]) => p.position.set(Math.cos(a) * 2.05 * k, 3.05 + Math.sin(a) * 2.05 * k, 0)); }; g.tick(0); return g; }
export function printer(s = 1) { const slot = at(box(1.7, 0.06, 0.2, '#0b1228'), 0, 0.75, 0.78), g = G(at(box(2.6, 1.1, 1.6, '#e2e8f0', { roughness: 0.3, emissiveIntensity: 0.06 }), 0, 0.55), at(box(2.2, 0.16, 1.2, '#94a3b8'), 0, 1.17), slot, at(box(0.7, 0.06, 0.4, '#38bdf8', { emissiveIntensity: 0.8 }), 0.75, 1.27, 0.3)); g.scale.setScalar(s); return g; }
export function cartridge(c = '#22d3ee') { return G(box(0.8, 0.34, 0.75, '#1f2937'), at(box(0.82, 0.12, 0.77, c, { emissiveIntensity: 0.6 }), 0, 0.05)); }

// hologram pedestal
export function pedestal(model, color = C.cs) {
  const g = new THREE.Group(), p = platform(3.4, color); g.add(p);
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(4, 2.2, 5.2, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform vec3 c; varying vec2 u; void main(){ gl_FragColor=vec4(c*pow(clamp(1.-u.y,0.,1.),2.2)*.28,1.);\n#include <colorspace_fragment>\n}' }));
  cone.position.y = 2.6; g.add(cone); const spin = new THREE.Group(); spin.add(model); g.add(spin); g.spin = spin; g.model = model; return g;
}
export { beam };

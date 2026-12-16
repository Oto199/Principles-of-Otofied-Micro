import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { Diagram, COL, label, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { pct, pv, fv, role } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// PS 9, Problem 1 (Nickleby): incomes E = (2000, 1100), U = C1^0.6 C2^0.4, r = 10%.
// The budget fence runs through E with slope −(1 + r): the interest rate swings it AROUND E.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const X = 4000;
  const D = new Diagram({ xMax: X, yMax: X, xLabel: 'c₁ (this year)', yLabel: 'c₂ (next year)' });
  group.add(D.group);
  const H = 9, E = [2000, 1100], a = 0.6;
  const mtn = makeMountain(THREE, { size: 20, H, a, contourStep: 0.1, snow: false });
  mtn.mesh.position.y = 0.01; group.add(mtn.mesh);
  const S = { r: 0.1, lift: 1 };
  const hAt = (x, y) => (Math.max(0, x) / X) ** a * (Math.max(0, y) / X) ** (1 - a) * H * S.lift;
  const onHill = (x, y, up = 0.08) => D.toW(x, y, hAt(x, y) + up);

  // a stack of coins at E: the income stream you own
  const coins = new THREE.Group(); group.add(coins);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.35, metalness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24), coinMat);
    c.position.set((i % 2) * 0.05, 0.08 + i * 0.16, 0); coins.add(c);
  }
  const cl = label('E = (2000, 1100): your incomes', 'flag', C9.omega); cl.position.set(2.6, 0.9, 0.6); coins.add(cl);

  const fenceMat = new THREE.MeshBasicMaterial({ color: COL.new, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
  const fence = new THREE.Mesh(new THREE.BufferGeometry(), fenceMat); group.add(fence);
  const trailMat = new THREE.MeshBasicMaterial({ color: COL.new, toneMapped: false });
  const lendMat = new THREE.MeshBasicMaterial({ color: C9.sell, toneMapped: false });
  const borMat = new THREE.MeshBasicMaterial({ color: C9.buy, toneMapped: false });
  const dyn = new THREE.Group(); group.add(dyn);
  const peak = new THREE.Group(); group.add(peak);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1; peak.add(pole);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1.35, 0), new THREE.Vector3(0.9, 1.68, 0)]);
  peak.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })));
  const peakL = label('', 'flag', COL.new); peakL.position.set(0.3, 2.5, 0); peak.add(peakL);

  const tube = (pts, mat, r = 0.09) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 8, false), mat);
  const along = (p, q, n = 40) => Array.from({ length: n + 1 }, (_, i) => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]);
  const calc = () => { const P = pv(...E, S.r), F = fv(...E, S.r); return { P, F, c: [a * P, (1 - a) * F] }; };

  function place() {
    mtn.material.uniforms.uLift.value = S.lift;
    const { F, c } = calc(), k = 1 + S.r;
    let A0 = [0, F], B0 = [F / k, 0];
    if (A0[1] > X) A0 = [(F - X) / k, X];
    D.budget('b', k, 1, F, { color: COL.new });
    while (dyn.children.length) { const o = dyn.children.pop(); o.geometry.dispose(); }
    dyn.add(tube(along(A0, B0, 80).map(([u, v]) => onHill(u, v)), trailMat));
    const P0 = D.toW(...A0), P1 = D.toW(...B0), top = 0.3 + 5.5 * S.lift;
    fence.geometry.dispose();
    fence.geometry = new THREE.BufferGeometry().setFromPoints([P0, P1, P1.clone().setY(top), P0, P1.clone().setY(top), P0.clone().setY(top)]);
    const s = E[0] - c[0];
    const mat = s > 0 ? lendMat : borMat;
    if (Math.abs(s) > 5) {
      dyn.add(tube(along(E, [c[0], E[1]]).map(([u, v]) => onHill(u, v, 0.18)), mat, 0.12));
      dyn.add(tube(along([c[0], E[1]], c).map(([u, v]) => onHill(u, v, 0.18)), mat, 0.12));
    }
    coins.position.copy(onHill(...E, 0));
    peak.position.copy(onHill(...c, 0.05));
    peakL.element.innerHTML = `A (${fmt(c[0], 0)}, ${fmt(c[1], 0)})`;
    sync();
  }

  let root = null;
  function sync() {
    if (!root) return;
    const { P, F, c } = calc(), s = E[0] - c[0];
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s1-rv', pct(S.r)); set('#s1-pv', `2000 + 1100/${fmt(1 + S.r, 2)} = <b>${fmt(P, 2)}</b>`);
    set('#s1-fv', `${fmt(1 + S.r, 2)}·2000 + 1100 = <b>${fmt(F, 2)}</b>`);
    set('#s1-c', `(${fmt(c[0], 2)}, ${fmt(c[1], 2)})`);
    const rl = role(s), k = root.querySelector('#s1-kind');
    k.className = 'badge ' + rl.cls; k.textContent = rl.text;
    root.querySelector('#s1-r').value = S.r;
    root.querySelector('#s1-flat').textContent = S.lift > 0.5 ? 'Flatten into a map' : 'Raise the mountain';
  }
  function swing() { gsap.killTweensOf(S, 'r'); gsap.to(S, { r: S.r < 0.15 ? 0.2 : 0.1, duration: 1.5, ease: 'power2.inOut', onUpdate: place }); }
  function flat() { gsap.to(S, { lift: S.lift > 0.5 ? 0 : 1, duration: 1.4, ease: 'power2.inOut', onUpdate: place }); }
  place();

  return {
    group, title: 'Two years on one mountain', kicker: 'Consumption over time',
    view: { pos: [16, 25, 34], target: [0, 2.5, 0] },
    html: `${solButtons(1)}
      <p>The two goods are now <b>consumption this year c₁</b> and <b>next year c₂</b>. Your endowment is your
      <span class="c-omega">income stream E = (m₁, m₂)</span>. At interest rate r you can move money between the years:
      saving $1 now gives $(1 + r) next year.</p>
      <p>The <span class="c-new">budget line</span> runs through E with slope <b>−(1 + r)</b>. A higher r swings it <b>around E</b>, steeper.</p>
      <label class="slider"><span>Interest rate r = <b id="s1-rv"></b></span>
        <input id="s1-r" type="range" min="0" max="0.5" step="0.005"></label>
      <table class="calc">
        <tr><td>Present value  m₁ + m₂/(1 + r)</td><td id="s1-pv"></td></tr>
        <tr><td>Future value  (1 + r)m₁ + m₂</td><td id="s1-fv"></td></tr>
        <tr><td>Best plan A (c₁ = 0.6·PV, c₂ = 0.4·FV)</td><td id="s1-c"></td></tr>
      </table>
      <div class="kind"><span id="s1-kind" class="badge"></span></div>
      <button class="btn" id="s1-go">10% ↔ 20% <kbd>Space</kbd></button>
      <button class="btn" id="s1-flat" style="background:rgba(255,255,255,.08);color:var(--ink)"></button>
      <div class="rule"><b>Two ways to write the same budget:</b><br>
      present value &nbsp;c₁ + c₂/(1 + r) = m₁ + m₂/(1 + r) &nbsp;(price of c₂ is 1/(1 + r))<br>
      future value &nbsp;(1 + r)c₁ + c₂ = (1 + r)m₁ + m₂ &nbsp;(price of c₁ is 1 + r)</div>
      <div class="note"><b>PS 9, Problem 1 (Nickleby):</b> $2,000 now, $1,100 next year, r = 10%, U = C₁<sup>0.6</sup>C₂<sup>0.4</sup>.
      PV = <b>3,000</b>, FV = <b>3,300</b>, A = <b>(1,800, 1,320)</b>: he saves <b>$200</b>. Left of E = lender, right of E = borrower.</div>
      <div class="qa"><details><summary>Review Q2: as r rises, does the budget line get steeper or flatter?</summary>
        <p><b>Steeper</b>: its slope is −(1 + r). Each dollar of c₁ now costs more c₂ given up.</p></details></div>`,
    mount(el) {
      root = el;
      el.querySelector('#s1-r').oninput = (e) => { gsap.killTweensOf(S, 'r'); S.r = +e.target.value; place(); };
      el.querySelector('#s1-go').onclick = swing;
      el.querySelector('#s1-flat').onclick = flat;
      sync();
    },
    leave() { root = null; },
    space: swing, spaceLabel: 'Swing r',
  };
}

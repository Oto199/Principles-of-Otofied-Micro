import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { Diagram, COL, label, fmt } from '../../shared/map.js';
import { C9, sideOf } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Lecture 7 consumer with an endowment: U = x1·x2, ω = (80, 20), p2 = 1. The budget fence
// always runs through the backpack ω, so a price change swings it AROUND ω.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'x₁', yLabel: 'x₂' });
  group.add(D.group);
  const H = 9, W = [80, 20];
  const mtn = makeMountain(THREE, { size: 20, H, a: 0.5, contourStep: 0.1, snow: false });
  mtn.mesh.position.y = 0.01; group.add(mtn.mesh);
  const S = { p: 1, lift: 1 };
  const hAt = (x, y) => Math.sqrt(Math.max(0, x * y)) / 100 * H * S.lift;
  const onHill = (x, y, up = 0.08) => D.toW(x, y, hAt(x, y) + up);

  // the backpack at ω
  const pack = new THREE.Group(); group.add(pack);
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.6), new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.6 }));
  bag.position.y = 0.55; pack.add(bag);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.6, 16, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ color: 0x155e75, roughness: 0.6 }));
  lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; lid.position.y = 1.1; pack.add(lid);
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.12), new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.5 }));
  pocket.position.set(0, 0.45, 0.33); pack.add(pocket);
  const pl = label('ω = (80, 20): what you own', 'flag', C9.omega); pl.position.set(0, 2.1, 0); pack.add(pl);

  // fence + trail + summit-of-the-trail flag
  const fenceMat = new THREE.MeshBasicMaterial({ color: COL.new, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false });
  const fence = new THREE.Mesh(new THREE.BufferGeometry(), fenceMat); group.add(fence);
  const trailMat = new THREE.MeshBasicMaterial({ color: COL.new, toneMapped: false });
  const sellMat = new THREE.MeshBasicMaterial({ color: C9.sell, toneMapped: false });
  const buyMat = new THREE.MeshBasicMaterial({ color: C9.buy, toneMapped: false });
  const dyn = new THREE.Group(); group.add(dyn);
  const peak = new THREE.Group(); group.add(peak);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1; peak.add(pole);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1.35, 0), new THREE.Vector3(0.9, 1.68, 0)]);
  peak.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide })));
  const peakL = label('', 'flag', COL.new); peakL.position.set(0.3, 2.5, 0); peak.add(peakL);
  const sellL = label('', 'line', C9.sell), buyL = label('', 'line', C9.buy);
  group.add(sellL, buyL);

  const tube = (pts, mat, r = 0.09) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 8, false), mat);
  const along = (a, b, n = 40) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);

  const calc = () => {
    const m = S.p * W[0] + W[1];
    return { m, x: [m / (2 * S.p), m / 2] };
  };
  function place() {
    mtn.material.uniforms.uLift.value = S.lift;
    const { m, x } = calc();
    // budget endpoints clipped to the 100 × 100 square
    let a = [0, m], b = [m / S.p, 0];
    if (a[1] > 100) a = [(m - 100) / S.p, 100];
    if (b[0] > 100) b = [100, m - 100 * S.p];
    D.budget('b', S.p, 1, m, { color: COL.new });
    while (dyn.children.length) { const c = dyn.children.pop(); c.geometry.dispose(); }
    dyn.add(tube(along(a, b, 80).map(([u, v]) => onHill(u, v)), trailMat));
    // fence quad
    const A0 = D.toW(...a), B0 = D.toW(...b), top = 0.3 + 5.5 * S.lift;
    fence.geometry.dispose();
    fence.geometry = new THREE.BufferGeometry().setFromPoints([A0, B0, B0.clone().setY(top), A0, B0.clone().setY(top), A0.clone().setY(top)]);
    // net trades on the hill: sell good 1 (ω1 → x1), buy good 2 (ω2 → x2)
    const d1 = x[0] - W[0], d2 = x[1] - W[1];
    if (Math.abs(d1) > 0.5) dyn.add(tube(along(W, [x[0], W[1]]).map(([u, v]) => onHill(u, v, 0.18)), d1 < 0 ? sellMat : buyMat, 0.12));
    if (Math.abs(d2) > 0.5) dyn.add(tube(along([x[0], W[1]], x).map(([u, v]) => onHill(u, v, 0.18)), d2 < 0 ? sellMat : buyMat, 0.12));
    sellL.element.innerHTML = `${d1 < 0 ? 'sell' : 'buy'} ${fmt(Math.abs(d1), 1)} of good 1`;
    sellL.element.style.color = d1 < 0 ? C9.sell : C9.buy;
    sellL.position.copy(onHill((W[0] + x[0]) / 2, W[1], 0.9));
    buyL.element.innerHTML = `${d2 < 0 ? 'sell' : 'buy'} ${fmt(Math.abs(d2), 1)} of good 2`;
    buyL.element.style.color = d2 < 0 ? C9.sell : C9.buy;
    buyL.position.copy(onHill(x[0], (W[1] + x[1]) / 2, 0.9)).add(new THREE.Vector3(1.4, 0, 0));
    pack.position.copy(onHill(...W, 0));
    peak.position.copy(onHill(...x, 0.05));
    peakL.element.innerHTML = `gross demand (${fmt(x[0], 1)}, ${fmt(x[1], 1)})`;
    sync();
  }

  let root = null;
  function sync() {
    if (!root) return;
    const { m, x } = calc(), d1 = x[0] - W[0], d2 = x[1] - W[1];
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s1-pv', fmt(S.p, 2)); set('#s1-m', `${fmt(S.p)}·80 + 20 = ${fmt(m, 1)}`);
    set('#s1-x', `(${fmt(x[0], 1)}, ${fmt(x[1], 1)})`); set('#s1-d', `(${fmt(d1, 1)}, ${fmt(d2, 1)})`);
    const s = sideOf(d1), k = root.querySelector('#s1-kind');
    k.className = 'badge ' + s.cls; k.textContent = s.text.replace(/\(.*\)/, 'of good 1');
    root.querySelector('#s1-p').value = S.p;
    root.querySelector('#s1-flat').textContent = S.lift > 0.5 ? 'Flatten into a map' : 'Raise the mountain';
  }
  function swing() {
    gsap.killTweensOf(S, 'p');
    gsap.to(S, { p: S.p < 1.5 ? 2 : 1, duration: 1.6, ease: 'power2.inOut', onUpdate: place });
  }
  function flat() { gsap.to(S, { lift: S.lift > 0.5 ? 0 : 1, duration: 1.4, ease: 'power2.inOut', onUpdate: place }); }
  place();

  return {
    group, title: 'The trading post', kicker: 'Endowments',
    view: { pos: [16, 25, 34], target: [0, 2.5, 0] },
    html: `${solButtons(2)}
      <p>Now you don't start with money, you start with <b>stuff</b>: an <span class="c-omega">endowment ω = (ω₁, ω₂)</span>,
      the backpack. Its market value is your income: <b>m = p₁ω₁ + p₂ω₂</b>.</p>
      <p>You can always just consume ω, so the <span class="c-new">budget line</span> always runs <b>through ω</b>.
      A price change swings it <b>around the backpack</b>, not around an axis.</p>
      <label class="slider"><span>Price of good 1: p₁ = <b id="s1-pv"></b> &nbsp;(p₂ = 1)</span>
        <input id="s1-p" type="range" min="0.2" max="2" step="0.01"></label>
      <table class="calc">
        <tr><td>Income m = p₁ω₁ + p₂ω₂</td><td id="s1-m"></td></tr>
        <tr><td><b>Gross demand</b> x (what you consume)</td><td id="s1-x"></td></tr>
        <tr class="om"><td><b>Net demand</b> x − ω (what you trade)</td><td id="s1-d"></td></tr>
      </table>
      <div class="kind"><span id="s1-kind" class="badge"></span><p>+ means you <b>buy</b>, − means you <b>sell</b>.</p></div>
      <button class="btn" id="s1-go">Swing the price <kbd>Space</kbd></button>
      <button class="btn" id="s1-flat" style="background:rgba(255,255,255,.08);color:var(--ink)"></button>
      <div class="note"><b>PS 8, Problem 2 (Lucetta):</b> U = ab, gifts ω = (100, 200), p<sub>A</sub> = 1, p<sub>B</sub> = 2.
      m = 100 + 400 = <b>500</b>, gross demands a = 500/2 = <b>250</b>, b = 500/4 = <b>125</b>;
      net demands <b>+150</b> of A (buyer) and <b>−75</b> of B (seller).</div>
      <div class="qa"><details><summary>Review Q1: net demands (5, −3), endowment (4, 4). Gross demands?</summary>
        <p>Gross = net + endowment = (5 + 4, −3 + 4) = <b>(9, 1)</b>.</p></details></div>`,
    mount(el) {
      root = el;
      el.querySelector('#s1-p').oninput = (e) => { gsap.killTweensOf(S, 'p'); S.p = +e.target.value; place(); };
      el.querySelector('#s1-go').onclick = swing;
      el.querySelector('#s1-flat').onclick = flat;
      sync();
    },
    leave() { root = null; },
    space: swing, spaceLabel: 'Swing price',
  };
}

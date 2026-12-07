import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { label } from '../../shared/map.js';

export default function create({ go }) {
  const group = new THREE.Group();
  const mtn = makeMountain(THREE, { size: 22, H: 9, extend: 0.22, rugged: 0.35, contourStep: 0.1 });
  group.add(mtn.mesh);
  // summit flag
  const top = mtn.toWorld(1, 1, mtn.heightAt(1, 1));
  const flag = new THREE.Group(); flag.position.copy(top); group.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1.3; flag.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9, 12, 4), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide }));
  cloth.position.set(0.78, 2.1, 0); flag.add(cloth);
  const l = label('Ch. 9 Buying &amp; Selling ✓', 'flag', '#34d399'); l.position.set(0.4, 3.1, 0); flag.add(l);
  const base = cloth.geometry.attributes.position.array.slice();

  const PS = [
    ['P1', 'Mario\'s garden', 'A = (20, 20); goods → (15, 15), cash → (10, 10); 0, −10, +5', 2],
    ['P2', 'Lucetta\'s gifts', 'gross (250, 125), net (+150, −75); B: +62.5, +62.5, −100', 1],
    ['P3', 'Wendy and Mac', 'Mac L = 40 (8,000); Wendy L = 46.67 (6,666.67); w<sub>ot</sub> ≈ 10.47', 8],
    ['P4', 'Dudley, quasilinear', 'L = 9; taxed L = 8; M = 5 → L = 9; L = 4 + w/2', 7],
    ['P5', 'El Hodiri: sleep', 's = 8 whatever w; s = 8 + M/(3w)', 7],
    ['P6', 'Nodar\'s vineyard', '−1, −3, +10 = +6; with $1,000 cash 30 → 26', 5],
    ['P7', 'George and welfare', 'L = 40, 20, 0: the cliff discourages work most', 8],
    ['P8', 'US hours 1890–1983', 'backward-bending below $4; earnings understate gains', 7],
  ];
  return {
    group, title: 'Summit: Problem set 8 map', kicker: 'Wrap-up',
    view: { pos: [-8, 20, 30], target: [1, 4.5, -2] },
    html: `
      <p>Every problem in <b>Problem set 8</b> and where to see it on these slides:</p>
      <div class="ps">${PS.map(([n, t, r, s]) => `<button class="psrow" data-go="${s}"><b>${n}</b><span><em>${t}</em>${r}</span><i>step ${s} →</i></button>`).join('')}</div>
      <div class="rule"><b>One identity to remember:</b> Δx₁ = Δx₁<sup>s</sup> + Δx₁<sup>n</sup> + Δx₁<sup>w</sup>, &nbsp;and in rates
      dx₁/dp₁ = ∂x₁<sup>s</sup>/∂p₁ + (ω₁ − x₁)·∂x₁/∂m. Net sellers gain when their good gets dearer.</div>
      <div class="links">
        <a class="lk" href="../">🏔️ Micro 1 · all chapters</a>
        <a class="lk" href="../../">🚀 Principles of Micro</a>
      </div>
      <div class="contact"><span>Questions?</span><b>Oto Kant</b> on Facebook · <a id="s9-mail"></a></div>`,
    mount(el) {
      const mail = el.querySelector('#s9-mail'); const addr = ['otar.kantidze', 'iset.ge'].join('@');
      mail.textContent = addr; mail.href = 'mailto:' + addr;
      el.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go(+b.dataset.go - 1)));
    },
    update(dt, t) {
      const p = cloth.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3] + 0.75;
        p.setZ(i, Math.sin(x * 3.2 - t * 5) * 0.12 * x);
      }
      p.needsUpdate = true;
    },
  };
}

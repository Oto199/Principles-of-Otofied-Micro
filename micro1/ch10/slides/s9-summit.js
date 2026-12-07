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
  const l = label('Ch. 10 Intertemporal Choice ✓', 'flag', '#34d399'); l.position.set(0.4, 3.1, 0); flag.add(l);
  const base = cloth.geometry.attributes.position.array.slice();

  const PS = [
    ['P1', 'Nickleby, r 10% → 20%', 'PV 3,000, A = (1,800, 1,320); −60, −90, +100 = −50; better off', 3],
    ['P2', 'True or false: savers and borrowers', 'F, T, T, F', 4],
    ['P3', 'David and inflation', 'lends 40; ρ = 0 → lends 44.86; indexed → 42', 6],
    ['P4', 'Holly, √c₁ + 0.87√c₂', 'c₁ = c₂ at r ≈ 14.94%; borrows 0.465·m₁', 5],
    ['P5', 'The mountain village', 'storage (2,533.33, 1,520), rats eat 46.67; road (2,400, 1,760)', 7],
    ['P6', 'Nino\'s two jobs', 'PVs 220 vs 224.55 at 10%; tie at 15%; no market → Job A', 7],
    ['P7', 'Ana and patience', 'r* = 10%; borrows 4.74 at 0, saves 3.95 at 20%; δ = 1 → r* = −1%', 5],
  ];
  return {
    group, title: 'Summit: Problem set 9 map', kicker: 'Wrap-up',
    view: { pos: [-8, 20, 30], target: [1, 4.5, -2] },
    html: `
      <p>Every problem in <b>Problem set 9</b> and where to see it on these slides:</p>
      <div class="ps">${PS.map(([n, t, r, s]) => `<button class="psrow" data-go="${s}"><b>${n}</b><span><em>${t}</em>${r}</span><i>step ${s} →</i></button>`).join('')}</div>
      <div class="rule"><b>One idea to remember:</b> with a capital market only the <b>present value</b> m₁ + m₂/(1 + r) of your incomes matters.
      Then a rate change works like any price change: substitution, ordinary income and endowment income effects, with p₁ = 1 + r.</div>
      <div class="note"><b>Varian's applications:</b> consols (PV = x/r), installment loans (true rate ≈ 35%, not 20%), and Feldstein's college-aid example,
      where $1 saved for 4 years at 6% ends up worth 87¢ after taxes and lost aid: an effective tax on saving of about 150%.</div>
      <div class="links">
        <a class="lk" href="../">🏔️ Micro 1 · all chapters</a>
        <a class="lk" href="../../">🚀 Principles of Micro</a>
      </div>
      <div class="contact"><span>Questions?</span><b>Oto Kant</b> on Facebook · <a id="s10-mail"></a></div>`,
    mount(el) {
      const mail = el.querySelector('#s10-mail'); const addr = ['otar.kantidze', 'iset.ge'].join('@');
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

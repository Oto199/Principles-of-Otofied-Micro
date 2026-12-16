import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { label } from '../../shared/map.js';
import { phoneView } from '../kit.js';

export default function create({ go }) {
  const group = new THREE.Group();
  const mtn = makeMountain(THREE, { size: 22, H: 9, extend: 0.22, rugged: 0.35, contourStep: 0.1 });
  group.add(mtn.mesh);
  const top = mtn.toWorld(1, 1, mtn.heightAt(1, 1));
  const flag = new THREE.Group(); flag.position.copy(top); group.add(flag);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1.3; flag.add(pole);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9, 12, 4), new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide }));
  cloth.position.set(0.78, 2.1, 0); flag.add(cloth);
  const l = label('Ch. 14 Consumer\'s Surplus ✓', 'flag', '#34d399'); l.position.set(0.4, 3.1, 0); flag.add(l);
  const base = cloth.geometry.attributes.position.array.slice();

  const PS = [
    ['P1', 'Holly\'s earplugs, $50 → $70', 'x = 100 − p; R = 600, T = 200, ΔCS = −800 = Δu; CV = EV = 800', 2],
    ['P2', 'Bernice, u = min{x, y}', '(4, 4) → (3, 3); EV = $3 (m = 9), CV = $4 (m = 16); ΔCS = 12 ln(4/3) ≈ 3.45', 4],
    ['P3', 'Pablo\'s club', 'y = 10 − p; pays up to $28 = 20 + 8; at $20 joins, +$8; CV (= EV)', 3],
    ['P4', 'u = xy, p<sub>y</sub> 2 → 1', '(20, 10) → (20, 20); CV ≈ 11.72 < ΔCS ≈ 13.86 < EV ≈ 16.57', 5],
    ['P5', 'Tamar\'s concerts', 'r = 12, 9, 6, 3, 1, 0; at $5: 3 concerts, CS 12 (card); at $2: ΔCS = 10 = 9 + 1', 1],
    ['P6a', 'Honey market', 'p* = 60, Q* = 40; CS = PS = 800, total 1,600', 6],
    ['P6b–d', 'Tax, floor, ceiling', 'tax 20: 70/50, DWL 100; floor 70: PS 1,050; ceiling 50: p<sub>e</sub> 70, coupon 20', 7],
  ];
  return {
    group, title: 'Summit: Problem set 11 map', kicker: 'Wrap-up',
    view: phoneView({ pos: [-8, 20, 30], target: [1, 4.5, -2] }),
    html: `
      <p>Every problem in <b>Problem set 11</b> and where to see it on these slides:</p>
      <div class="ps">${PS.map(([n, t, r, s]) => `<button class="psrow" data-go="${s}"><b>${n}</b><span><em>${t}</em>${r}</span><i>step ${s} →</i></button>`).join('')}</div>
      <div class="rule"><b>One idea to remember:</b> consumer's surplus is the area under demand and above the price. It measures welfare in dollars
      <b>exactly</b> only without income effects. Otherwise use the <b>CV</b> (new prices) or the <b>EV</b> (old prices), and ΔCS lies between them.</div>
      <div class="links">
        <a class="lk" href="../">🏔️ Micro 1 · all chapters</a>
        <a class="lk" href="../../">🚀 Principles of Micro</a>
      </div>
      <div class="contact"><span>Questions?</span><b>Oto Kant</b> on Facebook · <a id="s14-mail"></a></div>`,
    mount(el) {
      const mail = el.querySelector('#s14-mail'); const addr = ['otar.kantidze', 'iset.ge'].join('@');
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

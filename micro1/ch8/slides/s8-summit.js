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
  const l = label('Ch. 8 Slutsky ✓', 'flag', '#34d399'); l.position.set(0.4, 3.1, 0); flag.add(l);
  const base = cloth.geometry.attributes.position.array.slice();

  const PS = [
    ['P1', 'Tekla, linear demand', 'SE −4.875, IE −0.275: normal', 5, 'tekla'],
    ['P2', 'Cobb-Douglas + Hicks', 'SE −0.833, IE −0.417; Hicks −0.925 / −0.325', 5, 'p2'],
    ['P3', 'Cigarette tax, quasilinear', 'IE = 0; transfers 0.5 < ln 2 < 1', 4, 'quasi'],
    ['P4', 'George moves to Paris', 'Slutsky 110 vs. Hicks 84.85 (min: 75 = 75)', 6],
    ['P5', 'Charlie\'s bananas', 'SE +5, IE +5; Hicks +4.14 / +5.86', 6],
    ['P6', 'Maude\'s flowers', 'substitutes and complements corners', 4],
    ['P7', 'Agatha on the Orient Express', 'SE 0, IE −333.33: Giffen', 3],
  ];
  return {
    group, title: 'Summit: Problem set 7 map', kicker: 'Wrap-up',
    view: { pos: [-8, 20, 30], target: [1, 4.5, -2] },
    html: `
      <p>Every problem in <b>Problem set 7</b> and where to see it on these slides:</p>
      <div class="ps">${PS.map(([n, t, r, s]) => `<button class="psrow" data-go="${s}"><b>${n}</b><span><em>${t}</em>${r}</span><i>step ${s} →</i></button>`).join('')}</div>
      <div class="rule"><b>One identity to remember:</b> Δx = Δx<sup>s</sup> + Δx<sup>n</sup>, &nbsp;and in rates
      ∂x/∂p<sub>x</sub> = ∂x<sup>s</sup>/∂p<sub>x</sub> − (∂x/∂m)·x̄.</div>
      <div class="links">
        <a class="lk" href="../">🏔️ Micro 1 · all chapters</a>
        <a class="lk" href="../../">🚀 Principles of Micro</a>
      </div>
      <div class="contact"><span>Questions?</span><b>Oto Kant</b> on Facebook · <a id="s8-mail"></a></div>`,
    mount(el) {
      const mail = el.querySelector('#s8-mail'); const addr = ['otar.kantidze', 'iset.ge'].join('@');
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

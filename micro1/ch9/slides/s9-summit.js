import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { label } from '../../shared/map.js';
import { PS } from '../solutions.js';
import { solutionsHTML, wireSolutions } from '../../shared/solutions.js';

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

  return {
    group, title: 'Problem set 8: all solutions', kicker: 'PS 8 solutions',
    view: { pos: [-8, 20, 30], target: [1, 4.5, -2] },
    html: `
      ${solutionsHTML(PS)}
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
      wireSolutions(el, go);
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

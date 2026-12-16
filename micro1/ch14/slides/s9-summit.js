import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { label } from '../../shared/map.js';
import { phoneView } from '../kit.js';
import { PS11 } from '../solutions.js';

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

  return {
    group, title: 'Problem set 11: all solutions', kicker: 'PS 11 solutions',
    view: phoneView({ pos: [-8, 20, 30], target: [1, 4.5, -2] }),
    html: `
      <p>Every problem and every part, with the worked answer. <b>Tap a problem</b> to open it; "step N" opens the interactive version.</p>
      <button class="btn ghost" id="s9-all">Open all problems</button>
      <div class="sols">${PS11.map((P) => `
        <details class="sol" data-n="${P.n}"><summary><b>Problem ${P.n}</b><span>${P.title}</span><i>(${P.parts.map((q) => q[0]).join(', ')})</i></summary>
          <p class="stmt">${P.text}</p>
          ${P.parts.map(([l, q, a, st]) => `<div class="part"><b>(${l})</b><div><em>${q}</em><p>${a}</p>
            <button class="to" data-step="${st}">step ${st} →</button></div></div>`).join('')}
        </details>`).join('')}</div>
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
      el.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => go(+b.dataset.step - 1)));
      const all = el.querySelector('#s9-all'), ds = [...el.querySelectorAll('details.sol')];
      all.onclick = () => { const open = !ds.every((d) => d.open); ds.forEach((d) => (d.open = open)); all.textContent = open ? 'Close all problems' : 'Open all problems'; };
      // arriving from a "Full solution" link on another step: open that problem
      const want = window.__ps; window.__ps = null;
      const d = want && el.querySelector(`details.sol[data-n="${want}"]`);
      if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ block: 'start', behavior: 'smooth' }), 350); }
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

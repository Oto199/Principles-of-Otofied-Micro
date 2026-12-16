import * as THREE from 'three';
import { Diagram, Decomp, cd, fmt, sgn } from '../../shared/map.js';
import { solButtons } from '../../shared/solutions.js';

// PS 7, Problem 5 (Charlie): U = xA·xB, bananas on the x-axis, pA = 1, pB 2 → 1, m = 40.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 32, yMax: 42, xLabel: 'bananas', yLabel: 'apples', w: 20, d: 22 });
  group.add(D.group);
  const view = new Decomp(D, { xName: 'x' });
  const P = { a: 0.5, m: 40, px: 2, py: 1, px2: 1 };
  let root = null, mode = 'both';

  function render() {
    const r = cd(P);
    view.draw(r, { hicks: mode !== 'slutsky', pivot: mode !== 'hicks', shift: mode !== 'hicks' });
    if (!root) return;
    root.querySelectorAll('[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === mode));
    root.querySelector('#s6-p').textContent = fmt(P.px2);
    root.querySelector('#s6-range').value = P.px2;
    const gap = r.SE - r.hSE;
    root.querySelector('#s6-tab').innerHTML = `
      <tr><th></th><th class="c-comp">Slutsky</th><th class="c-hicks">Hicks</th></tr>
      <tr><td>Holds constant</td><td>purchasing power (A affordable)</td><td>utility (A's indifference curve)</td></tr>
      <tr><td>Compensated income</td><td>m′ = ${fmt(r.m2, 3)}</td><td>m<sub>h</sub> = ${fmt(r.mh, 3)}</td></tr>
      <tr><td>Substitution effect</td><td>${sgn(r.SE, 3)}</td><td>${sgn(r.hSE, 3)}</td></tr>
      <tr><td>Income effect</td><td>${sgn(r.IE, 3)}</td><td>${sgn(r.hIE, 3)}</td></tr>
      <tr class="te"><td>Gap in SE</td><td colspan="2">${fmt(Math.abs(gap), 3)} ${Math.abs(P.px2 - P.px) < 0.06 ? '→ almost 0 ✓' : ''}</td></tr>`;
  }
  function shrink() {
    const to = P.px2 < 1.9 ? 1.95 : 1;
    gsap.to(P, { px2: to, duration: 2.2, ease: 'power2.inOut', onUpdate: render });
  }

  return {
    group, title: 'Slutsky vs. Hicks', kicker: 'Two ways to compensate',
    view: { pos: [2, 29, 31], target: [0, 0, 3.2] },
    html: `${solButtons(2, 3, 4, 5)}
      <p><b>Slutsky</b> <span class="c-comp">pivots around the old bundle A</span>: enough income to buy A again.
      <b>Hicks</b> <span class="c-hicks">rolls the line along A's indifference curve</span>: just enough income to be as happy as before.</p>
      <div class="seg"><button data-v="slutsky">Slutsky</button><button data-v="both">Both</button><button data-v="hicks">Hicks</button></div>
      <label class="slider"><span>New price of bananas p<sub>B</sub>′ = <b id="s6-p">1</b> (was 2)</span>
        <input id="s6-range" type="range" min="0.5" max="1.97" step="0.01" value="1"></label>
      <button class="btn" id="s6-go">Shrink the price change <kbd>Space</kbd></button>
      <table class="calc cmp" id="s6-tab"></table>
      <div class="note">Slutsky gives more income (m′ = 30 > m<sub>h</sub> ≈ 28.28), so with a normal good its substitution effect is bigger:
      15 vs. 14.14 bananas. For a <b>tiny</b> price change the two effects become identical.</div>
      <div class="note">Same idea in <b>PS 7, Problem 4 (George moving to Paris)</b>: keeping his Rome diet costs 110 (Slutsky), but 60√2 ≈ 84.85 keeps
      him equally happy (Hicks). With perfect complements both are 75.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { mode = b.dataset.v; render(); }));
      el.querySelector('#s6-range').oninput = (e) => { P.px2 = +e.target.value; render(); };
      el.querySelector('#s6-go').onclick = shrink;
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space: shrink, spaceLabel: 'Shrink Δp',
  };
}

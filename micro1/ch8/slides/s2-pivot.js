import * as THREE from 'three';
import { Diagram, Decomp, cd, fmt, sgn, COL } from '../../shared/map.js';

// Lecture 7 example: U = xy, m = 100, py = 1, px rises from 1 to px'.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 160, xLabel: 'x', yLabel: 'y', w: 20, d: 22 });
  group.add(D.group);
  const view = new Decomp(D);
  const P = { a: 0.5, m: 100, px: 1, py: 1, px2: 2 };
  let stage = 0, r = cd(P), root = null, busy = false;

  const STEPS = [
    ['Start', 'Original prices: the best bundle is A.'],
    ['Price rises', 'p<sub>x</sub> goes up: the budget line swings in around the y-intercept. New best bundle C.'],
    ['Pivot = substitution effect', 'Give back just enough income to afford A again (m′). The line pivots around A: best bundle B.'],
    ['Shift = income effect', 'Take the extra income away: the pivoted line shifts in parallel to the real budget, from B to C.'],
  ];

  function draw(vis) { view.draw(r, vis); }
  function visFor(s) { return { newB: s >= 1, pivot: s >= 2, shift: s >= 3 }; }

  function render() {
    r = cd(P);
    draw(visFor(stage));
    if (!root) return;
    root.querySelectorAll('.step').forEach((el, i) => { el.classList.toggle('on', i === stage); el.classList.toggle('done', i < stage); });
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s2-p', fmt(P.px2));
    set('#s2-A', `${fmt(r.A[0])}`); set('#s2-C', stage >= 1 ? fmt(r.C[0]) : '?');
    set('#s2-m2', stage >= 2 ? fmt(r.m2) : '?'); set('#s2-B', stage >= 2 ? fmt(r.B[0]) : '?');
    set('#s2-SE', stage >= 2 ? sgn(r.SE) : '?'); set('#s2-IE', stage >= 3 ? sgn(r.IE) : '?'); set('#s2-TE', stage >= 1 ? sgn(r.TE) : '?');
    set('#s2-m2f', `${fmt(P.px2)}·${fmt(r.A[0])} + 1·${fmt(r.A[1])} = <b>${fmt(r.m2)}</b>`);
    root.querySelector('#s2-go-l').textContent = stage < 3 ? `Next: ${STEPS[stage + 1][0]}` : 'Start over';
  }

  // animated transitions between stages
  function advance() {
    if (busy) return;
    if (stage === 3) { stage = 0; render(); return; }
    stage += 1; busy = true;
    const k = { t: 0 };
    if (stage === 1) {
      draw(visFor(0));
      gsap.to(k, { t: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: () => D.budget('ghost', P.px + (P.px2 - P.px) * k.t, P.py, P.m, { color: COL.new }), onComplete: done });
    } else if (stage === 2) {
      draw(visFor(1));
      gsap.to(k, { t: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: () => {
        const p = P.px + (P.px2 - P.px) * k.t;
        D.budget('ghost', p, P.py, p * r.A[0] + P.py * r.A[1], { color: COL.comp });
      }, onComplete: done });
    } else {
      draw(visFor(2));
      gsap.to(k, { t: 1, duration: 1.1, ease: 'power2.inOut', onUpdate: () => D.budget('ghost', P.px2, P.py, r.m2 + (P.m - r.m2) * k.t, { color: COL.ie }), onComplete: done });
    }
    if (root) root.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('on', i === stage));
    function done() { D.clear('ghost'); busy = false; render(); }
  }

  return {
    group, title: 'Pivot, then shift', kicker: 'The Slutsky decomposition',
    view: { pos: [2, 29, 31], target: [0, 0, 3.2] },
    html: `
      <p>A price change does two things at once. Slutsky splits it into two moves on the map:</p>
      <ol class="steps">${STEPS.map(([t, d], i) => `<li class="step"><b>${i}. ${t}</b><span>${d}</span></li>`).join('')}</ol>
      <button class="btn" id="s2-go"><span id="s2-go-l">Next</span> <kbd>Space</kbd></button>
      <label class="slider"><span>New price p<sub>x</sub>′ = <b id="s2-p">2</b></span>
        <input id="s2-px" type="range" min="1.25" max="3" step="0.05" value="2"></label>
      <table class="calc">
        <tr><td>x* at A</td><td id="s2-A"></td></tr>
        <tr><td>m′ = p<sub>x</sub>′x* + p<sub>y</sub>y*</td><td id="s2-m2f"></td></tr>
        <tr><td>x<sub>s</sub> at B (income m′ = <span id="s2-m2"></span>)</td><td id="s2-B"></td></tr>
        <tr><td>x** at C</td><td id="s2-C"></td></tr>
        <tr class="se"><td>Substitution Δx<sup>s</sup> = x<sub>s</sub> − x*</td><td id="s2-SE"></td></tr>
        <tr class="ie"><td>Income Δx<sup>n</sup> = x** − x<sub>s</sub></td><td id="s2-IE"></td></tr>
        <tr class="te"><td>Total Δx = Δx<sup>s</sup> + Δx<sup>n</sup></td><td id="s2-TE"></td></tr>
      </table>
      <div class="note"><b>Lecture 7 example:</b> U = xy, m = 100, p<sub>x</sub>: 1 → 2. A = (50, 50), m′ = 150, B = (37.5, 75), C = (25, 50):
      Δx<sup>s</sup> = −12.5 and Δx<sup>n</sup> = −12.5. Calculus check: ∂x/∂p<sub>x</sub> = −50 = −25 + (−25).</div>`,
    mount(el) {
      root = el;
      el.querySelector('#s2-go').onclick = advance;
      el.querySelector('#s2-px').oninput = (e) => { P.px2 = +e.target.value; if (stage === 0) stage = 3; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space: advance, spaceLabel: 'Next step',
  };
}

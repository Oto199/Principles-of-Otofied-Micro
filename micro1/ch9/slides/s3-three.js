import * as THREE from 'three';
import { Diagram, COL, fmt, sgn } from '../../shared/map.js';
import { C9, DEM, endow, drawEndow } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Lecture 7 with an endowment: U = x1·x2, ω = (80, 20), p2 = 1, p1: 1 → p1′.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 200, xLabel: 'x₁', yLabel: 'x₂', w: 20, d: 22 });
  group.add(D.group);
  const P = { dem: DEM.cd(0.5, 1), w1: 80, w2: 20, p1: 1, p2: 1, p1n: 2 };
  let stage = 0, r = endow(P), root = null, busy = false;

  const STEPS = [
    ['Start', 'p₁ = 1: income m = 80 + 20 = 100, best bundle A. You sell some of good 1.'],
    ['Price rises', 'The line swings around ω. Your endowment is worth m″ now: best bundle C.'],
    ['Pivot = substitution', 'Make A just affordable at the new price (m′): best bundle B.'],
    ['Hold cash = ordinary income', 'Back to the old money income m: best bundle D. This is all of Chapter 8.'],
    ['Back to goods = endowment income', 'But the backpack got more valuable, m → m″: from D out to C.'],
  ];

  function render() {
    r = endow(P);
    drawEndow(D, r, { stage });
    D.clear('ghost');
    if (!root) return;
    root.querySelectorAll('.step').forEach((el, i) => { el.classList.toggle('on', i === stage); el.classList.toggle('done', i < stage); });
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    const q = (s, v) => (stage >= s ? v : '?');
    set('#s3-pv', fmt(P.p1n));
    set('#s3-m', fmt(r.m)); set('#s3-m1', q(2, `${fmt(r.m)} + ${fmt(r.A[0])}·${sgn(r.dp)} = <b>${fmt(r.m1)}</b>`));
    set('#s3-m2', q(1, `${fmt(r.m)} + 80·${sgn(r.dp)} = <b>${fmt(r.m2)}</b>`));
    set('#s3-A', fmt(r.A[0])); set('#s3-B', q(2, fmt(r.B[0]))); set('#s3-D', q(3, fmt(r.D[0]))); set('#s3-C', q(1, fmt(r.C[0])));
    set('#s3-SE', q(2, sgn(r.SE))); set('#s3-IE', q(3, sgn(r.IE))); set('#s3-EIE', q(4, sgn(r.EIE))); set('#s3-TE', q(1, sgn(r.TE)));
    root.querySelector('#s3-go-l').textContent = stage < 4 ? `Next: ${STEPS[stage + 1][0]}` : 'Start over';
  }

  function advance() {
    if (busy) return;
    if (stage === 4) { stage = 0; render(); return; }
    stage += 1; busy = true;
    const k = { t: 0 }, ease = 'power2.inOut', lerp = (a, b) => a + (b - a) * k.t;
    drawEndow(D, r, { stage: stage - 1 });
    let fn;
    if (stage === 1) fn = () => { const p = lerp(P.p1, P.p1n); D.budget('ghost', p, 1, p * P.w1 + P.w2, { color: COL.new }); };
    if (stage === 2) fn = () => { const p = lerp(P.p1, P.p1n); D.budget('ghost', p, 1, p * r.A[0] + r.A[1], { color: COL.comp }); };
    if (stage === 3) fn = () => D.budget('ghost', P.p1n, 1, lerp(r.m1, r.m), { color: C9.cash });
    if (stage === 4) fn = () => D.budget('ghost', P.p1n, 1, lerp(r.m, r.m2), { color: C9.eie });
    gsap.to(k, { t: 1, duration: 1.2, ease, onUpdate: fn, onComplete: () => { busy = false; render(); } });
    if (root) root.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('on', i === stage));
  }

  return {
    group, title: 'Three effects, not two', kicker: 'Slutsky with an endowment',
    view: { pos: [2, 30, 32], target: [0, 0, 3.6] },
    html: `${solButtons(1, 2)}
      <p>With an endowment a price change has a <b>third</b> effect: it changes what your backpack is worth.</p>
      <ol class="steps">${STEPS.map(([t, d], i) => `<li class="step"><b>${i}. ${t}</b><span>${d}</span></li>`).join('')}</ol>
      <button class="btn" id="s3-go"><span id="s3-go-l">Next</span> <kbd>Space</kbd></button>
      <label class="slider"><span>New price p₁′ = <b id="s3-pv"></b></span>
        <input id="s3-p" type="range" min="0.5" max="2.25" step="0.05" value="2"></label>
      <table class="calc">
        <tr><td>m = p₁ω₁ + p₂ω₂</td><td id="s3-m"></td></tr>
        <tr><td>m′ = m + x₁Δp₁ (keeps A affordable)</td><td id="s3-m1"></td></tr>
        <tr class="om"><td>m″ = m + ω₁Δp₁ (new value of ω)</td><td id="s3-m2"></td></tr>
        <tr><td>x₁ at A · B · D · C</td><td><span id="s3-A"></span> · <span id="s3-B"></span> · <span id="s3-D"></span> · <span id="s3-C"></span></td></tr>
        <tr class="se"><td>Substitution Δx₁<sup>s</sup> = B − A</td><td id="s3-SE"></td></tr>
        <tr class="ie"><td>Ordinary income Δx₁<sup>n</sup> = D − B</td><td id="s3-IE"></td></tr>
        <tr class="eie"><td>Endowment income Δx₁<sup>w</sup> = C − D</td><td id="s3-EIE"></td></tr>
        <tr class="te"><td>Total Δx₁ = C − A</td><td id="s3-TE"></td></tr>
      </table>
      <div class="rule"><b>Slutsky with an endowment:</b> &nbsp;dx₁/dp₁ = ∂x₁<sup>s</sup>/∂p₁ + (ω₁ − x₁)·∂x₁/∂m.
      The two income effects together have the sign of <b>ω₁ − x₁</b>: positive for a net <b>seller</b> of a normal good.</div>
      <div class="note"><b>Lecture 7 numbers (p₁ 1 → 2):</b> A = 50, B = 37.5, D = 25, C = 45: −12.5 − 12.5 + 20 = <b>−5</b>.
      Calculus at p₁ = 1: x₁ = 40 + 10/p₁, so dx₁/dp₁ = <b>−10</b> = −25 (substitution) − 25 (ordinary) + 40 (endowment).
      Both income effects together: (ω₁ − x₁)·∂x₁/∂m = (80 − 50)·½ = <b>+15</b>. A net seller gains from the price rise, which softens the fall.</div>`,
    mount(el) {
      root = el;
      el.querySelector('#s3-go').onclick = advance;
      el.querySelector('#s3-p').oninput = (e) => { P.p1n = +e.target.value; if (stage === 0) stage = 4; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space: advance, spaceLabel: 'Next step',
  };
}

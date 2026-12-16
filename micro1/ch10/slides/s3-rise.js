import * as THREE from 'three';
import { Diagram, COL, fmt, sgn, label } from '../../shared/map.js';
import { C9, DEM, endow, drawEndow } from '../../shared/endow.js';
import { pct, rLab } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// PS 9, Problem 1 (Nickleby): E = (2000, 1100), U = C1^0.6 C2^0.4, r: 10% → r′.
// Future-value form: the "price" of c1 is 1 + r, the price of c2 is 1, income m = FV.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 3000, yMax: 3600, xLabel: 'c₁', yLabel: 'c₂', w: 20, d: 22 });
  group.add(D.group);
  const P = { dem: DEM.cd(0.6, 1), w1: 2000, w2: 1100, p1: 1.1, p2: 1, p1n: 1.2 };
  let stage = 0, r = endow(P), root = null, busy = false;
  const opts = (s) => ({ stage: s, a: 0.6, x1: 'c₁', wName: 'E', pLab: rLab });

  const STEPS = [
    ['Start', 'r = 10%: FV = 3,300, best plan A = (1,800, 1,320). He saves 200.'],
    ['Interest rate rises', 'The line swings around E, steeper. New plan C. The red part of the new line is ruled out.'],
    ['Pivot = substitution', 'c₁ got dearer. Make A just affordable (m′ = 3,480): plan B.'],
    ['Fixed FV = ordinary income', 'Keep FV income at 3,300 at the new price: plan D.'],
    ['Endowment income', 'But E is worth more at the new rate (m″ = 3,500): from D out to C.'],
  ];

  // bundles on the new line that were inside the old budget set: he rejected them before, he will again
  function nogo() {
    const k = P.p1n, m2 = r.m2;
    const seg = k > P.p1 ? [[P.w1, P.w2], [m2 / k, 0]] : [[0, m2], [P.w1, P.w2]];
    D.polyline('nogo', seg, { color: C9.bad, r: 0.2, h: 0.1, opacity: 0.55, keep: false });
    const nogoL = label('ruled out by revealed preference', 'line', C9.bad); D.layer('nogo').add(nogoL);
    const mid = [(seg[0][0] + seg[1][0]) / 2, (seg[0][1] + seg[1][1]) / 2];
    nogoL.position.copy(D.toW(...mid, 0.9)).add(new THREE.Vector3(1.2, 0, 0));
    D.show('nogo', stage >= 1 && Math.abs(k - P.p1) > 1e-9);
  }

  function render() {
    r = endow(P);
    drawEndow(D, r, opts(stage));
    nogo();
    D.clear('ghost');
    if (!root) return;
    root.querySelectorAll('.step').forEach((el, i) => { el.classList.toggle('on', i === stage); el.classList.toggle('done', i < stage); });
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    const q = (s, v) => (stage >= s ? v : '?');
    set('#s3-rv', pct(P.p1n - 1));
    set('#s3-m', fmt(r.m)); set('#s3-m1', q(2, `${fmt(r.m)} + ${fmt(r.A[0])}·${sgn(r.dp, 3)} = <b>${fmt(r.m1)}</b>`));
    set('#s3-m2', q(1, `${fmt(r.m)} + 2000·${sgn(r.dp, 3)} = <b>${fmt(r.m2)}</b>`));
    set('#s3-A', fmt(r.A[0])); set('#s3-B', q(2, fmt(r.B[0]))); set('#s3-D', q(3, fmt(r.D[0]))); set('#s3-C', q(1, fmt(r.C[0])));
    set('#s3-SE', q(2, sgn(r.SE))); set('#s3-IE', q(3, sgn(r.IE))); set('#s3-EIE', q(4, sgn(r.EIE))); set('#s3-TE', q(1, sgn(r.TE)));
    const u = (c) => c[0] ** 0.6 * c[1] ** 0.4;
    set('#s3-U', q(1, `${fmt(u(r.A), 2)} → <b>${fmt(u(r.C), 2)}</b>`));
    root.querySelector('#s3-go-l').textContent = stage < 4 ? `Next: ${STEPS[stage + 1][0]}` : 'Start over';
  }

  function advance() {
    if (busy) return;
    if (stage === 4) { stage = 0; render(); return; }
    stage += 1; busy = true;
    const k = { t: 0 }, lerp = (a, b) => a + (b - a) * k.t;
    drawEndow(D, r, opts(stage - 1)); D.show('nogo', false);
    let fn;
    if (stage === 1) fn = () => { const p = lerp(P.p1, P.p1n); D.budget('ghost', p, 1, p * P.w1 + P.w2, { color: COL.new }); };
    if (stage === 2) fn = () => { const p = lerp(P.p1, P.p1n); D.budget('ghost', p, 1, p * r.A[0] + r.A[1], { color: COL.comp }); };
    if (stage === 3) fn = () => D.budget('ghost', P.p1n, 1, lerp(r.m1, r.m), { color: C9.cash });
    if (stage === 4) fn = () => D.budget('ghost', P.p1n, 1, lerp(r.m, r.m2), { color: C9.eie });
    gsap.to(k, { t: 1, duration: 1.2, ease: 'power2.inOut', onUpdate: fn, onComplete: () => { busy = false; render(); } });
    if (root) root.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('on', i === stage));
  }

  return {
    group, title: 'When the interest rate rises', kicker: 'Three effects again',
    view: { pos: [4, 27, 28], target: [1, 0, 3.4] },
    html: `${solButtons(1)}
      <p>Write the budget in <b>future-value form</b>, (1 + r)c₁ + c₂ = (1 + r)m₁ + m₂: now <b>1 + r is the price of c₁</b>,
      and E is an endowment exactly as in Chapter 9. A higher r has the same three effects.</p>
      <ol class="steps">${STEPS.map(([t, d], i) => `<li class="step"><b>${i}. ${t}</b><span>${d}</span></li>`).join('')}</ol>
      <button class="btn" id="s3-go"><span id="s3-go-l">Next</span> <kbd>Space</kbd></button>
      <label class="slider"><span>New interest rate r′ = <b id="s3-rv"></b></span>
        <input id="s3-r" type="range" min="1" max="1.4" step="0.005" value="1.2"></label>
      <table class="calc">
        <tr><td>m = FV = 1.1·2000 + 1100</td><td id="s3-m"></td></tr>
        <tr><td>m′ = m + c₁Δ(1 + r)</td><td id="s3-m1"></td></tr>
        <tr class="om"><td>m″ = m + m₁Δ(1 + r) (new FV)</td><td id="s3-m2"></td></tr>
        <tr><td>c₁ at A · B · D · C</td><td><span id="s3-A"></span> · <span id="s3-B"></span> · <span id="s3-D"></span> · <span id="s3-C"></span></td></tr>
        <tr class="se"><td>Substitution</td><td id="s3-SE"></td></tr>
        <tr class="ie"><td>Ordinary income</td><td id="s3-IE"></td></tr>
        <tr class="eie"><td>Endowment income</td><td id="s3-EIE"></td></tr>
        <tr class="te"><td>Total Δc₁</td><td id="s3-TE"></td></tr>
        <tr><td>Utility A → C</td><td id="s3-U"></td></tr>
      </table>
      <div class="rule"><b>Intertemporal Slutsky:</b> Δc₁/Δp₁ = Δc₁<sup>s</sup>/Δp₁ + (m₁ − c₁)·Δc₁<sup>m</sup>/Δm, with p₁ = 1 + r.
      For a <b>lender</b> (m₁ &gt; c₁) the income effects are positive and fight the substitution effect; for a <b>borrower</b> all effects cut c₁.</div>
      <div class="note"><b>PS 9, Problem 1 (r: 10% → 20%):</b> −60 − 90 + 100 = <b>−50</b>, C = (1,750, 1,400): he saves 250.
      <b>Better off without any utility function:</b> A still costs 1.2·1800 + 1320 = 3,480 &lt; 3,500, yet he picked C.
      Check: U 1,589.99 → 1,600.57.</div>`,
    mount(el) {
      root = el;
      el.querySelector('#s3-go').onclick = advance;
      el.querySelector('#s3-r').oninput = (e) => { P.p1n = +e.target.value; if (stage === 0) stage = 4; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space: advance, spaceLabel: 'Next step',
  };
}

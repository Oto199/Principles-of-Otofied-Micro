import * as THREE from 'three';
import { Diagram, COL, icPoints, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { pct, role } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// Who gains when r changes? U = c1^0.6 c2^0.4. Everyone starts at the same plan A = (1800, 1320) on the
// r = 10% line 1.1c1 + c2 = 3300, but their incomes E differ along that line.
const a = 0.6, F0 = 3300, k0 = 1.1, A = [1800, 1320];
const u = (c) => c[0] ** a * c[1] ** (1 - a);
const uA = u(A);

const TF = [
  ['If c₁ and c₂ are normal, a rise in r makes a saver save <b>more</b>.', false,
    'Substitution says save more, but the saver is richer (endowment income effect), so normal c₁ rises. The effects fight: saving can fall.'],
  ['If c₁ and c₂ are normal, a rise in r makes a saver consume <b>more next period</b>.', true,
    'c₂ got relatively cheaper (substitution +) and the saver is richer (income +). Both push c₂ up.'],
  ['If c₁ is normal, a rise in r makes a borrower consume <b>less now</b>.', true,
    'Substitution cuts c₁, and with m₁ − c₁ &lt; 0 the income effect is negative too. Both cut c₁.'],
  ['A lender is <b>necessarily</b> worse off when r falls.', false,
    'If she stays a lender, yes: her new plan was affordable before. But if r falls enough she may switch to borrowing, and then revealed preference says nothing.'],
];

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 3500, yMax: 4000, xLabel: 'c₁', yLabel: 'c₂', w: 20, d: 22 });
  group.add(D.group);
  const S = { e1: 2000, k: 1.2 };
  let root = null;

  const calc = () => {
    const e = [S.e1, F0 - k0 * S.e1], F = S.k * e[0] + e[1];
    const C = [a * F / S.k, (1 - a) * F];
    return { e, F, C, uC: u(C) };
  };
  // e1 at which the consumer just breaks even after the change
  const cut = () => { const Fs = uA / ((a / S.k) ** a * (1 - a) ** (1 - a)); return (Fs - F0) / (S.k - k0); };

  function render() {
    const r = calc(), better = r.uC > uA + 1e-6;
    D.budget('b0', k0, 1, F0, { color: COL.old, text: 'r = 10%', at: 0.06 });
    const t = Math.max(0, Math.min(3000, cut())), pt = (x) => [x, F0 - k0 * x];
    const up = S.k > k0;
    D.polyline('zoneG', up ? [pt(t), pt(3000)] : [pt(0), pt(t)], { color: C9.sell, r: 0.16, h: 0.12, opacity: 0.55 });
    D.polyline('zoneB', up ? [pt(0), pt(t)] : [pt(t), pt(3000)], { color: C9.bad, r: 0.16, h: 0.12, opacity: 0.55 });
    D.polyline('icA', icPoints(a, uA / 1, D.xMax, D.yMax), { color: COL.ic, r: 0.05 });
    D.flag('fA', ...A, { color: COL.old, text: 'A (1,800, 1,320)', side: -1 });
    D.budget('b1', S.k, 1, r.F, { color: COL.new, text: `r′ = ${pct(S.k - 1, 0)}`, at: 0.88 });
    D.polyline('icC', icPoints(a, r.uC, D.xMax, D.yMax), { color: better ? C9.sell : C9.bad, r: 0.05 });
    D.flag('fC', ...r.C, { color: COL.new, text: `C (${fmt(r.C[0], 0)}, ${fmt(r.C[1], 0)})`, h: 2.2 });
    D.flag('fE', ...r.e, { color: C9.omega, text: `E (${fmt(r.e[0], 0)}, ${fmt(r.e[1], 0)})`, h: 2.8 });
    if (!root) return;
    const rl = role(r.e[0] - A[0]), b = root.querySelector('#s4-side');
    b.className = 'badge ' + rl.cls; b.textContent = rl.text.replace(/:.*/, ' at A');
    const v = root.querySelector('#s4-v');
    v.className = 'badge ' + (better ? 'k-good' : 'k-bad'); v.textContent = better ? 'Better off' : 'Worse off';
    root.querySelector('#s4-ev').textContent = fmt(S.e1, 0);
    root.querySelector('#s4-e').value = S.e1;
    root.querySelector('#s4-why').innerHTML = `New FV = ${fmt(S.k, 2)}·${fmt(r.e[0], 0)} + ${fmt(r.e[1], 0)} = <b>${fmt(r.F, 0)}</b>.
      U: ${fmt(uA, 1)} → <b>${fmt(r.uC, 1)}</b>. Better off for m₁ ${up ? '>' : '<'} ${fmt(cut(), 0)}.`;
    root.querySelectorAll('[data-k]').forEach((x) => x.classList.toggle('on', +x.dataset.k === S.k));
  }
  function sweep() {
    gsap.killTweensOf(S);
    gsap.timeline().to(S, { e1: 0, duration: 1.6, ease: 'power1.inOut', onUpdate: render })
      .to(S, { e1: 3000, duration: 2.8, ease: 'power1.inOut', onUpdate: render })
      .to(S, { e1: 2000, duration: 1, ease: 'power1.inOut', onUpdate: render });
  }

  return {
    group, title: 'Lenders vs borrowers', kicker: 'Who wins when r changes',
    view: { pos: [2, 30, 32], target: [0, 0, 2.5] },
    html: `${solButtons(1, 2)}
      <p>Everyone here picks the same plan <b>A</b> at 10%, but their <span class="c-omega">incomes E</span> differ:
      left of A they are borrowers, right of A lenders. Then the interest rate changes.</p>
      <div class="seg small"><button data-k="1.2">r rises to 20%</button><button data-k="1">r falls to 0%</button></div>
      <label class="slider"><span>Income this year m₁ = <b id="s4-ev"></b></span><input id="s4-e" type="range" min="0" max="3000" step="10"></label>
      <div class="kind"><span id="s4-side" class="badge"></span><span id="s4-v" class="badge"></span></div>
      <p class="out" id="s4-why"></p>
      <button class="btn" id="s4-go">Sweep E <kbd>Space</kbd></button>
      <div class="rule"><b>Revealed preference:</b> a lender who stays a lender gains when r <b>rises</b>; a borrower who stays a borrower gains
      when r <b>falls</b>. If someone switches sides, we can't tell without the utility function.</div>
      <p><b>PS 9, Problem 2: true or false?</b> Tap to reveal.</p>
      <div class="tf">${TF.map(([q, t, why]) => `<button class="${t ? 't' : 'f'}"><b class="v">?</b>${q}<span>${why}</span></button>`).join('')}</div>
      <div class="qa"><details><summary>Review Q4: a lender stays a lender after r falls. Better or worse off? And if she becomes a borrower?</summary>
        <p>Stays a lender: <b>worse off</b> (her new plan was affordable before). Becomes a borrower: <b>can't tell</b>.</p></details></div>`,
    mount(el) {
      root = el;
      el.querySelector('#s4-e').oninput = (e) => { gsap.killTweensOf(S); S.e1 = +e.target.value; render(); };
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { S.k = +b.dataset.k; render(); }));
      el.querySelector('#s4-go').onclick = sweep;
      el.querySelectorAll('.tf button').forEach((b) => (b.onclick = () => {
        b.classList.toggle('open'); b.querySelector('.v').textContent = b.classList.contains('open') ? (b.classList.contains('t') ? 'True' : 'False') : '?';
      }));
      render();
    },
    enter() { render(); },
    leave() { root = null; gsap.killTweensOf(S); },
    space: sweep, spaceLabel: 'Sweep E',
  };
}

import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { pct } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// Present value as a function of the interest rate: which stream is worth more depends on r.
const MODES = {
  inv: {
    tab: 'Investments A vs B', yMax: 320, rMin: 0, r0: 0.2,
    streams: [['A: $100 now, $200 next year', [100, 200], C9.cash], ['B: $0 now, $310 next year', [0, 310], COL.new]],
    note: '<b>Lecture 9 / Varian:</b> at r = 0, PV<sub>A</sub> = 300 &lt; PV<sub>B</sub> = <b>310</b>: B is better. At r = 20%, PV<sub>A</sub> = 100 + 200/1.2 = <b>266.67</b> &gt; PV<sub>B</sub> = 310/1.2 = 258.33: A wins because it pays <b>earlier</b>. They tie at r = 10%.',
  },
  nino: {
    tab: 'Nino\'s jobs (P6)', yMax: 260, rMin: 0, r0: 0.1,
    streams: [['Job A: $120 now, $110 next year', [120, 110], C9.cash], ['Job B (trainee): $20 now, $225 next year', [20, 225], COL.new]],
    note: '<b>PS 9, Problem 6:</b> at 10%, PV<sub>A</sub> = <b>220</b> &lt; PV<sub>B</sub> = <b>224.55</b>; at 25%, PV<sub>A</sub> = <b>208</b> &gt; PV<sub>B</sub> = <b>200</b>. Equal when 100 = 115/(1 + r): <b>r = 15%</b>.',
  },
  consol: {
    tab: 'Consol (perpetuity)', yMax: 520, rMin: 0.02, r0: 0.1, consol: 10,
    streams: [['$10 a year, forever: PV = x/r', null, COL.comp]],
    note: '<b>Varian Ch. 10, consols:</b> a bond paying x every year forever is worth <b>x/r</b>. $10 a year is worth <b>$100</b> at 10% and only <b>$50</b> at 20%: bond prices fall when interest rates rise.',
  },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 40, yMax: 320, xLabel: 'r (%)', yLabel: 'PV', w: 21, d: 19 });
  group.add(D.group);
  let mode = 'inv', root = null;
  const st = { r: 0.2 };
  const value = (M, s, r) => (M.consol ? M.consol / r : s[0] + s[1] / (1 + r));

  function render(full = false) {
    const M = MODES[mode];
    if (full || D.yMax !== M.yMax) D.setRange(40, M.yMax, 'r (%)', 'PV');
    ['c0', 'c1', 'f0', 'f1'].forEach((id) => D.show(id, false));
    M.streams.forEach(([name, s, col], i) => {
      const pts = [];
      for (let k = 0; k <= 120; k++) { const r = M.rMin + (0.4 - M.rMin) * k / 120; pts.push([r * 100, value(M, s, r)]); }
      D.polyline('c' + i, pts, { color: col, r: 0.07 });
      const v = value(M, s, st.r);
      D.flag('f' + i, st.r * 100, Math.min(v, M.yMax), { color: col, text: `${name[0] === '$' ? 'PV' : name.split(':')[0]} = ${fmt(v, 2)}`, h: 1 + i * 1.5, side: i ? 1 : -1, drop: false });
      D.show('c' + i, true); D.show('f' + i, true);
    });
    D.polyline('marker', [[st.r * 100, 0], [st.r * 100, M.yMax]], { color: '#94a3b8', r: 0.03, dashed: true, opacity: 0.6 });
    if (!root) return;
    const vals = M.streams.map(([, s]) => value(M, s, st.r));
    root.querySelector('#s2-rv').textContent = pct(st.r);
    const sl = root.querySelector('#s2-r'); sl.min = M.rMin; sl.value = st.r;
    root.querySelector('#s2-tab').innerHTML = M.streams.map(([name, s, col], i) => `<tr><td style="color:${col}">${name}</td><td>${fmt(vals[i], 2)}</td></tr>`).join('')
      + (vals.length > 1 ? `<tr class="te"><td>Worth more today</td><td>${Math.abs(vals[0] - vals[1]) < 0.01 ? 'tie' : vals[0] > vals[1] ? M.streams[0][0].split(':')[0] : M.streams[1][0].split(':')[0]}</td></tr>` : '');
    root.querySelector('#s2-note').innerHTML = M.note;
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
  }
  function choose(k) { mode = k; st.r = MODES[k].r0; render(true); }
  function sweep() {
    const M = MODES[mode]; gsap.killTweensOf(st);
    gsap.timeline().to(st, { r: M.rMin, duration: 1, onUpdate: render }).to(st, { r: 0.4, duration: 3, ease: 'power1.inOut', onUpdate: render })
      .to(st, { r: M.r0, duration: 1.2, onUpdate: render });
  }
  render(true);

  return {
    group, title: 'What is money next year worth today?', kicker: 'Present value',
    view: { pos: [2, 29, 30], target: [0, 0, 1.5] },
    html: `${solButtons(6)}
      <p>$1 saved today grows to <b>$(1 + r)</b> next year: its <b>future value</b>. So $1 next year is worth only
      <b>1/(1 + r)</b> today: its <b>present value</b>. At 10% that is $0.91, at 20% only $0.83.</p>
      <p>Compare income streams by their PV. The ranking can <b>flip</b> with r: higher rates favour money that comes <b>early</b>.</p>
      <div class="seg wrap">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}">${m.tab}</button>`).join('')}</div>
      <label class="slider"><span>Interest rate r = <b id="s2-rv"></b></span><input id="s2-r" type="range" max="0.4" step="0.005"></label>
      <table class="calc" id="s2-tab"></table>
      <button class="btn" id="s2-go">Sweep r <kbd>Space</kbd></button>
      <p class="out" id="s2-note"></p>
      <div class="rule"><b>NPV rule:</b> take an investment with returns (M₁, M₂) and costs (P₁, P₂) if and only if
      NPV = M₁ − P₁ + (M₂ − P₂)/(1 + r) &gt; 0.</div>
      <div class="qa">
        <details><summary>Review Q1: $1 million in 20 years, r = 20%. Worth today?</summary>
          <p>1,000,000/1.2²⁰ ≈ <b>$26,000</b> (Varian's table rounds $1 → $0.03, about <b>$30,000</b>).</p></details>
        <details><summary>Review Q5: PV of $100 next year at 10%? At 5%?</summary>
          <p>100/1.10 = <b>$90.91</b>; 100/1.05 = <b>$95.24</b>.</p></details>
        <details><summary>Installment loan: borrow $1,000, repay $100 a month for 12 months. 20% interest?</summary>
          <p>No. You repay part of the principal every month, so on average you hold much less than $1,000. The true annual rate is about <b>35%</b>.</p></details>
      </div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => choose(b.dataset.m)));
      el.querySelector('#s2-r').oninput = (e) => { gsap.killTweensOf(st); st.r = +e.target.value; render(); };
      el.querySelector('#s2-go').onclick = sweep;
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: sweep, spaceLabel: 'Sweep r',
  };
}

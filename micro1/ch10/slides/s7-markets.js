import * as THREE from 'three';
import { Diagram, COL, icPoints, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { pct, pv, fv } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// What a capital market is worth: the mountain village (PS 9, P5) and Nino's job choice (P6). U = c1^0.6 c2^0.4.
const a = 0.6, u = (c) => c[0] ** a * c[1] ** (1 - a);
const best = (P, F) => [a * P, (1 - a) * F];          // Cobb-Douglas: 60% of PV on c1, 40% of FV on c2

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 4200, yMax: 4600, xLabel: 'c₁', yLabel: 'c₂', w: 20, d: 21 });
  group.add(D.group);
  let mode = 'village', root = null;
  const st = { r: 0.1, market: true, road: true };
  const ids = ['b1', 'b2', 'ic1', 'ic2', 'f1', 'f2', 'fE', 'fE2'];

  function render() {
    ids.forEach((id) => D.show(id, false));
    const on = (...xs) => xs.forEach((id) => D.show(id, true));
    let rows = [], out = '';
    const row = (k, v, c = '') => `<tr class="${c}"><td>${k}</td><td>${v}</td></tr>`;
    if (mode === 'village') {
      if (D.xMax !== 4200) D.setRange(4200, 4600);
      const S = [0.6 * 3800 / 0.9, 0.4 * 3800];          // storage: 0.9c1 + c2 = 3800
      const R = [0.6 * 4400 / 1.1, 0.4 * 4400];                                          // road: 1.1c1 + c2 = 4400
      D.flag('fE', 3000, 1100, { color: C9.omega, text: 'harvests (3,000, 1,100)', h: 2.6 }); on('fE');
      D.polyline('b1', [[0, 3800], [3000, 1100], [3000, 0]], { color: COL.old, r: 0.08 });
      D.polyline('ic1', icPoints(a, u(S), D.xMax, D.yMax), { color: COL.ic, r: 0.045 });
      D.flag('f1', ...S, { color: COL.old, text: `storage (${fmt(S[0], 0)}, ${fmt(S[1], 0)})`, side: -1, h: 1.4 });
      on('b1', 'ic1', 'f1');
      if (st.road) {
        D.polyline('b2', [[0, 4400], [4000, 0]], { color: COL.new, r: 0.09 });
        D.polyline('ic2', icPoints(a, u(R), D.xMax, D.yMax), { color: C9.sell, r: 0.05 });
        D.flag('f2', ...R, { color: COL.new, text: `road (${fmt(R[0], 0)}, ${fmt(R[1], 0)})`, h: 2 });
        on('b2', 'ic2', 'f2');
      }
      rows = [row('Storage: 0.9c₁ + c₂ = 3,800 (c₁ ≤ 3,000)', `(2,533.33, 1,520)`), row('Stored 466.67, rats eat 10%', '46.67 bushels'),
        row('Road: 1.1c₁ + c₂ = 4,400', '(2,400, 1,760)', 'te'), row('Utility', `${fmt(u(S), 2)} → ${fmt(u(R), 2)}`)];
      out = 'Storage earns −10% and you cannot borrow, so the old line is kinked at the harvest. The road\'s line lies <b>outside</b> the old set everywhere except at E: better off before computing any utility.';
    } else {
      if (D.xMax !== 260) D.setRange(260, 300);
      const J = [['Job A', [120, 110], C9.cash], ['Job B (trainee)', [20, 225], COL.new]];
      J.forEach(([name, e, col], i) => {
        const id = String(i + 1), P = pv(...e, st.r), F = fv(...e, st.r);
        D.flag(i ? 'fE2' : 'fE', ...e, { color: col, text: `${name} income`, h: 1.2, side: i ? 1 : -1 });
        if (st.market) {
          const c = best(P, F);
          D.polyline('b' + id, [[0, F], [P, 0]], { color: col, r: 0.08 });
          D.polyline('ic' + id, icPoints(a, u(c), D.xMax, D.yMax), { color: col, r: 0.04, opacity: 0.6 });
          D.flag('f' + id, ...c, { color: col, text: `${name}: U = ${fmt(u(c), 2)}`, h: 2 + i * 0.8, side: i ? 1 : -1 });
          on('b' + id, 'ic' + id, 'f' + id);
          rows.push(row(`${name}: PV = ${fmt(P, 2)}`, `(${fmt(c[0], 2)}, ${fmt(c[1], 2)}), U = ${fmt(u(c), 2)}`, i ? 'te' : ''));
        } else {
          D.polyline('ic' + id, icPoints(a, u(e), D.xMax, D.yMax), { color: col, r: 0.05 });
          on('ic' + id);
          rows.push(row(`${name}: must consume its incomes`, `U = ${fmt(u(e), 2)}`, i ? '' : 'te'));
        }
        on(i ? 'fE2' : 'fE');
      });
      const pA = pv(120, 110, st.r), pB = pv(20, 225, st.r);
      out = st.market
        ? `With a capital market she simply picks the higher <b>present value</b> (${pB > pA ? 'Job B' : 'Job A'} at r = ${pct(st.r)}), whatever her tastes: it pushes her whole budget line out. The jobs tie at <b>r = 15%</b>.`
        : 'With no borrowing she is stuck at each job\'s incomes: the trainee job leaves her with $20 now (U = 52.66), so she takes <b>Job A</b> (115.90). Capital markets let people take high-PV opportunities like training.';
    }
    if (!root) return;
    root.querySelector('#s7-tab').innerHTML = rows.join('');
    root.querySelector('#s7-out').innerHTML = out;
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    root.querySelectorAll('.s7-pane').forEach((p) => (p.style.display = p.dataset.pane === mode ? '' : 'none'));
    root.querySelectorAll('[data-road]').forEach((b) => b.classList.toggle('on', (b.dataset.road === '1') === st.road));
    root.querySelectorAll('[data-mk]').forEach((b) => b.classList.toggle('on', (b.dataset.mk === '1') === st.market));
    root.querySelector('#s7-rv').textContent = pct(st.r);
  }

  return {
    group, title: 'What capital markets are worth', kicker: 'Borrowing and lending',
    view: { pos: [2, 30, 31], target: [0, 0, 2.5] },
    html: `${solButtons(5, 6)}
      <p>Being able to borrow and lend at r turns any income stream into one number: its <b>present value</b>.
      Without a market you are stuck with the timing of your income.</p>
      <div class="seg"><button data-m="village">Mountain village (P5)</button><button data-m="nino">Nino's jobs (P6)</button></div>
      <div class="s7-pane" data-pane="village">
        <p class="head">Harvests: 3,000 bushels now, 1,100 next year. Grain can be stored, but rats eat 10%. Then a road brings a world market at $1 and r = 10%.</p>
        <div class="seg small"><button data-road="0">Storage only</button><button data-road="1">With the road</button></div>
      </div>
      <div class="s7-pane" data-pane="nino">
        <p class="head">Job A pays $120 now and $110 next year; the traineeship pays $20 now and $225 next year.</p>
        <div class="seg small"><button data-mk="1">Can borrow and lend</button><button data-mk="0">No capital market</button></div>
        <label class="slider"><span>Interest rate r = <b id="s7-rv"></b></span><input id="s7-r" type="range" min="0" max="0.4" step="0.005" value="0.1"></label>
      </div>
      <table class="calc" id="s7-tab"></table>
      <p class="out" id="s7-out"></p>
      <div class="note"><b>Common mistake:</b> judging an endowment by your indifference curve through it. With a capital market you prefer any
      endowment with a <b>higher present value</b>, even one that sits below that curve.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      el.querySelectorAll('[data-road]').forEach((b) => (b.onclick = () => { st.road = b.dataset.road === '1'; render(); }));
      el.querySelectorAll('[data-mk]').forEach((b) => (b.onclick = () => { st.market = b.dataset.mk === '1'; render(); }));
      el.querySelector('#s7-r').oninput = (e) => { st.r = +e.target.value; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { if (mode === 'village') st.road = !st.road; else st.market = !st.market; render(); },
    spaceLabel: 'Toggle market',
  };
}

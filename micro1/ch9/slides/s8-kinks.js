import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Kinked labor budgets, all with U = C·R and 80 hours (PS 8, Problems 3 and 7).
// A budget is a list of pieces C = a − s·R on [r0, r1], plus single points.
const seg = (a, s, r0, r1) => ({ a, s, r0, r1 });
function best(pieces, points = []) {
  let top = null;
  const consider = (R, C, where) => { const U = C * R; if (C >= 0 && (!top || U > top.U + 1e-9)) top = { R, C, U, where }; };
  pieces.forEach((p, i) => { const R = Math.min(p.r1, Math.max(p.r0, p.a / (2 * p.s))); consider(R, p.a - p.s * R, i); });
  points.forEach(([R, C]) => consider(R, C, 'pt'));
  return top;
}
const linePts = (p) => [[p.r0, p.a - p.s * p.r0], [p.r1, p.a - p.s * p.r1]];

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 80, yMax: 1000, xLabel: 'R (leisure)', yLabel: 'C', w: 20, d: 21 });
  group.add(D.group);
  let mode = 'overtime', root = null;
  const st = { wn: 8, wot: 6, prog: 2, raise: 'both' };
  const ic = (U) => { const out = []; for (let i = 1; i <= 160; i++) { const R = 80 * i / 160, C = U / R; if (C <= D.yMax) out.push([R, C]); } return out; };
  const ids = ['b1', 'b2', 'b3', 'ic1', 'ic2', 'f1', 'f2', 'fW', 'fA', 'aL1', 'aL2', 'pt'];

  function render() {
    ids.forEach((id) => D.show(id, false));
    const show = (...xs) => xs.forEach((id) => D.show(id, true));
    let rows = [], out = '';
    const row = (k, v, c = '') => `<tr class="${c}"><td>${k}</td><td>${v}</td></tr>`;
    D.flag('fW', 80, 0, { color: C9.omega, text: 'ω: 80 hours', h: 1.2, side: -1, drop: false }); show('fW');

    if (mode === 'overtime') {
      if (D.yMax !== 1000) D.setRange(80, 1000);
      const w = 5, wn = st.wn;
      D.polyline('b1', [[0, 400], [80, 0]], { color: COL.old, r: 0.06, opacity: 0.6 });
      D.flag('fA', 40, 200, { color: COL.old, text: 'A: L = 40 at $5', side: -1, h: 1.3 }); show('b1', 'fA');
      const raise = best([seg(80 * wn, wn, 0, 80)]);
      const ot = best([seg(400, w, 40, 80), seg(200 + 40 * wn, wn, 0, 40)]);
      if (st.raise !== 'ot') {
        D.polyline('b2', [[0, 80 * wn], [80, 0]], { color: C9.cash, r: 0.08 });
        D.polyline('ic1', ic(raise.U), { color: C9.cash, r: 0.04, opacity: 0.6 });
        D.flag('f1', raise.R, raise.C, { color: C9.cash, text: `raise: L = ${fmt(80 - raise.R, 1)}`, h: 2.4 });
        D.arrow('aL1', 80, raise.R, 0, { color: C9.cash, text: `raise: L = ${fmt(80 - raise.R, 1)}` });
        show('b2', 'ic1', 'f1', 'aL1');
      }
      if (st.raise !== 'raise') {
        D.polyline('b3', [[0, 200 + 40 * wn], [40, 200], [80, 0]], { color: COL.new, r: 0.09 });
        D.polyline('ic2', ic(ot.U), { color: COL.new, r: 0.04, opacity: 0.6 });
        D.flag('f2', ot.R, ot.C, { color: COL.new, text: `overtime: L = ${fmt(80 - ot.R, 1)}`, h: 1.8, side: -1 });
        D.arrow('aL2', 80, ot.R, 1, { color: COL.new, text: `overtime: L = ${fmt(80 - ot.R, 1)}` });
        show('b3', 'ic2', 'f2', 'aL2');
      }
      rows = [row('Straight raise to w′ (pivot around ω)', `L = ${fmt(80 - raise.R, 2)}`), row('Overtime w′ beyond 40 h (pivot around A)', `L = ${fmt(80 - ot.R, 2)}`, 'te')];
      out = `A straight raise swings the line around <span class="c-omega">ω</span>: substitution and endowment income effects (here they cancel, L stays 40).
        Overtime swings it around <b>A</b>: A stays affordable, nothing else is gained, so it is a <b>pure substitution effect</b> and labor must rise.`;
    }

    if (mode === 'wendy') {
      if (D.yMax !== 800) D.setRange(80, 800);
      const wot = st.wot;
      const mac = best([seg(400, 5, 0, 80)]);
      const wen = best([seg(320, 4, 40, 80), seg(160 + 40 * wot, wot, 0, 40)]);
      D.polyline('b1', [[0, 400], [80, 0]], { color: C9.cash, r: 0.06 });
      D.polyline('ic1', ic(mac.U), { color: C9.cash, r: 0.04, opacity: 0.6 });
      D.flag('f1', mac.R, mac.C, { color: C9.cash, text: 'Mac: L = 40, U = 8,000', h: 2.3, side: -1 });
      D.polyline('b3', [[0, 160 + 40 * wot], [40, 160], [80, 0]], { color: COL.new, r: 0.09 });
      D.polyline('ic2', ic(wen.U), { color: wen.U >= mac.U - 1e-6 ? C9.sell : C9.bad, r: 0.05 });
      D.flag('f2', wen.R, wen.C, { color: COL.new, text: `Wendy: L = ${fmt(80 - wen.R, 2)}`, h: 1.6 });
      show('b1', 'ic1', 'f1', 'b3', 'ic2', 'f2');
      rows = [row('Mac: C + 5R = 400', 'L = 40, U = 8,000'),
        row(`Wendy, base: C + 4R = 320 (R ≥ 40)`, 'kink: U = 6,400'),
        row(`Wendy, overtime: C + ${fmt(wot)}R = ${fmt(160 + 40 * wot)} (R &lt; 40)`, `L = ${fmt(80 - wen.R, 2)}, U = ${fmt(wen.U, 2)}`, 'te')];
      out = wen.U >= 8000 - 0.5 ? 'At this overtime wage Wendy\'s job is <b>at least as good</b> as Mac\'s.'
        : `Mac has the better job (8,000 &gt; ${fmt(wen.U, 2)}). To match him, Wendy needs w<sub>ot</sub>² − 12w<sub>ot</sub> + 16 = 0: <b>w<sub>ot</sub> = 6 + 2√5 ≈ $10.47</b>.`;
    }

    if (mode === 'george') {
      if (D.yMax !== 450) D.setRange(80, 450);
      let pieces, points = [], path;
      if (st.prog === 1) { pieces = [seg(400, 5, 0, 80)]; path = [[0, 400], [80, 0]]; }
      if (st.prog === 2) { pieces = [seg(500, 5, 60, 80), seg(350, 2.5, 0, 60)]; path = [[0, 350], [60, 200], [80, 100], [80, 0]]; }
      if (st.prog === 3) { pieces = [seg(200, 2.5, 0, 79.999)]; points = [[80, 100]]; path = [[0, 200], [80, 0]]; }
      const g = best(pieces, points);
      D.polyline('b3', path, { color: COL.new, r: 0.09 });
      D.polyline('ic2', ic(g.U), { color: COL.comp, r: 0.05 });
      D.flag('f2', g.R, g.C, { color: COL.comp, text: `${g.where === 'pt' ? 'don\'t work, take $100: ' : ''}L = ${fmt(80 - g.R, 1)}, U = ${fmt(g.U, 0)}`, h: 1.6, side: g.R > 70 ? -1 : 1 });
      D.arrow('aL2', 80, g.R, 0, { color: COL.new, text: `L = ${fmt(80 - g.R, 1)}` });
      show('b3', 'ic2', 'f2', 'aL2');
      const T = {
        1: [row('C + 5R = 400', 'R = 40, L = 40, U = 8,000', 'te')],
        2: [row('R ≥ 60: C + 5R = 500', 'wants R = 50 → kink'), row('R ≤ 60: C + 2.5R = 350', 'wants R = 70 → kink'), row('Kink R = 60, C = 200', 'L = 20, U = 12,000', 'te')],
        3: [row('Not working: (80, 100)', 'U = 8,000'), row('Working: C + 2.5R = 200', 'R = 40, U = 4,000'), row('Best', 'L = 0', 'te')],
      };
      rows = T[st.prog];
      out = { 1: 'No program: the baseline, 40 hours.', 2: '$100 grant, no tax on the first $100 earned, 50% above: the budget kinks at L = 20 and George stops right there.',
        3: '$100 only if he does not work, and a 50% tax on wages: working at all costs him the $100. <b>L = 0</b>: this program discourages work the most.' }[st.prog];
    }
    if (!root) return;
    root.querySelector('#s8-tab').innerHTML = rows.join('');
    root.querySelector('#s8-out').innerHTML = out;
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    root.querySelectorAll('.s8-pane').forEach((p) => (p.style.display = p.dataset.pane === mode ? '' : 'none'));
    root.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', b.dataset.r === st.raise));
    root.querySelectorAll('[data-g]').forEach((b) => b.classList.toggle('on', +b.dataset.g === st.prog));
    root.querySelector('#s8-wnv').textContent = fmt(st.wn); root.querySelector('#s8-wotv').textContent = fmt(st.wot);
  }

  return {
    group, title: 'Kinked budget lines', kicker: 'Overtime and welfare',
    view: { pos: [2, 30, 31], target: [0, 0, 3] },
    html: `${solButtons(3, 7)}
      <p>Real wage schemes often pay different rates for different hours, so the budget line has a <b>kink</b>. Same rule as always:
      find the highest indifference curve the line touches, and check the corners.</p>
      <div class="seg"><button data-m="overtime">Overtime vs raise</button><button data-m="wendy">Wendy vs Mac (P3)</button><button data-m="george">George (P7)</button></div>
      <div class="s8-pane" data-pane="overtime">
        <div class="seg small"><button data-r="raise">Straight raise</button><button data-r="ot">Overtime only</button><button data-r="both">Compare</button></div>
        <label class="slider"><span>New wage w′ = <b id="s8-wnv"></b> (base $5, Mac works 40 h)</span><input id="s8-wn" type="range" min="5" max="12" step="0.1" value="8"></label>
      </div>
      <div class="s8-pane" data-pane="wendy">
        <label class="slider"><span>Wendy's overtime wage = <b id="s8-wotv"></b> ($4 for the first 40 h)</span><input id="s8-wot" type="range" min="4" max="14" step="0.01" value="6"></label>
      </div>
      <div class="s8-pane" data-pane="george">
        <div class="seg small"><button data-g="1">1: no program</button><button data-g="2">2: grant + tax</button><button data-g="3">3: welfare cliff</button></div>
      </div>
      <table class="calc" id="s8-tab"></table>
      <p class="out" id="s8-out"></p>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { st.raise = b.dataset.r; render(); }));
      el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { st.prog = +b.dataset.g; render(); }));
      el.querySelector('#s8-wn').oninput = (e) => { st.wn = +e.target.value; render(); };
      el.querySelector('#s8-wot').oninput = (e) => { st.wot = +e.target.value; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { const k = ['overtime', 'wendy', 'george']; mode = k[(k.indexOf(mode) + 1) % 3]; render(); },
    spaceLabel: 'Next case',
  };
}

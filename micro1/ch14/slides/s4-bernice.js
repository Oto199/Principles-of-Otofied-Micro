import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C14, phoneView } from '../kit.js';

// PS 11, Problem 2 (Bernice): u = min{x, y}, p = (2, 1), m = 12; p_x rises to 3.
const STEPS = [
  ['Start', 'p = (2, 1), m = 12. She buys x = y: 3x = 12, so A = (4, 4), u = 4.'],
  ['Earrings cost $3', 'New line 3x + y = 12: 4x = 12, so C = (3, 3), u = 3.'],
  ['EV: old prices, new utility', 'At p = (2, 1), reaching u = 3 needs bundle (3, 3) and income 2·3 + 3 = $9. She would pay 12 − 9 = $3 to avoid the rise.'],
  ['CV: new prices, old utility', 'At p = (3, 1), reaching u = 4 needs bundle (4, 4) and income 3·4 + 4 = $16. She needs 16 − 12 = $4 more.'],
  ['Compare with ΔCS', 'Demand x = m/(p_x + 1). ΔCS = ∫₂³ 12/(p + 1) dp = 12 ln(4/3) ≈ $3.45, between EV and CV.'],
];

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 9, yMax: 17, xLabel: 'x (earrings)', yLabel: 'y ($)', w: 15, d: 21 });
  group.add(D.group);
  let stage = 0, root = null;
  const L = (id, c, color, o = 0.8) => {
    const pts = [];
    for (let i = 0; i <= 30; i++) pts.push([c, D.yMax - (D.yMax - c) * i / 30]);
    for (let i = 1; i <= 30; i++) pts.push([c + (D.xMax - c) * i / 30, c]);
    return D.polyline(id, pts, { color, r: 0.045, opacity: o });
  };

  function render() {
    D.polyline('diag', [[0, 0], [9, 9]], { color: '#94a3b8', r: 0.025, dashed: true, opacity: 0.35 });
    D.budget('b0', 2, 1, 12, { color: COL.old, text: '2x + y = 12', at: 0.15 });
    L('ic4', 4, COL.ic); D.flag('fA', 4, 4, { color: COL.old, text: 'A (4, 4)', h: 1.5, side: -1 });
    D.budget('b1', 3, 1, 12, { color: COL.new, text: '3x + y = 12', at: 0.2 });
    L('ic3', 3, COL.icNew); D.flag('fC', 3, 3, { color: COL.new, text: 'C (3, 3)', h: 2.4, side: -1 });
    D.budget('bev', 2, 1, 9, { color: C14.ev, dashed: true, text: 'EV line: 2x + y = 9', at: 0.78 });
    D.budget('bcv', 3, 1, 16, { color: C14.cv, dashed: true, text: 'CV line: 3x + y = 16', at: 0.12 });
    const vis = { b1: 1, ic3: 1, fC: 1, bev: 2, bcv: 3 };
    Object.entries(vis).forEach(([id, s]) => D.show(id, stage >= s));
    if (!root) return;
    root.querySelectorAll('.step').forEach((el, i) => { el.classList.toggle('on', i === stage); el.classList.toggle('done', i < stage); });
    const w = (v) => `${(v / 4) * 100}%`;
    root.querySelector('#s4-hb').innerHTML = [['EV', 3, C14.ev, 2], ['ΔCS', 12 * Math.log(4 / 3), C14.dcs, 4], ['CV', 4, C14.cv, 3]]
      .map(([n, v, c, s]) => `<div><span style="color:${c}">${n}</span><i style="width:${stage >= s ? w(v) : '0%'};background:${c}"></i><b>${stage >= s ? '$' + fmt(v, 2) : '?'}</b></div>`).join('');
    root.querySelector('#s4-go-l').textContent = stage < 4 ? `Next: ${STEPS[stage + 1][0]}` : 'Start over';
  }
  function advance() { stage = (stage + 1) % 5; render(); }
  render();

  return {
    group, title: 'Compensating vs equivalent variation', kicker: 'CV and EV',
    view: phoneView({ pos: [5, 27, 22], target: [1.5, 0, 0.8] }),
    html: `
      <div><button class="sl" data-sol="2">Full solution: Problem 2 →</button></div>
      <p>Consumer's surplus is exact only without income effects. In general we measure a price change in <b>money</b> two ways:</p>
      <p><span class="c-ev">EV</span>, the <b>equivalent</b> variation: at the <b>old</b> prices, the income change that is as good as the price change.
      <span class="c-cv">CV</span>, the <b>compensating</b> variation: at the <b>new</b> prices, the income change that gets her back to her old utility.</p>
      <p class="head"><b>PS 11, Problem 2:</b> Bernice, u = min{x, y}: earrings and dollars are perfect complements.</p>
      <ol class="steps">${STEPS.map(([t, d], i) => `<li class="step"><b>${i}. ${t}</b><span>${d}</span></li>`).join('')}</ol>
      <button class="btn" id="s4-go"><span id="s4-go-l"></span><kbd>Space</kbd></button>
      <div class="hb" id="s4-hb"></div>
      <div class="note">A price <b>rise</b> hurts, so for a normal good <b>|EV| &lt; |ΔCS| &lt; |CV|</b>: 3 &lt; 3.45 &lt; 4.
      In the problem set the lines are inked: blue = new budget, red = the EV line, black = the CV line.</div>`,
    mount(el) {
      root = el;
      el.querySelector('#s4-go').onclick = advance;
      el.querySelectorAll('.step').forEach((s, i) => { s.style.cursor = 'pointer'; s.onclick = () => { stage = i; render(); }; });
      render();
    },
    leave() { root = null; },
    space: advance, spaceLabel: 'Next stage',
  };
}

import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C14, slab, bandPts, partsUI, phoneView } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 4: u = xy, m = 40, p_x = 1, p_y falls 2 → 1.
// Left: the (x, y) diagram with the CV and EV budget lines. Right: demand y = 20/p_y and the ΔCS band.
const CV = 40 - 20 * Math.SQRT2, EV = 40 * Math.SQRT2 - 40, DCS = 20 * Math.LN2;

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 60, yMax: 45, xLabel: 'x', yLabel: 'y', w: 15, d: 12 });
  D.group.position.x = -6.5;
  const E = new Diagram({ xMax: 40, yMax: 3, xLabel: 'y', yLabel: 'p_y', w: 10, d: 9 });
  E.group.position.set(8.5, 0, 1.5);
  group.add(D.group, E.group);
  let part = 0, root = null;
  const ic = (id, u, color) => {
    const pts = []; const x0 = u / D.yMax;
    for (let i = 0; i <= 90; i++) { const x = x0 * Math.pow(D.xMax / x0, i / 90); pts.push([x, u / x]); }
    return D.polyline(id, pts, { color, r: 0.05, opacity: 0.85 });
  };
  D.budget('b0', 1, 2, 40, { color: COL.old, text: 'x + 2y = 40', at: 0.72 });
  D.budget('b1', 1, 1, 40, { color: COL.new, text: 'x + y = 40', at: 0.15 });
  ic('ic1', 200, COL.ic); ic('ic2', 400, COL.icNew);
  D.flag('fA', 20, 10, { color: COL.old, text: 'A (20, 10), u = 200', h: 1.3 });
  D.flag('fB', 20, 20, { color: COL.new, text: 'B (20, 20), u = 400', h: 2.2 });
  const m1 = 20 * Math.SQRT2, m2 = 40 * Math.SQRT2;
  D.budget('bcv', 1, 1, m1, { color: C14.cv, dashed: true, text: `CV line: x + y = ${fmt(m1, 2)}`, at: 0.12 });
  D.flag('fcv', m1 / 2, m1 / 2, { color: C14.cv, text: `(${fmt(m1 / 2, 2)}, ${fmt(m1 / 2, 2)})`, h: 1.6, side: -1 });
  D.budget('bev', 1, 2, m2, { color: C14.ev, dashed: true, text: `EV line: x + 2y = ${fmt(m2, 2)}`, at: 0.9 });
  D.flag('fev', m2 / 2, m2 / 4, { color: C14.ev, text: `(${fmt(m2 / 2, 2)}, ${fmt(m2 / 4, 2)})`, h: 1.6 });
  const dem = []; for (let i = 0; i <= 80; i++) { const p = 0.5 + 2.5 * i / 80; dem.push([20 / p, p]); }
  E.polyline('dem', dem, { color: C14.demand, r: 0.06 });
  E.flag('lab', 34, 0.75, { color: C14.demand, text: 'y = 20/p<sub>y</sub>', h: 1, drop: false });
  slab(E, 'band', bandPts((p) => 20 / p, 1, 2), { color: C14.dcs, h: 0.3, text: `ΔCS = ${fmt(DCS, 2)}` });
  E.flag('f0', 10, 2, { color: COL.old, text: 'y = 10 at 2', h: 1.2 });
  E.flag('f1', 20, 1, { color: COL.new, text: 'y = 20 at 1', h: 2 });

  function render() {
    const s = part;
    D.show('bcv', s === 2 || s === 4); D.show('fcv', s === 2 || s === 4);
    D.show('bev', s >= 3); D.show('fev', s >= 3);
    E.group.visible = s === 1 || s === 4;
    if (!root) return;
    const w = (v) => `${(v / 17) * 100}%`;
    root.querySelector('#p4-hb').innerHTML = [['CV', CV, C14.cv, 2], ['ΔCS', DCS, C14.dcs, 1], ['EV', EV, C14.ev, 3]]
      .map(([n, v, c, k]) => `<div><span style="color:${c}">${n}</span><i style="width:${s >= k ? w(v) : '0%'};background:${c}"></i><b>${s >= k ? '$' + fmt(v, 2) : '?'}</b></div>`).join('');
  }
  const UI = partsUI(PS[3], (i) => { part = i; render(); });
  render();

  return {
    group, title: 'Problem 4: Cobb-Douglas price drop', kicker: 'P4 · Cobb-Douglas',
    view: phoneView({ pos: [2, 27, 24], target: [1.2, 0, 1.2] }),
    html: `${UI.html}<div class="hb" id="p4-hb"></div>`,
    mount(el) { root = el; UI.mount(el); render(); },
    leave() { root = null; UI.leave(); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

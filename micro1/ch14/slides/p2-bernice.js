import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C14, slab, bandPts, partsUI, phoneView } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 2 (Bernice): u = min{x, y}, p = (2, 1), m = 12; p_x rises to 3.
// Left: bundles and budget lines (blue = new, red = EV line, black = CV line in the problem set). Right: demand x = 12/(p + 1).
const EV = 3, CV = 4, DCS = 12 * Math.log(4 / 3);

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 9, yMax: 17, xLabel: 'x (earrings)', yLabel: 'y ($)', w: 14, d: 17 });
  D.group.position.x = -6;
  const E = new Diagram({ xMax: 6, yMax: 5, xLabel: 'x', yLabel: 'p_x', w: 10, d: 10 });
  E.group.position.set(9.5, 0, 2);
  group.add(D.group, E.group);
  let part = 0, root = null;
  const L = (id, c, color) => {
    const pts = [];
    for (let i = 0; i <= 30; i++) pts.push([c, D.yMax - (D.yMax - c) * i / 30]);
    for (let i = 1; i <= 30; i++) pts.push([c + (D.xMax - c) * i / 30, c]);
    return D.polyline(id, pts, { color, r: 0.045, opacity: 0.85 });
  };
  D.polyline('diag', [[0, 0], [9, 9]], { color: '#94a3b8', r: 0.025, dashed: true, opacity: 0.35 });
  D.budget('b0', 2, 1, 12, { color: COL.old, text: '2x + y = 12', at: 0.2 });
  L('ic4', 4, COL.ic); L('ic3', 3, COL.icNew);
  D.budget('b1', 3, 1, 12, { color: C14.ps, text: 'blue: 3x + y = 12', at: 0.55 });
  D.budget('bev', 2, 1, 9, { color: C14.dwl, dashed: true, text: 'red: 2x + y = 9', at: 0.88 });
  D.budget('bcv', 3, 1, 16, { color: '#e2e8f0', dashed: true, text: 'black: 3x + y = 16', at: 0.14 });
  const dem = []; for (let i = 0; i <= 80; i++) { const p = 0.2 + 4.8 * i / 80; dem.push([12 / (p + 1), p]); }
  E.polyline('dem', dem, { color: C14.demand, r: 0.06 });
  E.flag('lab', 5.2, 1.4, { color: C14.demand, text: 'x = 12/(p<sub>x</sub> + 1)', h: 1, drop: false });

  function render() {
    const s = part;
    D.flag('fA', 4, 4, { color: COL.old, text: 'A (4, 4)', h: 1.2, side: 1 });
    D.flag('fC', 3, 3, { color: C14.ps, text: 'C (3, 3)', h: 3, side: -1 });
    const vis = { ic3: 1, b1: 1, fC: 1, bev: 2, bcv: 4 };
    Object.entries(vis).forEach(([id, k]) => D.show(id, s >= k));
    if (s >= 6) {
      slab(E, 'band', bandPts((p) => 12 / (p + 1), 2, 3), { color: C14.dcs, h: 0.3, text: `|ΔCS| = ${fmt(DCS, 2)}` });
      E.flag('f0', 4, 2, { color: '#e2e8f0', text: 'x = 4 at 2', h: 1.2 });
      E.flag('f1', 3, 3, { color: C14.dcs, text: 'x = 3 at 3', h: 2 });
    } else ['band', 'f0', 'f1'].forEach((id) => E.clear(id));
    E.group.visible = s >= 6; D.group.position.x = s >= 6 ? -6 : -1.5;
    if (!root) return;
    const w = (v) => `${(v / 4) * 100}%`;
    root.querySelector('#p2-hb').innerHTML = [['|EV|', EV, C14.ev, 3], ['|ΔCS|', DCS, C14.dcs, 6], ['|CV|', CV, C14.cv, 5]]
      .map(([n, v, c, k]) => `<div><span style="color:${c}">${n}</span><i style="width:${s >= k ? w(v) : '0%'};background:${c}"></i><b>${s >= k ? '$' + fmt(v, 2) : '?'}</b></div>`).join('');
  }
  const UI = partsUI(PS[1], (i) => { part = i; render(); });
  render();

  return {
    group, title: 'Problem 2: Bernice\'s earrings', kicker: 'P2 · Bernice',
    view: phoneView({ pos: [2, 31, 22], target: [1.5, 0, 1] }),
    html: `${UI.html}<div class="hb" id="p2-hb"></div>`,
    mount(el) { root = el; UI.mount(el); render(); },
    leave() { root = null; UI.leave(); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

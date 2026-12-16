import * as THREE from 'three';
import { Diagram, COL, fmt, sgn } from '../../shared/map.js';
import { solButtons } from '../../shared/solutions.js';

// Corner cases from Problem set 7: cigarettes (P3), Maude's flowers (P6).
const CASES = {
  quasi: {
    tab: 'Quasilinear', x: 'C', y: 'G', xMax: 3, yMax: 12, xLab: 'cigarettes C', yLab: 'other goods G',
    old: [1, 1, 10], neu: [2, 1, 10], comp: [2, 1, 11],
    A: [1, 9], B: [0.5, 10], C: [0.5, 9],
    ics: [{ pts: (n) => curve(0.04, 3, n, (c) => 9 - Math.log(c)), color: COL.ic }, { pts: (n) => curve(0.04, 3, n, (c) => 9 + Math.log(0.5) - Math.log(c)), color: COL.icNew }],
    head: 'u = ln C + G, m = 10 · tax t = 1: p<sub>C</sub> 1 → 2 (PS 7, Problem 3)',
    text: 'Indifference curves are <b>vertical shifts</b> of each other: income changes only G. So the <span class="c-ie">income effect is zero</span> and the whole drop in cigarettes (1 → 0.5) is <span class="c-se">substitution</span>.',
    extra: 'Compensating the consumer: Slutsky transfer = 1 (keeps (1, 9) affordable), Hicksian transfer = ln 2 ≈ 0.693 (keeps u = 9), tax revenue = 0.5. Order: 0.5 < 0.693 < 1.',
  },
  comp: {
    tab: 'Perfect complements', x: 'd', y: 'h', xMax: 42, yMax: 30, xLab: 'delphiniums d', yLab: 'hollyhocks h',
    old: [4, 5, 120], neu: [3, 5, 120], comp: [3, 5, 106.667],
    A: [13.333, 13.333], B: [13.333, 13.333], C: [15, 15],
    ics: [{ pts: () => L(13.333, 42, 30), color: COL.ic }, { pts: () => L(15, 42, 30), color: COL.icNew }],
    head: 'u = min{d, h}, m = 120 · p<sub>d</sub> 4 → 3, p<sub>h</sub> = 5 (PS 7, Problem 6c)',
    text: 'L-shaped indifference curves: pivoting the budget around the kink leaves the best bundle at the kink. <span class="c-se">Substitution effect = 0</span>; everything (13.33 → 15) is <span class="c-ie">income effect</span>.',
    extra: 'General rule: with perfect complements the substitution effect is always zero.',
  },
  stay: {
    tab: 'Substitutes (stay)', x: 'd', y: 'h', xMax: 42, yMax: 30, xLab: 'delphiniums d', yLab: 'hollyhocks h',
    old: [4, 5, 120], neu: [3, 5, 120], comp: [3, 5, 90],
    A: [30, 0], B: [30, 0], C: [40, 0],
    ics: [{ pts: () => [[0, 30], [30, 0]], color: COL.ic }, { pts: () => [[10, 30], [40, 0]], color: COL.icNew }],
    head: 'u = d + h, m = 120 · p<sub>d</sub> 4 → 3, p<sub>h</sub> = 5 (PS 7, Problem 6a)',
    text: 'Maude only buys the cheaper flower and stays at the same corner. Pivoting around (30, 0) keeps her at 30, so the <span class="c-se">substitution effect is 0</span>: all 10 extra delphiniums are <span class="c-ie">income effect</span>.',
    extra: 'Perfect substitutes: if she stays at the same corner, the change is pure income effect.',
  },
  swap: {
    tab: 'Substitutes (switch)', x: 'd', y: 'h', xMax: 42, yMax: 45, xLab: 'delphiniums d', yLab: 'hollyhocks h',
    old: [4, 5, 120], neu: [4, 3, 120], comp: [4, 3, 120],
    A: [30, 0], B: [0, 40], C: [0, 40],
    ics: [{ pts: () => [[0, 30], [30, 0]], color: COL.ic }, { pts: () => [[0, 40], [40, 0]], color: COL.icNew }],
    head: 'u = d + h, m = 120 · p<sub>h</sub> 5 → 3, p<sub>d</sub> = 4 (PS 7, Problem 6b)',
    text: 'Now hollyhocks become cheaper and Maude jumps to the other corner. The pivoted line through (30, 0) is the new budget itself, so the whole change (d: 30 → 0) is <span class="c-se">substitution</span>; <span class="c-ie">income effect = 0</span>.',
    extra: 'Perfect substitutes: if she switches corners, the change is pure substitution.',
  },
};
function curve(x0, x1, n, f) { const o = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; o.push([x, f(x)]); } return o; }
function L(k, xMax, yMax) { return [[k, yMax], [k, k], [xMax, k]]; }

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 3, yMax: 12 });
  group.add(D.group);
  let key = 'quasi', root = null;

  function render() {
    const c = CASES[key];
    D.setRange(c.xMax, c.yMax, c.xLab, c.yLab);
    D.budget('b0', ...c.old, { color: COL.old, text: 'original', at: 0.2 });
    D.budget('b1', ...c.neu, { color: COL.new, text: 'new price', at: 0.75 });
    D.budget('bc', ...c.comp, { color: COL.comp, dashed: true, text: 'pivoted', at: 0.45 });
    c.ics.forEach((ic, i) => D.polyline('ic' + i, ic.pts(120), { color: ic.color, r: 0.05, opacity: i ? 0.75 : 1 }));
    const same = (p, q) => Math.abs(p[0] - q[0]) < 1e-6 && Math.abs(p[1] - q[1]) < 1e-6;
    D.flag('fA', ...c.A, { color: COL.old, text: same(c.A, c.B) ? 'A = B' : 'A', h: 1.7 });
    D.flag('fC', ...c.C, { color: COL.new, text: same(c.B, c.C) ? 'B = C' : 'C', h: 2.4, side: -1 });
    if (!same(c.A, c.B) && !same(c.B, c.C)) D.flag('fB', ...c.B, { color: COL.comp, text: 'B', h: 3.1 });
    else D.clear('fB');
    const SE = c.B[0] - c.A[0], IE = c.C[0] - c.B[0], TE = c.C[0] - c.A[0];
    D.arrow('aSE', c.A[0], c.B[0], 0, { color: COL.se, text: `Δ${c.x}<sup>s</sup> = ${sgn(SE)}` });
    D.arrow('aIE', c.B[0], c.C[0], 1, { color: COL.ie, text: `Δ${c.x}<sup>n</sup> = ${sgn(IE)}` });
    D.arrow('aTE', c.A[0], c.C[0], 2, { color: COL.te, text: `Δ${c.x} = ${sgn(TE)}` });
    if (!root) return;
    root.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === key));
    root.querySelector('#s4-head').innerHTML = c.head;
    root.querySelector('#s4-text').innerHTML = c.text;
    root.querySelector('#s4-extra').innerHTML = c.extra;
    root.querySelector('#s4-pts').innerHTML = `A = (${fmt(c.A[0])}, ${fmt(c.A[1])}) · B = (${fmt(c.B[0])}, ${fmt(c.B[1])}) · C = (${fmt(c.C[0])}, ${fmt(c.C[1])})`;
  }

  const keys = Object.keys(CASES);
  return {
    group, title: 'Special preferences, extreme answers', kicker: 'Corner cases',
    view: { pos: [2, 29, 31], target: [0, 0, 3.2] },
    html: `${solButtons(3, 6)}
      <div class="seg wrap">${keys.map((k) => `<button data-k="${k}">${CASES[k].tab}</button>`).join('')}</div>
      <p class="head" id="s4-head"></p>
      <p id="s4-text"></p>
      <p class="pts" id="s4-pts"></p>
      <div class="note" id="s4-extra"></div>
      <div class="legend"><span class="c-old">━ original</span><span class="c-new">━ new price</span><span class="c-comp">┅ pivoted (m′)</span></div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { key = b.dataset.k; render(); }));
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { key = keys[(keys.indexOf(key) + 1) % keys.length]; render(); },
    spaceLabel: 'Next case',
  };
}

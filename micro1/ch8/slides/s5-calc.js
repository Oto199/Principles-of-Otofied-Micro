import * as THREE from 'three';
import { Diagram, Decomp, cd, fmt, sgn } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { classify } from './s3-types.js';
import { solButtons } from '../../shared/solutions.js';

const PRESETS = {
  lecture: { mode: 'cd', a: 0.5, m: 100, px: 1, py: 1, px2: 2, label: 'Lecture 7', xn: 'x', yn: 'y' },
  p2: { mode: 'cd', a: 1 / 3, m: 15, px: 2, py: 1, px2: 4, label: 'PS 7 · Problem 2', xn: 'x₁', yn: 'x₂' },
  p5: { mode: 'cd', a: 0.5, m: 40, px: 2, py: 1, px2: 1, label: 'PS 7 · Problem 5 (bananas)', xn: 'bananas', yn: 'apples' },
  tekla: { mode: 'lin', al: 0.05, be: 5.15, m: 419, px: 3, px2: 4, label: 'PS 7 · Problem 1 (Tekla)' },
};
function niceCeil(v) {
  const p = 10 ** Math.floor(Math.log10(v)), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 160, w: 20, d: 22 });
  const view = new Decomp(D);
  const bars = new EffectBars();
  bars.group.position.set(0, 0, 2);
  group.add(D.group, bars.group);
  let S = { ...PRESETS.lecture }, preset = 'lecture', hicks = false, root = null;

  const row = (k, v, cls = '') => `<tr class="${cls}"><td>${k}</td><td>${v}</td></tr>`;

  function compute() {
    if (S.mode === 'cd') {
      const r = cd(S);
      D.setRange(niceCeil(Math.max(r.A[0], r.C[0], r.B[0], S.m / S.px, S.m / S.px2) * 1.1),
        niceCeil(Math.max(S.m / S.py, r.m2 / S.py, r.mh / S.py) * 1.05), S.xn || 'x', S.yn || 'y');
      view.D.xName = 'x';
      view.draw(r, { hicks });
      const c = classify(S.px2 - S.px, r.IE, r.TE);
      return { c, rows: [
        row('Demand', `x = ${fmt(S.a, 3)}·m/p<sub>x</sub>, &nbsp;y = ${fmt(1 - S.a, 3)}·m/p<sub>y</sub>`),
        row('A: x* (original)', `${fmt(r.A[0], 3)} &nbsp;(y* = ${fmt(r.A[1], 3)})`),
        row('m′ = p<sub>x</sub>′x* + p<sub>y</sub>y*', `${fmt(S.px2)}·${fmt(r.A[0], 3)} + ${fmt(S.py)}·${fmt(r.A[1], 3)} = <b>${fmt(r.m2, 3)}</b>`),
        row('B: x<sub>s</sub> at (p<sub>x</sub>′, m′)', fmt(r.B[0], 3)),
        row('C: x** at (p<sub>x</sub>′, m)', fmt(r.C[0], 3)),
        row('Substitution Δx<sup>s</sup>', sgn(r.SE, 3), 'se'),
        row('Income Δx<sup>n</sup>', sgn(r.IE, 3), 'ie'),
        row('Total Δx', sgn(r.TE, 3), 'te'),
        row('Hicks: m<sub>h</sub> (same utility)', fmt(r.mh, 3), 'h'),
        row('Hicks: x<sub>h</sub> · SE · IE', `${fmt(r.H[0], 3)} · ${sgn(r.hSE, 3)} · ${sgn(r.hIE, 3)}`, 'h'),
      ] };
    }
    const x = (m, p) => S.al * m - S.be * p;
    const xs0 = x(S.m, S.px), xc = x(S.m, S.px2), dm = xs0 * (S.px2 - S.px), m2 = S.m + dm, xsl = x(m2, S.px2);
    const SE = xsl - xs0, IE = xc - xsl, TE = xc - xs0;
    bars.set([SE, IE, TE], { digits: 3 });
    const c = classify(S.px2 - S.px, IE, TE);
    return { c, rows: [
      row('Demand', `x = ${fmt(S.al, 3)}·m − ${fmt(S.be, 3)}·p<sub>x</sub>`),
      row('x* = x(p<sub>x</sub>, m)', fmt(xs0, 3)),
      row('x** = x(p<sub>x</sub>′, m)', fmt(xc, 3)),
      row('Δm = x*·Δp<sub>x</sub>', `${fmt(xs0, 3)}·${fmt(S.px2 - S.px)} = ${fmt(dm, 3)} &nbsp;→ m′ = <b>${fmt(m2, 3)}</b>`),
      row('x<sub>s</sub> = x(p<sub>x</sub>′, m′)', fmt(xsl, 3)),
      row('Substitution Δx<sup>s</sup>', sgn(SE, 3), 'se'),
      row('Income Δx<sup>n</sup>', sgn(IE, 3), 'ie'),
      row('Total Δx', sgn(TE, 3), 'te'),
      row('Check: −(∂x/∂m)·Δm', `−${fmt(S.al, 3)}·${fmt(dm, 3)} = ${sgn(-S.al * dm, 3)} ✓`, 'h'),
    ] };
  }

  function render() {
    D.group.visible = S.mode === 'cd'; bars.group.visible = S.mode === 'lin';
    const out = compute();
    if (!root) return;
    root.querySelectorAll('[data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === preset));
    root.querySelector('#s5-cd').style.display = S.mode === 'cd' ? '' : 'none';
    root.querySelector('#s5-lin').style.display = S.mode === 'lin' ? '' : 'none';
    root.querySelectorAll('[data-f]').forEach((inp) => { if (document.activeElement !== inp && S[inp.dataset.f] !== undefined) inp.value = +(+S[inp.dataset.f]).toFixed(4); });
    root.querySelector('#s5-tab').innerHTML = out.rows.join('');
    const b = root.querySelector('#s5-kind'); b.className = 'badge ' + out.c.cls; b.textContent = out.c.kind;
  }

  const field = (f, lab, step = 'any') => `<label class="fld"><span>${lab}</span><input data-f="${f}" type="number" step="${step}"></label>`;
  return {
    group, title: 'Slutsky calculator', kicker: 'Try any numbers',
    view: { pos: [2, 29, 31], target: [0, 0, 3.2] },
    html: `${solButtons(1, 2)}
      <div class="seg wrap">${Object.entries(PRESETS).map(([k, p]) => `<button data-p="${k}">${p.label}</button>`).join('')}</div>
      <div class="fields" id="s5-cd">
        <div class="hint2">Cobb-Douglas u = x<sup>a</sup>y<sup>1−a</sup></div>
        ${field('a', 'a')}${field('m', 'm')}${field('px', 'p<sub>x</sub>')}${field('py', 'p<sub>y</sub>')}${field('px2', 'new p<sub>x</sub>′')}
        <label class="chk"><input type="checkbox" id="s5-h"> show the Hicksian decomposition</label>
      </div>
      <div class="fields" id="s5-lin">
        <div class="hint2">Linear demand x = α·m − β·p<sub>x</sub></div>
        ${field('al', 'α')}${field('be', 'β')}${field('m', 'm')}${field('px', 'p<sub>x</sub>')}${field('px2', 'new p<sub>x</sub>′')}
      </div>
      <table class="calc" id="s5-tab"></table>
      <div class="kind"><span id="s5-kind" class="badge"></span></div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { preset = b.dataset.p; S = { ...PRESETS[preset] }; render(); }));
      el.querySelectorAll('[data-f]').forEach((inp) => (inp.oninput = () => {
        const v = +inp.value; if (!(v > 0) && inp.dataset.f !== 'be') return;
        if (inp.dataset.f === 'a' && !(v > 0 && v < 1)) return;
        S[inp.dataset.f] = v; preset = ''; render();
      }));
      el.querySelector('#s5-h').onchange = (e) => { hicks = e.target.checked; render(); };
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { const k = Object.keys(PRESETS); preset = k[(k.indexOf(preset) + 1) % k.length]; S = { ...PRESETS[preset] }; render(); },
    spaceLabel: 'Next preset',
  };
}

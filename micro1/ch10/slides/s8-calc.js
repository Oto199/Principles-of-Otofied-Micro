import * as THREE from 'three';
import { Diagram, fmt, sgn } from '../../shared/map.js';
import { DEM, endow, drawEndow } from '../../shared/endow.js';
import { pct, rLab, pv, fv, nice, role } from '../kit.js';

// Intertemporal three-effect calculator, future-value form: the price of c1 is 1 + r.
const PRESETS = {
  nick: { form: 'cd', a: 0.6, m1: 2000, m2: 1100, r: 10, rn: 20, label: 'Nickleby (P1)' },
  ana: { form: 'cd', a: 1 / 1.9, m1: 100, m2: 99, r: 0, rn: 20, label: 'Ana δ = 0.9 (P7)' },
  borrow: { form: 'cd', a: 0.5, m1: 500, m2: 2000, r: 10, rn: 20, label: 'A borrower (illustrative)' },
  david: { form: 'pc', a: 0.5, m1: 147, m2: 63, r: 10, rn: 20, label: 'David, min (illustrative r′)' },
};

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 3500, yMax: 4000, xLabel: 'c₁', yLabel: 'c₂', w: 20, d: 22 });
  group.add(D.group);
  let S = { ...PRESETS.nick }, preset = 'nick', root = null;

  function render() {
    const k = 1 + S.r / 100, kn = 1 + S.rn / 100;
    const dem = S.form === 'cd' ? DEM.cd(S.a, 1) : DEM.pc(1);
    const r = endow({ dem, w1: S.m1, w2: S.m2, p1: k, p2: 1, p1n: kn });
    const xs = [r.A[0], r.B[0], r.C[0], r.D[0], S.m1, r.m / k, r.m2 / kn].filter(isFinite);
    D.setRange(nice(Math.max(...xs) * 1.08), nice(Math.max(r.m, r.m1, r.m2, S.m2) * 1.04));
    drawEndow(D, r, { stage: 4, kind: S.form, a: S.a, x1: 'c₁', wName: 'E', pLab: rLab });
    if (!root) return;
    const row = (a, b, c = '') => `<tr class="${c}"><td>${a}</td><td>${b}</td></tr>`;
    root.querySelector('#s8-tab').innerHTML = [
      row('PV of incomes at r · r′', `${fmt(pv(S.m1, S.m2, k - 1), 2)} · ${fmt(pv(S.m1, S.m2, kn - 1), 2)}`),
      row('m = FV = (1 + r)m₁ + m₂', fmt(r.m, 2)),
      row('A: c₁ at r', `${fmt(r.A[0], 2)} &nbsp;(c₂ = ${fmt(r.A[1], 2)})`),
      row('m′ = m + c₁·Δr', fmt(r.m1, 2)),
      row('B: c₁(r′, m′)', fmt(r.B[0], 2)),
      row('D: c₁(r′, m)', fmt(r.D[0], 2)),
      row('m″ = new FV = (1 + r′)m₁ + m₂', fmt(r.m2, 2), 'om'),
      row('C: c₁(r′, m″)', `${fmt(r.C[0], 2)} &nbsp;(c₂ = ${fmt(r.C[1], 2)})`, 'om'),
      row('Substitution', sgn(r.SE, 2), 'se'),
      row('Ordinary income', sgn(r.IE, 2), 'ie'),
      row('Endowment income', sgn(r.EIE, 2), 'eie'),
      row('Total Δc₁', sgn(r.TE, 2), 'te'),
      row('Saving at r → r′', `${fmt(S.m1 - r.A[0], 2)} → ${fmt(S.m1 - r.C[0], 2)}`),
    ].join('');
    const rl = role(S.m1 - r.A[0]), b = root.querySelector('#s8-kind');
    b.className = 'badge ' + rl.cls; b.textContent = 'At A: ' + rl.text;
    root.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', x.dataset.p === preset));
    root.querySelector('#s8-a').style.display = S.form === 'cd' ? '' : 'none';
    root.querySelectorAll('[data-form]').forEach((x) => x.classList.toggle('on', x.dataset.form === S.form));
    root.querySelectorAll('[data-f]').forEach((inp) => { if (document.activeElement !== inp) inp.value = +(+S[inp.dataset.f]).toFixed(4); });
  }

  const field = (f, lab, id = '') => `<label class="fld" ${id ? `id="${id}"` : ''}><span>${lab}</span><input data-f="${f}" type="number" step="any"></label>`;
  return {
    group, title: 'Interest-rate calculator', kicker: 'Try any numbers',
    view: { pos: [2, 30, 32], target: [0, 0, 3.6] },
    html: `
      <div class="seg wrap">${Object.entries(PRESETS).map(([k, p]) => `<button data-p="${k}">${p.label}</button>`).join('')}</div>
      <div class="seg small"><button data-form="cd">u = c₁<sup>a</sup>c₂<sup>1−a</sup></button><button data-form="pc">u = min(c₁, c₂)</button></div>
      <div class="fields">${field('a', 'a', 's8-a')}${field('m1', 'm₁')}${field('m2', 'm₂')}${field('r', 'r %')}${field('rn', 'new r′ %')}</div>
      <div class="kind"><span id="s8-kind" class="badge"></span></div>
      <table class="calc" id="s8-tab"></table>
      <div class="note">Ana's log utility ln c₁ + δ ln c₂ is the same as Cobb-Douglas with a = 1/(1 + δ). Check the signs: a <b>lender</b>'s two income effects are positive,
      a <b>borrower</b>'s are negative.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { preset = b.dataset.p; S = { ...PRESETS[preset] }; render(); }));
      el.querySelectorAll('[data-form]').forEach((b) => (b.onclick = () => { S.form = b.dataset.form; preset = ''; render(); }));
      el.querySelectorAll('[data-f]').forEach((inp) => (inp.oninput = () => {
        const f = inp.dataset.f, v = +inp.value;
        if (inp.value === '' || !isFinite(v)) return;
        if (f === 'a' && !(v > 0 && v < 1)) return;
        if ((f === 'r' || f === 'rn') && !(v > -100)) return;
        if ((f === 'm1' || f === 'm2') && v < 0) return;
        S[f] = v; preset = ''; render();
      }));
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { const k = Object.keys(PRESETS); preset = k[(k.indexOf(preset) + 1) % k.length]; S = { ...PRESETS[preset] }; render(); },
    spaceLabel: 'Next preset',
  };
}

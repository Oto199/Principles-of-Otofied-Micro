import * as THREE from 'three';
import { Diagram, fmt, sgn } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { DEM, endow, drawEndow, names4, colors4, sideOf } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

const PRESETS = {
  lecture: { form: 'cd', a: 0.5, w1: 80, w2: 20, p1: 1, p2: 1, p1n: 2, label: 'Lecture 7' },
  lucetta: { form: 'cd', a: 0.5, w1: 200, w2: 100, p1: 2, p2: 1, p1n: 1, label: 'Lucetta (P2, good B)' },
  mario: { form: 'pc', w1: 10, w2: 30, p1: 5, p2: 5, p1n: 15, label: 'Mario (P1, tomatoes)' },
  milk: { form: 'lin', c0: 10, al: 0, be: 0, ga: 0.1, w1: 40, p1: 3, p1n: 2, label: 'Milk' },
  nodar: { form: 'lin', c0: 0, al: 0.05, be: 2, ga: 0, w1: 100, p1: 10, p1n: 12, label: 'Nodar (P6)' },
};
function nice(v) {
  const p = 10 ** Math.floor(Math.log10(v)), f = v / p;
  return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => f <= s + 1e-9) || 10) * p;
}

export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 200, w: 20, d: 22 });
  const bars = new EffectBars({ names: names4, colors: colors4, gap: 4.4 });
  bars.group.position.set(0, 0, 2);
  group.add(D.group, bars.group);
  let S = { ...PRESETS.lecture }, preset = 'lecture', root = null;

  function demand() {
    if (S.form === 'cd') return DEM.cd(S.a, S.p2);
    if (S.form === 'pc') return DEM.pc(S.p2);
    return DEM.lin(S);
  }
  function render() {
    const two = S.form !== 'lin';
    const r = endow({ ...S, dem: demand(), p2: two ? S.p2 : 1, w2: two ? S.w2 : 0 });
    D.group.visible = two; bars.group.visible = !two;
    if (two) {
      const xs = [r.A[0], r.B[0], r.C[0], r.D[0], S.w1, r.m / S.p1, r.m2 / S.p1n].filter(isFinite);
      const ys = [r.m, r.m1, r.m2].map((m) => m / S.p2);
      D.setRange(nice(Math.max(...xs) * 1.08), nice(Math.max(...ys, S.w2) * 1.04), 'x₁', 'x₂');
      drawEndow(D, r, { stage: 4, kind: S.form, a: S.a });
    } else bars.set([r.SE, r.IE, r.EIE, r.TE], { digits: 2, maxH: 5 });
    if (!root) return;
    const row = (k, v, c = '') => `<tr class="${c}"><td>${k}</td><td>${v}</td></tr>`;
    const dem = S.form === 'cd' ? `x₁ = ${fmt(S.a, 3)}·m/p₁` : S.form === 'pc' ? 'x₁ = x₂ = m/(p₁ + p₂)'
      : `x = ${fmt(S.c0, 3)} + ${fmt(S.al, 3)}·m − ${fmt(S.be, 3)}·p + ${fmt(S.ga, 3)}·m/p`;
    root.querySelector('#s6-tab').innerHTML = [
      row('Demand', dem),
      row('m = p₁ω₁' + (two ? ' + p₂ω₂' : ''), fmt(r.m, 3)),
      row('A: x₁(p₁, m)', fmt(r.A[0], 3)),
      row('m′ = m + x₁Δp₁', fmt(r.m1, 3)),
      row('B: x₁(p₁′, m′)', fmt(r.B[0], 3)),
      row('D: x₁(p₁′, m)', fmt(r.D[0], 3)),
      row('m″ = m + ω₁Δp₁', fmt(r.m2, 3), 'om'),
      row('C: x₁(p₁′, m″)', fmt(r.C[0], 3), 'om'),
      row('Substitution Δx₁<sup>s</sup>', sgn(r.SE, 3), 'se'),
      row('Ordinary income Δx₁<sup>n</sup>', sgn(r.IE, 3), 'ie'),
      row('Endowment income Δx₁<sup>w</sup>', sgn(r.EIE, 3), 'eie'),
      row('Total Δx₁', sgn(r.TE, 3), 'te'),
    ].join('');
    const sd = sideOf(r.net), b = root.querySelector('#s6-kind');
    b.className = 'badge ' + sd.cls; b.textContent = sd.text.replace('Net', 'At A: net');
    root.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', x.dataset.p === preset));
    ['cd', 'pc', 'lin'].forEach((f) => (root.querySelector(`#s6-${f}`).style.display = S.form === f ? '' : 'none'));
    root.querySelectorAll('[data-f]').forEach((inp) => { if (document.activeElement !== inp && S[inp.dataset.f] !== undefined) inp.value = +(+S[inp.dataset.f]).toFixed(4); });
  }

  const field = (f, lab) => `<label class="fld"><span>${lab}</span><input data-f="${f}" type="number" step="any"></label>`;
  const common2 = `${field('w1', 'ω₁')}${field('w2', 'ω₂')}${field('p1', 'p₁')}${field('p2', 'p₂')}${field('p1n', 'new p₁′')}`;
  return {
    group, title: 'Three-effect calculator', kicker: 'Try any numbers',
    view: { pos: [2, 30, 32], target: [0, 0, 3.6] },
    html: `${solButtons(6)}
      <div class="seg wrap">${Object.entries(PRESETS).map(([k, p]) => `<button data-p="${k}">${p.label}</button>`).join('')}</div>
      <div class="fields" id="s6-cd"><div class="hint2">Cobb-Douglas u = x₁<sup>a</sup>x₂<sup>1−a</sup></div>${field('a', 'a')}${common2}</div>
      <div class="fields" id="s6-pc"><div class="hint2">Perfect complements 1:1, u = min(x₁, x₂)</div>${common2}</div>
      <div class="fields" id="s6-lin"><div class="hint2">One good: x = c + α·m − β·p + γ·m/p, endowment ω of it</div>
        ${field('c0', 'c')}${field('al', 'α')}${field('be', 'β')}${field('ga', 'γ')}${field('w1', 'ω')}${field('p1', 'p')}${field('p1n', 'new p′')}</div>
      <div class="kind"><span id="s6-kind" class="badge"></span></div>
      <table class="calc" id="s6-tab"></table>
      <div class="note">Check: Δx₁<sup>n</sup> + Δx₁<sup>w</sup> has the sign of <b>ω₁ − x₁</b> for a normal good. Buyers lose income when the price rises, sellers gain.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { preset = b.dataset.p; S = { ...PRESETS[preset] }; render(); }));
      el.querySelectorAll('[data-f]').forEach((inp) => (inp.oninput = () => {
        const f = inp.dataset.f, v = +inp.value;
        if (!isFinite(v) || inp.value === '') return;
        if (['p1', 'p2', 'p1n'].includes(f) && !(v > 0)) return;
        if (f === 'a' && !(v > 0 && v < 1)) return;
        if (['w1', 'w2'].includes(f) && v < 0) return;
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

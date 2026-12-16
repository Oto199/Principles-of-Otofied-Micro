import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { C14, slab, bandPts, integ, phoneView } from '../kit.js';

// CV, ΔCS and EV side by side for one price change. The priced good's demand is q(p); the other good costs 1.
const PRE = {
  lect: { tab: 'Lecture: √(x₁x₂)', type: 'cd', a: 0.5, m: 100, p0: 1, p1: 2, pMin: 0.4, pMax: 3, xMax: 100, good: 'x₁', text: 'u = x₁<sup>½</sup>x₂<sup>½</sup>, m = 100, p₁: 1 → 2' },
  p4: { tab: 'P4: u = xy', type: 'cd', a: 0.5, m: 40, p0: 2, p1: 1, pMin: 0.5, pMax: 4, xMax: 40, good: 'y', text: 'u = xy, m = 40, p<sub>y</sub>: 2 → 1' },
  p2: { tab: 'P2: Bernice', type: 'pc', m: 12, p0: 2, p1: 3, pMin: 0.25, pMax: 5, xMax: 10, good: 'x', text: 'u = min{x, y}, m = 12, p<sub>x</sub>: 2 → 3' },
  p1: { tab: 'P1: Holly', type: 'ql', A: 100, p0: 50, p1: 70, pMin: 0, pMax: 100, xMax: 100, good: 'x', text: 'u = 100x − x²/2 + m, p: 50 → 70' },
  p3: { tab: 'P3: Pablo', type: 'ql', A: 10, p0: 5, p1: 1, pMin: 0, pMax: 10, xMax: 10, good: 'y', text: 'u = x + 10y − y²/2, p<sub>y</sub>: 5 → 1' },
};
function demand(P) {
  if (P.type === 'cd') return (p) => P.a * P.m / p;
  if (P.type === 'pc') return (p) => P.m / (p + 1);
  return (p) => Math.max(0, P.A - p);
}
// magnitudes of the three measures for p0 → p1
function measures(P, p1) {
  const p0 = P.p0, q = demand(P), dcs = Math.abs(integ(q, Math.min(p0, p1), Math.max(p0, p1)));
  if (P.type === 'cd') return { dcs, cv: Math.abs(P.m * ((p1 / p0) ** P.a - 1)), ev: Math.abs(P.m * (1 - (p0 / p1) ** P.a)) };
  if (P.type === 'pc') return { dcs, cv: Math.abs(P.m * (p1 - p0) / (p0 + 1)), ev: Math.abs(P.m * (p1 - p0) / (p1 + 1)) };
  return { dcs, cv: dcs, ev: dcs };
}

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 3, xLabel: 'x₁', yLabel: 'p', w: 14, d: 14 });
  D.group.position.x = -6;
  const bars = new EffectBars({ names: ['CV', 'ΔCS', 'EV'], colors: [C14.cv, C14.dcs, C14.ev], gap: 4.2 });
  bars.group.position.set(9.5, 0, 0.5);
  group.add(D.group, bars.group);
  let key = 'lect', root = null;
  const st = { p1: 2 };
  const P = () => PRE[key];

  function render(full = false) {
    const pr = P(), q = demand(pr);
    if (full) D.setRange(pr.xMax, pr.pMax, pr.good, `p (${pr.good})`);
    const curve = []; for (let i = 0; i <= 160; i++) { const p = Math.max(pr.pMin, 0.001) + (pr.pMax - Math.max(pr.pMin, 0.001)) * i / 160; curve.push([q(p), p]); }
    D.polyline('dem', curve.filter(([x]) => x <= pr.xMax), { color: C14.demand, r: 0.08 });
    const lo = Math.min(pr.p0, st.p1), hi = Math.max(pr.p0, st.p1), r = measures(pr, st.p1);
    slab(D, 'band', bandPts(q, lo, hi), { color: C14.dcs, h: 0.3, text: `|ΔCS| = ${fmt(r.dcs, 2)}` });
    D.flag('f0', q(pr.p0), pr.p0, { color: '#e2e8f0', text: 'old', h: 1.4 });
    D.flag('f1', q(st.p1), st.p1, { color: C14.dcs, text: 'new', h: 2.2 });
    bars.set([r.cv, r.dcs, r.ev], { maxH: 4.5, animate: false });
    bars.bars.forEach((b) => { b.val.position.y += b.h < 0 ? -0.5 : 0.8; });
    bars.bars.forEach((b, i) => { b.val.element.textContent = fmt([r.cv, r.dcs, r.ev][i], 2); });
    if (!root) return;
    const rise = st.p1 > pr.p0, set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s5-pv', fmt(st.p1, 2)); set('#s5-head', pr.text);
    const sl = root.querySelector('#s5-p'); sl.min = Math.max(pr.pMin, 0.05); sl.max = pr.pMax; sl.step = (pr.pMax - pr.pMin) / 200; sl.value = st.p1;
    set('#s5-cv', fmt(r.cv, 2)); set('#s5-dcs', fmt(r.dcs, 2)); set('#s5-ev', fmt(r.ev, 2));
    set('#s5-cvt', rise ? 'extra income needed at the new prices' : 'most she would pay at the new prices');
    set('#s5-evt', rise ? 'most she would pay to avoid the rise (old prices)' : 'extra income at the old prices as good as the fall');
    const order = [['CV', r.cv], ['ΔCS', r.dcs], ['EV', r.ev]].sort((a, b) => a[1] - b[1]);
    const same = Math.abs(r.cv - r.ev) < 1e-6;
    set('#s5-rank', Math.abs(st.p1 - pr.p0) < 1e-9 ? 'No price change.' : same ? '<b>CV = ΔCS = EV</b>: quasilinear, no income effect.'
      : `<b>${order.map(([n]) => n).join(' &lt; ')}</b>. Gap between CV and EV: <b>${fmt(Math.abs(r.cv - r.ev) / r.dcs * 100, 1)}%</b> of ΔCS.`);
    root.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === key));
  }
  function choose(k) { key = k; gsap.killTweensOf(st); st.p1 = PRE[k].p1; render(true); }
  function play() {
    const pr = P(); gsap.killTweensOf(st); st.p1 = pr.p0; render();
    gsap.to(st, { p1: pr.p1, duration: 2, ease: 'power2.inOut', onUpdate: render });
  }
  choose(key);

  return {
    group, title: 'Three measures, one price change', kicker: 'CV vs ΔCS vs EV',
    view: phoneView({ pos: [1.5, 29, 29], target: [1.2, 0, 1.6] }),
    html: `
      <div><button class="sl" data-sol="4">Full solution: Problem 4 →</button><button class="sl" data-sol="2">Full solution: Problem 2 →</button><button class="sl" data-sol="1">Full solution: Problem 1 →</button></div>
      <p>Pick a consumer and drag the new price. The bars show the size of the <span class="c-cv">CV</span>, the
      <span class="c-r">ΔCS</span> (the area left of demand) and the <span class="c-ev">EV</span>.</p>
      <div class="seg wrap">${Object.entries(PRE).map(([k, p]) => `<button data-k="${k}">${p.tab}</button>`).join('')}</div>
      <p class="pts" id="s5-head"></p>
      <label class="slider"><span>New price = <b id="s5-pv"></b></span><input id="s5-p" type="range"></label>
      <table class="calc">
        <tr class="se"><td>CV: <span id="s5-cvt"></span></td><td id="s5-cv"></td></tr>
        <tr class="te"><td>|ΔCS|</td><td id="s5-dcs"></td></tr>
        <tr class="ie"><td>EV: <span id="s5-evt"></span></td><td id="s5-ev"></td></tr>
      </table>
      <p class="out" id="s5-rank"></p>
      <button class="btn" id="s5-go">Replay the price change <kbd>Space</kbd></button>
      <div class="rule"><b>Normal good:</b> price rise |EV| &lt; |ΔCS| &lt; |CV|; price fall CV &lt; ΔCS &lt; EV. <b>Quasilinear:</b> EV = ΔCS = CV.<br>
      Lecture: CV ≈ 41 &gt; ΔCS ≈ 35 &gt; EV ≈ 29. &nbsp;P4: CV = 40 − 20√2 ≈ 11.72 &lt; ΔCS = 20 ln 2 ≈ 13.86 &lt; EV = 40√2 − 40 ≈ 16.57.</div>
      <div class="note"><b>Why do they differ?</b> With an income effect, a dollar is worth different amounts at different prices, so
      "pay me at the old prices" and "pay me at the new prices" give different numbers. The gap grows with the <b>size of the price change</b>
      and the good's <b>budget share</b> (both goods here take half the budget). <b>Perloff:</b> for a 10% rise the three typically differ by
      about 1% or less, for a 50% rise by at most about 7%.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => choose(b.dataset.k)));
      el.querySelector('#s5-p').oninput = (e) => { gsap.killTweensOf(st); st.p1 = +e.target.value; render(); };
      el.querySelector('#s5-go').onclick = play;
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: play, spaceLabel: 'Replay',
  };
}

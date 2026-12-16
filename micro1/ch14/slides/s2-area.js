import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { C14, slab, rtPts, integ, money, phoneView } from '../kit.js';

// The change in consumer's surplus when a price rises, split into R (paying more on the units still bought)
// and T (the value of the units no longer bought).
const MODES = {
  holly: {
    tab: 'Holly (P1)', q: (p) => 100 - p, xMax: 100, yMax: 100, p0: 50, p1: 70, pMax: 100, step: 1, good: 'earplugs', cur: '$',
    note: '<b>PS 11, Problem 1:</b> U = 100x − x²/2 + m, so 100 − x = p: demand <b>x = 100 − p</b>. At $50 she buys 50, at $70 only 30. '
      + 'R = 20 × 30 = <b>600</b>, T = ½ × 20 × 20 = <b>200</b>, ΔCS = <b>−800</b>. Utility: 11,250 → 10,450, also −800.',
  },
  lect: {
    tab: 'Lecture: D = 20 − 2p', q: (p) => 20 - 2 * p, xMax: 20, yMax: 10, p0: 2, p1: 3, pMax: 10, step: 0.05, good: 'x', cur: '$',
    note: '<b>Lecture 11:</b> D(2) = 16, D(3) = 14. R = 1 × 14 = <b>14</b>, T = ½ × 1 × 2 = <b>1</b>, ΔCS = <b>−15</b> = −∫₂³(20 − 2t)dt.',
  },
  jackie: {
    tab: 'Jackie\'s music', q: (p) => 12 / p, xMax: 30, yMax: 1.2, p0: 0.5, p1: 1, pMax: 1.2, pMin: 0.4, step: 0.01, good: 'tracks', cur: '£',
    note: '<b>Perloff:</b> Jackie\'s demand q = 12/p. Price doubles £0.50 → £1, tracks 24 → 12. Rectangle A = 0.5 × 12 = <b>£6</b>; '
      + 'total loss ∫ 12/p dp = 12 ln 2 = <b>£8.32</b>, so the curved triangle B ≈ <b>£2.32</b>. Constant-elasticity demand has no choke price, so total CS is not finite here.',
  },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'x (quantity)', yLabel: 'p', w: 21, d: 19 });
  group.add(D.group);
  let key = 'holly', root = null;
  const st = { p0: 50, p1: 70 };
  const M = () => MODES[key];

  function render(full = false) {
    const m = M(), q = m.q, c = m.cur;
    if (full) D.setRange(m.xMax, m.yMax, `${m.good}`, `p (${c})`);
    const lo = Math.min(st.p0, st.p1), hi = Math.max(st.p0, st.p1), pMin = m.pMin ?? 0;
    const curve = []; for (let i = 0; i <= 160; i++) { const p = pMin + (m.pMax - pMin) * i / 160; curve.push([q(p), p]); }
    D.polyline('dem', curve, { color: C14.demand, r: 0.08 });
    const { R, T, Rv, Tv } = rtPts(q, lo, hi);
    const rise = st.p1 >= st.p0;
    slab(D, 'R', R, { color: C14.R, text: `R = ${c}${fmt(Rv, 2)}`, h: 0.35 });
    slab(D, 'T', T, { color: C14.T, text: `T = ${c}${fmt(Tv, 2)}`, h: 0.35, lh: 1.3 });
    const finite = key !== 'jackie';
    if (finite) {
      const pts = [[0, hi]]; for (let i = 0; i <= 60; i++) { const p = hi + (m.pMax - hi) * i / 60; pts.push([Math.max(0, q(p)), p]); }
      pts.push([0, m.pMax]);
      slab(D, 'cs', pts, { color: C14.cs, h: 0.16, opacity: 0.45, text: `CS left = ${c}${fmt(integ(q, hi, m.pMax), 2)}` });
    } else D.clear('cs');
    D.flag('f0', q(st.p0), st.p0, { color: '#e2e8f0', text: `old: ${fmt(q(st.p0), 2)} at ${c}${fmt(st.p0, 2)}`, h: 1.5, side: 1 });
    D.flag('f1', q(st.p1), st.p1, { color: C14.R, text: `new: ${fmt(q(st.p1), 2)} at ${c}${fmt(st.p1, 2)}`, h: 2.6, side: 1 });
    if (!root) return;
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s2-p0v', `${c}${fmt(st.p0, 2)}`); set('#s2-p1v', `${c}${fmt(st.p1, 2)}`);
    set('#s2-R', `${fmt(Math.max(0, q(hi)), 2)} × ${fmt(hi - lo, 2)} = ${c}${fmt(Rv, 2)}`);
    set('#s2-T', `${c}${fmt(Tv, 2)}`);
    set('#s2-d', `<b>${rise ? '−' : '+'}${c}${fmt(Rv + Tv, 2)}</b>`);
    set('#s2-dir', rise ? 'Price rises: she <b>loses</b> R + T.' : 'Price falls: she <b>gains</b> R + T.');
    const u = root.querySelector('#s2-u');
    if (key === 'holly') {
      const U = (p) => { const x = Math.max(0, 100 - p); return 100 * x - x * x / 2 + 10000 - p * x; };
      u.style.display = ''; u.innerHTML = `<td>Holly's utility U(x, m), m = 10,000 − px</td><td>${fmt(U(st.p0), 0)} → ${fmt(U(st.p1), 0)}</td>`;
    } else u.style.display = 'none';
    const a = root.querySelector('#s2-p0'), b = root.querySelector('#s2-p1');
    [a, b].forEach((s) => { s.min = m.pMin ?? 0; s.max = m.pMax; s.step = m.step; });
    a.value = st.p0; b.value = st.p1;
    set('#s2-note', m.note);
    root.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('on', x.dataset.m === key));
  }
  function choose(k) { key = k; gsap.killTweensOf(st); st.p0 = MODES[k].p0; st.p1 = MODES[k].p1; render(true); }
  function play() {
    const m = M(); gsap.killTweensOf(st); st.p0 = m.p0; st.p1 = m.p0; render();
    gsap.to(st, { p1: m.p1, duration: 2, ease: 'power2.inOut', onUpdate: render });
  }
  choose(key);

  return {
    group, title: 'Surplus is an area', kicker: 'Area under demand',
    view: phoneView({ pos: [3, 27, 27], target: [0.5, 0, 2] }),
    html: `
      <div><button class="sl" data-sol="1">Full solution: Problem 1 →</button></div>
      <p>With a smooth demand curve, <span class="c-cs">consumer's surplus</span> is the area <b>under the demand curve and above the price</b>.
      When the price rises from p′ to p″, she loses two pieces:</p>
      <p><span class="c-r">R</span>: she pays more on the units she <b>still buys</b>. &nbsp;<span class="c-t">T</span>: she loses the surplus on the units she <b>stops buying</b>.</p>
      <div class="seg wrap">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}">${m.tab}</button>`).join('')}</div>
      <label class="slider"><span>Old price p′ = <b id="s2-p0v"></b></span><input id="s2-p0" type="range"></label>
      <label class="slider"><span>New price p″ = <b id="s2-p1v"></b></span><input id="s2-p1" type="range"></label>
      <p class="pts" id="s2-dir"></p>
      <table class="calc">
        <tr><td class="c-r">R (rectangle)</td><td id="s2-R"></td></tr>
        <tr><td class="c-t">T (the "triangle")</td><td id="s2-T"></td></tr>
        <tr class="te"><td>ΔCS = R + T</td><td id="s2-d"></td></tr>
        <tr id="s2-u"></tr>
      </table>
      <button class="btn" id="s2-go">Raise the price <kbd>Space</kbd></button>
      <p class="out" id="s2-note"></p>
      <div class="note"><b>Why does Holly's utility fall by exactly ΔCS?</b> Her utility is <b>quasilinear</b> in money: no income effect on x,
      so the area under demand measures utility in dollars. That is why <b>CV = EV = ΔCS = $800</b> for her.</div>
      <div class="qa">
        <details><summary>Review 14.2: demand D(p) = 10 − p. Gross benefit of 6 units?</summary>
          <p>Area under the demand curve left of 6: triangle ½ × 6 × 6 = 18 plus rectangle 6 × 4 = 24, so <b>42</b>.</p></details>
        <details><summary>Review 14.3: same demand, the price rises from 4 to 6. Change in CS?</summary>
          <p>CS falls from ½ × 6 × 6 = 18 to ½ × 4 × 4 = 8: a loss of <b>$10</b>.</p></details>
        <details><summary>Review 14.4: she keeps buying 10 units when the price rises by $1. Loss in CS?</summary>
          <p>No units are lost, so T = 0 and the loss is just the extra spending R = <b>$10</b>.</p></details>
      </div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => choose(b.dataset.m)));
      el.querySelector('#s2-p0').oninput = (e) => { gsap.killTweensOf(st); st.p0 = +e.target.value; render(); };
      el.querySelector('#s2-p1').oninput = (e) => { gsap.killTweensOf(st); st.p1 = +e.target.value; render(); };
      el.querySelector('#s2-go').onclick = play;
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: play, spaceLabel: 'Raise price',
  };
}

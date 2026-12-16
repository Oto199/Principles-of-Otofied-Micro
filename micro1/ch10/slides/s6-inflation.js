import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { C9 } from '../../shared/endow.js';
import { pct } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// Real vs nominal interest rates, and David (PS 9, Problem 3) with perfect-complement utility.
const ROWS = [0, 0.05, 0.1, 0.2, 1];
const DAVID = {
  a: { tab: 'No inflation', k: 1.1, e2: 63, col: COL.old, text: 'π = 0: ρ = 10%' },
  b: { tab: 'Inflation 10%', k: 1.0, e2: 63 / 1.1, col: COL.new, text: 'π = 10%: ρ = 0' },
  c: { tab: 'Indexed m₂', k: 1.0, e2: 63, col: C9.cash, text: 'indexed: m₂ = 69.3' },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const bars = new EffectBars({ names: ['Approximation r − π', 'Exact real rate ρ'], colors: [COL.ie, COL.te], gap: 6 });
  bars.group.scale.setScalar(1.6); bars.group.position.z = 2;
  const D = new Diagram({ xMax: 160, yMax: 260, xLabel: 'c₁', yLabel: 'c₂ (real)', w: 20, d: 21 });
  group.add(bars.group, D.group);
  let mode = 'real', pick = 'all', root = null;
  const st = { r: 0.3, pi: 0.1 };

  function renderDavid() {
    const show = (id, on) => D.show(id, on);
    Object.entries(DAVID).forEach(([k, s]) => {
      const on = pick === 'all' || pick === k;
      const F = s.k * 147 + s.e2, c = F / (1 + s.k);
      D.polyline('b' + k, [[0, F], [F / s.k, 0]], { color: s.col, r: k === 'a' ? 0.07 : 0.08, dashed: k === 'c' });
      D.polyline('ic' + k, [[c, D.yMax], [c, c], [D.xMax, c]], { color: s.col, r: 0.035, opacity: 0.55 });
      D.flag('f' + k, c, c, { color: s.col, text: `${s.text}: c = ${fmt(c, 2)}, lends ${fmt(147 - c, 2)}`, h: [1.2, 1.9, 3.3]['abc'.indexOf(k)], side: k === 'b' ? -1 : 1 });
      ['b', 'ic', 'f'].forEach((p) => show(p + k, on));
    });
    D.flag('fE', 147, 63, { color: C9.omega, text: 'E (147, 63)', h: 2.4 });
  }
  function render() {
    const approx = st.r - st.pi, rho = (1 + st.r) / (1 + st.pi) - 1;
    bars.group.visible = mode === 'real'; D.group.visible = mode === 'david';
    if (mode === 'real') bars.set([approx * 100, rho * 100], { digits: 1, maxH: 4 }); else renderDavid();
    if (!root) return;
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    root.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('on', b.dataset.d === pick));
    root.querySelector('#s6-real').style.display = mode === 'real' ? '' : 'none';
    root.querySelector('#s6-david').style.display = mode === 'david' ? '' : 'none';
    root.querySelector('#s6-rv').textContent = pct(st.r, 0); root.querySelector('#s6-piv').textContent = pct(st.pi, 0);
    root.querySelector('#s6-r').value = st.r; root.querySelector('#s6-pi').value = st.pi;
    root.querySelector('#s6-out').innerHTML = `ρ = (1 + ${fmt(st.r, 2)})/(1 + ${fmt(st.pi, 2)}) − 1 = <b>${pct(rho, 1)}</b>, approximation r − π = ${pct(approx, 1)}
      (off by ${fmt(Math.abs(approx - rho) * 100, 1)} points).`;
    root.querySelectorAll('[data-pi]').forEach((tr) => tr.classList.toggle('te', Math.abs(+tr.dataset.pi - st.pi) < 1e-9 && Math.abs(st.r - 0.3) < 1e-9));
  }
  function animate() {
    if (mode === 'david') { const k = ['all', 'a', 'b', 'c']; pick = k[(k.indexOf(pick) + 1) % 4]; render(); return; }
    gsap.killTweensOf(st); st.r = 0.3;
    gsap.timeline().to(st, { pi: 0, duration: 0.6, onUpdate: render }).to(st, { pi: 1, duration: 3, ease: 'power1.inOut', onUpdate: render });
  }

  return {
    group, title: 'Inflation and the real interest rate', kicker: 'Nominal vs real',
    view: { pos: [2, 28, 31], target: [0, 1, 3] },
    html: `${solButtons(3)}
      <p>Interest is paid in <b>money</b>, but you care about <b>goods</b>. With inflation π, p₂ = p₁(1 + π), so one unit of c₁ given up buys
      only <b>1 + ρ = (1 + r)/(1 + π)</b> units of c₂. That ρ is the <b>real interest rate</b>.</p>
      <div class="seg"><button data-m="real">Real rate</button><button data-m="david">David (P3)</button></div>
      <div id="s6-real">
        <label class="slider"><span>Nominal rate r = <b id="s6-rv"></b></span><input id="s6-r" type="range" min="0" max="0.5" step="0.01"></label>
        <label class="slider"><span>Inflation π = <b id="s6-piv"></b></span><input id="s6-pi" type="range" min="0" max="1" step="0.01"></label>
        <p class="out" id="s6-out"></p>
        <table class="calc cmp"><tr><th>π (r = 30%)</th><th>r − π</th><th>ρ</th></tr>
          ${ROWS.map((p) => `<tr data-pi="${p}" style="cursor:pointer"><td>${pct(p, 0)}</td><td>${fmt(0.3 - p, 2)}</td><td>${fmt(1.3 / (1 + p) - 1, 2)}</td></tr>`).join('')}</table>
        <div class="note"><b>Common mistake:</b> using ρ ≈ r − π when inflation is high. At π = 100% the approximation says −70%, the truth is <b>−35%</b>.</div>
      </div>
      <div id="s6-david">
        <p class="head"><b>PS 9, Problem 3:</b> u = min(c₁, c₂), earns $147 now and $63 next year, r = 10%, p₁ = 1.</p>
        <div class="seg small">${['all', 'a', 'b', 'c'].map((k) => `<button data-d="${k}">${k === 'all' ? 'All three' : DAVID[k].tab}</button>`).join('')}</div>
        <table class="calc">
          <tr><td>(a) No inflation: 2.1c = 224.7</td><td>c = 107, lends 40</td></tr>
          <tr><td>(b) π = 10%: ρ = 0, c₁ + c₂ = 147 + 63/1.1</td><td>c = 102.14, lends 44.86</td></tr>
          <tr class="te"><td>(d) m₂ indexed to 69.3: c₁ + c₂ = 210</td><td>c = 105, lends 42</td></tr>
        </table>
        <p class="out">The real return fell to 0, yet David saves <b>more</b>. With perfect complements the substitution effect is <b>zero</b>;
        inflation shrinks the real value of his $63, a pure negative income effect, so c₁ falls and saving rises.</p>
      </div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      el.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { pick = b.dataset.d; render(); }));
      el.querySelector('#s6-r').oninput = (e) => { gsap.killTweensOf(st); st.r = +e.target.value; render(); };
      el.querySelector('#s6-pi').oninput = (e) => { gsap.killTweensOf(st); st.pi = +e.target.value; render(); };
      el.querySelectorAll('[data-pi]').forEach((tr) => (tr.onclick = () => { gsap.killTweensOf(st); st.r = 0.3; st.pi = +tr.dataset.pi; render(); }));
      render();
    },
    enter() { render(); },
    leave() { root = null; gsap.killTweensOf(st); },
    space: animate, spaceLabel: 'Animate',
  };
}

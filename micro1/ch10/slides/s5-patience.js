import * as THREE from 'three';
import { Diagram, COL, fmt } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { pct, role, nice } from '../kit.js';
import { solButtons } from '../../shared/solutions.js';

// Patience δ, the threshold rate r* and the supply of saving s(r). Left: the c1–c2 map.
// Right: saving s = m1 − c1 against r (negative = borrowing).
const MODELS = {
  ana: {
    tab: 'Ana (P7), δ = 0.9', d: 0.9, m1: 100, m2: 99, r0: 0.2, ln: true,
    note: '<b>PS 9, Problem 7:</b> c₁ = (m₁ + m₂/(1 + r))/(1 + δ). With δ = 0.9: <b>r* = 99/90 − 1 = 10%</b>. At r = 0 she borrows <b>4.74</b>; at 20% she saves <b>3.95</b>.',
  },
  patient: {
    tab: 'Ana, δ = 1', d: 1, m1: 100, m2: 99, r0: 0.1, ln: true,
    note: 'More patient (δ = 1): at 10% she saves <b>5</b>, and her threshold drops to <b>r* = 99/100 − 1 = −1%</b>: she would save even at a slightly <b>negative</b> rate.',
  },
  zero: {
    tab: 'Ana, no income next year', d: 0.9, m1: 100, m2: 0, r0: 0.1, ln: true,
    note: 'With m₂ = 0: s = δm₁/(1 + δ) = <b>47.37</b> at <b>every</b> r. The substitution effect and the endowment income effect cancel exactly (log utility), so saving supply is vertical.',
  },
  holly: {
    tab: 'Holly (P4)', d: 0.87, m1: 100, m2: 200, r0: 0.1494, ln: false,
    note: '<b>PS 9, Problem 4:</b> u = √c₁ + 0.87√c₂, m₂ = 2m₁. c₁ = c₂ when 1 + r = 1/0.87: <b>r ≈ 14.94%</b>, whatever her incomes (0.87 is her <b>discount factor</b>). There she borrows <b>0.465·m₁</b>. At r = 10%: c₂ = 0.916c₁, so she consumes <b>more now</b>.',
  },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const L = new Diagram({ xMax: 220, yMax: 300, xLabel: 'c₁', yLabel: 'c₂', w: 17, d: 17 });
  const R = new Diagram({ xMax: 50, yMax: 20, yMin: -10, xLabel: 'r (%)', yLabel: 's', w: 14, d: 14 });
  L.group.position.x = -9.5; R.group.position.set(10.5, 0, -1.5);
  group.add(L.group, R.group);
  let key = 'ana', root = null;
  const st = { r: 0.1, d: 0.9, m2: 99 };
  const M = () => MODELS[key];

  function plan(r) {
    const m = M(), m1 = m.m1, W = m1 + st.m2 / (1 + r);
    const c1 = m.ln ? W / (1 + st.d) : W / (1 + st.d * st.d * (1 + r));
    return { c1, c2: (1 + r) * (W - c1), s: m1 - c1 };
  }
  const util = (c1, c2) => (M().ln ? Math.log(c1) + st.d * Math.log(c2) : Math.sqrt(c1) + st.d * Math.sqrt(c2));
  const icC2 = (c1, u) => (M().ln ? Math.exp((u - Math.log(c1)) / st.d) : ((u - Math.sqrt(c1)) / st.d) ** 2);
  const rStar = () => { const m = M(); return m.ln ? st.m2 / (st.d * m.m1) - 1 : Math.sqrt(st.m2 / m.m1) / st.d - 1; };

  function ranges() {
    const m = M();
    L.setRange(nice((m.m1 + st.m2) * 1.05), nice((1.5 * m.m1 + st.m2) * 1.05));
    const ss = []; for (let i = 0; i <= 50; i++) ss.push(plan(i / 100).s);
    const hi = Math.max(...ss), lo = Math.min(...ss);
    R.yMin = lo < 0 ? -nice(-lo * 1.1) : 0;
    R.setRange(50, hi > 0 ? nice(hi * 1.1) : nice(-R.yMin * 0.3));
  }
  function render(full = false) {
    const m = M();
    if (full) ranges();
    const p = plan(st.r), F = (1 + st.r) * m.m1 + st.m2;
    L.polyline('budget', [[0, F], [F / (1 + st.r), 0]], { color: COL.new, r: 0.08 });
    const u = util(p.c1, p.c2), pts = [];
    for (let i = 1; i <= 200; i++) { const c1 = L.xMax * i / 200, c2 = icC2(c1, u); if (isFinite(c2) && c2 >= 0 && c2 <= L.yMax && (m.ln || Math.sqrt(c1) <= u)) pts.push([c1, c2]); }
    L.polyline('ic', pts, { color: COL.ic, r: 0.05 });
    L.flag('fE', m.m1, st.m2, { color: C9.omega, text: `E (${m.m1}, ${fmt(st.m2, 0)})`, h: 2.4, side: -1 });
    L.flag('fC', p.c1, p.c2, { color: COL.comp, text: `(${fmt(p.c1, 2)}, ${fmt(p.c2, 2)})`, h: 1.6 });
    L.polyline('diag', [[0, 0], [L.xMax, L.xMax]], { color: '#94a3b8', r: 0.025, dashed: true, opacity: 0.4 });
    const curve = []; for (let i = 0; i <= 100; i++) { const r = 0.5 * i / 100; curve.push([r * 100, plan(r).s]); }
    R.polyline('zero', [[0, 0], [50, 0]], { color: '#94a3b8', r: 0.03 });
    R.polyline('curve', curve, { color: COL.comp, r: 0.07 });
    R.flag('fP', st.r * 100, p.s, { color: COL.comp, text: `s = ${fmt(p.s, 2)}`, h: 1.4, drop: false });
    const rs = rStar();
    if (rs >= 0 && rs <= 0.5) R.flag('fR', rs * 100, 0, { color: C9.omega, text: `r* = ${pct(rs, 2)}`, h: 3, side: -1, drop: false }); else R.clear('fR');
    if (!root) return;
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s5-rv', pct(st.r, 2)); set('#s5-dv', fmt(st.d, 2)); set('#s5-mv', fmt(st.m2, 0));
    set('#s5-c', `(${fmt(p.c1, 2)}, ${fmt(p.c2, 2)})`); set('#s5-rs', pct(rs, 2));
    const rl = role(p.s), b = root.querySelector('#s5-kind'); b.className = 'badge ' + rl.cls; b.textContent = rl.text;
    root.querySelector('#s5-r').value = st.r;
  }
  function choose(k) {
    key = k; const m = MODELS[k]; st.r = m.r0; st.d = m.d; st.m2 = m.m2;
    if (root) {
      root.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
      root.querySelector('#s5-d').value = st.d; root.querySelector('#s5-m').value = st.m2;
      root.querySelector('#s5-note').innerHTML = m.note;
      root.querySelector('#s5-form').innerHTML = m.ln ? 'u = ln c₁ + δ ln c₂' : 'u = √c₁ + δ√c₂';
    }
    render(true);
  }
  function sweep() {
    gsap.killTweensOf(st);
    gsap.timeline().to(st, { r: 0, duration: 1, onUpdate: render }).to(st, { r: 0.5, duration: 3, ease: 'power1.inOut', onUpdate: render })
      .to(st, { r: M().r0, duration: 1.2, onUpdate: render });
  }
  choose(key);

  return {
    group, title: 'Patience and the threshold rate', kicker: 'Who saves, and how much',
    view: { pos: [1, 34, 36], target: [1, 0, 3] },
    html: `${solButtons(4, 7)}
      <p>The <b>discount factor δ</b> measures patience: how much next year's utility counts today. At the
      <span class="c-omega">threshold rate r*</span> you neither save nor borrow: you consume exactly E. Above r* you lend, below it you borrow.</p>
      <div class="seg wrap">${Object.entries(MODELS).map(([k, m]) => `<button data-k="${k}">${m.tab}</button>`).join('')}</div>
      <p class="pts" id="s5-form"></p>
      <label class="slider"><span>Interest rate r = <b id="s5-rv"></b></span><input id="s5-r" type="range" min="0" max="0.5" step="0.0025"></label>
      <label class="slider"><span>Patience δ = <b id="s5-dv"></b></span><input id="s5-d" type="range" min="0.5" max="1" step="0.01"></label>
      <label class="slider"><span>Income next year m₂ = <b id="s5-mv"></b></span><input id="s5-m" type="range" min="0" max="250" step="1"></label>
      <table class="calc"><tr><td>Plan (c₁, c₂)</td><td id="s5-c"></td></tr><tr class="om"><td>Threshold r*</td><td id="s5-rs"></td></tr></table>
      <div class="kind"><span id="s5-kind" class="badge"></span></div>
      <button class="btn" id="s5-go">Sweep r <kbd>Space</kbd></button>
      <p class="out" id="s5-note"></p>
      <div class="note"><b>Saving supply</b> (right) starts at 0 at r*. Just above r*, substitution wins and saving rises. At high rates a rich saver's
      income effect can win, and the curve can <b>bend backward</b>, as labor supply did in Chapter 9. For Ana, ∂s/∂r = m₂/((1 + δ)(1 + r)²) &gt; 0 whenever m₂ &gt; 0.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => choose(b.dataset.k)));
      el.querySelector('#s5-r').oninput = (e) => { gsap.killTweensOf(st); st.r = +e.target.value; render(); };
      el.querySelector('#s5-d').oninput = (e) => { st.d = +e.target.value; render(true); };
      el.querySelector('#s5-m').oninput = (e) => { st.m2 = +e.target.value; render(true); };
      el.querySelector('#s5-go').onclick = sweep;
      choose(key);
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: sweep, spaceLabel: 'Sweep r',
  };
}

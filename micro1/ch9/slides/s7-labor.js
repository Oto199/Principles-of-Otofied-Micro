import * as THREE from 'three';
import { Diagram, COL, fmt, label } from '../../shared/map.js';
import { C9 } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Labor supply: time is the endowment. Left: leisure R vs consumption C (p_c = 1); the budget
// C = M + w(R̄ − R) swings around the endowment point (R̄, M). Right: the labor supply curve L(w).
const cdR = (b) => (w, M, Rb) => b * (w * Rb + M) / w;
const MODELS = {
  bend: {
    tab: 'Backward-bending', Rb: 80, M: 80, w: [0.25, 15], w0: 1.5, hasM: false,
    // CES: U = (α C^ρ + (1 − α) R^ρ)^(1/ρ), α = 0.9, σ = 0.4 (ρ = −1.5)
    R: (w, M, Rb) => (w * Rb + M) / (w + (0.9 * w / 0.1) ** 0.4),
    U: (C, R) => (0.9 * C ** -1.5 + 0.1 * R ** -1.5) ** (-1 / 1.5),
    ic: (R, u) => { const t = (u ** -1.5 - 0.1 * R ** -1.5) / 0.9; return t > 0 ? t ** (-1 / 1.5) : NaN; },
    text: `Leisure is normal and the wage rises. <span class="c-se">Substitution</span>: leisure got dearer, work more.
      <span class="c-eie">Endowment income</span>: you sell L hours, so you got richer, take more leisure.
      At low wages you sell few hours and substitution wins; at high wages you sell many and income can win: the curve <b>bends backward</b>.`,
  },
  mac: {
    tab: 'Mac (U = CR)', Rb: 80, M: 0, w: [1, 15], w0: 5, hasM: true, Mmax: 200,
    R: cdR(0.5), U: (C, R) => C * R, ic: (R, u) => u / R,
    text: `<b>PS 8, Problem 3:</b> Mac earns $5, has 80 hours, U = CR. Full income 400, half on leisure: R = 40, <b>L = 40</b>, C = 200, U = 8,000.
      With M = 0 substitution and endowment income effects cancel exactly: labor supply is <b>vertical</b>. Add non-labor income M and it slopes up.`,
  },
  sleep: {
    tab: 'El Hodiri (sleep)', Rb: 24, M: 0, w: [1, 30], w0: 10, hasM: true, Mmax: 300, Rname: 's (sleep)', Cname: 'x',
    R: cdR(1 / 3), U: (C, R) => C * C * R, ic: (R, u) => Math.sqrt(u / R),
    text: `<b>PS 8, Problem 5:</b> u = x²s, x = w(24 − s). Sleep gets ⅓ of full income 24w: <b>s = 8 hours</b>, whatever the wage.
      The substitution effect (sleep got dearer) and the endowment income effect cancel. With non-labor income M: <b>s = 8 + M/(3w)</b>,
      rising in M, falling in w.`,
  },
  dudley: {
    tab: 'Dudley (quasilinear)', Rb: 16, M: 20, w: [0, 30], w0: 10, hasM: true, Mmax: 60,
    R: (w) => Math.max(0, 12 - w / 2), U: (C, R) => C - (12 - R) ** 2, ic: (R, u) => u + (12 - R) ** 2,
    text: `<b>PS 8, Problem 4:</b> U = C − (12 − R)², 16 hours, M = 20. Quasilinear: <b>no income effect</b> on leisure, so M never changes hours.
      w = 0: R = 12 (L = 4). w = 10: <b>L = 9</b>. 20% tax (w = 8): <b>L = 8</b>. M = 5: still <b>L = 9</b>. L = 4 + w/2 up to w = 24, then 16: never bends back.`,
  },
  data: {
    tab: 'US data 1890–1983', Rb: 80, M: 80, w: [0.25, 15], w0: 1.5, hasM: false, data: true,
    text: `<b>PS 8, Problem 8:</b> real wages and weekly hours in US manufacturing. Below about $4 hours <b>fall</b> as wages rise: the endowment income effect
      wins. Above $4 they settle near 40: the effects roughly balance. 1890 → 1909: wages +39% but earnings only +20%, because workers took
      <b>8 more hours of leisure</b> a week. So earnings <b>understate</b> the gain in well-being.`,
  },
};
Object.assign(MODELS.data, { R: MODELS.bend.R, U: MODELS.bend.U, ic: MODELS.bend.ic });
const DATA = [[1890, 1.89, 59.0], [1909, 2.63, 51.0], [1920, 3.11, 47.4], [1930, 3.69, 42.1], [1940, 5.27, 38.1], [1950, 6.86, 40.5], [1960, 8.56, 39.7], [1970, 9.66, 39.8], [1983, 10.74, 40.1]];

function nice(v) {
  const p = 10 ** Math.floor(Math.log10(v)), f = v / p;
  return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => f <= s + 1e-9) || 10) * p;
}

export default function create({ gsap }) {
  const group = new THREE.Group();
  const L = new Diagram({ xMax: 80, yMax: 400, xLabel: 'R (leisure)', yLabel: 'C', w: 17, d: 17 });
  const S2 = new Diagram({ xMax: 80, yMax: 15, xLabel: 'L (hours)', yLabel: 'w', w: 14, d: 14 });
  L.group.position.x = -9.5; S2.group.position.set(10.5, 0, -1.5);
  group.add(L.group, S2.group);
  const dataG = new THREE.Group(); S2.group.add(dataG);
  let key = 'bend', root = null;
  const st = { w: 1.5, M: 80 };

  function opt(m) {
    const R = Math.min(m.Rb, Math.max(0, m.R(st.w, st.M, m.Rb)));
    return { R, Lh: m.Rb - R, C: st.M + st.w * (m.Rb - R) };
  }
  function drawData() {
    while (dataG.children.length) { const c = dataG.children.pop(); c.traverse((o) => { o.geometry?.dispose(); if (o.isCSS2DObject) o.element.remove(); }); }
    if (!MODELS[key].data) return;
    S2.polyline('dataLine', DATA.map(([, w, h]) => [h, w]), { color: COL.new, r: 0.06 });
    DATA.forEach(([y, w, h], i) => {
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshBasicMaterial({ color: COL.new }));
      s.position.copy(S2.toW(h, w, 0.15)); dataG.add(s);
      if (i % 2 === 0 || i === DATA.length - 1) { const l = label(String(y), 'line', COL.new); l.position.copy(S2.toW(h, w, 0.7)).add(new THREE.Vector3(0.9, 0, 0)); dataG.add(l); }
    });
  }
  function render(full = false) {
    const m = MODELS[key], o = opt(m);
    if (full) {
      L.setRange(m.Rb, L.yMax, m.Rname || 'R (leisure)', m.Cname || 'C');
      S2.setRange(m.data ? 70 : m.Rb, m.data ? 12 : nice(m.w[1]), 'L (hours)', 'w');
      drawData();
    }
    // left: budget and choice
    const top = st.M + st.w * m.Rb, yMax = nice(Math.max(top, 20) * 1.08);
    if (Math.abs(yMax - L.yMax) > 1e-9) L.setRange(m.Rb, yMax);
    L.polyline('budget', [[0, top], [m.Rb, st.M], [m.Rb, 0]], { color: COL.new, r: 0.08 });
    const u = m.U(o.C, Math.max(o.R, 1e-6));
    const pts = [];
    for (let i = 1; i <= 160; i++) { const R = m.Rb * i / 160, C = m.ic(R, u); if (isFinite(C) && C >= 0 && C <= L.yMax) pts.push([R, C]); }
    L.polyline('ic', pts, { color: COL.ic, r: 0.05 });
    L.flag('fW', m.Rb, st.M, { color: C9.omega, text: `ω = (${m.Rb}, ${fmt(st.M)})`, h: 2.4, side: -1 });
    L.flag('fX', o.R, o.C, { color: COL.comp, text: `R = ${fmt(o.R, 1)}, C = ${fmt(o.C, 0)}`, h: 1.7 });
    L.arrow('aL', m.Rb, o.R, 0, { color: COL.new, text: `labor L = ${fmt(o.Lh, 1)}` });
    // right: the supply curve and the current point
    const curve = [];
    if (!m.data) for (let i = 0; i <= 120; i++) { const w = m.w[0] + (m.w[1] - m.w[0]) * i / 120; const s = { ...st, w }; const R = Math.min(m.Rb, Math.max(0, m.R(w, s.M, m.Rb))); curve.push([m.Rb - R, w]); }
    else for (let i = 0; i <= 120; i++) { const w = 1.5 + 10.5 * i / 120; const R = Math.min(m.Rb, m.R(w, 80, 80)); curve.push([80 - R, w]); }
    S2.polyline('curve', curve, { color: m.data ? COL.mute : COL.comp, r: m.data ? 0.04 : 0.07, dashed: !!m.data });
    S2.show('dataLine', !!m.data); S2.show('curve', !m.data);
    if (!m.data) S2.flag('fP', o.Lh, st.w, { color: COL.comp, text: `w = ${fmt(st.w, 2)}`, h: 1.4 }); else S2.clear('fP');
    if (!root) return;
    root.querySelector('#s7-wv').textContent = fmt(st.w, 2);
    root.querySelector('#s7-mv').textContent = fmt(st.M, 0);
    root.querySelector('#s7-w').value = st.w;
    root.querySelector('#s7-L').textContent = fmt(o.Lh, 2);
    root.querySelector('#s7-R').textContent = fmt(o.R, 2);
    root.querySelector('#s7-C').textContent = fmt(o.C, 1);
  }
  function choose(k) {
    key = k; const m = MODELS[k];
    st.w = m.w0; st.M = m.M;
    if (root) {
      root.querySelectorAll('[data-k]').forEach((b) => b.classList.toggle('on', b.dataset.k === k));
      const w = root.querySelector('#s7-w'); w.min = m.w[0]; w.max = m.w[1];
      root.querySelector('#s7-mrow').style.display = m.hasM ? '' : 'none';
      const mm = root.querySelector('#s7-m'); mm.max = m.Mmax || 100; mm.value = st.M;
      root.querySelector('#s7-text').innerHTML = m.text;
      root.querySelector('#s7-wrow').style.display = m.data ? 'none' : '';
    }
    render(true);
  }
  function sweep() {
    const m = MODELS[key]; if (m.data) return;
    gsap.killTweensOf(st);
    gsap.timeline().to(st, { w: m.w[0], duration: 1, ease: 'power1.inOut', onUpdate: render })
      .to(st, { w: m.w[1], duration: 3, ease: 'power1.inOut', onUpdate: render })
      .to(st, { w: m.w0, duration: 1.2, ease: 'power1.inOut', onUpdate: render });
  }

  choose(key);

  return {
    group, title: 'Selling your time', kicker: 'Labor supply',
    view: { pos: [1, 34, 36], target: [1, 0, 3] },
    html: `${solButtons(3, 4, 5, 8)}
      <p>Your endowment is <b>time</b>: R̄ hours. You keep R as leisure and <b>sell</b> the rest, L = R̄ − R, at wage w.
      Budget: <b>p<sub>c</sub>C + wR = M + wR̄</b>. A wage change swings the line around the <span class="c-omega">endowment point</span>.</p>
      <div class="seg wrap">${Object.entries(MODELS).map(([k, m]) => `<button data-k="${k}">${m.tab}</button>`).join('')}</div>
      <label class="slider" id="s7-wrow"><span>Wage w = <b id="s7-wv"></b></span><input id="s7-w" type="range" step="0.05"></label>
      <label class="slider" id="s7-mrow"><span>Non-labor income M = <b id="s7-mv"></b></span><input id="s7-m" type="range" min="0" step="1"></label>
      <div class="grid3"><div class="stat"><span>Labor L</span><b id="s7-L"></b></div><div class="stat"><span>Leisure R</span><b id="s7-R"></b></div><div class="stat"><span>Consumption</span><b id="s7-C"></b></div></div>
      <p class="out" id="s7-text"></p>
      <button class="btn" id="s7-go">Sweep the wage <kbd>Space</kbd></button>
      <div class="qa">
        <details><summary>Review Q5: the day grows from 24 to 30 hours. What happens to the budget line?</summary>
          <p>A pure endowment change: the line shifts <b>out, parallel</b> to the old one (same wage, same slope).</p></details>
        <details><summary>Review Q6: leisure is an inferior good. Slope of labor supply?</summary>
          <p>Both effects of a higher wage now cut leisure: labor supply must slope <b>upward</b>.</p></details>
      </div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => choose(b.dataset.k)));
      el.querySelector('#s7-w').oninput = (e) => { gsap.killTweensOf(st); st.w = +e.target.value; render(); };
      el.querySelector('#s7-m').oninput = (e) => { st.M = +e.target.value; render(); };
      el.querySelector('#s7-go').onclick = sweep;
      choose(key);
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: sweep, spaceLabel: 'Sweep wage',
  };
}

import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { C14, slab, phoneView } from '../kit.js';

// PS 11, Problem 6 (b–d), honey: demand p = 100 − Q, supply p = 20 + Q. A tax, a price floor or a price ceiling.
const MODES = {
  free: { tab: 'Free market' },
  tax: { tab: 'Tax', min: 0, max: 60, v: 20, lab: 'Tax per kg t' },
  floor: { tab: 'Price floor', min: 60, max: 95, v: 70, lab: 'Floor p<sub>f</sub>' },
  ceil: { tab: 'Price ceiling', min: 25, max: 60, v: 50, lab: 'Ceiling p<sub>c</sub>' },
};
const NOTES = {
  free: 'p* = 60, Q* = 40: CS = PS = 800, total 1,600. No trade with value above cost is left out.',
  tax: '<b>(b) t = 20:</b> p<sub>d</sub> − p<sub>s</sub> = 20 and 100 − p<sub>d</sub> = p<sub>s</sub> − 20, so <b>p<sub>d</sub> = 70, p<sub>s</sub> = 50, Q = 30</b>. '
    + 'CS = 450, PS = 450, revenue = 600, <b>DWL = ½ × 20 × 10 = 100</b>. Equal slopes, so buyers and sellers each bear 10 Lari.',
  floor: '<b>(c) floor 70:</b> buyers take only 30. If the cheapest producers supply them: CS = 450 (−350), '
    + 'PS = 450 + 20 × 30 = <b>1,050</b> (+250), <b>DWL = 100</b>. Producers gain at consumers\' expense.',
  ceil: '<b>(d) ceiling 50:</b> only 30 is supplied, and buyers would pay up to <b>p<sub>e</sub> = 70</b> for the 30th kg, so a ration coupon sells for '
    + '<b>70 − 50 = 20 Lari/kg</b>. If the honey reaches the buyers who value it most: CS = 450 + 600 = 1,050, PS = 450, DWL = 100. That is only a '
    + '<b>lower bound</b>: queues or random rationing waste more.',
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'Q (thousand kg)', yLabel: 'p (Lari)', w: 20, d: 19 });
  group.add(D.group);
  let mode = 'tax', root = null, random = false;
  const st = { v: 20 };

  function solve() {
    const v = st.v;
    if (mode === 'free') return { Q: 40, pd: 60, ps: 60, cs: 800, pss: 800, rev: 0, dwl: 0 };
    if (mode === 'tax') {
      const Q = Math.max(0, (80 - v) / 2), pd = 100 - Q, ps = 20 + Q;
      return { Q, pd, ps, cs: Q * Q / 2, pss: Q * Q / 2, rev: v * Q, dwl: v * (40 - Q) / 2 };
    }
    if (mode === 'floor') {
      const Q = 100 - v, c = 20 + Q;
      return { Q, pd: v, ps: v, c, cs: Q * Q / 2, pss: (v - c) * Q + Q * Q / 2, rev: 0, dwl: (v - c) * (40 - Q) / 2 };
    }
    const Q = v - 20, pe = 100 - Q, Qd = 100 - v;
    const best = Q * (100 - v) - Q * Q / 2, rnd = (Q / Qd) * Qd * Qd / 2;
    const cs = random ? rnd : best;
    return { Q, pd: v, ps: v, pe, Qd, cs, best, pss: Q * Q / 2, rev: 0, dwl: 1600 - cs - Q * Q / 2 };
  }
  function render() {
    const r = solve(), Q = r.Q;
    D.polyline('dem', [[0, 100], [100, 0]], { color: C14.demand, r: 0.07 });
    D.polyline('sup', [[0, 20], [80, 100]], { color: C14.supply, r: 0.07 });
    ['cs', 'ps', 'rev', 'dwl', 'rent', 'l1', 'l2', 'f1', 'f2'].forEach((id) => D.clear(id));
    const A = (id, pts, color, text, o = {}) => slab(D, id, pts, { color, text, h: 0.35, ...o });
    if (mode === 'free') {
      A('cs', [[0, 100], [0, 60], [40, 60]], C14.cs, 'CS 800'); A('ps', [[0, 60], [0, 20], [40, 60]], C14.ps, 'PS 800');
    } else if (mode === 'tax') {
      A('cs', [[0, 100], [0, r.pd], [Q, r.pd]], C14.cs, `CS ${fmt(r.cs, 0)}`);
      A('rev', [[0, r.pd], [0, r.ps], [Q, r.ps], [Q, r.pd]], C14.tax, `tax ${fmt(r.rev, 0)}`);
      A('ps', [[0, r.ps], [0, 20], [Q, r.ps]], C14.ps, `PS ${fmt(r.pss, 0)}`);
      A('dwl', [[Q, r.pd], [Q, r.ps], [40, 60]], C14.dwl, `DWL ${fmt(r.dwl, 0)}`, { lh: 1.3, h: 0.5 });
      D.polyline('l1', [[0, r.pd], [Q, r.pd]], { color: C14.cs, r: 0.04 }); D.polyline('l2', [[0, r.ps], [Q, r.ps]], { color: C14.ps, r: 0.04 });
      D.flag('f1', Q, r.pd, { color: C14.cs, text: `p<sub>d</sub> = ${fmt(r.pd, 1)}`, h: 1.8, drop: false });
      D.flag('f2', Q, r.ps, { color: C14.ps, text: `p<sub>s</sub> = ${fmt(r.ps, 1)}`, h: 1.2, drop: false });
    } else if (mode === 'floor') {
      A('cs', [[0, 100], [0, st.v], [Q, st.v]], C14.cs, `CS ${fmt(r.cs, 0)}`);
      A('ps', [[0, st.v], [0, 20], [Q, r.c], [Q, st.v]], C14.ps, `PS ${fmt(r.pss, 0)}`);
      A('dwl', [[Q, st.v], [Q, r.c], [40, 60]], C14.dwl, `DWL ${fmt(r.dwl, 0)}`, { lh: 1.3, h: 0.5 });
      D.polyline('l1', [[0, st.v], [100, st.v]], { color: '#fbbf24', r: 0.04, dashed: true });
      D.flag('f1', 100 - st.v, st.v, { color: '#fbbf24', text: `floor ${fmt(st.v, 1)}`, h: 1.8, drop: false });
    } else {
      if (!random) {
        A('cs', [[0, 100], [0, r.pe], [Q, r.pe]], C14.cs, `CS ${fmt(r.best - Q * (r.pe - st.v), 0)}`);
        A('rent', [[0, r.pe], [0, st.v], [Q, st.v], [Q, r.pe]], C14.rent, `coupon value ${fmt(Q * (r.pe - st.v), 0)}`);
      } else A('cs', [[0, 100], [0, st.v], [Q, st.v], [Q, r.pe]], C14.cs, `CS ${fmt(r.cs, 0)} (random)`, { opacity: 0.32 });
      A('ps', [[0, st.v], [0, 20], [Q, st.v]], C14.ps, `PS ${fmt(r.pss, 0)}`);
      A('dwl', [[Q, r.pe], [Q, st.v], [40, 60]], C14.dwl, `DWL ${fmt(Math.min(r.dwl, (r.pe - st.v) * (40 - Q) / 2), 0)}${random ? '+' : ''}`, { lh: 1.3, h: 0.5 });
      D.polyline('l1', [[0, st.v], [100, st.v]], { color: '#fbbf24', r: 0.04, dashed: true });
      D.flag('f1', Q, r.pe, { color: C14.rent, text: `p<sub>e</sub> = ${fmt(r.pe, 1)}`, h: 1.8, drop: false });
    }
    if (!root) return;
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    const M = MODES[mode], sl = root.querySelector('#s7-s'), box = root.querySelector('#s7-sl');
    box.style.display = M.min == null ? 'none' : '';
    if (M.min != null) { sl.min = M.min; sl.max = M.max; sl.value = st.v; set('#s7-lab', M.lab); set('#s7-v', fmt(st.v, 1)); }
    root.querySelector('#s7-rnd').parentElement.style.display = mode === 'ceil' ? '' : 'none';
    root.querySelector('#s7-rnd').checked = random;
    const rows = [['Quantity traded', fmt(Q, 1)]];
    if (mode === 'tax') rows.push(['Buyers pay p<sub>d</sub> / sellers get p<sub>s</sub>', `${fmt(r.pd, 1)} / ${fmt(r.ps, 1)}`], ['Burden: buyers / sellers', `${fmt(r.pd - 60, 1)} / ${fmt(60 - r.ps, 1)}`]);
    if (mode === 'ceil') rows.push(['Effective price p<sub>e</sub>', fmt(r.pe, 1)], ['Ration coupon price p<sub>e</sub> − p<sub>c</sub>', fmt(r.pe - st.v, 1)]);
    rows.push(['<span class="c-cs">Consumers\' surplus</span>', fmt(r.cs, 1)], ['<span class="c-ps">Producers\' surplus</span>', fmt(r.pss, 1)]);
    if (mode === 'tax') rows.push(['<span class="c-r">Tax revenue</span>', fmt(r.rev, 1)]);
    rows.push(['<span class="c-dwl">Deadweight loss</span>', `<b>${fmt(r.dwl, 1)}</b>`]);
    root.querySelector('#s7-tab').innerHTML = rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
    set('#s7-note', random && mode === 'ceil' ? 'With <b>random rationing</b> among everyone who wants honey at 50 (50 thousand kg demanded), each gets 3/5 of a lot: CS falls to <b>750</b> and the DWL rises to <b>400</b>.' : NOTES[mode]);
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
  }
  function choose(k) { mode = k; gsap.killTweensOf(st); st.v = MODES[k].v ?? 0; render(); }
  function play() {
    const M = MODES[mode]; if (M.min == null) { choose('tax'); }
    const m = MODES[mode]; gsap.killTweensOf(st);
    gsap.timeline().to(st, { v: mode === 'tax' ? m.min : 60, duration: 0.8, onUpdate: render })
      .to(st, { v: m.v, duration: 1.8, ease: 'power2.inOut', onUpdate: render });
  }
  render();

  return {
    group, title: 'Taxes, floors and ceilings', kicker: 'Deadweight loss',
    view: phoneView({ pos: [3, 27, 27], target: [0.5, 0, 2] }),
    html: `
      <div><button class="sl" data-sol="6">Full solution: Problem 6 →</button></div>
      <p>Every policy here cuts trade below 40. The red wedge is the <span class="c-dwl">deadweight loss</span>: units worth more to buyers than they
      cost sellers, which are no longer traded. The rest of the surplus is only <b>moved</b> between buyers, sellers and the state.</p>
      <div class="seg wrap">${Object.entries(MODES).map(([k, m]) => `<button data-m="${k}">${m.tab}</button>`).join('')}</div>
      <label class="slider" id="s7-sl"><span><span id="s7-lab"></span> = <b id="s7-v"></b></span><input id="s7-s" type="range" step="0.5"></label>
      <label class="chk2"><input type="checkbox" id="s7-rnd"> Random rationing instead of the highest-value buyers</label>
      <table class="calc" id="s7-tab"></table>
      <button class="btn" id="s7-go">Bring in the policy <kbd>Space</kbd></button>
      <p class="out" id="s7-note"></p>
      <div class="qa"><details><summary>Review 14.1: 100 consumers each value one unit at $12; it costs $10. A $1 tax: deadweight loss?</summary>
        <p><b>Zero.</b> The price rises to $11, but all 100 units are still sold: no trade is lost, so the tax only moves surplus.</p></details></div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => choose(b.dataset.m)));
      el.querySelector('#s7-s').oninput = (e) => { gsap.killTweensOf(st); st.v = +e.target.value; render(); };
      el.querySelector('#s7-rnd').onchange = (e) => { random = e.target.checked; render(); };
      el.querySelector('#s7-go').onclick = play;
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: play, spaceLabel: 'Apply policy',
  };
}

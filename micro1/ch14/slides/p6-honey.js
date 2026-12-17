import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { C14, slab, partsUI, phoneView } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 6, honey: demand p = 100 − Q, supply p = 20 + Q.
// (a) free market, (b) a tax of 20, (c) a price floor of 70, (d) a price ceiling of 50.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'Q (thousand kg)', yLabel: 'p (Lari)', w: 20, d: 19 });
  group.add(D.group);
  let mode = 'free', root = null, random = false;
  const st = { v: 0 };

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
    const r2 = solve();
    root.querySelector('#p6-rnd').parentElement.style.display = mode === 'ceil' ? '' : 'none';
    root.querySelector('#p6-rnd').checked = random;
    const rows = [['Quantity traded', fmt(r2.Q, 0)]];
    if (mode === 'free') rows.push(['Price', '60']);
    if (mode === 'tax') rows.push(['Buyers pay p<sub>d</sub> / sellers get p<sub>s</sub>', `${fmt(r2.pd, 0)} / ${fmt(r2.ps, 0)}`], ['Burden: buyers / sellers', `${fmt(r2.pd - 60, 0)} / ${fmt(60 - r2.ps, 0)}`]);
    if (mode === 'floor') rows.push(['Price (floor)', '70']);
    if (mode === 'ceil') rows.push(['Effective price p<sub>e</sub>', fmt(r2.pe, 0)], ['Ration coupon price p<sub>e</sub> − p<sub>c</sub>', fmt(r2.pe - st.v, 0)]);
    rows.push(['<span class="c-cs">Consumers\' surplus</span>', fmt(r2.cs, 0)], ['<span class="c-ps">Producers\' surplus</span>', fmt(r2.pss, 0)]);
    if (mode === 'tax') rows.push(['<span class="c-r">Tax revenue</span>', fmt(r2.rev, 0)]);
    rows.push(['<span class="c-dwl">Deadweight loss</span>', `<b>${fmt(r2.dwl, 0)}${mode === 'ceil' && !random ? ' (lower bound)' : ''}</b>`]);
    root.querySelector('#p6-tab').innerHTML = rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('');
    const nt = root.querySelector('#p6-note');
    nt.style.display = random && mode === 'ceil' ? '' : 'none';
    nt.innerHTML = 'If the 30 is shared <b>at random</b> among everyone who wants honey at 50 (50 thousand kg demanded), each buyer gets 3/5 of a lot: '
      + 'CS = 3/5 × ½ × 50 × 50 = <b>750</b>, so the DWL rises to 1,600 − 750 − 450 = <b>400</b>.';
  }
  const MODE = ['free', 'tax', 'floor', 'ceil'], VAL = [0, 20, 70, 50];
  function onPart(i) {
    gsap.killTweensOf(st); mode = MODE[i]; random = false;
    if (i === 0) { st.v = 0; render(); return; }
    st.v = i === 1 ? 0 : 60; render();
    gsap.to(st, { v: VAL[i], duration: 1.6, ease: 'power2.inOut', onUpdate: render });
  }
  const UI = partsUI(PS[5], onPart);
  onPart(0);

  return {
    group, title: 'Problem 6: the honey market', kicker: 'P6 · Honey',
    view: phoneView({ pos: [3, 27, 27], target: [0.5, 0, 2] }),
    html: `${UI.html}
      <table class="calc" id="p6-tab"></table>
      <label class="chk2"><input type="checkbox" id="p6-rnd"> (d) Ration at random instead of to the highest-value buyers</label>
      <p class="out" id="p6-note"></p>
      <div class="links">
        <a class="lk" href="../">🏔️ Micro 1 · all chapters</a>
        <a class="lk" href="../../">🚀 Principles of Micro</a>
      </div>
      <div class="contact"><span>Questions?</span><b>Oto Kant</b> on Facebook · <a id="p6-mail"></a></div>`,
    mount(el) {
      root = el; UI.mount(el);
      const mail = el.querySelector('#p6-mail'); const addr = ['otar.kantidze', 'iset.ge'].join('@');
      mail.textContent = addr; mail.href = 'mailto:' + addr;
      el.querySelector('#p6-rnd').onchange = (e) => { random = e.target.checked; render(); };
      render();
    },
    leave() { root = null; UI.leave(); gsap.killTweensOf(st); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

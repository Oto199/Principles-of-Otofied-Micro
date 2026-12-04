import * as THREE from 'three';
import { EconGraph3D, COLORS, niceStep } from '../graph3d.js';
import { makeMarket, tariff, tariffPolys, freeTrade, LECTURE } from '../econ.js';
import { stat, setVal, callout, hex, icon } from '../ui.js';

const PRESETS = {
  shirts: { name: 'Lecture: shirts', ...LECTURE },
  steel: { name: 'Steel', a: 200, b: 2, c: -40, d: 4, Pw: 25, t: 8 },
  exporter: { name: 'Exporter case', a: 900, b: 100, c: -200, d: 100, Pw: 7, t: 1 },
};
const FIELDS = [
  { k: 'a', label: 'Demand intercept a', hint: 'Q<sub>D</sub> when P = 0' },
  { k: 'b', label: 'Demand slope b', hint: 'ΔQ<sub>D</sub> per $1 rise' },
  { k: 'c', label: 'Supply intercept c', hint: 'Q<sub>S</sub> when P = 0 (may be &lt; 0)' },
  { k: 'd', label: 'Supply slope d', hint: 'ΔQ<sub>S</sub> per $1 rise' },
  { k: 'Pw', label: 'World price P<sub>W</sub>', hint: '$ per unit' },
  { k: 't', label: 'Specific tariff t', hint: '$ per unit' },
];

export default function create({ gsap, index }) {
  const group = new THREE.Group();
  const params = { ...PRESETS.shirts };
  const anim = { t: params.t };
  let G = null, m = null, scaleKey = '';

  // pedestal under the live graph
  const ped = new THREE.Mesh(new THREE.BoxGeometry(14, 0.3, 6.5), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.4, roughness: 0.5 }));
  ped.position.set(5.5, -0.35, 0); group.add(ped);
  const pedEdge = new THREE.LineSegments(new THREE.EdgesGeometry(ped.geometry), new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4 }));
  pedEdge.position.copy(ped.position); group.add(pedEdge);

  function valid(p) {
    const errs = [];
    if (!(p.b > 0)) errs.push('Demand slope b must be positive (demand slopes down).');
    if (!(p.d > 0)) errs.push('Supply slope d must be positive (supply slopes up).');
    if (!(p.a > 0)) errs.push('Demand intercept a must be positive.');
    if (!(p.Pw > 0)) errs.push('World price must be positive.');
    if (!(p.t >= 0)) errs.push('Tariff must be zero or positive.');
    if (!errs.length) {
      const Ps = (p.a - p.c) / (p.b + p.d);
      if (!(Ps > 0) || !(p.a - p.b * Ps > 0)) errs.push('These curves do not cross at a positive price and quantity.');
    }
    return errs;
  }

  function build() {
    m = makeMarket(params);
    const pTop = Math.max(m.Pstar, params.Pw + params.t, params.Pw) * 1.45;
    const pMax = Math.min(m.choke * 1.02, pTop) > m.Pstar * 1.15 ? Math.min(m.choke * 1.02, pTop) : pTop;
    const qMax = Math.max(m.D(Math.min(params.Pw, m.Pstar)), m.S(pMax), m.Qstar) * 1.12;
    const qs = niceStep(qMax), ps = niceStep(pMax);
    const QM = Math.ceil(qMax / qs) * qs, PM = Math.ceil(pMax / ps) * ps;
    const key = [params.a, params.b, params.c, params.d, QM, PM].join('|');
    if (key !== scaleKey) {
      scaleKey = key;
      G?.dispose();
      G = new EconGraph3D({ slide: index, qMax: QM, pMax: PM, width: 11, height: 7, depth: 4, qStep: qs, pStep: ps, qLabel: 'Quantity', pLabel: 'Price ($)' });
      G.curve('D', m.D, 0, Math.min(m.choke, PM), COLORS.demand, 'D');
      G.curve('S', m.S, m.pMinS, PM, COLORS.supply, 'S');
      for (const k of 'ABCD') G.area(k, null, COLORS[k], k, { depth: 0.55, opacity: 0.68 });
      G.area('gain', null, COLORS.gain, 'Gain from<br>trade', { depth: 0.4, opacity: 0.5 });
      G.plane('world', COLORS.world, 'P<sub>W</sub>', { opacity: 0.12 });
      G.plane('tariff', COLORS.tariff, 'P<sub>W</sub> + t', { opacity: 0.15 });
      G.plane('aut', COLORS.autarky, 'P*', { opacity: 0.06 });
      G.marker('qs', COLORS.supply, ''); G.marker('qd', COLORS.demand, '');
      G.bracket('imp', COLORS.tariff);
      group.add(G.group);
    }
    draw();
  }

  function draw() {
    if (!G) return;
    const r = tariff(m, params.Pw, anim.t);
    const ft = freeTrade(m, params.Pw);
    G.setPlane('world', params.Pw);
    G.setPlaneText('world', `P<sub>W</sub> $${+params.Pw.toFixed(2)}`);
    G.setPlane('aut', m.Pstar);
    G.setPlaneText('aut', `P* $${+m.Pstar.toFixed(2)}`);
    const importer = ft.role === 'importer';
    G.setPlane('tariff', Math.min(params.Pw + anim.t, m.Pstar));
    G.setPlaneText('tariff', r.prohibitive ? 'Prohibitive: P = P*' : `P<sub>W</sub> + t $${+(params.Pw + anim.t).toFixed(2)}`);
    G.planes.tariff.visible = importer && anim.t > 1e-3;
    const polys = importer ? tariffPolys(m, r) : null;
    for (const k of 'ABCD') { G.area(k, polys?.[k]); G.setAreaText(k, k); }
    G.area('gain', !importer && ft.role === 'exporter' ? [[m.S(params.Pw), params.Pw], [m.Qstar, m.Pstar], [m.D(params.Pw), params.Pw]] : null);
    const P = importer ? r.P : params.Pw;
    G.setMarker('qs', m.S(P), P); G.setMarker('qd', m.D(P), P);
    const tr = m.D(P) - m.S(P);
    G.setBracket('imp', m.S(P), m.D(P), P, `${tr >= 0 ? 'Imports' : 'Exports'} ${num(Math.abs(tr))}`, tr >= 0 ? 0.5 : -0.5);
  }

  const html = `
    <p class="text-sm text-slate-300 mb-3">Type any linear market. The 3D diagram and every number update instantly.</p>
    <div class="formula mb-3">Q<sub>D</sub> = <b class="text-sky-300">a</b> − <b class="text-sky-300">b</b>·P &nbsp;&nbsp; Q<sub>S</sub> = <b class="text-pink-300">c</b> + <b class="text-pink-300">d</b>·P</div>
    <div class="flex gap-2 mb-3 flex-wrap">${Object.entries(PRESETS).map(([k, p]) => `<button class="chip" data-preset="${k}">${p.name}</button>`).join('')}</div>
    <div class="grid grid-cols-2 gap-2 mb-3">
      ${FIELDS.map((f) => `<label class="field"><span class="text-[11px] text-slate-300">${f.label}</span>
        <input type="number" step="any" data-k="${f.k}" value="${params[f.k]}" class="num"><span class="text-[10px] text-slate-500">${f.hint}</span></label>`).join('')}
    </div>
    <div id="s5-err" class="hidden role role-error mb-3"></div>
    <div id="s5-out">
      <div class="sect">Autarky</div>
      <div class="grid grid-cols-2 gap-2 mb-2">${stat('Ps', 'Price P*', hex(COLORS.autarky))}${stat('Qs', 'Quantity Q*', hex(COLORS.autarky))}</div>
      <div class="sect">Free trade at P<sub>W</sub></div>
      <div class="grid grid-cols-3 gap-2 mb-2">${stat('fqd', 'Q<sub>D</sub>', hex(COLORS.demand))}${stat('fqs', 'Q<sub>S</sub>', hex(COLORS.supply))}${stat('fimp', 'Imports', hex(COLORS.world))}</div>
      <div class="sect">With tariff</div>
      <div class="grid grid-cols-4 gap-2 mb-2">${stat('tP', 'Price', hex(COLORS.tariff))}${stat('tqd', 'Q<sub>D</sub>', hex(COLORS.demand))}${stat('tqs', 'Q<sub>S</sub>', hex(COLORS.supply))}${stat('timp', 'Imports', hex(COLORS.tariff))}</div>
      <div class="sect">Welfare effects</div>
      <div class="grid grid-cols-2 gap-2 mb-2">
        ${stat('A', 'Producer surplus gain (A)', hex(COLORS.A))}
        ${stat('C', 'Tariff revenue (C)', hex(COLORS.C))}
        ${stat('B', 'Wasted production cost (B)', hex(COLORS.B))}
        ${stat('D', 'Lost consumption value (D)', hex(COLORS.D))}
        ${stat('dwl', 'Total deadweight loss (B + D)', '#fda4af')}
        ${stat('loss', 'Consumer surplus loss', '#f8fafc')}
      </div>
      <div id="s5-flag" class="role mb-3"></div>
      <details class="work mb-3"><summary>${icon('calculator', 14)} Show the work</summary><div id="s5-work" class="mt-2 font-mono text-[11.5px] leading-relaxed text-slate-300"></div></details>
    </div>
    ${callout('Units follow your inputs: if Q is in millions and P in dollars, the areas are in $ millions.')}
  `;

  let root;
  function mount(el) {
    root = el;
    el.querySelectorAll('[data-k]').forEach((inp) => inp.addEventListener('input', () => {
      const v = parseFloat(inp.value);
      params[inp.dataset.k] = Number.isFinite(v) ? v : NaN;
      if (inp.dataset.k === 't') { gsap.killTweensOf(anim); anim.t = params.t; }
      recalc();
    }));
    el.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      Object.assign(params, PRESETS[b.dataset.preset]);
      el.querySelectorAll('[data-k]').forEach((inp) => { inp.value = params[inp.dataset.k]; });
      gsap.killTweensOf(anim); anim.t = params.t;
      recalc();
    }));
    recalc();
  }

  function recalc() {
    const errs = valid(params);
    if (root) {
      const e = root.querySelector('#s5-err');
      e.classList.toggle('hidden', !errs.length);
      e.innerHTML = errs.join('<br>');
      root.querySelector('#s5-out').style.opacity = errs.length ? 0.35 : 1;
    }
    if (errs.length) return;
    build();
    if (!root) return;
    const r = tariff(m, params.Pw, params.t), ft = freeTrade(m, params.Pw);
    const $ = (v) => '$' + money(v);
    setVal(root, 'Ps', $(m.Pstar)); setVal(root, 'Qs', num(m.Qstar));
    setVal(root, 'fqd', num(ft.qd)); setVal(root, 'fqs', num(ft.qs));
    setVal(root, 'fimp', ft.role === 'exporter' ? `−${num(ft.exports)}` : num(ft.imports));
    root.querySelector('[data-stat="fimp"] div').innerHTML = ft.role === 'exporter' ? 'Exports' : 'Imports';
    setVal(root, 'tP', $(r.P)); setVal(root, 'tqd', num(r.qd1)); setVal(root, 'tqs', num(r.qs1)); setVal(root, 'timp', num(r.imports1));
    for (const k of ['A', 'B', 'C', 'D', 'dwl', 'loss']) setVal(root, k, $(r[k]));
    const flag = root.querySelector('#s5-flag');
    if (ft.role === 'exporter') {
      flag.className = 'role role-exporter mb-3';
      flag.innerHTML = `P<sub>W</sub> ($${num(params.Pw)}) is above autarky ($${num(m.Pstar)}), so this country <b>exports</b> ${num(ft.exports)} units. An import tariff has no effect. Gains from trade: $${num(ft.gain)}.`;
    } else if (ft.role === 'autarky') {
      flag.className = 'role role-autarky mb-3'; flag.innerHTML = 'P<sub>W</sub> equals the autarky price: no trade either way.';
    } else if (r.prohibitive) {
      flag.className = 'role role-autarky mb-3';
      flag.innerHTML = `<b>Prohibitive tariff.</b> P<sub>W</sub> + t = $${num(params.Pw + params.t)} ≥ P* = $${num(m.Pstar)}. Imports vanish, revenue is $0, and the whole gain from trade ($${num(ft.gain)}) becomes deadweight loss. Any t ≥ $${num(r.tPro)} does this.`;
    } else {
      flag.className = 'role role-tariff mb-3';
      flag.innerHTML = `Imports fall from ${num(r.imports0)} to ${num(r.imports1)}. The tariff becomes prohibitive at t ≥ $${num(r.tPro)}.`;
    }
    const P = r.P, dP = P - params.Pw;
    root.querySelector('#s5-work').innerHTML = [
      `P* : a − bP = c + dP → P* = (a − c)/(b + d) = (${num(params.a)} − ${num(params.c)})/(${num(params.b)} + ${num(params.d)}) = <b>${num(m.Pstar)}</b>`,
      `Q* = a − b·P* = <b>${num(m.Qstar)}</b>`,
      `Free trade: Q<sub>D</sub>(${num(params.Pw)}) = ${num(ft.qd)}, Q<sub>S</sub>(${num(params.Pw)}) = ${num(ft.qs)}`,
      ft.role === 'importer' ? `Tariff price P = min(P<sub>W</sub> + t, P*) = <b>${num(P)}</b>, ΔP = ${num(dP)}` : 'No imports, so the tariff has no effect.',
      ft.role === 'importer' ? `A = ∫ Q<sub>S</sub> dP from ${num(params.Pw)} to ${num(P)} = <b>${num(r.A)}</b>` : '',
      ft.role === 'importer' ? `B = Q<sub>S1</sub>·ΔP − A = ${num(r.qs1)}·${num(dP)} − ${num(r.A)} = <b>${num(r.B)}</b>` : '',
      ft.role === 'importer' ? `C = (Q<sub>D1</sub> − Q<sub>S1</sub>)·ΔP = ${num(r.imports1)}·${num(dP)} = <b>${num(r.C)}</b>` : '',
      ft.role === 'importer' ? `D = ½·(Q<sub>D0</sub> − Q<sub>D1</sub>)·ΔP = ½·${num(r.qd0 - r.qd1)}·${num(dP)} = <b>${num(r.D)}</b>` : '',
      ft.role === 'importer' ? `Consumer loss = A + B + C + D = <b>${num(r.loss)}</b>; DWL = B + D = <b>${num(r.dwl)}</b>` : '',
    ].filter(Boolean).map((l) => `<div>${l}</div>`).join('');
  }

  return {
    group, title: 'Live Trade & Tariff Calculator', kicker: 'Calculator', icon: 'calculator',
    view: { pos: [6.8, 7, 20], target: [6.0, 3.3, 0] },
    html, mount,
    enter() { if (!G) recalc(); },
    spaceLabel: 'Animate tariff 0 → t',
    space() {
      if (valid(params).length) return;
      gsap.killTweensOf(anim);
      gsap.fromTo(anim, { t: 0 }, { t: params.t, duration: 2, ease: 'power1.inOut', onUpdate: draw });
    },
    update(dt, t, active) { if (!G && active === true) recalc(); },
    leave() { root = null; },
  };
}

function num(v) {
  if (!Number.isFinite(v)) return '–';
  const r = Math.round(v * 100) / 100;
  return r.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function money(v) {
  if (!Number.isFinite(v)) return '–';
  return Math.abs(v) >= 1000 ? Math.round(v).toLocaleString() : v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

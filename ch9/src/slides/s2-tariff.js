import * as THREE from 'three';
import { EconGraph3D, COLORS, label } from '../graph3d.js';
import { makeMarket, tariff, tariffPolys, LECTURE, fmt } from '../econ.js';
import { slider, stat, setVal, callout, hex, icon } from '../ui.js';

export default function create({ gsap, index }) {
  const m = makeMarket(LECTURE);
  const Pw = LECTURE.Pw;
  const group = new THREE.Group();
  const G = new EconGraph3D({ slide: index, qMax: 1000, pMax: 10, width: 11, height: 7.5, depth: 4, qStep: 100, pStep: 1, qLabel: 'Shirts (millions)', pLabel: 'Price ($/shirt)' });
  group.add(G.group);
  const state = { t: 2 };
  const tPro = m.Pstar - Pw;

  G.curve('D', m.D, 0, m.choke, COLORS.demand, 'Demand');
  G.curve('S', m.S, m.pMinS, 9.5, COLORS.supply, 'Supply');
  const areaNames = {
    A: 'Producer surplus gain',
    B: 'Production DWL',
    C: 'Tariff revenue',
    D: 'Consumption DWL',
  };
  for (const k of 'ABCD') G.area(k, null, COLORS[k], k, { depth: 0.55, opacity: 0.68 });
  G.plane('world', COLORS.world, 'P<sub>W</sub> = $2', { opacity: 0.12 });
  G.plane('tariff', COLORS.tariff, 'P<sub>W</sub> + t', { opacity: 0.16 });
  G.marker('qs0', 0x64748b, ''); G.marker('qd0', 0x64748b, '');
  G.marker('qs1', COLORS.supply, ''); G.marker('qd1', COLORS.demand, '');
  G.bracket('imp', COLORS.tariff);
  G.bracket('imp0', COLORS.world);
  G.marker('eq', COLORS.autarky, '');
  G.setMarker('eq', m.Qstar, m.Pstar, { drop: 'y' });
  const eq = label('Autarky $5.50', 'marker', index); eq.element.style.color = hex(COLORS.autarky);
  eq.position.set(G.x(m.Qstar) + 1.3, G.y(m.Pstar) + 0.25, G.zf); G.group.add(eq);

  // Banner that appears when the tariff is prohibitive
  const banner = label('NO TRADE: tariff is prohibitive', 'banner', index);
  banner.position.set(G.W / 2, G.H + 0.9, G.zf); G.group.add(banner);

  const html = `
    <p class="text-sm text-slate-300 mb-3">Lecture 09 shirt market. World price <b class="text-cyan-300">$2</b>. Drag the tariff and watch the
    <b class="text-amber-300">P<sub>W</sub> + t</b> plane lift domestic price, carving out areas <b>A, B, C, D</b>.</p>
    ${slider({ id: 's2-t', label: 'Tariff t ($/shirt)', min: 0, max: 5, step: 0.05, value: state.t, color: hex(COLORS.tariff) })}
    <div class="flex gap-2 mb-3 flex-wrap">
      <button class="chip" data-t="0">Free trade (t = 0)</button>
      <button class="chip" data-t="2">Lecture case (t = $2)</button>
      <button class="chip chip-warn" id="s2-pro">${icon('gavel', 13)} Prohibitive tariff</button>
    </div>
    <div class="grid grid-cols-4 gap-2 mb-2">
      ${stat('P', 'Domestic price', hex(COLORS.tariff))}
      ${stat('qs', 'Q<sub>S</sub>', hex(COLORS.supply))}
      ${stat('qd', 'Q<sub>D</sub>', hex(COLORS.demand))}
      ${stat('imp', 'Imports', hex(COLORS.tariff))}
    </div>
    <div class="text-[11px] text-slate-400 mb-1 flex items-center gap-1">${icon('info', 12)} Hover a tile to isolate its area in 3D</div>
    <div class="grid grid-cols-2 gap-2 mb-2" id="s2-areas">
      ${'ABCD'.split('').map((k) => stat(k, `<b>Area ${k}</b> · ${areaNames[k]}`, hex(COLORS[k]))).join('')}
    </div>
    <div class="grid grid-cols-2 gap-2 mb-3">
      ${stat('loss', 'Total consumer loss (A+B+C+D)', '#f8fafc')}
      ${stat('dwl', 'Net deadweight loss (B+D)', hex(COLORS.B))}
    </div>
    <div id="s2-note" class="role mb-3"></div>
    <ul class="bullets">
      <li><b>A</b>: domestic producers sell more at a higher price (transfer from consumers).</li>
      <li><b>B</b>: wasted resources. Domestic firms produce shirts that cost more than the $2 world price.</li>
      <li><b>C</b>: government revenue = tariff × imports.</li>
      <li><b>D</b>: lost consumption. Shirts worth more than $2 to buyers are no longer bought.</li>
    </ul>
    ${callout(`At t = $2 the numbers match the lecture: A = $200M, B = $200M, C = $600M, D = $200M, consumer loss = $1.2B.
      With these linear curves autarky is $5.50, so any tariff ≥ <b>$${tPro.toFixed(2)}</b> wipes out imports and the market returns to autarky.`, 'amber')}
  `;

  let root;
  function mount(el) {
    root = el;
    const s = el.querySelector('#s2-t');
    s.addEventListener('input', () => { gsap.killTweensOf(state); state.t = +s.value; refresh(); });
    el.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => animateTo(+b.dataset.t)));
    el.querySelector('#s2-pro').addEventListener('click', () => animateTo(state.t >= tPro ? 2 : Math.min(5, tPro + 1)));
    el.querySelectorAll('#s2-areas [data-stat]').forEach((tile) => {
      tile.addEventListener('mouseenter', () => G.emphasize(tile.dataset.stat));
      tile.addEventListener('mouseleave', () => G.emphasize(null));
      tile.addEventListener('focus', () => G.emphasize(tile.dataset.stat));
      tile.addEventListener('blur', () => G.emphasize(null));
      tile.tabIndex = 0;
    });
    refresh();
  }

  function animateTo(t, dur = 1.2) {
    gsap.killTweensOf(state);
    return gsap.to(state, { t, duration: dur, ease: 'power2.inOut', onUpdate: refresh });
  }

  function refresh() {
    const r = tariff(m, Pw, state.t);
    G.setPlane('world', Pw);
    G.setPlane('tariff', Pw + state.t);
    G.setPlaneText('tariff', `P<sub>W</sub> + t = ${fmt.p(Pw + state.t)}`);
    G.planes.tariff.visible = state.t > 0.01;
    const polys = tariffPolys(m, r);
    for (const k of 'ABCD') {
      G.area(k, polys?.[k]);
      G.setAreaText(k, `<b>${k}</b> ${fmt.money(r[k])}`);
    }
    const show = state.t > 0.01;
    G.setMarker('qs0', r.qs0, Pw); G.setMarker('qd0', r.qd0, Pw);
    G.setMarker('qs1', r.qs1, r.P); G.setMarker('qd1', r.qd1, r.P);
    G.markers.qs1.visible = G.markers.qd1.visible = show;
    G.setBracket('imp', r.qs1, r.qd1, r.P, `Imports ${fmt.q(r.imports1)}`, 0.55);
    G.setBracket('imp0', r.qs0, r.qd0, Pw, `Free-trade imports ${fmt.q(r.imports0)}`, -0.55);
    banner.visible = r.prohibitive;

    if (!root) return;
    root.querySelector('[data-out="s2-t"]').textContent = fmt.p(state.t);
    setVal(root, 'P', fmt.p(r.P));
    setVal(root, 'qs', fmt.q(r.qs1)); setVal(root, 'qd', fmt.q(r.qd1));
    setVal(root, 'imp', fmt.q(r.imports1));
    for (const k of 'ABCD') setVal(root, k, fmt.money(r[k]));
    setVal(root, 'loss', fmt.money(r.loss));
    setVal(root, 'dwl', fmt.money(r.dwl));
    const note = root.querySelector('#s2-note');
    if (r.prohibitive) {
      note.className = 'role role-autarky mb-3';
      note.innerHTML = `<b>Complete autarky.</b> P<sub>W</sub> + t = ${fmt.p(Pw + state.t)} ≥ $5.50, so domestic supply meets all demand. Imports = 0, so tariff revenue C = $0 and the whole gain from trade (${fmt.money(r.dwl)}) is lost as deadweight.`;
    } else if (state.t < 0.01) {
      note.className = 'role role-importer mb-3';
      note.innerHTML = 'Free trade: price = $2, 700M shirts imported, no deadweight loss.';
    } else {
      note.className = 'role role-tariff mb-3';
      note.innerHTML = `Consumers lose ${fmt.money(r.loss)}. Producers gain ${fmt.money(r.A)}, government collects ${fmt.money(r.C)}, and ${fmt.money(r.dwl)} simply disappears.`;
    }
    root.querySelector('#s2-pro').classList.toggle('on', r.prohibitive);
  }

  refresh();
  return {
    group, title: 'Tariff Simulator & Deadweight Loss', kicker: 'Tariffs', icon: 'percent',
    view: { pos: [7.2, 7, 20.5], target: [6.0, 3.5, 0] },
    html, mount,
    spaceLabel: 'Play tariff 0 → $2',
    space() {
      gsap.killTweensOf(state);
      gsap.timeline().to(state, { t: 0, duration: 0.6, ease: 'power2.out', onUpdate: refresh })
        .to(state, { t: 2, duration: 2.2, ease: 'power1.inOut', onUpdate: refresh }, '+=0.3');
    },
    leave() { root = null; G.emphasize(null); },
  };
}

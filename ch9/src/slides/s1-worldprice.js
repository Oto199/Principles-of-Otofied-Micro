import * as THREE from 'three';
import { EconGraph3D, COLORS, label } from '../graph3d.js';
import { makeMarket, freeTrade, surplusPolys, LECTURE, fmt } from '../econ.js';
import { slider, stat, setVal, callout, hex } from '../ui.js';

export default function create({ gsap, index }) {
  const m = makeMarket(LECTURE);
  const group = new THREE.Group();
  const G = new EconGraph3D({ slide: index, qMax: 1000, pMax: 10, width: 11, height: 7, depth: 4, qStep: 100, pStep: 1, qLabel: 'Shirts (millions)', pLabel: 'Price ($/shirt)' });
  group.add(G.group);

  const state = { Pw: 3, open: true, price: 3 };

  G.curve('D', m.D, 0, m.choke, COLORS.demand, 'Demand');
  G.curve('S', m.S, m.pMinS, 9.5, COLORS.supply, 'Supply');
  G.area('cs', null, COLORS.cs, 'Consumer<br>surplus', { depth: 0.35, opacity: 0.5 });
  G.area('ps', null, COLORS.ps, 'Producer<br>surplus', { depth: 0.35, opacity: 0.5 });
  G.area('gain', null, COLORS.gain, 'Gain from<br>trade', { depth: 0.6, opacity: 0.75 });
  G.plane('world', COLORS.world, 'P<sub>World</sub>', { x0: -10, opacity: 0.13 });
  G.plane('dom', COLORS.autarky, 'P<sub>Domestic</sub>', { opacity: 0.1 });
  G.marker('qs', COLORS.supply, 'Q<sub>S</sub>');
  G.marker('qd', COLORS.demand, 'Q<sub>D</sub>');
  G.marker('eq', COLORS.autarky, '');
  G.markers.qd.userData.offset = 0;
  G.bracket('trade', COLORS.world);
  G.setMarker('eq', m.Qstar, m.Pstar);
  const eqLbl = label(`Autarky E: ${fmt.p(m.Pstar)}, ${fmt.q(m.Qstar)}`, 'marker', index);
  eqLbl.element.style.color = hex(COLORS.autarky);
  eqLbl.position.set(G.x(m.Qstar) + 1.6, G.y(m.Pstar) + 0.3, G.zf);
  G.group.add(eqLbl);

  // ---------- the globe, floating on the world-price plane ----------
  const globe = new THREE.Group();
  const R = 2.1;
  const gx = -5.6;
  globe.position.set(gx, 0, 0);
  const core = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), new THREE.MeshStandardMaterial({ color: 0x0b2547, emissive: 0x0a1a33, roughness: 0.6, metalness: 0.2 }));
  globe.add(core);
  globe.add(latLong(R * 1.002));
  globe.add(landDots(R * 1.012));
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.18, 48, 32), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.09, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  globe.add(atmo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.05, 0.03, 8, 128), new THREE.MeshStandardMaterial({ color: COLORS.world, emissive: COLORS.world, emissiveIntensity: 1 }));
  ring.rotation.x = Math.PI / 2;
  const holder = new THREE.Group(); holder.position.set(gx, 0, 0); holder.add(ring);
  const gl = label('World market', 'plane', index); gl.position.set(0, R + 0.7, 0); holder.add(gl);
  group.add(globe, holder);

  // trade routes (globe -> domestic market)
  const routes = [];
  const routeMat = new THREE.LineBasicMaterial({ color: COLORS.world, transparent: true, opacity: 0.5 });
  const dotGeo = new THREE.SphereGeometry(0.07, 10, 10);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc, transparent: true });
  const seeds = [[0.5, 0.4], [1.2, -0.3], [2.2, 0.6], [3.4, -0.5], [4.6, 0.2]];
  for (const [lon, lat] of seeds) {
    const geo = new THREE.BufferGeometry().setFromPoints(new Array(41).fill(0).map(() => new THREE.Vector3()));
    const line = new THREE.Line(geo, routeMat);
    const dots = [0, 0.33, 0.66].map((o) => { const d = new THREE.Mesh(dotGeo, dotMat); d.userData.o = o; group.add(d); return d; });
    group.add(line);
    routes.push({ lon, lat, line, dots, curve: new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()) });
  }

  // ---------- panel ----------
  const html = `
    <p class="text-sm text-slate-300 mb-3">In <b>autarky</b> the domestic market clears at its own price. Open the border and the
    <b class="text-cyan-300">world price</b> plane takes over: domestic buyers and sellers become price-takers.</p>
    <div class="seg mb-3" role="group" aria-label="Regime">
      <button data-mode="closed">Autarky</button><button data-mode="open">Free trade</button>
    </div>
    ${slider({ id: 's1-pw', label: 'World price P<sub>World</sub>', min: 1, max: 8.5, step: 0.05, value: state.Pw, color: hex(COLORS.world) })}
    <div class="flex gap-2 mb-3 flex-wrap">
      <button class="chip" data-pw="2">Lecture: $2</button>
      <button class="chip" data-pw="3">$3</button>
      <button class="chip" data-pw="5.5">= P<sub>Domestic</sub></button>
      <button class="chip" data-pw="7">$7 (exporter)</button>
    </div>
    <div id="s1-role" class="role mb-3"></div>
    <div class="grid grid-cols-3 gap-2 mb-3">
      ${stat('P', 'Price', hex(COLORS.autarky))}
      ${stat('qd', 'Q<sub>D</sub>', hex(COLORS.demand))}
      ${stat('qs', 'Q<sub>S</sub>', hex(COLORS.supply))}
      ${stat('trade', 'Imports', hex(COLORS.world))}
      ${stat('cs', 'Consumer surplus', hex(COLORS.cs))}
      ${stat('ps', 'Producer surplus', hex(COLORS.ps))}
    </div>
    <div class="grid grid-cols-2 gap-2 mb-3">
      ${stat('total', 'Total surplus', '#e2e8f0')}
      ${stat('gain', 'Gain vs. autarky', hex(COLORS.gain))}
    </div>
    <ul class="bullets">
      <li><b>P<sub>World</sub> &lt; P<sub>Domestic</sub> → net importer.</b> Q<sub>D</sub> expands along demand, Q<sub>S</sub> shrinks along supply; the gap Q<sub>D</sub> − Q<sub>S</sub> is imported.</li>
      <li>Consumers gain more surplus than producers lose. The net gain is the green triangle.</li>
      <li>If P<sub>World</sub> &gt; P<sub>Domestic</sub> the country exports and the roles flip: producers gain, consumers lose.</li>
    </ul>
    ${callout('Lecture market: Q<sub>D</sub> = 900 − 100P, Q<sub>S</sub> = 100P − 200. Autarky clears at $5.50 and 350M shirts.')}
  `;

  let root;
  function mount(el) {
    root = el;
    const s = el.querySelector('#s1-pw');
    s.addEventListener('input', () => { state.Pw = +s.value; if (state.open) { gsap.killTweensOf(state); state.price = state.Pw; } refresh(); });
    el.querySelectorAll('[data-pw]').forEach((b) => b.addEventListener('click', () => {
      const v = +b.dataset.pw; s.value = v;
      gsap.to(state, { Pw: v, duration: 0.8, ease: 'power2.inOut', onUpdate: () => { if (state.open) state.price = state.Pw; refresh(); } });
      if (!state.open) setOpen(true);
    }));
    el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setOpen(b.dataset.mode === 'open')));
    refresh();
  }

  function setOpen(open) {
    state.open = open;
    gsap.killTweensOf(state, 'price');
    gsap.to(state, { price: open ? state.Pw : m.Pstar, duration: 1.4, ease: 'power3.inOut', onUpdate: refresh });
    refresh();
  }

  function refresh() {
    const P = state.price;
    const atAut = Math.abs(P - m.Pstar) < 1e-3;
    G.setPlane('world', state.Pw);
    G.setPlane('dom', P);
    G.planes.dom.visible = Math.abs(P - state.Pw) > 0.02;
    globe.position.y = G.y(state.Pw); holder.position.y = G.y(state.Pw);
    const qs = m.S(P), qd = m.D(P);
    G.setMarker('qs', qs, P, { text: `Q<sub>S</sub> ${Math.round(qs)}` });
    G.setMarker('qd', qd, P, { text: `Q<sub>D</sub> ${Math.round(qd)}` });
    G.markers.qs.visible = G.markers.qd.visible = !atAut;
    G.markers.qs.userData.label.visible = G.markers.qd.userData.label.visible = !atAut;
    const polys = surplusPolys(m, P);
    G.area('cs', polys.cs); G.area('ps', polys.ps); G.area('gain', polys.gain);
    const imp = qd - qs;
    G.setBracket('trade', qs, qd, P, `${imp >= 0 ? 'Imports' : 'Exports'} ${Math.round(Math.abs(imp))}M`, imp >= 0 ? -0.5 : 0.5);

    if (!root) return;
    const ft = freeTrade(m, P);
    setVal(root, 'P', fmt.p(P));
    setVal(root, 'qd', fmt.q(qd)); setVal(root, 'qs', fmt.q(qs));
    setVal(root, 'trade', fmt.q(Math.abs(imp)));
    const tl = root.querySelector('[data-stat="trade"] .text-\\[11px\\]');
    if (tl) tl.textContent = imp >= -1e-6 ? 'Imports' : 'Exports';
    setVal(root, 'cs', fmt.money(ft.cs)); setVal(root, 'ps', fmt.money(ft.ps));
    setVal(root, 'total', fmt.money(ft.total));
    setVal(root, 'gain', `+${fmt.money(ft.gain)}`);
    root.querySelector('[data-out="s1-pw"]').textContent = fmt.p(state.Pw);
    root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', (b.dataset.mode === 'open') === state.open));
    const role = root.querySelector('#s1-role');
    const r = !state.open ? ['autarky', 'Autarky: border closed, no trade. Price set by domestic S = D.']
      : state.Pw < m.Pstar - 1e-6 ? ['importer', `Net importer: P<sub>World</sub> ${fmt.p(state.Pw)} &lt; P<sub>Domestic</sub> ${fmt.p(m.Pstar)}. Consumers gain ${fmt.money(ft.cs - ft.csA)}, producers lose ${fmt.money(ft.psA - ft.ps)}.`]
      : state.Pw > m.Pstar + 1e-6 ? ['exporter', `Net exporter: P<sub>World</sub> ${fmt.p(state.Pw)} &gt; P<sub>Domestic</sub> ${fmt.p(m.Pstar)}. Producers gain ${fmt.money(ft.ps - ft.psA)}, consumers lose ${fmt.money(ft.csA - ft.cs)}.`]
      : ['autarky', 'P<sub>World</sub> = P<sub>Domestic</sub>: opening the border changes nothing.'];
    role.className = `role role-${r[0]} mb-3`; role.innerHTML = r[1];
  }

  const tmp = new THREE.Vector3();
  function update(dt, t, active) {
    globe.rotation.y += dt * 0.25;
    const P = state.price;
    const flow = m.D(P) - m.S(P);
    const strength = Math.min(1, Math.abs(flow) / 250);
    const hub = new THREE.Vector3(G.x((m.S(P) + m.D(P)) / 2), G.y(P) + (flow >= 0 ? -0.5 : 0.5), G.zf + 0.3);
    routes.forEach((r, i) => {
      const lon = r.lon + globe.rotation.y;
      tmp.set(Math.cos(r.lat) * Math.sin(lon), Math.sin(r.lat), Math.cos(r.lat) * Math.cos(lon)).multiplyScalar(R);
      tmp.add(globe.position);
      if (tmp.z < globe.position.z - 0.3) tmp.z = globe.position.z + 0.3; // keep departures on the visible side
      const a = tmp.clone(), b = hub.clone();
      const c = a.clone().lerp(b, 0.5); c.y += 2.5 + i * 0.35; c.z += 1.2;
      r.curve.v0.copy(a); r.curve.v1.copy(c); r.curve.v2.copy(b);
      const pts = r.curve.getPoints(40);
      r.line.geometry.setFromPoints(pts);
      r.line.visible = strength > 0.02;
      r.dots.forEach((d) => {
        let u = (t * 0.25 + d.userData.o + i * 0.13) % 1;
        if (flow < 0) u = 1 - u;
        d.position.copy(r.curve.getPoint(u));
        d.visible = strength > 0.02;
      });
    });
    routeMat.opacity = 0.15 + 0.45 * strength;
    dotMat.opacity = strength;
  }

  refresh();
  return {
    group, title: 'Autarky vs. Free Trade: The World Price', kicker: 'World price', icon: 'globe',
    view: { pos: [1.8, 8, 24.5], target: [1.0, 3.1, 0] },
    html, mount, update,
    spaceLabel: 'Open / close border',
    space() { setOpen(!state.open); },
    leave() { root = null; },
  };
}

function latLong(r) {
  const pts = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const y = r * Math.sin((lat * Math.PI) / 180), rr = r * Math.cos((lat * Math.PI) / 180);
    for (let i = 0; i < 64; i++) {
      const a1 = (i / 64) * Math.PI * 2, a2 = ((i + 1) / 64) * Math.PI * 2;
      pts.push(rr * Math.cos(a1), y, rr * Math.sin(a1), rr * Math.cos(a2), y, rr * Math.sin(a2));
    }
  }
  for (let lon = 0; lon < 180; lon += 30) {
    const a = (lon * Math.PI) / 180;
    for (let i = 0; i < 64; i++) {
      const t1 = (i / 64) * Math.PI * 2, t2 = ((i + 1) / 64) * Math.PI * 2;
      pts.push(r * Math.cos(t1) * Math.cos(a), r * Math.sin(t1), r * Math.cos(t1) * Math.sin(a),
        r * Math.cos(t2) * Math.cos(a), r * Math.sin(t2), r * Math.cos(t2) * Math.sin(a));
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18 }));
}

// Stylised "continents": dots wherever a smooth noise field is high.
function landDots(r) {
  const pts = [];
  const n = 5000, golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = golden * i;
    const x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    const f = Math.sin(x * 3.1 + 1.3) * Math.cos(z * 2.7 - 0.4) + Math.sin(y * 4.2 + x * 1.7) * 0.6 + Math.cos(z * 5.1 + y * 2.3) * 0.35;
    if (f > 0.45) pts.push(x * r, y * r, z * r);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color: 0x5eead4, size: 0.055 }));
}

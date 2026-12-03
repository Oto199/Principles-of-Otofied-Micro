import * as THREE from 'three';
import { label } from '../graph3d.js';
import { icon, callout } from '../ui.js';

const MODES = {
  tariff: {
    name: 'Tariff', color: 0xfbbf24, gate: 'CUSTOMS · $2 tariff / shirt',
    who: 'Domestic government', rentTo: 'treasury',
    text: 'Each imported shirt pays $2 at the border. 300M shirts × $2 = <b>$600M tariff revenue</b> (Area C) stays at home.',
    dwl: 400,
  },
  quota: {
    name: 'Import quota', color: 0xa78bfa, gate: 'LICENSE CHECK · cap 300M',
    who: 'Foreign exporters (license holders)', rentTo: 'ship',
    text: 'Imports are capped at 300M shirts. Scarcity pushes the domestic price to $4, but exporters with licences buy at $2 and sell at $4. That <b>$600M quota rent</b> sails away.',
    dwl: 1000,
  },
  auction: {
    name: 'Auctioned quota', color: 0x34d399, gate: 'AUCTIONED LICENCES · cap 300M',
    who: 'Domestic government (auction)', rentTo: 'treasury',
    text: 'If the government <b>auctions</b> the licences, bidders pay up to the $2/shirt rent. The $600M comes home, and the quota becomes equivalent to the tariff.',
    dwl: 400,
  },
};

export default function create({ gsap, index }) {
  const group = new THREE.Group();
  const state = { mode: 'tariff', running: null };

  // ---------- water ----------
  const waterGeo = new THREE.PlaneGeometry(90, 70, 90, 70);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(waterGeo, new THREE.MeshStandardMaterial({ color: 0x0c4a6e, roughness: 0.25, metalness: 0.35, transparent: true, opacity: 0.92, flatShading: true }));
  water.position.set(0, -0.15, -10);
  group.add(water);
  const base = waterGeo.attributes.position.array.slice();

  // ---------- dock + land ----------
  const concrete = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9 });
  const dock = new THREE.Mesh(new THREE.BoxGeometry(26, 1.6, 15), concrete);
  dock.position.set(0, 0.1, 10);
  group.add(dock);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(26, 0.15, 0.3), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e }));
  edge.position.set(0, 0.95, 2.65);
  group.add(edge);
  for (let i = -12; i <= 12; i += 3) {
    const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.4, 10), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
    bol.position.set(i, 1.1, 2.95); group.add(bol);
  }
  // yard markings
  const mark = new THREE.MeshBasicMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.25 });
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), mark);
    r.rotation.x = -Math.PI / 2; r.position.set(-7 + i * 3, 0.91, 12.5); group.add(r);
  }

  // ---------- customs gate ----------
  const gate = new THREE.Group();
  const gateMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.4, metalness: 0.3, roughness: 0.4 });
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4, 0.4), gateMat); p1.position.set(-2, 2.9, 0);
  const p2 = p1.clone(); p2.position.x = 2;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.5, 0.5), gateMat); beam.position.y = 5;
  gate.add(p1, p2, beam);
  const gateLbl = label('', 'sign', index); gateLbl.position.set(0, 5.7, 0); gate.add(gateLbl);
  gate.position.set(0, 0, 8.4);
  group.add(gate);

  // ---------- treasury ----------
  const treasury = new THREE.Group();
  const marble = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(6, 0.6, 4), marble); plinth.position.y = 1.2;
  treasury.add(plinth);
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 3, 16), marble);
    c.position.set(-2.4 + i * 0.96, 3, 1.5); treasury.add(c);
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3, 2.6), new THREE.MeshStandardMaterial({ color: 0xcbd5e1 })); body.position.set(0, 3, -0.3);
  treasury.add(body);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.4, 4.2), marble); roof.position.y = 4.7; treasury.add(roof);
  const ped = new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 1.2)]);
  const pedM = new THREE.Mesh(new THREE.ExtrudeGeometry(ped, { depth: 4, bevelEnabled: false }), marble);
  pedM.position.set(0, 4.9, -2); treasury.add(pedM);
  treasury.add(flag(0x3b82f6, 0xf8fafc, 7.8));
  const tLbl = label(`${icon('landmark', 14)} Domestic Treasury`, 'place', index); tLbl.position.set(0, 9.2, 0); treasury.add(tLbl);
  const tPile = new THREE.Group(); tPile.position.set(0, 1.5, 2.6); treasury.add(tPile);
  const tSum = label('$0', 'money', index); tSum.position.set(0, 2.9, 3); treasury.add(tSum);
  treasury.position.set(6.2, 0, 13);
  group.add(treasury);

  // ---------- ship ----------
  const ship = new THREE.Group();
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-7.5, -2.1); hullShape.lineTo(4.8, -2.1); hullShape.quadraticCurveTo(7.4, -1.4, 8.3, 0);
  hullShape.quadraticCurveTo(7.4, 1.4, 4.8, 2.1); hullShape.lineTo(-7.5, 2.1); hullShape.lineTo(-7.5, -2.1);
  const lower = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 1.0, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.6 }));
  lower.rotation.x = -Math.PI / 2; lower.position.y = -1.0;
  const upper = new THREE.Mesh(new THREE.ExtrudeGeometry(hullShape, { depth: 1.0, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.2 }));
  upper.rotation.x = -Math.PI / 2; upper.position.y = 0.0;
  ship.add(lower, upper);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 3.6), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
  bridge.position.set(-6.3, 2.2, 0); ship.add(bridge);
  const windows = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.35, 3.65), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x38bdf8, emissiveIntensity: 0.9 }));
  windows.position.set(-6.3, 3.0, 0); ship.add(windows);
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0x7c3aed }));
  funnel.position.set(-7, 3.9, 0); ship.add(funnel);
  const sf = flag(0xef4444, 0xfde047, 3.2); sf.position.set(-7.3, 0.8, 1.5); ship.add(sf);
  const sLbl = label(`${icon('anchor', 14)} Foreign exporters`, 'place', index); sLbl.position.set(-6.3, 6.6, 0); ship.add(sLbl);
  const sPile = new THREE.Group(); sPile.position.set(-5.95, 3.47, 0); ship.add(sPile);
  const sSum = label('$0', 'money', index); sSum.position.set(-5.95, 5.2, 0); ship.add(sSum);
  ship.position.set(-1, 0, -1.5);
  group.add(ship);

  // containers: 7 boxes = free-trade imports of 700M shirts (100M each)
  const palette = [0xf97316, 0x0ea5e9, 0x22c55e, 0xe11d48, 0xeab308, 0x8b5cf6, 0x14b8a6];
  const slots = [[-3.6, -0.72], [-1.0, -0.72], [1.6, -0.72], [4.2, -0.72], [-3.6, 0.72], [-1.0, 0.72], [1.6, 0.72]];
  const boxGeo = new THREE.BoxGeometry(2.4, 1.25, 1.35);
  const containers = slots.map(([x, z], i) => {
    const mat = new THREE.MeshStandardMaterial({ color: palette[i], roughness: 0.55, metalness: 0.25, emissive: 0x000000 });
    const c = new THREE.Mesh(boxGeo, mat);
    c.add(new THREE.LineSegments(new THREE.EdgesGeometry(boxGeo), new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.6 })));
    for (let r = -1; r <= 1; r += 0.25) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 1.37), mat);
      rib.position.x = r; c.add(rib);
    }
    c.userData.home = new THREE.Vector3(x, 1.0 + 0.625, z);
    c.position.copy(c.userData.home);
    ship.add(c);
    return c;
  });
  const blocked = label('4 containers (400M shirts) blocked', 'warn', index);
  blocked.position.set(1.5, 3.8, 0); blocked.visible = false; ship.add(blocked);

  // ---------- crane ----------
  const crane = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5, metalness: 0.4 });
  for (const z of [3.4, 7.0]) for (const x of [-1.2, 1.2]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 8, 0.3), steel); leg.position.set(x, 4.9, z); crane.add(leg);
  }
  for (const x of [-1.2, 1.2]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.45, 13), steel); b.position.set(x, 9.0, 1.8); crane.add(b);
  }
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 1.6), new THREE.MeshStandardMaterial({ color: 0x334155 })); cab.position.set(0, 9.9, 6.6); crane.add(cab);
  const trolley = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.5, 1), new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.5 }));
  trolley.position.set(0, 8.6, 5); crane.add(trolley);
  const spreader = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 1.4), new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x713f12 }));
  spreader.position.set(0, 5.5, 5); crane.add(spreader);
  const cable = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: 0xcbd5e1 }));
  crane.add(cable);
  crane.position.set(6, 0, 0);
  group.add(crane);

  // ---------- coins ----------
  const coinGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.13, 24);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xfcd34d, metalness: 0.35, roughness: 0.35, emissive: 0xb45309, emissiveIntensity: 0.55 });
  const coins = [];
  const piles = { treasury: { g: tPile, n: 0, lbl: tSum, axis: 'x' }, ship: { g: sPile, n: 0, lbl: sSum, axis: 'z' } };

  // ---------- panel ----------
  const html = `
    <p class="text-sm text-slate-300 mb-3">Both policies cut shirt imports from <b>700M</b> to <b>300M</b> and raise the domestic price from $2 to <b>$4</b>.
    The difference is <b>who pockets Area C</b>, the $2 gap on each of the 300M imported shirts.</p>
    <div class="seg mb-3" role="group" aria-label="Policy">
      <button data-mode="tariff">${icon('percent', 13)} Tariff</button>
      <button data-mode="quota">${icon('ticket', 13)} Import quota</button>
      <button data-mode="auction">${icon('gavel', 13)} Auctioned</button>
    </div>
    <button id="s3-run" class="btn-primary w-full mb-3">${icon('play', 14)} Unload the ship <span class="kbd">Space</span></button>
    <div id="s3-desc" class="role mb-3"></div>
    <div class="who mb-3">
      <div class="text-[11px] uppercase tracking-wider text-slate-400 mb-1">Who gets Area C ($600M)?</div>
      <div class="flex h-7 rounded-lg overflow-hidden text-[11px] font-semibold">
        <div id="s3-bar-home" class="flex items-center justify-center bg-emerald-500/80 text-emerald-950 transition-all duration-700" style="width:100%">Home</div>
        <div id="s3-bar-away" class="flex items-center justify-center bg-violet-500/80 text-violet-950 transition-all duration-700" style="width:0%">Abroad</div>
      </div>
    </div>
    <table class="cmp mb-3">
      <thead><tr><th></th><th>Tariff</th><th>Quota</th><th>Auctioned</th></tr></thead>
      <tbody>
        <tr><td>Domestic price</td><td>$4</td><td>$4</td><td>$4</td></tr>
        <tr><td>Imports</td><td>300M</td><td>300M</td><td>300M</td></tr>
        <tr><td>Producer gain (A)</td><td>$200M</td><td>$200M</td><td>$200M</td></tr>
        <tr><td>Area C goes to</td><td class="text-emerald-300">Govt</td><td class="text-violet-300">Foreign<br>licence holders</td><td class="text-emerald-300">Govt</td></tr>
        <tr><td>National loss</td><td>B+D<br><b>$400M</b></td><td>B+C+D<br><b class="text-rose-300">$1.0B</b></td><td>B+D<br><b>$400M</b></td></tr>
      </tbody>
    </table>
    ${callout('Same price, same quantity, same deadweight triangles B and D. A quota that hands out free licences to foreign exporters costs the country an extra $600M compared with a tariff.', 'violet')}
  `;

  let root;
  function mount(el) {
    root = el;
    el.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    el.querySelector('#s3-run').addEventListener('click', run);
    setMode(state.mode, true);
  }

  function setMode(mode, quiet) {
    if (state.mode !== mode || !quiet) { reset(); }
    state.mode = mode;
    const M = MODES[mode];
    gateMat.color.setHex(M.color); gateMat.emissive.setHex(M.color);
    gateLbl.element.textContent = M.gate;
    gateLbl.element.style.borderColor = '#' + M.color.toString(16);
    if (!root) return;
    root.querySelectorAll('[data-mode]').forEach((b) => b.classList.toggle('on', b.dataset.mode === mode));
    const d = root.querySelector('#s3-desc');
    d.className = `role mb-3 role-${mode === 'quota' ? 'quota' : mode === 'auction' ? 'importer' : 'tariff'}`;
    d.innerHTML = `<b>${M.name}:</b> ${M.text}`;
    const home = M.rentTo === 'treasury';
    root.querySelector('#s3-bar-home').style.width = home ? '100%' : '0%';
    root.querySelector('#s3-bar-away').style.width = home ? '0%' : '100%';
    root.querySelector('#s3-bar-home').textContent = home ? `${M.who}: $600M` : '';
    root.querySelector('#s3-bar-away').textContent = home ? '' : `${M.who}: $600M`;
  }

  function reset() {
    state.running?.kill(); state.running = null;
    containers.forEach((c) => {
      if (c.parent !== ship) { ship.attach(c); }
      c.position.copy(c.userData.home); c.rotation.set(0, 0, 0);
      c.material.emissive.setHex(0x000000);
    });
    coins.splice(0).forEach((c) => c.parent?.remove(c));
    for (const p of Object.values(piles)) { p.n = 0; p.lbl.element.textContent = '$0'; }
    blocked.visible = false;
    crane.position.x = 6; trolley.position.z = 5; spreader.position.set(0, 5.5, 5);
  }

  const wp = new THREE.Vector3();
  function run() {
    reset();
    const M = MODES[state.mode];
    const tl = gsap.timeline({ onComplete: () => { state.running = null; } });
    state.running = tl;
    const deckY = 1.0, shipZ = ship.position.z, shipX = ship.position.x;
    for (let i = 0; i < 3; i++) {
      const c = containers[i];
      const cx = shipX + c.userData.home.x, cz = shipZ + c.userData.home.z;
      const top = deckY + 1.25 + 0.12; // spreader height on top of container
      tl.to(crane.position, { x: cx, duration: 0.8, ease: 'power2.inOut' })
        .to([trolley.position, spreader.position], { z: cz, duration: 0.6, ease: 'power2.inOut' }, '<')
        .to(spreader.position, { y: top, duration: 0.5, ease: 'power2.in' })
        .add(() => { spreader.attach(c); })
        .to(spreader.position, { y: 5.2, duration: 0.6, ease: 'power2.out' })
        .to([trolley.position, spreader.position], { z: 5.2, duration: 0.8, ease: 'power2.inOut' })
        .to(spreader.position, { y: 0.9 + 1.25 + 0.12, duration: 0.55, ease: 'power2.in' })
        .add(() => { group.attach(c); })
        .to(spreader.position, { y: 5.5, duration: 0.4 })
        // truck it through the gate into the yard
        .to(c.position, { x: 0, duration: 0.5, ease: 'power1.inOut' }, '<')
        .to(c.position, { z: 8.4, duration: 0.6, ease: 'power1.in' })
        .add(() => payCoin(M.rentTo, i))
        .to(c.position, { z: 12.5, x: -7 + i * 3, duration: 0.8, ease: 'power2.out' });
    }
    tl.add(() => {
      blocked.visible = true;
      containers.slice(3).forEach((c) => gsap.to(c.material.emissive, { r: 0.6, g: 0.05, b: 0.05, duration: 0.35, yoyo: true, repeat: 5 }));
    });
    tl.timeScale(1.35);
  }

  function payCoin(to, i) {
    const stack = new THREE.Group();
    for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(coinGeo, coinMat); m.position.y = k * 0.14; stack.add(m); }
    stack.position.set(0, 5.6, 8.4);
    group.add(stack);
    coins.push(stack);
    const p = piles[to];
    p.g.updateWorldMatrix(true, false);
    const target = group.worldToLocal(p.g.getWorldPosition(wp).clone()).add(p.axis === 'x' ? new THREE.Vector3((p.n - 1) * 0.85, 0, 0) : new THREE.Vector3(0, 0, (p.n - 1) * 0.85));
    const mid = stack.position.clone().lerp(target, 0.5); mid.y += 5;
    p.n += 1;
    const n = p.n;
    gsap.to(stack.position, { keyframes: [{ x: mid.x, y: mid.y, z: mid.z, ease: 'power1.out' }, { x: target.x, y: target.y, z: target.z, ease: 'power1.in' }], duration: 1.3 });
    gsap.to(stack.rotation, { x: Math.PI * 4, duration: 1.3, ease: 'none', onComplete: () => { stack.rotation.x = 0; p.g.parent && p.g.attach(stack); p.lbl.element.textContent = `$${n * 200}M`; } });
  }

  function update(dt, t, active) {
    if (!active) return;
    const pos = waterGeo.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const x = base[i], z = base[i + 2];
      pos[i + 1] = Math.sin(x * 0.35 + t * 1.2) * 0.12 + Math.cos(z * 0.45 + t * 0.9) * 0.1;
    }
    waterGeo.attributes.position.needsUpdate = true;
    waterGeo.computeVertexNormals();
    ship.position.y = Math.sin(t * 1.1) * 0.08;
    ship.rotation.z = Math.sin(t * 0.8) * 0.012;
    ship.rotation.x = Math.cos(t * 0.9) * 0.01;
    // cable from trolley to spreader
    const a = cable.geometry.attributes.position.array;
    a.set([trolley.position.x - 0.8, trolley.position.y, trolley.position.z, spreader.position.x - 0.8, spreader.position.y, spreader.position.z,
      trolley.position.x + 0.8, trolley.position.y, trolley.position.z, spreader.position.x + 0.8, spreader.position.y, spreader.position.z]);
    cable.geometry.attributes.position.needsUpdate = true;
    cable.geometry.computeBoundingSphere();
    group.children.forEach((o) => { if (o.userData.flag) o.userData.flag(t); });
    treasury.children.forEach((o) => o.userData.flag?.(t));
    ship.children.forEach((o) => o.userData.flag?.(t));
  }

  setMode('tariff', true);
  return {
    group, title: 'Tariffs vs. Import Quotas: Who Gets the Rent?', kicker: 'Quotas', icon: 'anchor',
    view: { pos: [-0.5, 21, 33], target: [-0.2, 1.5, 5] },
    html, mount, update,
    spaceLabel: 'Unload the ship',
    space: run,
    leave() { root = null; },
  };
}

function flag(c1, c2, h) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, h, 8), new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.7 }));
  pole.position.y = h / 2; g.add(pole);
  const geo = new THREE.PlaneGeometry(1.6, 1, 12, 4);
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 40;
  const x = cv.getContext('2d');
  x.fillStyle = '#' + c1.toString(16).padStart(6, '0'); x.fillRect(0, 0, 64, 40);
  x.fillStyle = '#' + c2.toString(16).padStart(6, '0'); x.fillRect(0, 15, 64, 10); x.fillRect(22, 0, 10, 40);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide }));
  f.position.set(0.8, h - 0.55, 0); g.add(f);
  const b = geo.attributes.position.array.slice();
  g.userData.flag = (t) => {
    const a = geo.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(b[i] * 3 + t * 4) * 0.12 * (b[i] + 0.8);
    geo.attributes.position.needsUpdate = true;
  };
  return g;
}

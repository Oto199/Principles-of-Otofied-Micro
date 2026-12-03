import * as THREE from 'three';
import { label } from '../graph3d.js';
import { icon, callout } from '../ui.js';

const COLS = [
  { key: 'claim', name: 'The argument', color: '#fb7185' },
  { key: 'econ', name: 'What economics says', color: '#38bdf8' },
  { key: 'policy', name: 'Better policy', color: '#34d399' },
];

const ROWS = [
  {
    name: 'Trade & Jobs', short: 'Jobs', strength: 1.5, verdict: 'Weak',
    claim: '“Cheap imports destroy domestic jobs.”',
    econ: 'Trade shifts jobs between sectors. Total employment is set by macro forces.',
    policy: 'Help displaced workers: retraining, wage insurance, mobility support.',
    detail: `
      <li><b>Structural shift, not net loss.</b> Jobs fall in import-competing industries (e.g. apparel) and grow in export industries and in sectors that use cheaper imported inputs.</li>
      <li><b>Total employment</b> is driven by the labour force, productivity and macro policy, not by the trade balance. Economies with high trade shares do not systematically have higher unemployment.</li>
      <li><b>The costs are concentrated.</b> Displaced workers in particular towns can suffer long, real losses. That is a genuine problem, but it is a distributional one.</li>
      <li><b>Tariffs are an expensive fix.</b> Protecting a job with a tariff typically costs consumers far more per year than that job pays, because every buyer pays the higher price (Area A + B + C + D).</li>`,
    takeaway: 'Compensate the losers directly instead of taxing every consumer to freeze the industry in place.',
  },
  {
    name: 'Child Labor', short: 'Child labor', strength: 1.5, verdict: 'Weak (backfires)',
    claim: '“Ban imports made with child labor.”',
    econ: 'Bans can push children out of export factories into worse, informal work.',
    policy: 'Target poverty: pay families to keep kids in school, enforce local standards.',
    detail: `
      <li><b>Children work because families are poor.</b> A trade ban does not remove the poverty. It removes one of the options.</li>
      <li><b>Export-sector jobs are often the better option.</b> Factory work tends to be safer and better paid than the alternatives: informal street work, hazardous agriculture, or worse.</li>
      <li><b>Counterintuitive result:</b> when the US threatened to ban imports made with child labor in the early 1990s, Bangladeshi garment factories dismissed tens of thousands of children. Follow-up studies reported that many moved into lower-paid and more dangerous work rather than into school.</li>
      <li>Policies that <b>raise the return to schooling</b> (conditional cash transfers, school meals) reduce child labor without shrinking the export sector.</li>`,
    takeaway: 'Ask “what will the child do instead?” A restriction can make the outcome worse for the people it intends to protect.',
  },
  {
    name: 'National Security', short: 'Security', strength: 3.2, verdict: 'Moderate (handle with care)',
    claim: '“Strategic industries must be produced at home.”',
    econ: 'Valid for truly critical goods, but easily captured by special-interest lobbying.',
    policy: 'Narrow, transparent support: stockpiles, allied suppliers, targeted subsidies.',
    detail: `
      <li><b>A legitimate case exists</b> for goods whose supply could be cut off in war or crisis (defence equipment, some energy, critical chips or medicines). Supply-chain resilience has economic value.</li>
      <li><b>The label is elastic.</b> Almost any industry can claim to be "strategic" (steel, textiles, even candles have tried). Concentrated producers lobby hard, while the cost is spread thinly across consumers.</li>
      <li><b>It is still a trade-off.</b> Protection buys security at the price of higher costs and the deadweight losses B + D. Ask whether the benefit is worth that price.</li>
      <li><b>Cheaper tools usually exist:</b> strategic stockpiles, diversified suppliers among allies, and direct subsidies that are visible on the budget.</li>`,
    takeaway: 'Strongest of the three arguments, but demand evidence that the industry is truly critical and that a tariff is the cheapest way to secure it.',
  },
];

export default function create({ gsap, index, camera, canvas }) {
  const group = new THREE.Group();
  const state = { row: 0, hover: null };
  const tiles = [];
  const X = [-5.2, 0, 5.2], Y = [7.2, 4.2, 1.2];

  // base platform
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(13, 13.4, 0.4, 64), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.3, roughness: 0.6 }));
  platform.position.set(1.8, -0.6, 0); group.add(platform);
  const ringM = new THREE.Mesh(new THREE.TorusGeometry(13.1, 0.05, 8, 128), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 }));
  ringM.rotation.x = Math.PI / 2; ringM.position.set(1.8, -0.38, 0); group.add(ringM);

  ROWS.forEach((row, r) => {
    COLS.forEach((col, c) => {
      const tex = tileTexture(col, row[col.key], r + 1);
      const side = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.95 });
      const face = new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.97, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35 });
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(4.8, 2.6, 0.22), [side, side, side, side, face, side]);
      mesh.position.set(X[c], Y[r], 0);
      mesh.userData = { r, c, home: mesh.position.clone(), face, side };
      group.add(mesh);
      tiles.push(mesh);
    });
    const rl = label(`${r + 1} · ${row.short}`, 'rowlbl', index);
    rl.position.set(X[0] - 2.75, Y[r], 0); rl.center.set(1, 0.5); group.add(rl);
  });
  COLS.forEach((col, c) => {
    const l = label(col.name, 'collbl', index); l.element.style.color = col.color;
    l.position.set(X[c], Y[0] + 1.85, 0); group.add(l);
  });

  // strength pillars
  const pillars = ROWS.map((row, r) => {
    const h = row.strength;
    const color = new THREE.Color().setHSL((h / 5) * 0.33, 0.8, 0.55);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.4, transparent: true, opacity: 0.85 }));
    mesh.position.set(9.4, Y[r] - 1.2, 0);
    mesh.scale.set(1.1, 0.001, 1.1);
    mesh.userData.h = h * 0.52;
    group.add(mesh);
    const l = label(`${row.verdict}`, 'pill', index);
    l.position.set(9.4, Y[r] - 1.2 + h * 0.52 + 0.35, 0.6); group.add(l);
    const track = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.6, 1.15), new THREE.MeshBasicMaterial({ color: 0x94a3b8, wireframe: true, transparent: true, opacity: 0.15 }));
    track.position.set(9.4, Y[r], 0); group.add(track);
    return mesh;
  });
  const pl = label('Strength', 'collbl', index); pl.element.style.color = '#fbbf24';
  pl.position.set(9.4, Y[0] + 1.85, 0); group.add(pl);

  // flow arrows across the selected row
  const arrows = [0, 1].map(() => {
    const a = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 0.6, 0xfbbf24, 0.3, 0.22);
    group.add(a); return a;
  });

  // ---------- panel ----------
  const html = `
    <p class="text-sm text-slate-300 mb-3">Three popular arguments for restricting trade. Each row runs from the <b class="text-rose-300">claim</b> to
    <b class="text-sky-300">the economics</b> to a <b class="text-emerald-300">better-targeted policy</b>. Click a tile or press <span class="kbd">Space</span> to step through.</p>
    <div class="seg mb-3" role="group" aria-label="Argument">
      ${ROWS.map((r, i) => `<button data-row="${i}">${i + 1}. ${r.name}</button>`).join('')}
    </div>
    <div id="s4-detail"></div>
  `;

  let root;
  function mount(el) {
    root = el;
    el.querySelectorAll('[data-row]').forEach((b) => b.addEventListener('click', () => select(+b.dataset.row)));
    select(state.row, true);
  }

  function select(r, instant) {
    state.row = r;
    const d = instant ? 0 : 0.6;
    tiles.forEach((t) => {
      const on = t.userData.r === r;
      gsap.to(t.position, { z: on ? 1.2 : -0.4, duration: d, ease: 'back.out(1.6)' });
      gsap.to(t.scale, { x: on ? 1.05 : 0.96, y: on ? 1.05 : 0.96, duration: d });
      gsap.to(t.userData.face, { opacity: on ? 1 : 0.4, emissiveIntensity: on ? 0.55 : 0.15, duration: d });
    });
    pillars.forEach((p, i) => gsap.to(p.material, { opacity: i === r ? 1 : 0.35, duration: d }));
    arrows.forEach((a, i) => {
      a.position.set(X[i] + 2.45, Y[r], 1.35);
      a.setLength(0.3, 0.28, 0.22);
    });
    if (!root) return;
    root.querySelectorAll('[data-row]').forEach((b) => b.classList.toggle('on', +b.dataset.row === r));
    const row = ROWS[r];
    root.querySelector('#s4-detail').innerHTML = `
      <div class="grid grid-cols-1 gap-2 mb-3">
        ${COLS.map((c) => `<div class="mini" style="--c:${c.color}"><div class="text-[10px] uppercase tracking-widest" style="color:${c.color}">${c.name}</div><div class="text-sm text-slate-100">${row[c.key]}</div></div>`).join('')}
      </div>
      <div class="flex items-center gap-2 mb-3 text-sm">
        <span class="text-slate-400">Strength:</span>
        <div class="flex-1 h-2 rounded-full bg-slate-700 overflow-hidden"><div class="h-full rounded-full" style="width:${row.strength * 20}%;background:hsl(${(row.strength / 5) * 120},80%,55%)"></div></div>
        <span class="font-semibold">${row.verdict}</span>
      </div>
      <ul class="bullets mb-3">${row.detail}</ul>
      ${callout(row.takeaway, 'emerald')}
    `;
  }

  // ---------- picking ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let active = false, downAt = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(tiles, false)[0]?.object || null;
  }
  canvas.addEventListener('pointermove', (e) => {
    if (!active) return;
    const hit = pick(e);
    if (hit !== state.hover) {
      state.hover = hit;
      canvas.style.cursor = hit ? 'pointer' : '';
      tiles.forEach((t) => gsap.to(t.rotation, { y: t === hit ? -0.08 : 0, x: t === hit ? 0.05 : 0, duration: 0.3 }));
    }
  });
  canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
  canvas.addEventListener('pointerup', (e) => {
    if (!active || !downAt) return;
    const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
    downAt = null;
    if (moved > 5) return; // that was an orbit drag
    const hit = pick(e);
    if (hit) select(hit.userData.r);
  });

  let grown = false;
  function enter() {
    active = true;
    if (!grown) {
      grown = true;
      pillars.forEach((p, i) => gsap.to(p.scale, { y: p.userData.h, duration: 1.2, delay: 0.8 + i * 0.15, ease: 'elastic.out(1, 0.6)' }));
      pillars.forEach((p) => gsap.to(p.position, { y: p.position.y + p.userData.h / 2, duration: 1.2, delay: 0.8, ease: 'elastic.out(1, 0.6)' }));
    }
  }

  function update(dt, t) {
    arrows.forEach((a, i) => { a.position.x = X[i] + 2.42 + Math.sin(t * 4 + i) * 0.06; });
  }

  // render pillars at full height for the thumbnail snapshot, then reset
  const thumbPrep = () => { pillars.forEach((p) => { p.scale.y = p.userData.h; p.position.y += p.userData.h / 2; }); };
  thumbPrep();
  select(0, true);
  const undoThumb = () => { pillars.forEach((p) => { p.position.y -= p.userData.h / 2; p.scale.y = 0.001; }); };
  let undone = false;

  return {
    group, title: 'Arguments Against Trade: Policy & Trade-offs', kicker: 'Policy', icon: 'grid',
    view: { pos: [0.2, 7, 26], target: [0.2, 4.4, 0] },
    html, mount, update,
    enter() { if (!undone) { undone = true; undoThumb(); } enter(); },
    spaceLabel: 'Next argument',
    space() { select((state.row + 1) % ROWS.length); },
    leave() { root = null; active = false; canvas.style.cursor = ''; },
  };
}

function tileTexture(col, text, rowNum) {
  const W = 1024, H = 556;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#111c33'); g.addColorStop(1, '#0b1222');
  x.fillStyle = g; roundRect(x, 6, 6, W - 12, H - 12, 36); x.fill();
  x.lineWidth = 8; x.strokeStyle = col.color; roundRect(x, 6, 6, W - 12, H - 12, 36); x.stroke();
  x.fillStyle = col.color; x.globalAlpha = 0.15; x.fillRect(6, 6, W - 12, 96); x.globalAlpha = 1;
  x.font = '600 40px system-ui, -apple-system, Segoe UI, sans-serif';
  x.fillStyle = col.color; x.fillText(`${rowNum} · ${col.name.toUpperCase()}`, 48, 70);
  x.font = '600 58px system-ui, -apple-system, Segoe UI, sans-serif';
  x.fillStyle = '#f1f5f9';
  wrap(x, text, 48, 190, W - 96, 72);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
function wrap(ctx, text, x, y, maxW, lh) {
  const words = text.split(' '); let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, y); line = w; y += lh; } else line = test;
  }
  ctx.fillText(line, x, y);
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

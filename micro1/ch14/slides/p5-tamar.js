import * as THREE from 'three';
import { label, fmt } from '../../shared/map.js';
import { C14, partsUI } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 5 (Tamar): u = v(n) + y. Each concert is a column as tall as its reservation price r_n.
// A price plane cuts every column: below it she pays, above it is her surplus.
const V = [0, 12, 21, 27, 30, 31, 31];
const R = V.slice(1).map((v, i) => v - V[i]);   // 12, 9, 6, 3, 1, 0
const S = 0.55, GAP = 2.5, W = 1.8;

export default function create({ gsap }) {
  const group = new THREE.Group();
  const st = { p: 5, old: null, value: true };
  let part = 0;
  const xOf = (i) => (i - 2.5) * GAP;

  const plate = new THREE.Mesh(new THREE.BoxGeometry(GAP * 6 + 1.6, 0.16, 4),
    new THREE.MeshStandardMaterial({ color: 0x14302a, roughness: 0.85 }));
  plate.position.y = -0.08; group.add(plate);
  const mat = (c, o = 0.9) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.45, transparent: true, opacity: o });
  const unit = new THREE.BoxGeometry(W, 1, W);
  const cols = R.map((r, i) => {
    const parts = {
      paid: new THREE.Mesh(unit, mat(C14.paid, 0.55)), cs: new THREE.Mesh(unit, mat(C14.cs)),
      gain: new THREE.Mesh(unit, mat(C14.R)), ghost: new THREE.Mesh(unit, mat(0x64748b, 0.22)),
    };
    Object.values(parts).forEach((m) => { m.position.x = xOf(i); group.add(m); });
    const top = label('', 'col'); top.position.set(xOf(i), 0, 0); group.add(top);
    const name = label(`concert ${i + 1}`, 'tick'); name.position.set(xOf(i), 0, 2.6); group.add(name);
    return { r, parts, top };
  });
  // value axis on the left
  const ax = new THREE.Group(); ax.position.set(xOf(0) - 2, 0, -1.1); group.add(ax);
  const rodY = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 13.5 * S, 8), new THREE.MeshBasicMaterial({ color: 0xcbd5e1 }));
  rodY.position.y = 13.5 * S / 2; ax.add(rodY);
  for (let v = 3; v <= 12; v += 3) { const l = label(`$${v}`, 'tick'); l.position.set(-0.5, v * S, 0); ax.add(l); }
  // price planes: the current price and (after a price change) the old one
  const plane = (c, o) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(GAP * 6 + 2.2, 0.04, 4.6), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }));
    group.add(m); return m;
  };
  const pNow = plane(0xfbbf24, 0.22), pOld = plane(0xe2e8f0, 0.12);
  const pL = label('', 'flag', '#fbbf24'); group.add(pL);
  const oL = label('', 'line', '#e2e8f0'); group.add(oL);

  const card = label('festival card: worth $12 (all of her CS)', 'flag', C14.cs); card.position.set(xOf(1), 13 * S, 0); group.add(card);
  const set = (m, y0, y1) => { const h = Math.max(0, y1 - y0); m.visible = h > 1e-4; m.scale.y = Math.max(h, 1e-4) * S; m.position.y = (y0 + h / 2) * S; };
  const buys = (p) => R.filter((r) => r >= p - 1e-9 && r > 0).length;

  function render() {
    const p = st.value ? 0 : st.p, old = st.old, n = buys(p), n0 = old == null ? null : buys(old);
    cols.forEach((c, i) => {
      const bought = i < n, P = c.parts;
      set(P.ghost, 0, bought ? 0 : c.r);
      set(P.paid, 0, bought ? p : 0);
      if (!bought) { set(P.cs, 0, 0); set(P.gain, 0, 0); }
      else if (old != null && old > p) {
        // price fell: on units she bought before, the saving (R) sits between the new and the old price
        const before = i < n0;
        set(P.gain, p, before ? old : c.r);
        P.gain.material.color.set(before ? C14.R : C14.T); P.gain.material.emissive.set(before ? C14.R : C14.T);
        set(P.cs, before ? old : 0, before ? c.r : 0);
      } else { set(P.gain, 0, 0); set(P.cs, p, c.r); }
      c.top.position.y = c.r * S + 0.55;
      c.top.element.innerHTML = `r<sub>${i + 1}</sub> = ${c.r}`;
      c.top.element.style.color = bought ? '#e2e8f0' : '#64748b';
    });
    pNow.visible = pL.visible = !st.value; card.visible = part === 2;
    pNow.position.y = p * S; pL.position.set(xOf(5) + 1.2, p * S + 0.3, 2.3); pL.element.textContent = `price $${fmt(p, 2)}`;
    pOld.visible = oL.visible = old != null && Math.abs(old - p) > 1e-6;
    if (old != null) { pOld.position.y = old * S; oL.position.set(xOf(5) + 1.2, old * S + 0.3, 2.3); oL.element.textContent = `old $${fmt(old, 2)}`; }
  }
  function onPart(i) {
    part = i; gsap.killTweensOf(st);
    st.value = i === 0; st.old = i >= 3 ? 5 : null;
    if (i === 3) { st.p = 5; render(); gsap.to(st, { p: 2, duration: 2.2, ease: 'power2.inOut', onUpdate: render }); }
    else { st.p = i >= 3 ? 2 : 5; render(); }
  }
  const UI = partsUI(PS[4], onPart);
  onPart(0);

  return {
    group, title: 'Problem 5: Tamar\'s concerts', kicker: 'P5 · Tamar',
    view: { pos: [3.5, 11, 20], target: [0.6, 2.6, 0], phone: { pos: [2, 25, 47], target: [0, 3, 0] } },
    html: `${UI.html}
      <table class="calc cmp"><tr><th>n</th>${V.slice(1).map((_, i) => `<th>${i + 1}</th>`).join('')}</tr>
        <tr><td>v(n)</td>${V.slice(1).map((v) => `<td>${v}</td>`).join('')}</tr>
        <tr><td>r<sub>n</sub></td>${R.map((r) => `<td><b>${r}</b></td>`).join('')}</tr></table>
      <p class="pts">Columns: <span class="c-paid">paid</span> below the price, <span class="c-cs">surplus</span> above it,
      <span class="c-r">R</span> and <span class="c-t">T</span> after the price falls.</p>`,
    mount(el) { UI.mount(el); },
    leave() { UI.leave(); gsap.killTweensOf(st); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

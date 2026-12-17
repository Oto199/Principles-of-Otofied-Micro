import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { C14, slab, rtPts, partsUI, phoneView } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 1 (Holly): U = 100x − x²/2 + m, m = 10,000. Demand x = 100 − p. The price rises 50 → 70.
const q = (p) => Math.max(0, 100 - p);

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'x (earplugs)', yLabel: 'p ($)', w: 15, d: 15 });
  D.group.position.x = -5.5;
  const bars = new EffectBars({ names: ['Utility loss', '|ΔCS|', 'CV', 'EV'], colors: [C14.ghost, C14.R, C14.cv, C14.ev], gap: 3.4 });
  bars.group.position.set(10, 0, 0.5);
  group.add(D.group, bars.group);
  const st = { p: 50 };
  let part = 0;

  function render() {
    const p = st.p;
    D.polyline('dem', [[0, 100], [100, 0]], { color: C14.demand, r: 0.08 });
    D.flag('lab', 82, 18, { color: C14.demand, text: 'x = 100 − p', h: 1.2, drop: false });
    if (part === 0) {
      ['R', 'T', 'cs', 'f1'].forEach((id) => D.clear(id));
      D.flag('f0', 50, 50, { color: '#e2e8f0', text: 'p = 50 → x = 50', h: 1.5 });
      D.flag('f1', 30, 70, { color: C14.R, text: 'p = 70 → x = 30', h: 2.5 });
    } else {
      const { R, T, Rv, Tv } = rtPts(q, 50, p);
      slab(D, 'R', R, { color: C14.R, h: 0.35, text: `R = ${fmt(Rv, 0)}` });
      slab(D, 'T', T, { color: C14.T, h: 0.35, text: `T = ${fmt(Tv, 0)}`, lh: 1.3 });
      slab(D, 'cs', [[0, p], [q(p), p], [0, 100]], { color: C14.cs, h: 0.16, opacity: 0.4, text: `CS left = ${fmt(q(p) ** 2 / 2, 0)}` });
      D.flag('f0', 50, 50, { color: '#e2e8f0', text: 'old: 50 at $50', h: 1.5 });
      D.flag('f1', q(p), p, { color: C14.R, text: `new: ${fmt(q(p), 0)} at $${fmt(p, 0)}`, h: 2.6 });
    }
    bars.group.visible = part >= 2;
    bars.set(part >= 3 ? [800, 800, 800, 800] : [800, 800, 0, 0], { maxH: 4, digits: 0, animate: false });
    bars.bars.forEach((b, k) => { b.val.element.textContent = part < 3 && k > 1 ? '' : '800'; b.val.position.y += 0.6; });
  }
  function onPart(i) {
    part = i; gsap.killTweensOf(st);
    if (i === 1) { st.p = 50; render(); gsap.to(st, { p: 70, duration: 1.8, ease: 'power2.inOut', onUpdate: render }); }
    else { st.p = 70; render(); }
  }
  const UI = partsUI(PS[0], onPart);
  onPart(0);

  return {
    group, title: 'Problem 1: Holly\'s earplugs', kicker: 'P1 · Holly',
    view: phoneView({ pos: [2, 27, 27], target: [1.5, 0, 1.6] }),
    html: UI.html,
    mount(el) { UI.mount(el); },
    leave() { UI.leave(); gsap.killTweensOf(st); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

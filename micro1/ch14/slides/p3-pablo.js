import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { C14, slab, rtPts, partsUI, phoneView } from '../kit.js';
import { PS } from '../solutions.js';

// PS 11, Problem 3 (Pablo): U = x + 10y − y²/2, m = 200, p_x = 1. Club members pay $1 for y instead of $5.
const q = (p) => Math.max(0, 10 - p);

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 10, yMax: 10, xLabel: 'y', yLabel: 'p_y ($)', w: 14, d: 14 });
  D.group.position.x = -6;
  const bars = new EffectBars({ names: ['Gain ΔCS', 'Club fee', 'Net gain'], colors: [C14.R, C14.dwl, C14.cs], gap: 4.2 });
  bars.group.position.set(9.5, 0, 0.5);
  group.add(D.group, bars.group);
  const st = { p: 1 };
  let part = 0;

  function render() {
    const p = st.p;
    D.polyline('dem', [[10, 0], [0, 10]], { color: C14.demand, r: 0.08 });
    slab(D, 'cs', [[0, 5], [5, 5], [0, 10]], { color: C14.cs, h: 0.16, opacity: 0.4, text: 'CS without club = 12.5' });
    const { R, T, Rv, Tv } = rtPts(q, p, 5);
    slab(D, 'R', R, { color: C14.R, h: 0.35, text: `R = ${fmt(Rv, 0)}` });
    slab(D, 'T', T, { color: C14.T, h: 0.35, text: `T = ${fmt(Tv, 0)}`, lh: 1.2 });
    D.flag('f0', 5, 5, { color: '#e2e8f0', text: 'no club: y = 5 at $5', h: 1.6 });
    D.flag('f1', q(p), p, { color: C14.R, text: `club: y = ${fmt(q(p), 0)} at $${fmt(p, 0)}`, h: 2.7 });
    const F = part === 0 ? 28 : 20, gain = Rv + Tv;
    bars.group.visible = part !== 1;
    bars.set([gain, -F, gain - F], { maxH: 4.5, digits: 0, animate: false });
    bars.bars.forEach((b) => { b.val.position.y += b.h < 0 ? -0.5 : 0.8; });
  }
  function onPart(i) {
    part = i; gsap.killTweensOf(st);
    if (i === 1) { st.p = 5; render(); gsap.to(st, { p: 1, duration: 1.8, ease: 'power2.inOut', onUpdate: render }); }
    else { st.p = 1; render(); }
  }
  const UI = partsUI(PS[2], onPart);
  onPart(0);

  return {
    group, title: 'Problem 3: Pablo\'s club', kicker: 'P3 · Pablo',
    view: phoneView({ pos: [1.5, 29, 29], target: [1.2, 0, 1.6] }),
    html: UI.html,
    mount(el) { UI.mount(el); },
    leave() { UI.leave(); gsap.killTweensOf(st); },
    space: () => UI.next(), spaceLabel: 'Next part',
  };
}

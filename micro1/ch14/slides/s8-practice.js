import * as THREE from 'three';
import { EffectBars } from '../../shared/bars.js';
import { C14 } from '../kit.js';

// Welfare measures in practice: King's (1983) housing reform study, and when ΔCS is a safe shortcut.
const KING = [['All 5,895 households', 4888 / 5895 * 100, C14.R], ['Richest households', 94, C14.cs], ['Poorest households', 58, C14.dwl]];
const TF = [
  ['ΔCS is an exact welfare measure for any preferences.', false, 'Only for quasilinear preferences. With big income effects (a large budget share, high income elasticity) use CV or EV.'],
  ['With quasilinear utility, CV = EV = ΔCS.', true, 'No income effect: a dollar is worth the same at any price, so all three measures coincide (Holly, Pablo, Tamar).'],
  ['For a normal good and a price rise, |EV| < |ΔCS| < |CV|.', true, 'Bernice: 3 < 3.45 < 4. Lecture: 29 < 35 < 41.'],
  ['The reservation-price curve is always the ordinary demand curve.', false, 'It values units one at a time; demand gives the price per unit when q units are bought together. They coincide only without income effects.'],
];

export default function create({ gsap }) {
  const group = new THREE.Group();
  const bars = new EffectBars({ names: KING.map((k) => k[0]), colors: KING.map((k) => k[2]), gap: 6 });
  bars.group.scale.setScalar(1.15);
  group.add(bars.group);
  const grow = () => {
    bars.set(KING.map(() => 0.01), { maxH: 0.01, animate: false });
    bars.set(KING.map((k) => k[1]), { maxH: 5.5, digits: 0 });
    bars.bars.forEach((b, i) => { b.val.element.textContent = `${Math.round(KING[i][1])}%`; });
  };
  // the tallest bar (94%) gets height 5.5, the others in proportion
  bars.set(KING.map((k) => k[1]), { maxH: 5.5, digits: 0, animate: false });
  bars.bars.forEach((b, i) => { b.val.element.textContent = `${Math.round(KING[i][1])}%`; });

  return {
    group, title: 'Measuring welfare in practice', kicker: 'Who gains?',
    view: { pos: [1, 13, 30], target: [0.5, 3.2, 0], phone: { pos: [0, 22, 50], target: [0, 3, 0] } },
    html: `
      <p><b>King (1983)</b> used <b>equivalent variations</b> to evaluate a UK housing tax reform for 5,895 real households.
      Overall <b>4,888 gain</b>, but the gains are not spread evenly: <b>94%</b> of the richest households gain, only <b>58%</b> of the poorest.</p>
      <p>The bars show the share of each group that gains. An aggregate surplus number can hide who wins and who loses, so economists compute the measure
      <b>household by household</b>.</p>
      <button class="btn" id="s8-go">Grow the bars <kbd>Space</kbd></button>
      <div class="rule"><b>When is ΔCS a good shortcut?</b> When income effects are small: a small budget share or a small price change.
      Perloff's benchmark: for a 10% price rise EV, ΔCS and CV differ by about <b>1% or less</b>; for a 50% rise by at most about <b>7%</b>.</div>
      <p><b>Common mistakes: true or false?</b> Tap to check.</p>
      <div class="tf">${TF.map(([s, t, why]) => `<button class="${t ? 't' : 'f'}"><b class="v">?</b>${s}<span>${why}</span></button>`).join('')}</div>`,
    mount(el) {
      el.querySelector('#s8-go').onclick = grow;
      el.querySelectorAll('.tf button').forEach((b) => (b.onclick = () => { b.classList.add('open'); b.querySelector('.v').textContent = b.classList.contains('t') ? 'True' : 'False'; }));
    },
    enter() { grow(); },
    space: grow, spaceLabel: 'Grow bars',
  };
}

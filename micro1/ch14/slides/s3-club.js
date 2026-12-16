import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { EffectBars } from '../../shared/bars.js';
import { C14, slab, rtPts, money, phoneView } from '../kit.js';

// PS 11, Problem 3 (Pablo): U = x + 10y − y²/2, m = 200, p_x = 1. Club members pay $1 for y instead of $5.
const q = (p) => Math.max(0, 10 - p);

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 10, yMax: 10, xLabel: 'y', yLabel: 'p_y', w: 14, d: 14 });
  D.group.position.x = -6;
  const bars = new EffectBars({ names: ['Gain ΔCS', 'Club fee', 'Net gain'], colors: [C14.R, C14.dwl, C14.cs], gap: 4.2 });
  bars.group.position.set(9.5, 0, 0.5);
  group.add(D.group, bars.group);
  const st = { p: 1, fee: 20 };
  let root = null;

  function render() {
    const p = st.p, F = st.fee;
    D.polyline('dem', [[10, 0], [0, 10]], { color: C14.demand, r: 0.08 });
    slab(D, 'cs', [[0, 5], [5, 5], [0, 10]], { color: C14.cs, h: 0.16, opacity: 0.4, text: 'CS before = 12.5' });
    const { R, T, Rv, Tv } = rtPts(q, p, 5);
    slab(D, 'R', R, { color: C14.R, h: 0.35, text: `R = ${fmt(Rv, 2)}` });
    slab(D, 'T', T, { color: C14.T, h: 0.35, text: `T = ${fmt(Tv, 2)}`, lh: 1.2 });
    D.flag('f0', 5, 5, { color: '#e2e8f0', text: 'no club: y = 5 at $5', h: 1.6 });
    D.flag('f1', q(p), p, { color: C14.R, text: `club: y = ${fmt(q(p), 2)} at $${fmt(p, 2)}`, h: 2.7 });
    const gain = Rv + Tv, net = gain - F;
    bars.set([gain, -F, net], { maxH: 4.5, digits: 2, animate: false });
    bars.bars.forEach((b) => { b.val.position.y += b.h < 0 ? -0.5 : 0.8; });
    if (!root) return;
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s3-fv', money(F, 0)); root.querySelector('#s3-fee').value = F;
    set('#s3-g', `${fmt(Rv, 2)} + ${fmt(Tv, 2)} = <b>${money(gain)}</b>`);
    const U1 = 175 + 50 - 12.5, y2 = q(p), U2 = 200 - F - p * y2 + 10 * y2 - y2 * y2 / 2;
    set('#s3-u', `${fmt(U1, 2)} vs <b>${fmt(U2, 2)}</b>`);
    const b = root.querySelector('#s3-kind');
    const join = net > 1e-9, tie = Math.abs(net) < 1e-9;
    b.className = 'badge ' + (tie ? 'k-zero' : join ? 'k-good' : 'k-bad');
    b.textContent = tie ? 'Indifferent' : join ? `Joins: ${money(net)} a week better off` : `Stays out: would lose ${money(-net)}`;
  }
  function play() {
    gsap.killTweensOf(st); st.p = 5; render();
    gsap.to(st, { p: 1, duration: 2, ease: 'power2.inOut', onUpdate: render });
  }
  render();

  return {
    group, title: 'Is the club worth joining?', kicker: 'Price fall: gain',
    view: phoneView({ pos: [1.5, 29, 29], target: [1.2, 0, 1.6] }),
    html: `
      <div><button class="sl" data-sol="3">Full solution: Problem 3 →</button></div>
      <p class="head"><b>PS 11, Problem 3:</b> Pablo has U = x + 10y − y²/2, $200 a week, p<sub>x</sub> = 1, p<sub>y</sub> = $5.
      Club members buy y for <b>$1</b>.</p>
      <p>MU<sub>y</sub>/MU<sub>x</sub> = 10 − y = p<sub>y</sub>, so his demand is <b>y = 10 − p<sub>y</sub></b>: 5 units without the club, 9 with it.
      A price <b>fall</b> works like the rise in reverse: he <b>gains</b> <span class="c-r">R</span> on the 5 units he already bought and
      <span class="c-t">T</span> on the 4 new ones.</p>
      <table class="calc">
        <tr><td>Gain R + T</td><td id="s3-g"></td></tr>
        <tr><td>Utility: no club vs club (after fee)</td><td id="s3-u"></td></tr>
      </table>
      <label class="slider"><span>Weekly club fee F = <b id="s3-fv"></b></span><input id="s3-fee" type="range" min="0" max="40" step="1"></label>
      <div class="kind"><span id="s3-kind" class="badge"></span></div>
      <button class="btn" id="s3-go">Join: price $5 → $1 <kbd>Space</kbd></button>
      <div class="note"><b>(a)</b> Without the club U = 175 + 50 − 12.5 = <b>212.5</b>. With it, U = 240.5 − F. The most he would pay:
      240.5 − F = 212.5, so <b>F = $28</b> a week. <b>(b)</b> That is exactly ΔCS = R + T = 20 + 8 = 28.
      <b>(c)</b> At F = $20 he joins, buys 9 and is <b>$8</b> a week better off.</div>
      <div class="qa"><details><summary>(d) Is $28 a compensating or an equivalent variation?</summary>
        <p>Strictly a <b>compensating</b> variation: the most he would pay <b>at the new (club) prices</b> to stay at his old utility.
        But his utility is quasilinear, so here <b>CV = EV = ΔCS = $28</b>.</p></details></div>`,
    mount(el) {
      root = el;
      el.querySelector('#s3-fee').oninput = (e) => { st.fee = +e.target.value; render(); };
      el.querySelector('#s3-go').onclick = play;
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: play, spaceLabel: 'Join club',
  };
}

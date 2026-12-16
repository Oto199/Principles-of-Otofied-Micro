import * as THREE from 'three';
import { EffectBars } from '../../shared/bars.js';
import { fmt, sgn } from '../../shared/map.js';
import { DEM, endow, names4, colors4 } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Producers who sell what they make: the endowment income effect can cancel or reverse
// the usual response to a price change.
const EX = {
  milk: {
    tab: 'Dairy farmer (lecture)', dem: DEM.lin({ c0: 10, ga: 0.1 }), w1: 40, p1: 3, p1n: 2, unit: 'quarts',
    head: 'A dairy farmer produces <b>ω = 40</b> quarts of milk a week and drinks x = 10 + m/(10p). The price of milk <b>falls</b> from $3 to $2.',
    demand: 'x = 10 + m/(10p)',
    calc: 'At p = 3: ∂x/∂p = −4/3, ∂x/∂m = 1/30. Substitution ∂x<sup>s</sup>/∂p = −4/3 + 14/30 = <b>−13/15</b>; income effects (ω − x)·∂x/∂m = 26/30 = <b>+13/15</b>. Sum: <b>0</b>.',
    moral: 'Cheaper milk makes him want more (+1.3 + 0.7), but his milk is worth less (−2). Net: he drinks exactly the same <b>14 quarts</b>.',
  },
  nodar: {
    tab: 'Nodar\'s wine (P6)', dem: DEM.lin({ al: 0.05, be: 2 }), w1: 100, p1: 10, p1n: 12, unit: 'bottles',
    head: '<b>PS 8, Problem 6:</b> Nodar\'s vineyard makes <b>ω = 100</b> bottles a month, m = 100p, demand x = 0.05m − 2p. The price of wine <b>rises</b> from 10 to 12.',
    demand: 'x = 0.05m − 2p',
    calc: 'Direct: x(p, 100p) = 5p − 2p = 3p, so dx/dp = <b>3</b>. Slutsky at p = 10: ∂x<sup>s</sup>/∂p = −2 + 30·0.05 = <b>−0.5</b>; income effects (100 − 30)·0.05 = <b>+3.5</b>. Sum: <b>3</b> ✓.',
    moral: 'A net seller of 70 bottles: the price rise makes him <b>richer</b>, and he drinks <b>more</b> wine (30 → 36). Demand slopes up for him, without wine being a Giffen good.',
  },
  cash: {
    tab: 'Nodar with $1,000 cash', dem: DEM.lin({ al: 0.05, be: 2 }), w1: 0, w2: 1000, p1: 10, p1n: 12, unit: 'bottles',
    head: 'Same Nodar, but his income is a fixed <b>$1,000 of money</b>, not wine. The price still rises from 10 to 12.',
    demand: 'x = 0.05m − 2p, m = 1,000 fixed',
    calc: 'No endowment of wine, so no endowment income effect: this is plain Chapter 8 Slutsky.',
    moral: 'Without wine to sell he drinks <b>less</b>: 30 → 26. Same preferences, same prices, opposite answer: <b>what you own matters</b>.',
  },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const bars = new EffectBars({ names: names4, colors: colors4, gap: 4.4 });
  group.add(bars.group);
  let ex = 'milk', root = null;

  function render(animate = true) {
    const E = EX[ex], r = endow(E);
    bars.set([r.SE, r.IE, r.EIE, r.TE], { animate, digits: 2, maxH: 5 });
    if (!root) return;
    root.querySelectorAll('[data-e]').forEach((b) => b.classList.toggle('on', b.dataset.e === ex));
    root.querySelector('#s5-head').innerHTML = E.head;
    const row = (k, v, c = '') => `<tr class="${c}"><td>${k}</td><td>${v}</td></tr>`;
    const x = (p, m) => fmt(E.dem(p, m)[0], 2);
    root.querySelector('#s5-tab').innerHTML = [
      row(`m = ${E.w1 ? `${fmt(E.p1)}·${E.w1}` : 'cash'}`, fmt(r.m)),
      row(`A: x(${fmt(E.p1)}, ${fmt(r.m)})`, x(E.p1, r.m)),
      row(`B: m′ = ${fmt(r.m)} ${r.A[0] * r.dp < 0 ? '−' : '+'} ${fmt(Math.abs(r.A[0] * r.dp))} = ${fmt(r.m1)}`, x(E.p1n, r.m1)),
      row(`D: x(${fmt(E.p1n)}, ${fmt(r.m)})`, x(E.p1n, r.m)),
      row(`C: m″ = ${E.w1 ? `${fmt(E.p1n)}·${E.w1}` : 'cash'} = ${fmt(r.m2)}`, x(E.p1n, r.m2), 'om'),
      row('Substitution B − A', sgn(r.SE), 'se'),
      row('Ordinary income D − B', sgn(r.IE), 'ie'),
      row('Endowment income C − D', sgn(r.EIE), 'eie'),
      row('Total C − A', sgn(r.TE), 'te'),
    ].join('');
    root.querySelector('#s5-calc').innerHTML = E.calc;
    root.querySelector('#s5-moral').innerHTML = E.moral;
  }

  return {
    group, title: 'The farmer who drinks his own milk', kicker: 'Perverse-looking demand',
    view: { pos: [0, 12, 26], target: [0, 2.6, 0] },
    html: `${solButtons(6)}
      <p>For someone who <b>sells</b> what they produce, a price change moves income in the <b>same direction</b> as the price.
      The <span class="c-eie">endowment income effect</span> can cancel, or even beat, the usual effects.</p>
      <div class="seg wrap">${Object.entries(EX).map(([k, e]) => `<button data-e="${k}">${e.tab}</button>`).join('')}</div>
      <p class="head" id="s5-head"></p>
      <table class="calc" id="s5-tab"></table>
      <p class="out" id="s5-moral"></p>
      <div class="note" id="s5-calc"></div>
      <div class="note"><b>Backyard apple farmer:</b> normally a higher apple price means fewer apples eaten. But a farmer who sells apples gets richer,
      and if apples are normal he may eat <b>more</b>. Same logic as Nodar.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { ex = b.dataset.e; render(); }));
      render(false);
    },
    enter() { render(); },
    leave() { root = null; },
    space() { const k = Object.keys(EX); ex = k[(k.indexOf(ex) + 1) % k.length]; render(); },
    spaceLabel: 'Next example',
  };
}

// Four short theory slides to read before the problems, all on one illustrative firm: P = 100 − Q, MC = $40.
import * as THREE from 'three';
import { C, Chart, fmt, label, usd } from '../../ch12/src/kit.js';

const GREY = '#7f8ea8', VIEW = { dir: [-0.1, 0.13, 1], target: [0, 5.9, 0], w: 18.5, h: 17.5 }, say = '<div class="say" aria-live="polite"></div>';
const how = (title, steps, use) => `<div class="how"><b>${title}</b><ol>${steps.map((x) => `<li>${x}</li>`).join('')}</ol><div class="use"><span>Use it in</span>${use.map((n) => `<button data-q="${n}">Problem ${n}</button>`).join('')}</div></div>`;
export const up = '<b class="up">↑</b>', dn = '<b class="dn">↓</b>', qm = '<b class="qm">?</b>';
const table = (rows) => `<table class="ar"><tr><th>Shift</th><th>Price</th><th>Quantity</th></tr>${rows.map(([t, p, q, hl]) => `<tr class="${hl ? 'hl' : ''}"><td>${t}</td><td>${p}</td><td>${q}</td></tr>`).join('')}</table>`;

// State: a demand intercept, m marginal cost; the rest are opacities. mq the MR = MC point, mp the price point, k competition.
function firm() {
  const v = [20, 40, 60, 80, 100, 120].map((x) => [x]), g = new THREE.Group(), c = new Chart({ w: 13.5, h: 9.6, xMax: 132, yMax: 132, title: ' ', sub: ' ', color: C.cs, xt: v, yt: v });
  const top = label('', 'big', C.profit); top.position.set(0, 13.1, 0); g.add(c.group, top);
  const base = { a: 100, m: 40, mr: 0, mq: 0, mp: 0, pr: 0, k: 0, dwl: 0, top: 0 }, F = { g, S: { ...base }, to: (o = {}) => ({ ...base, ...o }), text: () => '' };
  F.render = () => {
    const S = F.S, { a, m } = S, q = (a - m) / 2, p = (a + m) / 2, R = Math.round, dA = Math.abs(a - 100) > 0.5, dM = Math.abs(m - 40) > 0.5;
    c.titleL.set(`<b>Demand: P = ${R(a)} − Q</b><span>MC = $${R(m)} (illustrative numbers)</span>`);
    c.line('d0', [0, 100], [100, 0], { color: GREY, r: 0.04, dashed: true, o: dA ? 0.8 : 0 }); c.line('m0', [0, 40], [128, 40], { color: GREY, r: 0.04, dashed: true, o: dM ? 0.8 : 0 });
    c.line('d', [0, a], [a, 0], { color: C.cs, r: 0.075, text: 'D', tx: -0.4, ty: 1.1 }); c.line('mr', [0, a], [a / 2, 0], { color: C.mr, r: 0.055, text: 'MR', tx: 0.5, ty: 0.7, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 }); c.line('mc', [0, m], [128, m], { color: C.mc, r: 0.05, text: 'MC', tx: -0.5, ty: 0.4 });
    c.area('pr', [[0, m], [q, m], [q, p], [0, p]], { color: C.profit, o: S.pr, text: usd((p - m) * q), alpha: 0.45 }); c.area('dwl', [[q, m], [a - m, m], [q, p]], { color: C.loss, o: S.dwl, text: 'lost trades', alpha: 0.5 });
    c.point('p0', 30, 70, { color: GREY, o: dA || dM ? 0.9 : 0 });
    c.point('mq', q, m, { color: C.mr, o: S.mq, xt: fmt(q, 0) }); c.point('mp', q, p, { color: C.profit, o: S.mp, yt: usd(p), z: 0.3 }); c.point('k', a - m, m, { color: C.lo, o: S.k, xt: fmt(a - m, 0), yt: usd(m), z: 0.2 });
    top.set(F.text(p, q)).op(S.top);
  };
  F.render(); return F;
}
const slide = (kicker, title, make) => ({ sec: 0, kicker, title, create() { const F = firm(), { beats, html, text } = make(F); if (text) F.text = text; return { group: F.g, S: F.S, beats, render: F.render, view: VIEW, html: say + html }; } });
const MON = { mr: 1, mq: 1, mp: 1 }, move = (p, q) => `Price $70 → ${usd(p)}, quantity 30 → ${fmt(q, 0)}`;

export const THEORY = [
  slide('The monopoly price', 'Three moves to the price', (F) => ({
    beats: [
      { say: 'A monopolist is the <b>only seller</b>. It faces the whole demand curve.', to: F.to() },
      { label: '1. Draw MR', say: 'To sell one more unit, it must lower the price. So <b>MR is below demand</b>: 100 − 2Q.', to: F.to({ mr: 1 }) },
      { label: '2. Find the quantity', say: '<b>MR = MC:</b> 100 − 2Q = 40, so <b>Q = 30</b>.', to: F.to({ mr: 1, mq: 1 }) },
      { label: '3. Find the price', say: 'Go <b>up to demand</b>: P = 100 − 30 = <b>$70</b>. Profit is (70 − 40) × 30 = <span class="g">$900</span>.', to: F.to({ ...MON, pr: 1 }) }],
    html: how('Find the monopoly price', ['Demand P = a − bQ → <b>MR = a − 2bQ</b> (double the slope).', 'Set <b>MR = MC</b>. You get Q.', 'Put Q into <b>demand</b>. You get P.'], [27]) })),
  slide('Competition and monopoly', 'A monopoly sells less, for more', (F) => ({
    beats: [
      { say: 'The same demand and the same cost. Only the number of sellers changes.', to: F.to() },
      { label: 'Many sellers', say: '<b>Competition:</b> demand meets MC. 100 − Q = 40, so Q = 60 and <span class="l">P = $40</span>.', to: F.to({ k: 1 }) },
      { label: 'One seller', say: '<b>Monopoly:</b> MR = MC. Q = 30 and P = $70. That is <b>$30 higher</b>, with half the units.', to: F.to({ ...MON, k: 1 }) },
      { label: 'What is lost?', say: 'Units 31 to 60 are worth more than they cost, but nobody sells them: <b>deadweight loss</b>.', to: F.to({ ...MON, k: 1, dwl: 1 }) }],
    html: how('Compare the two prices', ['<b>Competition:</b> demand = MC (the supply curve).', '<b>Monopoly:</b> MR = MC, then up to demand.', 'Subtract the two prices.'], [27]) })),
  slide('One change', 'What moves the price?', (F) => ({ text: move,
    beats: [
      { say: 'Start here: price $70, quantity 30. Now change <b>one</b> thing.', to: F.to(MON) },
      { label: 'Demand rises', say: '<b>Demand rises:</b> higher price, larger quantity.', to: F.to({ ...MON, a: 120, top: 1 }) },
      { label: 'Demand falls', say: '<b>Demand falls:</b> lower price, smaller quantity.', to: F.to({ ...MON, a: 80, top: 1 }) },
      { label: 'Cost rises', say: '<b>Marginal cost rises:</b> higher price, smaller quantity.', to: F.to({ ...MON, m: 60, top: 1 }) },
      { label: 'Cost falls', say: '<b>Marginal cost falls:</b> lower price, larger quantity.', to: F.to({ ...MON, m: 20, top: 1 }) }],
    html: table([['Demand rises', up, up], ['Demand falls', dn, dn], ['Marginal cost rises', up, dn], ['Marginal cost falls', dn, up]])
      + how('What moves demand or cost?', ['<b>More buyers</b> → demand rises.', '<b>Higher income</b> → demand rises for a normal good, but <b>falls for an inferior good</b>.', '<b>Better technology</b> → marginal cost falls.'], [32, 34, 35]) })),
  slide('Two changes at once', 'Write the arrows', (F) => ({ text: move,
    beats: [
      { say: 'Example: demand <b>rises</b> and marginal cost <b>rises</b>. What happens?', to: F.to(MON) },
      { label: 'Only demand', say: '<b>Demand alone:</b> price ↑, quantity ↑.', to: F.to({ ...MON, a: 116, top: 1 }) },
      { label: 'Only cost', say: '<b>Cost alone:</b> price ↑, quantity ↓.', to: F.to({ ...MON, m: 56, top: 1 }) },
      { label: 'Both, big demand shift', say: '<b>Both, demand moves more:</b> price ↑ and quantity ↑.', to: F.to({ ...MON, a: 124, m: 48, top: 1 }) },
      { label: 'Both, big cost shift', say: '<b>Both, cost moves more:</b> price ↑ again, but now quantity ↓. The price is certain, the quantity is not.', to: F.to({ ...MON, a: 108, m: 64, top: 1 }) }],
    html: table([['Demand rises', up, up], ['Marginal cost rises', up, dn], ['Together', up, qm, 1]])
      + how('Two shifts at once', ['Write the arrows for <b>each</b> shift.', '<b>Same direction:</b> that result is certain.', '<b>Opposite directions:</b> it depends on which shift is bigger.'], [32, 34, 35]) })),
];

// ---------- 5. elasticity along a straight demand curve: P = 20 − 2Q ----------
// Two equal steps down the curve (−$2, +1 unit), at the top (18 → 16) and at the bottom (4 → 2), first in units, then in percent, then in revenue.
const calc = (...r) => `<div class="calc">${r.map((x) => `<div>${x}</div>`).join('')}</div>`, E = '|E<sub>d</sub>|';
THEORY.push({ sec: 0, kicker: 'Elasticity on a straight line', title: 'Same slope, different elasticity', create(ctx) {
  const g = new THREE.Group(), c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'slope: −2 everywhere', color: C.cs, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x]), yt: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((y) => [y]) });
  const top = label('', 'big', C.profit); top.position.set(0, 12.9, 0); g.add(c.group, top);
  const base = { up: 0, lo: 0, ru: 0, rl: 0, el: 0, mid: 0, mr: 0, mon: 0, pr: 0, q: 3, t: 0 }, S = { ...base }, to = (o) => ({ ...base, ...o }); let text = '';
  const step = (id, q, o) => { const p = 20 - 2 * q; c.line(id + 'v', [q, p], [q, p - 2], { color: C.loss, r: 0.09, z: 0.25, o, text: '−$2', tx: -0.75, ty: 0.75 }); c.line(id + 'h', [q, p - 2], [q + 1, p - 2], { color: C.gain, r: 0.09, z: 0.25, o, text: '+1', tx: -0.55, ty: -0.5 }); };
  const rev = (id, q, o) => { const p = 20 - 2 * q; c.area(id + 'l', [[0, p - 2], [q, p - 2], [q, p], [0, p]], { color: C.loss, o, text: `−$${2 * q}`, alpha: 0.55 }); c.area(id + 'g', [[q, 0], [q + 1, 0], [q + 1, p - 2], [q, p - 2]], { color: C.gain, o, text: `+$${p - 2}`, alpha: 0.55 }); };
  const render = () => {
    c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.075, text: 'D', tx: 0.1, ty: 1 }); c.line('mr', [0, 20], [5, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.75, ty: 0.9, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 });
    c.line('mc', [0, 4], [10.5, 4], { color: C.mc, r: 0.05, text: 'MC = $4', tx: -0.6, ty: 0.45, o: S.mon });
    c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.11, z: 0.08, o: S.el }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.11, z: 0.08, o: S.el }); c.text('elt', 3.3, 17, 'elastic', { color: C.gain, o: S.el }); c.text('int', 8.5, 7, 'inelastic', { color: C.loss, o: S.el });
    step('a', 1, S.up); step('b', 8, S.lo); rev('ra', 1, S.ru); rev('rb', 8, S.rl);
    c.point('mid', 5, 10, { color: C.lo, o: S.mid, xt: '5', yt: '$10' }); c.point('mon', 4, 12, { color: C.profit, o: S.mon, xt: '4', yt: '$12', z: 0.3 });
    const p = 20 - 2 * S.q; c.area('box', [[0, 0], [S.q, 0], [S.q, p], [0, p]], { color: C.cs, o: S.pr, text: usd(p * S.q), alpha: 0.3 }); c.point('pr', S.q, p, { color: C.profit, o: S.pr, xt: fmt(S.q, 1), yt: usd(p), z: 0.3 });
    top.set(text).op(S.t);
  }; render();
  const say_ = (t) => () => { text = t; };
  const beats = [
    { say: '<b>The question.</b> The line is straight, so the slope never changes. Why is the top <b>elastic</b> and the bottom <b>inelastic</b>?' + calc('<b>Slope</b> counts in dollars and units.', '<b>Elasticity</b> counts in <b>percent</b>.'), to: to({}) },
    { label: '1. Two equal steps', say: '<b>In dollars and units, both steps are the same.</b>' + calc('<b>Top:</b> price $18 → $16, quantity 1 → 2.', '<b>Bottom:</b> price $4 → $2, quantity 8 → 9.', 'Both times: <b>−$2</b> and <b>+1 unit</b>. That is the slope.'), to: to({ up: 1, lo: 1, t: 1 }), run: say_('Both steps: −$2, +1 unit') },
    { label: '2. The top, in percent', say: '<b>Top: the price is high and the quantity is tiny.</b>' + calc('Price: 2 out of 18 = <b>11%</b> lower. A small change.', 'Quantity: 1 more on top of 1 = <b>100%</b> higher. A huge change.', `${E} = 100% ÷ 11% = <b>9</b>`, 'More than 1: <span class="el">elastic</span>. Buyers react a lot.'), to: to({ up: 1, t: 1 }), run: say_('Price −11%, quantity +100%') },
    { label: '3. The bottom, in percent', say: '<b>Bottom: the price is low and the quantity is large.</b>' + calc('Price: 2 out of 4 = <b>50%</b> lower. A huge change.', 'Quantity: 1 more on top of 8 = <b>12.5%</b> higher. A small change.', `${E} = 12.5% ÷ 50% = <b>0.25</b>`, 'Less than 1: <span class="in">inelastic</span>. Buyers react little.'), to: to({ lo: 1, t: 1 }), run: say_('Price −50%, quantity +12.5%') },
    { label: '4. Revenue at the top', say: '<b>Top: a price cut raises revenue.</b>' + calc('<span class="in">Lost:</span> the 1 old unit is $2 cheaper = −$2.', '<span class="el">Gained:</span> 1 new unit sold at $16 = +$16.', 'Revenue: 18 × 1 = $18 → 16 × 2 = <b>$32</b>.', 'The gain is bigger, so <b>MR is above 0</b>: +$14.'), to: to({ ru: 1, t: 1 }), run: say_('Revenue $18 → $32') },
    { label: '5. Revenue at the bottom', say: '<b>Bottom: a price cut lowers revenue.</b>' + calc('<span class="in">Lost:</span> the 8 old units are $2 cheaper = −$16.', '<span class="el">Gained:</span> 1 new unit sold at $2 = +$2.', 'Revenue: 4 × 8 = $32 → 2 × 9 = <b>$18</b>.', 'The loss is bigger, so <b>MR is below 0</b>: −$14.'), to: to({ rl: 1, t: 1 }), run: say_('Revenue $32 → $18') },
    { label: '6. The middle', say: '<b>Middle: revenue is highest.</b>' + calc('MR = 20 − 4Q = 0, so Q = 5 and P = <b>$10</b>.', 'Revenue is 10 × 5 = <b>$50</b>.', `Here ${E} = <b>1</b>: the two percent changes are equal.`, 'Above $10: <span class="el">elastic</span>. Below $10: <span class="in">inelastic</span>.'), to: to({ el: 1, mid: 1, mr: 1, t: 1 }), run: say_('MR = 0: revenue is highest, $50') },
    { label: '7. The monopolist', say: '<b>Why does a monopolist sell where demand is elastic?</b>' + calc('It chooses MR = MC. If MC is above 0, <b>MR is above 0</b> too.', 'MR is above 0 only on the <span class="el">elastic</span> part.', 'Example, MC = $4: 20 − 4Q = 4, so Q = 4 and P = <b>$12</b>.', `${E} = ½ × 12/4 = <b>1.5</b>: elastic.`), to: to({ el: 1, mr: 1, mon: 1, t: 1 }), run: say_('MR = MC: on the elastic part') },
  ];
  return { group: g, S, beats, render, view: VIEW,
    html: say + `<div class="how"><b>Try it: move along the demand curve</b><label class="sl"><span><em>Quantity</em><b id="eq">3</b></span><input id="eqs" type="range" min="0.5" max="9.5" step="0.5" value="3"></label><div id="eqo"></div></div>
      <div class="how"><b>The formula</b><ol><li>${E} = (% change in quantity) ÷ (% change in price)</li><li>On a line P = a − bQ: ${E} = <b>(1/b) × (P/Q)</b>. Here b = 2, so it is ½ × P/Q.</li><li>1/b never changes. <b>P/Q</b> falls as you move down, so ${E} falls too.</li></ol><div class="use"><span>Use it in</span><button data-go="9">Extra example</button></div></div>`,
    mount(el) {
      const s = el.querySelector('#eqs'), out = el.querySelector('#eqo');
      const show = () => { const q = +s.value, p = 20 - 2 * q, e = p / q / 2, k = e > 1.001 ? 1 : e < 0.999 ? -1 : 0; el.querySelector('#eq').textContent = q; out.innerHTML = calc(`P = 20 − 2 × ${q} = <b>$${p}</b>, revenue <b>$${fmt(p * q, 1)}</b>`, `${E} = ½ × ${p}/${q} = <b>${+e.toFixed(2)}</b> ${k > 0 ? '<span class="el">elastic</span>' : k ? '<span class="in">inelastic</span>' : '<b>exactly 1</b>'}`, `MR = 20 − 4 × ${q} = <b>${20 - 4 * q < 0 ? '−' : ''}$${Math.abs(20 - 4 * q)}</b>`); return [q, p * q]; };
      show(); s.oninput = () => { const [q, r] = show(); text = `Revenue: $${fmt(r, 1)}`; ctx.manual({ S, render }, to({ el: 1, pr: 1, q, t: 1 })); };
    } };
} });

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
    html: how('Find the monopoly price', ['Demand P = a − bQ → <b>MR = a − 2bQ</b> (double the slope).', 'Set <b>MR = MC</b>. You get Q.', 'Put Q into <b>demand</b>. You get P.'], [27]) + '<p class="note"><b>This chapter is partly open.</b> It has the main theory and problems 27, 32, 34 and 35. Need more? <a href="../feedback/?about=ch11" style="color:#7dd3fc">Request the rest</a></p>' })),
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

// ---------- 5 and 6. elasticity along a straight demand curve: P = 20 − 2Q ----------
// One calculation per stage. Two equal steps (−$2, +1 unit): top $16 → $14, 2 → 3 units; bottom $4 → $2, 8 → 9 units.
const eq = (what, sum, note = '') => `<div class="eq"><span>${what}</span><b>${sum}</b>${note ? `<span>${note}</span>` : ''}</div>`, EL = '<span class="el">elastic</span>', IN = '<span class="in">inelastic</span>';
function line20() {
  const g = new THREE.Group(), c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'a straight line: the slope is always −2', color: C.cs, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x]), yt: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20].map((y) => [y]) });
  const top = label('', 'big', C.profit); top.position.set(0, 12.9, 0); g.add(c.group, top);
  const base = { tv: 0, th: 0, ta: 0, tb: 0, bv: 0, bh: 0, ba: 0, bb: 0, rt: 0, rb: 0, el: 0, mid: 0, mr: 0, mon: 0, pr: 0, q: 3, t: 0 }, F = { g, S: { ...base }, text: '', to: (o = {}) => ({ ...base, ...o }) };
  F.render = () => { const S = F.S;
    c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.075, text: 'D', tx: 0.1, ty: 1 }); c.line('mr', [0, 20], [5, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.75, ty: 0.9, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 }); c.line('mc', [0, 4], [10.5, 4], { color: C.mc, r: 0.05, text: 'MC = $4', tx: -0.6, ty: 0.45, o: S.mon });
    c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.11, z: 0.08, o: S.el }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.11, z: 0.08, o: S.el }); c.text('elt', 3.3, 17, 'elastic', { color: C.gain, o: S.el }); c.text('int', 8.5, 7, 'inelastic', { color: C.loss, o: S.el });
    for (const [k, q] of [['t', 2], ['b', 8]]) { const p = 20 - 2 * q;
      c.point(k + 'a', q, p, { color: '#cbd5e1', o: S[k + 'a'], xt: String(q), yt: usd(p) }); c.point(k + 'b', q + 1, p - 2, { color: C.profit, o: S[k + 'b'], xt: String(q + 1), yt: usd(p - 2), z: 0.2 });
      c.line(k + 'v', [q, p], [q, p - 2], { color: C.loss, r: 0.11, z: 0.3, o: S[k + 'v'], text: '−$2', tx: -0.8, ty: 0.75 }); c.line(k + 'h', [q, p - 2], [q + 1, p - 2], { color: C.gain, r: 0.11, z: 0.3, o: S[k + 'h'], text: '+1', tx: -0.55, ty: -0.55 });
      c.area(k + 'l', [[0, p - 2], [q, p - 2], [q, p], [0, p]], { color: C.loss, o: S['r' + k], text: `−$${2 * q}`, alpha: 0.55 }); c.area(k + 'g', [[q, 0], [q + 1, 0], [q + 1, p - 2], [q, p - 2]], { color: C.gain, o: S['r' + k], text: `+$${p - 2}`, alpha: 0.55 }); }
    c.point('mid', 5, 10, { color: C.lo, o: S.mid, xt: '5', yt: '$10' }); c.point('mon', 4, 12, { color: C.profit, o: S.mon, xt: '4', yt: '$12', z: 0.3 });
    const p = 20 - 2 * S.q; c.area('box', [[0, 0], [S.q, 0], [S.q, p], [0, p]], { color: C.cs, o: S.pr, text: usd(p * S.q), alpha: 0.3 }); c.point('pr', S.q, p, { color: C.profit, o: S.pr, xt: fmt(S.q, 1), yt: usd(p), z: 0.3 });
    top.set(F.text).op(S.t); };
  F.render(); F.beat = (label_, say_, o, text = '') => ({ label: label_, say: say_, to: F.to({ ...o, t: text ? 1 : 0 }), dur: 1, run() { F.text = text; } }); return F;
}
// the results so far: n = how many of the six are known, the newest one is highlighted
const led = (n) => { const v = ['12.5%', '50%', '4', '50%', '12.5%', '0.25'], cell = (i) => `<td>${i < n ? (i === n - 1 && n < 6 ? `<b class="qm">${v[i]}</b>` : `<b>${v[i]}</b>`) : '·'}</td>`; return `<table class="ar led"><tr><th></th><th>Top</th><th>Bottom</th></tr><tr><td>Price falls by</td>${cell(0)}${cell(3)}</tr><tr><td>Quantity rises by</td>${cell(1)}${cell(4)}</tr><tr><td>Elasticity</td>${cell(2)}${cell(5)}</tr></table>`; };

THEORY.push({ sec: 0, kicker: 'Elasticity on a straight line', title: 'Same slope, different elasticity', create() {
  const F = line20(), T = { ta: 1, tb: 1 }, B = { ba: 1, bb: 1 };
  const beats = [
    F.beat('', 'We lower the price by <b>$2</b> in two places: near the <b>top</b> and near the <b>bottom</b>. We need only two rules.' + eq('Percent change', 'change ÷ start × 100') + eq('Elasticity', 'quantity % ÷ price %'), {}),
    F.beat('Go to the top', '<b>Top.</b> We start at $16, where people buy 2 units. We cut the price to $14.' + eq('Price', '$16 → $14', 'it falls by $2') + eq('Quantity', '2 → 3', 'it rises by 1 unit'), { ...T, tv: 1, th: 1 }, 'Top: −$2, +1 unit'),
    F.beat('Top: price in percent', '<b>Top, price.</b> The change is 2. The start is 16.' + eq('Price falls by', '2 ÷ 16 × 100 = 12.5%', 'small, because $16 is a high price') + led(1), { ...T, tv: 1 }, 'Price: −12.5%'),
    F.beat('Top: quantity in percent', '<b>Top, quantity.</b> The change is 1. The start is 2.' + eq('Quantity rises by', '1 ÷ 2 × 100 = 50%', 'big, because 2 units is very little') + led(2), { ...T, th: 1 }, 'Quantity: +50%'),
    F.beat('Top: elasticity', '<b>Top, elasticity.</b> Divide the two percents.' + eq('Elasticity', '50 ÷ 12.5 = 4', `more than 1, so demand is ${EL}`) + led(3), { ...T, tv: 1, th: 1 }, 'Elasticity at the top: 4'),
    F.beat('Go to the bottom', '<b>Bottom.</b> We start at $4, where people buy 8 units. We cut the price to $2.' + eq('Price', '$4 → $2', 'it falls by $2, the same as before') + eq('Quantity', '8 → 9', 'it rises by 1 unit, the same as before'), { ...B, bv: 1, bh: 1 }, 'Bottom: −$2, +1 unit'),
    F.beat('Bottom: price in percent', '<b>Bottom, price.</b> The change is 2. The start is 4.' + eq('Price falls by', '2 ÷ 4 × 100 = 50%', 'big, because $4 is a low price') + led(4), { ...B, bv: 1 }, 'Price: −50%'),
    F.beat('Bottom: quantity in percent', '<b>Bottom, quantity.</b> The change is 1. The start is 8.' + eq('Quantity rises by', '1 ÷ 8 × 100 = 12.5%', 'small, because 8 units is a lot') + led(5), { ...B, bh: 1 }, 'Quantity: +12.5%'),
    F.beat('Bottom: elasticity', '<b>Bottom, elasticity.</b> Divide the two percents.' + eq('Elasticity', '12.5 ÷ 50 = 0.25', `less than 1, so demand is ${IN}`) + led(6), { ...B, bv: 1, bh: 1 }, 'Elasticity at the bottom: 0.25'),
    F.beat('Compare', '<b>Compare.</b> The steps were equal: −$2 and +1 unit. The percents were not, because the <b>starting numbers</b> are different.' + led(6) + '<div class="eq"><span>Remember</span><b>Same slope, different percents</b></div>', { tv: 1, th: 1, bv: 1, bh: 1, el: 1 }, 'Top 4, bottom 0.25'),
  ];
  return { group: F.g, S: F.S, beats, render: F.render, view: VIEW, html: say };
} });

THEORY.push({ sec: 0, kicker: 'Elasticity and revenue', title: 'Where is revenue highest?', create(ctx) {
  const F = line20();
  const beats = [
    F.beat('', 'The same two price cuts. Now we ask: does the firm get <b>more money</b> or less?' + eq('Revenue', 'price × quantity'), { ta: 1, tb: 1, ba: 1, bb: 1 }),
    F.beat('Top: revenue', `<b>Top (${EL}).</b> $16 → $14.` + eq('Before', '16 × 2 = $32') + eq('After', '14 × 3 = $42') + eq('Result', 'up by $10', 'a price cut <b>raises</b> revenue'), { rt: 1 }, '$32 → $42'),
    F.beat('Why?', '<b>Top, why?</b> Look at the two areas.' + eq('<span class="in">Lost</span>', '2 × $2 = $4', 'the 2 old units are $2 cheaper') + eq('<span class="el">Gained</span>', '1 × $14 = $14', 'one new unit is sold') + eq('Marginal revenue', '14 − 4 = +$10', 'above 0'), { rt: 1 }, 'Gain 14, lose 4'),
    F.beat('Bottom: revenue', `<b>Bottom (${IN}).</b> $4 → $2.` + eq('Before', '4 × 8 = $32') + eq('After', '2 × 9 = $18') + eq('Result', 'down by $14', 'a price cut <b>lowers</b> revenue'), { rb: 1 }, '$32 → $18'),
    F.beat('Why?', '<b>Bottom, why?</b> Look at the two areas.' + eq('<span class="in">Lost</span>', '8 × $2 = $16', 'the 8 old units are $2 cheaper') + eq('<span class="el">Gained</span>', '1 × $2 = $2', 'one new unit is sold') + eq('Marginal revenue', '2 − 16 = −$14', 'below 0'), { rb: 1 }, 'Gain 2, lose 16'),
    F.beat('The highest revenue', '<b>In the middle, revenue is highest.</b> There MR = 0.' + eq('MR = 0', '20 − 4Q = 0, so Q = 5') + eq('Price', '20 − 2 × 5 = $10') + eq('Revenue', '10 × 5 = $50', `above $10 ${EL}, below $10 ${IN}`), { el: 1, mr: 1, mid: 1 }, 'Highest revenue: $50'),
    F.beat('The monopolist', '<b>The monopolist</b> sets MR = MC. Say each unit costs $4.' + eq('MR = MC', '20 − 4Q = 4, so Q = 4') + eq('Price', '20 − 2 × 4 = $12') + eq('So', '$12 is above $10', `it sells where demand is ${EL}`), { el: 1, mr: 1, mon: 1 }, 'Monopoly price: $12'),
  ];
  return { group: F.g, S: F.S, beats, render: F.render, view: VIEW,
    html: say + '<details class="more"><summary>Try it: move along the demand curve</summary><label class="sl"><span><em>Quantity</em><b id="eq"></b></span><input id="eqs" type="range" min="0.5" max="9.5" step="0.5" value="3"></label><div id="eqo"></div></details><div class="use"><span>Use it in</span><button data-go="10">Extra example</button></div>',
    mount(el) {
      const s = el.querySelector('#eqs'), out = el.querySelector('#eqo');
      const show = () => { const q = +s.value, p = 20 - 2 * q, e = p / q / 2, m = 20 - 4 * q; el.querySelector('#eq').textContent = q; out.innerHTML = eq('Price', `20 − 2 × ${q} = $${p}`) + eq('Revenue', `${p} × ${q} = $${fmt(p * q, 1)}`) + eq('Elasticity', `½ × ${p} ÷ ${q} = ${+e.toFixed(2)}`, e > 1.001 ? EL : e < 0.999 ? IN : 'exactly 1: revenue is highest') + eq('MR', `20 − 4 × ${q} = ${m < 0 ? '−' : ''}$${Math.abs(m)}`); return [q, p * q]; };
      show(); s.oninput = () => { const [q, r] = show(); F.text = `Revenue: $${fmt(r, 1)}`; ctx.manual(F, F.to({ el: 1, pr: 1, q, t: 1 })); };
    } };
} });

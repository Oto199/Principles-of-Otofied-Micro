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

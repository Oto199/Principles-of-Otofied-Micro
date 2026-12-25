// Chapter 11: four theory slides (theory.js), then problems 27, 32, 34 and 35 of Problem set 11 (wording from the problem set). One slide per problem, one step per Space.
// Uses the Ch. 12 engine, chart kit and style sheet; keep the ?v= numbers equal to the ones in ch12/.
import * as THREE from 'three';
import { startDeck } from '../../ch12/src/engine.js?v=4';
import { C, Chart, fmt, gsap, label, usd } from '../../ch12/src/kit.js';
import { THEORY, dn, qm, up } from './theory.js?v=5';
import { clearBack, helpButton, helpMenu } from './links.js?v=5';

const FRONT = [-0.1, 0.13, 1], GREY = '#7f8ea8', VIEW = { dir: FRONT, target: [0, 5.9, 0], w: 18.5, h: 17.5 };
const big = (g, y) => { const l = label('', 'big', C.profit); l.position.set(0, y, 0); g.add(l); return l; };

// scene(ctx) returns { group, show(stage) , extra?(stage), wire?(root) }; stage 0 = question, 1…n = steps, the last step is the result
function problem({ n, title, q, o, a, s, fin, scene }) {
  const x = n === 'extra', name = x ? 'Extra example' : `Problem ${n}`;
  return { sec: 1, mark: x ? '+' : n, nums: x ? undefined : [n], title: `${name}: ${title}`, kicker: name, create(ctx) {
    const Z = scene(ctx), N = s.length + 1; let k = 0, pick = -1, root = null;
    function draw(fresh) {
      if (!root) return; const done = k === N || pick >= 0;
      const row = (h, i, no, c = '') => `<li class="stp ${c}" ${fresh && i === k - 1 ? '' : 'style="animation:none"'}><i>${no}</i><div>${h}</div></li>`;
      root.querySelector('#pz').innerHTML = `<div class="stw"><p class="stem">${q}</p>${helpButton(n)}</div>${helpMenu(n)}
        <div class="opts ${done ? 'done' : ''}">${o.map((t, i) => `<button data-o="${i}" class="${done ? (i === a ? 'ok' : i === pick ? 'no' : 'off') : ''}"><b>${'ABCD'[i]}</b><span>${t}</span></button>`).join('')}</div>
        ${k ? `<div class="sol fresh"><div class="solt">Solution</div><ol class="stps">${s.slice(0, k).map((t, i) => row(t, i, i + 1)).join('')}${k === N ? row(fin, N - 1, '✓', 'fin') : ''}</ol></div>` : ''}${Z.extra?.(k) ?? ''}`;
      root.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { if (pick >= 0 || k === N) return; pick = +b.dataset.o; if (pick === a) ctx.cheer?.(); draw(); }));
      Z.wire?.(root); if (k) root.querySelector('#pz').lastElementChild.scrollIntoView({ block: 'nearest', behavior: ctx.reduced ? 'auto' : 'smooth' });
    }
    const set = (i) => { k = i; draw(true); Z.show(k); ctx.paint?.(); };
    return { group: Z.group, view: VIEW, html: '<div id="pz"></div>', mount(el) { root = el; clearBack(); draw(); Z.show(k); }, leave() { root = null; }, open() {},
      next() { if (k < N) { set(k + 1); return true; } return false; },
      foot: () => ({ n: N + 1, k, jump: set, label: k === 0 ? 'Solve it' : k < N - 1 ? 'Next step' : k < N ? 'Show the result' : null }) };
  } };
}

// ---------- 27: competition against monopoly ----------
const p27 = problem({ n: 27, title: 'competition or monopoly',
  q: '<b>27.</b> Figure 8 shows the demand curve (D) and the supply curve of a competitive industry. The supply curve is also the marginal cost curve (S = MC). The market is perfectly competitive. Then the government gives a monopoly to a single firm with the same costs. How much higher is the monopoly price than the competitive price?',
  o: ['It is the same.', '$1.50 higher', '$3.50 higher', '$5.50 higher'], a: 1,
  s: ['<b>Competition:</b> demand meets supply where 10 − Q/1,000 = 1 + Q/1,000, at <b>4,500 units</b> and <b>$5.50</b>.', '<b>Monopoly:</b> marginal revenue 10 − Q/500 equals marginal cost 1 + Q/1,000 at <b>3,000 units</b>.', 'Demand gives a price of <b>$7</b>: 10 − 3,000/1,000 = 7.'],
  fin: '$7 − $5.50: the price is <b>$1.50 higher</b>.',
  scene(ctx) {
    const c = new Chart({ w: 13.5, h: 9.6, xMax: 10400, yMax: 10.6, title: 'Demand: P = 10 − Q/1,000', sub: 'S = MC = 1 + Q/1,000', color: C.cs, xt: [2000, 4000, 6000, 8000].map((x) => [x]), yt: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((y) => [y]) });
    const g = new THREE.Group(), top = big(g, 12.9); g.add(c.group); const S = { c: 0, mr: 0, m: 0, p: 0, gap: 0 };
    const r = () => {
      c.line('d', [0, 10], [10000, 0], { color: C.cs, r: 0.075, text: 'D', tx: -0.4, ty: 1.1 }); c.line('s', [0, 1], [9000, 10], { color: C.mc, r: 0.06, text: 'S = MC', tx: 0.3, ty: 0.45 });
      c.line('mr', [0, 10], [5000, 0], { color: C.mr, r: 0.055, text: 'MR', tx: 0.55, ty: 0.7, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 });
      c.point('cp', 4500, 5.5, { color: C.lo, o: S.c, xt: '4,500', yt: '$5.50' });
      c.point('mq', 3000, 4, { color: C.mr, o: S.m, xt: '3,000' }); c.point('mp', 3000, 3 + 4 * S.p, { color: C.hi, o: S.p, yt: S.p > 0.98 ? '$7' : '' });
      c.area('gap', [[0, 5.5], [3000, 5.5], [3000, 7], [0, 7]], { color: C.profit, o: S.gap, text: '+$1.50', alpha: 0.5 }); top.set('Monopoly $7, competition $5.50').op(S.gap);
    }; r();
    const T = [{ c: 0, mr: 0, m: 0, p: 0, gap: 0 }, { c: 1, mr: 0, m: 0, p: 0, gap: 0 }, { c: 1, mr: 1, m: 1, p: 0, gap: 0 }, { c: 1, mr: 1, m: 1, p: 1, gap: 0 }, { c: 1, mr: 1, m: 1, p: 1, gap: 1 }];
    return { group: g, show(k) { gsap.killTweensOf(S); gsap.to(S, { ...T[k], duration: ctx.reduced ? 0.01 : 1.2, ease: 'power2.inOut', onUpdate: r }); } };
  } });

// ---------- 32, 34, 35: two shifts at once ----------
// Illustrative firm: P = 100 − Q, MC = $40, so Q = 30 and P = $70. dir: +1 or −1 for demand and for marginal cost.
// The slider moves size from one shift to the other: one answer never changes sign, the other can go either way.
const ar = (v) => (v > 0 ? up : v < 0 ? dn : qm);
function twoShifts(dD, dC, order, names) {
  return (ctx) => {
    const v20 = [20, 40, 60, 80, 100, 120].map((x) => [x]), g = new THREE.Group();
    const c = new Chart({ w: 13.5, h: 9.6, xMax: 132, yMax: 132, title: ' ', sub: ' ', color: C.cs, xt: v20, yt: v20 }), top = big(g, 13.1); g.add(c.group);
    const S = { a: 100, m: 40, on: 0 }; let bal = 0, stage = 0, root = null;
    const r = () => {
      const { a, m } = S, q = (a - m) / 2, p = (a + m) / 2, R = Math.round, moved = Math.abs(a - 100) > 0.5, movedC = Math.abs(m - 40) > 0.5;
      c.titleL.set(`<b>Demand: P = ${R(a)} − Q</b><span>MC = $${R(m)} (illustrative numbers)</span>`);
      c.line('d0', [0, 100], [100, 0], { color: GREY, r: 0.04, dashed: true, o: moved ? 0.8 : 0 }); c.line('m0', [0, 40], [128, 40], { color: GREY, r: 0.04, dashed: true, o: movedC ? 0.8 : 0 });
      c.line('d', [0, a], [a, 0], { color: C.cs, r: 0.075, text: 'D', tx: -0.4, ty: 1.1 }); c.line('mr', [0, a], [a / 2, 0], { color: C.mr, r: 0.05, text: 'MR', tx: 0.5, ty: 0.7 }); c.line('mc', [0, m], [128, m], { color: C.mc, r: 0.05, text: 'MC', tx: -0.5, ty: 0.4 });
      c.point('p0', 30, 70, { color: GREY, o: moved || movedC ? 0.9 : 0 }); c.point('p', q, p, { color: C.profit, o: 1, xt: fmt(q, 0), yt: usd(p), z: 0.3 });
      top.set(`Price $70 → ${usd(p)}, quantity 30 → ${fmt(q, 0)}`).op(S.on);
    }; r();
    const to = (k) => { const b = k > 2, D = b || order[k - 1] === 'D', M = b || order[k - 1] === 'C'; return { a: 100 + (k && D ? dD * (16 - 10 * bal) : 0), m: 40 + (k && M ? dC * (16 + 10 * bal) : 0), on: k ? 1 : 0 }; };
    const go = (d) => { gsap.killTweensOf(S); gsap.to(S, { ...to(stage), duration: ctx.reduced ? 0.01 : d, ease: 'power2.inOut', onUpdate: r }); };
    const P = { D: [names.D, dD, dD], C: [names.C, dC, -dC] }, both = ['Together', dD === dC ? dD : 0, dD === -dC ? dD : 0];
    return { group: g, show(k) { stage = k; go(1.3); }, wire(el) { root = el; const s = root.querySelector('#bal'); if (s) s.oninput = () => { bal = +s.value; go(0.25); }; },
      extra: (k) => (!k ? '' : `<table class="ar"><tr><th>Shift</th><th>Price</th><th>Quantity</th></tr>${[...order.map((x) => P[x]), both].slice(0, k).map(([t, p, q], i) => `<tr class="${i === 2 ? 'hl' : ''}"><td>${t}</td><td>${ar(p)}</td><td>${ar(q)}</td></tr>`).join('')}</table>
        ${k > 2 ? `<label class="sl"><span><em>Demand shift is bigger</em><em>Cost shift is bigger</em></span><input id="bal" type="range" min="-1" max="1" step="0.1" value="${bal}" aria-label="Which shift is bigger"></label><p class="note">Move the slider. The ${both[1] ? 'price' : 'quantity'} always ${(both[1] || both[2]) > 0 ? 'rises' : 'falls'}. The ${both[1] ? 'quantity' : 'price'} depends on which shift is bigger.</p>` : ''}`) };
  };
}
const p32 = problem({ n: 32, title: 'higher cost, lower demand', q: '<b>32.</b> The marginal cost of a firm with market power rises. At the same time, the demand for its product falls. We can conclude that',
  o: ['the price will rise, but the quantity may rise, fall or stay the same.', 'the quantity will fall, but the price may rise, fall or stay the same.', 'the price will fall, but the quantity may rise, fall or stay the same.', 'the quantity will rise, but the price may rise, fall or stay the same.'], a: 1,
  s: ['<b>Higher marginal cost:</b> a higher price and a smaller quantity.', '<b>Lower demand:</b> a lower price and a smaller quantity.'], fin: 'Both <b>lower the quantity</b>. They pull the price in opposite directions.',
  scene: twoShifts(-1, 1, ['C', 'D'], { C: 'Marginal cost rises', D: 'Demand falls' }) });
const p34 = problem({ n: 34, title: 'an inferior good', q: '<b>34.</b> Your marketing team expects the average income of your buyers to rise. Your engineering team reports a new technology that will lower your marginal cost. Your product is an inferior good. You have market power and set a single price. Where should you focus your effort?',
  o: ['Operations: you know your output will fall, but you are less sure about your price.', 'Marketing: you know your price will fall, and you must tell consumers about it.', 'Advertising: your price will rise, so you must advertise more to keep your customers.', 'Pricing: you know your price will rise, but you are less sure about your output.'], a: 1,
  s: ['Higher income lowers the demand for an <b>inferior good</b>: a lower price and a smaller quantity.', '<b>Lower marginal cost:</b> a lower price and a larger quantity.'], fin: 'The <b>price falls for sure</b>. The quantity could go either way.',
  scene: twoShifts(-1, -1, ['D', 'C'], { D: 'Demand falls', C: 'Marginal cost falls' }) });
const p35 = problem({ n: 35, title: 'more buyers, lower cost', q: '<b>35.</b> Your marketing team expects the number of buyers in your market to rise. Your engineering team reports a new technology that will lower your marginal cost. You have market power and set a single price. Where should you focus your effort?',
  o: ['Pricing: you know your price will fall, but you are less sure about your output.', 'Marketing: your price will rise and you will have fewer customers, so you must keep the ones you have.', 'Advertising: your price will rise, so you must advertise more to keep your customers.', 'Operations: you know your output will rise, but you are less sure about your price.'], a: 3,
  s: ['<b>More buyers raise demand:</b> a higher price and a larger quantity.', '<b>Lower marginal cost:</b> a lower price and a larger quantity.'], fin: '<b>Output rises for sure.</b> The price could go either way, so plan production now.',
  scene: twoShifts(1, -1, ['D', 'C'], { D: 'Demand rises', C: 'Marginal cost falls' }) });

// ---------- extra example (not from the problem set): revenue is highest where MR = 0, profit where MR = MC ----------
const extra = problem({ n: 'extra', title: 'revenue or profit', q: 'A monopolist faces demand P = 20 − 2Q. Each unit costs $4 to make (MC = $4). Which price brings the highest <b>revenue</b>, and which brings the highest <b>profit</b>?',
  o: ['Revenue $10, profit $12', 'Revenue $12, profit $10', '$10 for both', 'Revenue $20, profit $4'], a: 0,
  s: ['<b>MR:</b> keep the 20, double the slope. MR = 20 − 4Q.', '<b>Highest revenue: MR = 0.</b> 20 − 4Q = 0, so Q = 5 and P = <b>$10</b>. Revenue is 10 × 5 = $50.', '<b>Above $10</b> demand is elastic: a price cut raises revenue. <b>Below $10</b> it is inelastic: a price cut lowers revenue.', '<b>Highest profit: MR = MC.</b> 20 − 4Q = 4, so Q = 4 and P = <b>$12</b>. Profit is (12 − 4) × 4 = $32.'],
  fin: 'Revenue: <b>$10</b>. Profit: <b>$12</b>. With MC above 0, a monopolist sells where demand is <b>elastic</b>.',
  scene(ctx) {
    const c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'MC = $4', color: C.cs, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x]), yt: [4, 8, 12, 16, 20].map((y) => [y]) });
    const g = new THREE.Group(), top = big(g, 12.9); g.add(c.group); const S = { mr: 0, z: 0, e: 0, m: 0, t: 0 };
    const r = () => {
      c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.075, text: 'D', tx: 0.1, ty: 1 }); c.line('mc', [0, 4], [10.5, 4], { color: C.mc, r: 0.05, text: 'MC', tx: -0.4, ty: 0.4 });
      c.line('mr', [0, 20], [5, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.75, ty: 0.9, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 });
      c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.11, z: 0.08, o: S.e }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.11, z: 0.08, o: S.e });
      c.text('elt', 3.1, 17, 'elastic', { color: C.gain, o: S.e }); c.text('int', 8.4, 6.8, 'inelastic', { color: C.loss, o: S.e });
      c.area('rev', [[0, 0], [5, 0], [5, 10], [0, 10]], { color: C.cs, o: S.z * (1 - S.m), text: 'revenue $50', alpha: 0.35 }); c.area('pr', [[0, 4], [4, 4], [4, 12], [0, 12]], { color: C.profit, o: S.m, text: 'profit $32', alpha: 0.45 });
      c.point('z', 5, 10, { color: C.lo, o: S.z, xt: '5', yt: '$10' }); c.point('m', 4, 12, { color: C.profit, o: S.m, xt: '4', yt: '$12', z: 0.3 });
      top.set('Revenue: $10. Profit: $12.').op(S.t);
    }; r();
    const T = [[0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 1, 0, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]].map(([mr, z, e, m, t]) => ({ mr, z, e, m, t }));
    const tb = (k) => `<table class="ar"><tr><th>Price</th><th>Quantity</th><th>Revenue</th>${k > 3 ? '<th>Profit</th>' : ''}</tr>${[14, 12, 10, 8, 6].map((p) => { const q = (20 - p) / 2, hi = (v, on) => (on ? `<b class="qm">${v}</b>` : v); return `<tr><td>$${p}</td><td>${q}</td><td>${hi('$' + p * q, p === 10)}</td>${k > 3 ? `<td>${hi('$' + (p - 4) * q, p === 12)}</td>` : ''}</tr>`; }).join('')}</table>`;
    return { group: g, extra: (k) => (k > 1 ? tb(k) : ''), show(k) { gsap.killTweensOf(S); gsap.to(S, { ...T[k], duration: ctx.reduced ? 0.01 : 1.2, ease: 'power2.inOut', onUpdate: r }); } };
  } });

startDeck([...THEORY, p27, p32, p34, p35, extra], ['Theory', 'Problems']);

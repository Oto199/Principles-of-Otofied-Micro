// Extra example in four parts (not from the problem set): the seller of slides 5 and 6 with new prices. (a) elastic or not, (b) the money, (c) highest revenue, (d) highest profit.
import * as THREE from 'three';
import { C, Chart, gsap, usd } from '../../ch12/src/kit.js';
import { big } from './plot.js?v=17';
import { EL, IN, duo, eq, row, side } from './slope.js?v=17';

const intro = '<span class="ctx">One seller, nine people who want a coffee. Demand is P = 20 − 2Q, so their maximum prices are $18, $16, $14, … $2.</span>';
const why = (t) => `<p style="margin:8px 0 0"><b>What does it mean?</b> ${t}</p>`;
// a scene from states: st[k] = values at step k (missing = 0), head[k] = the headline
const play = (ctx, g, draw, st, head) => { const keys = [...new Set(st.flatMap(Object.keys))], S = { t: 0 }, top = big(g, 12.9), at = (k) => Object.fromEntries(keys.map((x) => [x, st[k][x] ?? 0])); Object.assign(S, at(0)); const r = () => { draw(S); top.op(S.t); }; r();
  return { group: g, show(k) { if (head[k]) top.set(head[k]); gsap.killTweensOf(S); gsap.to(S, { ...at(k), t: head[k] ? 1 : 0, duration: ctx.reduced ? 0.01 : 1.4, ease: 'power2.inOut', onUpdate: r }); } }; };
const pairOf = (st, head) => (ctx) => { const d = duo([{ q: 3, p: 14 }, { q: 7, p: 6 }]), g = new THREE.Group(), zero = { sp: 1, sh: 1, rm: 0, up: 0, lv: 0, ps: 0, pp: 0, cl: 0, e: 0, bx: 0, hue: 0 }; g.add(d.g); return play(ctx, g, (S) => d.set({ ...zero, ...S, sp: 1, sh: 1 }), st, head); };
const up = { up: 1, lv: 1 };

export const extra = [
  { n: 'extra', l: 'a', q: `${intro}<b>(a)</b> The seller raises the price by $2. In which case is demand <b>elastic</b>: from $14 to $16, or from $6 to $8?`,
    o: ['From $14: few buyers, all close to their limit', 'From $6: more people are buying there', 'In both: 1 person leaves in both', 'In no case: the slope is the same'], a: 0,
    s: ['<b>Who buys?</b> Everyone whose maximum is not below the price.' + side(eq('At $14', '$18, $16, $14', '<b>3 people</b>'), eq('At $6', '$18, $16, … $6', '<b>7 people</b>')),
      '<b>Who is close to the limit?</b> Green = room left.' + side(eq('At $14', '$4, $2, $0', '<b>everyone</b> is close'), eq('At $6', '$12, $10, … $0', '<b>most</b> are far')),
      '<b>Raise the price by $2.</b> The person with no room leaves.' + side(eq('$14 → $16', '3 → 2'), eq('$6 → $8', '7 → 6')),
      '<b>Reaction:</b> 1 person, out of how many?' + side(eq('At $14', '1 ÷ 3 = 33%', 'big'), eq('At $6', '1 ÷ 7 = 14%', 'small')),
      '<b>Push:</b> $2, on top of how much?' + side(eq('At $14', '2 ÷ 14 = 14%', 'small'), eq('At $6', '2 ÷ 6 = 33%', 'big'))],
    fin: `Reaction ÷ push. At $14: 33 ÷ 14 ≈ <b>2.3</b>, ${EL}. At $6: 14 ÷ 33 ≈ <b>0.43</b>, ${IN}.` + why('1 person leaves in both cases (the slope). But 1 of 3 is a lot, and 1 of 7 is little (the elasticity).'),
    scene: pairOf([{}, {}, { rm: 1 }, { rm: 1, ...up }, { ...up, ps: 1 }, { ...up, ps: 1, pp: 1, cl: 1 }, { ...up, ps: 1, pp: 1, cl: 1, e: 1 }], { 1: '3 buyers or 7 buyers', 2: 'Green: how much more they could pay', 3: 'Both: +$2 and −1 person', 4: 'Reaction', 5: 'Push', 6: 'Same step, different elasticity' }) },
  { n: 'extra', l: 'b', q: `${intro}<b>(b)</b> At $14 and at $6 the seller earns the same money: $42. Where does a price rise of $2 bring <b>more</b> money?`,
    o: ['From $14 to $16', 'From $6 to $8', 'In both cases', 'In no case'], a: 1,
    s: ['<b>Money now</b> = price × buyers.' + side(eq('At $14', '14 × 3 = $42'), eq('At $6', '6 × 7 = $42')),
      '<b>What is lost?</b> 1 person leaves and does not pay the old price.' + side(eq('At $14', '−$14'), eq('At $6', '−$6')),
      '<b>What is won?</b> The others stay and pay $2 more.' + side(eq('At $14', '2 × 2 = +$4'), eq('At $6', '6 × 2 = +$12')),
      '<b>Together:</b>' + side(eq('At $14', '4 − 14 = −$10'), eq('At $6', '12 − 6 = +$6'))],
    fin: 'From $6 to $8: $42 → <b>$48</b>. From $14 to $16: $42 → <b>$32</b>.' + why(`${EL}: a higher price earns <b>less</b>. ${IN}: a higher price earns <b>more</b>.`),
    scene: pairOf([{}, { bx: 1 }, up, up, { ...up, bx: 1 }, { ...up, bx: 1 }], { 1: 'Before: $42 and $42', 2: 'One leaves', 3: 'The others pay $2 more', 4: '−$10 or +$6', 5: '$42 → $32 or $42 → $48' }) },
  { n: 'extra', l: 'c', q: `${intro}<b>(c)</b> So the seller goes up from a low price and down from a high price. Where does he stop? Which price brings the highest <b>revenue</b>?`,
    o: ['$8', '$10', '$12', '$18, the highest price'], a: 1,
    s: ['<b>Try $8.</b> People with a maximum of $8 or more: 6.' + eq('Revenue', '8 × 6 = $48'), '<b>Try $10.</b> 1 person leaves, 5 stay.' + eq('Revenue', '10 × 5 = $50', 'better'), '<b>Try $12.</b> 1 more person leaves, 4 stay.' + eq('Revenue', '12 × 4 = $48', 'worse again'),
      '<b>The same with MR.</b> Keep the 20, double the slope: MR = 20 − 4Q. At the top one more cup brings nothing.' + eq('MR = 0', '20 − 4Q = 0, so Q = 5', 'price: 20 − 2 × 5 = $10')],
    fin: 'Revenue is highest at <b>$10</b>, in the middle of the line.' + why(`Here reaction = push: 1 ÷ 5 = 20% and 2 ÷ 10 = 20%, so |E| = 1. Above $10 demand is ${EL}, below $10 it is ${IN}.`),
    scene: (ctx) => { const R = row(), g = new THREE.Group(); g.add(R.c.group); const n = (p) => (20 - p) / 2;
      return play(ctx, g, (S) => R.set({ pr: S.pr, sh: S.sh, ln: 1, hue: S.hue, box: S.bx, n: n(S.pr), boxText: usd(Math.round(S.pr * n(S.pr))), out: {} }), [{ pr: 6 }, { pr: 8, sh: 1, bx: 1 }, { pr: 10, sh: 1, bx: 1 }, { pr: 12, sh: 1, bx: 1 }, { pr: 10, sh: 1, bx: 1 }, { pr: 10, sh: 1, bx: 1, hue: 1 }], { 1: '$8 × 6 = $48', 2: '$10 × 5 = $50', 3: '$12 × 4 = $48', 4: 'MR = 0 at Q = 5', 5: 'Highest revenue at $10' }); } },
  { n: 'extra', l: 'd', q: `${intro}<b>(d)</b> Now each cup costs $4 to make (MC = $4). Which price brings the highest <b>profit</b>?`,
    o: ['$4', '$8', '$10, the same as in (c)', '$12'], a: 3,
    s: ['<b>The idea:</b> sell one more cup only if it brings at least what it costs.' + eq('Stop where', 'MR = MC'), '<b>Put in the numbers.</b> MR = 20 − 4Q and MC = 4.' + eq('MR = MC', '20 − 4Q = 4'), '<b>Solve for Q.</b>' + eq('Subtract 4, move 4Q', '16 = 4Q') + eq('Divide by 4', 'Q = 4'), '<b>Go up to the demand line.</b>' + eq('Price', '20 − 2 × 4 = $12'), '<b>Profit</b> = (price − cost) × cups.' + eq('At $12', '(12 − 4) × 4 = $32') + eq('At $10', '(10 − 4) × 5 = $30', 'less')],
    fin: 'Highest profit at <b>$12</b>: $32.' + why('The fifth cup adds $50 − $48 = $2 of revenue but costs $4. So the seller stops earlier, at a higher price, where demand is <b>elastic</b>.'),
    scene(ctx) {
      const c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'MC = $4', color: C.cs, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x]), yt: [4, 8, 12, 16, 20].map((y) => [y]) }), g = new THREE.Group(); g.add(c.group);
      return play(ctx, g, (S) => {
        c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.075, text: 'D', tx: 0.1, ty: 1 }); c.line('mc', [0, 4], [10.5, 4], { color: C.mc, r: 0.05, text: 'MC', tx: -0.4, ty: 0.4 });
        c.line('mr', [0, 20], [5, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.75, ty: 0.9, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 });
        c.area('pr', [[0, 4], [4, 4], [4, 12], [0, 12]], { color: C.profit, o: S.pr, text: 'profit $32', alpha: 0.45 });
        c.point('x', 4, 4, { color: C.mr, o: S.x, xt: '4', yt: '' }); c.point('m', 4, 12, { color: C.profit, o: S.m, xt: '4', yt: '$12', z: 0.3 }); c.point('z', 5, 10, { color: C.lo, o: S.z, xt: '5', yt: '$10' });
      }, [{}, {}, { mr: 1 }, { mr: 1, x: 1 }, { mr: 1, x: 1, m: 1 }, { mr: 1, m: 1, pr: 1 }, { mr: 1, m: 1, pr: 1, z: 1 }], { 3: 'MR = MC at Q = 4', 4: 'Price: $12', 5: '(12 − 4) × 4 = $32', 6: 'Revenue: $10. Profit: $12.' }); } },
];

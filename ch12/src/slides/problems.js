// Part B of the problem set: questions 35–38, every part with its worked solution (wording from the problem set).
import * as THREE from 'three';
import { C, V, gsap, label } from '../kit.js';
import { Blocks, Markets, Stairs } from '../scenes.js';
import { problemSlide } from '../ui.js?v=6';

const FRONT = [-0.1, 0.13, 1], H = '½ × ';
const res = (t) => `<p class="res">${t}</p>`;
const tw = (ctx, S, to, render, dur = 1.5) => { gsap.killTweensOf(S); gsap.to(S, { ...to, duration: ctx.reduced ? 0.01 : dur, ease: 'power2.inOut', onUpdate: render }); };
const big = (g, y) => { const l = label('', 'big', C.profit); l.position.set(0, y, 0); g.add(l); return l; };

// ---------- 35 the museum ----------
const p35 = problemSlide({ n: 35, title: 'the museum',
  intro: 'A museum is the only one in a historic town. <b class="h">Tourists’</b> daily demand is P = 50 − Q/20, and <b class="l">local residents’</b> daily demand is P = 30 − Q/20. Each visitor costs the museum $10, for staff and cleaning. Residents can prove where they live with an ID card.',
  parts: [
    { l: 'a', q: 'If the museum sets separate prices for tourists and residents, find each price, the number of visitors in each group, and the profit.',
      s: '<p><b class="h">Tourists:</b> MR = 50 − Q/10 = 10 gives Q = 400 and P = 50 − 20 = <b>$30</b>.</p><p><b class="l">Residents:</b> MR = 30 − Q/10 = 10 gives Q = 200 and P = 30 − 10 = <b>$20</b>.</p>' + res('Profit: 400 × 20 + 200 × 10 = 8,000 + 2,000 = <b>$10,000</b>') },
    { l: 'b', q: 'Now the museum must set one price for everyone. Show that below $30, total demand is Q = 1,600 − 40P. Find the best single price and the profit. Check that serving only tourists would be worse.',
      s: '<p>Tourists buy Q = 1,000 − 20P. Residents buy Q = 600 − 20P when P ≤ 30. Together, Q = 1,600 − 40P, or P = 40 − Q/40.</p><p>MR = 40 − Q/20 = 10 gives Q = 600 and P = <b>$25</b>. That is 500 tourists and 100 residents.</p>' + res('Profit: 15 × 600 = <b>$9,000</b>') + '<p>Serving only tourists, at $30, would bring $8,000, less.</p>' },
    { l: 'c', q: 'Compute consumer surplus of each group in (a) and in (b). Who gains and who loses from price discrimination?',
      s: `<p>With two prices (a): tourists ${H}400 × 20 = 4,000, and residents ${H}200 × 10 = 1,000. Together: <b>$5,000</b>.</p><p>With one price (b): tourists ${H}500 × 25 = 6,250, and residents ${H}100 × 5 = 250. Together: <b>$6,500</b>.</p>` + res('Price discrimination makes tourists worse off by <b>$2,250</b> and residents better off by <b>$750</b>. The museum gains <b>$1,000</b>.') },
    { l: 'd', q: 'Compare total surplus in (a) and (b). Why does price discrimination lower it here?',
      s: '<p>Total surplus in (a): 10,000 + 5,000 = 15,000. In (b): 9,000 + 6,500 = 15,500.</p><p>There are 600 visitors in both cases. But with two prices, 100 visits move from tourists who value them more to residents who value them less.</p>' + res('Total surplus falls by <b>$500</b>. This is like Case 1 in the lecture.') },
    { l: 'e', q: 'Why does the museum need the ID card? What would happen if tourists could easily pass as residents?',
      s: '<p>Without a way to tell the groups apart, tourists would claim the residents’ price of $20. Then the museum could not keep the higher price. It would go back to one price for everyone, $25.</p>' + res('The ID card prevents this, just as a ticket that only the named buyer may use prevents resale.') },
  ] }, (ctx) => {
  const y = [[10], [20], [30], [40], [50]], M = new Markets({ mc: 10, gap: 3.4, markets: [
    { title: 'Tourists', sub: 'P = 50 − Q/20', color: C.hi, a: 50, b: 0.05, xMax: 1050, yMax: 52, w: 11.6, p: 30, xLabel: 'Visitors a day', xt: [[200], [400], [600], [800], [1000]], yt: y },
    { title: 'Residents', sub: 'P = 30 − Q/20', color: C.lo, a: 30, b: 0.05, xMax: 660, yMax: 52, w: 7.4, p: 20, xLabel: 'Visitors a day', xt: [[200], [400], [600]], yt: y }] });
  const X = M.txt, r = () => M.render(), two = { p0: 30, p1: 20, q0: 1, q1: 1 }, one = { p0: 25, p1: 25, q0: 1, q1: 1, sh0: 1, sh1: 1 }; X.hc0 = C.loss; X.hc1 = C.gain; r();
  const A = [{ ...two, mr0: 1, mr1: 1, pr0: 1, pr1: 1, tot: 1 }, { ...one, pr0: 1, pr1: 1, tot: 1 }, { ...two, cs0: 1, cs1: 1, tot: 1 }, { ...two, hl0: 1, ha0: 400, hb0: 500, hl1: 1, ha1: 100, hb1: 200, tot: 1 }, { ...one, tot: 1 }];
  const tot = ['Profit: 8,000 + 2,000 = $10,000', 'Profit: 15 × 600 = $9,000', 'With two prices: 4,000 + 1,000 = $5,000', 'Total surplus: 750 − 1,250 = −$500', 'No ID card: back to one price, $25'];
  return { group: M.g, view: { dir: FRONT, target: [-0.3, 5.2, 0], w: 25.5, h: 15 }, show(k, s) {
    X.sh0 = X.sh1 = 'one price $25'; X.ht0 = '−$1,250'; X.ht1 = '+$750'; X.tot = s ? tot[k] : ''; const q = [{}, {}, one, two, two][k];
    tw(ctx, M.S, M.base({ p0: M.S.p0, p1: M.S.p1, ...(s ? A[k] : q) }), r); if (s && k < 2) gsap.delayedCall(1.2, () => M.pay(ctx));
  } };
});

// ---------- 36 the online school ----------
const p36 = problemSlide({ n: 36, title: 'the online school',
  intro: 'An online school sells the same course to companies and to students. <b class="h">Company</b> demand is P = 110 − Q<sub>1</sub>. <b class="l">Student</b> demand is P = 90 − Q<sub>2</sub>. The more places the school sells, the harder it is to find good teachers. So its marginal cost rises. The total number of places is Q = Q<sub>1</sub> + Q<sub>2</sub>. Total cost is TC = 1,000 + 20Q + Q²/2. The school checks student cards, so it can keep the two groups apart.',
  parts: [
    { l: 'a', q: 'Find marginal revenue in each market. Find marginal cost as a function of Q<sub>1</sub> + Q<sub>2</sub>.',
      s: '<p><b class="h">Companies:</b> TR<sub>1</sub> = 110Q<sub>1</sub> − Q<sub>1</sub>², so <b>MR<sub>1</sub> = 110 − 2Q<sub>1</sub></b>.</p><p><b class="l">Students:</b> TR<sub>2</sub> = 90Q<sub>2</sub> − Q<sub>2</sub>², so <b>MR<sub>2</sub> = 90 − 2Q<sub>2</sub></b>.</p>' + res('MC = dTC/dQ = 20 + Q = <b>20 + Q<sub>1</sub> + Q<sub>2</sub></b>') },
    { l: 'b', q: 'Explain why profit is highest where MR<sub>1</sub> = MR<sub>2</sub> = MC. Use this rule to find the number of places and the price in each market. What is the profit?',
      s: '<p>If MR<sub>1</sub> were above MR<sub>2</sub>, the school could move a place from students to companies. Revenue would rise, and cost would stay the same. So the two must be equal. They must also equal MC. Otherwise selling one more place, or one fewer, would raise profit.</p><p>Companies: 110 − 2Q<sub>1</sub> = 20 + Q<sub>1</sub> + Q<sub>2</sub> gives 3Q<sub>1</sub> + Q<sub>2</sub> = 90.</p><p>Students: 90 − 2Q<sub>2</sub> = 20 + Q<sub>1</sub> + Q<sub>2</sub> gives Q<sub>1</sub> + 3Q<sub>2</sub> = 70.</p><p>The solution is <b>Q<sub>1</sub> = 25 and Q<sub>2</sub> = 15</b>. Companies pay <b>$85</b> and students pay <b>$75</b>. Check: both marginal revenues are $60, and MC = 20 + 40 = $60.</p><p>Revenue: 85 × 25 + 75 × 15 = 3,250. Total cost: 1,000 + 800 + 800 = 2,600.</p>' + res('Profit: <b>$650</b>') },
    { l: 'c', q: 'For a very small price change, the elasticity of demand is E<sub>d</sub> = (dQ/dP) × (P/Q). Compute it for each group at the price it pays. Check that P(1 − 1/|E<sub>d</sub>|) is the same in both markets.',
      s: '<p>In both markets dQ/dP = −1.</p><p>Companies: E<sub>d</sub> = −85/25 = <b>−3.4</b>. Students: E<sub>d</sub> = −75/15 = <b>−5</b>.</p><p>Check: 85 × (1 − 1/3.4) = 85 − 25 = 60 and 75 × (1 − 1/5) = 75 − 15 = 60.</p>' + res('Companies have the less elastic demand and pay more.') },
    { l: 'd', q: 'Now the school must charge one price. Show that total demand is Q = 200 − 2P when both groups buy. Find the best price, the total number of places and the profit. Check the second-order condition.',
      s: '<p>Companies buy 110 − P places and students buy 90 − P. Together: Q = 200 − 2P for prices below $90. So P = 100 − Q/2 and MR = 100 − Q.</p><p>MR = MC: 100 − Q = 20 + Q gives <b>Q = 40 and P = $80</b>. Companies buy 30 places and students 10.</p><p>The second derivative of profit is −1 − 1 = −2 &lt; 0, so this is a maximum.</p>' + res('Profit: 80 × 40 − 2,600 = <b>$600</b>') + '<p>At $90 or more only companies would buy, at most 20 places. Profit would be lower.</p>' },
    { l: 'e', q: 'Compute the consumer surplus of each group in (b) and in (d). Does price discrimination raise or lower total surplus here? Why?',
      s: `<p>Two prices: companies ${H}25 × 25 = 312.50 and students ${H}15 × 15 = 112.50. Together: <b>$425</b>.</p><p>One price: companies ${H}30 × 30 = 450 and students ${H}10 × 10 = 50. Together: <b>$500</b>.</p><p>Total surplus, before the fixed cost, is 425 + 1,650 = $2,075 with two prices. It is 500 + 1,600 = $2,100 with one price.</p>` + res('Price discrimination lowers total surplus by <b>$25</b>. The school sells 40 places in both cases. But with two prices, 5 places move from companies to students who value them less.') },
  ] }, (ctx) => {
  const M = new Markets({ mc: 60, gap: 3.4, mcText: 'MC = $60 at 40 places', markets: [
    { title: 'Companies', sub: 'P = 110 − Q₁', color: C.hi, a: 110, b: 1, xMax: 115, yMax: 114, w: 10.4, p: 85, xLabel: 'Places', xt: [[25], [50], [75], [100]], yt: [[20], [40], [60], [80], [100]] },
    { title: 'Students', sub: 'P = 90 − Q₂', color: C.lo, a: 90, b: 1, xMax: 95, yMax: 114, w: 8.6, p: 75, xLabel: 'Places', xt: [[25], [50], [75]], yt: [[20], [40], [60], [80], [100]] }] });
  const X = M.txt, r = () => M.render(), two = { p0: 85, p1: 75, q0: 1, q1: 1 }, one = { p0: 80, p1: 80, q0: 1, q1: 1, sh0: 1, sh1: 1 }; X.hc0 = C.loss; X.hc1 = C.gain; M.S.mco = 0; r();
  const A = [{ mr0: 1, mr1: 1, mco: 0 }, { ...two, mr0: 1, mr1: 1, pr0: 1, pr1: 1, rev: 1, tot: 1 }, { ...two, mr0: 1, mr1: 1, tot: 1 }, { ...one, pr0: 1, pr1: 1, rev: 1, tot: 1 }, { ...two, hl0: 1, ha0: 25, hb0: 30, hl1: 1, ha1: 10, hb1: 15, tot: 1 }];
  const tot = ['', 'Profit: 3,250 − 2,600 = $650', 'P(1 − 1/|E<sub>d</sub>|) = $60 in both', 'Profit: 3,200 − 2,600 = $600', 'Total surplus: 87.50 − 112.50 = −$25'];
  return { group: M.g, view: { dir: FRONT, target: [-0.3, 5.2, 0], w: 25.5, h: 15 }, show(k, s) {
    X.sh0 = X.sh1 = 'one price $80'; X.pr0 = k === 1 ? 'revenue $2,125' : 'revenue $2,400'; X.pr1 = k === 1 ? 'revenue $1,125' : 'revenue $800'; X.ht0 = '−$112.50'; X.ht1 = '+$87.50'; X.tot = s ? tot[k] : ''; const q = [{ mco: 0 }, { mr0: 1, mr1: 1, mco: 0 }, two, {}, one][k];
    tw(ctx, M.S, M.base({ p0: M.S.p0, p1: M.S.p1, ...(s ? A[k] : q) }), r); if (s && (k === 1 || k === 3)) gsap.delayedCall(1.2, () => M.pay(ctx));
  } };
});

// ---------- 37 the concert ----------
const p37 = problemSlide({ n: 37, title: 'the concert',
  intro: 'Seven people would each pay the following for one ticket to a small concert: <b>$70, $60, $50, $40, $30, $20 and $10</b>. Each ticket costs the organizer <b>$25</b>, for a seat, staff and insurance. There are enough seats for everyone.',
  parts: [
    { l: 'a', q: 'Draw the demand curve as a staircase and the marginal cost line.', s: res('Each step is one person. The marginal cost line is at $25.') },
    { l: 'b', q: 'If the organizer sets one price, what is the best price and the profit?', s: '<table><tr><th>Price</th><th>Tickets</th><th>Profit</th></tr><tr><td>$70</td><td>1</td><td>45</td></tr><tr><td>$60</td><td>2</td><td>2 × 35 = 70</td></tr><tr class="hl"><td>$50</td><td>3</td><td>3 × 25 = 75</td></tr><tr><td>$40</td><td>4</td><td>4 × 15 = 60</td></tr><tr><td>$30</td><td>5</td><td>5 × 5 = 25</td></tr></table>' + res('The best is <b>$50</b>, with a profit of <b>$75</b>.') },
    { l: 'c', q: 'At that price, compute consumer surplus and the deadweight loss.', s: '<p>Consumer surplus: (70 − 50) + (60 − 50) = <b class="c">$30</b>.</p><p>The people who value a ticket at $40 and $30 would pay more than its cost, but they do not buy.</p>' + res('Deadweight loss: (40 − 25) + (30 − 25) = <b class="r">$20</b>') },
    { l: 'd', q: 'If the organizer can charge each person their maximum, what is the profit? What are consumer surplus and the deadweight loss?', s: '<p>Five people value a ticket at $25 or more, and each pays their maximum.</p>' + res('Profit: 45 + 35 + 25 + 15 + 5 = <b>$125</b>') + '<p>Consumer surplus is zero, and so is the deadweight loss. Everyone who values a ticket above its cost gets one.</p>' },
    { l: 'e', q: 'Now assume that the organizer can split the audience into only two groups. One group is willing to pay $50 or more. The other group is the rest. It can set a different price for each group. Find the best two prices and the profit.',
      s: '<p><b class="h">High group</b> (70, 60, 50): $50 for all three gives 75. This is more than $60, which gives 70, or $70, which gives 45.</p><p><b class="l">Low group</b> (40, 30, 20, 10): $40 gives 15, and $30 gives 2 × 5 = 10. So charge $40.</p>' + res('Profit: 75 + 15 = <b>$90</b>') + '<p>This lies between the single price ($75) and perfect discrimination ($125). The more finely the firm can sort its customers, the more it earns.</p>' },
  ] }, (ctx) => {
  const W = new Stairs({ v: [70, 60, 50, 40, 30, 20, 10], mc: 25, yMax: 74, w: 14, h: 8.8, yt: [10, 20, 30, 40, 50, 60, 70].map((x) => [x]), xLabel: 'Tickets' }), t = big(W.g, 11.8), r = () => W.render(); W.S.sell = 0; W.S.sh = 0; W.S.rise = 0; r();
  const off = { sell: 0, sh: 0, p: 70 }, flat = { ...off, rise: 0 }, A = [off, { p: 50 }, { p: 50 }, { p: 50, sh: 0, sweep: 7 }, { p: 50, p2: 40, split: 3, sh: 0, sh2: 1 }], Q = [flat, off, { p: 50 }, { p: 50 }, { p: 50 }];
  const T = ['', 'Profit: 3 × 25 = $75', 'Consumer surplus $30, deadweight loss $20', 'Profit: $125', 'Profit: 75 + 15 = $90'];
  return { group: W.g, view: { dir: [-0.2, 0.19, 1], target: [0, 5, 0], w: 18.5, h: 15 }, show(k, s) { t.set(s ? T[k] : '').op(s ? 1 : 0); tw(ctx, W.S, W.base(s ? A[k] : Q[k]), r, s && k === 3 ? 2.8 : 1.3); if (s && k) { const n = [0, 3, 0, 5, 4][k]; for (let i = 0; i < n; i++) gsap.delayedCall(0.8 + i * 0.35, () => ctx.fx.coins(W.g, V(W.c.X(i + 0.5), W.c.Y(W.v[i]) + 1, 1), V(0, 11.4, 0), 5)); } } };
});

// ---------- 38 the two parks ----------
const p38 = problemSlide({ n: 38, title: 'the two parks',
  intro: 'An amusement park also runs a water park next door. Three families would pay the following for a day ticket for the whole family. Serving a family at the amusement park costs the firm $10. Serving a family at the water park costs $15, and at both parks $25.<table><tr><th></th><th>Family A</th><th>Family B</th><th>Family C</th></tr><tr><td>Amusement park</td><td>$40</td><td>$30</td><td>$20</td></tr><tr><td>Water park</td><td>$15</td><td>$30</td><td>$40</td></tr></table>',
  parts: [
    { l: 'a', q: 'If the two parks are sold separately, find the profit-maximizing price of each and the total profit.', s: '<p>Amusement park: $40 brings 1 × 30 = 30, $30 brings 2 × 20 = 40, and $20 brings 3 × 10 = 30. Charge <b>$30</b>.</p><p>Water park: $40 brings 25, $30 brings 2 × 15 = 30, and $15 brings 0. Charge <b>$30</b>.</p>' + res('Total profit: <b>$70</b>') },
    { l: 'b', q: 'If the two are sold only as a combined ticket, find the best price and the profit.', s: '<p>The combined ticket is worth $55, $60 and $60. At $55 all three buy: 3 × (55 − 25) = 90. At $60 two buy: 2 × 35 = 70.</p>' + res('Charge <b>$55</b>: profit <b>$90</b>') },
    { l: 'c', q: 'If the firm could charge each family its maximum for each park separately, what would its profit be?', s: '<p>Amusement park: 30 + 20 + 10 = 60. Water park: 0 + 15 + 25 = 40.</p>' + res('Total <b>$100</b>. Bundling ($90) comes close.') },
    { l: 'd', q: 'Now assume instead that Family C would pay $45 for the amusement park and $40 for the water park. Family A would pay $15 for each. Family B stays the same. Would bundling still raise profit, compared with separate prices? Explain why the answer changes.', s: '<p>Values: A 15 and 15, B 30 and 30, C 45 and 40.</p><p><b>Separately:</b> the amusement park at $30 brings 2 × 20 = 40. At $45 it brings 35, and at $15 it brings 15. The water park at $30 brings 2 × 15 = 30, and at $40 it brings 25. Total: 70.</p><p><b>Bundle</b> values: 30, 60 and 85. At $60 the bundle brings 2 × 35 = 70, at $85 it brings 60, and at $30 it brings 3 × 5 = 15.</p>' + res('The best bundle profit is <b>70</b>, so bundling brings no gain.') + '<p>Now the family that values one park highly also values the other highly. So bundling does not even out the values.</p>' },
  ] }, (ctx) => {
  const B = new Blocks({ buyers: ['Family A', 'Family B', 'Family C'], goods: ['Amusement park', 'Water park'], values: [[40, 15], [30, 30], [20, 40]], cost: [10, 15], scale: 0.115, bw: 1.6 }), t = big(B.g, 12.6), al = { v00: 15, v01: 15, v20: 45, v21: 40 };
  const T = ['Profit: 40 + 30 = $70', 'Profit: 3 × 30 = $90', 'Profit: 60 + 40 = $100', 'Best bundle profit: 2 × 35 = $70'];
  const A = [{ so: 1, pa: 30, pb: 30 }, { merge: 1, so: 1, pab: 55 }, { max: 1 }, { ...al, merge: 1, so: 1, pab: 60 }], Q = [{}, { merge: 1 }, {}, al];
  return { group: B.g, view: { dir: [-0.1, 0.15, 1], target: [0, 5.6, 0], w: 19.5, h: 17 }, update: () => B.render(), show(k, s) { t.set(s ? T[k] : '').op(s ? 1 : 0); tw(ctx, B.S, B.base(s ? A[k] : Q[k]), () => {}, 1.9); if (s) gsap.delayedCall(1.6, () => ctx.fx.coins(B.g, V(0, 5, 1), V(0, 12.2, 0), 18, { spread: 4 })); } };
});

export const PROBLEMS = [p35, p36, p37, p38];

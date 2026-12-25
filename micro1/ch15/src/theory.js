// Ten short theory slides, from Lecture 12 (Varian, Chapter 15). Every slide: first the idea in simple words, then one small calculation at a time.
//  Numbers come from the lecture unless a graph says "illustrative".
import * as THREE from 'three';
import { C, fmt, gsap, solid } from '../../../ch12/src/kit.js';
import { A, EL, GREY, IN, L, P, PENCIL, Q, RED, T, U, eq, fr, how, nfr, more, pair, plot, rect, seq, theory, O } from './graph.js?v=4';
const { cs, profit, gain, loss, mr, lo } = C;
const D20 = (e) => L([0, 20], [20, 0], cs, 'D', { tx: 0.3, ty: 0.9, ...e });
const line = (it, top, title = 'Demand: x = 20 − p', sub = '') => plot({ title, sub, x: [22, 5], y: [22, 5], it, top });

// Demand x = 20 − p as a row of people: person q pays at most 20 − q. Blue buys, green = room left (maximum − price), red = the one who leaves, grey does not buy.
// price = { step: price }, room = the steps that show the green part
const people = (price = { 0: 0 }, room = []) => O((c) => {
  const g = new THREE.Group(), geo = new THREE.BoxGeometry(1, 1, 1), W = c.X(1) - c.X(0), S = { p: price[0] ?? 0, r: 0 }, first = Object.values(price)[0], slow = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bars = Array.from({ length: 19 }, (_, i) => { const max = 19 - i, a = new THREE.Mesh(geo, solid(cs)), b = new THREE.Mesh(geo, solid(gain)); [a, b].forEach((m) => { m.position.set(c.X(i + 1), 0, 0.35); m.scale.set(W * 0.74, 1, 0.5); g.add(m); }); return { max, a, b }; });
  const draw = () => bars.forEach(({ max, a, b }) => { const y = c.Y(max), gr = max > S.p ? (y - c.Y(S.p)) * S.r : 0, col = max >= S.p - 0.01 ? cs : max >= first ? loss : '#334155';
    a.scale.y = Math.max(y - gr, 0.01); a.position.y = (y - gr) / 2; a.material.color.set(col); a.material.emissive.set(col); b.visible = gr > 0.02; b.scale.y = Math.max(gr, 0.01); b.position.y = y - gr / 2; });
  draw(); return { g, show(k) { let p = S.p; for (const i of Object.keys(price)) if (+i <= k) p = price[i]; gsap.to(S, { p, r: room.includes(k) ? 1 : 0, duration: slow ? 1.2 : 0.01, overwrite: true, onUpdate: draw }); } };
});
const what = (p, x, sales, up, e, col) => ({ title: `What if p = ${p}?`, x: [22, 5], y: [22, 5], it: [people({ 1: p, 2: p + 1 }, [1, 2]), L([0, p], [21, p], C.sheet, '', { r: 0.06, z: 0.75, u: 1 }), L([0, p + 1], [21, p + 1], C.sheet, '', { f: 2, r: 0.06, z: 0.75 }),
  T(15, 20.6, `buyers: 1 of ${x} = −${sales}%`, loss, 3), T(15, 18.6, `price: 1 on ${p} = +${up}%`, C.sheet, 4), T(15, 12.6, `|ε| = ${e}`, col, 5)] });

export const THEORY = [
  theory({ kicker: 'From individual to market demand', title: 'Add the quantities',
    scene: plot({ title: 'D₁ = 20 − p, D₂ = 10 − 2p', sub: 'zero when the formula is negative', x: [33, 5], y: [22, 5], it: [L([0, 20], [20, 0], cs, 'D₁', { r: 0.1, tx: 0.15, ty: 0.75 }), L([0, 5], [10, 0], RED, 'D₂', { f: 1, r: 0.08, tx: 0.2, ty: 0.75 }),
      L([0, 4], [2, 4], RED, '2', { f: 2, u: 2, r: 0.12, z: 0.3, tx: -0.4, ty: 0.55 }), L([2, 4], [18, 4], cs, '+ 16', { f: 2, u: 2, r: 0.12, z: 0.3, tx: -3.2, ty: 0.6 }), P(18, 4, profit, '18', '4', 2, { u: 2 }),
      L([0, 20], [15, 5], PENCIL, '', { f: 3, r: 0.05, z: 0.2 }), L([15, 5], [30, 0], PENCIL, 'Market', { f: 3, r: 0.08, z: 0.2, tx: -0.1, ty: 0.8 }), P(15, 5, profit, '15', '5', 4)], top: { 2: 'At p = 4: 16 + 2 = 18', 4: 'Kink at p = 5' } }),
    beats: [
      ['', '<b>Market demand:</b> how much do all buyers want together?' + eq('Buyer 1', '20 − p', 'buys nothing above p = 20')],
      ['Add buyer 2', '<b>The second buyer has a lower limit.</b>' + eq('Buyer 2', '10 − 2p', 'buys nothing above p = 5')],
      ['Pick one price', '<b>Both see the same price, for example p = 4.</b> Ask each one: how many?' + eq('Buyer 1', '20 − 4 = 16') + eq('Buyer 2', '10 − 2 × 4 = 2') + eq('Together', '16 + 2 = 18')],
      ['Do it at every price', '<b>Who buys at this price? Add only them.</b>' + eq('p above 5: only buyer 1', 'X = 20 − p') + eq('p below 5: both', '(20 − p) + (10 − 2p) = 30 − 3p')],
      ['Why does it bend?', '<b>At p = 5 buyer 2 comes in.</b> Below 5, a lower price brings new units from <b>two</b> people, so the line is flatter. This point is called a <b>kink</b>.']],
    html: how('find market demand', ['For each buyer, find the price where demand becomes <b>zero</b>. These are the kinks.', 'Between two kinks, <b>add</b> only the buyers who still buy.', 'Write one formula for each price range.'], [[1, 'd'], [5, 'a'], [6, 'b']]) + more('What shifts the market curve?', '<p>The curve is drawn for fixed incomes and a fixed price of the other good.</p><ul><li><b>Substitutes:</b> a rise in p₂ shifts it out. <b>Complements:</b> in.</li><li><b>Normal good:</b> higher total income shifts it out.</li><li>In general the <b>distribution</b> of income matters too.</li></ul>'),
    tr: { title: 'Try it: choose a price', name: 'Price', min: 0, max: 20, step: 0.5, value: 8, draw(z, p) { const q = p == null ? 0 : 20 - p + Math.max(10 - 2 * p, 0); z.c.point('try', q, p ?? 0, { color: gain, o: p == null ? 0 : 1, xt: fmt(q, 1), yt: fmt(p ?? 0, 1), z: 0.5 }); }, info: (p) => { const a = 20 - p, b = Math.max(10 - 2 * p, 0); return [fmt(p, 1), eq('Consumer 1 + consumer 2', `${fmt(a, 1)} + ${fmt(b, 1)} = ${fmt(a + b, 1)}`)]; } } }),

  theory({ kicker: 'Inverse demand', title: 'Read demand the other way',
    scene: plot({ title: 'Market demand from slide 1', sub: 'X = 20 − p, then X = 30 − 3p', x: [33, 5], y: [22, 5], it: [L([0, 20], [15, 5], PENCIL, '', { r: 0.08 }), L([15, 5], [30, 0], PENCIL, 'Market', { r: 0.08, tx: -0.1, ty: 0.8 }), P(12, 8, cs, '12', '8', 0, { u: 0 }), P(12, 8, profit, '12', '8', 1), P(15, 5, GREY, '15', '5', 2)], top: { 0: 'X(8) = 12', 1: 'P(12) = 8', 2: 'Two formulas, one per side of the kink' } }),
    beats: [
      ['', '<b>Demand X(p):</b> “At this price, how many?”' + eq('Price 8', '20 − 8 = 12 units')],
      ['Ask the other way', '<b>Inverse demand P(X):</b> “To sell this many, what price?”' + eq('12 units', 'price 8', 'the same point, another question')],
      ['Turn the formula around', '<b>Get p alone.</b> Do it on each side of the kink.' + eq('Up to 15 units: X = 20 − p', 'P = 20 − X') + eq('More: X = 30 − 3p, so 3p = 30 − X', `P = ${fr('30 − X', '3')} = 10 − ${fr('X', '3')}`)],
      ['What does P(X) mean?', '<b>It is the maximum price for the last unit.</b> If the price is a little higher, this unit is not sold. Its name: <b>marginal willingness to pay</b>.']],
    html: how('find inverse demand', ['Write q = … and solve for p.', 'With a kink, solve <b>each piece</b>. Give the range in <b>quantities</b>.'], [[4, 'a'], [5, 'a'], [2, 'c']]) + more('One unit or none: the reservation price', `<p>Some goods are bought once or not at all. The <b>reservation price</b> r makes the buyer indifferent:</p>${eq('Same utility', 'u(1, m − r) = u(0, m)')}<p>The buyer takes the unit if the price is below r. Then market demand is a <b>staircase</b>, one step per buyer. See Problem 6.</p>`) }),

  theory({ kicker: 'Elasticities', title: 'Percent over percent',
    scene: line([D20(), P(10, 10, GREY, '10', '10', 0), L([0, 10], [0, 11], gain, '', { f: 1, r: 0.14, z: 0.3 }), P(9, 11, profit, '9', '11', 2), T(5, 13.2, 'price +10%', gain, 1), T(14.6, 12, 'quantity −10%', RED, 2)], { 3: 'ε = −10% ÷ 10% = −1' }),
    beats: [
      ['', '<b>The price rises by 1. Is it a lot?</b> For a coffee at 10: yes. For a laptop at 1,000: no. So we use <b>percents</b>.'],
      ['The push', '<b>The price rises</b> from 10 to 11.' + eq('Change ÷ old price', '1 ÷ 10 = +10%')],
      ['The reaction', '<b>The quantity falls</b> from 10 to 9.' + eq('Change ÷ old quantity', '−1 ÷ 10 = −10%')],
      ['Divide', '<b>Elasticity = reaction ÷ push</b>' + eq('Own-price elasticity', `ε = ${fr('%Δx', '%Δp')} = ${fr('−10%', '10%')} = −1`) + `<ul><li>${EL} (|ε| > 1): the reaction is <b>bigger</b> than the push</li><li>${IN} (|ε| < 1): the reaction is <b>smaller</b></li></ul>`]],
    html: how('elasticity at one point', [`Take the derivative ${fr('dx', 'dp')}.`, `Multiply by ${fr('p', 'x')}: &nbsp;<b>ε = ${fr('p', 'x')} · ${fr('dx', 'dp')}</b>`, `|ε| > 1: ${EL}. |ε| < 1: ${IN}. ε = −1: unit elastic.`], [[2, 'a'], [3, 'a'], [2, 'd']]) + more('Units, signs and other elasticities', '<ul><li>Gallons instead of quarts make the slope <b>4 times smaller</b>. The elasticity stays the same.</li><li>Demand slopes down, so ε is negative. Compare <b>absolute values</b>: −3 is more elastic than −2.</li><li>Many close <b>substitutes</b> → elastic. Red and blue pencils: raise the price of red only, and nobody buys red.</li><li><b>Cross-price</b> elasticity: positive for substitutes, negative for complements.</li></ul>') }),

  theory({ kicker: 'Arc and point elasticity', title: 'Arc elasticity',
    scene: plot({ title: 'Price 4 → 6, quantity 12 → 8', sub: 'the curve between them is illustrative', x: [21, 5], y: [11, 2], it: [Q((p) => 48 / p, 10, 2.45, cs, 'D', { tx: 0.2, ty: 0.6 }), P(12, 4, GREY, '12', '4', 0), P(8, 6, profit, '8', '6', 0), L([0, 4], [0, 6], gain, '', { f: 1, r: 0.14, z: 0.3 }), L([12, 0], [8, 0], RED, '', { f: 2, r: 0.14, z: 0.3 }), T(13.5, 8.6, 'middle: x = 10, p = 5', mr, 1)], top: { 1: 'Price: 2 ÷ 5 = 40%', 2: 'Quantity: −4 ÷ 10 = −40%', 3: 'ε = −1' } }),
    beats: [
      ['', '<b>Percent of what?</b> The same step gives two answers:' + eq('From 4 up to 6', '2 ÷ 4 = +50%') + eq('From 6 down to 4', '−2 ÷ 6 = −33%') + 'So we take the <b>middle</b>: it is the same in both directions.'],
      ['Price', '<b>Divide by the middle price.</b>' + eq('Middle', '(4 + 6) ÷ 2 = 5') + eq('Change', '6 − 4 = 2') + eq('Percent', '2 ÷ 5 = 40%')],
      ['Quantity', '<b>Divide by the middle quantity.</b>' + eq('Middle', '(12 + 8) ÷ 2 = 10') + eq('Change', '8 − 12 = −4') + eq('Percent', '−4 ÷ 10 = −40%')],
      ['Divide', '<b>Reaction ÷ push, as before.</b>' + eq('Arc elasticity', '−40% ÷ 40% = −1', 'the same if the price falls from 6 to 4')]],
    html: how('the midpoint formula', ['Quantity: change ÷ average quantity.', 'Price: change ÷ average price.', 'Divide the first by the second.'], [[3, 'c'], [5, 'c']]) + more('From arc to point', `<p>Make the interval smaller and smaller. The two ends meet, and the arc elasticity becomes the <b>point elasticity</b>:</p>${eq('At one price', `ε = ${fr('p', 'x')} · ${fr('dx', 'dp')}`)}<p>It is also the slope on log–log axes: ε = d ln x ÷ d ln p.</p>`) }),

  theory({ kicker: 'Point elasticity', title: 'Elasticity on a straight line',
    scene: seq([0, plot({ title: 'Demand: x = 20 − p', sub: 'one bar = one buyer and the maximum price', x: [22, 5], y: [22, 5], xl: 'Buyer', yl: 'Maximum price', it: [people(), L([0, 20], [20, 0], profit, 'D', { r: 0.07, z: 0.7, tx: 0.3, ty: 0.9 })], top: { 0: 'Price +1: always 1 buyer less' } })],
      [1, pair(what(15, 5, 20, '6.7', '3', gain), what(5, 15, '6.7', 20, '1/3', RED))],
      [6, line([D20(), L([0, 20], [10, 10], gain, '', { f: 6, r: 0.11 }), L([10, 10], [20, 0], RED, '', { f: 6, r: 0.11 }), P(5, 15, gain, '5', '15', 6), P(10, 10, profit, '10', '10', 6), P(15, 5, RED, '15', '5', 6), T(8.2, 16.6, 'elastic', gain, 6), T(18.2, 6.6, 'inelastic', RED, 6)], { 6: 'Same slope, different elasticity' })]),
    beats: [
      ['', '<b>The buyers stand in a row.</b> The first pays at most 19, the next 18, and so on. Neighbors are always 1 apart.' + eq('Slope', 'price +1, buyers −1', 'the same everywhere, because the line is straight')],
      ['Try two prices', '<b>One seller, two possible prices.</b> Green = room left (maximum − price).' + eq('At 15: 5 buyers', 'room 4, 3, 2, 1, 0', '<b>everyone</b> is close to the limit') + eq('At 5: 15 buyers', 'room 14, 13, … 0', '<b>most</b> are far from the limit')],
      ['Raise the price by 1', '<b>In both cases 1 buyer leaves:</b> the one with no room.' + eq('15 → 16', '5 → 4 buyers') + eq('5 → 6', '15 → 14 buyers')],
      ['The reaction', '<b>1 buyer left. Out of how many?</b>' + eq('At 15', '1 ÷ 5 = 20%', 'a <b>big</b> reaction') + eq('At 5', '1 ÷ 15 = 6.7%', 'a <b>small</b> reaction')],
      ['The push', '<b>Price +1. On top of how much?</b>' + eq('At 15', '1 ÷ 15 = 6.7%', 'a <b>small</b> push') + eq('At 5', '1 ÷ 5 = 20%', 'a <b>big</b> push')],
      ['Divide', '<b>Reaction ÷ push</b>' + eq('At 15', '−20% ÷ 6.7% = −3', `small push, big reaction: ${EL}`) + eq('At 5', '−6.7% ÷ 20% = −1/3', `big push, small reaction: ${IN}`)],
      ['Now the formula', '<b>The same with letters.</b> The slope dx/dp is −1.' + eq('Elasticity', `ε = ${fr('p', 'x')} · (−1) = ${nfr('p', '20 − p')}`, 'at 15: −15 ÷ 5 = −3. At 5: −5 ÷ 15 = −1/3') + eq('In the middle, p = 10', '−10 ÷ 10 = −1', 'unit elastic: half of the highest price, 20')]],
    html: how('find where ε = −1', ['Find a: the price where demand is <b>zero</b>.', 'Take half: <b>p = a/2</b>.', 'With a kink, check that this price lies on <b>the piece you used</b>.'], [[1, 'a'], [1, 'b'], [1, 'e'], [3, 'd']]),
    tr: { title: 'Try it: move along the line', name: 'Price', min: 1, max: 19, step: 1, value: 14, draw(z, p) { z.c.point('try', p == null ? 0 : 20 - p, p ?? 0, { color: cs, o: p == null ? 0 : 1, xt: fmt(20 - (p ?? 0)), yt: fmt(p ?? 0), z: 0.6 }); }, info: (p) => [fmt(p), eq('Elasticity', `−${p} ÷ ${20 - p} = ${fmt(-p / (20 - p), 2)}`, p > 10 ? EL : p < 10 ? IN : 'unit elastic')] } }),

  theory({ kicker: 'Constant elasticity', title: 'The same elasticity everywhere',
    scene: plot({ title: 'Demand: q = 4 ÷ p', sub: 'revenue is always 4', x: [6.2, 1], y: [5.4, 1], it: [Q((p) => 4 / p, 5.1, 0.72, cs, 'D', { tx: 0.1, ty: 0.7 }), P(1, 4, profit, '1', '4', 1), A(rect(0, 1, 0, 4), profit, '1 × 4 = 4', 1, { alpha: 0.4 }), P(4, 1, gain, '4', '1', 2), A(rect(0, 4, 0, 1), gain, '4 × 1 = 4', 2, { alpha: 0.4, at: [2.5, 0.5], depth: 0.8 })], top: { 1: 'Revenue: 4', 2: 'Revenue: still 4', 3: 'ε = −1 at every price' } }),
    beats: [
      ['', '<b>On a straight line the slope stays and the elasticity changes.</b> On this curve it is the opposite: the slope changes and the elasticity stays.'],
      ['High price', '<b>p = 4.</b> Put it into q = 4 ÷ p.' + eq('Quantity', '4 ÷ 4 = 1') + eq('Revenue = price × quantity', '4 × 1 = 4')],
      ['Low price', '<b>p = 1.</b>' + eq('Quantity', '4 ÷ 1 = 4') + eq('Revenue', '1 × 4 = 4', 'another shape, the same area')],
      ['What does it mean?', '<b>Price ÷ 4, quantity × 4.</b> The reaction is always as strong as the push, so <b>ε = −1</b> everywhere.' + eq('Any power function', 'q = k·p<sup>a</sup> → ε = a', 'the power is the elasticity')]],
    html: how('power functions', ['Look for q = k·p<sup>a</sup>.', 'Read the <b>exponent</b>: that is ε. Example: q = kp<sup>−2</sup> has ε = −2 everywhere.', 'If there is anything else, like (p&nbsp;+&nbsp;1)<sup>−2</sup>, this shortcut does <b>not</b> work.'], [[2, 'e'], [7, 'a'], [8, 'a']]) + more('Why is it the exponent?', eq('Derivative', `${fr('dq', 'dp')} = a·k·p<sup>a−1</sup>`) + eq('Times p/q', `${fr('p', 'k·p<sup>a</sup>')} · a·k·p<sup>a−1</sup> = a`)) }),

  theory({ kicker: 'Revenue and elasticity', title: 'Raise the price or not?',
    scene: seq([0, line([D20(), P(15, 5, GREY, '15', '5', 0), P(14, 6, profit, '14', '6', 1), A(rect(0, 14, 0, 5), cs, 'kept', 1, { alpha: 0.2 }), A(rect(0, 14, 5, 6), gain, '+14', 1, { alpha: 0.6 }), A(rect(14, 15, 0, 5), loss, '−5', 1, { alpha: 0.6 })], { 1: 'Revenue: +14 − 5 = +9' })],
      [2, line([D20(), P(5, 15, GREY, '5', '15', 0), P(4, 16, profit, '4', '16', 2), A(rect(0, 4, 0, 15), cs, 'kept', 2, { alpha: 0.2 }), A(rect(0, 4, 15, 16), gain, '+4', 2, { alpha: 0.6 }), A(rect(4, 5, 0, 15), loss, '−15', 2, { alpha: 0.6 })], { 2: 'Revenue: +4 − 15 = −11' })],
      [3, plot({ title: 'Revenue: R = p(20 − p)', sub: 'x = 20 − p', x: [22, 5], y: [112, 25], xl: 'Price', yl: 'Revenue', it: [U((p) => p * (20 - p), 0, 10, RED, '', { r: 0.1 }), U((p) => p * (20 - p), 10, 20, gain, '', { r: 0.1 }), P(10, 100, profit, '10', '100', 3), T(3.6, 88, 'inelastic', RED, 3), T(17.4, 88, 'elastic', gain, 3)], top: { 3: 'Maximum where ε = −1' } })]),
    beats: [
      ['', '<b>Revenue = price × quantity.</b> When the price rises, two things happen: the buyers who stay pay <b>more</b>, and some buyers <b>leave</b>. Which one is bigger?'],
      ['Raise a low price', '<b>From 5 to 6.</b> Buyers: 15 → 14.' + eq('14 stay and pay 1 more', '14 × 1 = +14') + eq('1 leaves and does not pay 5', '1 × 5 = −5') + eq('Together', '+14 − 5 = +9', `${IN}: raising the price <b>helps</b>`)],
      ['Raise a high price', '<b>From 15 to 16.</b> Buyers: 5 → 4.' + eq('4 stay and pay 1 more', '4 × 1 = +4') + eq('1 leaves and does not pay 15', '1 × 15 = −15') + eq('Together', '+4 − 15 = −11', `${EL}: raising the price <b>hurts</b>`)],
      ['Every price', '<b>Revenue is a hill.</b> Go up while demand is inelastic, stop when it becomes elastic.' + eq('The top', 'ε = −1', 'here p = 10: 10 × 10 = 100') + eq('As a formula', `${fr('dR', 'dp')} = x · [1 − |ε|]`)]],
    html: how('find the best price', ['Write R(p) = p · x(p).', `Set ${fr('dR', 'dp')} = 0. This is the same as <b>ε = −1</b>.`, 'Check the second derivative. With kinks, compare <b>every piece</b>.'], [[1, 'f'], [2, 'b'], [5, 'd'], [7, 'b']]) + more('A strike that doubled profits', '<p>In 1979 a strike cut California’s lettuce production almost in half. Demand was very inelastic, so the price nearly quadrupled and the growers’ <b>profits almost doubled</b>.</p><p>Why did they still settle? Over several seasons lettuce could be grown <b>elsewhere</b>, and the high prices would not last.</p>') }),

  theory({ kicker: 'Marginal revenue', title: 'Marginal revenue',
    scene: seq([0, line([D20(), P(5, 15, GREY, '5', '15', 0), P(6, 14, profit, '6', '14', 1), A(rect(0, 5, 0, 14), cs, 'kept', 1, { alpha: 0.2 }), A(rect(5, 6, 0, 14), gain, '+14', 1, { alpha: 0.6 }), A(rect(0, 5, 14, 15), loss, '−5', 1, { alpha: 0.6 })], { 1: 'One more unit: +14 − 5 = +9' })],
      [2, pair({ title: 'p = 20 − q', sub: 'MR = 20 − 2q', x: [22, 5], y: [22, 5], it: [L([0, 20], [20, 0], cs, 'D', { tx: 0.1, ty: 0.9 }), L([0, 20], [10, 0], mr, 'MR', { f: 2, tx: -0.9, ty: 0.6 }), P(10, 10, profit, '10', '10', 3)] }, { title: 'R = 20q − q²', x: [22, 5], y: [112, 25], yl: 'Revenue', it: [U((q) => q * (20 - q), 0, 20, profit, '', { r: 0.09 }), P(10, 100, profit, '10', '100', 3)] })]),
    beats: [
      ['', '<b>Now count the other way: sell one more unit.</b> To sell 6 units and not 5, the price must fall from 15 to 14, <b>for everybody</b>.'],
      ['What does it bring?', '<b>Marginal revenue (MR)</b> is the extra money from one more unit.' + eq('The new buyer pays', '+14') + eq('The 5 old buyers pay 1 less', '5 × 1 = −5') + eq('Marginal revenue', '14 − 5 = 9', 'less than the price, 14')],
      ['The formula', '<b>For a straight line, do three steps.</b>' + eq('1. Inverse demand', 'p = 20 − q') + eq('2. Multiply by q', 'R = 20q − q²') + eq('3. Derivative', 'MR = 20 − 2q', 'same start, <b>twice the slope</b>')],
      ['Where to stop?', '<b>Sell more while MR is above 0.</b>' + eq('MR = 0', '20 − 2q = 0, so q = 10') + eq('Price', '20 − 10 = 10') + eq('Revenue, the maximum', '10 × 10 = 100')],
      ['Link to elasticity', eq('For any demand', `MR = p · [1 − ${fr('1', '|ε|')}]`) + `<ul><li>${EL}: MR > 0. A small price cut brings many buyers: <b>sell more</b>.</li><li>${IN}: MR < 0. A big price cut brings few buyers: <b>sell less</b>.</li></ul>`]],
    html: how('maximize revenue', ['Find inverse demand p(q).', 'R = p(q)·q. Take the derivative.', 'Set <b>MR = 0</b>. Too few seats? Sell <b>all of them</b>.'], [[4, 'c'], [4, 'f'], [2, 'c']]) + more('Constant elasticity, and setting a price', '<ul><li>If ε is constant, MR is a fixed share of the price: with |ε| = 2, <b>MR = p/2</b>. With |ε| = 1, MR = 0 everywhere.</li><li><b>Never choose a price where demand is inelastic.</b> A higher price would raise revenue, and selling less cannot raise costs. So profit would rise.</li></ul>') }),

  theory({ kicker: 'Income elasticity', title: 'When income grows',
    scene: seq([0, plot({ title: 'Quantity and income', sub: 'illustrative curves through the same point', x: [2.2, [1, 2]], y: [4.4, [1, 2, 3, 4]], xl: 'Income', yl: 'Quantity', it: [L([0, 0], [2, 2], GREY, 'η = 1', { tx: 0.35, ty: 0.3 }), U((m) => m * m, 0, 2, gain, 'luxury, η = 2', { f: 1, tx: -2.4, ty: 0.1 }), U((m) => Math.sqrt(m), 0, 2, cs, 'necessity, η = 1/2', { f: 2, tx: -0.7, ty: -0.65 }), P(1, 1, profit, '1', '1', 0)] })],
      [3, plot({ title: 'Share of income × elasticity', sub: 'illustrative numbers', x: [1.08, [0.25, 0.5, 0.75, 1]], y: [1.6, [0.4, 0.8, 1.2]], xl: 'Share of income', yl: 'Income elasticity', xf: (v) => v * 100 + '%', it: [A(rect(0, 0.25, 0, 0.4), cs, '0.1', 3), A(rect(0.25, 1, 0, 1.2), gain, '0.9', 3), L([0, 1], [1, 1], profit, 'average 1', { f: 3, dashed: true, r: 0.05, z: 0.7, tx: -1.3, ty: 1.75 })], top: { 3: '0.1 + 0.9 = 1' } })]),
    beats: [
      ['', '<b>The price stays. Now income changes.</b> The idea is the same: reaction ÷ push.' + eq('Income elasticity', `η = ${fr('%Δx', '%Δm')} = ${fr('m', 'x')} · ${fr('dx', 'dm')}`)],
      ['Luxury', '<b>You get richer and buy much more of it,</b> like travel.' + eq('Income +10%, demand +20%', '20 ÷ 10 = 2', 'η > 1: <b>luxury</b>')],
      ['Necessity', '<b>You get richer and buy only a little more,</b> like bread.' + eq('Income +10%, demand +5%', '5 ÷ 10 = 0.5', 'η between 0 and 1: <b>necessity</b>') + 'If you buy <b>less</b> of it, η < 0: the good is <b>inferior</b>.'],
      ['They average to 1', '<b>Every extra dollar must be spent on something.</b> If one good grows slowly, another must grow fast.' + eq('Good 1: share 25%, η = 0.4', '0.25 × 0.4 = 0.1') + eq('Good 2: share 75%, η = 1.2', '0.75 × 1.2 = 0.9') + eq('Together', '0.1 + 0.9 = 1')]],
    html: how('income elasticity', [`Take ${fr('dx', 'dm')} and multiply by ${fr('m', 'x')}.`, 'η > 0 normal, η < 0 inferior. η > 1 luxury, η < 1 necessity.', 'Two goods: use <b>s₁η₁ + s₂η₂ = 1</b> to find the missing one.'], [[3, 'b'], [3, 'e']]) + more('Why is the average 1?', eq('Budget at two incomes', 'p₁Δx₁ + p₂Δx₂ = Δm') + eq('Divide by m, use shares s = px/m', `s₁${fr('Δx₁', 'x₁')} + s₂${fr('Δx₂', 'x₂')} = ${fr('Δm', 'm')}`) + eq('Divide by Δm/m', 's₁η₁ + s₂η₂ = 1')) }),

  theory({ kicker: 'Application', title: 'The Laffer curve',
    scene: seq([0, plot({ title: 'Labor market: S(w) = w, w̄ = 1', sub: 'tax rate 40% (illustrative)', x: [1.3, [0.5, 1]], y: [1.35, [0.5, 1]], xl: 'Labor', yl: 'Wage', it: [L([0, 1], [1.2, 1], cs, 'labor demand', { tx: -9.6, ty: 0.45 }), L([0, 0], [1.2, 1.2], PENCIL, 'supply', { tx: 0.1, ty: 0.45 }), P(1, 1, GREY, '1', 'w̄', 0), P(0.6, 0.6, profit, '0.6', '0.6', 1), A(rect(0, 0.6, 0.6, 1), profit, 'tax 0.24', 1)], top: { 1: 'Tax revenue: 0.4 × 0.6 = 0.24' } })],
      [2, plot({ title: 'Tax revenue: T = t(1 − t)', sub: 'S(w) = w, w̄ = 1', x: [1.08, [0.25, 0.5, 0.75, 1]], y: [0.36, [0.1, 0.2, 0.3]], xl: 'Tax rate', yl: 'Tax revenue', xf: (v) => v * 100 + '%', it: [U((t) => t * (1 - t), 0, 0.5, gain, '', { r: 0.1 }), U((t) => t * (1 - t), 0.5, 1, RED, '', { r: 0.1 }), P(0.4, 0.24, cs, '40%', '0.24', 2, { u: 2 }), P(0.5, 0.25, profit, 't* = 50%', '0.25', 3), T(0.86, 0.23, 'Laffer effect', RED, 3)], top: { 3: 'Above t*, a higher rate brings less' } })]),
    beats: [
      ['', '<b>Can a lower tax bring more money?</b> Firms pay the wage w̄ = 1. Workers work more when they keep more.' + eq('No tax', 'keep 1, work 1')],
      ['Add a tax of 40%', '<b>Workers keep less, so they work less.</b>' + eq('They keep', '1 − 0.4 = 0.6') + eq('So they work', '0.6') + eq('Tax revenue = rate × labor', '0.4 × 0.6 = 0.24')],
      ['Every tax rate', '<b>Try the ends.</b>' + eq('Rate 0%', '0 × 1 = 0', 'nothing is taken') + eq('Rate 100%', '1 × 0 = 0', 'nobody works') + 'In between revenue <b>rises, then falls</b>.'],
      ['Where is the top?', '<b>Compare the rates.</b>' + eq('40%, 50%, 60%', '0.24, 0.25, 0.24', 'the top is at 50%') + eq('Past the top (Laffer effect)', `elasticity of labor supply > ${fr('1 − t', 't')}`, 'workers react strongly, so a <b>lower</b> tax brings more')]],
    html: how('find the best tax rate', ['Write T(t) and take the derivative.', 'Set it to zero: that is the best rate t*.', `Compare the elasticity with ${fr('1 − t', 't')}. At t = 50% this is <b>1</b>.`], [[8, 'a'], [8, 'b'], [8, 'c']]) + more('Does it happen in reality?', '<p>Estimated labor-supply elasticities are at most about <b>0.2</b>. So the Laffer effect is unlikely at US tax rates. There is some evidence of it in Sweden, where rates were much higher (Stuart, 1981).</p>') }),
];

// Seven short theory slides, from Lecture 7 (Varian, Chapter 8). The main example is the lecture's: U = xy, m = 100, pₓ 1 → 2. Other graphs say "illustrative".
import { A, HK, IE, L, P, PENCIL, Q, RED, SE, T, TOT, ax, bars, bl, corner, eq, fr, how, ic, more, nfr, old3d, plot, seq, theory, U } from '../../shared/ps.js?v=1';

// what each slide is about (for the "?" menu) and which slides help with each part
export const S = { 1: ['Find the best bundle', 'four kinds of preferences'], 2: ['A price change does two things', 'relative price and purchasing power'], 3: ['Pivot, then shift', 'substitution and income effect'], 4: ['Normal, inferior, Giffen', 'the signs of the two effects'],
  5: ['The Slutsky equation', 'the same with slopes'], 6: ['Special cases', 'complements, substitutes, quasilinear'], 7: ['Slutsky or Hicks?', 'old bundle or old utility'] };
export const M = { '1a': [3], '1b': [4], '1c': [5, 3], '2a': [1], '2b': [3], '2c': [3], '2d': [2], '2e': [7], '2f': [1, 3], '3a': [1], '3b': [3, 6], '3c': [7], '3d': [7, 6], '3e': [7],
  '4a': [7], '4b': [7, 6], '4c': [7, 1], '5a': [1], '5b': [3], '5c': [7], '5d': [7], '5e': [5], '6a': [6, 3], '6b': [6, 3], '6c': [6], '7a': [1], '7b': [4], '7c': [3], '7d': [3, 4] };

const xy = (it, top, title = 'U = xy, income 100', sub = '') => plot({ title, sub, xl: 'x', yl: 'y', x: [108, 25], y: [160, 25], it, top });
const OLD = (e) => bl(1, 1, 100, PENCIL, 'old', { r: 0.06, ...e }), NEW = (f, e) => bl(2, 1, 100, RED, 'new', { f, r: 0.06, ...e }), PIV = (f, e) => bl(2, 1, 150, SE, 'pivot', { f, r: 0.06, dashed: true, ...e });
const I0 = (e) => ic(1, 1, 2500, 17, 104, PENCIL, '', { r: 0.035, ...e });

export const THEORY = [
  theory({ kicker: 'The tool for every problem', title: 'Find the best bundle',
    scene: seq([0, plot({ title: 'Cobb-Douglas: U = xy', sub: 'income 100, prices 1 and 1', xl: 'x', yl: 'y', x: [108, 25], y: [108, 25], it: [bl(1, 1, 100, PENCIL), ic(1, 1, 2500, 24, 104, TOT, 'U = 2,500', { ty: 0.9, tx: -0.6 }), P(50, 50, TOT, '50', '50')] })],
      [1, plot({ title: 'Complements: min{x, y}', sub: 'illustrative: 2x + y = 12', xl: 'x', yl: 'y', x: [10, 2], y: [13, 2], it: [bl(2, 1, 12, PENCIL), ...corner(4, 9, 12, TOT), P(4, 4, TOT, '4', '4')] })],
      [2, plot({ title: 'Substitutes: x + y', sub: 'illustrative: 2x + 3y = 12', xl: 'x', yl: 'y', x: [7, 1], y: [7, 1], it: [bl(2, 3, 12, PENCIL), L([0, 6], [6, 0], TOT, '', { r: 0.05 }), P(6, 0, TOT, '6', '')] })],
      [3, plot({ title: 'Quasilinear: 4 ln x + y', sub: 'illustrative: x + y = 20', xl: 'x', yl: 'y', x: [21, 5], y: [24, 5], it: [bl(1, 1, 20, PENCIL), U((x) => 4 * Math.log(4) + 16 - 4 * Math.log(x), 0.9, 20, TOT, ''), P(4, 16, TOT, '4', '16')] })]),
    beats: [
      ['', '<b>Cobb-Douglas: each good gets a fixed share of the money.</b> In U = xy the powers are equal, so half and half.' + eq('Spend 50 on x', `x = ${fr('½ m', 'pₓ')} = 50 ÷ 1 = 50`, 'With x<sup>1/3</sup>y<sup>2/3</sup> the shares are 1/3 and 2/3.')],
      ['Complements', '<b>Always used together, one for one.</b> The best point is the corner, x = y.' + eq('Put x = y into the budget', '2x + x = 12, so x = 4')],
      ['Substitutes', '<b>One is as good as the other.</b> Buy only the cheaper one.' + eq('x costs 2, y costs 3', 'only x: 12 ÷ 2 = 6')],
      ['Quasilinear', '<b>y enters alone, as plain “+ y”.</b> Then x depends only on prices, not on income.' + eq('MRS = price ratio', `${fr('4', 'x')} = 1, so x = 4`, 'more income: still 4, all the rest goes to y')]],
    html: how('find a bundle', ['Look at U: which of the four kinds is it?', 'Use its rule: <b>share</b>, <b>corner</b>, <b>cheaper one</b>, or <b>MRS = price ratio</b>.', 'Put it into the budget.'], [[2, 'a'], [3, 'a'], [5, 'a'], [2, 'f']]) + old3d }),

  theory({ kicker: 'Start here', title: 'A price change does two things',
    scene: xy([OLD(), I0(), P(50, 50, PENCIL, '50', '50'), NEW(1), ic(1, 1, 1250, 9, 104, RED, '', { f: 2, r: 0.035 }), P(25, 50, RED, '25', '', 2)], { 1: 'pₓ: 1 → 2', 2: 'x falls from 50 to 25', 3: 'Two reasons, mixed together' }),
    beats: [
      ['', '<b>You have 100. x and y cost 1 each.</b> Half goes to each good.' + eq('Best bundle', 'x = 50, y = 50')],
      ['x becomes dearer', '<b>The price of x goes from 1 to 2.</b> The line turns inwards.' + eq('All money on x', '100 ÷ 2 = 50 units', 'before: 100 units')],
      ['The new choice', '<b>Half of the money is still 50.</b>' + eq('New x', '50 ÷ 2 = 25') + eq('Total change', '25 − 50 = −25')],
      ['Why less x?', '<b>For two different reasons:</b><ul><li><b class="se">Substitution:</b> x is now dearer <b>compared with y</b>.</li><li><b class="ie">Income:</b> the same 100 buys less, so you are <b>poorer</b>.</li></ul>Next slide: how to separate them.']],
    html: how('start', ['Find the old bundle.', 'Find the new bundle with the <b>same income</b>.', 'Subtract: this is the <b>total</b> change.'], [[1, 'a'], [2, 'a'], [5, 'a']]) }),

  theory({ kicker: 'The Slutsky decomposition', title: 'Pivot, then shift',
    scene: xy([OLD(), P(50, 50, PENCIL, '50', '50'), PIV(1), P(37.5, 75, SE, '37.5', '75', 2), ax(50, 37.5, 14, SE, '−12.5', 3, { lx: 2.1, ly: 0 }), NEW(4, { text: '' }), T(7, 62, 'new', RED, 4), P(25, 50, RED, '25', '', 4), ax(37.5, 25, 14, IE, '−12.5', 4, { lx: -2.1, ly: 0 })], { 1: 'Compensated income: 150', 3: 'Substitution: −12.5', 4: 'Income: −12.5', 5: '−12.5 − 12.5 = −25' }),
    beats: [
      ['', '<b>Trick: first remove the “poorer” part.</b> Give the person exactly enough money to still buy the old bundle (50, 50).'],
      ['How much money?', '<b>Price the old bundle at the new prices.</b>' + eq('m′', '2 × 50 + 1 × 50 = 150', 'The line pivots around the old bundle.')],
      ['What would they choose?', '<b>With 150 they can buy the old bundle, but they do not.</b> x is dear now.' + eq('Half of 150 on x', '75 ÷ 2 = 37.5')],
      ['Substitution effect', '<b class="se">Old → pivot.</b> Only the relative price changed.' + eq('Substitution', '37.5 − 50 = −12.5')],
      ['Income effect', '<b class="ie">Pivot → new.</b> Take the extra 50 back: a parallel shift.' + eq('Income', '25 − 37.5 = −12.5')],
      ['Check', '<b>The two parts must add up.</b>' + eq('Total', '−12.5 + (−12.5) = −25', 'the same as 25 − 50 ✓')]],
    html: how('split the change', ['Old demand <b>x*</b>.', 'Compensated income <b>m′</b> = new prices × old bundle.', 'Demand at new prices with m′: <b>x<sub>s</sub></b>.', 'Substitution = x<sub>s</sub> − x*. Income = new x − x<sub>s</sub>.'], [[1, 'a'], [2, 'b'], [2, 'c'], [5, 'b']]),
    tr: { title: 'Try it: another new price', name: 'New price of x', min: 0.5, max: 4, step: 0.25, value: 2, draw() {}, info: (p) => { const s = (50 * p + 50) / (2 * p), n = 50 / p, f = (v) => (v < 0 ? '−' : '+') + Math.abs(Math.round(v * 100) / 100); return ['$' + p, eq('Compensated income', `${p} × 50 + 50 = ${50 * p + 50}`) + eq('Substitution', f(s - 50)) + eq('Income', f(n - s)) + eq('Total', f(n - 50))]; } } }),

  theory({ kicker: 'Reading the two effects', title: 'Normal, inferior, Giffen',
    scene: bars({ title: 'The price of x falls', sub: 'illustrative numbers, start = 10', xl: 'Quantity of x', x: [22, 5], rows: [['normal', 18, SE, 1, '18'], ['inferior', 12, TOT, 2, '12'], ['Giffen', 7, RED, 3, '7']], arr: [[0, 10, 14, SE, '+4', 1, -0.14], [0, 14, 18, IE, '+4', 1, 0.14], [1, 10, 14, SE, '+4', 2, -0.14], [1, 14, 12, IE, '−2', 2, 0.14], [2, 10, 14, SE, '+4', 3, -0.14], [2, 14, 7, IE, '−7', 3, 0.14]], it: [L([10, 0], [10, 3.6], PENCIL, 'start', { dashed: true, r: 0.04, ty: 0.3 })], top: { 1: 'Normal: +4 and +4', 2: 'Inferior: +4 and −2', 3: 'Giffen: +4 and −7' } }),
    beats: [
      ['', '<b>The price of x falls. Does the person buy more?</b><ul><li><b class="se">Substitution</b> always says: more.</li><li><b class="ie">Income:</b> you are richer. It depends on the good.</li></ul>'],
      ['Normal good', '<b>Richer → buys more.</b> Both effects point the same way.' + eq('', '+4 + 4 = +8')],
      ['Inferior good', '<b>Richer → buys less</b> (moves to something better). The effects fight, but substitution wins.' + eq('', '+4 − 2 = +2')],
      ['Giffen good', '<b>Very inferior:</b> the income effect is bigger than substitution.' + eq('', '+4 − 7 = −3', 'The price falls and the person buys <b>less</b>.')]],
    html: how('name the good', ['Income up, demand up: <b>normal</b>. In a formula: ∂x/∂m > 0.', 'Income up, demand down: <b>inferior</b>.', 'Price and quantity move the <b>same</b> way: <b>Giffen</b> (so also inferior).'], [[1, 'b'], [7, 'b']]) }),

  theory({ kicker: 'The same idea with slopes', title: 'The Slutsky equation',
    scene: plot({ title: 'Demand for x around pₓ = 1', sub: 'U = xy, income 100', xl: 'x', x: [108, 25], y: [2.4, [1, 2]], it: [Q((p) => 50 / p, 2.3, 0.5, TOT, 'real demand', { tx: -0.6, ty: 0.7, f: 1 }), Q((p) => 25 + 25 / p, 2.3, 0.36, SE, 'compensated', { tx: -1.2, ty: -0.45, f: 2 }), P(50, 1, PENCIL, '50', '1')], top: { 1: 'Total: −50', 2: 'Substitution: −25', 3: 'Income: −25', 4: '−50 = −25 − 25 ✓' } }),
    beats: [
      ['', '<b>How fast does x change when its price starts to rise?</b> The same two parts, but as slopes:' + eq('', `${fr('∂x', '∂p')} = ${fr('∂xˢ', '∂p')} − ${fr('∂x', '∂m')} · x`)],
      ['Total', `<b>Demand is x = m ÷ 2p.</b> Take the derivative at p = 1.` + eq('∂x/∂p', `${nfr('m', '2p²')} = −100 ÷ 2 = −50`)],
      ['Substitution', '<b>Now the income moves with the price</b>, so that (50, 50) stays affordable.' + eq('xˢ', `${fr('50p + 50', '2p')} = 25 + ${fr('25', 'p')}`) + eq('Derivative at p = 1', '−25')],
      ['Income', '<b>Price +1 costs you x dollars more. How much x does a dollar bring?</b>' + eq('−∂x/∂m · x', `−${fr('1', '2')} × 50 = −25`)],
      ['Why the minus?', '<b>A higher price makes you poorer</b>, not richer. The more x you buy, the more it hurts: that is why we multiply by x.' + eq('Check', '−25 − 25 = −50 ✓')]],
    html: how('use it', ['Find <b>∂x/∂m</b> from the demand formula.', 'Income effect = −∂x/∂m × (extra cost of the old bundle).', 'Substitution = total − income.'], [[1, 'c'], [5, 'e']]) }),

  theory({ kicker: 'Special preferences', title: 'Special cases',
    scene: seq([0, plot({ title: 'Complements: min{x, y}', sub: 'illustrative: pₓ 2 → 1, income 12', xl: 'x', yl: 'y', x: [13, 2], y: [14, 2], it: [bl(2, 1, 12, PENCIL, 'old'), bl(1, 1, 12, RED, 'new', {  }), bl(1, 1, 8, SE, '', { dashed: true, f: 1 }), ...corner(4, 12, 13, PENCIL), P(4, 4, SE, '4', '4'), P(6, 6, RED, '6', '6', 1), ax(4, 6, 1.4, IE, 'income', 1)], top: { 1: 'Substitution = 0' } })],
      [2, plot({ title: 'Substitutes: x + y', sub: 'illustrative: pₓ 3 → 2, p<sub>y</sub> = 4, income 12', xl: 'x', yl: 'y', x: [7.5, 1], y: [5, 1], it: [bl(3, 4, 12, PENCIL, 'old', {  }), bl(2, 4, 12, RED, 'new'), bl(2, 4, 8, SE, '', { dashed: true }), P(4, 0, SE, '4', ''), P(6, 0, RED, '6', ''), ax(4, 6, 0.55, IE, 'income', 0)], top: { 2: 'Same corner: all income' } })],
      [3, plot({ title: 'Quasilinear: 4 ln x + y', sub: 'illustrative: pₓ 1 → 2, income 20', xl: 'x', yl: 'y', x: [21, 5], y: [26, 5], it: [bl(1, 1, 20, PENCIL, 'old'), bl(2, 1, 20, RED, 'new'), bl(2, 1, 24, SE, '', { dashed: true }), P(4, 16, PENCIL, '4', ''), P(2, 20, SE, '', '20'), P(2, 16, RED, '2', '16'), ax(4, 2, 5, SE, 'substitution', 0, { lx: 3.4, ly: 0 })], top: { 3: 'Income effect on x = 0' } })]),
    beats: [
      ['', '<b>Complements: x and y only work together.</b> x gets cheaper, but nobody can use x instead of y.' + eq('Old bundle', '(4, 4)')],
      ['The result', '<b>The pivoted line has the same corner (4, 4).</b>' + eq('Substitution', '4 − 4 = 0') + eq('Income', '6 − 4 = +2')],
      ['Substitutes', '<b>Only the cheaper good is bought.</b> Here x was cheaper and is still cheaper.' + eq('Substitution', '0', 'she stays at the same corner') + 'If the other good becomes the cheaper one, she <b>switches</b>: then it is all substitution.'],
      ['Quasilinear', '<b>x does not depend on income.</b> So taking income away changes only y.' + eq('Substitution', '2 − 4 = −2') + eq('Income', '0')]],
    html: how('see it fast', ['<b>min{ }</b>: substitution is always 0.', '<b>x + y</b>: same corner → income only; switch → substitution only.', '<b>v(x) + y</b>: the income effect on x is 0.'], [[3, 'b'], [6, 'a'], [6, 'b'], [6, 'c']]) }),

  theory({ kicker: 'Two ways to compensate', title: 'Slutsky or Hicks?',
    scene: xy([OLD(), I0({ r: 0.05 }), P(50, 50, PENCIL, '50', '50'), PIV(1, { u: 1 }), P(37.5, 75, SE, '37.5', '75', 1, { u: 1 }), bl(2, 1, 150, SE, '', { f: 2, dashed: true, r: 0.045 }), bl(2, 1, 141.42, HK, 'Hicks', { f: 2, r: 0.06,  }), P(35.36, 70.71, HK, '35.4', '70.7', 2)], { 1: 'Slutsky: old bundle, 150', 2: 'Hicks: old utility, 141.4', 3: '−12.5 or −14.6' }),
    beats: [
      ['', '<b>“Compensate” can mean two things.</b> x costs 2 now. How much money do we give?'],
      ['Slutsky', '<b class="se">Enough to buy the old bundle.</b>' + eq('Income', '2 × 50 + 50 = 150') + eq('x', '37.5')],
      ['Hicks', '<b class="hk">Enough to be as happy as before.</b> The line only touches the old curve.' + eq('U = (m/4)(m/2) = 2,500', 'm² = 20,000, m ≈ 141.4') + eq('x', '141.4 ÷ 4 ≈ 35.4')],
      ['Compare', '<b>Hicks gives less money:</b> with 150 you could do better than before.' + eq('Substitution, Slutsky', '37.5 − 50 = −12.5') + eq('Substitution, Hicks', '35.4 − 50 = −14.6')]],
    html: how('choose', ['“Afford the <b>old bundle</b>” or “keep the habits”: Slutsky.', '“As <b>well off</b>”, “lowest salary”: Hicks.', 'For Hicks: write U with income m, set it equal to the old U, solve for m.'], [[2, 'e'], [3, 'c'], [4, 'c'], [5, 'c']]) }),
];

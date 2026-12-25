// Eight short theory slides, from Lecture 8 (Varian, Chapter 9). The main examples are the lecture's: U = x₁x₂ with ω = (80, 20), and the milk farmer.
import { A, EN, HK, IE, L, P, PENCIL, RED, SE, T, TOT, U, ax, bars, bl, eq, fr, how, ic, more, old3d, plot, seq, theory } from '../../shared/ps.js?v=2';

// what each slide is about (for the "?" menu) and which slides help with each part
export const S = { 1: ['You own goods, not money', 'endowment, gross and net demand'], 2: ['The line turns around the endowment', 'goods or cash'], 3: ['Three effects', 'substitution, income, endowment income'], 4: ['The milk farmer', 'three effects with a demand formula'],
  5: ['Who wins when a price rises?', 'net buyers and net sellers'], 6: ['Selling your time', 'leisure, wage and full income'], 7: ['Can a higher wage mean less work?', 'backward-bending labor supply'], 8: ['Lines with a corner', 'overtime, taxes and welfare'] };
export const M = { '1a': [1], '1b': [1], '1c': [2], '1d': [2], '1e': [3], '1f': [5], '2a': [1], '2b': [1], '2c': [1], '2d': [2], '2e': [2], '2f': [2], '2g': [3], '2h': [5],
  '3a': [6], '3b': [8, 6], '3c': [8, 6], '3d': [6], '3e': [8], '4a': [6], '4b': [6], '4c': [6], '4d': [7], '4e': [7], '5a': [7, 6], '5b': [6], '5c': [7], '5d': [6, 7], '6a': [1, 4], '6b': [4, 3], '6c': [2, 4], '6d': [4], '7a': [6], '7b': [8], '7c': [8], '7d': [8], '8a': [7], '8b': [7], '8c': [7] };

const xy = (it, top, o = {}) => plot({ title: 'U = x₁x₂, endowment (80, 20)', xl: 'Good 1', yl: 'Good 2', x: [112, 20], y: [190, 20], it, top, ...o });
const E0 = (f = 0, e) => P(80, 20, EN, '80', '20', f, e), lab = { lx: 1.9, ly: 0 };

export const THEORY = [
  theory({ kicker: 'Start here', title: 'You own goods, not money',
    scene: plot({ title: 'Endowment (80, 20), both prices 1', xl: 'Good 1', yl: 'Good 2', x: [112, 20], y: [112, 20], it: [E0(), bl(1, 1, 100, PENCIL, 'budget', { f: 1 }), P(50, 50, TOT, '50', '50', 2), ic(1, 1, 2500, 24, 106, TOT, '', { f: 2 }), ax(80, 50, 9, RED, 'sells 30', 3, { lx: 0, ly: 0.6 })], top: { 1: 'Income = 100', 3: 'Net demand: −30 and +30' } }),
    beats: [
      ['', '<b>Until now your income was a number.</b> Now you own goods: a garden, a vineyard, your time. What you own is the <b class="en">endowment</b>, ω.' + eq('Here', '80 of good 1, 20 of good 2')],
      ['How rich are you?', '<b>Price everything you own.</b>' + eq('m', '1 × 80 + 1 × 20 = 100', 'The budget line always goes through the endowment.')],
      ['What do you consume?', '<b>This is gross demand.</b> Choose as always: half of 100 on each good.' + eq('Gross demand', 'x₁ = 50, x₂ = 50')],
      ['What do you trade?', '<b>This is net demand: gross − endowment.</b>' + eq('Good 1', '50 − 80 = −30', 'minus: you <b>sell</b> 30') + eq('Good 2', '50 − 20 = +30', 'plus: you <b>buy</b> 30')]],
    html: how('start', ['Income = prices × endowment.', 'Find gross demand as usual.', 'Net demand = gross demand − endowment. Plus = buyer, minus = seller.'], [[1, 'a'], [1, 'b'], [2, 'b'], [2, 'c'], [6, 'a']]) + old3d }),

  theory({ kicker: 'Goods or cash', title: 'The line turns around the endowment',
    scene: xy([bl(1, 1, 100, PENCIL, 'old'), P(50, 50, PENCIL, '50', '50'), E0(), bl(2, 1, 180, EN, 'has goods', { f: 1, tx: 1.1, ty: 1.1 }), P(45, 90, EN, '45', '90', 2), bl(2, 1, 100, RED, 'has cash', { f: 3, tx: -1.7 }), P(25, 50, RED, '25', '', 3)], { 0: 'p₁: 1 → 2', 1: 'Goods: income 180', 3: 'Cash: income 100' }),
    beats: [
      ['', '<b>Good 1 becomes dearer: 1 → 2.</b> What happens to a person who <b>owns</b> 80 units of it?'],
      ['The income changes too', '<b>What you own is now worth more.</b>' + eq('New income', '2 × 80 + 1 × 20 = 180', 'before: 100. The line turns around the endowment.')],
      ['The new choice', '<b>Half of 180 on each good.</b>' + eq('Good 1', '90 ÷ 2 = 45')],
      ['And with cash?', '<b>Suppose you sold everything yesterday for 100.</b> Then your income stays 100.' + eq('Good 1', '50 ÷ 2 = 25', 'The line turns around the vertical axis.')]],
    html: how('tell them apart', ['“Before he makes any trades”: he has <b>goods</b>. New income = new prices × endowment.', '“Had sold his crop”: he has <b>cash</b>. Income stays the same.'], [[1, 'c'], [1, 'd'], [2, 'd'], [2, 'e'], [2, 'f']]) }),

  theory({ kicker: 'Slutsky with an endowment', title: 'Three effects',
    scene: bars({ title: 'Demand for good 1, p₁: 1 → 2', sub: 'U = x₁x₂, endowment (80, 20)', xl: 'Quantity of good 1', x: [60, 10], rows: [['old', 50, PENCIL, 0, '50'], ['pivot', 37.5, SE, 1, '37.5'], ['cash', 25, IE, 2, '25'], ['goods', 45, EN, 3, '45']], arr: [[0, 50, 37.5, SE, '−12.5', 1], [1, 37.5, 25, IE, '−12.5', 2], [2, 25, 45, EN, '+20', 3]], top: { 1: 'Substitution', 2: 'Ordinary income', 3: 'Endowment income', 4: '−12.5 − 12.5 + 20 = −5' } }),
    beats: [
      ['', '<b>Same idea as before, but one step more.</b> We use three incomes, one after another.' + eq('Old: prices 1 and 1, income 100', 'x₁ = 50')],
      ['1. Can buy the old bundle', '<b class="se">Substitution.</b>' + eq('m′', '2 × 50 + 50 = 150') + eq('x₁', '150 ÷ 4 = 37.5', '37.5 − 50 = <b>−12.5</b>')],
      ['2. The old income', '<b class="ie">Ordinary income effect.</b> Pretend that the income is still 100.' + eq('x₁', '100 ÷ 4 = 25', '25 − 37.5 = <b>−12.5</b>')],
      ['3. The real new income', '<b class="en">Endowment income effect.</b> But what you own became dearer: 180.' + eq('x₁', '180 ÷ 4 = 45', '45 − 25 = <b>+20</b>')],
      ['Check', '<b>Add the three.</b>' + eq('Total', '−12.5 − 12.5 + 20 = −5', '50 → 45 ✓')]],
    html: how('find the three effects', ['m′ = new prices × <b>old bundle</b>.', 'm = <b>old</b> income.', 'm″ = new prices × <b>endowment</b>.', 'Find demand at the new prices for each, then subtract step by step.'], [[1, 'e'], [2, 'g'], [6, 'b']]) }),

  theory({ kicker: 'With a demand formula', title: 'The milk farmer',
    scene: bars({ title: 'Milk he drinks, price 3 → 2', sub: 'x = 10 + m/10p, he produces 40', xl: 'Quarts of milk', x: [19, 5], rows: [['old', 14, PENCIL, 0, '14'], ['pivot', 15.3, SE, 1, '15.3'], ['cash', 16, IE, 2, '16'], ['goods', 14, EN, 3, '14']], arr: [[0, 14, 15.3, SE, '+1.3', 1], [1, 15.3, 16, IE, '+0.7', 2], [2, 16, 14, EN, '−2', 3]], top: { 0: 'He sells 40 − 14 = 26', 4: '1.3 + 0.7 − 2 = 0' } }),
    beats: [
      ['', '<b>A farmer has 40 quarts of milk and drinks some.</b> Price 3.' + eq('Income', '3 × 40 = 120') + eq('He drinks', '10 + 120 ÷ 30 = 14')],
      ['Milk gets cheaper: 2', '<b class="se">Substitution.</b> His 14 quarts cost 14 less.' + eq('m′', '120 − 14 = 106') + eq('x', '10 + 106 ÷ 20 = 15.3')],
      ['Ordinary income', '<b class="ie">With the old income 120:</b>' + eq('x', '10 + 120 ÷ 20 = 16')],
      ['Endowment income', '<b class="en">But his milk is worth less now.</b>' + eq('m″', '2 × 40 = 80') + eq('x', '10 + 80 ÷ 20 = 14')],
      ['What happened?', '<b>Milk is cheaper, but he drinks the same.</b> He is a seller, so a lower price makes him poorer. It cancels everything.' + eq('As an equation', `${fr('dx', 'dp')} = ${fr('∂xˢ', '∂p')} + (ω − x) ${fr('∂x', '∂m')}`, 'ω − x > 0: seller. ω − x < 0: buyer.')]],
    html: how('use the formula', ['Change of income that keeps the old bundle: Δm = x · Δp.', 'New income from the endowment: p′ · ω.', 'Put each income into the demand formula.'], [[6, 'b'], [6, 'c'], [6, 'd']]) }),

  theory({ kicker: 'Better or worse off?', title: 'Who wins when a price rises?',
    scene: seq([0, xy([bl(1, 1, 100, PENCIL, 'old'), E0(), P(50, 50, TOT, '50', '50'), ic(1, 1, 2500, 20, 108, TOT), bl(2, 1, 180, EN, 'new', { f: 1 }), P(45, 90, EN, '45', '90', 2), ic(1, 1, 4050, 22, 108, EN, '', { f: 2 })], { 0: 'A seller of good 1', 2: 'Seller: better off' })],
      [3, xy([bl(1, 1, 100, PENCIL, 'old'), P(20, 80, EN, '20', '80'), P(50, 50, TOT, '50', '50'), ic(1, 1, 2500, 20, 108, TOT), bl(2, 1, 120, RED, 'new'), P(30, 60, RED, '30', '60')], { 3: 'Buyer: worse off' }, { title: 'Endowment (20, 80), illustrative', y: [130, 20] })]),
    beats: [
      ['', '<b>The price of good 1 rises.</b> This person owns 80 and uses 50. So they <b>sell</b> 30.'],
      ['Can they keep the old bundle?', '<b>Yes, and money is left.</b>' + eq('Old bundle costs', '2 × 50 + 50 = 150') + eq('Income', '180')],
      ['So', '<b>A seller wins from a higher price.</b> The old choice is still possible, and there is something better.' + eq('Utility', '2,500 → 45 × 90 = 4,050')],
      ['A buyer', '<b>This person owns 20 and uses 50.</b> The old bundle still costs 150, but the income is only 2 × 20 + 80 = 120.' + eq('Utility', '2,500 → 30 × 60 = 1,800', 'worse off')]],
    html: how('decide', ['Net <b>seller</b>: price up is good, price down is bad.', 'Net <b>buyer</b>: price up is bad, price down is good.', 'Careful: with a big change a person can switch from buyer to seller. Then compare the utilities.'], [[1, 'f'], [2, 'h']]) }),

  theory({ kicker: 'Labor supply', title: 'Selling your time',
    scene: plot({ title: 'U = C · R, 80 hours, wage 5', sub: 'numbers of Problem 3 (Mac)', xl: 'Leisure R, hours', yl: 'Consumption C', x: [90, 20], y: [440, 100], it: [P(80, 0, EN, '80', ''), L([80, 0], [0, 400], PENCIL, '', { f: 1 }), P(40, 200, TOT, '40', '200', 2), ic(1, 1, 8000, 19, 86, TOT, '', { f: 2 }), ax(80, 40, 40, SE, 'works 40', 3)], top: { 1: 'Slope = −wage', 2: 'Best: 40 hours of leisure' } }),
    beats: [
      ['', '<b>Your endowment is time.</b> You have 80 hours. You can use them as leisure (R), or <b>sell</b> them as work.'],
      ['The price of leisure', '<b>One hour on the sofa costs you one hour of wage.</b> So the wage is the price of leisure.' + eq('Full income', '5 × 80 = 400', 'if you sell all your time') + eq('Budget', 'C + 5R = 400')],
      ['Choose', '<b>U = C · R: half of the full income on each.</b>' + eq('Leisure', '200 ÷ 5 = 40') + eq('Consumption', '200 ÷ 1 = 200')],
      ['Hours of work', '<b>Work = all time − leisure.</b>' + eq('L', '80 − 40 = 40 hours')]],
    html: how('find the hours', ['Budget: C + w · R = w · (all hours) + other income.', 'Find leisure R as a normal good with the price w.', 'Work L = all hours − R.', 'If there is a tax, use the wage <b>after</b> tax.'], [[3, 'a'], [4, 'b'], [4, 'c'], [5, 'b'], [7, 'a']]) }),

  theory({ kicker: 'Backward-bending labor supply', title: 'Can a higher wage mean less work?',
    scene: plot({ title: 'US factory hours, 1890–1983', sub: 'the data of Problem 8', xl: 'Hours a week', yl: 'Wage, 1983 $', x: [66, 10], y: [12, 2], pre: '$', it: [
      ...[[59, 1.89, '1890'], [51, 2.63, '1909'], [47.4, 3.11, ''], [42.1, 3.69, '1930'], [38.1, 5.27, ''], [40.5, 6.86, ''], [39.7, 8.56, ''], [39.8, 9.66, ''], [40.1, 10.74, '1983']].flatMap(([h, w, y], i, a) => [P(h, w, w < 4 ? RED : SE, '', '', w < 4 ? 2 : 3, { z: 0.2, dot: true }), ...(y ? [T(h + 5, w + 0.45, y, w < 4 ? RED : SE, w < 4 ? 2 : 3)] : []), ...(i ? [L([a[i - 1][0], a[i - 1][1]], [h, w], w < 4 ? RED : SE, '', { f: w < 4 ? 2 : 3, r: 0.06 })] : [])])], top: { 0: 'The wage rises: work more?', 2: 'Below $4: hours fall', 3: 'Above $4: about 40 hours' } }),
    beats: [
      ['', '<b>Two forces, and they fight.</b><ul><li><b class="se">Substitution:</b> an hour of rest is dearer → rest less, <b>work more</b>.</li></ul>'],
      ['The other force', '<b class="en">Endowment income:</b> your time is worth more, you are richer. Leisure is a normal good → rest more, <b>work less</b>.' + eq('You are always a seller of time', 'R̄ − R > 0', 'so a higher wage always makes you richer')],
      ['When income wins', '<b>From 1890 the wage doubled and people worked less.</b> The curve bends backward.' + eq('Hours a week', '59 → 42')],
      ['When they balance', '<b>After 1940 the two forces are about equal:</b> the wage doubles, the hours stay near 40.']],
    html: how('explain', ['Name both effects and their directions.', 'Say which one is stronger.', 'If U has “+ C” alone (quasilinear), the income effect on leisure is 0: the curve never bends back.'], [[4, 'e'], [5, 'c'], [8, 'b']]) + more('Overtime pay', '<p>A higher wage <b>only for extra hours</b> turns the line around the old choice. That is pure substitution, so people surely work more. A higher wage for <b>all</b> hours also makes them richer, so the result is not sure.</p>') }),

  theory({ kicker: 'Overtime, taxes, welfare', title: 'Lines with a corner',
    scene: plot({ title: 'Wage 4, overtime wage 6', sub: 'numbers of Problem 3 (Wendy)', xl: 'Leisure R, hours', yl: 'Consumption C', x: [90, 20], y: [440, 100], it: [P(80, 0, EN, '80', ''), L([80, 0], [40, 160], PENCIL, '', { r: 0.09 }), P(40, 160, TOT, '40', '160', 1), L([40, 160], [0, 400], SE, '', { f: 1, r: 0.09 }), L([40, 160], [0, 320], PENCIL, '', { f: 2, dashed: true, r: 0.04 }), L([66.7, 0], [40, 160], SE, '', { f: 2, dashed: true, r: 0.04 }), P(33.33, 200, RED, '33.3', '200', 3)], top: { 1: 'The line bends at 40 hours', 2: 'Two lines, two formulas', 3: 'Best: on the overtime part' } }),
    beats: [
      ['', '<b>The first 40 hours pay 4.</b>' + eq('40 hours of work', '4 × 40 = 160 dollars')],
      ['Then the wage changes', '<b>After 40 hours every hour pays 6.</b> So the line has a corner (a kink) at 40 hours of leisure.'],
      ['Treat them as two lines', '<b>Write each line as if it had no end.</b>' + eq('First part (R from 40 to 80)', 'C + 4R = 320') + eq('Overtime (R below 40)', 'C + 6R = 400')],
      ['Solve and check', '<b>Find the best point of each line. Is it on the real part?</b>' + eq('Line 1: R = 160 ÷ 4', '40: only the corner') + eq('Line 2: R = 200 ÷ 6', '33.3 < 40 ✓')]],
    html: how('solve a kinked line', ['Write one formula for each part, with its range.', 'Solve each one as usual.', 'Inside its range: a candidate. Outside: the best point there is the <b>corner</b>.', 'Compare the utilities.'], [[3, 'b'], [3, 'c'], [3, 'e'], [7, 'b'], [7, 'c']]) }),
];

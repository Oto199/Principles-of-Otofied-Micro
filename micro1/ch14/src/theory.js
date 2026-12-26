// Nine short theory slides (Lecture 11, Varian Chapter 14), only the tools that Problem set 11 needs. The small examples are illustrative.
import { A, EN, IE, L, P, PENCIL, Q, RED, SE, T, TOT, ax, bars, bl, eq, how, ic, more, old3d, plot, rect, theory } from '../../shared/ps.js?v=2';

// what each slide is about (for the "?" menu) and which slides help with each part
export const S = { 1: ['What is a good deal worth?', 'reservation prices and surplus'], 2: ['A smooth demand curve', 'the triangle under the curve'], 3: ['The price rises', 'rectangle R and triangle T'], 4: ['How much to help her?', 'compensating variation'], 5: ['How much is it like losing?', 'equivalent variation'],
  6: ['A curved demand', 'the area with ln'], 7: ['Which number is bigger?', 'EV, ΔCS, CV and quasilinear utility'], 8: ['Buyers, sellers and a tax', 'CS, PS and deadweight loss'], 9: ['Price floor, price ceiling', 'who gets the rectangle'] };
export const M = { '1a': [7, 2], '1b': [3], '1c': [7, 2], '1d': [4, 5, 7], '2a': [4], '2b': [4], '2c': [5], '2d': [5], '2e': [4], '2f': [4], '2g': [6, 7], '3a': [4], '3b': [3], '3c': [2], '3d': [4, 5, 7], '4a': [4], '4b': [6], '4c': [4], '4d': [5], '4e': [7],
  '5a': [1], '5b': [1], '5c': [1], '5d': [1, 3], '5e': [7], '6a': [8], '6b': [8], '6c': [9], '6d': [9] };

// one column per unit: paid part under the price, surplus above it
const V = [10, 7, 4, 1], col = (i, a, b, c, t, f, e) => A(rect(i + 0.12, i + 0.88, a, b), c, t, f, { alpha: 0.6, ...e });
const lin = (it, top) => plot({ title: 'Demand: x = 10 − p', sub: 'illustrative', xl: 'Quantity', yl: 'Price', x: [11.5, 2], y: [11.5, 2], it: [L([0, 10], [10, 0], IE, ''), ...it], top });
const xy = (it, top, X = 135, Y = 215) => plot({ title: 'U = xy, income 100, price of x: 1 → 4', sub: 'illustrative', xl: 'x', yl: 'y', x: [X, 25], y: [Y, 50], it, top });
const old = [bl(1, 1, 100, PENCIL, 'old'), P(50, 50, PENCIL, '50', '')], now = [bl(4, 1, 100, RED, 'new'), P(12.5, 50, RED, '12.5', '50')];
const mk = (it, top, sub = 'illustrative') => plot({ title: 'Demand 12 − p, supply p', sub, xl: 'Quantity', yl: 'Price', x: [13.5, 2], y: [13.5, 2], it: [L([0, 12], [12, 0], IE, 'D', { tx: 0.3, ty: 0.7 }), L([0, 0], [12, 12], SE, 'S', { tx: 0.5, ty: 0 }), ...it], top });
const tri = (a, b, c) => [a, b, c];

export const THEORY = [
  theory({ kicker: 'Start here', title: 'What is a good deal worth?',
    scene: plot({ title: 'Slices of pizza', sub: 'illustrative', xl: 'Slice', yl: 'Dollars', x: [4.6, [1, 2, 3, 4]], y: [11.5, 2], it: [...V.map((v, i) => col(i, 0, v, IE, '$' + v, 0, { u: 1 })), L([0, 3], [4.4, 3], RED, 'price 3', { f: 1, tx: -0.8, ty: 0.55, r: 0.06, z: 0.6 }),
      ...V.map((v, i) => (v >= 3 ? [col(i, 0, 3, RED, '', 2), col(i, 3, v, SE, '+' + (v - 3), 2)] : [col(i, 0, v, PENCIL, '$1', 2, { alpha: 0.25 })])).flat()], top: { 0: 'The most you would pay', 1: 'Buy while value ≥ price', 2: 'Surplus: 7 + 4 + 1 = 12' } }),
    beats: [
      ['', '<b>You are hungry. How much would you pay for the first slice?</b> $10. The second: $7, then $4, then $1. These are your <b>reservation prices</b>.'],
      ['The price is $3', '<b>Buy a slice if it is worth at least $3 to you.</b>' + eq('10, 7, 4 ≥ 3', 'you buy 3 slices', 'the 4th is worth only $1')],
      ['Your surplus', '<b>What you were ready to pay minus what you paid.</b>' + eq('Worth to you', '10 + 7 + 4 = 21') + eq('You pay', '3 × 3 = 9') + eq('Consumer’s surplus', '21 − 9 = 12')]],
    html: how('count the surplus', ['Reservation price of unit n = v(n) − v(n − 1).', 'Buy every unit with reservation price ≥ price.', 'Surplus = total value − money paid.'], [[5, 'a'], [5, 'b'], [5, 'c'], [5, 'd']]) + old3d }),

  theory({ kicker: 'Many small units', title: 'A smooth demand curve',
    scene: lin([L([0, 4], [10.8, 4], RED, '', { f: 1, r: 0.05 }), P(6, 4, TOT, '6', '4', 1), A(tri([0, 4], [0, 10], [6, 4]), SE, 'CS = 18', 2, { at: [1.9, 5.7] })], { 0: 'Height = worth of that unit', 1: 'Price 4: buys 6', 2: 'Triangle: ½ × 6 × 6' }),
    beats: [
      ['', '<b>With many small units the columns become a line.</b> The height of the demand curve is what one more unit is worth to the buyer.'],
      ['Price 4', '<b>They buy until one more unit is worth exactly 4.</b>' + eq('Quantity', '10 − 4 = 6')],
      ['Surplus', '<b>The area under demand and above the price.</b>' + eq('CS', '½ × 6 × (10 − 4) = 18')]],
    html: how('find CS', ['Find the quantity at this price.', 'Find the top: the price where demand is 0.', 'CS = ½ × quantity × (top − price).'], [[1, 'b'], [3, 'b'], [6, 'a']]) }),

  theory({ kicker: 'Change of surplus', title: 'The price rises',
    scene: lin([P(6, 4, PENCIL, '6', '4'), P(4, 6, RED, '4', '6', 1), A(rect(0, 4, 4, 6), TOT, 'R = 8', 2), A(tri([4, 4], [4, 6], [6, 4]), RED, 'T = 2', 3, { at: [4.75, 4.6] })], { 1: 'The price: 4 → 6', 2: 'R: pays more', 3: 'T: buys less', 4: '8 + 2 = 10' }),
    beats: [
      ['', '<b>At the price 4 the person buys 6 units.</b> What do they lose if the price goes up?'],
      ['New price 6', '<b>Now only 4 units.</b>' + eq('Quantity', '10 − 6 = 4')],
      ['Loss 1: rectangle R', '<b>They still buy 4 units, but each costs 2 more.</b>' + eq('R', '(6 − 4) × 4 = 8')],
      ['Loss 2: triangle T', '<b>They stop buying 2 units, and lose the surplus on them.</b>' + eq('T', '½ × (6 − 4) × (6 − 4) = 2')],
      ['Together', eq('ΔCS', '−(8 + 2) = −10', 'check: the triangle was 18, now it is ½ × 4 × 4 = 8 ✓')]],
    html: how('split the change', ['R = change of price × the <b>smaller</b> quantity.', 'T = ½ × change of price × change of quantity.', 'Price falls: the same picture, but it is a gain.'], [[1, 'b'], [3, 'b'], [5, 'd']]) }),

  theory({ kicker: 'Compensating variation, CV', title: 'How much to help her?',
    scene: xy([...old, ic(1, 1, 2500, 12.5, 130, PENCIL), ...now.map((x) => ({ ...x, f: 1 })), bl(4, 1, 200, EN, 'help', { f: 2, dashed: true }), P(25, 100, EN, '25', '100', 2)], { 1: 'x becomes dearer', 2: 'New prices, old happiness', 3: 'CV = 200 − 100 = 100' }),
    beats: [
      ['', '<b>x costs 1. She has 100 and buys (50, 50).</b>' + eq('Utility', '50 × 50 = 2,500')],
      ['The price rises to 4', '<b>She is worse off.</b>' + eq('New bundle', '(12.5, 50)', 'utility 625')],
      ['Give her money', '<b>How much income brings her back to 2,500 at the <u>new</u> prices?</b>' + eq('With income m', 'x = m ÷ 8, y = m ÷ 2') + eq('m² ÷ 16 = 2,500', 'm = 200')],
      ['The answer', eq('CV', '200 − 100 = 100', '“The price is already high. Pay me 100 and I am as happy as before.”')]],
    html: how('find CV', ['Use the <b>new</b> prices.', 'Find the income that gives the <b>old</b> utility.', 'CV = the difference from her real income.', 'Price fall: CV is the most she would pay to get the low price.'], [[2, 'e'], [2, 'f'], [3, 'a'], [4, 'c'], [1, 'd']]) }),

  theory({ kicker: 'Equivalent variation, EV', title: 'How much is it like losing?',
    scene: xy([...old, ...now, ic(1, 1, 625, 5.6, 112, RED), bl(1, 1, 50, IE, 'cut', { f: 1, dashed: true }), P(25, 25, IE, '25', '25', 1)], { 0: 'The new, lower happiness: 625', 1: 'Old prices, new happiness', 2: 'EV = 100 − 50 = 50' }, 118, 118),
    beats: [
      ['', '<b>Now the opposite question.</b> The price has not changed yet. How bad would the change be, in dollars?'],
      ['Take money away', '<b>At the <u>old</u> prices, which income gives only 625?</b>' + eq('With income m', 'x = m ÷ 2, y = m ÷ 2') + eq('m² ÷ 4 = 625', 'm = 50')],
      ['The answer', eq('EV', '100 − 50 = 50', '“To stop this price rise, I would pay up to 50.”')]],
    html: how('find EV', ['Use the <b>old</b> prices.', 'Find the income that gives the <b>new</b> utility.', 'EV = the difference from her real income.', 'Memory help: c<b>O</b>mpensating → back to the <b>O</b>ld utility.'], [[2, 'c'], [2, 'd'], [4, 'd'], [1, 'd']]) }),

  theory({ kicker: 'When demand is not a line', title: 'A curved demand',
    scene: plot({ title: 'Demand x = 50/p, price 1 → 4', sub: 'the same person as before', xl: 'Quantity of x', yl: 'Price', x: [66, 10], y: [5.5, 1], it: [Q((p) => 50 / p, 0.8, 5.2, IE, ''), P(50, 1, PENCIL, '50', '1'), P(12.5, 4, RED, '12.5', '4'),
      A([[0, 1], [50, 1], ...Array.from({ length: 25 }, (_, i) => { const p = 1 + (i + 1) * 0.12; return [50 / p, p]; }), [0, 4]], TOT, '69.3', 1, { at: [9, 2.2] })], top: { 1: 'Area = 50 × ln(4 ÷ 1)' } }),
    beats: [
      ['', '<b>With U = xy the demand is x = 50/p.</b> It is a curve, so “½ × base × height” does not work.'],
      ['The integral', '<b>Add thin strips from the old price to the new price.</b> The integral of 1/p is ln p.' + eq('ΔCS', '50 × ln(4 ÷ 1) = 69.3', 'a loss, because the price rises')]],
    html: how('use ln', ['Write demand as x(p).', 'Demand number/p: ΔCS = number × ln(high price ÷ low price).', 'Demand number/(p + 1): number × ln((high + 1) ÷ (low + 1)).'], [[2, 'g'], [4, 'b']]) }),

  theory({ kicker: 'EV, ΔCS, CV', title: 'Which number is bigger?',
    scene: bars({ title: 'Three answers to one question', sub: 'U = xy, price of x: 1 → 4', xl: 'Dollars', x: [125, 25], rows: [['EV', 50, IE, 0, '50'], ['ΔCS', 69.3, TOT, 0, '69.3'], ['CV', 100, EN, 0, '100']], top: { 0: 'EV < ΔCS < CV', 1: 'Price fall: the order turns', 2: 'Quasilinear: all equal' } }),
    beats: [
      ['', '<b>Price rise, normal good: EV < ΔCS < CV.</b> They differ because income changes how much x she buys.'],
      ['Price fall', '<b>The order turns around: CV < ΔCS < EV.</b> ΔCS is always in the middle.'],
      ['When are they equal?', '<b>When x does not depend on income.</b> This is quasilinear utility: v(x) + money.' + eq('Then', 'EV = ΔCS = CV', 'and 1 unit of utility = 1 dollar')]],
    html: how('shortcut', ['Is money alone in the utility function (“+ m”, “+ y”)? Then compute only ΔCS: it is also EV and CV.', 'If not, compute each one and check the order.'], [[1, 'c'], [1, 'd'], [2, 'g'], [3, 'd'], [4, 'e'], [5, 'e']]) }),

  theory({ kicker: 'A whole market', title: 'Buyers, sellers and a tax',
    scene: mk([P(6, 6, PENCIL, '6', '6'), A(tri([0, 6], [0, 12], [6, 6]), IE, 'CS 18', 0, { u: 0, at: [1.8, 7.8] }), A(tri([0, 6], [0, 0], [6, 6]), SE, 'PS 18', 0, { u: 0, at: [1.8, 4.2] }), P(4, 8, IE, '4', '8', 1), P(4, 4, SE, '', '4', 1), A(rect(0, 4, 4, 8), TOT, 'tax 16', 2), A(tri([0, 8], [0, 12], [4, 8]), IE, '8', 2, { at: [1.2, 9.2] }), A(tri([0, 4], [0, 0], [4, 4]), SE, '8', 2, { at: [1.2, 2.8] }), A(tri([4, 4], [4, 8], [6, 6]), RED, '4', 3, { at: [4.7, 6] })], { 0: 'Total gain: 36', 1: 'Tax 4: buyers 8, sellers 4', 2: 'CS 8, PS 8, tax 16', 3: 'Lost for everyone: 4' }),
    beats: [
      ['', '<b>Sellers have a surplus too:</b> the price minus their cost (the supply curve).' + eq('CS and PS', '½ × 6 × 6 = 18 each')],
      ['A tax of 4', '<b>Buyers pay 4 more than sellers get.</b>' + eq('12 − p<sub>d</sub> = p<sub>d</sub> − 4', 'p<sub>d</sub> = 8, p<sub>s</sub> = 4', 'quantity 4')],
      ['Who has what now?', eq('Buyers and sellers', '½ × 4 × 4 = 8 each') + eq('Government', '4 × 4 = 16')],
      ['Deadweight loss', '<b>2 units are not traded any more. Nobody gets this gain.</b>' + eq('DWL', '½ × 4 × 2 = 4', '8 + 8 + 16 + 4 = 36 ✓')]],
    html: how('solve a tax', ['p<sub>s</sub> = p<sub>d</sub> − tax. Put it into supply and set it equal to demand.', 'CS and PS are triangles, the tax is a rectangle.', 'DWL = ½ × tax × lost quantity.'], [[6, 'a'], [6, 'b']]) }),

  theory({ kicker: 'The state sets the price', title: 'Price floor, price ceiling',
    scene: mk([A(tri([0, 8], [0, 12], [4, 8]), IE, '8', 0, { at: [1.2, 9.2] }), A(tri([0, 4], [0, 0], [4, 4]), SE, '8', 0, { at: [1.2, 2.8] }), A(tri([4, 4], [4, 8], [6, 6]), RED, '4', 0, { at: [4.7, 6] }), L([0, 8], [12, 8], TOT, 'floor 8', { u: 0, r: 0.06, tx: -0.8, ty: 0.55 }), A(rect(0, 4, 4, 8), SE, 'sellers: 16', 0, { u: 0 }), L([0, 4], [12, 4], TOT, 'ceiling 4', { f: 1, r: 0.06, tx: -0.8, ty: 0.55 }), A(rect(0, 4, 4, 8), IE, 'buyers: 16', 1)], { 0: 'Floor 8: only 4 are bought', 1: 'Ceiling 4: only 4 are sold' }),
    beats: [
      ['', '<b>Price floor: nobody may sell below 8.</b> Buyers want only 4 units. The rectangle goes to the <b class="se">sellers</b>.' + eq('CS, PS, DWL', '8, 24, 4')],
      ['Price ceiling', '<b>Nobody may sell above 4.</b> Sellers bring only 4 units. The rectangle goes to the <b class="ie">buyers</b>.' + eq('CS, PS, DWL', '24, 8, 4')],
      ['What is the last unit worth?', '<b>With only 4 units, a buyer is ready to pay 12 − 4 = 8.</b> So the right to buy at 4 (a coupon) is worth 8 − 4 = 4.'],
      ['Careful', '<b>This DWL is the smallest possible.</b> If people stand in lines, or the wrong people get the good, more is lost.']],
    html: how('solve', ['Traded quantity = the smaller side: demand at a floor, supply at a ceiling.', 'Draw the two triangles and the rectangle.', 'Give the rectangle to the winner.', 'DWL = the total of the free market minus everything you see.'], [[6, 'c'], [6, 'd']]) }),
];

// Eight short theory slides, from Lecture 9 (Varian, Chapter 10). Slides 2–5 use one illustrative person: income 120 now and 80 next year, U = c₁c₂.
import { EN, IE, L, P, PENCIL, RED, SE, T, TOT, U, ax, bars, bl, eq, fr, how, ic, more, old3d, plot, seq, theory } from '../../shared/ps.js?v=2';

// what each slide is about (for the "?" menu) and which slides help with each part
export const S = { 1: ['Money today and money tomorrow', 'present and future value'], 2: ['One budget line for two years', 'the line through your incomes'], 3: ['Save or borrow?', 'the best plan'], 4: ['The interest rate rises', 'three effects'],
  5: ['Who likes a high interest rate?', 'savers and borrowers'], 6: ['What does the bank really pay?', 'inflation and the real rate'], 7: ['How patient are you?', 'the discount factor'], 8: ['Which offer is better?', 'compare present values'] };
export const M = { '1a': [1, 2], '1b': [2], '1c': [3], '1d': [4, 5], '1e': [3, 4], '1f': [5], '1g': [4], '2a': [4, 5], '2b': [4, 5], '2c': [4, 5], '2d': [5], '3a': [3, 2], '3b': [6], '3c': [4, 6], '3d': [6],
  '4a': [7], '4b': [7], '4c': [3, 7], '4d': [7], '5a': [2, 3], '5b': [2, 3], '5c': [8, 2], '6a': [8, 1], '6b': [8], '6c': [8, 3], '6d': [8], '7a': [7, 3], '7b': [7], '7c': [3, 7], '7d': [7], '7e': [4, 7] };

const two = (it, top, o = {}) => plot({ title: 'Income 120 now, 80 next year', sub: 'illustrative', xl: 'This year c₁', yl: 'Next year c₂', x: [215, 40], y: [255, 50], it, top, ...o });

export const THEORY = [
  theory({ kicker: 'Start here', title: 'Money today and money tomorrow',
    scene: seq([0, bars({ title: 'The interest rate is 10%', xl: 'Dollars', x: [135, 20], rows: [['today', 100, TOT, 0, '$100'], ['next year', 110, SE, 1, '$110']], top: { 1: '× 1.10' } })],
      [2, bars({ title: 'The interest rate is 10%', xl: 'Dollars', x: [135, 20], rows: [['next year', 100, PENCIL, 0, '$100'], ['today', 90.9, TOT, 2, '$90.9']], top: { 2: '÷ 1.10' } })]),
    beats: [
      ['', '<b>Would you like $100 today or $100 next year?</b> Today: you can put it in the bank.'],
      ['Move money forward', '<b>Future value: multiply by 1 + r.</b>' + eq('FV', '100 × 1.10 = $110')],
      ['Move money back', '<b>Present value: divide by 1 + r.</b> How much do I need today to have $100 next year?' + eq('PV', '100 ÷ 1.10 = $90.9')],
      ['The rule', '<b>You can add dollars only from the same year.</b> First move them to one year, then add.']],
    html: how('start', ['PV = income now + income later ÷ (1 + r).', 'FV = income now × (1 + r) + income later.', 'Check: FV = PV × (1 + r).'], [[1, 'a'], [6, 'a']]) + old3d }),

  theory({ kicker: 'The budget', title: 'One budget line for two years',
    scene: two([P(120, 80, EN, '120', '80'), L([120, 80], [0, 230], SE, 'saves', { f: 1, tx: 1.4, ty: -0.2 }), L([120, 80], [184, 0], RED, 'borrows', { f: 2, tx: 0.4, ty: 0.9 })], { 0: 'E = your incomes', 1: 'All saved: 230', 2: 'All borrowed: 184', 3: 'Slope = −(1 + r) = −1.25' }, { sub: 'illustrative, r = 25%' }),
    beats: [
      ['', '<b>The two “goods” are this year and next year.</b> You always can spend what you earn: 120 now, 80 later. This point is E.'],
      ['Save', '<b>Every dollar saved gives 1.25 next year.</b>' + eq('Save everything', '120 × 1.25 + 80 = 230')],
      ['Borrow', '<b>To spend more now, borrow against next year.</b>' + eq('Borrow everything', '120 + 80 ÷ 1.25 = 184')],
      ['The equation', '<b>One line through E.</b>' + eq('In present value', `c₁ + ${fr('c₂', '1.25')} = 184`) + eq('In future value', '1.25c₁ + c₂ = 230', 'So the price of spending today is 1 + r.')]],
    html: how('draw it', ['Mark E = (income now, income later).', 'Find PV (on the horizontal axis) and FV (on the vertical axis).', 'If you cannot borrow, the part to the right of E disappears.'], [[1, 'a'], [1, 'b'], [5, 'a'], [5, 'b']]) }),

  theory({ kicker: 'The best plan', title: 'Save or borrow?',
    scene: two([P(120, 80, EN, '120', '80'), bl(1.25, 1, 230, PENCIL), P(92, 115, TOT, '92', '115', 2), ic(1, 1, 10580, 48, 205, TOT, '', { f: 2 }), ax(120, 92, 22, SE, 'saves 28', 3, { lx: 2.9, ly: 0 })], { 1: 'Price of c₁: 1.25. Income: 230', 3: '92 < 120: a saver' }, { sub: 'illustrative, U = c₁c₂, r = 25%' }),
    beats: [
      ['', '<b>The same problem as always:</b> the best point on a budget line.'],
      ['Read it as two goods', '<b>Use future value.</b>' + eq('Prices', '1.25 for this year, 1 for next year') + eq('Income', '230')],
      ['Choose', '<b>U = c₁c₂: half of the money on each.</b>' + eq('This year', '115 ÷ 1.25 = 92') + eq('Next year', '115 ÷ 1 = 115')],
      ['Compare with income now', '<b>He earns 120 and spends 92.</b>' + eq('Saving', '120 − 92 = 28', 'spends less than he earns: saver. Spends more: borrower.')]],
    html: how('find the plan', ['Write (1 + r)c₁ + c₂ = FV.', 'Find c₁ and c₂ with the usual tool (shares, MRS = 1 + r, or c₁ = c₂ for min).', 'Saving = income now − c₁. Minus means borrowing.'], [[1, 'c'], [1, 'e'], [3, 'a'], [5, 'b'], [6, 'c']]) }),

  theory({ kicker: 'Slutsky again', title: 'The interest rate rises',
    scene: bars({ title: 'Spending this year, r: 0% → 25%', sub: 'illustrative, U = c₁c₂', xl: 'c₁', x: [122, 20], rows: [['old', 100, PENCIL, 0, '100'], ['pivot', 90, SE, 1, '90'], ['old FV', 80, IE, 2, '80'], ['new', 92, EN, 3, '92']], arr: [[0, 100, 90, SE, '−10', 1], [1, 90, 80, IE, '−10', 2], [2, 80, 92, EN, '+12', 3]], top: { 0: 'The price of today: 1 → 1.25', 1: 'Substitution', 2: 'Ordinary income', 3: 'Endowment income', 4: '−10 − 10 + 12 = −8' } }),
    beats: [
      ['', '<b>A higher interest rate = today becomes dearer.</b> The price of c₁ is 1 + r. At r = 0 he spends 100 now and 100 later.'],
      ['Substitution', '<b class="se">Enough money for the old plan:</b>' + eq('m′', '1.25 × 100 + 100 = 225') + eq('c₁', '112.5 ÷ 1.25 = 90')],
      ['Ordinary income', '<b class="ie">The old future value, 200:</b>' + eq('c₁', '100 ÷ 1.25 = 80')],
      ['Endowment income', '<b class="en">But his 120 also grow in the bank.</b>' + eq('New FV', '120 × 1.25 + 80 = 230') + eq('c₁', '115 ÷ 1.25 = 92')],
      ['Check', '<b>Add the three.</b>' + eq('Total', '−10 − 10 + 12 = −8', 'He spends 8 less now, so he saves 8 more.')]],
    html: how('split the change', ['Work in future value: the price of c₁ is 1 + r.', 'Three incomes: price of the old plan, old FV, new FV.', 'Substitution always says: spend less now.'], [[1, 'g'], [2, 'a'], [2, 'b'], [2, 'c'], [3, 'c']]) }),

  theory({ kicker: 'Better or worse off?', title: 'Who likes a high interest rate?',
    scene: seq([0, two([bl(1, 1, 200, PENCIL, 'old'), P(120, 80, EN, '120', '80'), P(100, 100, PENCIL, '', '100'), ic(1, 1, 10000, 44, 205, PENCIL), L([184, 0], [0, 230], SE, '', { f: 1 }), P(92, 115, SE, '92', '', 1)], { 0: 'A saver', 1: 'Better off' }, { sub: 'illustrative, r: 0% → 25%' })],
      [2, two([bl(1, 1, 200, PENCIL, 'old'), P(60, 140, EN, '60', '140'), P(100, 100, PENCIL, '100', '100'), ic(1, 1, 10000, 44, 205, PENCIL), L([172, 0], [0, 215], RED, ''), P(86, 107.5, RED, '86', '')], { 2: 'A borrower: worse off' }, { title: 'Income 60 now, 140 next year', sub: 'illustrative, r: 0% → 25%' })]),
    beats: [
      ['', '<b>This person earns 120 and spends 100 now.</b> They save, so they “sell” money to the bank.'],
      ['The rate rises', '<b>Good for a saver.</b> The old plan costs 225, and they have 230. So they can keep it or find a better one.'],
      ['A borrower', '<b>Bad for a borrower.</b> The old plan costs 225, but they have only 60 × 1.25 + 140 = 215.'],
      ['Careful', '<b>When the rate changes a lot, people can change sides.</b> A saver who becomes a borrower after a fall in r can be better or worse off: compare the utilities.']],
    html: how('decide', ['r rises: a saver wins. A borrower who stays a borrower loses.', 'r falls: a borrower wins. A saver who stays a saver loses.', 'Fast check: can they still buy the old plan?'], [[1, 'd'], [1, 'f'], [2, 'd']]) }),

  theory({ kicker: 'Inflation', title: 'What does the bank really pay?',
    scene: seq([0, bars({ title: 'Interest 10%, inflation 10%', sub: 'illustrative: a loaf of bread costs $1 today', x: [135, 20], xl: 'Dollars or loaves', rows: [['$ today', 100, PENCIL, 0, '$100'], ['$ later', 110, TOT, 1, '$110'], ['loaves', 100, RED, 2, '100']], top: { 1: 'More dollars', 2: 'But the same bread' } })],
      [3, bars({ title: 'Interest 30%, different inflation', sub: 'the real interest rate ρ', x: [30, 5], xl: 'Real rate, %', rows: [['π = 5%', 23.8, SE, 3, '23.8%'], ['π = 10%', 18.2, TOT, 3, '18.2%'], ['π = 20%', 8.3, RED, 3, '8.3%']], top: { 3: 'More inflation, less real interest' } })]),
    beats: [
      ['', '<b>You put $100 in the bank at 10%.</b> Bread costs $1, so this is 100 loaves.'],
      ['One year later', '<b>You have more dollars.</b>' + eq('In the bank', '100 × 1.10 = $110')],
      ['But prices rose too', '<b>Bread costs $1.10 now.</b>' + eq('Loaves', '110 ÷ 1.10 = 100', 'The bank paid you nothing, really.')],
      ['The real rate ρ', '<b>Divide, do not subtract.</b>' + eq('Rule', `1 + ρ = ${fr('1 + r', '1 + π')}`) + eq('r = 30%, π = 20%', '1.30 ÷ 1.20 − 1 = 8.3%', 'r − π = 10% is only a rough answer')]],
    html: how('work with inflation', ['Find ρ with the rule.', 'Turn the dollars of next year into goods: divide by 1 + π.', 'Then solve as usual, with ρ in place of r.', 'Indexed income rises together with prices, so its real value does not change.'], [[3, 'b'], [3, 'c'], [3, 'd']]) }),

  theory({ kicker: 'Patience', title: 'How patient are you?',
    scene: bars({ title: 'c₂ ÷ c₁ for δ = 0.9', sub: 'u = ln c₁ + δ ln c₂', x: [1.35, 0.2], xl: 'Next year ÷ this year', rows: [['r = 0%', 0.9, RED, 1, '0.90'], ['r = 11.1%', 1, TOT, 2, '1.00'], ['r = 20%', 1.08, SE, 3, '1.08']], it: [L([1, 0], [1, 3.6], PENCIL, 'equal', { dashed: true, r: 0.04, ty: 0.3 })], top: { 1: 'More this year', 2: 'The same in both years', 3: 'More next year' } }),
    beats: [
      ['', '<b>δ (delta) is your patience.</b> How much is happiness next year worth today? δ = 1: very patient. δ = 0.9: next year counts 10% less.'],
      ['Without interest', '<b>The rule from MRS = 1 + r:</b>' + eq('Plan', 'c₂ = δ(1 + r) × c₁') + eq('r = 0', 'c₂ = 0.9 × c₁', 'impatient: more now')],
      ['A fight', '<b>Impatience says “now”. Interest says “wait”.</b> They are equal when' + eq('δ(1 + r) = 1', '1 + r = 1 ÷ 0.9 = 1.111')],
      ['High interest', '<b>Now waiting wins.</b>' + eq('r = 20%', 'c₂ = 0.9 × 1.20 × c₁ = 1.08c₁')]],
    html: how('use δ', ['Start from MRS = 1 + r. For ln utility: c₂ = δ(1 + r)c₁. For √ utility: √(c₂/c₁) = δ(1 + r).', 'Put it into the budget.', 'Threshold rate r*: the rate where saving is exactly 0, so c₁ = income now and c₂ = income later.'], [[4, 'a'], [4, 'b'], [4, 'd'], [7, 'a'], [7, 'b'], [7, 'd']]) }),

  theory({ kicker: 'Comparing offers', title: 'Which offer is better?',
    scene: plot({ title: 'A: 100 now, 200 later. B: 0 now, 310 later', xl: 'Interest rate, %', yl: 'Present value', x: [33, 5], y: [100, 20], yf: (v) => '$' + (v + 230), it: [U((r) => 100 + 200 / (1 + r / 100) - 230, 0, 30, TOT, 'A', { f: 1, tx: 0.6 }), U((r) => 310 / (1 + r / 100) - 230, 0, 30, SE, 'B', { f: 1, tx: 0.6 }), P(20, 36.67, TOT, '20', '$267', 2), P(20, 28.33, SE, '', '', 2, { dot: true }), P(10, 51.82, PENCIL, '10', '$282', 3)], top: { 1: 'r = 0: 310 > 300', 2: 'r = 20%: 266.7 > 258.3', 3: 'Equal at 10%' } }),
    beats: [
      ['', '<b>Two offers. A pays 100 now and 200 next year. B pays nothing now and 310 next year.</b> B has more dollars. Is B better?'],
      ['No interest', '<b>Then a dollar is a dollar.</b>' + eq('A and B', '300 < 310', 'B is better')],
      ['Interest 20%', '<b>Money that comes late loses more value.</b>' + eq('A', '100 + 200 ÷ 1.20 = 266.7') + eq('B', '310 ÷ 1.20 = 258.3', 'now A is better')],
      ['The rule', '<b>Take the higher present value.</b> It gives a higher budget line, so you can have more in both years. Your tastes do not matter.' + eq('Only if', 'you can borrow and lend')]],
    html: how('compare', ['Find the PV of each offer at the given r.', 'To find the rate where they are equal, set PV = PV.', 'No bank? Then you eat exactly what you earn: compare the utilities.'], [[6, 'a'], [6, 'b'], [6, 'c'], [6, 'd'], [5, 'c']]) + more('Should I invest?', '<p>Net present value = everything it pays minus everything it costs, in today’s money. If NPV > 0, do it.</p>') }),
];

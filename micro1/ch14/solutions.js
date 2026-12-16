// Problem set 11: every problem, every part, with the worked solution and the step that shows it.
// Each part: [letter, question, answer (html), step]
export const PS11 = [
  {
    n: 1, title: 'Holly\'s earplugs', step: 2,
    text: 'U(x, m) = 100x − x²/2 + m, where x is earplugs and m is money for other goods. Income $10,000.',
    parts: [
      ['a', 'Derive the demand and inverse demand for earplugs.',
        'Substitute m = 10,000 − px: U = 100x − x²/2 + 10,000 − px. FOC: 100 − x = p.<br>Inverse demand <b>p(x) = 100 − x</b>; demand <b>x(p) = 100 − p</b> (for p ≤ 100).', 2],
      ['b', 'The price rises from $50 to $70. Change in CS, split into R and T.',
        'At $50: x = 50. At $70: x = 30.<br>R = (70 − 50) × 30 = <b>$600</b> (paying more for the 30 she still buys).<br>'
        + 'T = ½ × (70 − 50) × (50 − 30) = <b>$200</b> (the 20 she stops buying).<br>ΔCS = R + T = <b>−$800</b>.', 2],
      ['c', 'Utility loss. Why does it equal ΔCS?',
        'Before: U = 100(50) − 50²/2 + (10,000 − 2,500) = 5,000 − 1,250 + 7,500 = <b>11,250</b>.<br>'
        + 'After: U = 100(30) − 30²/2 + (10,000 − 2,100) = 3,000 − 450 + 7,900 = <b>10,450</b>.<br>'
        + 'Loss = <b>800</b> = ΔCS, because utility is <b>quasilinear</b> in money: no income effect on x.', 2],
      ['d', 'Compensating and equivalent variations.', 'Quasilinear preferences, so <b>CV = EV = ΔCS = $800</b>.', 5],
    ],
  },
  {
    n: 2, title: 'Bernice\'s earrings', step: 4,
    text: 'u(x, y) = min{x, y}, x = pairs of earrings, y = dollars for other goods. Prices (p<sub>x</sub>, p<sub>y</sub>) = (2, 1), income 12.',
    parts: [
      ['a', 'Indifference curves, budget line and optimal bundle.', 'She buys x = y on 2x + y = 12: 3x = 12, so <b>(4, 4)</b>, u = 4.', 4],
      ['b', 'p<sub>x</sub> rises to $3, income unchanged. New bundle?', '3x + y = 12 with x = y: 4x = 12, so <b>(3, 3)</b>, u = 3.', 4],
      ['c', 'Original prices, just enough income to reach the new indifference curve: bundle and income?',
        'She needs (3, 3) at prices (2, 1): income 2·3 + 1·3 = <b>$9</b> (the red line).', 4],
      ['d', 'The most she would pay to avoid the price rise. CV or EV?', '12 − 9 = <b>$3</b>. This is the <b>equivalent variation</b> (measured at the old prices).', 4],
      ['e', 'New prices, just enough income to reach the original indifference curve: bundle and income?',
        'She needs (4, 4) at prices (3, 1): income 3·4 + 1·4 = <b>$16</b> (the black line).', 4],
      ['f', 'How much must her income rise to be as well off as before? CV or EV?', '16 − 12 = <b>$4</b>. This is the <b>compensating variation</b> (measured at the new prices).', 4],
      ['g', 'Demand x(p<sub>x</sub>, m), ΔCS for p<sub>x</sub> 2 → 3, and rank |EV|, |ΔCS|, |CV|.',
        'p<sub>x</sub>x + x = m, so <b>x = m/(p<sub>x</sub> + 1)</b>.<br>|ΔCS| = ∫₂³ 12/(p + 1) dp = 12 ln(4/3) ≈ <b>$3.45</b>.<br>'
        + '<b>|EV| = 3 &lt; |ΔCS| ≈ 3.45 &lt; |CV| = 4</b>.', 5],
    ],
  },
  {
    n: 3, title: 'Pablo\'s club', step: 3,
    text: 'U(x, y) = x + 10y − y²/2, $200 a week, p<sub>x</sub> = $1, p<sub>y</sub> = $5. Club members buy y for $1.',
    parts: [
      ['a', 'The most Pablo would pay to join.',
        'MU<sub>y</sub>/MU<sub>x</sub> = 10 − y = p<sub>y</sub>.<br>No club: y = 5, x = 200 − 25 = 175, U = 175 + 50 − 12.5 = <b>212.5</b>.<br>'
        + 'Club with fee F: y = 9, x = 191 − F, U = (191 − F) + 90 − 40.5 = <b>240.5 − F</b>.<br>240.5 − F = 212.5, so <b>F = $28 a week</b>.', 3],
      ['b', 'Demand for y; show (a) equals ΔCS.',
        'Demand <b>y = 10 − p<sub>y</sub></b>. Price 5 → 1: R = (5 − 1) × 5 = 20, T = ½ × 4 × (9 − 5) = 8, so ΔCS = <b>$28</b> = answer (a).', 3],
      ['c', 'Fee $20 a week: does he join? How many y? How much better off?', '28 &gt; 20, so <b>yes</b>. He buys <b>y = 9</b> and is <b>$8 a week</b> better off.', 3],
      ['d', 'Is (a) a compensating or an equivalent variation?',
        'Strictly a <b>compensating variation</b> (the most he would pay at the new club prices to keep his old utility). Quasilinear, so CV = EV = ΔCS = $28.', 3],
    ],
  },
  {
    n: 4, title: 'Cobb-Douglas, p<sub>y</sub> falls', step: 5,
    text: 'u(x, y) = xy, income $40, p<sub>x</sub> = $1, p<sub>y</sub> = $2. Then p<sub>y</sub> falls to $1.',
    parts: [
      ['a', 'Demand functions, initial and new bundles and utility.',
        'x = m/(2p<sub>x</sub>), y = m/(2p<sub>y</sub>).<br>Initial: <b>(20, 10)</b>, u = <b>200</b>. New: <b>(20, 20)</b>, u = <b>400</b>.', 5],
      ['b', 'Change in consumer\'s surplus.', 'y = 20/p<sub>y</sub>: ΔCS = ∫₁² 20/p dp = 20 ln 2 ≈ <b>$13.86</b>.', 5],
      ['c', 'Compensating variation.',
        'At new prices (1, 1), income m buys (m/2, m/2): m²/4 = 200, so m = 20√2 ≈ 28.28.<br><b>CV = 40 − 20√2 ≈ $11.72</b> (the most he would pay at the new prices).', 5],
      ['d', 'Equivalent variation.',
        'At old prices (1, 2), income m buys (m/2, m/4): m²/8 = 400, so m = 40√2 ≈ 56.57.<br><b>EV = 40√2 − 40 ≈ $16.57</b> (extra income at the old prices).', 5],
      ['e', 'Rank the three. Why do they differ?',
        '<b>CV ≈ 11.72 &lt; ΔCS ≈ 13.86 &lt; EV ≈ 16.57</b>. Cobb-Douglas is not quasilinear: y has an income effect, so a dollar is worth different amounts at different prices.', 5],
    ],
  },
  {
    n: 5, title: 'Tamar\'s concerts', step: 1,
    text: 'u(n, y) = v(n) + y with v(0…6) = 0, 12, 21, 27, 30, 31, 31.',
    parts: [
      ['a', 'Reservation prices r₁ … r₆.', 'r<sub>n</sub> = v(n) − v(n − 1): <b>12, 9, 6, 3, 1, 0</b>.', 1],
      ['b', 'Ticket $5: concerts, gross benefit, expenditure, net CS.',
        'r₃ = 6 ≥ 5 &gt; r₄ = 3: <b>3 concerts</b>. Gross benefit v(3) = <b>$27</b>, expenditure <b>$15</b>, CS = <b>$12</b>.', 1],
      ['c', 'Most she would pay for a festival card (tickets $5).', 'Her whole net surplus: <b>$12</b>.', 1],
      ['d', 'Price falls to $2: concerts and ΔCS, and where it comes from.',
        'r₄ = 3 ≥ 2 &gt; r₅ = 1: <b>4 concerts</b>. New CS = 30 − 8 = 22, so <b>ΔCS = $10</b>:<br>'
        + '3 × (5 − 2) = <b>$9</b> on the 3 concerts she already attended (R) + 3 − 2 = <b>$1</b> on the 4th (T).', 1],
      ['e', 'CV and EV of the price fall, compared with ΔCS.', 'Quasilinear, so <b>CV = EV = ΔCS = $10</b>.', 1],
    ],
  },
  {
    n: 6, title: 'The honey market', step: 7,
    text: 'Demand Q<sub>d</sub> = 100 − p, supply Q<sub>s</sub> = p − 20 (p ≥ 20). Q in thousand kg, p in Lari; surpluses in thousand Lari.',
    parts: [
      ['a', 'Equilibrium, CS, PS and gains to trade.',
        '100 − p = p − 20: <b>p₀ = 60, Q₀ = 40</b>.<br>CS = ½(100 − 60)(40) = <b>800</b>, PS = ½(60 − 20)(40) = <b>800</b>, total <b>1,600</b>.', 6],
      ['b', 'Tax of 20 Lari per unit: p<sub>d</sub>, p<sub>s</sub>, Q, surpluses, revenue, DWL. Who bears it?',
        'p<sub>d</sub> − p<sub>s</sub> = 20 and 100 − p<sub>d</sub> = p<sub>s</sub> − 20: <b>p<sub>d</sub> = 70, p<sub>s</sub> = 50, Q = 30</b>.<br>'
        + 'CS = ½(30)(30) = <b>450</b>, PS = <b>450</b>, revenue = 20 × 30 = <b>600</b>, DWL = ½(20)(10) = <b>100</b>.<br>'
        + 'Shared <b>equally</b>, 10 Lari each: demand and supply have equal slopes.', 7],
      ['c', 'Price floor of 70 (lowest-cost producers supply): surpluses, DWL, who gains?',
        'Buyers take Q = 100 − 70 = <b>30</b>; the 30th unit costs 50.<br>CS = <b>450</b> (−350). PS = ½(50 − 20)(30) + (70 − 50)(30) = 450 + 600 = <b>1,050</b> (+250).<br>'
        + 'DWL = <b>100</b>. Producers gain at consumers\' expense.', 7],
      ['d', 'Price ceiling of 50: supply, p<sub>e</sub>, coupon price, surpluses, DWL. Why could the DWL be larger?',
        'Supplied Q = 50 − 20 = <b>30</b>. Effective price p<sub>e</sub> = 100 − 30 = <b>70</b>; a ration coupon sells for 70 − 50 = <b>20 Lari/kg</b>.<br>'
        + 'PS = <b>450</b>; CS = 450 + 600 = <b>1,050</b> if the highest-value buyers get the honey; DWL = <b>100</b>, a lower bound.<br>'
        + 'If honey goes by queues or at random, not to those who value it most, more surplus is wasted.', 7],
    ],
  },
];

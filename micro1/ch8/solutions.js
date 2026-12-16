// Problem set 7: every problem, every part, with the worked solution and the step that shows it.
// Each part: [letter, question, answer (html), step]
export const PS = [
  {
    n: 1, title: 'Tekla, linear demand', step: 5,
    text: 'x(p<sub>x</sub>, m) = 0.05m − 5.15p<sub>x</sub>, m = $419, p<sub>x</sub> = $3, p<sub>y</sub> = $1. The price of x rises to $4.',
    parts: [
      ['a', 'Change in demand for x due to the income and substitution effects.',
        'x* = 0.05(419) − 5.15(3) = 20.95 − 15.45 = <b>5.5</b>; x** = 20.95 − 20.60 = <b>0.35</b>; Δx = <b>−5.15</b>.<br>'
        + 'Compensated income m′ = 419 + 5.5(4 − 3) = <b>424.5</b>; x<sub>s</sub> = 0.05(424.5) − 5.15(4) = <b>0.625</b>.<br>'
        + 'Substitution effect Δx<sup>s</sup> = 0.625 − 5.5 = <b>−4.875</b>; income effect Δx<sup>n</sup> = 0.35 − 0.625 = <b>−0.275</b>.', 5],
      ['b', 'Is x normal or inferior? Do the two effects work in the same direction?',
        '∂x/∂m = 0.05 &gt; 0: <b>normal</b>. Both effects are negative, so they work in the <b>same direction</b>.', 3],
      ['c', 'Verify the income effect with the Slutsky equation, from ∂x/∂m.',
        'Δx<sup>n</sup> = −(∂x/∂m)·Δm = −0.05 × 5.5 = <b>−0.275</b>, as in (a).', 5],
    ],
  },
  {
    n: 2, title: 'Cobb-Douglas, Slutsky and Hicks', step: 5,
    text: 'u(x₁, x₂) = x₁<sup>1/3</sup>x₂<sup>2/3</sup>, m = 15, p₁ = 2, p₂ = 1. Then p₁ rises to 4.',
    parts: [
      ['a', 'Optimal bundle.', 'x₁ = m/(3p₁), x₂ = 2m/(3p₂): <b>x₁* = 2.5, x₂* = 10</b>.', 5],
      ['b', 'Slutsky substitution effect on good 1 (p₁: 2 → 4).',
        'm′ = 4(2.5) + 1(10) = <b>20</b>; x₁<sub>s</sub> = 20/12 = 5/3 ≈ 1.667; Δx₁<sup>s</sup> = 5/3 − 2.5 = <b>−5/6 ≈ −0.833</b>.', 5],
      ['c', 'Income effect on good 1.', 'x₁** = 15/12 = <b>1.25</b> (x₂** = 10); Δx₁<sup>n</sup> = 1.25 − 5/3 = <b>−5/12 ≈ −0.417</b>.', 5],
      ['d', 'Change in utility.', 'u* = 250<sup>1/3</sup> ≈ <b>6.300</b>; u** = 125<sup>1/3</sup> = <b>5</b>; Δu ≈ <b>−1.300</b>.', 5],
      ['e', 'Hicksian decomposition; compare with (b) and (c).',
        'At (4, 1): x₁ = m<sub>h</sub>/12, x₂ = 2m<sub>h</sub>/3, so u = m<sub>h</sub>/3 = 250<sup>1/3</sup>: <b>m<sub>h</sub> = 3·250<sup>1/3</sup> ≈ 18.899</b>.<br>'
        + 'x₁<sub>h</sub> ≈ 1.575. Hicks SE ≈ 1.575 − 2.5 = <b>−0.925</b> (bigger than Slutsky −0.833, since m<sub>h</sub> &lt; m′); Hicks IE ≈ 1.25 − 1.575 = <b>−0.325</b>.', 6],
      ['f', 'Slutsky exercise with u = 2x₁<sup>0.5</sup> + x₂<sup>0.5</sup>.',
        'MRS = 2√(x₂/x₁) = p₁/p₂ ⇒ x₂ = p₁²x₁/(4p₂²), so x₁ = m/(p₁ + p₁²/(4p₂)).<br>'
        + 'At (2, 1, 15): <b>(5, 5)</b>. At (4, 1, 15): <b>(1.875, 7.5)</b>. m′ = 4(5) + 5 = 25 ⇒ x₁<sub>s</sub> = 25/8 = 3.125.<br>'
        + 'SE = 3.125 − 5 = <b>−1.875</b>; IE = 1.875 − 3.125 = <b>−1.25</b>.', 5],
    ],
  },
  {
    n: 3, title: 'A tax on cigarettes', step: 4,
    text: 'u = ln C + G, income 10, both prices 1.',
    parts: [
      ['a', 'Consumption and utility with no intervention.', '1/C = p<sub>C</sub>/p<sub>G</sub> = 1: <b>C* = 1, G* = 9</b>, u* = ln 1 + 9 = <b>9</b>.', 4],
      ['b', 'Fall in C with a unit tax t = 1; substitution and income effects.',
        'p<sub>C</sub> = 2: C** = <b>0.5</b>, G** = 9, a fall of <b>0.5</b>.<br>m′ = 2(1) + 9 = 11 ⇒ C<sub>s</sub> = 0.5. SE = <b>−0.5</b>, IE = <b>0</b> (quasilinear).', 4],
      ['c', 'The transfer that just keeps utility at its old level.',
        'With income 10 + T: C = 0.5, G = 9 + T. ln 0.5 + 9 + T = 9 ⇒ <b>T = ln 2 ≈ 0.693</b>.', 4],
      ['d', 'Effect of the tax plus transfer on G and on utility.', 'G rises from 9 to <b>9 + ln 2 ≈ 9.693</b>; utility stays at <b>9</b>.', 4],
      ['e', 'Compare with the transfer that buys the old bundle, and with tax revenue. Which is Slutsky, which Hicks?',
        'Hicks (same utility): <b>ln 2 ≈ 0.693</b>. Slutsky (old bundle affordable): 11 − 10 = <b>1</b>. Tax revenue: 1 × 0.5 = <b>0.5</b>.<br>'
        + 'Revenue 0.5 &lt; Hicks 0.693 &lt; Slutsky 1.', 6],
    ],
  },
  {
    n: 4, title: 'George moves to Paris', step: 6,
    text: 'George eats Italian (x<sub>I</sub>) and French (x<sub>F</sub>) food. Italian food is cheaper in Rome, French food in Paris. What salary gets him to move?',
    parts: [
      ['a', 'Strictly convex preferences: why the boss can pay less than the cost of his Rome bundle in Paris.',
        'A Paris line through the Rome bundle is flatter (French food is relatively cheaper), so it <b>cuts</b> his indifference curve: he could do strictly better. '
        + 'The boss can shift it in until it is just <b>tangent</b>: a salary below the Slutsky one.', 6],
      ['b', 'Perfect complements: why the boss must pay for the Rome bundle.',
        'With L-shaped curves the only way to reach the old curve is through its <b>kink</b>, the Rome bundle itself, so he must afford exactly that bundle.', 6],
      ['c', 'Numbers: salary 60, Rome prices (1, 3), Paris prices (3, 2), for u = x<sub>I</sub>x<sub>F</sub> and u = min{x<sub>I</sub>, x<sub>F</sub>}.',
        '<b>u = x<sub>I</sub>x<sub>F</sub>:</b> Rome bundle (30, 10), u = 300. Keep the habits (Slutsky): 3(30) + 2(10) = <b>110</b> (+50). '
        + 'Lowest salary to move (Hicks): (m/6)(m/4) = 300 ⇒ m = 60√2 ≈ <b>84.85</b> (+24.85).<br>'
        + '<b>u = min:</b> Rome bundle (15, 15); both salaries = (3 + 2)(15) = <b>75</b> (+15).', 6],
    ],
  },
  {
    n: 5, title: 'Charlie\'s bananas', step: 6,
    text: 'U = x<sub>A</sub>x<sub>B</sub>, p<sub>A</sub> = $1, p<sub>B</sub> = $2, m = $40. The price of bananas falls to $1.',
    parts: [
      ['a', 'Consumption before and after.', 'x = m/(2p). Before: <b>(20, 10)</b>. After: <b>(20, 20)</b>.', 6],
      ['b', 'Slutsky decomposition for bananas and for apples.',
        'm′ = 20 + 10 = <b>30</b> ⇒ (15, 15).<br>Bananas: SE = 15 − 10 = <b>+5</b>, IE = 20 − 15 = <b>+5</b>.<br>Apples: SE = 15 − 20 = <b>−5</b>, IE = 20 − 15 = <b>+5</b> (total 0).', 6],
      ['c', 'Hicksian decomposition for bananas.',
        'U* = 200. At (1, 1): x<sub>A</sub> = x<sub>B</sub> = √200 ≈ 14.142.<br>Hicks SE = <b>+4.142</b>; Hicks IE = 20 − 14.142 = <b>+5.858</b>.', 6],
      ['d', 'Why is the Slutsky substitution effect larger?',
        'The Slutsky line goes through the old bundle (m′ = 30); the Hicks line only reaches the old curve (m<sub>h</sub> = 20√2 ≈ 28.28). '
        + 'More income and bananas are normal, so <b>15 &gt; 14.142</b>.', 6],
      ['e', 'Check the Slutsky equation in derivative form at the original prices.',
        '∂x<sub>B</sub>/∂p<sub>B</sub> = −m/(2p<sub>B</sub>²) = <b>−5</b>. ∂x<sub>B</sub><sup>s</sup>/∂p<sub>B</sub> = −p<sub>A</sub>x̄<sub>A</sub>/(2p<sub>B</sub>²) = <b>−2.5</b>; '
        + '−(∂x<sub>B</sub>/∂m)x̄<sub>B</sub> = −(1/4)(10) = <b>−2.5</b>. Sum −5 ✓.', 6],
    ],
  },
  {
    n: 6, title: 'Maude\'s flowers', step: 4,
    text: 'Income $120; delphiniums (d) and hollyhocks (h) are perfect substitutes 1:1. p<sub>d</sub> = $4, p<sub>h</sub> = $5.',
    parts: [
      ['a', 'p<sub>d</sub> falls to $3: does she buy more? Income vs substitution effect.',
        'Before (30, 0); after <b>(40, 0)</b>: yes, 10 more. m′ = 3(30) = 90 ⇒ d<sub>s</sub> = 30.<br>SE = <b>0</b>, IE = <b>+10</b>.', 4],
      ['b', 'Instead p<sub>h</sub> falls to $3 (p<sub>d</sub> = 4).',
        'She switches to <b>(0, 40)</b>. Pivoting through (30, 0) leaves m′ = 120, so (d<sub>s</sub>, h<sub>s</sub>) = (0, 40).<br>'
        + 'SE: Δd = <b>−30</b>, Δh = <b>+40</b>; IE = <b>0</b>.', 4],
      ['c', 'Perfect complements 1:1, repeat (a). General conclusion?',
        'Before: 9d = 120 ⇒ <b>13.33</b> each. After: 8d = 120 ⇒ <b>15</b> each. SE = <b>0</b>, IE = <b>+1.67</b>.<br>'
        + 'Perfect complements: SE always 0. Perfect substitutes: pure income effect if she stays at the same corner, pure substitution if she switches.', 4],
    ],
  },
  {
    n: 7, title: 'Agatha on the Orient Express', step: 3,
    text: '1,500 miles; first class 20¢/mile, second class 10¢/mile; $200 for tickets. She travels first class as much as she can afford.',
    parts: [
      ['a', 'Miles by second class.', 'm₁ + m₂ = 1500 and 0.20m₁ + 0.10m₂ = 200 ⇒ m₁ = <b>500</b>, <b>m₂ = 1,000</b>.', 3],
      ['b', 'Second class falls to 5¢. Miles now? Normal, inferior or Giffen?',
        '0.20m₁ + 0.05(1500 − m₁) = 200 ⇒ m₁ = <b>833.33</b>, m₂ = <b>666.67</b>. The price fell and so did m₂: <b>Giffen</b> (hence inferior).', 3],
      ['c', 'She loses just enough money to afford her old tickets. How much? Second-class miles then?',
        'm′ = 0.20(500) + 0.05(1000) = $150: she loses <b>$50</b>. At $150: m₁ = 500, <b>m₂ = 1,000</b>.', 3],
      ['d', 'Slutsky decomposition. Why is the substitution effect zero?',
        'SE = 1000 − 1000 = <b>0</b>; IE = 666.67 − 1000 = <b>−333.33</b>. She must travel exactly 1,500 miles, so with compensated income there is no room to substitute.', 3],
    ],
  },
];

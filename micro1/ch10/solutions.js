// Problem set 9: every problem, every part, with the worked solution and the step that shows it.
// Each part: [letter, question, answer (html), step]
export const PS = [
  {
    n: 1, title: 'Nickleby, r 10% → 20%', step: 3,
    text: 'Income $2,000 this year and $1,100 next year; borrow and lend at 10%; no inflation.',
    parts: [
      ['a', 'Present and future value of the endowment; the budget line through E.',
        'PV = 2000 + 1100/1.10 = <b>$3,000</b>; FV = 1.10(2000) + 1100 = <b>$3,300</b>. The line passes through E = (2000, 1100) with intercepts (3000, 0) and (0, 3300), slope −1.10.', 1],
      ['b', 'Budget equation.', '<b>C₁ + C₂/1.10 = 3,000</b> (or 1.10C₁ + C₂ = 3,300).', 1],
      ['c', 'U = C₁<sup>0.6</sup>C₂<sup>0.4</sup>: optimal bundle A. Borrow or save, and how much?',
        'C₁* = 0.6 × 3000 = <b>1,800</b>; C₂* = 0.4 × 3300 = <b>1,320</b>. 1,800 &lt; 2,000: he <b>saves $200</b>.', 1],
      ['d', 'New budget line at 20%; where can his new choice not be?',
        'The line pivots around E to slope −1.20: PV′ = 2,916.67, FV′ = 3,500. The part <b>right of E</b> (C₁ ≥ 2000) is ruled out: '
        + 'those bundles were inside his old budget set and he chose A instead.', 3],
      ['e', 'Optimal choice at 20%. Borrow or save?', 'C₁** = 0.6 × 2,916.67 = <b>1,750</b>; C₂** = 0.4 × 3500 = <b>1,400</b>. He <b>saves $250</b>.', 3],
      ['f', 'Better or worse off? First without the utility function, then check.',
        '<b>Better off</b>: A is still affordable (1.2 × 1800 + 1320 = 3,480 &lt; 3,500) and he chose something else. '
        + 'Check: U(1800, 1320) ≈ <b>1,589.99</b> &lt; U(1750, 1400) ≈ <b>1,600.57</b>.', 4],
      ['g', 'Future-value form: substitution, ordinary income and endowment income effects on C₁.',
        'p₁ = 1 + r: 1.1 → 1.2. m′ = 1.2(1800) + 1320 = 3,480 ⇒ C₁<sub>s</sub> = <b>1,740</b>. At m = 3,300: C₁ = <b>1,650</b>.<br>'
        + 'SE = <b>−60</b>, ordinary IE = <b>−90</b>, endowment IE = <b>+100</b>, total = <b>−50</b>.', 3],
    ],
  },
  {
    n: 2, title: 'True or false: savers and borrowers', step: 4,
    text: 'Decide whether each statement is true or false, using the Slutsky decomposition or the budget lines.',
    parts: [
      ['a', 'If c₁ and c₂ are normal, a higher interest rate makes a saver save more.',
        '<b>False.</b> The substitution effect raises saving, but a saver gets richer (endowment income effect), which raises normal c₁ and lowers saving. They oppose each other.', 4],
      ['b', 'If c₁ and c₂ are normal, a higher interest rate makes a saver consume more in period 2.',
        '<b>True.</b> c₂ becomes relatively cheaper (substitution) and the saver is richer (income): both raise c₂.', 4],
      ['c', 'If c₁ is normal, a higher interest rate makes a borrower consume less in period 1.',
        '<b>True.</b> The substitution effect is negative, and since m₁ − c₁ &lt; 0 and c₁ is normal, the income effect is negative too.', 4],
      ['d', 'A lender is necessarily made worse off by a fall in the interest rate.',
        '<b>False.</b> If she stays a lender she is worse off. But if r falls enough she may become a borrower, choosing outside the old budget set, and could even be better off.', 4],
    ],
  },
  {
    n: 3, title: 'David and inflation', step: 6,
    text: 'U = min{c₁, c₂}; earns $147 now and $63 next period; r = 10%; p₁ = 1.',
    parts: [
      ['a', 'No inflation: does he lend or borrow, and how much?', '1.10c + c = 1.10(147) + 63 ⇒ 2.10c = 224.7 ⇒ <b>c = 107</b>. He <b>lends $40</b>.', 6],
      ['b', '10% inflation, same nominal rate and incomes: real rate? Lending now?',
        'ρ = 1.10/1.10 − 1 = <b>0%</b>. c₁ + c₂ = 147 + 63/1.10 = 204.27 ⇒ <b>c ≈ 102.14</b>. He <b>lends $44.86</b>.', 6],
      ['c', 'The real return fell but he saves more. Why?',
        'Perfect complements: the <b>substitution effect is zero</b>. Inflation shrinks the real value of his fixed $63: a negative income effect cuts c₁ (107 → 102.14), so saving rises.', 6],
      ['d', 'Period-2 income indexed to $69.3: how much does he lend?', 'Real m₂ = 69.3/1.10 = 63 ⇒ c₁ + c₂ = 210 ⇒ <b>c = 105</b>. He <b>lends $42</b>.', 6],
    ],
  },
  {
    n: 4, title: 'Holly, √c₁ + 0.87√c₂', step: 5,
    text: 'U = c₁<sup>0.5</sup> + 0.87c₂<sup>0.5</sup>; period-2 income is twice period-1 income; no inflation.',
    parts: [
      ['a', 'At what interest rate does she consume the same in both periods?',
        'MRS: (1/0.87)√(c₂/c₁) = 1 + r. With c₁ = c₂: 1 + r = 1/0.87 ≈ 1.1494 ⇒ <b>r ≈ 14.94%</b>.', 5],
      ['b', 'Does (a) depend on her incomes? What does 0.87 measure?', '<b>No.</b> 0.87 is her <b>discount factor</b>: her patience, the weight on period-2 utility.', 5],
      ['c', 'At that rate, borrower or lender? How much, as a fraction of m₁?',
        'c(1 + 0.87) = m₁(1 + 1.74) ⇒ c₁ = (2.74/1.87)m₁ ≈ <b>1.465m₁</b> &gt; m₁: a <b>borrower</b> of about <b>0.465m₁</b>.', 5],
      ['d', 'At r = 10%, does she consume more in period 1 or 2?', '√(c₂/c₁) = 0.87 × 1.10 = 0.957 &lt; 1 ⇒ c₂ = 0.916c₁: <b>more in period 1</b>.', 5],
    ],
  },
  {
    n: 5, title: 'The mountain village', step: 7,
    text: 'Harvest 3,000 bushels now and 1,100 next year; U = c₁<sup>0.6</sup>c₂<sup>0.4</sup>; rats eat 10% of stored grain.',
    parts: [
      ['a', 'Storage only: consumption this year and next, and what the rats eat.',
        'Budget (c₁ ≤ 3000): c₂ = 1100 + 0.9(3000 − c₁) ⇒ 0.9c₁ + c₂ = 3,800.<br>'
        + 'c₁* = 0.6 × 3800/0.9 = <b>2,533.33</b>; c₂* = 0.4 × 3800 = <b>1,520</b>. Stored 466.67, rats eat <b>46.67</b>.', 7],
      ['b', 'A road: trade at $1 a bushel, borrow and lend at 10%. New consumption?',
        '1.1c₁ + c₂ = 1.1(3000) + 1100 = 4,400 ⇒ c₁ = 0.6 × 4400/1.1 = <b>2,400</b>; c₂ = 0.4 × 4400 = <b>1,760</b>.', 7],
      ['c', 'Better off with the road?',
        '<b>Yes</b>: the new budget line lies outside the old set everywhere except at the endowment. U ≈ <b>2,065.16</b> before vs <b>2,119.98</b> after.', 7],
    ],
  },
  {
    n: 6, title: 'Nino\'s two jobs', step: 2,
    text: 'Job A: $120 now, $110 next year. Job B (trainee): $20 now, $225 next year. U = c₁<sup>0.6</sup>c₂<sup>0.4</sup>.',
    parts: [
      ['a', 'Present values at 10% and 25%. Which is higher?',
        'At 10%: PV<sub>A</sub> = <b>$220</b>, PV<sub>B</sub> ≈ <b>$224.55</b>: B. At 25%: PV<sub>A</sub> = <b>$208</b>, PV<sub>B</sub> = <b>$200</b>: A.', 2],
      ['b', 'At what rate are they equal?', '100 = 115/(1 + r) ⇒ <b>r = 15%</b>.', 2],
      ['c', 'At 10%: plans and utility under each job. Which does she prefer, and why regardless of utility?',
        'A: c = (<b>132, 96.80</b>), U ≈ <b>116.60</b>, borrows $12. B: c ≈ (<b>134.73, 98.80</b>), U ≈ <b>119.01</b>, borrows $114.73.<br>'
        + 'She prefers <b>B</b>: a higher PV shifts the whole budget line out, whatever her preferences.', 7],
      ['d', 'No borrowing or lending: which job?', 'She consumes her incomes: U<sub>A</sub> ≈ <b>115.90</b> &gt; U<sub>B</sub> ≈ <b>52.66</b>, so <b>A</b>. Capital markets let people take higher-PV options like training.', 7],
    ],
  },
  {
    n: 7, title: 'Ana and patience', step: 5,
    text: 'u = ln c₁ + δ ln c₂, 0 &lt; δ ≤ 1; m₁ = 100, m₂ = 99; no inflation.',
    parts: [
      ['a', 'Optimal c₁, c₂ and saving as functions of m₁, m₂, r, δ.',
        'c₂ = δ(1 + r)c₁ ⇒ <b>c₁ = (m₁ + m₂/(1 + r))/(1 + δ)</b>, <b>c₂ = δ((1 + r)m₁ + m₂)/(1 + δ)</b>, <b>s = (δm₁ − m₂/(1 + r))/(1 + δ)</b>.', 5],
      ['b', 'δ = 0.9: threshold rate r*.', 's = 0 ⇒ 1 + r* = 99/(0.9 × 100) = 1.10 ⇒ <b>r* = 10%</b>.', 5],
      ['c', 'δ = 0.9: plans and saving at r = 0 and r = 20%.',
        'r = 0: c ≈ (<b>104.74, 94.26</b>), s ≈ <b>−4.74</b> (borrower). r = 20%: c ≈ (<b>96.05, 103.74</b>), s ≈ <b>+3.95</b> (lender).', 5],
      ['d', 'δ = 1: saving at 10% and the new threshold.', 'c₁ = 0.5(100 + 90) = 95 ⇒ <b>s = 5</b>. 1 + r* = 0.99 ⇒ <b>r* = −1%</b>.', 5],
      ['e', 'Does saving rise with r? And with m₂ = 0?',
        '<b>Yes</b>: ∂s/∂r = m₂/((1 + δ)(1 + r)²) &gt; 0 when m₂ &gt; 0. With m₂ = 0, s = δm₁/(1 + δ) is <b>constant</b>: substitution and endowment income effects cancel exactly.', 5],
    ],
  },
];

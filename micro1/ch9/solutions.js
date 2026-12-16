// Problem set 8: every problem, every part, with the worked solution and the step that shows it.
// Each part: [letter, question, answer (html), step]
export const PS = [
  {
    n: 1, title: 'Mario\'s garden', step: 2,
    text: 'Eggplant and tomatoes are perfect complements 1:1. Endowment 30 lb eggplant, 10 lb tomatoes; both cost $5/lb.',
    parts: [
      ['a', 'Value of the endowment.', 'm = 5(30) + 5(10) = <b>$200</b>.', 2],
      ['b', 'Budget line, bundle A, net demands.',
        '5x<sub>e</sub> + 5x<sub>t</sub> = 200, through (30, 10). x<sub>e</sub> = x<sub>t</sub>: 10x = 200 ⇒ <b>A = (20, 20)</b>.<br>'
        + 'Net demands: eggplant 20 − 30 = <b>−10</b> (sells 10), tomatoes 20 − 10 = <b>+10</b> (buys 10).', 2],
      ['c', 'Tomatoes rise to $15 before he trades: endowment value, budget, bundle.',
        'm″ = 5(30) + 15(10) = <b>$300</b>; line 5x<sub>e</sub> + 15x<sub>t</sub> = 300 pivots around (30, 10). 20x = 300 ⇒ <b>(15, 15)</b>.', 2],
      ['d', 'He had sold everything for $200 cash first. Bundle now?', 'Line 5x<sub>e</sub> + 15x<sub>t</sub> = 200: 20x = 200 ⇒ <b>(10, 10)</b>.', 2],
      ['e', 'Tomatoes: substitution, ordinary income, endowment income and total effects.',
        'm′ = 5(20) + 15(20) = 400 ⇒ x<sub>t,s</sub> = 20. SE = <b>0</b>; ordinary IE = 10 − 20 = <b>−10</b>; endowment IE = 15 − 10 = <b>+5</b>; total = <b>−5</b> lb.', 3],
      ['f', 'His endowment rose from $200 to $300. Better or worse off?',
        '<b>Worse off</b>: utility 20 → 15. He was a net <b>buyer</b> of tomatoes (+10), so the cost of his bundle rose more than his endowment income.', 4],
    ],
  },
  {
    n: 2, title: 'Lucetta\'s gifts', step: 1,
    text: 'U = ab, p<sub>A</sub> = 1, p<sub>B</sub> = 2. Admirers give her 100 A and 200 B.',
    parts: [
      ['a', 'Budget line and endowment E.', 'm = 100 + 2(200) = <b>500</b>: <b>a + 2b = 500</b>, through E = (100, 200).', 1],
      ['b', 'Gross demands.', 'a* = 500/2 = <b>250</b>, b* = 500/4 = <b>125</b>.', 1],
      ['c', 'Net demands.', 'A: 250 − 100 = <b>+150</b> (net buyer); B: 125 − 200 = <b>−75</b> (net seller).', 1],
      ['d', 'p<sub>B</sub> falls to 1 before she trades. Optimal bundle?', 'm″ = 100 + 200 = 300 ⇒ <b>(150, 150)</b>.', 2],
      ['e', 'She had sold her gifts for money first. Optimal bundle?', 'm = 500 at (1, 1) ⇒ <b>(250, 250)</b>.', 2],
      ['f', 'Why does it matter whether she held goods or money?',
        'Holding goods ties her income to prices: the fall in p<sub>B</sub> cuts her endowment value from 500 to 300. Cash keeps her income at 500.', 2],
      ['g', 'Substitution, ordinary income and endowment income effects on B (p<sub>B</sub>: 2 → 1).',
        'm′ = 250 + 125 = 375 ⇒ b<sub>s</sub> = <b>187.5</b>. SE = <b>+62.5</b>; ordinary IE = 250 − 187.5 = <b>+62.5</b>; endowment IE = 150 − 250 = <b>−100</b>; total = <b>+25</b>.', 3],
      ['h', 'Utility before and after in (d) and (e). Who gains from a price fall?',
        'Before 250 × 125 = <b>31,250</b>; (d) goods: 150 × 150 = <b>22,500</b> (worse); (e) cash: 250 × 250 = <b>62,500</b> (better).<br>'
        + '<b>Net buyers</b> gain from a price fall; net sellers lose.', 4],
    ],
  },
  {
    n: 3, title: 'Wendy and Mac', step: 8,
    text: 'U = cr, 80 hours, p<sub>c</sub> = 1. Mac earns $5/h. Wendy earns $4/h for the first 40 hours and $6/h after that.',
    parts: [
      ['a', 'Mac\'s hours.', 'Full income 5(80) = 400; r* = 400/10 = 40 ⇒ <b>L = 40 hours</b> (c = 200).', 7],
      ['b', 'Wendy\'s budget line.', 'Up to 40 hours (40 ≤ r ≤ 80): <b>c + 4r = 320</b>. Overtime (r &lt; 40): c = 160 + 6(40 − r): <b>c + 6r = 400</b>.', 8],
      ['c', 'Wendy\'s hours.',
        'Base segment: r = 40 (the kink). Overtime segment: r* = 400/12 = 33.33 &lt; 40, feasible: c = 200, <b>L = 46.67 hours</b>.<br>'
        + 'U = 200 × 33.33 = 6,666.67 &gt; 6,400 at the kink.', 8],
      ['d', 'Who has the better job?', 'U<sub>Mac</sub> = 200 × 40 = <b>8,000</b> &gt; U<sub>Wendy</sub> = <b>6,666.67</b>: <b>Mac</b>.', 8],
      ['e', 'Overtime wage that makes Wendy\'s job as good as Mac\'s.',
        'Overtime line c + w r = 160 + 40w ⇒ c = 80 + 20w, r = 80/w + 20. Set (80 + 20w)(80/w + 20) = 8,000 ⇒ w² − 12w + 16 = 0 ⇒ '
        + '<b>w = 6 + 2√5 ≈ $10.47</b> (r = 27.64 &lt; 40, on the overtime segment).', 8],
    ],
  },
  {
    n: 4, title: 'Dudley, quasilinear leisure', step: 7,
    text: 'U = C − (12 − R)², 16 hours, nonlabor income $20, p = 1.',
    parts: [
      ['a', 'Zero wage: leisure?', 'C = 20, so maximise −(12 − R)²: <b>R = 12</b> (works 4 hours).', 7],
      ['b', 'Wage $10: hours worked?', 'C = 180 − 10R; dU/dR = −10 + 2(12 − R) = 0 ⇒ R = 7 ⇒ <b>L = 9 hours</b>.', 7],
      ['c', '20% income tax on all income: hours?', 'Net wage 8, net nonlabor income 16. −8 + 2(12 − R) = 0 ⇒ R = 8 ⇒ <b>L = 8 hours</b>.', 7],
      ['d', 'No tax, nonlabor income falls to $5: hours?', '<b>Still 9 hours</b>: utility is quasilinear in C, so there is no income effect on leisure.', 7],
      ['e', 'Labor supply as a function of the after-tax wage. Does it bend backward?',
        'R* = 12 − w/2, so <b>L = 4 + w/2</b> for 0 ≤ w ≤ 24 and L = 16 above. It <b>never bends backward</b>: no income effect on leisure.', 7],
    ],
  },
  {
    n: 5, title: 'El Hodiri: the economics of sleeping', step: 7,
    text: 'u = x²s, x = w(24 − s), where s is hours of sleep.',
    parts: [
      ['a', 'Does optimal sleep rise, fall or stay the same as w rises?', '<b>Stays the same.</b>', 7],
      ['b', 'Best hours of sleep.', 'Full income 24w; Cobb-Douglas gives sleep 1/3 of it: <b>s* = 8 hours</b>.', 7],
      ['c', 'Explain (a) with the substitution and endowment income effects.',
        'A higher wage makes sleep dearer (substitution effect: less sleep) but raises the value of the 24-hour endowment (endowment income effect: more sleep). '
        + 'With Cobb-Douglas and no other income they <b>cancel exactly</b>.', 7],
      ['d', 'With nonlabor income M &gt; 0: optimal sleep?',
        's* = (24w + M)/(3w) = <b>8 + M/(3w)</b>: rises with M, falls with w.', 7],
    ],
  },
  {
    n: 6, title: 'Nodar\'s vineyard', step: 5,
    text: 'ω = 100 bottles a month, m = 100p, demand x = 0.05m − 2p, p = 10.',
    parts: [
      ['a', 'How much wine does he drink? Net buyer or seller?', 'm = 1,000 ⇒ x* = 50 − 20 = <b>30 bottles</b>: a net <b>seller</b> (sells 70).', 5],
      ['b', 'Price rises to 12: substitution, ordinary income and endowment income effects.',
        'm′ = 1000 + 30(2) = 1060 ⇒ x<sub>s</sub> = 53 − 24 = <b>29</b>. x(12, 1000) = <b>26</b>. m″ = 1,200 ⇒ x** = 60 − 24 = <b>36</b>.<br>'
        + 'SE = <b>−1</b>, ordinary IE = <b>−3</b>, endowment IE = <b>+10</b>, total = <b>+6</b> bottles.', 6],
      ['c', 'More or less wine? What if his income were a fixed $1,000?', 'With wine income he drinks <b>more</b> (30 → 36). With fixed $1,000 he would drink <b>less</b> (30 → 26).', 5],
      ['d', 'Check with the Slutsky equation with an endowment at p = 10.',
        'Directly x = 5p − 2p = 3p ⇒ dx/dp = <b>3</b>. ∂x<sup>s</sup>/∂p = −2 + 30(0.05) = −0.5; (ω − x)∂x/∂m = 70(0.05) = +3.5. Sum <b>3</b> ✓.', 6],
    ],
  },
  {
    n: 7, title: 'George and the welfare programs', step: 8,
    text: 'George earns $5/h, 80 hours, no other income, U = CR.',
    parts: [
      ['a', 'No program.', 'C + 5R = 400 ⇒ R = 40, <b>L = 40 hours</b> (C = 200, U = 8,000).', 8],
      ['b', '$100 lump sum; labor income above $100 taxed 50%.',
        'Kink at L = 20 (R = 60, C = 200). First segment C + 5R = 500 wants R = 50 &lt; 60; second segment C + 2.5R = 350 wants R = 70 &gt; 60. '
        + 'Both push to the kink: <b>L = 20 hours</b> (U = 12,000).', 8],
      ['c', '$100 only if he does not work; wages taxed 50%.',
        'Not working: C = 100, R = 80, U = <b>8,000</b>. Working: C + 2.5R = 200 ⇒ R = 40, C = 100, U = <b>4,000</b>. He chooses <b>L = 0</b>.', 8],
      ['d', 'Which program discourages work most?', '<b>Program (c)</b>: hours fall from 40 to 0, because any work loses the whole $100 and wages are taxed 50%.', 8],
    ],
  },
  {
    n: 8, title: 'US manufacturing hours, 1890–1983', step: 7,
    text: 'Hourly wages (1983 $) rise from 1.89 to 10.74; weekly hours fall from 59.0 to about 40.',
    parts: [
      ['a', 'Plot the labor supply curve.', 'Hours fall as wages rise from $1.89 to $3.69, then stay near <b>40 hours</b> above about $4.', 7],
      ['b', 'Explain the shape below and above about $4.',
        'Below $4 the curve <b>bends backward</b>: the endowment income effect (more leisure as income rises) beats the substitution effect. '
        + 'Above $4 the two roughly <b>balance</b>, so hours stay near 40.', 7],
      ['c', '1890–1909: wages +39%, earnings only +20%. Do earnings overstate or understate the gain in well-being?',
        '<b>Understate</b>: workers took part of the gain as <b>8 more hours of leisure</b> a week (59.0 → 51.0).', 7],
    ],
  },
];

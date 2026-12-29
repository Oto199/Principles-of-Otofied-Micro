// Recitation questions of Chapter 13: the hook and Questions 1–5, with the answers of the recitation slides, in small steps.
import { findp, mat, seq, tree } from './game.js?v=10';
import { problems } from './deck.js?v=10';
const one = (n, title, intro, items) => problems({ sec: 1, mark: 'R' + n, kicker: n ? `Question ${n}` : 'Warm-up', title, intro, items: items.map((x) => ({ id: 'R' + n, ...x })) });

const SPLIT = { A: 'You', B: 'Other', r: ['Split', 'Steal'], c: ['Split', 'Steal'], p: [[[50, 50], [0, 100]], [[100, 0], [0, 0]]], sub: 'in $1,000' };
const SLACK = { A: 'Alex', B: 'Sam', r: ['Work', 'Slack'], c: ['Work', 'Slack'], p: [[['?', '?'], ['?', '?']], [['?', '?'], ['?', '?']]].map((r) => r.map((c) => c.map((x) => [0, x]))), sub: 'grade value − cost of effort',
  alt: { a: [[[6, 6], [[0, '?'], [0, '?']]], [[[0, '?'], [0, '?']], [[0, '?'], [0, '?']]]], b: [[[6, 6], [6, 10]], [[10, 6], [[0, '?'], [0, '?']]]], c: [[[6, 6], [6, 10]], [[10, 6], [0, 0]]] } };
const VR = { A: 'Meta', B: 'Sony', r: ['Type-A', 'Type-B'], c: ['Type-A', 'Type-B'], p: [[[10, 10], [-5, -5]], [[-5, -5], [20, 20]]] };
const COFFEE = { p: 'BeanThere', w: 0, k: [['Stay out', [0, 10]], ['Enter', { p: 'Starbucks', w: 1, k: [['Accommodate', [4, 4]], ['Fight', [-2, 1]]] }]] };
const GOLD = { A: 'Alice', B: 'Bob', r: ['Quit', 'Keep job'], c: ['Quit', 'Keep job'], p: [[[200, 200], [0, 140]], [[140, 0], [140, 140]]], sub: 'in $1,000' };
const HOLD = { p: 'PartsCo', w: 0, k: [['Don’t invest', [0, 0]], ['Invest $10m', { p: 'GM', w: 1, k: [['Fair price', [10, 10]], ['Squeeze', [-1, 21]]] }]] };

export const RECITATION = [
  one(0, 'Split or steal?', '', [{ l: '', th: [2, 4], scene: mat(SPLIT),
    q: 'Two contestants have a pot of <b>$100,000</b>. Each one secretly chooses Split or Steal. Both split: $50,000 each. One steals: the stealer gets it all. Both steal: nobody gets anything. <b>If you don’t know the other person, what is the rational choice?</b>',
    idea: 'You can’t see the other choice. So check both cases.',
    s: [['<b>The other one splits.</b> :: 100 > 50 → steal', 'A0', 'They split: steal'], ['<b>The other one steals.</b> You get nothing either way. :: 0 = 0 → no difference', 'A1', 'They steal: no difference']],
    fin: ['<b>Steal.</b> It is never worse, and sometimes better.', 'A', 'Steal is never worse'], why: 'Two rational players both steal, and the $100,000 is gone. Because of the tie, Steal is only <i>weakly</i> dominant.' }]),

  one(1, 'The slacker’s dilemma', 'Two students, <b>Alex</b> and <b>Sam</b>, have a group project. Each one can <b>Work hard</b> or <b>Slack off</b>. If at least one works, both get an A (value 10). If both slack, both get an F (value 0). Working costs 4. Slacking costs 0. Payoff = grade − cost.', [
    { l: '1', q: '<b>1.</b> Construct the payoff matrix.', th: [1], scene: mat(SLACK), idea: 'Four cells. For each cell: which grade, and who pays the cost?',
      s: [['<b>Both work.</b> A for both, both pay 4. :: 10 − 4 = 6 :: for each', '@a f0,0', 'Both work: 6, 6'], ['<b>Only one works.</b> Still an A for both, only the worker pays. :: 10 − 4 = 6 and 10 − 0 = 10', '@b', 'The slacker gets 10'], ['<b>Both slack.</b> F, no cost. :: 0 − 0 = 0', '@c f1,1', 'Both slack: 0, 0']], fin: ['The matrix is ready.', '@c', 'Payoffs: Alex, Sam'], why: 'The slacker does better than the worker, with the same grade. You know somebody like this.' },
    { l: '2', next: 'Task 2', q: '<b>2.</b> Find the best responses of Alex and Sam.', c0: '@c', th: [2, 6], scene: mat(SLACK), idea: 'Fix the friend’s choice. Then compare your own two numbers.',
      s: [['<b>Alex, if Sam works.</b> :: 10 > 6 → slack', 'A0', 'Sam works → Alex slacks'], ['<b>Alex, if Sam slacks.</b> :: 6 > 0 → work', 'A1', 'Sam slacks → Alex works'], ['<b>Sam</b> thinks in the same way, row by row.', 'B', 'Sam: the same']], fin: ['Each one does the <b>opposite</b> of the other.', 'A B', 'Do the opposite'], why: 'If my friend does the work, I can relax. If not, I have to do it.' },
    { l: '3', next: 'Task 3', q: '<b>3.</b> Identify any dominant strategies and the Nash equilibrium.', c0: '@c A B', th: [4, 6], scene: mat(SLACK), idea: 'Dominant = always the same row. Nash = two underlines in one cell.',
      s: [['Alex’s underlines are in <b>different</b> rows. The same for Sam. :: No dominant strategy', '', 'No dominant strategy'], ['Look for two underlines in one cell.', 'N', 'Two cells']], fin: ['Two equilibria: <b>(Work, Slack)</b> and <b>(Slack, Work)</b>.', 'N', 'One works, one slacks'], why: 'One person does all the work, and nobody wants to change alone. It is a game of chicken, not a prisoners’ dilemma.' }]),

  one(2, 'The tech standard war', '', [{ l: '', th: [4], scene: mat(VR),
    q: '<b>Meta</b> and <b>Sony</b> release new VR headsets. Each one chooses a connector: <b>Type-A</b> or <b>Type-B</b>. Different formats: both lose money (−5, −5). Both Type-A: okay (10, 10). Both Type-B: better technology (20, 20). <b>Find the Nash equilibrium. Is there a risk?</b>',
    idea: 'Both want the <b>same</b> plug. The question is which one.',
    s: [['<b>Meta, if Sony takes A.</b> :: 10 > −5 → A', 'A0', 'Sony A → Meta A'], ['<b>Meta, if Sony takes B.</b> :: 20 > −5 → B', 'A1', 'Sony B → Meta B'], ['<b>Sony:</b> the same answers.', 'B', 'Sony: the same'], ['Two underlines in two cells.', 'N', 'Two Nash equilibria']],
    fin: ['Two equilibria: <b>(A, A)</b> and <b>(B, B)</b>. The risk: they can get stuck in the worse one.', 'N', 'Two equilibria, one is better'], why: 'If Meta thinks that Sony stays with A, Meta also takes A to avoid −5. Both would be happier with B, but nobody wants to switch alone.' }]),

  one(3, 'The coffee shop entry game', '', [{ l: '', th: [10, 11], scene: tree({ t: COFFEE, sub: 'first number: BeanThere, second number: Starbucks' }),
    q: 'A small cafe, <b>BeanThere</b>, can <b>Enter</b> or <b>Stay out</b>. <b>Starbucks</b> is already there. If BeanThere enters, Starbucks can <b>Accommodate</b> (keep prices high) or <b>Fight</b> (price war). Stay out: (0, 10). Accommodate: (4, 4). Fight: (−2, 1). <b>Draw the game tree and solve it by backward induction.</b>',
    idea: 'Starbucks says “we will fight you!” Go to the last move and ask: when the cafe is already open, does Starbucks <b>want</b> to fight?',
    s: [['<b>Starbucks moves last.</b> Compare the second numbers. :: 4 > 1 → accommodate', 'n1', 'Starbucks: 4 > 1'], ['<b>BeanThere knows this.</b> Compare the first numbers. :: 4 > 0 → enter', 'n', 'BeanThere: 4 > 0']],
    fin: ['<b>Enter, then Accommodate: (4, 4).</b>', 'path', 'Enter → Accommodate'], why: 'The threat is <b>not credible</b>. After entry, a price war hurts Starbucks too.' }]),

  one(4, 'The golden handcuffs', '<b>Alice</b> and <b>Bob</b> work at a big tech firm. They think about quitting to start their own company. It works <b>only if both quit</b>. Both quit: $200k each. Both keep the job: $140k each. One quits alone: the quitter gets $0, the other keeps $140k.', [
    { l: '1', q: '<b>1.</b> Find the Nash equilibria.', th: [4], scene: mat(GOLD), idea: 'Alice asks: what is best if Bob quits? And if he stays?',
      s: [['<b>Bob quits.</b> :: 200 > 140 → quit', 'A0', 'Bob quits → Alice quits'], ['<b>Bob stays.</b> :: 140 > 0 → keep the job', 'A1', 'Bob stays → Alice stays'], ['<b>Bob:</b> the same answers.', 'B', 'Bob: the same']], fin: ['Two equilibria: <b>(Quit, Quit)</b> and <b>(Keep, Keep)</b>.', 'N', 'Do the same as the other'], why: 'Jump together or stay together. Jumping alone is the worst.' },
    { l: '2', next: 'Task 2', q: '<b>2.</b> Which equilibrium offers the highest payoff?', c0: 'A B N', th: [4], scene: mat(GOLD), idea: 'Compare the two gold cells.',
      s: [['For each of them: :: 200 > 140', 'f0,0', '200 > 140']], fin: ['<b>(Quit, Quit)</b>. It is the <b>payoff dominant</b> equilibrium.', 'f0,0', 'Better for both'], why: 'Then why do so many people stay? See the next task.' },
    { id: 'R4, task 3', l: '3', next: 'Task 3', q: '<b>3.</b> Calculate the probability needed to choose “Quit”. Why is “Keep” the risk dominant strategy?', th: [9, 4], scene: seq([0, mat(GOLD)], [2, findp({ ...GOLD, A: 'Bob', B: 'Alice', t: [['200p', '+ 0(1 − p)'], ['140']], e: ['200p = 140', 'p = 140 ÷ 200 = 0.70'] })]), idea: 'The job is safe money. The startup is a bet on Bob. How sure about Bob must Alice be?',
      s: [['<b>Write p and 1 − p</b> next to Bob’s choices. Now look only at <span class="rb">Alice’s</span> numbers.', 'p', 'p = Bob quits'], ['<b>Column “Quit”.</b> Each number × the p of its row, then add. :: 200 × p + 0 × (1 − p) = 200p', 'c0', 'Alice quits: 200p'], ['<b>Column “Keep job”.</b> 140 in both rows, so it is certain. :: 140 × p + 140 × (1 − p) = 140', 'c1', 'Alice stays: 140'], ['<b>Make them equal.</b> This is the border. :: 200p = 140', '=', 'Quit = Keep'], ['<b>Divide.</b> :: p = 140 ÷ 200 = 0.70', 'e2', 'p = 0.70']], fin: ['She quits only if <b>p > 0.70</b>.', '', 'She must be 70% sure'], why: 'With a coin flip (50%) she stays. “Keep” needs less trust, so it is <b>risk dominant</b>. That is why the handcuffs are golden.' }]),

  one(5, 'The hold-up problem', '', [{ l: '', th: [10, 12, 11], scene: tree({ t: HOLD, sub: 'in $ million; first number: PartsCo, second number: GM' }),
    q: '<b>GM</b> asks <b>PartsCo</b> for a special engine part that nobody else can use. PartsCo first decides: <b>invest $10m</b> in a factory, or not (0, 0). Then GM sets the price: <b>Fair</b> ($20m) or <b>Squeeze</b> ($9m). The part is worth $30m to GM. <b>Draw the game tree and find the subgame perfect Nash equilibrium.</b>',
    idea: 'After the factory is built, PartsCo can’t sell to anybody else. What will GM do then?',
    s: [['<b>Fair price.</b> PartsCo, then GM. :: 20 − 10 = 10 and 30 − 20 = 10', 'v10', 'Fair: 10, 10'], ['<b>Squeeze price.</b> :: 9 − 10 = −1 and 30 − 9 = 21', 'v11', 'Squeeze: −1, 21'], ['<b>GM moves last.</b> The $10m is already spent, so GM can press. :: 21 > 10 → squeeze', 'n1', 'GM: 21 > 10'], ['<b>PartsCo knows this.</b> :: 0 > −1 → don’t invest', 'n', 'PartsCo: 0 > −1']],
    fin: ['<b>Don’t invest: (0, 0).</b> If invested, GM would squeeze.', 'path', 'No factory at all'], why: 'Both lose a good deal (10, 10), because GM can’t promise in a way that PartsCo believes. The cure: a long-term contract before building, or GM buys the supplier.' }]),
];

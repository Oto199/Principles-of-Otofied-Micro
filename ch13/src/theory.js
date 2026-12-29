// Theory from Lecture 13 (Game Theory and Strategic Play), with the lecture's games and numbers. Added classics with illustrative numbers: chicken, the bus inspector, five famous games.
import { BLUE, GOLD, INK, RED, T, bars, findp, free, mat, seq, tree } from './game.js?v=8';
import { how, more, theory } from './deck.js?v=8';

const PD = { A: 'You', B: 'Josie', r: ['Confess', 'Hold out'], c: ['Confess', 'Hold out'], p: [[[-5, -5], [0, -10]], [[-10, 0], [-2, -2]]], sub: 'years in prison, with a minus' };
const ADS = { A: 'Hang Ten', B: 'La Jolla', r: ['Advertise', 'Don’t'], c: ['Advertise', 'Don’t'], p: [[[400, 400], [700, 300]], [[300, 700], [800, 800]]], sub: 'profit in $' };
const SURF = { A: 'You', B: 'Gina', r: ['Work', 'Surf'], c: ['Work', 'Surf'], p: [[[400, 400], [300, 500]], [[500, 300], [200, 200]]], sub: 'payoffs in $' };
const POL = { A: 'Firm 1', B: 'Firm 2', r: ['Pollute', 'Don’t'], c: ['Pollute', 'Don’t'], p: [[[50, 50], [90, 5]], [[5, 90], [70, 70]]], sub: 'weekly profit, in $1,000',
  alt: { tax: [[[[50, '50−T'], [50, '50−T']], [[90, '90−T'], 5]], [[5, [90, '90−T']], [70, 70]]], t50: [[[0, 0], [40, 5]], [[5, 40], [70, 70]]] } };
const KICK = { A: 'Striker', B: 'Goalie', r: ['Left', 'Right'], c: ['Left', 'Right'], p: [[[-1, [1, '+1']], [[1, '+1'], -1]], [[[1, '+1'], -1], [-1, [1, '+1']]]], sub: '+1 for a goal or a save, −1 for the other player' };
const BUS = { A: 'Inspector', B: 'You', r: ['Check', 'No check'], c: ['No ticket', 'Ticket'], p: [[-4, -1], [0, -1]], t: [['−4p', '+ 0(1 − p)'], ['−1']], e: ['p = 1/4'], sub: 'in GEL, illustrative numbers' };
const CHICKEN = { A: 'You', B: 'Giorgi', r: ['Turn', 'Straight'], c: ['Turn', 'Straight'], p: [[[0, 0], [-1, 1]], [[1, -1], [-10, -10]]], sub: 'illustrative numbers' };
const DATE = { A: 'Husband', B: 'Wife', r: ['Boxing', 'Opera'], c: ['Boxing', 'Opera'], p: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]] }, STAG = { A: 'Hunter 1', B: 'Hunter 2', r: ['Stag', 'Hare'], c: ['Stag', 'Hare'], p: [[[10, 10], [0, 3]], [[3, 0], [3, 3]]] };
// two cars on one road
const car = (R, x, s, col) => { const X = (v) => x + s * v; return [R('path', [`M${X(-100)} 400 L${X(-100)} 352 L${X(-62)} 346 L${X(-36)} 304 L${X(30)} 304 L${X(58)} 346 L${X(104)} 356 L${X(108)} 400 Z`], col, { fill: col, fillStyle: 'hachure', fillWeight: 2.4, hachureGap: 9, strokeWidth: 3.4 }), ...[-58, 60].map((v) => R('circle', [X(v), 402, 48], INK, { fill: '#fff', fillStyle: 'solid', strokeWidth: 3.4 })), ...[330, 352, 376].map((y, i) => R('line', [X(-120), y, X(-160 - i * 12), y], col))]; };
const ROAD = free(560, ({ put, R }) => { put(R('line', [20, 430, 880, 430], INK, { strokeWidth: 3.4 })); [...car(R, 215, 1, RED), ...car(R, 685, -1, BLUE)].forEach((c) => put(c)); put(T(215, 270, 'You', 46, RED)); put(T(685, 270, 'Giorgi', 46, BLUE)); put(R('path', ['M450 320 L462 352 L496 344 L474 370 L500 394 L464 390 L450 422 L436 390 L400 394 L426 370 L404 344 L438 352 Z'], '#c98a00', { fill: '#ffd23f', fillStyle: 'solid', strokeWidth: 3 })); put(T(450, 384, '?', 42, RED)); });
// a table that compares two columns: rows [label, a, b] (a cell can have two lines: 'x|y'; b = null: a is for both), upTo[i] = rows visible at step i
const table = (heads, rows, upTo, sub) => free(700, ({ list, put, R }) => { const n = upTo[list.length - 1] ?? rows.length, H = 104, Y = 132, cell = (x, y, s, col, z = 38) => { const L = s.split('|'); L.forEach((q, i) => put(T(x, y + 13 + (i - (L.length - 1) / 2) * 40, q, z, col))); };
  cell(395, 100, heads[0], RED, 42); cell(715, 100, heads[1], BLUE, 42); put(R('line', [20, Y, 880, Y], INK, { strokeWidth: 3.4 }));
  rows.slice(0, n).forEach(([l, a, b], i) => { const y = Y + H * (i + 0.5); put(T(24, y + 13, l, 36, '#5b6a9c', 'start')); if (b == null) cell(555, y, a, INK); else { cell(395, y, a, INK); cell(715, y, b, INK); } put(R('line', [20, Y + H * (i + 1), 880, Y + H * (i + 1)], '#b9c6e6', { strokeWidth: 2 }), 'row' + i); });
  if (sub) put(T(450, 688, sub, 30, '#5b6a9c')); });
const MAP62 = table(['The car game', 'Cuba, 1962'], [['Players', 'you and Giorgi', 'US and USSR'], ['Straight', 'keep driving', 'US: attack Cuba|USSR: keep the missiles'], ['Turn', 'turn away', 'US: step back|USSR: remove them'], ['Shame', '“chicken!”', 'look weak'], ['Crash', 'both cars crash', 'nuclear war']], [1, 3, 5]);
const CUBA62 = { A: 'US', B: 'USSR', r: ['Step back', 'Attack'], c: ['Remove', 'Keep missiles'], p: CHICKEN.p, sub: 'the numbers of the car game (illustrative)', men: false };
const NOW = table(['US', 'Cuba'], [['Happened', 'strikes a shipyard|in Havana', 'cuts diplomatic|ties'], ['Says', '“We’re not|finished”', 'will respond to|new attacks'], ['Straight', 'strike again', 'strike back'], ['Turn', 'stop and talk', 'stop and talk'], ['Crash', 'a bigger war', null]], [5], 'news of 28 December 2026');
const Q = [[0, '?'], [0, '?']], CUBA26 = { A: 'US', B: 'Cuba', r: ['Stop', 'Strike again'], c: ['Talk', 'Strike back'], p: [[Q, Q], [Q, Q]], sub: 'you choose the numbers', men: false };
export const SURF_TREE = { p: 'You', w: 0, k: [['Work', { p: 'Gina', w: 1, k: [['Work', [400, 400]], ['Surf', [300, 500]]] }], ['Surf', { p: 'Gina', w: 1, k: [['Work', [500, 300]], ['Surf', [200, 200]]] }]] };
const KEYS = { p: 'You', w: 0, k: [['Both work', [400, 400]], ['Both surf', [200, 200]]] };
const TRUST = { p: 'You', w: 0, k: [['Don’t trust', [10, 10]], ['Trust', { p: 'Bernie', w: 1, k: [['Defect', [0, 30]], ['Cooperate', [15, 15]]] }]] };

export const THEORY = [
  theory('Start here', 'What is a game?', 'players, strategies, payoffs', mat(PD), [
    ['', '<b>Your result depends on somebody else’s choice.</b> That is a game. You and Josie are caught. The police question you in separate rooms.', '', ''],
    ['Players and strategies', '<b>Players:</b> <span class="ra">you</span> and <span class="rb">Josie</span>. <b>Strategies:</b> confess or hold out. You choose at the same time, so nobody sees the other’s choice.', '', '2 players, 2 strategies each'],
    ['Read one cell', 'You <b>confess</b>, Josie <b>holds out</b>. The first number is <span class="ra">yours</span>, the second is <span class="rb">hers</span>. :: <span class="ra">0</span>, <span class="rb">−10</span> :: you go free, Josie gets 10 years', 'f0,1', 'You: free. Josie: 10 years'],
    ['Why minus?', '<b>A bigger number is always better.</b> Five years in prison is −5. :: −5 is better than −10', 'f0,0', 'Both confess: 5 years each']],
  how('Read a payoff matrix', ['<span class="ra">Row player</span> = first number.', '<span class="rb">Column player</span> = second number.', 'Bigger is better, also with a minus.'], ['R1', 'E1'])),

  theory('Think like a player', 'What should you do?', 'best response and dominant strategy', mat(PD), [
    ['', 'You don’t know what Josie does. So ask <b>two small questions</b>, one for each of her choices.', '', ''],
    ['If Josie confesses?', 'Look only at the <b>first column</b> and only at <span class="ra">your</span> numbers. :: −5 > −10 → confess :: we underline your best answer', 'A0', 'If she confesses: confess'],
    ['If Josie holds out?', 'Now the <b>second column</b>. :: 0 > −2 → confess', 'A1', 'If she holds out: confess'],
    ['What did we see?', '<b>Confess is your best answer both times.</b> This is a <b>dominant strategy</b>: best, whatever the other player does.', 'A', 'Confess is dominant for you']],
  how('Best response', ['Fix one choice of the other player.', 'Compare <b>your own</b> payoffs there. Underline the biggest.', 'Always the same row? Then it is dominant.'], ['E1', 'M5', 'Q3'])),

  theory('The most famous game', 'The prisoners’ dilemma', 'two smart players, one bad result', mat(PD), [
    ['', 'You and Josie, two prisoners. You found your answer: confess. Now Josie thinks in the same way.', 'A', ''],
    ['If you confess?', 'For <span class="rb">Josie</span> fix the <b>row</b> and compare the <b>second</b> numbers. :: −5 > −10 → confess', 'B0', 'Josie: confess'],
    ['If you hold out?', 'The second row. :: 0 > −2 → confess', 'B1', 'Josie: confess again'],
    ['Where do they end?', '<b>Two underlines in one cell:</b> both confess. :: 5 years each', 'N', 'Equilibrium: both confess'],
    ['The dilemma', '<b>If both held out, each would get only 2 years.</b> Each player does the best for themselves, and both lose.', 'o1,1', 'Better for both: −2, −2']],
  how('Is it a prisoners’ dilemma?', ['Both players have a dominant strategy.', 'Another cell is better for <b>both</b>.'], ['E5', 'M2', 'M5', 'Q3'])),

  theory('Nash equilibrium', 'Nobody wants to move alone', 'two underlines in one cell', mat(ADS), [
    ['', 'Two surf shops. Each one can <b>advertise</b> or not.', '', ''],
    ['Hang Ten', 'La Jolla advertises: 400 > 300, advertise. La Jolla does not: 800 > 700, <b>don’t</b>. :: The best answer changes :: no dominant strategy', 'A', 'No dominant strategy'],
    ['La Jolla', 'The same numbers, so the same answers.', 'B', 'La Jolla’s best answers'],
    ['Find the equilibria', '<b>Nash equilibrium:</b> each player’s choice is the best answer to the other’s. Here there are <b>two</b>.', 'N', 'Two Nash equilibria'],
    ['Which one happens?', 'Both like 800 more. But if you <b>expect</b> the other to advertise, you advertise too. They can get stuck at 400.', '', 'Expectations decide']],
  how('Find every Nash equilibrium', ['Row player: underline the best number in each <b>column</b>.', 'Column player: underline the best number in each <b>row</b>.', 'Two underlines in one cell = Nash equilibrium.'], ['R2', 'E2', 'M1', 'M8', 'Q1'])),

  theory('Many equilibria', 'Work or surf?', 'each one wants the other to work', mat(SURF), [
    ['', 'You and Gina own a surf shop. If only one works, the other one <b>has fun and earns too</b>.', '', ''],
    ['You', 'Gina works: 500 > 400, you surf. Gina surfs: 300 > 200, you work. :: Do the opposite of Gina', 'A', 'You: do the opposite'],
    ['Gina', 'She thinks the same way: she does the opposite of you.', 'B', 'Gina: do the opposite'],
    ['The equilibria', '<b>One works, the other surfs.</b> Two equilibria, and each of you likes a different one.', 'N', 'Who will be the one to work?']],
  how('Same or opposite?', ['Both want the <b>same</b> choice: a coordination game.', 'Both want the <b>opposite</b>: a game of chicken (next page).'], ['R1', 'M11'])),

  theory('A must-know classic', 'The game of chicken', 'do the opposite of the other', seq([0, ROAD], [1, mat(CHICKEN)]), [
    ['', 'You and Giorgi drive <b>straight at each other</b>. The one who turns away loses face: “chicken!” If nobody turns, you crash.', '', 'Who turns first?'],
    ['The payoffs', 'Losing face is a little bad. A crash is <b>very</b> bad. :: −1 is much better than −10', 'f1,1', 'Nobody turns: crash'],
    ['If Giorgi goes straight?', 'Better a chicken than a crash. :: −1 > −10 → turn', 'A1', 'He goes straight: turn'],
    ['If Giorgi turns?', 'Then you can be the hero. :: 1 > 0 → straight', 'A0', 'He turns: go straight'],
    ['The equilibria', '<b>One turns, the other one goes straight.</b> Two Nash equilibria, no dominant strategy.', 'A B N', 'Do the opposite'],
    ['The famous trick', 'Throw your <b>steering wheel</b> out of the window, so that Giorgi sees it. You can’t turn any more, so Giorgi must.', 'u xr0 A B N', 'You can’t turn, so you win']],
  how('Chicken or prisoners’ dilemma?', ['Dilemma: one choice is <b>always</b> the best.', 'Chicken: do the <b>opposite</b> of the other.', 'Real life: who washes the dishes? Or the next page.'], ['R1', 'M11', 'H8', 'H11'])),

  theory('Chicken in real life', 'Cuba: chicken with missiles', 'October 1962 and today', seq([0, MAP62], [3, mat(CUBA62)], [6, NOW], [7, mat(CUBA26)]), [
    ['', 'October 1962. The USSR secretly puts <b>nuclear missiles</b> in Cuba, very close to the US. The US Navy closes the sea around the island. Two big countries now drive straight at each other.', '', 'Two cars, two countries'],
    ['Straight or turn?', '<b>Straight</b> = do not give in. The US attacks Cuba, the USSR keeps its missiles. <b>Turn</b> = give in first.', '', 'What is “straight”?'],
    ['What is the crash?', 'The one who gives in first <b>looks weak</b>: that is a little bad. But if nobody gives in, it is <b>nuclear war</b>: that is terrible for both.', '', 'What is the crash?'],
    ['Put it in a table', 'The same game as with the cars. Look at the worst cell: the US attacks <b>and</b> the USSR keeps the missiles.', 'f1,1', 'Nobody turns: nuclear war'],
    ['Best answers', 'If the other goes straight, you had better turn. :: −1 > −10 :: So each side tries to look like the one who will never turn.', 'A B N', 'One of them must turn'],
    ['How did it end?', '<b>Both turned, by a deal.</b> The USSR removed the missiles. The US promised not to invade Cuba, and <b>secretly</b> agreed to take its own missiles out of Turkey. :: Secret, so that the US does not look like the chicken', 'o0,0', 'A deal: both turn'],
    ['And today?', '<b>28 December 2026.</b> The US strikes a shipyard in Havana. It says the target was a drone and missile program; Cuba denies having offensive weapons. Now each side says it will not turn.', '', 'The US and Cuba today'],
    ['Your turn', '<b>Is this chicken too?</b> Fill in the numbers. :: 1. Is the crash equally bad for both?<br>2. Whose threat is credible?<br>3. Which deal lets both turn?', '', 'Which numbers?']]),

  theory('Tragedy of the commons', 'Two firms, one canal', 'pollution and a tax', mat(POL), [
    ['', 'Clean filters cost money. Dirty water hurts both firms. Will they pollute?', '', ''],
    ['Best answers', 'The other pollutes: 50 > 5. The other is clean: 90 > 70. :: Pollute is dominant', 'A B', 'Pollute is dominant'],
    ['The tragedy', 'Both earn 50. With clean water both could earn <b>70</b>. The invisible hand fails here.', 'N o1,1', '50 each, not 70 each'],
    ['A tax T on pollution', '<b>Change the payoffs and you change the game.</b> Clean must be better in both columns. :: 5 > 50 − T → T > 45<br>70 > 90 − T → T > 20', 'u @tax', 'Tax the polluter'],
    ['Try T = 50', 'We need both conditions, so <b>T > 45</b>. With T = 50, clean is dominant.', '@t50 A B N', 'With T = 50: both are clean']],
  how('How big must the tax be?', ['Write the condition for each choice of the other player.', 'Take the stricter one.'], ['M2', 'H11', 'Q4'])),

  theory('Zero-sum games', 'Be unpredictable', 'penalty kicks and mixed strategies', mat(KICK), [
    ['', 'What one player wins, the other one loses: a <b>zero-sum game</b>. The goalie wants the same side, the striker wants the other side.', '', ''],
    ['Best answers', 'Every cell has only <b>one</b> underline. Somebody always wants to change.', 'A B', 'No cell with two underlines'],
    ['Always left?', 'The striker always kicks left. Then the goalie always dives left. :: the striker gets −1', 'f0,0', 'A pattern loses'],
    ['So what now?', '<b>Choose at random:</b> a <b>mixed strategy</b>. Left with probability p, right with 1 − p. The next page shows how to find p.', '', 'Mix: p and 1 − p']],
  how('Why do we mix?', ['A pattern helps the <b>other</b> player.', 'So mix until <b>both of their choices are equally good</b>.', 'That is why we use <b>their</b> payoffs.'], ['M3', 'E4'])),

  theory('Mixed strategies', 'How to find p', 'p, 1 − p and one equation', findp(BUS), [
    ['', 'A ticket costs 1 GEL. Without a ticket the fine is 4 GEL. <b>How often should the inspector check?</b>', '', 'These are your payoffs'],
    ['1. Write p', 'The inspector chooses, so <b>p</b> and <b>1 − p</b> go next to the inspector’s rows.', 'p', 'Check: p. No check: 1 − p'],
    ['2. First column', '<b>Go down the column.</b> Each number × the p of its row, then add. :: −4 × p + 0 × (1 − p) = −4p', 'c0', 'No ticket'],
    ['3. Second column', 'The same way. You always pay 1. :: −1 × p − 1 × (1 − p) = −1', 'c1', 'Ticket'],
    ['4. Make them equal', '<b>First column = second column.</b> This is your equation. :: −4p = −1', '=', 'No ticket = Ticket'],
    ['5. Solve', 'The inspector checks 1 ride of 4. With more or fewer checks, you would know what to do. :: p = 1 ÷ 4', 'e1', 'p = 1/4']],
  how('Any p question', ['Who mixes? Write p and 1 − p next to <b>their</b> choices.', 'Take the <b>other</b> player’s numbers.', 'Number × its p, then add. Twice.', 'Make the two sums equal. Solve.'], ['R4, task 3', 'H2', 'H7', 'H8'])),

  theory('Real people', 'Guess 2/3 of the average', 'do people play the equilibrium?', bars({ max: 100, sub: 'highest sensible guess after 0, 1, 2, … steps of thinking', list: [['0', 100, BLUE], ['1', 67, BLUE], ['2', 45, BLUE], ['3', 30, BLUE], ['4', 20, BLUE], ['…', 0, GOLD], ['people', 23, RED, '≈ 23']] }), [
    ['', 'Everyone picks a number from 0 to 100. The winner is closest to <b>2/3 of the average</b>. What do you pick?', 'b1', 'What would you pick?'],
    ['One step', 'Even if everyone says 100, the target is 67. So nobody should say more than 67. :: 2/3 × 100 ≈ 67', 'b2', 'Nobody above 67'],
    ['Again and again', 'But if everyone knows that, the target is at most 45. Then 30, then 20… :: 2/3 × 67 ≈ 45', 'b5', '67, 45, 30, 20, …'],
    ['The equilibrium', '<b>Only 0 is left.</b> If everyone says 0, nobody wants to change.', 'b6', 'Nash equilibrium: 0'],
    ['Real people', 'In the first round the average is about <b>23</b>. People think one or two steps ahead. After about 10 rounds they get close to 0.', 'b7', 'First round: about 23']],
  how('When does the theory work well?', ['<b>High stakes:</b> mistakes are expensive.', '<b>Experience:</b> in 459 real penalty kicks, players mixed almost exactly as the theory says.'], ['H1', 'M7'])),

  theory('Moves one after another', 'Start from the end', 'game tree and backward induction', tree({ t: SURF_TREE, sub: 'first number: you, second number: Gina' }), [
    ['', 'Work or surf again, but now <b>you choose first</b> and Gina sees it. We draw a <b>game tree</b>.', '', ''],
    ['If you work', '<b>Start with the last player.</b> Gina compares <span class="rb">her</span> numbers. :: 500 > 400 → she surfs', 'n0', 'You work → Gina surfs'],
    ['If you surf', 'Gina again. :: 300 > 200 → she works', 'n1', 'You surf → Gina works'],
    ['Now you', 'You already know her answers. Compare <span class="ra">your</span> numbers. :: 500 > 300 → you surf', 'n', 'You: surf'],
    ['The result', '<b>You surf, Gina works: 500, 300.</b> You moved first and got the better place: a <b>first-mover advantage</b>.', 'path', 'First-mover advantage']],
  how('Backward induction', ['Go to the <b>last</b> player. Choose the best branch.', 'Forget the other branches.', 'Go one step back and repeat.', 'The answer has a long name: <b>subgame perfect Nash equilibrium (SPNE)</b>. It means: no empty threats.'], ['R3', 'R5', 'E3', 'M4', 'H3', 'H5', 'Q2'])),

  theory('Commitment', 'Throw the keys into the ocean', 'fewer choices can make you stronger', seq([0, tree({ t: SURF_TREE, sub: 'first number: you, second number: Gina' })], [1, tree({ t: KEYS, sub: 'first number: you, second number: Gina' })]), [
    ['', 'Gina does not like her 300. Can she change the game <b>before</b> you choose?', 'path', 'Before: Gina gets 300'],
    ['She throws her keys away', 'Without keys she <b>cannot work alone</b>. If you surf, the shop stays closed.', '', 'Now she can’t work alone'],
    ['What do you do?', 'Compare your two numbers. :: 400 > 200 → you work', 'n', '400 > 200'],
    ['The result', '<b>Gina gets 400, not 300.</b> She has fewer choices, and that made her stronger. This is <b>commitment</b>.', 'path', 'Gina: 300 → 400']],
  how('When do people believe you?', ['You <b>can’t</b> go back (Cortés burned his ships).', 'Or going back <b>costs</b> you more than going on.'], ['M9', 'M4', 'Q5']),
  more('How companies do it (4 examples)', '<ul><li><b>Price matching:</b> “we match any price” tells rivals that a price cut will not win customers. Prices stay high.</li><li><b>DuPont, 1970s:</b> it built far more capacity than it needed. Rivals feared a price war and stayed out.</li><li><b>Poison pill:</b> a buyer with, for example, 15% of the shares triggers cheap new shares for everybody else.</li><li><b>Apple:</b> photos, chats and apps make it costly to leave.</li></ul>')),

  theory('Trust', 'Would you trust Bernie?', 'why reputation helps', tree({ t: TRUST, sub: 'first number: you, second number: Bernie, in $' }), [
    ['', 'Don’t trust: both keep $10. Trust: Bernie holds <b>$30</b>. He can share it, or keep it all.', '', ''],
    ['Bernie', 'Start from the end. :: 30 > 15 → he keeps it', 'n1', 'Bernie: 30 > 15'],
    ['You', 'You know what he will do. :: 10 > 0 → don’t trust', 'n', 'You: 10 > 0'],
    ['The result', 'Both get 10, but <b>15 and 15 was possible</b>. A promise alone does not change his payoffs.', 'path', 'No trust: 10, 10'],
    ['Why do we trust in real life?', '<b>Reputation.</b> If we meet again, cheating today costs him tomorrow. And some people simply feel bad when they cheat.', '', 'We meet again → trust pays']],
  how('Does a promise help?', ['Ask: when the moment comes, does the player <b>want</b> to keep it?', 'If not, nobody believes it.'], ['R5', 'M10', 'H9'])),

  theory('General knowledge', 'Five famous games', 'how to recognize them', seq([0, mat({ ...PD, sub: 'years in prison' })], [1, mat(CHICKEN)], [2, mat(DATE)], [3, mat(STAG)], [4, mat(KICK)]), [
    ['', '<b>1. Prisoners’ dilemma.</b> Everybody has a dominant choice, and both lose. :: Cartels, pollution, doping', 'A B N o1,1', 'Prisoners’ dilemma'],
    ['Number 2', '<b>2. Chicken</b> (also called Hawk and Dove). Do the opposite of the other. :: Conflicts, group projects', 'A B N', 'Chicken'],
    ['Number 3', '<b>3. Battle of the sexes.</b> Both want to be together, but each has a different favourite. :: Technical standards, where to eat', 'A B N', 'Battle of the sexes'],
    ['Number 4', '<b>4. Stag hunt.</b> Together you catch a stag, alone only a hare. It is a question of <b>trust</b>. :: Teamwork, bank runs', 'A B N', 'Stag hunt'],
    ['Number 5', '<b>5. Matching pennies</b>, or penalty kicks. What I win, you lose. So <b>mix</b>. :: Sport, poker, inspections', 'A B', 'Matching pennies']],
  how('Look at the underlines', ['One cell, another is better for both: <b>dilemma</b>.', 'Two cells, opposite choices: <b>chicken</b>.', 'Two cells, same choices: <b>coordination</b>.', 'No cell: <b>mix</b>.'], ['E5', 'M11', 'M1', 'M8', 'M3']),
  more('Who was Nash?', '<ul><li><b>John Nash</b> wrote about this equilibrium in 1950, when he was 21. He got the Nobel Prize in 1994. The film: A Beautiful Mind.</li><li><b>Thomas Schelling</b> (Nobel Prize 2005) studied threats and commitment, like the steering wheel.</li></ul>')),

  theory('Before the problems', 'Which tool do I need?', 'matrix, tree or mixing', seq([0, mat(ADS)], [1, tree({ t: SURF_TREE })], [2, mat(KICK)]), [
    ['', '<b>Same time?</b> Draw a <b>matrix</b> and underline the best answers.', 'A B N', 'Same time → matrix'],
    ['One after another?', 'Draw a <b>tree</b> and start from the end.', 'n0 n1 n path', 'One after another → tree'],
    ['No equilibrium in the cells?', '<b>Mix.</b> Choose the probability that makes the other player not care.', 'A B', 'No double underline → mix']],
  () => `<table class="which"><tr><th>You see</th><th>You do</th></tr><tr><td>one row or column always best</td><td>dominant strategy</td></tr><tr><td>two underlines in one cell</td><td>Nash equilibrium</td></tr><tr><td>another cell better for both</td><td>dilemma</td></tr><tr><td>a threat or a promise</td><td>ask: will they really do it?</td></tr></table>`),
];

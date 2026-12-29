// The phone version of the Ch. 13 summary quiz: the same questions on the same notepad. Picking an answer opens the whole solution. Nothing is tracked.
import { deck, startDeck } from '../../ch13/src/deck.js?v=14';
import { BLUE, INK, RED, T, W, free } from '../../ch13/src/game.js?v=14';
import { questions } from '../../ch13/src/quiz.js?v=14';
import { THEORY } from '../../ch13/src/theory.js?v=14';
import { evaluation } from '../../feedback/evaluation.js?v=3';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const result = { sec: 0, kicker: 'Done', title: 'Your result', create() {
  const s = () => deck.P[0]?.score() ?? [0, 5], z = free(560, ({ put, R, man }) => { const [n, N] = s(); put(R('line', [60, 520, 840, 520], INK, { strokeWidth: 3 })); man('a', 190, 518, '', RED, { s: 1.9 }); man('b', 710, 518, '', BLUE, { s: 1.9 }); put(T(W / 2, 400, `${n} / ${N}`, 190, BLUE)); })({ reduced });
  return { art: z.el, enter: () => z.show([['', '']], true), html: () => { const [n, N] = s(); return `<p class="lead">${n === N ? 'All correct. Nobody can play against you.' : n >= 3 ? 'Good. Look once more at the ones you missed.' : 'It is fine. Open the solutions and try again.'}</p><p><a class="btn" href="">Try again</a></p><p><a href="../../ch13/">All theory and problems of the chapter</a></p>${evaluation ? `<p>${evaluation}</p>` : ''}`; }, mount: (el) => (el.querySelector('.btn').onclick = (e) => { e.preventDefault(); location.reload(); }) };
} };
startDeck([questions({ sec: 0, kicker: '', title: 'Game theory quiz', instant: true }), result], ['Quiz'], { hash: false, theory: THEORY });

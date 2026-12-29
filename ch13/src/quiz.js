// The summary quiz: a page with the QR code of the phone version, then the five questions (quizdata.js).
import { INK, RED, S, T, W, free, mat, seq, tree, width } from './game.js?v=10';
import { problems } from './deck.js?v=10';
import { QUIZ } from './quizdata.js?v=10';

export const qr = (url, x, y, size) => { const q = window.qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(), k = size / (n + 4); let d = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + 2} ${r + 2}h1v1h-1z`;
  return S('g', { transform: `translate(${x} ${y}) scale(${k})` }, S('rect', { width: n + 4, height: n + 4, fill: '#fff' }), S('path', { d, fill: '#10183a', 'shape-rendering': 'crispEdges' })); };
const picture = ({ m, t, t2, at, sub }) => (m ? mat(m) : t2 ? seq([0, tree({ t, sub })], [at, tree({ t: t2, sub })]) : tree({ t, sub }));
export const questions = (o = {}) => problems({ sec: 3, kicker: 'Summary quiz', title: 'Five questions', items: QUIZ.map(({ g, ctx, q, ...x }, i) => ({ ...x, id: 'Q' + (i + 1), l: String(i + 1), next: `Question ${i + 1}`, q: (ctx ? `<span class="ctx">${ctx}</span>` : '') + q, scene: picture(g) })), ...o });

export const QUIZ_SLIDES = [
  { sec: 3, kicker: 'Your turn', title: 'Summary quiz', create() { const z = free(720, ({ put, R, man }) => { put(R('rectangle', [225, 90, 450, 450], INK, { strokeWidth: 4 })); put(qr('https://microbyoto.me/quiz/game-theory/', 240, 105, 420)); put(T(W / 2, 600, 'microbyoto.me/quiz/game-theory', 44, INK)); man('a', 120, 540, '', RED, { s: 1.5 }); man('b', 780, 540, '', '#2440b8', { s: 1.5 }); })({ reduced: matchMedia('(prefers-reduced-motion: reduce)').matches });
    return { art: z.el, enter: () => z.show([['', 'Scan and play']], true), html: () => '<p>Five questions about games. Think first, then we solve them together, step by step.</p><div class="how"><ol><li>Same time? Underline the best answers.</li><li>One after another? Start from the end.</li><li>A threat? Ask if they really want to do it.</li></ol></div><p><a class="btn" href="../quiz/game-theory/" target="_blank" rel="noopener">Open the quiz</a></p>' }; } },
  questions(),
];

// Hand-drawn doodles (rough.js). A scene is [width, height, items]; every scene is drawn three times and the copies alternate, so the lines seem alive.
import rough from './vendor/rough.esm.js';
const NS = 'http://www.w3.org/2000/svg', INK = '#2440b8', RED = '#e0352b', YEL = '#ffd23f', GRN = '#2f9e62', PNK = '#ff9db0', BRN = '#c97b3a', W = '#fff';
// items: l line, c circle, e ellipse, r rectangle, p path, t text; fill colour is optional
const l = (a, b, c, d, s = INK, w) => ['line', [a, b, c, d], s, null, w], c = (x, y, d, f, s = INK) => ['circle', [x, y, d], s, f], e = (x, y, a, b, f, s = INK) => ['ellipse', [x, y, a, b], s, f];
const r = (x, y, a, b, f, s = INK) => ['rectangle', [x, y, a, b], s, f], p = (d, f, s = INK, w) => ['path', [d], s, f, w], t = (x, y, s, z = 20, col = INK) => ['text', [x, y, s, z], col];
export function doodle([w, h, items], still) {
  const s = document.createElementNS(NS, 'svg'), rc = rough.svg(s); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('class', 'doodle');
  for (let f = 0; f < (still ? 1 : 3); f++) {
    const g = document.createElementNS(NS, 'g'); if (!still) g.setAttribute('class', `f f${f}`);
    items.flat().forEach(([k, a, col, fill, sw], i) => {
      if (k === 'text') { const x = document.createElementNS(NS, 'text'); x.setAttribute('x', a[0]); x.setAttribute('y', a[1]); x.setAttribute('font-size', a[3]); x.setAttribute('fill', col); x.setAttribute('text-anchor', 'middle'); x.textContent = a[2]; g.append(x); return; }
      g.append(rc[k](...a, { stroke: col, strokeWidth: sw || 2.2, roughness: 1.1, seed: 1 + i * 3 + f, ...(fill ? { fill, fillStyle: fill === W ? 'solid' : 'hachure', fillWeight: 2, hachureGap: 5 } : {}) }));
    });
    s.append(g);
  }
  return s;
}
// a stick person standing at (x, y = feet); arms: [left hand x, y, right hand x, y] from the shoulders; mood: smile, flat, sad
const man = (x, y, arms = [-16, 18, 16, 18], mood = 'smile', col = W, s = INK) => [c(x, y - 66, 28, col, s), l(x, y - 52, x, y - 24, s), l(x, y - 24, x - 11, y, s), l(x, y - 24, x + 11, y, s), l(x, y - 44, x + arms[0], y - 44 + arms[1], s), l(x, y - 44, x + arms[2], y - 44 + arms[3], s),
  l(x - 5, y - 70, x - 5, y - 67, s, 3), l(x + 5, y - 70, x + 5, y - 67, s, 3), p({ smile: `M${x - 6} ${y - 61} Q${x} ${y - 55} ${x + 6} ${y - 61}`, flat: `M${x - 6} ${y - 60} L${x + 6} ${y - 60}`, sad: `M${x - 6} ${y - 57} Q${x} ${y - 63} ${x + 6} ${y - 57}` }[mood], null, s)];
const shop = (x, y, col, price) => [r(x - 32, y - 50, 64, 50, W), p(`M${x - 38} ${y - 50} L${x - 30} ${y - 68} L${x + 30} ${y - 68} L${x + 38} ${y - 50} Z`, col), r(x - 8, y - 22, 16, 22, YEL), t(x, y - 30, price, 19, RED)];
// a clock: hands, and the part of the hour that is used
const clock = (x, y, hands, used) => [c(x, y, 84, W), ...(used ? [p(used, YEL, YEL)] : []), ...[0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 2, u = Math.cos(a), v = Math.sin(a); return l(x + 34 * u, y + 34 * v, x + 40 * u, y + 40 * v); }), p(hands, null, INK, 3)];
// three cards; open ones show 6, 7, 8
const hand = (x, y, open) => ['6', '7', '8'].flatMap((n, i) => { const a = x - 14 + i * 12, b = y - 14 + Math.abs(i - 1) * 3; return [r(a, b, 20, 30, W), ...(open ? [t(a + 8, b + 15, n, 15, RED)] : [l(a + 5, b + 6, a + 15, b + 24, RED, 1.4), l(a + 15, b + 6, a + 5, b + 24, RED, 1.4)])]; });
const die = (x, y) => [r(x - 21, y - 21, 42, 42, W), ...[[-10, -10], [0, 0], [10, 10]].map(([a, b]) => c(x + a, y + b, 6, INK))];
const cloud = (x, y, a, b) => [e(x, y, a, b, W)], floor = l(14, 112, 306, 112, INK, 1.6), q = (x, y, z = 34, col = RED) => t(x, y, '?', z, col), S = (...i) => [320, 120, [[floor], ...i]];
export const SCENES = {
  coming: S(man(110, 110), man(210, 110, undefined, 'smile', PNK), [q(110, 24, 26), q(210, 24, 26)]),
  'coming yes': S(man(120, 110, [-18, -14, 38, -16], 'smile', YEL), man(200, 110, [-38, -16, 18, -14], 'smile', PNK), [l(152, 34, 146, 22, RED), l(160, 30, 160, 16, RED), l(168, 34, 174, 22, RED), t(62, 46, '+10', 26, GRN), t(258, 46, '+10', 26, GRN)]),
  'coming no': S([r(70, 72, 160, 26, PNK), l(70, 50, 70, 112), l(230, 72, 230, 112), c(96, 60, 28, W), l(89, 60, 94, 60), l(99, 60, 104, 60), p('M128 36 L138 36 L128 46 L138 46'), p('M146 22 L159 22 L146 35 L159 35'), p('M168 4 L184 4 L168 20 L184 20'), t(272, 84, '+2', 26, RED)]),
  'coming idk': S(man(150, 110, [-20, 10, 26, -12], 'flat', YEL), [c(182, 26, 26, YEL, BRN), t(182, 32, '1', 17, BRN), p('M196 42 Q214 52 206 74', null, BRN, 1.6), t(78, 60, 'come', 21, GRN), t(248, 60, 'sleep', 21, RED)]),
  focus: S(shop(80, 110, PNK, '$5'), man(214, 110, [-16, 18, 14, -10]), man(262, 110, [-14, -10, 16, 18], 'smile', PNK), [q(148, 78, 40)]),
  'focus oligopoly': S(shop(62, 110, PNK, '$5'), shop(160, 110, YEL, '$5'), shop(258, 110, PNK, '$4'), [t(160, 28, 'hey!', 20), t(62, 28, 'hey!', 20)]),
  'focus game theory': S(man(84, 112), man(236, 112, undefined, 'smile', PNK), [...cloud(160, 26, 122, 44), c(108, 44, 7, W), c(212, 44, 7, W), t(160, 32, 'you think I think', 15)]),
  'focus both': S([84, 236].flatMap((x, i) => [...shop(x, 92, i ? PNK : YEL, i ? '$4' : '$5'), l(x - 14, 92, x - 16, 111), l(x + 14, 92, x + 16, 111), l(x + (i ? -34 : 34), 62, x + (i ? -56 : 56), 50)]), [t(160, 44, 'VS', 28, RED)]),
  mode: S([...die(250, 88), p('M40 104 Q62 92 84 104 Q106 92 128 104 L128 66 Q106 54 84 66 Q62 54 40 66 Z', W), l(84, 66, 84, 104), r(160, 50, 54, 42, W, GRN), t(187, 78, 'MR', 18, INK), q(280, 48, 30)]),
  'mode theory': S([p('M88 104 Q122 86 160 104 Q198 86 232 104 L232 34 Q198 16 160 34 Q122 16 88 34 Z', W), l(160, 34, 160, 104), ...[46, 58, 70, 82].flatMap((y) => [l(102, y - 4, 146, y, INK, 1.4), l(174, y, 218, y - 4, INK, 1.4)]), t(270, 60, 'aha!', 24, RED)]),
  'mode problems': S(man(64, 112, [-16, 18, 40, -10], 'smile', YEL), [r(110, 14, 180, 80, W), l(128, 82, 270, 82), l(128, 82, 128, 24), l(132, 30, 260, 76, RED), l(132, 76, 260, 30, GRN), c(196, 53, 8, INK)]),
  'mode game': S(man(74, 112, [-16, 18, 26, -10], 'smile', YEL), man(246, 112, [-26, -10, 16, 18], 'smile', PNK), [...die(136, 72), ...die(186, 88), l(112, 40, 104, 32, RED), l(210, 52, 218, 42, RED)]),
  length: S(man(84, 112, undefined, 'flat', YEL), clock(170, 64, 'M170 64 L170 38 M170 64 L186 74'), [q(236, 74, 40)]),
  'length less than 1 hour': S(clock(100, 64, 'M100 64 L100 38 M100 64 L74 64', 'M100 64 L100 26 A38 38 0 1 1 62 64 Z'), man(214, 112, [-18, -20, 20, -20], 'smile', YEL), [l(236, 84, 262, 84, INK, 1.6), l(238, 98, 270, 98, INK, 1.6)]),
  'length 1 hour': S(clock(110, 64, 'M110 64 L110 38 M110 64 L126 74', 'M72 64 A38 38 0 1 1 148 64 A38 38 0 1 1 72 64 Z'), man(210, 112, [-16, 18, 20, -24], 'smile', YEL), [t(262, 50, 'ok!', 24, GRN)]),
  'length more than 1 hour': S(clock(60, 64, 'M60 64 L60 38 M60 64 L76 74', 'M22 64 A38 38 0 1 1 98 64 A38 38 0 1 1 22 64 Z'), clock(150, 64, 'M150 64 L150 38 M150 64 L160 80'), man(232, 112, [-16, 18, 16, 18], 'flat', YEL), [p('M262 40 L272 40 L262 50 L272 50'), p('M280 22 L294 22 L280 36 L294 36')]),
  'length until MB = MC': S(man(56, 112, [-16, 18, 34, -12], 'smile', YEL), [l(118, 104, 290, 104), l(118, 104, 118, 12), l(126, 24, 262, 92, GRN), l(126, 92, 262, 24, RED), c(194, 58, 9, INK), t(284, 96, 'MB', 18, GRN), t(284, 26, 'MC', 18, RED)]),
  bura: S(man(56, 112, [-16, 18, 24, -2], 'sad', YEL), man(264, 112, [-24, -2, 16, 18], 'flat', PNK), hand(82, 66, true), hand(238, 66), [r(140, 78, 40, 26, W), r(144, 74, 40, 26, YEL), q(264, 28, 24)]),
  'bura bluff': S(man(56, 112, [-16, -22, 24, -2], 'smile', YEL), man(264, 112, [-24, -2, 16, 18], 'sad', PNK), hand(82, 66, true), hand(238, 66), [t(160, 40, 'DAVI!', 38, RED), l(112, 18, 100, 8, RED), l(208, 18, 220, 8, RED), q(264, 28, 24)]),
  'bura quiet': S(man(56, 112, [-16, 18, 24, -2], 'sad', YEL), man(264, 112, [-24, -2, 18, -20], 'smile', PNK), hand(82, 66, true), hand(238, 66), [c(140, 40, 5, INK), c(156, 40, 5, INK), c(172, 40, 5, INK), t(56, 28, '-1', 24, RED), t(264, 28, '+1', 24, GRN)]),
  write: S(man(80, 112, [-16, 18, 14, -34], 'smile', YEL), man(150, 112, [-16, 18, 16, 18], 'smile', PNK), man(220, 112, [-16, 18, 14, -34]), [q(110, 34, 30), q(250, 34, 30)]),
  bye: S(...[40, 100, 160, 220, 280].map((x, i) => man(x, 112, [i % 2 ? -18 : -20, i % 2 ? -26 : 14, i % 2 ? 18 : 20, i % 2 ? 14 : -26], 'smile', [YEL, PNK, W][i % 3]))),
  crash: S([p('M120 96 L210 60 L176 104 L160 88 Z', W), p('M160 88 L210 60 L150 100 Z', W), l(222, 50, 232, 38, RED), l(206, 46, 208, 32, RED), l(228, 66, 244, 62, RED), t(84, 74, 'ouch', 24, RED)]),
  plane: [160, 110, [[p('M10 62 L150 12 L92 98 L70 72 Z', W), p('M70 72 L150 12 L62 92 Z', '#cfdcff'), l(10, 62, 70, 72)]]],
};
// things lying on the desk around the notepad (wide screens only)
export function deskArt(el) {
  const D = '#7a2413', put = (x, y, w, rot, s) => { const d = doodle(s, true); d.style.cssText = `left:${x};top:${y};width:${w}px;transform:rotate(${rot}deg)`; el.append(d); };
  put('6vw', '16vh', 230, -12, [230, 60, [[r(40, 16, 150, 26, YEL, D), r(10, 16, 30, 26, PNK, D), p('M190 16 L224 29 L190 42 Z', W, D)]]]);
  put('8vw', '58vh', 190, 10, SCENES.plane);
  put('84vw', '12vh', 150, 8, [150, 150, [[c(75, 75, 120, W, D), c(75, 75, 92, BRN, D), p('M128 50 Q160 75 128 100', null, D, 5)]]]);
  put('82vw', '60vh', 190, -8, [56, 44, [hand(24, 20, true)]]);
}

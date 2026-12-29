// The pictures of Chapter 13, drawn by hand with rough.js: payoff matrix, game tree, matrix with p and arrows, bars.
// A picture is a factory (ctx) → { el, show(list, quick) }. show() gets the commands of every step so far, [[commands, headline], …], and works
// out the state from the beginning, so any step can be opened directly. Best responses and equilibria are computed from the payoffs.
import rough from '../../ask/vendor/rough.esm.js';

export const RED = '#d42c22', BLUE = '#2440b8', INK = '#2b3a67', GREEN = '#1f8f55', YEL = '#ffd23f', GOLD = '#c98a00', PALE = '#fff1a8', GREY = '#8792b3';
export const NS = 'http://www.w3.org/2000/svg', W = 900;
export const num = (v) => (typeof v === 'number' ? (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US') : v);
const mc = document.createElement('canvas').getContext('2d'); export const width = (s, z, f = 'Patrick') => { mc.font = `${z}px ${f}, Patrick`; return mc.measureText(s).width; };
export const S = (tag, a = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); e.append(...kids); return e; };
export const T = (x, y, s, z = 38, col = INK, an = 'middle', o = {}) => { const e = S('text', { x, y, 'font-size': z, fill: col, 'text-anchor': an, ...o }); e.textContent = String(s).replace(/½/g, '1/2'); return e; };
// a label that fits into max: two lines first, then smaller
const fit = (x, y, s, z, col, an, max, o) => { if (width(s, z) > max && s.includes(' ')) { const w = s.split(' ').length, i = Math.ceil(w / 2), a = s.split(' ').slice(0, i).join(' '), b = s.split(' ').slice(i).join(' '), k = Math.min(1, max / Math.max(width(a, z), width(b, z))) * z; return S('g', {}, T(x, y - k * 0.48, a, k, col, an, o), T(x, y + k * 0.48, b, k, col, an, o)); } return T(x, y, s, Math.min(z, (z * max) / width(s, z)), col, an, o); };

// ---------- one sheet: everything is redrawn for each step, and only what is new is drawn with the pen ----------
export function sheet(h, reduced, draw) {
  const el = S('svg', { viewBox: `0 0 ${W} ${h}`, class: 'draw' }), rc = rough.svg(el), body = S('g'), men = S('g'); el.append(body, men); let seen = null, seed = 1; const M = {};
  const R = (kind, a, stroke = INK, o = {}) => rc[kind](...a, { stroke, strokeWidth: 2.6, roughness: 1.2, bowing: 1, seed: (seed = (seed * 7 + 13) % 997), ...o });
  // a stick person who walks to the new place; (x, y) = feet
  const man = (id, x, y, name, col, { s = 1, side = 1, o = 1, z = 40, mood = 'smile', max = 260 } = {}) => { let g = M[id]; if (!g) { g = M[id] = S('g', { class: 'man' }); for (let f = 0; f < (reduced ? 1 : 3); f++) { seed = 11 + f; const q = S('g', { class: reduced ? '' : `f f${f}` }), b = (k, a, p) => q.append(R(k, a, col, { strokeWidth: 3, roughness: 0.9, ...p })); b('circle', [0, -92 * s, 36 * s], { fill: '#fff', fillStyle: 'solid' }); b('line', [0, -73 * s, 0, -34 * s]); b('line', [0, -34 * s, -15 * s, 0]); b('line', [0, -34 * s, 15 * s, 0]); b('line', [0, -62 * s, -21 * s, -40 * s]); b('line', [0, -62 * s, 21 * s, -40 * s]); b('line', [-6 * s, -97 * s, -6 * s, -93 * s]); b('line', [6 * s, -97 * s, 6 * s, -93 * s]); b('path', [mood === 'smile' ? `M${-8 * s} ${-86 * s} Q0 ${-78 * s} ${8 * s} ${-86 * s}` : `M${-7 * s} ${-83 * s} L${7 * s} ${-83 * s}`]); g.append(q); }
        if (name) g.append(fit(side * 27 * s, -70 * s, name, z, col, side > 0 ? 'start' : 'end', max)); men.append(g); } g.style.transform = `translate(${x}px, ${y}px)`; g.style.opacity = o; };
  function show(list, quick) {
    seed = 1; const now = new Set(), items = []; body.replaceChildren();
    // key: the pen draws this mark when it is new; without a key it is simply there
    const put = (node, key, o = 1) => { if (o < 1) node.setAttribute('opacity', o); body.append(node); if (key) { now.add(key); if (seen && !seen.has(key)) items.push(node); } return node; };
    draw({ list, put, R, man, head: list.at(-1)?.[1] ?? '' });
    if (seen && !quick && !reduced) items.forEach((n, i) => { const P = n.querySelectorAll('path'); if (!P.length) return n.animate([{ opacity: 0 }, { opacity: +n.getAttribute('opacity') || 1 }], { duration: 260, delay: 80 + i * 90, fill: 'backwards' });
      P.forEach((p) => { const L = p.getTotalLength(); p.animate([{ strokeDasharray: L, strokeDashoffset: L }, { strokeDasharray: L, strokeDashoffset: 0 }], { duration: Math.min(700, 260 + L * 0.35), delay: 80 + Math.min(i, 5) * 120, easing: 'ease-in-out', fill: 'backwards' }); }); });
    seen = now;
  }
  return { el, show };
}
const headline = (put, h) => h && put(T(W / 2, 48, h, Math.min(52, (52 * (W - 30)) / width(h, 52, 'Gochi')), RED, 'middle', { class: 'gochi' }), 'h:' + h);

// ---------- payoff matrix ----------
// { A, B: player names, r, c: strategy names, p: rows of [a, b] (or one number), alt: { name: other payoffs }, sub }; a payoff may be [value, text]
// commands: A0 = fix column 0, underline A's best answer there · B1 = fix row 1, underline B's best answer · A, B = all of them
// N = highlight every cell with two underlines · o0,1 = green frame · xr0 / xc2 = cross out a row / column · f0,1 = only look at this cell (one step)
// cA0 / cB1 = only look at that column / row · @name = other payoffs · u = remove all underlines
export const mat = ({ A, B, r, c, p, alt = {}, sub = '', men = true }) => (ctx) => {
  const nr = r.length, nc = c.length, solo = !Array.isArray(p[0][0]) || typeof p[0][0][1] === 'string', X = 236, CW = 640 / nc, CH = { 1: 170, 2: 158, 3: 126, 5: 86 }[nr], Y = 246, cx = (j) => X + CW * (j + 0.5), cy = (i) => Y + CH * (i + 0.5), H = Y + CH * nr + (sub ? 56 : 16);
  const V = (v) => (typeof v === 'object' ? v[0] : v), tx = (v) => (typeof v === 'object' ? v[1] : num(v));
  let mx = 1; [p, ...Object.values(alt)].forEach((P) => P.forEach((R) => R.forEach((q) => (mx = Math.max(mx, solo ? width(tx(q), 100) : 2 * Math.max(width(tx(q[0]), 100), width(tx(q[1]), 100)) + 40)))));
  const z = Math.min(62, CH * 0.5, ((CW - 26) / mx) * 100);
  return sheet(H, ctx.reduced, ({ list, put, R, man, head }) => {
    let P = p, ua = new Set(), ub = new Set(), ne = [], ok = [], xr = new Set(), xc = new Set(), look = null, pA = null, pB = null; const ids = (n, x) => [...Array(n).keys()].filter((i) => !x.has(i)), val = (i, j, k) => (solo ? P[i][j] : P[i][j][k]);
    const best = (I, f) => { const m = Math.max(...I.map(f)); return I.filter((i) => f(i) === m); }, bA = (j) => best(ids(nr, xr), (i) => V(val(i, j, 0))), bB = (i) => best(ids(nc, xc), (j) => V(val(i, j, 1)));
    list.forEach(([cmd]) => { look = null; for (const t of (cmd ?? '').split(' ').filter(Boolean)) { let q;
      if ((q = /^(c?)A(\d)$/.exec(t))) { const j = +q[2]; look = ['A', j]; pB = j; if (!q[1]) { const b = bA(j); b.forEach((i) => ua.add(i + ',' + j)); pA = b[0]; } }
      else if ((q = /^(c?)B(\d)$/.exec(t))) { const i = +q[2]; look = ['B', i]; pA = i; if (!q[1]) { const b = bB(i); b.forEach((j) => ub.add(i + ',' + j)); pB = b[0]; } }
      else if (t === 'A') ids(nc, xc).forEach((j) => bA(j).forEach((i) => ua.add(i + ',' + j))); else if (t === 'B') ids(nr, xr).forEach((i) => bB(i).forEach((j) => ub.add(i + ',' + j)));
      else if (t === 'N') { ne = [...ua].filter((k) => solo || ub.has(k)); if (ne.length) [pA, pB] = ne[0].split(',').map(Number); } else if (t[0] === 'o') ok.push(t.slice(1)); else if (t[0] === 'f') { look = ['F', t.slice(1)]; [pA, pB] = t.slice(1).split(',').map(Number); }
      else if (t.startsWith('xr')) xr.add(+t.slice(2)); else if (t.startsWith('xc')) xc.add(+t.slice(2)); else if (t[0] === '@') P = alt[t.slice(1)]; else if (t === 'u') { ua = new Set(); ub = new Set(); ne = []; ok = []; } } });
    if (look) put(look[0] === 'A' ? S('rect', { x: X + CW * look[1], y: Y, width: CW, height: CH * nr, fill: PALE }) : look[0] === 'B' ? S('rect', { x: X, y: Y + CH * look[1], width: CW * nc, height: CH, fill: PALE }) : S('rect', { x: X + CW * +look[1].split(',')[1], y: Y + CH * +look[1].split(',')[0], width: CW, height: CH, fill: PALE }));
    ne.forEach((k) => { const [i, j] = k.split(',').map(Number); put(R('rectangle', [X + CW * j + 9, Y + CH * i + 9, CW - 18, CH - 18], 'none', { fill: YEL, fillStyle: 'hachure', fillWeight: 5, hachureGap: 8 }), 'ne' + k); });
    put(R('rectangle', [X, Y, CW * nc, CH * nr], INK, { strokeWidth: 3 })); for (let i = 1; i < nr; i++) put(R('line', [X, Y + CH * i, X + CW * nc, Y + CH * i])); for (let j = 1; j < nc; j++) put(R('line', [X + CW * j, Y, X + CW * j, Y + CH * nr]));
    r.forEach((s, i) => put(fit(X - 16, cy(i) + 13, s, 40, INK, 'end', 146), null, xr.has(i) ? 0.35 : 1)); c.forEach((s, j) => put(fit(cx(j), Y - 16, s, 40, INK, 'middle', CW - 10), null, xc.has(j) ? 0.35 : 1)); if (sub) put(T(X + CW * nc / 2, Y + CH * nr + 44, sub, Math.min(31, (31 * 640) / width(sub, 31)), '#5b6a9c'));
    P.forEach((q, i) => q.forEach((_, j) => { const k = i + ',' + j, dead = xr.has(i) || xc.has(j), on = !look || (look[0] === 'A' ? look[1] === j : look[0] === 'B' ? look[1] === i : look[1] === k), y = cy(i) + z * 0.32;
      (solo ? [0] : [0, 1]).forEach((n) => { const s = tx(val(i, j, n)), mine = !look || look[0] === 'F' || look[0] === 'AB'[n], w = width(s, z), x0 = solo ? cx(j) - w / 2 : n ? cx(j) + z * 0.16 : cx(j) - z * 0.16 - w; put(T(x0, y, s, z, n ? BLUE : RED, 'start'), `v${k}${n}${s}`, dead ? 0.22 : on ? (mine ? 1 : 0.35) : 0.3);
        if ((n ? ub : ua).has(k) && !dead) put(R('line', [x0 - 3, y + z * 0.17, x0 + w + 3, y + z * 0.17], n ? BLUE : RED, { strokeWidth: 4.2 }), `u${n}${k}`); });
      if (!solo) put(T(cx(j), y, ',', z, INK), null, dead || !on ? 0.3 : 0.7); }));
    ok.filter((k) => !ne.includes(k)).forEach((k) => { const [i, j] = k.split(',').map(Number); put(R('ellipse', [cx(j), cy(i), CW - 14, CH - 12], GREEN, { strokeWidth: 4.5, roughness: 1.6 }), 'ok' + k); });
    xr.forEach((i) => put(R('line', [X - 150, cy(i), X + CW * nc, cy(i)], RED, { strokeWidth: 5, roughness: 2.2 }), 'xr' + i)); xc.forEach((j) => put(R('line', [cx(j), Y - 44, cx(j), Y + CH * nr], RED, { strokeWidth: 5, roughness: 2.2 }), 'xc' + j));
    if (men) man('A', 34, Math.max(Y + 110, (pA == null ? Y + (CH * nr) / 2 : cy(pA)) + 48), '', RED); put(fit(X - 16, Y - 16, A, 42, RED, 'end', 215)); if (B && !men) put(T(X + CW * nc / 2, Y - 74, B, 42, BLUE)); else if (B) { const b = pB == null ? X + CW * nc / 2 - 60 : cx(pB), side = b > 700 ? -1 : 1; man('B' + side, b, Y - 58, B, BLUE, { side, z: 42 }); man('B' + -side, b, Y - 58, B, BLUE, { side: -side, z: 42, o: 0 }); } headline(put, head);
  });
};

// ---------- game tree ----------
// node: { p: name, w: 0 | 1 (who moves), k: [[action, node or [a, b]], …] }. commands (a path = branch numbers from the top, "" = the top):
// n1 = the player at that node picks the better branch · l1 = only look there (one step) · path = marker along all choices · v10 = look at this end point (one step)
export const tree = ({ t: root, sub = '' }) => (ctx) => {
  const nodes = [], leaves = [], leaf = Array.isArray, depth = (n) => (leaf(n) ? 0 : 1 + Math.max(...n.k.map(([, x]) => depth(x)))), D = depth(root), count = (n) => (leaf(n) ? 1 : n.k.reduce((s, [, x]) => s + count(x), 0)), nl = count(root);
  const Y0 = 176, gap = { 1: 230, 2: 218, 3: 196 }[D], step = Math.min(300, (W - 20) / nl), bw = Math.min(190, step - 12), s = D > 2 ? 0.72 : 0.85; let li = 0;
  const lay = (n, path, d) => { const y = Y0 + d * gap; if (leaf(n)) { const o = { v: n, path, x: W / 2 + (li++ - (nl - 1) / 2) * step, y }; leaves.push(o); return o; } const kids = n.k.map(([a, x], i) => [a, lay(x, path + i, d + 1)]), o = { n, path, x: (kids[0][1].x + kids[1][1].x) / 2, y, kids }; nodes.push(o); return o; }; lay(root, '', 0);
  const val = (n) => { if (leaf(n)) return { v: n, i: -1 }; const o = n.k.map(([, x]) => val(x).v), i = o[0][n.w] >= o[1][n.w] ? 0 : 1; return { v: o[i], i }; }, at = (path) => [...path].reduce((n, i) => n.k[+i][1], root), H = Y0 + D * gap + 76 + (sub ? 48 : 0);
  return sheet(H, ctx.reduced, ({ list, put, R, man, head }) => {
    let look = null, end = null, path = false; const done = new Set();
    list.forEach(([cmd]) => { look = end = null; for (const t of (cmd ?? '').split(' ').filter(Boolean)) { if (t === 'path') path = true; else if (t[0] === 'n' || t[0] === 'l') { look = t.slice(1); if (t[0] === 'n') done.add(look); } else if (t[0] === 'v') end = t.slice(1); } });
    const chosen = new Set(), off = []; done.forEach((q) => { const n = at(q), i = val(n).i; chosen.add(q + i); off.push(q + (1 - i)); });
    const way = []; if (path) { let n = root, q = ''; while (!leaf(n)) { const i = val(n).i; q += i; way.push(q); n = n.k[i][1]; } }
    const gone = (q) => off.some((x) => q.startsWith(x)), who = look == null ? null : at(look).w, cmp = new Set(); // the end points that the player in question compares
    if (look != null) at(look).k.forEach((_, i) => { let q = look + i, n = at(q); while (!leaf(n)) { const j = val(n).i; q += j; n = n.k[j][1]; } cmp.add(q); });
    for (const o of nodes) for (const [a, x] of o.kids) { const q = x.path, side = x.x < o.x ? -1 : 1, x1 = o.x + side * 12, y1 = o.y + 8, x2 = x.x, y2 = x.v ? x.y - 6 : x.y - 116 * s, inn = look == null || (q.startsWith(look) && q !== look), op = way.includes(q) ? 1 : gone(q) ? 0.32 : inn || cmp.size && [...cmp].some((k) => k.startsWith(q)) && q.startsWith(look) ? 1 : 0.4;
      if (way.includes(q)) put(S('line', { x1, y1, x2, y2, stroke: YEL, 'stroke-width': 24, 'stroke-linecap': 'round' }), 'way' + q);
      put(R('line', [x1, y1, x2, y2], INK), null, op); if (chosen.has(q)) put(R('line', [x1, y1, x2, y2], GREEN, { strokeWidth: 5.5 }), 'ch' + q, path && !way.includes(q) ? 0.35 : 1);
      if (off.includes(q)) { const mx = x1 + (x2 - x1) * 0.78, my = y1 + (y2 - y1) * 0.78; put(R('path', [`M${mx - 11} ${my - 11} L${mx + 11} ${my + 11} M${mx + 11} ${my - 11} L${mx - 11} ${my + 11}`], RED, { strokeWidth: 3.6 }), 'x' + q, 0.8); }
      const f = nl > 4 && !x.v ? 0.36 : 0.46, zz = nl > 4 ? 30 : 36; put(fit(x1 + (x2 - x1) * f + side * 15, y1 + (y2 - y1) * f + 4, a, zz, INK, side < 0 ? 'end' : 'start', x.v && nl > 3 ? Math.max(82, step * 0.62) : 250), null, op); }
    for (const o of leaves) { const q = o.path, win = way.at(-1) === q, d = cmp.size ? cmp.has(q) : end != null ? end === q : path ? win : !gone(q), b = [o.x - bw / 2, o.y, bw, 62];
      if (win) put(R('rectangle', b, 'none', { fill: YEL, fillStyle: 'hachure', fillWeight: 5, hachureGap: 8 }), 'win'); put(R('rectangle', b, INK), null, d ? 1 : 0.35); if ((end === q || cmp.has(q)) && !win) put(S('rect', { x: b[0] + 4, y: b[1] + 4, width: bw - 8, height: 54, fill: PALE }));
      const t = o.v.map(num), z = Math.min(44, ((bw - 18) / (2 * Math.max(...t.map((v) => width(v, 100))) + 40)) * 100); if (t.length < 2) put(T(o.x, o.y + 46, t[0], 44, RED), null, d ? 1 : 0.35); else { put(T(o.x, o.y + 46, ',', z, INK), null, d ? 0.7 : 0.3); t.forEach((v, k) => put(T(o.x + (k ? 1 : -1) * z * 0.16, o.y + 46, v, z, k ? BLUE : RED, k ? 'start' : 'end'), null, d ? (cmp.size && k !== who ? 0.35 : 1) : 0.35)); } }
    for (const o of nodes) { const side = o.path === '' ? 1 : o.x < W / 2 ? -1 : 1; man(o.path || 'top', o.x, o.y, o.n.p, o.n.w ? BLUE : RED, { s, side, z: nl > 4 ? 34 : 40, max: side < 0 ? Math.max(90, o.x - 32) : W - o.x - 30, o: path ? (o.path === '' || way.includes(o.path) ? 1 : 0.4) : look != null && look !== o.path ? 0.4 : gone(o.path) ? 0.4 : 1 }); }
    if (sub) put(T(W / 2, H - 14, sub, Math.min(31, (31 * 860) / width(sub, 31)), '#5b6a9c')); headline(put, head);
  });
};

// ---------- find p: the matrix with p and 1 − p next to the rows, arrows from p to the numbers and from the numbers to the equation ----------
// p: rows of [a, b] (a is faded) or only b; v: the two labels, t: for each column the two terms of its sum, e: lines of the solution (the last one is the answer)
// commands: p = write p and 1 − p · c0, c1 = build the sum of that column · = = make the two sums equal · eN = N lines of the solution
export const findp = ({ A, B, r, c, p, v = ['p', '1 − p'], t, e, sub = '' }) => (ctx) => {
  const X = 250, CW = 318, Y = 190, CH = 112, E = 506, cx = (j) => X + CW * (j + 0.5), cy = (i) => Y + CH * (i + 0.5), pair = Array.isArray(p[0][0]), nx = (j) => cx(j) + (pair ? 34 : 0), C = [GREEN, '#a33b94'], BG = ['#d9f3e4', '#f6dcf1'], z = 54;
  return sheet(E + 74 + 52 * (e.length - 1) + 32, ctx.reduced, ({ list, put, R, head }) => {
    const all = list.map(([q]) => q ?? '').join(' ').split(' ').filter(Boolean), now = (list.at(-1)[0] ?? '').split(' '), on = all.includes('p'), done = [0, 1].filter((j) => all.includes('c' + j)), cur = [0, 1].find((j) => now.includes('c' + j)), eqs = all.includes('='), ne = Math.max(0, ...all.map((q) => +(/^e(\d)$/.exec(q)?.[1] ?? 0)));
    const arrow = (x0, y0, qx, qy, x1, y1, col, key) => { const a = Math.atan2(y1 - qy, x1 - qx), h = (d) => `${x1 - 19 * Math.cos(a + d)} ${y1 - 19 * Math.sin(a + d)}`; put(R('path', [`M${x0} ${y0} Q${qx} ${qy} ${x1} ${y1} M${h(0.5)} L${x1} ${y1} L${h(-0.5)}`], col, { strokeWidth: 4, roughness: 0.7, disableMultiStroke: true }), key); };
    if (cur != null) put(S('rect', { x: X + CW * cur, y: Y, width: CW, height: CH * 2, fill: PALE }));
    put(R('rectangle', [X, Y, CW * 2, CH * 2], INK, { strokeWidth: 3 })); put(R('line', [X, Y + CH, X + CW * 2, Y + CH])); put(R('line', [X + CW, Y, X + CW, Y + CH * 2]));
    put(fit(X - 16, Y - 16, A, 40, RED, 'end', 225)); put(T(X + CW, Y - 62, B, 42, BLUE)); c.forEach((q, j) => put(fit(cx(j), Y - 16, q, 40, INK, 'middle', CW - 10)));
    r.forEach((q, i) => { put(fit(X - 14, cy(i) + 13, q, 38, INK, 'end', on ? 124 : 220)); if (on) { put(R('rectangle', [10, cy(i) - 30, 96, 60], C[+(v[i][0] === '1')], { fill: BG[+(v[i][0] === '1')], fillStyle: 'solid', strokeWidth: 3 }), 'bb' + i); put(T(58, cy(i) + 14, v[i], 42, C[+(v[i][0] === '1')]), 'bt' + i); } });
    for (const i of [0, 1]) for (const j of [0, 1]) { const q = p[i][j], b = pair ? q[1] : q, k = +(v[i][0] === '1'); if (pair) { put(T(cx(j) - 62, cy(i) + 17, num(q[0]), z, RED, 'middle'), null, on ? 0.22 : 1); put(T(cx(j) - 14, cy(i) + 17, ',', z, INK), null, on ? 0.2 : 0.7); }
      if (j === cur) put(R('ellipse', [nx(j), cy(i), Math.max(84, width(num(b), z) + 42), 70], C[k], { strokeWidth: 3.6, fill: '#fff', fillStyle: 'solid' }), `o${i}${j}`); put(T(nx(j), cy(i) + 18, num(b), z, BLUE)); }
    done.forEach((j) => { const [a, b] = t[j], f = 40, wa = width(a, f), wb = b ? width(b, f) + 12 : 0, x0 = cx(j) - (wa + wb) / 2, ks = b ? [+(v[0][0] === '1'), +(v[1][0] === '1')] : [null], half = ks.map((k, i) => (b ? (i ? x0 + wa + 12 + (wb - 12) / 2 : x0 + wa / 2) : cx(j) + (i ? 14 : -14)));
      if (cur === j) [0, 1].forEach((i) => { const k = +(v[i][0] === '1'), w = Math.max(84, width(num(pair ? p[i][j][1] : p[i][j]), z) + 42) / 2; arrow(108, cy(i) - 18, (108 + nx(j)) / 2, cy(i) - 74, nx(j) - w * 0.6, cy(i) - 31, C[k], `a${i}${j}`);
        const tx = b ? half[i] : cx(j) + (i ? 20 : -20); if (i) arrow(nx(j), cy(1) + 37, nx(j) + 8, E - 66, tx, E - 40, C[k], `d${i}${j}`); else arrow(nx(j) - w * 0.92, cy(0) + 16, cx(j) - CW * 0.52, cy(1) + 20, tx, E - 40, C[k], `d${i}${j}`); });
      put(S('rect', { x: cx(j) - Math.max(130, wa + wb + 26) / 2, y: E - 36, width: Math.max(130, wa + wb + 26), height: 54, rx: 8, fill: '#eef3ff' }), 'eb' + j); put(T(x0, E + 4, a, f, b ? C[ks[0]] : INK, 'start'), 'ea' + j); if (b) put(T(x0 + wa + 12, E + 4, b, f, C[ks[1]], 'start'), 'ec' + j); });
    if (eqs) put(T(X + CW, E + 6, '=', 58, RED), '=');
    e.slice(0, ne).forEach((q, i) => { const y = E + 74 + 52 * i, last = i === e.length - 1, w = width(q, 44) + 40; if (last) put(R('rectangle', [X + CW - w / 2, y - 40, w, 56], '#c98a00', { fill: YEL, fillStyle: 'solid', strokeWidth: 3 }), 'lb'); put(T(X + CW, y, q, 44, INK), 'l' + i); });
    if (sub && !done.length) put(T(X + CW, Y + CH * 2 + 44, sub, 31, '#5b6a9c')); headline(put, head);
  });
};

// ---------- a row of bars: [[name, value, colour, text], …]; command bN = show the first N bars ----------
export const bars = ({ list: B, max, sub = '' }) => (ctx) => sheet(690, ctx.reduced, ({ list, put, R, head }) => {
  const n = Math.max(0, ...list.map(([q]) => +(/b(\d+)/.exec(q ?? '')?.[1] ?? 0))), st = 860 / B.length, Y0 = 590; put(R('line', [20, Y0, 880, Y0], INK, { strokeWidth: 3 }));
  B.slice(0, n).forEach(([name, v, col, t], i) => { const x = 20 + st * (i + 0.5), h = (v / max) * 420; if (h) put(R('rectangle', [x - st * 0.32, Y0 - h, st * 0.64, h], col, { fill: col, fillStyle: 'hachure', fillWeight: 2.6, hachureGap: 9 }), 'b' + i); put(T(x, Y0 - h - 16, t ?? num(v), 46, col), 'v' + i); put(T(x, Y0 + 40, name, Math.min(34, (34 * st) / width(name, 34)), INK), 'n' + i); });
  if (sub) put(T(W / 2, 672, sub, Math.min(31, (31 * 860) / width(sub, 31)), '#5b6a9c')); headline(put, head); });

// several pictures one after another: [[first step, picture], …]; each one only gets the commands from its own first step on
export const seq = (...Z) => (ctx) => { const el = document.createElement('div'), O = Z.map(([f, m]) => [f, m(ctx)]); el.className = 'seq'; return { el, show(list, quick) { const on = O.filter(([f]) => f < list.length).at(-1); if (el.firstChild !== on[1].el) el.replaceChildren(on[1].el); on[1].show(list.slice(on[0]), quick); } }; };
// any drawing: draw(tools) with tools.list, put, R (rough shape), man, head
export const free = (h, draw) => (ctx) => sheet(h, ctx.reduced, (t) => { draw(t); headline(t.put, t.head); });

// Part A of the problem set: 34 multiple-choice questions. Each scene shows the question's figure, and its answer once solved.
import * as THREE from 'three';
import { C, Chart, Tokens, V, bar, box, clamp, fmt, gsap, label, lerp, pawn, platform, rod, smooth, usd } from '../kit.js';
import { Blocks, Markets, Stairs } from '../scenes.js';
import { balance, cap, city, coffee, coupon, crate, crowd, flask, laptop, pedestal, pill, plane, ticket, tooth } from '../props.js';
import { quizSlide } from '../ui.js?v=6';

const FRONT = [-0.1, 0.13, 1];
const G = (...o) => { const g = new THREE.Group(); if (o.length) g.add(...o); return g; };
const at = (m, x, y, z = 0, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; return m; };
const tw = (ctx, S, to, render, dur = 1.3) => { gsap.killTweensOf(S); gsap.to(S, { ...to, duration: ctx.reduced ? 0.01 : dur, ease: 'power2.inOut', onUpdate: render }); };
const nm = (h, x, y, z = 1, cls = 'name', c) => { const l = label(h, cls, c); l.position.set(x, y, z); return l; };
const HOLO = { dir: [-0.08, 0.2, 1], target: [0, 2.5, 0], w: 13, h: 10 };

// a set of models on one hologram pedestal; items[n] = { make(), solved: [labels shown with the solution] }
function gallery(items, color = C.cs) {
  const g = new THREE.Group(), P = {};
  for (const [n, it] of Object.entries(items)) { const m = it.make(), p = pedestal(m, it.color ?? color); p.visible = false; g.add(p); const ls = (it.solved ?? []).map(([h, x, y, c]) => { const l = nm(h, x, y, 1.5, 'big', c); p.add(l); return l; }); P[n] = { p, m, ls, spin: it.spin ?? 0.35, grow: { k: 0 } }; }
  let cur = null;
  return {
    g, has: (n) => !!P[n], hide() { if (cur) cur.p.visible = false; cur = null; },
    show(n, solved) { const N = P[n]; if (cur !== N) { if (cur) cur.p.visible = false; cur = N; N.p.visible = true; gsap.fromTo(N.grow, { k: 0 }, { k: 1, duration: 0.9, ease: 'back.out(1.5)' }); } N.ls.forEach((l) => l.op(solved ? 1 : 0)); },
    update(dt, t) { if (!cur) return; cur.p.spin.scale.setScalar(Math.max(cur.grow.k, 0.01)); cur.p.spin.rotation.y = cur.spin ? Math.sin(t * cur.spin) * 0.5 : 0; cur.m.position.y = (cur.m.userData.y ??= cur.m.position.y) + Math.sin(t * 1.4) * 0.08; cur.m.tick?.(t); },
  };
}

export const QUIZ = [
  // ---------- 1–6 ----------
  quizSlide({ from: 1, to: 6, title: 'What it is and what it needs', build() {
    const Gx = gallery({
      1: { make: () => G(at(ticket('#7c3aed', 'SEAT 12'), -1.9, 2.4, 0, 0.25), at(ticket('#7c3aed', 'SEAT 12'), 1.9, 2.4, 0, -0.25), at(pawn(C.lo, 1.1), -1.9, 0, 0.6), at(pawn(C.hi, 1.1), 1.9, 0, 0.6)), solved: [['same seat, two prices', 0, 4.6, C.profit]] },
      2: { make: crowd, solved: [['same cost for every group', 0, 3.4, C.profit]] },
      3: { make: () => G(at(laptop(), -1.7, 0.2, 0, 0.3), at(cap(), 1.9, 1.6, 0.3, -0.3)), solved: [['higher price', -1.8, 3.4, C.hi], ['lower price', 1.9, 3.4, C.lo]] },
      4: { make: () => G(city(-1.6), city(1.6)), solved: [['same demand, same price', 0, 3.7, C.profit]] },
      5: { make: () => G(at(crate(1.3), -0.8, 0.65, 0), at(crate(1.3), 0.75, 0.65, 0.2, 0.3), at(crate(1.3), 0, 1.95, 0, 0.15)), solved: [['easy to ship and resell', 0, 3.7, C.loss]] },
      6: { make: () => G(at(crate(1.5), -1.9, 0.75), at(tooth(1.1), 1.8, 1.3), nm('Industry: 85 cents', -1.9, 2.4, 0, 'val', C.lo), nm('Dentures: $22', 1.8, 3.2, 0, 'val', C.hi)), spin: 0, solved: [['arbitrage would bring $22 down to 85 cents', 0, 4.3, C.loss]] },
    });
    return { group: Gx.g, view: HOLO, show: Gx.show, update: Gx.update };
  } }),

  // ---------- 7–12, Figure 1 ----------
  quizSlide({ from: 7, to: 12, title: 'Figure 1: two markets', build(ctx) {
    const y = [[10], [20], [30], [40], [50], [60], [70], [80]];
    const M = new Markets({ mc: 20, w: 9.4, gap: 3.4, mcText: 'MC = $20', markets: [
      { title: 'Market 1', sub: 'Demand: P = 80 − Q', color: C.hi, a: 80, b: 1, xMax: 84, yMax: 84, p: 50, dem: 'D', xLabel: 'Quantity', xt: [10, 20, 30, 40, 50, 60, 70].map((x) => [x]), yt: y },
      { title: 'Market 2', sub: 'Demand: P = 44 − Q/2', color: C.lo, a: 44, b: 0.5, xMax: 94, yMax: 84, p: 32, dem: 'D', xLabel: 'Quantity', xt: [20, 40, 60, 80].map((x) => [x]), yt: y }] });
    const X = M.txt, two = { p0: 50, p1: 32, q0: 1, q1: 1 }, r = () => M.render();
    const A = {
      7: { mr0: 1, q0: 1 }, 8: { mr1: 1, q1: 1 }, 9: { ...two, pr0: 1, pr1: 1, tot: 1 }, 10: { p0: 38, p1: 38, q0: 1, q1: 1, pr0: 1, pr1: 1, sh0: 1, sh1: 1, tot: 1 },
      11: { ...two, hl0: 1, ha0: 30, hb0: 42, hl1: 1, ha1: 12, hb1: 24, tot: 1 }, 12: { ...two, pr0: 1, pr1: 1 },
    };
    r();
    return { group: M.g, view: { dir: FRONT, target: [-0.3, 5.2, 0], w: 26, h: 15 }, show(n, s) {
      X.sh0 = X.sh1 = 'one price $38'; X.pr0 = X.pr1 = undefined; X.tot = ''; X.hc0 = C.loss; X.hc1 = C.gain; X.ht0 = '12 units lost'; X.ht1 = '12 units gained';
      if (s) { if (n === 9) X.tot = 'Profit: 900 + 288 = $1,188'; if (n === 10) X.tot = 'Profit: 18 × 54 = $972'; if (n === 11) X.tot = 'Total quantity: 54 before, 54 after'; if (n === 12) { X.pr0 = 'markup $30'; X.pr1 = 'markup $12'; } }
      tw(ctx, M.S, M.base({ p0: M.S.p0, p1: M.S.p1, ...(s ? A[n] : {}) }), r); if (s && (n === 9 || n === 10)) gsap.delayedCall(1, () => M.pay(ctx));
    } };
  } }),

  // ---------- 13–18 ----------
  quizSlide({ from: 13, to: 18, title: 'Who gets the higher price?', build(ctx) {
    const g = new THREE.Group();
    // 13: units move from City B to City A
    const c = G(), n = 24, tk = new Tokens(n, { geo: new THREE.BoxGeometry(0.6, 0.6, 0.6), color: C.cs }), pa = platform(3, C.hi), pb = platform(3, C.lo); pa.position.x = -3.7; pb.position.x = 3.7;
    const ba = bar(C.mr, 1.1, 1.1), bb = bar(C.mr, 1.1, 1.1), S = { q: 12 }; ba.position.set(-8, 0, 0); bb.position.set(8, 0, 0); c.add(pa, pb, tk.mesh, ba, bb, nm('City A', -3.7, -1, 2.6), nm('City B', 3.7, -1, 2.6));
    const spot = (i, s) => { const k = s ? n - 1 - i : i; return V((s ? 3.7 : -3.7) + ((k % 3) - 1) * 0.8, 0.3 + Math.floor(k / 9) * 0.68, (Math.floor((k % 9) / 3) - 1) * 0.8); };
    const mk = new THREE.Color(), cA = new THREE.Color(C.hi), cB = new THREE.Color(C.lo);
    const r13 = () => { for (let i = 0; i < n; i++) { const u = smooth(S.q - i), a = spot(i, 1).lerp(spot(i, 0), u); a.y += Math.sin(u * Math.PI) * 2.6; tk.put(i, a.x, a.y, a.z, 1, mk.copy(cB).lerp(cA, u), u * 3.14); } tk.done(); ba.set(14 * 0.3, 'MR = $14'); bb.set(9 * 0.3, 'MR = $9'); };
    // 14: the profit hill π = (P − 20)(240 − 4P)
    const H = new Chart({ w: 13, h: 8, xMax: 66, yMax: 1750, xLabel: 'Price', yLabel: 'Profit', xt: [20, 30, 40, 50, 60].map((v) => [v, usd(v)]), yt: [[400], [800], [1200], [1600]], title: 'π = (P − 20)(240 − 4P) = −4P² + 320P − 4,800', color: C.profit });
    const S4 = { d: 0, p: 24 }, f = (p) => (p - 20) * (240 - 4 * p), hp = Array.from({ length: 61 }, (_, i) => { const p = 20 + (40 * i) / 60; return [p, f(p)]; });
    const r14 = () => { H.curve('c', hp, { color: C.profit, r: 0.09, reveal: S4.d }); H.titleL.op(S4.d); H.point('b', S4.p, f(S4.p), { color: C.profit, o: S4.d, xt: usd(S4.p), yt: usd(f(S4.p)) }); };
    const dem14 = nm('Demand: Q = 240 − 4P, MC = $20', 0, 9.9, 0, 'ctitle', C.cs); H.group.add(dem14);
    // 15: markups at the zoo
    const z = G(), zs = { k: 0 }, zp = platform(5.6, C.mr); z.add(zp); const zb = [[C.hi, 30, -2.3, 'Adults', 1.5], [C.lo, 15, 2.3, 'Children', 3]].map(([col, p, x, t, e]) => { const a = bar('#64748b', 2, 2), b = bar(col, 2, 2), l = nm(t, x, -0.9, 2.4), w = pawn(col, t === 'Adults' ? 1.2 : 0.85), i1 = nm('cost $10', x, 1.1, 1.2, 'area'), i2 = nm('', x, 1, 1.2, 'area', col); a.position.x = b.position.x = x; z.add(a, b, l, w, i1, i2); return { a, b, p, x, w, i2, e, l, t }; });
    const r15 = () => zb.forEach((o) => { const k = 0.21; o.a.set(10 * k); o.b.set((o.p - 10) * k, usd(o.p), 10 * k); o.w.position.set(o.x, o.p * k + 1.1, 0); o.i2.position.y = ((10 + o.p) / 2) * k; o.i2.set(`markup ${usd(o.p - 10)}`); o.l.set(zs.k > 0.5 ? `${o.t}<small>|E<sub>d</sub>| = ${fmt(o.e)}</small>` : o.t); });
    const Gx = gallery({
      16: { make: () => at(plane(1.25), 0, 2.4), spin: 0.5, solved: [['booked late: less elastic', 0, 4.7, C.hi]] },
      17: { make: () => at(coupon(), 0, 2.3), spin: 0.5, solved: [['sorts out price-sensitive customers', 0, 4.6, C.lo]] },
      18: { make: () => { const h = at(cap(), 0, 2.9); const o = G(h); [['#2dd4bf', 0.6], ['#60a5fa', 0.9], ['#a78bfa', 1.2], ['#f472b6', 1.6]].forEach(([k, s], i) => o.add(at(box(0.7, s, 0.7, k), -1.5 + i, s / 2, 0.6))); return o; }, solved: [['a price close to each family’s maximum', 0, 4.8, C.profit]] },
    });
    Gx.g.scale.setScalar(1.45); g.add(c, H.group, z, Gx.g); r13(); r14(); r15(); const views = { 13: c, 14: H.group, 15: z };
    return { group: g, view: { dir: [-0.06, 0.22, 1], target: [0, 3.6, 0], w: 19, h: 13 }, update: Gx.update, show(q, s) {
      c.visible = H.group.visible = z.visible = false; if (views[q]) { Gx.hide(); views[q].visible = true; } else Gx.show(q, s);
      if (q === 13) tw(ctx, S, { q: s ? 15 : 12 }, r13, 2.4); if (q === 14) tw(ctx, S4, { d: s ? 1 : 0, p: s ? 40 : 24 }, r14, 1.8); if (q === 15) tw(ctx, zs, { k: s ? 1 : 0 }, r15, 0.5);
    } };
  } }),

  // ---------- 19–25, Figure 2 ----------
  quizSlide({ from: 19, to: 25, title: 'Figure 2 and perfect price discrimination', build(ctx) {
    const g = new THREE.Group(), t9 = [10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => [x]);
    const M = new Markets({ mc: 30, w: 13.5, h: 9.6, mcText: 'MC = $30', markets: [{ title: 'Demand: P = 90 − Q', color: C.cs, a: 90, b: 1, xMax: 94, yMax: 94, p: 60, dem: 'D', tx: -0.2, xLabel: 'Quantity', xt: t9, yt: t9 }] }), X = M.txt; X.hc0 = C.loss;
    const N = new Markets({ mc: 0, w: 13.5, h: 9.6, mcText: '', markets: [{ title: 'Demand: P = 75 − 3Q', color: C.cs, a: 75, b: 3, xMax: 27, yMax: 80, p: 45, xLabel: 'Quantity', xt: [[5], [10], [15], [20], [25]], yt: [[15], [30], [45], [60], [75]] }] });
    const W = new Stairs({ v: [15, 13, 11, 9, 7, 5, 3], mc: 4, yMax: 16, w: 13.5, h: 8.4, yt: [[3], [6], [9], [12], [15]] }), wt = nm('', 0, 11.4, 0, 'big', C.profit); W.g.add(wt);
    g.add(M.g, N.g, W.g); const r = () => M.render(), rn = () => N.render(), rw = () => W.render(); r(); rn(); rw();
    const fig = { mr0: 1, q0: 0, cs0: 1, pr0: 1, k0: 1, hl0: 1, ha0: 30, hb0: 60 };
    return { group: g, view: { dir: FRONT, target: [0, 5.8, 0], w: 18.5, h: 17 }, show(q, s) {
      M.g.visible = q <= 22; N.g.visible = q === 23; W.g.visible = q >= 24;
      if (q <= 22) {
        Object.assign(X, { cs0: 'F', pr0: 'G', ht0: 'H', k0: 'K', sw0: '', tot: '' }); let to = q === 19 ? { mr0: 0 } : fig;
        if (s) { if (q === 19) { to = { sw0: 60, tot: 1 }; X.sw0 = 'all of it is profit'; X.tot = 'Consumer surplus 0, deadweight loss 0'; } if (q === 20) { to = { ...fig, q0: 1, cs0: 0.55, k0: 0.55, hl0: 0.55, tot: 1 }; X.pr0 = 'G = $900'; X.tot = 'Profit: 30 × 30 = $900'; } if (q === 21) { to = { sw0: 60, k0: 0, tot: 1 }; X.sw0 = 'F + G + H'; X.tot = 'Profit: $1,800'; } if (q === 22) { to = { sw0: 60, tot: 1 }; X.sw0 = 'every unit above MC is sold'; X.tot = 'Deadweight loss: 0'; } }
        tw(ctx, M.S, M.base({ ...to }), r, s ? 2 : 1);
      } else if (q === 23) { N.txt.sw0 = ''; N.txt.tot = 'MR at Q = 10: the price, $45'; tw(ctx, N.S, N.base({ mco: 0, sw0: s ? 10 : 0, tot: s ? 1 : 0 }), rn, 2); }
      else { wt.set(!s ? '' : q === 24 ? 'Profit: 3 × 7 = $21' : 'Profit: 11 + 9 + 7 + 5 + 3 + 1 = $36').op(s ? 1 : 0); tw(ctx, W.S, W.base(q === 24 ? { p: s ? 11 : 15, sell: s ? 1 : 0, sh: s ? 1 : 0 } : { p: 11, sell: 1, sh: s ? 0 : 1, sweep: s ? 7 : 0 }), rw, s && q === 25 ? 2.6 : 1.2); }
    } };
  } }),

  // ---------- 26–30 ----------
  quizSlide({ from: 26, to: 30, title: 'Welfare, research and tying', build() {
    const Gx = gallery({
      26: { make: () => { const b = balance(); return b; }, spin: 0.2, solved: [['new buyers, new trades', 0, 4.6, C.gain]] },
      27: { make: () => { const o = G(at(city(0), -2, 0), at(pill(0.55), -2, 3.4), at(crate(0.9, '#a3794b'), 1.4, 0.45), at(crate(0.9, '#a3794b'), 2.4, 0.45, 0.3, 0.3), at(pill(0.55), 1.9, 2.1), nm('$12', -2, 4.6, 0, 'val', C.hi), nm('$1', 1.9, 3.3, 0, 'val', C.lo)); return o; }, spin: 0.25, solved: [['one world price: near $12', 0, 5.5, C.loss]] },
      28: { make: () => at(flask(), 0, 0.1), color: C.lo, solved: [['profit covers the fixed cost', 0, 4, C.profit]] },
      29: { make: () => at(coffee(), -0.6, 0), spin: 0.5, solved: [['tying', 0, 4, C.profit]] },
      30: { make: () => { const o = G(at(coffee(), -1.4, 0), at(pawn(C.hi, 1.4), 2.3, 0, 0.8)); o.tick = (t) => o.children[0].tick(t); return o; }, spin: 0.4, solved: [['heavy users pay more in total', 0, 4, C.hi]] },
    });
    return { group: Gx.g, view: { ...HOLO, target: [0, 2.7, 0] }, show: Gx.show, update: Gx.update };
  } }),

  // ---------- 31–34, Table 1 ----------
  quizSlide({ from: 31, to: 34, title: 'Table 1 and bundling',
    extra: (n) => (n < 33 ? '<table><tr><th>Table 1</th><th>Nino</th><th>Levan</th></tr><tr><td>Films</td><td>$12</td><td>$5</td></tr><tr><td>Sports</td><td>$4</td><td>$10</td></tr></table>' : ''),
    build(ctx) {
      const B = new Blocks({ buyers: ['Nino', 'Levan'], goods: ['Films', 'Sports'], values: [[12, 4], [5, 10]], scale: 0.52 }), tot = nm('', 0, 11.6, 0, 'big', C.profit); B.g.add(tot);
      const Gx = gallery({ 34: { make: balance, spin: 0.2, solved: [['total surplus can rise or fall', 0, 4.6, C.profit]] } }); Gx.g.scale.setScalar(1.6); const g = G(B.g, Gx.g);
      const same = { v00: 9, v01: 8, v10: 4, v11: 4 };
      return { group: g, view: { dir: [-0.14, 0.15, 1], target: [0, 5, 0], w: 17, h: 16 }, update(dt, t) { if (B.g.visible) B.render(); Gx.update(dt, t); }, show(q, s) {
        B.g.visible = q < 34; if (q === 34) return Gx.show(q, s); Gx.hide();
        const to = { 31: s ? { so: 1, pa: 12, pb: 10 } : {}, 32: s ? { merge: 1, so: 1, pab: 15 } : { merge: 1 }, 33: s ? { ...same, merge: 1 } : { ...same } }[q];
        tot.set(!s ? (q === 33 ? 'illustrative values' : '') : { 31: 'Revenue: 12 + 10 = $22', 32: 'Revenue: 2 × 15 = $30', 33: 'illustrative: the bundle values still differ, $17 and $8' }[q]).op(s || q === 33 ? 1 : 0); tw(ctx, B.S, B.base(to), () => {}, 1.8);
      } };
    } }),
];

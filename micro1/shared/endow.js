// Endowment economics (Micro 1 Ch. 9, reused in Ch. 10): demand with an endowment, the three-effect Slutsky
// and the drawing of it on a shared Diagram.
import { COL, fmt, sgn, icPoints } from './map.js';

// extra colours for this chapter
export const C9 = { omega: '#67e8f9', eie: '#fb7185', cash: '#60a5fa', buy: '#fbbf24', sell: '#34d399', bad: '#fb7185' };

// demand systems: dem(p1, m) -> [x1, x2]   (p2 is fixed inside)
export const DEM = {
  cd: (a, p2) => (p, m) => [a * m / p, (1 - a) * m / p2],
  pc: (p2) => (p, m) => [m / (p + p2), m / (p + p2)],                       // perfect complements 1:1
  // one good + "everything else" (good 2 = money left over, p2 = 1): x = c0 + αm − βp + γm/p
  lin: ({ c0 = 0, al = 0, be = 0, ga = 0 }) => (p, m) => { const x = c0 + al * m - be * p + ga * m / p; return [x, m - p * x]; },
};

// The three effects of p1 -> p1n for a consumer who owns ω = (w1, w2)
//   A = x(p, m), B = x(p', m'), D = x(p', m), C = x(p', m'')
export function endow({ dem, w1, w2 = 0, p1, p2 = 1, p1n }) {
  const dp = p1n - p1;
  const m = p1 * w1 + p2 * w2;
  const A = dem(p1, m);
  const m1 = m + A[0] * dp;          // Slutsky-compensated income m′
  const m2 = m + w1 * dp;            // new value of the endowment m″
  const B = dem(p1n, m1), D = dem(p1n, m), C = dem(p1n, m2);
  return { w1, w2, p1, p2, p1n, dp, m, m1, m2, A, B, D, C,
    SE: B[0] - A[0], IE: D[0] - B[0], EIE: C[0] - D[0], TE: C[0] - A[0], net: A[0] - w1 };
}

export const names4 = ['Substitution Δx<sup>s</sup>', 'Ordinary income Δx<sup>n</sup>', 'Endowment income Δx<sup>w</sup>', 'Total Δx'];
export const colors4 = [COL.se, COL.ie, C9.eie, COL.te];

// draw the endowment decomposition for a Cobb-Douglas or 1:1-complements consumer
// stage 0: start · 1: new price · 2: pivot (SE) · 3: hold cash (ordinary IE) · 4: back to goods (endowment IE)
// pLab(p, isNew) labels a budget line (default 'p₁ = …'); wName names the endowment point (default ω)
export function drawEndow(D, r, { stage = 4, kind = 'cd', a = 0.5, x1 = 'x₁', wName = 'ω',
  pLab = (p, n) => `p₁${n ? '′' : ''} = ${fmt(p)}` } = {}) {
  const ic = (p, col, o = {}) => {
    if (kind === 'pc') { const v = Math.min(p[0], p[1]); return [[v, D.yMax], [v, v], [D.xMax, v]]; }
    return icPoints(a, p[0] ** a * p[1] ** (1 - a), D.xMax, D.yMax);
  };
  const show = (ids, on) => ids.forEach((id) => D.show(id, on));
  D.budget('b0', r.p1, r.p2, r.m, { color: COL.old, text: pLab(r.p1, false), at: 0.12 });
  D.polyline('icA', ic(r.A), { color: COL.ic, r: 0.05 });
  D.flag('fW', r.w1, r.w2, { color: C9.omega, text: `${wName} (${fmt(r.w1)}, ${fmt(r.w2)})`, h: 2.4 });
  D.flag('fA', ...r.A, { color: COL.old, text: `A (${fmt(r.A[0])}, ${fmt(r.A[1])})`, side: -1 });
  if (stage >= 1) {
    D.budget('b1', r.p1n, r.p2, r.m2, { color: COL.new, text: `${pLab(r.p1n, true)}, m″ = ${fmt(r.m2)}`, at: 0.3 });
    D.polyline('icC', ic(r.C), { color: COL.icNew, r: 0.04, opacity: 0.7 });
    D.flag('fC', ...r.C, { color: COL.new, text: `C (${fmt(r.C[0])}, ${fmt(r.C[1])})`, h: 2.1 });
    D.arrow('aTE', r.A[0], r.C[0], 3, { color: COL.te, text: `total Δ${x1} = ${sgn(r.TE)}` });
  }
  show(['b1', 'icC', 'fC', 'aTE'], stage >= 1);
  if (stage >= 2) {
    D.budget('bc', r.p1n, r.p2, r.m1, { color: COL.comp, dashed: true, text: `m′ = ${fmt(r.m1)}`, at: 0.55 });
    D.flag('fB', ...r.B, { color: COL.comp, text: `B (${fmt(r.B[0])}, ${fmt(r.B[1])})`, h: 1.5, side: -1 });
    D.arrow('aSE', r.A[0], r.B[0], 0, { color: COL.se, text: `substitution ${sgn(r.SE)}` });
  }
  show(['bc', 'fB', 'aSE'], stage >= 2);
  if (stage >= 3) {
    D.budget('bm', r.p1n, r.p2, r.m, { color: C9.cash, dashed: true, text: `cash m = ${fmt(r.m)}`, at: 0.75 });
    D.flag('fD', ...r.D, { color: C9.cash, text: `D (${fmt(r.D[0])}, ${fmt(r.D[1])})`, h: 1.2 });
    D.arrow('aIE', r.B[0], r.D[0], 1, { color: COL.ie, text: `ordinary income ${sgn(r.IE)}` });
  }
  show(['bm', 'fD', 'aIE'], stage >= 3);
  if (stage >= 4) D.arrow('aEIE', r.D[0], r.C[0], 2, { color: C9.eie, text: `endowment income ${sgn(r.EIE)}` });
  show(['aEIE'], stage >= 4);
}

export function niceCeil(v) {
  const p = 10 ** Math.floor(Math.log10(v)), f = v / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
}

// buyer / seller badge for net demand d = x − ω
export function sideOf(d) {
  if (Math.abs(d) < 1e-9) return { cls: 'k-zero', text: 'Neither: consumes ω' };
  return d > 0 ? { cls: 'k-buy', text: `Net buyer (+${fmt(d)})` } : { cls: 'k-sell', text: `Net seller (${fmt(d)})` };
}

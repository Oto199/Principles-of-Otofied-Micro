// Ch. 10 helpers: interest-rate labels and intertemporal maths (no inflation, p1 = p2 = 1 unless stated).
import { fmt } from '../shared/map.js';

export const pct = (r, d = 1) => `${fmt(r * 100, d)}%`;
// label for a budget line drawn in future-value form, where the "price" of c1 is 1 + r
export const rLab = (p, isNew) => `r${isNew ? '′' : ''} = ${pct(p - 1)}`;
export const pv = (m1, m2, r) => m1 + m2 / (1 + r);
export const fv = (m1, m2, r) => (1 + r) * m1 + m2;
export function nice(v) {
  const p = 10 ** Math.floor(Math.log10(v)), f = v / p;
  return ([1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => f <= s + 1e-9) || 10) * p;
}
// lender / borrower badge from saving s = m1 − c1
export function role(s) {
  if (Math.abs(s) < 1e-6) return { cls: 'k-zero', text: 'Neither: consumes E' };
  return s > 0 ? { cls: 'k-sell', text: `Lender: saves ${fmt(s)}` } : { cls: 'k-buy', text: `Borrower: borrows ${fmt(-s)}` };
}

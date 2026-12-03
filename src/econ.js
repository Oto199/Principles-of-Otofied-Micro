// Linear partial-equilibrium trade model.
//   Demand:  Qd = a - b·P      Supply:  Qs = c + d·P     (b, d > 0)
// Quantities are in millions of units, prices in $ per unit, so every
// area (surplus, revenue, deadweight loss) comes out in $ millions.

export const LECTURE = { a: 900, b: 100, c: -200, d: 100, Pw: 2, t: 2 };
// Lecture 09 shirt market check:
//   P = $2 -> Qs = 0,   Qd = 700  (imports 700M)
//   P = $4 -> Qs = 200, Qd = 500  (imports 300M)
//   A = 200, B = 200, C = 600, D = 200, consumer loss = 1,200 ($M)

export function makeMarket({ a, b, c, d }) {
  const D = (P) => Math.max(0, a - b * P);
  const S = (P) => Math.max(0, c + d * P);
  const choke = a / b;                 // price where Qd hits 0
  const pMinS = Math.max(0, -c / d);   // price where supply starts
  const Pstar = (a - c) / (b + d);
  const Qstar = D(Pstar);

  // ∫_P^choke D(x) dx
  const CS = (P) => {
    if (P >= choke) return 0;
    const p0 = Math.max(0, P);
    return 0.5 * (D(p0) + 0) * (choke - p0);
  };
  // ∫_0^P S(x) dx
  const PS = (P) => {
    if (P <= pMinS) return 0;
    return 0.5 * (S(pMinS) + S(P)) * (P - pMinS);
  };
  // ∫_p1^p2 D(x) dx  (consumer surplus lost when price rises p1 -> p2)
  const intD = (p1, p2) => CS(p1) - CS(p2);

  return { a, b, c, d, D, S, CS, PS, intD, choke, pMinS, Pstar, Qstar };
}

export function freeTrade(m, Pw) {
  const qd = m.D(Pw), qs = m.S(Pw);
  const cs = m.CS(Pw), ps = m.PS(Pw);
  const csA = m.CS(m.Pstar), psA = m.PS(m.Pstar);
  return {
    P: Pw, qd, qs,
    imports: Math.max(0, qd - qs),
    exports: Math.max(0, qs - qd),
    cs, ps, total: cs + ps,
    csA, psA, totalA: csA + psA,
    gain: cs + ps - csA - psA,
    role: Pw < m.Pstar - 1e-9 ? 'importer' : Pw > m.Pstar + 1e-9 ? 'exporter' : 'autarky',
  };
}

// Specific tariff t on an importing country. Areas use the lecture labels:
//   A = producer surplus gain, B = production DWL, C = tariff revenue,
//   D = consumption DWL. A+B+C+D = consumer surplus lost.
export function tariff(m, Pw, t) {
  const ft = freeTrade(m, Pw);
  if (ft.role !== 'importer') {
    return { ...zeroTariff(m, Pw), applicable: false, role: ft.role, ft };
  }
  const P = Math.min(Pw + t, m.Pstar);
  const dP = P - Pw;
  const prohibitive = Pw + t >= m.Pstar - 1e-9;
  const qs0 = m.S(Pw), qd0 = m.D(Pw), qs1 = m.S(P), qd1 = m.D(P);
  const A = m.PS(P) - m.PS(Pw);
  const B = qs1 * dP - A;
  const C = (qd1 - qs1) * dP;
  const loss = m.intD(Pw, P);
  const Dd = loss - qd1 * dP;
  return {
    applicable: true, role: 'importer', ft,
    Pw, t, P, prohibitive, tPro: m.Pstar - Pw,
    qs0, qd0, qs1, qd1,
    imports0: qd0 - qs0, imports1: Math.max(0, qd1 - qs1),
    A, B, C, D: Dd, loss, dwl: B + Dd,
  };
}

function zeroTariff(m, Pw) {
  const qs = m.S(Pw), qd = m.D(Pw);
  return { Pw, t: 0, P: Pw, prohibitive: false, tPro: 0, qs0: qs, qd0: qd, qs1: qs, qd1: qd,
    imports0: Math.max(0, qd - qs), imports1: Math.max(0, qd - qs), A: 0, B: 0, C: 0, D: 0, loss: 0, dwl: 0 };
}

// Polygons ([q, p] points) for drawing the tariff areas.
export function tariffPolys(m, r) {
  const { Pw, P } = r;
  if (!r.applicable || P - Pw < 1e-6) return null;
  // supply path from Pw to P (includes the kink where supply starts, if any)
  const sPath = [[m.S(Pw), Pw]];
  if (m.pMinS > Pw && m.pMinS < P) sPath.push([0, m.pMinS]);
  sPath.push([m.S(P), P]);
  return {
    A: dedupe([[0, Pw], ...sPath, [0, P]]),
    B: dedupe([...sPath, [r.qs1, Pw]]),
    C: [[r.qs1, Pw], [r.qd1, Pw], [r.qd1, P], [r.qs1, P]],
    D: [[r.qd1, Pw], [r.qd0, Pw], [r.qd1, P]],
  };
}

// Consumer / producer surplus and gains-from-trade polygons at price P.
export function surplusPolys(m, P) {
  const cs = P < m.choke ? [[0, P], [m.D(P), P], [0, m.choke]] : null;
  let ps = null;
  if (m.c > 0) ps = [[0, 0], [m.c, 0], [m.S(P), P], [0, P]];
  else if (P > m.pMinS) ps = [[0, m.pMinS], [m.S(P), P], [0, P]];
  const gain = Math.abs(P - m.Pstar) > 1e-6 ? [[m.S(P), P], [m.Qstar, m.Pstar], [m.D(P), P]] : null;
  return { cs, ps, gain };
}

function dedupe(pts) {
  const out = [];
  for (const p of pts) {
    const l = out[out.length - 1];
    if (!l || Math.abs(l[0] - p[0]) > 1e-9 || Math.abs(l[1] - p[1]) > 1e-9) out.push(p);
  }
  if (out.length > 1) {
    const f = out[0], l = out[out.length - 1];
    if (Math.abs(f[0] - l[0]) < 1e-9 && Math.abs(f[1] - l[1]) < 1e-9) out.pop();
  }
  return out;
}

export const fmt = {
  money(v) {
    const s = Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(v % 1000 === 0 ? 1 : 2)}B` : `$${round(v)}M`;
    return s;
  },
  q(v) { return `${round(v)}M`; },
  p(v) { return `$${v.toFixed(2)}`; },
};
function round(v) {
  const r = Math.round(v * 10) / 10;
  return Number.isInteger(r) ? r.toLocaleString() : r.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

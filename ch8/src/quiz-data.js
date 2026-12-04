// The 7 quiz questions (practice final: Q7, Q8, Q16, Q31a–d).
// Shared by the deck's quiz slide (app.js) and the students' phone page (quiz.js).

export const QUIZ_URL = 'https://oto199.github.io/Principles-of-Otofied-Micro/ch8/quiz.html';
export const QUIZ_SHORT = 'oto199.github.io/Principles-of-Otofied-Micro/ch8/quiz.html';

// Figure 4, redrawn: Demand P = 145 − 2Q, private cost P = 0.5Q, social cost P = 45 + 0.5Q
// (external cost $45). Q_soc = 40 at P = 65; Q_mkt = 58 at P = 29.
export const FIG4 = {
  D: q => 145 - 2 * q, S: q => 0.5 * q, X: q => 45 + 0.5 * q,
  qMax: 80, pMax: 100, Qs: 40, Ps: 65, Qm: 58, Pm: 29,
  regions: {
    A: [[22.5, 100], [22.5, 56.25], [40, 65]],
    B: [[40, 65], [40, 20], [58, 29]],
    C: [[40, 65], [58, 74], [58, 29]],
    D: [[58, 29], [80, 40], [80, 0], [72.5, 0]],
  },
  labels: { A: [30, 72], B: [45, 38], C: [52, 57], D: [73, 17] },
};

// Returns an SVG string of Figure 4. opts.dwl shades area C; opts.floor draws a $60 price floor.
export function fig4SVG(opts = {}) {
  const F = FIG4, W = 360, H = 250, m = { l: 38, r: 12, t: 24, b: 30 };
  const x = q => m.l + q / F.qMax * (W - m.l - m.r), y = p => H - m.b - p / F.pMax * (H - m.t - m.b);
  const pts = a => a.map(([q, p]) => `${x(q).toFixed(1)},${y(p).toFixed(1)}`).join(' ');
  let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Figure 4: negative externality and deadweight loss" style="width:100%;height:auto;display:block">`;
  for (let i = 0; i <= 8; i++) s += `<line x1="${x(i * 10)}" x2="${x(i * 10)}" y1="${y(0)}" y2="${y(100)}" stroke="rgba(148,160,184,.16)"/>`;
  for (let i = 0; i <= 10; i++) s += `<line x1="${x(0)}" x2="${x(80)}" y1="${y(i * 10)}" y2="${y(i * 10)}" stroke="rgba(148,160,184,.16)"/>`;
  if (opts.dwl) s += `<polygon points="${pts(F.regions.C)}" fill="rgba(255,77,109,.55)" stroke="#ff4d6d"/>`;
  s += `<line x1="${x(F.Qs)}" x2="${x(F.Qs)}" y1="${y(0)}" y2="${y(F.Ps)}" stroke="#93a0b8" stroke-dasharray="4 4"/>`;
  s += `<line x1="${x(F.Qm)}" x2="${x(F.Qm)}" y1="${y(0)}" y2="${y(F.X(F.Qm))}" stroke="#93a0b8" stroke-dasharray="4 4"/>`;
  const seg = (f, q0, q1, col, dash) => `<line x1="${x(q0)}" y1="${y(f(q0))}" x2="${x(q1)}" y2="${y(f(q1))}" stroke="${col}" stroke-width="2.5"${dash ? ' stroke-dasharray="7 5"' : ''}/>`;
  s += seg(F.X, 0, 80, '#ff8a3d', true) + seg(F.S, 0, 80, '#cfd8e6') + seg(F.D, 22.5, 72.5, '#5aa9ff');
  if (opts.floor) s += `<line x1="${x(0)}" x2="${x(80)}" y1="${y(60)}" y2="${y(60)}" stroke="#ffcc4d" stroke-width="2.5"/><circle cx="${x(42.5)}" cy="${y(60)}" r="4" fill="#ffcc4d"/><text x="${x(80) - 2}" y="${y(60) - 6}" fill="#ffcc4d" font-size="12" font-weight="600" text-anchor="end">$60 floor</text>`;
  for (const [k, [q, p]] of Object.entries(F.labels)) s += `<text x="${x(q)}" y="${y(p)}" fill="#e8edf7" font-size="15" font-weight="700" text-anchor="middle" dominant-baseline="middle">${k}</text>`;
  s += `<text x="${x(10)}" y="${y(F.X(10)) + 17}" fill="#ff8a3d" font-size="12" font-weight="600">Social cost</text>`;
  s += `<text x="${x(6)}" y="${y(F.S(6)) - 17}" fill="#cfd8e6" font-size="12" font-weight="600">Private cost</text>`;
  s += `<text x="${x(24)}" y="${y(98)}" fill="#5aa9ff" font-size="12" font-weight="600">Demand</text>`;
  s += `<text x="${m.l - 6}" y="${y(100) + 4}" fill="#93a0b8" font-size="11" text-anchor="end">100</text><text x="${m.l - 6}" y="${y(50) + 4}" fill="#93a0b8" font-size="11" text-anchor="end">50</text><text x="${m.l - 6}" y="${y(0) + 4}" fill="#93a0b8" font-size="11" text-anchor="end">0</text>`;
  s += `<text x="${x(50)}" y="${H - 14}" fill="#93a0b8" font-size="11" text-anchor="middle">50</text><text x="${x(80)}" y="${H - 14}" fill="#93a0b8" font-size="11" text-anchor="end">Quantity</text><text x="6" y="12" fill="#93a0b8" font-size="11">Price ($)</text>`;
  return s + '</svg>';
}

const CIG = 'The market for cigarettes in Georgia (Q in millions of packs, P in GEL): private demand (MPB) P = 12 − Q, private supply (MPC) P = 2 + Q. Smoking causes health costs to society of 2 GEL per pack.';

export const QUIZ = [
  {
    id: 'q7', src: 'Practice final Q7 · Figure 4', fig: true, type: 'mc',
    text: 'The graph shows a market where producing the good generates a $45 external cost. Which area is the deadweight loss (DWL) of the competitive market outcome?',
    options: ['Area A', 'Area B', 'Area C', 'Area B + C'], answer: 2,
    explain: 'The market produces Q_mkt, where demand meets private cost; the efficient quantity Q_soc is where demand meets social cost. For every unit between them, the cost to society (social cost line) is above what buyers value it at (demand). That gap, summed over those units, is triangle C. B + C is the full external damage of the extra units, but B sits under the demand curve: buyers valued those units enough to cover that part, so the net loss is only C.',
  },
  {
    id: 'q8', src: 'Practice final Q8 · Figure 4', fig: true, type: 'mc',
    text: 'Which policy would lead to the largest reduction in the deadweight loss (move the quantity closest to the socially efficient level)?',
    options: ['A $10 tax on producers', 'A $10 subsidy to producers', 'A $60 price floor', 'A $60 price ceiling'], answer: 2,
    explain: 'The efficient point is about Q = 40 at P ≈ $65. A binding $60 price floor means buyers purchase only where demand reaches $60, about Q ≈ 42, almost exactly Q_soc. A $10 tax is too small: it only trims quantity from about 58 to about 54 (the ideal tax is $45). A subsidy raises output and makes the DWL bigger. A $60 ceiling is above the market price (about $29), so it does not bind and changes nothing.',
  },
  {
    id: 'q16', src: 'Practice final Q16 · Coase theorem', type: 'mc',
    text: 'A chemical plant upstream releases waste that lowers a fish hatchery\'s profit. No filter: plant $100,000, hatchery $20,000. Filter installed: plant $80,000, hatchery $50,000. Transaction costs are zero and the parties can bargain freely. According to the Coase theorem, what happens?',
    options: ['The filter is installed only if the government legally forces the plant to do so.', 'The filter is installed only if the hatchery is given the property right to clean water.', 'The filter is installed only if the plant is given the property right to pollute.', 'The filter is installed regardless of whether the plant has the right to pollute or the hatchery has the right to clean water.'], answer: 3,
    explain: 'Compare joint profit: no filter $120,000, filter $130,000, so the filter is efficient. It costs the plant $20,000 but is worth $30,000 to the hatchery. If the hatchery holds the right, the plant installs the filter (cheaper than compensating $30,000). If the plant holds the right, the hatchery pays it between $20,000 and $30,000 to install it. Either way the filter goes in; the right only decides who pays.',
  },
  {
    id: 'q31a', src: 'Practice final Q31(a) · Cigarettes', type: 'num', context: CIG,
    text: 'Calculate the unregulated market equilibrium price (P_mkt) and quantity (Q_mkt).',
    fields: [{ k: 'P', label: 'P_mkt (GEL)', v: 7 }, { k: 'Q', label: 'Q_mkt (million packs)', v: 5 }],
    explain: 'Set private demand equal to private supply: 12 − Q = 2 + Q → 2Q = 10 → Q_mkt = 5 million packs, P_mkt = 12 − 5 = 7 GEL.',
  },
  {
    id: 'q31b', src: 'Practice final Q31(b) · Cigarettes', type: 'mc', context: CIG,
    text: 'Determine the social marginal cost (MSC) equation.',
    options: ['P = 2 + Q', 'P = 4 + Q', 'P = 2 + 3Q', 'P = 14 − Q'], answer: 1,
    explain: 'MSC = MPC + marginal external cost = (2 + Q) + 2, so MSC: P = 4 + Q. The external cost is per pack, so the supply line shifts up in parallel by 2; the slope does not change.',
  },
  {
    id: 'q31c', src: 'Practice final Q31(c) · Cigarettes', type: 'num', context: CIG,
    text: 'Calculate the socially optimal quantity (Q_soc) and price (P_soc).',
    fields: [{ k: 'Q', label: 'Q_soc (million packs)', v: 4 }, { k: 'P', label: 'P_soc (GEL)', v: 8 }],
    explain: 'Set demand equal to social cost: 12 − Q = 4 + Q → 2Q = 8 → Q_soc = 4 million packs, P_soc = 12 − 4 = 8 GEL. The market overproduces by 1 million packs; the deadweight loss is ½ × 2 × 1 = 1 million GEL.',
  },
  {
    id: 'q31d', src: 'Practice final Q31(d) · Cigarettes', type: 'num', context: CIG,
    text: 'What Pigouvian tax (GEL per pack) should the government impose to achieve the social optimum?',
    fields: [{ k: 't', label: 'Tax (GEL per pack)', v: 2 }],
    explain: 'The Pigouvian tax equals the marginal external cost at the optimum: 2 GEL per pack. Smokers then pay 8 GEL, sellers keep 6 GEL, and Q falls to 4 million packs. Tax revenue = 2 × 4 = 8 million GEL.',
  },
];

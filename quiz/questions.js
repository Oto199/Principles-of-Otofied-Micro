// Summary quiz: the questions, their worked solutions and the graphs. Used by the phone page (index.html) and the projector page (class.html).
// step: [text, marks added to the graph]. marks: { q, p, x, y } a point (x, y: show its value on that axis), { area, c, t } a shaded area.
const D = '#38bdf8', R = '#a78bfa', GOLD = '#fbbf24', RED = '#fb7185', GREEN = '#4ade80';
const A = { title: 'Demand: P = 100 − Q/10', sub: 'MC = $20', xMax: 1000, xt: [200, 400, 600, 800], lines: [[[0, 100], [1000, 0], D, 'D', [945, 9]], [[0, 100], [500, 0], R, 'MR', [487, 7]], [[0, 20], [1000, 20], '#fff', 'MC', [1012, 18]]],
  curve: [Array.from({ length: 41 }, (_, i) => { const q = 188 + i * 20.3; return [q, 20 + 15000 / q]; }), '#94a3b8', 'ATC', [1012, 33]] };
const B = { title: 'Demand: P = 100 − Q', sub: 'MC₁ = 20 + 2Q/3, MC₂ = $20', xMax: 100, xt: [20, 40, 60, 80], lines: [[[0, 100], [100, 0], D, 'D', [94.5, 9]], [[0, 100], [50, 0], R, 'MR', [48.7, 7]], [[0, 20], [80, 73.33], '#fda4af', 'MC₁', [81.5, 73]], [[0, 20], [100, 20], '#fff', 'MC₂', [101, 18]]] };
const N = { nurses: true };
const HOSPITAL = '<b>The hospital.</b> A large hospital is the only employer of nurses in the region. It hires two groups who are <b>equally productive</b>. <b>Locals</b> own homes and are reluctant to move: their labor supply is steep (inelastic). <b>Transplants</b> look for the best pay in the whole country: their labor supply is flat (elastic).';

export const QUIZ = [
  { fig: A, q: 'A monopolist is not regulated and maximizes profit. What is the total <b>consumer surplus</b>?', o: ['$4,000', '$8,000', '$12,500', '$16,000'], a: 1,
    s: [['<b>Quantity:</b> MR = MC. The two lines cross at Q = 400.', [{ q: 400, p: 20, x: 1 }]], ['<b>Price:</b> go up to demand. P = 100 − 40 = $60.', [{ q: 400, p: 60, x: 1, y: 1 }]], ['<b>Consumer surplus</b> is the triangle below demand and above the price. Base 400, height 100 − 60 = 40.', [{ area: [[0, 60], [400, 60], [0, 100]], c: D, t: 'CS' }]]],
    fin: '½ × 400 × 40 = <b>$8,000</b>', trap: '$16,000 forgets the ½.', link: 'If each buyer paid their own maximum (perfect price discrimination), consumer surplus would be 0.', th: 10 },
  { fig: A, q: 'Now a regulator makes this firm set its price equal to marginal cost, <b>P = MC</b>. What quantity is produced?', o: ['400 units', '500 units', '600 units', '800 units'], a: 3,
    s: [['P = MC is where <b>demand</b> crosses MC. Do not use MR here.', [{ q: 800, p: 20 }]], ['Write it down: 100 − Q/10 = 20.', []], ['So Q/10 = 80.', []]],
    fin: 'Q = <b>800 units</b>', finm: [{ q: 800, p: 20, x: 1, y: 1 }], trap: '400 is the monopoly quantity, from MR = MC.', link: 'A perfect price discriminator also sells 800 units, but each unit at its own price.', th: 10 },
  { fig: B, q: 'An innovation moves the monopolist’s marginal cost from <b>MC₁</b> to <b>MC₂</b>. How does <b>consumer surplus</b> change?', o: ['Decreases by $350', 'Increases by $350', 'Increases by $400', 'Increases by $1,250'], a: 1,
    s: [['<b>Before:</b> MR = MC₁ at Q = 30. On demand, P = 100 − 30 = $70.', [{ q: 30, p: 40 }, { q: 30, p: 70, x: 1, y: 1 }]], ['Old consumer surplus: ½ × 30 × (100 − 70) = $450.', [{ area: [[0, 70], [30, 70], [0, 100]], c: D, t: '450' }]], ['<b>After:</b> MR = MC₂ at Q = 40. On demand, P = 100 − 40 = $60.', [{ q: 40, p: 20 }, { q: 40, p: 60, x: 1, y: 1 }]], ['New consumer surplus: ½ × 40 × (100 − 60) = $800.', [{ area: [[0, 60], [40, 60], [30, 70], [0, 70]], c: GREEN, t: '+350' }]]],
    fin: '$800 − $450 = <b>+$350</b>', trap: '$1,250 adds the two numbers. A change is new minus old.', link: 'The same moves work for each group: MR = MC, quantity, price, area.', th: 3 },
  { fig: B, q: 'Marginal cost is now <b>MC₂</b>. What is the <b>deadweight loss</b> of this monopoly?', o: ['$0', '$400', '$600', '$800'], a: 3,
    s: [['<b>Monopoly:</b> MR = MC₂ gives Q = 40 and P = $60.', [{ q: 40, p: 20 }, { q: 40, p: 60, x: 1, y: 1 }]], ['<b>Efficient:</b> P = MC₂. 100 − Q = 20, so Q = 80.', [{ q: 80, p: 20, x: 1, y: 1 }]], ['<b>Deadweight loss</b> is the triangle between them. Base 80 − 40 = 40, height 60 − 20 = 40.', [{ area: [[40, 20], [80, 20], [40, 60]], c: RED, t: 'DWL' }]]],
    fin: '½ × 40 × 40 = <b>$800</b>', link: 'With perfect price discrimination, units 41 to 80 are sold too. Deadweight loss would be 0.', th: 10 },
  { fig: N, ctx: HOSPITAL, q: 'The hospital can pay the two groups different wages. To maximize profit, who gets the <b>lower wage</b>?', o: ['Locals', 'Transplants', 'Both get the same wage', 'The less productive group'], a: 0,
    s: [['<b>Locals</b> have inelastic supply. If their wage is lower, few of them leave.', []], ['<b>Transplants</b> have elastic supply. If their wage is lower, many go elsewhere, so the hospital must pay them close to what they produce.', []], ['Inverse elasticity rule: the less elastic the supply, the further the wage falls below what the nurse produces.', []]],
    fin: '<b>Locals</b> get the lower wage', trap: 'Both groups are equally productive, so productivity is not the reason.', link: 'A seller charges the less elastic group more. An employer pays the less elastic group less.', th: 6 },
  { fig: N, ctx: HOSPITAL, q: 'Why does <b>one wage for everyone</b> bring less profit than two wages?', o: ['One wage is always higher than both of the two wages', 'Nurses work less when all wages are equal', 'It is too low to attract transplants or higher than locals need', 'One wage makes locals move away'], a: 2,
    s: [['<b>Set it low:</b> locals stay, but too few transplants come.', []], ['<b>Set it high:</b> transplants come, but locals get far more than is needed to keep them.', []]],
    fin: 'One wage is a <b>compromise</b> that is best for neither group. Two wages avoid it.', link: 'One price for students and other adults is the same kind of compromise.', th: 3 },
  { fig: N, ctx: HOSPITAL, q: 'What must be true for the two wages to <b>last</b>?', o: ['Locals cannot pass as transplants', 'Both groups have the same size', 'Another hospital opens nearby', 'Both groups have the same elasticity'], a: 0,
    s: [['Suppose a local could pass as a transplant. Then every local would ask for the higher wage.', []], ['The hospital would pay everyone the higher wage, and the two wages would be gone.', []], ['Checking where nurses live prevents this.', []]],
    fin: '<b>No arbitrage:</b> the two groups must stay apart', link: 'It is the resale problem again, with wages in place of prices.', th: 7 },
];

const poly = (a) => a.map((p) => p.map((v) => v.toFixed(1)).join()).join(' ');
export function graph(f, marks = []) {
  if (f.nurses) {
    const pane = (x, name, sub, c, y1, y2) => `<g transform="translate(${x} 0)"><path d="M22 34V150H158" class="ax"/><text x="22" y="26" class="t">Wage</text><text x="158" y="166" class="t" text-anchor="end">Nurses</text><line x1="${y1 > 140 ? 62 : 24}" y1="${y1}" x2="${y2 < 60 ? 104 : 150}" y2="${y2}" stroke="${c}" stroke-width="4" stroke-linecap="round"/><text x="90" y="188" class="n" text-anchor="middle" fill="${c}">${name}</text><text x="90" y="205" class="t" text-anchor="middle">${sub}</text></g>`;
    return `<div class="fig"><svg viewBox="0 0 360 214" role="img" aria-label="Labor supply of locals is steep, of transplants is flat">${pane(2, 'Locals', 'steep supply', '#f472b6', 144, 42)}${pane(184, 'Transplants', 'flat supply', '#2dd4bf', 104, 84)}</svg><div class="ill">illustrative</div></div>`;
  }
  const L = 40, W = 282, T = 12, H = 222, X = (q) => L + (q / f.xMax) * W, Y = (p) => T + (1 - p / 105) * H, P = ([q, p]) => [X(q), Y(p)];
  const tag = (x, y, t, c, w) => `<rect x="${x - w / 2}" y="${y - 9.5}" width="${w}" height="19" rx="6" fill="#060913" stroke="${c}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" class="v" fill="${c}">${t}</text>`;
  let s = [20, 40, 60, 80, 100].map((p) => `<line x1="${L}" x2="${L + W}" y1="${Y(p)}" y2="${Y(p)}" class="gr"/><text x="${L - 6}" y="${Y(p) + 4}" text-anchor="end" class="k">$${p}</text>`).join('') + f.xt.map((q) => `<line x1="${X(q)}" x2="${X(q)}" y1="${T}" y2="${T + H}" class="gr"/><text x="${X(q)}" y="${T + H + 16}" text-anchor="middle" class="k">${q}</text>`).join('');
  s += marks.filter((m) => m.area).map((m) => `<polygon points="${poly(m.area.map(P))}" fill="${m.c}" fill-opacity=".42" stroke="${m.c}"/>`).join('');
  s += `<path d="M${L} ${T - 4}V${T + H}H${L + W + 4}" class="ax"/><text x="${L + W}" y="${T + H + 32}" text-anchor="end" class="t">Quantity</text>`;
  s += f.lines.map(([a, b, c, t, at]) => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" stroke="${c}" stroke-width="2.6"/><text x="${X(at[0])}" y="${Y(at[1])}" class="n" fill="${c}">${t}</text>`).join('');
  if (f.curve) s += `<polyline points="${poly(f.curve[0].map(P))}" fill="none" stroke="${f.curve[1]}" stroke-width="2"/><text x="${X(f.curve[3][0])}" y="${Y(f.curve[3][1])}" class="n" fill="${f.curve[1]}">${f.curve[2]}</text>`;
  s += marks.filter((m) => m.area && m.t).map((m) => { const n = m.area.length, x = m.area.reduce((a, p) => a + X(p[0]), 0) / n, y = m.area.reduce((a, p) => a + Y(p[1]), 0) / n; return `<text x="${x}" y="${y + 5}" text-anchor="middle" class="ar">${m.t}</text>`; }).join('');
  s += marks.filter((m) => !m.area).map((m) => { const x = X(m.q), y = Y(m.p); return (m.x ? `<line x1="${x}" x2="${x}" y1="${y}" y2="${T + H}" class="ds"/>${tag(x, T + H + 12, m.q, GOLD, 34)}` : '') + (m.y ? `<line x1="${L}" x2="${x}" y1="${y}" y2="${y}" class="ds"/>${tag(L - 19, y, '$' + m.p, GOLD, 36)}` : '') + `<circle cx="${x}" cy="${y}" r="5" fill="${GOLD}" stroke="#060913" stroke-width="1.5"/>`; }).join('');
  return `<div class="fig"><div class="fn"><b>${f.title}</b><span>${f.sub}</span></div><svg viewBox="0 0 362 270" role="img" aria-label="${f.title}, ${f.sub}"><text x="${L - 6}" y="9" text-anchor="end" class="t">Price</text>${s}</svg></div>`;
}
// all rows of a solution: [kind, badge, html, marks]
export const rows = (Q) => [...Q.s.map(([t, m], i) => ['', i + 1, t, m]), ['fin', '✓', Q.fin, Q.finm ?? []], ...(Q.trap ? [['trap', '!', Q.trap, []]] : []), ['link', '→', `<b>Chapter 12:</b> ${Q.link}`, []]];
export const row = ([kind, no, t]) => `<li class="${kind}"><i>${no}</i><div>${t}</div></li>`;

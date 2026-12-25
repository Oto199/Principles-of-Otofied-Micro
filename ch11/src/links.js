// The "?" on each problem: the theory slides that explain it, and the way back. Same look and behaviour as ch12/src/links.js.
const S = { 1: ['Three moves to the price', 'MR = MC, then up to demand'], 2: ['A monopoly sells less, for more', 'competition: demand = MC'], 3: ['What moves the price?', 'one shift; inferior goods, technology'], 4: ['Write the arrows', 'two shifts at once'], 5: ['Same step, different result', 'two coffee carts: slope and elasticity'], 6: ['The seesaw: people or price?', 'elastic or inelastic; |E| = (1 ÷ slope) × (P ÷ Q)'], 7: ['Where is revenue highest?', 'revenue, MR = 0 and the monopolist'],
  8: ['Who gets what?', 'consumer and producer surplus, deadweight loss'], 9: ['Elasticity sets the markup', '(P − MC) ÷ P = 1 ÷ |E|'], 10: ['One firm is cheaper than two', 'natural monopoly, regulation, sources of market power'] };
const M = { 1: [7], 2: [7], 3: [7], 4: [7], 5: [1, 2], 6: [1], 7: [1], 8: [1], 9: [1], 10: [1, 2], 11: [8], 12: [1], 13: [8, 1], 14: [8, 1], 15: [1], 16: [8], 17: [8], 18: [7, 6, 5], 19: [9], 20: [9], 21: [8, 2], 22: [8, 1], 23: [2, 1], 24: [8, 2], 25: [8], 26: [8], 27: [2, 1], 28: [8, 2], 29: [8, 3], 30: [3, 8], 31: [3], 32: [3, 4], 33: [3], 34: [3, 4], 35: [3, 4], 36: [3, 4], 37: [2, 8], 38: [10], 39: [10], 40: [10], 41: [1, 2, 8], 42: [1, 7, 9], 43: [10, 8], 44: [8, 2, 3], extra: [7, 5, 1] };
export const helpButton = (n) => `<button class="th" data-menu="${n}" aria-expanded="false" aria-label="Theory for this problem" title="Theory for this problem">?</button>`;
export const helpMenu = (n) => `<div class="thm" id="thm-${n}" hidden><span>Which theory do you want to see?</span>${M[n].map((i) => `<button data-go="${i - 1}" data-from="${n}"><i>${i}</i><div><b>${S[i][0]}</b>${S[i][1]}</div></button>`).join('')}</div>`;
let bar;
export const clearBack = () => bar?.remove();
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'), f = e.target.closest('[data-from]');
  if (m) { const x = document.getElementById('thm-' + m.dataset.menu); x.hidden = !x.hidden; m.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (f) { bar ??= document.createElement('button'); bar.id = 'backq'; const n = f.dataset.from, x = n === 'extra'; delete bar.dataset.q; delete bar.dataset.go; if (x) bar.dataset.go = 25; else bar.dataset.q = n; bar.textContent = x ? '← Back to the extra example' : `← Back to ${n > 40 ? 'Problem' : 'Question'} ${n}`; document.getElementById('card').prepend(bar); }
});

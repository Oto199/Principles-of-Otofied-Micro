// The "?" on every question: which theory slides explain it. One slide opens at once; several open a small list.
// Slide numbers are the ones on screen (theory is slides 1–15). Keep in step with the how() boxes in slides/theory.js.
const S = {
  1: ['What a firm needs', 'market power, telling customers apart, no resale'], 2: ['Two markets beat one price', 'less elastic demand, higher price'],
  3: ['The cinema sets two prices', 'MR = MC, demand, price, profit; adding demands'], 4: ['The profit mountain', 'best price with a derivative'],
  5: ['Move tickets until MR is equal', 'MR₁ = MR₂ = MC'], 6: ['The pricing rule', 'price from elasticity'], 7: ['Why the two markets must stay apart', 'arbitrage and resale'],
  8: ['One flight, eight fares', 'clues about elasticity'], 9: ['A price for every family', 'everyone pays their maximum'], 10: ['The whole triangle becomes profit', 'one price or perfect: profit, consumer surplus, deadweight loss'],
  11: ['Five customers, one ticket each', 'profit from a list of values'], 12: ['Case 1: both groups buy at one price', 'same total, surplus falls'], 13: ['Case 2: one price shuts students out', 'new buyers, surplus rises; R&D'],
  14: ['A cheap printer, expensive ink', 'tying'], 15: ['Word and Excel in one box', 'separate prices or a bundle'],
};
const M = {
  1: [1], 2: [1, 7], 3: [2, 6], 4: [2], 5: [7, 1], 6: [7], 7: [3], 8: [3], 9: [3], 10: [3], 11: [2, 12], 12: [6], 13: [5], 14: [4], 15: [6], 16: [8], 17: [8], 18: [9], 19: [9, 10], 20: [10, 3], 21: [10], 22: [10], 23: [10],
  24: [11], 25: [11], 26: [13, 12], 27: [13], 28: [13], 29: [14], 30: [14], 31: [15], 32: [15], 33: [15], 34: [12, 13],
  '35a': [3], '35b': [3], '35c': [10, 12], '35d': [12], '35e': [7, 1], '36a': [3, 5], '36b': [5], '36c': [6], '36d': [3, 4], '36e': [12, 10],
  '37a': [11], '37b': [11], '37c': [11, 10], '37d': [11, 10], '37e': [11, 2], '38a': [15], '38b': [15], '38c': [11, 9], '38d': [15],
};
const from = (n, part) => `data-from="${n}" data-name="${part ? `${n} (${part})` : `Q${n}`}"`;
export const helpButton = (n, part = '') => { const a = M[n + part]; return a.length > 1
  ? `<button class="th" data-menu="${n + part}" aria-expanded="false" aria-label="Theory for this question: ${a.length} slides" title="Theory for this question">?</button>`
  : `<button class="th" data-go="${a[0] - 1}" ${from(n, part)} aria-label="Theory: ${S[a[0]][0]}" title="Theory: ${S[a[0]][0]}">?</button>`; };
export const helpMenu = (n, part = '') => { const a = M[n + part]; return a.length < 2 ? '' : `<div class="thm" id="thm-${n + part}" hidden><span>Which theory do you want to see?</span>${a.map((i) => `<button data-go="${i - 1}" ${from(n, part)}><i>${i}</i><div><b>${S[i][0]}</b>${S[i][1]}</div></button>`).join('')}</div>`; };

// after a jump the theory slide shows a way back to the question
let bar;
export const clearBack = () => bar?.remove();
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'), f = e.target.closest('[data-from]');
  if (m) { const x = document.getElementById('thm-' + m.dataset.menu); x.hidden = !x.hidden; m.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (f) { bar ??= document.createElement('button'); bar.id = 'backq'; bar.dataset.q = f.dataset.from; bar.textContent = `← Back to ${f.dataset.name}`; document.getElementById('card').prepend(bar); }
});

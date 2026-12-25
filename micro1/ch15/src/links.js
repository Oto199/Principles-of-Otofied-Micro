// The "?" on each part: the theory slides that explain it, and the way back to the same part.
const S = { 1: ['Add the quantities', 'market demand and kinks'], 2: ['Read demand the other way', 'inverse demand, reservation prices'], 3: ['Percent over percent', 'what elasticity measures'], 4: ['Arc elasticity', 'the midpoint formula'], 5: ['Elasticity on a straight line', 'ε = −p ÷ (a − p)'],
  6: ['The same elasticity everywhere', 'q = kpᵃ'], 7: ['Raise the price or not?', 'elasticity and revenue'], 8: ['Marginal revenue', 'MR = p[1 − 1/|ε|]'], 9: ['When income grows', 'income elasticity, luxuries and necessities'], 10: ['The Laffer curve', 'tax rate and tax revenue'] };
const M = { '1a': [5, 3], '1b': [5], '1c': [1], '1d': [1], '1e': [5, 1], '1f': [7, 1], '1g': [7, 1], '2a': [3, 5], '2b': [7], '2c': [8, 2], '2d': [3], '2e': [6, 7], '3a': [3, 5], '3b': [9], '3c': [4], '3d': [5, 7], '3e': [9],
  '4a': [2], '4b': [8], '4c': [8, 5], '4d': [2, 8], '4e': [8], '4f': [8], '4g': [8, 5], '4h': [8, 7], '4i': [8], '5a': [1, 2], '5b': [1], '5c': [5, 4], '5d': [7, 1], '6a': [2], '6b': [1, 2], '6c': [2, 9], '7a': [6], '7b': [7, 6], '7c': [7, 6], '8a': [10, 6], '8b': [10], '8c': [10] };
export const helpButton = (id) => `<button class="th" data-menu="${id}" aria-expanded="false" aria-label="Theory for this part" title="Theory for this part">?</button>`;
export const helpMenu = (n, l) => `<div class="thm" id="thm-${n + l}" hidden><span>Which theory do you want to see?</span>${M[n + l].map((i) => `<button data-go="${i - 1}" data-from="${n}" data-l="${l}"><i>${i}</i><div><b>${S[i][0]}</b>${S[i][1]}</div></button>`).join('')}</div>`;
let bar, came = false, want = null;
// the bar stays on the theory slide it opened, and goes away on the next slide
export const clearBack = (keep) => { if (keep && came) came = false; else bar?.remove(); };
export const wanted = () => { const w = want; want = null; return w; };
document.addEventListener('click', (e) => { const p = e.target.closest('[data-part]'); want = p ? p.dataset.part : null; }, true);
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'), f = e.target.closest('[data-from]');
  if (m) { const x = document.getElementById('thm-' + m.dataset.menu); x.hidden = !x.hidden; m.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (f) { bar ??= document.createElement('button'); bar.id = 'backq'; bar.dataset.q = f.dataset.from; bar.dataset.part = f.dataset.l; bar.textContent = `← Back to Problem ${f.dataset.from} (${f.dataset.l})`; came = true; document.getElementById('card').prepend(bar); }
});

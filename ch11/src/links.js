// The "?" on each problem: the theory slides that explain it, and the way back. Same look and behaviour as ch12/src/links.js.
const S = { 1: ['Three moves to the price', 'MR = MC, then up to demand'], 2: ['A monopoly sells less, for more', 'competition: demand = MC'], 3: ['What moves the price?', 'one shift; inferior goods, technology'], 4: ['Write the arrows', 'two shifts at once'], 5: ['Same slope, different elasticity', 'elasticity, one calculation at a time'], 6: ['Where is revenue highest?', 'revenue, MR = 0 and the monopolist'] };
const M = { 27: [1, 2], 32: [3, 4], 34: [3, 4], 35: [3, 4], extra: [6, 5, 1] };
export const helpButton = (n) => `<button class="th" data-menu="${n}" aria-expanded="false" aria-label="Theory for this problem" title="Theory for this problem">?</button>`;
export const helpMenu = (n) => `<div class="thm" id="thm-${n}" hidden><span>Which theory do you want to see?</span>${M[n].map((i) => `<button data-go="${i - 1}" data-from="${n}"><i>${i}</i><div><b>${S[i][0]}</b>${S[i][1]}</div></button>`).join('')}</div>`;
let bar;
export const clearBack = () => bar?.remove();
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'), f = e.target.closest('[data-from]');
  if (m) { const x = document.getElementById('thm-' + m.dataset.menu); x.hidden = !x.hidden; m.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (f) { bar ??= document.createElement('button'); bar.id = 'backq'; const n = f.dataset.from, x = n === 'extra'; delete bar.dataset.q; delete bar.dataset.go; if (x) bar.dataset.go = 10; else bar.dataset.q = n; bar.textContent = x ? '← Back to the extra example' : `← Back to Problem ${n}`; document.getElementById('card').prepend(bar); }
});

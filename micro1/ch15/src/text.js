// Small text helpers shared by the graphs, the theory slides and the solutions.
export const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
export const nfr = (a, b) => `<span class="nw">−${fr(a, b)}</span>`; // a minus sign that stays with its fraction
export const nb = (h) => h.replace(/ ([=≈<>≤]) (?=[−$\d])/g, '&nbsp;$1&nbsp;'); // keep "p = 100" on one line
export const eq = (what, sum, note = '') => `<div class="eqn"><span>${what}</span><b>${sum}</b>${note ? `<span>${note}</span>` : ''}</div>`;
export const EL = '<span class="el">elastic</span>', IN = '<span class="inel">inelastic</span>';

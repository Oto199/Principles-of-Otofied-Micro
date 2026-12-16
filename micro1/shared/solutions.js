// Numbered problem-set solutions for a chapter's last step, and "Full solution: Problem n" links on any step.
// Data (chN/solutions.js): [{ n, title, step, text, parts: [[letter, question, answer html, step], ...] }, ...]

// the list: one collapsible entry per problem, every part with its answer and a link to its step
export function solutionsHTML(PS) {
  return `
    <p>Every problem and every part, with the worked answer. <b>Tap a problem</b> to open it; "step N" opens the interactive version.</p>
    <button class="btn ghost" data-sol-all>Open all problems</button>
    <div class="sols">${PS.map((P) => `
      <details class="sol" data-n="${P.n}"><summary><b>Problem ${P.n}</b><span>${P.title}</span><i>(${P.parts.map((q) => q[0]).join(', ')})</i></summary>
        <p class="stmt">${P.text}</p>
        ${P.parts.map(([l, q, a, st]) => `<div class="part"><b>(${l})</b><div><em>${q}</em><p>${a}</p>
          <button class="to" data-step="${st}">step ${st} →</button></div></div>`).join('')}
      </details>`).join('')}</div>`;
}

// wire the list inside a mounted card; opens the problem a "Full solution" link asked for
export function wireSolutions(el, go) {
  el.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => go(+b.dataset.step - 1)));
  const all = el.querySelector('[data-sol-all]'), ds = [...el.querySelectorAll('details.sol')];
  if (all) all.onclick = () => { const open = !ds.every((d) => d.open); ds.forEach((d) => (d.open = open)); all.textContent = open ? 'Close all problems' : 'Open all problems'; };
  const want = window.__ps; window.__ps = null;
  const d = want && el.querySelector(`details.sol[data-n="${want}"]`);
  if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ block: 'start', behavior: 'smooth' }), 350); }
}

// buttons for a step card: solButtons(1, 2) → "Full solution: Problem 1 →" …
export const solButtons = (...ns) => `<div>${ns.map((n) => `<button class="sl" data-sol="${n}">Full solution: Problem ${n} →</button>`).join('')}</div>`;

// call once from main.js after startDeck: [data-sol] buttons open the last step with that problem open
export function enableSolLinks() {
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sol]'); if (!b) return;
    const app = window.__app, last = app.slides.length - 1;
    window.__ps = +b.dataset.sol;
    if (app.current === last) app.go(last - 1);
    app.go(last);
  });
}

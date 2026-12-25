// End-of-semester reminder, shown on both home pages and after feedback is sent.
// Put the address of the evaluation form in URL to turn the text into a link. It disappears by itself after UNTIL.
const URL = '', UNTIL = '2027-02-01';
export const evaluation = Date.now() < new Date(UNTIL) ? `<b>End of semester:</b> if you can, please fill in the ${URL ? `<a href="${URL}" target="_blank" rel="noopener">course evaluation</a>` : 'course evaluation'}. Thank you!` : '';
export function remind() {
  const KEY = 'evaluation:' + UNTIL; let seen = false; try { seen = !!localStorage.getItem(KEY); } catch {}
  if (!evaluation || seen) return;
  const d = document.createElement('div'); d.className = 'evalnote'; d.setAttribute('role', 'note'); d.innerHTML = `<span>📝 ${evaluation}</span><button type="button" aria-label="Close the reminder">✕</button>`;
  d.querySelector('button').onclick = () => { d.remove(); try { localStorage.setItem(KEY, '1'); } catch {} };
  document.body.append(d);
}

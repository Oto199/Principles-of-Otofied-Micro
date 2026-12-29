// End-of-semester reminder, shown on both home pages and after feedback is sent.
// URL is the evaluation form on Moodle. The reminder disappears by itself after UNTIL.
export const URL = 'https://moodle.iset.ge/mod/feedback/view.php?id=17253', UNTIL = '2027-02-01';
export const evaluation = Date.now() < new Date(UNTIL) ? `<b>End of semester:</b> if you can, please fill in <a href="${URL}" target="_blank" rel="noopener">the evaluation for Otar Kantidze</a>. Thank you!` : '';
export function remind() {
  const KEY = 'evaluation:2:' + UNTIL; let seen = false; try { seen = !!localStorage.getItem(KEY); } catch {}
  if (!evaluation || seen) return;
  const d = document.createElement('div'); d.className = 'evalnote'; d.setAttribute('role', 'note'); d.innerHTML = `<span>📝 ${evaluation}</span><button type="button" aria-label="Close the reminder">✕</button>`;
  d.querySelector('button').onclick = () => { d.remove(); try { localStorage.setItem(KEY, '1'); } catch {} };
  document.body.append(d);
}

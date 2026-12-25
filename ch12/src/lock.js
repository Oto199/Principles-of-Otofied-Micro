// Keeps the deck closed until OPEN, unless the password is typed. Only the SHA-256 of the password is stored here.
// This is a curtain, not real security: the site is static and its files are public. Delete this file (and load main.js) to remove it.
const OPEN = new Date('2026-12-25T11:00:00+04:00'), HASH = '2eb40e14d91341b3326eabe0c61e29d1757887b437c78fddc4fd2f23cb4dee9c', KEY = 'ch12:open';
const start = () => { document.getElementById('gate')?.remove(); document.body.classList.remove('locked'); import('./main.js?v=4'); };
let known = false; try { known = localStorage.getItem(KEY) === HASH; } catch {}
if (known || Date.now() >= OPEN) start();
else {
  document.body.classList.add('locked');
  const g = document.createElement('div'); g.id = 'gate';
  g.innerHTML = `<form class="glass"><h1>Chapter 12 is still locked</h1><p>It opens on Friday, December 25, at 11:00am, when the office hour starts.</p><b id="left"></b>
    <label>Password<input id="pw" type="password" autocomplete="off" autocapitalize="none" required></label><p id="wrong" role="alert"></p><button class="next">Open the slides</button><a href="../">All chapters</a></form>`;
  document.body.append(g);
  const left = () => { const m = Math.ceil((OPEN - Date.now()) / 6e4); if (m <= 0) { clearInterval(id); start(); } else g.querySelector('#left').textContent = `${Math.floor(m / 1440)}d ${Math.floor(m / 60) % 24}h ${m % 60}m to go`; };
  const id = setInterval(left, 5000); left();
  g.querySelector('form').onsubmit = async (e) => {
    e.preventDefault(); const v = g.querySelector('#pw').value.trim().toLowerCase();
    const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))].map((x) => x.toString(16).padStart(2, '0')).join('');
    if (h !== HASH) { g.querySelector('#wrong').textContent = 'That is not the password.'; return; }
    try { localStorage.setItem(KEY, HASH); } catch {} clearInterval(id); start();
  };
}

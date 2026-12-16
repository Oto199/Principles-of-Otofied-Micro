import { startDeck } from '../shared/deck.js';
import s1 from './slides/s1-concerts.js';
import s2 from './slides/s2-area.js';
import s3 from './slides/s3-club.js';
import s4 from './slides/s4-bernice.js';
import s5 from './slides/s5-compare.js';
import s6 from './slides/s6-market.js';
import s7 from './slides/s7-policy.js';
import s8 from './slides/s8-practice.js';
import s9 from './slides/s9-summit.js';

startDeck([s1, s2, s3, s4, s5, s6, s7, s8, s9]);

// "Full solution: Problem n" links on any step open that problem on the solutions step
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-sol]'); if (!b) return;
  window.__ps = +b.dataset.sol;
  if (window.__app.current === 8) window.__app.go(7);
  window.__app.go(8);
});

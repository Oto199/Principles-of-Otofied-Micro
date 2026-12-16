// Visitor statistics with Umami Cloud (cookieless, no consent banner needed).
// Every page loads this file; the slide engines call window.track() when the step changes.
// Paste the website ID from the Umami dashboard (Settings > Websites > Edit) into ID.
// Nothing is sent while ID is empty, or anywhere but the live site (localhost, file://, tests).
(() => {
  const ID = '43149268-29f0-4360-bbb1-3a372a5feb22';
  const LIVE = location.hostname === 'microbyoto.me';
  if (!ID || !LIVE) { window.track = () => {}; return; }
  const queue = [];
  window.track = (name, data) => (window.umami ? window.umami.track(name, data) : queue.push([name, data]));
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://cloud.umami.is/script.js';
  s.dataset.websiteId = ID;
  s.dataset.excludeHash = 'true'; // one page view per page; steps (#1, #2, …) are sent as events
  s.onload = () => queue.splice(0).forEach(([n, d]) => window.umami.track(n, d));
  document.head.appendChild(s);
})();

// Shared helper for the step events: "micro1/ch10 · step 5" with the step title attached.
window.trackStep = (step, title) => {
  const page = location.pathname.replace(/^\/|\/?(index\.html)?$/g, '') || 'home';
  window.track(`${page} · step ${step}`, { page, step, title: String(title || '').replace(/<[^>]+>/g, '') });
};

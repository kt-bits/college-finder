/* Counts visits and a few steps with Umami, once plans.js has a website ID. It never sends a rank, a category, a state or a college: only that a
   step was done. It counts nothing on your own computer, and nobody who has asked not to be tracked.
   Cloudflare counts visits by itself on rankreach.pages.dev (Metrics page of the site there). The small print names whichever counters are on. */
(function () {
  'use strict';
  const id = window.FINDER_COUNT, here = /^(localhost|127\.|\[::1\]|$)/.test(location.hostname), on = !!id && !here && navigator.doNotTrack !== '1', done = new Set();
  window.finderCount = step => { if (!on || done.has(step)) return; done.add(step); let n = 0; (function send() { if (window.umami) window.umami.track(step); else if (n++ < 20) setTimeout(send, 500); })(); };
  const by = [/\.pages\.dev$/.test(location.hostname) && 'Cloudflare', on && 'Umami'].filter(Boolean).join(' and ');
  for (const e of document.querySelectorAll('.counted')) { e.hidden = !by; e.querySelector('b').textContent = by; }
  if (!on) return;
  const s = document.createElement('script'); s.defer = true; s.src = 'https://cloud.umami.is/script.js'; s.dataset.websiteId = id; s.dataset.excludeHash = 'true'; s.dataset.excludeSearch = 'true'; s.dataset.doNotTrack = 'true'; document.head.append(s);
})();

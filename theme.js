/* Light or dark. It follows the device until the visitor uses the button at the top, and stays as chosen after that. It runs before the page is drawn, so nothing flashes. */
(function () {
  'use strict';
  const root = document.documentElement, night = matchMedia('(prefers-color-scheme: dark)'), read = () => { try { return localStorage.getItem('theme'); } catch { return null; } };
  let chosen = read();
  function show() {
    const dark = chosen ? chosen === 'dark' : night.matches; root.dataset.theme = dark ? 'dark' : 'light';
    const bar = document.querySelector('meta[name="theme-color"]'); if (bar) { bar.dataset.light ||= bar.content; bar.content = dark ? '#10151d' : bar.dataset.light; }
    for (const b of document.querySelectorAll('.mode')) b.setAttribute('aria-pressed', dark);
    dispatchEvent(new CustomEvent('theme', { detail: dark }));
  }
  show(); addEventListener('DOMContentLoaded', show); night.addEventListener?.('change', show);
  addEventListener('storage', e => { if (e.key === 'theme') { chosen = e.newValue; show(); } });
  addEventListener('click', e => {
    if (!e.target.closest?.('.mode')) return; const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    chosen = next === (night.matches ? 'dark' : 'light') ? null : next; try { chosen ? localStorage.setItem('theme', chosen) : localStorage.removeItem('theme'); } catch { /* private window: it lasts until the tab closes */ } show();
  });
})();

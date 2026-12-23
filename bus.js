/* The bus: its drawing, the ride down the home page, and the way it pulls in the next page. It only draws. Everything stays still for people
   who have asked their computer for less motion. */
(function () {
  'use strict';
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const SIDE = `<g class="l"><path class="w" d="M-22 -45h13v7h-13zM-6 -47h15v9h-15z"/><path class="y" d="M12 -44h10v6h-10z"/><path d="M-27 -38h54" fill="none"/><path class="g" d="M-37 -7v-24q0 -7 7 -7h56q7 0 9 8l3 13v10z"/><path class="w" d="M-31 -32h11v11h-11zM-17 -32h11v11h-11zM-3 -32h11v11h-11zM11 -32h11v11h-11zM25 -32h4l4 11h-8z"/><path d="M-37 -15h74" stroke="#fff" fill="none"/><path class="y" d="M34 -12h4v4h-4z"/></g>`;
  const WHEEL = x => `<g transform="translate(${x} -6)"><g class="wh"><circle r="7.5" class="k"/><circle r="3.4" class="w"/><path d="M0 -3.4v6.8" class="l" style="stroke-width:1.4"/></g></g>`;
  const BODY = '<path class="k" d="M-17 -7h8v8h-8zM9 -7h8v8h-8z"/><path class="w" d="M-13 -51h13v7h-13z"/><path class="y" d="M3 -50h10v6h-10z"/><path class="g" d="M-20 -5v-32q0 -7 7 -7h26q7 0 7 7v32z"/>';
  const FRONT = `<g class="l">${BODY}<path class="w" d="M-15 -37h30v14h-30z"/><path d="M0 -37v14" fill="none"/><circle class="y" cx="-13" cy="-12" r="3.6"/><circle class="y" cx="13" cy="-12" r="3.6"/><path d="M-6 -14h12M-6 -10h12" stroke="#fff" fill="none"/></g>`;
  const BACK = `<g class="l">${BODY}<path class="w" d="M-12 -36h24v11h-24z"/><path class="y" d="M-17 -15h5v5h-5zM12 -15h5v5h-5z"/><path class="w" d="M-6 -14h12v6h-12z"/></g>`;
  const TREE = (x, y, k = 1) => `<path class="tree" transform="translate(${x} ${y}) scale(${k})" d="M0 0v-9M-11 -9h22l-7 -11h4l-9 -15 -9 15h4z"/>`;

  /* ---------- One page to the next: the bus drives across and pulls the new page in behind it ---------- */
  const TIME = 850, EASE = 'cubic-bezier(.5,.05,.35,1)', root = document.documentElement;
  function tow(back) {
    const e = document.createElement('div'); e.id = 'tow'; e.setAttribute('aria-hidden', 'true'); if (back) e.className = 'back';
    e.innerHTML = `<div class="in"><i class="edge1"></i><i class="way"></i><i class="rope"></i><svg class="bus" viewBox="-46 -52 92 56">${SIDE}${WHEEL(-22)}${WHEEL(22)}</svg></div>`; document.body.append(e); return e;
  }
  let busy = 0;
  function pull(swap, back) {
    if (STILL || document.hidden) return swap();
    if (!document.startViewTransition) { swap(); return arrive(back); }
    const id = ++busy; let e; document.getElementById('tow')?.remove(); root.classList.add('towing'); root.classList.toggle('backward', !!back); root.style.setProperty('--cut', '100vw'); root.style.setProperty('--bus', back ? '100vw' : '-100vw');
    const t = document.startViewTransition(() => { swap(); e = tow(back); });
    t.ready.then(() => {
      /* One clock moves both the edge of the page and the bus, so they never drift apart. The empty animation keeps the browser's own transition open. */
      const W = innerWidth, B = e.querySelector('svg').getBoundingClientRect().width + 60, t0 = performance.now(); root.animate({ opacity: [1, 1] }, { duration: TIME, pseudoElement: '::view-transition-new(root)' });
      (function step() {
        const u = clamp((performance.now() - t0) / TIME, 0, 1), x = (u < .5 ? 2.6 * u ** 2.38 : 1 - 2.6 * (1 - u) ** 2.38) * (W + B) - B; if (id !== busy) return;
        root.style.setProperty('--cut', Math.max(0, W - x).toFixed(1) + 'px'); root.style.setProperty('--bus', (back ? -x : x).toFixed(1) + 'px'); if (u < 1) requestAnimationFrame(step);
      })();
    }).catch(() => { });
    t.finished.finally(() => { e?.remove(); if (id === busy) root.classList.remove('towing'); });
  }
  /* Between two files, and in older browsers: a white sheet leaves with the bus. */
  function arrive(back, wait) {
    if (STILL) return; const e = tow(back), sheet = document.createElement('i'), s = back ? -1 : 1; sheet.className = 'sheet'; e.firstChild.prepend(sheet); e.style.transform = `translateX(${-160 * s}px)`;
    const run = () => { e.animate({ transform: [`translateX(${-160 * s}px)`, `translateX(${innerWidth * s}px)`] }, { duration: TIME, easing: EASE, fill: 'both' }).finished.finally(() => e.remove()); }; wait ? wait.then(run) : run();
  }
  const flag = v => { try { if (v === undefined) { const t = sessionStorage.getItem('ride'); sessionStorage.removeItem('ride'); return t; } sessionStorage.setItem('ride', v); } catch { return null; } };
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && !a.target && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.protocol === location.protocol && a.pathname !== location.pathname) flag(a.pathname.endsWith('tools.html') ? '1' : '-1'); });
  const came = flag(); if (came) arrive(came === '-1', new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r); setTimeout(r, 2500); }));

  /* ---------- Down the home page: a road through the gaps between the sections. The bus follows the scroll. ---------- */
  function ride(main, onmove) {
    const box = document.createElement('div'); box.className = 'road scene'; box.setAttribute('aria-hidden', 'true'); main.prepend(box);
    let L = 0, keys = [], path, bus, side, front, rear, wheels, k = 1, now = null, goal = 0, raf = 0, last = 0, face = 1, way = 1, size = '', hopAt = -1e9;
    function build() {
      const W = main.clientWidth, H = main.offsetHeight; if (!H || size === W + 'x' + H + 'x' + innerHeight) return; size = W + 'x' + H + 'x' + innerHeight;
      const top = main.getBoundingClientRect().top, at = id => { const r = document.getElementById(id).getBoundingClientRect(); return { a: r.top - top, b: r.bottom - top, pt: parseFloat(getComputedStyle(document.getElementById(id)).paddingTop), pb: parseFloat(getComputedStyle(document.getElementById(id)).paddingBottom) }; };
      const seat = at('seat'), chance = at('chance'), proof = at('proof'), from = at('sources'), stop = document.getElementById('stop').getBoundingClientRect(), small = W <= 640, pad = parseFloat(getComputedStyle(document.getElementById('seat')).paddingLeft), m = pad / 2; k = small ? .62 : 1; const R = small ? 11 : 26, r = small ? 16 : 34;
      const Y = [seat.a + seat.pt * .5, chance.a + chance.pt * .5, chance.b - chance.pb * .36, from.a + from.pt * .5, stop.bottom - top + (small ? 3 : 2)], x0 = W * (small ? .5 : .3), x1 = W * (small ? .35 : .55), end = stop.right + (small ? 46 : 84);
      const seg = [], go = (xa, ya, xb, yb) => { const mid = (xa + xb) / 2; seg.push(['h', `C${mid} ${ya} ${mid} ${yb} ${xb} ${yb}`, (ya + yb) / 2]); }, turn = (x, y, d) => seg.push(['t', d]);
      /* across, down the right side, across, down the left side, under the green board, across, down the right side, to the stop */
      let d = `M-70 ${Y[0] - 9}`; go(-70, Y[0] - 9, W - m - r, Y[0] + 5); seg.push(['v', `Q${W - m} ${Y[0] + 5} ${W - m} ${Y[0] + 5 + r}V${Y[1] - 9 - r}Q${W - m} ${Y[1] - 9} ${W - m - r} ${Y[1] - 9}`]);
      go(W - m - r, Y[1] - 9, m + r, Y[1] + 5); seg.push(['v', `Q${m} ${Y[1] + 5} ${m} ${Y[1] + 5 + r}V${Y[2] - 5 - r}Q${m} ${Y[2] - 5} ${m + r} ${Y[2] - 5}`]);
      go(m + r, Y[2] - 5, x0 - r, Y[2] + 3); seg.push(['v', `Q${x0} ${Y[2] + 3} ${x0} ${Y[2] + 3 + r}L${x0} ${proof.a + 40}L${x1} ${proof.b - 40}L${x1} ${Y[3] - 7 - r}Q${x1} ${Y[3] - 7} ${x1 + r} ${Y[3] - 7}`]);
      go(x1 + r, Y[3] - 7, W - m - r, Y[3] + 3); seg.push(['v', `Q${W - m} ${Y[3] + 3} ${W - m} ${Y[3] + 3 + r}V${Y[4] - r}Q${W - m} ${Y[4]} ${W - m - r} ${Y[4]}`]); go(W - m - r, Y[4], end, Y[4]);
      const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path'), len = t => { probe.setAttribute('d', t); return probe.getTotalLength(); }, V = Math.min(200, innerHeight * .25), deep = document.documentElement.scrollHeight - innerHeight * .48 - 6; keys = []; let s = 0;
      for (const [t, part, y] of seg) { d += part; const e = len(d); if (t === 'h') keys.push([y - V, s], [y + V, e]); s = e; }
      const n = keys.length; keys[n - 1][0] = Math.min(keys[n - 1][0], deep); keys[n - 2][0] = Math.min(keys[n - 2][0], keys[n - 1][0] - V); for (let i = 1; i < n; i++) keys[i][0] = Math.max(keys[i][0], keys[i - 1][0] + 1);
      const T = (f, i, q) => TREE((W * f).toFixed(0), (Y[i] - R / 2 - 3).toFixed(0), q * (small ? .62 : 1));
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${T(.16, 0, 1.1)}${T(.2, 0, .8)}${T(.72, 0, 1)}${T(.3, 1, .9)}${T(.62, 1, 1.15)}${T(.655, 1, .8)}${T(.8, 3, 1.1)}<path class="edge" d="${d}" stroke-width="${R + 4}"/><path class="tar" d="${d}" stroke-width="${R}"/><path class="dash" d="${d}"${small ? ' style="stroke-width:1.2;stroke-dasharray:7 7"' : ''}/><g class="bus"><g class="side">${SIDE}${WHEEL(-22)}${WHEEL(22)}</g><g class="front">${FRONT}</g><g class="rear">${BACK}</g></g></svg>`;
      path = box.querySelector('.edge'); L = path.getTotalLength(); bus = box.querySelector('.bus'); [side, front, rear] = ['side', 'front', 'rear'].map(c => bus.querySelector('.' + c)); wheels = [...bus.querySelectorAll('.wh')]; now = null; aim();
    }
    const toS = y => { if (y <= keys[0][0]) return 0; for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const [a, s] = keys[i - 1], [b, t] = keys[i]; return s + (y - a) / (b - a) * (t - s); } return L; };
    function place(ms = 0) {
      const p = path.getPointAtLength(now), a = path.getPointAtLength(Math.max(0, now - 7)), b = path.getPointAtLength(Math.min(L, now + 7)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, cx = (b.x - a.x) / l, sy = (b.y - a.y) / l, f = Math.abs(cx), down = f < .5, hop = Math.max(0, 1 - Math.abs((ms - hopAt) / 130 - 1)) * 7;
      side.style.display = down ? 'none' : ''; front.style.display = down && face > 0 ? '' : 'none'; rear.style.display = down && face <= 0 ? '' : 'none';
      const sx = (cx < 0 ? -1 : 1) * face, wide = down ? (1 - f * .4) * Math.max(.25, Math.abs(face)) : Math.sign(sx || 1) * Math.max(.2, Math.abs(sx) * f), shake = Math.abs(goal - now) > 3 ? Math.sin(ms / 42) * .8 : 0;
      bus.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y + (down ? 20 : 5) * k - hop + shake).toFixed(1)}) rotate(${down ? 0 : (Math.atan(clamp(sy / (cx || 1), -.3, .3)) * 57.3).toFixed(1)}) scale(${(k * wide).toFixed(3)} ${k})`);
      const turn = (now / 7.5 * 57.3 / k % 360).toFixed(0); wheels.forEach(w => w.setAttribute('transform', `rotate(${turn})`)); onmove?.(api);
    }
    function tick(ms) {
      const dt = Math.min(.05, (ms - last) / 1000 || .016), d = goal - now; last = ms; if (Math.abs(d) > 6) way = Math.sign(d); face += clamp(way - face, -dt * 7, dt * 7); now += Math.abs(d) < .4 ? d : d * (1 - Math.exp(-dt * 6.5)); place(ms);
      if (Math.abs(goal - now) > .3 || Math.abs(way - face) > .01 || ms - hopAt < 280) raf = requestAnimationFrame(tick); else raf = 0;
    }
    function aim() { if (!path || !main.offsetHeight) return; goal = toS(innerHeight * .52 - main.getBoundingClientRect().top); if (now === null || STILL) { now = goal; place(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    const api = { where() { const r = bus.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, hop() { hopAt = performance.now(); if (!raf) { last = hopAt; raf = requestAnimationFrame(tick); } }, get across() { return now >= keys[1][1] * .62; } };
    build(); addEventListener('scroll', aim, { passive: true }); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 60); }).observe(main); addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 60); }); document.fonts?.ready.then(() => { size = ''; build(); }); return api;
  }
  window.FINDER_BUS = { SIDE, WHEEL, TREE, STILL, pull, ride };
})();

/* The student with the school bag: the drawing, the walk down the home page, and how a new page is pulled in. It only draws. Everything stays
   still for people who have asked their computer for less motion. */
(function () {
  'use strict';
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /* A student with a school bag, from the side, from the front and from the back. The feet stand at 0. */
  const LEG = (x, c, shoe) => `<g transform="translate(${x} -23)"><g class="${c}"><path d="M0 0V19" style="stroke-width:6.5"/><path d="${shoe}" style="stroke-width:5"/></g></g>`;
  const ARM = (x, c) => `<g transform="translate(${x} -43)"><g class="${c}"><path d="M0 0V14" style="stroke-width:8"/><path class="sleeve" d="M0 0V13"/><circle class="w" cy="17" r="3"/></g></g>`;
  const SIDE = `<g class="l">${ARM(-1, 'arm b')}${LEG(1, 'leg b', 'M-1 20.5H6')}${LEG(-1, 'leg a', 'M-1 20.5H6')}<path class="g" d="M-9 -21V-41q0 -7 7 -7h4q7 0 7 7v20z"/><path class="y" d="M-22 -26v-15q0 -6 6 -6h8v21q0 2 -2 2h-10q-2 0 -2 -2z"/><path d="M-22 -34h10" fill="none"/><path d="M-7 -47q7 5 1 15" fill="none" stroke="#ffc61a"/>${ARM(1, 'arm a')}<circle class="w" cx="2" cy="-57" r="9"/><path class="k" d="M-7 -55q-3 -13 9 -13q8 0 9 7q-6 1 -9 -1q-2 5 -5 5q0 3 -4 2z"/><path d="M7.5 -57.5v1.5" fill="none"/><path d="M6 -52.5q2 .6 3.4 -.8" fill="none" style="stroke-width:1.5"/></g>`;
  const FRONT = `<g class="l">${LEG(-5, 'leg f', 'M-1.5 20.5H1')}${LEG(5, 'leg f', 'M-1 20.5H1.5')}${ARM(-13, 'arm f')}${ARM(13, 'arm f')}<path class="g" d="M-11 -21V-41q0 -7 7 -7h8q7 0 7 7v20z"/><path d="M-6 -47v17M6 -47v17" stroke="#ffc61a" style="stroke-width:4"/><circle class="w" cy="-57" r="9"/><path class="k" d="M-9 -57q-1 -12 9 -12t9 12q-4 -1 -5 -5q-5 3 -13 5z"/><path d="M-3.5 -56v1M3.5 -56v1" fill="none"/><path d="M-2.5 -52q2.5 1.8 5 0" fill="none" style="stroke-width:1.5"/></g>`;
  const BACK = `<g class="l">${LEG(-5, 'leg f', 'M-1.5 20.5H1')}${LEG(5, 'leg f', 'M-1 20.5H1.5')}${ARM(-13, 'arm f')}${ARM(13, 'arm f')}<path class="g" d="M-11 -21V-41q0 -7 7 -7h8q7 0 7 7v20z"/><rect class="y" x="-9" y="-46" width="18" height="22" rx="5"/><path d="M-9 -35h18M-3 -46v-3h6v3" fill="none"/><path class="w" d="M-9 -57a9 9 0 0 0 18 0z"/><path class="k" d="M-9 -55q-1 -14 9 -14t9 14q-9 3 -18 0z"/></g>`;
  /* Moves the legs and arms. ph is how far along the step is, amp goes from 0 (standing) to 1 (walking). */
  const limbs = e => [...e.querySelectorAll('.leg,.arm')].map(g => { const c = g.getAttribute('class'), n = [...e.querySelectorAll('.' + c.split(' ')[0] + '.f')].indexOf(g); return [g, c, c.includes('a') && c.endsWith('a') ? 1 : -1, n % 2 ? 1 : -1]; });
  function stride(parts, ph, amp) { for (const [g, c, s, n] of parts) g.setAttribute('transform', c.endsWith('f') ? `scale(1 ${(1 - Math.max(0, Math.sin(ph) * n * (c[0] === 'l' ? 1 : -1)) * .26 * amp).toFixed(3)})` : `rotate(${(Math.sin(ph) * s * (c[0] === 'l' ? 30 : -34) * amp).toFixed(1)})`); }
  const TREE = (x, y, k = 1) => `<path class="tree" transform="translate(${x} ${y}) scale(${k})" d="M0 0v-9M-11 -9h22l-7 -11h4l-9 -15 -9 15h4z"/>`;

  /* ---------- One page to the next: the student walks across and pulls the new page in behind it ---------- */
  const TIME = 850, EASE = 'cubic-bezier(.5,.05,.35,1)', root = document.documentElement;
  function tow(back) {
    const e = document.createElement('div'); e.id = 'tow'; e.setAttribute('aria-hidden', 'true'); if (back) e.className = 'back';
    e.innerHTML = `<div class="in"><i class="edge1"></i><i class="way"></i><svg class="kid go" viewBox="-30 -70 60 74"><path d="M-51 -40H-10" class="rope"/>${SIDE}</svg></div>`; document.body.append(e); return e;
  }
  let busy = 0;
  function pull(swap, back) {
    if (STILL || document.hidden) return swap();
    if (!document.startViewTransition) { swap(); return arrive(back); }
    const id = ++busy; let e; document.getElementById('tow')?.remove(); root.classList.add('towing'); root.classList.toggle('backward', !!back); root.style.setProperty('--cut', '100vw'); root.style.setProperty('--kid', back ? '100vw' : '-100vw');
    const t = document.startViewTransition(() => { swap(); e = tow(back); });
    t.ready.then(() => {
      /* One clock moves both the edge of the page and the student, so they never drift apart. The empty animation keeps the browser's own transition open. */
      const W = innerWidth, B = e.querySelector('svg').getBoundingClientRect().width + 60, t0 = performance.now(); root.animate({ opacity: [1, 1] }, { duration: TIME, pseudoElement: '::view-transition-new(root)' });
      (function step() {
        const u = clamp((performance.now() - t0) / TIME, 0, 1), x = (u < .5 ? 2.6 * u ** 2.38 : 1 - 2.6 * (1 - u) ** 2.38) * (W + B) - B; if (id !== busy) return;
        root.style.setProperty('--cut', Math.max(0, W - x).toFixed(1) + 'px'); root.style.setProperty('--kid', (back ? -x : x).toFixed(1) + 'px'); if (u < 1) requestAnimationFrame(step);
      })();
    }).catch(() => { });
    t.finished.finally(() => { e?.remove(); if (id === busy) root.classList.remove('towing'); });
  }
  /* Between two files, and in older browsers: a white sheet leaves with the student. */
  function arrive(back, wait) {
    if (STILL) return; const e = tow(back), sheet = document.createElement('i'), s = back ? -1 : 1; sheet.className = 'sheet'; e.firstChild.prepend(sheet); e.style.transform = `translateX(${-160 * s}px)`;
    const run = () => { e.animate({ transform: [`translateX(${-160 * s}px)`, `translateX(${innerWidth * s}px)`] }, { duration: TIME, easing: EASE, fill: 'both' }).finished.finally(() => e.remove()); }; wait ? wait.then(run) : run();
  }
  const flag = v => { try { if (v === undefined) { const t = sessionStorage.getItem('ride'); sessionStorage.removeItem('ride'); return t; } sessionStorage.setItem('ride', v); } catch { return null; } };
  document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (a && !a.target && !e.ctrlKey && !e.metaKey && !e.shiftKey && a.protocol === location.protocol && a.pathname !== location.pathname) flag(a.pathname.endsWith('tools.html') ? '1' : '-1'); });
  const came = flag(); if (came) arrive(came === '-1', new Promise(r => { if (document.readyState === 'complete') r(); else addEventListener('load', r); setTimeout(r, 2500); }));

  /* ---------- Down the home page: a road through the gaps between the sections. The student follows the scroll. ---------- */
  function ride(main, onmove) {
    const box = document.createElement('div'); box.className = 'road scene'; box.setAttribute('aria-hidden', 'true'); main.prepend(box);
    let L = 0, keys = [], path, kid, side, front, rear, parts, ph = 0, amp = 0, k = 1, now = null, goal = 0, raf = 0, last = 0, face = 1, way = 1, size = '', hopAt = -1e9;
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
      box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${T(.16, 0, 1.1)}${T(.2, 0, .8)}${T(.72, 0, 1)}${T(.3, 1, .9)}${T(.62, 1, 1.15)}${T(.655, 1, .8)}${T(.8, 3, 1.1)}<path class="edge" d="${d}" stroke-width="${R + 4}"/><path class="tar" d="${d}" stroke-width="${R}"/><path class="dash" d="${d}"${small ? ' style="stroke-width:1.2;stroke-dasharray:7 7"' : ''}/><g class="kid"><g class="side">${SIDE}</g><g class="front">${FRONT}</g><g class="rear">${BACK}</g></g></svg>`;
      path = box.querySelector('.edge'); L = path.getTotalLength(); kid = box.querySelector('.kid'); [side, front, rear] = ['side', 'front', 'rear'].map(c => kid.querySelector('.' + c)); parts = limbs(kid); now = null; aim();
    }
    const toS = y => { if (y <= keys[0][0]) return 0; for (let i = 1; i < keys.length; i++) if (y <= keys[i][0]) { const [a, s] = keys[i - 1], [b, t] = keys[i]; return s + (y - a) / (b - a) * (t - s); } return L; };
    function place(ms = 0) {
      const p = path.getPointAtLength(now), a = path.getPointAtLength(Math.max(0, now - 7)), b = path.getPointAtLength(Math.min(L, now + 7)), l = Math.hypot(b.x - a.x, b.y - a.y) || 1, cx = (b.x - a.x) / l, sy = (b.y - a.y) / l, f = Math.abs(cx), down = f < .5, hop = Math.max(0, 1 - Math.abs((ms - hopAt) / 130 - 1)) * 7;
      side.style.display = down ? 'none' : ''; front.style.display = down && face > 0 ? '' : 'none'; rear.style.display = down && face <= 0 ? '' : 'none';
      const sx = (cx < 0 ? -1 : 1) * face, wide = down ? (1 - f * .4) * Math.max(.25, Math.abs(face)) : Math.sign(sx || 1) * Math.max(.2, Math.abs(sx) * f), shake = -Math.abs(Math.sin(ph)) * 2.4 * amp * k;
      kid.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y + (down ? 16 : 5) * k - hop + shake).toFixed(1)}) rotate(${down ? 0 : (Math.atan(clamp(sy / (cx || 1), -.3, .3)) * 57.3).toFixed(1)}) scale(${(k * 1.2 * wide).toFixed(3)} ${k * 1.2})`);
      stride(parts, ph, amp); onmove?.(api);
    }
    function tick(ms) {
      const dt = Math.min(.05, (ms - last) / 1000 || .016), d = goal - now; last = ms; if (Math.abs(d) > 6) way = Math.sign(d); face += clamp(way - face, -dt * 7, dt * 7); const was = now; now += Math.abs(d) < .4 ? d : d * (1 - Math.exp(-dt * 6.5)); ph += Math.min(.42, Math.abs(now - was) / (8 * k)); amp += ((Math.abs(d) > 4 ? 1 : 0) - amp) * Math.min(1, dt * 11); place(ms);
      if (Math.abs(goal - now) > .3 || Math.abs(way - face) > .01 || amp > .02 || ms - hopAt < 280) raf = requestAnimationFrame(tick); else raf = 0;
    }
    function aim() { if (!path || !main.offsetHeight) return; goal = toS(innerHeight * .52 - main.getBoundingClientRect().top); if (now === null || STILL) { now = goal; place(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
    const api = { where() { const r = kid.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, hop() { hopAt = performance.now(); if (!raf) { last = hopAt; raf = requestAnimationFrame(tick); } }, get across() { return now >= keys[1][1] * .62; } };
    build(); addEventListener('scroll', aim, { passive: true }); let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(build, 60); }).observe(main); addEventListener('resize', () => { clearTimeout(t); t = setTimeout(build, 60); }); document.fonts?.ready.then(() => { size = ''; build(); }); return api;
  }
  window.FINDER_WALK = { SIDE, limbs, stride, TREE, STILL, pull, ride };
})();

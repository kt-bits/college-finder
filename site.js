/* The simple website: home page, five questions, ranked results, saved list. It only draws.
   The rules are in engine.js, the scoring in choose.js, and both are shared with tools.html through the same saved answers. */
(function () {
  'use strict';
  const H = window.FINDER_HOME, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = n => Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 }), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: keep going */ } } };
  const STILL = matchMedia('(prefers-reduced-motion: reduce)').matches, read = s => parseFloat(String(s ?? '').replace(/[^\d.]/g, '')) || 0;
  const META = Object.fromEntries(H.meta.map(m => [m.id, m])), JOSAA = { NIT: 'JoSAA', IIT: 'JoSAA', CSAB: 'CSAB special rounds' }, nameOf = id => JOSAA[id] || META[id]?.name || id;
  let toastT; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); };

  /* ---------- The hill road ---------- */
  const { SIDE, limbs, stride, TREE, pull, ride } = window.FINDER_WALK;
  const WIDE = { w: 1440, h: 820, R: 26, k: 1, road: 'M-420 762C-200 764 60 766 300 756S820 742 1220 748C1376 746 1378 600 1236 594C1120 590 1010 606 900 598C758 586 760 450 896 442C1010 434 1120 452 1236 440C1372 426 1370 296 1240 292C1150 290 1090 302 1014 292C914 276 930 186 1024 172C1110 160 1190 172 1262 122C1300 94 1316 60 1318 20',
    far: 'M-2600 700C-2200 640 -1800 740 -1400 700S-760 760 -420 720C-260 640 -140 650 20 690S260 650 420 700C500 730 600 700 700 720L700 830L-2600 830Z', hill: 'M500 830C560 720 662 660 706 520C748 410 790 330 858 262C912 210 920 140 1010 96C1080 62 1150 92 1210 66C1290 34 1380 96 1420 190C1460 290 1560 420 1640 480L1640 830Z',
    stones: [[150, 762], [420, 752], [690, 746], [955, 745], [1190, 748], [1140, 592], [915, 600], [960, 438], [1190, 443], [1095, 296]], font: 15.5, trees: [[40, 690, .9], [296, 676, .75], [1396, 700, 1.2], [802, 690, .8], [1366, 560, .8], [800, 380, .8], [1290, 220, .8], [1396, 400, .9], [1120, 142, .7]] };
  const TALL = { w: 400, h: 432, R: 19, k: .72, skip: [0, 3, 5], road: 'M-60 398C80 402 200 394 306 396C392 392 392 296 308 293C220 290 160 299 94 293C14 286 14 196 96 193C180 190 240 199 306 192C386 184 380 96 302 94C250 92 208 99 164 90C104 74 120 30 196 26C216 22 236 6 240 -24',
    far: '', hill: 'M-30 440L-30 330C0 300 10 240 30 170C46 110 80 90 96 50C116 6 170 8 206 4C270 -2 330 20 356 80C376 130 384 200 440 250L440 440Z',
    stones: [[96, 399], [232, 395], [262, 293], [118, 295], [128, 193], [262, 196], [250, 94]], font: 13, trees: [[384, 190, .5], [28, 360, .6], [384, 360, .6], [330, 58, .5]] };
  /* One road, three exams. A rank runs down as you climb and a BITSAT score runs up. from and to are the ends of the road. */
  const EXAM = {
    main: { label: 'JEE Main rank', from: 130000, to: 400, value: 45000, lead: 'Every building is a real college with the last rank it took in 2026. Type your rank, or drag the student.', small: 'Computer Science outside the IITs, General seats, for students from other states.', said: (n, all, v) => n ? `At rank ${num(v)}, <b>${n} of ${all}</b> JoSAA colleges were still open.` : `At rank ${num(v)}, all ${all} JoSAA colleges had closed for Computer Science. Other branches and state counsellings go much further, so carry on.` },
    adv: { label: 'JEE Advanced rank', from: 13000, to: 30, value: 5000, lead: 'Every building is an IIT with the last rank it took in 2026. Type your rank, or drag the student.', small: 'Computer Science, General seats.', said: (n, all, v) => n ? `At rank ${num(v)}, <b>${n} of ${all}</b> IITs were still open.` : `At rank ${num(v)}, all ${all} IITs had closed for Computer Science. Many other IIT branches go further, so carry on.` },
    BITSAT: { label: 'BITSAT score, out of 390', from: 196, to: 330, value: 265, lead: 'Every building is a BITS branch with the lowest score it took in 2026. Type your score, or drag the student.', small: 'B.E. branches at BITS Pilani, Goa and Hyderabad.', said: (n, all, v) => n ? `With ${num(v)}, <b>${n} of ${all}</b> BITS branches were still open.` : `With ${num(v)}, every BITS engineering branch had closed. Add your other exams on the next page.` } };
  let road = null, exam = 'main'; const value = { main: 45000, adv: 5000, BITSAT: 265 };
  function buildRoad(box, tall) {
    const c = tall ? TALL : WIDE, R = H.roads[exam], X = EXAM[exam], scale = v => R.low ? Math.log(v) : -v, back = v => R.low ? Math.exp(v) : -v, st = R.stones.filter((_, i) => !c.skip?.includes(i)), sw = 58 * c.k * (tall ? 1.08 : 1), sh = 47 * c.k * (tall ? 1.05 : 1);
    box.innerHTML = `<svg viewBox="0 0 ${c.w} ${c.h}" preserveAspectRatio="${tall ? 'xMidYMid' : 'xMaxYMax'} meet" role="group" aria-label="A hill road with a building for each college. The student stands at your result.">
      <defs><mask id="rv" maskUnits="userSpaceOnUse" x="-500" y="-60" width="2300" height="960"><path d="${c.road}" fill="none" stroke="#fff" stroke-width="${c.R + 8}" class="reveal"/></mask><clipPath id="over"><path d="${c.hill}"/><rect x="-500" y="${c.h * .3}" width="2300" height="900"/></clipPath></defs>
      ${c.far ? `<path class="far" d="${c.far}"/>` : ''}<path class="hill" d="${c.hill}"/>${c.trees.map(t => TREE(...t)).join('')}
      ${c.far ? ['edge', 'tar', 'dash'].map((k, i) => `<path class="${k}" d="M-2600 762H-416"${i < 2 ? ` stroke-width="${c.R + 4 - i * 4}"` : ''}/>`).join('') : ''}
      <g clip-path="url(#over)"><g mask="url(#rv)"><path class="edge" d="${c.road}" stroke-width="${c.R + 4}"/><path class="tar" d="${c.road}" stroke-width="${c.R}"/><path class="dash" d="${c.road}"/></g></g>
      <g class="stones">${st.map(([n, r], i) => { const [x, y] = c.stones[i], a = sw / 2; return `<g transform="translate(${x} ${y - c.R / 2 - 1})"><g class="st" data-r="${r}"><g class="hop"><path class="flag" d="M0 ${-sh}v${-10 * c.k}h${10 * c.k}l${-3 * c.k} ${3 * c.k} ${3 * c.k} ${3 * c.k}H0"/><path class="body" d="M${-a} 0V${-sh * .54}H${a}V0z"/><path class="cap" d="M${-a - 5 * c.k} ${-sh * .54}L0 ${-sh}L${a + 5 * c.k} ${-sh * .54}z"/><path class="body" d="M${-a - 5 * c.k} 0h${sw + 10 * c.k}"/><text class="n" y="${-sh * .5 + (tall ? 12 : 17)}" font-size="${tall ? 12.5 : 16.5}">${num(r)}</text></g><text y="${-sh - 14 * c.k}" font-size="${c.font}">${esc(n)}</text></g></g>`; }).join('')}</g>
      <g class="kid" role="slider" tabindex="0" aria-label="Your result. Drag along the road or use the arrow keys." aria-valuemin="1" aria-valuemax="100000"><g class="turn"><rect x="-52" y="-66" width="104" height="80" fill="transparent"/><g class="bob">${SIDE}</g></g></g></svg>`;
    const svg = $('svg', box), path = $('.edge', svg), L = path.getTotalLength(), N = 900, pts = Array.from({ length: N + 1 }, (_, i) => { const p = path.getPointAtLength(L * i / N); return [p.x, p.y]; });
    /* Each milestone pins its own rank to its place on the road. Between two of them the rank runs evenly on a log scale. */
    let from = 0; const pin = c.stones.map(([x, y]) => { let b = from, d = 1e9; for (let i = from; i <= N; i++) { const e = Math.hypot(pts[i][0] - x, pts[i][1] - y); if (e < d) { d = e; b = i; } if (d < 14 && e > 90) break; } from = b; return b / N; });
    const start = pts.findIndex(p => p[0] > (tall ? 30 : 50)) / N, A = [[scale(X.from), start], ...st.map((s, i) => [scale(s[1]), pin[i]]), [scale(X.to), .955]];
    const toAt = r => { const v = scale(clamp(r, Math.min(X.from, X.to), Math.max(X.from, X.to))); let i = 1; while (i < A.length - 1 && v < A[i][0]) i++; const [a, x] = A[i - 1], [b, y] = A[i]; return x + (a - v) / (a - b) * (y - x); };
    const toRank = t => { let i = 1; while (i < A.length - 1 && t > A[i][1]) i++; const [a, x] = A[i - 1], [b, y] = A[i], r = back(a + clamp((t - x) / (y - x), 0, 1) * (b - a)), s = !R.low ? 1 : r > 20000 ? 500 : r > 5000 ? 100 : r > 1000 ? 50 : r > 200 ? 10 : 1; return Math.round(r / s) * s; };
    const kid = $('.kid', svg), turn = $('.turn', svg), parts = limbs($('.kid', svg)), bob = $('.bob', svg), stones = $$('.st', svg), reveal = $('.reveal', svg);
    reveal.style.strokeDasharray = L; reveal.style.strokeDashoffset = L;
    const at = t => { const f = clamp(t, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), a = pts[i], b = pts[i + 1], g = pts[Math.max(0, i - 9)], h = pts[Math.min(N, i + 9)], dx = h[0] - g[0], dy = h[1] - g[1], l = Math.hypot(dx, dy) || 1; return { x: a[0] + (b[0] - a[0]) * (f - i), y: a[1] + (b[1] - a[1]) * (f - i), cx: dx / l, sy: dy / l }; };
    let ph = 0, amp = 0, now = start, goal = start, raf = 0, last = 0, drag = false, onmove = null;
    function place(t) {
      const p = at(t), face = Math.abs(p.cx) < .22 ? .22 * (Math.sign(p.cx) || 1) : p.cx, tilt = Math.asin(clamp(p.sy * Math.abs(p.cx), -.35, .35)) * 57.3 * (p.cx < 0 ? -1 : 1);
      kid.setAttribute('transform', `translate(${p.x.toFixed(1)} ${(p.y + 5 * c.k).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${(c.k * 1.3).toFixed(3)})`); turn.setAttribute('transform', `scale(${face.toFixed(3)} 1)`);          // the student turns through the bend instead of flipping
      stride(parts, ph, amp);
      stones.forEach((s, i) => s.classList.toggle('on', t >= pin[i] - .002));
    }
    function tick(ms) {
      const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; const d = goal - now, v = clamp(d * (drag ? 22 : 3.4), drag ? -4 : -.62, drag ? 4 : .62); now += Math.abs(d) < .0006 ? d : v * dt;
      ph += Math.min(.42, Math.abs(v * dt * L) / (9 * c.k)); amp += ((Math.abs(goal - now) > .002 ? 1 : 0) - amp) * Math.min(1, dt * 11); bob.setAttribute('transform', `translate(0 ${(-Math.abs(Math.sin(ph)) * 2 * amp).toFixed(2)})`); place(now); onmove?.(now);
      if (Math.abs(goal - now) > 1e-5 || amp > .02) raf = requestAnimationFrame(tick); else { raf = 0; amp = 0; place(now); bob.setAttribute('transform', ''); onmove?.(now, true); }
    }
    const drive = (t, jump) => { goal = clamp(t, start, .955); if (jump || STILL) { now = goal; place(now); onmove?.(now, true); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const local = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
    kid.addEventListener('pointerdown', e => { drag = true; api.touched = true; kid.setPointerCapture(e.pointerId); e.preventDefault(); kid.focus({ preventScroll: true }); });
    kid.addEventListener('pointermove', e => {
      if (!drag) return; const p = local(e), mid = Math.round(goal * N); let b = mid, d = 1e9;
      for (let i = Math.max(0, mid - 110); i <= Math.min(N, mid + 110); i++) { const q = Math.hypot(pts[i][0] - p.x, pts[i][1] - 18 * c.k - p.y); if (q < d) { d = q; b = i; } }          // only the stretch near the student, so it can't jump between levels
      drive(b / N); setRank(toRank(goal), 'kid');
    });
    const drop = () => { drag = false; }; kid.addEventListener('pointerup', drop); kid.addEventListener('pointercancel', drop);
    kid.addEventListener('keydown', e => { const s = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!s) return; e.preventDefault(); api.touched = true; drive(goal + s * .008); setRank(toRank(goal), 'kid'); });
    const api = { toAt, toRank, drive, touched: false, kid, set onmove(f) { onmove = f; }, off() { cancelAnimationFrame(raf); },
      intro(r) {
        if (STILL) { reveal.style.strokeDashoffset = 0; stones.forEach(s => s.classList.add('in')); drive(toAt(r), true); return; }
        reveal.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' });
        $$('.hill,.far', svg).forEach(h => { const l = h.getTotalLength(); h.animate([{ strokeDasharray: l, strokeDashoffset: l, fillOpacity: 0 }, { strokeDasharray: l, strokeDashoffset: 0, fillOpacity: 0, offset: .7 }, { strokeDasharray: l, strokeDashoffset: 0, fillOpacity: 1 }], { duration: 1500 }); });
        stones.forEach((s, i) => setTimeout(() => s.classList.add('in'), 250 + pin[i] * 1500)); place(start); setTimeout(() => { if (!api.touched) drive(toAt(r)); }, 800);
      } };
    place(start); return api;
  }
  function told(r) { const R = H.roads[exam], n = R.all.filter(c => R.low ? c >= r : c <= r).length; $('#passed').innerHTML = r ? EXAM[exam].said(n, R.all.length, r) : 'Type a number to start walking.'; }
  function setRank(r, by) {
    value[exam] = r; told(r); if (by !== 'type') $('#rank').value = r ? num(r) : '';
    if (by !== 'kid' && r) road?.drive(road.toAt(r)); road?.kid.setAttribute('aria-valuenow', r); road?.kid.setAttribute('aria-valuetext', EXAM[exam].label + ' ' + num(r));
  }
  let isTall = null;
  function fitRoad(first) {
    const tall = innerWidth <= 640; if (tall === isTall && !first) return; isTall = tall; road?.off(); road = buildRoad($('#scene'), tall);
    if (!first) { $$('.st').forEach(s => s.classList.add('in')); $('.reveal').style.strokeDashoffset = 0; road.touched = true; road.drive(road.toAt(value[exam] || EXAM[exam].value), true); return; }
    /* On the way in, the number in the box counts along with the student. */
    let live = true; road.onmove = (t, done) => { if (live && !road.touched && document.activeElement !== $('#rank')) { const r = done ? value[exam] : road.toRank(t); $('#rank').value = num(r); told(r); } if (done) live = false; };
    if (STILL) $('#rank').value = num(value[exam]); road.intro(value[exam]);
  }
  $('#rank').addEventListener('focus', e => { if (road) road.touched = true; e.target.select(); });
  $('#rank').addEventListener('input', e => { const v = Math.min(exam === 'BITSAT' ? 390 : 2e6, Math.round(read(e.target.value))), end = e.target.selectionStart === e.target.value.length; if (road) road.touched = true; setRank(v, 'type'); if (end) e.target.value = v ? num(v) : ''; });
  $('#tolists').addEventListener('click', () => { if (road?.touched && value[exam]) { me[exam] = String(value[exam]); save(); } });      // a rank typed or dragged above comes along
  $('#go').addEventListener('submit', e => { e.preventDefault(); const v = value[exam]; if (v) { me[exam] = String(v); save(); }
    store.set('next', ''); const to = me.home && me.sex && v ? '#results' : '#find'; if (road && !STILL) { road.touched = true; road.drive(.955); setTimeout(() => location.hash = to, 480); } else location.hash = to; });      // the questions only come up the first time
  function pickExam(k) {
    exam = k; const X = EXAM[k]; $$('#exams button').forEach(b => b.setAttribute('aria-pressed', b.dataset.exam === k)); $('#go label').textContent = X.label; $('#lead').textContent = X.lead; $('#road-note').textContent = X.small; if (!value[k]) value[k] = X.value; told(value[k]);
  }
  $('#exams').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.dataset.exam === exam) return; pickExam(b.dataset.exam); document.activeElement?.blur(); fitRoad(true); });
  addEventListener('resize', () => fitRoad());

  /* ---------- One seat drawn over the years. Harder is higher. ---------- */
  const oddsOf = (r, centre, spread, p) => { const x = Math.log(r / centre), n = spread.length; if (x < spread[0]) return 1; if (x > spread[n - 1]) return 0; let i = 1; while (i < n - 1 && spread[i] < x) i++; const a = spread[i - 1], b = spread[i], t = b > a ? (x - a) / (b - a) : .5; return 1 - (p[i - 1] + clamp(t, 0, 1) * (p[i] - p[i - 1])); };
  const wordOf = c => c == null ? 'No prediction' : c >= .85 ? 'Safe' : c >= .4 ? 'Good chance' : c >= .12 ? 'Try' : 'Unlikely', pc = c => c > .985 ? '99%' : c < .015 ? '1%' : Math.round(c * 100) + '%';
  /* s: { years, hist, rank, lo, hi, ways, low (true when a smaller number is better), top } */
  function plot(s, W = 760, HH = 430) {
    const pts = s.hist.map((v, i) => [s.years[i], v]).filter(p => p[1] > 0), next = H.now + 1, f = v => s.low ? Math.log(v) : -v, all = pts.map(p => p[1]).concat(s.fix || s.rank, s.lo ?? [], s.hi ?? [], s.ways || []).map(f), a = Math.min(...all), z = Math.max(...all), pad = Math.max((z - a) * .1, s.low ? .06 : 1), top = 26, bot = HH - 46, y = v => top + (f(v) - a + pad) / (z - a + 2 * pad) * (bot - top);
    const y0 = Math.min(pts[0]?.[0] ?? next - 1, next - 2), x = t => 40 + (t - y0) / (next - y0) * (W - 40 - (s.ways ? 190 : 120)), you = y(s.rank), many = pts.length > 7 || (W < 600 && pts.length > 4);
    let dots = ''; if (s.ways) { const bins = {}; dots = s.ways.map((v, i) => { const b = Math.round(y(v) / 13), k = bins[b] = (bins[b] ?? -1) + 1; return `<circle class="way${s.rank <= v ? ' in' : ''}" data-v="${v}" cx="${x(next) + (k - 1) * 13.5}" cy="${b * 13}" r="5.2"/>`; }).join(''); }
    const lab = (v, i, below) => below && s.ways && W < 600 && i === pts.length - 1 ? false : !many || i === pts.length - 1 || i % 2 === (pts.length - 1) % 2;
    return `<svg viewBox="0 0 ${W} ${HH}" role="img" aria-label="Last ${s.low ? 'rank' : 'mark'} taken: ${pts.map(p => p[0] + ', ' + num(p[1])).join('; ')}. ${s.lo != null ? `Likely in ${next}: ${num(s.lo)} to ${num(s.hi)}. ` : ''}You: ${num(s.rank)}.">
      <rect class="side" x="0" width="${W}" y="${you}" height="${Math.max(0, bot - you + 8)}"/><path class="path" d="${pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('')}"/>
      ${s.lo != null && !s.ways ? `<rect class="band" x="${x(next) - 13}" width="26" y="${Math.min(y(s.lo), y(s.hi))}" height="${Math.max(6, Math.abs(y(s.hi) - y(s.lo)))}" rx="6"/>` : ''}${dots}
      <line class="you" x1="0" x2="${W}" y1="${you}" y2="${you}"/>
      ${pts.map((p, i) => `<circle class="dot" cx="${x(p[0])}" cy="${y(p[1])}" r="6"/>${lab(p, i) ? `<text class="v" x="${x(p[0])}" y="${y(p[1]) + (y(p[1]) > you ? 27 : -14)}" text-anchor="middle">${num(p[1])}</text>` : ''}`).join('')}
      ${pts.map((p, i) => lab(p, i, 1) ? `<text x="${x(p[0])}" y="${HH - 10}" text-anchor="middle">${p[0]}</text>` : '').join('')}<text class="v" x="${x(next) + (s.ways ? 20 : 0)}" y="${HH - 10}" text-anchor="middle">${next}${s.ways ? ', 50 ways' : s.lo != null && W > 600 ? ', likely' : ''}</text>
      <g class="yt" transform="translate(${W - 78} ${you})"><rect class="tag" x="0" y="-17" width="76" height="34" rx="6"/><text class="tagt" x="38" y="6" text-anchor="middle">You</text></g></svg>`;
  }
  const seat = H.seat, ways = seat.spread.map(q => Math.round(seat.centre * Math.exp(q))), CR = [24000, 90000], cr = $('#cr');
  function chanceDemo() {
    const r = Math.round(Math.exp(Math.log(CR[1]) + cr.value / 1000 * (Math.log(CR[0]) - Math.log(CR[1]))) / 500) * 500, c = oddsOf(r, seat.centre, seat.spread, seat.p);
    $('#crank').textContent = num(r); $('#cpc').textContent = pc(c); $('#cword').textContent = c >= .85 ? 'chance at this seat. The results call that "Safe".' : c >= .4 ? 'chance at this seat. The results call that "Good chance".' : c >= .12 ? 'chance at this seat. The results call that "Try".' : 'chance at this seat, so the results leave it out.';
    $('#cplot').innerHTML = plot({ years: seat.years, hist: seat.hist, rank: r, ways, low: true, fix: CR[0] }, ...(innerWidth <= 900 ? [500, 430] : [760, 470])); cr.setAttribute('aria-valuetext', `Rank ${num(r)}, chance ${pc(c)}`);
  }
  cr.value = Math.round(1000 * Math.log(CR[1] / 45000) / Math.log(CR[1] / CR[0])); cr.addEventListener('input', chanceDemo); chanceDemo();

  /* ---------- Proof ---------- */
  const EDGE = [[0, 5], [5, 20], [20, 40], [40, 60], [60, 80], [80, 95], [95, 100]];
  $('#which').innerHTML = H.tests.map((t, i) => `<option value="${i}">${esc(t[0])}</option>`).join('');
  $('#bars').innerHTML = EDGE.map((e, i) => `<div class="bar"><span>We said ${H.bins[i]}</span><span class="t"><i style="left:${e[0]}%;width:${e[1] - e[0]}%"></i><b class="pin" style="left:0"></b></span><span></span></div>`).reverse().join('');
  function proof() {
    const t = H.tests[+$('#which').value]; $('#pwhat').textContent = `Each year from ${t[2]} was predicted using only the years before it. The pale block is what we said. The milestone is how often it happened. When it stands inside the block, we were right.`;
    $$('#bars .bar').forEach((b, k) => { const v = t[1][EDGE.length - 1 - k], none = v == null || v < 0; $('.pin', b).style.left = none ? 0 : v * 100 + '%'; $('.pin', b).style.visibility = none ? 'hidden' : ''; b.lastElementChild.innerHTML = none ? 'No cases' : `Happened <b>${Math.round(v * 100)}%</b>`; });
  }
  $('#which').addEventListener('change', proof);
  if (STILL || !('IntersectionObserver' in window)) proof(); else { $('#pwhat').textContent = ' '; const io = new IntersectionObserver(a => { if (a.some(x => x.isIntersecting)) { io.disconnect(); proof(); } }, { rootMargin: '0px 0px -12% 0px' }); io.observe($('#bars')); }

  /* ---------- Coverage ---------- */
  const YEARS = Array.from({ length: 11 }, (_, i) => H.now - 10 + i), TRUST = { tested: 'Tested', rough: 'Rough', none: 'Old cutoffs' }, order = { tested: 0, rough: 1, none: 2 };
  const cover = H.cover.map((c, i) => [...c, i]).sort((a, b) => order[a[1]] - order[b[1]] || b[2].length - a[2].length || a[3] - b[3]); let openAll = false;
  function drawCover() {
    $('#cover').innerHTML = `<div class="cv h"><span>Counselling</span><span class="yrs" style="width:${innerWidth <= 900 ? 151 : 173}px"><span>${YEARS[0]}</span><span>${H.now}</span></span><small></small></div>` + cover.slice(0, openAll ? 99 : 12).map(c => `<div class="cv"><span>${esc(c[0])}</span><span class="yrs" role="img" aria-label="Years: ${c[2].join(', ')}">${YEARS.map(y => `<i class="${c[2].includes(y) ? 'on' : ''}"></i>`).join('')}</span><small class="${c[1]}">${TRUST[c[1]]}</small></div>`).join('');
    $('#allcover').textContent = openAll ? 'Show fewer' : `Show all ${cover.length}`;
  }
  $('#allcover').onclick = () => { openAll = !openAll; drawCover(); }; drawCover();
  $('#records').textContent = (Math.floor(H.records / 1e4) / 10).toLocaleString('en-IN') + ' lakh'; $('#ncover').textContent = H.cover.length;
  $('#made').textContent = new Date(H.made + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  /* ---------- Who the student is. The same saved answers as tools.html. ---------- */
  const me = { cat: 'GEN', sex: '', home: '', lives: '', passed: String(H.now + 1), pct: '', ...store.get('me', {}) }; let set = store.get('set', {}), list = store.get('list2', []);
  const OURS = { branch: 5, jobs: 3, stand: 5, back: 3, cost: 1, home: 1 }, BEFORE = [[5, 4, 4, 3, 2], [5, 4, 5, 2, 1]], wish = { branches: [], budget: 0, far: '', floor: .4, others: false, degrees: false, known: false, ...store.get('wish', {}) }; { const o = wish.weights || {}; if (o.back == null && BEFORE.some(b => ['branch', 'jobs', 'stand', 'cost', 'home'].every((k, i) => o[k] === b[i]))) wish.weights = {}; } wish.weights = { ...OURS, ...wish.weights };      // someone who never touched the sliders gets the newer balance
  const save = () => { store.set('me', me); store.set('set', set); store.set('wish', wish); store.set('list2', list); $('#count').textContent = list.length || ''; }; $('#count').textContent = list.length || '';
  const NUMS = ['main', 'mainCat', 'adv', 'advCat', 'mainPwd', 'mainCatPwd', 'advPwd', 'advCatPwd', 'BITSAT', 'IAT', 'ICAR', 'KCET', 'WBJEE', 'MHTCET', 'TNEA', 'TNEAm', 'KEAM', 'APEAPCET', 'TGEAPCET', 'ACPC', 'CENTAC', 'UGEAC', 'UGEACc', 'BCECE', 'BCECEc', 'JKCET', 'CGDTE', 'JCECEB', 'HPTU', 'PUNJAB', 'ASSAM', 'pct', 'passed'];
  const student = () => { const p = { ...me, set, sex: me.sex || 'M', lives: me.lives || me.home }; NUMS.forEach(k => p[k] = read(me[k])); return p; };

  /* ---------- Five questions ---------- */
  const EX = [['main', 'JEE Main', 'Common rank (CRL), not the percentile'], ['adv', 'JEE Advanced', 'Common rank, for IITs'], ['BITSAT', 'BITSAT', 'Score out of 390, for BITS Pilani, Goa and Hyderabad'],
    ['KCET', 'KCET', 'Rank', 'Karnataka'], ['WBJEE', 'WBJEE', 'Rank', 'West Bengal'], ['MHTCET', 'MHT CET', 'Percentile', 'Maharashtra'], ['TNEA', 'TNEA', 'Tamil Nadu engineering rank', 'Tamil Nadu'], ['KEAM', 'KEAM', 'Rank', 'Kerala'], ['APEAPCET', 'AP EAPCET', 'Rank', 'Andhra Pradesh'], ['TGEAPCET', 'TG EAPCET', 'Rank', 'Telangana'], ['ACPC', 'ACPC merit list', 'Rank, from GUJCET and boards', 'Gujarat'], ['UGEAC', 'UGEAC', 'Rank, from JEE Main', 'Bihar'], ['BCECE', 'BCECE', 'Rank', 'Bihar'], ['JKCET', 'JKCET', 'Rank', 'Jammu and Kashmir'], ['JCECEB', 'JCECEB', 'Merit list number', 'Jharkhand'], ['CGDTE', 'CG PET', 'State rank', 'Chhattisgarh'], ['HPTU', 'HPCET', 'Marks out of 600', 'Himachal Pradesh'], ['PUNJAB', 'IKGPTU counselling', 'Merit list number', 'Punjab'], ['ASSAM', 'Assam CEE', 'Rank', 'Assam'], ['CENTAC', 'CENTAC', 'Mark out of 100', 'Puducherry'], ['IAT', 'IISER test (IAT)', 'Rank, for IISER Bhopal'], ['ICAR', 'CUET for ICAR', 'Marks out of 750']];
  const CATN = { GEN: 'General', GM: 'General Merit', OPEN: 'Open', OC: 'Open (OC)', UR: 'Unreserved', SM: 'State Merit', OM: 'Open Merit', EW: 'EWS', 1: 'Category 1', S1: 'SC, list A', S2: 'SC, list B', S3: 'SC, list C', S4: 'SC, list C second pool', EZ: 'Ezhava', MU: 'Muslim', BH: 'Other Backward Hindu', LA: 'Latin Catholic and Anglo-Indian', DV: 'Dheevara', VK: 'Viswakarma', KN: 'Kusavan', BX: 'Other Backward Christian', KU: 'Kudumbi', VJ: 'VJ/DT', NT1: 'NT-B', NT2: 'NT-C', NT3: 'NT-D', SCA: 'SC Arunthathiyar', BCM: 'BC Muslim', RBA: 'Resident of Backward Area', 'ALC/IB': 'Line of control or border area', ST1: 'ST-1', ST2: 'ST-2', DSC: 'Deprived SC', STP: 'ST (Plains)', STH: 'ST (Hills)', BT: 'Backward Tribes', KOCH: 'Koch-Rajbongshi', TAIAHOM: 'Tai-Ahom', CHUTIYA: 'Chutia', MATAK: 'Matak', MORAN: 'Moran', TGLC: 'Tea garden community', EXTGLC: 'Ex-tea garden community' };
  const mineState = s => !!s && (s === me.home || s === (me.lives || me.home)), COMMON = ['Computer Science', 'AI and Data Science', 'Electronics', 'Electrical', 'Mechanical and Production', 'Civil', 'Mathematics and Computing', 'Chemical and Energy'];
  let step = 0, moreExams = false, moreBranch = false;
  const opts = (a, now, first) => (first ? `<option value="">${first}</option>` : '') + a.map(x => { const [v, t] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${String(v) === String(now ?? '') ? ' selected' : ''}>${esc(t)}</option>`; }).join('');
  const radio = (n, v, t, s) => `<label class="opt"><input type="radio" name="${n}" value="${v}"${me[n] === v ? ' checked' : ''}><span>${t}${s ? `<small>${s}</small>` : ''}</span></label>`;
  function examRow([id, n, hint, st]) {
    const kids = []; if (me.cat !== 'GEN' && ['main', 'adv'].includes(id)) kids.push([id + 'Cat', `${n} category rank`, `Your ${me.cat} rank on the same scorecard`]); if (me.cat !== 'GEN' && ['UGEAC', 'BCECE'].includes(id)) kids.push([id + 'c', `${n} category rank`, 'Your rank inside the category']);
    const box = (k, l, s, c = '') => `<div class="exam${c}"><label for="x-${k}">${l}<small>${s}</small></label><input id="x-${k}" data-k="${k}" inputmode="decimal" value="${me[k] ? (k === 'MHTCET' || k === 'CENTAC' ? esc(me[k]) : num(read(me[k]))) : ''}"></div>`;
    const m = META[id], sel = m && mineState(m.state) && read(me[id]) ? (m.cats.length > 1 ? `<div class="exam sub"><label for="c-${id}">Your category on ${esc(m.state)}'s own list<small>It can differ from the central list</small></label><select id="c-${id}" data-set="${id}" data-f="cat">${opts(m.cats.map(c => [c, CATN[c] || c]), set[id]?.cat || m.open)}</select></div>` : '') + (m.areas ? `<div class="exam sub"><label for="a-${id}">Home university area<small>Most seats are kept for it</small></label><select id="a-${id}" data-set="${id}" data-f="area">${opts(m.areas, set[id]?.area, 'Choose')}</select></div>` : '') : '';
    return box(id, n, (st && !mineState(st) ? st + '. ' : '') + hint) + (read(me[id]) ? kids.map(k => box(...k, ' sub')).join('') : '') + sel;
  }
  const STEPS = [
    { h: 'Where did you study in Class 12?', p: 'If you are still in Class 12, choose the state your school is in. Many seats are kept for students from the same state.',
      f: () => `<label class="field">State of your school<select id="home">${opts(H.states, me.home, 'Choose a state')}</select></label><label class="tick"><input type="checkbox" id="other"${me.lives && me.lives !== me.home ? ' checked' : ''}> My family lives in a different state</label><label class="field" id="lw"${me.lives && me.lives !== me.home ? '' : ' hidden'}>State your family lives in<select id="lives">${opts(H.states, me.lives, 'Choose a state')}</select></label>`,
      ok: () => me.home ? '' : 'Choose the state first.' },
    { h: 'Which category are you applying in?', p: 'Use the central list, the one on your JEE form. State lists come later if you need them.',
      f: () => `<div class="opts" role="radiogroup" aria-label="Category">${radio('cat', 'GEN', 'General', 'No reservation certificate')}${radio('cat', 'EWS', 'EWS', 'Economically weaker section, with a certificate')}${radio('cat', 'OBC-NCL', 'OBC-NCL', 'Other backward class, non-creamy layer')}${radio('cat', 'SC', 'SC')}${radio('cat', 'ST', 'ST')}</div><fieldset class="set"><legend>The student is</legend><div class="opts two">${radio('sex', 'F', 'Female')}${radio('sex', 'M', 'Male')}${radio('sex', 'O', 'Other')}</div></fieldset><p class="hint">Women get extra seats in many colleges. With a disability certificate of 40% or more, use <a href="tools.html">All tools</a>, which asks for that rank too.</p>`,
      ok: () => me.sex ? '' : 'Choose female, male or other. It changes which seats are open.' },
    { h: 'Which exams, and what did you get?', p: 'Fill in the ones you have. Leave the rest empty. An expected rank works too.',
      f: () => { const a = EX.filter(e => ['main', 'adv', 'BITSAT'].includes(e[0]) || mineState(e[3]) || read(me[e[0]])), b = EX.filter(e => !a.includes(e)); return `<div class="exams">${[...a.filter(e => mineState(e[3])), ...a.filter(e => !mineState(e[3]))].map(examRow).join('')}${moreExams ? b.map(examRow).join('') : ''}</div>${moreExams ? '<p class="hint">VITEEE, SRMJEEE, MET and other university exams publish no cutoffs, so there is nothing to predict from. Their dates and rules are in <a href="tools.html">All tools</a>.</p>' : '<button type="button" class="plain" id="more">I took a different exam</button>'}`; },
      ok: () => { if (!EX.some(e => read(me[e[0]]))) return 'Fill in at least one exam.'; for (const e of EX) { const m = META[e[0]]; if (m?.max && read(me[e[0]]) > m.max) return `${e[1]} goes up to ${m.max}. Check the number.`; } for (const k of ['main', 'adv']) if (me.cat !== 'GEN' && read(me[k]) && read(me[k + 'Cat']) > read(me[k])) return 'Your category rank is larger than your common rank. Check that they are in the right boxes.'; return ''; } },
    { h: 'Which branches do you want?', p: 'Tap them in order. The first one you tap counts most.',
      f: () => { const a = [...COMMON, ...wish.branches.filter(b => !COMMON.includes(b))], b = H.branches.filter(x => !a.includes(x)), chip = g => { const n = wish.branches.indexOf(g); return `<button type="button" class="chip" data-b="${esc(g)}" aria-pressed="${n >= 0}">${n >= 0 ? n + 1 + '. ' : ''}${esc(g)}</button>`; }; return `<div class="chips">${(moreBranch ? a.concat(b) : a).map(chip).join('')}</div><div class="chips"><button type="button" class="chip" data-b="" aria-pressed="${!wish.branches.length}">Not sure, show every branch</button>${moreBranch ? '' : '<button type="button" class="link" id="mb">More branches</button>'}</div>`; }, ok: () => '' },
    { h: 'How much can you pay a year?', p: 'This is the college fee only. Hostel and food cost extra.',
      f: () => `<div class="opts" role="radiogroup" aria-label="Yearly fee">${[[0, 'No limit'], [100000, 'Up to ₹1 lakh'], [150000, 'Up to ₹1.5 lakh'], [250000, 'Up to ₹2.5 lakh'], [400000, 'Up to ₹4 lakh']].map(([v, t]) => `<label class="opt"><input type="radio" name="budget" value="${v}"${+wish.budget === v ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`, ok: () => '' }];
  $('#trip').innerHTML = `<path class="r1" d="M8 52H592"/><path class="r2" d="M8 52H592"/><path class="r3" d="M8 52H592"/>${STEPS.map((_, i) => `<g class="ms" transform="translate(${70 + i * 125} 43)"><path d="M-11 0V-14a11 9 0 0 1 22 0V0z"/><text y="-4">${i + 1}</text></g>`).join('')}<g class="kid" style="transform:translate(20px,55px) scale(.62)">${SIDE}</g>`;
  function trip(x) { const k = $('#trip .kid'); k.style.transform = `translate(${x}px,55px) scale(.62)`; k.classList.add('go'); clearTimeout(trip.t); trip.t = setTimeout(() => k.classList.remove('go'), 700); $('#trip').setAttribute('aria-label', `Question ${step + 1} of ${STEPS.length}`); $$('#trip .ms').forEach((m, i) => m.classList.toggle('on', i <= step)); }
  function drawStep(dir = 0) {
    const s = STEPS[step], e = $('#step'), hold = !dir && document.activeElement?.id; e.innerHTML = `<h1 tabindex="-1">${s.h}</h1><p class="hint">${s.p}</p>${s.f()}`; $('#oops').textContent = ''; $('#next').textContent = step === STEPS.length - 1 ? 'Show my colleges' : 'Next'; trip(30 + step * 125);
    if (dir) { if (!STILL) e.animate([{ transform: `translateX(${dir * 70}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' }); scrollTo(0, 0); $('h1', e).focus({ preventScroll: true }); } else if (hold) document.getElementById(hold)?.focus();
  }
  $('#step').addEventListener('change', e => {
    const t = e.target; $('#oops').textContent = '';
    if (t.id === 'home') { if (!$('#other').checked) me.lives = ''; me.home = t.value; } else if (t.id === 'other') { $('#lw').hidden = !t.checked; if (!t.checked) me.lives = ''; } else if (t.id === 'lives') me.lives = t.value;
    else if (t.name === 'budget') wish.budget = +t.value; else if (t.type === 'radio') me[t.name] = t.value;
    else if (t.dataset.k) { me[t.dataset.k] = read(t.value) ? String(read(t.value)) : ''; save(); const to = document.activeElement?.id; setTimeout(() => { if (step !== 2 || $('#v-find').hidden) return; const id = document.activeElement?.id || to; drawStep(); document.getElementById(id)?.focus({ preventScroll: true }); }, 0); }
    else if (t.dataset.set) { (set[t.dataset.set] ||= {})[t.dataset.f] = t.value; }
    save();
  });
  $('#step').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; if (b.id === 'more') { moreExams = true; drawStep(); } if (b.id === 'mb') { moreBranch = true; drawStep(); }
    if (b.dataset.b != null) { const g = b.dataset.b, n = wish.branches.indexOf(g); if (!g) wish.branches = []; else n >= 0 ? wish.branches.splice(n, 1) : wish.branches.push(g); save(); const i = $$('.chip').indexOf(b); drawStep(); $$('.chip')[i]?.focus(); }
  });
  $('#q').addEventListener('submit', e => { e.preventDefault(); $$('#step [data-k]').forEach(t => me[t.dataset.k] = read(t.value) ? String(read(t.value)) : ''); save(); const w = STEPS[step].ok(); if (w) { $('#oops').textContent = w; return; } if (step < STEPS.length - 1) { step++; drawStep(1); } else { finderCount('Finished the five questions'); trip(660); const to = store.get('next', '') || '#results'; store.set('next', ''); setTimeout(() => location.hash = to, STILL ? 0 : 420); } });
  $('#back').onclick = () => { if (step) { step--; drawStep(-1); } else location.hash = '#home'; };

  /* ---------- Loading: the big files come in after the page is on screen ---------- */
  const got = {}, script = src => got[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete got[src]; no(src); }; document.head.append(s); });
  const core = () => Promise.all(['data.js', 'directory.js', 'money.js', 'rank.js', 'places.js', 'engine.js', 'choose.js'].map(script));
  const mark = (id, p) => { const s = META[id].score; return s === 'JEEMAIN' ? p.main : s === 'TNEA' ? p.TNEA || window.Engine.marksToRank(p.TNEAm, window.FINDER_DIR.marks) : p[s]; };
  function active(p) { const a = []; if (p.main || p.mainCat) a.push('NIT'); if (p.adv || p.advCat) a.push('IIT'); if (p.main) a.push('CSAB'); return a.concat(H.meta.filter(m => mark(m.id, p) > 0).map(m => m.id)); }
  const more = () => window.FINDER_MORE || {}, ready = async p => { await core(); await Promise.all(active(p).filter(id => META[id] && !more()[id]).map(id => script('data/' + id + '.js'))); };
  const memo = {}; function seats(id, p) { const k = JSON.stringify(p); if (memo[id]?.k !== k) memo[id] = { k, v: JOSAA[id] ? Engine.find(FINDER_DATA, p, id) : Engine.findState(more()[id], p, mark(id, p)) }; return memo[id].v; }
  const context = (p, all) => context.last = Chooser.calibrate({ E: Engine, C: FINDER_MONEY, R: FINDER_RANK, P: FINDER_PLACES, D: FINDER_DATA, M: more(), p, w: wish }, all);
  const yearsOf = id => id === 'CSAB' ? FINDER_DATA.csabYears : JOSAA[id] ? FINDER_DATA.years : more()[id].years;

  /* ---------- Results ---------- */
  const PRE = { ours: ['Our pick', OURS], jobs: ['Best jobs', { branch: 3, jobs: 5, stand: 4, back: 2, cost: 0, home: 0 }], cost: ['Lowest cost', { branch: 3, jobs: 2, stand: 3, back: 2, cost: 5, home: 1 }], near: ['Near home', { branch: 3, jobs: 2, stand: 3, back: 1, cost: 1, home: 5 }], back: ['Best ROI', OURS] };
  const KNOB = { branch: ['Branch', 'High, because you will study it for four years'], jobs: ['Package', 'Medium, because colleges report it themselves'], stand: ['College standing', 'As high as branch. It is how hard students compete for that very seat'], back: ['ROI', 'Medium. Five years of package, less the whole fee'], cost: ['Low fee', 'Low, because the fee is already in the ROI. Raise it if a loan would be hard'], home: ['Close to home', 'Lowest, because it matters to some families and not to others'] }, MUCH = ["Doesn't matter", 'A little', 'Some', 'Quite a bit', 'A lot', 'The most'];
  const same = (a, b) => Object.keys(OURS).every(k => a[k] === b[k]); let own = wish.by !== 'return' && !Object.values(PRE).some(p => same(p[1], wish.weights)), open = new Set(), what = 0, first = '', kind = 'ALL', find = '', top = 0; const FIRST = { reach: 3, likely: 4, safe: 4 }; let shown = { ...FIRST };
  const clean = n => (n === n.toUpperCase() ? n.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase()).replace(/\bOf\b/g, 'of') : n).replace(/\s*\(I{2}IT\)\s*/, ' ').replace(/(\w)\(/g, '$1 (').replace(/\s+,/g, ',').trim(), short = n => { const f = clean(n), a = f.split(','); return f.length > 62 && a.length > 2 ? `${a[0]}, ${a.at(-1).replace(/^.*- /, '').trim()}` : f; }, rs = v => '₹' + num(Math.round(v)), lakh = v => v >= 1e5 ? '₹' + num(Math.round(v / 1e4) / 10) + ' lakh' : rs(v);
  const feeOf = (x, p) => { const f = Engine.fee(FINDER_MONEY, x.o, p), u = Engine.usual(FINDER_MONEY, x.o, p); return f ? f.hi === 0 ? ['No tuition fee', ''] : [lakh(f.lo), f.first ? 'in the first year' : 'a year'] : u ? ['About ' + lakh(u.v), 'a year, UPTAC average'] : ['Fee not known', 'ask the college']; };
  /* What it costs and what comes back. A figure we worked out ourselves is always a range and always says so. */
  const L1 = v => num(Math.round(v / 1e4) / 10), worth = o => Chooser.value(context.last, o), packOf = v => v.pay == null ? ['Package not known', 'ask the college'] : v.kind === 'est' ? [`₹${Math.round(v.lo / 1e5)} to ${Math.round(v.hi / 1e5)} lakh`, 'our estimate'] : ['₹' + L1(v.pay) + ' lakh', v.kind === 'avg' ? 'average package' : v.jump ? 'lowest of 3 years' : 'middle package'];
  const roiOf = v => v.gain == null ? ['ROI not known', v.fee == null ? 'no fee on file' : ''] : [`₹${v.kind === 'est' || v.feeEst ? Math.round(v.gain / 1e5) : L1(v.gain)} lakh`, `ROI in 5 years${v.kind === 'est' || v.feeEst ? ', about' : ''}`];
  const span = m => m < 1 ? 'less than a month' : m < 24 ? `${Math.round(m)} months` : `${num(Math.round(m / 12 * 2) / 2)} years`, about = v => v.kind === 'est' || v.feeEst ? 'about ' : '';
  function moneyHTML(o) {
    const v = worth(o), rows = [[`Fee for all ${v.years} years`, v.fee == null ? 'Not on file. Ask the college' : `${v.feeEst ? 'About ' : ''}₹${L1(v.fee)} lakh${v.feeEst ? ', from the usual fee here' : ''}`], ['Package', v.pay == null ? 'Nothing to go on' : v.kind === 'est' ? `₹${L1(v.lo)} to ${L1(v.hi)} lakh a year, our estimate` : `₹${L1(v.pay)} lakh a year (${esc(v.batch)}${v.kind === 'avg' ? ', an average' : ' batch, the middle graduate'})`]];
    if (v.gain != null) rows.push(['Fee earned back in', `${about(v)}${span(v.months)} of pay`], ['ROI: left after 5 years of work', `${about(v)}₹${L1(v.gain)} lakh more than the fee`]);
    return `<div class="back"><h3>What it costs, and what comes back</h3><table class="cmp"><tbody>${rows.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table><p class="small">Before tax, living costs and hostel, with no raises, for graduates who got a job. The package covers all branches together, so your branch can pay more or less.${v.jump ? ` This college filed ₹${L1(v.jump)} lakh for its newest batch, a sudden jump, so the lowest of its last three years is used here.` : ''}</p></div>`;
  }
  const figs = (o, p) => { const f = feeOf({ o }, p), v = worth(o), g = packOf(v), q = roiOf(v); return `Fee ${f[0]}${f[1] ? ' ' + f[1] : ''}. Package ${g[0].replace('Package not known', 'not known')}${v.kind === 'est' ? ' (our estimate)' : ''}. ROI ${q[0].replace('ROI not known', 'not known')}${v.gain == null ? '' : ' in 5 years'}.`; };
  const via = x => { const t = x.o.other; return `through ${nameOf(x.o.tab)}${x.csab || t?.tab === 'CSAB' ? ', and again in CSAB' : t ? `, after JoSAA${t.chance != null ? ` (${pc(t.chance)} there)` : ''}` : ''}`; }, badge = o => { const c = o.chance, k = c != null && c < .12 ? 'unknown' : Engine.band(c); return `<span class="ch ${k}">${wordOf(c)}<small>${c != null ? pc(c) + ' chance' : o.best.in ? `Was open in ${o.best.closeYear}` : `Closed in ${o.best.closeYear}`}</small></span>`; };
  const stoneNo = n => `<svg class="ms1" viewBox="0 0 44 50" aria-hidden="true"><path d="M3 48V21a19 17 0 0 1 38 0v27z"/><path class="cap" d="M3 23v-2a19 17 0 0 1 38 0v2z"/><text x="22" y="42"${n > 999 ? ' style="font-size:14px"' : ''}>${n > 999 ? num(n) : n}</text></svg>`, saved = id => list.some(x => x.id === id);
  const keyOf = x => Chooser.family(x.o.tab) + '|' + x.o.inst;
  function why(k, x, p) {
    const a = x.parts[k];
    if (k === 'branch') return wish.branches.length ? a.n < 0 ? 'Not one you chose' : `Your choice number ${a.n + 1}` : 'How sought-after this branch is, because you picked none';
    if (k === 'jobs') { const y = Engine.pay(FINDER_MONEY, x.o), b = y?.b.at(-1), v = Engine.avg(FINDER_MONEY, x.o), w = v?.b.at(-1); return b ? `Middle pay ${lakh(b[1])}, ${Math.round(b[2] / b[3] * 100)}% placed (${b[0]} batch, all branches). The college filed this itself.` : w ? `Average pay ${lakh(w[2])} (${w[0]}), as the college told the state board` : 'No pay on file. Estimated from how hard the college is to get into'; }
    if (k === 'stand') return a.none ? 'Nothing to go on, so it scores low' : a.own <= -2 ? 'How hard students compete to get in. This branch is easier than the rest of the college, so it scores lower' : 'How hard students compete to get in';
    if (k === 'back') { const v = a.v; return v.gain == null ? v.pay == null ? 'No package to go on, so it scores low' : 'No fee on file, so a usual fee of ₹1.5 lakh a year stands in' : `${v.kind === 'est' || v.feeEst ? 'About ' : ''}₹${L1(v.gain)} lakh left after 5 years of work, once the whole fee is paid`; }
    if (k === 'cost') { const f = Engine.fee(FINDER_MONEY, x.o, p); return f ? `${f.hi === 0 ? 'No tuition fee' : f.lo === f.hi ? rs(f.lo) : rs(f.lo) + ' to ' + rs(f.hi)}${f.first ? ' in the first year' : ' a year'} (${esc(f.session)}). Hostel is extra. <a href="${esc(f.src)}" target="_blank" rel="noopener">Source</a>` : a.none ? 'No fee on file, so it gets a middle score' : `No fee on file for this college. Uses the usual ${rs(a.bill.year)} a year`; }
    if (!a) return 'Choose your state to use this'; const d = a.d, km = d.km < 100 ? Math.max(10, Math.round(d.km / 10) * 10) : Math.round(d.km / 50) * 50; return `${d.place ? `In ${esc(d.place)}, ${esc(d.state)}. ` : ''}About ${num(km)} km${d.exact ? ' from home' : ', measured from the middle of your state'}`;
  }
  function details(x, p) {
    const o = x.o, b = o.best, low = JOSAA[o.tab] || META[o.tab].kind === 'rank', all = Chooser.PARTS.reduce((s, k) => s + (x.parts[k] ? wish.weights[k] : 0), 0), m = META[o.tab], unit = low ? 'rank' : m.kind, inside = (JOSAA[o.tab] && o.tab !== 'CSAB' && b.cat !== 'OPEN') || (!!p[m?.score + 'c'] && b.rank === p[m.score + 'c']), you = `${inside ? 'Your category rank is' : low ? 'Your rank is' : 'You have'} ${num(b.rank)}`;
    return `<div class="dt"><div>${short(o.inst) !== clean(o.inst) ? `<p style="margin:0 0 14px">${esc(clean(o.inst))}</p>` : ''}<h3>The last ${unit} it took, year by year</h3><div class="plot">${plot({ years: yearsOf(o.tab), hist: b.hist, rank: b.rank, lo: b.lo, hi: b.hi, low }, ...(innerWidth <= 900 ? [480, 340] : [620, 340]))}</div>
      <p>${b.lo != null ? `In ${H.now + 1} it will probably close between ${num(b.lo)} and ${num(b.hi)}. ${you}.` : `Too few years to predict ${H.now + 1}. It closed at ${num(b.close)} in ${b.closeYear}. ${you}.`}${m?.odds === 'rough' && b.lo != null ? ' This is a rough estimate, because this counselling could not be tested well.' : ''}</p>
      ${moneyHTML(o)}
      ${x.also.length ? `<h3 style="margin-top:22px">Other branches you could get here</h3>${x.also.slice(0, 6).map(y => `<p>${esc(y.o.prog)}: ${wordOf(y.o.chance)}${y.o.chance != null ? ', ' + pc(y.chance) : ''}</p>`).join('')}` : ''}</div>
      <div><h3>${wish.by === 'return' ? 'How it scores' : `Match: ${Chooser.match(x.total, top)}, where your best option is 100`}</h3>${Chooser.PARTS.map(k => { const a = x.parts[k], w = wish.weights[k]; return `<div class="sc${a?.est ? ' est' : ''}${a && w ? '' : ' off'}"><span>${KNOB[k][0]}</span><span class="m"><i style="width:${a ? clamp(Math.round(a.s), 2, 100) : 0}%"></i></span><span>${a ? clamp(Math.round(a.s), 0, 100) : ''}</span><small>${w && a ? `Counts for ${Math.round(w / all * 100)}%. ` : 'Not counted. '}${why(k, x, p)}</small></div>`; }).join('')}<p class="small">Pay and standing are measured against the best college you have some chance at. A striped bar is an estimate.</p></div></div>`;
  }
  /* Move each row from where it was to where it is now. */
  function glide(box, draw) {
    const was = new Map($$('[data-key]', box).map(e => [e.dataset.key, e.getBoundingClientRect().top])); draw(); if (STILL || !was.size) return;
    $$('[data-key]', box).forEach(e => { const a = was.get(e.dataset.key), b = e.getBoundingClientRect().top; if (a == null) e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 }); else if (Math.abs(a - b) > 1) { e.style.position = 'relative'; e.style.zIndex = a > b ? 2 : 1; e.animate([{ transform: `translateY(${a - b}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,.9,.3,1)' }).onfinish = () => { e.style.zIndex = e.style.position = ''; }; } });
  }
  function whatIf(p) {
    const k = p.main ? 'main' : p.adv ? 'adv' : EX.find(e => META[e[0]]?.kind === 'rank' && p[e[0]])?.[0]; if (!k) return null;
    const base = read(me[k]); return { k, base, name: EX.find(e => e[0] === k)[1] };
  }
  const WI = [-1000, 1000], shift = (base, w) => { if (!w) return base; const r = base * Math.exp(-w / 1000 * Math.log(3)), s = r > 20000 ? 500 : r > 5000 ? 100 : r > 1000 ? 25 : 1; return Math.max(1, Math.round(r / s) * s); };
  function now() { const p = student(), w = whatIf(p); if (w && what) { const r = shift(w.base, what), k = r / w.base; p[w.k] = r; for (const c of [w.k + 'Cat', w.k + 'c']) if (p[c]) p[c] = Math.max(1, Math.round(p[c] * k)); } return p; }
  /* Which family a college belongs to, for the buttons above the results. */
  const KINDS = { ALL: 'Everything', IIT: 'IITs', NIT: 'NITs', IIIT: 'IIITs', BITS: 'BITS Pilani', MORE: 'State and other' }, kindOf = o => o.tab === 'BITSAT' ? 'BITS' : ['IIT', 'NIT', 'IIIT'].includes(o.kind) ? o.kind : 'MORE';
  /* These admit on one exam only. Without that result they can't be shown, and the page has to say so. */
  const LOCK = { IIT: { k: 'adv', ask: 'JEE Advanced rank', t: `All ${H.iits} IITs and IISc Bangalore admit on your JEE Advanced rank, not on JEE Main.` }, BITS: { k: 'BITSAT', ask: 'BITSAT score, out of 390', t: `The Pilani, Goa and Hyderabad campuses admit on your BITSAT score, not on JEE Main. In ${H.now} their Computer Science seats closed at ${H.bitsCS.slice(0, 2).join(', ')} and ${H.bitsCS[2]}.` }, NIT: { k: 'main', ask: 'JEE Main rank', t: 'NITs admit on your JEE Main rank, through JoSAA and CSAB.' }, IIIT: { k: 'main', ask: 'JEE Main rank', t: 'IIITs admit on your JEE Main rank, through JoSAA and CSAB.' } };
  const miss = o => { const b = o.best, c = b.centre || b.close; return JOSAA[o.tab] || META[o.tab].kind === 'rank' ? b.rank / c : 1 + (c - b.rank) / 100; };      // how far short a result falls, on any scale
  const locked = (k, p) => LOCK[k] && !p[LOCK[k].k] && !p[LOCK[k].k + 'Cat'];
  function work() { const p = now(), all = active(p).flatMap(id => seats(id, p)), ctx = context(p, all), use = kind === 'ALL' ? all : all.filter(o => kindOf(o) === kind); return { p, all, ctx, use, t: Chooser.tiers(ctx, use, kind !== 'ALL') }; }
  function rowHTML(x, n, p, t) {
    const k = t + '|' + keyOf(x), on = open.has(k), f = feeOf(x, p), z = worth(x.o), g = packOf(z), q = roiOf(z); return `<li class="it" data-key="${esc(k)}"><div class="rw" data-open="${esc(k)}">${stoneNo(n)}<div><button type="button" class="nm" aria-expanded="${on}">${esc(short(x.o.inst))}</button><p>${esc(x.o.prog)}, ${esc(via(x))}</p>${x.o.note ? `<p class="left">${esc(x.o.note)}</p>` : ''}</div><div class="fee">${f[0]}<small>${f[1]}</small></div><div class="fee pack">${g[0]}<small>${g[1]}</small></div><div class="fee roi">${q[0]}<small>${q[1]}</small></div>${badge(x.o)}<button type="button" class="plain save" data-save="${esc(x.o.id)}" data-tab="${x.o.tab}" aria-pressed="${saved(x.o.id)}" aria-label="Save ${esc(clean(x.o.inst))}, ${esc(x.o.prog)}">${saved(x.o.id) ? 'Saved' : 'Save'}</button></div>${on ? details(x, p) : ''}</li>`;
  }
  const TIER = { reach: ['Worth a try', '12 to 40% chance. Put these at the top of your choice list. A hard choice above never hurts the ones below it.'], likely: ['Good chance', '40 to 85% chance. Fill the middle of your list with these.'], safe: ['Safe', '85% chance or more. Keep a few of these at the bottom of your list.'] };
  let onscreen = {};      // the rows on screen, by key, so that a tap can open one
  const block = (t, list, n, h, sub, p, more) => { list.slice(0, n).forEach(x => onscreen[t + '|' + keyOf(x)] = x); return list.length ? `<section class="tier"><h2>${h}</h2><p>${sub}</p><ol class="rows">${list.slice(0, n).map((x, i) => rowHTML(x, i + 1, p, t)).join('')}</ol>${more && list.length > n ? `<button type="button" class="plain more" data-more="${t}">Show more of these ${num(list.length)}</button>` : ''}</section>` : ''; };
  const askfor = k => { const l = LOCK[k]; return `<form class="askfor" data-k="${l.k}"><p>${l.t}</p><div class="line"><label for="un">${l.ask}</label><input id="un" inputmode="numeric" autocomplete="off"><button class="sign">Show them</button></div></form>`; };
  /* NIT, IIIT, IIT, HBTU, DTU: people search by short names, so every college also answers to its initials. */
  const nick = n => { const a = clean(n), b = a.replace(/Indian Institute of Information Technology/gi, 'IIIT').replace(/National Institute of Technology/gi, 'NIT').replace(/Indian Institute of Technology/gi, 'IIT').replace(/Birla Institute of Technology and Science/gi, 'BITS'), ini = a.split(/[,(]/)[0].split(/[\s.&-]+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join(''); return ` ${a} ${b} ${ini}${/^Harcourt/.test(a) ? ' HBTI' : ''} `.toLowerCase().replace(/[^a-z0-9]+/g, ' '); };
  const hits = (n, q) => { const t = nick(n); return q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').every(w => t.includes(' ' + w)); };
  const flat = n => n.toLowerCase().replace(/[^a-z0-9]/g, '');
  function searchHTML({ p, all, ctx }) {
    const loose = { ...ctx, w: { ...wish, others: true, degrees: true, budget: 0, far: '', known: false } }, mine = all.filter(o => hits(o.inst, find)), a = Chooser.rank(loose, mine, -1).list, need = Object.keys(LOCK).filter(k => locked(k, p) && (k === 'BITS' ? /bits|pilani|goa|hyder/i : /^iit\b|indian institute of tech/i).test(find) && (k === 'BITS' || k === 'IIT'));
    const seen = new Set(a.map(x => nick(x.o.inst).trim().split(' ').slice(0, 5).join(' '))), other = FINDER_DIR.colleges.filter(c => hits(c[0], find) && !seen.has(nick(c[0]).trim().split(' ').slice(0, 5).join(' ')) && !(need.length && /^(JoSAA|BITSAT)/.test(c[3]))).sort((x, y) => flat(y[0]).startsWith(flat(find)) - flat(x[0]).startsWith(flat(find))).slice(0, a.length ? 4 : 8);
    return need.map(askfor).join('') + block('find', a, 12, `${num(a.length)} ${a.length === 1 ? 'college matches' : 'colleges match'} "${esc(find)}"`, 'Every branch and any chance, even the ones left out of your list. Open a college to see its cutoffs.', p) + (other.length ? `<section class="tier"><h2>${a.length ? 'Also called that' : `Not open to the results you gave`}</h2><p>These admit another way. Add that result in the questions to see your chance.</p><ul class="else">${other.map(c => `<li><b>${esc(clean(c[0]))}</b><span>${esc([c[2] !== c[1] && c[2], c[1]].filter(Boolean).join(', '))}</span><span>Main way in: ${esc(c[3].replace(' (to confirm)', ''))}</span></li>`).join('')}</ul></section>` : '') || (need.length ? '' : `<p class="none">No college here matches "${esc(find)}". Try one word of its name.</p>`);
  }
  function listsHTML(w) {
    const { p, all, ctx, use, t } = w; onscreen = {}; if (find) return searchHTML(w); if (kind !== 'ALL' && locked(kind, p)) return askfor(kind);
    const out = Object.keys(TIER).map(k => block(k, t[k], shown[k], TIER[k][0], TIER[k][1], p, true)).join('');
    /* Someone who asks for the BITS campuses or the NITs wants to see all of them, the hopeless ones too. */
    if (out && kind !== 'ALL' && kind !== 'MORE') { const have = new Set(Object.keys(TIER).flatMap(k => t[k].map(keyOf))), rest = Chooser.rank({ ...ctx, w: { ...wish, budget: 0, known: false } }, use, -1).list.filter(x => !have.has(keyOf(x)) && x.chance < .12).sort((a, b) => b.chance - a.chance || miss(a.o) - miss(b.o)); return out + block('rest', rest, shown.rest || 8, 'Out of reach this time', 'Under 12% chance in the branches you chose, closest first.', p, true); }
    if (out) return out;
    /* Nothing passed. Say which wish got in the way, and show what is there without it. */
    const all4 = k => ({ ...ctx, w: { ...wish, ...k } }), some = c => Object.values(Chooser.tiers(c, use, true)).slice(0, 3).flat().sort((a, b) => b.total - a.total), noMoney = some(all4({ budget: 0, known: false })); if (noMoney.length) return block('fee', noMoney, 8, `Above your limit of ₹${num(wish.budget)} a year`, 'These are within your reach, but every one of them costs more than you said you can pay.', p);
    const any = some(all4({ budget: 0, known: false, others: true })); if (any.length) return block('any', any, 8, 'Not in the branches you chose', 'Your rank reaches these, but in other branches.', p);
    const near = Chooser.rank(all4({ budget: 0, known: false, others: true }), use, -1).list.sort((a, b) => b.chance - a.chance || miss(a.o) - miss(b.o)); return near.length ? block('near', near, 6, 'Out of reach at this rank', 'None of these gives you even a 12% chance. They came closest.', p) : `<p class="none">${all.length ? 'No college of this kind is open to your answers.' : 'No seat is open to these details. Check your state, category and ranks.'}</p>`;
  }
  function notesHTML({ p, t }) {
    const n = []; if (p.main && p.cat !== 'GEN' && !p.mainCat) n.push(`Add your JEE Main category rank to see ${esc(p.cat)} seats in JoSAA. <a href="#find">Go to the questions</a>`); if (p.adv && p.cat !== 'GEN' && !p.advCat) n.push(`Add your JEE Advanced category rank to see ${esc(p.cat)} seats at IITs. <a href="#find">Go to the questions</a>`);
    if (p.main || p.adv) n.push(`JoSAA and CSAB also need ${p.cat === 'SC' || p.cat === 'ST' ? 65 : 75}% in Class 12, or a place in your board's top 20 percentile.`);
    if (p.MHTCET && Engine.isHome(more().MHTCET, p) && !set.MHTCET?.area) n.push('Choose your home university area for MHT CET. Most Maharashtra seats are hidden until you do. <a href="#find">Go to the questions</a>');
    if (t.out.budget) n.push(`${num(t.out.budget)} seats are over your yearly limit and left out.`); return n.map(t => `<p>${t}</p>`).join('');
  }
  function refresh(note) {
    const w = work(), { p, t } = w, every = [...t.reach, ...t.likely, ...t.safe], lead = every.length ? every.reduce((a, b) => b.total > a.total ? b : a) : null, k = lead && keyOf(lead); top = lead ? lead.total : 0;
    const exams = EX.filter(e => read(me[e[0]])).map(e => `${e[1]} ${num(what && whatIf(student())?.k === e[0] ? p[e[0]] : read(me[e[0]]))}`).join(', ');
    $('#rs').innerHTML = `For <b>${esc(exams)}</b>, ${esc({ GEN: 'General' }[p.cat] || p.cat)}, ${{ M: 'male', F: 'female', O: 'other' }[me.sex] || 'gender not given'}, ${esc(me.home)}. ${every.length && !find ? `${num(new Set(every.map(keyOf)).size)} ${kind === 'ALL' ? 'colleges fit' : 'of these fit'}. ` : ''}<a href="#find">Change my answers</a>`;
    $('#kinds').innerHTML = Object.entries(KINDS).map(([c, n]) => { const l = locked(c, p); return `<button type="button" data-kind="${c}" aria-pressed="${!find && c === kind}"${l ? ' class="shut"' : ''}>${n}${l ? `<small>needs ${LOCK[c].k === 'BITSAT' ? 'BITSAT' : LOCK[c].k === 'adv' ? 'JEE Advanced' : 'JEE Main'}</small>` : ''}</button>`; }).join('');
    glide($('#lists'), () => { $('#lists').innerHTML = listsHTML(w); }); $('#nts').innerHTML = notesHTML(w); $('#mv').textContent = note && k && first && k !== first ? `${short(lead.o.inst)} is now your best match.` : note && k ? 'Your best match stays the same.' : ''; first = k || '';
    $$('.pre button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pre === 'own' ? own : !own && (wish.by === 'return' ? b.dataset.pre === 'back' : b.dataset.pre !== 'back' && same(PRE[b.dataset.pre][1], wish.weights)))); $('#byline').textContent = wish.by === 'return' ? 'Ranked by ROI alone: five years of package, less the whole fee. Colleges whose fee or package is not known come last.' : ''; $('#knobs').hidden = !own; $$('#knobs input').forEach(i => { i.value = wish.weights[i.dataset.w]; i.closest('.knob').querySelector('output').textContent = MUCH[i.value]; });
  }
  async function drawResults() {
    const p = student(), box = $('#res'); if (!me.home || !EX.some(e => p[e[0]])) { box.innerHTML = '<div class="load"><h1>First, five short questions</h1><p style="margin:16px 0 24px">Your state, category, exam results, branch and budget. Then the list appears here.</p><a class="sign" href="#find" style="display:inline-block;text-decoration:none">Start</a></div>'; return; }
    box.innerHTML = '<div class="load"><h1>Opening the cutoffs…</h1></div>';
    try { await ready(p); } catch (f) { box.innerHTML = `<div class="load"><h1>A file did not open</h1><p style="margin:16px 0 24px">Could not open ${esc(typeof f === 'string' ? f : 'the cutoffs')}. Check your connection, or keep the whole "app" folder together.</p><button class="sign" id="again">Try again</button></div>`; $('#again').onclick = drawResults; return; }
    if ($('#v-results').hidden) return; what = 0; shown = { ...FIRST }; first = ''; find = ''; kind = 'ALL'; open.clear(); const w = whatIf(p);
    box.innerHTML = `<div class="rhead"><h1>Your best colleges</h1><p id="rs"></p></div>
      <div class="tune"><div class="pre" role="group" aria-label="What matters most">${Object.entries(PRE).map(([k, [t]]) => `<button type="button" data-pre="${k}">${t}</button>`).join('')}<button type="button" data-pre="own">Set my own</button></div>
      <div class="knobs" id="knobs" hidden>${Chooser.PARTS.map(k => `<label class="knob"><b>${KNOB[k][0]}<output></output></b><span class="tr"><input type="range" min="0" max="5" data-w="${k}"><i style="left:calc(13px + (100% - 26px)*${OURS[k] / 5} - 1px)"></i><em style="left:calc(13px + (100% - 26px)*${OURS[k] / 5})">ours</em></span><small>${KNOB[k][1]}.</small></label>`).join('')}<div class="foot"><span>This changes the order. It never changes your chance of a seat.</span><button type="button" class="link" data-pre="ours">Back to our pick</button></div></div></div>
      <p class="byline" id="byline"></p>
      <div class="also">${w ? `<label class="slide">What if my ${w.name} rank were <output id="wo">${num(w.base)}</output><input type="range" id="wi" min="${WI[0]}" max="${WI[1]}" value="0"></label>` : '<span></span>'}<label class="sel">Look for a college<input id="look" type="search" placeholder="BITS, NIT Patna, HBTU" autocomplete="off"></label></div>
      <div class="kinds" id="kinds" role="group" aria-label="Kind of college"></div>
      <p class="moved" id="mv" aria-live="polite"></p><div id="lists"></div><section class="offer"><div><h2>Want the whole list, ready to fill in?</h2><p>Every choice for each counselling, in the right order, with the chance, fee, package and return beside it.</p></div><a class="sign" href="#plans">${FREE ? 'Open my full lists' : 'See the first choices free'}</a></section><div class="after"><a class="plain" href="#list" style="text-decoration:none">Open my list</a><a class="plain" href="#find" style="text-decoration:none">Change my answers</a></div><div class="notes" id="nts"></div>`;
    refresh();
    if (!STILL) { $$('#lists .it').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateX(60px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: Math.min(i, 9) * 45, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' })); }
  }
  let wait; $('#res').addEventListener('input', e => { const t = e.target; if (t.dataset.w) { wish.weights[t.dataset.w] = +t.value; wish.by = ''; save(); refresh(true); } else if (t.id === 'wi') { what = Math.abs(t.value) < 25 ? 0 : +t.value; $('#wo').textContent = num(shift(whatIf(student()).base, what)); clearTimeout(wait); wait = setTimeout(() => refresh(true), 110); } else if (t.id === 'look') { clearTimeout(wait); wait = setTimeout(() => { find = t.value.trim().length > 1 ? t.value.trim() : ''; refresh(); }, 160); } });
  $('#res').addEventListener('submit', async e => {
    const f = e.target.closest('.askfor'); if (!f) return; e.preventDefault(); const k = f.dataset.k, v = read($('input', f).value), max = META[k]?.max; if (!v) { $('input', f).focus(); return; } if (max && v > max) { toast(`That goes up to ${max}`); return; }
    me[k] = String(Math.round(v)); save(); $('.sign', f).disabled = true; try { await ready(student()); refresh(); } catch { toast('A file did not open. Check your connection.'); $('.sign', f).disabled = false; }
  });
  $('#res').addEventListener('click', e => {
    const b = e.target.closest('button'), a = e.target.closest('a'); if (a) return;
    if (b?.dataset.pre) { const k = b.dataset.pre; if (k === 'own') { own = true; wish.by = ''; } else { own = b.classList.contains('link') ? own : false; wish.weights = { ...PRE[k][1] }; wish.by = k === 'back' ? 'return' : ''; } save(); refresh(k !== 'own'); return; }
    if (b?.dataset.more) { shown[b.dataset.more] = (shown[b.dataset.more] || 8) + 6; refresh(); return; }
    if (b?.dataset.kind) { kind = b.dataset.kind; find = ''; $('#look').value = ''; shown = kind === 'ALL' ? { ...FIRST } : { reach: 5, likely: 6, safe: 6 }; refresh(); return; }
    if (b?.dataset.save) { const o = seats(b.dataset.tab, now()).find(x => x.id === b.dataset.save), had = saved(o.id); list = had ? list.filter(x => x.id !== o.id) : [...list, { id: o.id, tab: o.tab, inst: o.inst, prog: o.prog }]; save(); b.setAttribute('aria-pressed', !had); b.textContent = had ? 'Save' : 'Saved'; if (!had) fly(b); toast(had ? 'Removed from your list' : 'Saved to your list'); if (!had) finderCount('Saved a college'); return; }
    const row = e.target.closest('[data-open]'); if (row) { const k = row.dataset.open; open.has(k) ? open.delete(k) : open.add(k); const it = row.parentElement, hit = onscreen[k]; $('.dt', it)?.remove(); $('.nm', it).setAttribute('aria-expanded', open.has(k)); if (open.has(k) && hit) { it.insertAdjacentHTML('beforeend', details(hit, now())); const d = $('.dt', it), h = d.offsetHeight; if (!STILL) { d.style.overflow = 'hidden'; d.animate([{ height: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' }).onfinish = () => d.style.overflow = ''; const l = $('.path', d); if (l) { const n = l.getTotalLength(); l.animate([{ strokeDasharray: n, strokeDashoffset: n }, { strokeDasharray: n, strokeDashoffset: 0 }], { duration: 900, easing: 'ease-out' }); } } } }
  });
  function fly(b) { if (STILL) return; const s = b.closest('.rw').querySelector('.ms1'), a = s.getBoundingClientRect(), t = $('#count').getBoundingClientRect(), c = s.cloneNode(true); Object.assign(c.style, { position: 'fixed', left: a.left + 'px', top: a.top + 'px', zIndex: 8, pointerEvents: 'none' }); document.body.append(c); c.animate([{ transform: 'none' }, { transform: `translate(${(t.left - a.left) * .5}px,${(t.top - a.top) * .5 - 60}px) scale(1.15)`, offset: .45 }, { transform: `translate(${t.left - a.left}px,${t.top - a.top}px) scale(.4)`, opacity: .4 }], { duration: 620, easing: 'ease-in-out' }).onfinish = () => c.remove(); }

  /* ---------- My list. One order per counselling, because each asks for its own. ---------- */
  const fam = t => t === 'IIT' ? 'NIT' : t;
  async function drawList() {
    const box = $('#mine'), p = student(); if (!list.length) { box.innerHTML = '<div class="rhead"><h1>Your list is empty</h1><p>Save colleges from your results. They will wait here, ready to put in order and print.</p></div><div class="after"><a class="sign" href="#results" style="text-decoration:none">See my colleges</a></div>'; return; }
    try { await core(); await Promise.all([...new Set([...list.map(x => x.tab), ...active(p)])].filter(id => META[id] && !more()[id]).map(id => script('data/' + id + '.js'))); } catch { box.innerHTML = '<div class="load"><h1>A file did not open</h1><p style="margin-top:16px">Check your connection and open this page again.</p></div>'; return; }
    if ($('#v-list').hidden) return;
    context(p, active(p).flatMap(id => seats(id, p))); const live = {}, on = active(p); for (const t of new Set(list.map(x => x.tab))) if (on.includes(t)) for (const o of seats(t, p)) live[o.id] = o;
    const grp = t => { const a = list.filter(x => fam(x.tab) === t).map(x => ({ ...x, o: live[x.id], chance: live[x.id]?.chance ?? (live[x.id]?.best.in ? .5 : 0) }));
      return `<section class="grp"><h2>${esc(nameOf(t))}</h2>${Engine.checkList(a).slice(0, 1).map(w => `<p class="warn nop">${esc(w.text)}</p>`).join('')}<div style="margin-top:14px">${a.map((x, i) => `<div class="lr" data-key="${esc(x.id)}">${stoneNo(i + 1)}<div><b class="nm">${esc(short(x.inst))}</b><p>${esc(x.prog)}</p>${x.o ? `<p class="figs">${figs(x.o, p)}</p>` : ''}</div>${x.o ? badge(x.o) : '<span class="ch unknown">Not open<small>to these answers</small></span>'}<div class="mv"><button data-up="${esc(x.id)}" data-w="${esc(a[i - 1]?.id || '')}"${i ? '' : ' disabled'} aria-label="Move ${esc(clean(x.inst))} up">Up</button><button data-up="${esc(x.id)}" data-w="${esc(a[i + 1]?.id || '')}"${i < a.length - 1 ? '' : ' disabled'} aria-label="Move ${esc(clean(x.inst))} down">Down</button><button data-rm="${esc(x.id)}" aria-label="Remove ${esc(clean(x.inst))}">Remove</button></div></div>`).join('')}</div></section>`; };
    glide(box, () => { box.innerHTML = `<div class="rhead"><h1>My choice list</h1><p>Put the college you want most at the top, even if it is hard to get. You are given the highest one your rank can reach. Each counselling needs its own list.</p></div>${[...new Set(list.map(x => fam(x.tab)))].map(grp).join('')}<div class="after"><button class="sign" id="print">Print my list</button><a class="plain" href="#results" style="text-decoration:none">Add more colleges</a><a class="plain" href="#plans" style="text-decoration:none">See my complete lists</a></div>`; });
  }
  $('#mine').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'print') { finderCount('Printed a list'); return print(); } if (b.dataset.rm) list = list.filter(x => x.id !== b.dataset.rm); else if (b.dataset.up) { const i = list.findIndex(x => x.id === b.dataset.up), j = list.findIndex(x => x.id === b.dataset.w); [list[i], list[j]] = [list[j], list[i]]; } save(); drawList(); });

  /* ---------- Complete lists, one per counselling. While plans.js says free, the whole list shows. Otherwise three choices do, and the rest is made by hand in premium/ after payment. ---------- */
  const PLAN = window.FINDER_PLANS || {}, FREE = !!PLAN.free, hole = (v, t) => v || `[PLACEHOLDER: ${t}]`, picked = new Set();
  /* The student's answers as one line of text, so that the list can be made without asking again. The date of birth stays out. */
  const code = () => { const m = {}; for (const [k, v] of Object.entries(me)) if (v && k !== 'born') m[k] = v; const { branches, budget, far, floor, others, degrees, known, weights, by } = wish; return 'CF1-' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({ me: m, set, wish: { branches, budget, far, floor, others, degrees, known, weights, by } })))); };
  const famName = f => f === 'NIT' ? 'JoSAA' : nameOf(f), letter = () => `I would like the complete choice list for: ${[...picked].map(famName).join(', ')}.\n\nName: \nPayment reference: \n\nMy details (please leave this line as it is):\n${code()}`;
  /* The questions bring a person back here afterwards. */
  const back2 = to => store.set('next', to);
  const priceOf = n => PLAN.price ? '₹' + num(PLAN.price * n) : '[PLACEHOLDER: price]', PLANH = 'A complete choice list for each counselling';
  async function drawPlans(sub = '') {
    const p = student(), box = $('#full'); back2('#plans' + (sub ? '/' + sub : '')); $('#bar').hidden = true;
    if (!me.home || !EX.some(e => p[e[0]])) { box.innerHTML = `<div class="rhead"><h1>${PLANH}</h1><p>Your state, category, exam results, branch and budget come first. It takes a minute, and you come straight back here.</p></div><div class="after"><a class="sign" href="#find" style="text-decoration:none">Answer five questions</a></div>`; return; }
    if (!box.dataset.ready) box.innerHTML = '<div class="load"><h1>Opening the cutoffs…</h1></div>'; try { await ready(p); } catch { box.innerHTML = '<div class="load"><h1>A file did not open</h1><p style="margin-top:16px">Check your connection and open this page again.</p></div>'; return; } if ($('#v-plans').hidden) return; box.dataset.ready = 1; store.set('next', '');
    const ids = active(p), all = ids.flatMap(id => seats(id, p)), ctx = context(p, all), sets = [...new Set(ids.map(fam))].map(f => { const a = all.filter(o => fam(o.tab) === f), v = Chooser.preview(ctx, a, FREE ? Infinity : 3); return { f, ...v, whole: FREE || v.whole }; }).filter(x => x.total).sort((x, y) => x.whole - y.whole || y.first[0].total - x.first[0].total);
    for (const f of [...picked]) if (!sets.some(x => x.f === f && !x.whole)) picked.delete(f);
    const one = sets.find(x => x.f === sub), forWhom = `For <b>${esc(EX.filter(e => p[e[0]]).map(e => `${e[1]} ${num(p[e[0]])}`).join(', '))}</b>, ${esc(p.cat === 'GEN' ? 'General' : p.cat)}, ${{ M: 'male', F: 'female', O: 'other' }[me.sex] || 'gender not given'}, ${esc(me.home)}. ${wish.branches.length ? `Branches: ${esc(wish.branches.join(', '))}. ` : ''}${wish.budget ? `Up to ₹${num(wish.budget)} a year. ` : ''}<a href="#find" data-again>Change my answers</a>`;
    if (sub === 'order' && picked.size) orderPage(box); else if (one) single(box, one, forWhom, p); else index(box, sets, forWhom);
    if (sub !== 'order') bar();
  }
  const pastOf = (o, f) => { const years = o.tab === 'CSAB' ? FINDER_DATA.csabYears : JOSAA[o.tab] ? FINDER_DATA.years : more()[o.tab].years; return o.best.hist.map((c, i) => [years[i], c]).filter(c => c[1]).slice(-3).map(c => `${c[0]}: ${num(c[1])}`).join(', ') || 'none on file'; };
  /* The first page: every counselling open to this student, one line each. */
  function index(box, sets, forWhom) {
    box.innerHTML = `<div class="rhead"><h1>${PLANH}</h1><p>${forWhom}</p></div>${sets.length ? `<div class="idx">${sets.map(({ f, first, total, whole }) => `<div class="ix">${FREE ? stoneNo(first.length) : whole ? '<span class="gift">Free</span>' : `<input type="checkbox" data-f="${f}" id="k-${f}"${picked.has(f) ? ' checked' : ''} aria-label="Add the ${esc(famName(f))} list to my order">`}<a href="#plans/${f}"><b>${esc(famName(f))}</b><span>${FREE ? `${num(total)} ${total === 1 ? 'choice' : 'choices'}, all in order. First:` : `${num(total)} ${total === 1 ? 'seat fits' : 'seats fit'} you. Best first choice:`} ${esc(short(first[0].o.inst))}</span></a><a class="plain" href="#plans/${f}">${whole ? 'Open list' : 'Open'}</a></div>`).join('')}</div>` : '<p class="none">No counselling is open to these answers. <a href="#find">Change my answers</a></p>'}
      <div class="gets"><h2>What is in each list</h2><ul><li>Every choice in the order to fill in, best for you first</li><li>Your chance at each seat, and the last three years' cutoffs</li><li>Fee, package and ROI for each college</li><li>That counselling's own rules, and what to check before you lock</li></ul><p class="small" style="margin-top:18px">A list helps you only as far as your rank allows. It is not a promise of admission, and nobody can sell you a seat in these counsellings.</p></div>`;
  }
  /* One counselling, one page. */
  const STEP = 60;
  function single(box, { f, first, total, whole }, forWhom, p) {
    finderCount('Opened a full list');
    const m = META[f], st = m && FINDER_DIR.states.find(x => x.n === m.state), odds = m ? m.odds : 'tested', dot = t => t.replace(/\.?$/, '.');
    /* Once five near-certain seats are in, a counselling will almost surely stop there. The list goes on, because people want to see all of it. */
    let sure = 0; const enough = FREE ? first.findIndex((x, i) => { if (x.chance >= .95) sure++; return sure >= 5 && i >= 19; }) : -1;
    const row = (x, i) => { const v = worth(x.o), fe = feeOf(x, p), g = packOf(v), q = roiOf(v); return `<li class="pl">${stoneNo(i + 1)}<div><b class="nm">${esc(short(x.o.inst))}</b><p>${esc(x.o.prog)}</p>${FREE ? `<p class="past">Last cutoffs: ${pastOf(x.o, f)}</p>` : ''}<div class="trio"><span>${fe[0]}<small>${fe[1]}</small></span><span>${g[0]}<small>${g[1]}</small></span><span>${q[0]}<small>${q[1]}</small></span></div></div>${badge(x.o)}</li>${i === enough && i < first.length - 1 ? `<li class="mark"><b>You can stop here if you like.</b> Five near-certain seats are above this line, so the counselling will hardly ever read further down. The other ${num(first.length - 1 - i)} follow, in case you want them.</li>` : ''}`; };
    box.innerHTML = `<p class="crumb"><a href="#plans">All my counsellings</a></p><div class="rhead"><h1>${esc(famName(f))} choice list</h1><p>${forWhom}</p></div>
      <div class="page"><div><ol class="rows">${first.slice(0, STEP).map(row).join('')}</ol>
        ${whole ? `<p class="rest">That is all ${num(total)}. Every seat with at least a 5% chance is here. Fill it in this order, and check each college code on the official form before you lock it.${FREE ? ` <a class="nop" href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(PLAN.email)}&su=${encodeURIComponent('My ' + famName(f) + ' seat')}" target="_blank" rel="noopener">Used it? Tell us which seat you got</a>` : ''}</p>` : `<div class="rest"><div class="ghosts" aria-hidden="true">${[4, 5, 6].map(stoneNo).join('')}</div><p><b>Choice 4 onwards is in the paid list.</b> ${num(total)} seats here fit your rank and answers. The list puts the best of them in order, up to 48.</p></div>`}</div>
      <aside>${FREE ? `<div class="buy nop"><h2>Take it with you</h2><p>${num(first.length)} choices, free. Print them, or pick "Save as PDF" in the print window.</p><button type="button" class="sign" data-print>Print this list</button></div>` : whole ? '' : `<div class="buy"><h2>${priceOf(1)}</h2><p>The complete ${esc(famName(f))} list, as a PDF by email ${esc(hole(PLAN.days, 'delivery time'))}.</p><button type="button" class="sign" data-get="${f}">Get this list</button></div>`}
        <div class="know"><h3>Good to know</h3><ul>${(st ? [`Ranked on: ${st.rank}`, `Who counts as a home candidate: ${st.home}`, `Watch out: ${st.trap}`] : f === 'NIT' ? ['IITs fill on your JEE Advanced rank, everything else on JEE Main', `You need ${p.cat === 'SC' || p.cat === 'ST' ? 65 : 75}% in Class 12, or a place in your board's top 20 percentile`, 'The last date to withdraw differs for IITs and NITs'] : f === 'CSAB' ? ['It comes after JoSAA, for the seats left over', 'Everyone is ranked on the common rank, even for reserved seats'] : f === 'BITSAT' ? ['One merit list on your BITSAT score, for all three campuses'] : []).concat(odds === 'rough' ? ['The chances here are rough, because there are too few past years to test them well'] : odds === 'none' ? ['Only old cutoffs exist here, so there is no chance figure'] : []).map(t => `<li>${esc(dot(t))}</li>`).join('')}</ul></div></aside></div>`;
    const ol = $('.page .rows', box); let n = STEP; (function next() { if (n >= first.length || !ol.isConnected) return; ol.insertAdjacentHTML('beforeend', first.slice(n, n + 150).map((x, i) => row(x, n + i)).join('')); n += 150; setTimeout(next, 16); })();
  }
  /* The last page: pay, send, receive. Gmail opens in the browser, so it works on a computer that has no mail program. */
  function orderPage(box) {
    const n = picked.size, sub = encodeURIComponent('Choice list: ' + [...picked].map(famName).join(', ')), body = encodeURIComponent(letter()), to = encodeURIComponent(PLAN.email);
    box.innerHTML = `<p class="crumb"><a href="#plans">Back to the counsellings</a></p><div class="rhead"><h1>Your order</h1></div><ul class="cart">${[...picked].map(f => `<li><b>${esc(famName(f))}</b><button type="button" class="link" data-drop="${f}">Remove</button></li>`).join('')}</ul><p class="total">${n} ${n === 1 ? 'list' : 'lists'}, <b>${priceOf(n)}</b></p>
      <ol class="steps"><li><h2>Pay ${priceOf(n)}</h2><p>${PLAN.payLink ? `<a class="sign" href="${esc(PLAN.payLink)}" target="_blank" rel="noopener" style="display:inline-block;text-decoration:none">Open the payment page</a>` : '[PLACEHOLDER: payment link or UPI ID]'}</p><p>Keep the payment reference. You need it in the next step.</p></li>
      <li><h2>Send us your details</h2><p>The email is already written. Add your name and the payment reference, and leave the last line as it is. It holds the answers you gave here, and nothing else.</p><div class="after"><a class="sign" href="https://mail.google.com/mail/?view=cm&fs=1&to=${to}&su=${sub}&body=${body}" target="_blank" rel="noopener" style="text-decoration:none">Open in Gmail</a><a class="plain" href="mailto:${esc(PLAN.email)}?subject=${sub}&body=${body}" style="text-decoration:none">Other mail app</a><button type="button" class="plain" id="copy">Copy the message</button></div></li>
      <li><h2>Get your ${n === 1 ? 'list' : 'lists'}</h2><p>A PDF comes to your email ${esc(hole(PLAN.days, 'delivery time'))}.</p></li></ol>`;
  }
  /* The order stays in sight at the bottom of the window, so a tick always shows that it did something. */
  function bar() { const n = picked.size, e = $('#bar'); e.hidden = !n || $('#v-plans').hidden || location.hash === '#plans/order'; if (n) e.innerHTML = `<span><b>${n} ${n === 1 ? 'list' : 'lists'}</b>, ${priceOf(n)}</span><a class="sign" href="#plans/order">Continue</a>`; }
  $('#full').addEventListener('change', e => { const f = e.target.dataset.f; if (!f) return; e.target.checked ? picked.add(f) : picked.delete(f); bar(); });
  $('#full').addEventListener('click', async e => {
    const t = e.target; if (t.matches('[data-again]')) { back2(location.hash); return; } if (t.matches('[data-print]')) { finderCount('Printed a list'); return print(); } if (t.dataset.get) { picked.add(t.dataset.get); location.hash = '#plans/order'; return; } if (t.dataset.drop) { picked.delete(t.dataset.drop); if (picked.size) orderPage($('#full')); else location.hash = '#plans'; return; }
    if (t.id !== 'copy') return; const m = `To: ${PLAN.email}\n\n${letter()}`; try { await navigator.clipboard.writeText(m); toast('Copied. Paste it into an email.'); } catch { const a = document.createElement('textarea'); a.value = m; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); toast('Copied. Paste it into an email.'); }
  });
  if (!FREE) window.finderCode = code;      // tools/live.py uses it for the owner's own button. It holds only what the visitor typed

  /* ---------- One college: search it, and see the chance at every branch. app/find.js lists the names. ---------- */
  const slug = e => flat(e[0]) + '-' + flat(e[1]), needOf = w => w === 'IIT' ? 'adv' : w === 'NIT' || META[w].score === 'JEEMAIN' ? 'main' : META[w].score, tabsOf = w => w === 'NIT' ? ['NIT', 'CSAB'] : [w], wayName = w => w === 'IIT' || w === 'NIT' ? 'JoSAA' : nameOf(w);
  let names = null, chosen = null, seekT;
  /* Colleges without cutoffs are in the search too, because "we have no cutoffs for it" is also an answer. */
  function nameList() {
    if (names) return names; const key = new Set(FINDER_FIND.map(slug)), extra = FINDER_DIR.colleges.filter(c => !key.has(slug(c))).map(c => ({ n: c[0], s: c[1], c: c[2] === c[1] ? '' : c[2], d: c, k: slug(c), bare: c[4] === 'D' }));
    const used = {}, once = k => (used[k] = (used[k] || 0) + 1) > 1 ? k + used[k] : k;      // two colleges can share a spelling
    return names = [...FINDER_FIND.map(e => ({ n: e[0], s: e[1], c: e[2], w: e[3], k: once(slug(e)) })), ...extra].map(e => ({ ...e, t: nick(e.n) + flat(e.c) + ' ' + flat(e.s) + ' ' }));
  }
  function seek(q) {
    const f = flat(q), ws = q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' '), hit = nameList().filter(e => ws.every(w => e.t.includes(' ' + w))), good = hit.filter(e => e.w || e.bare), use = good.length ? good : hit;
    const rate = e => (e.t.includes(' ' + ws.join(' ') + ' ') ? 0 : ws.length > 1 ? 4 : .1) + (flat(e.n).startsWith(f) ? 0 : 2) + (!e.w ? 3 : ['IIT', 'NIT', 'BITSAT'].includes(e.w[0][0]) ? 0 : e.w[0][0] === 'CSABNEUT' ? 2.5 : 1) + Math.min(.9, e.n.length / 120); return use.map(e => [rate(e), e]).sort((a, b) => a[0] - b[0]).slice(0, 7).map(x => x[1]);
  }
  const place = e => [e.c, e.s].filter(Boolean).join(', ');
  function suggest() {
    const q = $('#cq').value.trim(), box = $('#sug'); if (q.length < 2 || !names && !window.FINDER_FIND) { box.innerHTML = ''; return; } const a = seek(q);
    box.innerHTML = a.length ? a.map(e => `<li><a href="#college/${e.k}"><b>${esc(short(e.n))}</b><span>${esc([place(e), e.w ? e.w.map(w => wayName(w[0])).join(', ') : e.bare ? 'no cutoffs on file' : e.d[3]].filter(Boolean).join('. '))}</span></a></li>`).join('') : `<li class="none">No college matches "${esc(q)}". Try one word of its name, or its city.</li>`;
  }
  async function drawCollege(sub = '') {
    const box = $('#one'); $('#step').innerHTML = '';
    if (!$('#cq')) box.innerHTML = `<div class="rhead"><h1>Check one college</h1><p>Search a college by name and see your chance at every branch in it.</p></div><div class="seek"><label for="cq">College name or city</label><input id="cq" type="search" autocomplete="off" spellcheck="false" placeholder="NIT Patna, HBTU, Jadavpur"><ul id="sug"></ul></div><div id="cbody"></div>`;
    try { await core(); await script('find.js'); } catch { $('#cbody').innerHTML = '<p class="none">A file did not open. Check your connection and open this page again.</p>'; return; } if ($('#v-college').hidden) return;
    const e = sub && nameList().find(x => x.k === sub); chosen = e || null; if (!e) { $('#cbody').innerHTML = ''; suggest(); if (innerWidth > 900) $('#cq').focus({ preventScroll: true }); return; }
    $('#sug').innerHTML = ''; $('#cq').value = short(e.n); $('#cq').blur(); const head = `<h2>${esc(clean(e.n))}</h2><p class="where">${esc(place(e))}</p>`;
    if (!e.w) {
      const v = FINDER_DIR.private.find(x => x.n === e.n && x.s === e.s), way = e.d[3].replace(' (to confirm)', '');
      $('#cbody').innerHTML = `<section class="cl">${head}${e.bare ? `<p>We have no official cutoffs for it, so there is no honest chance to show here.</p>` : `<p>Its cutoffs are in our data under a different spelling. Search one word of its name, or its city, and pick the one marked ${esc(way)}.</p>`}<p><b>Main way in:</b> ${esc(way)}${v?.ex ? `. Its own exam is ${esc(v.ex)}` : ''}${v?.acc ? `. It accepts ${esc(v.acc)}` : ''}.</p>${v?.fee ? `<p><b>Fee:</b> about ₹${num(v.fee)} a year.</p>` : ''}</section>`; return;
    }
    $('#cbody').innerHTML = `<section class="cl">${head}<form id="cf" class="cform" autocomplete="off"></form><div id="cres"></div></section>`; collegeForm(); collegeSeats();
  }
  const arch = e => { const D = FINDER_DATA, i = D.inst.findIndex(x => x[0] === e.n); return i >= 0 && D.rows.some(r => r[0] === i && /Architecture|Planning/.test(D.prog[r[1]][2])) ? ' Its architecture and planning seats are left out. They fill on the JEE Main Paper 2 or AAT results, not on this rank.' : ''; };
  function collegeForm() {
    const ks = [...new Set(chosen.w.map(w => needOf(w[0])))], hold = document.activeElement?.id;
    $('#cf').innerHTML = `<div class="who"><label>Class 12 state<select data-me="home" id="c-home">${opts(H.states, me.home, 'Choose')}</select></label><label>Category<select data-me="cat" id="c-cat">${opts([['GEN', 'General'], 'EWS', 'OBC-NCL', 'SC', 'ST'], me.cat || 'GEN')}</select></label><label>Student is<select data-me="sex" id="c-sex">${opts([['F', 'Female'], ['M', 'Male'], ['O', 'Other']], me.sex, 'Choose')}</select></label></div><div class="exams">${ks.map(k => examRow(EX.find(x => x[0] === k))).join('')}</div>`; if (hold) document.getElementById(hold)?.focus({ preventScroll: true });
  }
  async function collegeSeats() {
    const e = chosen, out = $('#cres'), p = student(), miss1 = [!me.home && 'the state', !me.sex && 'who the student is'].filter(Boolean), have = e.w.filter(w => p[needOf(w[0])] || p[needOf(w[0]) + 'Cat']);
    if (miss1.length || !have.length) { out.innerHTML = `<p class="none">Fill in ${[...miss1, !have.length && (e.w.length > 1 ? 'one of the results' : 'the result')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1')} above, and your chance at every branch shows here.</p>`; return; }
    const tabs = have.flatMap(w => tabsOf(w[0])); try { await Promise.all(tabs.filter(t => META[t] && !more()[t]).map(t => script('data/' + t + '.js'))); } catch { out.innerHTML = '<p class="none">A file did not open. Check your connection and try again.</p>'; return; } if (chosen !== e || $('#v-college').hidden) return;
    const by = have.map(w => { const n = w[1] || e.n, a = tabsOf(w[0]).filter(t => t !== 'CSAB' || p.main).flatMap(t => seats(t, p)).filter(o => o.inst === n), g = new Map(); for (const o of a) { const k = o.prog; g.set(k, [...(g.get(k) || []), o]); } return { w: w[0], low: JOSAA[w[0]] || META[w[0]].kind === 'rank', rows: [...g.values()].map(os => os.sort((x, y) => (y.chance ?? -1) - (x.chance ?? -1))) }; });
    const flatAll = by.flatMap(b => b.rows.flat()); context(p, flatAll); if (!flatAll.length) { out.innerHTML = `<p class="none">No seat here is open to these details.${p.cat !== 'GEN' && have.some(w => ['NIT', 'IIT'].includes(w[0])) ? ' Reserved seats need your category rank too.' : ''}${arch(e)}</p>`; return; }
    finderCount('Checked one college'); const best = by.flatMap(b => b.rows.map(r => r[0])), n = f => best.filter(o => o.chance != null && f(o.chance)).length, a = n(c => c >= .85), b = n(c => c >= .4 && c < .85), c = n(c => c >= .12 && c < .4), any = best.some(o => o.chance != null), top = best[0], f = feeOf({ o: top }, p), v = worth(top), g = packOf(v), q = roiOf(v);
    const say = !any ? 'There are too few past years here to work out a chance. Compare your result with the last cutoffs.' : a + b + c ? `${[a && `Safe in ${a}`, b && `good chance in ${b}`, c && `worth a try in ${c}`].filter(Boolean).join(', ').replace(/^./, x => x.toUpperCase())}, out of ${best.length} ${best.length === 1 ? 'branch' : 'branches'}.` : `Out of reach at this result. None of the ${best.length} ${best.length === 1 ? 'branch' : 'branches'} here gives even a 12% chance.`;
    out.innerHTML = `<p class="say1" aria-live="polite">${say}</p>${top.note ? `<p class="left">${esc(top.note)}</p>` : ''}<div class="trio"><span>${f[0]}<small>${f[1]}</small></span><span>${g[0]}<small>${g[1]}</small></span><span>${q[0]}<small>${q[1]}</small></span></div>${by.filter(x => x.rows.length).map(x => {
      const rows = x.rows.sort((m, k) => (x.low ? 1 : -1) * (Math.min(...m.map(o => o.best.close)) - Math.min(...k.map(o => o.best.close))));
      return `<h3>${esc(wayName(x.w))}, hardest branch first</h3>${META[x.w]?.odds === 'rough' ? '<p class="small">These chances are rough, because this counselling has too few past years to test them well.</p>' : ''}<ol class="rows">${rows.map(os => { const o = os[0], on = saved(o.id); return `<li class="cr"><div><b>${esc(o.prog)}</b><p>${os.length > 1 ? os.map(y => `${y.tab === 'CSAB' ? 'CSAB' : 'JoSAA'} ${y.chance == null ? 'no figure' : pc(y.chance)}`).reverse().join(', ') + '. ' : o.tab === 'CSAB' ? 'Only in the CSAB rounds. ' : ''}Last ${o.tab === 'CSAB' ? 'CSAB ' : ''}cutoffs: ${pastOf(o)}</p></div>${badge(o)}<button type="button" class="plain" data-keep="${esc(o.id)}" data-tab="${o.tab}" aria-pressed="${on}" aria-label="Save ${esc(o.prog)}">${on ? 'Saved' : 'Save'}</button></li>`; }).join('')}</ol>`; }).join('')}
      ${e.w.length > have.length ? `<p class="none">It also takes students through ${esc(e.w.filter(w => !have.includes(w)).map(w => wayName(w[0])).join(' and '))}. Fill in that result above to see those seats.</p>` : ''}${arch(e) ? `<p class="small" style="margin-top:18px">${arch(e)}</p>` : ''}`;
    if (!STILL) $$('.cr .ch', out).forEach((x, i) => x.animate([{ transform: 'scale(.7)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 260, delay: Math.min(i, 12) * 28, fill: 'backwards' }));
  }
  $('#one').addEventListener('input', e => { const t = e.target; if (t.id === 'cq') suggest(); else if (t.dataset.k) { clearTimeout(seekT); seekT = setTimeout(() => { me[t.dataset.k] = read(t.value) ? String(read(t.value)) : ''; save(); collegeSeats(); }, 350); } });
  $('#one').addEventListener('change', e => { const t = e.target; if (t.dataset.me) { me[t.dataset.me] = t.value; if (t.dataset.me === 'home' && me.lives === t.value) me.lives = ''; } else if (t.dataset.k) { clearTimeout(seekT); me[t.dataset.k] = read(t.value) ? String(read(t.value)) : ''; } else if (t.dataset.set) (set[t.dataset.set] ||= {})[t.dataset.f] = t.value; else return; save(); setTimeout(() => { if (chosen) { collegeForm(); collegeSeats(); } }, 0); });
  $('#one').addEventListener('keydown', e => { if (e.target.id === 'cq' && e.key === 'Enter') { e.preventDefault(); $('#sug a')?.click(); } });
  $('#one').addEventListener('submit', e => { e.preventDefault(); document.activeElement?.blur(); });
  $('#one').addEventListener('focusin', e => { if (e.target.id === 'cq') { if (chosen) e.target.select(); suggest(); } });
  $('#one').addEventListener('click', e => { const b = e.target.closest('[data-keep]'); if (!b) return; const o = seats(b.dataset.tab, student()).find(x => x.id === b.dataset.keep), had = saved(o.id); list = had ? list.filter(x => x.id !== o.id) : [...list, { id: o.id, tab: o.tab, inst: o.inst, prog: o.prog }]; save(); b.setAttribute('aria-pressed', !had); b.textContent = had ? 'Save' : 'Saved'; toast(had ? 'Removed from your list' : 'Saved to your list'); if (!had) finderCount('Saved a college'); });

  /* ---------- Home page: the same seats in two orders ---------- */
  const SAM = window.FINDER_SAMPLE; let mode = 'safe';
  function drawSample(first) {
    const seq = mode === 'safe' ? SAM.safe : SAM.ours.map((_, i) => i), hit = seq.findIndex(i => SAM.ours[i].open), box = $('#sam'), lk = v => '₹' + L1(v) + ' lakh';
    glide(box, () => { box.innerHTML = seq.map((i, n) => { const x = SAM.ours[i], s = n < hit ? 'shut' : n === hit ? 'got' : 'idle'; return `<li class="sm ${s}" data-key="${i}">${stoneNo(n + 1)}<div><b>${esc(short(x.inst))}</b><span>${esc(x.prog.replace(/ \(.*/, ''))}. Last rank ${num(x.close)}</span></div><i>${s === 'shut' ? 'Closed, so it moves on' : s === 'got' ? 'Seat given' : 'Never reached'}</i></li>`; }).join(''); });
    const g = SAM.ours[seq[hit]]; $('#samgot').innerHTML = `<b>${esc(short(g.inst))}</b><span>Package ${g.kind === 'est' ? `₹${Math.round(g.lo / 1e5)} to ${Math.round(g.hi / 1e5)} lakh, our estimate` : lk(g.pay)}. ROI in 5 years: ${g.kind === 'est' ? 'about ' : ''}${lk(g.gain)}.</span>`; $$('#order button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
  }
  /* The student unloads the five milestones into the list as it goes by. A little later the list turns itself into our order, once. */
  let samTouched = false, unloaded = STILL; $('#order').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.m; samTouched = true; drawSample(); } });
  $('#cost').textContent = FREE ? 'It is free.' : 'The first three choices are free.';
  $('#samwho').textContent = `One real example. ${SAM.who}. JEE Main rank ${num(SAM.rank)}, ${SAM.where}, on the ${SAM.year} cutoffs. How much the order changes depends on the rank.`; drawSample(); if (!STILL) $('.demo').classList.add('wait');
  function unload(kid) {
    unloaded = true; const demo = $('.demo'), rows = $$('#sam .sm'); rows.forEach(e => e.classList.add('wait')); demo.classList.remove('wait'); $('#samgot').classList.add('wait');
    rows.forEach((li, i) => setTimeout(() => {
      const st = $('.ms1', li), r = st.getBoundingClientRect(), b = kid.where(), dx = b.x - r.left - r.width / 2, dy = b.y - r.top - r.height / 2; li.classList.remove('wait'); kid.hop();
      st.animate([{ transform: `translate(${dx}px,${dy}px) scale(.45) rotate(-24deg)`, easing: 'cubic-bezier(.2,.5,.6,1)' }, { transform: `translate(${dx * .55}px,${Math.min(dy, 0) - 46}px) scale(.8) rotate(10deg)`, offset: .34, easing: 'cubic-bezier(.5,0,.95,.7)' }, { transform: 'none', offset: .76, easing: 'ease-out' }, { transform: 'translateY(-9px)', offset: .87, easing: 'ease-in' }, { transform: 'none' }], { duration: 860 });
      [...li.children].slice(1).forEach(e => e.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 600, fill: 'backwards', easing: 'ease-out' }));
    }, i * 170));
    setTimeout(() => { $('#samgot').classList.remove('wait'); }, 1650); setTimeout(() => { if (!samTouched) { mode = 'ours'; drawSample(); } }, 3900);
  }
  ride($('#v-home'), kid => { if (!unloaded && kid.across) { const t = $('#sam').getBoundingClientRect().top; if (t < innerHeight * .8 && !$('#v-home').hidden) unload(kid); } });
  /* On the list pages the milestones drop into place, one after another. */
  const land = () => { if (!STILL) $$('#full .ix, #full .pl, #full .steps>li, #mine .lr, #full .buy').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(-46px)', easing: 'cubic-bezier(.4,0,.9,.6)' }, { opacity: 1, transform: 'none', offset: .62, easing: 'ease-out' }, { transform: 'translateY(-7px)', offset: .8, easing: 'ease-in' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: 330 + Math.min(i, 11) * 70, fill: 'backwards' })); };

  /* ---------- Which page is showing ---------- */
  const PAGE = { find: 'v-find', results: 'v-results', list: 'v-list', plans: 'v-plans', college: 'v-college' }; let cur = '';
  const top0 = () => scrollTo({ top: 0, behavior: 'instant' });
  function go() {
    const h = location.hash.slice(1), [top1, sub] = h.split('/'), v = PAGE[top1] || 'v-home', moved = v !== cur || !!sub; cur = v; if (v !== 'v-plans') $('#bar').hidden = true; $$('.view').forEach(m => m.hidden = m.id !== v);
    if (v === 'v-home') { fitRoad(isTall === null); const e = h && h !== 'home' && document.getElementById(h); if (e) e.scrollIntoView({ behavior: moved ? 'instant' : 'smooth' }); else if (moved || h === 'home') top0(); if (moved && isTall !== null && road?.touched) road.drive(road.toAt(value[exam] || EXAM[exam].value)); return; }
    if (moved) top0(); core().catch(() => { });
    if (v !== 'v-college') $('#one').innerHTML = '';
    if (v === 'v-find') { step = 0; drawStep(1); } else if (v === 'v-college') drawCollege(sub); else if (v === 'v-results') drawResults(); else if (v === 'v-plans') { if (!moved) top0(); drawPlans(sub).then(land); } else drawList().then(land);
  }
  /* Every change of page is pulled in by the student. A jump inside the home page only scrolls. */
  const spot = () => { const [a, b] = location.hash.slice(1).split('/'), i = ['find', 'results', 'college', 'plans', 'list'].indexOf(a); return i < 0 ? 0 : a === 'plans' && b ? b === 'order' ? 4.8 : 4.5 : i + 1; }; let was = spot();
  const turn = () => { const n = spot(), w = was; was = n; if (n === w && n !== 4.5) go(); else pull(go, n < w); };
  for (const k of Object.keys(EXAM)) if (read(me[k])) value[k] = read(me[k]); pickExam('main'); addEventListener('hashchange', turn); go();
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => setTimeout(() => core().catch(() => { }), 2500));
})();

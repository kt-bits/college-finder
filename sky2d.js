/* The lights. One canvas, one set of lights, four arrangements: the map, the counsellings, the three groups by chance, and the map again.
   setLit(levels, groups) says how bright each light is; scroll says which arrangement. */
(function () {
  'use strict'; if (window.startSky3D && window.startSky3D()) return;
  const F = window.FINDER_DOTS, N = F.p.length / 5, STILL = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = new Int16Array(N), I = new Int16Array(N), S = new Int16Array(N), MX = new Float32Array(N), MY = new Float32Array(N);
  for (let k = 0; k < N; k++) { G[k] = F.p[k * 5]; I[k] = F.p[k * 5 + 1]; S[k] = F.p[k * 5 + 2]; MX[k] = F.p[k * 5 + 3]; MY[k] = F.p[k * 5 + 4]; }
  const at = new Map(); for (let k = 0; k < N; k++) if (G[k] >= 0) at.set(F.groups[G[k]][0] + ':' + I[k], k);
  const cv = document.getElementById('sky'), cx = cv.getContext('2d'), rnd = Float32Array.from({ length: N }, (_, k) => { const v = Math.sin(k * 127.1) * 43758.5453; return v - Math.floor(v); });
  let W = 0, H = 0, D = 1, map = null, X = [], Y = [], R = [], lit = new Float32Array(N), want = new Float32Array(N), cols = [[], [], []], counts = [0, 0, 0], open = new Set(), cells = [], bars = [], cellw = 90, pin = -1, s = 0, awake = 0, born = performance.now(), hover = -1, home = -1;
  const LIGHT = { grid: '#eef1f6', sea: '#98a5b8', land: '#e3ebf7', on: '#1f5fd6', off: '#c9d3e2', idle: '#b9c6d9', halo: 'rgba(255,255,255,.86)', ink: '#1d272e', soft: '#55656f' }, DARK = { grid: '#19212d', sea: '#61708a', land: '#222d3f', on: '#6ba0ff', off: '#56657e', idle: '#4a5870', halo: 'rgba(16,21,29,.86)', ink: '#edf1f7', soft: '#a7b2c3' }; let K = document.documentElement.dataset.theme === 'dark' ? DARK : LIGHT;
  const phone = () => W < 861, legend = document.getElementById('legend');
  const NAMES = [['Rajasthan', 73.6, 26.6], ['Gujarat', 70.9, 22.2], ['Maharashtra', 76, 19.35], ['Karnataka', 75.3, 14.6], ['Kerala', 74.4, 10.2], ['Tamil Nadu', 78.7, 11], ['Andhra Pradesh', 81.1, 15.6], ['Telangana', 79.2, 17.9, 1], ['Odisha', 84.6, 20.3], ['Chhattisgarh', 82, 21.6, 1], ['Madhya Pradesh', 78.2, 23.4], ['Uttar Pradesh', 82, 28.1], ['Bihar', 85.6, 25.6], ['Jharkhand', 85.1, 23.5, 1], ['West Bengal', 88.5, 23], ['Punjab', 74.7, 30.9], ['Haryana', 74.9, 29.2, 1], ['Himachal Pradesh', 77.6, 32.1, 1], ['Uttarakhand', 80.4, 30.2, 1], ['Jammu and Kashmir', 74.7, 33.6, 1], ['Ladakh', 77.9, 34.3, 1], ['Assam', 93, 26.2], ['Arunachal Pradesh', 94.4, 28.3, 1]];

  function layout() {
    const r = cv.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D;
    const foot = phone() ? (document.querySelector('.panel').getBoundingClientRect().bottom || 420) + scrollY + 10 : 0;
    const box = phone() ? { x: 6, y: foot, w: W - 12, h: Math.max(90, H - 66 - foot) } : { x: W * .5, y: 74, w: W * .49, h: H - 84 };
    const k = Math.min(box.w / F.w, box.h / F.h), mw = F.w * k, mh = F.h * k;
    map = { k, x: box.x + (box.w - mw) / 2, y: box.y + (box.h - mh) / 2, r: Math.max(1.1, k * .08) };
    X = [0, 1, 2, 3].map(() => new Float32Array(N)); Y = X.map(() => new Float32Array(N)); R = X.map(() => new Float32Array(N));
    const under = window.SKY_LOW || H * .545, low = phone() ? { k: Math.min((W - 24) / F.w, Math.max(90, H - 68 - under) / F.h) } : map; if (phone()) { low.x = (W - F.w * low.k) / 2 + 6; low.y = under; }      // under the card, never behind it
    for (let i = 0; i < N; i++) { X[0][i] = map.x + MX[i] * map.k; Y[0][i] = map.y + MY[i] * map.k; R[0][i] = map.r; X[3][i] = low.x + MX[i] * low.k; Y[3][i] = low.y + MY[i] * low.k; R[3][i] = Math.max(1.25, low.k * .078); }
    /* counsellings: a block of lights each */
    const g = phone() ? { x: 14, y: H * .335, w: W - 28, h: H * .665 - 74, c: 5 } : { x: W * .4, y: 92, w: W * .6 - 60, h: H - 124, c: 7 }, rows = Math.ceil(F.groups.length / g.c), cw = g.w / g.c;
    const order = F.groups.map((q, i) => i).sort((a, b) => F.groups[b][3] - F.groups[a][3]); const lead = ['JOSAA', 'CSAB', 'BITSAT'].map(id => F.groups.findIndex(q => q[0] === id)); const seq = [...lead, ...order.filter(i => !lead.includes(i))];
    const lab = phone() ? 17 : 44, side = Math.min(cw - (phone() ? 10 : 22), phone() ? 62 : 118), gap = side / 21, wide = q => Math.max(3, Math.ceil(Math.sqrt(F.groups[q][3]))), tall = q => Math.ceil(F.groups[q][3] / wide(q)) * gap; cells = [];
    const hs = Array.from({ length: rows }, (_, r) => Math.max(...seq.slice(r * g.c, r * g.c + g.c).map(tall)) + lab), air = Math.max(0, Math.min(phone() ? 26 : 40, (g.h - hs.reduce((a, v) => a + v, 0)) / Math.max(1, rows - 1))), tot = hs.reduce((a, v) => a + v, 0) + air * (rows - 1); let y0 = g.y + (phone() ? 0 : (g.h - tot) / 2); cellw = cw;
    const slot = new Map(); hs.forEach((h, r) => { seq.slice(r * g.c, r * g.c + g.c).forEach((q, c) => { const x = g.x + c * cw, y = y0 + h - lab; slot.set(q, { x, y, n: 0, w: wide(q) }); cells.push({ q, x, y: y + (phone() ? 13 : 21) }); }); y0 += h + air; });
    for (let i = 0; i < N; i++) { if (G[i] < 0) { X[1][i] = X[0][i]; Y[1][i] = Y[0][i]; R[1][i] = 0; continue; } const t = slot.get(G[i]), n = t.n++; X[1][i] = t.x + gap * .5 + (n % t.w) * gap; Y[1][i] = t.y - gap * .5 - Math.floor(n / t.w) * gap; R[1][i] = gap * .4; }
    group();
  }
  /* the three groups: columns of lights, standing on one line */
  function group() {
    if (!map) return; const b = phone() ? { x: 18, w: W - 36, top: H * .43, y: H - 122 } : { x: W * .42, w: W * .54, top: 158, y: H - 104 }, most = Math.max(20, ...cols.map(c => c.length)), wide = b.w / 3 * .84, high = b.y - b.top; let gap = Math.min(phone() ? 11 : 16, Math.sqrt(wide * high / most)); for (let i = 0; i < 400 && Math.ceil(most / Math.max(1, Math.floor(wide / gap))) * gap > high; i++) gap *= .985;
    const per = Math.floor(wide / gap); bars = []; const put = new Set();
    cols.forEach((c, j) => { const x = b.x + b.w / 3 * j; bars.push({ x, y: b.y, n: counts[j], per, gap }); c.forEach((i, n) => { put.add(i); X[2][i] = x + gap * .5 + (n % per) * gap; Y[2][i] = b.y - gap * .5 - Math.floor(n / per) * gap; R[2][i] = gap * .38; }); });
    for (let i = 0; i < N; i++) if (!put.has(i)) { X[2][i] = X[0][i]; Y[2][i] = Y[0][i] + H * .5 + rnd[i] * H * .5; R[2][i] = 0; }
  }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, clip = v => Math.max(0, Math.min(1, v));
  function draw(now) {
    awake = 0; const a = Math.min(2, Math.floor(s)), f = s - a, t0 = STILL ? 9e9 : now - born; let moving = false; cx.setTransform(D, 0, 0, D, 0, 0); cx.clearRect(0, 0, W, H);
    const onMap = s < 1 ? 1 - ease(clip(s * 1.7)) : s > 2 ? ease(clip((s - 2.35) * 1.6)) : 0, m3 = s > 2, z = phone();
    if (onMap > .01) {
      const lowk = Math.min((W - 24) / F.w, H * .6 / F.h), kk = z && m3 ? lowk : map.k, M = m3 ? 3 : 0, ox = X[M][0] - MX[0] * kk, oy = Y[M][0] - MY[0] * kk, C = Math.cos(23 * Math.PI / 180);
      /* the grid of an atlas page, with its degrees */
      cx.globalAlpha = onMap; cx.strokeStyle = K.grid; cx.lineWidth = 1; cx.beginPath(); const L = z ? 0 : W * .455; for (let g = 65; g <= 100; g += 5) { const x = Math.round(ox + (g - 68) * C * kk) + .5; if (x > L && x < W) { cx.moveTo(x, 0); cx.lineTo(x, H); } } for (let g = 5; g <= 40; g += 5) { const y = Math.round(oy + (37.2 - g) * kk) + .5; cx.moveTo(L, y); cx.lineTo(W, y); } cx.stroke();
      if (!m3) { cx.fillStyle = K.sea; cx.font = `400 ${z ? 11 : 13.5}px Anek`; cx.textAlign = 'right'; for (let g = 10; g <= 35; g += 5) { const y = oy + (37.2 - g) * kk; if (y > 70 && y < H - 70) cx.fillText(g + '° N', W - 6, y - 4); } cx.textAlign = 'left'; if (!z) for (let g = 70; g <= 95; g += 5) { const x = ox + (g - 68) * C * kk; if (x > L) cx.fillText(g + '° E', x + 5, 80); }
        cx.fillStyle = K.sea; cx.font = `italic 400 ${z ? 13 : 20}px Anek`; cx.textAlign = 'center'; cx.fillText('Arabian', ox + 2.2 * kk, oy + 23.2 * kk); cx.fillText('Sea', ox + 2.2 * kk, oy + 23.2 * kk + (z ? 15 : 23)); cx.fillText('Bay of Bengal', ox + 18.6 * kk, oy + 22.4 * kk); }
cx.fillStyle = K.land; cx.globalAlpha = onMap; cx.beginPath(); for (const q of window.FINDER_LAND) { for (let i = 0; i < q.length; i += 2) cx[i ? 'lineTo' : 'moveTo'](ox + q[i] * kk, oy + q[i + 1] * kk); cx.closePath(); } cx.fill();
    }
    const dimAll = s > 2 ? 1 - .35 * ease(clip((s - 2.3) * 1.6)) * (z ? 1.9 : 1) : 1;
    for (let i = 0; i < N; i++) {
      const d = want[i] - lit[i]; if (Math.abs(d) > .01) { lit[i] += d * .16; moving = true; } else lit[i] = want[i];
      const w = rnd[i] * .34, t = ease(clip((f - w) / .66)), swing = Math.sin(t * Math.PI) * (rnd[i] - .5) * 60;
      const x = X[a][i] + (X[a + 1][i] - X[a][i]) * t + swing, y = Y[a][i] + (Y[a + 1][i] - Y[a][i]) * t - Math.abs(swing) * .5; let r = R[a][i] + (R[a + 1][i] - R[a][i]) * t; if (r < .05) continue;
      let l = lit[i]; const go = clip((t0 - 250 - Math.hypot(MX[i] - 9, MY[i] - 10) * 42) / 420); if (go < 1) moving = true; l *= go; const flat = s > .55 && s < 1.5;
      if (flat) l = open.has(G[i]) ? Math.max(l, 3 * clip((.5 - Math.abs(s - 1)) * 4)) : 0;
      if (hover >= 0 && S[i] === hover && s < .3) r *= 1.3;
      cx.globalAlpha = dimAll; if (l > .06) { cx.fillStyle = K.on; if (s < 1 || s > 2.3) r *= .62 + .62 * Math.min(1, l / 3); else if (s < 1.5) r *= 1; } else { cx.fillStyle = flat ? K.idle : K.off; if (s < .55 || s > 2.3) r *= .8; }
      cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fill();
    }
    /* state names, lettered on the map */
    if (s < .6) { cx.globalAlpha = clip(1 - s * 2.4); cx.textAlign = 'center'; cx.font = `400 ${z ? 11.5 : 17}px Anek`; cx.lineJoin = 'round'; cx.lineWidth = z ? 3 : 4.5; cx.strokeStyle = K.halo; cx.fillStyle = K.ink; for (const [n, lon, lat, small] of NAMES) { if (z && small) continue; const x = map.x + (lon - 68) * Math.cos(23 * Math.PI / 180) * map.k, y = map.y + (37.2 - lat) * map.k; cx.strokeText(n, x, y); cx.fillText(n, x, y); } }
    cx.textAlign = 'left';
    const c1 = clip(1 - Math.abs(s - 1) * 3.2); if (c1 > 0) { cx.globalAlpha = c1; for (const c of cells) { const q = F.groups[c.q]; cx.fillStyle = open.has(c.q) ? K.on : K.ink; cx.font = z ? '400 12.5px Anek' : '400 17px Anek'; cx.fillText(q[1], c.x, c.y, cellw - (z ? 7 : 14)); if (!z) { cx.fillStyle = K.soft; cx.font = '400 14.5px Anek'; cx.fillText(`${q[3]} ${q[3] === 1 ? 'college' : 'colleges'}`, c.x, c.y + 17); } } }
    const c2 = clip(1 - Math.abs(s - 2) * 3.2); if (c2 > 0) { cx.globalAlpha = c2; ['Worth a try', 'Good chance', 'Safe'].forEach((n, j) => { const b = bars[j]; if (!b) return; cx.fillStyle = K.ink; cx.fillRect(b.x, b.y + 5, (z ? W - 36 : W * .54) / 3 * .84, 1); cx.font = `600 ${z ? 16.5 : 21}px Anek`; cx.fillText(j === 1 && window.SKY_MID ? window.SKY_MID[0] : n, b.x, b.y + (z ? 27 : 34)); cx.fillStyle = K.soft; cx.font = `400 ${z ? 14.5 : 17}px Anek`; cx.fillText(j === 1 && window.SKY_MID ? window.SKY_MID[1] : ['12 to 40%', '40 to 85%', '85% or more'][j], b.x, b.y + (z ? 45 : 56)); const up = Math.ceil(cols[j].length / b.per) * b.gap; cx.fillStyle = K.ink; cx.font = `400 ${z ? 31 : 46}px Anek`; cx.fillText(b.n.toLocaleString('en-IN'), b.x, b.y - up - (z ? 8 : 12)); }); }
    if (pin >= 0 && s > 2.4 && !z) { const p = clip((s - 2.4) * 2.5), x = X[3][pin], y = Y[3][pin]; cx.globalAlpha = p; cx.strokeStyle = K.ink; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, 9 + 16 * (1 - ease(p)), 0, 7); cx.stroke(); cx.fillStyle = K.ink; cx.beginPath(); cx.arc(x, y, 4, 0, 7); cx.fill(); }
    if (legend) legend.style.opacity = clip(1 - s * 3);
    cx.globalAlpha = 1; if (moving) wake();
  }
  const wake = () => { if (!awake && cv.getBoundingClientRect().bottom > 0) awake = requestAnimationFrame(draw); };
  window.Sky = { box: () => ({ left: map.x, top: map.y, right: map.x + F.w * map.k, bottom: map.y + F.h * map.k, w: W, h: H }), pins() {}, groups: F.groups, key: (tab, i) => at.get(tab + ':' + i), twin: k => { const t = F.groups[G[k]]?.[0]; return t === 'JOSAA' ? at.get('CSAB:' + I[k]) : t === 'CSAB' ? at.get('JOSAA:' + I[k]) : undefined; },
    set(levels, by, n, groups, sure) { want.fill(0); for (const [k, v] of levels) want[k] = v; cols = by; counts = n; open = new Set(groups); if (sure != null) pin = sure; group(); if (STILL) lit.set(want); wake(); },
    tip(x, y) { if (s > .25) return null; let b = -1, m = 260; for (let i = 0; i < N; i++) { const q = (X[0][i] - x) ** 2 + (Y[0][i] - y) ** 2; if (q < m) { m = q; b = i; } } if (b < 0) { hover = -1; return null; } const st = S[b], seen = new Set(), on = new Set(), by = new Set(); for (let i = 0; i < N; i++) if (S[i] === st) { const k = X[0][i] + '|' + Y[0][i]; seen.add(k); if (want[i] >= 1) on.add(k); if (G[i] >= 0) by.add(G[i]); } if (hover !== st) { hover = st; wake(); } return { state: F.states[st], all: seen.size, on: on.size, by: [...by] }; }, untip() { if (hover >= 0) { hover = -1; wake(); } },
    scroll(v) { if (v !== s) { s = v; wake(); } }, resize() { layout(); wake(); }, at: (x, y) => { let b = -1, m = 160; if (s > .3) return -1; for (let i = 0; i < N; i++) { const q = (X[0][i] - x) ** 2 + (Y[0][i] - y) ** 2; if (q < m) { m = q; b = i; } } return b < 0 ? -1 : S[b]; }, states: F.states, wake };
  addEventListener('theme', e => { K = e.detail ? DARK : LIGHT; wake(); }); layout(); addEventListener('resize', () => window.Sky.resize()); document.fonts?.ready.then(wake); wake();
})();

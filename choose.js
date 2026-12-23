/* Which college is best for you, out of the ones you can reach. No page code here, so the tests can run it on its own.
   ctx: { E engine, C money, R rank, P places, D josaa data, M counselling files, p student, w wishes } */
(function (root) {
  'use strict';
  const JOS = { NIT: 1, IIT: 1, CSAB: 1 }, family = t => JOS[t] ? 'JOSAA' : t === 'WBJEE_JEE' ? 'WBJEE' : t, home = t => JOS[t] ? 'JOSAA' : t;
  const PARTS = ['branch', 'jobs', 'stand', 'back', 'cost', 'home'], WEIGHTS = { branch: 5, jobs: 3, stand: 5, back: 3, cost: 1, home: 1 }, TOP = 400000, TIE = 3;
  /* A usual yearly fee where the state prints only a range, to stand in for a college with no figure on file. */
  const USUAL = { KCET: n => /^Government/.test(n) ? 47100 : 120320, TNEA: n => /Government/.test(n) ? 12000 : /^(Annamalai University|Central |Indian Institute|School of)/.test(n) ? null : 60000 };
  const clip = v => Math.max(0, Math.min(100, v));

  function indexOf(ctx, tab, inst) {
    const t = home(tab), map = (ctx._ix ||= {})[t] ||= new Map((t === 'JOSAA' ? ctx.D.inst.map(x => x[0]) : ctx.M[t].inst).map((n, i) => [n, i])); return map.get(inst);
  }
  function km(a, b) {
    const r = Math.PI / 180, x = Math.sin((b[2] - a[2]) * r / 2) ** 2 + Math.cos(a[2] * r) * Math.cos(b[2] * r) * Math.sin((b[3] - a[3]) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x));
  }
  /* A state's middle, when the district isn't known. */
  function middle(ctx, state) {
    return (ctx._mid ||= {})[state] ||= (a => a.length ? [state, '', a.reduce((s, d) => s + d[2], 0) / a.length, a.reduce((s, d) => s + d[3], 0) / a.length] : 0)(ctx.P.d.filter(d => d[0] === state));
  }
  /* How far the college is, and whether that rests on districts at both ends. */
  function distance(ctx, o) {
    const { p, P } = ctx, mine = P.d.find(d => d[0] === p.lives && d[1] === p.district), from = mine || (p.lives && middle(ctx, p.lives)); if (!from) return null;
    const i = P.at[home(o.tab)]?.[indexOf(ctx, o.tab, o.inst)] ?? -1, to = i >= 0 ? P.d[i] : middle(ctx, o.state); if (!to) return null;
    return { km: km(from, to), exact: !!mine && i >= 0, place: i >= 0 ? to[1] : '', state: to[0] };
  }
  /* One year's bill: what you pay in the first year, and a fair yearly figure to compare on. */
  function bill(ctx, o) {
    const f = ctx.E.fee(ctx.C, o, ctx.p), free = o.best?.extra === 'TFW';
    if (!f) { const u = USUAL[o.tab]?.(o.inst) ?? ctx.E.usual(ctx.C, o, ctx.p)?.v; return { f: null, free, first: free ? null : u ?? null, year: free ? 20000 : u ?? null, est: true }; }
    const four = /₹([\d,]+) over four years/.exec(f.covers), mid = (f.lo + f.hi) / 2, year = four ? +four[1].replace(/,/g, '') / 4 : mid;
    return { f, free, first: free ? f.lo * 0.2 : f.lo, year: free ? year * 0.2 : year, est: false };
  }
  /* What the degree costs, what graduates earn, and what is left. pay is what the college filed (kind 'filed'), its own average ('avg'), or our
     estimate from its standing ('est'). Two thirds of the estimates come within 25% of the real figure, so they are shown as a range.
     gain is five years of that pay, less the fee for the whole degree, before tax and living costs. */
  const WORK = 5;
  function value(ctx, o) {
    const b = bill(ctx, o), years = o.years === 5 ? 5 : 4, fee = b.year == null ? null : Math.round(b.year * years), y = ctx.E.pay(ctx.C, o), a = ctx.E.avg(ctx.C, o), t = home(o.tab), v = ctx.R.stand[t]?.[indexOf(ctx, o.tab, o.inst)] ?? -1;
    let pay = null, kind = '', batch = '', jump = 0;
    /* A filed figure that nearly doubled within three years is not trusted. The lowest of the three is used, and the page says so. */
    if (y) { let l = y.b.at(-1); if (y.jump) { jump = l[1]; l = y.b.slice(-3).reduce((m, q) => q[1] < m[1] ? q : m); if (l[1] === jump) jump = 0; } pay = l[1]; kind = 'filed'; batch = l[0]; } else if (a) { const l = a.b.at(-1); pay = l[2]; kind = 'avg'; batch = l[0]; } else if (v >= 0) { pay = 2e5 * 11 ** (v / 100); kind = 'est'; }
    return { fee, feeEst: b.est, years, pay, kind, batch, jump, lo: kind === 'est' ? pay * 0.75 : pay, hi: kind === 'est' ? pay * 1.3 : pay, gain: pay == null || fee == null ? null : WORK * pay - fee, months: pay == null || fee == null ? null : fee / pay * 12 };
  }
  /* Pay and standing run from IIT Bombay to the weakest college in the country, so the few colleges one student chooses between sit
     close together on them. SPAN points of the national scale are worth a full 100 here, whoever the student is, counted down from the
     best college they have some chance at. The step has to be the same size for everybody: when it was stretched to fit the options, adding
     BITS to a list squeezed all the others together and made HBTU overtake DTU. Now adding a college never changes the order of the rest. */
  const SPAN = 30, GAIN = 60;      // GAIN: the same idea for the return, ₹60 lakh over five years
  function calibrate(ctx, options) {
    const { R, w } = ctx; ctx.best = { jobs: 0, stand: 0, back: -1e9 };
    for (const o of options) {
      if ((o.chance ?? (o.best.in ? 0.5 : 0)) < 0.05 || (w.branches.length && !w.others && !w.branches.includes(o.branch)) || (!w.degrees && !plainDegree(o))) continue;
      const i = indexOf(ctx, o.tab, o.inst), t = home(o.tab); ctx.best.jobs = Math.max(ctx.best.jobs, R.jobs[t]?.[i] ?? 0); ctx.best.back = Math.max(ctx.best.back, value(ctx, o).gain ?? -1e9); ctx.best.stand = Math.max(ctx.best.stand, (R.stand[t]?.[i] ?? 0) + seatOf(ctx, o));
    }
    return ctx;
  }
  /* How wanted this very seat is, next to its own college. A new side branch must not borrow the college's name. */
  const seatOf = (ctx, o) => o.at ? ctx.R.seat?.[home(o.tab)]?.[o.at[0]]?.[o.at[1]] ?? 0 : 0;
  const stretch = (ctx, k, v) => ctx.best ? 100 - 100 * (ctx.best[k] - v) / SPAN : v;
  /* The return as a score. Where the fee is not known, a usual ₹1.5 lakh a year stands in. With no package to go on, it counts as a weak one. */
  function backOf(ctx, v) {
    const gain = v.gain ?? (v.pay == null ? 5e5 : WORK * v.pay - 150000 * v.years), top = ctx.best?.back > -1e9 ? ctx.best.back : gain;
    return { s: 100 - (top - gain) / (GAIN * 1e3), raw: gain, est: v.kind !== 'filed' || v.feeEst, none: v.gain == null, v };
  }
  /* Six scores, joined by the student's own weights. 100 is the best on offer, and pay, standing and cost may fall below 0, so that a
     very weak or very costly college is not treated like a merely poor one. est marks a score that stands in for a missing figure. */
  function score(ctx, o) {
    const { R, w } = ctx, i = indexOf(ctx, o.tab, o.inst), t = home(o.tab), n = w.branches.indexOf(o.branch), b = bill(ctx, o), v = value(ctx, o), d = distance(ctx, o), W = w.weights || WEIGHTS;
    const own = seatOf(ctx, o), stand = R.stand[t]?.[i] ?? -1, jobs = R.jobs[t]?.[i] ?? -1, kind = R.kind[t]?.[i] ?? '0', nirf = R.nirf[t]?.[o.inst] || 0;
    const parts = {
      branch: w.branches.length ? { s: n < 0 ? 0 : 100 * 0.85 ** n, n } : { s: R.branch[o.branch] ?? 60, n: -1, est: true },
      jobs: { s: jobs < 0 ? stretch(ctx, 'jobs', 30) : stretch(ctx, 'jobs', jobs), raw: jobs, est: kind === '0', none: jobs < 0, avg: kind === '1' },
      stand: { s: stretch(ctx, 'stand', (stand < 0 ? 30 : stand) + own), raw: stand, own, est: stand < 0 || R.bypay.includes(o.inst), none: stand < 0, bypay: R.bypay.includes(o.inst), nirf },
      cost: { s: b.year == null ? 60 : Math.max(-50, 100 * (1 - b.year / TOP)), est: b.est, none: b.year == null, bill: b },
      back: backOf(ctx, v),
      home: d ? { s: clip(100 - 24 * Math.log(1 + d.km / 60)), est: !d.exact, d } : null,
    };
    let sum = 0, all = 0; for (const k of PARTS) { const x = parts[k]; if (x && W[k]) { sum += W[k] * x.s; all += W[k]; } }
    /* Ranked by return: the gain in lakhs decides, and the usual score only settles ties. */
    if (w.by === 'return') { const g = v.gain; return { o, parts, total: (g == null ? -50 : g / 1e5) + (all ? sum / all : 0) / 1000, chance: o.chance ?? (o.best.in ? 0.5 : 0) }; }
    return { o, parts, total: all ? sum / all : 0, chance: o.chance ?? (o.best.in ? 0.5 : 0) };
  }
  function plainDegree(o) { return o.years === 4 && !/Science|Planning|Design|Architecture/.test(o.degree); }
  /* Why an option is left out, or ''. Chance comes last, so the counts say what the student's own wishes removed. */
  function barred(ctx, x, floor) {
    const { w, p } = ctx, o = x.o, b = x.parts.cost.bill, h = x.parts.home;
    if (w.branches.length && !w.others && x.parts.branch.n < 0) return 'branch';
    if (!w.degrees && !plainDegree(o)) return 'degree';
    if (x.chance < floor) return 'chance';
    if (w.budget && b.first != null && b.first > w.budget) return 'budget';
    if (w.budget && w.known && b.first == null) return 'nofee';
    if (w.far === 'state' && p.lives && o.state !== p.lives) return 'far';
    if (+w.far && h && h.d.km > +w.far) return 'far';
    return '';
  }
  const better = (a, b) => Math.round((b.total - a.total) * 1e6) || b.parts.stand.raw - a.parts.stand.raw || b.chance - a.chance || a.o.inst.localeCompare(b.o.inst);

  /* The ranked colleges. One line per college, on its best branch, with the other branches under it. */
  function rank(ctx, options, floor = ctx.w.floor ?? 0.4) {
    const out = {}, pass = [], seat = new Map();
    for (const o of [...options].sort((a, b) => (a.tab === 'CSAB') - (b.tab === 'CSAB'))) {
      const x = score(ctx, o), why = barred(ctx, x, floor); if (why) { out[why] = (out[why] || 0) + 1; continue; }
      const k = [family(o.tab), o.inst, o.prog, o.years].join('|'), had = seat.get(k);       // the same seat in JoSAA and again in CSAB: JoSAA comes first
      if (had) had.csab = x.chance; else { seat.set(k, x); pass.push(x); }
    }
    const by = new Map();
    for (const x of pass.sort(better)) { const k = family(x.o.tab) + '|' + x.o.inst, g = by.get(k); g ? g.also.push(x) : by.set(k, { ...x, also: [] }); }
    return { list: [...by.values()], out, seats: pass.length };
  }
  /* What a counsellor would hand over: a few seats worth a try, the good chances, and the safe ones, each best first. */
  const TIERS = { reach: [0.12, 0.4], likely: [0.4, 0.85], safe: [0.85, 2] };
  function tiers(ctx, options, everything) {
    /* The same seat can come up in JoSAA and again in CSAB. Show it once, where the chance is better, and remember the other. */
    const once = new Map(), odd = o => o.chance ?? (o.best.in ? 0.5 : -1);
    for (const o of options) { const k = [family(o.tab), o.inst, o.prog, o.years].join('|'), had = once.get(k); if (!had) once.set(k, o); else if (odd(o) > odd(had)) once.set(k, { ...o, other: { tab: had.tab, chance: had.chance } }); else once.set(k, { ...had, other: { tab: o.tab, chance: o.chance } }); }
    const out = {}, r = {}; for (const [k, [lo, hi]] of Object.entries(TIERS)) { const a = rank(ctx, [...once.values()].filter(o => { const c = o.chance ?? (o.best.in ? 0.5 : -1); return c >= lo && c < hi; }), 0); r[k] = a.list; for (const y in a.out) out[y] = (out[y] || 0) + a.out[y]; }
    /* One line per college. It sits in the safest group whose seat is about as good as its best one, and its other branches go under it. */
    const by = new Map(); for (const k of ['safe', 'likely', 'reach']) for (const x of r[k]) { const id = family(x.o.tab) + '|' + x.o.inst; by.set(id, [...(by.get(id) || []), { k, x }]); }
    for (const a of by.values()) if (a.length > 1) { const best = Math.max(...a.map(y => y.x.total)), keep = a.find(y => y.x.total >= best - 4); keep.x.also = [...a.filter(y => y !== keep).flatMap(y => [y.x, ...y.x.also]), ...keep.x.also].sort(better); for (const y of a) if (y !== keep) r[y.k] = r[y.k].filter(z => z !== y.x); }
    /* A long shot is only worth naming if it beats what the student can already count on. */
    const sure = Math.max(-1e9, ...[...r.likely, ...r.safe].map(x => x.total)); if (!everything) r.reach = r.reach.filter(x => x.total > sure - 12);
    return { ...r, out };
  }
  /* How close an option comes to the best one, from 100 down. Scores have no fixed top, so only the distance means anything. */
  const match = (total, best) => Math.round(100 * Math.exp(Math.min(0, total - best) / 60));
  /* The best seat to count on, and harder ones only where they are better than that. */
  function picks(ctx, options) {
    const { list } = rank(ctx, options.filter(o => o.chance != null), 0.05), all = list.flatMap(g => [g, ...g.also]).sort(better), a = [];
    const first = (lo, hi, k) => { const x = all.find(y => y.chance >= lo && y.chance < hi); if (x && !a.some(y => y.x.total + 2 > x.total)) a.push({ k, x }); };                 // a harder seat has to be clearly better to be worth naming
    first(0.85, 2, 'safe'); first(0.4, 0.85, 'likely'); first(0.05, 0.4, 'reach'); return a.reverse();
  }
  /* The first few choices of a counselling's list, in the order they should be filled in. The full list is made in premium/, which never goes online. */
  const order = (a, b) => (b.total + TIE * (1 - b.chance)) - (a.total + TIE * (1 - a.chance)) || better(a, b);      // when two are about equal, the harder one goes first: trying it costs nothing
  const FREE = 6;      // a list this short is given away whole
  function preview(ctx, options, n = 3) { const a = options.filter(o => !o.note).map(o => score(ctx, o)).filter(x => !barred(ctx, x, 0.05)).sort(order), whole = a.length <= FREE; return { first: whole ? a : a.slice(0, n), total: a.length, whole }; }
  const api = { PARTS, WEIGHTS, family, calibrate, score, rank, tiers, match, picks, preview, order, barred, value, distance, bill };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Chooser = api;
})(typeof window !== 'undefined' ? window : globalThis);

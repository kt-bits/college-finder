/* College finder engine. No page code here, so the tests can run it on its own. */
(function (root) {
  'use strict';
  const NE = ['Arunachal Pradesh', 'Assam', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Sikkim', 'Tripura'];
  const ISLES = ['Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep'];

  /* Who may use a seat pool. "home" is the state where Class 12 was FIRST taken, not where the family lives. */
  function quotaOpen(q, inst, instState, home) {
    if (q === 'AI') return true;
    if (!home) return false;
    if (/Ghani Khan/.test(inst)) return NE.includes(home) ? q === 'HS' : q === 'OS';
    if (/National Institute of Technology Goa/.test(inst)) return q === (home === 'Goa' ? 'GO' : ISLES.includes(home) ? 'HS' : 'OS');
    if (/National Institute of Technology, Srinagar/.test(inst)) return q === (home === 'Jammu and Kashmir' ? 'JK' : home === 'Ladakh' ? 'LA' : 'OS');
    let mine = instState === home;
    if (/National Institute of Technology Puducherry/.test(inst) && home === 'Andaman and Nicobar Islands') mine = true;
    if (/National Institute of Technology Delhi/.test(inst) && home === 'Chandigarh') mine = true;
    return mine ? q === 'HS' : q === 'OS';
  }

  /* The rank that a pool is filled on. CSAB prints common ranks for every category. */
  function rankFor(cat, p, sys) {
    const s = sys === 'IIT' ? 'adv' : 'main', pwd = / \(PwD\)$/.test(cat), base = cat.replace(' (PwD)', '');
    if (base !== 'OPEN' && base !== p.cat) return null;
    if (pwd && !p.pwd) return null;
    if (sys === 'CSAB') return p.main || null;
    if (pwd) return (base === 'OPEN' ? p[s + 'Pwd'] : p[s + 'CatPwd']) || null;
    return (base === 'OPEN' ? p[s] : p[s + 'Cat']) || null;
  }

  /* Share of past movements that would still have let this rank in. */
  function chance(rank, centre, spread, P) {
    const x = Math.log(rank / centre), n = spread.length;
    if (x < spread[0]) return 1;
    if (x > spread[n - 1]) return 0;
    let i = 1; while (i < n - 1 && spread[i] < x) i++;
    const a = spread[i - 1], b = spread[i], t = b > a ? (x - a) / (b - a) : 0.5;
    return 1 - (P[i - 1] + Math.max(0, Math.min(1, t)) * (P[i] - P[i - 1]));
  }
  function quantile(spread, P, q) {
    let i = 1; while (i < P.length - 1 && P[i] < q) i++;
    return spread[i - 1] + (q - P[i - 1]) / (P[i] - P[i - 1]) * (spread[i] - spread[i - 1]);
  }

  /* Rules that close a whole system, with the reason. An empty list means open. */
  function blocks(p, sys) {
    const out = [], low = p.cat === 'SC' || p.cat === 'ST' || p.pwd, need = low ? 65 : 75;
    if (p.pct && p.pct < need && !p.top20) out.push(`Class 12 marks are below ${need}%. You need ${need}%, or a place in your board's top 20 percentile.`);
    if (sys === 'IIT') {
      if (p.passed && p.passed < 2026) out.push('For JEE Advanced 2027 you must have first taken Class 12 in 2026 or 2027.');
      if (p.iitBefore) out.push('Anyone who has already joined an IIT or IISc is barred.');
      if (p.born) { const lim = low ? '1997-10-01' : '2002-10-01'; if (p.born < lim) out.push(`You must be born on or after 1 October ${lim.slice(0, 4)}.`); }
    } else if (p.passed && p.passed < 2025) out.push('JEE Main 2027 should accept only Class 12 years 2025, 2026 and 2027, going by the 2026 rule. Check the 2027 bulletin.');
    return out;
  }

  /* One common yardstick for "hard to get": the open, all-gender closing rank, whoever is looking. */
  function demand(D, rows) {
    const w = new Map();
    for (const r of rows) if (D.cats[r[3]] === 'OPEN' && !r[4]) { const k = r[0] + ':' + r[1], home = ['HS', 'GO', 'JK', 'LA'].includes(D.quotas[r[2]]), o = w.get(k); if (!o || (o.home && !home)) w.set(k, { home, v: r[r.length - 1] }); }
    return w;
  }

  /* Every branch and college the student can reach, best pool first. tab: IIT, NIT or CSAB. */
  function find(D, p, tab) {
    const csab = tab === 'CSAB', rows = csab ? D.csab : D.rows, sp = csab ? D.csabSpread : D.spread, map = new Map(), want = (D._want ||= {})[csab] ||= demand(D, rows);
    if (blocks(p, tab === 'IIT' ? 'IIT' : 'NIT').length) return [];
    for (const r of rows) {
      const inst = D.inst[r[0]], iit = inst[1] === 'IIT';
      if (!csab && iit !== (tab === 'IIT')) continue;
      if (/Architecture|Planning/.test(D.prog[r[1]][2])) continue;      // B.Arch and B.Planning fill on the ranks of other papers, which nobody types in here
      if (r[4] && p.sex !== 'F') continue;
      const cat = D.cats[r[3]], q = D.quotas[r[2]];
      const rank = rankFor(cat, p, csab ? 'CSAB' : iit ? 'IIT' : 'NIT');
      if (!rank || !quotaOpen(q, inst[0], inst[2], p.home)) continue;
      const s = r[5] >= 0 ? sp[r[5]] : null, hist = r.slice(8), k = hist[hist.length - 1];
      const pool = { cat, quota: q, women: !!r[4], rank, close: k, closeYear: D.now, in: rank <= k, centre: r[6], round1: r[7], hist,
        chance: s ? chance(rank, r[6], s, D.p) : null,
        lo: s ? Math.max(1, Math.round(r[6] * Math.exp(quantile(s, D.p, 0.1)))) : null, hi: s ? Math.round(r[6] * Math.exp(quantile(s, D.p, 0.9))) : null };
      const pr = D.prog[r[1]], id = [tab, inst[0], pr[0], pr[1], pr[2]].join('|');
      let o = map.get(id);
      if (!o) map.set(id, o = { id, tab, at: [r[0], r[1]], inst: inst[0], kind: inst[1], state: inst[2], prog: D.prog[r[1]][0], years: D.prog[r[1]][1], degree: D.prog[r[1]][2], branch: D.prog[r[1]][3], pools: [], want: want.get(r[0] + ':' + r[1])?.v ?? Infinity });
      o.pools.push(pool);
    }
    const all = [...map.values()];
    return best(all);
  }
  function best(all) {
    for (const o of all) { o.pools.sort((a, b) => (b.chance ?? -1) - (a.chance ?? -1) || b.in - a.in); o.best = o.pools[0]; o.chance = o.best.chance; }
    return all;
  }
  /* ---------- State and institute counsellings (app/data/*.js) ---------- */

  /* What makes someone a home candidate: the Class 12 state, the state the family lives in, or either. */
  const HOME = { KCET: 'any', WBJEE: 'lives', MHTCET: 'any', TNEA: 'any', KEAM: 'any', APEAPCET: 'any', TGEAPCET: 'any', ACPC: 'home', UPTAC: 'any', HBTU: 'any', MMMUT: 'any', JACDELHI: 'home', GGSIPU: 'home', MPDTE: 'lives', JACCHD: 'home', OJEE: 'any', CENTAC: 'lives', UGEAC: 'lives', BCECE: 'lives', JKCET: 'lives', CGDTE: 'lives', JCECEB: 'lives', HPTU: 'lives', HSTES: 'any', PUNJAB: 'any', ASSAM: 'lives' };
  const mySet = (id, p) => (p.set && p.set[id]) || {};
  function isHome(S, p) {
    const s = mySet(S.id, p).home, r = HOME[S.id];
    if (!r) return false;
    if (s != null) return s;
    return r === 'any' ? p.home === S.state || p.lives === S.state : p[r] === S.state;
  }
  /* The state's own name for the student's category, where the two lists clearly mean the same thing. */
  function stateCat(S, p) {
    const c = mySet(S.id, p).cat; if (c && S.cats.includes(c)) return c;
    const same = { EWS: ['EWS', 'EW'], 'OBC-NCL': ['OBC-NCL', ...(S.score === 'JEEMAIN' || S.id === 'ICAR' ? ['OBC'] : [])], SC: ['SC'], ST: ['ST'] }[p.cat] || [];
    return same.find(x => S.cats.includes(x)) || S.open;
  }
  function quotaState(S, q, i, home, p) {
    const area = mySet(S.id, p).area;
    if (S.id === 'CSABNEUT') return [p.home, p.lives].some(h => h && (h === q || (q.startsWith('North East') && NE.includes(h)) || (/^Da/.test(q) && h === ISLES[0])));
    if (q === 'A') return true;
    if (S.id === 'MHTCET') return home && (q === 'S' || (!!area && (q === 'H') === (S.area[i] === area)));
    if (q === 'H' || q === 'S') return home;
    if (q === 'O') return !home;
    return home && area === q;                      // Puducherry's own regions
  }
  /* A Tamil Nadu mark out of 200 turned into a rank, from the 2026 list. */
  function marksToRank(m, table) {
    if (!m || !table) return 0;
    if (m >= table[0][0]) return table[0][1];
    for (let i = 1; i < table.length; i++) if (m >= table[i][0]) { const [a, x] = table[i - 1], [b, y] = table[i]; return Math.round(x + (a - m) / (a - b) * (y - x)); }
    return table[table.length - 1][1];
  }
  function chanceState(S, mine, centre, spread) {
    if (S.kind === 'rank') return chance(mine, centre, spread, S.p);
    const x = mine - centre, n = spread.length;     // higher is better: the share of movements that end at or below you
    if (x < spread[0]) return 0;
    if (x > spread[n - 1]) return 1;
    let i = 1; while (i < n - 1 && spread[i] < x) i++;
    const a = spread[i - 1], b = spread[i], t = b > a ? (x - a) / (b - a) : 0.5;
    return S.p[i - 1] + Math.max(0, Math.min(1, t)) * (S.p[i] - S.p[i - 1]);
  }
  /* How hard a seat is to get, on the counselling's own scale: the plain open pool, whoever is looking. */
  function demandState(S) {
    const w = new Map(), order = ['H', 'S', 'A', 'O'], low = S.kind === 'rank';
    for (const r of S.rows) {
      const v = r.slice(9).reduce((a, x) => x || a, 0), k = r[0] + ':' + r[1], q = order.indexOf(S.quotas[r[3]]);
      const at = (S.extras[r[5]] ? 100 : 0) + (S.open && S.cats[r[2]] !== S.open ? 50 : 0) + (r[4] ? 10 : 0) + (q < 0 ? 5 : q), o = w.get(k);
      if (!o || at < o.at) w.set(k, { at, v: low ? v : -v });
    }
    return w;
  }
  /* Every branch and college one state counselling could give this student. mine is a rank, percentile, score or mark. */
  function findState(S, p, mine) {
    if (!mine) return [];
    const map = new Map(), want = S._want ||= demandState(S), home = isHome(S, p), cat = stateCat(S, p), low = S.kind === 'rank', x = mySet(S.id, p).x || [], girls = new Set(S.women), top = S.max || 100, catMine = S.catrank ? p[S.score + 'c'] || 0 : mine;
    for (const r of S.rows) {
      const c = S.cats[r[2]], e = S.extras[r[5]];
      if (c !== S.open && c !== cat && !(S.id === 'CSABNEUT' && /^(UR|Open)/.test(c))) continue;
      if (p.sex !== 'F' && (r[4] || girls.has(r[0]))) continue;
      if (e && !x.includes(e) && !(e === 'PWD' && p.pwd)) continue;
      if (!quotaState(S, S.quotas[r[3]], r[0], home, p)) continue;
      const me = c === S.open ? mine : catMine; if (!me) continue;      // Bihar closes reserved seats on the rank inside the category
      const hist = r.slice(9), j = hist.reduce((a, v, i) => v ? i : a, 0), close = hist[j], s = r[6] >= 0 ? S.spread[r[6]] : null, at = q => low ? Math.max(1, Math.round(r[7] * Math.exp(q))) : Math.min(top, Math.max(0, +(r[7] + q).toFixed(S.kind === 'score' ? 0 : 2)));
      const pool = { cat: c, quota: S.quotas[r[3]], women: !!r[4], extra: e, rank: me, close, closeYear: S.years[j], in: low ? me <= close : me >= close, centre: r[7], hist, chance: s ? chanceState(S, me, r[7], s) : null };
      if (s) { const a = at(quantile(s, S.p, 0.1)), b = at(quantile(s, S.p, 0.9)); pool.lo = a; pool.hi = b; }
      const pr = S.prog[r[1]], id = [S.id, S.inst[r[0]], pr[0]].join('|'); let o = map.get(id);
      if (!o) map.set(id, o = { id, tab: S.id, at: [r[0], r[1]], inst: S.inst[r[0]], kind: '', state: S.state, prog: pr[0], years: /\b(5|five)[ -]?y|integrated|dual degree|m\.? ?tech/i.test(pr[0]) ? 5 : 4, degree: /^M\.? ?Sc/.test(pr[0]) ? 'Master of Science' : 'B. Tech', branch: pr[1], pools: [], note: (S.note || {})[r[0]] || '', want: want.get(r[0] + ':' + r[1])?.v ?? Infinity });
      o.pools.push(pool);
    }
    return best([...map.values()]);
  }
  const band = c => c == null ? 'unknown' : c >= 0.85 ? 'safe' : c >= 0.4 ? 'likely' : 'reach';

  /* Mistakes to catch in a choice list, in the order the student gave. */
  function checkList(list) {
    const w = [];
    const sure = list.findIndex(x => (x.chance ?? 0) >= 0.95);
    if (sure >= 0 && sure < list.length - 1) w.push({ at: sure, text: `Choice ${sure + 1} is almost certain, so the ${list.length - 1 - sure} below it will hardly ever be used. Move anything you like more above it.` });
    if (list.length && !list.some(x => (x.chance ?? 0) >= 0.85)) w.push({ at: -1, text: 'Nothing here is safe. Add a few seats with a chance of 85% or more, or you could end up with none.' });
    if (list.length && list.length < 10) w.push({ at: -1, text: `Only ${list.length} ${list.length === 1 ? 'choice' : 'choices'} so far. More choices never lower your chance of a better one above them.` });
    return w;
  }
  /* Fees and pay come from app/money.js. JoSAA and CSAB share one table, because the seats are at the same institutes. */
  const table = t => ['NIT', 'IIT', 'CSAB'].includes(t) ? 'JOSAA' : t;
  const plain = s => String(s).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
  /* A college can charge by course. Use the course's own fee if it is on file, otherwise the range.
     IITs and NITs waive tuition for SC, ST and disabled students and for family income under 1 lakh, and two thirds of it up to 5 lakh. */
  function fee(C, o, p) {
    const all = C.fee[table(o.tab)]?.[o.inst]; if (!all) return null;
    const own = all.filter(f => !f[6] || plain(f[6]) === plain(o.prog)), a = own.length ? own : all, two = a.every(f => f[1] >= 0), easy = two && (p.cat === 'SC' || p.cat === 'ST' || !!p.pwd), poor = two && !easy && ['IIT', 'NIT'].includes(o.kind) ? { a: 1, b: 2 / 3 }[p.income] || 0 : 0;
    const v = a.map(f => easy ? f[1] : Math.round(f[0] - poor * (f[0] - f[1]))), says = new Set(a.map(f => f[3])), about = C.covers[a[0][3]];
    return { lo: Math.min(...v), hi: Math.max(...v), session: a[0][2], covers: says.size > 1 ? about.replace(/, ₹[\d,]+ over four years/, '').replace(/\. This university collects.*/, '') : about, first: /^first-year/.test(about), checked: !!a[0][4], src: C.src[a[0][5]], reserved: easy, income: poor, seat: new Set(a.map(f => f[6])).size === 1 };
  }
  /* An average for a counselling that prints no fees, shown only where the college's own fee is not on file.
     A college that has left the counselling (it carries a note) sets its own fee, so the average says nothing about it. */
  function usual(C, o, p) { const u = C.usual?.[o.tab]; return u && !o.note && !fee(C, o, p) ? { v: u[0], n: u[1] } : null; }
  function pay(C, o) {
    const k = C.link[table(o.tab)]?.[o.inst]; if (!k) return null;
    const y = C.pay[k], m = y.b.map(b => b[1]); return { ...y, jump: Math.max(...m) / Math.min(...m) >= 1.8 ? y.b[0] : null };   // a filed figure that nearly doubles in two years deserves a warning
  }
  /* West Bengal colleges tell the state board an average, not a median. An average runs higher, so it never mixes with pay(). */
  function avg(C, o) {
    const b = !pay(C, o) && C.avg?.[o.tab.replace('_JEE', '')]?.[o.inst]; if (!b) return null;
    const m = b.map(x => x[2]); return { b, jump: Math.max(...m) / Math.min(...m) >= 1.8 ? b[0] : null };
  }
  const api = { fee, usual, pay, avg, NE, HOME, isHome, stateCat, quotaState, marksToRank, findState, quotaOpen, rankFor, chance, quantile, blocks, find, band, checkList };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);

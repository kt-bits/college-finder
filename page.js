(function () {
  'use strict';
  const D = window.FINDER_DATA, G = window.FINDER_DIR, E = window.Engine, M = window.FINDER_MORE = window.FINDER_MORE || {}, C = window.FINDER_MONEY || { pay: {}, avg: { WBJEE: {} }, link: {}, fee: {}, covers: [], src: [], rule: {} }, X = window.Chooser, RANK = window.FINDER_RANK, PLACES = window.FINDER_PLACES, $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/\x92/g, "'").replace(/\u00e2 /g, ' ').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const num = n => Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const JEE = ['main', 'mainCat', 'adv', 'advCat', 'mainPwd', 'mainCatPwd', 'advPwd', 'advCatPwd'], OWN = ['BITSAT', 'IAT', 'ICAR', 'KCET', 'WBJEE', 'MHTCET', 'TNEA', 'TNEAm', 'KEAM', 'APEAPCET', 'TGEAPCET', 'ACPC', 'CENTAC', 'UGEAC', 'UGEACc', 'BCECE', 'BCECEc', 'JKCET', 'CGDTE', 'JCECEB', 'HPTU', 'PUNJAB', 'ASSAM'];
  const FIELDS = [...JEE, ...OWN, 'cat', 'sex', 'home', 'lives', 'pct', 'passed', 'top20', 'pwd', 'born', 'iitBefore', 'district', 'income'];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window: keep going */ } } };
  const STATES = G.states.map(s => s.n).sort(), MARKS = G.marks, META = Object.fromEntries(G.meta.map(m => [m.id, m]));
  const opt = (a, first) => (first ? `<option value="">${first}</option>` : '') + a.map(x => `<option>${esc(x)}</option>`).join('');
  $('#home').innerHTML = opt(STATES, 'Choose a state'); $('#lives').innerHTML = opt(STATES, 'Same as Class 12 state');
  $('#fb').innerHTML = opt([...new Set(D.prog.map(p => p[3]).concat(G.branches))].sort(), 'Any branch');
  $('#fs').innerHTML = opt(STATES, 'Any state'); $('#fk').innerHTML = opt(['NIT', 'IIIT', 'Other central'], 'Any type');
  $('#made').textContent = new Date(D.made + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  const GROUPS = [...new Set(D.prog.map(p => p[3]).concat(G.branches))].sort();
  $('#w-branches').innerHTML = GROUPS.map(g => `<button type="button" class="chip" data-branch="${esc(g)}" aria-pressed="false">${esc(g)}</button>`).join('');
  const JOSAA = { NIT: 'JoSAA: NITs, IIITs and others', IIT: 'JoSAA: IITs', CSAB: 'CSAB special rounds' }, name = id => JOSAA[id] || META[id]?.name || id;
  const EXTRA = { TFW: 'Tuition-fee-waiver seats, if family income is under the limit', PWD: 'Disability certificate of 40% or more', DEF: "Defence family", FF: "Freedom fighter's family", KM: 'Kashmiri migrant', SGC: 'Single girl child', RUR: 'Rural: Classes 1 to 10 in a rural area', KAN: 'Kannada medium: Classes 1 to 10', KKR: 'Kalyana Karnataka region (371J)', NCC: 'NCC certificate', GSS: 'Government-school student', MSP: 'Sports quota', BR: 'Border area', RT: 'Family affected by riots or terrorism' };
  const EX = { TFW: 'fee waiver', PWD: 'disability', DEF: 'defence', FF: 'freedom fighter', KM: 'Kashmiri migrant', SGC: 'single girl child', RUR: 'rural', KAN: 'Kannada medium', KKR: 'Kalyana Karnataka', NCC: 'NCC', GSS: 'government school', MSP: 'sports', BR: 'border area', RT: 'riot or terrorism affected' };
  const CATS = { DSC: 'Deprived SC', 'SC/ST': 'SC or ST', 'OBC/MOBC': 'OBC or MOBC', STP: 'ST (Plains)', STH: 'ST (Hills)', KOCH: 'Koch-Rajbongshi', TAIAHOM: 'Tai-Ahom', CHUTIYA: 'Chutia', MATAK: 'Matak', MORAN: 'Moran', TGLC: 'Tea garden labour community', EXTGLC: 'Ex-tea garden labour community', OM: 'Open Merit', ST1: 'ST-1', ST2: 'ST-2', RBA: 'Resident of Backward Area', 'ALC/IB': 'Line of control or border area', GEN: 'General', GM: 'General Merit', OPEN: 'Open', Open: 'Open', OC: 'Open (OC)', UR: 'Unreserved', ALL: 'Open to all', SM: 'State Merit', EW: 'EWS', EZ: 'Ezhava', MU: 'Muslim', BH: 'Other Backward Hindu', LA: 'Latin Catholic and Anglo-Indian', DV: 'Dheevara', VK: 'Viswakarma', KN: 'Kusavan', BX: 'Other Backward Christian', KU: 'Kudumbi', S1: 'SC, list A (S1)', S2: 'SC, list B (S2)', S3: 'SC, list C (S3)', S4: 'SC, list C second pool (S4)', 1: 'Category 1', VJ: 'VJ/DT', NT1: 'NT-B', NT2: 'NT-C', NT3: 'NT-D', SCA: 'SC Arunthathiyar', BCM: 'BC Muslim', MBC: 'MBC', EBC: 'EBC', BT: 'Backward Tribes' };
  const catName = c => CATS[c] || c;

  const PAGES = {
    BEST: ['Best for you', 'Every college you can reach, in one order, scored on what matters to you.'],
    RESULTS: ['All results', 'Every branch and college you are allowed to apply for, one counselling at a time. Narrow it down with the filters.'],
    LIST: ['My lists', 'One choice list for each counselling, ready to print.'],
    EXAMS: ['Exams', '2027 dates, and how every state, university and national route admits.'],
    COLLEGES: ['Colleges', `${num(G.colleges.length)} engineering colleges and how each one admits.`],
    RULES: ['Fee help', 'Scholarships, fee waivers, and what happens in special cases.'],
    TRUST: ['How sure is this?', 'How the chances did when we tested them on past years.'] };
  const fromHash = () => { const h = location.hash.slice(1).toUpperCase(); return PAGES[h] ? h : ''; };
  let tab = fromHash() || store.get('tab3', 'BEST'), pick = store.get('pick', 'ALL'), list = store.get('list2', []), set = store.get('set', {}), limit = 60, cache = {};
  const saved = store.get('me', {});
  /* What the student wants. Kept apart from who the student is, because it changes the order and never the odds. */
  const wish = { branches: [], budget: 0, far: '', floor: 0.4, others: false, degrees: false, known: false, ...store.get('wish', {}), weights: { ...X.WEIGHTS, ...store.get('wish', {}).weights } };
  { const o = store.get('wish', {}).weights || {}; if (o.back == null && [[5, 4, 4, 3, 2], [5, 4, 5, 2, 1]].some(b => ['branch', 'jobs', 'stand', 'cost', 'home'].every((k, n) => o[k] === b[n]))) wish.weights = { ...X.WEIGHTS }; }      // our earlier balances, never changed by hand
  const MATTERS = ["Doesn't matter", 'A little', 'Some', 'Quite a bit', 'A lot', 'The most'];
  function showWish() {
    document.querySelectorAll('[data-branch]').forEach(b => { const n = wish.branches.indexOf(b.dataset.branch); b.setAttribute('aria-pressed', n >= 0); b.innerHTML = (n >= 0 ? `<b>${n + 1}</b> ` : '') + esc(b.dataset.branch); });
    X.PARTS.forEach(k => { $('#w-' + k).value = wish.weights[k]; $('#w-' + k).previousElementSibling.querySelector('output').textContent = MATTERS[wish.weights[k]]; });
    const ours = X.PARTS.every(k => wish.weights[k] === X.WEIGHTS[k]);
    $('#wants').textContent = [wish.branches.length ? wish.branches.join(', then ') : 'Every branch', wish.budget ? `up to ₹${num(wish.budget)} a year` : 'any fee', { '': 'anywhere', state: 'only in your state' }[wish.far] ?? `within ${num(wish.far)} km`, ours ? 'our weights' : 'your own weights'].join(', ');
  }
  $('#w-budget').value = wish.budget || ''; $('#w-far').value = wish.far; $('#w-floor').value = String(wish.floor); ['others', 'degrees', 'known'].forEach(k => $('#w-' + k).checked = wish[k]); showWish();
  let districtsOf = null;
  function fillDistricts(state) {
    if (districtsOf === state) return; districtsOf = state; const now = $('#district').value || saved.district || '', a = PLACES.d.filter(d => d[0] === state).map(d => d[1]);
    $('#district').innerHTML = opt(a, state ? 'Choose' : 'Choose a state first'); $('#district').value = a.includes(now) ? now : '';
  }
  fillDistricts(saved.lives || saved.home || '');
  FIELDS.forEach(f => { const e = $('#' + f); if (saved[f] != null) e.type === 'checkbox' ? e.checked = saved[f] : e.value = saved[f]; });
  const val = f => parseFloat(String($('#' + f).value).replace(/[^\d.]/g, '')) || 0;
  function me() {
    fillDistricts($('#lives').value || $('#home').value);
    const o = {}; FIELDS.forEach(f => { const e = $('#' + f); o[f] = e.type === 'checkbox' ? e.checked : e.value.trim(); }); store.set('me', o);
    const p = { ...o, set, lives: o.lives || o.home, pct: val('pct'), passed: val('passed') }; [...JEE, ...OWN].forEach(f => p[f] = val(f)); return p;
  }
  /* What the student brings to each counselling. */
  const mine = (id, p) => { const s = META[id].score; return s === 'JEEMAIN' ? p.main : s === 'TNEA' ? p.TNEA || E.marksToRank(p.TNEAm, MARKS) : p[s]; };
  function active(p) {
    const a = []; if (p.main || p.mainCat) a.push('NIT'); if (p.adv || p.advCat) a.push('IIT'); if (p.main) a.push('CSAB');
    const st = G.meta.filter(m => mine(m.id, p) > 0).map(m => m.id), near = id => [p.home, p.lives].includes(META[id].state) ? 0 : META[id].score === 'JEEMAIN' ? 2 : 1;
    return a.concat(st.sort((x, y) => near(x) - near(y)));
  }
  const loading = {};
  function need(ids) {
    const miss = ids.filter(id => META[id] && !M[id]);
    miss.filter(id => !loading[id]).forEach(id => { loading[id] = 1; const s = document.createElement('script'); s.src = 'data/' + id + '.js'; s.onload = () => draw(); s.onerror = () => { loading[id] = 2; draw(); }; document.head.append(s); });
    return miss;
  }
  function results(id, p) {
    const k = JSON.stringify(p); if (cache[id]?.k === k) return cache[id].v;
    return (cache[id] = { k, v: JOSAA[id] ? E.find(D, p, id) : M[id] ? E.findState(M[id], p, mine(id, p)) : [] }).v;
  }

  const QN = { HS: 'home state', OS: 'other states', GO: 'Goa', JK: 'J&K', LA: 'Ladakh', H: 'home state', O: 'other states', S: 'state level' };
  function poolName(b, id) {
    if (JOSAA[id]) return `${b.cat === 'OPEN' ? 'Open' : b.cat.replace('OPEN', 'Open')}${b.women ? ', women only' : ''}${QN[b.quota] ? ', ' + QN[b.quota] : ''}`;
    const q = id === 'MHTCET' ? { H: 'home university', O: 'other universities', S: 'state level' }[b.quota] : id === 'CSABNEUT' || id === 'CENTAC' ? (b.quota === 'H' ? '' : b.quota) : ['H', 'O'].includes(b.quota) && M[id].quotas.length > 1 ? QN[b.quota] : '';
    return `${catName(b.cat)}${b.extra ? ', ' + EX[b.extra] : ''}${b.women ? ', women only' : ''}${q ? ', ' + q : ''}`;
  }
  const word = { safe: 'Safe', likely: 'Good chance', reach: 'Try' }, pc = c => c > 0.985 ? '99%' : c < 0.015 ? '1%' : Math.round(c * 100) + '%';
  const kindOf = id => JOSAA[id] ? 'rank' : META[id].kind, tail = id => ({ rank: '', percentile: ' percentile', score: ' marks', marks: ' marks' }[kindOf(id)]);
  const odds = (o, live = true) => !live ? { c: 'unknown', t: 'No', s: 'not open to you' } : o.chance != null ? { c: E.band(o.chance), t: pc(o.chance), s: o.chance < 0.12 ? 'Unlikely' : word[E.band(o.chance)] } : { c: 'unknown', t: o.best.in ? 'In' : 'Out', s: `on the ${o.best.closeYear} cutoff` };
  const badge = (o, live = true) => { const c = odds(o || {}, live); return `<span class="ch ${c.c}">${!live ? 'Not open' : o.chance != null ? c.s : o.best.in ? 'Was open' : 'Closed'}<small>${!live ? 'to these answers' : o.chance != null ? c.t + ' chance' : 'in ' + o.best.closeYear}</small></span>`; };
  const got = o => o.chance ?? (o.best.in ? 0.5 : 0);
  /* Money: the yearly fee and the graduates' pay, only where a source is on file. */
  const lakh = v => '₹' + num(Math.round(v / 1e4) / 10) + ' lakh', pct = (a, b) => Math.round(a / b * 100) + '%', rs = v => '₹' + num(v);
  const feeText = f => f.hi === 0 ? 'No tuition fee' : (f.lo === f.hi ? rs(f.lo) : `${rs(f.lo)} to ${rs(f.hi)}`) + (f.first ? ' in the first year' : ' a year') + (f.lo === f.hi ? '' : f.seat ? ', by seat' : ', by course');
  function moneyText(o, p) {
    const f = E.fee(C, o, p), u = E.usual(C, o, p), y = E.pay(C, o), b = y && y.b.at(-1), v = E.avg(C, o), w = v && v.b.at(-1), warn = (j, x) => j ? ` It ${v ? 'reported' : 'filed'} ${lakh(x)} for ${j[0]}, so be careful with this jump.` : '';
    return f || u || y || v ? `${u ? `About <b>${rs(u.v)} a year</b>, the average UPTAC college. Its own fee is not on file.` : ''}${f ? `<b>${feeText(f)}</b>${f.hi && /^tuition(?! and)/.test(f.covers) ? ', tuition only' : ''}${f.reserved ? ' for SC, ST and disabled students' : f.income ? ' after the tuition waiver for your income' : ''} (${f.session}).${f.hi && o.best?.extra === 'TFW' ? ' This seat waives the tuition part.' : ''}` : ''}${y ? ` Median pay <b>${lakh(b[1])}</b>, ${pct(b[2], b[3])} placed (${b[0]} batch).${warn(y.jump, y.jump?.[1])}` : ''}${v ? ` Average pay <b>${lakh(w[2])}</b>${w[1] >= 0 ? `, ${w[1]}% placed` : ''} (${w[0]}), by the college's own count.${warn(v.jump, v.jump?.[2])}` : ''}`.trim() : '';
  }
  const money = (o, p) => (t => t ? `<p class="money">${t}</p>` : '')(moneyText(o, p));
  function moneyMore(o, p) {
    const f = E.fee(C, o, p), u = E.usual(C, o, p), y = E.pay(C, o), v = E.avg(C, o), r = C.rule[o.tab];
    return `<h4>Fees</h4><p>${f ? `${f.first ? `${feeText(f)} (${f.session})${esc(f.covers.replace(/^first-year bill,? ?/, ', ').replace(/^, $/, ''))}` : `${feeText(f)}${/^2/.test(f.session) ? ' for ' : ', '}${f.session}: ${esc(f.covers)}`}.${f.reserved ? ' This is the amount for SC, ST and disabled students.' : f.income ? ` This counts the ${f.income === 1 ? 'full' : 'two-thirds'} tuition waiver for your family income. You have to apply for it with an income certificate.` : ''} ${f.checked ? '' : 'This figure comes from a copy and was not rechecked. '}Hostel and mess are extra. <a href="${esc(f.src)}" target="_blank" rel="noopener">Open the source</a>` : r ? `${u ? `About ${rs(u.v)} a year, which is the average of the ${u.n} UPTAC colleges whose fee is on file. This college can charge more or less, so ask it.` : 'No figure for this college is on file.'} ${esc(r[0])} <a href="${esc(r[1])}" target="_blank" rel="noopener">${esc(r[2])}</a>` : 'No checked fee is on file for this college.'}</p>` +
      `<h4>Pay after B.Tech</h4>${y ? `<div class="wrap"><table><thead><tr><th>Batch</th><th class="n">Median pay</th><th class="n">Placed</th><th class="n">Went on to study</th><th class="n">Graduated on time</th></tr></thead><tbody>${[...y.b].reverse().map(b => `<tr><td>${b[0]}</td><td class="n">₹${num(b[1])}</td><td class="n">${num(b[2])} (${pct(b[2], b[3])})</td><td class="n">${num(b[4])}</td><td class="n">${num(b[3])}</td></tr>`).join('')}</tbody></table></div><p>The college filed these with NIRF itself, for all engineering branches together${y.w ? ` (${esc(y.w)})` : ''}. The median covers placed students only. <a href="https://www.nirfindia.org/" target="_blank" rel="noopener">NIRF</a></p>` : v ? `<div class="wrap"><table><thead><tr><th>Year</th><th class="n">Average pay</th><th class="n">Placed</th></tr></thead><tbody>${[...v.b].reverse().map(b => `<tr><td>${b[0]}</td><td class="n">₹${num(b[2])}</td><td class="n">${b[1] >= 0 ? b[1] + '%' : 'unclear'}</td></tr>`).join('')}</tbody></table></div><p>The college gave these to the state board, which doesn't verify them. A few large offers pull an average up, so don't compare it with a median. <a href="https://wbjeeb.in/participating-institutions/" target="_blank" rel="noopener">WBJEE college profiles</a></p>` : '<p>No checked pay figure is on file for this college. Most colleges never file one. Be careful with averages on portals.</p>'}`;
  }
  const title = n => { const i = n.indexOf(','); return i > 11 ? `${esc(n.slice(0, i))}<span>${esc(n.slice(i))}</span>` : esc(n); };

  /* The history strip: where the last seat went each year, next year's range, and you. Harder is higher. */
  function strip(o, years) {
    const b = o.best, W = 300, H = 58, log = kindOf(o.tab) === 'rank', f = v => log ? Math.log(v) : -v, pts = b.hist.map((v, i) => [years[i], v]).filter(p => p[1] > 0);
    const vals = pts.map(p => p[1]).concat(b.rank, b.lo || [], b.hi || []).map(f), a = Math.min(...vals), z = Math.max(...vals), span = Math.max(z - a, log ? 0.15 : 4), y = v => 6 + (f(v) - a) / span * (H - 27);
    const y0 = Math.min(2022, years[0]), x = t => 8 + (t - y0) / (2027 - y0) * 226, you = y(b.rank), line = pts.map((p, i) => (i ? 'L' : 'M') + x(p[0]).toFixed(1) + ' ' + y(p[1]).toFixed(1)).join('');
    const said = `Closed at: ${pts.map(p => p[0] + ' ' + num(p[1])).join(', ')}.` + (b.lo != null ? ` Likely range in 2027: ${num(b.lo)} to ${num(b.hi)}.` : '') + ` You: ${num(b.rank)}.`, top = b.lo != null ? Math.min(y(b.lo), y(b.hi)) : 0;
    return `<svg class="strip" viewBox="0 0 ${W} ${H}" role="img" aria-label="${said}"><title>${said}</title>` +
      (b.lo != null ? `<rect x="${x(2027) - 6}" y="${top.toFixed(1)}" width="12" height="${Math.max(2, Math.abs(y(b.hi) - y(b.lo))).toFixed(1)}" rx="4" fill="var(--stone)" stroke="var(--ink)"/>` : '') +
      `<line x1="4" x2="${x(2027) + 8}" y1="${you.toFixed(1)}" y2="${you.toFixed(1)}" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4"/><text x="${x(2027) + 12}" y="${(you + 4).toFixed(1)}" class="v">you</text>` +
      `<path d="${line}" fill="none" stroke="var(--ink)" stroke-width="2"/>` + pts.map(p => `<circle cx="${x(p[0]).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="2.6" fill="var(--ink)"/>`).join('') +
      (x(2027) - x(pts[0][0]) > 40 ? `<text x="${Math.max(2, x(pts[0][0]) - (pts[0][0] === y0 ? 6 : 0))}" y="${H - 1}" text-anchor="${pts[0][0] === y0 ? 'start' : 'middle'}">${pts[0][0]}</text>` : '') + `<text x="${x(2027)}" y="${H - 1}" text-anchor="middle">2027</text></svg>`;
  }
  const yearsOf = id => id === 'CSAB' ? D.csabYears : JOSAA[id] ? D.years : M[id].years;
  function detail(o, years, p) {
    const b = o.best, k = tail(o.tab), you = kindOf(o.tab) === 'rank' ? 'Your rank' : 'You';
    return `<details class="more"><summary>${o.pools.length === 1 ? 'The pool you qualify for' : `All ${o.pools.length} pools you qualify for`}, fees and pay</summary><div class="wrap"><table><thead><tr><th>Pool</th><th class="n">Chance</th><th class="n">${you}</th><th class="n">Likely close in 2027</th>${years.map(y => `<th class="n">${y}</th>`).join('')}</tr></thead><tbody>` +
      o.pools.map(p => `<tr><td>${esc(poolName(p, o.tab))}</td><td class="n">${p.chance == null ? '?' : pc(p.chance)}</td><td class="n">${num(p.rank)}</td><td class="n">${p.lo != null ? num(p.lo) + ' to ' + num(p.hi) : 'not predicted'}</td>${p.hist.map(v => `<td class="n">${v ? num(v) : ''}</td>`).join('')}</tr>`).join('') +
      `</tbody></table></div>${b.round1 && o.tab !== 'CSAB' ? `<p>In 2026 this pool closed at ${num(b.round1)} in Round 1 and ${num(b.close)} in the last round.</p>` : ''}${moneyMore(o, p)}</details>`;
  }
  const stone = n => `<svg class="ms1" viewBox="0 0 44 50" role="img" aria-label="${n}"><path d="M3 48V21a19 17 0 0 1 38 0v27z"/><path class="cap" d="M3 23v-2a19 17 0 0 1 38 0v2z"/><text x="22" y="42">${n}</text></svg>`;
  const inList = id => list.some(x => x.id === id);
  function row(o, p, full = true) {
    const y = yearsOf(o.tab), late = !JOSAA[o.tab] && o.best.closeYear < META[o.tab].years.at(-1);
    return `<article class="row${full ? '' : ' brief'}"><div>${badge(o)}</div><div><h3>${title(o.inst)}</h3><p>${esc(o.prog)}${o.years !== 4 || !/Technology|B\. ?Tech/.test(o.degree) ? ` (${o.years} years, ${esc(o.degree)})` : ''}</p><p>${esc(poolName(o.best, o.tab))}. Closed at ${num(o.best.close)}${tail(o.tab)} in ${o.best.closeYear}.${late && !o.note ? ` No ${META[o.tab].years.at(-1)} cutoff on file.` : ''}</p>${money(o, p)}${o.note ? `<p class="moved">${esc(o.note)}</p>` : ''}</div>${full ? `<div class="hist">${strip(o, y)}</div>` : ''}` +
      `${star(o)}${full ? detail(o, y, p) : ''}</article>`;
  }
  const say = (t, stop) => `<p class="warn${stop ? ' stop' : ''}">${t}</p>`;

  function problems(p, id) {
    const n = [];
    if (JOSAA[id]) {
      const sys = id === 'IIT' ? 'adv' : 'main', nm = id === 'IIT' ? 'JEE Advanced' : 'JEE Main';
      if (p.cat !== 'GEN' && id !== 'CSAB' && p[sys] && !p[sys + 'Cat']) n.push(say(`Add your ${nm} category rank. Without it only open seats are shown.`));
      if (p[sys] && p[sys + 'Cat'] > p[sys]) n.push(say('Your category rank is larger than your common rank. Check that they are in the right boxes.', true));
      if (id !== 'IIT' && p.main && !p.home) n.push(say('Choose the state of your Class 12 school. Home-state and other-state seats at NITs stay hidden until you do.'));
      if (!p.pct && p[sys]) n.push(say('Your Class 12 marks are empty, so the 75% rule has not been checked.'));
      if (id === 'CSAB') n.push(say('CSAB fills seats left over after JoSAA. It ranks everyone on the common rank, so your category rank is not used here.'));
      return n;
    }
    const m = META[id], S = M[id], v = mine(id, p), home = E.isHome(S, p), top = m.max;
    if (m.about) n.push(say(esc(m.about)));
    if (top && v > top) n.push(say(`${num(v)} is more than the maximum of ${top}. Check the number.`, true));
    if (id === 'TNEA' && !p.TNEA) n.push(say(`A mark of ${num(p.TNEAm)} was rank ${num(v)} or so on the 2026 list. Type your real rank when the list comes out.`));
    if (E.HOME[id] && !home && !S.quotas.some(q => q === 'A' || (q === 'O' && id !== 'MHTCET'))) n.push(say(`These seats go only to ${m.state} candidates, and your states above don't match. Tick the box if you still qualify.`, true));
    if (home && p.cat !== 'GEN' && E.stateCat(S, p) === S.open && S.cats.length > 1) n.push(say(`Choose your ${m.state} category. A central ${p.cat} certificate has no exact match here, so only ${catName(S.open)} seats are counted.`));
    if (m.catrank && E.stateCat(S, p) !== S.open) { const c = p[m.score + 'c']; if (!c) n.push(say(`Add your category rank on the ${esc(m.name.replace(' engineering', ''))} list. Until you do, only open seats are counted.`)); else if (c > v) n.push(say('Your category rank is larger than your common rank. Check that they are in the right boxes.', true)); }
    if (id === 'CSABNEUT' && !set[id]?.cat) n.push(say("Choose your category. Until you do, only your state's unreserved seats are counted."));
    if (id === 'MHTCET' && home && !set[id]?.area) n.push(say('Choose your home university area. Until you do, only state-level seats are counted.'));
    if (id === 'CENTAC' && home && !set[id]?.area) n.push(say('Government colleges set seats aside by region. Choose yours to include them.'));
    if (m.score === 'JEEMAIN') n.push(say(`This counselling uses your JEE Main common rank of ${num(p.main)}, for every category.`));
    if (m.odds === 'none') n.push(say(`Only ${m.years.join(' and ')} cutoffs are on file, so there are no odds. "In" means your ${m.kind === 'rank' ? 'rank' : 'mark'} would have got the seat in ${m.years.at(-1)}.`));
    else if (m.odds === 'rough') n.push(say(`Treat these odds as rough. ${m.missed ? `When tested on past years, seats turned out ${m.missed > 0 ? 'harder' : 'easier'} to get than the odds said.` : G.accuracy[id] ? 'They held up when tested, but on one past year only.' : m.years.length > 2 ? 'Most colleges here have only one year on file, so they could not be tested.' : `Only ${m.years.length === 1 ? m.years[0] + ' is' : m.years.join(' and ') + ' are'} on file, so they could not be tested.`}${m.years.at(-1) < 2026 ? ` The newest cutoffs are from ${m.years.at(-1)}.` : ''}`));
    else if (m.years.at(-1) < 2026) n.push(say(`The newest cutoffs on file are from ${m.years.at(-1)}, so the ranges are wider.`));
    return n;
  }
  /* What decides your seat pools in one state: its own category list, home status, area and special groups. */
  function rules(p, id) {
    const S = M[id], m = META[id], s = set[id] || {}, st = G.states.find(x => x.n === m.state), ex = S.extras.filter(e => e && !(e === 'PWD' && p.pwd));
    const cats = id === 'CSABNEUT' ? S.cats.filter((c, i) => S.rows.some(r => r[2] === i && E.quotaState(S, S.quotas[r[3]], r[0], true, p))) : S.cats, now = id === 'CSABNEUT' ? s.cat || '' : E.stateCat(S, p), areas = id === 'MHTCET' ? m.areas : id === 'CENTAC' ? S.quotas.filter(q => q.length > 1) : [];
    const a = [];
    if (cats.length > 1) a.push(`<label>Your category here<select id="r-cat" data-set="cat">${id === 'CSABNEUT' ? '<option value="">Choose</option>' : ''}${[...cats].sort((x, y) => (y === S.open) - (x === S.open)).map(c => `<option value="${esc(c)}"${c === now ? ' selected' : ''}>${esc(catName(c))}</option>`).join('')}</select></label>`);
    if (areas.length) a.push(`<label>${id === 'MHTCET' ? 'Home university area' : 'Your region'}<select id="r-area" data-set="area"><option value="">Choose</option>${areas.map(c => `<option${c === s.area ? ' selected' : ''}>${esc(c)}</option>`).join('')}</select></label>`);
    const t = []; if (E.HOME[id]) t.push(`<label class="tick"><input type="checkbox" id="r-home" data-set="home"${E.isHome(S, p) ? ' checked' : ''}> I qualify for ${esc(m.state)}'s home seats</label>`);
    ex.forEach(e => t.push(`<label class="tick"><input type="checkbox" id="r-${e}" data-extra="${e}"${(s.x || []).includes(e) ? ' checked' : ''}> ${esc(EXTRA[e])}</label>`));
    return a.length || t.length ? `<section class="rules" aria-label="Rules for ${esc(m.name)}">${a.length ? `<div class="pickers">${a.join('')}</div>` : ''}${t.length ? `<div class="ticks">${t.join('')}</div>` : ''}${st && E.HOME[id] ? `<p class="note"><b>Who counts:</b> ${esc(st.home)}.${['MMMUT', 'HBTU', 'GGSIPU', 'BCECE'].includes(id) ? '' : ` <b>Watch out:</b> ${esc(st.trap)}.`}</p>` : ''}</section>` : '';
  }
  let noFee = 0;
  function filtered(r, id, p) {
    const q = $('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean), min = +$('#fc').value, dg = $('#fd').value, st = $('#fs').value, cap = +$('#ff').value, cost = o => E.fee(C, o, p)?.lo ?? E.usual(C, o, p)?.v ?? Infinity, earn = o => { const y = E.pay(C, o), v = E.avg(C, o); return y ? 1e9 + y.b.at(-1)[1] : v ? v.b.at(-1)[2] : 0; },   // medians first, then averages
       wide = JOSAA[id] || id === 'ALL';
    r = r.filter(o => (!$('#fb').value || o.branch === $('#fb').value) && (!JOSAA[o.tab] || o.tab === 'IIT' || pick === 'ALL' || !$('#fk').value || o.kind === $('#fk').value) && (!wide || !st || o.state === st)
      && (!dg || (dg === 'S' ? /Science/.test(o.degree) : dg === '5' ? o.years === 5 : o.years === 4 && !/Science|Planning|Design|Architecture/.test(o.degree))) && got(o) >= min && q.every(w => (o.inst + ' ' + o.prog + ' ' + o.branch).toLowerCase().includes(w)));
    if (cap) { noFee += r.filter(o => cost(o) === Infinity).length; r = r.filter(o => cost(o) <= cap); }
    return r.sort({ pay: (a, b) => earn(b) - earn(a) || a.want - b.want, fee: (a, b) => (cost(a) === cost(b) ? 0 : cost(a) - cost(b)) || a.want - b.want, want: (a, b) => (a.want - b.want) || 0, chance: (a, b) => got(b) - got(a) || a.want - b.want, inst: (a, b) => a.inst.localeCompare(b.inst) || a.want - b.want }[$('#fo').value]);
  }
  const tally = r => { const n = b => r.filter(o => E.band(o.chance) === b).length, u = r.filter(o => o.chance == null).length; return [n('safe') && `<span class="tally safe">${num(n('safe'))} safe</span>`, n('likely') && `<span class="tally likely">${num(n('likely'))} good chances</span>`, n('reach') && `<span class="tally reach">${num(n('reach'))} to try</span>`, u && `<span class="tally unknown">${num(u)} without odds</span>`].filter(Boolean).join(' '); };

  /* Say what the money order or filter leaves out. */
  function known(r, p) {
    const o = $('#fo').value, n = o === 'pay' ? r.filter(x => E.pay(C, x)).length : o === 'fee' ? r.filter(x => E.fee(C, x, p) || E.usual(C, x, p)).length : -1, a = o === 'pay' ? r.filter(x => E.avg(C, x)).length : 0;
    if (a) return ` ${n ? num(n) : 'None'} ${n === 1 ? 'has' : 'have'} a median pay figure. ${num(a)} more have only the college's own average, so they come after.` + (noFee ? ` ${num(noFee)} more have no fee on file and are hidden.` : '');
    return (n >= 0 && n < r.length ? ` ${n ? num(n) : 'None'} ${n === 1 ? 'has' : 'have'} a ${o} figure on file${n ? '; the rest come last' : ''}.` : '') + (noFee ? ` ${num(noFee)} more have no fee on file and are hidden.` : '');
  }
  function drawResults(p) {
    const ids = active(p); if (pick !== 'ALL' && !ids.includes(pick)) pick = 'ALL';
    if (!ids.length) { $('#picks').innerHTML = ''; $('#filters').style.display = 'none'; $('#out').innerHTML = '<p class="empty">Add at least one exam result above. Every counselling that result opens shows up here, with the colleges it can reach.</p>'; return; }
    $('#picks').innerHTML = ['ALL', ...ids].map(id => `<button data-pick="${id}" aria-pressed="${id === pick}">${id === 'ALL' ? 'All together' : esc(name(id))}</button>`).join('');
    const miss = need(pick === 'ALL' ? ids : [pick]), dead = miss.filter(id => loading[id] === 2);
    $('#lk').style.display = pick === 'NIT' || pick === 'CSAB' ? '' : 'none'; $('#ls').style.display = pick === 'ALL' || JOSAA[pick] ? '' : 'none';
    if (dead.length) $('#notes').innerHTML = say(`Could not open the ${dead.map(name).join(', ')} file. Keep the whole "app" folder together.`, true);
    if (pick === 'ALL') return drawAll(p, ids.filter(id => !miss.includes(id)), miss.length > dead.length);
    if (miss.length) { $('#out').innerHTML = dead.length ? '' : '<p class="empty">Opening the cutoffs…</p>'; return; }
    const id = pick, stop = JOSAA[id] ? E.blocks(p, id === 'IIT' ? 'IIT' : 'NIT') : [];
    if (stop.length) { $('#filters').style.display = 'none'; $('#notes').innerHTML = stop.map(t => say(t, true)).join(''); $('#out').innerHTML = ''; return; }
    $('#notes').innerHTML = (JOSAA[id] ? '' : rules(p, id)) + problems(p, id).join('') + (C.rule[id] ? `<p class="note fees"><b>Fees here:</b> ${esc(C.rule[id][0])} <a href="${esc(C.rule[id][1])}" target="_blank" rel="noopener">${esc(C.rule[id][2])}</a></p>` : '');
    noFee = 0; const r = filtered(results(id, p), id, p);
    $('#sum').innerHTML = r.length ? `<b>${num(r.length)} branch and college ${r.length === 1 ? 'option' : 'options'}</b> in ${(n => num(n) + (n === 1 ? ' college' : ' colleges'))(new Set(r.map(o => o.inst)).size)} ${tally(r)}${known(r, p)}` : '';
    $('#out').innerHTML = r.length ? r.slice(0, limit).map(o => row(o, p)).join('') + (r.length > limit ? `<div class="acts"><button class="plain" id="moreRows">Show ${Math.min(60, r.length - limit)} more</button></div>` : '') : `<p class="empty">Nothing matches. Lower "Chance at least" or clear a filter.${noFee ? ` ${num(noFee)} options have no fee on file, so "Fee at most" hides them.` : ''}</p>`;
  }
  function drawAll(p, ids, more) {
    noFee = 0; const st = $('#fs').value, all = ids.map(id => { const stop = JOSAA[id] ? E.blocks(p, id === 'IIT' ? 'IIT' : 'NIT') : []; return { id, stop, any: stop.length ? 0 : results(id, p).length, r: stop.length ? [] : filtered(results(id, p), 'ALL', p) }; }), yes = all.filter(a => a.r.length), no = all.filter(a => !a.r.length);
    const n = yes.reduce((s, a) => s + a.r.length, 0);
    $('#sum').innerHTML = n ? `<b>${num(n)} options across ${yes.length} counsellings.</b> Each has its own scale, so they are listed separately${{ want: ', hardest seats first', chance: ', best chances first', inst: '', pay: ', highest pay first', fee: ', lowest fees first' }[$('#fo').value]}.${noFee ? ` ${num(noFee)} more have no fee on file and are hidden.` : ''}` : '';
    $('#out').innerHTML = yes.map(a => `<section class="group"><div class="ghead"><h2>${esc(name(a.id))}</h2><p>${tally(a.r)}</p><button class="plain" data-pick="${a.id}">See all ${num(a.r.length)}</button></div>${a.r.slice(0, 3).map(o => row(o, p, false)).join('')}</section>`).join('') +
      (no.length ? `<section class="group"><h2>Nothing to show yet</h2>${no.map(a => `<div class="nil"><button class="link" data-pick="${a.id}">${esc(name(a.id))}</button><span>${a.stop.length ? esc(a.stop[0]) : a.any ? 'No seat passes the filters above.' : esc(why(a.id, p))}</span></div>`).join('')}</section>` : '') + (more ? '<p class="empty">Opening more cutoffs…</p>' : '');
  }
  function why(id, p) {
    if (JOSAA[id]) return 'No seat is open to these details.';
    if (id === 'CSABNEUT') return 'These seats belong to the north-eastern states, Ladakh, the islands and the western UTs.';
    const S = M[id]; return E.HOME[id] && !E.isHome(S, p) ? `Open to ${META[id].state} candidates only. Open it if you qualify another way.` : 'No seat is open to these details.';
  }

  function current(p) {
    const all = {}; for (const t of new Set(list.map(x => x.tab))) if (JOSAA[t] || M[t]) for (const o of results(t, p)) all[o.id] = o;
    return list.map(x => ({ ...x, live: all[x.id], chance: all[x.id] ? got(all[x.id]) : 0 }));
  }
  const fam = t => t === 'IIT' ? 'NIT' : t, famTitle = f => f === 'NIT' ? 'JoSAA' : name(f);
  const seatsOf = (f, p) => (f === 'NIT' ? ['NIT', 'IIT'] : [f]).filter(id => active(p).includes(id)).flatMap(id => results(id, p));
  function drawList(p) {
    const ids = active(p), miss = need([...new Set([...list.map(x => x.tab), ...ids])]).filter(id => loading[id] !== 2); if (miss.length) { $('#out').innerHTML = '<p class="empty">Opening the cutoffs…</p>'; return; }
    const L = current(p), at = id => list.findIndex(y => y.id === id), have = [...new Set(L.map(x => fam(x.tab)))], open = ids.filter(id => JOSAA[id] || M[id]), rest = [...new Set(open.map(fam))].filter(f => !have.includes(f));
    if (!L.length && !open.length) { $('#out').innerHTML = '<p class="empty">Your list is empty. Add an exam result above first.</p>'; return; }
    const block = t => {
      const a = L.filter(x => fam(x.tab) === t), hit = a.findIndex(x => x.live?.best.in), y = hit >= 0 ? a[hit].live.best.closeYear : 0;
      return `<div class="ghead lhead"><h2>${esc(famTitle(t))}</h2><p>${a.length} ${a.length === 1 ? 'choice' : 'choices'}</p></div>` +
        (hit >= 0 ? `<p class="from">On the ${y} cutoffs this list would have given you choice ${hit + 1}: <b>${esc(a[hit].inst.split(',')[0])}</b>, ${esc(a[hit].prog)}.</p>` : a.some(x => x.live) ? '<p class="from">On the last cutoffs this list would have given you nothing. Add safer choices.</p>' : '') + E.checkList(a).map(w => say(w.text)).join('') +
        a.map((x, i) => { const up = a[i - 1], dn = a[i + 1]; return `<div class="lrow">${stone(i + 1)}<div>${badge(x.live, !!x.live)}</div><div><h3>${title(x.inst)}</h3><p>${esc(x.prog)}${x.live ? '. ' + esc(poolName(x.live.best, x.tab)) : '. Not open with your current details'}</p>${money(x.live || x, p)}</div><div class="moves"><button data-swap="${at(x.id)}" data-with="${up ? at(up.id) : ''}" ${up ? '' : 'disabled'} aria-label="Move up">Up</button><button data-swap="${at(x.id)}" data-with="${dn ? at(dn.id) : ''}" ${dn ? '' : 'disabled'} aria-label="Move down">Down</button><button data-del="${esc(x.id)}">Remove</button></div></div>`; }).join('');
    };
    $('#out').innerHTML = `<p class="intro">Every counselling needs its own list. Put the seat you want most at the top, however hard it is: you are given the highest choice your result can reach.</p><div class="acts">${L.length ? '<button class="plain" id="csv">Download as CSV</button><button class="plain" id="print">Print</button>' : ''}<a class="plain" href="index.html#plans">See my complete lists</a></div>` +
      have.map(block).join('') + (rest.length ? `<section class="group"><h2>${have.length ? 'No list yet' : 'Counsellings open to you'}</h2>${rest.map(f => { const k = seatsOf(f, p).length; return `<div class="nil"><span>${esc(famTitle(f))}</span><span>${k ? `${num(k)} options. Save the ones you like from All results.` : 'Nothing open to these details'}</span></div>`; }).join('')}</section>` : '');
  }

  /* ---------- Best for you ---------- */
  const reach = p => active(p).filter(id => JOSAA[id] || M[id]).flatMap(id => results(id, p)), ctxOf = (p, all = reach(p)) => X.calibrate({ E, C, R: RANK, P: PLACES, D, M, p, w: { ...wish, by: '' } }, all), ordinal = n => ['1st', '2nd', '3rd'][n] || n + 1 + 'th';
  const nirfText = r => !r ? '' : r <= 100 ? `NIRF rank ${r}` : `NIRF ${{ 150: '101 to 150', 200: '151 to 200', 300: '201 to 300' }[r]}`;
  const farText = d => { const k = d.km < 100 ? Math.max(10, Math.round(d.km / 10) * 10) : Math.round(d.km / 50) * 50; return d.exact ? (d.km < 1 ? `In your district` : `About ${num(k)} km from home`) + (d.place && d.km >= 1 ? `, in ${esc(d.place)}` : '') : d.place ? `In ${esc(d.place)}, ${esc(d.state)}` : ''; };
  const LABEL = { branch: 'Branch', jobs: 'Package', stand: 'Standing', back: 'ROI', cost: 'Low fee', home: 'Home' };
  function based(k, x, o, p) {
    const a = x.parts[k];
    if (k === 'branch') return wish.branches.length ? a.n < 0 ? 'Not one of your branches' : `Your ${ordinal(a.n)} choice` : 'How sought-after the branch is. Pick your branches above to use your own order';
    if (k === 'jobs') return a.none ? 'Nothing to go on, so it gets a low score' : a.est ? 'No pay on file. Estimated from how hard the college is to get into' : a.avg ? "The average the college reported, marked down because averages run above medians" : 'Half the pay and share placed that the college filed, half what its standing suggests';
    if (k === 'stand') return a.none ? 'Nothing to go on, so it gets a low score' : a.bypay ? 'Taken from the pay it filed, because a score out of 390 can\'t be compared with a rank, less a little where the campus closes lower' : `How hard students fight for this college${a.nirf ? `, with a small say for its 2025 NIRF position (${nirfText(a.nirf).replace('NIRF ', '')})` : ''}`;
    if (k === 'back') return a.v.gain == null ? a.v.pay == null ? 'No package to go on, so it scores low' : 'No fee on file, so a usual fee of ₹1.5 lakh a year stands in' : `${a.est ? 'About ' : ''}₹${(a.v.gain / 1e5).toFixed(1)} lakh left after 5 years of work, once the whole fee is paid`;
    if (k === 'cost') return a.none ? 'No fee on file, so it gets a middling score. Ask the college' : a.est ? E.usual(C, x.o, p) ? `Its own fee is not on file. Uses the UPTAC average, ₹${num(a.bill.year)} a year` : `No fee on file. Uses the usual ₹${num(a.bill.year)} a year here` : `About ₹${num(Math.round(a.bill.year / 100) * 100)} a year${a.bill.free ? ', because this seat waives tuition' : ''}`;
    return !a ? 'Choose your state and district above' : farText(a.d) || 'Measured from the middle of the state';
  }
  const bars = x => `<div class="bars" role="img" aria-label="${X.PARTS.map(k => x.parts[k] ? `${LABEL[k]} ${Math.max(0, Math.min(100, Math.round(x.parts[k].s)))}${x.parts[k].est ? ' estimated' : ''}` : '').filter(Boolean).join(', ')}, out of 100">${X.PARTS.map(k => { const a = x.parts[k], on = a && wish.weights[k]; return `<span class="${on ? a.est ? 'est' : '' : 'off'}"><i><b style="width:${on ? Math.max(2, Math.min(100, Math.round(a.s))) : 0}%"></b></i><small>${LABEL[k]}</small></span>`; }).join('')}</div>`;
  const star = o => { const on = inList(o.id); return `<button class="star" data-id="${esc(o.id)}" data-from="${o.tab}" aria-pressed="${on}" aria-label="${on ? 'Saved' : 'Save'}: ${esc(o.prog)}, ${esc(o.inst)}">${on ? 'Saved' : 'Save'}</button>`; };
  const route = x => `${esc(name(x.o.tab))}${x.csab ? '. Also open in CSAB, after JoSAA' : ''}`;
  function bestRow(x, i, p) {
    const o = x.o, h = x.parts.home, all = X.PARTS.reduce((s, k) => s + (x.parts[k] ? wish.weights[k] : 0), 0);
    const line = [nirfText(x.parts.stand.nirf) && nirfText(x.parts.stand.nirf) + '.', moneyText(o, p), h && farText(h.d) && farText(h.d) + '.', x.parts.cost.bill.est && x.parts.cost.bill.first && !E.usual(C, o, p) ? `Usual fee here: ₹${num(x.parts.cost.bill.first)} a year.` : wish.budget && x.parts.cost.bill.first == null ? '<span class="moved">Fee not on file. Check it against your budget.</span>' : ''].filter(Boolean).join(' ');
    return `<article class="brow">${stone(i + 1)}<div>${badge(o)}</div><div><h3>${title(o.inst)}</h3><p>${esc(o.prog)}</p><p>${route(x)}${o.note ? `. <span class="moved">${esc(o.note)}</span>` : ''}</p>${line ? `<p class="money">${line}</p>` : ''}</div>${bars(x)}${star(o)}
      <details class="more"><summary>Match ${X.match(x.total, bestTotal)}: how it adds up${x.also.length ? `, and ${x.also.length} more ${x.also.length === 1 ? 'branch' : 'branches'} here` : ''}</summary><div class="wrap"><table class="sums"><thead><tr><th>What</th><th class="n">Score</th><th class="n">Counts for</th><th>Based on</th></tr></thead><tbody>${X.PARTS.map(k => `<tr><td>${LABEL[k]}</td><td class="n">${x.parts[k] ? Math.max(0, Math.min(100, Math.round(x.parts[k].s))) : ''}</td><td class="n">${x.parts[k] && all ? Math.round(wish.weights[k] / all * 100) + '%' : 'not used'}</td><td>${based(k, x, o, p)}</td></tr>`).join('')}</tbody></table></div>
      ${x.also.length ? `<h4>Other branches here you could get</h4>${x.also.slice(0, 8).map(y => { const d = odds(y.o); return `<div class="also"><span class="tally ${d.c}">${d.t}</span><span>${esc(y.o.prog)}</span>${star(y.o)}</div>`; }).join('')}` : ''}${moneyMore(o, p)}</details></article>`;
  }
  const PICK = { safe: ['Count on', 'Your best choice with a chance of 85% or more'], likely: ['Good chance', 'Better, with a chance of 40 to 85%'], reach: ['Worth a try', 'Better still, but a long shot'] };
  let bestLimit = 25, bestTotal = 0;
  function drawBest(p) {
    const ids = active(p); if (!ids.length) { $('#out').innerHTML = '<p class="empty">Add at least one exam result above, then pick your branches. The colleges you can reach will show up here, best for you first.</p>'; return; }
    const miss = need(ids), wait = miss.filter(id => loading[id] !== 2); if (wait.length) { $('#out').innerHTML = `<p class="empty">Opening the cutoffs of ${wait.length} ${wait.length === 1 ? 'counselling' : 'counsellings'}…</p>`; return; }
    const have = ids.filter(id => !miss.includes(id)), options = have.flatMap(id => results(id, p)), ctx = ctxOf(p, options), r = X.rank(ctx, options), top = X.picks(ctx, options), n = []; bestTotal = r.list[0]?.total ?? 0;
    if (miss.length) n.push(say(`Could not open the ${miss.map(name).join(', ')} file. Keep the whole "app" folder together.`, true));
    const stop = [...new Set(have.filter(id => JOSAA[id]).flatMap(id => E.blocks(p, id === 'IIT' ? 'IIT' : 'NIT')))]; stop.forEach(t => n.push(say(t, true)));
    const ask = have.filter(id => JOSAA[id] ? id !== 'CSAB' && p.cat !== 'GEN' && !p[(id === 'IIT' ? 'adv' : 'main') + 'Cat'] : (S => (E.isHome(S, p) && p.cat !== 'GEN' && S.cats.length > 1 && E.stateCat(S, p) === S.open && !set[id]?.cat) || (id === 'MHTCET' && E.isHome(S, p) && !set[id]?.area) || (id === 'CSABNEUT' && !set[id]?.cat && [p.home, p.lives].some(h => S.quotas.includes(h) || E.NE.includes(h))))(M[id]));
    if (ask.length) n.push(say(`Some seats are missing because these need one more answer from you: ${ask.map(id => `<button class="link" data-pick="${id}" data-go="RESULTS">${esc(name(id))}</button>`).join(', ')}.`));
    $('#notes').innerHTML = n.join('');
    const why = { branch: 'in other branches', degree: '5-year or science degrees', chance: `under ${Math.round(wish.floor * 100)}% chance`, budget: 'over your budget', nofee: 'with no fee on file', far: 'too far' }, gone = Object.entries(why).filter(([k]) => r.out[k]).map(([k, t]) => `${num(r.out[k])} ${t}`);
    $('#sum').innerHTML = `<b>${num(r.list.length)} ${r.list.length === 1 ? 'college fits' : 'colleges fit'}.</b>${gone.length ? ` Left out: ${gone.join(', ')}.` : ''}`;
    if (!r.list.length) { $('#out').innerHTML = `<p class="empty">${options.length ? `No college passes all your wishes. You could ${[r.out.budget && 'raise the yearly limit', r.out.nofee && 'show colleges whose fee is not on file', r.out.far && 'look further from home', r.out.chance && wish.floor > 0.15 && 'accept a lower chance', r.out.branch && 'add another branch', r.out.degree && 'include 5-year and science degrees'].filter(Boolean).join(', or ')}.` : 'No seat is open to these details. Check your state, category and marks above.'}</p>`; return; }
    const from = {}; r.list.slice(0, 20).forEach(x => { const f = x.o.tab === 'IIT' ? 'NIT' : x.o.tab; from[f] = (from[f] || 0) + 1; }); const src = Object.entries(from).sort((a, b) => b[1] - a[1]), famName = f => f === 'NIT' ? 'JoSAA' : name(f);
    $('#out').innerHTML = `<section class="firsts" aria-label="In short">${top.map(({ k, x }) => { return `<div class="first"><div class="why"><h3>${PICK[k][0]}</h3><p>${k !== 'safe' && !top.some(t => t.k === 'safe') && k === top.at(-1).k ? 'The best match you have a chance at' : top.length === 1 && k === 'safe' ? 'A chance of 85% or more, and nothing harder is clearly better for you' : PICK[k][1]}</p></div><div>${badge(x.o)}</div><div><h3>${title(x.o.inst)}</h3><p>${esc(x.o.prog)}. ${route(x)}</p></div>${star(x.o)}</div>`; }).join('')}</section>
      <p class="from">${r.list.length > 1 ? `Your best ${Math.min(20, r.list.length)} come from ${src.map(([f, c]) => `${esc(famName(f))} (${c})`).join(', ')}. ${src.length > 1 ? 'Those are the counsellings to register for first.' : ''}` : ''} <a class="link" href="index.html#plans">Get complete choice lists</a></p>
      <h2 class="lh">Ranked for you</h2><p class="note btext">Your best option is 100. Colleges within about 5 points of each other are a toss-up, so go by what you know of them. Pay and standing are measured against the best college you have some chance at. A striped bar is an estimate, because no figure is on file.</p>
      <div class="bhead" aria-hidden="true"><div class="bars">${X.PARTS.map(k => `<small>${LABEL[k]}</small>`).join('')}</div></div>` +
      r.list.slice(0, bestLimit).map((x, i) => bestRow(x, i, p)).join('') + (r.list.length > bestLimit ? `<div class="acts"><button class="plain" id="moreBest">Show ${Math.min(25, r.list.length - bestLimit)} more</button></div>` : '');
  }

  /* ---------- Reference pages. Each keeps its own search box. ---------- */
  const ask = {}; let shown = 60;
  const bar = (id, sel) => `<section class="filters">${`<label>Search<input id="${id}-q" type="search" data-ask="q" value="${esc(ask[id]?.q || '')}"></label>`}${sel.map(([k, l, first, opts]) => `<label>${l}<select id="${id}-${k}" data-ask="${k}"><option value="">${first}</option>${opts.map(o => `<option${o === ask[id]?.[k] ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}</section>`;
  const hit = (t, q) => (q || '').toLowerCase().split(/\s+/).filter(Boolean).every(w => t.toLowerCase().includes(w));
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : '';
  const facts = a => a.filter(x => x[1]).map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('');
  function drawExams() {
    const a = ask.EXAMS ||= {}, own = Object.fromEntries(G.private.map(p => [p.n, p])), box = (h, s, body) => `<details class="card"><summary><b>${h}</b><span>${esc(s)}</span></summary><div>${body}</div></details>`;
    const inn = [...Object.entries(JOSAA).map(([id, n]) => ({ n, s: id === 'IIT' ? 'JEE Advanced rank' : 'JEE Main rank', id, o: 'tested', y: id === 'CSAB' ? '2021 to 2026' : '2016 to 2026' })), ...G.meta.map(m => ({ n: m.name, id: m.id, o: m.odds, y: m.years.length > 1 ? m.years[0] + ' to ' + m.years.at(-1) : String(m.years[0]), c: m.colleges }))];
    const sec = [
      ['Dates for 2027', G.dates.filter(x => hit(x.n + ' dates 2027', a.q)).map(x => box(esc(x.n), x.say, facts(x.d) + `<p>${link(x.u, 'Open the official notice')}</p>`)).join('')],
      ['Counsellings we predict', inn.filter(x => hit(x.n, a.q)).map(x => `<div class="nil"><b>${esc(x.n)}</b><span>${{ tested: 'Tested', rough: 'Rough', none: 'Old cutoffs only' }[x.o]}, cutoffs ${x.y}${x.c ? `, ${num(x.c)} ${x.c === 1 ? 'college' : 'colleges'}` : ''}</span></div>`).join('')],
      ["Universities' own exams", G.exams.filter(x => hit(x.n + x.full + x.at.join(' '), a.q)).map(x => box(esc(x.n) + (x.full ? ` (${esc(x.full)})` : ''), x.at.join('; '), x.n === 'BITSAT' ? '<p>Add your score under your details and the finder gives you a chance.</p>' : '<p>No official cutoff available, so the finder gives no odds.</p>' + x.at.map(n => own[n]).filter(Boolean).map(p => `<h3>${esc(p.n)}</h3>` + facts([['Also accepts', p.acc], ['How seats are filled', p.how], ['B.Tech fee a year', p.fee && '₹' + num(p.fee)], ['Middle pay the university reported', p.pay && '₹' + num(p.pay)]]) + `<p>${link(p.u, 'Open the source page')}</p>`).join(''))).join('')],
      ['States and union territories', G.states.filter(x => hit(x.n + x.ex + x.rank, a.q)).map(x => box(esc(x.n), x.ex, facts([['Ranked on', x.rank], ['Who counts as home', x.home], ['Seats for outsiders', x.out], ['Reservation, in percent', x.res], ['Watch out', x.trap], ['Last calendar', x.cal], ['Cutoffs', ['Rajasthan', 'Uttarakhand', 'Goa', 'Tripura'].includes(x.n) && 'No official cutoff available']]) + `<p>${link(x.u, 'Open the official site')}</p>`)).join('')],
      ['National routes, defence, and foreign scores', G.routes.filter(x => hit(x.n + x.on + x.opens, a.q)).map(x => box(esc(x.n), x.on, facts([['Opens', x.opens], ['Who can apply', x.who], ['Seats', x.seats && num(x.seats)], ['Watch out', x.trap]]) + `<p>${link(x.u, 'Open the official site')}</p>`)).join('')]].filter(s => s[1] && (!a.s || a.s === s[0]));
    $('#out').innerHTML = bar('EXAMS', [['s', 'Show', 'Everything', ['Dates for 2027', 'Counsellings we predict', "Universities' own exams", 'States and union territories', 'National routes, defence, and foreign scores']]]) + (sec.map(s => `<section class="group"><h2>${s[0]}</h2>${s[1]}</section>`).join('') || '<p class="empty">No exam matches that search.</p>');
  }
  function drawColleges() {
    const a = ask.COLLEGES ||= {}, own = a.k === 'Universities with their own admission', open = a.k === 'Universities not settled yet', ways = [...new Set(G.colleges.map(c => c[3].replace(' (to confirm)', '')))].sort();
    const H = bar('COLLEGES', [['k', 'List', 'All colleges', ['Universities with their own admission', 'Universities not settled yet']], ['s', 'State', 'Any state', STATES], ...(own || open ? [] : [['w', 'Main way in', 'Any way', ways], ['t', 'Type', 'Any type', [...new Set(G.colleges.map(c => c[6]))].sort()]])]);
    if (open) {
      const r = G.check.filter(c => (!a.s || c[1] === a.s) && hit(c[0] + ' ' + c[1] + ' ' + c[3], a.q));
      $('#out').innerHTML = H + `<p class="sum"><b>${num(r.length)} universities</b></p><p class="note btext">"Probably" means a study site lists a B.Tech there and nothing official was found. "Not known" means no page settled it. Ask the university before you count on either.</p>` + (r.length ? `<div class="wrap"><table class="big"><thead><tr><th>University</th><th>State</th><th>Runs a B.Tech?</th><th>What was found</th></tr></thead><tbody>${r.slice(0, shown).map(c => `<tr><td>${esc(c[0])}</td><td>${esc(c[1])}</td><td>${esc(c[2])}</td><td style="white-space:normal">${esc(c[3])}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No university matches.</p>') + (r.length > shown ? '<div class="acts"><button class="plain" id="moreRef">Show more</button></div>' : ''); return;
    }
    if (own) {
      const none = new Set(G.colleges.filter(c => c[4] === 'D').map(c => c[0] + c[1]));
      const r = G.private.filter(p => (!a.s || p.s === a.s) && hit(p.n + ' ' + p.c + ' ' + p.ex + ' ' + p.acc, a.q));
      $('#out').innerHTML = H + `<p class="sum"><b>${num(r.length)} universities</b></p>` + r.slice(0, shown).map(p => `<details class="card"><summary><b>${esc(p.n)}</b><span>${esc([p.c, p.s].filter(Boolean).join(', '))}</span></summary><div>${facts([['Own exam', p.ex], ['Accepts', p.acc || (p.jee ? 'JEE Main' : '')], ['SAT from students in India', p.sat && 'Yes'], ['How seats are filled', p.how], ['Engineering seats', p.seats && num(p.seats)], ['B.Tech fee a year', p.fee && '₹' + num(p.fee)], ['Middle pay the university reported', p.pay && '₹' + num(p.pay)], ['Cutoffs', none.has(p.n + p.s) && 'No official cutoff available']]) || '<p>It runs a B.Tech, but how it admits was not found on an official page. Ask the university.</p>'}<p>${link(p.u, 'Open the source page')}</p></div></details>`).join('') + (r.length > shown ? '<div class="acts"><button class="plain" id="moreRef">Show more</button></div>' : ''); return;
    }
    const r = G.colleges.filter(c => (!a.s || c[1] === a.s) && (!a.w || c[3].startsWith(a.w)) && (!a.t || c[6] === a.t) && hit(c[0] + ' ' + c[2] + ' ' + c[1], a.q)), grade = { A: 'Past cutoffs available', B: 'Past cutoffs available', C: 'Past cutoffs available', D: 'No official cutoff available' };
    $('#out').innerHTML = H + `<p class="sum"><b>${num(r.length)} ${r.length === 1 ? 'college' : 'colleges'}</b></p>` + (r.length ? `<div class="wrap"><table class="big"><thead><tr><th>College</th><th>Place</th><th>Type</th><th>Main way in</th><th class="n">Seats 2025</th><th>Cutoffs</th></tr></thead><tbody>${r.slice(0, shown).map(c => `<tr><td>${esc(c[0])}${c[7] ? ' (women only)' : ''}</td><td>${esc(c[2] && c[2] !== c[1] ? c[2] + ', ' + c[1] : c[1])}</td><td>${esc(c[6])}</td><td>${esc(c[3])}</td><td class="n">${+c[5] ? num(c[5]) : ''}</td><td style="white-space:normal">${grade[c[4]] || ''}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No college matches. Try part of the name.</p>') + (r.length > shown ? '<div class="acts"><button class="plain" id="moreRef">Show more</button></div>' : '');
  }
  function drawRules() {
    const a = ask.RULES ||= { s: $('#lives').value || $('#home').value }, up = s => s[0].toUpperCase() + s.slice(1), gs = [...new Set(G.what.map(w => up(w.g)))].sort(), fk = [...new Set(G.fee.map(f => f.k))], card = (h, s, b, u) => `<details class="card"><summary><b>${esc(h)}</b><span>${esc(s)}</span></summary><div>${b}<p>${link(u, 'Open the source page')}</p></div></details>`;
    const f = G.fee.filter(x => (!a.g || a.g === x.k) && (!a.s || x.s.includes(a.s) || x.s === 'All India' || (x.s.startsWith('North-East') && E.NE.includes(a.s))) && hit(x.n + x.s + x.who + x.pays, a.q)), w = G.what.filter(x => (!a.g || a.g === up(x.g)) && hit(x.n + x.e + x.x, a.q));
    $('#out').innerHTML = bar('RULES', [['g', 'Show', 'Everything', [...fk, ...gs]], ['s', 'State, for fee help', 'Any state', STATES]]) +
      (f.length ? `<section class="group"><h2>Help with fees</h2>${f.slice(0, shown).map(x => card(x.n, x.s + ', ' + x.k.toLowerCase(), facts([['Who', x.who], ['What it pays', x.pays], ['Income limit', x.inc]]), x.u)).join('')}</section>` : '') +
      (w.length ? `<section class="group"><h2>Special cases</h2>${w.slice(0, shown).map(x => card(x.n, up(x.g), facts([['What it does', x.e], ['Example', x.x]]), x.u)).join('')}</section>` : '') + (f.length > shown || w.length > shown ? '<div class="acts"><button class="plain" id="moreRef">Show more</button></div>' : '') + (!f.length && !w.length ? '<p class="empty">Nothing matches. Try one word, such as "sibling", "loan" or "gap".</p>' : '');
  }
  function trust() {
    const a = D.accuracy, f = v => v == null || v < 0 ? 'no cases' : Math.round(v * 100) + '%', by = o => G.meta.filter(m => m.odds === o).map(m => esc(m.name)).join(', ');
    $('#out').innerHTML = `<div class="trust"><p>Past years were hidden, predicted from the years before them, and compared with what really happened.</p><div class="wrap"><table><thead><tr><th>When the finder said</th>${G.bins.map(b => `<th class="n">${b}</th>`).join('')}</tr></thead><tbody>${[['JoSAA: IITs', a.iit], ['JoSAA: NITs, IIITs, others', a.nit], ['CSAB Round 1', a.csab]].map(([n, v]) => `<tr><td>${n}</td>${v.map(x => `<td class="n">${f(x)}</td>`).join('')}</tr>`).join('')}${Object.entries(G.accuracy).map(([id, v]) => `<tr><td>${esc(META[id].name)}${META[id].odds === 'rough' ? ' (rough)' : ''}</td>${v.got.map(x => `<td class="n">${f(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>The numbers are how often the seat was really within reach. "20 to 40%" should land between 20 and 40.</p>
    <h2>Three levels of trust</h2><p><b>Tested:</b> all JoSAA and CSAB seats, ${by('tested')}.</p><p><b>Rough:</b> ${by('rough')}. Either too few years are on file to test them, or the test missed.</p><p><b>Last cutoffs only:</b> ${by('none')}.</p>
    <h2>What the odds mean</h2><p>70% means that of ten seats like this one, about seven were still open to a result like yours by the last round. It is not a promise about one seat.</p>
    <h2>Fees and pay</h2><p>Median pay is on file for ${num(Object.keys(C.pay).length)} colleges here, because only colleges that enter the NIRF engineering ranking file it. Another ${num(Object.keys(C.avg.WBJEE).length)} in West Bengal show an average instead, from the profile they gave the state board. All of it is the colleges' own reporting, and nobody audits it. Fees are on file for ${num(Object.values(C.fee).reduce((n, x) => n + Object.keys(x).length, 0))} college entries, mostly from 2024 to 2026 lists. Fees usually rise each year, so check the college's own bill.</p>
    <h2>How "Best for you" is worked out</h2><p>Each seat gets six scores, joined by the weights you set. ROI is five years of package less the fee for the whole degree. For package, ROI and standing, 100 is the best college you have some chance at. Your best option then shows as a match of 100, and the rest show how close they come. The ranking never changes your chance of a seat.</p>
    <p><b>Standing</b> is how hard students fight to get in, with the pull of the branch taken out. A branch that is much easier to get into than the rest of its college scores lower, so a new side branch doesn't borrow the college's name. The NIRF 2025 rank has a small say, 15%, because it rests on figures that colleges send in themselves. Ranks from different exams are never compared directly: what a rank is worth in each counselling is read from the colleges there that filed their pay.</p>
    <p><b>Pay</b> is half the filed median and share placed, and half what the college's standing suggests, because colleges file those figures themselves and nobody audits them. Most colleges file nothing, so theirs is estimated from standing. To test that, each college with a filed median was hidden in turn: the estimate came within 25% of the real figure for ${RANK.test}% of them. The page marks every estimate.</p>
    <p><b>What it can't see:</b> teaching, campus life, and pay by branch. Visit, or ask students there, before you choose between two close matches.</p>
    <h2>What they can't know</h2><p>New branches, changed seat counts and new 2027 rules are not in the past data. A brand-new seat does not appear at all. Colleges leave a counselling too: SSN left Tamil Nadu's in 2026.</p>
    <p>An IIT seat held into the last round ends your chance to sit JEE Advanced again, and accepting an NIT seat has its own further fee. Read each counselling's current rules before you confirm a seat.</p></div>`;
  }

  /* One line that says who the student is. The long form opens under it only when it is needed. */
  let open = null, every = false; const MINE = { BEST: 1, RESULTS: 1, LIST: 1 }, ask1 = k => $('#' + k).closest('label').querySelector('span').textContent;
  function showYou(p) {
    const [h, l] = PAGES[tab] || PAGES.BEST, done = [...JEE, ...OWN].filter(k => p[k]); $('#title').textContent = h; $('#lead').textContent = l; if (location.hash) document.title = `${h} | RankReach`;
    if (open === null) open = !done.length; const show = !!MINE[tab]; $('#you').hidden = !show; $('#me').hidden = !show || !open; $('#change').textContent = open ? 'Close' : 'Change'; $('#change').setAttribute('aria-expanded', open);
    $('#youis').innerHTML = done.length ? `<b>${esc($('#cat').selectedOptions[0]?.textContent || 'General')}, ${esc(($('#sex').selectedOptions[0]?.textContent || 'gender not given').toLowerCase())}, ${esc(p.home || 'no state chosen')}.</b> ${done.map(k => `${esc(ask1(k))} ${num(p[k])}`).join(', ')}.` : '<b>Tell us about yourself and your exams to see your colleges.</b>';
    document.querySelectorAll('[data-st]').forEach(e => { const k = e.querySelector('input').id; e.hidden = !every && !p[k] && ![p.home, p.lives].includes(e.dataset.st); }); $('#allstates').hidden = every;
  }

  function draw() {
    const p = me(), had = document.activeElement?.id, at = document.activeElement?.selectionStart; store.set('tab3', tab); store.set('pick', pick); document.body.dataset.tab = tab; showYou(p);
    document.querySelectorAll('.catrank').forEach(e => e.style.display = p.cat === 'GEN' ? 'none' : ''); document.querySelectorAll('.pwdrank').forEach(e => e.style.display = p.pwd ? '' : 'none');
    document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab)); { const n = $('.tabs'), a = $('.tabs [aria-selected=true]'); if (a && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - (n.clientWidth - a.offsetWidth) / 2; }
    for (const e of document.querySelectorAll('#count, .count')) e.textContent = list.length || ''; $('#filters').style.display = $('#picks').style.display = tab === 'RESULTS' ? '' : 'none'; $('#wish').hidden = tab !== 'BEST'; $('#sum').textContent = ''; $('#notes').innerHTML = '';
    ({ BEST: () => drawBest(p), RESULTS: () => drawResults(p), EXAMS: drawExams, COLLEGES: drawColleges, RULES: drawRules, LIST: () => drawList(p), TRUST: trust }[tab] || (() => { tab = 'BEST'; draw(); }))();
    if (had && document.activeElement?.id !== had) { const e = document.getElementById(had); if (e) { e.focus({ preventScroll: true }); if (at != null && e.type === 'search') e.setSelectionRange(at, at); } }
  }
  /* Changing the tool also slides its name into view, because the row of names is wider than a phone. */
  const change = t => { tab = t; limit = shown = 60; bestLimit = 25; draw(); document.querySelector('.tabs [aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); scrollTo({ top: 0, behavior: 'instant' }); };
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'change' || b.id === 'done') { open = !open; draw(); if (b.id === 'done') scrollTo(0, 0); else if (open) $('#cat').focus({ preventScroll: true }); }
    else if (b.id === 'allstates') { every = true; draw(); }
    else if (b.dataset.tab) { if (b.dataset.tab !== tab) { history.replaceState(null, '', '#' + b.dataset.tab); change(b.dataset.tab); } }
    else if (b.dataset.branch) { const g = b.dataset.branch, n = wish.branches.indexOf(g); n >= 0 ? wish.branches.splice(n, 1) : wish.branches.push(g); store.set('wish', wish); showWish(); bestLimit = 25; draw(); }
    else if (b.id === 'moreBest') { bestLimit += 25; draw(); }
    else if (b.dataset.pick) { if (b.dataset.go) tab = b.dataset.go; pick = b.dataset.pick; limit = 60; draw(); scrollTo(0, 0); }
    else if (b.classList.contains('star')) { const id = b.dataset.id, o = results(b.dataset.from, me()).find(x => x.id === id); inList(id) ? list = list.filter(x => x.id !== id) : list.push({ id, tab: o.tab, inst: o.inst, prog: o.prog }); store.set('list2', list); const on = inList(id); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Saved' : 'Save'; for (const e of document.querySelectorAll('#count, .count')) e.textContent = list.length || ''; }
    else if (b.dataset.swap) { const i = +b.dataset.swap, j = +b.dataset.with; [list[i], list[j]] = [list[j], list[i]]; store.set('list2', list); draw(); }
    else if (b.dataset.del) { list = list.filter(x => x.id !== b.dataset.del); store.set('list2', list); draw(); }
    else if (b.id === 'moreRows') { limit += 60; draw(); }
    else if (b.id === 'moreRef') { shown += 60; draw(); }
    else if (b.id === 'print') window.print();
    else if (b.id === 'clear') { $('#me').reset(); set = {}; store.set('set', set); Object.assign(wish, { branches: [], budget: 0, far: '', floor: 0.4, others: false, degrees: false, known: false, weights: { ...X.WEIGHTS } }); store.set('wish', wish); $('#w-budget').value = ''; $('#w-far').value = ''; $('#w-floor').value = 0.4; ['others', 'degrees', 'known'].forEach(k => $('#w-' + k).checked = false); showWish(); saved.district = ''; districtsOf = null; draw(); }
    else if (b.id === 'csv') { const q = s => '"' + String(s).replace(/"/g, '""') + '"', P = me(), L = current(P), t = '\ufeffCounselling,Order,College,Branch,Chance,Pool,Last cutoff,Year,Fee a year,Fee session,Median pay,Pay batch,Average pay by the college,Average pay year\r\n' + L.map(x => [q(name(x.tab)), L.filter(y => (y.tab === 'IIT' ? 'NIT' : y.tab) === (x.tab === 'IIT' ? 'NIT' : x.tab)).indexOf(x) + 1, q(x.inst), q(x.prog), x.live ? odds(x.live).t : '', q(x.live ? poolName(x.live.best, x.tab) : ''), x.live ? x.live.best.close : '', x.live ? x.live.best.closeYear : '', ...((f, u) => [f ? f.lo : u ? u.v : '', f ? f.session : u ? 'UPTAC average' : ''])(E.fee(C, x.live || x, P), E.usual(C, x.live || x, P)), ...(y => [y ? y.b.at(-1)[1] : '', y ? y.b.at(-1)[0] : ''])(E.pay(C, x)), ...(v => [v ? v.b.at(-1)[2] : '', v ? v.b.at(-1)[0] : ''])(E.avg(C, x))].join(',')).join('\r\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv' })); a.download = 'my-choice-list.csv'; a.click(); }
  });
  let wait; const later = () => { clearTimeout(wait); wait = setTimeout(() => { limit = 60; draw(); }, 200); };
  $('#me').addEventListener('input', later); $('#wish').addEventListener('input', e => {
    X.PARTS.forEach(k => wish.weights[k] = +$('#w-' + k).value); wish.budget = +$('#w-budget').value.replace(/[^\d]/g, '') || 0; wish.far = $('#w-far').value; wish.floor = +$('#w-floor').value; ['others', 'degrees', 'known'].forEach(k => wish[k] = $('#w-' + k).checked); store.set('wish', wish); showWish(); bestLimit = 25; later();
  }); $('#filters').addEventListener('input', later); $('#me').addEventListener('submit', e => e.preventDefault());
  $('#notes').addEventListener('change', e => {                                 // the rules panel of one state
    const t = e.target, s = set[pick] ||= {}; if (t.dataset.set) s[t.dataset.set] = t.type === 'checkbox' ? t.checked : t.value; else if (t.dataset.extra) s.x = t.checked ? [...(s.x || []), t.dataset.extra] : (s.x || []).filter(x => x !== t.dataset.extra); else return;
    store.set('set', set); cache = {}; limit = 60; draw();
  });
  $('#out').addEventListener('input', e => { const k = e.target.dataset.ask; if (k) { (ask[tab] ||= {})[k] = e.target.value; shown = 60; later(); } });
  addEventListener('hashchange', () => { const h = fromHash(); if (h && h !== tab) change(h); });
  draw();
})();

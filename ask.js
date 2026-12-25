/* The rank box on the plain pages. It keeps the answers under the same names as the home page, then opens the results. Nothing is sent anywhere. */
(() => {
  const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const read = v => { const n = parseFloat(String(v ?? '').replace(/[,\s]/g, '')); return n > 0 ? n : 0; }, show = n => n.toLocaleString('en-IN', { maximumFractionDigits: 4 }), open = () => { location.href = '/#results'; };

  document.querySelectorAll('form.ask[data-exam]').forEach(f => {
    const k = f.dataset.exam, box = f.elements, say = f.querySelector('.small'), calm = say.textContent, ck = ['main', 'adv'].includes(k) ? k + 'Cat' : k + 'c', max = +f.dataset.max || (k === 'MHTCET' ? 100 : 0), me = get('me', {}), set = get('set', {});
    const fill = (n, v) => { if (box[n] && v) { box[n].value = v; if (box[n].tagName === 'SELECT' && box[n].value !== String(v)) box[n].selectedIndex = 0; } };
    fill('mark', read(me[k]) && show(read(me[k]))); fill('m200', me.TNEAm); fill('crank', read(me[ck]) && show(read(me[ck]))); fill('cat', me.cat); fill('sex', me.sex); fill('home', me.home); fill('scat', set[k]?.cat); fill('area', set[k]?.area);
    const wrong = (t, e) => { say.textContent = t; say.classList.add('bad'); e.focus(); };
    f.addEventListener('input', () => { say.textContent = calm; say.classList.remove('bad'); });
    f.addEventListener('change', e => { if (['mark', 'crank'].includes(e.target.name) && !max && read(e.target.value)) e.target.value = show(Math.round(read(e.target.value))); });
    f.addEventListener('submit', e => {
      e.preventDefault(); const v = read(box.mark.value), m = read(box.m200?.value), c = read(box.crank?.value);
      if (!v && !m) return wrong(box.m200 ? 'Type your rank or your mark first.' : max === 100 && k === 'MHTCET' ? 'Type your percentile first.' : max ? 'Type your marks first.' : 'Type your rank first.', box.mark);
      if (max && v > max) return wrong(`This exam goes up to ${max}. Check the number.`, box.mark); if (m > 200) return wrong('The mark is out of 200. Check the number.', box.m200);
      if (c && v && c > v) return wrong('Your category rank is larger than your common rank. Check that they are in the right boxes.', box.crank);
      if (k === 'main' && v < 100 && /\./.test(box.mark.value)) return wrong('That looks like a percentile. This box needs your rank.', box.mark);
      if (v) me[k] = String(v); else delete me[k]; if (box.m200) { if (m) me.TNEAm = String(m); else delete me.TNEAm; } if (box.crank) { if (c) me[ck] = String(c); else delete me[ck]; }
      if (box.cat) me.cat = box.cat.value; if (box.sex) me.sex = box.sex.value; if (box.home) { if (!me.lives || me.lives === me.home) me.lives = ''; me.home = box.home.value; }
      if (box.scat) (set[k] ||= {}).cat = box.scat.value; if (box.area) (set[k] ||= {}).area = box.area.value;
      if (!put('me', me)) return wrong('Your browser does not let this page keep your answers. Type them on the home page instead.', box.mark); put('set', set); put('exam', k); if (f.dataset.where) put('start', f.dataset.where); open();
    });
  });

  /* Percentile to rank: the share of students above you, times how many sat the exam. */
  const p = document.getElementById('pct'); if (p) {
    const box = p.elements.p, out = document.getElementById('pout'), N = +p.dataset.of, calm = out.textContent;
    const near = r => { const m = r < 1000 ? 10 : r < 10000 ? 100 : r < 100000 ? 1000 : 5000; return Math.max(1, Math.round(r / m) * m); };
    const go = () => {
      const v = parseFloat(box.value.replace(',', '.')); if (!box.value.trim()) { out.textContent = calm; return 0; } if (!(v >= 0 && v <= 100)) { out.textContent = 'A percentile is between 0 and 100.'; return 0; }
      const r = near((100 - v) * N / 100); out.innerHTML = `About rank <b>${show(r)}</b>. <button type="submit" class="link">See what it opens</button>`; return r;
    };
    box.addEventListener('input', go); p.addEventListener('submit', e => { e.preventDefault(); const r = go(); if (!r) return; const me = get('me', {}); me.main = String(r); if (put('me', me)) { put('exam', 'main'); open(); } });
  }
})();

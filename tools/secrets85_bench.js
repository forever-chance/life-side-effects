// 275.85 «Тайное и последствия»: стенд отношений (fixes27585.js) — те же функции, что в игре, в браузере.
//   node tools/secrets85_bench.js [жизней=6] [лет=10]          (INF=off — без индекса, BASE=1 — без fixes27585*.js)
// Сценарии: «1 + 3 тайные связи», «1 + 1», «близость раз в 2 месяца» — через сколько месяцев партнёр спрашивает и узнаёт
// (цель — при трёх связях медианно 4–12 мес.); связь у партнёра без черт, «Непостоянного» и «Верного» за 10 лет — была и
// вы узнали. Напряжение партнёра держится не выше 30, чтобы он не ушёл раньше.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes27585(-data|-win)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
async function page(browser, { country = 'es', seed = 27580, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx);
  const pg = await ctx.newPage(); const errors = [], warns = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  pg.on('console', m => { if (m.type() === 'warning') warns.push(m.text()); });
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed); if (window.__detBirth) __detBirth();
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
    };
    window.__grow = (to = 34) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 60; p.inner.strain = 5; } return p; };
    window.__kid = (age = 0, gender = 'f', P = null) => {
      const k = person('Ребенок', age, gender, s.country); k.city18 = residenceCity(); k.country = s.country; k.birth49 = { method: 'birth', parents: ['player', P?.id].filter(Boolean) };
      k.bio27 = k.bio27 || {}; k.bio27.parents = ['player', P?.id].filter(Boolean);
      if (P) k.parentId = P.id; k.bond = 75; s.people.push(k); enrichPerson(k); k.role = 'Ребенок'; k.age = age; k.inner.trust = 70; return k;
    };
    window.__adult = (o = {}) => {
      __grow(o.age || 34);
      s.job = generateJob(); s.job.salary = Math.round(c().wage * (o.salary ?? 1.5));
      s.cash = c().cost * 6;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close();
      s.cash = c().cost * (o.cashK ?? 3);
      s.pending = []; s.clock.running = false; s.illness = null;
      s.workHours = 40; s.hoursJob = s.job.title;
      const co = company18(); co.months = 24; co.performance = 65; co.finance = 70; co.size = 'medium';
      if (s.character43) s.character43.ids = [];
      return s.job;
    };
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__calm = rand => () => .1 + .89 * rand();
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors, warns };
}


// ---------- Стенд ----------
(async () => {
  const N = Math.max(1, Number(process.argv[2]) || 6), YEARS = Math.max(1, Number(process.argv[3]) || 10);
  const browser = await chromium.launch();
  const rows = { three: [], casual: [], one: [], cheat: { plain: [], fickle: [], loyal: [] } };
  try {
    for (let i = 0; i < N; i++) {
      const { pg, ctx, errors } = await page(browser, { country: ['de', 'ru', 'es', 'us'][i % 4], gender: i % 2 ? 'f' : 'm', seed: 85000 + i });
      const r = await ev(pg, ([YEARS]) => {
        const mk = (role, bond, o = {}) => { const p = __person(role, bond, o.age ?? 33, o.g || (s.gender === 'f' ? 'm' : 'f')); p.orientation = 'hetero'; p.country = s.country; p.city18 = residenceCity(); p.inner.trust = 60; p.inner.strain = 10; p.inner.affection = 65; if (o.traits) { p.character43 = p.character43 || {}; p.character43.ids = o.traits; } return p; };
        const mon = () => { __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); const got = (s.pending || []).map(q => q.type); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } return got; };
        const side = (P, Z) => saveSideRelationships63([...activeSideRelationships63(), { partnerId: P.id, otherId: Z.id, startedTick: s.clock.ticks, discovered: false }]);
        const reset = () => { for (const q of s.people) if (q.role === 'Партнер') q.alive = false; saveSideRelationships63([]); if (s.secret27585) { s.secret27585.fl = []; s.secret27585.ult = []; } };
        const meet = (p, kind) => { const t = task16('meeting53', 'Встреча · ' + p.name, 1, { person53: p.id, meeting53: kind, home53: s.country, city53: residenceCity(), startCostRatio: 0 }, 2); if (t) { t.progress = t.duration; try { finishTask(t); } catch (e) {} } };
        __adult({ age: 33 }); s.orientation = 'hetero'; ensureRelations();
        const out = {};
        const first = (setup, months) => { reset(); const P = mk('Партнер', 65); P.partnerSince = s.year - 3; P.cohabit = true; const tick = setup(P); let q = null, rv = null; for (let m = 1; m <= months; m++) { tick(m); const g = mon(); if (q == null && g.some(x => x === 'sus27585')) q = m; if (rv == null && (P.know27585 || P.role !== 'Партнер')) rv = m; if (rv != null) break; } return [q, rv]; };
        out.three = first(P => { const L = [0, 1, 2].map(() => { const z = mk('Знакомый', 60); side(P, z); return z; }); return m => { if (m % 2) for (const z of L) z.contactTick05 = s.clock.ticks; }; }, 48);
        out.one = first(P => { const z = mk('Знакомый', 60); side(P, z); return m => { if (m % 2) z.contactTick05 = s.clock.ticks; }; }, 120);
        out.casual = first(P => { const z = mk('Знакомый', 60, { }); z.inner.affection = 80; return m => { if (m % 2 === 0) meet(z, 'benefits'); }; }, 120);
        out.cheat = {};
        for (const [k, tr] of [['plain', []], ['fickle', ['trait-46']], ['loyal', ['trait-16']]]) {
          reset(); const P = mk('Партнер', 65, { traits: tr }); P.partnerSince = s.year - 2; P.cohabit = true;
          let had = 0, known = 0;
          for (let m = 0; m < YEARS * 12; m++) { mon(); if (P.role !== 'Партнер' || !P.alive) break; if (P.aff27585) had = 1; if (P.aff27585?.known === 2) known = 1; P.inner.strain = Math.min(P.inner.strain, 30); }
          out.cheat[k] = [had, known];
        }
        return out;
      }, [YEARS]);
      if (r.error) { console.log('жизнь ' + i + ': ' + r.error); }
      else {
        rows.three.push(r.three); rows.one.push(r.one); rows.casual.push(r.casual);
        for (const k of Object.keys(rows.cheat)) rows.cheat[k].push(r.cheat[k]);
      }
      if (errors.length) console.log('ошибки страницы: ' + errors.slice(0, 2).join(' | '));
      await ctx.close();
    }
  } finally { await browser.close(); }
  const med = a => { const x = a.filter(v => v != null).sort((p, q) => p - q); return x.length ? x[Math.floor(x.length / 2)] : '—'; };
  const share = a => a.length ? Math.round(100 * a.filter(Boolean).length / a.length) + '%' : '—';
  console.log('\nЖизней: ' + N + ', лет на связи партнёра: ' + YEARS);
  console.log('Ваши тайны (медиана, мес.): вопрос / раскрытие');
  for (const k of ['three', 'one', 'casual']) console.log('  ' + { three: '1 + 3 тайные связи', one: '1 + 1 тайная связь', casual: 'близость раз в 2 мес.' }[k] + ': ' + med(rows[k].map(x => x[0])) + ' / ' + med(rows[k].map(x => x[1])) + '  (раскрылось: ' + share(rows[k].map(x => x[1] != null)) + ')');
  console.log('Связь у партнёра за ' + YEARS + ' лет (была / вы узнали):');
  for (const k of Object.keys(rows.cheat)) console.log('  ' + { plain: 'без черт', fickle: 'Непостоянный', loyal: 'Верный' }[k] + ': ' + share(rows.cheat[k].map(x => x[0])) + ' / ' + share(rows.cheat[k].map(x => x[1])));
})();

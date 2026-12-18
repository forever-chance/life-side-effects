// Проверки сборки 369 (сверка №21): свадьбы людей мира по закону о браке пар одного пола; роль «Знакомство» в тексте;
// провожатый не в списке гостей 340. Заготовка страницы — из verify27580_marriage.js. BASE=1 — без fixes369.js (п.1, п.2 падают).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="fixes369\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); };
const note = t => console.log('     ' + t);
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



(async () => {
  const browser = await chromium.launch();
  const PAIR = `(o)=>{ __adult({age:40});
    const mk=(role,g)=>{const p=__person(role,70,34,g);p.country=s.country;p.city18=residenceCity();return p;};
    const A=mk('Сестра','f'),B=mk('Партнёр близкого',o.g);
    adultState55(A).partner=B.id;adultState55(B).partner=A.id;adultState55(A).pairedAt=s.clock.ticks-30;adultState55(B).pairedAt=s.clock.ticks-30;
    A.npcMarried54=B.npcMarried54=false; return [A,B]; }`;
  for (const [cc, g, expect, label] of [['ru','f',false,'Россия, пара одного пола'],['ru','m',true,'Россия, пара разного пола'],['jp','f',false,'Япония (сертификат)'],['es','f',true,'Испания (брак)'],['it','f',true,'Италия (гражданский союз)']]) {
    const { pg, errors } = await page(browser, { country: cc, seed: 369 });
    const r = await ev(pg, ([PAIR, g]) => {
      const pair = eval(PAIR)({ g }); const [A, B] = pair;
      const el = weddingEligible132(A);
      const plan = planWeddingSoc270(A);
      // свадьба, запланированная раньше (старое сохранение): срок вышел
      const z = socialFix270(); z.weddings = z.weddings.filter(w => w.host !== A.id);
      const w = { id: 'w369', host: A.id, partner: B.id, planned: s.clock.ticks - 4, due: s.clock.ticks, status: 'planned', invite: null, delays: 0 };
      z.weddings.push(w);
      const L0 = s.log.length; marrySoc270(A, B, w, null);
      const recs = s.log.slice(0, Math.max(0, s.log.length - L0 + 1)).map(x => x.title + ' | ' + x.text).filter(t => t.includes(A.name));
      return { el, plan: !!plan, status: w.status, married: !!A.npcMarried54, recs, mem: (A.memories || []).slice(-1)[0] || '' };
    }, [PAIR, g]);
    if (r.error) { check(false, label + ': ошибка', r.error); await pg.context().close(); continue; }
    check(r.el === expect && r.plan === expect, label + ': свадьба ' + (expect ? 'возможна' : 'не планируется'), r);
    check(r.married === expect && (expect ? r.status === 'held' : r.status === 'cancelled'), label + ': срок запланированной свадьбы — ' + (expect ? 'брак' : 'отменена'), r);
    if (cc === 'it') check(r.recs.some(t => /гражданский союз/.test(t)) && !r.recs.some(t => /поженились/.test(t)), label + ': запись — гражданский союз', r.recs);
    if (cc === 'es') check(r.recs.some(t => /поженились/.test(t)), label + ': запись — поженились', r.recs);
    if (cc === 'ru' && !expect) check(!r.recs.some(t => /поженились/.test(t)), label + ': записи «поженились» нет', r.recs);
    check(!errors.length, label + ': ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  // 2. Роль «Знакомство» в тексте и 3. провожатый не среди гостей 340.
  {
    const { pg, errors } = await page(browser, { country: 'in', seed: 3692 });
    const r = await ev(pg, () => {
      __adult({ age: 40 });
      const m = __person('Знакомство', 30, 35, 'm'), f = __person('Знакомство', 30, 35, 'f');
      m.role = f.role = 'Знакомство';
      const kids = (typeof kinLabel2757 === 'function') ? [kinLabel2757(m), kinLabel2757(f)] : [];
      const esc = __person('Тетя', 60, 50, 'f'), g1 = __person('Друг', 60, 40, 'm');
      const txt = typeof guestText340 === 'function' ? guestText340({ g: [esc.id, g1.id], esc: esc.id, x: 0 }) : '';
      return { rw: [roleWord2731(m), roleWord2731(f)], kids, txt, esc: esc.name, g1: g1.name };
    });
    if (r.error) check(false, 'роль и гости: ошибка', r.error);
    else {
      check(r.rw[0] === 'Знакомый' && r.rw[1] === 'Знакомая', 'roleWord2731: «Знакомство» → «Знакомый/Знакомая»', r.rw);
      check(!r.kids.some(k => /Знакомство/.test(k)), 'kinLabel2757: без «Знакомство»', r.kids);
      check(r.txt.includes(r.g1) && !r.txt.includes(r.esc), '340: провожатого нет в списке гостей', r);
    }
    check(!errors.length, 'ошибок страницы нет', errors.slice(0, 3));
    await pg.context().close();
  }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

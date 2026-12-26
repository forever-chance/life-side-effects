// Проверки сборки 456 «Учёба: подача и PhD» (study456-data.js, study456.js).
//   node tools/verify456_study.js            — с индексом цен 294
//   INF=off node tools/verify456_study.js    — без индекса
//   BASE=1 — index.html без study456*: проверки нового поведения падают.
// Под navigator.webdriver новое включает window.__study456On.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NOFILES = INDEX0.replace(/<script src="study456(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NOFILES : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));

async function page(browser, { country = 'kr', seed = 416, age = '18', gender = 'm', inf = process.env.INF || '', flags = ['study456'], index = INDEX, w = 1280, h = 900, theme = '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  if (theme) await ctx.addInitScript(t => { try { window.localStorage.setItem('life393-theme', t); } catch (e) {} }, theme);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.addInitScript(flags => { for (const f of flags) window['__' + f + 'On'] = true;  }, flags);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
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
const acorn = (() => { try { return require('acorn'); } catch (e) { return require('/opt/node-tools/node_modules/acorn'); } })();
const EXTRA = () => {
  window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
  // Программа в стране героя: в его городе, если есть, иначе герой «живёт» в городе программы.
  window.__prog = (level, o = {}) => {
    const L = programs16.filter(p => p.country === s.country && p.level === level && (o.paid == null || (o.paid ? p.fee > 0 : !(p.fee > 0))) && (!o.field || p.field === o.field) && (!o.lang || p.language === o.lang));
    let p = L.find(p => p.city === residenceCity()) || L[0];
    if (p && p.city !== residenceCity()) { s.housing.city = p.city; s.city18 = p.city; }
    return p;
  };
  window.__offer = (p, st = 'offered', ago = 0) => { const a = { id: id16('admission'), program: p.id, status: st, probability: .9, roll: .1, submitted: s.clock.ticks - ago, expires: s.clock.ticks + 3, scholarship: null }; path16().applications.push(a); return a; };
  window.__lang = l => { const x = path16(); x.languages[l] = 6; x.languagesDeclared = true; };
};
async function setup(browser, opt = {}) { const r = await page(browser, opt); await r.pg.evaluate(EXTRA); return r; }

(async () => {
  console.log((BASE ? 'BASE: без study456' : 'код: study456') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  // ---------- 0. Подключение и правила ----------
  {
    const ix = INDEX0, at = f => ix.indexOf('src="' + f);
    check(at('study456-data.js') > at('fixes442.js') && at('study456.js') > at('study456-data.js') && at('study456.js') < at('fixes27590-data.js'), '0. study456-data.js и study456.js — после fixes442, перед fixes27590*.js');
    const assets = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'));
    check(['study456.js', 'study456-data.js'].every(f => assets.includes(f)), '0. новые файлы — в offline-assets.json');
    const wk = fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8'), ld = fs.readFileSync(path.join(ROOT, 'launch414-data.js'), 'utf8');
    { const cm = wk.match(/life-offline-317\.(\d+)/), bm = ld.match(/name:'(\d+)(?:\.\d+)?'/), lm = ld.match(/cache:'317\.(\d+)'/);
      check(!!cm && +cm[1] >= 317 && !!bm && +bm[1] >= 456 && !!lm && lm[1] === cm[1], '0. кэш 317.317+ и build414 — 456+ (кэш build414 = кэш воркера)', [cm && cm[0], bm && bm[0], lm && lm[0]]); }
    const code = fs.readFileSync(path.join(ROOT, 'study456.js'), 'utf8'), ast = acorn.parse(code, { ecmaVersion: 2022 });
    check(!ast.body.some(n => n.type === 'VariableDeclaration' && n.kind !== 'const'), '0. study456.js: верхних let/var нет (проба 351)');
    check(!/Math\.random\(\)/.test(code), '0. study456.js не зовёт Math.random()');
    const ta = fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8');
    check(/LIVE_DATA = \{[^}]*'study456-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'study456-data\.js'/.test(ta), '0. study456-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(/study456: 456/.test(fs.readFileSync(path.join(ROOT, 'tools/order_check.js'), 'utf8')), '0. LATE.study456 = 456');
    check(/(Текущая сборка —|до неё) 456/.test(fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8').split('\n## ')[0]), '0. 456 в верхней строке CLAUDE.md');
    const reg = require('./lib/countries.js').ALL;
    const D = (() => { const sb = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'study456-data.js'), 'utf8') + ';window.cfg456=cfg456;window.T456=T456;')(sb); return sb; })();
    for (const k of ['dep', 'sys', 'phd']) { const miss = reg.filter(cc => !D.cfg456[k][cc]); check(!miss.length, '0. cfg456.' + k + ' — строка на каждую страну реестра', miss); }
    { const miss = ['computing', 'engineering', 'medicine', 'care', 'business', 'law', 'education', 'science', 'arts', 'media', 'trade', 'service'].filter(f => !(D.T456.phd.topics[f] || []).length); check(!miss.length, '0. темы PhD — у всех 12 направлений', miss); }
    if (process.env.DOCS === '1') {
      const out = ['# Тексты сборки 456 «Учёба: подача и PhD»', '', 'Собрано из study456-data.js (`DOCS=1 node tools/verify456_study.js`). Правьте данные, потом пересоберите.', ''];
      const walk = (o, p) => { for (const [k, v] of Object.entries(o)) { if (typeof v === 'string') out.push('- `' + p + k + '` — ' + v); else if (Array.isArray(v)) out.push('- `' + p + k + '` — ' + v.join(' · ')); else if (v && typeof v === 'object') walk(v, p + k + '.'); } };
      walk(D.T456, '');
      out.push('', '## Залог за место по странам', '');
      for (const cc of reg) { const d = D.cfg456.dep[cc]; out.push('- ' + cc + ': ' + (d.k > 0 ? 'доля расходов ' + d.k : d.fm ? d.fm + ' мес. платы' : 'нет') + (d.cr === 0 ? ', не возвращается' : '') + (d.who === 'foreign' ? ', только иностранцам' : '') + ' — ' + d.src + ' (' + d.c + ')'); }
      out.push('', '## Системы подачи', '');
      for (const cc of reg) { const d = D.cfg456.sys[cc]; out.push('- ' + cc + ': ' + (d.lim ? 'до ' + d.lim + ' заявок' : 'без предела') + (d.win ? ', один список в год' : '') + (d.cut ? ', проходной балл' : '') + ' — ' + d.src + ' (' + d.c + ')'); }
      out.push('', '## Оплачиваемая аспирантура', '');
      for (const cc of reg) { const d = D.cfg456.phd[cc]; if (d.k > 0) out.push('- ' + cc + ': ' + d.k + ' средней зарплаты, ' + d.m + ' мес., ' + (d.kind === 'job' ? 'договор' : 'стипендия') + ' — ' + d.src + ' (' + d.c + ')'); }
      fs.mkdirSync(path.join(ROOT, 'docs/plans/study'), { recursive: true });
      fs.writeFileSync(path.join(ROOT, 'docs/plans/study/texts-456.md'), out.join('\n') + '\n');
      note('0. docs/plans/study/texts-456.md собран');
    }
  }
  const browser = await chromium.launch();
  try {
    // ---------- 1. Без флага — s побайтово как без файлов ----------
    {
      const run = async index => {
        const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4561, flags: [], index });
        const r = await ev(pg, () => {
          __adult({ age: 24 }); __noAuto();
          const p = __prog('bachelor', { paid: true }), q = __prog('bachelor', { paid: true });
          const a = __offer(p), b = __offer(programs16.find(x => x.country === 'us' && x.level === 'bachelor' && x.id !== p.id));
          acceptStudy16(a.id); s.job = null; studyStart16(a.id, 'self');
          for (let i = 0; i < 10; i++) __month();
          const sv = s.savedAt; delete s.savedAt; const out = SNAP(); s.savedAt = sv; return out;
        });
        await ctx.close(); return { r, errors };
      };
      const A = await run(NOFILES), B = await run(INDEX0);
      if (typeof A.r === 'string' && typeof B.r === 'string' && A.r !== B.r) { const a = JSON.parse(A.r), b = JSON.parse(B.r), out = []; const walk = (x, y, p) => { if (out.length > 8 || x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); note('1. разница: ' + out.join(' | ')); }
      check(typeof A.r === 'string' && A.r === B.r, '1. без window.__study456On — s побайтово как без файлов 456 (принять место, учёба, 10 мес.)', typeof A.r === 'string' ? '' : A.r);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', [...A.errors, ...B.errors]);
    }
    // ---------- 2. Залог: принять, отказ от остальных, засчитать; прогноз = факт ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4562 });
      const r = await ev(pg, () => {
        __adult({ age: 24, cashK: 3 }); __noAuto(); const out = {};
        const p = __prog('bachelor', { paid: true }); out.p = p && p.id;
        const a = __offer(p), o2 = programs16.find(x => x.country === 'us' && x.level === 'bachelor' && x.id !== p.id && x.fee > 0), b = __offer(o2);
        const q = depQ456(a, p); out.q = q;
        // окно предложения: строка залога, подсказка на «Принять», кнопка «Сравнить»
        openDecision24('study', a.id); out.labels = __labels(); out.modal = __modal().slice(0, 900); __close();
        const c0 = s.cash, r0 = __rand();
        acceptStudy16(a.id); out.rand = r0();
        out.paid = Math.round(c0 - s.cash); out.dep = JSON.stringify(a.dep456); out.b = b.status;
        out.rec = s.log[0].title + ': ' + s.log[0].text;
        s.job = null; const ok = studyStart16(a.id, 'self'); const t = path16().study;
        out.t = t && JSON.stringify(t.dep456); out.st = a.dep456.st; out.tick = s.clock.ticks;
        out.line = (at27514(1, lines27514).inc || []).filter(x => x.id === 'dep456').map(x => Math.round(x.v));
        out.mb = monthlyBudget().dep456;
        const F = forecast27514(6), fact = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        out.done = t.dep456.done; out.bad = __bad();
        return out;
      });
      note('2. ' + JSON.stringify({ q: r.q, paid: r.paid, dep: r.dep, b: r.b, t: r.t, line: r.line, mb: r.mb }).slice(0, 700));
      check(!r.error && r.q && r.q.x > 0 && r.q.cr === 1, '2. в США у платной программы есть залог за место (засчитывается)', r);
      check(!r.error && (r.labels || []).some(l => /^Сравнить предложения · 2$/.test(l)) && /Залог за место/i.test(r.modal || ''), '2. окно предложения: строка «Залог за место» и «Сравнить предложения · 2»', [r.labels, r.modal]);
      check(!r.error && Math.abs(r.paid - r.q.x) <= 1 && /held/.test(r.dep || ''), '2. «Принять» — залог списан сразу', r);
      check(!r.error && r.rand === 0, '2. принятие не тратит Math.random', r.rand);
      check(!r.error && r.b === 'declined' && /Залог за место/.test(r.rec || '') && /отказались/.test(r.rec || ''), '2. остальные предложения — отказ, запись называет залог', [r.b, r.rec]);
      check(!r.error && r.st === 'credit' && /"t1":/.test(r.t || ''), '2. начало учёбы — залог в счёт платы', [r.st, r.t]);
      check(!r.error && r.line.length === 1 && Math.abs(r.line[0] - r.q.x) <= 1 && Math.abs(r.mb - r.q.x) <= 1, '2. строка «Залог за место — в счёт платы» и monthlyBudget в месяце первой платы', [r.line, r.mb]);
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '2. прогноз на 6 месяцев = факт с залогом (разница ' + diffs.join(', ') + ')', r);
      check(!r.error && r.done === true, '2. залог засчитан один раз', r.done);
      check(!r.error && !(r.bad || []).length, '2. без NaN', r.bad);
      check(!errors.length, '2. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 3. Залог сгорает; Япония — вступительный взнос ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4563 });
      const r = await ev(pg, () => {
        __adult({ age: 24, cashK: 3 }); __noAuto(); const out = {};
        const p = __prog('bachelor', { paid: true }), a = __offer(p);
        acceptStudy16(a.id); a.status = 'expired'; __month();
        out.st = a.dep456 && a.dep456.st; out.rec = s.log.filter(e => /^Залог не вернули/.test(e.title)).map(e => e.text);
        __month(); out.again = s.log.filter(e => /^Залог не вернули/.test(e.title)).length;
        return out;
      });
      check(!r.error && r.st === 'lost' && r.rec.length === 1 && r.again === 1, '3. место не начато — залог сгорает, одна запись', r);
      check(!errors.length, '3. без ошибок страницы', errors);
      await ctx.close();
      const J = await setup(browser, { country: 'jp', seed: 4564 });
      const j = await ev(J.pg, () => {
        __adult({ age: 24, cashK: 3 }); __noAuto();
        const p = __prog('bachelor', { paid: true }); if (!p) return { none: 1 };
        __lang(p.language); const a = __offer(p), q = depQ456(a, p); acceptStudy16(a.id); s.job = null; studyStart16(a.id, 'self');
        return { q, st: a.dep456 && a.dep456.st, t: path16().study && path16().study.dep456 };
      });
      check(!j.error && (j.none || (j.q && j.q.cr === 0 && j.st === 'fee' && !j.t)), '3. Япония: вступительный взнос не засчитывается в плату', j);
      check(!J.errors.length, '3. без ошибок страницы (jp)', J.errors);
      await J.ctx.close();
    }
    // ---------- 4. Системы подачи: предел, одна попытка, проходной балл ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'uk', seed: 4565 });
      const r = await ev(pg, () => {
        __adult({ age: 19, cashK: 3 }); __noAuto(); const out = {};
        const L = programs16.filter(p => p.country === 'uk' && p.level === 'bachelor');
        for (let i = 0; i < 5; i++) __offer(L[i], 'submitted');
        const p6 = L[5]; out.why = sysWhy456(p6);
        const n = path16().applications.length; apply16(p6.id); out.added = path16().applications.length - n;
        programDetails16(p6.id); out.modal = __modal().slice(0, 1500); out.labels = __labels(); __close();
        out.start = admission16(p6).why;
        return out;
      });
      note('4. uk: ' + JSON.stringify({ why: r.why, start: r.start }));
      check(!r.error && /5 из 5/.test(r.why || '') && /UCAS/.test(r.why || ''), '4. Великобритания: шестая заявка за год — нельзя (UCAS, 5)', r.why);
      check(!r.error && r.added === 0, '4. apply16 шестую заявку не подаёт', r.added);
      check(!r.error && /5 из 5/.test(r.modal || ''), '4. окно программы — причина у «Подать заявку»', r.modal);
      check(!r.error && !(r.start || []).some(w => /UCAS/.test(w)), '4. вне окна программы admission16 предел не видит (начало учёбы не задето)', r.start);
      check(!errors.length, '4. без ошибок страницы', errors);
      await ctx.close();
      const C = await setup(browser, { country: 'cn', seed: 4566 });
      const c = await ev(C.pg, () => {
        __adult({ age: 19, cashK: 3 }); __noAuto();
        const L = programs16.filter(p => p.country === 'cn' && p.level === 'bachelor');
        s.school = s.school || {}; s.school.final320 = { score: 99, cc: 'cn', s: {}, t: s.clock.ticks - 2, y: s.year };
        __offer(L[0], 'rejected', 2);
        return { why: sysWhy456(L[1]) };
      });
      check(!c.error && /один раз в год/.test(c.why || '') && /гаокао/.test(c.why || ''), '4. Китай: после первой волны заявок — следующая попытка через год', c.why);
      await C.ctx.close();
      const K = await setup(browser, { country: 'kr', seed: 4567 });
      const k = await ev(K.pg, () => {
        __adult({ age: 19, cashK: 3 }); __noAuto();
        const L = programs16.filter(p => p.country === 'kr' && p.level === 'bachelor').sort((a, b) => b.selectivity - a.selectivity);
        s.school = s.school || {}; s.school.final320 = { score: 41, cc: 'kr', s: {}, t: s.clock.ticks, y: s.year };
        const hi = L[0], out = { sel: hi.selectivity, why: sysWhy456(hi), need: cut456(hi) };
        s.school.final320.cc = 'us'; out.foreign = sysWhy456(hi);
        return out;
      });
      note('4. kr: ' + JSON.stringify(k));
      check(!k.error && (k.need <= 41 || /сунын/.test(k.why || '') && /41/.test(k.why || '')), '4. Корея: балл сунына ниже проходного — нельзя', k);
      check(!k.error && !k.foreign, '4. экзамен другой страны — проходного балла нет', k.foreign);
      await K.ctx.close();
    }
    // ---------- 5. PhD: тема, руководитель, ставка, этапы и публикации; прогноз = факт ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'de', seed: 4568 });
      const r = await ev(pg, () => {
        __adult({ age: 28, cashK: 3 }); __noAuto(); s.job = null; const out = {};
        const p = __prog('phd'); if (!p) return { none: 1 };
        __lang(p.language);
        path16().diplomas.push({ id: 'd-test', field: p.field, level: 'master', title: 'Магистратура', university: 'Тест', country: 'de', year: s.year - 1, grade: 70 });
        const a = __offer(p); acceptStudy16(a.id); out.start = studyStart16(a.id, 'self');
        const t = path16().study; out.ph = t && t.phd456 && JSON.stringify(t.phd456);
        const sup = t && t.phd456 && living(t.phd456.sup); out.sup = sup && { name: sup.name, label: kinLabel2757(sup), sup456: !!sup.sup456 };
        out.rec = s.log[0].title + ': ' + s.log[0].text;
        out.pay = phdPay456(); out.line = (at27514(1, lines27514).inc || []).filter(x => x.id === 'phd456').map(x => Math.round(x.v)); out.mb = monthlyBudget().phd456;
        out.wage = Math.round(.8 * countries.de.wage / 12);
        const F = forecast27514(6), fact = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); } } finally { Math.random = rand; }
        out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round);
        // этапы: шанс от доверия руководителя, бросок — h2752 (Math.random не тратится)
        for (const k of s.clock.tasks.filter(k => k.kind === 'pathResearch')) k.state = 'cancelled';
        s.clock.tasks = s.clock.tasks.filter(k => k.kind !== 'pathResearch');
        const sp = living(t.phd456.sup); sp.inner.trust = 85; sp.inner.strain = 0;
        const r1 = __rand(); research16(); out.rand = r1();
        const q = s.clock.tasks.find(k => k.kind === 'pathResearch'); out.prob = q && q.probability; out.base = Math.max(.5, Math.min(.9, .5 + t.grades * .004));
        out.end0 = studyEnd27514(); out.now = s.clock.ticks;
        t.research = 2; q.roll = 0; const tr0 = sp.inner.trust, pr0 = path16().experience.projects.length; finishTask(q);
        out.research = t.research; out.pubs = t.phd456.pubs; out.proj = path16().experience.projects.length - pr0; out.tr = sp.inner.trust - tr0;
        out.rec2 = s.log[0].text;
        out.top = studyTop2733(t, p).map(x => x.label);
        phdMenu456(); out.menu = __modal().slice(0, 700); out.mlabels = __labels(); __close();
        out.bad = __bad();
        return out;
      });
      if (r.none) note('5. в Германии нет программы PhD в данных — пропуск');
      else {
        note('5. ' + JSON.stringify({ ph: r.ph, sup: r.sup, pay: r.pay, line: r.line, mb: r.mb, prob: r.prob, base: r.base, end0: r.end0, now: r.now }).slice(0, 900));
        check(!r.error && /"topic":"/.test(r.ph || '') && r.sup && r.sup.sup456 && /Научн/.test(r.sup.label), '5. PhD: тема и научный руководитель — человек мира', r);
        check(!r.error && /Тема/.test(r.rec || '') && /руководитель/.test(r.rec || ''), '5. запись «Учёба началась» называет тему и руководителя', r.rec);
        check(!r.error && r.pay === 0 && r.line.length === 1 && Math.abs(r.line[0] - r.wage) <= 1 && Math.abs(r.mb - r.wage) <= 1, '5. Германия: ставка аспиранта — строкой со следующего месяца и в monthlyBudget', [r.pay, r.line, r.mb, r.wage]);
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '5. прогноз на 6 месяцев = факт со ставкой (разница ' + diffs.join(', ') + ')', r);
        check(!r.error && r.rand === 0 && r.prob > r.base, '5. этап исследования: шанс выше при доверии руководителя, Math.random не тратится', [r.rand, r.prob, r.base]);
        check(!r.error && r.end0 > r.now + 6, '5. конец PhD в прогнозе ждёт этапов исследования', [r.end0, r.now]);
        check(!r.error && r.research === 3 && r.pubs === 1 && r.proj === 1 && r.tr > 0 && /журнал/.test(r.rec2 || ''), '5. принятый третий этап — публикация, руководитель доволен', r);
        check(!r.error && ['Тема', 'Ставка'].every(l => (r.top || []).includes(l)) && !(r.top || []).includes('Публикации'), '5. «Моя учёба» — две компактные строки: тема с руководителем, ставка с публикациями', r.top);
        check(!r.error && (r.mlabels || []).some(l => /^Обсудить работу · /.test(l)) && /Аспирантура/.test(r.menu || ''), '5. окно «Аспирантура» с «Обсудить работу»', r.mlabels);
        check(!r.error && !(r.bad || []).length, '5. без NaN', r.bad);
      }
      check(!errors.length, '5. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 6. «Сравнить предложения» ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4569 });
      const r = await ev(pg, () => {
        __adult({ age: 22, cashK: 3 }); __noAuto();
        const L = programs16.filter(p => p.country === 'us' && p.level === 'bachelor').slice(0, 3);
        for (const p of L) __offer(p);
        compare456(); __close(); const snap = SNAP(); compare456(); const out = { modal: __modal().slice(0, 1500), labels: __labels() }; __close();
        out.same = SNAP() === snap;
        return out;
      });
      check(!r.error && /Сравнить предложения/.test(r.modal || '') && (r.labels || []).filter(l => /^Открыть · /.test(l)).length === 3 && /после стипендии/.test(r.modal || ''), '6. окно сравнения: три места, цена после стипендии', r);
      check(!r.error && r.same, '6. окно сравнения не пишет в s', r.same);
      check(!errors.length, '6. без ошибок страницы', errors);
      await ctx.close();
    }

    // ---------- 7. С1: залог родителей — им же, в их валюте; без плательщика — герою ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4571, age: '17' });
      const r = await ev(pg, () => {
        __noAuto(); const out = {};
        const M = s.people.find(p => p.alive && p.role === 'Мать') || s.people.find(p => p.alive && /Мать|Отец/.test(p.role));
        for (const p of s.people) if (/Мать|Отец/.test(p.role)) p.privateCash = c().cost * 20;
        const p = programs16.find(q => q.country === 'uk' && q.level === 'bachelor' && q.fee > 0);
        const a = __offer(p); const q = depQ456(a, p); out.q = q;
        const before = new Map(s.people.map(x => [x.id, x.privateCash])), cash0 = s.cash;
        acceptStudy16(a.id);
        out.d = a.dep456 && JSON.parse(JSON.stringify(a.dep456)); out.cash = s.cash - cash0;
        const paid = s.people.filter(x => before.has(x.id) && before.get(x.id) - x.privateCash > 0).map(x => ({ id: x.id, v: before.get(x.id) - x.privateCash }));
        out.paid = paid;
        // засчитать: как при начале учёбы в Великобритании
        const mid = new Map(s.people.map(x => [x.id, x.privateCash]));
        s.path16.study = { id: 'st-test', application: a.id, program: p.id, progress: 0, payer: 'loan', status: 'active', dep456: { v: a.dep456.v, cc: 'uk', t1: s.clock.ticks, by: 'parents', app: a.id, pay: a.dep456.pay } };
        const hero0 = s.cash; out.hero = depMonth456(); out.heroCash = s.cash - hero0;
        out.back = s.people.filter(x => mid.has(x.id) && x.privateCash - mid.get(x.id) > 0).map(x => ({ id: x.id, v: x.privateCash - mid.get(x.id) }));
        // плательщика нет — герою
        s.path16.study.dep456.done = false; const dead = paid[0] && living(paid[0].id); if (dead) dead.alive = false;
        const h1 = s.cash; depMonth456(); out.toHero = s.cash - h1; out.rub = Math.round(a.dep456.v * fxRate86('uk', 'ru'));
        s.path16.study = null; return out;
      });
      note('7. ' + JSON.stringify({ q: r.q, paid: r.paid, back: r.back, toHero: r.toHero, rub: r.rub }).slice(0, 600));
      const sum = a => (a || []).reduce((n, x) => n + x.v, 0);
      check(!r.error && r.q && r.d && r.d.by === 'parents' && (r.d.pay || []).length >= 1 && Math.abs(r.cash) < 1, '7. до 18 залог платят взрослые, плательщики запомнены', r);
      check(!r.error && Math.abs(sum(r.back) - sum(r.paid)) <= 1 && r.heroCash === 0, '7. залог возвращается тем, кто платил, в их валюте (Россия → Великобритания)', [r.paid, r.back]);
      check(!r.error && Math.abs(r.toHero - r.rub) <= 2, '7. плательщика нет в живых — залог герою, по курсу', [r.toHero, r.rub]);
      check(!errors.length, '7. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 8. С2: решение героя 382 и прогноз 411 видят залог ----------
    for (const lvl of ['some', 'much']) {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4572, flags: ['study456', 'char382', 'money411'] });
      const r = await ev(pg, lvl => {
        const out = {}; __noAuto(); window.__auto325Lvl = lvl;
        __grow(24); s.job = null; s.cash = c().cost * 2;
        __month(); __month();
        const p = __prog('bachelor', { paid: true }); __lang(p.language);
        const a = __offer(p); a.expires = s.clock.ticks + 1;
        const q = depQ456(a, p); out.q = q;
        out.yw = yesWhy382(K382.study, { q: a, ref: { kind: 'study', id: a.id } });
        out.aff = afford382({ one: q.x, month: 0 }, lvl);
        const F = forecast27514(3).map(f => Math.round(f.cash)), fact = [];
        const rand = Math.random; Math.random = __calm(rand);
        try { for (let k = 0; k < 3; k++) { __month(); fact.push(Math.round(s.cash)); } } finally { Math.random = rand; }
        out.F = F; out.fact = fact; out.st = a.status; out.dep = a.dep456 && a.dep456.st;
        return out;
      }, lvl);
      note('8. ' + lvl + ': ' + JSON.stringify(r).slice(0, 500));
      check(!r.error && (r.aff ? r.yw === '' : r.yw === 'x.money'), '8. ' + lvl + ': «да» с залогом — по правилам денег 382', r);
      const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
      check(!r.error && diffs.length === 3 && diffs.every(d => Math.abs(d) <= 2), '8. ' + lvl + ': прогноз на 3 месяца = факт и в месяц решения (разница ' + diffs.join(', ') + ', место: ' + r.st + ')', r);
      check(!errors.length, '8. без ошибок страницы', errors);
      await ctx.close();
    }
    // ---------- 9. С3: проходной балл — не навсегда; «Год подготовки» — пересдача ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'ru', seed: 4573 });
      const r = await ev(pg, () => {
        __adult({ age: 18, cashK: 3 }); __noAuto(); const out = {};
        const L = programs16.filter(p => p.country === 'ru' && p.level === 'bachelor');
        s.school = s.school || {}; s.school.final320 = { score: 45, cc: 'ru', s: {}, t: s.clock.ticks, y: s.year };
        out.closed0 = L.filter(p => sysWhy456(p)).length; out.n = L.length;
        s.school.final320.t = s.clock.ticks - 24; out.closed2 = L.filter(p => sysWhy456(p)).length;
        return out;
      });
      check(!r.error && r.closed0 === r.n && r.closed2 === 0, '9. Россия, балл 45: сразу закрыто всё, через 2 года — всё открыто', r);
      check(!errors.length, '9. без ошибок страницы', errors);
      await ctx.close();
      const K = await setup(browser, { country: 'kr', seed: 4574 });
      const k = await ev(K.pg, () => {
        __adult({ age: 18, cashK: 3 }); __noAuto(); const out = {};
        const L = programs16.filter(p => p.country === 'kr' && p.level === 'bachelor');
        s.school = s.school || {}; s.school.final320 = { score: 45, cc: 'kr', s: {}, t: s.clock.ticks, y: s.year };
        const p = L.find(q => cut456(q) > 45 && cut456(q) <= 53); out.need = p && cut456(p);
        out.why = sysWhy456(p); out.prep = prepWhy299(p);
        path16().prep299 = { field: p.field, country: 'kr', until: s.clock.ticks + 24 };
        out.after = sysWhy456(p); out.score = exam456(p).score;
        return out;
      });
      check(!k.error && !!k.why && k.prep === '', '9. Корея: заявку не пускает балл — «Год подготовки» открыт', k);
      check(!k.error && !k.after && k.score === 53, '9. после года подготовки балл +8 — программа открыта', k);
      check(!K.errors.length, '9. без ошибок страницы (kr)', K.errors);
      await K.ctx.close();
    }
    // ---------- 10. С4, С5, С6, М7, М2 ----------
    {
      const { pg, ctx, errors } = await setup(browser, { country: 'us', seed: 4575 });
      const r = await ev(pg, () => {
        __adult({ age: 24, cashK: 3 }); __noAuto(); const out = {};
        // С4: план 385 «учёба» зовёт admission16 с системами подачи
        const k1 = B456.studyCand385, k2 = B456.ready385; B456.studyCand385 = () => ctx456.ap; B456.ready385 = () => ctx456.ap;
        try { out.c4 = Math.min(studyCand385(), ready385({}, 0)); } finally { B456.studyCand385 = k1; B456.ready385 = k2; }
        // С5: прежнее принятое место старой заявки (без v345) снова «предложено»
        const L = programs16.filter(p => p.country === 'us' && p.level === 'bachelor' && p.fee > 0);
        const old = __offer(L[0]); old.status = 'accepted'; const nw = __offer(L[1]);
        acceptStudy16(nw.id); out.c5 = old.status;
        // С6: оплачиваемая аспирантура — без платы
        const ph = programs16.find(p => p.country === 'us' && p.level === 'phd' && p.fee > 0);
        out.c6 = ph ? [tuition16(ph, __offer(ph)), localAmount16(ph.fee, 'us')] : null;
        // М7: залог — только первая ступень и не при полной стипендии
        const ms = programs16.find(p => p.country === 'us' && p.level === 'master' && p.fee > 0);
        out.m7a = ms ? depQ456(__offer(ms), ms) : 'none';
        const b = __offer(L[2]); b.scholarship = { status: 'awarded', coverage: 1 }; out.m7b = depQ456(b, L[2]);
        // М2: учёбу бросили до первой платы — залог засчитывается в ближайший месяц
        const c = __offer(L[3]); c.status = 'declined'; c.dep456 = { v: 500, cc: 'us', t: s.clock.ticks - 2, st: 'credit', cr: 1, by: 'self' };
        const c0 = s.cash; s.cash += 0; __month(); out.m2 = c.dep456.st; out.m2rec = s.log.filter(e => /^Залог засчитан/.test(e.title)).length;
        return out;
      });
      note('10. ' + JSON.stringify(r).slice(0, 500));
      check(!r.error && r.c4 > 0, '10. С4: план 385 «учёба» видит системы подачи', r.c4);
      check(!r.error && r.c5 === 'offered', '10. С5: прежнее место старой заявки снова «предложено», как 345', r.c5);
      check(!r.error && (!r.c6 || (r.c6[0] === 0 && r.c6[1] > 0)), '10. С6: оплачиваемая аспирантура в США — без платы за обучение', r.c6);
      check(!r.error && r.m7a === null && r.m7b === null, '10. М7: у магистратуры и при полной стипендии залога нет', [r.m7a, r.m7b]);
      check(!r.error && r.m2 === 'used' && r.m2rec === 1, '10. М2: учёбу бросили до первой платы — залог засчитан записью', r);
      check(!errors.length, '10. без ошибок страницы', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

// Проверки сборки 427 «Сверка №28» (fixes427-data.js, fixes427.js; точечно — fixes425-data.js, verify408).
//   node tools/verify427_sverka.js            — с индексом цен 294
//   INF=off node tools/verify427_sverka.js    — без индекса
//   BASE=1 — index.html без fixes427*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш 317.287, build414, text_audit, без Math.random, lookbehind и let/var.
//  1. Под webdriver без window.__fix427On — s побайтово как без файлов 427 (ru и kr, 30 мес., с прогнозом и «Финансами»).
//  2. Выходное пособие с годовщиной прибавки за стаж до конца срочного договора (ae, kr, in; 411 + 421 + 428):
//     прогноз = факт до единицы, строка прогноза = сумма записи.
//  3. «Выходное пособие» и «Прибавка за стаж» пишутся и при полном годовом пределе и «6 за 10 лет».
//  4. Та же организация (работа без названия, у новой — то же название): t411/k411 и стаж 421 переходят.
//  5. Обанкротившийся работодатель: «Работодатель обанкротился» в требованиях, принять и выйти нельзя, офферы отзываются.
//  6. Откат 421: пропущенные годовщины — не больше одной прибавки за шаг.
//  7. Тексты 425 «Вы решили сами» — без «нажатия» и «вас» в значении игрока.
//  8. «Жизнь в стране» 391 (и «Как там живут» в вакансиях) не заводит s.romance18.
//  9. «Финансы»: «на счёте сейчас N ₩» и «итог — 1 октября» — неразрывный пробел.
// 10. Оффер 382 в той же организации: в прогнозе нет выходного пособия, прогноз = факт (ae, kr).
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO427 = INDEX0.replace(/<script src="fixes427(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO427 : INDEX0;
const FL = ['__fix421On', '__fix429On', '__fix422On', '__fix425On', '__w353On', '__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(1, Math.abs(b) * 1e-6);

async function page(browser, { country = 'ru', seed = 428, gender = 'f', on = true, index = INDEX, age = '18', lvl = 'some', c382 = true, m411 = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, lvl, fl, c382, m411]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; if (c382) window.__char382On = 1; if (m411) window.__money411On = 1; window.__fix428On = 1; if (on) window.__fix427On = 1; }, [on, lvl, FL, c382, m411]);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, gender, age]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.character43) s.character43.ids = [];
    };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Прогноз на n месяцев и факт: остаток после каждого месяца, пометки и строки.
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = []; for (let k = 0; k < n; k++) { __month(); fact.push(s.cash); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, tick: f.tick })), fact }; };
    window.__lines = (k = 1) => { const L = at27514(k, lines27514); return { inc: L.inc.map(l => l.id + ':' + Math.round(l.v)), out: L.out.map(l => l.id + ':' + Math.round(l.v)) }; };
  }, [seed, country, gender, age]);
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без fixes427*.js' : 'код: fixes427*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('fixes427-data.js'), j = order.indexOf('fixes427.js'), o = order.indexOf('fixes430.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > o && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. fixes427-data.js и fixes427.js — после fixes430.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes427.js', 'fixes427-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 287), '0. имя кэша — life-offline-317.287 или новее');
    check(BASE || /cache:'317\.(28[7-9]|29\d|[3-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — кэш 317.287 и новее');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes427-data\.js'/.test(D('tools/text_audit.py')), '0. fixes427-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes427: 427/.test(D('tools/order_check.js')), '0. LATE.fixes427 = 427 в order_check.js');
    const src = BASE ? '' : D('fixes427.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes427-data.js')), '0. случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
    check(BASE || /fixes427\.js\?v=427/.test(INDEX0) && /fixes427-data\.js\?v=427/.test(INDEX0) && /fixes425-data\.js\?v=427/.test(INDEX0) && /meet277\.js\?v=427/.test(INDEX0), '0. ?v=427 у своих и правленых файлов');
    let audit = ''; try { audit = require('child_process').execSync('python3 tools/text_audit.py', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e); }
    check(BASE || !/fixes427|fixes425-data/.test(audit), '0. text_audit: по fixes427 и fixes425-data — 0', (audit.match(/.*fixes42[57].*/g) || []).slice(0, 4));
    const suite = D('docs/handoff/release-suite.sh');
    check(BASE || ['verify421_tails', 'verify423_dead', 'verify424_saves', 'verify426_ui', 'verify427_sverka'].every(x => suite.includes(x)) && !/налог при продаже жилья, комиссия/.test(suite), '0. release-suite: 421, 423, 424, 426, 427; у 429 — без налога при продаже');
    check(BASE || /427 «Сверка №28»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Сверка №28 с 427/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-427.txt')), '0. CLAUDE.md (наверху и раздел), CHANGES-427.txt');
  }

  const browser = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].some(want) ? await chromium.launch() : null;
  try {
    if (want(1)) {
      const run = async (index, country) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4271, country, c382: false });
        const r = await ev(pg, () => {
          delete s.savedAt; __adult(30, { cashK: 6 });
          for (let i = 0; i < 30; i++) { __month(); if (i % 6 === 0) { try { forecast27514(6); monthlyBudget(); financeBuild2734({}); } catch (e) {} } }
          render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP() };
        });
        await ctx.close(); return { r, errors };
      };
      for (const cc of ['ru', 'kr']) {
        const a = await run(INDEX0, cc), b = await run(NO427, cc);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap, '1. без window.__fix427On: ' + cc + ', 30 месяцев, прогноз и «Финансы» — s побайтово как без файлов 427', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      for (const cc of ['ae', 'kr', 'in']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 9281, c382: false });
        const r = await ev(pg, ([cc]) => {
          window.createIncident56 = () => null;
          __adult(35, { cashK: 8 });
          s.job.workplace = { country: cc, city: residenceCity(), area: s.job.workplace?.area };
          if (cc === 'ae') { s.citizenships = ['ru']; s.citizenship = 'ru'; path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 240 }); }
          __month();
          const T = s.clock.ticks, end = T + 5;
          s.job.professionId = 'retail'; band27524Of(s.job); const b = band27524Of(s.job); s.job.salary = Math.round(b.max * .8);
          s.job.t411 = cc === 'in' ? T - 70 : T - 40;
          s.job.ten421 = { t0: T + 2 - 36, n: 2 };
          s.job.contract45 = { type: 'fixed', from: end - 46, until: end, d305: end, retry: end };
          const F = forecast27514(6).map(f => ({ cash: f.cash, notes: f.notes }));
          const line = (at27514(5, lines27514).inc.find(x => x.id === 'eos411') || {}).v || 0;
          const fact = [], L0 = s.log.length, sal = [];
          for (let k = 0; k < 6; k++) { if (s.job) sal.push(s.job.salary); __month(); s.illness = null; fact.push(s.cash); }
          const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.text);
          const m = rec[0] && String(rec[0]).match(/: ([\d\s\u00a0]+)\S* за/);
          return { F, fact, line, rec, recSum: m ? +m[1].replace(/\D/g, '') : null, sal, bad: __bad() };
        }, [cc]);
        const d = r && r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : null;
        check(!r.error && r.F && r.F.every((f, i) => near(f.cash, r.fact[i])), '2. ' + cc + ': годовщина 421 до конца договора — прогноз = факт все 6 месяцев', { d, sal: r.sal, err: r.error });
        check(!r.error && r.line > 0 && r.recSum != null && Math.abs(r.line - r.recSum) <= 1, '2. ' + cc + ': строка «Выходное пособие» прогноза = сумма в записи', { line: r.line, rec: r.rec });
        check(!r.error && r.bad && r.bad.length === 0 && errors.length === 0, '2. ' + cc + ': NaN и ошибок нет', { bad: r.bad, errors });
        await ctx.close();
      }
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ae', seed: 4273, c382: false });
      const r = await ev(pg, () => {
        window.createIncident56 = () => null;
        __adult(35, { cashK: 8 });
        s.job.workplace = { country: 'ae', city: residenceCity(), area: s.job.workplace?.area };
        s.citizenships = ['ru']; s.citizenship = 'ru'; path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 240 });
        __month();
        const T = s.clock.ticks;
        s.job.professionId = 'retail'; band27524Of(s.job); const b = band27524Of(s.job); s.job.salary = Math.round(b.max * .7);
        s.job.ten421 = { t0: T + 1 - 24, n: 1 }; s.job.t411 = T - 40;
        const full = () => { const d = director277(); d.y = { y: s.year, n: 99 }; const t = s.clock.ticks; d.rep = {}; for (const k of ['Прибавка за стаж', 'Выходное пособие']) d.rep[k] = Array.from({ length: 8 }, (_, i) => t - i); for (const k of Object.keys(d.rep)) d.rep[k + ' · ' + (s.job?.employer || '')] = d.rep[k]; };
        full(); s.clock.running = false; advanceMonth(); s.pending = [];
        const ten = s.log.slice(0, 8).find(e => /^Прибавка за стаж/.test(e.title));
        full(); const S = eosSnap411(s.job, s.clock.ticks); s.job = null;
        eosPay411(S, 40);
        const eos = s.log.slice(0, 8).find(e => /^Выходное пособие/.test(e.title));
        return { ten: ten && ten.title, eos: eos && eos.title, top: s.log.slice(0, 4).map(e => e.title) };
      });
      check(!BASE && !r.error && !!r.ten, '3. «Прибавка за стаж» — в «Истории» при полном годовом пределе', r);
      check(!BASE && !r.error && !!r.eos, '3. «Выходное пособие» — в «Истории» при полном годовом пределе', r);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ae', seed: 4274, c382: false });
      const r = await ev(pg, () => {
        __adult(40, { cashK: 8 });
        s.citizenships = ['ru']; s.citizenship = 'ru'; path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 240 });
        s.job.workplace = { country: 'ae', city: residenceCity(), area: s.job.workplace?.area };
        s.job.professionId = 'retail'; s.job.employer = ''; delete s.job.company18;
        __month();
        const co = company18(), N = co && co.name, T = s.clock.ticks;
        s.job.t411 = T - 100; s.job.k411 = 'k-old'; s.job.ten421 = { t0: T - 100, n: 8 };
        const v = { id: 'v427', title: 'Старший продавец', employer: N, profession: 'retail', salary: s.job.salary * 1.1, format: 'near', language: s.job.language || 'ar', allowedCountries: ['ae'], country: 'ae', city: residenceCity(), area: s.job.workplace.area, requirements: {} };
        const x = path16(); x.jobApplications.push({ id: 'a427', status: 'accepted', vacancy: v });
        const why = jobEligibility16(v).why;
        startJob16('a427');
        const j = s.job, first = { started: j && j.employer === N, t411: j && j.t411, k411: j && j.k411, ten: j && j.ten421 ? { ...j.ten421 } : null };
        // вакансия без названия (297 убрал имя нынешнего работодателя) — другая организация
        const T2 = s.clock.ticks; j.t411 = T2 - 50; j.k411 = 'k-two'; j.ten421 = { t0: T2 - 50, n: 4 };
        const v2 = { ...v, id: 'v427b', employer: undefined, title: 'Продавец-консультант' }; delete v2.employer;
        x.jobApplications.push({ id: 'a427b', status: 'accepted', vacancy: v2 });
        startJob16('a427b'); const j2 = s.job;
        const emptyNew = { t411: j2.t411, k411: j2.k411, ten: j2.ten421, T2 };
        // то же название, другой город — другая организация для обоих правил
        company18(); const N3 = j2.company18?.name || ''; j2.employer = N3;
        const T3 = s.clock.ticks; j2.t411 = T3 - 60; j2.k411 = 'k-three'; j2.ten421 = { t0: T3 - 60, n: 5 };
        const other = (cities.ae || []).find(c => c !== residenceCity()) || 'Абу-Даби';
        const v3 = { ...v, id: 'v427c', employer: N3, city: other };
        x.jobApplications.push({ id: 'a427c', status: 'accepted', vacancy: v3 });
        startJob16('a427c'); const j3 = s.job;
        const city = { started: j3 && j3.workplace?.city === other, t411: j3.t411, k411: j3.k411, ten: j3.ten421, T3 };
        return { N, why, ...first, T, emptyNew, city };
      });
      check(!r.error && r.started, '4. оффер той же организации принят', r);
      check(!BASE && !r.error && r.t411 === r.T - 100 && r.k411 === 'k-old', '4. работа без названия → новая там же: t411/k411 прежние (пособие за весь стаж)', r);
      check(!BASE && !r.error && r.ten && r.ten.t0 === r.T - 100 && r.ten.n === 8, '4. стаж 421 не начинается заново', r);
      const E = r.emptyNew || {}, C = r.city || {};
      check(!BASE && !r.error && E.k411 !== 'k-two' && E.t411 !== E.T2 - 50 && E.ten && E.ten.n === 0, '4. вакансия без названия — другая организация: t411/k411 и стаж 421 — заново', E);
      check(!BASE && !r.error && C.started && C.k411 !== 'k-three' && C.ten && C.ten.n === 0, '4. то же название в другом городе — другая организация для 428 и 421 вместе', C);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4275, c382: false });
      const r = await ev(pg, () => {
        __adult(40, { job: false, cashK: 8 });
        const city = residenceCity(), N = 'Гостиница «Тест»';
        s.fix27595 = { ...(s.fix27595 || {}), bk: [{ n: N, cc: 'ru', city, t: s.clock.ticks }] };
        const mk = id => ({ id, title: 'Повар', employer: N, profession: 'retail', salary: c().wage, format: 'near', language: 'ru', allowedCountries: ['ru'], country: 'ru', city, area: 'center', requirements: {} });
        const x = path16();
        x.jobApplications.push({ id: 'b1', status: 'offered', vacancy: mk('v1'), expires: s.clock.ticks + 12 });
        x.jobApplications.push({ id: 'b2', status: 'accepted', vacancy: mk('v2') });
        x.jobApplications.push({ id: 'b4', status: 'interviewing', vacancy: mk('v4') });
        task16('pathInterview', 'Собеседование · Повар', 3, { application: 'b4' }, 3);
        const why = jobEligibility16(mk('v3')).why;
        acceptJob16('b1'); const st1 = x.jobApplications.find(a => a.id === 'b1').status;
        startJob16('b2'); const job = !!s.job;
        const L0 = s.log.length; __month();
        const st = x.jobApplications.filter(a => a.id === 'b1' || a.id === 'b2' || a.id === 'b4').map(a => a.status);
        const task = s.clock.tasks.some(q => q.kind === 'pathInterview' && q.application === 'b4');
        const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Предложение отозвано/.test(e.title)).length;
        // входящее 297 не называет банкрота
        const v5 = mk('v5'); employer297(v5, 'k427'); const named = v5.employer || '';
        return { why, st1, job, st, rec, task, named };
      });
      check(!BASE && !r.error && r.why.includes('Работодатель обанкротился'), '5. вакансия банкрота: «Работодатель обанкротился» в требованиях', r);
      check(!BASE && !r.error && r.st1 === 'offered' && r.job === false, '5. принять оффер и выйти на работу к банкроту нельзя', r);
      check(!BASE && !r.error && r.st.length === 3 && r.st.every(x => x === 'cancelled') && r.rec === 2, '5. в конце месяца оффер, принятое место и отклик отозваны, две записи', r);
      check(!BASE && !r.error && r.task === false, '5. дело «Собеседование» отозванного отклика снято из расписания', r);
      check(!BASE && !r.error && r.named !== 'Гостиница «Тест»', '5. входящее предложение 297 не называет банкрота', r);
      check(errors.length === 0, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(10)) {
      for (const cc of ['ae', 'kr']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 9281, c382: true });
        const r = await ev(pg, ([cc]) => {
          window.createIncident56 = () => null;
          __adult(35, { cashK: 8 });
          s.job.workplace = { country: cc, city: residenceCity(), area: s.job.workplace?.area };
          if (cc === 'ae') { s.citizenships = ['ru']; s.citizenship = 'ru'; path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 480 }); }
          __month();
          const T = s.clock.ticks, j = s.job;
          j.professionId = 'retail'; band27524Of(j); const b = band27524Of(j); j.salary = Math.round(b.max * .8);
          const N = j.employer || (j.employer = employerFor271(j.workplace.country, j.workplace.city, j.professionId));
          j.t411 = T - 40; j.k411 = (T - 40) + '|' + N; j.ten421 = { t0: T + 9 - 36, n: 2 }; delete j.contract45;
          const v = { id: 'v427x', title: 'Старший продавец', employer: N, profession: j.professionId, salary: Math.round(j.salary * 1.15), format: 'near', language: j.language || country16[s.country][0], allowedCountries: [s.country], country: s.country, city: residenceCity(), area: j.workplace.area, requirements: {}, hours28: 40, fullHours28: 40 };
          path16().jobApplications.push({ id: 'o427x', status: 'offered', vacancy: v, expires: T + 2 });
          const F = forecast27514(5).map(f => ({ cash: f.cash, notes: f.notes.join('|') }));
          const fact = []; for (let k = 0; k < 5; k++) { __month(); s.illness = null; fact.push(s.cash); }
          return { F, fact, t411: s.job && s.job.t411, T, emp: s.job && s.job.employer, N };
        }, [cc]);
        const d = r && r.F ? r.F.map((f, i) => Math.round(f.cash - r.fact[i])) : null;
        check(!r.error && r.emp === r.N && r.t411 === r.T - 40, '10. ' + cc + ': 382 принял оффер в той же организации — стаж для пособия прежний', r);
        check(!BASE && !r.error && r.F.every(f => !/выходное пособие/.test(f.notes)) && r.F.every((f, i) => near(f.cash, r.fact[i])), '10. ' + cc + ': в прогнозе нет выходного пособия, прогноз = факт', { d, notes: r.F && r.F.map(f => f.notes) });
        check(errors.length === 0, '10. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }

    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4276, c382: false });
      const r = await ev(pg, () => {
        window.createIncident56 = () => null;
        __adult(35, { cashK: 8 });
        __month();
        const T = s.clock.ticks;
        s.job.professionId = 'retail'; band27524Of(s.job); const b = band27524Of(s.job); s.job.salary = Math.round(b.max * .6);
        s.job.ten421 = { t0: T + 1 - 36, n: 0 };
        const tag = s.job.idx294 ? { ...s.job.idx294 } : null;
        const F = at27514(1, () => s.job.salary);
        const s0 = s.job.salary; __month();
        const s1 = s.job.salary, n = s.job.ten421?.n;
        // индексация 294 этого месяца — отдельно
        const j = { ...s.job, salary: s0, idx294: tag }; let idx = s0; if (tag && typeof salarySim294 === 'function') { const x = salarySim294(j, s.clock.ticks); if (Number.isFinite(x?.sal)) idx = x.sal; }
        return { s0, s1, idx, n, F, r3: tenRate421(3) };
      });
      const one = r && r.idx ? r.s1 / r.idx - 1 : NaN;
      check(!BASE && !r.error && r.n === 3 && one <= r.r3 + .002, '6. три пропущенные годовщины: счёт догнан, прибавка одна', { ...r, one });
      check(!r.error && near(r.F, r.s1), '6. прогноз ближайшего месяца = факт', r);
      check(errors.length === 0, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(7)) {
      const { pg, ctx } = await page(browser, { country: 'ru', seed: 4277 });
      const r = await ev(pg, () => [...T425.self, ...T425.selfNoWhy]);
      check(!BASE && Array.isArray(r) && r.length === 11 && r.every(t => !/нажат|ваш(его|ей|е) (слов|ответ|подсказ)|без вас|не дожидаясь вас/i.test(t)), '7. тексты 425: восемь и три, без «нажатия» и без игрока на «вы»', r);
      await ctx.close();
    }

    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4278, c382: false });
      const r = await ev(pg, () => {
        __adult(30, { cashK: 6 }); delete s.romance18; render(); __close(); render();
        const trap = []; let v;
        Object.defineProperty(s, 'romance18', { configurable: true, enumerable: true, get() { return v; }, set(x) { trap.push(new Error().stack.split('\n').slice(1, 6).join(' | ')); v = x; } });
        const before = SNAP();
        try { countryLife391('kr'); } catch (e) { trap.push('ERR ' + e.message); }
        try { countryLife391('de'); } catch (e) {}
        const has = v !== undefined;
        delete s.romance18; if (has) s.romance18 = v;
        __close(); const after = SNAP(); return { has, trap: trap.slice(0, 2), same: before === after, diff: before === after ? [] : __diff(before, after) };
      });
      check(!BASE && !r.error && !r.has, '8. «Жизнь в стране» не заводит s.romance18', r);
      check(!BASE && !r.error && r.same, '8. окно справки s не пишет', r);
      check(errors.length === 0, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', seed: 4279, c382: false });
      const r = await ev(pg, () => {
        __adult(30, { cashK: 6 });
        const card = financeBuild2734({});
        const row = card.rows.find(x => x.label === 'Остаётся');
        return { note: row && row.note, head: T408.finHead };
      });
      check(!BASE && !r.error && /\d\u00a0₩/.test(r.note || '') && !/\d ₩/.test(r.note || ''), '9. «на счёте сейчас N ₩» — неразрывный пробел перед знаком валюты', r);
      check(!BASE && !r.error && /1\u00a0\{M\}/.test(r.head || ''), '9. «итог — 1 октября» — неразрывный пробел в дате', r);
      check(errors.length === 0, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\nИтого: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

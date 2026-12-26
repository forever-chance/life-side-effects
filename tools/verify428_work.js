// Проверки сборки 428 «Работа: хвосты» (fixes428-data.js, fixes428.js).
//   node tools/verify428_work.js            — с индексом цен 294
//   INF=off node tools/verify428_work.js    — без индекса
//   BASE=1 — index.html без fixes428*.js: проверки нового поведения падают.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном. ONLY=0,1… — разделы.
//  0. Подключение: порядок, офлайн-список, кэш 317.268 и новее, build414, text_audit, без Math.random, lookbehind и let/var.
//  1. Под webdriver без window.__fix428On — s побайтово как без файлов 428 (ru и kr с 18 лет, 36 мес., с заказом).
//  2. Оплаченный творческий заказ — месяцы опыта профессии, направления и общего стажа; с работой в тот же месяц — не больше месяца.
//  3. Надбавка за опыт в зарплате вакансии видит смежные направления (.35, как шанс отклика).
//  4. Запись об уходе при переезде — с профессией, работодателем и стажем.
//  5. Тексты 402: работодатель, который профессии совсем не подходит, — заменён или не называется; «по курсу меньше, но…».
//  6. Выходное пособие Кореи, Италии и Индии (меньше 5 лет — нет): сумма по закону, запись, прогноз = факт.
//  7. Финал 309: годы родных на заработках (410) — факт.
//  8. Жизни ru, kr, it с 18 до 50 с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = D('index.html');
const BASE = process.env.BASE === '1';
const NO428 = INDEX0.replace(/<script src="fixes428(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO428 : INDEX0;
const FL = ['__w353On', '__fam340On', '__money344On', '__circ347On', '__vol348On', '__bday361On', '__wed359On', '__mir342On', '__kin339On', '__elder338On', '__step363On', '__move377On'];
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= Math.max(1, Math.abs(b) * 1e-6);
const close = (a, b, e = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;

async function page(browser, { country = 'ru', seed = 428, gender = 'f', on = true, index = INDEX, age = '18', lvl = 'some', c382 = true, m411 = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, lvl, fl, c382, m411]) => { window.__auto325Def = 'some'; if (lvl) window.__auto325Lvl = lvl; for (const k of fl) window[k] = 1; if (c382) window.__char382On = 1; if (m411) window.__money411On = 1; if (on) window.__fix428On = 1; }, [on, lvl, FL, c382, m411]);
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
const fcEq = (fc, upto) => !!fc && !fc.error && fc.F.slice(0, upto).every((f, i) => near(f.cash, fc.fact[i]));
// Заказ «Обложка книги» по 20 ч/нед. на 3 месяца, договор уже принят (как acceptCreative47).
const ADD_TASK = () => {
  const x = creative47(), o = { id: 'o428', title: 'Обложка книги', track: 'finearts', duration: 3, hours: 20, fee: Math.round(c().cost / 12), country: s.country, specialty184: 'illustration' };
  const a = { id: 'a428', status: 'active', offer: o, until: s.clock.ticks + 3 }; x.applications.push(a);
  const t = task16('creativeWork47', o.title, o.duration, { track: o.track, title47: o.title, country47: o.country, offer47: o, application47: a.id }, o.hours); a.task = t.id;
  return t;
};

(async () => {
  console.log((BASE ? 'BASE: без fixes428*.js' : 'код: fixes428*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0);
    const d = order.indexOf('fixes428-data.js'), j = order.indexOf('fixes428.js'), o = order.indexOf('fixes420.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
    check(BASE || d > o && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90), '0. fixes428-data.js и fixes428.js — после fixes420.js, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['fixes428.js', 'fixes428-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 268), '0. имя кэша — life-offline-317.268 или новее');
    check(BASE || /build414=\{name:'(?:4(2[7-9]|[3-9]\d)|[5-9]\d\d)'/.test(D('launch414-data.js')) && /cache:'317\.(26[89]|2[7-9]\d|[3-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 428 и новее, кэш 317.268 и новее');
    check(BASE || /LIVE_DATA = \{[^}]*'fixes428-data\.js'/.test(D('tools/text_audit.py')), '0. fixes428-data.js — в LIVE_DATA text_audit');
    check(BASE || /fixes428: 428/.test(D('tools/order_check.js')), '0. LATE.fixes428 = 428 в order_check.js');
    const src = BASE ? '' : D('fixes428.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('fixes428-data.js')), '0. случайных чисел игры не бросает, без lookbehind');
    check(BASE || src && !/^(let|var) /m.test(src), '0. верхних let/var нет (проба 351 их не знает)');
    check(BASE || /fixes428\.js\?v=428/.test(INDEX0) && /fixes428-data\.js\?v=428/.test(INDEX0), '0. ?v=428 у своих файлов');
    let audit = ''; try { audit = require('child_process').execSync('python3 tools/text_audit.py', { cwd: ROOT, encoding: 'utf8' }); } catch (e) { audit = String(e.stdout || e); }
    check(BASE || !/fixes428/.test(audit), '0. text_audit: по fixes428 — 0', (audit.match(/.*fixes428.*/g) || []).slice(0, 4));
    check(BASE || /428 «Работа: хвосты»/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Работа: хвосты с 428/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-428.txt')) && /verify428_work/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md (наверху и раздел), CHANGES-428.txt, release-suite');
  }

  const browser = [1, 2, 3, 4, 5, 6, 7, 8].some(want) ? await chromium.launch() : null;
  try {
    if (want(1)) {
      const run = async (index, country) => {
        const { pg, ctx, errors } = await page(browser, { on: false, index, seed: 4281, country });
        const r = await ev(pg, ([AT]) => {
          delete s.savedAt; __adult(30, { cashK: 6 }); eval('(' + AT + ')')();
          for (let i = 0; i < 36; i++) { __month(); if (i % 6 === 0) { try { forecast27514(6); monthlyBudget(); } catch (e) {} } if (i === 12) s.job = null; }
          render(); try { financeMenu(); __close(); } catch (e) {} delete s.savedAt; return { snap: SNAP() };
        }, [ADD_TASK.toString()]);
        await ctx.close(); return { r, errors };
      };
      for (const cc of ['ru', 'kr']) {
        const a = await run(INDEX0, cc), b = await run(NO428, cc);
        let dd = '';
        if (a.r && b.r && a.r.snap !== b.r.snap) { const { pg, ctx } = await page(browser, { on: false }); dd = await ev(pg, ([A, B]) => __diff(A, B), [a.r.snap, b.r.snap]); await ctx.close(); }
        check(!BASE && a.r && b.r && !a.r.error && a.r.snap === b.r.snap, '1. без window.__fix428On: ' + cc + ' с 18 лет, 36 месяцев, с заказом — s побайтово как без файлов 428', dd || a.r);
        check(a.errors.length === 0 && b.errors.length === 0, '1. ошибок страницы нет', [...a.errors, ...b.errors].slice(0, 3));
      }
    }

    if (want(2)) {
      const res = {};
      for (const kind of ['idle', 'part', 'other']) {
        const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4282 });
        res[kind] = await ev(pg, ([kind, AT]) => {
          __adult(30, { job: kind !== 'idle', cashK: 6 });
          if (kind === 'part') { s.job.professionId = 'illustrator'; s.job.title = 'Иллюстратор'; s.workHours = 30; }
          if (kind === 'other') { s.workHours = 40; }
          const t = eval('(' + AT + ')')(), x = path16().experience;
          const pid = 'illustrator', f = profession16(pid).field, rows = [];
          for (let i = 0; i < 3; i++) {
            const j0 = x.jobs[pid] || 0, f0 = x.fields[f] || 0, T0 = x.total || 0, p0 = t.progress, own = s.job && s.job.professionId === pid;
            __month();
            rows.push({ dJ: (x.jobs[pid] || 0) - j0, dF: (x.fields[f] || 0) - f0, dT: (x.total || 0) - T0, dP: Math.min(t.progress, t.duration) - p0, own, wf: s.job ? workFraction28() : 0 });
          }
          const a = creative47().applications.find(a => a.id === 'a428');
          return { rows, done: a.status, works: creative47().works.filter(w => w.id === t.id).length };
        }, [kind, ADD_TASK.toString()]);
        check(errors.length === 0, '2. ' + kind + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const I = res.idle;
      check(!BASE && I && I.rows && I.rows.every(r => r.dP > 0 && close(r.dJ, r.dP * .5) && close(r.dF, r.dP * .5) && close(r.dT, r.dP * .5)) && I.done === 'completed', '2. без работы: заказ 20 ч/нед. — по полмесяца опыта профессии, направления и стажа за месяц', I);
      const P = res.part;
      check(!BASE && P && P.rows && P.rows.every(r => r.dP > 0 && r.dJ <= 1 + 1e-9 && r.dJ > r.wf - 1e-9 && close(r.dJ, Math.min(1, r.wf + r.dP * .5)) && r.dT <= 1 + 1e-9), '2. иллюстратор на 30 ч и заказ иллюстратора: в месяц не больше месяца опыта профессии и стажа', P);
      const O = res.other;
      check(!BASE && O && O.rows && O.rows.every(r => r.dP > 0 && close(r.dJ, r.dP * .5) && r.dT <= 1 + 1e-9), '2. полная работа другой профессии и заказ: опыт иллюстратора идёт, общий стаж — не больше месяца', O);
    }

    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4283 });
      const r = await ev(pg, () => {
        __adult(30, { job: false });
        const p = professions16.find(p => (fields16[p.field]?.related || []).length);
        const rel = fields16[p.field].related[0], x = path16().experience;
        x.jobs = {}; x.fields = { [rel]: 48 };
        let key = null;
        for (let i = 0; i < 200 && !key; i++) { const k = 'k428-' + i; let h = 2166136261; for (const ch of k) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); if ((h >>> 0) % 100 >= 60) key = k; }
        let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
        const sc = (h >>> 0) % 100, mx = .12 + .43 * (sc - 22) / 77, months = Math.min(48, 48 * .35) * .25;
        const expect = 1 + mx * Math.log1p(months / 24) / Math.log(11);
        const got = vacancyExperience97(p, key);
        x.fields = {}; const none = vacancyExperience97(p, key);
        return { got, expect, none, p: p.id };
      });
      check(!BASE && r && close(r.got, r.expect, 1e-9) && r.got > r.none && close(r.none, 1, 1e-9), '3. опыт смежного направления поднимает надбавку за опыт в зарплате вакансии (вес .35)', r);
      check(errors.length === 0, '3. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4284 });
      const r = await ev(pg, () => {
        __adult(30);
        s.job.professionId = 'illustrator'; s.job.title = 'Иллюстратор'; s.job.employer = 'Студия «Тест»'; company18(); s.job.company18.months = 27;
        if (typeof B428 === 'undefined') return { none: true };
        const base = B428.finishMove16;
        // Как прежний переезд в другую страну (trajectory16 / relocation68): запись без профессии, работодателя и стажа.
        B428.finishMove16 = function () { path16().experience.employment.push({ title: s.job.title, end: s.clock.ticks, reason: 'relocation' }); s.job = null; return true; };
        try { finishMove16({}); } finally { B428.finishMove16 = base; }
        return path16().experience.employment.at(-1);
      });
      check(!BASE && r && r.reason === 'relocation' && r.profession === 'illustrator' && r.employer === 'Студия «Тест»' && r.employerId && r.months299 === 27, '4. запись об уходе при переезде — профессия, работодатель и стаж', r);
      // Настоящий переезд с семьёй в другую страну (relocateWithFamily): раньше работа снималась без записи.
      const r2 = await ev(pg, () => {
        __adult(30, { cashK: 20 });
        s.job.professionId = 'illustrator'; s.job.title = 'Иллюстратор'; s.job.employer = 'Студия «Семья»'; company18(); s.job.company18.months = 40;
        path16().permits.push({ country: 'de', basis: 'family', work: true, study: true, workHours: 40, expires: s.clock.ticks + 240 });
        const n0 = path16().experience.employment.length;
        try { relocateWithFamily('de', null, 0); } catch (e) { return { err: String(e.message) }; }
        if ($('#modal').open) closeModal();
        return { cc: s.country, job: !!s.job, rec: path16().experience.employment.slice(n0) };
      });
      const e2 = r2 && r2.rec && r2.rec.find(e => e.reason === 'relocation');
      check(!BASE && r2 && r2.cc === 'de' && !r2.job && e2 && e2.profession === 'illustrator' && e2.employer === 'Студия «Семья»' && e2.months299 === 40 && r2.rec.length === 1, '4. переезд с семьёй в другую страну — запись об уходе с профессией, работодателем и стажем (одна)', r2);
      check(errors.length === 0, '4. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 4285 });
      const r = await ev(pg, () => {
        __adult(34, { cashK: 6 });
        const out = {};
        if (typeof empFix428 !== 'function') return { none: true };
        const p = professions16.find(p => p.id === 'dogwalker38');
        out.n = 0; for (const cc of countriesOf()) for (const city of (cities[cc] || [])) { out.n++;
          if (out.v) break;
          const R = orgRoster271(cc, city), bad = R?.all.find(e => /Салон красоты/.test(e.type));
          if (!bad) continue;
          const v = { profession: p.id, employer: bad.name, abroad402: { cc, city, how: 'move' } };
          empFix428(v, 'k428');
          out.v = { from: bad.name, to: v.employer, noEmp: !!v.noEmp428 };
        }
        // Запись о предложении с переездом: по курсу меньше нынешнего.
        const cur = curPay297(), E = 'kz';
        const v = { profession: 'dogwalker38', title: 'Выгульщик собак', employer: 'Салон красоты «Бонита»', noEmp428: 1, country: E, salary: cur / fxRate86(E) * .8, abroad402: { cc: E, city: 'Алматы', how: 'move' } };
        path16().jobApplications.push({ id: 'ap428', vacancy: v, status: 'interview', abroad402: 1 });
        __room(); const n0 = s.log.length;
        rec402(fill402(T402.rec, { C: 'Казахстан' }), 'Выгульщик собак · Салон красоты «Бонита»: рекрутер. Предлагают 1/мес. Сейчас — 2/мес.');
        out.rec = s.log.length > n0 ? s.log[0].text : null;
        __room(); const n1 = s.log.length;
        rec402(fill402(T402.permitRec, { C: 'Казахстан' }), fill402(T402.permitRecText, { E: v.employer, D: 'в мае', P: 80 }));
        out.permit = s.log.length > n1 ? s.log[0].text : null;
        return out;
      });
      check(!BASE && !!(r && r.v) && r.v.noEmp === true, '5. 402: выгульщика собак зовёт «Салон красоты» — в записи без названия', r);
      check(!BASE && r && typeof r.rec === 'string' && /По курсу это меньше, чем сейчас, но жизнь/.test(r.rec) && !/ · Салон красоты «Бонита»:/.test(r.rec), '5. 402: запись — без неподходящего работодателя и с «по курсу меньше, но…»', r && r.rec);
      check(!BASE && r && typeof r.permit === 'string' && /^Работодатель подаёт документы/.test(r.permit) && !/Бонита/.test(r.permit), '5. 402: «Документы на работу» — тоже без неподходящего работодателя', r && r.permit);
      check(errors.length === 0, '5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(6)) {
      const LAW = { kr: { days: 30, basic: 1, min: 12 }, it: { days: 24.9, basic: 1, min: 1 }, in: { days: 17.3, basic: .5, min: 60 } };
      const res = {};
      for (const [cc, ago] of [['kr', 30], ['it', 30], ['in', 30], ['in', 70]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 4286 });
        res[cc + ago] = await ev(pg, ([cc, ago]) => {
          __adult(34, { cashK: 6 });
          s.job.workplace = { country: cc, city: residenceCity(), area: s.job.workplace?.area };
          __month(); s.job.t411 = s.clock.ticks - ago; __month();
          const T = s.clock.ticks, sal = s.job.salary, t0 = s.job.t411;
          s.job = null;
          const L = at27514(1, lines27514), line = (L.inc.find(x => x.id === 'eos411') || {}).v || 0;
          const L0 = s.log.length, fc = { F: forecast27514(3).map(f => ({ cash: f.cash })), fact: [] };
          for (let i = 0; i < 3; i++) { __month(); fc.fact.push(s.cash); }
          const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.title + ' — ' + e.text);
          return { months: T - t0, sal, line, fc, rec };
        }, [cc, ago]);
        check(errors.length === 0, '6. ' + cc + ' ' + ago + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      for (const [k, cc] of [['kr30', 'kr'], ['it30', 'it'], ['in70', 'in']]) {
        const R = res[k], Lw = LAW[cc];
        const exp = R && R.sal / 12 * Lw.basic / 30 * Lw.days * R.months / 12;
        check(!BASE && R && Math.abs(R.line - exp) <= Math.max(1, exp * 1e-6) && R.rec.length === 1 && fcEq(R.fc, 3), '6. ' + cc + ': выходное пособие по закону — строка прогноза, запись, прогноз = факт', R && { line: R.line, exp, rec: R.rec, fc: R.fc });
      }
      const i30 = res.in30;
      check(!BASE && i30 && !i30.line && i30.rec.length === 0 && fcEq(i30.fc, 3), '6. in: меньше пяти лет работы — без вознаграждения', i30);
      check(!BASE && res.kr30 && /Кореи/.test(res.kr30.rec[0] || '') && /TFR/.test(res.it30.rec[0] || '') && /Индии/.test(res.in70.rec[0] || ''), '6. в записи — закон своей страны', [res.kr30?.rec, res.it30?.rec, res.in70?.rec]);
    }

    if (want(6)) {
      // а) Корея: срочный договор на 12 мес. — пособие положено (стаж по месяц конца); индексация до конца работы — в сумме.
      // б) Конец работы по возрасту — пособие в тот же месяц, что в прогнозе (kr, in, ae).
      const res = {};
      for (const [kind, cc] of [['fixed', 'kr'], ['fixedIn', 'in'], ['idx', 'kr'], ['age', 'kr'], ['age', 'in'], ['age', 'ae']]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed: 4296 });
        res[kind + cc] = await ev(pg, ([kind, cc]) => {
          __adult(kind === 'age' ? 66 : 34, { cashK: 8 });
          s.job.workplace = { country: cc, city: residenceCity(), area: s.job.workplace?.area };
          if (cc === 'ae') { s.citizenships = ['ru']; s.citizenship = 'ru'; path16().permits.push({ country: 'ae', basis: 'work', work: true, study: true, workHours: 48, expires: s.clock.ticks + 240 }); }
          __month();
          const T = s.clock.ticks;
          if (kind === 'age') {
            s.job.t411 = T - 70;
            for (let i = 0; i < 14; i++) {
              const F = forecast27514(6);
              if (F.some(f => f.notes.some(n => /выходное/.test(n)))) {
                const T0 = s.clock.ticks, row = F.findIndex(f => f.notes.some(n => /выходное/.test(n)));
                const note = F[row].notes.find(n => /выходное/.test(n)), L0 = s.log.length;
                let factRow = null;
                for (let k = 0; k < 6; k++) { const n0 = s.log.length; __month(); if (factRow == null && s.log.slice(0, s.log.length - n0).some(e => /^Выходное пособие/.test(e.title))) factRow = k; }
                const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title));
                const num = x => +String(x || '').replace(/[^\d]/g, '');
                return { row, factRow, note, fact: rec.map(e => e.text.slice(0, 120)), noteV: num(note), factV: rec.length ? num(rec[0].text.match(/: ([\d\s\u00a0\u202f]+)/)?.[1]) : null, n: rec.length, job: !!s.job };
              }
              __month();
            }
            return { none: true };
          }
          const term = kind === 'fixedIn' ? 60 : 12, end = T + 4;
          s.job.t411 = end - term;
          s.job.contract45 = { type: 'fixed', from: end - term, until: end, d305: end, retry: end };
          if (kind === 'idx' && typeof lvl294 === 'function' && !window.__inf294Off) { const c0 = jobCc294(s.job), y0 = yearAt294(T + 2); s.job.idx294 = { t: T - 10, w: lvl294(c0, 'w', y0) / 1.06, p: lvl294(c0, 'p', y0) / 1.05, cc: c0 }; /* отметка прошлого года: цены и зарплаты с тех пор выросли */ }
          const sal0 = s.job.salary, F = forecast27514(6), fc = { F: F.map(f => ({ cash: f.cash, notes: f.notes })), fact: [] };
          const line = at27514(4, lines27514).inc.find(x => x.id === 'eos411');
          let salEnd = null; const L0 = s.log.length;
          for (let k = 0; k < 6; k++) { if (s.clock.ticks === end - 1 && s.job) salEnd = s.job.salary; __month(); fc.fact.push(s.cash); }
          const rec = s.log.slice(0, s.log.length - L0).filter(e => /^Выходное пособие/.test(e.title)).map(e => e.title + ' — ' + e.text);
          return { fc, rec, line: line ? line.v : 0, sal0, salEnd, job: !!s.job, months: term };
        }, [kind, cc]);
        check(errors.length === 0, '6. ' + kind + ' ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
      const LAW = { kr: { days: 30, basic: 1 }, in: { days: 17.3, basic: .5 } };
      check(BASE || process.env.INF === 'off' || (res.idxkr && res.idxkr.salEnd > res.idxkr.sal0), '6. индексация 294 до конца договора правда была (зарплата к концу выше)', res.idxkr && { sal0: res.idxkr.sal0, salEnd: res.idxkr.salEnd });
      for (const [k, cc, lbl] of [['fixedkr', 'kr', 'Корея, срочный договор на 12 мес.'], ['fixedInin', 'in', 'Индия, срочный договор на 60 мес.'], ['idxkr', 'kr', 'Корея, индексация до конца договора']]) {
        const R = res[k], exp = R && R.salEnd && R.salEnd / 12 * LAW[cc].basic / 30 * LAW[cc].days * R.months / 12;
        check(!BASE && R && !R.job && R.rec.length === 1 && Math.abs(R.line - exp) <= Math.max(1, exp * 1e-6) && fcEq(R.fc, 6), '6. ' + lbl + ': пособие положено, строка прогноза = закон, прогноз = факт', R && { line: R.line, exp, rec: R.rec, sal0: R.sal0, salEnd: R.salEnd, fc: R.fc });
      }
      for (const cc of ['kr', 'in', 'ae']) {
        const R = res['age' + cc];
        check(!BASE && R && !R.none && R.n === 1 && !R.job && R.row === R.factRow && Math.abs(R.noteV - R.factV) <= 1, '6. конец работы по возрасту (' + cc + '): пособие в тот же месяц и той же суммой, что в прогнозе', R);
      }
    }

    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ph', seed: 4287 });
      const r = await ev(pg, () => {
        __adult(50, { cashK: 6 });
        const kin = s.people.filter(p => p.alive !== false).slice(0, 2);
        s.ofw410 = { c: { [kin[0].id]: { tot: 60, st: 'done' }, [kin[1].id]: { tot: 14, st: 'done' } } };
        const H = JSON.parse(JSON.stringify(s)); H.dead = true;
        const L = life309(H, H), F = facts309(L);
        return { f: F.find(f => f.k === 'ofw428') || null, name: kin[0].name };
      });
      check(!BASE && r && r.f && r.f.text.includes(r.name) && /5 лет/.test(r.f.text) && /уезжали двое/.test(r.f.text), '7. финал 309: годы родных на заработках — факт', r);
      check(errors.length === 0, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    if (want(8)) {
      for (const [cc, seed] of [['ru', 4288], ['kr', 4289], ['it', 4290]]) {
        const { pg, ctx, errors } = await page(browser, { country: cc, seed, lvl: 'some' });
        const r = await ev(pg, () => {
          const out = { err: null, n: 0 };
          for (let i = 0; i < 32 * 12 && !s.dead; i++) {
            __room(); s.clock.running = false;
            try { advanceMonth(); } catch (e) { out.err = String(e.message); break; }
            for (let j = 0; j < 6 && ($('#modal').open || s.pending.length); j++) { if (!$('#modal').open && s.pending.length) { try { resolvePending(); } catch (e) { s.pending.shift(); } } if ($('#modal').open) closeModal(); if (s.pending.length && !$('#modal').open) s.pending.shift(); }
            if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); }
            if (i % 24 === 0) { try { forecast27514(6); monthlyBudget(); } catch (e) { out.err = 'fc: ' + String(e.message); break; } }
            out.n++;
          }
          out.age = s.age; out.bad = __bad(); out.eos = s.log.filter(e => /^Выходное пособие/.test(e.title)).length;
          return out;
        });
        check(r && !r.error && !r.err && (r.bad || []).length === 0, '8. ' + cc + ' с 18 до 50 с флагом — без ошибок и NaN', r);
        console.log('     ', JSON.stringify(r && { age: r.age, n: r.n, eos: r.eos }));
        check(errors.length === 0, '8. ' + cc + ': ошибок страницы нет', errors.slice(0, 3));
        await ctx.close();
      }
    }
  } finally { if (browser) await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

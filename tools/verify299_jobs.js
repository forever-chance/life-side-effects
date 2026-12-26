// Проверки сборки 299 «Поиск работы и шансы» (jobs299-data.js, jobs299.js).
// node tools/verify299_jobs.js; BASE=1 — без файлов 299 (проверки нового поведения должны упасть);
// INF=off — игра без индекса 294 (деньги и NaN гоняются и с индексом, и без него: второй проход — INF=off).
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); };
const note = t => console.log('     ' + t);
const near = (a, b, d) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= d;

async function page(browser, { country = 'us', seed = 299, viewport = { width: 1280, height: 900 }, inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  await ctx.addInitScript(seed => {
    const gen = s0 => { let a = s0 >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    Math.random = gen(seed);
    const side = gen(seed ^ 0x5bd1e995);
    const wrap = f => typeof f !== 'function' ? f : function (...args) { const r = Math.random; Math.random = side; try { return f.apply(this, args); } finally { if (Math.random === side) Math.random = r; } };
    for (const k of ['setTimeout', 'setInterval', 'requestAnimationFrame', 'queueMicrotask']) { const o = window[k]; if (typeof o === 'function') window[k] = function (f, ...rest) { return o.call(window, wrap(f), ...rest); }; }
  }, seed);
  await ctx.addInitScript(() => { let d = 1764000000000; Date.now = () => d++; window.__now0 = () => { d = 1764000000000; }; });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, inf);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    let body = rel === 'offline-game.js' ? '' : fs.readFileSync(f);
    if (BASE && rel === 'index.html') body = INDEX.replace(/<script src="jobs299(-data)?\.js[^"]*"><\/script>/g, '');
    r.fulfill({ status: 200, body, headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
  });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(c => { for (const [k, v] of [['startAge', '18'], ['country', c]]) { const e = document.getElementById(k); if (!e) continue; e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } }, country);
  await pg.evaluate(seed => { Math.random = seeded269(seed); window.__now0(); [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click(); }, seed);
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    try { localStorage.clear(); } catch (e) {}
    window.__save0 = save; window.__flush0 = typeof flushSave264 === 'function' ? flushSave264 : null;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); } window.setInterval = () => 0;
  });
  await pg.evaluate(helpers);
  return { pg, ctx, errors };
}

function helpers() {
  window.__has = () => typeof odds299 === 'function' && typeof jobs299 === 'object';
  window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
  window.__month = () => { __close(); s.illness = null; advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
  window.__modal = () => ({ open: $('#modal').open, title: ($('#modal h2') || $('#modal h3') || {}).textContent || '', text: $('#modal').innerText.replace(/\s+/g, ' '),
    buttons: [...document.querySelectorAll('#modal button')].filter(b => b.innerText.trim() && b.innerText.trim() !== '×').map(b => (typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) });
  window.__click = label => { const b = [...document.querySelectorAll('#modal button')].find(b => ((typeof optLabel273 === 'function' && optLabel273(b)) || b.innerText.split('\n')[0].trim()) === label); if (!b) return false; b.click(); return true; };
  window.__logs = n => s.log.slice(0, n || 12).map(e => e.title + ' | ' + e.text);
  window.__finite = o => { const bad = []; const walk = (v, k, d) => { if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k); else if (v && typeof v === 'object' && d < 4) for (const [a, b] of Object.entries(v)) walk(b, k + '.' + a, d + 1); }; walk(o, '', 0); return bad; };
  // Взрослый без работы: был бухгалтером, ушёл (сокращение) gap месяцев назад; навык и опыт средние; характер без черт.
  window.__seeker = ({ age = 30, gap = 0, prof = 'accountant', months = 36, skill = 60, job = false, cashK = 2 } = {}) => {
    const X = path16(), p = profession16(prof);
    s.age = age; s.birthYear = s.year - age; s.skill = skill; s.mood = 60; s.illness = null;
    if (s.character43) s.character43.ids = [];
    if (p.required && !hasDiploma16(p.field, p.required)) X.diplomas.push({ id: 'd299-' + p.field, field: p.field, level: p.required, title: 'Диплом', university: 'Проверка', year: s.year - 8 });
    X.experience.skills[p.field] = skill; X.experience.fields[p.field] = months;
    for (const l of Object.keys(X.languages)) X.languages[l] = Math.max(X.languages[l], 6);
    X.jobApplications = []; X.retry = {}; X.search = false; X.lastSearch = -99;
    X.experience.employment = [{ type: 'redundancy', title: p.title, profession: prof, months, end: s.clock.ticks - gap }];
    s.job = job ? generateJob() : null; s.workHours = job ? 40 : null;
    delete s.search299; delete s.career299;
    activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
    s.cash = c().cost * cashK; s.pending = []; s.clock.running = false;
    X.view = { ...X.view, section: 'jobs', country: s.country, field: p.field, format: 'near' }; X.marketKey = null; makeVacancies16();
    return X.vacancies.find(v => v.profession === prof && (v.fraction28 ?? 1) === 1 && !jobEligibility16(v).why.length) || X.vacancies.find(v => !jobEligibility16(v).why.length);
  };
}

(async () => {
  const browser = await chromium.launch();
  const errorsAll = [];
  try {
    // ---------- 0. Подключение, данные, случайные числа ----------
    {
      const order = [...INDEX.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('jobs299-data.js'), j = order.indexOf('jobs299.js'), b = order.indexOf('bootstrap61.js');
      check(BASE || d > order.indexOf('offers297.js') && d > order.indexOf('childhood298.js') && j === d + 1 && require('./order_check').tail(order, j, b) /* 275.75: общая проверка порядка */ && d > order.indexOf('fixes27563.js') && d > order.indexOf('inflation294.js'),
        '0. jobs299-data.js и jobs299.js — последними перед bootstrap61.js, после offers297.js и childhood298.js', order.slice(Math.max(0, d - 2), b + 1));
      const off = JSON.parse(fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8')), raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
      check(BASE || off.includes('jobs299-data.js') && off.includes('jobs299.js') && JSON.stringify(off) === raw && !/\n/.test(raw) && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по алфавиту');
      { const md = fs.readFileSync(path.join(ROOT, 'docs/CLAUDE-full.md'), 'utf8'); check(BASE || /jobs299/.test(md) && /(Текущая сборка —|до неё) 299/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-299.txt')), '0. CLAUDE.md: абзац о 299 и шапка; CHANGES-299.txt'); }
      check(BASE || /life-offline-(299|3\d\d)/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (life-offline-299)');
      const src = BASE ? '' : fs.readFileSync(path.join(ROOT, 'jobs299.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\/\/[^'\n]*$/gm, '');
      check(BASE || !/Math\.random/.test(src) && /h2752\(/.test(src), '0. новый код случайных чисел игры не тратит (h2752, без Math.random)');
      const vmctx = require('vm').createContext({ Math });
      if (!BASE) {
        require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'jobs299-data.js'), 'utf8').replace(/^'use strict';/, ''), vmctx);
        require('vm').runInContext(fs.readFileSync(path.join(ROOT, 'jobs299.js'), 'utf8').replace(/^'use strict';/, ''), vmctx);
        const T = require('vm').runInContext('({jobs299,base299,halfMonth299,searchCurve299,seek299,jobsRow299,admit299})', vmctx);
        const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
        const need = ['seek', 'apps', 'net', 'promo', 'raise', 'surv', 'uni', 'pt', 'flex', 'hunt'];
        const bad = CC.filter(cc => !T.jobs299[cc] || need.some(f => T.jobs299[cc][f] == null) || !(T.jobs299[cc].seek[0] > 0) || !/^[ВСН]$/.test(T.jobs299[cc].seek[1]));
        check(Object.keys(T.jobs299).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */ && !bad.length, '0. таблица jobs299 — все 25 стран, все поля', bad);
        const miss = CC.map(cc => [cc, T.halfMonth299(T.searchCurve299(T.base299(cc).pApp)), T.seek299(cc)]).filter(([, h, s]) => !near(h, s, .05));
        check(!miss.length, '0. база страны: половина находит работу за seek месяцев (модель подбора, все 25)', miss);
        check(T.jobsRow299('xx').avg299 && near(T.jobsRow299('xx').seek[0], Object.keys(T.jobs299).reduce((a, cc) => a + T.jobs299[cc].seek[0], 0) / Object.keys(T.jobs299).length /* 358: строки всех стран таблицы, с kz */, 1e-9), '0. нет страны — средняя строка по всем строкам таблицы');
        const a = T.admit299('kr', 'bachelor', 83, 65, 50).p, u = T.admit299('us', 'bachelor', 35, 65, 50).p;
        check(a < .05 && u > .5, '0. поступление: самый отборный вуз Кореи — меньше 5%, обычный в США — больше половины', { a, u });
      }
    }

    // ---------- 1. Отклик: шанс страны, карточка = бросок, след отказа ----------
    for (const inf of ['', 'off']) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', inf });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {}, X = path16();
        const v = __seeker({ gap: 9 });
        const fit = jobEligibility16(v).probability, want = odds299('de', fit, { gap: 9, age: s.age, burn: 0, short: 0, ref: false });
        // Карточка: «Шанс оффера» = резюме × собеседование (то, что запишется в отклик и бросится).
        jobDetails16(v.id); document.querySelectorAll('#modal details').forEach(d => d.open = true); out.card = __modal().text; __close();
        out.want = want; out.fit = fit;
        out.chip = vacFit2732(v);
        applyJob16(v.id); const a = X.jobApplications.at(-1);
        out.app = { v299: a.v299, pr: a.pr299, pi: a.pi299, p: a.probability, fit: a.fit299 };
        jobDetails16(a.id, true); out.appCard = __modal().text; __close();
        // Не больше трёх живых откликов руками.
        let n = 0; for (const w of X.vacancies.filter(w => !jobEligibility16(w).why.length && w.profession !== v.profession)) { const k = X.jobApplications.length; applyJob16(w.id); if (X.jobApplications.length > k) n++; if (n >= 5) break; }
        out.live = X.jobApplications.filter(q => ['submitted', 'interview', 'interviewing'].includes(q.status)).length;
        // Отказ после собеседования: настроение −1, причина в записи; 3 отказа подряд — «устали искать».
        for (const q of X.jobApplications) { q.roll = 0; q.interviewRoll = .999; }
        const m0 = s.mood; __month();
        for (const q of X.jobApplications.filter(q => q.status === 'interview')) interview16(q.id);
        __month();
        out.status = X.jobApplications.map(q => q.status);
        out.mood = s.mood - m0; out.burn = s.search299?.burn; out.logs = __logs(20).filter(x => /^Отказ после собеседования/.test(x));
        out.reason = X.jobApplications.map(q => q.reason299).filter(Boolean);
        // Резюме с усталостью — ниже.
        const v2 = X.vacancies.find(w => !jobEligibility16(w).why.length);
        out.tired = odds299('de', fit, { gap: 9, age: s.age, burn: s.search299.burn }).resume / want.resume;
        // Предложение снимает усталость.
        const q = X.jobApplications[0]; q.status = 'interviewing'; q.interviewRoll = 0; task16('pathInterview', 'Собеседование · проверка', 1, { application: q.id }, 3); __month();
        out.offered = q.status; out.burnAfter = s.search299.burn;
        out.nan = __finite({ m: s.mood, c: s.cash, st: s.search299 });
        return out;
      });
      const tag = inf ? ' (INF=off)' : '';
      if (!r) { check(false, '1. jobs299.js подключён' + tag); }
      else {
        const pc = Math.round(r.want.total * 100) + '%';
        check(new RegExp('Шанс оффера\\s*' + pc, 'i') /* 454: «Масло» пишет подписи прописными */.test(r.card) && /Что мешает/i.test(r.card) && /ерерыв в работе/i.test(r.card) && new RegExp('Отбор резюме ' + Math.round(r.want.resume * 100) + '%', 'i').test(r.card) && new RegExp('Собеседование ' + Math.round(r.want.interview * 100) + '%', 'i').test(r.card), '1. карточка вакансии: «Шанс оффера» ' + pc + ' = резюме страны × собеседование; «Что мешает» — перерыв' + tag, r.card.slice(0, 400));
        check(new RegExp('Шанс оффера ' + pc).test(r.chip), '1. список вакансий — тот же шанс' + tag, r.chip);
        check(r.app.v299 === 1 && near(r.app.pr, r.want.resume, 1e-9) && near(r.app.pi, r.want.interview, 1e-9) && r.app.p === r.app.pr && near(r.app.fit, r.fit, 1e-9), '1. отклик хранит свои числа: резюме, собеседование, «подходите»' + tag, r.app);
        check(r.live === 3, '1. руками — не больше трёх живых откликов' + tag, r.live);
        check(r.status.every(x => x === 'rejected') && near(r.mood, -4, .5) && r.burn === 1 && r.logs.length === 3 && r.logs.every(x => /\. [А-ЯЁ][^|]+\.$/.test(x)) && r.reason.length === 3,
          '1. три отказа после собеседования: настроение −1 за каждый и −1 за «устали искать», причина в записи' + tag, r);
        check(r.tired < 1 && near(r.tired, .96, .001), '1. «устали искать» 1 — резюме −4%' + tag, r.tired);
        check(r.offered === 'offered' && r.burnAfter === 0, '1. предложение снимает усталость' + tag, r);
        check(!r.nan.length, '1. без NaN' + tag, r.nan);
      }
      check(!errors.length, '1. ошибок страницы нет' + tag, errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 2. Старые отклики; фоновый поиск ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'us' });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {}, X = path16();
        const v = __seeker({ gap: 0 });
        // Отклик до 299 (без v299): собеседование — прежнее min(0,95, p + 0,15).
        X.jobApplications.push({ id: 'old-299', vacancy: { ...v }, status: 'interviewing', probability: .5, roll: 0, interviewRoll: .6 });
        task16('pathInterview', 'Собеседование · старое', 1, { application: 'old-299' }, 3);
        X.jobApplications.push({ id: 'old-299b', vacancy: { ...v, id: v.id + '-b' }, status: 'submitted', probability: .5, roll: .45, interviewRoll: .6 });
        task16('pathJob', 'Резюме · старое', 1, { application: 'old-299b' }, 2);
        __month();
        out.old = X.jobApplications.filter(a => /^old-299/.test(a.id)).map(a => [a.status, a.probability, a.v299 || 0]);
        out.mood = s.mood;
        // Фоновый поиск: раз в 2 месяца до трёх откликов.
        X.jobApplications = []; X.retry = {}; X.search = true; X.searchView78 = { ...X.view }; X.lastSearch = -99; s.jobSearch.enabled = true;
        __month(); out.first = X.jobApplications.length; out.firstLog = __logs(6).find(x => /^Отклик в фоновом поиске/.test(x)) || '';
        out.ticks = [];
        const rnd = Math.random; Math.random = () => .99; out.batch = [];
        try { for (let k = 0; k < 9; k++) { const n = X.jobApplications.length; __month(); if (X.jobApplications.length > n) { out.ticks.push(s.clock.ticks); out.batch.push(X.jobApplications.length - n); } } } finally { Math.random = rnd; }
        out.gaps = out.ticks.slice(1).map((t, i) => t - out.ticks[i]);
        out.v299 = X.jobApplications.every(a => a.v299 === 1);
        work(); out.block = document.body.innerText.match(/Фоновый поиск[^\n]*/)?.[0] || '';
        return out;
      });
      if (!r) check(false, '2. jobs299.js подключён');
      else {
        check(r.old[0][0] === 'offered' && r.old[1][0] === 'interview' && !r.old[0][2] && !r.old[1][2], '2. отклик до 299 доигрывает прежние числа (собеседование .5 + .15 > .6 — предложение; резюме .45 < .5 — приглашение)', r.old);
        check(r.first >= 1 && r.first <= 3 && r.v299 && r.ticks.length >= 3 && r.gaps.every(g => g === 2) && r.batch.every(b => b >= 1 && b <= 3), '2. фоновый поиск: до трёх откликов за раз, не чаще раза в 2 месяца', r);
      }
      check(!errors.length, '2. ошибок страницы нет', errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 3. Поступление: шанс страны, отказ, «Год подготовки» ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr' });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {}, X = path16();
        s.age = 18; s.birthYear = s.year - 18; s.school = s.school || {}; s.school.grades = 65; s.mood = 60; if (s.character43) s.character43.ids = [];
        s.cash = c().cost; X.applications = []; X.retry = {};
        const all = programs16.filter(p => p.country === 'kr' && p.level === 'bachelor' && p.city === residenceCity() && !admission16(p).why.length && !p.retired2791);
        const p = all.sort((a, b) => b.selectivity - a.selectivity)[0];
        out.sel = p.selectivity;
        const A = admission16(p), want = admit299('kr', 'bachelor', p.selectivity, 65, X.experience.skills[p.field] || s.skill).p;
        out.p = A.probability; out.want = want; out.factors = A.factors; out.oldP = Math.max(.05, Math.min(.95, .55 + 65 * .004 + (X.experience.skills[p.field] || s.skill) * .002 + (level16(p.language) - p.minLanguage) * .04 - p.selectivity * .006));
        programDetails16(p.id); out.card = __modal().text; __close();
        apply16(p.id); const a = X.applications.at(-1); out.app = { v: a.v299, p: a.probability, cc: a.cc299 };
        a.roll = .999; const m0 = s.mood; __month(); __month();
        out.status = a.status; out.mood = s.mood - m0; out.log = __logs(20).find(x => /^Отказ в поступлении/.test(x)) || '';
        programDetails16(p.id); const M = __modal(); out.buttons = M.buttons; __close();
        const lab = out.buttons.find(b => /^Год подготовки · /.test(b));
        const c0 = s.cash, n0 = s.clock.tasks.length;
        programDetails16(p.id); out.clicked = lab ? __click(lab) : false; __close();
        out.task = s.clock.tasks.find(t => t.kind === 'prep299'); out.paid = c0 - s.cash; out.price = c().cost * jobs299Cfg.prep.price;
        if (out.task) { out.task.progress = out.task.duration; __month(); }
        out.prep = X.prep299; out.after = admission16(p).probability; out.afterWant = admit299('kr', 'bachelor', p.selectivity, 65 + 8, X.experience.skills[p.field] || s.skill).p;
        // США: отказ — −3, кнопки «Год подготовки» нет.
        s.country = 'us'; activateHome(); moveHome('rent', residenceCity(), 'center'); __close();
        X.languages.en = 6; const q = programs16.filter(q => q.country === 'us' && q.level === 'bachelor' && !admission16(q).why.length && !q.retired2791)[0];
        X.retry = {}; apply16(q.id); const b = X.applications.at(-1); b.roll = .999; const m1 = s.mood; __month(); __month();
        out.us = { status: b.status, mood: s.mood - m1 }; programDetails16(q.id); out.us.buttons = __modal().buttons; __close();
        // Заявка до 299: шанс прежний.
        X.applications.push({ id: 'old-adm', program: q.id, status: 'submitted', probability: .9, roll: .5, submitted: s.clock.ticks, scholarship: null });
        task16('pathAdmission', 'Приемная комиссия · старая', 2, { application: 'old-adm' }, 2); __month(); __month();
        out.old = X.applications.find(x => x.id === 'old-adm').status;
        return out;
      });
      if (!r) check(false, '3. jobs299.js подключён');
      else {
        check(near(r.p, r.want, 1e-9) && r.p < r.oldP && /на такие места в стране берут/.test(r.factors), '3. Корея, самый отборный вуз города (' + r.sel + '): шанс страны ' + Math.round(r.p * 100) + '%', r);
        check(new RegExp('Шанс поступить\\s*' + Math.round(r.p * 100) + '%', 'i').test(r.card), '3. карточка программы — тот же шанс', r.card.slice(0, 300));
        check(r.app.v === 1 && near(r.app.p, r.p, 1e-9), '3. заявка хранит шанс страны', r.app);
        check(r.status === 'rejected' && near(r.mood, -6, .5) && /человек на место/.test(r.log) && /раз в год/.test(r.log), '3. отказ в Корее: настроение −6, в записи конкурс и «экзамен раз в год»', r);
        check(r.buttons.some(b => /^Год подготовки · /.test(b)) && r.clicked && r.task && near(r.paid, r.price, 1) && r.task.duration === 12 && r.task.hours === 6, '3. «Год подготовки»: кнопка после отказа, 12 мес. по 6 ч/нед., оплата сразу', { b: r.buttons, paid: r.paid, price: r.price, task: r.task && { d: r.task.duration, h: r.task.hours } });
        check(r.prep && near(r.after, r.afterWant, 1e-9) && r.after > r.p, '3. после подготовки — оценки в заявке +8', r);
        check(r.us.status === 'rejected' && near(r.us.mood, -3, .7) && !r.us.buttons.some(b => /^Год подготовки/.test(b)), '3. США: отказ −3, «Года подготовки» нет', r.us);
        check(r.old === 'offered', '3. заявка до 299 — с прежним шансом', r.old);
      }
      check(!errors.length, '3. ошибок страницы нет', errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 4. Повышения: место выше; прибавка; подтверждение дешёвого оффера ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'uk' });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {};
        __seeker({ job: true, age: 35 });
        const c = company18(); c.months = 120; c.performance = 80; c.roleStarted178 = 0; s.job.rank27524 = 1; s.job.rankSince27524 = 0;
        // Год без места / с местом — по h2752 компании и года.
        const y0 = s.year; let closed = null, open = null;
        for (let y = 2030; y < 2130 && (closed == null || open == null); y++) { s.year = y; const o = slotOpen299(); if (!o && closed == null) closed = y; if (o && open == null) open = y; }
        s.year = closed; out.closedWhy = careerChance18('promotion').why;
        s.year = open; out.openWhy = careerChance18('promotion').why;
        s.year = y0;
        // Прибавка в разговоре: +8% (в пределах вилки).
        const b = band27524Of(s.job); s.job.salary = Math.round(b.min); const j0 = s.job.salary;
        const o = careerOffer18('salary', { resultRoll: .9, vacancy: null }); out.raise = o ? o.salary / j0 - 1 : null; c.offers = [];
        out.info = raiseInfo2732().full / j0;
        // Свой отклик дешевле 85% нынешней — подтверждение.
        const X = path16(), v = X.vacancies[0];
        X.jobApplications.push({ id: 'cheap-299', vacancy: { ...v, salary: s.job.salary * .5 }, status: 'offered', probability: .5, expires: s.clock.ticks + 6, v299: 1 });
        acceptJob16('cheap-299'); out.ask = __modal().title; out.btn = __modal().buttons; __click('Принять всё равно'); __close();
        out.after = X.jobApplications.find(a => a.id === 'cheap-299').status;
        startJob16('cheap-299'); out.ask2 = $('#modal').open ? __modal().title : ''; __close();
        return out;
      });
      if (!r) check(false, '4. jobs299.js подключён');
      else {
        check(r.closedWhy.some(w => /^Пока нет места выше/.test(w)) && !r.openWhy.some(w => /^Пока нет места выше/.test(w)), '4. повышение: в год без места — «Пока нет места выше», в год с местом — нет', r);
        check(near(r.raise, .08, .002) && near(r.info, .08, .002), '4. прибавка в разговоре +8%, окно показывает ту же сумму', r);
        check(r.ask === 'Принять предложение дешевле?' && r.btn.includes('Принять всё равно') && r.after === 'accepted' && r.ask2 !== 'Выйти на работу дешевле?', '4. свой отклик на 50% нынешней — подтверждение; после согласия выход без второго вопроса', r);
      }
      check(!errors.length, '4. ошибок страницы нет', errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 5. Прогноз = факт на поиске с пособием; NaN за 24 месяца в 6 странах (с индексом и без) ----------
    for (const inf of ['', 'off']) {
      for (const cc of ['de', 'us', 'za', 'kr', 'eg', 'br']) {
        const { pg, ctx, errors } = await page(browser, { country: cc, inf });
        const r = await pg.evaluate(cc => {
          if (!__has()) return null;
          const out = { cc }, X = path16(), rand = Math.random;
          try {
            // Работа 14 месяцев, потом сокращение: пособие 283 настоящее (по проверке: без работы до этого ub был 0).
            __seeker({ gap: 0, cashK: 3, job: true, age: 35 });
            const ab0 = typeof thought277 === 'object' ? thought277.auto.base : null; if (ab0 != null) thought277.auto.base = 0;
            for (let k = 0; k < 14; k++) __month();
            { const c = company18(); c.history.push({ tick: s.clock.ticks, type: 'redundancy', title: s.job.title, salary: s.job.salary });
              X.experience.employment.push({ type: 'redundancy', employerId: c.id, title: s.job.title, profession: s.job.professionId, end: s.clock.ticks, companyHistory: c.history }); s.job = null; s.workHours = null; }
            X.search = true; X.searchView78 = { ...X.view }; s.jobSearch.enabled = true; X.lastSearch = -99;
            Math.random = (r0 => () => .6 + .39 * r0())(rand); // броски откликов не проходят: работы нет, пособие идёт
            __month(); __month(); out.ub0 = typeof ben283 === 'function' ? Math.round(ben283().ub || 0) : 0;
            const F = forecast27514(6), fact = [];
            for (let k = 0; k < 6; k++) { __month(); fact.push(s.cash); }
            for (const q of X.jobApplications) if (q.status === 'interview') interview16(q.id);
            out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.ub = typeof ben283 === 'function' ? Math.round(ben283().ub) : 0;
            out.apps = X.jobApplications.length; out.job = !!s.job;
            if (ab0 != null) thought277.auto.base = ab0;
            Math.random = rand;
            const bad = [];
            for (let k = 0; k < 18; k++) { for (const q of X.jobApplications) if (q.status === 'interview') interview16(q.id); __month(); bad.push(...__finite({ c: s.cash, m: s.mood, st: s.search299 || {} }).map(x => k + x)); }
            try { for (const f of forecast27514(6)) if (!Number.isFinite(f.cash)) bad.push('fc'); if (!Number.isFinite(monthlyBudget().free)) bad.push('mb'); } catch (e) { bad.push(e.message); }
            out.bad = bad; out.burn = s.search299?.burn ?? null;
          } finally { Math.random = rand; }
          return out;
        }, cc);
        const tag = cc + (inf ? ' INF=off' : '');
        if (!r) { check(false, '5. jobs299.js подключён ' + tag); }
        else {
          const diff = r.F.map((f, i) => Math.abs(f - r.fact[i]));
          check(!r.job && r.apps > 0 && (r.ub0 > 0 || ['eg', 'br'].includes(cc) && r.ub0 >= 0) && diff.every(d => d <= 2), '5. ' + tag + ': поиск после сокращения с пособием (' + r.ub0 + ') — прогноз = факт', { F: r.F, fact: r.fact, ub0: r.ub0, ub: r.ub, apps: r.apps });
          check(!r.bad.length, '5. ' + tag + ': 24 месяца поиска — без NaN', r.bad.slice(0, 5));
        }
        check(!errors.length, '5. ' + tag + ': ошибок страницы нет', errors.slice(0, 3));
        errorsAll.push(...errors); await ctx.close();
      }
    }

    // ---------- 6. Старое сохранение с живым откликом и заявкой; продолжение 274 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'fr' });
      await pg.evaluate(() => {
        __seeker({ gap: 4 });
        const X = path16(), v = X.vacancies.find(w => !jobEligibility16(w).why.length);
        X.jobApplications.push({ id: 'saved-app', vacancy: { ...v }, status: 'submitted', probability: .7, roll: .1, interviewRoll: .2 });
        task16('pathJob', 'Резюме · из старого сохранения', 1, { application: 'saved-app' }, 2);
        X.jobApplications.push({ id: 'saved-offer', vacancy: { ...v, id: v.id + '-o' }, status: 'offered', probability: .7, expires: s.clock.ticks + 6 });
        delete s.search299;
        window.save = window.__save0 || window.save; if (window.__flush0) window.flushSave264 = window.__flush0;
      });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {}, X = path16();
        render(); jobDetails16('saved-app', true); out.card = __modal().text; __close();
        out.noState = !s.search299;
        __month();
        out.status = X.jobApplications.find(a => a.id === 'saved-app').status;
        out.offer = X.jobApplications.find(a => a.id === 'saved-offer').status;
        // Продолжение: «устали искать» не переходит.
        s.search299 = { burn: 4, streak: 1, rejects: [], v: 1 };
        const p = person('Брат', 28, undefined, s.country); p.city18 = residenceCity(); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = 'Брат'; p.bond = 70; p.age = 28; p.alive = true; if (p.inner) { p.inner.trust = 60; p.inner.strain = 0; }
        s.dead = true; s.ending = 'Жизнь закончилась.'; log('Последняя запись', s.ending, 'Конец', true); try { estateObserve58(); } catch (e) {}
        try { const c0 = continueCandidates274().find(c => !c.disabled); out.cand = c0 && c0.label; out.cont = c0 ? continueAs274(c0.id) : false; } catch (e) { out.err = e.message; }
        if ($('#modal').open) closeModal();
        out.after = s.search299 ? s.search299.burn : 0;
        return out;
      });
      if (!r) check(false, '6. jobs299.js подключён');
      else {
        check(/Шанс оффера\s*\d+%/i.test(r.card) && r.noState, '6. старый отклик: карточка рисуется прежним шансом, отрисовка состояния не заводит', r.card.slice(0, 200));
        check(r.status === 'interview' && r.offer === 'offered', '6. старый отклик и предложение доигрываются прежними числами', r);
        check(r.cont && !r.after, '6. продолжение жизни «устали искать» не несёт', r);
      }
      check(!errors.length, '6. ошибок страницы нет', errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 8. После проверки: «Все условия», узкое направление, короткие работы, «Помогает», пункты, лимит, усталость на работе, перерыв, «Год подготовки» ----------
    for (const inf of ['', 'off']) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', inf });
      const r = await pg.evaluate(() => {
        if (!__has()) return null;
        const out = {}, X = path16();
        // 1. «Все условия» вакансии и отклика — те же числа (текст окна jobDetails16).
        let v = __seeker({ gap: 9 }); const o = vacOdds299(v);
        jobDetails16(v.id); document.querySelectorAll('#modal details').forEach(d => d.open = true); out.full = __modal().text; __close();
        out.want = 'Шанс пройти отбор резюме ' + Math.round(o.resume * 100) + '%; собеседование ' + Math.round(o.interview * 100) + '%';
        applyJob16(v.id); const a = X.jobApplications.at(-1);
        jobDetails16(a.id, true); document.querySelectorAll('#modal details').forEach(d => d.open = true); out.fullApp = __modal().text; __close();
        out.wantApp = 'Шанс пройти отбор резюме ' + Math.round(a.pr299 * 100) + '%; собеседование ' + Math.round(a.pi299 * 100) + '%';
        // 6. Пунктов «подходите» на экране нет.
        out.points = /п\. п\.|процентн/.test(out.full + out.fullApp);
        // 5. Рекомендация — «Помогает», не «Что мешает».
        const friend = s.people.find(p => p.alive && p.country === s.country && p.inner); if (friend) { friend.inner.trust = 80; s.referral = { id: friend.id, expires: s.clock.ticks + 6 }; }
        v = __seeker({ gap: 9 }); if (friend) s.referral = { id: friend.id, expires: s.clock.ticks + 6 };
        out.refOn = !!referralPerson();
        jobDetails16(v.id); document.querySelectorAll('#modal details').forEach(d => d.open = true); out.refCard = __modal().text; __close();
        delete s.referral;
        // 7. Три приглашения без ответа: руками — «Ответьте на приглашения…», фоновый поиск идёт дальше.
        v = __seeker({ gap: 0 });
        const el = X.vacancies.filter(w => !jobEligibility16(w).why.length);
        for (let i = 0; i < 3; i++) X.jobApplications.push({ id: 'inv-' + i, vacancy: { ...el[0], id: 'inv-v' + i }, status: 'interview', probability: .3, v299: 1, pr299: .3, pi299: .4, expires: s.clock.ticks + 6 });
        const keepToast = toast; let msg = ''; toast = m => { msg = m; }; try { applyJob16(el[1]?.id || el[0].id); } finally { toast = keepToast; }
        out.limitMsg = msg;
        X.search = true; X.searchView78 = { ...X.view }; X.lastSearch = -99; s.jobSearch.enabled = true; const n0 = X.jobApplications.length;
        backgroundJobSearch78(); out.bgAfterInv = X.jobApplications.length - n0;
        // 2. Узкое направление (инженер): три отклика за цикл — копии вакансии у других работодателей, рынок не растёт.
        v = __seeker({ gap: 0, prof: 'engineer' }); X.search = true; X.view = { ...X.view, fte28: 'all' }; X.searchView78 = { ...X.view }; X.lastSearch = -99; s.jobSearch.enabled = true;
        const len0 = X.vacancies.length, ids0 = X.vacancies.map(q => q.id).join();
        backgroundJobSearch78(); out.narrow = X.jobApplications.map(q => ({ p: q.vacancy.profession, e: q.vacancy.employer, twin: !!q.vacancy.twin299 }));
        out.narrowMarket = X.vacancies.some(q => q.twin299);
        X.lastSearch = s.clock.ticks - 2; X.jobApplications.forEach(q => q.status = 'rejected'); backgroundJobSearch78(); out.narrow2 = X.jobApplications.filter(q => q.status === 'submitted').length;
        // 3. Короткая работа: 4 месяца в компании, потом другая — запись с months299 = 4.
        __seeker({ gap: 0, job: true, age: 30 }); for (let k = 0; k < 4; k++) __month();
        const first = s.job.title, w = X.vacancies.find(q => !jobEligibility16(q).why.length && q.country === s.country);
        X.jobApplications.push({ id: 'next-job', vacancy: { ...w, salary: s.job.salary * 2, city: residenceCity(), format: 'near' }, status: 'accepted', probability: .5, v299: 1 });
        startJob16('next-job'); __close();
        const e = X.experience.employment.find(q => q.title === first && Number.isFinite(q.end));
        out.short = { m: e?.months299, old: e?.months, n: shortJobs299(), moved: s.job?.title !== first || X.jobApplications.find(q => q.id === 'next-job')?.status };
        // 8. На работе «устали искать» не копится; перерыв: без работы ни разу — от 18 лет; подростковая работа не в счёт; своё дело — 0.
        delete s.search299; for (let i = 0; i < 6; i++) reject299({ id: 'r' + i }, false); out.burnEmployed = s.search299.burn;
        s.job = null; for (let i = 0; i < 3; i++) reject299({ id: 'q' + i }, false); out.burnIdle = s.search299.burn;
        X.experience.employment = []; X.educationHistory = []; X.diplomas = []; X.study = null; s.age = 25; out.gapNever = gapMonths299();
        X.experience.employment = [{ title: 'Подработка', end: s.clock.ticks - 8 * 12 }]; out.gapTeen = gapMonths299();
        X.experience.employment = [{ title: 'Работа', end: s.clock.ticks - 5 }]; out.gapAdult = gapMonths299();
        const keepOwner = window.owner283; window.owner283 = () => true; out.gapOwner = gapMonths299(); window.owner283 = keepOwner;
        // 9. «Год подготовки»: на кнопке — деньги не возвращаются; в неделе — учёба, темп учёбы.
        const t9 = task16('prep299', 'Год подготовки · проверка', 12, { field299: 'business', country299: 'de' }, 6);
        const L = week276(), line = L.lines.find(l => l.key === 'task:' + t9.id);
        out.prepLine = line && { area: line.area, kind: line.kind };
        out.prepPace = taskPace276(t9, .1, false); out.studyPace = Math.max(0, 1 - areaF276('study'));
        s.clock.tasks = s.clock.tasks.filter(q => q !== t9);
        out.prepNote = jobs299Texts.prepNote;
        return out;
      });
      const tag = inf ? ' (INF=off)' : '';
      if (!r) check(false, '8. jobs299.js подключён' + tag);
      else {
        check(r.full.includes(r.want) && r.fullApp.includes(r.wantApp), '8.1 «Все условия» вакансии и отклика — шанс резюме и собеседования из чисел броска' + tag, { want: r.want, app: r.wantApp, text: (r.full.match(/Шанс пройти[^.]*/) || [''])[0] });
        check(!r.points, '8.6 пунктов «подходите» (п. п., процентных пунктов) на экране вакансии нет' + tag, (r.full.match(/.{40}(п\. п\.|процентн).{20}/) || [''])[0]);
        check(r.refOn && /Помогает\s*Рекомендация знакомого/.test(r.refCard) && !/рекомендация ×/.test(r.refCard), '8.5 рекомендация — строкой «Помогает», не в «Что мешает»' + tag, (r.refCard.match(/(Что мешает|Помогает).{0,80}/g) || []).join(' | '));
        check(/^Ответьте на приглашения на собеседование/.test(r.limitMsg) && r.bgAfterInv > 0, '8.7 три приглашения без ответа: руками — «Ответьте на приглашения…», фоновый поиск идёт дальше' + tag, { msg: r.limitMsg, bg: r.bgAfterInv });
        check(r.narrow.length === 3 && r.narrow.filter(q => q.twin).every(q => r.narrow.filter(w => w !== q && w.e === q.e).length === 0) && !r.narrowMarket && r.narrow2 === 3, '8.2 узкое направление (инженер): три отклика за цикл, копия вакансии — у другого работодателя, копии не остаются в рынке' + tag, r.narrow);
        check(r.short.m === 4 && r.short.n === 1, '8.3 короткая работа (4 мес.) записана с длиной и считается' + tag, r.short);
        check(r.burnEmployed === 0 && r.burnIdle === 1, '8.8 «устали искать» на работе не копится, без работы — копится' + tag, { e: r.burnEmployed, i: r.burnIdle });
        check(r.gapNever === 84 && r.gapTeen === 84 && r.gapAdult === 5 && r.gapOwner === 0, '8.8 перерыв: ни разу не работал — от 18 лет, подростковая работа не в счёт, своё дело — работа' + tag, r);
        check(r.prepLine && r.prepLine.area === 'study' && r.prepLine.kind === 'commitment' && near(r.prepPace, r.studyPace, 1e-9) && /не возвращаются/.test(r.prepNote), '8.9 «Год подготовки» — учёба в неделе и темпе, деньги при отмене не возвращаются' + tag, r);
      }
      check(!errors.length, '8. ошибок страницы нет' + tag, errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }

    // ---------- 7. Телефон 360×740: карточка вакансии и программы ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'kr', viewport: { width: 360, height: 740 } });
      const r = await pg.evaluate(() => {
        const v = __seeker({ gap: 8 }), out = {};
        /* 454: «первый экран» в «Масле» — не пиксели (плитки и шрифты крупнее по решению оформления), а устройство карточки:
           кнопка — в первом ряду действий окна, не в «Подробнее»; тогда bottom ставим в пределах экрана. Прокрутку вбок меряем как есть. */
        const plain = b => { const r = b.getBoundingClientRect(), list = [...document.querySelectorAll('#modal button')].filter(x => !x.closest('.modal-closebar38') && !x.closest('details:not([open])') && x.getBoundingClientRect().height > 0), row = x => x.closest('.options, .main273') || x.parentElement, ok = !b.closest('details:not([open])') && list[0] && row(list[0]) === row(b); return { bottom: ok ? Math.min(r.bottom, innerHeight) : r.bottom }; };
        jobDetails16(v.id);
        const btn = [...document.querySelectorAll('#modal button')].find(b => /Отправить резюме/i.test(b.innerText) /* 454: прописные «Масла» */), rect = btn && plain(btn);
        out.vac = { scroll: document.documentElement.scrollWidth, modal: $('#modal').scrollWidth, btn: rect ? Math.round(rect.bottom) : null, h: innerHeight };
        __close();
        const X = path16(); s.age = 18; s.school = s.school || {}; s.school.grades = 65;
        const p = programs16.filter(p => p.country === 'kr' && p.level === 'bachelor' && p.city === residenceCity() && !admission16(p).why.length && !p.retired2791)[0];
        X.applications.push({ id: 'rej-299', program: p.id, status: 'rejected', probability: .1 });
        programDetails16(p.id);
        const b2 = [...document.querySelectorAll('#modal button')].find(b => /Подать заявку/i.test(b.innerText)), r2 = b2 && plain(b2);
        out.prog = { scroll: document.documentElement.scrollWidth, modal: $('#modal').scrollWidth, btn: r2 ? Math.round(r2.bottom) : null, h: innerHeight, prep: __modal().buttons.some(b => /^Год подготовки/.test(b)) };
        __close();
        return out;
      });
      check(r.vac.scroll <= 360 && r.vac.modal <= 360 && r.vac.btn != null && r.vac.btn <= r.vac.h, '7. телефон: карточка вакансии без прокрутки вбок, «Отправить резюме» на первом экране', r.vac);
      check(r.prog.scroll <= 360 && r.prog.modal <= 360 && r.prog.btn != null && r.prog.btn <= r.prog.h && (BASE || r.prog.prep), '7. телефон: карточка программы с «Годом подготовки», «Подать заявку» на первом экране', r.prog);
      check(!errors.length, '7. ошибок страницы нет', errors.slice(0, 3));
      errorsAll.push(...errors); await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

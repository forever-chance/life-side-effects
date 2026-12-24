// Проверки сборки 310 «Эмиграция: путь вместо тупика» (emigr310-data.js, emigr310.js).
// node tools/verify310_emigr.js; BASE=1 — без файлов 310 (проверки нового поведения должны упасть);
// INF=off — игра без индекса 294.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="emigr310(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };

async function page(browser, { country = 'ru', seed = 310, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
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
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([seed, country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', '');
    Math.random = seeded269(seed);
    start();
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
      s.health = 90; s.clock.fatigue = 10;
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    // Переезд за границу по семейному основанию (родитель уже там): разрешение на 36 мес., жильё, история проживания.
    window.__abroad = (cc) => {
      const p = s.people.find(p => p.alive && ['Мать', 'Отец'].includes(p.role));
      p.country = cc; p.city = cities[cc][0]; p.inner.trust = 70;
      const x = path16();
      x.permits.push({ country: cc, basis: 'family', source: p.id, work: true, study: true, workHours: 40, expires: s.clock.ticks + 36 });
      const from = s.country; s.cash *= fxRate86(from, cc); s.country = cc; ensureHome();
      Object.assign(s.housing, { country: cc, city: cities[cc][0], area: 'suburb', mode: 'rent', active: true, occupant: null, deposit: 0 });
      x.residence = x.location = cc; x.residenceHistory.push({ country: cc, city: cities[cc][0], from: s.clock.ticks, basis: 'family' });
      return p;
    };
    window.__dip = (field, level, cc) => { const x = path16(); const d = { id: 'dip-' + field + '-' + level + '-' + cc, field, level, title: 'Проверка · ' + field, university: 'Проверка', country: cc, year: s.year - 1, grade: 80, quality: 80, employment: 80 }; x.diplomas.push(d); return d.id; };
    window.__vacs = (field, cc = s.country) => { const x = path16(); Object.assign(x.view, { country: cc, field, format: 'near', page: 0, fte28: 'all', contract45: 'all', experience45: 'all', documents45: 'all' }); x.marketKey = null; makeVacancies16(); return x.vacancies; };
    window.__fake = (pid, cc = s.country, extra = {}) => ({ id: 'vac-test-' + pid + '-' + cc, profession: pid, title: profession16(pid).title, country: cc, city: residenceCity(), area: s.housing?.area || 'center', format: 'near', language: country16[cc][0], salary: 30000, hours28: 40, fraction28: 1, employer: 'Проверка', allowedCountries: [cc], experience45: 0, ...extra });
    window.__skills = () => { const x = path16(); for (const f of Object.keys(fields16)) x.experience.skills[f] = Math.max(x.experience.skills[f] || 0, 90); };
    window.__nan = () => { const bad = []; for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health })) if (typeof v === 'number' && !Number.isFinite(v)) bad.push(k); return bad; };
  }, [seed, country, age, gender]);
  return { pg, ctx, errors };
}
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));

(async () => {
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение и данные ----------
    {
      const order = [...INDEX0.matchAll(/<script src="([^"?]+)/g)].map(m => m[1]);
      const d = order.indexOf('emigr310-data.js'), j = order.indexOf('emigr310.js'), f9 = order.indexOf('finale309.js'), fk = order.indexOf('forks306.js'), st = order.indexOf('storage304.js'), b = order.indexOf('bootstrap61.js');
      check(d > f9 && j === d + 1 && j < fk && fk < st && st < b, '0. порядок: finale309 → emigr310-data → emigr310 → forks306 → storage304 → bootstrap61', order.slice(f9 - 1, b + 1));
      const assets = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8');
      check(!/\n/.test(assets.trim()) && JSON.parse(assets).includes('emigr310.js') && JSON.parse(assets).includes('emigr310-data.js'), '0. offline-assets.json — одной строкой, оба файла');
      check(/life-offline-31\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. кэш life-offline-310');
      const dd = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(/emigr310:'ordinary'/.test(dd) && /'Диплом признан','Диплом признан частично'/.test(dd), '0. классы пункта и записей — строками в director277-data.js');
      const src = fs.readFileSync(path.join(ROOT, 'emigr310.js'), 'utf8');
      check(!/Math\.random/.test(src.replace(/\/\/[^\n]*/g, '')) && !/\(\?<[!=]/.test(src), '0. emigr310.js — без Math.random и lookbehind');
    }
    // ---------- 1. Данные стран, отметки вакансий ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof emigr310Country === 'undefined') return { none: true };
        const cc = (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */;
        out.missing = cc.filter(k => { const d = emigr310Country[k]; return !d || !d.low || !d.recog || !d.reg || !/^[ВСН]$/.test(d.low[2]) || !/^[ВСН]$/.test(d.recog.c) || !/^[ВСН]$/.test(d.reg.c) || (country16[k][0] !== 'en' && !(d.en && /^[ВСН]$/.test(d.en[1]))); });
        __grow(30); __abroad('nl');
        let calls = 0; const mr = Math.random; Math.random = () => { calls++; return mr(); };
        const svc = __vacs('service'), it = __vacs('computing');
        Math.random = mr;
        out.calls = calls;
        out.low = svc.filter(v => v.lang310).map(v => [v.profession, v.lang310]);
        out.lowProfs = [...new Set(svc.filter(v => v.lang310).map(v => v.profession))].every(p => emigr310Cfg.lowProfs.includes(p));
        out.en = it.filter(v => v.en310).map(v => [v.profession, v.language]);
        const x = path16(); x.languages.nl = 0; x.languages.en = 0;
        const v = svc.find(v => v.lang310 === 1);
        out.why0 = v ? jobEligibility16(v).why : null;
        x.languages.nl = 1.2; __skills();
        out.why1 = v ? jobEligibility16(v).why : null;
        const plain = svc.find(v => v.profession === v.profession && !v.lang310 && emigr310Cfg.lowProfs.includes(v.profession));
        out.whyPlain = plain ? jobEligibility16(plain).why : null;
        const e = it.find(v => v.en310); x.languages.en = 3.5; out.whyEn = e ? jobEligibility16(e).why : null;
        // Носитель языка страны: место «на английском» ему ничего не закрывает (язык страны или английский).
        x.languages.en = 0; x.languages.nl = 6; out.whyEnNative = e ? jobEligibility16(e).why : null; x.languages.nl = 1.2;
        // Отметка — по зерну id: повторная сборка того же рынка даёт те же места.
        x.marketKey = null; makeVacancies16(); out.same = JSON.stringify(x.vacancies.filter(v => v.en310).map(v => v.id)) === JSON.stringify(it.filter(v => v.en310).map(v => v.id));
        return out;
      });
      if (r.error || r.none) check(false, '1. сценарий', r);
      else {
        check(!r.missing.length, '1. все 25 стран: low, recog, reg с уверенностью, en — у стран не на английском', r.missing);
        check(r.low.length > 0 && r.lowProfs, '1. nl: часть мест склада, уборки, доставки — почти без языка (A1)', r.low);
        check(r.en.length > 0 && r.en.every(([, l]) => l === 'nl'), '1. nl: часть вакансий ИТ — «нидерландский или английский» (язык вакансии прежний)', r.en);
        check(Array.isArray(r.whyEnNative) && !r.whyEnNative.some(w => /^(Нидерландский|Английский)/.test(w)), '1. носителю языка страны место «на английском» ничего не закрывает', r.whyEnNative);
        check(Array.isArray(r.why0) && r.why0.includes('Нидерландский A1') && !r.why0.includes('Нидерландский B1'), '1. место без языка при A0 — «Нидерландский A1», а не B1', r.why0);
        check(Array.isArray(r.why1) && !r.why1.some(w => /^Нидерландский/.test(w)), '1. при A1 язык не мешает', r.why1);
        check(Array.isArray(r.whyPlain) && r.whyPlain.includes('Нидерландский B1'), '1. остальные места той же профессии — по-прежнему B1', r.whyPlain);
        check(Array.isArray(r.whyEn) && !r.whyEn.some(w => /^(Нидерландский|Английский)/.test(w)), '1. вакансия на английском открыта с английским B1+ без нидерландского', r.whyEn);
        check(r.calls === 0 && r.same, '1. отметки по зерну id — случайные числа игры не тратятся, рынок тот же', r);
        check(!errors.length, '1. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    // ---------- 2–4. Признание диплома и допуск по стране ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        const out = {}; __grow(30); __abroad('de'); __skills();
        const x = path16(); x.languages.de = 5.5;
        const id = __dip('education', 'bachelor', 'ru');
        out.life = s.emigr310 && s.emigr310.life;
        const kg = __fake('kindergarten', 'de'), mu = __fake('museumeducator', 'de');
        out.whyKg = jobEligibility16(kg).why; out.whyMu = jobEligibility16(mu).why;
        // Старая жизнь (до 310) — без новых требований.
        s.emigr310.life = false; out.whyOld = jobEligibility16(mu).why; s.emigr310.life = true;
        // Диплом этой страны — без признания.
        const id2 = __dip('education', 'bachelor', 'de'); out.whyHome = jobEligibility16(mu).why; x.diplomas = x.diplomas.filter(d => d.id !== id2);
        // Подача: числа на карточке = списание и бросок.
        const q = recogQuote310(id, 'de');
        out.q = { fee: q.fee, months: q.months, chance: q.chance, roll: q.roll };
        const cash0 = s.cash; out.started = startRecog310(id, 'de'); out.spent = cash0 - s.cash;
        const t = s.clock.tasks.find(t => t.kind === 'recog310'); out.task = t && { duration: t.duration, roll: t.roll310, chance: t.chance310 };
        out.again = recogQuote310(id, 'de').ready;
        let k = 0; while (s.clock.tasks.some(t => t.kind === 'recog310' && !['completed', 'cancelled'].includes(t.state)) && k++ < 12) __month();
        out.months = k; out.rec = x.recog310 && x.recog310[id + ':de'];
        out.log = s.log.filter(e => /^Диплом признан/.test(e.title)).map(e => e.title + ': ' + e.text);
        out.whyMu2 = jobEligibility16(mu).why; out.whyKg2 = jobEligibility16(kg).why;
        // Допуск по стране (воспитатель): после признания.
        const rq = regQuote310('kindergarten', 'de'); out.rq = { ready: rq.ready, why: rq.why, fee: rq.fee, chance: rq.chance, roll: rq.roll };
        const c1 = s.cash; out.regT0 = s.clock.ticks; out.regStarted = startReg310('kindergarten', 'de'); out.regSpent = c1 - s.cash;
        out.retryAtStart = x.retry['reg310-reg:kindergarten:de'] || 0;
        k = 0; while (s.clock.tasks.some(t => t.kind === 'reg310' && !['completed', 'cancelled'].includes(t.state)) && k++ < 14) __month();
        out.regDone = !!(x.recog310 || {})['reg:kindergarten:de']; out.regRetry = x.retry['reg310-reg:kindergarten:de'] || 0; out.regEnd = s.clock.ticks;
        out.regLog = s.log.filter(e => /^Допуск (к профессии получен|не получен)/.test(e.title)).map(e => e.title);
        out.whyKg3 = jobEligibility16(kg).why;
        // Работает по профессии здесь — требование не касается.
        s.job = { title: 'Воспитатель', professionId: 'teacher', workplace: { country: 'de' } };
        out.exempt = !jobEligibility16(__fake('teacher', 'de')).why.some(w => /признать|допуск по стране/.test(w));
        // Частичное признание: своя причина и «Где учиться».
        const kk = id + ':de', keep = x.recog310[kk]; x.recog310[kk] = { lv: 'vocational', full: false, tick: s.clock.ticks }; s.job = null;
        out.part = jobEligibility16(mu).why.filter(w => /^Диплом признан как/.test(w));
        const need = jobNeed273(out.part[0] || '', mu, profession16('museumeducator')); out.partFix = need && need.fix && need.fix.label;
        out.partState = emigrState310() && emigrState310().partial.map(q => q.d.id);
        x.recog310[kk] = keep;
        s.job = null;
        out.nan = __nan();
        return out;
      });
      if (r.error) check(false, '2. сценарий', r);
      else {
        check(r.life === true, '2. новая жизнь — отметка s.emigr310.life');
        check(r.whyMu.includes('Диплом другой страны нужно признать в Германии') && r.whyKg.includes('Диплом другой страны нужно признать в Германии'), '2. диплом другой страны: профессия с обязательным дипломом закрыта до признания', [r.whyMu, r.whyKg]);
        check(!r.whyOld.some(w => /признать/.test(w)), '2. жизнь до 310 — без признания', r.whyOld);
        check(!r.whyHome.some(w => /признать/.test(w)), '2. диплом этой страны — признавать не нужно', r.whyHome);
        check(r.started === true && Math.abs(r.spent - r.q.fee) < 1e-6 && r.task && r.task.duration === r.q.months && r.task.roll === r.q.roll && r.task.chance === r.q.chance, '3. признание: цена, срок и шанс карточки = списание и бросок', r);
        check(r.again === false, '3. повторно не подать, пока рассматривают');
        const full = r.q.roll < r.q.chance;
        check(r.rec && r.rec.full === full && r.rec.lv === (full ? 'bachelor' : 'vocational') && r.months <= r.q.months + 1, '3. итог по броску карточки: полностью или на ступень ниже', r);
        check(r.log.length === 1, '3. одна запись об итоге', r.log);
        if (full) {
          check(!r.whyMu2.some(w => /признать/.test(w)), '3. после признания — профессия открыта как с местным дипломом', r.whyMu2);
          check(r.whyKg2.includes('Нужен допуск по стране: диплом другой страны'), '4. воспитатель с дипломом другой страны — ещё допуск по стране', r.whyKg2);
          check(r.rq.ready && r.regStarted === true && Math.abs(r.regSpent - r.rq.fee) < 1e-6, '4. допуск: цена карточки = списание', r);
          check(r.regDone === (r.rq.roll < r.rq.chance) && r.regLog.length === 1, '4. итог допуска — по броску карточки, одна запись', r);
          if (r.regDone) check(!r.whyKg3.some(w => /допуск по стране|признать/.test(w)), '4. с допуском — воспитатель открыт', r.whyKg3);
        }
        check(r.exempt, '2. кто уже работает по профессии в стране — без новых требований');
        check(r.part.length === 1 && /«профессиональное образование» — нужна местная учёба \(ступень: бакалавриат\)/i.test(r.part[0]) && r.partFix === 'Где учиться' && r.partState.length === 1, '4. частичное признание — своя причина, «Где учиться», в «Что мешает»', r);
        if (r.regDone === false) check(r.retryAtStart === 0 && r.regRetry === r.regEnd + 6, '4. не сдали — новая попытка через полгода от итога', r);
        check(!r.nan.length && !errors.length, '2–4. без NaN и ошибок', [r.nan, errors.slice(0, 3)]);
      }
      await ctx.close();
    }
    // ---------- 2б. Признание — только диплома, который открывает профессию по пути 295 ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 77 });
      const r = await ev(pg, () => {
        const out = {}; __grow(30); __abroad('us'); __skills(); const x = path16(); x.languages.en = 5;
        const v = __fake('mechanic16', 'us'), cw = __fake('careworker', 'us'), mu = __fake('museumeducator', 'us');
        out.noDip = jobEligibility16(v).why;
        __dip('business', 'bachelor', 'ru');
        out.mech = jobEligibility16(v).why; out.care = jobEligibility16(cw).why;
        out.recogAll = emigrState310().recog.map(d => d.id);
        x.diplomas = [];
        __dip('education', 'bachelor', 'ru'); out.mu = jobEligibility16(mu).why;
        __dip('business', 'bachelor', 'us'); out.muUs = jobEligibility16(mu).why;
        out.recogMu = emigrState310().recog.map(d => d.id);
        out.btn = emigrSteps310().filter(q => q.key === 'recog').map(q => q.dip);
        // Дома с дипломом другой страны: признание нужно (нострификация), практики нет.
        s.country = s.birthCountry; x.diplomas = []; __dip('education', 'bachelor', 'us');
        out.homeMu = jobEligibility16(__fake('museumeducator', s.country)).why;
        const l0 = x.languages.ru; s.job = { title: 'Проверка', professionId: 'courier', format: 'near', language: 'ru', workplace: { country: s.country } }; practiceMonth310(); out.homePractice = x.languages.ru - l0; s.job = null;
        return out;
      });
      if (r.error) check(false, '2б. сценарий', r);
      else {
        const rec = w => w.some(x => /признать/.test(x));
        check(!rec(r.mech) && !rec(r.care), '2б. путь «с улицы» (механик) и по курсу (сиделка) — признание не нужно', r);
        check(rec(r.mu) && rec(r.muUs) && r.recogMu.length === 1 && JSON.stringify(r.btn) === JSON.stringify(r.recogMu), '2б. местный диплом другого направления не снимает признание нужного; кнопка — только нужный диплом', r);
        check(rec(r.homeMu) && r.homePractice === 0, '2б. дома с дипломом другой страны — признание есть, языковой практики нет', r);
        check(!errors.length, '2б. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    // ---------- 5. Что мешает: состояние, шаги, пункт, окно; отрисовка не пишет ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        const out = {}; __grow(32); __abroad('de');
        const x = path16(); x.languages.de = 0.4; x.search = false;
        __dip('business', 'bachelor', 'ru');
        __month(); __month(); __month();
        x.search = false; const snap = JSON.stringify(s);
        out.state = emigrState310() && { lv: emigrState310().lv, right: emigrState310().right, recog: emigrState310().recog.length };
        out.steps = emigrSteps310().map(q => q.key);
        out.items = decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310').map(i => i.title + ' · ' + i.note);
        out.catalog = actionCatalog24().some(a => a.id === 'emigr310' && !a.reason);
        render();
        out.pure = JSON.stringify(s) === snap;
        emigrMenu310();
        out.modal = ($('#modal').innerText || '').replace(/\s+/g, ' ');
        out.btns = [...$('#modal').querySelectorAll('button')].map(b => b.textContent.replace(/\s+/g, ' ').trim());
        closeModal();
        // Курс языка из окна: шаг = languageTask16 (цена и срок — languageLesson16).
        out.steps2 = emigrSteps310().map(q => q.key);
        const L = languageLesson16('course'), c0 = s.cash; (emigrSteps310().find(q => q.key === 'lang') || { act: () => 0 }).act();
        out.lang = { spent: c0 - s.cash, cost: L.cost, task: !!s.clock.tasks.find(t => t.kind === 'pathLanguage' && t.language === 'de') };
        // Фоновый поиск — шаг.
        (emigrSteps310().find(q => q.key === 'search') || { act: () => 0 }).act(); out.search = x.search;
        // Срок разрешения: за полгода — пункт «заканчивается» и шаг «Семейное разрешение».
        const p = x.permits.find(p => p.basis === 'family'); p.expires = s.clock.ticks + 2;
        out.permitItem = decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310').map(i => i.ref.id);
        out.familyStep = emigrSteps310().find(q => q.key === 'family') || null;
        out.familyStep = out.familyStep && { label: out.familyStep.label, disabled: out.familyStep.disabled };
        // Не «без дела» (принятая учёба) — пункта нет.
        x.applications.push({ id: 'app-310', status: 'accepted', program: 'x' }); out.busy = decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310' && i.ref.id === 'work').length; x.applications.pop();
        // Дома — пункта нет.
        s.country = s.birthCountry; out.home = decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310').length;
        return out;
      });
      if (r.error) check(false, '5. сценарий', r);
      else {
        check(r.state && r.state.right && r.state.lv === 0 && r.state.recog === 1, '5. состояние: право есть, язык A0, диплом не признан', r.state);
        check(['recog', 'lang', 'low', 'search'].every(k => r.steps.includes(k)), '5. шаги: признание, курс языка, места без языка, поиск', r.steps);
        check(r.items.length === 1 && /Работа здесь: что мешает · Мешает: язык, диплом, поиск выключен/.test(r.items[0]), '5. пункт «Ожидают ответа» с тем, что мешает', r.items);
        check(r.catalog, '5. «Найти действие» → «Работа за границей: что мешает»');
        check(r.pure, '5. отрисовка и пункты ничего не пишут в s');
        check(/Немецкий B1 — сейчас A0/.test(r.modal) && /до B1 — \d курс/.test(r.modal) && /Диплом другой страны не признан в Германии/.test(r.modal) && /Постоянное проживание/i.test(r.modal) /* 454: заголовок раздела в «Масле» — прописными (text-transform), innerText отдаёт их так */, '5. окно: язык со сроком в курсах, признание, ПМЖ', r.modal.slice(0, 900));
        const lbl = r.btns.map(b => b.replace(/\s*[·\d].*$/, '').trim()).filter(Boolean);
        check(new Set(lbl).size === lbl.length, '5. кнопки окна — без повторов', r.btns);
        check(Math.abs(r.lang.spent - r.lang.cost) < 1e-6 && r.lang.task, '5. курс языка: цена шага = списание', [r.lang, r.steps2]);
        check(r.search === true, '5. «Включить фоновый поиск» включает поиск');
        check(r.permitItem.includes('permit') && r.familyStep && /^Семейное разрешение · /.test(r.familyStep.label), '5. разрешение кончается — пункт и шаг продления', r);
        check(r.home === 0, '5. в своей стране пункта нет');
        check(r.busy === 0, '5. принятая учёба — пункта «что мешает» нет');
        check(!errors.length, '5. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    // ---------- 5б. Продление семейного разрешения: деньги и основание ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3105 });
      const r = await ev(pg, () => {
        const out = {}; __grow(33); const p = __abroad('nl'); const x = path16();
        const permit = x.permits.find(q => q.basis === 'family'); permit.expires = s.clock.ticks + 4;
        const fee = c().cost * .004;
        // А. Своих денег нет, у родителя есть — шаг доступен, оформление оплачивает родитель.
        s.cash = 0; p.privateCash = c().cost * 2;
        const st = emigrSteps310().find(q => q.key === 'family');
        out.a = { has: !!st, disabled: st && st.disabled, hint: st && st.hint, pays: parentAvailable17(p) >= fee };
        const pc0 = p.privateCash, n0 = x.permitApplications.length;
        out.a.acted = st ? st.act() : null; out.a.app = x.permitApplications.length - n0; out.a.parentPaid = pc0 - p.privateCash;
        x.permitApplications = x.permitApplications.filter(q => q.status !== 'submitted'); s.clock.tasks = s.clock.tasks.filter(q => q.kind !== 'pathPermit');
        // Б. Денег нет ни у кого — серая строка с причиной, пункт «Ожидают ответа» говорит о деньгах заранее.
        p.privateCash = 0; const avail = parentAvailable17(p);
        const st2 = emigrSteps310().find(q => q.key === 'family');
        out.b = { avail, fee, disabled: st2 && st2.disabled, why: st2 && st2.why, item: decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310' && i.ref.id === 'permit').map(i => i.title + ' · ' + i.note) };
        // В. Основания нет (доверие родителя ниже 50) — за полгода: «Основание жить в стране кончится … — продлить не по чему».
        p.inner.trust = 30;
        out.c = { item: decisionItems24().filter(i => i.ref && i.ref.kind === 'emigr310' && i.ref.id === 'permit').map(i => i.title + ' · ' + i.note) };
        emigrMenu310(); out.c.modal = ($('#modal').innerText || '').replace(/\s+/g, ' '); closeModal();
        return out;
      });
      if (r.error) check(false, '5б. сценарий', r);
      else {
        check(r.a.has && r.a.pays && !r.a.disabled && /оплатит/.test(r.a.hint) && r.a.acted === true && r.a.app === 1 && r.a.parentPaid > 0, '5б. своих денег нет, у родителя есть — продление доступно, оформление платит родитель', r.a);
        const nobody = r.b.avail < r.b.fee;
        if (nobody) check(r.b.disabled && /^Не хватает .* — помочь может семья$/.test(r.b.why) && r.b.item.length === 1 && /не хватает/.test(r.b.item[0]), '5б. денег нет ни у кого — серая строка с причиной и пункт заранее', r.b);
        else check(!r.b.disabled, '5б. у родителя есть доход — шаг доступен', r.b);
        check(r.c.item.length === 1 && /^Основание жить в стране кончится · до конца .* · продлить не по чему/.test(r.c.item[0]) && /Основание жить в стране кончится до конца .* — продлить не по чему/.test(r.c.modal), '5б. основания нет — сказано за полгода: «продлить не по чему»', r.c);
        check(!errors.length, '5б. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
    // ---------- 6. Практика языка, дети ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        const out = {}; __grow(34); __abroad('nl');
        const x = path16(); x.languages.nl = 1; x.permits.find(p => p.basis === 'family').expires = null;
        s.job = { title: 'Курьер', employer: 'Проверка', professionId: 'courier', salary: 20000, tenure: 0, format: 'near', language: 'nl', allowedCountries: ['nl'], workplace: { country: 'nl', city: residenceCity(), area: 'suburb' } };
        const cash = []; let l0 = x.languages.nl;
        for (let i = 0; i < 12; i++) { __month(); }
        out.work = x.languages.nl - l0;
        // Без работы — только прежняя среда (immersion53).
        s.job = null; l0 = x.languages.nl; for (let i = 0; i < 12; i++) __month(); out.idle = x.languages.nl - l0;
        // Ребёнок, приехавший с вами: язык растёт быстрее, запись «… переводит» — один раз.
        const kid = person('Ребенок', 9); kid.country = 'nl'; s.people.push(kid);
        x.residenceHistory.at(-1).from = s.clock.ticks;
        x.languages.nl = 0.5;
        out.trace = [];
        for (let i = 0; i < 30; i++) { __month(); const k = s.people.find(p => p.id === kid.id); if (i % 5 === 0) out.trace.push(k ? [k.age, k.country, k.alive, k.role, JSON.stringify(k.lang310), s.country, arrived310(), s.clock.ticks] : null); }
        const k2 = s.people.find(p => p.id === kid.id); out.kid = k2 && k2.lang310 && k2.lang310.nl;
        out.kidLog = s.log.filter(e => / переводит$/.test(e.title)).map(e => e.title + ': ' + e.text);
        out.nan = __nan();
        return out;
      });
      if (r.error) check(false, '6. сценарий', r);
      else {
        check(r.work > r.idle + 0.3, '6. работа на языке страны — язык растёт быстрее, чем без неё', r);
        check(r.kid >= 3, '6. ребёнок за границей за 2,5 года — B1 и выше', [r.kid, r.trace]);
        check(r.kidLog.length === 1 && /^\S+ переводит: /.test(r.kidLog[0]) && /переводит (она|он)\.$/.test(r.kidLog[0]), '6. запись «… переводит» — одна, личное имя', r.kidLog);
        check(!r.nan.length && !errors.length, '6. без NaN и ошибок', [r.nan, errors.slice(0, 3)]);
      }
      await ctx.close();
    }
    // ---------- 7. Право работать: отклик до разрешения у живущих без права работать ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru' });
      const r = await ev(pg, () => {
        const out = {}; __grow(30);
        const x = path16(); __abroad('de');
        x.permits = x.permits.filter(p => p.basis !== 'family');
        x.permits.push({ country: 'de', basis: 'Зависимый член семьи', work: false, study: true, expires: s.clock.ticks + 24 });
        x.languages.de = 4; __skills();
        const v = __fake('retail', 'de');
        out.why = jobEligibility16(v).why;
        out.route = documentRoute45(v);
        out.right = permission16('de', 'work');
        return out;
      });
      if (r.error) check(false, '7. сценарий', r);
      else {
        check(!r.why.some(w => /^Для этой вакансии разрешено 0/.test(w)), '7. живёте здесь без права работать — откликаться можно', r.why);
        check(r.route === 'after-offer' && r.right === false, '7. разрешение — после оффера (работать до него нельзя)', r);
        check(!errors.length, '7. без ошибок', errors.slice(0, 3));
      }
      await ctx.close();
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();

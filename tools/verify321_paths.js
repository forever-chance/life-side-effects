// Проверки сборки 321 «Профессии, шаг 3: как стать … в этой стране» (prof321-data.js, prof321.js).
// node tools/verify321_paths.js — с индексом; INF=off — без индекса 294; BASE=1 — без файлов 321 (новое должно упасть).
// 0. Подключение: порядок, ?v, офлайн, кэш, text_audit, записи; таблица службы — все 25 стран.
// 1. Окно «Как стать · Врач» (Германия): шаги, числа — из функций, которые спишут (licQuote295, rd305); главная кнопка —
//    следующий шаг; входы — каталог, «Где учиться», вакансия; окно ничего не пишет и не тратит случайных чисел.
// 2. Ординатура за границей: как было (305) — пять лет врачом в России засчитывались в Германии целиком; теперь — нет;
//    из Нидерландов (ЕС) — засчитываются; месяцы по странам копит месяц.
// 3. ЮАР: ординатура 2 года на месте стажёра → обязательная служба год на том же месте → врач; записи; прогноз = факт
//    на обоих переходах; без службы берут только на место службы.
// 4. Таиланд: служба только с тайским дипломом; выкуп — цена на кнопке = списание; Мексика — служба вместо ординатуры.
// 5. Жизнь до 321: ЮАР — прежние 3 года ординатуры одним сроком, без службы.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ORD = require('./order_check.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="prof321(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1500) : '')); };
const note = t => console.log('     ' + t);
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 1200) }));

async function page(browser, { country = 'de', seed = 321, age = '18', gender = 'f', inf = process.env.INF || '' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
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
  await det.install(ctx, { seed });
  const pg = await ctx.newPage(); const errors = [];
  pg.on('pageerror', e => errors.push(String(e.message)));
  await pg.goto('http://game.local/index.html');
  await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
  await pg.evaluate(([country, age, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    set('country', country); set('startAge', age); set('gender', gender); set('background', 'mid');
  }, [country, age, gender]);
  await det.beforeBirth(pg, { seed });
  await pg.evaluate(() => [...document.querySelectorAll('button')].find(b => /Родиться/.test(b.textContent)).click());
  await pg.waitForFunction("typeof s!=='undefined'&&s&&s.clock");
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false; s.clock.resumeAfterChoice = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : v);
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = function () { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) s.director277.y = null; };
    window.__month = () => {
      __close(); s.clock.running = false; s.illness = null; if (s.health284) s.health284.sick = null; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
      if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
      s.health = 90; s.clock.fatigue = 10; s.illness = null; if (s.health284) s.health284.sick = null;
    };
    window.__grow = (to = 30) => { const d = to - s.age; s.age = to; s.birthYear = s.year - to; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d; ensureRelations(); };
    window.__dip = (o) => { const x = path16(); x.diplomas = [{ id: 'd-' + (o.spec295 || o.field) + '-' + (o.country || s.country), title: 'Проверка', university: 'Проверка', year: s.year - 1, grade: 80, quality: 80, employment: 80, country: s.country, ...o }]; return x.diplomas[0]; };
    window.__vac = (pid, cc = s.country) => {
      const p = profession16(pid), x = path16();
      Object.assign(x.view, { country: cc, field: p.field, format: 'near', page: 0, fte28: 'all', contract45: 'all', experience45: 'all', documents45: 'all' }); x.marketKey = null;
      makeVacancies16();
      return x.vacancies.find(v => v.profession === pid && (v.fraction28 ?? 1) === 1) || null;
    };
    window.__langs = () => { const x = path16(); for (const l of Object.keys(lang16)) x.languages[l] = Math.max(x.languages[l] || 0, 6); for (const f of Object.keys(fields16)) x.experience.skills[f] = Math.max(x.experience.skills[f] || 0, 70); s.skill = Math.max(s.skill, 70); };
    window.__hire = v => {
      const x = path16(); s.job = null; s.workHours = null;
      const a = { id: id16('jobapp'), vacancy: { ...v }, status: 'accepted', probability: 1, roll: 0, interviewRoll: 0, expires: s.clock.ticks + 3 };
      x.jobApplications.push(a);
      const t = toast; toast = () => {}; const kG = typeof gate276 === 'function' ? gate276 : null; if (kG) gate276 = () => true;
      try { startJob16(a.id); } finally { toast = t; if (kG) gate276 = kG; }
      __close(); return s.job;
    };
    window.__logs = n => s.log.slice(0, n).map(e => e.title + ' · ' + e.text);
    window.__nan = () => { const bad = []; for (const [k, v] of Object.entries({ cash: s.cash, mood: s.mood, health: s.health, salary: s.job?.salary })) if (v != null && typeof v === 'number' && !Number.isFinite(v)) bad.push(k); return bad; };
    window.__rows = () => [...document.querySelectorAll('#modal .top273 .row273')].map(r => ({ l: r.querySelector('dt')?.textContent, v: r.querySelector('dd')?.childNodes[0]?.textContent, n: r.querySelector('dd small')?.textContent || '' }));
    window.__main = () => [...document.querySelectorAll('#modal .main273 button')].map(b => b.childNodes[0]?.textContent?.trim());
  });
  return { pg, ctx, errors };
}

(async () => {
  console.log((BASE ? 'BASE: без prof321*.js' : 'код: prof321*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const browser = await chromium.launch();
  try {
    // ---------- 0. Подключение ----------
    {
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof321-data.js'), g = order.indexOf('prof321.js'), f = order.indexOf('forks306.js');
      check(BASE || d > order.indexOf('student320.js') && d > order.indexOf('fixes27586.js') && d > order.indexOf('prof305.js') && d > order.indexOf('emigr310.js') && g === d + 1 && f > g && ORD.tail(order, g, f),
        '0. prof321-data.js и prof321.js — после student320*.js и fixes27586*.js, сразу друг за другом, перед forks306.js', order.slice(Math.max(0, d - 2), f + 1));
      check(BASE || /prof321-data\.js\?v=(321|275\.(89|9\d)|3[2-9]\d|275\d{2})/ /* 275.89: ?v поднимают и точечные сборки */.test(INDEX0) && /prof321\.js\?v=(321|275\.(89|9\d)|3[2-9]\d|4\d\d)/ /* 275.89: ?v поднимают и точечные сборки */.test(INDEX0) && /director277-data\.js\?v=317\.(5[5-9]|[6-9]\d|1\d\d|[2-9]\d\d)/.test(INDEX0), '0. ?v=321, director277-data ?v=317.55+');
      const raw = fs.readFileSync(path.join(ROOT, 'offline-assets.json'), 'utf8'), off = JSON.parse(raw);
      check(BASE || ['prof321-data.js', 'prof321.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: файлы 321, одна строка, по алфавиту');
      check(BASE || /life-offline-317\.(5[5-9]|[6-9]\d|1\d\d|[2-9]\d\d)|life-offline-3[2-9]\d/.test(fs.readFileSync(path.join(ROOT, 'offline-worker.js'), 'utf8')), '0. имя кэша поднято (317.55 или новее)');
      check(BASE || /'prof321-data\.js'/.test(fs.readFileSync(path.join(ROOT, 'tools/text_audit.py'), 'utf8')), '0. тексты 321 — в LIVE_DATA text_audit');
      const md = fs.readFileSync(path.join(ROOT, 'CLAUDE.md'), 'utf8');
      check(BASE || /prof321/.test(md) && fs.existsSync(path.join(ROOT, 'CHANGES-321.txt')), '0. CLAUDE.md: абзац о 321; CHANGES-321.txt');
      const strip = x => fs.existsSync(path.join(ROOT, x)) ? fs.readFileSync(path.join(ROOT, x), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '') : '';
      check(BASE || !/Math\.random/.test(strip('prof321.js')) && !/\(\?<[!=]/.test(strip('prof321.js')) && strip('prof321.js').length > 0, '0. prof321.js: без Math.random и lookbehind');
      const dir = fs.readFileSync(path.join(ROOT, 'director277-data.js'), 'utf8');
      check(BASE || /'Обязательная служба','Обязательная служба окончена','Обязательство выкуплено'/.test(dir), '0. записи службы — строкой в director277-data.js');
      if (!BASE) {
        const vm = require('vm'), c = vm.createContext({});
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'prof321-data.js'), 'utf8') + ';this.S=service321;this.N=service321None;this.A=residAbroad321;', c);
        const CC = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
        const okRow = r => Array.isArray(r) && r[0] > 0 && r[1] > 0 && r[1] <= 1 && ['all', 'local', 'foreign'].includes(r[2]) && /^[ВСН]$/.test(r[3]) && r[4];
        check(CC.every(cc => !!c.S[cc] !== !!c.N[cc]) && Object.keys(c.S).length + Object.keys(c.N).length >= require("./lib/countries").ALL.length /* 358: и заводимые (kz); 365: все готовые страны есть, новые (заводимые) — по мере данных */, '0. служба: все 25 стран — строкой со службой или «нет» с уверенностью');
        check(Object.values(c.S).every(t => Object.values(t.profs).every(okRow)) && Object.values(c.N).every(r => /^[ВСН]$/.test(r[0])), '0. строки службы полные (срок, доля, кому, уверенность, что это)');
        note('служба: ' + Object.entries(c.S).map(([cc, t]) => cc + ' ' + Object.entries(t.profs).map(([p, r]) => p + ' ' + r[0] + ' мес. ' + r[3]).join(', ')).join('; '));
      }
    }

    // ---------- 1. Окно «Как стать · Врач», Германия ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3211 });
      const r = await ev(pg, () => {
        const out = {};
        if (typeof pathMenu321 !== 'function') return { none: true };
        const s0 = SNAP(), stop = __rand();
        pathMenu321('doctor', 'de');
        out.n = stop(); out.same = SNAP() === s0;
        out.h2 = $('#modal h2')?.textContent; out.title = $('#modal .title273')?.textContent;
        out.rows = __rows(); out.main = __main(); out.status = $('#modal .status273')?.textContent;
        out.set = [...document.querySelectorAll('#modal .setopts273 button')].map(b => b.childNodes[0]?.textContent?.trim());
        const lq = licQuote295('doctor', 'de'); out.lic = lq && { how: lq.how, fee: money(lq.fee), m: lq.months };
        out.rd = rd305('doctor', 'de');
        // главная — «Где учиться · Врач» открывает прежнее окно
        const b = [...document.querySelectorAll('#modal .main273 button')][0]; if (b) b.click();
        out.after = $('#modal h2')?.textContent; out.first = $('#modal .options button')?.childNodes[0]?.textContent;
        __close();
        // входы: каталог, вакансия
        professionCatalog180(); out.cat = [...document.querySelectorAll('#modal button.path321')].length; out.profs = document.querySelectorAll('#profession-results180 p strong').length; __close();
        const x = path16(); Object.assign(x.view, { country: 'de', field: 'medicine', format: 'near', page: 0 }); x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(q => q.profession === 'nurse') || x.vacancies[0];
        out.act = v ? jobDetailData20(v).actions.map(a => a.label) : null; out.vp = v && profession16(v.profession).title;
        // ещё профессии и страны: окно не пишет
        const s1 = SNAP(), st2 = __rand(); out.err = [];
        for (const [pid, cc] of [['doctor', 'za'], ['doctor', 'th'], ['surgeon', 'ru'], ['lawyer', 'de'], ['teacher', 'uk'], ['hair', 'us'], ['nurse', 'za'], ['courier', 'ru'], ['doctor', 'mx'], ['doctor', 'us']]) {
          try { pathMenu321(pid, cc); if (!$('#modal .top273')) out.err.push(pid + ':' + cc + ' без карточки'); } catch (e) { out.err.push(pid + ':' + cc + ' ' + e.message); }
          __close();
        }
        out.n2 = st2(); out.same2 = SNAP() === s1;
        pathMenu321('doctor', 'za'); out.za = __rows(); __close();
        pathMenu321('doctor', 'us'); out.us = __rows(); __close();
        return out;
      });
      if (r.none) check(false, '1. окна «Как стать» нет (pathMenu321)');
      else {
        note('строки: ' + (r.rows || []).map(q => q.l + ': ' + q.v + ' [' + q.n + ']').join(' | '));
        check(r.n === 0 && r.same, '1. окно ничего не пишет и случайных чисел не тратит', { n: r.n, same: r.same });
        check(/Как стать · Врач/.test(r.title || '') && /в Германии/.test(r.h2 || ''), '1. заголовок «Как стать · Врач», «Путь в профессию в Германии»', [r.title, r.h2]);
        const L = (r.rows || []).map(q => q.l);
        check(['Диплом', 'Допуск', 'Ординатура', 'Профессия'].every(k => L.includes(k)) && L.indexOf('Диплом') < L.indexOf('Допуск') && L.indexOf('Допуск') < L.indexOf('Ординатура'), '1. шаги: диплом → допуск → ординатура → профессия', L);
        const lic = (r.rows || []).find(q => q.l === 'Допуск'), res = (r.rows || []).find(q => q.l === 'Ординатура');
        check(lic && r.lic && lic.v.toLowerCase() === r.lic.how.toLowerCase() && lic.n.includes(r.lic.fee) && lic.n.includes(r.lic.m + ' мес.'), '1. допуск: как, срок и цена — из licQuote295', { lic, q: r.lic });
        check(res && r.rd && /5 лет/.test(res.v) && /место стажёра/i.test(res.v) && /75%/.test(res.n), '1. ординатура: 5 лет на месте стажёра, 75% зарплаты (rd305)', res);
        check((r.main || [])[0] === 'Где учиться · Врач' && /Следующий шаг: диплом/.test(r.status || ''), '1. главная — следующий шаг «Где учиться · Врач»', { main: r.main, st: r.status });
        check(/^Где учиться · Врач/.test(r.after || ''), '1. кнопка шага открывает прежнее окно «Где учиться»', r.after);
        check(/^Как стать · Врач/.test(r.first || ''), '1. в «Где учиться» первой строкой — «Как стать · …»', r.first);
        check((r.set || []).includes('Страна · Германия'), '1. страна — «Страна · Германия» в «Что поменять»', r.set);
        check(r.cat > 0 && r.cat === r.profs, '1. «Каталог профессий»: у каждой профессии — «Как стать»', [r.cat, r.profs]);
        check((r.act || []).includes('Как стать · ' + r.vp), '1. окно вакансии: «Как стать · …» в действиях', r.act);
        check(r.n2 === 0 && r.same2 && !r.err.length, '1. десять путей (ЮАР, Таиланд, хирург, адвокат, учитель, парикмахер, медсестра, курьер, Мексика, США) — карточки, без записи', { n: r.n2, same: r.same2, err: r.err });
        const za = (r.za || []).map(q => q.l);
        note('ЮАР: ' + (r.za || []).map(q => q.l + ': ' + q.v).join(' | '));
        check(za.includes('Ординатура') && za.includes('Обязательная служба') && /2 года/.test((r.za.find(q => q.l === 'Ординатура') || {}).v || '') && /1 год/.test((r.za.find(q => q.l === 'Обязательная служба') || {}).v || ''), '1. ЮАР: ординатура 2 года и обязательная служба год', r.za);
        check((r.us || []).some(q => q.l === 'Первый диплом'), '1. США: шаг «Первый диплом» (бакалавриат до «Лечебного дела»)', r.us);
      }
      check(!errors.length, '1. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 2. Ординатура за границей ----------
    {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3212 });
      const r = await ev(pg, () => {
        __grow(30); __langs(); const out = {}, x = path16(), p = profession16('doctor');
        // как сейчас: российский диплом «Лечебного дела» (новые правила), пять лет врачом в России, допуск в Германии
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'ru' }); x.licenses = ['doctor:ru', 'doctor:de', 'doctor:nl'];
        // месяцы — по-настоящему: работа врачом в России три месяца, отметка по странам
        const v = __vac('doctor', 'ru'); const j = __hire(v); out.job = j && j.title;
        for (let i = 0; i < 3; i++) __month();
        out.mo = s.prof321 && s.prof321.mo && s.prof321.mo.doctor ? { ...s.prof321.mo.doctor } : null;
        s.job = null; s.workHours = null;
        x.experience.jobs.doctor = 60; if (s.prof321) s.prof321.mo = { doctor: { ru: 60 } };
        out.de = need305(p, 'de'); out.de = out.de && { m: out.de.m, left: out.de.left };
        // карточка немецкой вакансии: срок — по стажу в Германии (have305 со страной вакансии)
        try { const vd = __vac('doctor', 'de'); const card = vd && vacancyBuild273(vd, null, { detail: jobDetailData20(vd) }); out.deRow = card && card.rows.find(q => q.label === 'Ординатура'); out.deSec = vd && jobDetailData20(vd).sections[0].rows.find(q => q.label === 'Срок'); } catch (e) { out.deErr = String(e); }
        // Нидерланды → Германия (ЕС): засчитывается
        x.experience.jobs.doctor = 36; if (s.prof321) s.prof321.mo = { doctor: { nl: 36 } };
        const n2 = need305(p, 'de'); out.nl = n2 && { m: n2.m, left: n2.left };
        // США → Канада: засчитывается; Канада → США: нет
        x.experience.jobs.doctor = 24; if (s.prof321) s.prof321.mo = { doctor: { us: 24 } };
        const n3 = need305(p, 'ca'); out.ca = n3 && { left: n3.left, st: !!n3.svcStage321 };
        x.experience.jobs.doctor = 72; if (s.prof321) s.prof321.mo = { doctor: { us: 72 } };
        const n4 = need305(p, 'ca'); out.ca72 = n4 && { left: n4.left, st: !!n4.svcStage321 };
        // окно в Германии: «ординатура другой страны здесь не засчитывается»
        x.experience.jobs.doctor = 60; if (s.prof321) s.prof321.mo = { doctor: { ru: 60 } };
        if (typeof pathMenu321 === 'function') { pathMenu321('doctor', 'de'); out.row = __rows().find(q => q.l === 'Ординатура'); __close(); }
        return out;
      });
      note('как сейчас (305 без 321): пять лет врачом в России → в Германии ' + (BASE ? 'ординатуры нет: ' + JSON.stringify(r.de) : '…'));
      check(!BASE ? r.mo && Math.round(r.mo.ru) === 3 : true, '2. месяцы врачом по странам копит месяц (Россия — 3)', r.mo);
      check(r.de && r.de.left === 60, '2. пять лет врачом в России в Германии не засчитываются — ординатура 5 лет', r.de);
      check(r.nl && r.nl.left === 24, '2. три года в Нидерландах (ЕС) засчитываются — осталось 2 года', r.nl);
      check(r.ca && r.ca.left === 36 && r.ca.st, '2. ординатура США засчитывается в Канаде; дальше — 3 года службы с дипломом другой страны', r.ca);
      check(r.row && /не засчитывается/.test(r.row.n), '2. окно: «ординатура другой страны здесь не засчитывается»', r.row);
      check(r.deRow && /5 лет/.test(r.deRow.value) && r.deSec && /5 лет/.test(r.deSec.value), '2. карточка и «Подробнее» немецкой вакансии: ординатура 5 лет (стаж — в стране вакансии)', [r.deRow, r.deSec, r.deErr]);
      check(r.ca72 && r.ca72.left === 36 && r.ca72.st, '2. Канада: шесть лет в США закрывают ординатуру, но не службу — служба 3 года целиком', r.ca72);
      check(!errors.length, '2. ошибок страницы нет', errors);
      await ctx.close();
    }

    // ---------- 3. ЮАР: ординатура → служба → врач ----------
    for (const inf of process.env.INF === 'off' ? ['off'] : ['', 'off']) {
      const { pg, ctx, errors } = await page(browser, { country: 'za', seed: 3213, inf });
      const r = await ev(pg, () => {
        __grow(25); __langs(); const out = {}, x = path16();
        if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'za' }); x.licenses = ['doctor:za'];
        const v = __vac('doctor');
        out.v = v && { title: v.title, T: v.trainee305 && { m: v.trainee305.m, svc: v.trainee305.svc321 } };
        try { const card = vacancyBuild273(v, null, { detail: jobDetailData20(v) }); const T = v.trainee305; out.note = (card.rows.find(q => q.label === 'Ординатура') || {}).note; out.noteX = money(localAmount16(Math.round(v.salary * T.mul * T.svc321.share), v.country) / 12); out.more = ((card.more || []).find(q => q.title === 'Ординатура') || {}).text; } catch (e) { out.noteErr = String(e); }
        const j = __hire(v); out.j = j && { title: j.title, sal: j.salary, T: { ...j.trainee305 } };
        pathMenu321('doctor', 'za'); out.mainHere = __main(); __close();
        try { const fc = forecast27514(30); const row = fc.find(q => q.tick === s.job.trainee305.until); out.fcNotes = row && row.notes; } catch (e) { out.fcErr = String(e); }
        const t0 = s.clock.ticks; out.cut = [];
        const step = tag => {
          let g = 0; while (s.job && s.job.trainee305 && s.clock.ticks < s.job.trainee305.until - 1 && g++ < 60) __month();
          const fc = at27514(1, () => s.job.salary), own = at27514(1, () => own27514());
          __month();
          out.cut.push({ tag, t: s.clock.ticks - t0, fc, sal: s.job?.salary, own, own1: own27514(), title: s.job?.title, svc: !!s.job?.trainee305?.svcSt });
        };
        step('ординатура');
        out.rec1 = s.log.find(e => e.title === 'Обязательная служба');
        out.rec1 = out.rec1 && out.rec1.text;
        // без службы — только место службы
        const keep = s.job; s.job = null; const v2 = __vac('doctor'); out.v2 = v2 && { title: v2.title, svc: !!v2.trainee305?.svcSt, m: v2.trainee305?.m }; s.job = keep;
        step('служба');
        out.rec2 = !!s.log.find(e => e.title === 'Обязательная служба окончена');
        out.done = s.prof321?.svc && Object.keys(s.prof321.svc);
        s.job = null; const v3 = __vac('doctor'); out.v3 = v3 && { title: v3.title, T: !!v3.trainee305 };
        out.nan = __nan();
        return out;
      });
      note((inf ? 'INF=off ' : '') + 'ЮАР: ' + JSON.stringify(r.cut));
      check(r.v && r.v.T && r.v.T.m === (BASE ? 36 : 24) && r.v.T.svc && r.v.T.svc.m === 12, '3. ЮАР: место «Врач-ординатор» на 2 года, за ним служба год', r.v);
      check(r.note && r.note.includes('обязательная служба 1 год') && r.note.includes(r.noteX) && /служба: 1 год/.test(r.more || ''), '3. карточка вакансии ординатуры: «потом — обязательная служба 1 год · около X» (X — то, что начислят)', { note: r.note, X: r.noteX, more: r.more, err: r.noteErr });
      check(r.mainHere && r.mainHere.length === 0, '3. «Как стать» на месте ординатора: служба и профессия придут сами — главной кнопки «Вакансии» нет', r.mainHere);
      check(r.fcNotes && r.fcNotes.some(n => /конец ординатуры/.test(n)) && !r.fcNotes.some(n => /^индексация зарплаты/.test(n)), '3. прогноз: на переходе — «конец ординатуры…», а не «индексация»', [r.fcNotes, r.fcErr]);
      const a = (r.cut || [])[0] || {}, b = (r.cut || [])[1] || {};
      check(a.t === 24 && a.svc && /обязательная служба/.test(a.title || '') && !!r.rec1, '3. через 2 года — то же место: «Врач · обязательная служба», запись «Обязательная служба»', { a, rec: r.rec1 });
      check(a.fc === a.sal && Math.abs(a.own - a.own1) < 1e-6, '3. прогноз = факт: ординатура → служба (зарплата и доход)', a);
      check(r.v2 && r.v2.svc && /обязательная служба/.test(r.v2.title), '3. без службы по профессии берут только на место службы', r.v2);
      check(b.t === 36 && b.title === 'Врач' && !b.svc && r.rec2 && (r.done || []).includes('doctor:za'), '3. через год службы — врач на том же месте, запись «Обязательная служба окончена»', { b, done: r.done, rec: r.rec2 });
      check(b.fc === b.sal && Math.abs(b.own - b.own1) < 1e-6, '3. прогноз = факт: служба → врач', b);
      check(r.v3 && !r.v3.T, '3. после службы — обычное место врача', r.v3);
      check(!(r.nan || []).length && !errors.length, '3. без NaN и ошибок страницы', { nan: r.nan, errors });
      await ctx.close();
    }
    // прогноз на два перехода вперёд: ординатура → служба → врач в одном прогнозе
    {
      const { pg, ctx, errors } = await page(browser, { country: 'th', seed: 3214 });
      const r = await ev(pg, () => {
        __grow(24); __langs(); const out = {}, x = path16();
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'th' }); x.licenses = ['doctor:th'];
        const v = __vac('doctor'); const j = __hire(v); out.T = j?.trainee305 && { m: j.trainee305.m, svc: j.trainee305.svc321 };
        // прогноз через переход: месяц 12 (служба) и 36 (врач)
        out.fc12 = at27514(12, () => s.job.salary); out.fc36 = at27514(37, () => s.job.salary);
        const t0 = s.clock.ticks, sal = []; for (let i = 0; i < 37; i++) { __month(); sal.push(s.job?.salary); }
        out.f12 = sal[11]; out.f36 = sal[36]; out.title = s.job?.title; out.t = s.clock.ticks - t0;
        // выкуп: цена на кнопке = списание
        s.job = null; s.prof321.svc = {}; s.prof321.mo = {}; x.experience.jobs.doctor = 12; x.resid305done = { doctor: { th: s.clock.ticks } };
        const q = buyQuote321('doctor', 'th'); s.cash = q.fee * 3; const c0 = s.cash;
        const v2 = __vac('doctor'); out.v2 = v2 && v2.title;
        pathMenu321('doctor', 'th'); out.btn = [...document.querySelectorAll('#modal button')].map(b => b.childNodes[0]?.textContent?.trim()).find(t => /^Выкупить/.test(t || '')); __close();
        buyMenu321('doctor', 'th'); const bb = [...document.querySelectorAll('#modal .main273 button')][0]; out.bbl = bb && bb.childNodes[0]?.textContent?.trim(); bb && bb.click(); __close();
        out.paid = c0 - s.cash; out.fee = q.fee; out.feeText = money(q.fee); const rb = s.log.find(e => e.title === 'Обязательство выкуплено'); out.rec = !!rb; out.recText = rb && rb.text;
        { const ds = x.diplomas; x.diplomas = []; s.prof321.buy = {}; out.noDip = buyQuote321('doctor', 'th'); x.diplomas = ds; s.prof321.buy = { 'doctor:th': 1 }; }
        const v3 = __vac('doctor'); out.v3 = v3 && { title: v3.title, T: !!v3.trainee305 };
        // выкуп во время интернатуры: служба снята, запись — без «самостоятельно»
        s.prof321.buy = {}; s.prof321.svc = {}; s.prof321.mo = {}; x.resid305done = {}; x.experience.jobs.doctor = 0;
        { const vr = __vac('doctor'); __hire(vr); const q2 = buyQuote321('doctor', 'th'); s.cash = q2.fee * 3; buy321('doctor', 'th'); out.buyRes = { svc: !!s.job?.trainee305?.svc321, text: (s.log.find(e => e.title === 'Обязательство выкуплено') || {}).text }; s.job = null; }
        // иностранный диплом: службы нет
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'ru' }); s.prof321.buy = {}; x.licenses = ['doctor:th'];
        out.ru = rd305('doctor', 'th'); out.ru = out.ru && { m: out.ru.m, svc: !!out.ru.svc321, st: !!out.ru.svcStage321 };
        return out;
      });
      check(!BASE && r.T && r.T.m === 12 && r.T.svc && r.T.svc.m === 24, '4. Таиланд: интернатура год, за ней служба 2 года', r.T);
      check(r.fc12 === r.f12 && r.fc36 === r.f36 && r.title === 'Врач', '4. прогноз на 12 и 37 месяцев вперёд = факт (через оба перехода)', { fc12: r.fc12, f12: r.f12, fc36: r.fc36, f36: r.f36, title: r.title });
      check(/обязательная служба/.test(r.v2 || ''), '4. после интернатуры — место службы', r.v2);
      check(r.bbl && r.btn === r.bbl && r.bbl.includes(r.feeText) && Math.abs(r.paid - r.fee) < 1e-6 && r.rec, '4. выкуп: цена на кнопке = списание, запись «Обязательство выкуплено»', { btn: r.btn, bbl: r.bbl, paid: r.paid, fee: r.fee });
      check(r.v3 && !r.v3.T, '4. после выкупа — обычное место врача', r.v3);
      check(r.recText && !/где угодно/.test(r.recText) && r.noDip === null, '4. запись о выкупе без «где угодно»; без медицинского диплома выкупа нет', [r.recText, r.noDip]);
      check(r.buyRes && !r.buyRes.svc && /После ординатуры/.test(r.buyRes.text || '') && !/самостоятельно/.test(r.buyRes.text || ''), '4. выкуп во время интернатуры: службы после неё не будет, запись без «самостоятельно»', r.buyRes);
      check(r.ru && !r.ru.svc && !r.ru.st, '4. с российским дипломом тайской службы нет', r.ru);
      check(!errors.length, '4. ошибок страницы нет', errors);
      await ctx.close();
    }
    {
      const { pg, ctx, errors } = await page(browser, { country: 'mx', seed: 3215 });
      const r = await ev(pg, () => {
        __grow(24); __langs(); const x = path16();
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'mx' }); x.licenses = ['doctor:mx'];
        const v = __vac('doctor'); const out = { v: v && { title: v.title, m: v.trainee305?.m, svc: !!v.trainee305?.svcSt } };
        // жизнь до 321 (ЮАР): прежние 3 года одним сроком
        delete s.prof321; s.country = 'za'; x.licenses = ['doctor:za'];
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'za' });
        const v2 = __vac('doctor', 'za'); out.old = v2 && { title: v2.title, m: v2.trainee305?.m, svc: !!v2.trainee305?.svc321 };
        return out;
      });
      check(r.v && r.v.m === 12 && r.v.svc && /обязательная служба/.test(r.v.title), '4. Мексика: servicio social — служба год вместо ординатуры', r.v);
      check(r.old && r.old.m === 36 && !r.old.svc && r.old.title === 'Врач-ординатор', '5. жизнь до 321: ЮАР — прежние 3 года ординатуры, без службы', r.old);
      check(!errors.length, '4. ошибок страницы нет', errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log((fail ? 'FAIL' : 'OK') + ' · ' + pass + ' ok, ' + fail + ' fail');
  process.exit(fail ? 1 : 0);
})();

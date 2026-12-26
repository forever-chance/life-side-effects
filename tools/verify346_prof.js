// Проверки сборки 346 «Профессии, шаг 4 — медицина и уход» (prof346-data.js, prof346.js; данные в словарях 290/295,
// prof305-data.js, prof321-data.js, skills318-data.js, practice343-data.js, injury315-data.js).
//   node tools/verify346_prof.js            — с индексом цен 294
//   INF=off node tools/verify346_prof.js    — без индекса
//   BASE=1 — index.html без prof346*.js: проверки нового поведения падают (так было до 346).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список (по алфавиту, одна строка), кэш, сборщики (--check, --audit 0), text_audit,
//     order_check, без Math.random и lookbehind, документы; в словаре 290 у медицины и ухода «позже» нет.
//  1. Список профессий: 19 новых — в конце professions16, прежние id и порядок те же; programs16 байт в байт как без 346;
//     офлайн-откат — fixes27590-q.js добавляет 19 профессий сборке без prof346*.js.
//  2. Ворота 295: новый диплом своей специальности открывает (стоматолог — «Стоматология»), допуск — экзамен по стране;
//     старый диплом медицины = «Лечебное дело»: врач — как раньше, узкий врач — да, стоматолог — нет; курс массажиста.
//  3. Ординатура 305: педиатр в Германии — «Педиатр-ординатор» на 5 лет после допуска врача; в России с «Лечебного дела»
//     — ординатура-учёба, с «Педиатрии» — сразу; старый диплом от ординатуры новой профессии не освобождает.
//  4. Служба 321 и признание 310: стоматолог в ЮАР — место службы; диплом другой страны у «+ допуск» — экзамен, без 310.
//  5. Навыки 318, лестница 275.24, работодатели 271, практика 343, тело 315, родня.
//  6. Вакансии и работа: доска медицины и ухода, работа стоматологом — месяцы без NaN и ошибок; отрисовка не пишет,
//     ворота и вакансии не тратят Math.random; «Как стать» 321 у всех новых; карточка ординатора.
//  8. Мир старого сохранения: сохранение без 346 открыто в обеих сборках — поток, деньги, работы людей совпадают до
//     первой подмены на новую профессию (CC8, SEED8, PRE8, N8).
//  9. Конец ординатуры новой профессии с допуском 'after' — самостоятельно только после экзамена.
//  7. Офлайн-откат: прежняя сборка (OLD_REF, по умолчанию 94e6f3e — 344) с новейшим fixes27590-q.js открывает сохранение
//     с работой «Стоматолог»: отрисовка, командировка, 3 месяца без ошибок (SKIP_OLD=1 — без раздела).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof346(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['pediatrician', 'obgyn', 'anesthesiologist', 'psychiatrist', 'radiologist', 'dentist', 'pharmacist', 'vet', 'publichealth',
  'orderly', 'midwife', 'paramedic', 'physio', 'masseur', 'psychologist', 'clinpsych', 'dentaltech', 'vetassistant', 'radiographer'];

async function page(browser, { country = 'de', seed = 346, gender = 'f', index = INDEX } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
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
  await pg.evaluate(([seed, country, gender]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', '18'); set('gender', gender); set('name', '');
    if (window.__detBirth) __detBirth(seed);
    start(); if (window.__detAfter) __detAfter();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    s.pending = []; s.clock.running = false;
    for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.job = null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      const x = path16(); x.study = null; x.diplomas = []; x.licenses = []; x.courses295 = [];
      const L = x.languages || (x.languages = {}); for (const k of Object.keys(lang16 || {})) L[k] = 6;
      x.experience.skills = x.experience.skills || {}; for (const f of Object.keys(fields16)) x.experience.skills[f] = 100; s.skill = 100;
      if (s.director277) s.director277.y = null;
    };
    // Вакансия профессии в стране — та же сборка, что рынок (без записи в s): копия первой вакансии направления.
    window.__vac = (pid, cc = s.country) => {
      const p = profession16(pid); const city = cities[cc][0];
      return { id: 'v346-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'office', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd346-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof346*.js' : 'код: prof346*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof346-data.js'), j = order.indexOf('prof346.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['practice343.js', 'money344.js', 'admission345.js', 'fixes27596.js', 'prof305.js', 'prof321.js', 'skills318.js', 'emigr310.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'fixes27524.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 12 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. prof346-data.js и prof346.js — после 305/310/318/321/343/344 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof346.js', 'prof346-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку, без перевода строки');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 106), '0. имя кэша поднято (life-offline-317.106 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'prof305-data.js', 'prof321-data.js', 'skills318-data.js', 'practice343-data.js', 'injury315-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(346|3[4-9]\\d|[45]\\d\\d|317\\.1|27[5-9]\\d\\d)' /* 441: и 4xx */ /* 275.97: позже — ?v сборки сверки */).test(INDEX0), '0. ' + f + ' — ?v поднят');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'prof346-data\.js'/.test(ta), '0. prof346-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof346:\s*346/.test(D('tools/order_check.js')), '0. order_check: LATE.prof346');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      check(/совпадает/.test(run('python3 tools/prof290_build.py --check')) && !/НЕ/.test(run('python3 tools/prof290_build.py --check')), '0. prof290-data.js собран сборщиком (--check)');
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      const later = Object.entries(P290.profs).filter(([id, p]) => ['medicine', 'care'].includes(p.f) && p.later).map(([id]) => id);
      check(BASE || later.length === 0, '0. словарь 290: у медицины и ухода «позже» нет', later);
      const src = BASE ? '' : D('prof346.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof346-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /346/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-346.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/prof4/plan-346.md')), '0. CLAUDE.md, CHANGES-346.txt, plan-346.md');
      const data = BASE ? null : eval(D('prof346-data.js').replace(/^'use strict';/, '') + ';({P:prof346Profs,L:prof346Ladder,O:prof346Org})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof346Profs — ровно 19 профессий «позже» медицины и ухода', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id]), '0. у каждой — лестница и работодатель');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 19, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]]), '0. skills318Prof: навык у каждой новой профессии', NEW.filter(id => !sk[id]));
      const p305 = eval(D('prof305-data.js').replace(/^'use strict';/, '') + ';({R:resid305,S:residStart305,T:residTitles305,W:residWords305})');
      const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || ['pediatrician', 'obgyn', 'anesthesiologist', 'psychiatrist', 'radiologist'].every(id => ccs.every(cc => Array.isArray(p305.R[id][cc]) && /^[ВСН]$/.test(p305.R[id][cc][4])) && p305.S[id] === 'doctor' && p305.T[id] && p305.W[id] === 'ординатура'),
        '0. resid305: узкие врачи — все 25 стран, допуск врача, названия');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || licN.every(id => p295.license.profs[id]), '0. rules.json: экзамен на допуск у каждой профессии «+ допуск»', licN.filter(id => !p295.license.profs[id]));
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 3461 });
      const B = await page(browser, { seed: 3461, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 */), js: JSON.stringify(professions16), prog: programs16.length, h, n: professions16.length };
      });
      const a = await get(A.pg), b = await get(B.pg);
      const base = b.ids.filter(id => !NEW.includes(id));
      /* 368: следующие пачки шага 4 (prof368-data.js) встают за этой — их в сравнении не считаем */
      const N368 = (() => { const o = new Set(); for (const f of ['prof368-data.js', 'prof371-data.js' /* 371 */, 'prof441-data.js' /* 441 */, 'prof488-data.js' /* 488 */, 'prof489-data.js' /* 489 */, 'prof490-data.js' /* 490 */, 'prof491-data.js' /* 491 */, 'prof492-data.js' /* 492 */, 'prof440-data.js' /* 440 */, 'sport474-data.js' /* 474 */]) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) o.add(m[1]); } catch (e) {} } return o; })();
      const aIds = a.ids.filter(id => !N368.has(id)), bBase = base.filter(id => !N368.has(id));
      check(BASE || JSON.stringify(aIds.slice(0, bBase.length)) === JSON.stringify(bBase) && JSON.stringify(aIds.slice(bBase.length)) === JSON.stringify(NEW), '1. 19 новых — в конце professions16, прежние id и порядок те же', a.ids.slice(-22));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 346 (новых программ и id нет)', [a.prog, b.prog]);
      const C = B;
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rc = await ros(C.pg);
      const diff = Object.keys(rc).filter(k => ra[k] !== rc[k]);
      check(Object.keys(rc).filter(k => !require('./lib/countries').isNew(k.split('|')[0])).length === 180 /* 360: и 7 городов kz; 365: города новых стран — сверх 180 */ && !diff.length, '1. работодатели 271: набор организаций всех 180 городов — как без 346', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, dent: profession16('dentist') && profession16('dentist').field, all: NEWS.every(id => profession16(id) && profession16(id).title) }));
      check(sh.dent === 'medicine' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof346*.js находит 19 профессий по id (fixes27590-q.js), в списке professions16 их нет — доска, люди и работодатели как были', sh);
      check(JSON.stringify(b.ids) === JSON.stringify(base), '1. офлайн-откат: professions16 прежней сборки не меняется', b.ids.slice(-3));
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота 295 ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3462, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'dentistry', v305: 1 });
        const R = route295(profession16('dentist'), 'de');
        out.dent = { ok: R && R.ok, via: R && R.via, why: __why('dentist') };
        const q = licQuote295('dentist', 'de');
        out.lic = q && { how: q.how, chance: q.chance, fee: Math.round(q.fee), cost: Math.round(c().cost * .02) };
        out.vetWhy = __why('vet');
        out.docWhy = __why('doctor');
        path16().diplomas = [];
        __dip({ field: 'medicine', level: 'bachelor' }); // старый диплом медицины (без v295)
        out.oldDoctor = route295(profession16('doctor'), 'de');
        out.oldDoctor = out.oldDoctor && out.oldDoctor.path;
        const Rp = route295(profession16('pediatrician'), 'de');
        out.oldPed = { ok: Rp && Rp.ok, path: Rp && Rp.path, base: Rp && Rp.base346 };
        const Rd = route295(profession16('dentist'), 'de');
        out.oldDent = { ok: Rd && Rd.ok, why: __why('dentist') };
        path16().diplomas = [];
        __dip({ field: 'care', level: 'vocational' }); // старый диплом ухода
        const Rm = route295(profession16('midwife'), 'de'); out.oldMid = Rm && Rm.ok;
        out.orderly = __why('orderly');
        path16().diplomas = [];
        out.massNo = __why('masseur', 'nl');
        out.massDe = __why('masseur', 'de');
        path16().courses295 = ['masseur'];
        out.massYes = __why('masseur', 'nl');
        out.mq = typeof courseQuote295 === 'function' && courseQuote295('masseur', 'nl');
        out.mq = out.mq && { months: out.mq.months };
        path16().diplomas = []; path16().courses295 = [];
        __dip({ field: 'care', level: 'master', v295: 1, spec295: 'psychology', v305: 1 });
        out.clin = __why('clinpsych'); out.psy = __why('psychologist');
        return out;
      });
      check(!r.error && r.dent.ok && r.dent.via === 'diploma', '2. «Стоматология» открывает стоматолога', r);
      check(!r.error && r.dent.why.some(w => /^После диплома — регистрация/.test(w)) && r.dent.why.length === 1, '2. стоматолог в Германии: после диплома — регистрация (единственная причина)', r.dent && r.dent.why);
      check(!r.error && r.lic && r.lic.chance === .97 && r.lic.fee === r.lic.cost, '2. допуск: шанс и цена — по rules.json (= списание licQuote295)', r.lic);
      check(!r.error && r.vetWhy.some(w => /Ветеринария/.test(w)) && r.docWhy.some(w => /Лечебное дело/.test(w)), '2. «Стоматология» не открывает ветеринара и врача', [r.vetWhy, r.docWhy]);
      check(!r.error && r.oldDoctor === 'old', '2. старый диплом медицины: врач — по прежним правилам', r.oldDoctor);
      check(!r.error && r.oldPed.ok && r.oldPed.path === 'new' && r.oldPed.base, '2. старый диплом медицины = «Лечебное дело»: узкий врач открыт', r.oldPed);
      check(!r.error && !r.oldDent.ok && r.oldDent.why.some(w => /Стоматология/.test(w)), '2. старый диплом медицины не ведёт к стоматологу', r.oldDent);
      check(!r.error && r.oldMid === false && r.orderly.length === 0, '2. старый диплом ухода: акушерка — нет, санитар — с улицы', [r.oldMid, r.orderly]);
      check(!r.error && r.massNo.some(w => /^Нужен курс/.test(w)) && r.massYes.length === 0 && r.mq && r.mq.months === 4, '2. массажист в Нидерландах: курс (4 мес.) открывает', [r.massNo, r.massYes, r.mq]);
      check(!r.error && r.massDe.some(w => /^Обязателен диплом: .* · Физиотерапия/.test(w)), '2. массажист в Германии — профессиональная школа (колледж)', r.massDe);
      check(!r.error && r.clin.some(w => /^После диплома — /.test(w)) && r.psy.length === 0, '2. магистр психологии: психолог — да, клинический — после допуска', [r.clin, r.psy]);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Ординатура 305 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3463, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 });
        out.noDoc = __why('pediatrician');
        const n0 = need305(profession16('pediatrician'), 'de'); out.n0 = n0 && { m: n0.m, kind: n0.kind };
        path16().licenses.push('doctor:de');
        const v = __vac('pediatrician'); mark305(v); out.v = { title: v.title, T: v.trainee305 && { m: v.trainee305.m, lic: v.trainee305.lic, word: v.trainee305.word } };
        out.whyT = jobEligibility16(v).why;
        // Россия
        s.country = 'ru'; path16().diplomas = []; path16().licenses = ['doctor:ru'];
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'ru' });
        const r1 = need305(profession16('pediatrician'), 'ru'); out.ruGen = r1 && { m: r1.m, kind: r1.kind };
        path16().diplomas = []; __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'pediatrics', v305: 1, country: 'ru' });
        out.ruPed = need305(profession16('pediatrician'), 'ru');
        out.ruPedWhy = __why('pediatrician', 'ru');
        // старый диплом
        s.country = 'de'; path16().diplomas = []; path16().licenses = ['doctor:de'];
        __dip({ field: 'medicine', level: 'bachelor' });
        const r2 = need305(profession16('anesthesiologist'), 'de'); out.old = r2 && r2.m;
        path16().diplomas = []; __dip({ field: 'medicine', level: 'master' });
        const r3 = need305(profession16('surgeon'), 'de'); out.oldSurg = r3;
        // фармацевт в Британии
        path16().diplomas = []; __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'pharmacy', v305: 1, country: 'uk' });
        const r4 = need305(profession16('pharmacist'), 'uk'); out.ph = r4 && { m: r4.m, lic: r4.lic };
        const v2 = __vac('pharmacist', 'uk'); mark305(v2); out.phV = v2.title;
        out.phNote = residNote305(v2.trainee305, profession16('pharmacist'), 'uk');
        out.phText = residText305(v2.trainee305, profession16('pharmacist'), 'uk', 12);
        // P3-2: «Педиатрия» — только где ей учат
        s.country = 'de'; path16().diplomas = []; path16().licenses = [];
        out.whyDe = __why('pediatrician', 'de'); out.whyRu = __why('pediatrician', 'ru');
        // P3-1: «Как стать · Педиатр» в России с «Педиатрией» — без допуска врача и ординатуры
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'pediatrics', v305: 1, country: 'ru' });
        out.stRu = steps321('pediatrician', 'ru').list.map(q => q.k);
        path16().diplomas = []; __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'de' });
        const st = steps321('pediatrician', 'de').list; out.stDe = st.map(q => q.k); out.stDeResid = (st.find(q => q.k === 'resid') || {}).note || '';
        return out;
      });
      check(!r.error && r.noDoc.some(w => /^Обязателен|^После диплома|^Сначала допуск врача/.test(w)), '3. педиатр без допуска врача — не сразу', r.noDoc);
      check(!r.error && r.n0 && r.n0.m === 60 && r.n0.kind === 'job', '3. педиатр в Германии: ординатура 5 лет с зарплатой', r.n0);
      check(!r.error && r.v.title === 'Педиатр-ординатор' && r.v.T && r.v.T.lic === 'after' && r.v.T.word === 'ординатура', '3. вакансия — «Педиатр-ординатор», экзамен по специальности — после срока', r.v);
      check(!r.error && r.whyT.length === 0, '3. с допуском врача ординатору ничего не мешает', r.whyT);
      check(!r.error && r.ruGen && r.ruGen.m === 24 && r.ruGen.kind === 'study', '3. Россия, «Лечебное дело»: 2 года ординатуры-учёбы', r.ruGen);
      check(!r.error && r.ruPed === null && r.ruPedWhy.some(w => /^После диплома — аккредитация/.test(w)), '3. Россия, «Педиатрия»: без ординатуры, сразу аккредитация', [r.ruPed, r.ruPedWhy]);
      check(!r.error && r.old === 60, '3. старый диплом от ординатуры новой профессии не освобождает', r.old);
      check(!r.error && r.oldSurg === null, '3. хирург со старым дипломом магистра — по-прежнему без ординатуры', r.oldSurg);
      check(!r.error && r.ph && r.ph.m === 12 && r.ph.lic === 'after' && r.phV === 'Фармацевт-стажёр' && /и экзамен$/.test(r.phNote), '3. фармацевт в Британии: год стажировки, потом экзамен', r);
      check(!r.error && /с допуском место становится самостоятельным/.test(r.phText) && !/место станет обычным/.test(r.phText), '3. «Как это устроено»: после срока — экзамен, с допуском место самостоятельное', r.phText);
      check(!r.error && r.whyDe.some(w => /Лечебное дело$/.test(w)) && !r.whyDe.some(w => /Педиатрия/.test(w)) && r.whyRu.some(w => /Лечебное дело или Педиатрия/.test(w)), '3. «Обязателен диплом»: «Педиатрия» — только в России, где ей учат', [r.whyDe, r.whyRu]);
      check(!r.error && !r.stRu.includes('doclic') && !r.stRu.includes('resid') && r.stDe.includes('doclic') && r.stDe.includes('resid') && /потом — экзамен/.test(r.stDeResid), '3. «Как стать · Педиатр»: с «Педиатрией» в России — без допуска врача и ординатуры; в Германии — ординатура, потом экзамен', [r.stRu, r.stDe, r.stDeResid]);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Служба 321 и признание 310 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3464, country: 'za' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.prof321 = { ...(s.prof321 || {}), life: 1 };
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'dentistry', v305: 1, country: 'za' });
        path16().licenses.push('dentist:za');
        const n = need305(profession16('dentist'), 'za'); out.n = n && { m: n.m, svc: !!n.svcStage321 };
        const v = __vac('dentist', 'za'); mark305(v); out.title = v.title;
        // диплом другой страны у «+ допуск» — экзамен, без признания 310
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        s.country = 'de'; path16().diplomas = []; path16().licenses = [];
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'dentistry', v305: 1, country: 'pl' });
        out.foreign = __why('dentist', 'de');
        out.d310 = dipNeed310(profession16('dentist'), 'de');
        // психолог (без допуска) — признание 310
        path16().diplomas = [];
        __dip({ field: 'care', level: 'master', v295: 1, spec295: 'psychology', v305: 1, country: 'pl' });
        out.psy310 = dipNeed310(profession16('psychologist'), 'de'); out.psy310 = out.psy310 && out.psy310.kind;
        return out;
      });
      check(!r.error && r.n && r.n.svc && r.n.m === 12 && /служба/.test(r.title), '4. стоматолог в ЮАР (жизнь 321): год обязательной службы — место службы', r);
      check(!r.error && r.d310 === null && r.foreign.some(w => w === 'Нужен профессиональный допуск в стране вакансии'), '4. польская «Стоматология» в Германии — экзамен на допуск, без признания 310', r);
      check(!r.error && r.psy310 === 'recog', '4. психолог с дипломом другой страны — признание 310', r.psy310);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, лестница, работодатели, практика, тело, родня ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3465, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.ladder = typeof ladderTitle27524 === 'function' ? ladderTitle27524({ professionId: 'dentist', title: 'Стоматолог' }, 2) : null;
        out.lad = ladder27524.dentist && ladder27524.dentist[0];
        out.max = maxRank27524.vetassistant;
        // работодатели: организация из набора города своей (или соседней) сферы; где своё место есть — оно
        const emp = { n: 0, bad: [], cities: 0 }, ALT = prof346OrgAlt;
        for (const cc of (typeof countriesOf === "function" ? countriesOf() : Object.keys(countries)) /* 358: готовые страны */) for (const city of cities[cc]) {
          const r = orgRoster271(cc, city); if (!r) continue; emp.cities++; /* 365 */
          for (const id of NEWS) {
            const p = profession16(id), q = orgPrefs271(p), e = employerFor271(cc, city, id); emp.n++;
            const fields = [p.field, ...(ALT[id] || [])], names = fields.flatMap(f => (r.byField[f] || []).map(x => x.name));
            const own = fields.flatMap(f => (r.byField[f] || []).filter(x => q.own && q.own.test(x.type)).map(x => x.name));
            if (!names.includes(e) || own.length && !own.includes(e)) emp.bad.push([cc, city, id, e]);
          }
        }
        out.emp = emp;
        // практика 343
        out.prac = ['masseur', 'physio', 'psychologist', 'clinpsych'].every(id => practice343Profs[id] && profession16(id));
        out.pracWhyNo = typeof why343 === 'function' ? why343('masseur') : null;
        path16().courses295 = ['masseur'];
        out.pracWhyYes = typeof why343 === 'function' ? why343('masseur') : null;
        // тело 315
        out.heavy = injury315Profs.orderly && injury315Profs.orderly.k;
        // родня
        const P = person('Друг', 35, 'f', s.country); P.bio27 = P.bio27 || {}; P.bio27.skill = 90;
        const gen = programs16.find(q => q.country === s.country && q.field === 'medicine' && q.level === 'bachelor' && typeof generic295 === 'function' && generic295(q));
        P.bio27.education = [{ program: gen && gen.id, field: 'medicine', level: 'bachelor', year: s.year }];
        out.pool = [adultJobEligible55(P, profession16('dentist')), adultJobEligible55(P, profession16('orderly')), npcEligible27(P, profession16('orderly')), npcEligible27(P, profession16('doctor')) === false ? 'doc-no' : 'doc-yes'];
        /* 369: без обязательного диплома — только из того же направления, что выбранная работа */ const J0 = { profession: 'careworker' }; out.fits = { orderly: npcFits346(P, profession16('orderly'), J0), dentist: npcFits346(P, profession16('dentist'), J0), ped: npcFits346(P, profession16('pediatrician'), J0) }; out.fitsSurg = npcFits346(P, profession16('orderly'), { profession: 'surgeon' });
        // подмена: доля и только подходящие профессии
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'careworker', title: 'Помощник по уходу', incomeRatio: .7, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap346(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'careworker') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad === 'Ведущий стоматолог' && r.max === 2, '5. лестница 275.24: названия ступеней, предел ассистента ветеринара', [r.lad, r.max, r.ladder]);
      check(!r.error && r.emp.n === r.emp.cities * 19 && r.emp.cities >= 180 /* 360; 365: города готовых стран — из игры */ && !r.emp.bad.length, '5. работодатели: новые профессии — в организациях города своей (или соседней) сферы, своё место — где оно есть', r.emp.bad.slice(0, 5));
      check(!r.error && r.prac && r.pracWhyNo && r.pracWhyYes === '', '5. своя практика 343: массажист — после курса', [r.pracWhyNo, r.pracWhyYes]);
      check(!r.error && r.heavy === 'heavy', '5. санитар — тяжёлая работа 315');
      check(!r.error && r.pool[0] === false && r.pool[1] === false && r.pool[2] === false, '5. люди мира: новые профессии в пул выбора работы не попадают (прежние индекс и поток)', r.pool);
      check(!r.error && r.fits.orderly === true && r.fits.dentist === false && r.fits.ped === false, '5. люди мира: новая профессия — только с дипломом нужной специальности или без диплома; узкие врачи — нет', r.fits);
      check(!r.error && r.fitsSurg === false, '5. люди мира (369): хирург не становится санитаром', r.fitsSurg);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && Object.keys(r.swap.got).every(id => ['orderly', 'vetassistant'].includes(id)), '5. люди мира: подмена на новую профессию — около 3% новых работ, только подходящие (у бакалавра «общей» медицины — санитар, ассистент ветеринара)', r.swap);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3466, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          x.view = { ...x.view, country: 'de', field: 'medicine', format: 'office' }; x.marketKey = null; makeVacancies16();
          out.med = x.vacancies.map(v => v.profession);
          x.view = { ...x.view, field: 'care' }; x.marketKey = null; makeVacancies16();
          out.care = x.vacancies.map(v => v.profession);
          for (const id of NEWS) route295(profession16(id), 'de');
        } finally { Math.random = R0; }
        out.rnd = n;
        // работа стоматологом: новый диплом, допуск, вакансия — месяцы
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'dentistry', v305: 1 }); x.licenses.push('dentist:de');
        x.view = { ...x.view, field: 'medicine' }; x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(v => v.profession === 'dentist');
        out.vWhy = v ? jobEligibility16(v).why : ['нет вакансии'];
        if (v) { x.jobApplications.push({ id: 'a346', status: 'accepted', vacancy: v }); startJob16('a346'); }
        out.job = s.job && { pid: s.job.professionId, title: s.job.title, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 4; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary, cash: s.cash };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.dentist;
        // «Как стать» 321 и карточки — у всех новых профессий в четырёх странах, без ошибок
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'za', 'ru']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('pediatrician', 'de'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        // карточка ординатора: «потом — педиатр и экзамен», «Потом — Педиатр — после экзамена»
        x.diplomas = [{ id: 'd346g', field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1, country: 'de', title: 'Диплом', year: s.year }]; x.licenses = ['doctor:de'];
        x.view = { ...x.view, field: 'medicine' }; x.marketKey = null; makeVacancies16();
        const vp = x.vacancies.find(v => v.profession === 'pediatrician');
        out.pedTitle = vp && vp.title;
        const dd = vp && jobDetailData20(vp);
        out.potom = dd && dd.sections.flatMap(g => g.rows || []).filter(r => r.label === 'Потом').map(r => r.value);
        return out;
      });
      check(!r.error && NEW.filter(id => profession16Field(id) === 'medicine').every(id => r.med.includes(id)), '6. доска медицины — все 11 профессий', r.med);
      check(!r.error && new Set(r.care).size <= 12 && r.care.some(id => NEW.includes(id)), '6. доска ухода — выборка 305 (до 12 профессий), новые есть', [...new Set(r.care)]);
      check(!r.error && r.rnd === 0, '6. рынок вакансий и ворота новых профессий не тратят Math.random', r.rnd);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'dentist', '6. работа стоматологом: диплом и допуск — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'dentist' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 3, '6. месяцы работы стоматологом — без NaN, стаж в профессии растёт', r.after);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '6. «Как стать» 321 — шаги у всех новых профессий (de us za ru), окно открывается', [r.steps.slice(0, 5), r.stepErr.slice(0, 3)]);
      check(!r.error && r.pedTitle === 'Педиатр-ординатор' && r.potom && r.potom.includes('Педиатр — после экзамена'), '6. вакансия ординатора: «Потом — Педиатр — после экзамена»', [r.pedTitle, r.potom]);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 9. Конец ординатуры новой профессии — только с допуском ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3469, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}, x = path16();
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'genmed', v305: 1 }); x.licenses.push('doctor:de');
        x.view = { ...x.view, country: 'de', field: 'medicine', format: 'office' }; x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(v => v.profession === 'pediatrician');
        x.jobApplications.push({ id: 'a346p', status: 'accepted', vacancy: v }); startJob16('a346p');
        const T = s.job && s.job.trainee305; out.T = T && { lic: T.lic, m: T.m };
        if (!T) return out;
        T.until = s.clock.ticks + 1;
        out.due = due305(s.job, s.clock.ticks + 1);
        const sal0 = s.job.salary;
        __month(); __month();
        out.after1 = { trainee: !!s.job.trainee305, title: s.job.title, sal: s.job.salary === sal0, log: s.log.slice(0, 8).map(e => e.title + ': ' + e.text).filter(t => /окончена|Самостоятельная/.test(t)) };
        const q = licQuote295('pediatrician', 'de'); out.lq = q && { ready: q.ready, why: licNotReady295(q) };
        x.licenses.push('pediatrician:de');
        out.due2 = due305(s.job, s.clock.ticks + 1);
        __month();
        out.after2 = { trainee: !!s.job.trainee305, title: s.job.title, more: s.job.salary > sal0, log: s.log.slice(0, 8).map(e => e.title).filter(t => /окончена|Самостоятельная/.test(t)) };
        // жизнь 321: узкий врач в Турции — служба только после экзамена
        return out;
      });
      check(!r.error && r.T && r.T.lic === 'after', '9. педиатр-ординатор в Германии: экзамен — после срока', r.T);
      check(!r.error && r.due === false && r.after1.trainee && r.after1.sal && r.after1.log.some(t => /можно с допуском/.test(t)), '9. срок прошёл, экзамена нет — место стажёра остаётся (прогноз due305 видит то же), запись «… можно с допуском»', r);
      check(!r.error && r.lq && r.lq.ready, '9. после срока экзамен по специальности можно сдавать', r.lq);
      check(!r.error && r.due2 === true && !r.after2.trainee && r.after2.title === 'Педиатр' && r.after2.more && r.after2.log.includes('Самостоятельная практика'), '9. допуск есть — место самостоятельное: «Педиатр», зарплата выше, запись «Самостоятельная практика»', r.after2);
      check(!errors.length, '9. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. Мир старого сохранения: выбор работы людей — как без 346 ----------
    // Сохранение сделано сборкой без prof346*.js и открыто в ней и в 346 с одним зерном: поток Math.random, деньги и
    // работы людей совпадают помесячно — до первого месяца, где кто-то из людей получил новую профессию подменой.
    if (want(8) && !BASE) {
      const runs = {};
      const MAINIDX = strip(INDEX0);
      const CC = process.env.CC8 || 'de', SEED = +(process.env.SEED8 || 11), PRE = +(process.env.PRE8 || 120), N = +(process.env.N8 || 120);
      let save;
      {
        const { pg, ctx } = await page(browser, { seed: SEED, country: CC, index: MAINIDX });
        save = await ev(pg, n => { for (let i = 0; i < n; i++) { try { __month(); } catch (e) {} if (s.dead) break; } s.pending = []; return JSON.stringify(s); }, PRE);
        await ctx.close();
      }
      for (const [name, idx] of [['main', MAINIDX], ['346', INDEX0]]) {
        const { pg, ctx, errors } = await page(browser, { seed: SEED + 1, country: CC, index: idx });
        runs[name] = await ev(pg, ([json, n, seed, NEWL]) => {
          s = JSON.parse(json); s.pending = []; s.clock.running = false;
          Math.random = __detGen(seed * 7919 + 13);
          let cnt = 0; const R0 = Math.random; Math.random = function () { cnt++; return R0(); };
          const NEWP = new Set(NEWL);
          const jobs = () => s.people.filter(p => p.alive !== false).map(p => { const j = p.bio27?.job || p.agency55?.job; return j ? p.id + ':' + j.profession : null; }).filter(Boolean).sort();
          const trace = [];
          for (let i = 0; i < n; i++) { try { __month(); } catch (e) {} const J = jobs(); trace.push({ rnd: cnt, cash: Math.round(s.cash), jobs: J.join(','), nw: J.filter(x => NEWP.has(x.split(':')[1])).length }); if (s.dead) break; }
          return { trace };
        }, [save, N, SEED, NEW]);
        runs[name].errors = errors.slice(0, 3);
        await ctx.close();
      }
      const a = runs.main, b = runs['346'];
      const firstNew = b && b.trace ? b.trace.findIndex(x => x.nw > 0) : -1, upto = firstNew < 0 ? Math.min(a.trace.length, b.trace.length) : firstNew;
      let diverge = -1;
      for (let i = 0; i < upto; i++) if (a.trace[i].rnd !== b.trace[i].rnd || a.trace[i].cash !== b.trace[i].cash || a.trace[i].jobs !== b.trace[i].jobs) { diverge = i; break; }
      console.log('     мир ' + CC + ', зерно ' + SEED + ': первая новая профессия у людей — ' + (firstNew < 0 ? 'нет за ' + N + ' мес.' : 'месяц ' + (firstNew + 1)) + '; Math.random к концу ' + a.trace.at(-1).rnd + ' / ' + b.trace.at(-1).rnd);
      check(a.trace && b.trace && upto > 12 && diverge < 0, '8. старое сохранение: поток Math.random, деньги и работы людей — как без 346, пока никто не получил новую профессию (' + upto + ' мес.)', diverge >= 0 ? { i: diverge, a: a.trace[diverge], b: b.trace[diverge] } : { upto });
      check(!a.errors.length && !b.errors.length, '8. без ошибок страницы', a.errors.concat(b.errors));
    }

    // ---------- 7. Офлайн-откат: прежняя сборка с работой «Стоматолог» в сохранении ----------
    // Прежняя сборка из офлайн-кэша получает от сервис-воркера новейший fixes27590-q.js (кэш установки) — та же подмена.
    // OLD_REF — прежняя сборка (по умолчанию 94e6f3e — 344, последняя до 346); SKIP_OLD=1 — без раздела.
    if (want(7) && !BASE && !process.env.SKIP_OLD) {
      const { pg, ctx } = await page(browser, { seed: 3467, country: 'de' });
      const SAVE = await ev(pg, () => {
        __adult(32); const x = path16();
        __dip({ field: 'medicine', level: 'bachelor', v295: 1, spec295: 'dentistry', v305: 1 }); x.licenses.push('dentist:de');
        x.view = { ...x.view, country: 'de', field: 'medicine', format: 'office' }; x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(v => v.profession === 'dentist');
        x.jobApplications.push({ id: 'a346', status: 'accepted', vacancy: v }); startJob16('a346');
        __month(); s.pending = []; if (s.clock) { s.clock.choiceActive = false; s.clock.running = false; }
        return { json: JSON.stringify(s), pid: s.job && s.job.professionId };
      });
      await ctx.close();
      check(SAVE.pid === 'dentist', '7. сохранение: работа стоматологом', SAVE.pid);
      const OLD = path.join(require('os').tmpdir(), 'v346old-' + process.pid), REF = process.env.OLD_REF || '94e6f3e';
      let oldOk = true;
      try { fs.mkdirSync(OLD, { recursive: true }); execSync('git archive ' + REF + ' | tar -x -C ' + OLD, { cwd: ROOT, stdio: 'ignore' }); } catch (e) { oldOk = false; }
      check(oldOk, '7. прежняя сборка для отката — git archive ' + REF);
      for (const withQ of oldOk ? [true] : []) {
        const octx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        await det.install(octx, { seed: 346 });
        await octx.route('**/*', r => {
          const u = new URL(r.request().url());
          if (u.hostname !== 'game.local') return r.abort();
          const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
          const fsrc = rel === 'fixes27590-q.js' && withQ ? path.join(ROOT, rel) : path.join(OLD, rel);
          if (!fs.existsSync(fsrc)) return r.fulfill({ status: 404, body: '' });
          r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(fsrc), headers: { 'content-type': TYPES[path.extname(fsrc)] || 'application/octet-stream' } });
        });
        const opg = await octx.newPage(), oerr = [];
        opg.on('pageerror', e => oerr.push(String(e.message)));
        await opg.goto('http://game.local/index.html');
        await opg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
        const R1 = await ev(opg, json => {
          try { localStorage.clear(); } catch (e) {}
          s = null; intro(); start(); if ($('#modal').open) closeModal();
          for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
          window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
          s = JSON.parse(json); s.pending = [];
          const out = { has: !!profession16('dentist'), field: profession16('dentist') && profession16('dentist').field, err: [] };
          const t0 = s.clock.ticks;
          try { render(); } catch (e) { out.err.push('render: ' + e.message); }
          try { offerBusiness54(); } catch (e) { out.err.push('offerBusiness54: ' + e.message); }
          try { if (typeof workOverview58 === 'function') workOverview58(); } catch (e) { out.err.push('work: ' + e.message); }
          for (let i = 0; i < 3; i++) { s.pending = []; if ($('#modal').open) closeModal(); s.clock.choiceActive = false; try { advanceMonth(); } catch (e) { out.err.push('month: ' + e.message); } if ($('#modal').open) closeModal(); s.pending = []; }
          out.ticks = s.clock.ticks - t0; out.job = s.job && s.job.professionId;
          return out;
        }, SAVE.json);
        check(!R1.error && R1.has && R1.field === 'medicine' && !R1.err.length && !oerr.length && R1.ticks === 3 && R1.job === 'dentist', '7. откат: прежняя сборка с fixes27590-q.js знает стоматолога — отрисовка, командировка, 3 месяца без ошибок, работа на месте', { R1, oerr: oerr.slice(0, 3) });
        await octx.close();
      }
      try { fs.rmSync(OLD, { recursive: true, force: true }); } catch (e) {}
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

function profession16Field(id) { return { pediatrician: 1, obgyn: 1, anesthesiologist: 1, psychiatrist: 1, radiologist: 1, dentist: 1, pharmacist: 1, vet: 1, publichealth: 1 }[id] ? 'medicine' : 'care'; }

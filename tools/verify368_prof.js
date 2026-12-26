// Проверки сборки 368 «Профессии, шаг 4 — образование и социальная работа» (prof368-data.js, prof368.js; данные в
// словарях 290/295, prof305-data.js, skills318-data.js, pedagogy319-data.js, practice343-data.js, emigr310-data.js).
//   node tools/verify368_prof.js            — с индексом цен 294
//   INF=off node tools/verify368_prof.js    — без индекса
//   BASE=1 — index.html без prof368*.js: проверки нового поведения падают (так было до 368).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики (--check, --audit 0), text_audit, order_check, без
//     Math.random и lookbehind, документы; в словаре 290 у педагогики «позже» нет.
//  1. Список профессий: 7 новых — в конце professions16 после пачки 346, прежние id и порядок те же; programs16 и
//     работодатели городов — как без 368; офлайн-откат (fixes27590-q.js) находит 7 профессий по id.
//  2. Ворота 295: «Начальное образование» открывает учителя начальных классов, допуск по стране; старый диплом
//     педагогики — база направления (учитель начальных классов — да, логопед и тренер — нет); курс преподавателя языка;
//     директор — стаж учителем.
//  3. Стажировка 305: учитель начальных классов в Германии — Referendariat; старый диплом не освобождает.
//  4. Признание 310: диплом другой страны у «+ допуск» — экзамен, без 310; тренер — признание 310.
//  5. Навыки 318, педагогика 319, лестница, работодатели 271, практика 343, люди мира.
//  6. Вакансии и работа: доска педагогики, месяцы работы учителем начальных классов без NaN; отрисовка не пишет;
//     рынок и ворота не тратят Math.random; «Как стать» 321 у всех новых (de us ru kz).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof368(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['primaryteacher', 'speechtherapist', 'coach', 'langteacher', 'extracurricular', 'principal', 'teachingassistant'];
const NEW346 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof346-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 368, gender = 'f', index = INDEX } = {}) {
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
      return { id: 'v368-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd368-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof368*.js' : 'код: prof368*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof368-data.js'), j = order.indexOf('prof368.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof346.js', 'idol367.js', 'fixes364.js', 'prof305.js', 'prof321.js', 'skills318.js', 'pedagogy319.js', 'emigr310.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'practice343.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 12 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. prof368-data.js и prof368.js — после 346, 364, 367 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof368.js', 'prof368-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 132), '0. имя кэша поднято (life-offline-317.132 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'prof305-data.js', 'skills318-data.js', 'pedagogy319-data.js', 'practice343-data.js', 'emigr310-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(366\\.\\d|36[89]|3[7-9]\\d|[45]\\d\\d|317\\.1|27[5-9]\\d\\d)' /* 441: и 4xx */).test(INDEX0), '0. ' + f + ' — ?v поднят'); /* 366.1: Кения после 368 — общие с ней файлы с ?v=366.1 */
      check(BASE || /LIVE_DATA = \{[^}]*'prof368-data\.js'/.test(D('tools/text_audit.py')), '0. prof368-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof368:\s*368/.test(D('tools/order_check.js')), '0. order_check: LATE.prof368');
      check(BASE || /verify368_prof/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify368');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      const later = Object.entries(P290.profs).filter(([id, p]) => p.f === 'education' && p.later).map(([id]) => id);
      check(BASE || later.length === 0, '0. словарь 290: у педагогики «позже» нет', later);
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later) && P290.profs.principal.x && P290.profs.principal.x.years === 5, '0. словарь 290: новые — в игре, у директора стаж 5 лет');
      const src = BASE ? '' : D('prof368.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof368-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /368/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-368.txt')), '0. CLAUDE.md, CHANGES-368.txt');
      const data = BASE ? null : eval(D('prof368-data.js').replace(/^'use strict';/, '') + ';({P:prof368Profs,L:prof368Ladder,O:prof368Org})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof368Profs — ровно 7 профессий «позже» педагогики', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id]), '0. у каждой — лестница и работодатель');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 7, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]]), '0. skills318Prof: навык у каждой новой профессии', NEW.filter(id => !sk[id]));
      const ped = eval(D('pedagogy319-data.js').replace(/^'use strict';/, '') + ';ped319Cfg');
      check(BASE || NEW.every(id => ped.jobs[id] > 0), '0. педагогика 319: мастерство растёт у всех новых', NEW.filter(id => !ped.jobs[id]));
      const p305 = eval(D('prof305-data.js').replace(/^'use strict';/, '') + ';({R:resid305,T:residTitles305,W:residWords305})');
      check(BASE || ['de', 'fr', 'uk'].every(cc => JSON.stringify(p305.R.primaryteacher[cc]) === JSON.stringify(p305.R.teacher[cc])) && p305.T.primaryteacher && p305.W.primaryteacher === 'стажировка', '0. resid305: учитель начальных классов — стажировка как у учителя (de fr uk)');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || licN.length >= 2 && licN.every(id => p295.license.profs[id]), '0. rules.json: экзамен на допуск у каждой профессии «+ допуск»', licN);
      const ccs = require('./lib/countries').ALL.slice();
      const paths = NEW.filter(id => id !== 'principal' && id !== 'teachingassistant');
      check(BASE || paths.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', paths.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 3681 });
      const B = await page(browser, { seed: 3681, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 */), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      /* 371: следующая пачка (prof371-data.js) встаёт за этой — в сравнении её не считаем */
      const N371 = (() => { const o = new Set(); for (const f of ['prof371-data.js', 'prof440-data.js' /* 440 */, 'prof441-data.js' /* 441 */, 'prof488-data.js' /* 488 */, 'prof489-data.js' /* 489 */, 'prof490-data.js' /* 490 */, 'prof491-data.js' /* 491 */, 'prof492-data.js' /* 492 */]) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) o.add(m[1]); } catch (e) {} } return o; })();
      const aIds = a.ids.filter(id => !N371.has(id));
      const base = b.ids.filter(id => !NEW.includes(id) && !N371.has(id));
      check(BASE || JSON.stringify(aIds.slice(0, base.length)) === JSON.stringify(base) && JSON.stringify(aIds.slice(base.length)) === JSON.stringify(NEW), '1. 7 новых — в конце professions16 (после пачки 346), прежние id и порядок те же', a.ids.slice(-10));
      check(BASE || JSON.stringify(base.slice(-NEW346.length)) === JSON.stringify(NEW346), '1. пачка 346 — прямо перед новыми', base.slice(-3));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 368', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 368', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('primaryteacher') && profession16('primaryteacher').field, all: NEWS.every(id => profession16(id) && profession16(id).title) }));
      check(sh.f === 'education' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof368*.js находит 7 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота 295 ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3682, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'education', level: 'vocational', v295: 1, spec295: 'primary', v305: 1 });
        const R = route295(profession16('primaryteacher'), 'ru');
        out.prim = { ok: R && R.ok, why: __why('primaryteacher', 'ru') };
        out.speechNew = __why('speechtherapist', 'ru');
        path16().diplomas = []; __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'primary', v305: 1, country: 'us' });
        out.primUs = __why('primaryteacher', 'us');
        const q = licQuote295('primaryteacher', 'us'); out.lic = q && { chance: q.chance };
        path16().diplomas = []; __dip({ field: 'education', level: 'bachelor' }); // старый диплом педагогики (без v295)
        const Ro = route295(profession16('primaryteacher'), 'ru'); out.oldPrim = { ok: Ro && Ro.ok, base: Ro && Ro.base368 };
        const Rs = route295(profession16('speechtherapist'), 'ru'); out.oldSpeech = { ok: Rs && Rs.ok, why: __why('speechtherapist', 'ru') };
        const Rc = route295(profession16('coach'), 'ru'); out.oldCoach = Rc && Rc.ok;
        out.oldTeacher = (route295(profession16('teacher'), 'ru') || {}).path;
        path16().diplomas = [];
        out.ta = __why('teachingassistant', 'ru');
        out.langNo = __why('langteacher', 'nl');
        path16().courses295 = ['langteacher'];
        out.langYes = __why('langteacher', 'nl');
        const cq = courseQuote295('langteacher', 'nl'); out.cq = cq && { months: cq.months };
        path16().courses295 = [];
        s.prof305 = { ...(s.prof305 || {}), life: 1 };
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'subjectteaching', v305: 1 });
        out.princ = __why('principal', 'ru');
        path16().experience.jobs = { ...(path16().experience.jobs || {}), teacher: 61 };
        out.princOk = __why('principal', 'ru');
        return out;
      });
      check(!r.error && r.prim.ok && r.prim.why.length === 0, '2. Россия: «Начальное образование» (колледж) — учитель начальных классов, диплома хватает', r.prim);
      check(!r.error && r.speechNew.some(w => /Логопедия/.test(w)), '2. «Начальное образование» не открывает логопеда', r.speechNew);
      check(!r.error && r.primUs.some(w => /^После диплома — экзамены на лицензию учителя/.test(w)) && r.lic && r.lic.chance === .8, '2. США: после диплома — экзамен на лицензию (rules.json)', [r.primUs, r.lic]);
      check(!r.error && r.oldPrim.ok && r.oldPrim.base && r.oldSpeech.ok === false && r.oldSpeech.why.some(w => /Логопедия/.test(w)) && r.oldCoach === false, '2. старый диплом педагогики: учитель начальных классов — да, логопед и тренер — нет', r);
      check(!r.error && r.oldTeacher === 'old', '2. старый диплом педагогики: учитель — по прежним правилам', r.oldTeacher);
      check(!r.error && r.ta.length === 0, '2. ассистент учителя — с улицы', r.ta);
      check(!r.error && r.langNo.some(w => /^Нужен курс/.test(w)) && r.langYes.length === 0 && r.cq && r.cq.months === 2, '2. преподаватель языка в Нидерландах: курс (2 мес.) открывает', [r.langNo, r.langYes, r.cq]);
      check(!r.error && r.princ.some(w => /^Нужен стаж: 5 лет/.test(w)) && !r.princOk.some(w => /^Нужен стаж/.test(w)), '2. директор школы — после 5 лет учителем', [r.princ, r.princOk]);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Стажировка 305 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3683, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'primary', v305: 1 });
        const n = need305(profession16('primaryteacher'), 'de'); out.n = n && { m: n.m, kind: n.kind };
        const v = __vac('primaryteacher'); mark305(v); out.title = v.title; out.why = jobEligibility16(v).why;
        path16().diplomas = []; __dip({ field: 'education', level: 'bachelor' });
        const n2 = need305(profession16('primaryteacher'), 'de'); out.old = n2 && n2.m;
        // 369: стажировка учителя, пройденная в Германии, засчитывается; во Франции — нет.
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'primary', v305: 1 });
        const x = path16(); x.resid305done = { teacher: { fr: s.clock.ticks } }; out.otherCc = !!need305(profession16('primaryteacher'), 'de');
        x.resid305done.teacher.de = s.clock.ticks; out.sameCc = need305(profession16('primaryteacher'), 'de');
        delete x.resid305done; out.teacherAgain = !!need305(profession16('primaryteacher'), 'de');
        return out;
      });
      check(!r.error && r.n && r.n.m === 18 && r.n.kind === 'job', '3. Германия: Referendariat 18 мес. с зарплатой', r.n);
      check(!r.error && r.title === 'Учитель начальных классов — стажёр' && r.why.length === 0, '3. вакансия — «Учитель начальных классов — стажёр», ничего не мешает', r);
      check(!r.error && r.old === 18, '3. старый диплом от стажировки новой профессии не освобождает', r.old);
      check(!r.error && r.sameCc === null && r.otherCc === true && r.teacherAgain === true, '3. (369) стажировка учителя той же страны засчитывается учителю начальных классов, другой страны — нет', [r.sameCc, r.otherCc, r.teacherAgain]);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Признание 310 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3684, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'primary', v305: 1, country: 'pl' });
        out.d310 = dipNeed310(profession16('primaryteacher'), 'us');
        out.foreign = __why('primaryteacher', 'us');
        s.country = 'nl'; path16().diplomas = [];
        __dip({ field: 'education', level: 'vocational', v295: 1, spec295: 'pe', v305: 1, country: 'pl' });
        const d = dipNeed310(profession16('coach'), 'nl'); out.coach = d && d.kind;
        return out;
      });
      check(!r.error && r.d310 === null && r.foreign.some(w => w === 'Нужен профессиональный допуск в стране вакансии'), '4. польский диплом в США — экзамен на допуск, без признания 310', r);
      check(!r.error && r.coach === 'recog', '4. тренер с дипломом другой страны — признание 310', r.coach);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, педагогика, лестница, работодатели, практика, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3685, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = ladder27524.speechtherapist && ladder27524.speechtherapist[0];
        out.max = maxRank27524.teachingassistant;
        const emp = { n: 0, bad: [], cities: 0 };
        for (const cc of countriesOf()) for (const city of cities[cc]) {
          const ro = orgRoster271(cc, city); if (!ro) continue; emp.cities++;
          for (const id of NEWS) {
            const p = profession16(id), q = orgPrefs271(p), e = employerFor271(cc, city, id); emp.n++;
            const names = (ro.byField[p.field] || []).map(x => x.name);
            const own = (ro.byField[p.field] || []).filter(x => q.own && q.own.test(x.type)).map(x => x.name);
            if (!names.includes(e) || own.length && !own.includes(e)) emp.bad.push([cc, city, id, e]);
          }
        }
        out.emp = emp;
        out.prac = ['speechtherapist', 'langteacher'].every(id => practice343Profs[id] && profession16(id));
        out.pracNo = typeof why343 === 'function' ? why343('speechtherapist') : null;
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'speech', v305: 1 });
        out.pracYes = typeof why343 === 'function' ? why343('speechtherapist') : null;
        out.ped = NEWS.map(id => ped319Cfg.jobs[id] || 0);
        // люди мира
        const P = person('Друг', 35, 'f', s.country); P.bio27 = P.bio27 || {}; P.bio27.skill = 90;
        const gen = programs16.find(q => q.country === s.country && q.field === 'education' && q.level === 'bachelor' && typeof generic295 === 'function' && generic295(q));
        P.bio27.education = [{ program: gen && gen.id, field: 'education', level: 'bachelor', year: s.year }];
        out.gen = !!gen;
        out.pool = [adultJobEligible55(P, profession16('primaryteacher')), adultJobEligible55(P, profession16('teachingassistant')), npcEligible27(P, profession16('coach'))];
        // 369: профессия без обязательного диплома — только из того же направления, что выбранная работа.
        out.fits = {}; for (const id of NEWS) out.fits[id] = npcFits368(P, profession16(id), { profession: 'teacher' });
        out.fitsSurg = npcFits368(P, profession16('teachingassistant'), { profession: 'surgeon' });
        { const M = person('Мать', 50, 'f', s.country); M.bio27 = { education: P.bio27.education }; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'teacher', title: 'Учитель', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap368(M, job); s.clock.ticks = T0; if (job.profession !== 'teacher') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'retail', title: 'Продавец', incomeRatio: .7, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap368(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'retail') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad === 'Старший логопед' && r.max === 2, '5. лестница 275.24: названия ступеней, предел ассистента учителя', [r.lad, r.max]);
      check(!r.error && r.emp.n === r.emp.cities * 7 && r.emp.cities >= 180 && !r.emp.bad.length, '5. работодатели: новые профессии — в организациях педагогики своего города, своё место — где оно есть', r.emp && r.emp.bad.slice(0, 5));
      check(!r.error && r.prac && r.pracNo && r.pracYes === '', '5. своя практика 343: логопед — после диплома «Логопедия»', [r.pracNo, r.pracYes]);
      check(!r.error && r.ped.every(x => x > 0), '5. педагогика 319: мастерство растёт у всех новых', r.ped);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.gen && r.fits.primaryteacher && r.fits.teachingassistant && r.fits.langteacher && !r.fits.speechtherapist && !r.fits.coach && !r.fits.principal, '5. люди мира: с общим дипломом педагогики — учитель начальных классов, язык, ассистент; логопед, тренер, директор — нет', r.fits);
      check(!r.error && r.fitsSurg === false && r.mother === 0, '5. люди мира (369): хирург не становится ассистентом учителя; мать героя не подменяется', [r.fitsSurg, r.mother]);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.principal && !r.swap.got.speechtherapist, '5. люди мира: подмена — около 3% новых работ, только подходящие', r.swap);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3686, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          x.view = { ...x.view, country: 'ru', field: 'education', format: 'office' }; x.marketKey = null; makeVacancies16();
          out.edu = x.vacancies.map(v => v.profession);
          for (const id of NEWS) route295(profession16(id), 'ru');
        } finally { Math.random = R0; }
        out.rnd = n;
        __dip({ field: 'education', level: 'vocational', v295: 1, spec295: 'primary', v305: 1 });
        x.view = { ...x.view, field: 'education' }; x.marketKey = null; makeVacancies16();
        let v = x.vacancies.find(v => v.profession === 'primaryteacher');
        if (!v) { v = __vac('primaryteacher', 'ru'); v.salary = vacancyWage97 ? Math.round(vacancyWage97('ru', cities.ru[0]) * .95) : 1000; x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a368', status: 'accepted', vacancy: v }); startJob16('a368');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary, emp: s.job.employer || s.job.company };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        const ped0 = typeof mentoring194 === 'function' ? mentoring194().pedagogy || 0 : 0;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.ped = (typeof mentoring194 === 'function' ? mentoring194().pedagogy || 0 : 0) - ped0;
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.primaryteacher;
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('speechtherapist', 'us'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        return out;
      });
      check(!r.error && new Set(r.edu).size <= 12 && r.edu.some(id => NEW.includes(id)), '6. доска педагогики — выборка 305, новые есть', r.edu && [...new Set(r.edu)]);
      check(!r.error && r.rnd === 0, '6. рынок вакансий и ворота новых профессий не тратят Math.random', r.rnd);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'primaryteacher', '6. учитель начальных классов: диплом колледжа — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'primaryteacher' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '6. месяцы работы — без NaN, стаж в профессии растёт', [r.after, r.exp, r.nan]);
      check(!r.error && r.ped > 0, '6. педагогическое мастерство растёт от работы учителем начальных классов', r.ped);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '6. «Как стать» 321 — шаги у всех новых профессий (de us ru kz), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

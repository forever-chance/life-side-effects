// Проверки сборки 491 «Профессии: инженерия и наука» (prof491-data.js, prof491.js; данные в словарях 290/295,
// prof305-data.js, skills318-data.js, practice343-data.js, fixes27577-data.js).
//   node tools/verify491_prof.js            — с индексом цен 294
//   INF=off node tools/verify491_prof.js    — без индекса
//   BASE=1 — index.html без prof491*.js: проверки нового поведения падают (так было до 491).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики (--check, --audit 0), text_audit, без Math.random и
//     lookbehind, документы; данные навыков, практики, командировок, стажировки, допусков.
//  1. Список профессий: 15 новых — в конце professions16, прежние id и порядок те же; programs16 и работодатели
//     городов — как без 491; офлайн-откат (fixes27590-q.js) находит их по id.
//  2. Ворота 295 и стаж: инженер-строитель, архитектор, прораб (год инженером или три года рабочим), агроном; «Где учиться».
//  3. Признание 310: диплом другой страны у «+ допуск» — экзамен, без 310; геолог — признание.
//  4. Промыслы и шахты — не везде.
//  5. Навыки 318, лестница, работодатели 271, практика 343, проекты у коллег, люди мира (флаг __prof491On).
//  6. Вакансии и работа; стажировка архитектора 305 «после — регистрация»; «Как стать» 321.
//  7. Постдок исследователя (305) и полевой сезон геолога (275.77) — с флагом.
//  8. Без флага __prof491On под webdriver жизнь побайтово как без prof491*.js (24 месяца, ru и de).
//  9. Прогноз = факт через конец договора постдока (конец, продление, бессрочный) и переход стажёра-архитектора.
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof491(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['civilengineer', 'foreman', 'architect', 'electronicseng', 'automationeng', 'petroleumeng', 'miningeng', 'processeng', 'surveyor', 'chemtech', 'biotech', 'geologist', 'ecologist', 'agronomist', 'archaeologist'];
const ids = f => { try { return new Set([...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } };
const LATER = new Set([...ids('prof440-data.js'), 'athlete' /* 474 */, ...ids('prof492-data.js') /* 492: встаёт за 491 */]); /* пачки, что встают позже 491 в professions16 */

async function page(browser, { country = 'de', seed = 491, gender = 'f', index = INDEX, flag = false, months = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof491On = true; });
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
      return { id: 'v491-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd491-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof491*.js' : 'код: prof491*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof491-data.js'), j = order.indexOf('prof491.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof346.js', 'prof368.js', 'prof371.js', 'prof441.js', 'prof305.js', 'prof321.js', 'skills318.js', 'emigr310.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'practice343.js', 'jobs305.js', 'fixes27577.js', 'fixes27522.js', 'documents45.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 16 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j, '0. prof491-data.js и prof491.js — после пачек 346–441 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof491.js', 'prof491-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 349), '0. имя кэша поднято (life-offline-317.349 или новее)');
      check(BASE || require('./lib/ver454').dv(INDEX0, 349), '0. director277-data.js — ?v по кэшу');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'prof305-data.js', 'skills318-data.js', 'practice343-data.js', 'fixes27577-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(49[1-9]|5\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof491-data\.js'/.test(D('tools/text_audit.py')), '0. prof491-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof491:\s*491/.test(D('tools/order_check.js')), '0. order_check: LATE.prof491');
      check(BASE || /verify491_prof[\s\S]*run bench/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify491 перед bench');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      check(BASE || /prof491-data\.js/.test(D('tools/prof290_build.py')), '0. сборщик 290 читает prof491-data.js');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later && ['engineering', 'science'].includes(P290.profs[id].f)), '0. словарь 290: 15 профессий инженерии и науки — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      check(BASE || !Object.values(P290.profs).some(p => ['engineering', 'science'].includes(p.f) && p.later), '0. словарь 290: в «Инженерии» и «Естественных науках» «позже» не осталось', Object.entries(P290.profs).filter(([, p]) => ['engineering', 'science'].includes(p.f) && p.later).map(([k]) => k));
      const src = BASE ? '' : D('prof491.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof491-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || !/^(let|var) /m.test(D('prof491.js')) && !/^(let|var) /m.test(D('prof491-data.js')), '0. верхних let/var нет');
      check(BASE || /491/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Профессии: инженерия и наука с 491/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-491.txt')), '0. CLAUDE.md (верхняя строка и раздел), CHANGES-491.txt');
      check(BASE || /build414=\{name:'(49[1-9]|5\d\d)'/.test(D('launch414-data.js')) && /\['491',/.test(D('ui453-data.js')), '0. build414 — 491; «Что нового» — строка 491');
      const data = BASE ? null : eval(D('prof491-data.js').replace(/^'use strict';/, '') + ';({P:prof491Profs,L:prof491Ladder,O:prof491Org,C:circleProjects491,W:prof491Where})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof491Profs — ровно 15 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id] && data.C[id] && data.C[id].length === 3), '0. у каждой — лестница, работодатель и три проекта у коллег');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 15, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]] && (P290.specs[sk[id]].g || []).some(([g]) => g === id)), '0. skills318Prof: навык — специальность, которая выпускает профессию', NEW.filter(id => !sk[id]));
      const pr = eval(D('practice343-data.js').replace(/^'use strict';/, '') + ';practice343Profs');
      check(BASE || ['architect', 'surveyor'].every(id => pr[id] && pr[id].u.length === 3 && pr[id].s.length === 12) && !pr.petroleumeng && !pr.foreman, '0. своя практика 343: архитектор и геодезист на заказ; нефтяник и прораб — нет');
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';busProfs27577');
      check(BASE || NEW.every(id => Object.prototype.hasOwnProperty.call(bus, id)) && bus.geologist === 'field' && bus.archaeologist === 'field' && bus.civilengineer === 'site', '0. командировки 275.77: у всех новых записано, геолог и археолог — экспедиции');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || JSON.stringify(licN.slice().sort()) === JSON.stringify(['agronomist', 'architect', 'chemtech', 'civilengineer', 'electronicseng', 'geologist', 'miningeng', 'surveyor']) && licN.every(id => p295.license.profs[id] && /^[а-яё]/i.test(p295.license.profs[id].how)), '0. rules.json: допуск у архитектора, инженера-строителя, геодезиста и других «+ допуск» (названия по-русски)', licN);
      const ccs = require('./lib/countries').KNOWN.slice(); /* 570 по проверке: страны реестра — и заводящиеся (pe) */
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
      check(BASE || Object.values(data.W).every(l => l.every(cc => ccs.includes(cc))), '0. prof491Where — только страны реестра');
      const r305 = eval(D('prof305-data.js').replace(/^'use strict';/, '') + ';({R:resid305,T:residTitles305,W:residWords305})');
      check(BASE || r305.R.architect && Object.values(r305.R.architect).every(r => r[3] === 'after' && r[0] >= 12) && !r305.R.architect.ru && r305.T.architect && r305.W.architect === 'стажировка', '0. стажировка 305 архитектора: после — регистрация, в России допуска и стажировки нет');
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4911 });
      const B = await page(browser, { seed: 4911, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      a.ids = a.ids.filter(id => !LATER.has(id)); b.ids = b.ids.filter(id => !LATER.has(id));
      check(BASE || JSON.stringify(a.ids.slice(0, b.ids.length)) === JSON.stringify(b.ids) && JSON.stringify(a.ids.slice(b.ids.length)) === JSON.stringify(NEW), '1. 15 новых — в конце professions16 (до пачек, что встают позже), прежние id и порядок те же', a.ids.slice(-17));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 491', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 491', diff.slice(0, 3));
      const sh = await ev(B.pg, () => {
        const out = { inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('geologist') && profession16('geologist').field, all: NEWS.every(id => profession16(id) && profession16(id).title) };
        // рецензия 491: стажировка архитектора (lic 'after') в прежней сборке без регистрации не кончается самостоятельным местом
        const x = path16(), j = { professionId: 'architect', workplace: { country: 'uk' } }, T = { lic: 'after', cc: 'uk', pid: 'architect', until: 0 };
        const L0 = (x.licenses || []).slice();
        out.lic = [licOk305(j, T), due305({ ...j, trainee305: T }, 5)];
        x.licenses = L0.concat(['architect:uk']); out.lic.push(licOk305(j, T)); x.licenses = L0;
        out.ce = licOk305({ professionId: 'civilengineer', workplace: { country: 'uk' } }, { lic: 'before', cc: 'uk' });
        return out;
      });
      check(sh.f === 'science' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof491*.js находит 15 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!sh.error && sh.lic && sh.lic[0] === false && sh.lic[1] === false && sh.lic[2] === true && sh.ce === true, '1. офлайн-откат: стажёр-архитектор без регистрации остаётся стажёром (licOk305 в fixes27590-q.js)', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота 295, стаж прораба и «Где учиться» ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4912, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        s.prof305 = { ...(s.prof305 || {}), life: 1 };
        out.ceRu = __why('civilengineer', 'ru'); out.arRu = __why('architect', 'ru');
        __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'civileng', v305: 1 });
        out.ceRuD = __why('civilengineer', 'ru');
        x.diplomas = []; __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'civileng', v305: 1, country: 'us' }); out.ceUs = __why('civilengineer', 'us');
        x.diplomas = []; __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'civileng', v305: 1 });
        const lq = licQuote295('civilengineer', 'us'); out.lic = lq && { chance: lq.chance, how: lq.how };
        out.arRuCe = __why('architect', 'ru');
        x.diplomas = []; __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'architecture', v305: 1 });
        out.arRuA = __why('architect', 'ru'); out.arUkLic = (licQuote295('architect', 'uk') || {}).how;
        x.diplomas = [];
        out.fmNone = __why('foreman', 'ru');
        x.experience.jobs = { ...(x.experience.jobs || {}), civilengineer: 12 }; out.fmEng = __why('foreman', 'ru');
        x.experience.jobs = { ...(x.experience.jobs || {}), civilengineer: 0, builder: 36 }; out.fmBld = __why('foreman', 'ru');
        x.experience.jobs = { ...(x.experience.jobs || {}), civilengineer: 0, builder: 20 }; out.fmBld2 = __why('foreman', 'ru');
        x.experience.jobs = { ...(x.experience.jobs || {}), builder: 0 };
        out.agRu = __why('agronomist', 'ru'); out.agUs = __why('agronomist', 'us');
        __dip({ field: 'engineering', level: 'bachelor' }); // старый диплом инженерии (без v295)
        out.oldCe = (route295(profession16('civilengineer'), 'ru') || {}).path;
        x.diplomas = [];
        const noSchool = [], miss = [];
        for (const id of NEWS) { const p = profession16(id); if (!p.required) continue; for (const cc of countriesOf()) {
          const E = entry295(id, cc); if (!E || E.dip === null) continue;
          if (!needSpecs295(p, E).length && !(E.course && courseSpec295(p))) miss.push(id + '/' + cc);
          if (!E.course && !trainingPrograms68(id, cc).some(q => progOpens295(prog16(q.id), id, E))) noSchool.push(id + '/' + cc);
        } }
        out.noSchool = noSchool; out.miss = miss;
        return out;
      });
      check(!r.error && r.ceRu.some(w => /Обязателен диплом/.test(w) && /Строительств/i.test(w)), '2. инженер-строитель в России — бакалавриат «Строительство»', r.ceRu);
      check(!r.error && r.ceRuD.length === 0 && r.ceUs.some(w => /^После диплома — /.test(w)) && r.lic && r.lic.chance === .65, '2. с дипломом «Строительство»: в России — сразу, в США — экзамены FE и PE', [r.ceRuD, r.ceUs, r.lic]);
      check(!r.error && r.arRu.some(w => /Архитектур/i.test(w)) && r.arRuCe.some(w => /Архитектур/i.test(w)) && r.arRuA.length === 0 && /ARB|часть 3/.test(r.arUkLic || ''), '2. архитектор — только с дипломом «Архитектура»; в России без регистрации; в Великобритании — часть 3', [r.arRu, r.arRuCe, r.arRuA, r.arUkLic]);
      check(!r.error && r.fmNone.some(w => /три года рабочим-строителем или год инженером-строителем/.test(w)) && r.fmEng.length === 0 && r.fmBld.length === 0 && r.fmBld2.length > 0, '2. прораб: без стажа — нельзя; год инженером-строителем или три года рабочим — можно', [r.fmNone, r.fmEng, r.fmBld, r.fmBld2]);
      check(!r.error && r.agRu.some(w => /Обязателен диплом/.test(w)) && r.agUs.some(w => /Обязателен диплом/.test(w) && /бакалавр/i.test(w)), '2. агроном: в России — колледж, в США — бакалавриат', [r.agRu, r.agUs]);
      check(!r.error && r.oldCe === 'old', '2. старый диплом инженерии — по прежним правилам (открывает)', r.oldCe);
      check(!r.error && !r.miss.length, '2. у каждой профессии с дипломом есть специальность', r.miss && r.miss.slice(0, 8));
      check(!r.error && !r.noSchool.length, '2. «Где учиться» в каждой стране находит программу нужной специальности', r.noSchool && r.noSchool.slice(0, 12));
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Признание 310 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4913, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'civileng', v305: 1, country: 'pl' });
        out.ce = dipNeed310(profession16('civilengineer'), 'us');
        s.country = 'nl'; path16().diplomas = [];
        __dip({ field: 'science', level: 'bachelor', v295: 1, spec295: 'geology', v305: 1, country: 'pl' });
        const d = dipNeed310(profession16('geologist'), 'nl'); out.ge = d && d.kind;
        return out;
      });
      check(!r.error && r.ce === null, '3. польский диплом инженера-строителя в США — экзамены, без признания 310', r);
      check(!r.error && r.ge === 'recog', '3. геолог с дипломом другой страны — признание 310', r.ge);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Промыслы и шахты — не везде ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4914, country: 'nl' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        const board = cc => { const seen = new Set(); for (let t = 0; t < 40; t++) { s.clock.ticks += 3; x.view = { ...x.view, country: cc, field: 'engineering', format: 'office' }; x.marketKey = null; makeVacancies16(); for (const v of x.vacancies) seen.add(v.profession); } return [...seen]; };
        out.nl = board('nl'); out.ru = board('ru');
        return out;
      });
      check(!r.error && !r.nl.includes('miningeng') && !r.nl.includes('petroleumeng') && r.nl.some(p => NEW.includes(p)), '4. Нидерланды: вакансий горного инженера и нефтяника нет, другие инженеры есть', r.nl);
      check(!r.error && r.ru.includes('miningeng') && r.ru.includes('petroleumeng'), '4. Россия: горный инженер и инженер-нефтяник — в вакансиях', r.ru);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, лестница, работодатели, практика, проекты, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4915, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.architect && ladder27524.architect[2], ladder27524.foreman && ladder27524.foreman[0], maxRank27524.surveyor];
        out.proj = NEWS.every(id => typeof projectCatalog32[id] === 'string' && projectCatalog32[id].split('|').length === 3 && projectCatalog32[id].split('|').every(t => typeof projDone27522[t] === 'string'));
        const emp = { n: 0, bad: [], cities: 0, own: {} };
        for (const cc of countriesOf()) for (const city of cities[cc]) {
          const ro = orgRoster271(cc, city); if (!ro) continue; emp.cities++;
          for (const id of NEWS) {
            const p = profession16(id), q = orgPrefs271(p), e = employerFor271(cc, city, id); emp.n++;
            const names = (ro.byField[p.field] || []).map(x => x.name);
            const own = (ro.byField[p.field] || []).filter(x => q.own && q.own.test(x.type)).map(x => x.name);
            if (own.includes(e)) emp.own[id] = (emp.own[id] || 0) + 1;
            if (names.length && (!names.includes(e) || own.length && !own.includes(e))) emp.bad.push([cc, city, id, e]);
          }
        }
        out.emp = emp;
        out.prac = practice343Profs.architect && practice343Profs.architect.t;
        out.pracSu = typeof why343 === 'function' ? why343('surveyor') : null; // без диплома — нельзя
        out.pool = NEWS.map(id => adultJobEligible55(person('Друг', 35, 'f', s.country), profession16(id))).concat([npcEligible27(person('Друг', 35, 'm', s.country), profession16('geologist'))]);
        const P = person('Друг', 35, 'f', s.country); P.bio27 = { education: [] };
        out.fitsNo = ['civilengineer', 'geologist', 'architect'].map(id => npcFits491(P, profession16(id), { profession: 'engineer' }));
        out.fitsFm = [npcFits491(P, profession16('foreman'), { profession: 'welder' }), npcFits491(P, profession16('foreman'), { profession: 'teacher' })];
        const Y = person('Друг', 22, 'm', s.country); Y.age = 22; Y.bio27 = { education: [] }; out.fitsYoung = npcFits491(Y, profession16('foreman'), { profession: 'welder' });
        const ge = programs16.find(q => q.country === s.country && q.level === 'bachelor' && specialty290(q) === 'geology');
        out.ge = !!ge;
        if (ge) { const Q = person('Друг', 35, 'f', s.country); Q.bio27 = { education: [{ program: ge.id, field: 'science', level: 'bachelor', year: s.year }] }; out.fitsGe = [npcFits491(Q, profession16('geologist'), { profession: 'teacher' }), npcFits491(Q, profession16('biotech'), { profession: 'teacher' })]; }
        const N = person('Друг', 35, 'm', 'nl'); N.country = 'nl'; N.bio27 = { education: [] }; out.fitsNl = npcFits491(N, profession16('foreman'), { profession: 'welder' });
        { const M = person('Мать', 50, 'f', s.country); M.bio27 = { education: [] }; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap491(M, job); s.clock.ticks = T0; if (job.profession !== 'welder') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw2 = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap491(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'welder') { sw2++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw2 / n, got };
        { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'builder', title: 'Рабочий-строитель', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap491(P, job); s.clock.ticks = T0; if (job.profession !== 'builder') k++; } out.after441 = k; }
        window.__prof491On = false; { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap491(P, job); s.clock.ticks = T0; if (job.profession !== 'welder') k++; } out.noFlag = k; } window.__prof491On = true;
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad[0] === 'Главный архитектор проекта' && r.lad[1] === 'Старший прораб' && r.lad[2] === 3, '5. лестница 275.24: названия ступеней, у геодезиста — до третьей', r.lad);
      check(!r.error && r.proj, '5. проекты у коллег: три названия и итог у каждой новой профессии');
      check(!r.error && r.emp.n === r.emp.cities * 15 && r.emp.cities >= 180 && !r.emp.bad.length, '5. работодатели: новые профессии — в организациях своего направления, своё место — где оно есть', r.emp && r.emp.bad.slice(0, 5));
      check(!r.error && r.emp.own.chemtech > 100 && Object.values(r.emp.own).reduce((a, b) => a + b, 0) > 300, '5. работодатели: своё место — где оно есть в наборе города (химик — в лаборатории почти везде)', r.emp && r.emp.own);
      check(!r.error && r.prac === 'Архитектор на заказ' && r.pracSu, '5. своя практика 343: архитектор на заказ; геодезисту без диплома — причина', [r.prac, r.pracSu]);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.fitsNo.every(x => !x) && r.fitsFm[0] && !r.fitsFm[1] && !r.fitsYoung && r.fitsNl, '5. люди мира: без диплома инженерии и науки — нет; прорабом — сварщик не моложе 28', [r.fitsNo, r.fitsFm, r.fitsYoung, r.fitsNl]);
      check(!r.error && (!r.ge || r.fitsGe[0] && !r.fitsGe[1]), '5. люди мира: выпускник «Геологии» — геолог, биотехнологом — нет', [r.ge, r.fitsGe]);
      check(!r.error && r.mother === 0, '5. люди мира: мать героя не подменяется', r.mother);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && Object.keys(r.swap.got).every(k => k === 'foreman') && r.after441 === 0, '5. люди мира: подмена — около 3% новых работ, только подходящие (сварщику без диплома — прораб); работа пачки 441 не подменяется', [r.swap, r.after441]);
      check(!r.error && r.noFlag === 0, '5. под webdriver без __prof491On подмены нет', r.noFlag);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа, стажировка архитектора ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4916, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          for (const id of NEWS) { route295(profession16(id), 'ru'); route295(profession16(id), 'us'); entry295(id, 'de'); }
          uniSpecialties290(universities16.find(u => u.country === 'ru').id, 'engineering'); uniSpecialties290(universities16.find(u => u.country === 'ru').id, 'science');
        } finally { Math.random = R0; }
        out.rnd = n;
        __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'civileng', v305: 1 });
        x.view = { ...x.view, country: 'ru', field: 'engineering', format: 'office' }; x.marketKey = null; makeVacancies16();
        let v = x.vacancies.find(v => v.profession === 'civilengineer');
        if (!v) { v = __vac('civilengineer', 'ru'); v.salary = Math.round(vacancyWage97('ru', cities.ru[0]) * 1.4); x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a491', status: 'accepted', vacancy: v }); startJob16('a491');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.civilengineer;
        // архитектор в Великобритании: место стажёра, самостоятельно — только с регистрацией
        s.job = null; s.prof305 = { ...(s.prof305 || {}), life: 1 }; x.diplomas = [];
        __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'architecture', v305: 1, country: 'uk' });
        const n305 = need305(profession16('architect'), 'uk'); out.need = n305 && { m: n305.m, lic: n305.lic };
        const av = __vac('architect', 'uk'); av.id = 'v491-ar'; av.salary = 3000;
        if (typeof mark305 === 'function') mark305(av);
        out.trainee = av.trainee305 && { m: av.trainee305.m, lic: av.trainee305.lic };
        out.title = av.title;
        const T = { lic: 'after', cc: 'uk', pid: 'architect' };
        const j = { professionId: 'architect', workplace: { country: 'uk' } };
        out.okNo = licOk305(j, T); x.licenses.push('architect:uk'); out.okYes = licOk305(j, T); x.licenses = [];
        out.okCe = licOk305({ professionId: 'civilengineer', workplace: { country: 'ru' } }, { lic: 'after', cc: 'ru' });
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz', 'uk']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { const st = steps321('architect', 'uk'); const rs = st.list.find(q => q.k === 'resid'); out.stepAr = rs && rs.note; } catch (e) { out.stepErr.push('ar: ' + e.message); }
        try { pathMenu321('architect', 'us'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        // рецензия 491: «Потом» в карточке вакансии стажёра — «после экзамена»
        try { const d = jobDetailData20(av); out.then = []; for (const g of d.sections || []) for (const q of g.rows || []) if (q && q.label === 'Потом') out.then.push(q.value); } catch (e) { out.stepErr.push('then: ' + e.message); }
        // рецензия 491: «Как стать · Прораб», шаг «Стаж» — год инженером-строителем тоже засчитывается (как ворота)
        try {
          const J = x.experience.jobs = { ...(x.experience.jobs || {}), civilengineer: 0, builder: 0 };
          const st0 = steps321('foreman', 'ru').list.find(q => q.k === 'exp');
          J.civilengineer = 12; const st1 = steps321('foreman', 'ru').list.find(q => q.k === 'exp');
          J.civilengineer = 0; J.builder = 36; const st2 = steps321('foreman', 'ru').list.find(q => q.k === 'exp');
          J.builder = 0;
          out.fm = [st0 && st0.state, st1 && st1.state, st2 && st2.state, st0 && st0.value, __why('foreman', 'ru').length];
        } catch (e) { out.stepErr.push('fm: ' + e.message); }
        return out;
      });
      check(!r.error && r.rnd === 0, '6. ворота новых профессий и «где учиться» не тратят Math.random', r.rnd);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'civilengineer', '6. инженер-строитель в России с дипломом — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'civilengineer' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '6. месяцы работы — без NaN, стаж в профессии растёт', [r.after, r.exp, r.nan]);
      check(!r.error && r.need && r.need.m === 24 && r.need.lic === 'after' && r.trainee && r.trainee.lic === 'after' && r.title === 'Архитектор-стажёр', '6. архитектор в Великобритании: место стажёра на 2 года, регистрация после', [r.need, r.trainee, r.title]);
      check(!r.error && r.okNo === false && r.okYes === true && r.okCe === true, '6. после стажировки место архитектора самостоятельное только с регистрацией', [r.okNo, r.okYes, r.okCe]);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu && /потом — экзамен/.test(r.stepAr || ''), '6. «Как стать» 321 — шаги у всех новых профессий, у стажировки архитектора — «потом — экзамен»', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3), r.stepAr]);
      check(!r.error && (r.then || []).length && r.then.every(v => /после экзамена/.test(v)), '6. карточка вакансии архитектора-стажёра: «Потом — Архитектор — после экзамена»', r.then);
      check(!r.error && r.fm && r.fm[0] === 'todo' && r.fm[1] === 'done' && r.fm[2] === 'done' && /год инженером-строителем/.test(r.fm[3] || ''), '6. «Как стать · Прораб»: шаг «Стаж» — три года рабочим или год инженером-строителем (как ворота)', r.fm);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Постдок и полевой сезон ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4917, country: 'de', flag: true });
      const r = await ev(pg, () => {
        __adult(32); const out = {};
        let fixed = 0, months = {}, n = 0;
        for (let i = 0; i < 400; i++) { const v = __vac('researcher', 'de'); v.id = 'pd-' + i; vacancyContract45(v); n++; if (v.contract45 && v.contract45.type === 'fixed') { fixed++; months[v.contract45.months] = (months[v.contract45.months] || 0) + 1; } }
        out.pd = { fixed: fixed / n, months };
        const res = { perm: 0, renew: 0, end: 0 };
        for (let i = 0; i < 600; i++) { const j = { professionId: 'researcher', title: 'Исследователь', employer: 'Институт ' + i, workplace: { country: 'de' }, contract45: { type: 'fixed', months: 24, started: 10, until: 34, pd491: 1, history: [] } }; const o = outcome305(j); res[o.res]++; }
        out.res = res;
        { const j = { professionId: 'researcher', employer: 'Институт', workplace: { country: 'de' }, contract45: { type: 'fixed', months: 24, started: 0, until: 70, pd491: 1, history: [] } }; let over = 0; for (let i = 0; i < 200; i++) { j.employer = 'И' + i; const o = outcome305(j); if (o.res === 'renew' && o.cum + o.add > 72) over++; } out.cap = over; }
        { const v = __vac('researcher', 'de'); v.id = 'pd-x'; v.contract45 = { type: 'fixed', months: 24, pd491: 1 }; const d = jobDetailData20(v); out.row = (d.sections || []).some(g => g.title === 'Трудовой договор' && JSON.stringify(g.rows || []).includes('постдок')); }
        { const v = __vac('engineer', 'de'); v.id = 'eng-1'; vacancyContract45(v); out.other = !!(v.contract45 && v.contract45.pd491); }
        window.__prof491On = false; { const v = __vac('researcher', 'de'); v.id = 'pd-off'; vacancyContract45(v); out.off = !!(v.contract45 && v.contract45.pd491); } window.__prof491On = true;
        // полевой сезон геолога
        const x = path16(); s.prof305 = { ...(s.prof305 || {}), life: 1 };
        __dip({ field: 'science', level: 'bachelor', v295: 1, spec295: 'geology', v305: 1 });
        const gv = __vac('geologist', 'de'); gv.id = 'v491-geo'; gv.salary = 4000;
        x.jobApplications.push({ id: 'a491g', status: 'accepted', vacancy: gv }); startJob16('a491g');
        out.geoJob = s.job && s.job.professionId;
        const co = company18(); co.months = 12; co.budget = 1e9;
        const z = events54(); let q = null;
        for (let i = 0; i < 40 && !q; i++) { z.lastBusiness = -100; z.business = []; __room(); q = offerBusiness54(); }
        out.field = q && { kind: q.kind27577, days: q.days, f: q.field491 };
        const e0 = (s.log || []).slice(0, 4).find(e => e && e.title === 'Предложена командировка'); out.rec = e0 ? e0.text : null;
        return out;
      });
      check(!r.error && r.pd.fixed > .75 && r.pd.fixed < .95 && r.pd.months[24] > 0 && r.pd.months[36] > 0, '7. постдок: вакансия исследователя — срочный договор на 2 или 3 года (около 85%)', r.pd);
      check(!r.error && r.res.perm / 600 > .08 && r.res.perm / 600 < .24 && r.res.renew > r.res.perm && r.cap === 0, '7. постдок: в конце срока бессрочную позицию дают немногим, больше шести лет подряд не продлевают', [r.res, r.cap]);
      check(!r.error && r.row && !r.other && !r.off, '7. постдок: строка в карточке (раздел «Трудовой договор»); у инженера и без флага __prof491On договор прежний', [r.row, r.other, r.off]);
      check(!r.error && r.geoJob === 'geologist' && r.field && r.field.kind === 'field' && r.field.days === 14 && r.field.f === 1 && (r.rec === null || /Экспедиц/.test(r.rec) && /14/.test(r.rec)), '7. геолог: командировка «Экспедиция» — полевой сезон на две недели, запись (если её пустил режиссёр) называет срок', [r.geoJob, r.field, r.rec]);
      check(!errors.length, '7. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Прогноз = факт: конец договора постдока, переход стажёра-архитектора (рецензия 491) ----------
    if (want(9) && !BASE) {
      const SC = [['pd', 'end'], ['pd', 'renew'], ['pd', 'perm'], ['ar', 0], ['ar', 1]];
      for (const [kind, arg] of SC) {
        const { pg, ctx, errors } = await page(browser, { seed: 4919, country: kind === 'pd' ? 'de' : 'uk', flag: true });
        const r = await ev(pg, ([kind, arg]) => {
          __adult(kind === 'pd' ? 32 : 28); s.cash = c().cost * 6;
          if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0;
          const x = path16(), out = {};
          const hire = v => { const id = 'a-' + v.id; x.jobApplications.push({ id, vacancy: v, status: 'accepted', probability: 1 }); const E = jobEligibility16, Tt = toast; jobEligibility16 = () => ({ why: [], relevant: 0 }); toast = () => {}; try { startJob16(id); } finally { jobEligibility16 = E; toast = Tt; __close(); } };
          if (kind === 'pd') {
            const v = __vac('researcher', 'de'); v.id = 'v491-pd9'; v.salary = Math.round(vacancyWage97('de', cities.de[0]) * 1.3); v.contract45 = { type: 'fixed', months: 24, pd491: 1 };
            hire(v);
            const q = s.job && s.job.contract45, T = s.clock.ticks; let got = null;
            for (let i = 0; q && i < 400 && !got; i++) { s.job.employer = 'Институт ' + i; q.started = T - 21; q.until = T + 3; const o = outcome305(); if (o && o.res === arg) got = o; }
            out.o = got && got.res; out.until = q && q.until;
          } else {
            s.prof305 = { ...(s.prof305 || {}), life: 1 }; x.diplomas = [];
            __dip({ field: 'engineering', level: 'bachelor', v295: 1, spec295: 'architecture', v305: 1, country: 'uk' });
            const v = __vac('architect', 'uk'); v.id = 'v491-ar9'; v.salary = Math.round(vacancyWage97('uk', cities.uk[0]) * 1.45); mark305(v);
            hire(v);
            out.T = !!(s.job && s.job.trainee305);
            if (s.job && s.job.trainee305) s.job.trainee305.until = s.clock.ticks + 3;
            if (arg) x.licenses.push('architect:uk');
          }
          __month();
          const F = forecast27514(6), fact = [], st = [], R0 = Math.random; Math.random = (g => () => .1 + .89 * g())(R0);
          try { for (let k = 0; k < 6; k++) { s.illness = null; if (s.health284) s.health284.sick = null; __month(); fact.push(s.cash); st.push(!s.job ? 'нет' : (s.job.trainee305 ? 'T' : 'A') + ':' + (s.job.contract45 ? s.job.contract45.type + ':' + s.job.contract45.until : '')); } } finally { Math.random = R0; }
          out.F = F.map(f => Math.round(f.cash)); out.fact = fact.map(Math.round); out.st = st;
          out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
          return out;
        }, [kind, arg]);
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]), tag = kind === 'pd' ? 'постдок, решение «' + arg + '»' : 'стажёр-архитектор, ' + (arg ? 'с регистрацией' : 'без регистрации');
        const shape = kind === 'pd' ? (arg === 'end' ? r.st && r.st.includes('нет') : arg === 'renew' ? r.st && r.st.every(v => /^A:fixed:/.test(v) && +v.split(':')[2] > r.until) : r.st && r.st.every(v => /^A:permanent/.test(v))) && r.o === arg
          : r.T && r.st && (arg ? r.st.slice(2).every(v => /^A/.test(v)) : r.st.every(v => /^T/.test(v)));
        check(!r.error && shape, '9. ' + tag + ': ход договора и места — как решено', r);
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2) && !r.nan, '9. ' + tag + ': прогноз на 6 месяцев = факт (разница ' + diffs.join(', ') + ')', r);
        check(!errors.length, '9. ' + tag + ': без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
    }

    // ---------- 8. Без флага — жизнь побайтово как без prof491*.js ----------
    if (want(8) && !BASE) {
      const MONTHS = +(process.env.MONTHS || 24);
      for (const [cc, age] of [['ru', 0], ['de', 18]]) {
        const life = async index => {
          const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
          await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
          await ctx.route('**/*', r => {
            const u = new URL(r.request().url()); if (u.hostname !== 'game.local') return r.abort();
            const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
            if (rel === 'index.html') return r.fulfill({ status: 200, body: index, headers: { 'content-type': 'text/html' } });
            const f = path.join(ROOT, rel); if (!f.startsWith(ROOT) || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
            r.fulfill({ status: 200, body: rel === 'offline-game.js' ? '' : fs.readFileSync(f), headers: { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' } });
          });
          await det.install(ctx, { seed: 4918 });
          const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const out = await ev(pg, ([cc, age, months]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', 'Анна');
            if (window.__detBirth) __detBirth(4918);
            start(); if (window.__detAfter) __detAfter();
            try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
            for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
            window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
            for (let m = 0; m < months && !s.dead; m++) {
              if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
              advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
              if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
            }
            const o = JSON.parse(JSON.stringify(s)); for (const p of o.people || []) { delete p.portrait33; delete p.appearance49; delete p.visual49; }
            return JSON.stringify(o);
          }, [cc, age, MONTHS]);
          await ctx.close();
          return { out, errors };
        };
        const a = await life(INDEX0), b = await life(strip(INDEX0));
        let at = -1; if (typeof a.out === 'string' && typeof b.out === 'string' && a.out !== b.out) { for (let i = 0; i < Math.min(a.out.length, b.out.length); i++) if (a.out[i] !== b.out[i]) { at = i; break; } }
        check(typeof a.out === 'string' && a.out === b.out, '8. ' + cc + ' с ' + age + ' лет, ' + MONTHS + ' мес.: без __prof491On s побайтово как без prof491*.js', at >= 0 ? a.out.slice(Math.max(0, at - 200), at + 200) + ' ||| ' + b.out.slice(Math.max(0, at - 200), at + 200) : (a.out && a.out.error) || (b.out && b.out.error) || '');
        check(!a.errors.length && !b.errors.length, '8. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors).slice(0, 3));
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

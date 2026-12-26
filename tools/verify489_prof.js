// Проверки сборки 489 «Профессии, шаг 4 — транспорт» (prof489-data.js, prof489.js; данные в словарях 290/295,
// skills318-data.js, practice343-data.js, injury315-data.js, fixes27577-data.js, mortality2581-data.js).
//   node tools/verify489_prof.js            — с индексом цен 294
//   INF=off node tools/verify489_prof.js    — без индекса
//   BASE=1 — index.html без prof489*.js: проверки нового поведения падают (так было до 489).
//   ONLY=0,2 — только эти разделы.
//  0. Подключение и данные. 1. Список профессий, направление «Транспорт», programs16 и работодатели городов — как без 489,
//  офлайн-откат. 2. Ворота: лётная школа и свидетельство, допуск к вождению, возраст, такси в России и Лондоне.
//  3. Признание 310. 4. Налёт пилота 305 — вторым пилотом. 5. Навыки, лестница, работодатели, практика, проекты, люди мира.
//  6. Вакансии и работа. 7. Без флага __prof489On под webdriver жизнь побайтово как без prof489*.js.
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof489(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['pilot', 'atc', 'aviationtech', 'traindriver', 'seafarer', 'busdriver', 'truckdriver', 'drivinginstructor', 'flightattendant', 'taxidriver'];
const NEW371 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof371-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 489, gender = 'f', index = INDEX, flag = false, months = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof489On = true; });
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
      return { id: 'v489-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd489-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof489*.js' : 'код: prof489*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof489-data.js'), j = order.indexOf('prof489.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof441.js', 'remote336-data.js', 'prof371.js', 'prof305.js', 'prof321.js', 'skills318.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'practice343.js', 'injury315.js', 'fixes27577.js', 'remote336.js', 'development22.js', 'fixes27524.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 15 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j, '0. prof489-data.js и prof489.js — после prof441 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      check(BASE || order[d - 1] === 'prof441.js' || /^prof48\d\.js$/.test(order[d - 1]), '0. сразу после prof441.js (или пачки 488)', order[d - 1]);
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof489.js', 'prof489-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 347), '0. имя кэша поднято (life-offline-317.347 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'skills318-data.js', 'practice343-data.js', 'fixes27577-data.js', 'injury315-data.js', 'mortality2581-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(489|49\\d|[5-9]\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof489-data\.js'/.test(D('tools/text_audit.py')), '0. prof489-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof489:\s*489/.test(D('tools/order_check.js')), '0. order_check: LATE.prof489');
      check(BASE || /verify489_prof/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify489');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      check(BASE || /prof489-data\.js/.test(D('tools/prof290_build.py')), '0. сборщик 290 читает prof489-data.js');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later && P290.profs[id].f === 'transport'), '0. словарь 290: 10 профессий «Транспорта» — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      check(BASE || !Object.values(P290.profs).some(p => p.f === 'transport' && p.later), '0. словарь 290: в «Транспорте» «позже» не осталось');
      const src = BASE ? '' : D('prof489.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof489-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || !/^(let|var) /m.test(D('prof489.js')) && !/^(let|var) /m.test(D('prof489-data.js')), '0. верхних let/var нет');
      check(BASE || /489/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Профессии, шаг 4 — транспорт с 489/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-489.txt')), '0. CLAUDE.md (верхняя строка и раздел), CHANGES-489.txt');
      check(BASE || /build414=\{name:'489'/.test(D('launch414-data.js')) || /build414=\{name:'(49\d|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 489');
      check(BASE || /\['489',/.test(D('ui453-data.js')), '0. «Что нового» — строка 489');
      const data = BASE ? null : eval(D('prof489-data.js').replace(/^'use strict';/, '') + ';({P:prof489Profs,L:prof489Ladder,O:prof489Org,C:circleProjects489,A:prof489Age,Dr:prof489Drive})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof489Profs — ровно 10 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id] && data.C[id] && data.C[id].length === 3 && data.A[id]), '0. у каждой — лестница, работодатель, три проекта у коллег и возраст');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q) && /fields16\.transport/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 10 и направление, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]] && (P290.specs[sk[id]].g || []).some(([g]) => g === id)), '0. skills318Prof: навык — специальность, которая выпускает профессию', NEW.filter(id => !sk[id]));
      const pr = eval(D('practice343-data.js').replace(/^'use strict';/, '') + ';practice343Profs');
      check(BASE || pr.taxidriver && pr.taxidriver.plat === 'only' && pr.drivinginstructor && pr.drivinginstructor.s.length === 12 && !pr.pilot && !pr.atc, '0. своя практика 343: такси через приложение и частный инструктор; пилот и диспетчер — нет');
      const inj = eval(D('injury315-data.js').replace(/^'use strict';/, '') + ';injury315Profs');
      check(BASE || inj.seafarer && inj.seafarer.k === 'heavy' && !inj.pilot, '0. травмы 315: моряк — тяжёлая работа');
      const mj = eval(D('mortality2581-data.js').replace(/^'use strict';/, '') + ';mortality2581Jobs');
      check(BASE || mj.includes('truckdriver') && mj.includes('seafarer') && mj.includes('taxidriver') && !mj.includes('pilot'), '0. опасная работа 258.1: дальнобойщик, моряк, такси; пилот коммерческих рейсов — нет');
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';({b:busProfs27577,k:busKinds27577})');
      check(BASE || NEW.every(id => Object.prototype.hasOwnProperty.call(bus.b, id)) && ['pilot', 'flightattendant', 'seafarer', 'truckdriver'].every(id => bus.b[id] === 'route') && bus.k.route && bus.b.taxidriver === 0, '0. рейсы 275.77: дальние рейсы у пилота, бортпроводника, моряка и водителя грузовика');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || '')));
      check(BASE || licN.length === 8 && licN.every(id => p295.license.profs[id] && /^[а-яё]/i.test(p295.license.profs[id].how)), '0. rules.json: экзамен на допуск у 8 профессий (названия по-русски)', licN);
      const courseN = NEW.filter(id => Object.values(P290.paths[id] || {}).some(r => /^course/.test(r.entry || '')));
      check(BASE || courseN.every(id => p295.course.profs[id]) && p295.course.profs.pilot.fee * p295.course.profs.pilot.months >= 2, '0. rules.json: курс у каждой профессии, куда идут через курс; лётная школа — дорогая', courseN.filter(id => !p295.course.profs[id]));
      const ccs = require('./lib/countries').ALL.slice();
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4891 });
      const B = await page(browser, { seed: 4891, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete'), prog: programs16.length, h, field: fields16.transport && fields16.transport.name, fields: Object.keys(fields16) };
      });
      const a = await get(A.pg), b = await get(B.pg);
      /* 440: пачка сервиса (prof440-data.js) встаёт позже, в конце списка — в сравнении её не считаем */
      const N440 = (() => { try { return new Set([...D('prof440-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })();
      for (const f of ['prof490-data.js', 'prof491-data.js', 'prof492-data.js']) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) N440.add(m[1]); } catch (e) {} } /* слияние: пачки после 489 встают за ней */
      a.ids = a.ids.filter(id => !N440.has(id)); b.ids = b.ids.filter(id => !N440.has(id));
      check(BASE || JSON.stringify(a.ids.slice(0, b.ids.length)) === JSON.stringify(b.ids) && JSON.stringify(a.ids.slice(b.ids.length)) === JSON.stringify(NEW), '1. 10 новых — в конце professions16, прежние id и порядок те же', a.ids.slice(-12));
      check(BASE || a.field === 'Транспорт' && a.fields[a.fields.length - 1] === 'transport' && JSON.stringify(a.fields.slice(0, -1)) === JSON.stringify(b.fields.filter(f => f !== 'transport')), '1. направление «Транспорт» — последним, прежние на месте', a.fields);
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 489', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 489', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('pilot') && profession16('pilot').field, all: NEWS.every(id => profession16(id) && profession16(id).title), fld: fields16.transport && fields16.transport.name }));
      check(sh.f === 'transport' && sh.all && sh.inList === 0 && sh.fld === 'Транспорт', '1. офлайн-откат: сборка без prof489*.js находит 10 профессий по id и направление (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4892, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        out.piRu = __why('pilot', 'ru');
        x.courses295 = ['pilot']; out.piC = __why('pilot', 'ru');
        const lq = licQuote295('pilot', 'ru'); out.lic = lq && { chance: lq.chance, how: lq.how };
        x.licenses = ['pilot:ru']; out.piL = __why('pilot', 'ru');
        const cq = courseQuote295 && courseQuote295('pilot', 'ru'); out.cq = cq && { fee: cq.fee, months: cq.months, cost: c().cost };
        x.courses295 = []; x.licenses = [];
        out.busNoDrive = __why('busdriver', 'ru');
        s.transport56 = s.transport56 || { version: 1, vehicles: [], offers: [], gifts: [], licenses: [], retry: {} };
        s.transport56.licenses = ['ru'];
        out.busDrive = __why('busdriver', 'ru');
        x.courses295 = ['busdriver']; x.licenses = ['busdriver:ru']; out.busAll = __why('busdriver', 'ru');
        out.taxiRu = __why('taxidriver', 'ru'); out.taxiUk = __why('taxidriver', 'uk');
        s.transport56.licenses = []; out.taxiNo = __why('taxidriver', 'ru');
        out.atc30 = __why('atc', 'ru'); s.age = 35; out.atc35 = __why('atc', 'ru'); out.fa35 = __why('flightattendant', 'ru'); s.age = 19; out.taxi19 = __why('taxidriver', 'ru'); s.age = 30;
        const need = jobNeed273('Нужен допуск к вождению в стране — автошкола', __vac('busdriver', 'ru'), profession16('busdriver'));
        out.need = need && need.fix && need.fix.label;
        out.cw = courseWhat295(profession16('pilot'));
        return out;
      });
      check(!r.error && r.piRu.some(w => /^Нужен курс «Лётная школа»/.test(w)) && !r.piRu.some(w => /колледж/.test(w)), '2. пилот в России — курс «Лётная школа» (без колледжа)', r.piRu);
      check(!r.error && r.piC.some(w => /^После курса — /.test(w)) && r.piL.length === 0 && r.lic && /медкомиссия/.test(r.lic.how), '2. пилот: после курса — медкомиссия и свидетельство, со свидетельством — можно', [r.piC, r.piL, r.lic]);
      check(!r.error && r.cq && r.cq.fee > r.cq.cost * 2 && r.cq.months >= 18, '2. лётная школа — дорогая и долгая', r.cq);
      check(!r.error && r.busNoDrive.includes('Нужен допуск к вождению в стране — автошкола') && !r.busDrive.includes('Нужен допуск к вождению в стране — автошкола') && r.busAll.length === 0, '2. водитель автобуса: без допуска к вождению — нельзя; с правами, курсом и категорией — можно', [r.busNoDrive, r.busDrive, r.busAll]);
      check(!r.error && r.taxiRu.length === 0 && r.taxiUk.some(w => /курс/.test(w)) && r.taxiNo.length > 0, '2. такси: в России — с правами сразу, в Лондоне — курс и лицензия, без прав — нельзя', [r.taxiRu, r.taxiUk, r.taxiNo]);
      check(!r.error && r.atc30.length === 0 && r.atc35.some(w => /^Набирают до 30 лет/.test(w)) && r.fa35.length === 0 && r.taxi19.some(w => /^С 21 года/.test(w)), '2. возраст: авиадиспетчер — до 30, бортпроводник в 35 — можно, такси — с 21', [r.atc30, r.atc35, r.fa35, r.taxi19]);
      check(!r.error && r.need === 'Автошкола', '2. карточка вакансии: кнопка «Автошкола»', r.need);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Признание 310 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4893, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        __dip({ field: 'transport', level: 'vocational', v295: 1, spec295: 'flight', v305: 1, country: 'pl' });
        out.pi = dipNeed310(profession16('pilot'), 'us');
        out.fa = dipNeed310(profession16('flightattendant'), 'us');
        return out;
      });
      check(!r.error && r.pi === null && r.fa === null, '3. диплом другой страны у пилота — экзамен в стране, без признания 310', r);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Налёт пилота 305 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4894, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        out.row = resid305.pilot && resid305.pilot.de && resid305.pilot.de.slice(0, 4);
        out.all = countriesOf().every(cc => resid305.pilot && resid305.pilot[cc]);
        x.courses295 = ['pilot']; x.licenses = ['pilot:de'];
        const n = need305(profession16('pilot'), 'de'); out.need = n && { m: n.m, left: n.left };
        x.view = { ...x.view, country: 'de', field: 'transport', format: 'office' }; x.marketKey = null; makeVacancies16();
        const v = x.vacancies.find(v => v.profession === 'pilot');
        out.v = v && { title: v.title, T: v.trainee305 && v.trainee305.t0, emp: v.employer };
        return out;
      });
      check(!r.error && r.all && r.row && r.row[0] === 24 && r.row[3] === 'before', '4. resid305: налёт пилота — во всех странах, 24 мес., свидетельство уже у второго пилота', r.row);
      check(!r.error && r.need && r.need.m === 24, '4. после лётной школы и свидетельства — сначала налёт', r.need);
      check(!r.error && r.v && r.v.title === 'Второй пилот' && r.v.T === 'Пилот', '4. вакансия пилота — «Второй пилот», потом «Пилот»', r.v);
      check(!r.error && r.v && /^Авиакомпания «/.test(r.v.emp || ''), '4. работодатель — авиакомпания', r.v);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, лестница, работодатели, практика, проекты, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4895, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.pilot && ladder27524.pilot[0], ladder27524.seafarer && ladder27524.seafarer[2], maxRank27524.taxidriver];
        out.proj = NEWS.every(id => typeof projectCatalog32[id] === 'string' && projectCatalog32[id].split('|').length === 3 && projectCatalog32[id].split('|').every(t => typeof projDone27522[t] === 'string'));
        const emp = { bad: [], n: 0 };
        for (const cc of countriesOf()) for (const id of NEWS) { const e = employerFor271(cc, cities[cc][0], id); emp.n++; if (!/ «.+»$/.test(e || '') || !e.startsWith(prof489Org[id].type)) emp.bad.push([cc, id, e]); }
        out.emp = emp;
        out.prac = practice343Profs.taxidriver && practice343Profs.taxidriver.t;
        out.head = head27524.transport; out.team = teamTemplates22.transport && teamTemplates22.transport.length; out.rem = remote336Types.fields.transport;
        out.pool = NEWS.map(id => adultJobEligible55(person('Друг', 35, 'f', s.country), profession16(id))).concat([npcEligible27(person('Друг', 35, 'm', s.country), profession16('busdriver'))]);
        const P = person('Друг', 35, 'f', s.country); P.age = 35; P.bio27 = { education: [] };
        out.fits = [npcFits489(P, profession16('busdriver'), { profession: 'warehouse' }), npcFits489(P, profession16('pilot'), { profession: 'warehouse' }), npcFits489(P, profession16('flightattendant'), { profession: 'engineer' }), npcFits489(P, profession16('flightattendant'), { profession: 'waiter' })];
        const Y = person('Друг', 19, 'm', s.country); Y.age = 19; out.young = npcFits489(Y, profession16('busdriver'), { profession: 'warehouse' });
        { const M = person('Мать', 50, 'f', s.country); M.age = 50; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'warehouse', title: 'Склад', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap489(M, job); s.clock.ticks = T0; if (job.profession !== 'warehouse') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'warehouse', title: 'Склад', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap489(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'warehouse') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        window.__prof489On = false; { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'warehouse', title: 'Склад', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap489(P, job); s.clock.ticks = T0; if (job.profession !== 'warehouse') k++; } out.noFlag = k; } window.__prof489On = true;
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad[0] === 'Командир воздушного судна' && r.lad[1] === 'Капитан' && r.lad[2] === 2, '5. лестница 275.24: командир, капитан, у такси — до второй ступени', r.lad);
      check(!r.error && r.proj, '5. проекты у коллег: три названия и итог у каждой');
      check(!r.error && r.emp.n >= 270 && !r.emp.bad.length, '5. работодатели: «Авиакомпания «…»», «Таксопарк «…»» по корням страны', r.emp && r.emp.bad.slice(0, 5));
      check(!r.error && r.prac === 'Такси через приложение' && r.head === 'Начальник службы' && r.team === 5 && r.rem === 'none', '5. практика 343, руководитель, отделы, удалёнки нет', [r.prac, r.head, r.team, r.rem]);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.fits[0] && !r.fits[1] && !r.fits[2] && r.fits[3] && r.young === false, '5. люди мира: со склада — в водители автобуса, в пилоты — нет; бортпроводник — из сервиса; за руль — с 21', [r.fits, r.young]);
      check(!r.error && r.mother === 0, '5. люди мира: мать героя не подменяется', r.mother);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.pilot && !r.swap.got.atc, '5. люди мира: подмена — около 3% новых работ, только подходящие', r.swap);
      check(!r.error && r.noFlag === 0, '5. под webdriver без __prof489On подмены нет', r.noFlag);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4896, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        s.transport56 = s.transport56 || { version: 1, vehicles: [], offers: [], gifts: [], licenses: [], retry: {} }; s.transport56.licenses = ['ru'];
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try { for (const id of NEWS) { route295(profession16(id), 'ru'); entry295(id, 'de'); jobEligibility16(__vac(id, 'ru')); } } finally { Math.random = R0; }
        out.rnd = n;
        x.view = { ...x.view, country: 'ru', field: 'transport', format: 'office' }; x.marketKey = null; makeVacancies16();
        out.board = [...new Set(x.vacancies.map(v => v.profession))];
        let v = x.vacancies.find(v => v.profession === 'taxidriver');
        if (!v) { v = __vac('taxidriver', 'ru'); x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a489', status: 'accepted', vacancy: v }); startJob16('a489');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary, emp: s.job.employer };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.taxidriver;
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('pilot', 'de'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        try { out.cat = typeof professionRows180 === 'function' ? 1 : 0; } catch (e) {}
        return out;
      });
      check(!r.error && r.rnd === 0, '6. ворота новых профессий не тратят Math.random', r.rnd);
      check(!r.error && NEW.filter(id => r.board.includes(id)).length >= 5, '6. направление «Транспорт»: вакансии новых профессий', r.board);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'taxidriver', '6. водитель такси в России с правами — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'taxidriver' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '6. месяцы работы — без NaN, стаж растёт', [r.after, r.exp, r.nan]);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '6. «Как стать» 321 — шаги у всех новых (de us ru kz), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Без флага — жизнь побайтово как без prof489*.js ----------
    if (want(7) && !BASE) {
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
          await det.install(ctx, { seed: 4897 });
          const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const out = await ev(pg, ([cc, age, months]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', 'Анна');
            if (window.__detBirth) __detBirth(4897);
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
        check(typeof a.out === 'string' && a.out === b.out, '7. ' + cc + ' с ' + age + ' лет, ' + MONTHS + ' мес.: без __prof489On s побайтово как без prof489*.js', at >= 0 ? a.out.slice(Math.max(0, at - 200), at + 200) + ' ||| ' + b.out.slice(Math.max(0, at - 200), at + 200) : (a.out && a.out.error) || (b.out && b.out.error) || '');
        check(!a.errors.length && !b.errors.length, '7. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors).slice(0, 3));
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

// Проверки сборки 441 «Профессии, шаг 4 — рабочие» (prof441-data.js, prof441.js; данные в словарях 290/295,
// skills318-data.js, practice343-data.js, injury315-data.js, fixes27577-data.js, emigr310-data.js).
//   node tools/verify441_prof.js            — с индексом цен 294
//   INF=off node tools/verify441_prof.js    — без индекса
//   BASE=1 — index.html без prof441*.js: проверки нового поведения падают (так было до 441).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики (--check, --audit 0), text_audit, без Math.random и
//     lookbehind, документы; данные навыков, практики, тяжёлой работы, командировок, мест без языка, курсов и допусков.
//  1. Список профессий: 16 новых — в конце professions16, прежние id и порядок те же; programs16 и работодатели
//     городов — как без 441; офлайн-откат (fixes27590-q.js) находит их по id.
//  2. Ворота 295 и «Где учиться»: сантехник с улицы в России, в США — курс и допуск; тракторист в России — курс и права;
//     столяр в Германии — колледж; старый диплом ремёсел — по прежним правилам; где учиться — в каждой стране.
//  3. Признание 310: диплом другой страны у «+ допуск» — экзамен, без 310; конструктор-модельер — признание.
//  4. Шахты и промыслы — не везде: вакансий шахтёра в Нидерландах нет, в России есть.
//  5. Навыки 318, лестница, работодатели 271, практика 343, проекты у коллег, люди мира (флаг __prof441On).
//  6. Вакансии и работа: строитель в России — месяцы работы без NaN; отрисовка не пишет; рынок и ворота не тратят
//     Math.random; «Как стать» 321 у всех новых.
//  7. Без флага __prof441On под webdriver жизнь побайтово как без prof441*.js (24 месяца, ru и de).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof441(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['seamstress', 'patternmaker', 'garmenttech', 'plumber', 'hvac', 'builder', 'finisher', 'carpenter', 'assembler', 'jeweler', 'tractor', 'farmhand', 'fisher', 'foodtech', 'oilop', 'miner'];
const NEW371 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof371-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 441, gender = 'f', index = INDEX, flag = false, months = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof441On = true; });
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
      return { id: 'v441-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd441-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof441*.js' : 'код: prof441*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof441-data.js'), j = order.indexOf('prof441.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof346.js', 'prof368.js', 'prof371.js', 'fixes369.js', 'prof305.js', 'prof321.js', 'skills318.js', 'emigr310.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'practice343.js', 'injury315.js', 'fixes27577.js', 'fixes27522.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 15 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.bad(order, j, k).every(f => ORD.major(f) >= 371 || /^fixes/.test(f)), '0. prof441-data.js и prof441.js — после пачек 346, 368, 371 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof441.js', 'prof441-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 301), '0. имя кэша поднято (life-offline-317.301 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'skills318-data.js', 'practice343-data.js', 'fixes27577-data.js', 'injury315-data.js', 'emigr310-data.js', 'fixes27590-q.js'])
        check(BASE || require('./lib/ver454').fv(INDEX0, f, 441), '0. ' + f + ' — ?v поднят'); // 541: «не меньше 441» (fixes27590-q.js уже 534)
      check(BASE || /LIVE_DATA = \{[^}]*'prof441-data\.js'/.test(D('tools/text_audit.py')), '0. prof441-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof441:\s*441/.test(D('tools/order_check.js')), '0. order_check: LATE.prof441');
      check(BASE || /verify441_prof[\s\S]*run bench/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify441 перед bench');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      check(BASE || /prof441-data\.js/.test(D('tools/prof290_build.py')), '0. сборщик 290 читает prof441-data.js');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later && P290.profs[id].f === 'trade'), '0. словарь 290: 16 рабочих профессий — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      check(BASE || !Object.values(P290.profs).some(p => p.f === 'trade' && p.later), '0. словарь 290: в «Ремёслах и производстве» «позже» не осталось', Object.entries(P290.profs).filter(([, p]) => p.f === 'trade' && p.later).map(([k]) => k));
      const src = BASE ? '' : D('prof441.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof441-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || !/^(let|var) /m.test(D('prof441.js')), '0. верхних let/var нет');
      check(BASE || /441/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Профессии, шаг 4 — рабочие с 441/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-441.txt')), '0. CLAUDE.md (верхняя строка и раздел), CHANGES-441.txt');
      check(BASE || /build414=\{name:'(?:4(4[1-9]|[5-9]\d)|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 441, кэш 317.301');
      const data = BASE ? null : eval(D('prof441-data.js').replace(/^'use strict';/, '') + ';({P:prof441Profs,L:prof441Ladder,O:prof441Org,C:circleProjects441,W:prof441Where})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof441Profs — ровно 16 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id] && data.C[id] && data.C[id].length === 3), '0. у каждой — лестница, работодатель и три проекта у коллег');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 16, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]] && (P290.specs[sk[id]].g || []).some(([g]) => g === id)), '0. skills318Prof: навык — специальность, которая выпускает профессию (перенос 318 не меняется)', NEW.filter(id => !sk[id]));
      const pr = eval(D('practice343-data.js').replace(/^'use strict';/, '') + ';practice343Profs');
      check(BASE || ['plumber', 'finisher', 'carpenter', 'seamstress', 'jeweler'].every(id => pr[id] && pr[id].u.length === 3 && pr[id].s.length === 12) && !pr.miner && !pr.oilop, '0. своя практика 343: сантехник, ремонт квартир, столяр, швея, ювелир — на себя; шахтёр и нефтяник — нет');
      const inj = eval(D('injury315-data.js').replace(/^'use strict';/, '') + ';injury315Profs');
      check(BASE || ['builder', 'finisher', 'carpenter', 'farmhand', 'fisher', 'miner', 'oilop'].every(id => inj[id] && inj[id].k === 'heavy') && !inj.jeweler && !inj.seamstress, '0. травмы 315: тяжёлая работа — стройка, ферма, море, шахта, промысел');
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';busProfs27577');
      check(BASE || NEW.every(id => Object.prototype.hasOwnProperty.call(bus, id)) && bus.hvac === 'site' && bus.builder === 0, '0. командировки 275.77: у всех новых записано, монтажник — выезды на объект');
      const em = eval(D('emigr310-data.js').replace(/^'use strict';/, '') + ';emigr310Cfg');
      check(BASE || ['builder', 'farmhand', 'assembler', 'seamstress'].every(id => em.lowProfs.includes(id)) && !em.lowProfs.includes('jeweler'), '0. эмиграция 310: работа «почти без языка» — стройка, ферма, сборка, швейный цех');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || JSON.stringify(licN.sort()) === JSON.stringify(['hvac', 'plumber', 'tractor']) && licN.every(id => p295.license.profs[id] && /^[а-яё]/i.test(p295.license.profs[id].how)), '0. rules.json: экзамен на допуск у сантехника, монтажника и тракториста (названия по-русски)', licN);
      const courseN = NEW.filter(id => Object.values(P290.paths[id] || {}).some(r => /^course/.test(r.entry || '')));
      check(BASE || courseN.every(id => p295.course.profs[id]), '0. rules.json: курс у каждой профессии, куда идут через курс', courseN.filter(id => !p295.course.profs[id]));
      const ccs = require('./lib/countries').KNOWN.slice(); /* 570 по проверке: страны реестра — и заводящиеся (pe) */
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
      check(BASE || Object.values(data.W).every(l => l.every(cc => ccs.includes(cc))), '0. prof441Where — только страны реестра');
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4411 });
      const B = await page(browser, { seed: 4411, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 */), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      /* 440: пачка сервиса (prof440-data.js) встаёт позже, в конце списка — в сравнении её не считаем */
      const N440 = (() => { const o = new Set(); for (const f of ['prof440-data.js', 'prof490-data.js' /* 490: следующая пачка */, 'prof492-data.js' /* 492 */]) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) o.add(m[1]); } catch (e) {} } return o; })();
      const N488 = (() => { try { return new Set([...D('prof488-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 488: силовые — сразу за 441, в сравнении не считаем */
      const N489 = (() => { try { return new Set([...D('prof489-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 489: пачка транспорта встаёт за 441 */
      const N491 = (() => { try { return new Set([...D('prof491-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 491: инженерия и наука — тоже за 441 */
      a.ids = a.ids.filter(id => !N440.has(id) && !N488.has(id) && !N489.has(id) && !N491.has(id)); b.ids = b.ids.filter(id => !N440.has(id) && !N488.has(id) && !N489.has(id) && !N491.has(id));
      check(BASE || JSON.stringify(a.ids.slice(0, b.ids.length)) === JSON.stringify(b.ids) && JSON.stringify(a.ids.slice(b.ids.length)) === JSON.stringify(NEW), '1. 16 новых — в конце professions16, прежние id и порядок те же', a.ids.slice(-18));
      check(BASE || JSON.stringify(b.ids.slice(-NEW371.length)) === JSON.stringify(NEW371) || b.ids.indexOf(NEW371[NEW371.length - 1]) < b.ids.length - 1, '1. прежние пачки — перед новыми', b.ids.slice(-4));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 441', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 441', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('miner') && profession16('miner').field, all: NEWS.every(id => profession16(id) && profession16(id).title) }));
      check(sh.f === 'trade' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof441*.js находит 16 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота 295 и «Где учиться» ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4412, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.plRu = __why('plumber', 'ru'); out.plUs = __why('plumber', 'us');
        path16().courses295 = ['plumber']; out.plUsC = __why('plumber', 'us'); path16().courses295 = [];
        const lq = licQuote295('plumber', 'us'); out.lic = lq && { chance: lq.chance, how: lq.how };
        out.trRu = __why('tractor', 'ru'); out.trUs = __why('tractor', 'us');
        out.caDe = __why('carpenter', 'de'); out.caRu = __why('carpenter', 'ru');
        out.miRu = __why('miner', 'ru'); out.miZa = __why('miner', 'za');
        out.ptRu = __why('patternmaker', 'ru');
        out.free = ['seamstress', 'builder', 'finisher', 'assembler', 'farmhand'].map(id => __why(id, 'ru').length);
        __dip({ field: 'trade', level: 'vocational' }); // старый диплом ремёсел (без v295)
        out.oldPt = (route295(profession16('patternmaker'), 'ru') || {}).path; out.oldPtWhy = __why('patternmaker', 'ru');
        path16().diplomas = []; __dip({ field: 'trade', level: 'vocational', v295: 1, spec295: 'sewing' });
        out.sewPt = __why('patternmaker', 'ru'); out.sewGt = __why('garmenttech', 'ru'); out.sewFt = __why('foodtech', 'ru');
        path16().diplomas = [];
        // «Где учиться»: у профессий с дипломом — программа в каждой стране, где по пути нужен колледж
        const noSchool = [], miss = [];
        for (const id of NEWS) { const p = profession16(id); if (!p.required) continue; for (const cc of countriesOf()) {
          const E = entry295(id, cc); if (!E || E.dip === null) continue;
          if (!needSpecs295(p, E).length && !(E.course && courseSpec295(p))) miss.push(id + '/' + cc);
          if (!E.course && !trainingPrograms68(id, cc).some(q => progOpens295(prog16(q.id), id, E))) noSchool.push(id + '/' + cc);
        } }
        out.noSchool = noSchool; out.miss = miss;
        return out;
      });
      check(!r.error && r.plRu.length === 0, '2. сантехник в России — с улицы', r.plRu);
      check(!r.error && r.plUs.some(w => /^Нужен курс/.test(w)) && r.plUsC.some(w => /^После курса — /.test(w)) && r.lic && r.lic.chance === .6, '2. сантехник в США: курс, потом экзамен на лицензию', [r.plUs, r.plUsC, r.lic]);
      check(!r.error && r.trRu.some(w => /^Нужен курс/.test(w)) && r.trUs.length === 0, '2. тракторист: в России — курс и права, в США — на ферме без прав', [r.trRu, r.trUs]);
      check(!r.error && r.caDe.some(w => /Обязателен диплом/.test(w)) && r.caRu.length === 0, '2. плотник-столяр: в Германии — колледж (Ausbildung), в России — учеником', [r.caDe, r.caRu]);
      check(!r.error && r.miRu.some(w => /^Нужен курс/.test(w)) && r.miZa.length === 0, '2. шахтёр: в России — профподготовка, в ЮАР — с улицы', [r.miRu, r.miZa]);
      check(!r.error && r.ptRu.some(w => /Обязателен диплом/.test(w) && /Швейн/i.test(w)), '2. конструктор-модельер — колледж «Швейное дело»', r.ptRu);
      check(!r.error && r.free.every(n => n === 0), '2. швея, строитель, отделочник, сборщик, работник фермы — с улицы', r.free);
      check(!r.error && r.oldPt === 'old' && r.oldPtWhy.length === 0, '2. старый диплом ремёсел — по прежним правилам (открывает)', [r.oldPt, r.oldPtWhy]);
      check(!r.error && r.sewPt.length === 0 && r.sewGt.length === 0 && r.sewFt.length > 0, '2. колледж «Швейное дело» — конструктор-модельер и технолог; пищевого технолога — нет', [r.sewPt, r.sewGt, r.sewFt]);
      check(!r.error && !r.miss.length, '2. у каждой профессии с дипломом есть специальность или курс', r.miss && r.miss.slice(0, 8));
      check(!r.error && !r.noSchool.length, '2. «Где учиться» в каждой стране находит программу нужной специальности', r.noSchool && r.noSchool.slice(0, 12));
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Признание 310 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4413, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        __dip({ field: 'trade', level: 'vocational', v295: 1, spec295: 'plumbing', v305: 1, country: 'pl' });
        out.pl = dipNeed310(profession16('plumber'), 'us');
        s.country = 'nl'; path16().diplomas = [];
        __dip({ field: 'trade', level: 'vocational', v295: 1, spec295: 'sewing', v305: 1, country: 'pl' });
        const d = dipNeed310(profession16('patternmaker'), 'nl'); out.pt = d && d.kind;
        return out;
      });
      check(!r.error && r.pl === null, '3. польский диплом сантехника в США — экзамен на лицензию, без признания 310', r);
      check(!r.error && r.pt === 'recog', '3. конструктор-модельер с дипломом другой страны — признание 310', r.pt);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Шахты и промыслы — не везде ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4414, country: 'nl' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        const board = cc => { const seen = new Set(); for (let t = 0; t < 40; t++) { s.clock.ticks += 3; x.view = { ...x.view, country: cc, field: 'trade', format: 'office' }; x.marketKey = null; makeVacancies16(); for (const v of x.vacancies) seen.add(v.profession); } return [...seen]; };
        out.nl = board('nl'); out.ru = board('ru');
        return out;
      });
      check(!r.error && !r.nl.includes('miner') && !r.nl.includes('oilop') && r.nl.some(p => NEW.includes(p)), '4. Нидерланды: вакансий шахтёра и нефтяника нет, другие рабочие есть', r.nl);
      check(!r.error && r.ru.includes('miner') && r.ru.includes('oilop'), '4. Россия: шахтёр и оператор нефтедобычи — в вакансиях', r.ru);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, лестница, работодатели, практика, проекты, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4415, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.plumber && ladder27524.plumber[2], ladder27524.miner && ladder27524.miner[2], maxRank27524.builder];
        out.proj = NEWS.every(id => typeof projectCatalog32[id] === 'string' && projectCatalog32[id].split('|').length === 3 && projectCatalog32[id].split('|').every(t => typeof projDone27522[t] === 'string'));
        const emp = { n: 0, bad: [], cities: 0, own: {} };
        for (const cc of countriesOf()) for (const city of cities[cc]) {
          const ro = orgRoster271(cc, city); if (!ro) continue; emp.cities++;
          for (const id of NEWS) {
            const p = profession16(id), q = orgPrefs271(p), e = employerFor271(cc, city, id); emp.n++;
            const names = (ro.byField[p.field] || []).map(x => x.name);
            const own = (ro.byField[p.field] || []).filter(x => q.own && q.own.test(x.type)).map(x => x.name);
            if (own.includes(e)) emp.own[id] = (emp.own[id] || 0) + 1;
            if (!names.includes(e) || own.length && !own.includes(e)) emp.bad.push([cc, city, id, e]);
          }
        }
        out.emp = emp;
        out.prac = practice343Profs.plumber && practice343Profs.plumber.t;
        out.pracRu = typeof why343 === 'function' ? why343('plumber') : null; // с улицы в России — можно сразу
        out.pracJw = typeof why343 === 'function' ? why343('jeweler') : null; // ювелиру нужен курс
        // люди мира
        out.pool = NEWS.map(id => adultJobEligible55(person('Друг', 35, 'f', s.country), profession16(id))).concat([npcEligible27(person('Друг', 35, 'm', s.country), profession16('builder'))]);
        const P = person('Друг', 35, 'f', s.country); P.bio27 = { education: [] };
        out.fitsTrade = ['seamstress', 'builder', 'tractor', 'patternmaker', 'miner'].map(id => npcFits441(P, profession16(id), { profession: 'welder' }));
        out.fitsLow = [npcFits441(P, profession16('builder'), { profession: 'warehouse' }), npcFits441(P, profession16('builder'), { profession: 'surgeon' }), npcFits441(P, profession16('tractor'), { profession: 'warehouse' })];
        const N = person('Друг', 35, 'm', 'nl'); N.country = 'nl'; N.bio27 = { education: [] };
        out.fitsNl = npcFits441(N, profession16('miner'), { profession: 'welder' });
        const sw = programs16.find(q => q.country === s.country && q.level === 'vocational' && specialty290(q) === 'sewing');
        out.sw = !!sw;
        if (sw) { const Q = person('Друг', 35, 'f', s.country); Q.bio27 = { education: [{ program: sw.id, field: 'trade', level: 'vocational', year: s.year }] }; out.fitsSw = [npcFits441(Q, profession16('patternmaker'), { profession: 'teacher' }), npcFits441(Q, profession16('foodtech'), { profession: 'teacher' })]; }
        { const M = person('Мать', 50, 'f', s.country); M.bio27 = { education: [] }; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap441(M, job); s.clock.ticks = T0; if (job.profession !== 'welder') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw2 = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap441(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'welder') { sw2++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw2 / n, got };
        { const job = { profession: 'guardianship', title: 'Специалист опеки', incomeRatio: 1, months: 0 }; let k = 0;
          for (let t = 0; t < 400; t++) { const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap441(P, job); s.clock.ticks = T0; if (job.profession !== 'guardianship') k++; } out.after371 = k; }
        window.__prof441On = false; { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'welder', title: 'Сварщик', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap441(P, job); s.clock.ticks = T0; if (job.profession !== 'welder') k++; } out.noFlag = k; } window.__prof441On = true;
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad[0] === 'Бригадир сантехников' && r.lad[1] === 'Горный мастер' && r.lad[2] === 3, '5. лестница 275.24: названия ступеней, у строителя — до третьей', r.lad);
      check(!r.error && r.proj, '5. проекты у коллег: три названия и итог у каждой новой профессии');
      check(!r.error && r.emp.n === r.emp.cities * 16 && r.emp.cities >= 180 && !r.emp.bad.length, '5. работодатели: новые профессии — в организациях ремёсел, своё место — где оно есть', r.emp && r.emp.bad.slice(0, 5));
      check(!r.error && r.emp.own.seamstress > 100 && r.emp.own.assembler > 100, '5. работодатели: швея и сборщик — в цехе (своё место в наборе городов почти везде; у остальных — ближайшее место ремёсел)', r.emp && r.emp.own);
      check(!r.error && r.prac === 'Сантехник по вызову' && r.pracRu === '' && r.pracJw, '5. своя практика 343: сантехник по вызову — сразу, ювелиру — после курса', [r.prac, r.pracRu, r.pracJw]);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.fitsTrade[0] && r.fitsTrade[1] && r.fitsTrade[2] && !r.fitsTrade[3] && r.fitsTrade[4] && r.fitsNl === false, '5. люди мира: из ремёсел — швея, строитель, тракторист (курс), шахтёр; конструктор-модельер без колледжа — нет; шахтёр в Нидерландах — нет', [r.fitsTrade, r.fitsNl]);
      check(!r.error && r.fitsLow[0] && !r.fitsLow[1] && !r.fitsLow[2], '5. люди мира: со склада — на стройку можно, хирургу — нет, трактористу без курса — нет', r.fitsLow);
      check(!r.error && (!r.sw || r.fitsSw[0] && !r.fitsSw[1]), '5. люди мира: выпускник «Швейного дела» — конструктор-модельер, пищевым технологом — нет', [r.sw, r.fitsSw]);
      check(!r.error && r.mother === 0, '5. люди мира: мать героя не подменяется', r.mother);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.patternmaker && r.after371 === 0, '5. люди мира: подмена — около 3% новых работ, только подходящие, работа пачки 371 не подменяется', [r.swap, r.after371]);
      check(!r.error && r.noFlag === 0, '5. под webdriver без __prof441On подмены нет', r.noFlag);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4416, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          for (const id of NEWS) { route295(profession16(id), 'ru'); route295(profession16(id), 'us'); entry295(id, 'de'); }
          uniSpecialties290(universities16.find(u => u.country === 'ru').id, 'trade');
        } finally { Math.random = R0; }
        out.rnd = n;
        x.view = { ...x.view, country: 'ru', field: 'trade', format: 'office' }; x.marketKey = null; makeVacancies16();
        let v = x.vacancies.find(v => v.profession === 'builder');
        if (!v) { v = __vac('builder', 'ru'); v.salary = vacancyWage97 ? Math.round(vacancyWage97('ru', cities.ru[0]) * .85) : 1000; x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a441', status: 'accepted', vacancy: v }); startJob16('a441');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.builder;
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('plumber', 'us'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        return out;
      });
      check(!r.error && r.rnd === 0, '6. ворота новых профессий и «где учиться» не тратят Math.random', r.rnd);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'builder', '6. рабочий-строитель в России — с улицы, вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'builder' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '6. месяцы работы — без NaN, стаж в профессии растёт', [r.after, r.exp, r.nan]);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '6. «Как стать» 321 — шаги у всех новых профессий (de us ru kz), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Без флага — жизнь побайтово как без prof441*.js ----------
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
          await det.install(ctx, { seed: 4417 });
          const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const out = await ev(pg, ([cc, age, months]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', 'Анна');
            if (window.__detBirth) __detBirth(4417);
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
        check(typeof a.out === 'string' && a.out === b.out, '7. ' + cc + ' с ' + age + ' лет, ' + MONTHS + ' мес.: без __prof441On s побайтово как без prof441*.js', at >= 0 ? a.out.slice(Math.max(0, at - 200), at + 200) + ' ||| ' + b.out.slice(Math.max(0, at - 200), at + 200) : (a.out && a.out.error) || (b.out && b.out.error) || '');
        check(!a.errors.length && !b.errors.length, '7. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors).slice(0, 3));
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

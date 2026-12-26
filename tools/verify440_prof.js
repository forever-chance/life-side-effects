// Проверки сборки 440 «Профессии, шаг 4 — сервис» (prof440-data.js, prof440.js; данные в словарях 290/295,
// skills318-data.js, practice343-data.js, fixes27577-data.js, офлайн-откат fixes27590-q.js).
//   node tools/verify440_prof.js            — с индексом цен 294
//   INF=off node tools/verify440_prof.js    — без индекса
//   BASE=1 — index.html без prof440*.js: проверки нового поведения падают (так было до 440).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики (--check, --audit 0), text_audit, order_check, без
//     Math.random и lookbehind, документы, данные пачки.
//  1. Список профессий: 16 новых — в конце professions16 после пачки 371; programs16 и работодатели городов — как
//     без 440; офлайн-откат находит профессии по id.
//  2. Ворота: с улицы — без диплома; курс — «Нужен курс», после курса — открыто; допуск в США; стаж шефа (305);
//     диплом другой страны у «+ допуск» — экзамен без признания 310; бармен в США — с 21 года.
//  3. Люди мира: без __prof440On под webdriver — жизнь побайтово как без подмены; с флагом — подмена ~3%, только
//     подходящие, родители героя — нет; пул выбора работы новых профессий не берёт.
//  4. Навыки 318, лестница, работодатели 271, практика 343, командировки, проекты у коллег.
//  5. Вакансии и работа: официант — месяцы без NaN; отрисовка не пишет; рынок и ворота не тратят Math.random;
//     «Как стать» 321 у всех новых (de us ru kz).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof440(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['chef', 'fastfood', 'pastrychef', 'waiter', 'bartender', 'restmanager', 'travelmanager', 'guide', 'cosmetologist', 'manicurist', 'makeupartist', 'stylist', 'florist', 'eventplanner', 'callcenter', 'fitness'];
const NEW371 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof371-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 440, gender = 'f', index = INDEX, flag = false, startAge = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof440On = true; });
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
  await pg.evaluate(([seed, country, gender, startAge]) => {
    try { localStorage.clear(); } catch (e) {}
    s = null; intro();
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', startAge); set('gender', gender); set('name', '');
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
      return { id: 'v440-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd440-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender, startAge]);
  return { pg, ctx, errors };
}


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof440*.js' : 'код: prof440*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof440-data.js'), j = order.indexOf('prof440.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof346.js', 'prof368.js', 'prof371.js', 'fixes373.js', 'prof305.js', 'prof321.js', 'skills318.js', 'emigr310.js', 'employers271.js', 'unis2791.js', 'practice343.js', 'content32.js', 'fork439.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 13 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, f90) /* за fixes27590* — файлы «Масла» 393 */, '0. prof440-data.js и prof440.js — после пачек 346/368/371 и прежних файлов, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof440.js', 'prof440-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 300), '0. имя кэша поднято (life-offline-317.300 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'skills318-data.js', 'practice343-data.js', 'fixes27577-data.js', 'fixes27590-q.js', 'launch414-data.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(4[4-9]\\d|[5-9]\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof440-data\.js'/.test(D('tools/text_audit.py')), '0. prof440-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof440:\s*440/.test(D('tools/order_check.js')), '0. order_check: LATE.prof440');
      check(BASE || /verify440_prof[\s\S]*run bench/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify440 перед bench');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later && P290.profs[id].f === 'service'), '0. словарь 290: 16 профессий сервиса — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      check(BASE || !Object.values(P290.profs).some(p => p.f === 'service' && p.later), '0. в «Сервисе» не осталось «появится позже»');
      const src = BASE ? '' : D('prof440.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof440-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || src && !/^(let|var) /m.test(src), '0. без верхних let/var (проба 351)');
      check(BASE || /(Текущая сборка —|до неё) 440/.test(D('docs/CLAUDE-full.md')) && /Профессии, шаг 4 — сервис с 440/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-440.txt')), '0. CLAUDE.md, CHANGES-440.txt');
      check(BASE || /name:'(?:4(4\d|[5-9]\d)|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 440');
      const data = BASE ? null : eval(D('prof440-data.js').replace(/^'use strict';/, '') + ';({P:prof440Profs,L:prof440Ladder,O:prof440Org,C:circleProjects440})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof440Profs — ровно 16 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.L[id].length === 3 && data.O[id] && data.C[id] && data.C[id].length === 3), '0. у каждой — лестница, работодатель и три проекта у коллег');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 16, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]]), '0. skills318Prof: навык у каждой новой профессии', NEW.filter(id => !sk[id]));
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || JSON.stringify(licN) === JSON.stringify(['guide', 'cosmetologist', 'manicurist']) && licN.every(id => p295.license.profs[id]), '0. rules.json: экзамен на допуск у гида, косметолога, мастера маникюра', licN);
      const courseN = NEW.filter(id => P290.profs[id].e === 'course');
      check(BASE || courseN.length === 8 && courseN.every(id => p295.course.profs[id] && p295.course.profs[id].months > 0), '0. rules.json: курс у каждой профессии «курс»', courseN.filter(id => !p295.course.profs[id]));
      const ccs = require('./lib/countries').ALL.slice();
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
      check(BASE || P290.paths.bartender.us.minAge === 21 && P290.paths.bartender.de.minAge === 18, '0. бармен: с 18 лет, в США — с 21');
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';busProfs27577');
      check(BASE || NEW.every(id => id in bus) && bus.travelmanager === 'client' && bus.waiter === 0, '0. командировки 275.77: у каждой новой есть строка');
      const pr = eval(D('practice343-data.js').replace(/^'use strict';/, '') + ';practice343Profs');
      check(BASE || ['manicurist', 'cosmetologist', 'makeupartist', 'stylist', 'fitness', 'guide'].every(id => pr[id] && pr[id].s.length === 12), '0. своя практика 343: шесть профессий сервиса');
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4401 });
      const B = await page(browser, { seed: 4401, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 */), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      const base = b.ids.filter(id => !NEW.includes(id));
      /* 441: пачка рабочих (prof441-data.js) встаёт сразу за 371 — для «371 прямо перед новыми» её не считаем */
      const N441 = (() => { const o = new Set(); for (const f of ['prof441-data.js', 'prof490-data.js' /* 490 */, 'prof492-data.js' /* 492 */]) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) o.add(m[1]); } catch (e) {} } return o; })();
      const N488 = (() => { try { return new Set([...D('prof488-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 488: силовые — сразу за 441 */
      const N489 = (() => { try { return new Set([...D('prof489-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 489: пачка транспорта встаёт за 441 */
      const N491 = (() => { try { return new Set([...D('prof491-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 491: инженерия и наука — тоже за 441 */
      const base371 = base.filter(id => !N441.has(id) && !N488.has(id) && !N489.has(id) && !N491.has(id));
      check(BASE || JSON.stringify(a.ids.slice(0, base.length)) === JSON.stringify(base) && JSON.stringify(a.ids.slice(base.length)) === JSON.stringify(NEW), '1. 16 новых — в конце professions16 (после пачки 371), прежние id и порядок те же', a.ids.slice(-4));
      check(BASE || JSON.stringify(base371.slice(-NEW371.length)) === JSON.stringify(NEW371), '1. пачка 371 — прямо перед новыми', base371.slice(-3));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 440', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 440', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('florist') && profession16('florist').field, all: NEWS.every(id => profession16(id) && profession16(id).title), rem: profession16('callcenter') && profession16('callcenter').remote }));
      check(sh.f === 'service' && sh.all && sh.inList === 0 && sh.rem === true, '1. офлайн-откат: сборка без prof440*.js находит 16 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4402, country: 'de' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.street = {}; for (const id of ['waiter', 'fastfood', 'bartender', 'travelmanager', 'eventplanner', 'callcenter']) out.street[id] = __why(id, 'de');
        out.r295 = ['waiter', 'callcenter', 'chef'].map(id => route295(profession16(id), 'de'));
        out.manNo = __why('manicurist', 'de');
        path16().courses295 = ['manicurist']; out.manYes = __why('manicurist', 'de');
        const cq = courseQuote295('manicurist', 'de'); out.cq = cq && { months: cq.months };
        out.manUs = __why('manicurist', 'us');
        const lq = licQuote295('manicurist', 'us'); out.lic = lq && { chance: lq.chance, how: lq.how };
        path16().courses295 = [];
        out.guideIt = entry295('guide', 'it'); out.guideDe = entry295('guide', 'de');
        // стаж шефа — только в жизнях с 305 (новая жизнь)
        out.life305 = !!(s.prof305 && s.prof305.life);
        out.chefNo = __why('chef', 'de');
        path16().experience.jobs = { ...(path16().experience.jobs || {}), cook16: 61 }; out.chefYes = __why('chef', 'de');
        path16().experience.jobs = {}; out.restNo = __why('restmanager', 'de');
        path16().experience.jobs.waiter = 25; out.restYes = __why('restmanager', 'de');
        // бармен в США — с 21
        const a0 = s.age; s.age = 19; out.barUs = __why('bartender', 'us'); out.barDe = __why('bartender', 'de'); s.age = a0;
        // диплом другой страны у «+ допуск» — экзамен, без признания 310
        __dip({ field: 'service', level: 'vocational', v295: 1, spec295: 'cosmetology', country: 'de' });
        out.need310 = typeof dipNeed310 === 'function' ? dipNeed310(profession16('cosmetologist'), 'us') : 'none';
        out.need310de = typeof dipNeed310 === 'function' ? dipNeed310(profession16('cosmetologist'), 'de') : 'none';
        out.fitPe = (() => { path16().diplomas = []; __dip({ field: 'education', level: 'vocational', v295: 1, spec295: 'pe', country: 'de' }); return __why('fitness', 'de'); })();
        return out;
      });
      check(BASE || !r.error && Object.values(r.street).every(w => w.length === 0), '2. профессии «с улицы» — без диплома и допуска', r.street);
      check(BASE || !r.error && r.r295.every(x => !x), '2. ворот 295 у «с улицы» и «после опыта» нет', r.r295);
      check(BASE || !r.error && r.manNo.some(w => /^Нужен курс/.test(w)) && r.manYes.length === 0 && r.cq && r.cq.months === 2, '2. мастер маникюра: курс (2 мес.) открывает', [r.manNo, r.manYes, r.cq]);
      check(BASE || !r.error && r.manUs.some(w => /лицензи/i.test(w)) && r.lic && r.lic.chance === .88, '2. США: после курса — экзамен на лицензию мастера маникюра', [r.manUs, r.lic]);
      check(BASE || !r.error && r.guideIt && r.guideIt.lic && r.guideDe && !r.guideDe.lic, '2. гид: лицензия в Италии, в Германии — без', [r.guideIt, r.guideDe]);
      check(BASE || !r.error && r.life305 && r.chefNo.some(w => /стаж/i.test(w)) && r.chefYes.length === 0, '2. шеф-повар — пять лет поваром (305)', [r.chefNo, r.chefYes]);
      check(BASE || !r.error && r.restNo.some(w => /стаж/i.test(w)) && r.restYes.length === 0, '2. управляющий рестораном — два года в зале, на кухне или в гостинице', [r.restNo, r.restYes]);
      check(BASE || !r.error && r.barUs.some(w => /21/.test(w)) && !r.barDe.some(w => /С \d/.test(w)), '2. бармен в США — с 21 года, в Германии в 19 — можно', [r.barUs, r.barDe]);
      check(BASE || !r.error && r.need310 === null, '2. диплом Германии у косметолога в США — экзамен на допуск, без признания 310', r.need310);
      check(BASE || !r.error && Array.isArray(r.fitPe) && r.fitPe.length === 0, '2. фитнес-тренер: диплом колледжа «Физкультура и спорт» открывает (словарь 290 — выпускает и фитнес-тренера)', r.fitPe);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Люди мира ----------
    if (want(3)) {
      // Под webdriver без __prof440On подмены нет: жизнь та же, что без подмены (npcSwap440 не зовётся).
      const lifeOf = async (o) => {
        const P = await page(browser, { seed: 4403, country: 'ru', ...o });
        const v = await ev(P.pg, () => {
          s.clock.running = false;
          for (let i = 0; i < 36; i++) __month();
          const jobs = []; for (const p of s.people || []) { const j = p.bio27?.job || p.agency55?.job; if (j && NEWS.includes(j.profession)) jobs.push(j.profession); }
          return { js: JSON.stringify((s.people || []).map(p => [p.id, p.occupation, (p.bio27?.job || p.agency55?.job || {}).profession || null])), jobs, all: JSON.stringify(s) };
        });
        await P.ctx.close(); return v;
      };
      const a = await lifeOf({}), c = await lifeOf({ index: INDEX0.replace(/<script src="prof440\.js[^"]*"><\/script>/, '') });
      const a5 = await lifeOf({ startAge: '5' }), z = await lifeOf({ index: strip(INDEX0), startAge: '5' });
      /* у взрослого героя без диплома фоновый поиск 299 идёт в «Сервисе» — рынок с новыми профессиями другой (так и нужно); ребёнок рынка не трогает */
      check(BASE || !a5.error && a5.all === z.all, '3. под webdriver без __prof440On — сохранение побайтово как без файлов 440 (герой с 5 лет, 36 мес.)', (() => { const x = a5.all || '', y = z.all || ''; let i = 0; while (i < x.length && x[i] === y[i]) i++; return [x.length, y.length, x.slice(Math.max(0, i - 300), i + 200), '|||', y.slice(Math.max(0, i - 300), i + 200)]; })());
      check(BASE || !a.error && a.js === c.js && !a.jobs.length, '3. под webdriver без __prof440On — люди мира как без кода 440 (36 мес.)', [a.jobs, a.js && c.js && a.js.length]);
      const { pg, ctx, errors } = await page(browser, { seed: 4404, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const P = person('Друг', 30, 'f', s.country); P.bio27 = P.bio27 || {}; P.bio27.skill = 90; P.bio27.education = [];
        out.pool = NEWS.map(id => adultJobEligible55(P, profession16(id))).concat([npcEligible27(P, profession16('waiter'))]);
        out.fits = {}; for (const id of NEWS) out.fits[id] = npcFits440(P, profession16(id), { profession: 'barista' });
        out.fitsFar = NEWS.filter(id => npcFits440(P, profession16(id), { profession: 'surgeon' }));
        const cos = programs16.find(q => q.country === s.country && typeof specialty290 === 'function' && specialty290(q) === 'cosmetology' && q.level === 'vocational');
        out.cosProg = !!cos;
        { const M = person('Мать', 50, 'f', s.country); M.bio27 = { education: [] }; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'barista', title: 'Бариста', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap440(M, job); s.clock.ticks = T0; if (job.profession !== 'barista') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'barista', title: 'Бариста', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap440(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'barista') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        { const job = { profession: 'guardianship', title: 'Специалист опеки', incomeRatio: 1, months: 0 }; let k = 0;
          for (let t = 0; t < 400; t++) { const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap440(P, job); s.clock.ticks = T0; if (job.profession !== 'guardianship') k++; } out.after371 = k; }
        window.__prof440On = false;
        { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'barista', title: 'Бариста', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap440(P, job); s.clock.ticks = T0; if (job.profession !== 'barista') k++; } out.off = k; }
        return out;
      }).catch(e => ({ error: String(e) }));
      check(BASE || !r.error && r.pool.every(x => x === false), '3. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(BASE || !r.error && r.fits.waiter && r.fits.florist && !r.fits.chef && !r.fits.restmanager, '3. люди мира: из сервиса — любая новая, кроме шеф-повара и управляющего (им нужен стаж)', r.fits);
      check(BASE || !r.error && r.fitsFar.length === 0, '3. люди мира: хирург без диплома сервиса в официанты не уходит', r.fitsFar);
      check(BASE || !r.error && r.mother === 0, '3. мать героя не подменяется', r.mother);
      check(BASE || !r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.chef && r.after371 === 0, '3. подмена — около 3% новых работ, только подходящие, работа пачки 371 не подменяется', [r.swap, r.after371]);
      check(BASE || !r.error && r.off === 0, '3. под webdriver без __prof440On подмены нет', r.off);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Навыки, лестница, работодатели, практика, проекты ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4405, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.waiter && ladder27524.waiter[1], ladder27524.fitness && ladder27524.fitness[2]];
        const emp = { n: 0, bad: [], cities: 0, nul: [] };
        for (const cc of countriesOf()) for (const city of cities[cc]) {
          const ro = orgRoster271(cc, city); if (!ro) continue; emp.cities++;
          for (const id of NEWS) { const e = employerFor271(cc, city, id); emp.n++; if (!e) emp.nul.push([cc, city, id]); }
        }
        out.emp = emp;
        out.alt = employerFor271('ru', cities.ru[0], 'fitness');
        out.proj = NEWS.filter(id => !(projectCatalog32[id] && projectCatalog32[id].split('|').length === 3));
        out.done = NEWS.every(id => projectCatalog32[id].split('|').every(t => typeof projDone27522 !== 'object' || projDone27522[t]));
        out.prac = practice343Profs.manicurist && practice343Profs.manicurist.t;
        out.pracNo = typeof why343 === 'function' ? why343('manicurist') : null;
        path16().courses295 = ['manicurist'];
        out.pracYes = typeof why343 === 'function' ? why343('manicurist') : null;
        path16().courses295 = [];
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '4. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '4. profLevel318 считается у новых', r.lvl);
      check(BASE || !r.error && r.lad[0] === 'Метрдотель' && r.lad[1] === 'Управляющий фитнес-клубом', '4. лестница 275.24: названия ступеней', r.lad);
      check(BASE || !r.error && r.emp.cities >= 180 && !r.emp.nul.length, '4. работодатели: у каждой новой — организация в каждом городе', r.emp && r.emp.nul.slice(0, 5));
      check(BASE || !r.error && r.proj.length === 0 && r.done, '4. проекты у коллег: три названия и итоги у каждой новой', r.proj);
      check(BASE || !r.error && r.prac === 'Мастер маникюра на дому' && r.pracNo && r.pracYes === '', '4. своя практика 343: мастер маникюра — после курса', [r.prac, r.pracNo, r.pracYes]);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Вакансии и работа ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4406, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          for (const id of NEWS) { route295(profession16(id), 'ru'); jobEligibility16(__vac(id, 'ru')); }
        } finally { Math.random = R0; }
        out.rnd = n;
        x.view = { ...x.view, country: 'ru', field: 'service' }; x.marketKey = null; makeVacancies16();
        out.service = x.vacancies.map(v => v.profession);
        let v = x.vacancies.find(v => v.profession === 'waiter');
        if (!v) { v = __vac('waiter', 'ru'); v.salary = vacancyWage97 ? Math.round(vacancyWage97('ru', cities.ru[0]) * .65) : 1000; x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a440', status: 'accepted', vacancy: v }); startJob16('a440');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.waiter;
        out.proj = (() => { try { return projectOptions32(); } catch (e) { return String(e); } })();
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('chef', 'de'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        return out;
      });
      check(!r.error && r.rnd === 0, '5. ворота новых профессий не тратят Math.random', r.rnd);
      check(BASE || !r.error && r.service.some(id => NEW.includes(id)), '5. на рынке сервиса — новые профессии', r.service);
      check(BASE || !r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'waiter', '5. официант: с улицы вышли на работу', r);
      check(!r.error && r.renderSame, '5. отрисовка ничего не пишет');
      check(BASE || !r.error && r.after && r.after.pid === 'waiter' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '5. месяцы работы — без NaN, стаж в профессии растёт', [r.after, r.exp, r.nan]);
      check(BASE || !r.error && /винной карте/.test(JSON.stringify(r.proj)), '5. «Дополнительный проект» официанта — свои названия, не заглушка', r.proj);
      check(BASE || !r.error && !r.steps.length && !r.stepErr.length && r.menu, '5. «Как стать» 321 — шаги у всех новых профессий (de us ru kz), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

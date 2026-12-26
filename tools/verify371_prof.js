// Проверки сборки 371 «Профессии, шаг 4 — пачка 3» (prof371-data.js, prof371.js; данные в словарях 290/295,
// prof305-data.js, skills318-data.js, pedagogy319-data.js, practice343-data.js, fixes27577-data.js).
//   node tools/verify371_prof.js            — с индексом цен 294
//   INF=off node tools/verify371_prof.js    — без индекса
//   BASE=1 — index.html без prof371*.js: проверки нового поведения падают (так было до 371).
//   ONLY=0,2 — только эти разделы.
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики (--check, --audit 0), text_audit, order_check, без
//     Math.random и lookbehind, документы; три новые специальности словаря 290.
//  1. Список профессий: 4 новых — в конце professions16 после пачки 368, прежние id и порядок те же; programs16 и
//     работодатели городов — как без 371; офлайн-откат (fixes27590-q.js) находит 4 профессии по id.
//  2. Ворота 295: старый диплом педагогики — тьютору и социальному педагогу да, школьному психологу нет; старый диплом
//     ухода — опеке нет, старый диплом соцработы — да; магистратура психологии — школьный психолог в Германии;
//     социальная педагогика — опека в России; курс тьютора в Британии; HCPC.
//  3. Стажировка 305: школьный психолог в США — интернатура; старый диплом не освобождает.
//  4. Признание 310: диплом другой страны у «+ допуск» — экзамен, без 310; тьютор — признание 310.
//  5. Навыки 318, педагогика 319, лестница, работодатели 271, практика 343, командировки, люди мира.
//  6. Вакансии и работа: опека в России — месяцы работы без NaN; отрисовка не пишет; рынок и ворота не тратят
//     Math.random; «Как стать» 321 у всех новых (de us ru kz).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof371(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['inclusiontutor', 'schoolpsych', 'socialpedagogue', 'guardianship'];
const NEW368 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof368-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 371, gender = 'f', index = INDEX } = {}) {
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
      return { id: 'v371-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd371-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof371*.js' : 'код: prof371*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof371-data.js'), j = order.indexOf('prof371.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['prof346.js', 'prof368.js', 'fixes369.js', 'idol367.js', 'prof305.js', 'prof321.js', 'skills318.js', 'pedagogy319.js', 'emigr310.js', 'employers271.js', 'careers68.js', 'unis2791.js', 'practice343.js']
        .map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.length === 13 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. prof371-data.js и prof371.js — после 346, 368, 369 и файлов, что строят программы, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof371.js', 'prof371-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 137), '0. имя кэша поднято (life-offline-317.137 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'prof305-data.js', 'skills318-data.js', 'pedagogy319-data.js', 'practice343-data.js', 'fixes27577-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(37[1-9]|3[89]\\d|[45]\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof371-data\.js'/.test(D('tools/text_audit.py')), '0. prof371-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof371:\s*371/.test(D('tools/order_check.js')), '0. order_check: LATE.prof371');
      check(BASE || /verify371_prof/.test(D('docs/handoff/release-suite.sh')), '0. release-suite: verify371');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later), '0. словарь 290: 4 новые профессии — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      const sp = { inclusive: 'inclusiontutor', edpsych: 'schoolpsych', socialped: 'socialpedagogue' };
      check(BASE || Object.entries(sp).every(([s, p]) => P290.specs[s] && P290.specs[s].f === 'education' && (P290.specs[s].g || []).some(([g]) => g === p)), '0. словарь 290: три новые специальности педагогики выпускают своих', Object.keys(sp).map(s => P290.specs[s] && P290.specs[s].n));
      check(BASE || (P290.specs.psychology.g || []).some(([g]) => g === 'schoolpsych') && (P290.specs.socialwork.g || []).some(([g]) => g === 'guardianship') && (P290.specs.socialped.g || []).some(([g]) => g === 'guardianship'), '0. «Психология» выпускает школьного психолога, «Социальная работа» и «Социальная педагогика» — специалиста опеки');
      const src = BASE ? '' : D('prof371.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof371-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /371/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-371.txt')), '0. CLAUDE.md, CHANGES-371.txt');
      const data = BASE ? null : eval(D('prof371-data.js').replace(/^'use strict';/, '') + ';({P:prof371Profs,L:prof371Ladder,O:prof371Org})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof371Profs — ровно 4 профессии', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id]), '0. у каждой — лестница и работодатель');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 4, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]]), '0. skills318Prof: навык у каждой новой профессии', NEW.filter(id => !sk[id]));
      const ped = eval(D('pedagogy319-data.js').replace(/^'use strict';/, '') + ';ped319Cfg');
      check(BASE || ['inclusiontutor', 'schoolpsych', 'socialpedagogue'].every(id => ped.jobs[id] > 0) && !ped.jobs.guardianship, '0. педагогика 319: мастерство растёт у тьютора, психолога, социального педагога, у опеки — нет');
      const p305 = eval(D('prof305-data.js').replace(/^'use strict';/, '') + ';({R:resid305,T:residTitles305,W:residWords305})');
      check(BASE || ['us', 'uk', 'za', 'fr'].every(cc => p305.R.schoolpsych && p305.R.schoolpsych[cc] && p305.R.schoolpsych[cc][3] === 'before') && p305.T.schoolpsych && p305.W.schoolpsych === 'стажировка' && NEW.filter(id => id !== 'schoolpsych').every(id => !p305.R[id]), '0. resid305: стажировка только у школьного психолога (us uk za fr)');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      const licN = NEW.filter(id => /license/.test(P290.profs[id].e) || (Object.values(P290.paths[id] || {}).some(r => /license/.test(r.entry || ''))));
      check(BASE || licN.length === 3 && licN.every(id => p295.license.profs[id]) && !licN.includes('inclusiontutor'), '0. rules.json: экзамен на допуск у каждой профессии «+ допуск», у тьютора допуска нет', licN);
      check(BASE || p295.course.profs.inclusiontutor && p295.course.profs.inclusiontutor.months === 3, '0. rules.json: курс тьютора');
      const ccs = require('./lib/countries').ALL.slice();
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';busProfs27577');
      check(BASE || bus.guardianship === 0, '0. командировки 275.77: у опеки — нет');
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 3711 });
      const B = await page(browser, { seed: 3711, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 */), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      /* 440, 441: следующие пачки (prof440-data.js, prof441-data.js) встают за этой — в сравнении их не считаем */
      const N441 = (() => { const o = new Set(); for (const f of ['prof441-data.js', 'prof490-data.js' /* 490 */, 'prof492-data.js' /* 492 */]) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) o.add(m[1]); } catch (e) {} } return o; })();
      const N440 = (() => { try { return new Set([...D('prof440-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })();
      const N488 = (() => { try { return new Set([...D('prof488-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 488: силовые — тоже за этой */
      const N489 = (() => { try { return new Set([...D('prof489-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 489: пачка транспорта встаёт за 441 */
      const N491 = (() => { try { return new Set([...D('prof491-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1])); } catch (e) { return new Set(); } })(); /* 491: инженерия и наука — тоже за 441 */
      a.ids = a.ids.filter(id => !N441.has(id) && !N440.has(id) && !N488.has(id) && !N489.has(id) && !N491.has(id)); b.ids = b.ids.filter(id => !N441.has(id) && !N440.has(id) && !N488.has(id) && !N489.has(id) && !N491.has(id));
      const base = b.ids.filter(id => !NEW.includes(id));
      check(BASE || JSON.stringify(a.ids.slice(0, base.length)) === JSON.stringify(base) && JSON.stringify(a.ids.slice(base.length)) === JSON.stringify(NEW), '1. 4 новых — в конце professions16 (после пачки 368), прежние id и порядок те же', a.ids.slice(-6));
      check(BASE || JSON.stringify(base.slice(-NEW368.length)) === JSON.stringify(NEW368), '1. пачка 368 — прямо перед новыми', base.slice(-3));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 371', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 371', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('guardianship') && profession16('guardianship').field, all: NEWS.every(id => profession16(id) && profession16(id).title) }));
      check(sh.f === 'care' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof371*.js находит 4 профессии по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота 295 ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3712, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'education', level: 'bachelor' }); // старый диплом педагогики (без v295)
        const Rt = route295(profession16('inclusiontutor'), 'ru'); out.oldTut = { ok: Rt && Rt.ok, base: Rt && Rt.base371, why: __why('inclusiontutor', 'ru') };
        const Rs = route295(profession16('socialpedagogue'), 'ru'); out.oldSoc = { ok: Rs && Rs.ok, why: __why('socialpedagogue', 'ru') };
        const Rp = route295(profession16('schoolpsych'), 'ru'); out.oldPsy = { ok: Rp && Rp.ok, why: __why('schoolpsych', 'ru') };
        out.oldTeacher = (route295(profession16('teacher'), 'ru') || {}).path;
        path16().diplomas = []; __dip({ field: 'care', level: 'bachelor' }); // старый диплом ухода
        const Rg = route295(profession16('guardianship'), 'ru'); out.oldCare = { ok: Rg && Rg.ok, why: __why('guardianship', 'ru') };
        const sw = programs16.find(q => q.country === 'ru' && typeof specialty290 === 'function' && specialty290(q) === 'socialwork' && q.level === 'bachelor');
        out.swProg = !!sw;
        if (sw) { path16().diplomas = []; __dip({ field: 'care', level: 'bachelor', program46: sw.id }); out.oldSw = (route295(profession16('guardianship'), 'ru') || {}).ok; }
        path16().diplomas = []; __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'socialped', v305: 1 });
        out.socGuard = __why('guardianship', 'ru'); out.socSoc = __why('socialpedagogue', 'ru');
        path16().diplomas = []; __dip({ field: 'care', level: 'master', v295: 1, spec295: 'psychology', v305: 1, country: 'de' });
        out.psyDe = __why('schoolpsych', 'de'); out.eDe = entry295('schoolpsych', 'de') && entry295('schoolpsych', 'de').dip;
        path16().diplomas = []; __dip({ field: 'care', level: 'bachelor', v295: 1, spec295: 'psychology', v305: 1, country: 'de' });
        out.psyDeB = __why('schoolpsych', 'de');
        path16().diplomas = []; __dip({ field: 'education', level: 'master', v295: 1, spec295: 'edpsych', v305: 1, country: 'uk' });
        out.psyUk = __why('schoolpsych', 'uk');
        const lq = licQuote295('schoolpsych', 'uk'); out.lic = lq && { chance: lq.chance, how: lq.how };
        path16().diplomas = [];
        out.tutNo = __why('inclusiontutor', 'uk');
        path16().courses295 = ['inclusiontutor']; out.tutYes = __why('inclusiontutor', 'uk');
        const cq = courseQuote295('inclusiontutor', 'uk'); out.cq = cq && { months: cq.months };
        path16().courses295 = [];
        out.tutDe = __why('inclusiontutor', 'de');
        return out;
      });
      check(!r.error && r.oldTut.ok && r.oldTut.base && r.oldSoc.ok && r.oldPsy.ok === false, '2. старый диплом педагогики: тьютор и социальный педагог — да, школьный психолог — нет', r);
      check(!r.error && r.oldPsy.why.some(w => /Психолог/.test(w)), '2. школьному психологу — «Обязателен диплом: … психология»', r.oldPsy && r.oldPsy.why);
      check(!r.error && r.oldTeacher === 'old', '2. старый диплом педагогики: учитель — по прежним правилам', r.oldTeacher);
      check(!r.error && r.oldCare.ok === false && r.oldCare.why.some(w => /Социальн/.test(w)), '2. старый диплом «Ухода и здоровья» опеку не открывает — нужна социальная работа', r.oldCare);
      check(!r.error && (!r.swProg || r.oldSw === true), '2. старый диплом «Социальной работы» опеку открывает', [r.swProg, r.oldSw]);
      check(!r.error && r.socGuard.length === 0 && r.socSoc.length === 0, '2. Россия: «Социальная педагогика» — социальный педагог и специалист опеки', [r.socGuard, r.socSoc]);
      check(!r.error && r.eDe === 'master' && r.psyDe.length === 0 && r.psyDeB.some(w => /агистратура/i.test(w)), '2. Германия: школьный психолог — магистратура психологии, бакалавриата мало', [r.eDe, r.psyDe, r.psyDeB]);
      check(!r.error && r.psyUk.some(w => /HCPC/.test(w)) && r.lic && r.lic.chance === .97, '2. Великобритания: после диплома — регистрация в HCPC (rules.json)', [r.psyUk, r.lic]);
      check(!r.error && r.tutNo.some(w => /^Нужен курс/.test(w)) && r.tutYes.length === 0 && r.cq && r.cq.months === 3, '2. тьютор в Великобритании: курс (3 мес.) открывает', [r.tutNo, r.tutYes, r.cq]);
      check(!r.error && r.tutDe.length === 0, '2. тьютор в Германии — без диплома', r.tutDe);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Стажировка 305 ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3713, country: 'us' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        __dip({ field: 'education', level: 'master', v295: 1, spec295: 'edpsych', v305: 1 });
        const n = need305(profession16('schoolpsych'), 'us'); out.n = n && { m: n.m, kind: n.kind };
        const v = __vac('schoolpsych'); mark305(v); out.title = v.title;
        // старый диплом (без v295) старой программы психологии — школьному психологу годится, от стажировки не освобождает
        path16().diplomas = []; const od = __dip({ field: 'care', level: 'master', old371: 1 });
        const ds0 = diplomaSpecialty290; diplomaSpecialty290 = function (d) { return d && d.old371 ? 'psychology' : ds0.apply(this, arguments); };
        try { out.oldOk = (route295(profession16('schoolpsych'), 'us') || {}).ok; const n2 = need305(profession16('schoolpsych'), 'us'); out.old = n2 && n2.m; }
        finally { diplomaSpecialty290 = ds0; }
        out.other = ['inclusiontutor', 'socialpedagogue', 'guardianship'].map(id => need305(profession16(id), 'us'));
        return out;
      });
      check(!r.error && r.n && r.n.m === 12 && r.n.kind === 'job', '3. США: интернатура школьного психолога 12 мес. с зарплатой', r.n);
      check(!r.error && r.title === 'Школьный психолог-интерн', '3. вакансия — «Школьный психолог-интерн»', r.title);
      check(!r.error && r.oldOk === true && r.old === 12, '3. старый диплом психологии открывает школьного психолога, но от стажировки не освобождает', [r.oldOk, r.old]);
      check(!r.error && r.other.every(x => !x), '3. у тьютора, социального педагога, опеки стажировки нет', r.other);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Признание 310 ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3714, country: 'uk' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.emigr310 = { ...(s.emigr310 || {}), life: 1 };
        __dip({ field: 'education', level: 'master', v295: 1, spec295: 'edpsych', v305: 1, country: 'pl' });
        out.d310 = dipNeed310(profession16('schoolpsych'), 'uk');
        s.country = 'nl'; path16().diplomas = [];
        __dip({ field: 'education', level: 'vocational', v295: 1, spec295: 'inclusive', v305: 1, country: 'pl' });
        const d = dipNeed310(profession16('inclusiontutor'), 'nl'); out.tut = d && d.kind;
        return out;
      });
      check(!r.error && r.d310 === null, '4. польский диплом школьного психолога в Британии — экзамен на допуск, без признания 310', r);
      check(!r.error && r.tut === 'recog', '4. тьютор с дипломом другой страны — признание 310', r.tut);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Навыки, педагогика, лестница, работодатели, практика, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3715, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.inclusiontutor && ladder27524.inclusiontutor[2], ladder27524.guardianship && ladder27524.guardianship[2]];
        /* 371 (проверка): перенос 318 между прежними специальностями — как до 371 (юриспруденция и соцработа не связаны), с новыми — по словарю */
        { const w = (i, j) => (nb318(i).find(([k]) => k === j) || [])[1] || 0; out.nb = { lawSw: w('law', 'socialwork'), swLaw: w('socialwork', 'law'), lawSp: w('law', 'socialped'), edPsy: w('edpsych', 'psychology'), swSp: w('socialwork', 'socialped') }; }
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
        out.prac = practice343Profs.inclusiontutor && practice343Profs.inclusiontutor.t;
        out.pracNo = typeof why343 === 'function' ? why343('inclusiontutor') : null;
        out.pracOther = ['schoolpsych', 'socialpedagogue', 'guardianship'].every(id => !practice343Profs[id]);
        __dip({ field: 'education', level: 'bachelor', v295: 1, spec295: 'inclusive', v305: 1 });
        out.pracYes = typeof why343 === 'function' ? why343('inclusiontutor') : null;
        out.ped = NEWS.map(id => ped319Cfg.jobs[id] || 0);
        // люди мира
        const P = person('Друг', 35, 'f', s.country); P.bio27 = P.bio27 || {}; P.bio27.skill = 90;
        const gen = programs16.find(q => q.country === s.country && q.field === 'education' && q.level === 'bachelor' && typeof generic295 === 'function' && generic295(q));
        const swp = programs16.find(q => q.country === s.country && q.level === 'bachelor' && specialty290(q) === 'socialwork');
        P.bio27.education = [{ program: gen && gen.id, field: 'education', level: 'bachelor', year: s.year }];
        out.gen = !!gen;
        out.pool = NEWS.map(id => adultJobEligible55(P, profession16(id))).concat([npcEligible27(P, profession16('guardianship'))]);
        out.fits = {}; for (const id of NEWS) out.fits[id] = npcFits371(P, profession16(id), { profession: 'teacher' });
        { const N = person('Друг', 35, 'f', s.country); N.bio27 = { education: [] }; out.fitsNo = [npcFits371(N, profession16('inclusiontutor'), { profession: 'surgeon' }), npcFits371(N, profession16('inclusiontutor'), { profession: 'teacher' })]; s.people = s.people.filter(x => x !== N); }
        const Q = person('Друг', 35, 'm', s.country); Q.bio27 = { education: swp ? [{ program: swp.id, field: 'care', level: 'bachelor', year: s.year }] : [] };
        out.psy = !!swp && npcFits371(Q, profession16('guardianship'), { profession: 'socialworker' }) && !npcFits371(Q, profession16('schoolpsych'), { profession: 'socialworker' });
        { const M = person('Мать', 50, 'f', s.country); M.bio27 = { education: P.bio27.education }; let k = 0;
          for (let t = 0; t < 400; t++) { const job = { profession: 'teacher', title: 'Учитель', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap371(M, job); s.clock.ticks = T0; if (job.profession !== 'teacher') k++; }
          out.mother = k; s.people = s.people.filter(x => x !== M); }
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'teacher', title: 'Учитель', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap371(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'teacher') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        { const job = { profession: 'primaryteacher', title: 'Учитель начальных классов', incomeRatio: 1, months: 0 }; let k = 0;
          for (let t = 0; t < 400; t++) { const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap371(P, job); s.clock.ticks = T0; if (job.profession !== 'primaryteacher') k++; } out.after368 = k; }
        return out;
      }).catch(e => ({ error: String(e) }));
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.lad[0] === 'Координатор инклюзии' && r.lad[1] === 'Начальник отдела опеки', '5. лестница 275.24: названия ступеней', r.lad);
      check(BASE || !r.error && r.nb && r.nb.lawSw === 0 && r.nb.swLaw === 0 && r.nb.lawSp === .5 && r.nb.edPsy === .6 && r.nb.swSp === .6, '5. перенос навыков 318: прежние специальности — как до 371 (юриспруденция ↔ соцработа — 0), новые — по словарю', r.nb);
      check(!r.error && r.emp.n === r.emp.cities * 4 && r.emp.cities >= 180 && !r.emp.bad.length, '5. работодатели: новые профессии — в организациях своего направления, своё место — где оно есть', r.emp && r.emp.bad.slice(0, 5));
      check(!r.error && r.emp.own.schoolpsych > 100, '5. работодатели: школьный психолог — в школе (в большинстве городов)', r.emp && r.emp.own);
      check(!r.error && r.prac === 'Тьютор на семью' && r.pracNo && r.pracYes === '' && r.pracOther, '5. своя практика 343: «Тьютор на семью» — после диплома (в России — бакалавриат); у остальных — нет', [r.prac, r.pracNo, r.pracYes]);
      check(!r.error && r.ped[0] > 0 && r.ped[1] > 0 && r.ped[2] > 0 && r.ped[3] === 0, '5. педагогика 319: мастерство растёт у тьютора, психолога и социального педагога', r.ped);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.gen && r.fits.inclusiontutor && r.fits.socialpedagogue && !r.fits.schoolpsych && !r.fits.guardianship, '5. люди мира: с общим дипломом педагогики — тьютор и социальный педагог; психолог и опека — нет', r.fits);
      check(!r.error && r.fitsNo[0] === false && r.fitsNo[1] === true && r.mother === 0, '5. люди мира: без диплома тьютором становится только педагог, не хирург; мать героя не подменяется', [r.fitsNo, r.mother]);
      check(!r.error && r.psy === true, '5. люди мира: выпускник «Социальной работы» может стать специалистом опеки, школьным психологом — нет', r.psy);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.schoolpsych && !r.swap.got.guardianship && r.after368 === 0, '5. люди мира: подмена — около 3% новых работ, только подходящие, работа пачки 368 не подменяется', [r.swap, r.after368]);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Вакансии и работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 3716, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try {
          x.view = { ...x.view, country: 'ru', field: 'care', format: 'office' }; x.marketKey = null; makeVacancies16();
          out.care = x.vacancies.map(v => v.profession);
          for (const id of NEWS) route295(profession16(id), 'ru');
        } finally { Math.random = R0; }
        out.rnd = n;
        __dip({ field: 'care', level: 'bachelor', v295: 1, spec295: 'socialwork', v305: 1 });
        x.view = { ...x.view, field: 'care' }; x.marketKey = null; makeVacancies16();
        let v = x.vacancies.find(v => v.profession === 'guardianship');
        if (!v) { v = __vac('guardianship', 'ru'); v.salary = vacancyWage97 ? Math.round(vacancyWage97('ru', cities.ru[0]) * .95) : 1000; x.vacancies.push(v); }
        out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a371', status: 'accepted', vacancy: v }); startJob16('a371');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.exp = x.experience.jobs && x.experience.jobs.guardianship;
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('schoolpsych', 'us'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        return out;
      });
      check(!r.error && r.rnd === 0, '6. рынок вакансий и ворота новых профессий не тратят Math.random', r.rnd);
      check(!r.error && r.vWhy.length === 0 && r.job && r.job.pid === 'guardianship', '6. специалист опеки: бакалавр социальной работы — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'guardianship' && Number.isFinite(r.after.sal) && !r.nan && r.exp >= 5, '6. месяцы работы — без NaN, стаж в профессии растёт', [r.after, r.exp, r.nan]);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '6. «Как стать» 321 — шаги у всех новых профессий (de us ru kz), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

// Проверки сборки 492 «Профессии: искусство, ИТ, медиа» (prof492-data.js, prof492.js; данные в словарях 290/295,
// skills318-data.js, practice343-data.js, fixes27577-data.js, remote336-data.js, emigr310-data.js).
//   node tools/verify492_prof.js            — с индексом цен 294
//   INF=off node tools/verify492_prof.js    — без индекса
//   BASE=1 — index.html без prof492*.js: проверки нового поведения падают (так было до 492).
//   ONLY=0,2 — только эти разделы.
//  0. Подключение: порядок, офлайн-список, кэш, ?v, сборщики, text_audit, без Math.random и lookbehind, документы;
//     после 488–492 «позже» в словаре — только инженерия и наука (их берёт 491).
//  1. Список профессий: 26 новых — в конце professions16; programs16 и работодатели городов — как без 492; офлайн-откат.
//  2. Ворота: веб-разработчик и офис-менеджер — с улицы; инженер машинного обучения, переводчик — диплом; DevOps —
//     стаж админом или разработчиком; страховой агент в России — с улицы, в США — курс и экзамен.
//  3. «Где учиться»: безопасность, промышленный дизайн, дизайн одежды, перевод — в каждой стране есть где учиться.
//  4. Навыки 318, лестница, работодатели (тату-студия, банк, телеканал, бюро переводов), практика 343, проекты у коллег,
//     командировки, удалёнка 336, продюсер полного метра (428), люди мира (флаг __prof492On).
//  5. Работа веб-разработчиком: месяцы без NaN, отрисовка не пишет, ворота не тратят Math.random, «Как стать» у всех.
//  7. Без флага __prof492On под webdriver жизнь побайтово как без prof492*.js (24 месяца, ru и de).
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof492(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof492-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();
const N26 = 26;
const NEW371 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof371-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 492, gender = 'f', index = INDEX, flag = false, months = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof492On = true; });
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
      return { id: 'v492-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd492-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}


(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof492*.js' : 'код: prof492*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {

    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof492-data.js'), j = order.indexOf('prof492.js'), p441 = order.indexOf('prof441.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d > p441 && p441 > 0 && j === d + 1 && f90 > j && k > j, '0. prof492-data.js и prof492.js — после prof441.js, перед fixes27590*.js и forks306.js', order.slice(d - 3, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof492.js', 'prof492-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 350), '0. имя кэша поднято (life-offline-317.350 или новее)');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'skills318-data.js', 'practice343-data.js', 'fixes27577-data.js', 'remote336-data.js', 'emigr310-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(49[2-9]|[5-9]\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof492-data\.js'/.test(D('tools/text_audit.py')), '0. prof492-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof492:\s*492/.test(D('tools/order_check.js')), '0. order_check: LATE.prof492');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      check(BASE || /prof492-data\.js/.test(D('tools/prof290_build.py')), '0. сборщик 290 читает prof492-data.js');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.length === N26 && NEW.every(id => P290.profs[id] && !P290.profs[id].later), '0. словарь 290: 26 профессий — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      /* после 488–492 «позже» в словаре — только инженерия и наука (их берёт 491); пачки 488–490 — в своих ветках */
      const NEXT = new Set(); for (const f of ['prof488-data.js', 'prof489-data.js', 'prof490-data.js', 'prof491-data.js']) { try { for (const m of D(f).matchAll(/^ \['([a-z0-9]+)',/gm)) NEXT.add(m[1]); } catch (e) {} }
      const SIDE = { security: 488, transport: 489 }, BIZ490 = ['judge', 'prosecutor', 'notary', 'finanalyst', 'auditor', 'hrmanager', 'realtor', 'diplomat', 'investigator'];
      const left = Object.entries(P290.profs).filter(([id, p]) => p.later && !NEXT.has(id) && !SIDE[p.f] && !BIZ490.includes(id) && !['engineering', 'science'].includes(p.f)).map(([id]) => id);
      check(BASE || !left.length, '0. «позже» в словаре не осталось вне инженерии и науки (491) и пачек 488–490', left);
      check(BASE || P290.paths.insurance.us.entry === 'course_license' && P290.paths.insurance.ru.entry === 'street' && P290.profs.stagemakeup && !P290.profs.makeupartist_stage, '0. пути: страховой агент в США — курс и экзамен, в России — с улицы; гримёр — id stagemakeup');
      const P295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      check(BASE || P295.license.profs.insurance && ['webdev', 'motion', 'interiordesigner', 'stagemakeup', 'insurance'].every(id => P295.course.profs[id]), '0. словарь 295: экзамен страхового агента, курсы веб-разработчика, моушн-дизайнера, дизайнера интерьера, гримёра');
      const src = BASE ? '' : D('prof492.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof492-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || !/^(let|var) /m.test(D('prof492.js')) && !/^(let|var) /m.test(D('prof492-data.js')), '0. верхних let/var нет');
      check(BASE || /492/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Профессии: искусство, ИТ, медиа с 492/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-492.txt')), '0. CLAUDE.md (верхняя строка и раздел), CHANGES-492.txt');
      check(BASE || /build414=\{name:'(49[2-9]|[5-9]\d\d)'/.test(D('launch414-data.js')), '0. build414 — 492');
      const data = BASE ? null : eval(D('prof492-data.js').replace(/^'use strict';/, '') + ';({P:prof492Profs,L:prof492Ladder,O:prof492Org,C:circleProjects492,W:prof492Own})');
      check(BASE || data.P.length === N26 && new Set(data.P.map(r => r[0])).size === N26, '0. prof492Profs — ровно 26 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && (data.O[id] || data.W[id]) && data.C[id] && data.C[id].length === 3), '0. у каждой — лестница, работодатель и три проекта у коллег');
      check(BASE || NEW.every(id => new RegExp("\\['" + id + "'").test(D('fixes27590-q.js'))), '0. офлайн-шим fixes27590-q.js знает все 26');
      const ta = run('python3 tools/text_audit.py');
      check(!/^ERR/.test(ta), '0. text_audit — выход 0', ta.slice(-500));
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4921 });
      const B = await page(browser, { seed: 4921, index: strip(INDEX0) });
      const N440 = (() => { try { return [...D('prof440-data.js').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();
      const get = pg => ev(pg, N440 => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id).filter(id => id !== 'athlete' /* 474 встаёт позже */ && !N440.includes(id) /* 440 подключён позже — его хвост за нашим */), prog: programs16.length, h };
      }, N440);
      const a = await get(A.pg), b = await get(B.pg);
      check(BASE || JSON.stringify(a.ids.slice(0, b.ids.length)) === JSON.stringify(b.ids) && JSON.stringify(a.ids.slice(b.ids.length)) === JSON.stringify(NEW), '1. 26 новых — в конце professions16, прежние id и порядок те же', a.ids.slice(-10));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 492', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 492', diff.slice(0, 3));
      const sh = await ev(B.pg, () => ({ inList: professions16.filter(p => NEWS.includes(p.id)).length, f: profession16('webdev') && profession16('webdev').field, rem: profession16('webdev') && profession16('webdev').remote, all: NEWS.every(id => profession16(id) && profession16(id).title) }));
      check(sh.f === 'computing' && sh.rem === true && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof492*.js находит 26 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4922, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.prof305 = s.prof305 || {}; s.prof305.life = true;
        const dip = w => w.filter(x => /Обязателен диплом|Нужен курс|экзамен|допуск/i.test(x));
        out.web = dip(__why('webdev', 'ru')); out.off = dip(__why('officemanager', 'ru')); out.tat = dip(__why('tattoo', 'ru'));
        out.ml = dip(__why('mlengineer', 'ru')); out.tr = dip(__why('translator', 'ru'));
        out.ins = dip(__why('insurance', 'ru')); out.insUs = dip(__why('insurance', 'us'));
        out.dev = __why('devops', 'ru').filter(x => /стаж/i.test(x));
        path16().experience.jobs = path16().experience.jobs || {}; path16().experience.jobs.sysadmin = 30;
        out.dev2 = __why('devops', 'ru').filter(x => /стаж/i.test(x));
        __dip({ field: 'media', level: 'bachelor', v295: 1, spec295: 'translation' });
        out.tr2 = dip(__why('translator', 'ru'));
        const E = entry295('insurance', 'us'); out.insE = E && E.lic;
        return out;
      });
      check(!r.error && !r.web.length && !r.off.length && !r.tat.length, '2. веб-разработчик, офис-менеджер, татуировщик — с улицы, диплом не нужен', [r.web, r.off, r.tat]);
      check(!r.error && r.ml.length > 0 && r.tr.length > 0, '2. инженер машинного обучения и письменный переводчик — нужен диплом', [r.ml, r.tr]);
      check(!r.error && !r.tr2.length, '2. диплом по переводу — переводчиком можно', r.tr2);
      check(!r.error && r.dev.length === 1 && !r.dev2.length, '2. DevOps — 2 года админом или разработчиком (ворота 305), с 30 месяцами админом — можно', [r.dev, r.dev2]);
      check(!r.error && !r.ins.length && r.insUs.length > 0 && r.insE, '2. страховой агент в России — с улицы, в США — курс и экзамен на лицензию', [r.ins, r.insUs, r.insE]);
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Где учиться ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4923, country: 'ru' });
      const r = await ev(pg, () => {
        const miss = [];
        for (const cc of countriesOf()) for (const [sp, f] of [['cybersec', 'computing'], ['industrial', 'arts'], ['fashion', 'arts'], ['translation', 'media']])
          if (!universities16.some(u => u.country === cc && !u.retired2791 && uniSpecialties290(u.id, f).includes(sp))) miss.push(sp + '/' + cc);
        return { miss };
      });
      check(!r.error && !r.miss.length, '3. безопасность, промышленный дизайн, дизайн одежды, перевод — в каждой стране есть заведение', r.miss && r.miss.slice(0, 8));
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Навыки, лестница, работодатели, практика, люди мира ----------
    if (want(4)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4924, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = NEWS.filter(id => !(typeof skills318Prof !== 'undefined' && skills318Prof[id]));
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.lad = [ladder27524.corplawyer && ladder27524.corplawyer[2], maxRank27524.tattoo];
        out.proj = NEWS.every(id => projectCatalog32[id] && projectCatalog32[id].split('|').length === 3);
        const city = cities.ru[0];
        out.emp = ['tattoo', 'banker', 'presenter', 'translator', 'webdev', 'insurance'].map(id => employerFor271('ru', city, id));
        out.bus = ['mlengineer', 'tattoo', 'salesmanager', 'filmproducer', 'vocalist'].map(id => busProfs27577[id]);
        out.prac = ['tattoo', 'translator', 'interiordesigner', 'webdev'].map(id => practice343Profs[id] && practice343Profs[id].t);
        out.pracRu = typeof why343 === 'function' ? why343('tattoo') : null;
        out.rem = [remote336Types.prof.tattoo, remote336Types.prof.webdev, profession16('webdev').remote, profession16('tattoo').remote, emigr310Cfg.enProfs.includes('devops')];
        out.prod = cfg428.creative.prof.cinema.producing;
        out.pool = NEWS.map(id => adultJobEligible55({ age: 30, country: 'ru' }, profession16(id)));
        const P = person('Друг', 35, 'f', 'ru'); P.bio27 = { education: [] };
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'developer', title: 'Разработчик ПО', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap492(P, job, { profession: 'sysadmin' }); s.clock.ticks = T0; n++; if (job.profession !== 'developer') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        out.noMl = npcFits492(P, profession16('mlengineer'), { profession: 'developer' }, null);
        out.noDev = npcFits492(P, profession16('devops'), { profession: 'developer' }, { profession: 'retail' });
        window.__prof492On = false; { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'developer', title: 'Разработчик ПО', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap492(P, job, { profession: 'sysadmin' }); s.clock.ticks = T0; if (job.profession !== 'developer') k++; } out.noFlag = k; } window.__prof492On = true;
        return out;
      });
      check(!r.error && r.skills.length === 0 && r.lvl.every(Boolean), '4. навык 318 у каждой новой профессии', r.skills);
      check(!r.error && r.lad[0] === 'Директор по правовым вопросам' && r.lad[1] === 3, '4. лестница 275.24: юрист компании — до директора, татуировщик — до третьей ступени', r.lad);
      check(!r.error && r.proj, '4. проекты у коллег: три названия у каждой');
      check(!r.error && /^Тату-студия «/.test(r.emp[0]) && /^Банк «/.test(r.emp[1]) && /^Телеканал «/.test(r.emp[2]) && /^Бюро переводов «/.test(r.emp[3]) && r.emp[4] && /^Страховая компания «/.test(r.emp[5]), '4. работодатели: тату-студия, банк, телеканал, бюро переводов, страховая компания — свои', r.emp);
      check(!r.error && r.bus[0] === 'conf' && r.bus[1] === 0 && r.bus[2] === 'client' && r.bus[3] === 'shoot' && r.bus[4] === 'tour', '4. командировки 275.77: ML — конференции, тату — нет, продажи — к клиентам, продюсер — съёмки, вокалист — гастроли', r.bus);
      check(!r.error && r.prac.every(Boolean) && r.pracRu === '', '4. своя практика 343: тату, переводы, интерьеры, сайты; татуировщик на себя в России — сразу', [r.prac, r.pracRu]);
      check(!r.error && r.rem[0] === 'none' && !r.rem[1] && r.rem[2] === true && r.rem[3] === false && r.rem[4], '4. удалёнка 336: ИТ — да (на английском — и за границей), тату — на месте', r.rem);
      check(!r.error && r.prod === 'filmproducer', '4. заказ «Продюсирование» в кино даёт опыт кинопродюсера (428)', r.prod);
      check(!r.error && r.pool.every(x => x === false), '4. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && Object.keys(r.swap.got).every(k => ['webdev', 'repairtech', 'devops'].includes(k)) && r.noMl === false && r.noDev === false, '4. люди мира: подмена около 3%, только подходящие (разработчик — веб, ремонт, DevOps после админа), без диплома — не ML', [r.swap, r.noMl, r.noDev]);
      check(!r.error && r.noFlag === 0, '4. под webdriver без __prof492On подмены нет', r.noFlag);
      check(!errors.length, '4. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 5. Работа и шаги ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4925, country: 'ru' });
      const r = await ev(pg, () => {
        __adult(30); const out = {}; const x = path16();
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try { for (const id of NEWS) for (const cc of ['ru', 'us', 'fr']) { route295(profession16(id), cc); entry295(id, cc); jobEligibility16(__vac(id, cc)); } } finally { Math.random = R0; }
        out.rnd = n;
        const v = __vac('webdev', 'ru'); v.salary = 1000; out.vWhy = jobEligibility16(v).why;
        x.jobApplications.push({ id: 'a492', status: 'accepted', vacancy: v }); startJob16('a492');
        out.job = s.job && { pid: s.job.professionId, sal: s.job.salary };
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); jobDetailData20(v); vacancyBuild273 && vacancyBuild273(v, null, {}); steps321('mlengineer', 'ru'); } catch (e) {}
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.nan = JSON.stringify(s, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? 'NAN!' : v).includes('NAN!');
        out.steps = []; out.stepErr = [];
        for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz', 'jp']) {
          try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.stepErr.push(id + '/' + cc + ': ' + e.message); }
        }
        try { pathMenu321('translator', 'fr'); out.menu = $('#modal').open; closeModal(); } catch (e) { out.stepErr.push('menu: ' + e.message); }
        return out;
      });
      check(!r.error && r.rnd === 0, '5. ворота новых профессий не тратят Math.random', r.rnd);
      check(!r.error && r.job && r.job.pid === 'webdev', '5. вышли на работу веб-разработчиком', [r.job, r.vWhy]);
      check(!r.error && r.renderSame, '5. отрисовка ничего не пишет');
      check(!r.error && r.after && r.after.pid === 'webdev' && Number.isFinite(r.after.sal) && !r.nan, '5. месяцы работы — без NaN', [r.after, r.nan]);
      check(!r.error && !r.steps.length && !r.stepErr.length && r.menu, '5. «Как стать» 321 — шаги у всех новых (de us ru kz jp), окно открывается', [r.steps && r.steps.slice(0, 5), r.stepErr && r.stepErr.slice(0, 3)]);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 7. Без флага — жизнь побайтово как без prof492*.js ----------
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
          await det.install(ctx, { seed: 4927 });
          const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const out = await ev(pg, ([cc, age, months]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', 'Анна');
            if (window.__detBirth) __detBirth(4927);
            start(); if (window.__detAfter) __detAfter();
            try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
            for (let i = 1; i < 20000; i++) { clearInterval(i); clearTimeout(i); }
            window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
            for (let m = 0; m < months && !s.dead; m++) {
              if ($('#modal').open) closeModal(); s.pending = []; s.clock.running = false;
              advanceMonth(); s.pending = []; if ($('#modal').open) closeModal();
              if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } s.pending = []; if ($('#modal').open) closeModal(); }
            }
            const o = JSON.parse(JSON.stringify(s)); delete o.savedAt; for (const p of o.people || []) { delete p.portrait33; delete p.appearance49; delete p.visual49; }
            return JSON.stringify(o);
          }, [cc, age, MONTHS]);
          await ctx.close();
          return { out, errors };
        };
        const a = await life(INDEX0), b = await life(strip(INDEX0));
        let at = -1; if (typeof a.out === 'string' && typeof b.out === 'string' && a.out !== b.out) { for (let i = 0; i < Math.min(a.out.length, b.out.length); i++) if (a.out[i] !== b.out[i]) { at = i; break; } }
        check(typeof a.out === 'string' && a.out === b.out, '7. ' + cc + ' с ' + age + ' лет, ' + MONTHS + ' мес.: без __prof492On s побайтово как без prof492*.js', at >= 0 ? a.out.slice(Math.max(0, at - 200), at + 200) + ' ||| ' + b.out.slice(Math.max(0, at - 200), at + 200) : (a.out && a.out.error) || (b.out && b.out.error) || '');
        check(!a.errors.length && !b.errors.length, '7. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors).slice(0, 3));
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

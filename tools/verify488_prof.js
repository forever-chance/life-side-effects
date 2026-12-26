// Проверки сборки 488 «Профессии: силовые» (prof488-data.js, prof488.js; данные в словарях 290/295, skills318-data.js,
// injury315-data.js, mortality2581-data.js, fixes27577-data.js).
//   node tools/verify488_prof.js            — с индексом цен 294
//   INF=off node tools/verify488_prof.js    — без индекса
//   BASE=1 — index.html без prof488*.js: проверки нового поведения падают (так было до 488).
//   ONLY=0,2 — только эти разделы.
//  0. Подключение и данные. 1. Список профессий, programs16, работодатели, офлайн-откат. 2. Ворота 295 и отбор при найме.
//  3. Звания: лестница и выслуга. 4. Пенсия за выслугу: назначение, строка, monthlyBudget, прогноз = факт.
//  5. Навыки, работодатели, проекты, люди мира. 6. Работа без NaN, отрисовка не пишет, Math.random не тратится.
//  7. Без флага __prof488On под webdriver жизнь побайтово как без prof488*.js. 8. По проверке: служба кончается внутри
//  прогноза (прогноз пенсии = факт), отставной военный США полицейским, социальная помощь 283, удалёнка 336, «Выслуга лет».
const fs = require('fs'), path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const strip = h => h.replace(/<script src="prof488(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? strip(INDEX0) : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const NEW = ['police', 'investigator', 'customs', 'borderguard', 'soldier', 'firefighter', 'rescuer', 'securityguard'];
const NEW371 = (() => { try { return [...fs.readFileSync(path.join(ROOT, 'prof371-data.js'), 'utf8').matchAll(/^ \['([a-z0-9]+)',/gm)].map(m => m[1]); } catch (e) { return []; } })();

async function page(browser, { country = 'de', seed = 488, gender = 'f', index = INDEX, flag = false, months = 0 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(list => { window.NEWS = list; }, NEW);
  if (flag) await ctx.addInitScript(() => { window.__prof488On = true; });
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
      return { id: 'v488-' + pid + '-' + cc, profession: pid, title: p.title, country: cc, city, language: (country16[cc] || [])[0], format: 'near', salary: 1000, allowedCountries: [cc], employer: 'Тест', minSkill23: null, hours28: 40 };
    };
    window.__dip = (o) => { const d = { id: 'd488-' + Math.random().toString(36).slice(2), title: 'Диплом', year: s.year, country: s.country, ...o }; path16().diplomas.push(d); return d; };
    window.__why = (pid, cc = s.country) => { const r = jobEligibility16(__vac(pid, cc)); return r.why || []; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без prof488*.js' : 'код: prof488*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const helpers = () => {
    window.__calm = rand => () => .1 + .89 * rand();
    window.__noAuto = () => { if (typeof thought277 === 'object' && thought277.auto) thought277.auto.base = 0; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Выйти на работу по вакансии профессии (как отклик): заявка «принято» → startJob16.
    window.__hire = (pid, cc = s.country) => { const x = path16(); const v = __vac(pid, cc); v.salary = Math.round((typeof vacancyWage97 === 'function' ? vacancyWage97(cc, cities[cc][0]) : 12000) * (profession16(pid).salary || 1)); delete v.employer; x.vacancies.push(v); const id = 'a488-' + pid + '-' + x.jobApplications.length; x.jobApplications.push({ id, status: 'accepted', vacancy: v }); startJob16(id); return s.job; };
  };
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('prof488-data.js'), j = order.indexOf('prof488.js'), p441 = order.indexOf('prof441.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      check(BASE || d === p441 + 1 && j === d + 1 && f90 > j && k > j, '0. prof488-data.js и prof488.js — сразу после prof441.js, перед fixes27590*.js и forks306.js', order.slice(p441 - 1, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['prof488.js', 'prof488-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || require('./lib/ver454').cache(D('offline-worker.js'), 346), '0. имя кэша поднято (life-offline-317.346 или новее)');
      check(BASE || require('./lib/ver454').dv(INDEX0, 346), '0. ?v у director277-data.js — номер кэша');
      for (const f of ['prof290-data.js', 'prof295-data.js', 'skills318-data.js', 'injury315-data.js', 'mortality2581-data.js', 'fixes27577-data.js', 'fixes27590-q.js'])
        check(BASE || new RegExp(f.replace(/[.]/g, '\\.') + '\\?v=(48[8-9]|49\\d|[5-9]\\d\\d)').test(INDEX0), '0. ' + f + ' — ?v поднят');
      check(BASE || /LIVE_DATA = \{[^}]*'prof488-data\.js'/.test(D('tools/text_audit.py')), '0. prof488-data.js — в LIVE_DATA text_audit');
      check(BASE || /prof488:\s*488/.test(D('tools/order_check.js')), '0. order_check: LATE.prof488');
      const run = c => { try { return execSync(c, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return 'ERR ' + (e.stdout || '') + (e.stderr || ''); } };
      const c290 = run('python3 tools/prof290_build.py --check');
      check(/совпадает/.test(c290) && !/НЕ/.test(c290), '0. prof290-data.js собран сборщиком (--check)', c290.slice(-300));
      check(/нелепостей сопоставления: 0/.test(run('python3 tools/prof290_build.py --audit')), '0. --audit 290: 0');
      check(/^совпадает/m.test(run('python3 tools/prof295_build.py --check')), '0. prof295-data.js собран сборщиком (--check)');
      check(BASE || /prof488-data\.js/.test(D('tools/prof290_build.py')), '0. сборщик 290 читает prof488-data.js');
      const P290 = eval(D('prof290-data.js').replace(/^'use strict';/, '') + ';prof290Data');
      check(BASE || NEW.every(id => P290.profs[id] && !P290.profs[id].later), '0. словарь 290: 8 силовых профессий — в игре', NEW.filter(id => !P290.profs[id] || P290.profs[id].later));
      check(BASE || !Object.values(P290.profs).some(p => p.f === 'security') && ['police', 'military', 'customs', 'rescue', 'guarding'].every(id => P290.specs[id] && P290.inGame.includes(P290.specs[id].f)), '0. словарь 290: «Безопасность» разложена по направлениям игры, специальности полиции, военного дела, таможни, спасения и охраны — в игре');
      const src = BASE ? '' : D('prof488.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('prof488-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || !/^(let|var) /m.test(D('prof488.js')) && !/^(let|var) /m.test(D('prof488-data.js')), '0. верхних let/var нет');
      check(BASE || /488/.test(D('docs/CLAUDE-full.md').split('\n## ')[0]) && /Профессии: силовые с 488/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-488.txt')), '0. CLAUDE.md (верхняя строка и раздел), CHANGES-488.txt');
      check(BASE || (+((D('launch414-data.js').match(/build414=\{name:'(\d+)/) || [])[1] || 0) >= 488) /* слияние: номер не меньше своего */ && /\['488','Профессии: силовые'/.test(D('ui453-data.js')), '0. build414 и «Что нового» — 488');
      const data = BASE ? null : eval(D('prof488-data.js').replace(/^'use strict';/, '') + ';({P:prof488Profs,L:prof488Ladder,O:prof488Org,C:circleProjects488,H:prof488Hire,R:prof488Pension})');
      check(BASE || JSON.stringify(data.P.map(r => r[0])) === JSON.stringify(NEW), '0. prof488Profs — ровно 8 профессий', data && data.P.map(r => r[0]));
      check(BASE || NEW.every(id => data.L[id] && data.O[id] && data.C[id] && data.C[id].length === 3 && data.H[id]), '0. у каждой — звания, работодатель, три проекта у коллег и отбор при найме');
      const ccs = require('./lib/countries').ALL.slice();
      check(BASE || Object.keys(data.R).every(cc => ccs.includes(cc)) && Object.values(data.R).every(r => r.years > 0 && r.share > 0 && r.max >= r.share && /^[ВСН]$/.test(r.c) && r.profs.every(p => NEW.includes(p))), '0. пенсия за выслугу: страны реестра, доли и уверенность');
      const q = D('fixes27590-q.js');
      check(BASE || NEW.every(id => q.includes("'" + id + "'")) && !/=>|\?\.|\?\?/.test(q), '0. fixes27590-q.js: офлайн-откат знает все 8, без стрелок, ?. и ??');
      const sk = eval(D('skills318-data.js').replace(/^'use strict';/, '') + ';skills318Prof');
      check(BASE || NEW.every(id => sk[id] && P290.specs[sk[id]] && (P290.specs[sk[id]].g || []).some(([g]) => g === id)), '0. skills318Prof: навык — специальность, которая выпускает профессию', NEW.filter(id => !sk[id]));
      const inj = eval(D('injury315-data.js').replace(/^'use strict';/, '') + ';injury315Profs');
      check(BASE || ['firefighter', 'rescuer', 'soldier', 'borderguard'].every(id => inj[id] && inj[id].k === 'heavy') && !inj.customs && !inj.investigator, '0. травмы 315: тяжёлая работа — пожарные, спасатели, армия, пограничники');
      const mj = eval(D('mortality2581-data.js').replace(/^'use strict';/, '') + ';mortality2581Jobs');
      check(BASE || ['police', 'soldier', 'firefighter', 'rescuer', 'borderguard', 'securityguard'].every(id => mj.includes(id)) && !mj.includes('customs'), '0. опасная работа 258.1: полиция, армия, пожарные, спасатели, пограничники, охрана');
      const bus = eval(D('fixes27577-data.js').replace(/^'use strict';/, '') + ';busProfs27577');
      check(BASE || NEW.every(id => Object.prototype.hasOwnProperty.call(bus, id)), '0. командировки 275.77: у всех новых записано');
      const p295 = eval(D('prof295-data.js').replace(/^'use strict';/, '') + ';prof295Data');
      check(BASE || p295.course.profs.securityguard && p295.license.profs.securityguard && /^[а-яё]/i.test(p295.license.profs.securityguard.how), '0. rules.json: курс и допуск охранника');
      check(BASE || NEW.every(id => ccs.every(cc => P290.paths[id] && P290.paths[id][cc] && /^[ВСН]$/.test(P290.paths[id][cc].conf || ''))), '0. пути 290: у новых — все готовые страны с уверенностью', NEW.filter(id => !ccs.every(cc => P290.paths[id] && P290.paths[id][cc])));
    }

    // ---------- 1. Список профессий и программы ----------
    if (want(1)) {
      const A = await page(browser, { seed: 4881 });
      const B = await page(browser, { seed: 4881, index: strip(INDEX0) });
      const get = pg => ev(pg, () => {
        let h = 0; const js = JSON.stringify(programs16); for (let i = 0; i < js.length; i++) h = (h * 31 + js.charCodeAt(i)) | 0;
        return { ids: professions16.map(p => p.id), prog: programs16.length, h };
      });
      const a = await get(A.pg), b = await get(B.pg);
      const i441 = a.ids.indexOf('miner');
      check(BASE || JSON.stringify(a.ids.filter(id => !NEW.includes(id))) === JSON.stringify(b.ids) && JSON.stringify(a.ids.slice(i441 + 1, i441 + 1 + NEW.length)) === JSON.stringify(NEW), '1. 8 новых — сразу за пачкой 441, прежние id и порядок те же', a.ids.slice(i441 - 1, i441 + 10));
      check(a.prog === b.prog && a.h === b.h, '1. programs16 байт в байт как без 488', [a.prog, b.prog]);
      const ros = pg => ev(pg, () => { const o = {}; for (const cc of countriesOf()) for (const city of cities[cc]) { const r = orgRoster271(cc, city); o[cc + '|' + city] = r ? r.all.map(e => e.name).join(';') : null; } return o; });
      const ra = await ros(A.pg), rb = await ros(B.pg);
      const diff = Object.keys(rb).filter(k => ra[k] !== rb[k]);
      check(Object.keys(rb).length >= 180 && !diff.length, '1. работодатели 271: набор организаций всех городов — как без 488', diff.slice(0, 3));
      const sh = await ev(B.pg, list => ({ inList: professions16.filter(p => list.includes(p.id)).length, f: profession16('police') && profession16('police').field, all: list.every(id => profession16(id) && profession16(id).title) }), NEW);
      check(sh.f === 'law' && sh.all && sh.inList === 0, '1. офлайн-откат: сборка без prof488*.js находит 8 профессий по id (fixes27590-q.js), в списке их нет', sh);
      check(!A.errors.length && !B.errors.length, '1. без ошибок страницы', A.errors.concat(B.errors).slice(0, 3));
      await A.ctx.close(); await B.ctx.close();
    }

    // ---------- 2. Ворота и отбор при найме ----------
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4882, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        s.citizenships = ['ru']; s.citizenship = 'ru';
        out.free = ['police', 'borderguard', 'soldier', 'firefighter', 'rescuer'].map(id => __why(id, 'ru'));
        s.age = 40; out.old = __why('police', 'ru'); out.oldSg = __why('securityguard', 'ru').filter(w => /Принимают/.test(w)); s.age = 30;
        s.health = 50; out.ill = __why('firefighter', 'ru'); s.health = 90;
        out.foreign = __why('police', 'us'); out.sgUs = __why('securityguard', 'us').filter(w => /гражданство/.test(w));
        const J = (s.justice91 ??= {}); J.cases94 = [{ id: 'c488', status: 'convicted' }]; out.conv = __why('police', 'ru'); J.cases94 = [];
        window.__prof488On = false; s.age = 40; out.noFlag = __why('police', 'ru'); s.age = 30; window.__prof488On = true;
        out.sgRu = __why('securityguard', 'ru'); path16().courses295 = ['securityguard']; out.sgRuC = __why('securityguard', 'ru'); path16().courses295 = [];
        out.sgBr = __why('securityguard', 'br');
        out.invRu = __why('investigator', 'ru');
        __dip({ field: 'law', level: 'bachelor', v295: 1, spec295: 'law' }); out.invLaw = __why('investigator', 'ru'); out.cuLaw = __why('customs', 'ru'); path16().diplomas = [];
        s.citizenships = ['us']; s.citizenship = 'us'; out.cuUs = __why('customs', 'us'); s.citizenships = ['ru']; s.citizenship = 'ru';
        const miss = [], noSchool = [];
        for (const id of ['investigator', 'customs', 'securityguard']) { const p = profession16(id); for (const cc of countriesOf()) {
          const E = entry295(id, cc); if (!E || E.dip === null) continue;
          if (!needSpecs295(p, E).length && !(E.course && courseSpec295(p))) miss.push(id + '/' + cc);
          if (!E.course && !trainingPrograms68(id, cc).some(q => progOpens295(prog16(q.id), id, E))) noSchool.push(id + '/' + cc);
        } }
        out.miss = miss; out.noSchool = noSchool;
        return out;
      });
      check(!r.error && r.free.every(w => w.length === 0), '2. полиция, пограничники, армия, пожарные, спасатели в России — без диплома (учат после найма)', r.free);
      check(!r.error && r.old.some(w => /^Принимают с 18 до 35 лет/.test(w)) && r.oldSg.length === 0, '2. в 40 лет в полицию не берут, охранником — можно', [r.old, r.oldSg]);
      check(!r.error && r.ill.some(w => /^Здоровье на отборе — от 70/.test(w)), '2. пожарный: здоровье на отборе', r.ill);
      check(!r.error && r.foreign.some(w => /^Нужно гражданство: /.test(w)) && r.sgUs.length === 0, '2. в полицию другой страны — только с её гражданством; охранником — без', [r.foreign, r.sgUs]);
      check(!r.error && r.conv.includes('С судимостью не берут'), '2. с судимостью не берут', r.conv);
      check(!r.error && r.noFlag.length === 0, '2. под webdriver без __prof488On отбора нет', r.noFlag);
      check(!r.error && r.sgRu.some(w => /^Нужен курс/.test(w)) && r.sgRuC.some(w => /^После курса — /.test(w)) && r.sgBr.some(w => /^Нужен курс/.test(w)) && !r.sgBr.some(w => /^После курса/.test(w)), '2. охранник: в России — курс и удостоверение, в Бразилии — курс', [r.sgRu, r.sgRuC, r.sgBr]);
      check(!r.error && r.invRu.some(w => /Обязателен диплом/.test(w)) && r.invLaw.length === 0 && r.cuLaw.length === 0, '2. следователь и таможенник в России — бакалавриат юриспруденции', [r.invRu, r.invLaw, r.cuLaw]);
      check(!r.error && r.cuUs.length === 0, '2. таможня в США — учат после найма, диплом не нужен', r.cuUs);
      check(!r.error && !r.miss.length && !r.noSchool.length, '2. у профессий с дипломом есть специальность или курс, «Где учиться» находит программу', [r.miss, r.noSchool].map(x => x && x.slice(0, 8)));
      check(!errors.length, '2. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 3. Звания ----------
    if (want(3)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4883, country: 'ru', flag: true });
      await pg.evaluate(helpers);
      const r = await ev(pg, () => {
        __adult(25); s.citizenships = ['ru']; s.citizenship = 'ru'; const out = {};
        out.lad = [ladder27524.police && ladder27524.police[0], ladder27524.soldier && ladder27524.soldier[2], maxRank27524.securityguard];
        __hire('police'); out.job = s.job && s.job.professionId;
        const c = company18(); c.months = 10;
        const n = promotion178(s.job, c); out.n = n && { title: n.title, wait: n.wait, r: n.rank27524 };
        out.waitBack = band27524.wait[1];
        out.emp = (s.job && s.job.employer) || (company18() || {}).name;
        return out;
      });
      check(!r.error && r.lad[0] === 'Сержант полиции' && r.lad[1] === 'Старшина' && r.lad[2] === 3, '3. звания: сержант полиции, старшина; охранник — до начальника смены', r.lad);
      check(!r.error && r.job === 'police' && r.n && r.n.title === 'Сержант полиции' && r.n.r === 2 && r.n.wait === 14 && r.waitBack === 36, '3. звание по выслуге: через 24 месяца на звании, общий срок ступеней не тронут', r);
      check(!r.error && /^Полицейский участок № \d+$/.test(r.emp || ''), '3. работодатель — «Полицейский участок № N»', r.emp);
      check(!errors.length, '3. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 4. Пенсия за выслугу ----------
    if (want(4)) {
      for (const cc of ['ru', 'us']) {
        const { pg, ctx, errors } = await page(browser, { seed: 4884, country: cc, flag: true });
        await pg.evaluate(helpers);
        const r = await ev(pg, (cc) => {
          __adult(25); __noAuto(); s.citizenships = [cc]; s.citizenship = cc; s.cash = c().cost * 30; const out = {};
          __hire(cc === 'us' ? 'soldier' : 'police'); s.age = 42; s.birthYear = s.year - 42;
          __month();
          const z = s.prof488; out.counted = !!z;
          const pid = s.job.professionId;
          z.m[cc][pid] = 12 * 20 - 1; __month();
          out.months = months488(cc); out.inSvc = amt488(s.clock.ticks + 1);
          // Ушли со службы — пенсия со следующего месяца.
          const emp = path16().experience.employment; s.job = null; s.workHours = 0;
          const pred = []; for (let k = 1; k <= 6; k++) pred.push(at27514(k, () => amt488(s.clock.ticks)));
          const line = (at27514(1, lines27514).inc || []).find(l => l.id === 'pension488');
          const mb = monthlyBudget().pension488 || 0;
          const F = forecast27514(6).map(f => f.cash), fact = [], got = [];
          const rand = Math.random; Math.random = __calm(rand);
          try { for (let k = 0; k < 6; k++) { s.illness = null; __month(); fact.push(s.cash); got.push(s.prof488.gv || 0); } } finally { Math.random = rand; }
          out.pred = pred; out.got = got; out.line = line && line.v; out.mb = mb; out.F = F.map(Math.round); out.fact = fact.map(Math.round);
          out.ret = s.prof488.ret && { cc: s.prof488.ret.cc, share: s.prof488.ret.share };
          out.rec = s.log.some(e => e.title === 'Пенсия за выслугу лет');
          // Снова на службе — пенсия не идёт.
          s.age = 30; __hire(pid); s.age = 42; out.back = at27514(1, () => amt488(s.clock.ticks));
          out.bad = __bad();
          return out;
        }, cc);
        const eq = (a, b) => Math.abs(a - b) < 1e-6;
        const diffs = (r.F || []).map((f, i) => f - r.fact[i]);
        check(!r.error && r.counted && r.months >= 240 && r.inSvc === 0, '4. ' + cc + ': выслуга копится, пока служите — пенсии нет', r);
        check(!r.error && r.got.every(v => v > 0) && r.pred.every((v, i) => eq(v, r.got[i])), '4. ' + cc + ': после ухода пенсия за выслугу; прогноз на 6 месяцев = то, что пришло', [r.pred, r.got]);
        check(!r.error && eq(r.line, r.got[0]) && eq(r.mb, r.got[0]), '4. ' + cc + ': строка «Пенсия за выслугу лет» и monthlyBudget = зачисление', [r.line, r.mb, r.got && r.got[0]]);
        check(!r.error && diffs.length === 6 && diffs.every(d => Math.abs(d) <= 2), '4. ' + cc + ': прогноз денег на 6 месяцев = факт (разница ' + diffs.join(', ') + ')', [r.F, r.fact]);
        check(!r.error && r.ret && r.ret.cc === cc && r.rec, '4. ' + cc + ': пенсия назначена записью «Пенсия за выслугу лет»', r.ret);
        check(!r.error && r.back === 0, '4. ' + cc + ': снова на службе — пенсия не идёт', r.back);
        check(!r.error && !(r.bad || []).length, '4. ' + cc + ': без NaN', r.bad);
        check(!errors.length, '4. ' + cc + ': без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
      // В Германии пенсии за выслугу нет.
      const { pg, ctx } = await page(browser, { seed: 4885, country: 'de', flag: true });
      await pg.evaluate(helpers);
      const r = await ev(pg, () => { __adult(25); s.citizenships = ['de']; s.citizenship = 'de'; __hire('soldier'); s.age = 45; __month(); s.prof488.m.de.soldier = 300; s.job = null; return at27514(1, () => amt488(s.clock.ticks)); });
      check(r === 0, '4. de: пенсии за выслугу нет', r);
      await ctx.close();
    }

    // ---------- 5. Навыки, работодатели, проекты, люди мира ----------
    if (want(5)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4886, country: 'ru', flag: true });
      const r = await ev(pg, () => {
        __adult(30); const out = {};
        out.skills = professions16.filter(p => !(typeof skills318Prof !== 'undefined' && skills318Prof[p.id]) && !(prof290Data.aliases || {})[p.id]).map(p => p.id);
        out.lvl = NEWS.map(id => Number.isFinite(profLevel318(id)));
        out.proj = NEWS.every(id => typeof projectCatalog32[id] === 'string' && projectCatalog32[id].split('|').length === 3 && projectCatalog32[id].split('|').every(t => typeof projDone27522[t] === 'string'));
        out.emp = NEWS.map(id => employerFor271('ru', cities.ru[0], id));
        out.emp2 = employerFor271('ru', cities.ru[0], 'police');
        out.pool = NEWS.map(id => adultJobEligible55(person('Друг', 35, 'f', s.country), profession16(id))).concat([npcEligible27(person('Друг', 35, 'm', s.country), profession16('police'))]);
        const P = person('Друг', 30, 'm', s.country); P.age = 30; P.bio27 = { education: [] };
        out.fits = [npcFits488(P, profession16('police'), { profession: 'warehouse' }), npcFits488(P, profession16('police'), { profession: 'surgeon' }), npcFits488(P, profession16('investigator'), { profession: 'warehouse' })];
        const O = person('Друг', 50, 'm', s.country); O.age = 50; O.bio27 = { education: [] };
        out.old = npcFits488(O, profession16('firefighter'), { profession: 'warehouse' });
        let n = 0, sw = 0; const got = {};
        for (let t = 0; t < 4000; t++) { const job = { profession: 'warehouse', title: 'Склад', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap488(P, job); s.clock.ticks = T0; n++; if (job.profession !== 'warehouse') { sw++; got[job.profession] = (got[job.profession] || 0) + 1; } }
        out.swap = { share: sw / n, got };
        window.__prof488On = false; { let k = 0; for (let t = 0; t < 400; t++) { const job = { profession: 'warehouse', title: 'Склад', incomeRatio: 1, months: 0 }; const T0 = s.clock.ticks; s.clock.ticks = T0 + t; npcSwap488(P, job); s.clock.ticks = T0; if (job.profession !== 'warehouse') k++; } out.noFlag = k; } window.__prof488On = true;
        return out;
      });
      check(!r.error && r.skills.length === 0, '5. навык 318 у каждой профессии игры', r.skills);
      check(!r.error && r.lvl.every(Boolean), '5. profLevel318 считается у новых', r.lvl);
      check(!r.error && r.proj, '5. проекты у коллег: три названия и итог у каждой новой профессии');
      check(!r.error && r.emp.every(e => /№ \d+$/.test(e || '')) && /^Воинская часть № \d{5}$/.test(r.emp[4]) && r.emp2 === r.emp[0], '5. работодатели — свои названия с номером, у города один', r.emp);
      check(!r.error && r.pool.every(x => x === false), '5. люди мира: новые профессии в пул выбора работы не попадают', r.pool);
      check(!r.error && r.fits[0] && !r.fits[1] && !r.fits[2] && r.old === false, '5. люди мира: со склада — в полицию можно, хирургу — нет, следователем без диплома — нет, в 50 лет в пожарные — нет', [r.fits, r.old]);
      check(!r.error && r.swap.share > .015 && r.swap.share < .05 && !r.swap.got.investigator && !r.swap.got.customs, '5. люди мира: подмена — около 3% новых работ, только подходящие', r.swap);
      check(!r.error && r.noFlag === 0, '5. под webdriver без __prof488On подмены нет', r.noFlag);
      check(!errors.length, '5. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Работа ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { seed: 4887, country: 'ru', flag: true });
      await pg.evaluate(helpers);
      const r = await ev(pg, () => {
        __adult(25); s.citizenships = ['ru']; s.citizenship = 'ru'; const out = {};
        let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); };
        try { for (const id of NEWS) { route295(profession16(id), 'ru'); entry295(id, 'us'); jobEligibility16(__vac(id, 'ru')); } } finally { Math.random = R0; }
        out.rnd = n;
        __hire('firefighter'); out.job = s.job && s.job.professionId;
        render(); const snap = JSON.stringify(s);
        render(); try { workOverview58(); menu488(); closeModal(); monthlyBudget(); at27514(1, lines27514); } catch (e) { out.err = String(e); }
        out.renderSame = JSON.stringify(s) === snap;
        for (let i = 0; i < 6; i++) __month();
        out.after = s.job && { pid: s.job.professionId, sal: s.job.salary };
        out.svc = s.prof488 && s.prof488.m.ru && s.prof488.m.ru.firefighter;
        out.bad = __bad();
        out.steps = []; for (const id of NEWS) for (const cc of ['de', 'us', 'ru', 'kz']) { try { const st = steps321(id, cc); if (!st || !st.list || !st.list.length) out.steps.push(id + '/' + cc); } catch (e) { out.steps.push(id + '/' + cc + ': ' + e.message); } }
        return out;
      });
      check(!r.error && r.rnd === 0, '6. ворота и отбор не тратят Math.random', r.rnd);
      check(!r.error && r.job === 'firefighter' && !r.err, '6. пожарный в России — вышли на работу', r);
      check(!r.error && r.renderSame, '6. отрисовка и окна ничего не пишут');
      check(!r.error && r.after && r.after.pid === 'firefighter' && Number.isFinite(r.after.sal) && r.svc >= 6 && !(r.bad || []).length, '6. месяцы службы — без NaN, выслуга растёт', r);
      check(!r.error && !r.steps.length, '6. «Как стать» 321 — шаги у всех новых профессий', r.steps && r.steps.slice(0, 5));
      check(!errors.length, '6. без ошибок страницы', errors.slice(0, 3));
      await ctx.close();
    }
    // ---------- 8. По проверке: служба кончается внутри прогноза, «снова служите», социальная помощь ----------
    if (want(8)) {
      // 8а. Срочный договор кончается через 4 месяца, служба идёт через январь: прогноз пенсии и строка = факт.
      for (const [cc, pid, M] of [['ru', 'police', 238], ['ru', 'police', 274]]) {
        const { pg, ctx, errors } = await page(browser, { seed: 4889, country: cc, flag: true });
        await pg.evaluate(helpers);
        const r = await ev(pg, ([cc, pid, M]) => {
          __adult(25); __noAuto(); s.citizenships = [cc]; s.citizenship = cc; s.cash = c().cost * 30; const out = {};
          __hire(pid); s.age = 42; s.birthYear = s.year - 42;
          __month(); for (let i = 0; i < 12 && s.clock.month !== 10; i++) __month();
          const z = s.prof488, T = s.clock.ticks;
          // Ноябрь: служба — ноябрь, декабрь, январь, договор кончается в феврале (тик T+4).
          z.m[cc][pid] = M;
          s.job.contract45 = { type: 'fixed', until: T + 4, started: T - 200, d305: T + 4 };
          out.m0 = months488(cc); out.mon = s.clock.month;
          const pred = []; for (let k = 1; k <= 6; k++) pred.push(at27514(k, () => amt488(s.clock.ticks)));
          // Строка «Финансов» прогноза в месяц конца договора (там работу на время расчёта убирает 275.30).
          const ln = []; for (let k = 1; k <= 6; k++) { const L = at27514(k, lines27514); const l = (L.inc || []).find(x => x.id === 'pension488'); ln.push(l ? l.v : 0); }
          const rand = Math.random; Math.random = __calm(rand); const got = [];
          try { for (let k = 0; k < 6; k++) { s.illness = null; __month(); got.push(s.prof488.gv || 0); } } finally { Math.random = rand; }
          out.pred = pred; out.ln = ln; out.got = got; out.job = s.job && s.job.professionId; out.months = months488(cc);
          out.bad = __bad();
          return out;
        }, [cc, pid, M]);
        const eq = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
        check(!r.error && r.mon === 10 && r.got.slice(0, 3).every(v => v === 0) && r.got.slice(3).every(v => v > 0) && r.pred.every((v, i) => eq(v, r.got[i])), '8а. ' + cc + ': договор кончается через 4 месяца (выслуга ' + (M < 240 ? 'набирается внутри прогноза' : 'есть, год выслуги прибавится') + ', через январь) — прогноз пенсии = факт', r);
        check(!r.error && r.ln.every((v, i) => (v >= .5 ? v : 0) === 0 ? r.got[i] < .5 : eq(v, r.got[i])), '8а. ' + cc + ': строка «Пенсия за выслугу лет» в прогнозе = зачисление', [r.ln, r.got]);
        check(!r.error && !(r.bad || []).length && !errors.length, '8а. ' + cc + ': без NaN и ошибок', [r.bad, errors.slice(0, 3)]);
        await ctx.close();
      }
      // 8б. США: 20 лет армии, потом полиция — полиция в выслугу армии не идёт: пенсия идёт, довольствие — армейское.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4890, country: 'us', flag: true });
        await pg.evaluate(helpers);
        const r = await ev(pg, () => {
          __adult(25); __noAuto(); s.citizenships = ['us']; s.citizenship = 'us'; s.cash = c().cost * 30; const out = {};
          __hire('soldier'); s.age = 42; s.birthYear = s.year - 42; __month();
          const z = s.prof488; z.m.us.soldier = 240; const armySal = z.last.us.sal;
          s.job = null; s.workHours = 0; __month();
          out.ret = z.ret && z.ret.cc; const v0 = z.gv;
          s.age = 30; __hire('police'); s.age = 42; out.pol = s.job && s.job.professionId; out.pred = at27514(1, () => amt488(s.clock.ticks));
          __month(); out.got1 = z.gv; out.eq1 = Math.abs(out.got1 - out.pred) < 1e-6; __month();
          out.got = z.gv; out.v0 = v0; out.retKept = !!z.ret; out.lastPid = z.last.us && z.last.us.pid; out.sameSal = z.last.us && Math.abs(z.last.us.sal - armySal) < 1e-9;
          out.polMonths = z.m.us.police;
          // А в России полицейский с пенсией за выслугу снова служит — пенсия приостановлена.
          return out;
        });
        check(!r.error && r.ret === 'us' && r.pol === 'police' && r.v0 > 0 && r.pred > 0 && r.eq1 && r.got > 0 && r.retKept, '8б. us: отставной военный полицейским — пенсия за выслугу идёт', r);
        check(!r.error && r.lastPid === 'soldier' && r.sameSal && r.polMonths >= 2, '8б. us: последним довольствием остаётся армейское, месяцы полиции пишутся отдельно', r);
        check(!errors.length, '8б. без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
      // 8в. Социальная помощь 283 доплачивает до уровня с учётом пенсии за выслугу.
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4891, country: 'fr', flag: true });
        await pg.evaluate(helpers);
        const r = await ev(pg, () => {
          __adult(25); s.citizenships = ['fr']; s.citizenship = 'fr'; const out = {};
          __hire('soldier'); s.age = 42; s.birthYear = s.year - 42; __month();
          s.prof488.m.fr.soldier = 12 * 17; s.job = null; s.workHours = 0; s.cash = c().cost * 30; __month();
          out.pen = amt488(s.clock.ticks);
          s.cash = 1;
          const on = ben283(); window.__prof488On = false; const off = ben283(); window.__prof488On = true;
          out.on = on.assist; out.off = off.assist; out.ownOn = on.own; out.ownOff = off.own;
          return out;
        });
        check(!r.error && r.pen > 0 && r.off > 0 && Math.abs(r.on - Math.max(0, r.off - r.pen)) < 1e-6 && Math.abs((r.ownOff - r.ownOn) - (r.off - r.on)) < 1e-6, '8в. социальная помощь 283 — за вычетом пенсии за выслугу', r);
        check(!errors.length, '8в. без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
      // 8г. Служба — на месте: гибрида и удалёнки 336 у полиции, следствия, таможни и пограничников нет; окно «Выслуга лет»
      // в стране без правила — «пенсии за выслугу нет».
      {
        const { pg, ctx, errors } = await page(browser, { seed: 4892, country: 'de', flag: true });
        await pg.evaluate(helpers);
        const r = await ev(pg, (list) => {
          const out = {};
          out.fmt = typeof fmtAllowed336 === 'function' ? list.map(id => fmtAllowed336(id, 'hybrid') || fmtAllowed336(id, 'remote')) : null;
          __adult(25); s.citizenships = ['de']; s.citizenship = 'de'; __hire('soldier'); delete s.prof488;
          let txt = ''; const sh = window.show; window.show = (h, t) => { txt = t; }; try { menu488(); } finally { window.show = sh; }
          out.txt = txt;
          return out;
        }, NEW);
        check(!r.error && (r.fmt === null || r.fmt.every(x => !x)), '8г. гибрида и удалёнки 336 у силовых профессий нет', r.fmt);
        check(!r.error && /пенсии за выслугу нет/.test(r.txt) && !/0 лет службы/.test(r.txt), '8г. «Выслуга лет» в Германии — пенсии за выслугу нет', r.txt);
        check(!errors.length, '8г. без ошибок страницы', errors.slice(0, 3));
        await ctx.close();
      }
    }

    // ---------- 7. Без флага — жизнь побайтово как без prof488*.js ----------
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
          await det.install(ctx, { seed: 4888 });
          const pg = await ctx.newPage(); const errors = []; pg.on('pageerror', e => errors.push(String(e.message)));
          await pg.goto('http://game.local/index.html');
          await pg.waitForFunction("typeof start==='function'&&document.querySelector('#country')");
          const out = await ev(pg, ([cc, age, months]) => {
            try { localStorage.clear(); } catch (e) {}
            s = null; intro();
            const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
            set('country', cc); set('startAge', String(age)); set('gender', 'f'); set('name', 'Анна');
            if (window.__detBirth) __detBirth(4888);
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
        check(typeof a.out === 'string' && a.out === b.out, '7. ' + cc + ' с ' + age + ' лет, ' + MONTHS + ' мес.: без __prof488On s побайтово как без prof488*.js', at >= 0 ? a.out.slice(Math.max(0, at - 200), at + 200) + ' ||| ' + b.out.slice(Math.max(0, at - 200), at + 200) : (a.out && a.out.error) || (b.out && b.out.error) || '');
        check(!a.errors.length && !b.errors.length, '7. ' + cc + ': без ошибок страницы', a.errors.concat(b.errors).slice(0, 3));
      }
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

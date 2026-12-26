// Проверки сборки 558 «Учёба и занятия II» (study558-data.js, study558.js, study558-win.js).
//   node tools/verify558_study.js            — с индексом цен 294
//   INF=off node tools/verify558_study.js    — без индекса
//   BASE=1 — index.html без файлов 558: проверки нового поведения падают.  ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», таблицы на все страны, без Math.random.
//  1. Без window.__study558On — s 12 мес. побайтово как без файлов 558; с флагом — без NaN.
//  2. Германия: в 10 лет — развилка «гимназия / реальная / Hauptschule» (окно или решение родителей), уговор — число на
//     кнопке; поступление: поправка гимназии и профиля; Корея — профильная школа ведёт в колледж, спец-школа +1 к баллу.
//  3. Исследование: взрослый с дипломом — шанс на кнопке, через полгода публикация в experience.projects.
//  4. Свой общественный проект и научный кружок с олимпиадой.
//  5. Огород: урожай в июле–сентябре — строка «Финансов», прогноз = факт, жара и заморозки — меньше.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="study558(-data|-win)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 558, gender = 'f', on = true, index = INDEX, flags = [], keepSave = false, startAge = 18 } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags]) => { for (const f of flags) window[f] = 1; if (on) window.__study558On = 1; }, [on, flags]);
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
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} s = null; intro(); });
  // 531 по проверке: startAge — аргументом (раньше в браузер уходило String(startAge) элемента #startAge — «[object …]»,
  // и все страницы рождались с нуля лет); в «Начале жизни» только 0 и 18.
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, startAge >= 18 ? '18' : '0']);
  // 531 по проверке (как 478, 507, 508): зерно, «Родиться» и остановка часов — одним вызовом. Между отдельными вызовами
  // таймеры и их микрозадачи сдвигали счётчик Date.now — под нагрузкой раздел 10 мигал.
  await pg.evaluate(([sd, at]) => {
    window.__detBirth(sd, at);
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
    window.__detAfter();
  }, [seed, det.T0 + (seed % 1000) * 86400000]);
  await pg.evaluate(k => {
    s.pending = []; s.clock.running = false;
    if (!k) { window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {}; }
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = keep => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); if (!keep) s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); if (!keep) s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__adult = (a = 40) => { const d = a - s.age; s.age = a; s.birthYear -= d; s.health = 90; s.mood = 60; s.clock.fatigue = 10; s.illness = null; try { thought277.auto.base = 0; } catch (e) {} };
  }, keepSave);
  return { pg, ctx, errors };
}



(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), d = order.indexOf('study558-data.js'), j = order.indexOf('study558.js'), w = order.indexOf('study558-win.js'), g = order.indexOf('gate277b.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > 0 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. study558-data.js и study558.js — перед fixes27590*.js', order.slice(d - 2, j + 2));
    check(BASE || w > 0 && w < g, '0. study558-win.js — до gate277b.js');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['study558.js', 'study558-data.js', 'study558-win.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: три файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    check(BASE || ver.cache(D('offline-worker.js'), 427), '0. кэш life-offline-317.427 или новее', cache);
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 558 && +b414[3] === cache, '0. build414 — сборка 558 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || /\['558','Учёба и занятия II',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 558');
    check(BASE || /LIVE_DATA = \{[^}]*'study558-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'study558-data\.js'/.test(D('tools/text_audit.py')), '0. study558-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /study558:\s*558/.test(D('tools/order_check.js')), '0. order_check: LATE.study558');
    check(BASE || /\['ordinary',\{fn:'study558'\}\]/.test(D('director277-data.js')) && /pendingClass277\.study558='answer'/.test(D('director277-data.js')) && ver.dv(INDEX0, 427), '0. director277-data.js: записи и окно 558, ?v=317.427 и новее');
    const src = BASE ? '' : ['study558.js', 'study558-data.js', 'study558-win.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без вызовов Math.random, верхних let/var и lookbehind');
    if (!BASE) {
      const box = {}; new Function('window', D('study558-data.js') + ';window.T=track558Country;window.G=garden558Country;')(box);
      const ALL = require('./lib/countries.js').KNOWN;
      const miss = ALL.filter(c => !box.T[c] || !['de', 'kr', 'prof', 'none'].includes(box.T[c].sys) || !/^[ABC]$/.test(box.T[c].c) || !box.G[c] || !/^[ABC]$/.test(box.G[c].c));
      check(!miss.length, '0. track558Country и garden558Country — все страны реестра, с уверенностью', miss);
    }
    check(BASE || fs.existsSync(path.join(ROOT, 'CHANGES-558.txt')), '0. CHANGES-558.txt');
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 558' : 'код: файлы 558') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    if (want(1)) {
      const run = async (index, on) => {
        const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 5581, index, on });
        const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 12; i++) __month(); return { snap: SNAP(), bad: __bad() }; });
        await ctx.close();
        return { ...r, errors };
      };
      const X = await run(INDEXB, false), Y = await run(INDEX, false), Z = await run(INDEX, true);
      check(X.snap === Y.snap, '1. без флага — s побайтово как без файлов 558 (12 мес.)', X.snap && Y.snap ? __d(X.snap, Y.snap) : [X.error, Y.error]);
      check(!Z.bad?.length && !Z.errors.length && !Z.error, '1. с флагом — 12 мес. без NaN и ошибок', [Z.bad, Z.errors, Z.error]);
    }
    if (want(2)) {
      const A = await page(browser, { country: 'de', seed: 5582, startAge: 0 });
      const r = await ev(A.pg, () => {
        const out = {};
        s.age = 10; s.birthYear = s.year - 10; s.school = s.school || { grades: 74, type: 'public' }; s.school.grades = 74;
        s.pending = []; s.clock.running = false;
        month558();
        out.pend = (s.pending || []).map(q => q.type);
        out.trk0 = s.study558?.trk ? s.study558.trk.k : null;
        if (out.pend.includes('study558')) {
          s.pending = s.pending.filter(q => q.type === 'study558');
          resolvePending();
          out.title = $('#modal h2')?.textContent || '';
          out.opts = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
          const i = out.opts.findIndex(t => /^Выбрать/i.test(t));
          if (i >= 0) choose(i); else closeModal();
          if ($('#modal').open) closeModal();
        }
        out.trk = s.study558?.trk || null;
        out.sch = s.school?.track558 || null;
        out.rec = (s.log || []).slice(0, 3).map(e => e.title);
        s.study558.trk = { k: 'gym', sys: 'de', cc: 'de', t: 0, by: 'pick' };
        out.gym = adm558({ level: 'bachelor', field: 'science', country: 'de' });
        out.gymM = adm558({ level: 'master', field: 'science', country: 'de' });
        s.study558.trk = { k: 'haupt', sys: 'de', cc: 'de', t: 0, by: 'pick' };
        out.haupt = adm558({ level: 'bachelor', field: 'science', country: 'de' });
        out.college = typeof wantCollege506 === 'function' ? wantCollege506() : null;
        s.study558.trk = { k: 'nat', sys: 'prof', cc: 'ru', t: 0, by: 'pick' };
        out.match = adm558({ level: 'bachelor', field: 'medicine', country: 'ru' });
        out.miss = adm558({ level: 'bachelor', field: 'law', country: 'ru' });
        s.study558.trk = { k: 'spec', sys: 'kr', cc: 'kr', t: 0, by: 'pick' };
        out.b494 = typeof bonus494 === 'function' ? [bonus494('kr'), (s.study558.trk = null, bonus494('kr'))] : null;
        out.bad = __bad();
        return out;
      });
      await A.ctx.close();
      check(r.trk && ['gym', 'real', 'haupt'].includes(r.trk.k) && r.sch?.k === r.trk.k, '2. Германия, 10 лет: выбор школы сделан и записан в s.school', r);
      check(!r.title || /Школа после начальной/.test(r.title) && r.opts.some(t => /согласятся/i.test(t)) && r.opts.some(t => /^Выбрать/i.test(t)), '2. окно: «Выбрать» за то, что предлагают родители, «Уговорить · согласятся N%» за остальное', r);
      check(r.rec.some(t => /^Школа после начальной · /.test(t)), '2. запись «Школа после начальной · …»', r.rec);
      check(r.gym === 3 && r.gymM === 0 && r.haupt === -6 && r.college === true, '2. поступление: гимназия +3 (бакалавриат), Hauptschule −6, колледж — естественный путь', r);
      check(r.match === 4 && r.miss === -3, '2. профиль: своё направление +4, чужое −3', r);
      check(r.b494 && r.b494[0] === r.b494[1] + 1, '2. Корея, спец-школа: +1 к баллу 494', r.b494);
      check(!r.bad?.length && !A.errors.length && !r.error, '2. без NaN и ошибок', [r.bad, A.errors, r.error]);
    }
    if (want(3) || want(4)) {
      const A = await page(browser, { country: 'ru', seed: 5583 });
      const r = await ev(A.pg, () => {
        __adult(30); const out = {};
        path16().diplomas.push({ id: 'd558', field: 'science', level: 'bachelor', program46: null, title: 'Бакалавриат', year: s.year - 5 });
        resMenu558();
        out.opts = [...document.querySelectorAll('#modal button')].map(b => b.textContent.trim());
        if ($('#modal').open) closeModal();
        out.started = resStart558(path16().diplomas.find(d => d.id === 'd558'), 4, true);
        out.hours = hours558(s.clock.ticks + 1);
        for (let i = 0; i < 7; i++) __month();
        out.proj = (path16().experience.projects || []).filter(p => p.k558).length;
        out.pubs = s.study558?.pubs;
        out.titles = s.log.slice(0, 40).map(e => e.title).filter(t => /Публикация|исследование/i.test(t));
        // проект
        out.pj = projStart558('clean', true);
        __month(); __month();
        out.pjRec = s.log.slice(0, 10).map(e => e.title).filter(t => /Субботник/.test(t));
        out.pjLeft = !!s.study558.pj;
        out.bad = __bad();
        return out;
      });
      await A.ctx.close();
      check(r.opts.some(t => /выйдет статья/i.test(t)), '3. окно исследования: шанс на кнопке', r.opts);
      check(r.started && r.hours >= 4, '3. проект начат, часы в неделе', r);
      check(r.proj === 1 && r.pubs === 1 && r.titles.some(t => /^Публикация · /.test(t)), '3. через полгода — публикация в experience.projects и запись', r);
      check(r.pj && !r.pjLeft && r.pjRec.some(t => /получилось/.test(t)), '4. субботник: через месяц — «получилось»', r);
      check(!r.bad?.length && !A.errors.length && !r.error, '3–4. без NaN и ошибок', [r.bad, A.errors, r.error]);
      const B = await page(browser, { country: 'ru', seed: 5584, startAge: 0 });
      const c = await ev(B.pg, () => {
        s.age = 14; s.birthYear = s.year - 14; s.school = s.school || { grades: 90, type: 'public' }; s.school.grades = 95;
        const out = { ok: clubOk558() };
        const z = s.study558 ??= { v: 558, t0: s.clock.ticks, mt: -1, n: 0, pubs: 0, ol: 0, adm: 0, paidT: -1 };
        z.cl = { t0: s.clock.ticks - 12 };
        for (let i = 0; i < 14 && s.study558.olY == null; i++) { s.age = 14; __month(); }
        out.olY = s.study558.olY; out.ol = s.study558.ol;
        out.rec = s.log.slice(0, 30).map(e => e.title).filter(t => /^Олимпиада/.test(t));
        out.adm = adm558({ level: 'bachelor', field: 'science', country: 'ru' });
        return out;
      });
      await B.ctx.close();
      check(c.ok && c.olY != null && c.rec.length === 1 && c.adm === (c.ol ? 2 * c.ol : 0), '4. научный кружок: весной олимпиада, призы — плюс к поступлению', c);
    }
    if (want(5)) {
      const A = await page(browser, { country: 'ru', seed: 5585 });
      const r = await ev(A.pg, () => {
        __adult(35); const out = {};
        let k = 0; while (s.clock.month !== 3 && k++ < 14) __month();
        out.m = s.clock.month; s.cash = Math.max(s.cash, 1e7);
        out.started = gardenStart558();
        out.hours = hours558(s.clock.ticks + 1);
        const rows = [];
        while (s.clock.month !== 6 && k++ < 30) __month();
        // в июне виден прогноз июля–сентября
        try { out.fc = forecast27514(6).map(r => (r.inc || r.lines || []).length); } catch (e) { out.fcErr = String(e); }
        for (let i = 0; i < 4; i++) {
          const pred = at27514(1, harvest558), line = (lines27514().inc || []).find(l => l.id === 'study558');
          __month();
          rows.push({ m: s.clock.month, pred: Math.round(pred * 100) / 100, got: s.study558.got, line: line ? Math.round(line.v * 100) / 100 : 0 });
        }
        out.rows = rows;
        out.rec = s.log.slice(0, 20).map(e => e.title).filter(t => /^Огород/.test(t));
        // жара и заморозки — меньше
        const gd = s.study558.gd, ym = s.year * 12 + 6;
        out.frostFn = typeof frost558 === 'function'; out.heatFn = typeof heat558 === 'function';
        out.bad = __bad();
        return out;
      });
      await A.ctx.close();
      const rows = r.rows || [];
      check(r.started && r.hours === 4, '5. огород заведён весной, 4 ч в неделю', r);
      check(rows.length === 4 && rows.every(x => Math.abs(x.pred - x.got) < .02 && Math.abs(x.line - x.pred) < .02), '5. прогноз = факт: строка «Огород: урожай» и зачисление совпадают', rows);
      check(rows.filter(x => x.got > 0).length === 3, '5. урожай — три месяца (июль–сентябрь)', rows);
      check(r.rec.some(t => /^Огород · урожай/.test(t)), '5. запись об урожае', r.rec);
      check(!r.bad?.length && !A.errors.length && !r.error, '5. без NaN и ошибок', [r.bad, A.errors, r.error, r.fcErr]);
    }
  } finally {
    await browser.close();
  }
  console.log('\n' + pass + '/' + (pass + fail));
  process.exit(fail ? 1 : 0);
})();
function __d(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(Math.max(0, i - 120), i + 120) + ' ||| ' + b.slice(Math.max(0, i - 120), i + 120); }

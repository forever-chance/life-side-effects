// Проверки сборки 348 «Волонтёрство» (volunteer348-data.js, volunteer348.js).
//   node tools/verify348_volunteer.js            — с индексом цен 294
//   INF=off node tools/verify348_volunteer.js    — без индекса
//   BASE=1 — index.html без volunteer348*.js: проверки нового поведения падают (так было до 348).
// Игра раздаётся с диска, сервер не нужен; детерминизм — tools/det27567.js с зерном.
//  0. Подключение (порядок, офлайн-список, кэш, director, text_audit), без Math.random и lookbehind, 25 стран, документы.
//  1. Под webdriver без window.__vol348On всё выключено.
//  2. Окно и начало: виды по возрасту, подростку — не больше 4/6 ч, часы — обязательство недели 276, запись.
//  3. Месяц: смысл 281.1, навык 318, педагогика 319, язык 310; знакомство; отъезд — месяц не засчитан; переезд — конец.
//  4. Отбор: число на кнопке = исход.
//  5. Тяжёлое: «Устали» — смысл в минус; отпускает.
//  6. Резюме 299/337: волонтёрство в перерыве смягчает его; строка «почему».
//  7. Школьные часы (us): набрали — +2 к оценке при поступлении.
//  8. Донорство, регистр, «Вы подошли»; пункт «Ищут волонтёров»; бедствие.
//  9. Отрисовка и окна не пишут, месяц не тратит Math.random, NaN нет; первый месяц старого сохранения — только снимок.
// 10. По проверке xhigh: «Устали» без качелей, здоровье 281 и роды, отбор без окна недели, тексты, бедствие, неделя, больница.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEX0.replace(/<script src="volunteer348(-data)?\.js[^"]*"><\/script>/g, '') : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'de', seed = 348, gender = 'f', on = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) window.__vol348On = 1; }, on);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: INDEX, headers: { 'content-type': 'text/html' } });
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
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__person = (role, bond = 60, age = s.age, gender) => { const p = person(role, age, gender, s.country); p.city18 = residenceCity(); p.country = s.country; s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = role; p.bond = bond; p.age = age; p.alive = true; if (gender) p.gender = gender; if (p.inner) { p.inner.trust = 70; p.inner.strain = 10; p.inner.affection = bond; } return p; };
    window.__adult = (age = 30, job = false) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = job ? generateJob() : null;
      try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {}
      __close(); s.cash = c().cost * 4; s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      const x = path16(); x.study = null;
      const L = x.languages || (x.languages = {}); for (const k of [(country16[s.country] || [])[0], 'en']) if (k) L[k] = Math.max(L[k] || 0, 4);
      if (s.director277) s.director277.y = null;
    };
    window.__cap = (fn, re) => { const old = show; let got = null; show = function (t, x, o, ...m) { if (!got && (!re || re.test(String(t)))) got = { t, x, o: (o || []).map(z => ({ label: z.label, hint: z.hint || '', disabled: !!z.disabled, why: z.why || '' })) }; return old.call(this, t, x, o, ...m); }; try { fn(); } finally { show = old; } if ($('#modal').open) closeModal(); return got; };
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(x => re.test(x.textContent)); if (b) { b.click(); return true; } return false; };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__log = re => (s.log || []).find(e => re.test(e.title));

  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без volunteer348*.js' : 'код: volunteer348*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 0. Подключение ----------
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('volunteer348-data.js'), j = order.indexOf('volunteer348.js'), f90 = order.indexOf('fixes27590-data.js'), k = order.indexOf('forks306.js');
      const prev = ['practice343.js', 'money344.js', 'admission345.js', 'prof346.js', 'circles347.js'].map(x => order.indexOf(x)).filter(i => i >= 0);
      check(BASE || d > 0 && prev.every(i => i < d) && j === d + 1 && f90 > j && k > j && ORD.tail(order, j, k), '0. volunteer348-data.js и volunteer348.js — после 343–347, перед fixes27590*.js и forks306.js', order.slice(d - 2, j + 3));
      const raw = D('offline-assets.json'), off = JSON.parse(raw);
      check(BASE || ['volunteer348.js', 'volunteer348-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: оба файла, одна строка, по порядку');
      check(BASE || /life-offline-317\.(10[8-9]|1[1-9]\d|[2-9]\d\d)/.test(D('offline-worker.js')), '0. имя кэша поднято (life-offline-317.108 или новее)');
      const dd = D('director277-data.js');
      check(BASE || /Волонтёрство закончено\|Не взяли/.test(dd) && /noticeClass277\.vol348='ordinary'/.test(dd) && /freqTable277\.vol348/.test(dd) && /director277-data\.js\?v=317\.(10[8-9]|1[1-9]\d|[2-9]\d\d)/.test(INDEX0), '0. director277-data.js: классы записей и пунктов 348, ?v=317.108');
      const ta = D('tools/text_audit.py');
      check(BASE || /LIVE_DATA = \{[^}]*'volunteer348-data\.js'/.test(ta) && /MARKUP_FILES = \{[^}]*'volunteer348-data\.js'/.test(ta), '0. volunteer348-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
      check(BASE || /volunteer348:\s*348/.test(D('tools/order_check.js')), '0. order_check: LATE.volunteer348');
      const src = BASE ? '' : D('volunteer348.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/\(\?<[!=]/.test(src) && !/\(\?<[!=]/.test(D('volunteer348-data.js')), '0. новый код случайных чисел игры не бросает, без lookbehind');
      check(BASE || /delete F\.vol348/.test(src), '0. продолжение 274 снимает s.vol348');
      check(BASE || /volunteer348/.test(D('CLAUDE.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-348.txt')) && fs.existsSync(path.join(ROOT, 'docs/plans/volunteer/plan-348.md')), '0. CLAUDE.md, CHANGES-348.txt, plan-348.md');
      const data = BASE ? null : eval(D('volunteer348-data.js').replace(/^'use strict';/, '') + ';({C:vol348Country,B:vol348Blood,K:vol348Kinds,O:vol348Order,T:vol348T})');
      const ccs = require('./lib/countries').ALL.slice() /* 357: реестр — готовые страны */;
      check(BASE || ccs.every(cc => data.C[cc] && data.C[cc].sh > 0 && data.C[cc].sh < 1 && data.C[cc].cv >= 0 && data.C[cc].cv < 1 && data.C[cc].sch >= 0 && /^[ABC]$/.test(data.C[cc].c) && data.C[cc].src), '0. vol348Country — все 25 стран: доля, резюме, школа, уверенность, источник');
      check(BASE || ccs.every(cc => data.B[cc] && data.B[cc].age[0] >= 16 && data.B[cc].age[1] > data.B[cc].age[0] && data.B[cc].gap.length === 2 && data.B[cc].gap.every(x => x >= 2) && data.B[cc].note && /^[ABC]$/.test(data.B[cc].c)), '0. vol348Blood — все 25 стран: возраст, промежуток, пояснение');
      check(BASE || data.O.every(k => data.K[k] && data.T.kinds[k] && (data.T.scenes[k] || []).length >= 3), '0. у каждого вида — название, описание и три зарисовки');
    }

    // ---------- 1. Под webdriver без флага — выключено ----------
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser, { on: false });
      const r = await ev(pg, () => { __adult(30); for (let i = 0; i < 4; i++) __month(); const cat = typeof actionCatalog24 === 'function' ? actionCatalog24().some(a => a.id === 'vol348') : false; return { st: !!s.vol348, cat }; });
      check(!BASE && r && r.st === false && r.cat === false, '1. без window.__vol348On состояние не заводится и действия нет', r);
      check(errors.length === 0, '1. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 2–5. Окно, начало, месяц ----------
    if (want(2) || want(3) || want(4) || want(5)) {
      const { pg, ctx, errors } = await page(browser, { country: 'de', seed: 3481 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(15); __month(); // первый месяц — снимок
        out.snap = s.vol348 && s.vol348.init != null && !s.vol348.cur;
        const m = __cap(() => volMenu348(), /^Волонтёрство$/);
        out.teenOpts = m && m.o.map(o => [o.label, o.disabled, o.why]);
        const st = __cap(() => startMenu348('shelter'), /Приют/);
        out.teenSix = st && st.o.find(o => o.label === '6 ч/нед.');
        __adult(30); s.vol348 = null; __month();
        // начать: приют 4 ч
        draftFor348('shelter').h = 4; startGo348('shelter'); if ($('#modal').open) closeModal();
        out.cur = s.vol348.cur && [s.vol348.cur.k, s.vol348.cur.h];
        out.rec = __log(/^Волонтёрство · Приют$/)?.text;
        const hm = __cap(() => hobbyMenu(), /Хобби и общение/); out.hobby = hm && hm.o.some(o => o.label === 'Волонтёрство'); out.cat = actionCatalog24().some(a => a.id === 'vol348');
        out.sched = schedule23().vol348;
        out.week = (week276().lines || []).find(l => l.key === 'vol348');
        const m0 = meaning2811();
        const own0 = own318(view318(), 'vettech');
        for (let i = 0; i < 3; i++) { s.clock.fatigue = 20; __month(); }
        out.mo = s.vol348.cur.mo;
        out.mean = [m0, meaning2811(), meaning348()];
        out.skill = [own0, own318(view318(), 'vettech'), s.vol348.sk.vettech];
        // в отъезде месяц не засчитывается
        const keepAt = heroAt278; heroAt278 = () => ({ at: 'trip', text: 'Вы в поездке' }); const mo0 = s.vol348.cur.mo; __month(); out.trip = [mo0, s.vol348.cur.mo]; heroAt278 = keepAt;
        // занятия с детьми → педагогика
        stop348('stop'); out.stopRec = __log(/^Волонтёрство закончено · Приют$/)?.text;
        const p0 = ped319(); start348('kids', 10); for (let i = 0; i < 6; i++) { s.clock.fatigue = 20; __month(); } out.ped = [p0, ped319()];
        stop348('stop');
        // язык: приехали из другой страны
        s.birthCountry = 'fr'; const L = path16().languages, loc = local310(); L[loc] = 1.2; (path16().native ||= []).splice(0); start348('lang', 6); const l0 = L[loc]; for (let i = 0; i < 4; i++) { s.clock.fatigue = 20; __month(); } out.lang = [l0, L[loc]];
        // переезд — конец
        s.vol348.cur.city = 'Другой город'; __month(); out.move = [!!s.vol348.cur, __log(/^Волонтёрство закончено · Языковое кафе$/)?.text];
        // отбор: число = исход
        out.acc = [];
        for (let n = 0; n < 6; n++) {
          s.vol348.cur = null; s.vol348.rej = {}; s.vol348.rej['hotline#'] = n; s.clock.ticks += 1;
          const pr = accChance348('hotline'), roll = accRoll348('hotline');
          const b = __cap(() => startMenu348('hotline'), /Телефон доверия/);
          const btn = b && b.o[0].label;
          draftFor348('hotline').h = 4; startGo348('hotline'); if ($('#modal').open) closeModal();
          out.acc.push({ pr, roll, btn, got: !!s.vol348.cur, rej: s.vol348.rej.hotline != null });
          if (s.vol348.cur) stop348('stop');
        }
        // тяжёлое: устали
        s.vol348.cur = null; s.vol348.rej = {}; start348('elder', 6);
        for (let i = 0; i < 9; i++) { s.clock.fatigue = 80; __month(); }
        out.tired = [s.vol348.cur.tired != null, !!__log(/^Устали · Одинокие старики$/), meaning348()];
        for (let i = 0; i < 4; i++) { s.clock.fatigue = 30; __month(); }
        out.rest = [s.vol348.cur.tired == null, !!__log(/^Отпустило · /), meaning348()];
        out.bad = __bad();
        return out;
      });
      if (r && r.error) console.log("ERR", r.error);
      check(!BASE && r && r.snap, '2. первый месяц — только снимок', r && r.snap);
      check(!BASE && r && r.teenOpts && r.teenOpts.find(o => /Одинокие старики/.test(o[0]))?.[1] && /С 16 лет/.test(r.teenOpts.find(o => /Одинокие старики/.test(o[0]))[2]) && !r.teenOpts.find(o => /Приют/.test(o[0]))[1], '2. подросток 15 лет: приют можно, старики — «С 16 лет»', r && r.teenOpts);
      check(!BASE && r && r.teenSix && r.teenSix.disabled && /не больше 4 ч/.test(r.teenSix.why), '2. подростку до 16 — не больше 4 ч/нед.', r && r.teenSix);
      check(!BASE && r && r.cur && r.cur[0] === 'shelter' && r.cur[1] === 4 && /4 ч в неделю/.test(r.rec || ''), '2. начать: приют, 4 ч, запись', r && [r.cur, r.rec]);
      check(!BASE && r && r.hobby && r.cat, '2. «Хобби и общение» и «Найти действие» — «Волонтёрство»', r && [r.hobby, r.cat]);
      check(!BASE && r && r.sched === 4 && r.week && r.week.hours === 4 && r.week.kind === 'commitment', '2. часы — обязательство недели 276', r && [r.sched, r.week]);
      check(!BASE && r && r.mo === 3 && r.mean && r.mean[2] >= 2 && r.mean[1] > r.mean[0], '3. смысл 281.1 растёт со второго месяца', r && [r.mo, r.mean]);
      check(!BASE && r && r.skill && r.skill[1] > r.skill[0] && r.skill[2] > 0 && r.skill[2] <= 12, '3. навык 318 «Ветеринарный техник» понемногу растёт', r && r.skill);
      check(!BASE && r && r.trip && r.trip[0] === r.trip[1], '3. в поездке месяц не засчитан', r && r.trip);
      check(!BASE && r && /Позади/.test(r.stopRec || ''), '3. закончить — запись', r && r.stopRec);
      check(!BASE && r && r.ped && r.ped[1] >= r.ped[0] + 1, '3. занятия с детьми — педагогика 319 целыми баллами', r && r.ped);
      check(!BASE && r && r.lang && r.lang[1] > r.lang[0], '3. языковое кафе — язык страны растёт у приехавшего', r && r.lang);
      check(!BASE && r && r.move && r.move[0] === false && /прежнем городе/.test(r.move[1] || ''), '3. переезд — волонтёрство осталось в прежнем городе', r && r.move);
      check(!BASE && r && r.acc && r.acc.length === 6 && r.acc.every(a => a.btn === 'Подать заявку · возьмут ' + Math.round(a.pr * 100) + '%' && a.got === (a.roll < a.pr) && a.rej === !a.got) && r.acc.some(a => a.got) && r.acc.some(a => !a.got) , '4. отбор: число на кнопке = исход', r && r.acc);
      check(!BASE && r && r.tired && r.tired[0] && r.tired[1] && r.tired[2] < 0, '5. тяжёлое: «Устали» — смысл в минус', r && r.tired);
      check(!BASE && r && r.rest && r.rest[0] && r.rest[1] && r.rest[2] > 0, '5. отпустило — смысл снова в плюс', r && r.rest);
      check(!BASE && r && r.bad && r.bad.length === 0, '3. NaN нет', r && r.bad);
      check(errors.length === 0, '2–5. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 6. Резюме ----------
    if (want(6)) {
      const { pg, ctx, errors } = await page(browser, { country: 'uk', seed: 3482 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(32); __month();
        const x = path16(); x.experience.employment = [{ title: 'Продавец', profession: 'retail', end: s.clock.ticks - 1, months: 30 }];
        for (let i = 0; i < 6; i++) __month();
        const v = { country: s.country };
        const g0 = ctx299(v).gap;
        start348('food', 4); for (let i = 0; i < 4; i++) { s.clock.fatigue = 20; __month(); }
        const c1 = ctx299(v); const keep = s.vol348; s.vol348 = null; const c0 = ctx299(v); s.vol348 = keep; out.g = [c0.gap, c1.gap, c1.vol348, (jobs299Cfg.gap.free + (c0.gap - jobs299Cfg.gap.free) * .65)];
        const o = { parts: { gap: .8, burn: 1, short: 1, age: 1 }, vol348: .35 };
        out.why = oddsWhy299(o);
        return out;
      });
      check(!BASE && r && r.g && r.g[2] === .35 && r.g[1] < r.g[0] && Math.abs(r.g[1] - r.g[3]) < 1e-9, '6. резюме: волонтёрство в перерыве — перерыв читают на 35% мягче (uk)', r && r.g);
      check(!BASE && r && r.why && r.why.some(t => /волонтёрство в резюме/.test(t)), '6. строка «почему такой шанс»', r && r.why);
      check(errors.length === 0, '6. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 7. Школьные часы ----------
    if (want(7)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 3483 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(15); __month();
        s.school = s.school || {}; s.school.grades = 70;
        const p = { level: 'bachelor', field: 'business' };
        const g0 = admGrade320(p);
        start348('food', 4);
        let n = 0; while (s.vol348.sch.done == null && n < 20) { s.clock.fatigue = 20; __month(); n++; }
        out.n = n; out.rec = !!__log(/^Часы волонтёрства набраны$/);
        const g1 = admGrade320(p); const dn = s.vol348.sch.done; s.vol348.sch.done = null; const g2 = admGrade320(p); s.vol348.sch.done = dn;
        out.g = [g2 && g2.g, g1 && g1.g, g0 && g0.g];
        return out;
      });
      check(!BASE && r && r.rec && r.n >= 2 && r.n <= 3, '7. США: 40 школьных часов набраны за 2–3 месяца по 4 ч', r);
      check(!BASE && r && r.g[0] != null && Math.abs(r.g[1] - Math.min(100, r.g[0] + 2)) < 1e-9, '7. к оценке при поступлении +2', r && r.g);
      check(errors.length === 0, '7. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 8. Донорство, регистр, пункты, бедствие ----------
    if (want(8)) {
      const { pg, ctx, errors } = await page(browser, { country: 'ru', seed: 3484, gender: 'm' });
      const r = await ev(pg, () => {
        const out = {};
        __adult(25); __month();
        out.don1 = donate348(false); out.donRec = __log(/^Сдали кровь$/)?.text;
        out.gapWhy = donWhy348();
        __month(); out.don2 = donate348(false);
        __month(); __month(); out.don3 = donate348(false);
        st348().don.auto = true; for (let i = 0; i < 6; i++) __month(); out.donN = s.vol348.don.n;
        join348(); out.reg = !!s.vol348.reg && !!__log(/^Регистр доноров$/);
        s.vol348.bm = { t: s.clock.ticks, until: s.clock.ticks + 1, st: 'open' };
        out.itemsBm = decisionItems24().some(i => i.ref.kind === 'marrow348');
        const w = __cap(() => openDecision24('marrow348', 'bm:' + s.vol348.bm.t), /Вы подошли/);
        out.bmOpts = w && w.o.map(o => o.label);
        marrowAnswer348(true); out.bmRec = !!__log(/^Донорство костного мозга$/); out.bmn = s.vol348.bmn;
        // пункт «Ищут волонтёров»
        s.vol348.inv.it = { k: 'food', t: s.clock.ticks, until: s.clock.ticks + 2, why: 'any' };
        const it = decisionItems24().find(i => i.ref.kind === 'vol348'); out.inv = it && it.title;
        const w2 = __cap(() => openDecision24('vol348', it.ref.id), /Продуктовый банк/); out.invOpen = w2 && w2.t;
        // бедствие своё 331
        s.country331 = s.country331 || {}; s.country331.hist = [{ t: s.clock.ticks, t0: s.clock.ticks, kind: 'flood', sev: 2 }];
        out.dis = [!!disNow348(), why348('dis')];
        s.vol348.inv.it = null; s.vol348.inv.dis = null; s.vol348.inv.last = null; __month();
        out.disItem = (decisionItems24().find(i => i.ref.kind === 'vol348') || {}).title;
        start348('dis', 6); out.disCur = s.vol348.cur && s.vol348.cur.until;
        for (let i = 0; i < 7; i++) __month(); out.disEnd = [!!s.vol348.cur, __log(/^Волонтёрство закончено · После бедствия$/)?.text];
        // регион — чистая функция
        let hits = 0; for (let y = 0; y < 400; y++) if (region348('in', y)) hits++; out.regIn = hits / 400;
        hits = 0; for (let y = 0; y < 400; y++) if (region348('nl', y)) hits++; out.regNl = hits / 400;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.don1 && /Первый раз/.test(r.donRec || '') && /Следующая сдача — с /.test(r.gapWhy || ''), '8. сдать кровь: запись и следующая сдача — через 2 мес. (ru, мужчина)', r && [r.don1, r.donRec, r.gapWhy]);
      check(!BASE && r && r.don2 === false && r.don3 === true && r.donN >= 5, '8. промежуток держится; «сдавать регулярно» — само', r && [r.don2, r.don3, r.donN]);
      check(!BASE && r && r.reg && r.itemsBm && r.bmOpts && r.bmOpts.includes('Согласиться') && r.bmRec && r.bmn === 1, '8. регистр и «Вы подошли»: пункт, окно, запись', r);
      check(!BASE && r && r.inv === 'Ищут волонтёров · Продуктовый банк' && /Продуктовый банк/.test(r.invOpen || ''), '8. пункт «Ищут волонтёров» открывает вид', r && [r.inv, r.invOpen]);
      check(!BASE && r && r.dis[0] && r.dis[1] === '' && /наводнения/.test(r.disItem || ''), '8. своё бедствие 331 — помощь после бедствия и пункт', r && [r.dis, r.disItem]);
      check(!BASE && r && r.disEnd && r.disEnd[0] === false && /справились/.test(r.disEnd[1] || ''), '8. помощь после бедствия кончается сама', r && r.disEnd);
      check(!BASE && r && r.regIn > .15 && r.regIn < .35 && r.regNl > .01 && r.regNl < .1, '8. бедствие в регионе: Индия чаще, Нидерланды реже', r && [r.regIn, r.regNl]);
      check(!BASE && r && r.bad && r.bad.length === 0, '8. NaN нет', r && r.bad);
      check(errors.length === 0, '8. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }

    // ---------- 9. Отрисовка и месяц ----------
    if (want(9)) {
      const { pg, ctx, errors } = await page(browser, { country: 'nl', seed: 3485 });
      const r = await ev(pg, () => {
        const out = {};
        __adult(68); __month();
        start348('events', 6); for (let i = 0; i < 3; i++) __month();
        const A = SNAP();
        render(); volMenu348(); if ($('#modal').open) closeModal(); startMenu348('eco'); if ($('#modal').open) closeModal();
        decisionItems24(); meaning2811(); week276(); try { items27576(); } catch (e) {}
        out.diff = __diff(A, SNAP());
        // месяц 348 не тратит Math.random (новый человек — под своим генератором)
        let n = 0; for (let i = 0; i < 24; i++) { s.vol348.mt = null; s.vol348.met = -999; s.clock.ticks += 1; const stop = __rand(); try { month348(); } finally { n += stop(); } }
        out.rand = n;
        out.met = (s.people || []).filter(p => p.vol348).length;
        out.bad = __bad();
        return out;
      });
      check(!BASE && r && r.diff && r.diff.length === 0, '9. отрисовка и окна не пишут', r && r.diff);
      check(!BASE && r && r.rand === 0, '9. месяц 348 не тратит Math.random', r && r.rand);
      check(!BASE && r && r.met >= 1, '9. знакомство на волонтёрстве (за 2 года)', r && r.met);
      check(!BASE && r && r.bad && r.bad.length === 0, '9. NaN нет', r && r.bad);
      check(errors.length === 0, '9. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }


    // ---------- 10. По проверке xhigh ----------
    if (want(10)) {
      const { pg, ctx, errors } = await page(browser, { country: 'us', seed: 3486, gender: 'f' });
      const r = await ev(pg, () => {
        const out = {};
        // первый месяц: дело, начатое до первого хода, засчитывается
        __adult(30); s.vol348 = null; start348('food', 4); __month(); out.first = s.vol348.cur.mo;
        stop348('stop');
        // P2-1: телефон доверия 6 ч при низкой усталости — «устали» не качается, записи не чаще раза в год
        start348('hotline', 6); const seq = [];
        for (let i = 0; i < 40; i++) { s.clock.fatigue = 20; __month(); seq.push(s.vol348.cur.tired != null ? 'T' : '-'); }
        out.cycle = seq.join(''); out.tiredRecs = (s.log || []).filter(e => /^(Устали|Отпустило) · /.test(e.title)).length;
        // снизили часы — отпускает
        s.vol348.cur.h = 4; for (let i = 0; i < 8 && s.vol348.cur.tired != null; i++) { s.clock.fatigue = 20; __month(); } out.rest = s.vol348.cur.tired == null ? true : [s.vol348.cur.cool, s.clock.fatigue, s.vol348.cur.mo, s.illness && s.illness.name, heroAt278().at];
        stop348('stop');
        // P2-2: план 281 в паллиативе — донорство нельзя, месяц не засчитан
        s.ill281 = { v: 1, plan: { st: 'pal', id: 'x', n: 1 }, hist: [], chronic: [], n: 1 };
        out.palDon = donWhy348(); out.palCount = counted348(); out.palWhy = why348('food');
        s.ill281.plan.st = 'dx'; out.dxDon = donWhy348();
        s.ill281 = { v: 1, plan: null, hist: [], chronic: [{ id: 'y' }], n: 1 }; out.chrDon = donWhy348();
        s.ill281 = null;
        // после родов
        st348().preg = s.clock.ticks - 2; out.postDon = donWhy348(); st348().preg = null;
        // стража — своя причина
        const kc = courtCustody94; courtCustody94 = () => true; out.jailDon = donWhy348(); courtCustody94 = kc;
        // костный мозг: болезнь — «Согласиться» серая
        join348(); s.vol348.bm = { t: s.clock.ticks, until: s.clock.ticks + 1, st: 'open' }; s.illness = { name: 'Грипп', left: 1 };
        const mw = __cap(() => marrowMenu348(), /Вы подошли/); out.bmDis = mw && mw.o[0].disabled; marrowAnswer348(true); out.bmSt = s.vol348.bm.st; s.illness = null;
        // P2-3: отказ предрешён — окно недели не открывается
        s.workHours = 80; s.job = s.job || generateJob(); let n = 0;
        while (n < 30) { s.vol348.rej = {}; s.vol348.rej['hotline#'] = n; if (!(accRoll348('hotline') < accChance348('hotline'))) break; n++; }
        draftFor348('hotline').h = 10; const L0 = (s.log || []).length; startGo348('hotline');
        out.gate = { recNo: !!__log(/^Не взяли · Телефон доверия$/), grew: (s.log || []).length > L0, cur: !!s.vol348.cur };
        s.workHours = 40;
        // тексты
        st348().don.auto = true; const vm = __cap(() => volMenu348(), /Волонтёрство/); out.autoLbl = vm && vm.o.map(o => o.label).find(l => /Сдавать/.test(l)); st348().don.auto = false;
        s.vol348.rej = {};
        // своё бедствие: пожар в доме — нет; тяжёлое наводнение, ждущее окно 331 — да; в другой стране — нет
        s.country331 = s.country331 || {}; s.country331.hist = [{ t0: s.clock.ticks, t: s.clock.ticks, kind: 'fire', sev: 2 }]; s.country331.dis = null;
        const keepReg = region348; region348 = () => null;
        out.fire = !!disNow348();
        s.country331.hist = []; s.country331.dis = { t: s.clock.ticks, kind: 'flood', sev: 2 }; out.flood = disNow348();
        s.country331.dis.sev = 1; out.light = !!disNow348(); s.country331.dis.sev = 2;
        const sm = __cap(() => startMenu348('dis'), /После бедствия/); out.disRow = sm && sm.o ? null : null;
        start348('dis', 4); const cm = (function () { const old = show; let rows = null; show = function (t, x, o, ...m) { return old.call(this, t, x, o, ...m); }; try { stop348('stop'); } finally { show = old; } return rows; })();
        s.vol348.ccT = s.clock.ticks + 1; out.moved = !!disNow348(); s.vol348.ccT = null; s.country331.dis = null; region348 = keepReg;
        // строка недели — не сжимаемая; подписи в «Неделя не сходится»
        start348('food', 6); const line = (week276().lines || []).find(l => l.key === 'vol348'); out.always = line && line.always === true;
        out.light = (lightenOptions276(week276(), () => {}) || []).map(o => o.label).filter(l => /Волонтёрство/.test(l));
        // часы в отъезде — нет
        const ka = heroAt278; heroAt278 = () => ({ at: 'lang', text: 'на программе' }); out.awayH = schedule23().vol348 || 0; heroAt278 = ka;
        stop348('stop');
        // больница: ушли из медицины — дело кончается
        s.vol348.cur = { k: 'med', h: 4, t0: s.clock.ticks, cc: s.country, city: residenceCity(), mo: 0, tm: 0, cool: 0, tired: null, until: null, dk: null };
        s.job = null; path16().study = null; __month(); out.med = [!!s.vol348.cur, __log(/^Волонтёрство закончено · Больница$/)?.text];
        // подросток до 16 — смысл не прибавляется
        __adult(14); s.vol348.cur = null; start348('food', 4); for (let i = 0; i < 3; i++) __month(); out.teenMean = s.age < 16 ? meaning348() : 'age ' + s.age;
        // школьные часы — только для поступления в us/ca
        s.vol348.sch.done = s.clock.ticks; out.bonusUs = schoolBonus348({ level: 'bachelor', country: 'us' }); out.bonusDe = schoolBonus348({ level: 'bachelor', country: 'de' });
        out.bad = __bad();
        return out;
      });
      if (r && r.error) console.log('ERR', r.error);
      check(!BASE && r && r.first === 1, '10. дело, начатое до первого хода, засчитывается в первом месяце', r && r.first);
      check(!BASE && r && /T{20,}$/.test(r.cycle || '') && r.tiredRecs <= 1, '10. P2-1 телефон доверия 6 ч: «устали» без качелей, записей не больше одной', r && [r.cycle, r.tiredRecs]);
      check(!BASE && r && r.rest === true, '10. P2-1 снизили часы — отпустило', r && r.rest);
      check(!BASE && r && r.palDon && r.palCount === false && r.palWhy && r.dxDon && r.chrDon, '10. P2-2 план 281 (паллиатив, диагноз, стабилизация) — донорство нельзя, месяц не засчитан', r && [r.palDon, r.palCount, r.palWhy, r.dxDon, r.chrDon]);
      check(!BASE && r && /После родов/.test(r.postDon || '') && /под стражей/.test(r.jailDon || ''), '10. P2-2 после родов и под стражей — свои причины', r && [r.postDon, r.jailDon]);
      check(!BASE && r && r.bmDis === true && r.bmSt === 'open', '10. P3 костный мозг при болезни — «Согласиться» серая', r && [r.bmDis, r.bmSt]);
      check(!BASE && r && r.gate && r.gate.recNo && !r.gate.cur, '10. P2-3 отказ предрешён — сразу «Не взяли», без окна недели', r && r.gate);
      check(!BASE && r && r.autoLbl && !/\[|\|/.test(r.autoLbl), '10. P3 «Сдавать, когда решу сама» — без сырой разметки', r && r.autoLbl);
      check(!BASE && r && r.fire === false && r.flood && r.flood.own && r.moved === false, '10. P3 своё бедствие: пожар в доме — нет, наводнение из ждущего окна — да, после переезда — нет', r && [r.fire, r.flood, r.moved]);
      check(!BASE && r && r.always && r.light && r.light.length >= 1 && r.light.every(l => /^«Волонтёрство»: /.test(l)), '10. P3 строка недели не сжимается; варианты — «Волонтёрство»: … (в «Освободить часы»)', r && [r.always, r.light]);
      check(!BASE && r && r.awayH === 0, '10. P3 на программе часов волонтёрства в неделе нет', r && r.awayH);
      check(!BASE && r && r.med && r.med[0] === false && /Без медицины/.test(r.med[1] || ''), '10. P3 ушли из медицины — помощь в больнице кончается', r && r.med);
      check(!BASE && r && r.teenMean === 0, '10. P3 смысл до 16 лет — 0, как база 281.1', r && r.teenMean);
      check(!BASE && r && r.bonusUs === true && r.bonusDe === false, '10. P3 школьные часы — только при поступлении в us/ca', r && [r.bonusUs, r.bonusDe]);
      check(!BASE && r && r.bad && r.bad.length === 0, '10. NaN нет', r && r.bad);
      check(errors.length === 0, '10. ошибок страницы нет', errors.slice(0, 3));
      await ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  finally { await browser.close(); }
  console.log('\nИтого: ' + pass + ' ok, ' + fail + ' FAIL');
  process.exit(fail ? 1 : 0);
})();

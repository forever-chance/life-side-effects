// Проверки сборки 386 «Личная жизнь сама и живёт сам» (auto386-data.js, auto386.js).
//   node tools/verify386_auto.js — с индексом; INF=off — без; BASE=1 — без auto386*.js (падает). ONLY=0,1,… — разделы.
//  0 подключение; 1 без __auto386On — побайтово; 2 поиск; 3 свидание; 4 встречаться = кнопка; 5 жить вместе = кнопка;
//  6 брак; 7 отдых; 8 врач; 9 письмо близкому; 10 «нет», траур, год без NaN.
const det = require('./det27567.js');
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const INDEX0 = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = process.env.BASE === '1';
const NO386 = INDEX0.replace(/<script src="auto386(-data)?\.js[^"]*"><\/script>/g, '');
const INDEX = BASE ? NO386 : INDEX0;
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1600) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 800) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 386, gender = 'f', on = true, index = INDEX, money = false, lvl = 'much' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__auto386On = 1; } }, on);
  await ctx.addInitScript(l => { window.__auto325Lvl = l; window.__move377On = 1; window.__wed359On = 1; }, lvl);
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
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    window.__month = (keep) => { if (!keep) __close(); s.clock.running = false; s.illness = null; __room(); advanceMonth(); if (!keep) s.pending = []; if ($('#modal').open) closeModal(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if (!keep) s.pending = []; if ($('#modal').open) closeModal(); } };
    window.__adult = (age = 30, o = {}) => {
      const d = age - s.age; s.age = age; s.birthYear = s.year - age; s.health = 90; s.clock.fatigue = 10; for (const p of s.people) p.age += d;
      s.people = s.people.filter(p => !['Партнер', 'Друг', 'Знакомый', 'Знакомство'].includes(p.role));
      s.job = o.job === false ? null : generateJob(); if (s.job) s.job.salary = Math.round(c().wage * 1.5);
      s.cash = c().cost * 6;
      if (o.home !== false) { try { activateHome(); moveHome('rent', residenceCity(), 'center'); } catch (e) {} }
      __close(); s.cash = c().cost * (o.cashK ?? 4); s.pending = []; s.clock.running = false; s.illness = null; s.workHours = 40;
      if (s.director277) s.director277.y = null;
      if (s.thoughts2771 && typeof thought277 !== 'undefined' && thought277.auto) thought277.auto.base = 0;
      if (s.character43) s.character43.ids = [];
    };
    window.__partner = (o = {}) => {
      const g = o.gender || (s.gender === 'f' ? 'm' : 'f');
      const P = person('Партнер', o.age ?? s.age + 1, g, s.country); s.people.push(P); try { enrichPerson(P); } catch (e) {}
      P.role = 'Партнер'; P.alive = true; P.gender = g; P.age = o.age ?? s.age + 1; P.country = o.country || s.country; P.city18 = o.city || residenceCity();
      P.bond = 80; P.inner.trust = o.trust ?? 90; P.inner.strain = o.strain ?? 5; P.inner.affection = 80; P.married = !!o.married; P.cohabit = false;
      P.privateCash = countries[P.country].cost * 2; P.occupation = 'Работает';
      if (o.own) { /* своё жильё партнёра — через estates58, как у людей мира */ }
      return P;
    };
    // Найти попытку, на которой партнёр согласится (или откажет): число на кнопке = исход, поэтому подбираем номер попытки.
    window.__labels = () => [...document.querySelectorAll('#modal button')].filter(b => !b.closest('.modal-closebar38')).map(b => ((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim()));
    window.__click = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); if (!b) return false; b.click(); return true; };
    window.__btn = re => { const b = [...document.querySelectorAll('#modal button')].find(b => re.test((typeof optLabel273 === 'function' ? optLabel273(b) : '') || b.childNodes[0]?.textContent?.trim() || b.textContent.trim())); return b ? { disabled: b.disabled || b.getAttribute('aria-disabled') === 'true' || b.classList.contains('disabled'), text: b.innerText } : null; };
    window.__modal = () => document.querySelector('#modal')?.innerText || '';
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__rand = () => { let n = 0; const R = Math.random; Math.random = () => { n++; return R(); }; return () => { Math.random = R; return n; }; };
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    window.__fcFact = (n = 6) => { const F = forecast27514(n), fact = [], logs = []; for (let k = 0; k < n; k++) { const L = s.log.length; __month(); fact.push(s.cash); logs.push(s.log.slice(0, s.log.length - L).map(e => e.title)); } return { F: F.map(f => ({ cash: f.cash, notes: f.notes, label: dateLabel86(f.tick) })), fact, logs }; };
  }, [seed, country, gender]);
  return { pg, ctx, errors };
}

function SETUP() {
  window.__goal = (kind, ctx = {}) => {
    let g = null; try { g = setGoal296(kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx); } catch (e) {}
    if (!g) { const G = goals296(); g = { id: 'goal' + (++G.n), key: kind === 'together' ? 'together:' + ctx.pid : kind, kind, ctx, t: s.clock.ticks, until: s.clock.ticks + 36, snap: {}, status: 'active' }; G.list.push(g); }
    return !!g;
  };
  window.__titles = (n = 400) => s.log.slice(0, n).map(e => e.title);
}

(async () => {
  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без auto386*.js' : 'код: auto386*.js') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  const T = () => { window.__titles = (n = 60) => s.log.slice(0, n).map(e => e.title); };
  try {
    if (want(0)) {
      const ORD = require('./order_check');
      const order = ORD.scripts(INDEX0);
      const d = order.indexOf('auto386-data.js'), j = order.indexOf('auto386.js'), p = order.indexOf('plans385.js'), k = order.indexOf('forks306.js'), q = order.indexOf('fixes27590-q.js');
      check(BASE || d === p + 1 && j === d + 1 && q > j && k > j && ORD.tail(order, j, k), '0. auto386 — сразу после plans385.js, перед fixes27590*.js и forks306.js', order.slice(p, j + 2));
      const off = JSON.parse(D('offline-assets.json'));
      check(BASE || ['auto386.js', 'auto386-data.js'].every(x => off.includes(x)) && JSON.stringify([...off].sort()) === JSON.stringify(off) && !D('offline-assets.json').endsWith('\n'), '0. offline-assets.json');
      check(BASE || /life-offline-317\.(19[3-9]|2\d\d|[3-9]\d\d)/.test(D('offline-worker.js')), '0. кэш 317.193 или новее');
      check(BASE || /LIVE_DATA = \{[^}]*'auto386-data\.js'/.test(D('tools/text_audit.py')) && /MARKUP_FILES = \{[^}]*'auto386-data\.js'/.test(D('tools/text_audit.py')), '0. text_audit');
      const src = BASE ? '' : D('auto386.js').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      check(BASE || src && !/Math\.random\s*\(/.test(src) && !/^(let|var) /m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
      check(BASE || /delete F\.auto386/.test(src), '0. продолжение снимает s.auto386');
      check(BASE || /\['answer',\{fn:'auto386'\}\]/.test(D('director277-data.js')) && /director277-data\.js\?v=317\.(19[3-9]|2\d\d|[3-9]\d\d)/.test(INDEX0), '0. записи — director277-data.js');
      check(BASE || /auto386: 386/.test(D('tools/order_check.js')), '0. order_check LATE');
      check(BASE || /386/.test(D('CLAUDE.md').split('\n## ')[0]) && fs.existsSync(path.join(ROOT, 'CHANGES-386.txt')), '0. CLAUDE.md и CHANGES-386.txt');
    }
    if (want(1)) {
      const run = async (index) => {
        const b = await page(browser, { index, on: false, seed: 3861 });
        const r = await ev(b.pg, () => { __adult(28, {}); s.clock.fatigue = 95; for (let i = 0; i < 24; i++) __month(); delete s.savedAt; return SNAP(); });
        await b.ctx.close(); return r;
      };
      const a = await run(INDEX0), c0 = await run(NO386);
      check(typeof a === 'string' && a === c0, '1. без window.__auto386On — s побайтово как без файлов (24 мес., «заметно»)', [String(a).slice(0, 200), String(c0).slice(0, 200)]);
    }
    if ([2, 3, 4, 5, 6, 7, 8, 9, 10].some(want)) {
      const b = await page(browser, { seed: 3862 });
      await b.pg.evaluate(T);
      await b.pg.evaluate(() => {
        window.lonely = () => { __adult(28, {}); s.orientation = 'hetero'; s.mood = 70; s.people = s.people.filter(p => !['Партнер', 'Бывший партнер', 'Знакомый'].includes(p.role)); };
        // Шаг личной жизни сразу: шанс месяца и пауза — в сторону (проверяем действие, а не частоту).
        window.__love = () => { const z = st386(); z.loveNext = null; z.mt = null; const keep = window.h2752; window.h2752 = k => String(k).startsWith('386|love|') ? 0 : keep(k); try { love386(z); } finally { window.h2752 = keep; } return __titles(3); };
        window.__acq = (o = {}) => { const p = person('Знакомый', s.age + 1, s.gender === 'f' ? 'm' : 'f', s.country); s.people.push(p); try { enrichPerson(p); } catch (e) {} p.role = 'Знакомый'; p.alive = true; p.city18 = residenceCity(); p.country = s.country; p.orientation = 'hetero'; p.married = false; p.rejected = false; p.unavailable18 = false; p.language18 = null; p.format18 = null; p.bond = 75; p.inner.desire = 80; p.inner.affection = 75; p.inner.trust = 75; p.inner.strain = 0; p.age = s.age + 1; Object.assign(p, o); return p; };
      });
      if (want(2)) {
        const r = await ev(b.pg, () => { lonely(); romanceState18().search = false; const t = __love(); const on = romanceState18().search; romanceState18().search = false; const t2 = __love(); return { t, on, on2: romanceState18().search, t2, bad: __bad() }; });
        check(r.on === true && /Вы решили сами · Знакомства/.test(r.t?.[0]), '2. одинокий герой сам включает поиск знакомств (запись)', r);
        check(r.on2 === false, '2. выключили поиск — сам больше не включает', r);
      }
      if (want(3)) {
        const r = await ev(b.pg, () => {
          lonely(); window.__auto325Lvl = 'some'; const p = __acq();
          const n0 = s.clock.tasks.length, w = want87(p), el = romanceEligible18(p), why = meetingWhy53(p, 'dateWalk'), t = __love(), task = s.clock.tasks.slice(n0).find(q => q.kind === 'meeting53');
          window.__auto325Lvl = 'much';
          return { w, el, why, t, kind: task?.meeting53, txt: s.log.slice(0, 3).map(e => e.text) };
        });
        check(r.t?.some(x => /Свидание · /.test(x)) && (r.kind === 'dateWalk' || r.txt.some(x => /отказ/.test(x))), '3. «немного»: зовёт на свидание на прогулке (бесплатно) того, кого к нему тянет', r);
      }
      if (want(4)) {
        const r = await ev(b.pg, () => {
          lonely(); const p = __acq({ romance18: { dates: 3, mutual: true, after: 0 } });
          const keep = SNAP(), id = p.id;
          __love(); __close(); const auto = { role: living(id).role, pair: JSON.stringify(living(id).rom316?.pair || null) }, t = __titles(4);
          s = JSON.parse(keep); __close();
          askPair316(id); __close(); const btn = { role: living(id).role, pair: JSON.stringify(living(id).rom316?.pair || null) };
          return { auto, btn, t };
        });
        check(r.auto && JSON.stringify(r.auto) === JSON.stringify(r.btn) && r.t?.some(x => /Встречаться · /.test(x)), '4. «Предложить встречаться» — тем же путём, что кнопка (askPair316: тот же ответ)', r);
      }
      if (want(5)) {
        const r = await ev(b.pg, () => {
          lonely(); const P = __partner(); P.partnerSince = s.year - 2;
          const keep = SNAP(), id = P.id, why = heroCohabitWhy323(P);
          __love(); __close(); const auto = { c: living(id).cohabit, occ: s.housing.occupant || null }, t = __titles(4);
          s = JSON.parse(keep); __close(); requestHousehold54('cohabit', true); __close();
          const btn = { c: living(id).cohabit, occ: s.housing.occupant || null };
          return { why, auto, btn, t };
        });
        check(r.why === '' && JSON.stringify(r.auto) === JSON.stringify(r.btn) && r.t?.some(x => /Жить вместе · /.test(x)), '5. жить вместе к себе — как кнопка (requestHousehold54)', r);
      }
      if (want(6)) {
        const r = await ev(b.pg, () => {
          lonely(); s.age = 34; const P = __partner({ age: 35 }); P.partnerSince = s.year - 4; P.cohabit = true; P.inner.trust = 95; P.inner.strain = 2;
          window.__auto325Lvl = 'some'; const why = marryWhy316(P), t = __love(); __close(); window.__auto325Lvl = 'much';
          return { why, t, eng: s.wed359?.eng ? { st: s.wed359.eng.st, fmt: s.wed359.eng.fmt } : null, rom: JSON.stringify(P.rom316?.marry || null), m: P.married };
        });
        check(r.t?.some(x => /Предложение · /.test(x)) && (r.eng?.fmt === 'sign' || r.rom !== 'null' || r.m), '6. предложение брака (316); «немного» — помолвка росписью вдвоём', r);
      }
      if (want(7)) {
        const r = await ev(b.pg, () => { __adult(30, {}); s.clock.tasks = s.clock.tasks.filter(q => q.kind !== 'rest'); s.clock.fatigue = 92; const z = st386(); z.restT = null; rest386(z); const has = s.clock.tasks.some(q => q.kind === 'rest'); const n = __titles(2); z.restT = null; rest386(z); return { has, n, cnt: s.clock.tasks.filter(q => q.kind === 'rest').length }; });
        check(r.has && r.n.some(x => /Отдых/.test(x)) && r.cnt === 1, '7. усталость 92 — «Восстановить силы», второй раз не дублирует', r);
      }
      if (want(8)) {
        const r = await ev(b.pg, () => {
          __adult(30, {}); s.illness = { name: 'Грипп', severity: 'средняя', left: 2, recovery23: 2 }; s.lastIllnessTick = s.clock.ticks;
          const z = st386(); doctor386(z); const early = !!s.illness.treated;
          s.lastIllnessTick = s.clock.ticks - 1; window.__auto325Lvl = 'some'; doctor386(z); window.__auto325Lvl = 'much';
          return { early, tr: !!s.illness.treated, how: s.illness.care284?.how, t: __titles(3) };
        });
        check(!r.early && r.tr && r.how === 'insurance' && r.t.some(x => /К врачу/.test(x)), '8. болезнь без лечения — через месяц врач по страховке; в первый месяц — ваше решение', r);
      }
      if (want(9)) {
        const r = await ev(b.pg, () => {
          __adult(30, {}); let M = s.people.find(p => p.alive !== false && p.role === 'Мать'); if (!M) { M = person('Мать', 58, 'f', s.country); M.role = 'Мать'; s.people.push(M); }
          M.alive = true; M.country = s.country; M.city18 = residenceCity(); M.contactTick05 = s.clock.ticks - 40; if (M.social17) M.social17.last = s.clock.ticks - 40; M.lastVisit = null; M.write27543 = null;
          const z = st386(); z.contactT = null; const keep = window.h2752; window.h2752 = k => String(k).startsWith('386|contact|') ? 0 : keep(k);
          try { const c0 = contactTick27527(M); contact386(z); contact386(z); return { c0, ct: contactTick27527(M), now: s.clock.ticks, n: s.log.slice(0, 5).filter(e => /Написать · /.test(e.title)).length }; } finally { window.h2752 = keep; }
        });
        check(r.n === 1 && r.ct === r.now, '9. давно не общались — письмо близкому (write27543), одна запись в месяц', r);
      }
      if (want(10)) {
        const r = await ev(b.pg, () => {
          lonely(); romanceState18().search = false; window.__auto325Lvl = 'off'; delete s.auto386; for (let i = 0; i < 6; i++) __month(); const off = s.auto386 === undefined && !romanceState18().search;
          window.__auto325Lvl = 'much'; delete s.auto386;
          const P0 = person('Партнер', 30, 'm', s.country); P0.role = 'Партнер'; P0.married = true; P0.alive = false; P0.died54 = { tick: s.clock.ticks - 2 }; s.people.push(P0);
          const mourn = loveOk386() === false; s.people = s.people.filter(p => p !== P0);
          for (let i = 0; i < 12; i++) __month();
          return { off, mourn, bad: __bad(), z: !!s.auto386 };
        });
        check(r.off, '10. «нет» — ничего не делает, s.auto386 не заводится', r);
        check(r.mourn, '10. траур (партнёр умер меньше года назад) — личная жизнь сама не идёт', r);
        check(!r.bad?.length && r.z, '10. год на «заметно» без NaN', r);
      }
      check(!b.errors.length, 'ошибок страницы нет', b.errors);
      await b.ctx.close();
    }
  } catch (e) { console.error(e); fail++; }
  await browser.close();
  console.log(`\nИтог: ${pass} ok, ${fail} FAIL`);
  process.exit(fail ? 1 : 0);
})();

// Проверки сборки 480 «Одно событие — одна запись» (quiet480-data.js, quiet480.js).
//   node tools/verify480_quiet.js            — с индексом цен 294
//   INF=off node tools/verify480_quiet.js    — без индекса
//   BASE=1 — index.html без файлов 480: проверки нового поведения падают.
//   ONLY=0,1,2,… — разделы; MONTHS=… — длина жизни в разделе 2 (по умолчанию 300).
//  0. Подключение, кэш, build414, order_check, text_audit, «Что нового», без Math.random и верхних let/var.
//  1. Записи: тихое решение 382 (тег «Жизнь», виды cfg480.quiet) — без записи, с последствиями — с записью; свадьба
//     друга одной записью; новоселье дописано к помощи с переездом; письмо 386 — зарисовкой раз в год; строка «Сами
//     вы в этом году» в «Итогах года»; итог события каталога, которое решил герой, — с припиской; темп каталога.
//  2. Жизнь с 18 до 40+ лет (герой решает сам, «немного», 382 и 386): «Вы решили сами» и повтор текстов — до и после;
//     с выключенными паузами (contact, pace) деньги, отношения, часы, здоровье — как без флага; без __quiet480On —
//     s побайтово как без файлов.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="quiet480(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
const MONTHS = +(process.env.MONTHS || 300);
const __d = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (JSON.stringify(x) === JSON.stringify(y)) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 120) + ' → ' + JSON.stringify(y)?.slice(0, 120)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));
const AUTO = ['__char382On', '__auto386On', '__fix408On', '__fix413On', '__fix420On', '__fix425On', '__ev449On', '__ev450On', '__ev451On', '__fr461On'];

async function page(browser, { country = 'ru', seed = 480, gender = 'f', on = true, base = false, age = '18', flags = AUTO, lvl = 'some', init = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(([on, flags, lvl]) => { for (const f of flags) window[f] = 1; if (on) window.__quiet480On = 1; if (lvl) window.__auto325Lvl = lvl; }, [on, flags, lvl]);
  if (init) await ctx.addInitScript(init);
  await ctx.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.hostname !== 'game.local') return r.abort();
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    if (rel === 'index.html') return r.fulfill({ status: 200, body: base ? INDEXB : INDEX, headers: { 'content-type': 'text/html' } });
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
  await pg.evaluate(([country, gender, age]) => {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.value = v; };
    set('country', country); set('startAge', age); set('gender', gender); set('name', ''); set('familyOrigin17', 'local');
  }, [country, gender, age]);
  await det.beforeBirth(pg, { seed, at: det.T0 + (seed % 1000) * 86400000 });
  await pg.evaluate(() => {
    start();
    try { if (typeof startupNotice180 === 'function' && startupNotice180()) finishStartup180(false); if (typeof tutorialActive180 === 'function' && tutorialActive180()) endTutorial180('skipped'); } catch (e) {}
    if ($('#modal').open) closeModal();
  });
  await det.afterBirth(pg);
  await pg.evaluate(() => {
    s.pending = []; s.clock.running = false;
    window.save = function () { return true; }; if (typeof flushSave264 === 'function') window.flushSave264 = function () {};
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; s.director277.last = {}; s.director277.rep = {}; } };
    // «Пассивный игрок»: окна очереди закрывает последним вариантом, сам ничего не нажимает.
    window.__passive = () => { for (let i = 0; i < 8 && $('#modal').open; i++) { const b = [...document.querySelectorAll('#modal .options button')].filter(x => !x.disabled); if (!b.length) { closeModal(); break; } b[b.length - 1].click(); } if ($('#modal').open) closeModal(); };
    window.__month = () => { s.clock.running = false; advanceMonth(); __passive(); if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } __passive(); } for (let i = 0; i < 3 && s.pending?.length && !s.dead; i++) { try { resolvePending(); } catch (e) {} __passive(); } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    // «Жизнь» без записей: деньги, здоровье, настроение, усталость, работа, люди (близость, тепло, доверие, напряжение), дела с часами.
    window.LIFE = () => JSON.stringify({ cash: Math.round(s.cash), health: Math.round(s.health * 10), mood: Math.round(s.mood), fat: Math.round(s.clock?.fatigue || 0), age: s.age, job: s.job ? [s.job.title, Math.round(s.job.salary || 0)] : null,
      people: (s.people || []).map(p => [p.id, p.alive, Math.round(p.bond || 0), Math.round(p.inner?.affection || 0), Math.round(p.inner?.trust || 0), Math.round(p.inner?.strain || 0)]),
      tasks: (s.clock?.tasks || []).map(t => [t.kind, t.hours]), cat: (s.catalog245?.events || []).map(q => [q.event, q.status]) });
    window.SNAPX = () => JSON.stringify(s, function (k, v) { if (this === s && ['log', 'quiet480', 'feed267', 'timeline88'].includes(k) || this === s.ui05 && k === 'eventSerial' || this === s.fix425 && k === 'last') return undefined; /* указатели на записи «Истории» (лента 267, хронология 88, счётчик записей ui05) и память выбора текста записи 425 — тоже «История» */ return k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v); });
    window.__diff = (A, B) => { const a = JSON.parse(A), b = JSON.parse(B), out = []; const walk = (x, y, p) => { if (out.length > 8) return; if (x === y) return; if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { out.push(p + ': ' + JSON.stringify(x)?.slice(0, 80) + ' → ' + JSON.stringify(y)?.slice(0, 80)); return; } for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) walk(x[k], y[k], p + '.' + k); }; walk(a, b, 's'); return out; };
    window.__stats = () => {
      const L = s.log || [], self = L.filter(e => /^Вы решили сами/.test(e.title));
      const texts = {}; let rep = 0; for (const e of L) { const k = e.title + '|' + e.text; texts[k] = (texts[k] || 0) + 1; if (texts[k] > 1) rep++; }
      const cat = (s.catalog245?.events || []);
      return { n: L.length, self: self.length, share: L.length ? self.length / L.length : 0, rep, write: L.filter(e => /^Вы решили сами · Написать/.test(e.title)).length,
        letters: L.filter(e => /^Письмо · /.test(e.title)).length, offered: cat.length, sched: cat.filter(q => q.scheduled245 || q.due != null || q.status === 'scheduled' || q.finished != null).length,
        catDec: (s.char382?.c ? Object.entries(s.char382.c).filter(([k]) => /^catalog\//.test(k)).reduce((n, [, v]) => n + v, 0) : 0),
        sum: L.filter(e => e.title === 'Итоги прожитого года' && /Сами вы в этом году/.test(e.text)).length, age: s.age,
        top: Object.entries(self.reduce((o, e) => { const k = e.title.split(' · ').slice(0, 2).join(' · ').replace(/ [А-ЯЁ][а-яё]+.*$/, ''); o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 8) };
    };
  });
  return { pg, ctx, errors };
}

(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), f78 = order.indexOf('fixes478.js'), d = order.indexOf('quiet480-data.js'), j = order.indexOf('quiet480.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > f78 && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. quiet480-data.js и quiet480.js — после fixes478.js, перед fixes27590*.js', order.slice(f78, j + 2));
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(BASE || ['quiet480.js', 'quiet480-data.js'].every(x => off.includes(x)) && JSON.stringify(off) === raw.trim() && JSON.stringify([...off].sort()) === JSON.stringify(off), '0. offline-assets.json: два файла, одна строка, по порядку');
    const ver = require('./lib/ver454');
    check(BASE || ver.cache(D('offline-worker.js'), 335), '0. кэш life-offline-317.335 или новее');
    const cache = +(/life-offline-317\.(\d+)/.exec(D('offline-worker.js')) || [0, 0])[1];
    const b414 = /const build414=\{name:'(\d+)',title:'([^']*)',cache:'317\.(\d+)'\}/.exec(D('launch414-data.js'));
    check(BASE || b414 && +b414[1] >= 480 && +b414[3] === cache, '0. build414 — сборка 480 и новее, кэш как у offline-worker.js', b414 && b414[0]);
    check(BASE || ver.dv(INDEX0, 335), '0. director277-data.js — ?v по номеру кэша');
    check(BASE || /\['480','Одно событие — одна запись',/.test(D('ui453-data.js')), '0. «Что нового» 453: строка 480');
    const TA = D('tools/text_audit.py');
    check(BASE || /LIVE_DATA = \{[^}]*'quiet480-data\.js'/.test(TA) && /MARKUP_FILES = \{[^}]*'quiet480-data\.js'/.test(TA), '0. quiet480-data.js — в LIVE_DATA и MARKUP_FILES text_audit');
    check(BASE || /quiet480:\s*480/.test(D('tools/order_check.js')), '0. order_check: LATE.quiet480');
    const src = BASE ? '' : ['quiet480.js', 'quiet480-data.js'].map(f => D(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')).join('\n');
    check(BASE || src && !/Math\.random/.test(src) && !/^(let|var)\s/m.test(src) && !/\(\?<[!=]/.test(src), '0. без Math.random, верхних let/var и lookbehind');
    const head = D('docs/CLAUDE-full.md').split('\n## ')[0];
    check(BASE || /(Текущая сборка —|до неё) 480/.test(head) && /Одно событие — одна запись с 480/.test(D('docs/CLAUDE-full.md')) && fs.existsSync(path.join(ROOT, 'CHANGES-480.txt')) && /verify480_quiet/.test(D('docs/handoff/release-suite.sh')), '0. CLAUDE.md, CHANGES-480.txt, release-suite');
    if (!BASE) {
      global.window = global; eval(D('quiet480-data.js').replace(/^'use strict';/, '') + ';global.C=cfg480;global.T=T480;');
      check(C.contact.gap[0] >= 6 && C.contact.gap[1] <= 9 && T.contact.length >= 6 && T.contact.length <= 8, '0. письма 386: пауза 6–9 мес., 6–8 текстов', [C.contact.gap, T.contact.length]);
    }
  }

  const browser = await chromium.launch();
  console.log((BASE ? 'BASE: без файлов 480' : 'код: файлы 480') + (process.env.INF === 'off' ? ' · INF=off' : ' · с индексом'));
  try {
    // ---------- 1. Записи ----------
    if (want(1)) {
      for (const on of [true, false]) {
        const { pg, ctx, errors } = await page(browser, { on });
        const r = await ev(pg, () => {
          const out = {}, has = (t, x) => (s.log || []).slice(0, 30).some(e => e.title === t && (!x || x.test(e.text)));
          const n = t => (s.log || []).filter(e => e.title === t).length;
          __room();
          // a. Тихое решение 382 — без записи; с последствиями («Решение») — с записью.
          ctx382(() => log('Вы решили сами · Прогулка · Тестовая Персона', 'Вы выбрали: «Согласиться».', 'Жизнь'));
          out.quiet = has('Вы решили сами · Прогулка · Тестовая Персона');
          ctx382(() => log('Вы решили сами · Менеджер смены', 'Вы согласились на работу.', 'Решение'));
          out.work = has('Вы решили сами · Менеджер смены');
          // b. Свадьба друга — одна запись: итог приглашения и брак в тот же месяц.
          __room();
          log('Свадьба · Нина Тестова', 'Провели время вместе.', 'Общение');
          __room();
          log('Свадьба · Нина Тестова', 'Нина Тестова и Пётр Тестов поженились. Вас на свадьбе не было.', 'Жизнь близких');
          out.wedN = n('Свадьба · Нина Тестова');
          out.wedT = (s.log.find(e => e.title === 'Свадьба · Нина Тестова') || {}).text;
          // c. Новоселье — дописка к помощи с переездом того же человека через 2 месяца.
          __room();
          log('Помощь с переездом', 'Ира Тестова: удалось разобрать и перенести коробки. Друг благодарит за помощь.', 'Отношения');
          s.clock.ticks += 2; __room();
          log('Новоселье · Ира Тестова', 'Ира Тестова прислала фото обжитой кухни.', 'Отношения');
          out.moveN = n('Новоселье · Ира Тестова');
          out.moveT = (s.log.find(e => e.title === 'Помощь с переездом') || {}).text;
          s.clock.ticks -= 2;
          // d. Письмо 386: первое — зарисовкой «Письмо · Имя», второе в тот же год — без записи.
          const P = s.people.find(p => p.alive && p.age >= 18) || s.people[0];
          __room();
          const z386 = typeof st386 === 'function' ? st386() : { n: {}, hist: [] };
          log386(z386, 'contact', { N: P.name, id: P.id }, 'auto386o');
          out.letter1 = (s.log[0] || {}).title;
          out.letter1T = (s.log[0] || {}).text;
          s.clock.ticks += 3; __room();
          const L2 = s.log.length;
          log386(z386, 'contact', { N: P.name, id: P.id }, 'auto386o');
          out.letter2 = s.log.length > L2 ? s.log[0].title : null;
          s.clock.ticks -= 3;
          out.gaps = typeof span480 === 'function' ? [...new Set(Array.from({ length: 40 }, (_, i) => span480(cfg480.contact.gap, 'cg|' + i)))].sort() : null;
          // e. Строка «Итогов года».
          const T = s.clock.ticks;
          const st = s.char382 ??= { v: 382, n: 0, h: [], c: {} }; st.h ??= [];
          st.h.push({ t: T - 2, k: 'social', g: 'yes' }, { t: T - 3, k: 'invite', g: 'yes' }, { t: T - 4, k: 'catalog', g: 'yes' }, { t: T - 5, k: 'occasion', g: 'no' }, { t: T - 30, k: 'social', g: 'yes' });
          z386.hist.push({ k: 'contact', t: T - 1 }, { k: 'contact', t: T - 6 });
          out.year = typeof yearSummary277 === 'function' ? yearSummary277('') : '';
          return out;
        });
        if (on) {
          check(r.quiet === false && r.work === true, '1a. тихое решение 382 («Жизнь») — без записи; работа («Решение») — с записью', r);
          check(r.wedN === 1 && /поженились/.test(r.wedT) && /Вы были среди гостей\./.test(r.wedT) && !/не было/.test(r.wedT), '1b. свадьба друга — одна запись: поженились, вы были среди гостей', [r.wedN, r.wedT]);
          check(r.moveN === 0 && /коробки/.test(r.moveT) && /фото обжитой кухни/.test(r.moveT), '1c. новоселье дописано к «Помощи с переездом»', [r.moveN, r.moveT]);
          check(/^Письмо · /.test(r.letter1 || '') && !/Вы решили сами/.test(r.letter1 || '') && r.letter2 === null, '1d. письмо 386 — зарисовкой «Письмо · Имя», второе в тот же год — без записи', [r.letter1, r.letter1T, r.letter2]);
          check(Array.isArray(r.gaps) && r.gaps.every(g => g >= 6 && g <= 9) && r.gaps.length >= 3, '1d. пауза писем — 6–9 мес.', r.gaps);
          check(/Сами вы в этом году: написали трём давним знакомым, приняли два приглашения, откликнулись на одну просьбу друзей и отказались от одного приглашения\./.test(r.year || ''), '1e. «Итоги года»: строка «Сами вы в этом году»', r.year);
        } else {
          check(r.quiet === true && r.wedN === 2 && r.moveN === 1 && /Вы решили сами · Написать/.test(r.letter1 || '') && !/Сами вы в этом году/.test(r.year || ''), '1. без __quiet480On — записи как прежде', r);
        }
        check(errors.length === 0, '1. без ошибок страницы' + (on ? '' : ' (без флага)'), errors);
        await ctx.close();
      }
      // f. Итог события каталога, которое решил герой, — с припиской; g. темп.
      {
        const { pg, ctx, errors } = await page(browser, { on: true });
        const r = await ev(pg, () => {
          const out = {};
          __room();
          const F = s.people.find(p => p.alive && p.age >= 18 && !['Мать', 'Отец'].includes(p.role)) || s.people.find(p => p.alive);
          F.role = 'Друг'; F.country = s.country; F.city18 = residenceCity(); F.alive = true; if (F.social17) F.social17.inactive = false;
          const f = catalogState245();
          const q = { id: 'catalog245-t480', event: 'E0091', status: 'scheduled', tick: s.clock.ticks, due: s.clock.ticks, hours: 2, country: s.country, city: residenceCity(), person: F.id };
          f.events.push(q);
          const z = st480(); z.cq[q.id] = { t: s.clock.ticks, w: 'это близкий вам человек', k: 'catalog245:' + q.id };
          s.clock.fatigue = 10;
          catalogResolve245(q);
          out.res = q.status; out.rec = (s.log.find(e => e.title === 'Помощь с переездом') || {}).text;
          // Темп: пока герой решает сам и пауза не прошла — новых событий каталога нет.
          f.events = f.events.filter(x => x.id !== q.id); f.cooldowns = {};
          out.on382 = typeof on382 === 'function' && on382();
          z.cp = s.clock.ticks + 3;
          out.blocked = catalogOffer245('E0091', { person: F.id });
          z.cp = null;
          const q2 = catalogOffer245('E0091', { person: F.id });
          out.free = !!q2;
          return out;
        });
        check(r.res === 'resolved' && /коробки/.test(r.rec || '') && /(Решили|решили|Решение ваше|Ответ дали)/.test(String(r.rec || '').replace(/^.*помощь\./, '')), '1f. итог события каталога, решённого героем, — с припиской «решили сами»', r);
        check(r.on382 && r.blocked === null && r.free === true, '1g. темп каталога: в паузе после решения героя — новых событий нет, после — есть', r);
        check(errors.length === 0, '1f. без ошибок страницы', errors);
        await ctx.close();
      }
    }

    // ---------- 2. Жизнь ----------
    if (want(2)) {
      const life = async (opts, months, out) => {
        const { pg, ctx, errors } = await page(browser, opts);
        await pg.evaluate(() => { try { s.cash = Math.max(s.cash, 200000); thought277.auto.base = 0; } catch (e) {} });
        const res = await ev(pg, async n => {
          for (let i = 0; i < n && !s.dead; i++) { __month(); if (i % 60 === 59) await new Promise(r => setTimeout(r, 0)); }
          return { st: __stats(), life: LIFE(), snap: SNAP(), snapx: SNAPX() };
        }, months);
        if (out) out.errors = errors;
        await ctx.close();
        return res;
      };
      // Сравнение «жизни» без двух прямо заказанных правок темпа: паузы писем и темпа каталога выключены.
      const offPace = () => { const f = () => { try { cfg480.contact.on = false; cfg480.pace.on = false; } catch (e) {} }; document.addEventListener('DOMContentLoaded', f); };
      const E1 = {}, E2 = {}, E3 = {};
      const A = await life({ on: false }, MONTHS, E1);
      const B = await life({ on: true }, MONTHS, E2);
      const Bp = await life({ on: true, init: offPace }, MONTHS, E3);
      console.log('   жизнь без 480:', JSON.stringify(A.st));
      console.log('   жизнь с 480:  ', JSON.stringify(B.st));
      console.log('   с 480, паузы выключены:', JSON.stringify(Bp.st));
      check(!A.error && !B.error && !Bp.error, '2. три жизни прожиты', [A.error, B.error, Bp.error]);
      check(E1.errors.length + E2.errors.length + E3.errors.length === 0, '2. без ошибок страницы', [E1.errors, E2.errors, E3.errors]);
      check(B.st && A.st && B.st.self * 2 <= A.st.self && A.st.self >= 10, '2. «Вы решили сами» — вдвое меньше и реже', [A.st && A.st.self, B.st && B.st.self]);
      check(B.st && A.st && B.st.write === 0 && A.st.write > 0, '2. «Вы решили сами · Написать» — нет', [A.st && A.st.write, B.st && B.st.write]);
      check(B.st && B.st.sum >= 1, '2. в «Итогах года» есть строка «Сами вы в этом году»', B.st);
      check(B.st && A.st && B.st.rep <= A.st.rep, '2. повторов одного текста внутри жизни — не больше', [A.st && A.st.rep, B.st && B.st.rep]);
      check(B.st && A.st && B.st.catDec <= A.st.catDec, '2. решений героя о событиях каталога — не больше, чем без 480 (темп)', [A.st && A.st.catDec, B.st && B.st.catDec]);
      check(A.snapx && Bp.snapx && A.snapx === Bp.snapx, '2. паузы выключены: s без «Истории» (s.log, лента 267, хронология 88, счётчик записей, тексты 425) и s.quiet480 — побайтово как без флага (' + MONTHS + ' мес.)', A.snapx && Bp.snapx ? __d(A.snapx, Bp.snapx) : '');
      check(A.life && Bp.life && A.life === Bp.life, '2. паузы выключены: деньги, люди, часы, здоровье — как без флага', Bp.life && A.life ? (() => { const a = JSON.parse(A.life), b = JSON.parse(Bp.life), o = []; for (const k of Object.keys(a)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) o.push(k + ': ' + JSON.stringify(a[k]).slice(0, 200) + ' → ' + JSON.stringify(b[k]).slice(0, 200)); return o; })() : '');
      // Без флага — побайтово как без файлов.
      if (!BASE) {
        const C = await life({ on: false, base: true }, 120);
        const A2 = await life({ on: false }, 120);
        check(C.snap && A2.snap && C.snap === A2.snap, '2. без __quiet480On — s побайтово как без файлов 480 (120 мес.)', C.snap && A2.snap ? [C.snap.length, A2.snap.length] : [C.error, A2.error]);
      }
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();

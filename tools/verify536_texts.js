// Проверки сборки 536 «Частые записи II» (fixes536-data.js, fixes536.js).
//   node tools/verify536_texts.js           — с индексом цен 294
//   INF=off node tools/verify536_texts.js   — без индекса
//   BASE=1 — index.html без файлов 536: проверки нового поведения падают.
//   ONLY=0,1,… — разделы.
//  0. Подключение, кэш, build414, order_check, «Что нового», прежние тексты есть в коде, 8–12 вариантов.
//  1. Каждый шаблон даёт разные варианты, подряд не тот же, факты и приписки на месте; разметка раскрыта; чужое не меняется.
//  2. Настоящие пути игры: весточка pets475, «Узнали в городе» 486, свидание 386, письмо 480.
//  3. Без window.__fix536On — s побайтово как без файлов 536 (24 мес.); с флагом — без ошибок и NaN.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const D = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const { chromium } = require('playwright');
const det = require('./det27567.js');
const V454 = require('./lib/ver454');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const INDEX0 = D('index.html');
const INDEXB = INDEX0.replace(/<script src="fixes536(-data)?\.js[^"]*"><\/script>/g, '');
const BASE = process.env.BASE === '1';
const INDEX = BASE ? INDEXB : INDEX0;
let pass = 0, fail = 0;
const check = (ok, label, extra = '') => { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + label + (extra !== '' && !ok ? ' — ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1400) : '')); };
const ev = (pg, fn, arg) => pg.evaluate(fn, arg).catch(e => ({ error: String(e.message || e).slice(0, 900) }));
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null;
const want = n => !ONLY || ONLY.has(String(n));

async function page(browser, { country = 'ru', seed = 536, gender = 'f', on = true, base = false, age = '18' } = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  await ctx.addInitScript(inf => { if (inf === 'off') window.__inf294Off = true; }, process.env.INF || '');
  await ctx.addInitScript(on => { if (on) { window.__fix536On = 1; window.__quiet480On = 1; } }, on);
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
    window.__close = () => { if ($('#modal').open) closeModal(); s.pending = []; };
    window.__room = () => { const g = s.director277?.g; if (g) { g.w = 9; g.mi = 0; g.imp = []; g.calm = -1; g.held = []; } if (s.director277) { s.director277.y = null; s.director277.sk = []; } };
    window.__month = () => { __close(); s.clock.running = false; __room(); advanceMonth(); if ($('#modal').open) closeModal(); s.pending = []; if (s.clock.yearDue && !s.dead) { try { transact('year', rollYear); } catch (e) { s.clock.yearDue = false; } if ($('#modal').open) closeModal(); s.pending = []; } };
    window.SNAP = () => JSON.stringify(s, (k, v) => k === 'choiceActive' || k === 'savedAt' ? undefined : (typeof v === 'number' && !Number.isFinite(v) ? 'N:' + v : v));
    window.__bad = () => { const bad = []; const seen = new WeakSet(); const walk = (o, p, d) => { if (!o || typeof o !== 'object' || seen.has(o) || d > 60) return; seen.add(o); for (const k of Object.keys(o)) { if (d === 0 && ['log', 'eventAudit05', 'taskArchive05'].includes(k)) continue; const v = o[k]; if (typeof v === 'number' && !Number.isFinite(v)) bad.push(p + '.' + k); else if (v && typeof v === 'object') walk(v, p + '.' + k, d + 1); } }; walk(s, 's', 0); return bad; };
    // Человек «как настоящий»: заводит игра (socialPerson115, enrichPerson), правим только нужные поля.
    window.__mk = (role, age, gender, extra) => { const p = socialPerson115(role, age, s.country, residenceCity(), 'family'); p.role = role; p.gender = gender; p.age = age; p.city18 = residenceCity(); s.people.push(p); enrichPerson(p); Object.assign(p, extra || {}); return p; };
    // Бросок 0 на время вызова (все шансы «выпали»): так видно, что условие сходится и окно встаёт в очередь.
    window.__zero = (names, fn) => { const keep = names.map(n => window[n]); names.forEach(n => { window[n] = () => 0; }); try { return fn(); } finally { names.forEach((n, i) => { window[n] = keep[i]; }); } };
  });
  return { pg, ctx, errors };
}


(async () => {
  if (want(0)) {
    const ORD = require('./order_check');
    const order = ORD.scripts(INDEX0), g = order.indexOf('goals534.js'), d = order.indexOf('fixes536-data.js'), j = order.indexOf('fixes536.js'), f90 = order.indexOf('fixes27590-data.js');
    check(BASE || d > g && j === d + 1 && f90 > j && ORD.tail(order, j, f90), '0. fixes536-data.js и fixes536.js — после goals534.js, перед fixes27590*.js', order.slice(g, j + 2));
    check(/fixes536: *536\b/.test(D('tools/order_check.js')), '0. LATE.fixes536');
    const raw = D('offline-assets.json'), off = JSON.parse(raw);
    check(off.includes('fixes536.js') && off.includes('fixes536-data.js') && !raw.endsWith('\n'), '0. offline-assets: два файла, без перевода строки');
    check(V454.cache(D('offline-worker.js'), 407), '0. кэш не меньше 317.407');
    check(/name:'(53[6-9]|5[4-9]\d)'/.test(D('launch414-data.js')), '0. build414 не меньше 536');
    check(D('ui453-data.js').includes("['536',"), '0. «Что нового»: строка 536');
    check(D('tools/text_audit.py').includes("LIVE_DATA = {'fixes536-data.js'") && D('tools/text_audit.py').includes("MARKUP_FILES = {'fixes536-data.js'"), '0. fixes536-data.js в LIVE_DATA и MARKUP_FILES');
    const code = D('fixes536.js') + D('fixes536-data.js');
    check(!/Math\.random/.test(code) && !/^(let|var) /m.test(code), '0. без Math.random и верхних let/var');
    const src = [['pets475-data.js', 'А ведь когда-то вы заметили <его|её> во дворе.'], ['fame486-data.js', 'Видел вас на уборке парка. Хорошее дело'], ['auto386-data.js', "date:'Вы позвали на свидание: {N}. {W}'"], ['auto386-data.js', "date:'Между вами давно что-то есть.'"], ['char382-data.js', "'x.money':'тратить на это деньги сейчас не хотелось'"], ['fixes2757.js', 'Признаётся, что по дому всё тяжелее. Вы ничего не должны: можно просто позвонить или зайти в гости.'], ['fixes381-data.js', 'pride:['], ['quiet480-data.js', 'contact:[']];
    check(src.every(([f, t]) => D(f).includes(t)), '0. прежние тексты есть в коде игры', src.filter(([f, t]) => !D(f).includes(t)));
    const ctx = {}; require('vm').createContext(ctx); require('vm').runInContext(D('fixes536-data.js') + ';this.T=T536', ctx); const T = ctx.T;
    const load = (f, n) => { const c = {}; require('vm').createContext(c); require('vm').runInContext(D(f) + ';this.T=' + n, c); return c.T; };
    const T381 = load('fixes381-data.js', 'T381'), T480 = load('quiet480-data.js', 'T480'), T486 = load('fame486-data.js', 'T486');
    const pools = { owner: T.owner.length, date: T.date.length, dateNo: T.dateNo.length, loan: T.loan.length, house: T.house.length, pride: T381.pride.length + T.pride.length, letter: T480.contact.length + T.letter.length };
    for (const [k, l] of Object.entries(T.city)) pools['city_' + k] = l.length;
    check(Object.values(pools).every(n => n >= 8 && n <= 12 + (pools.letter > 12 ? 4 : 0)), '0. у каждой записи 8 вариантов и больше (не больше 14)', pools);
    check(Object.entries(T486.street).filter(([k]) => k !== 'title').every(([k, l]) => l.every(x => T.city[k]?.includes(x))), '0. прежние тексты «Узнали в городе» — среди вариантов');
    check(T.house[0] === 'Признаётся, что по дому всё тяжелее. Вы ничего не должны: можно просто позвонить или зайти в гости.' && T.date[0].startsWith('Вы позвали на свидание: {N}. Между'), '0. первый вариант — прежний');
  }
  const browser = await chromium.launch();
  try {
    const firstBySeed = [];
    const CASES = `(() => {
      const f = __mk('Друг', 30, 'f'), m = __mk('Друг', 30, 'm');
      const c = [];
      const add = (key, title, text, keep) => c.push({ key, title, text, keep });
      add('owner', 'Весточка · Кошка со двора', fill475(T475.news.owner[1], { K: 'Кошка со двора' }, { pet: 'm' }), ['Кошка со двора']);
      add('owner', 'Весточка · Рекс', fill475(T475.news.owner[1], { K: 'Рекс' }, { pet: 'm' }), ['Рекс']);
      add('city_vol', 'Узнали в городе', fill486(T486.street.vol[1], {}), []);
      add('city_biz', 'Узнали в городе', fill486(T486.street.biz[0], { X: 'Пекарня «Зерно»' }), ['Пекарня «Зерно»']);
      add('city_civ', 'Узнали в городе', fill486(T486.street.civ[0], {}), []);
      add('date', 'Вы решили сами · Свидание · ' + f.name, fill386(T386.text.date, { N: f.name, W: fill386(T386.why.date) }), [f.name]);
      add('dateNo', 'Вы решили сами · Свидание · ' + m.name, fill386(T386.text.dateNo, { N: m.name, W: fill386(T386.why.date) }), [m.name]);
      add('letter', 'Письмо · ' + f.name, fill480(T480.contact[1], f), []);
      add('loan', 'Вы решили сами · Просит в долг · ' + m.name, 'Взвесив всё, вы отказали. Тратить на это деньги сейчас не хотелось. Приписка.', ['Взвесив всё, вы отказали. ', ' Приписка.']);
      add('house', f.name + ': стало трудно по хозяйству', 'Подруга. ' + T536.house[0], ['Подруга. ']);
      add('pride', 'Прайд закончился', T381.pride[0], []);
      add('pride', 'Вечер в гей-баре', T381.pride[3], []);
      return c;
    })()`;
    if (want(1)) {
      const { pg, ctx, errors } = await page(browser);
      const r = await ev(pg, src => eval(src).map(({ key, title, text, keep }) => {
        const got = [];
        for (let i = 0; i < 90; i++) { s.clock.ticks += 131; s.log = []; __room(); window.__bypass277 = true; log(title, text, 'Тест'); if (!s.log[0]) return { key, gone: title }; got.push(s.log[0].text); }
        window.__bypass277 = false;
        const set = new Set(got);
        return { key, title, n: set.size, repeat: got.some((x, i) => i && x === got[i - 1]), kept: got.every(x => keep.every(k => x.includes(k))), bad: got.filter(x => /[{}<>|\[\]]|undefined/.test(x)), head: s.log[0].title === title, all: [...set] };
      }), CASES);
      check(Array.isArray(r), '1. прогон', r);
      for (const x of Array.isArray(r) ? r : []) check(x.n >= 8 && !x.repeat && x.kept && !x.bad.length && x.head, '1. «' + x.title + '»: ' + x.n + ' разных, без повтора подряд, факты на месте', x);
      const g = (r || []).filter?.(x => x.key === 'owner' && x.title.includes('Кошка'))[0];
      check(g && !g.all.some(t => /(заметили его|его\/|поправился|жив,)/.test(t)), '1. «Кошка со двора» — в женском роде', g && g.all);
      const other = await ev(pg, () => { s.log = []; log('Прайд закончился', 'Совсем другой текст.', 'Тест'); const one = s.log[0].text; log('Свадьба · Анна', T381.pride[0], 'Тест'); const two = s.log[0].text; log('Кто-то: стало трудно по хозяйству', 'Друг. ' + T536.house[0], 'Тест'); return { one, two, three: s.log[0].text }; });
      check(other.one === 'Совсем другой текст.' && other.two && other.three === 'Друг. Признаётся, что по дому всё тяжелее. Вы ничего не должны: можно просто позвонить или зайти в гости.', '1. чужие тексты, заголовки и незнакомые люди не трогаются', other);
      const copy = await ev(pg, () => { const out = []; for (let i = 0; i < 6; i++) { s.clock.ticks++; s.log = []; window.__bypass277 = true; log('Прайд закончился', T381.pride[0], 'Сообщество', true); window.__bypass277 = false; const e = s.log[0], c = e.timeline88Id != null ? s.timeline88?.events?.[e.timeline88Id] : null; out.push(c ? c.text === e.text : null); } return out; });
      check(Array.isArray(copy) && copy.every(x => x !== false), '1. копия в «Траектории» — тем же текстом', copy);
      check(!errors.length, '1. без ошибок', errors);
      await ctx.close();
      for (const seed of [11, 222, 3333, 44444]) {
        const p = await page(browser, { seed });
        firstBySeed.push(await ev(p.pg, src => eval(src).map(({ title, text }) => { s.log = []; window.__bypass277 = true; log(title, text, 'Тест'); window.__bypass277 = false; return s.log[0] && s.log[0].text.replace(/^.*?: /, ''); }), CASES));
        await p.ctx.close();
      }
      const diff = (Array.isArray(firstBySeed[0]) ? firstBySeed[0] : []).filter((c, i) => new Set(firstBySeed.map(f => f[i])).size > 1).length;
      check(diff >= (firstBySeed[0]?.length || 12) * 0.6, '1. на разных зёрнах тексты расходятся (' + diff + ' из ' + (firstBySeed[0]?.length || 0) + ')', diff);
    }
    if (want(2)) {
      const { pg, ctx, errors } = await page(browser, { seed: 9 });
      const r = await ev(pg, () => {
        const owner = [], city = [], date = [], letter = [];
        window.sketchOpen277 = () => true;
        const f = __mk('Друг', 30, 'f');
        for (let i = 0; i < 8; i++) {
          s.clock.ticks += 150; s.log = []; __room(); window.__bypass277 = true;
          const Z = st475(); Z.nT = null; Z.reg = [{ id: 'x' + i, k: 'x' + i, n: 'Кошка со двора', kind: 'cat', sex: 'm', how: 'owner', t: s.clock.ticks - 24, src: 'street' }];
          __zero(['h475'], () => news475()); owner.push(s.log.find(e => e.title === 'Весточка · Кошка со двора')?.text || 'NO');
          s.log = []; rec486(T486.street.title, fill486(T486.street.vol[0])); city.push(s.log[0]?.text || 'NO');
          s.log = []; log386(st386(), 'date', { N: f.name, id: f.id }); date.push(s.log[0]?.text || 'NO');
          s.log = []; st480().ct = null; log386(st386(), 'contact', { N: f.name, id: f.id }, 'auto386o'); letter.push(s.log[0]?.title.startsWith('Письмо · ') ? s.log[0].text : 'NO ' + s.log[0]?.title);
          window.__bypass277 = false;
        }
        return { owner, city, date, letter };
      });
      for (const k of ['owner', 'city', 'date', 'letter']) check(r[k] && r[k].every(x => !/^NO/.test(x) && !/[{}|\[\]]/.test(x)) && new Set(r[k]).size >= 3, '2. настоящий путь «' + k + '» — разными словами', r[k] || r);
      check(!errors.length, '2. без ошибок', errors);
      await ctx.close();
    }
    if (want(3)) {
      const run = async base => {
        const { pg, ctx, errors } = await page(browser, { on: false, base, seed: 31, country: 'jp' });
        const r = await ev(pg, () => { for (let i = 0; i < 24; i++) __month(); return { s: SNAP(), bad: __bad() }; });
        await ctx.close(); return { ...r, errors };
      };
      const a = await run(false), b = await run(true);
      check(a.s && a.s === b.s && !a.errors.length, '3. без флага s побайтово как без файлов (24 мес.)', a.error || b.error || a.errors);
      const { pg, ctx, errors } = await page(browser, { seed: 31, country: 'jp' });
      const r = await ev(pg, () => { for (let i = 0; i < 36; i++) __month(); return { bad: __bad(), v: (s.log || []).filter(e => e.v536).length }; });
      check(r.bad && !r.bad.length && !errors.length, '3. с флагом 36 мес. без NaN и ошибок (вариантов в «Истории»: ' + r.v + ')', r.error || r.bad || errors);
      await ctx.close();
    }
  } finally { await browser.close(); }
  console.log(`\n${pass} ok, ${fail} fail`);
  process.exit(fail ? 1 : 0);
})();
